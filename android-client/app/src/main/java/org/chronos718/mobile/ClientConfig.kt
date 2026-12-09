package org.chronos718.mobile

/**
 * Rebranding & Network Configuration for Chronos 718 Mobile Client.
 * Edit these values to rebrand the client to your custom server project.
 */
object ClientConfig {
    // Project & Server Branding
    const val GAME_NAME = "Chronos 718 Mobile"
    const val CLIENT_VERSION = "1.0.0"

    // Revision 718 Pre-EoC Constants
    const val MAJOR_REVISION = 718
    const val SUB_REVISION = 1

    // Server Network Settings
    // Replace with your public VPS IP address or localhost for local testing
    var SERVER_HOST = "10.0.2.2" // 10.0.2.2 is Android emulator host loopback
    var SERVER_PORT = 43594

    // Cache Downloading Settings
    // URL hosting the 718 cache disk.zip or extracted parts
    const val CACHE_DOWNLOAD_URL = "https://archive.openrs2.org/caches/runescape/451/disk.zip"
    const val CACHE_KEYS_URL = "https://archive.openrs2.org/caches/runescape/451/keys.json"
    const val CACHE_DIR_NAME = "chronos718_cache"

    // Visual & Graphics Pipeline Configuration
    var HD_MODE_ENABLED = true
    var DYNAMIC_FOG_ENABLED = true
    var SHADOWS_ENABLED = true
    var TARGET_FPS = 60

    // Mobile Control Scaling
    var JOYSTICK_DEADZONE = 0.15f
    var CAMERA_SENSITIVITY = 1.25f
    var UI_SCALE_FACTOR = 1.15f // Mobile screen interface scaling multiplier
}
