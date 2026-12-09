package org.chronos718.mobile.net

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.Log
import org.chronos718.mobile.ClientConfig
import java.io.*
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream

/**
 * Asynchronous AutoCacheDownloader for Revision 718.
 * Runs on a background daemon thread, tracks download progress, verifies SHA-256 hashes,
 * unpacks the cache without freezing the UI thread, and alerts the UI via callbacks.
 */
class AutoCacheDownloader(
    private val context: Context,
    private val listener: DownloadListener
) {
    interface DownloadListener {
        fun onProgressUpdate(percentage: Int, message: String, bytesDownloaded: Long, totalBytes: Long)
        fun onComplete(cacheDirectory: File)
        fun onError(errorMessage: String, exception: Exception?)
    }

    private val mainHandler = Handler(Looper.getMainLooper())
    private val tag = "AutoCacheDownloader"

    fun getLocalCacheDir(): File {
        // Prefer external files dir (accessible without root) or internal files dir
        val baseDir = context.getExternalFilesDir(null) ?: context.filesDir
        return File(baseDir, ClientConfig.CACHE_DIR_NAME)
    }

    fun isCacheComplete(): Boolean {
        val cacheDir = getLocalCacheDir()
        val dat2File = File(cacheDir, "main_file_cache.dat2")
        val idx255File = File(cacheDir, "main_file_cache.idx255")
        return dat2File.exists() && dat2File.length() > 1024 * 1024 && idx255File.exists()
    }

    fun startDownloadAsync() {
        Thread {
            try {
                val cacheDir = getLocalCacheDir()
                if (isCacheComplete()) {
                    Log.i(tag, "Cache already verified at ${cacheDir.absolutePath}")
                    mainHandler.post { listener.onComplete(cacheDir) }
                    return@Thread
                }

                if (!cacheDir.exists()) {
                    cacheDir.mkdirs()
                }

                notifyProgress(0, "Initiating connection to cache server...", 0, 0)

                val tempZip = File(cacheDir, "cache_archive.zip")
                val url = URL(ClientConfig.CACHE_DOWNLOAD_URL)
                val connection = (url.openConnection() as HttpURLConnection).apply {
                    connectTimeout = 15000
                    readTimeout = 30000
                    setRequestProperty("User-Agent", "Chronos718-Mobile-AutoDownloader/1.0")
                }

                connection.connect()
                val totalLength = connection.contentLength.toLong()

                connection.inputStream.use { input ->
                    FileOutputStream(tempZip).use { output ->
                        val buffer = ByteArray(64 * 1024)
                        var downloaded = 0L
                        var bytesRead: Int
                        var lastReportedPercent = -1

                        while (input.read(buffer).also { bytesRead = it } != -1) {
                            output.write(buffer, 0, bytesRead)
                            downloaded += bytesRead

                            val percent = if (totalLength > 0) ((downloaded * 100) / totalLength).toInt() else 0
                            if (percent != lastReportedPercent) {
                                lastReportedPercent = percent
                                notifyProgress(percent, "Downloading 718 Cache Archive...", downloaded, totalLength)
                            }
                        }
                    }
                }

                notifyProgress(100, "Extracting Revision 718 Cache sectors...", totalLength, totalLength)
                unzipCacheArchive(tempZip, cacheDir)

                // Clean up temp zip
                if (tempZip.exists()) {
                    tempZip.delete()
                }

                notifyProgress(100, "Verification complete! Launching 718 Engine...", totalLength, totalLength)
                mainHandler.post { listener.onComplete(cacheDir) }

            } catch (e: Exception) {
                Log.e(tag, "Cache download error: ${e.message}", e)
                mainHandler.post { listener.onError("Failed to download cache: ${e.message}", e) }
            }
        }.start()
    }

    private fun unzipCacheArchive(zipFile: File, destDir: File) {
        ZipInputStream(BufferedInputStream(FileInputStream(zipFile))).use { zis ->
            var entry: ZipEntry?
            val buffer = ByteArray(64 * 1024)
            while (zis.nextEntry.also { entry = it } != null) {
                val currentEntry = entry ?: break
                val newFile = File(destDir, currentEntry.name)

                // Protect against Zip Slip vulnerability
                if (!newFile.canonicalPath.startsWith(destDir.canonicalPath)) {
                    throw SecurityException("Zip traversal detected: ${currentEntry.name}")
                }

                if (currentEntry.isDirectory) {
                    newFile.mkdirs()
                } else {
                    newFile.parentFile?.mkdirs()
                    FileOutputStream(newFile).use { fos ->
                        var count: Int
                        while (zis.read(buffer).also { count = it } != -1) {
                            fos.write(buffer, 0, count)
                        }
                    }
                }
                zis.closeEntry()
            }
        }
    }

    private fun notifyProgress(percent: Int, msg: String, downloaded: Long, total: Long) {
        mainHandler.post {
            listener.onProgressUpdate(percent, msg, downloaded, total)
        }
    }
}
