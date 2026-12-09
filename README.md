# Chronos 718: Modular Android Mobile RSPS Starter & Engine Blueprint
**Revision 718 (Pre-EoC / Late 2012 RS3 Era) — Client, Server, OpenRS2 Cache & CI/CD**

Welcome to the **Chronos 718 Mobile RSPS Engine** starter codebase. This project provides a 100% custom-written, clean-room architecture engineered specifically for running, modding, and compiling a Revision 718 game server and Android mobile client using mobile-first developer tools (**Acode + Android Builder** on your phone) and cloud automation (**GitHub Actions CI/CD**).

---

## 1. Repository Layout

```text
├── android-client/               # Android Mobile Client (Kotlin + OpenGL ES + NDK)
│   ├── app/
│   │   ├── build.gradle          # Android app Gradle build script (SDK 34, NDK, GLES)
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml # Permissions, full-screen orientation, HW acceleration
│   │   │   ├── cpp/              # C++ Native NDK JNI bridge (SIMD vertex math & raster)
│   │   │   ├── java/org/chronos718/mobile/
│   │   │   │   ├── ClientConfig.kt           # Server IP, port, cache URLs, rev constants
│   │   │   │   ├── MainActivity.kt           # Mobile UI, touch controls, joystick, gestures
│   │   │   │   ├── cache/CacheArchive.kt     # Revision 718 sector & index 255 reader
│   │   │   │   ├── net/AutoCacheDownloader.kt # Async background downloader & hash verifier
│   │   │   │   ├── net/GameSession.kt        # 718 Login handshake, ISAAC cipher, packets
│   │   │   │   └── render/GLRenderer718.kt   # OpenGL ES 2.0/3.0 renderer (fog, lighting)
│   │   │   └── res/              # Android layouts, drawables, strings, theme styles
│   ├── build.gradle              # Root Android project Gradle script
│   └── settings.gradle           # Multi-project module configuration
│
├── server/                       # Revision 718 Server Engine (Java 17 / 21)
│   ├── build.gradle              # Server Gradle build script
│   └── src/main/java/org/chronos718/server/
│       ├── ServerConfig.java     # Revision 718 network, port, and security settings
│       ├── ServerLauncher.java   # Server bootstrapper, Netty/NIO listener, 600ms tick loop
│       ├── cache/XTEAManager.java # OpenRS2 XTEA key loader & map decrypter
│       ├── engine/GameEngine.java # 600ms world tick loop, player/NPC processing
│       ├── model/Player.java     # Player entity state, coordinates, movement, packets
│       └── net/
│           ├── HandshakeDecoder.java # Login (Opcode 14) & JS5 Cache (Opcode 15) decoder
│           └── LoginProtocol.java    # RSA credentials block & ISAAC seed exchange
│
├── cache-tools/                  # OpenRS2 Cache Fetcher, Integrity Verifier & Custom Modder
│   ├── fetch_openrs2_cache.py   # Automated OpenRS2 API downloader (Cache + XTEA keys)
│   ├── fetch_openrs2_cache.sh   # Termux / Bash single-command cache downloader
│   ├── verify_cache_integrity.py# Master Index 255, sector table & CRC32 validator
│   └── custom_asset_packer.py   # Safe custom model/sprite/definition injector (>30000 ID)
│
├── .github/workflows/
│   └── build-android-apk.yml     # GitHub Actions workflow: builds Debug & Release APKs
│
├── ACODE_MOBILE_BUILD_GUIDE.md   # Step-by-step mobile development with Acode & Termux
└── REBRANDING_AND_CUSTOM_ASSETS_GUIDE.md # Custom naming, model, sprite, and packet guides
```

---

## 2. Quick Start: How Acode, Android Builder, and GitHub Actions Fit Together

1. **On Your Android Device (Coding & Rapid Prototyping):**
   - Use **Acode** to write and edit Kotlin, Java, Python, and Gradle files directly on your phone.
   - For fast lightweight builds without setting up full terminal tools, the **Android Builder** plugin for Acode compiles and packages your `.apk` directly on Android.
   - For command-line operations, use **Termux** to run the Python OpenRS2 cache fetcher (`python3 fetch_openrs2_cache.py`) and test server local loops.

2. **In The Cloud (Heavy Compilation & Release Packaging):**
   - Android SDK, Android NDK (C++), and multi-gigabyte Gradle builds can consume significant mobile RAM and battery.
   - Whenever you push your commits to GitHub, the included **GitHub Actions workflow (`build-android-apk.yml`)** automatically spins up an Ubuntu cloud machine with JDK 17, Android SDK 34, Android NDK, runs Gradle `assembleDebug`, and publishes the finished `.apk` as a downloadable artifact.

---

## 3. Revision 718 Key Protocol Constants
- **Major Revision:** `718`
- **Sub-Revision:** `1`
- **Default Port:** `43594` (JS5 Cache / Game World)
- **Login Handshake Opcode:** `14` (Connect request)
- **JS5 Cache Request Opcode:** `15` (On-demand file streaming)
- **Player Login Opcode:** `16` (Standard login) / `18` (Reconnecting login)
- **World Map Update Packets:** Opcode `33` (Dynamic region) / Opcode `67` (Rebuild normal region with 4x32-bit XTEA keys)
- **Tick Rate:** Exactly `600ms` (standard tick frequency)
