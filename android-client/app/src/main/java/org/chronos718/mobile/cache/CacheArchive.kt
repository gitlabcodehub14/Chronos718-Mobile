package org.chronos718.mobile.cache

import android.util.Log
import java.io.File
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.util.zip.Inflater

/**
 * Low-level Revision 718 Cache Archive Reader.
 * Reads sectors directly from main_file_cache.dat2 using index pointer offsets
 * from main_file_cache.idx0 through .idx35 and master index .idx255.
 */
class CacheArchive(private val cacheDirectory: File) {

    private val tag = "CacheArchive718"
    private var dataChannel: RandomAccessFile? = null
    private val indexChannels = HashMap<Int, RandomAccessFile>()

    companion object {
        const val SECTOR_SIZE = 520
        const val SECTOR_HEADER_SIZE = 8
        const val SECTOR_DATA_SIZE = 512
        const val INDEX_ENTRY_SIZE = 6

        init {
            try {
                System.loadLibrary("chronos718_native")
            } catch (e: UnsatisfiedLinkError) {
                Log.w("CacheArchive", "Native NDK library not loaded; falling back to JVM decompression.")
            }
        }

        @JvmStatic
        external fun nativeDecompressGzip(
            compressed: ByteArray,
            compressedLen: Int,
            uncompressed: ByteArray,
            uncompressedLen: Int
        ): Int
    }

    fun initialize(): Boolean {
        val dat2 = File(cacheDirectory, "main_file_cache.dat2")
        if (!dat2.exists()) {
            Log.e(tag, "Missing main_file_cache.dat2 in ${cacheDirectory.absolutePath}")
            return false
        }
        dataChannel = RandomAccessFile(dat2, "r")

        // Open indexes 0 to 35 and master index 255
        for (i in 0..35) {
            val idxFile = File(cacheDirectory, "main_file_cache.idx$i")
            if (idxFile.exists()) {
                indexChannels[i] = RandomAccessFile(idxFile, "r")
            }
        }
        val idx255 = File(cacheDirectory, "main_file_cache.idx255")
        if (idx255.exists()) {
            indexChannels[255] = RandomAccessFile(idx255, "r")
        }

        Log.i(tag, "Opened 718 cache with ${indexChannels.size} active index channels.")
        return true
    }

    /**
     * Reads an archive payload from the specified index.
     */
    fun readArchive(indexId: Int, archiveId: Int): ByteArray? {
        val idxChannel = indexChannels[indexId] ?: return null
        val datChannel = dataChannel ?: return null

        val indexOffset = archiveId.toLong() * INDEX_ENTRY_SIZE
        if (indexOffset + INDEX_ENTRY_SIZE > idxChannel.length()) {
            return null
        }

        val indexBuffer = ByteArray(INDEX_ENTRY_SIZE)
        idxChannel.seek(indexOffset)
        idxChannel.readFully(indexBuffer)

        // Index Entry: 3 bytes total size, 3 bytes starting sector pointer
        val archiveSize = ((indexBuffer[0].toInt() and 0xFF) shl 16) or
                ((indexBuffer[1].toInt() and 0xFF) shl 8) or
                (indexBuffer[2].toInt() and 0xFF)

        var currentSector = ((indexBuffer[3].toInt() and 0xFF) shl 16) or
                ((indexBuffer[4].toInt() and 0xFF) shl 8) or
                (indexBuffer[5].toInt() and 0xFF)

        if (archiveSize <= 0 || currentSector <= 0) {
            return null
        }

        val resultBuffer = ByteArray(archiveSize)
        var bytesRead = 0
        var expectedPart = 0
        val sectorBuffer = ByteArray(SECTOR_SIZE)

        while (bytesRead < archiveSize) {
            val sectorOffset = currentSector.toLong() * SECTOR_SIZE
            if (sectorOffset + SECTOR_SIZE > datChannel.length()) {
                break
            }

            datChannel.seek(sectorOffset)
            datChannel.readFully(sectorBuffer)

            // Parse 718 Sector Header:
            // archive_id (2 bytes), part (2 bytes), next_sector (3 bytes), index_id (1 byte)
            val readArchiveId = ((sectorBuffer[0].toInt() and 0xFF) shl 8) or (sectorBuffer[1].toInt() and 0xFF)
            val readPart = ((sectorBuffer[2].toInt() and 0xFF) shl 8) or (sectorBuffer[3].toInt() and 0xFF)
            val nextSector = ((sectorBuffer[4].toInt() and 0xFF) shl 16) or
                    ((sectorBuffer[5].toInt() and 0xFF) shl 8) or
                    (sectorBuffer[6].toInt() and 0xFF)
            val readIndexId = sectorBuffer[7].toInt() and 0xFF

            if (readArchiveId != archiveId || readPart != expectedPart || readIndexId != indexId) {
                Log.w(tag, "Sector header mismatch at sector $currentSector (Exp Archive=$archiveId Part=$expectedPart)")
                return null
            }

            val remaining = archiveSize - bytesRead
            val chunkSize = if (remaining > SECTOR_DATA_SIZE) SECTOR_DATA_SIZE else remaining
            System.arraycopy(sectorBuffer, SECTOR_HEADER_SIZE, resultBuffer, bytesRead, chunkSize)

            bytesRead += chunkSize
            currentSector = nextSector
            expectedPart++
        }

        return resultBuffer
    }

    fun close() {
        dataChannel?.close()
        for (channel in indexChannels.values) {
            channel.close()
        }
    }
}
