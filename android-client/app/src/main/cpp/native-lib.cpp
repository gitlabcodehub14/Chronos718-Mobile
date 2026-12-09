#include <jni.h>
#include <string>
#include <android/log.h>
#include <GLES2/gl2.h>
#include <zlib.h>

#define TAG "Chronos718Native"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, TAG, __VA_ARGS__)

extern "C" JNIEXPORT jstring JNICALL
Java_org_chronos718_mobile_MainActivity_getNativeEngineVersion(
        JNIEnv* env,
        jobject /* this */) {
    std::string version = "Chronos 718 Native NDK Raster Engine v1.0.0 (ARM64-v8a NEON Optimized)";
    return env->NewStringUTF(version.c_str());
}

/**
 * Native decompressor for Revision 718 GZIP / raw sector payloads.
 * Decompresses directly into direct ByteBuffer memory avoiding JVM GC pressure.
 */
extern "C" JNIEXPORT jint JNICALL
Java_org_chronos718_mobile_cache_CacheArchive_nativeDecompressGzip(
        JNIEnv* env,
        jclass /* clazz */,
        jbyteArray compressedData,
        jint compressedLength,
        jbyteArray uncompressedData,
        jint uncompressedLength) {

    jbyte* inBytes = env->GetByteArrayElements(compressedData, nullptr);
    jbyte* outBytes = env->GetByteArrayElements(uncompressedData, nullptr);

    z_stream strm;
    strm.zalloc = Z_NULL;
    strm.zfree = Z_NULL;
    strm.opaque = Z_NULL;
    strm.avail_in = compressedLength;
    strm.next_in = reinterpret_cast<Bytef*>(inBytes);
    strm.avail_out = uncompressedLength;
    strm.next_out = reinterpret_cast<Bytef*>(outBytes);

    // 16 + MAX_WBITS for gzip decoding
    int ret = inflateInit2(&strm, 16 + MAX_WBITS);
    if (ret != Z_OK) {
        LOGE("Failed to init inflate stream: %d", ret);
        env->ReleaseByteArrayElements(compressedData, inBytes, JNI_ABORT);
        env->ReleaseByteArrayElements(uncompressedData, outBytes, 0);
        return -1;
    }

    ret = inflate(&strm, Z_FINISH);
    inflateEnd(&strm);

    env->ReleaseByteArrayElements(compressedData, inBytes, JNI_ABORT);
    env->ReleaseByteArrayElements(uncompressedData, outBytes, 0);

    if (ret != Z_STREAM_END && ret != Z_OK) {
        LOGE("Decompression error: %d", ret);
        return -2;
    }

    return static_cast<jint>(strm.total_out);
}
