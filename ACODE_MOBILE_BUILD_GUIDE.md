# Mobile Development Guide: Building Revision 718 on Android with Acode & GitHub Actions

This guide explains in clear, plain language how to configure your on-device development environment on Android using **Acode**, the **Android Builder** plugin, and **Termux**, as well as how to delegate heavy builds to **GitHub Actions**.

---

## 1. Environment Architecture: Mobile vs. Cloud

Building modern Android apps that include native C++ (NDK) components and large game caches can strain mobile hardware (RAM, storage, and battery). The recommended strategy is:

1. **Edit & Script On-Device:** Use **Acode** for editing code and **Termux** for cache fetching, testing scripts, and local server development.
2. **Compile On-Device (Lightweight):** Use Acode's **Android Builder** plugin for fast debugging builds.
3. **Compile in Cloud (Full Production):** Push to **GitHub** and let **GitHub Actions** build the final signed APK with full Android SDK and NDK toolchains in under 3 minutes.

---

## 2. Setting Up Acode & Android Builder

### Step 1: Install Acode
1. Install **Acode - code editor | FOSS** from F-Droid or Google Play Store.
2. Grant Acode storage access permissions to your working directory (e.g., `/sdcard/Projects/chronos718-mobile/`).

### Step 2: Install Android Builder Plugin in Acode
1. Open Acode.
2. Go to **Settings** > **Plugins**.
3. Search for **Android Builder** by *bajrangcoder* (or install via plugin repository).
4. Tap **Install** and restart Acode.
5. In Acode settings under Android Builder, set:
   - **Target Project Folder:** `/android-client`
   - **Build Variant:** `debug`

### Step 3: Why Android Builder Works With This Project
The `android-client` directory is structured to comply with standard Gradle projects:
- `build.gradle` at the root of `android-client/`
- Module-level `app/build.gradle`
- `AndroidManifest.xml` inside `app/src/main/`
This structure works seamlessly in both Acode/Android Builder and Android Studio.

---

## 3. Setting Up Termux (For Python, Java & Local Scripts)

To run the OpenRS2 cache fetcher and local verification tools directly on your phone:

### Step 1: Install Termux
Install **Termux** from F-Droid (do not use the obsolete Play Store version).

### Step 2: Update Packages & Install Tools
Run the following commands inside Termux:
```bash
pkg update && pkg upgrade -y
pkg install -y git python openjdk-17 curl jq zip unzip
```

### Step 3: Install Python Dependencies
```bash
pip install requests urllib3
```

### Step 4: Grant Storage Access
```bash
termux-setup-storage
```
Now you can access your phone's internal storage at `~/storage/shared/` or `/sdcard/`.

---

## 4. Running the OpenRS2 Cache Fetcher on Android

Inside Termux, navigate to the `cache-tools` folder:
```bash
cd ~/storage/shared/Projects/chronos718-mobile/cache-tools
python3 fetch_openrs2_cache.py --download-all
```
This script will:
1. Query the OpenRS2 public repository for Revision 718 caches.
2. Locate the most complete archive with verified XTEA keys.
3. Download the cache archive (`disk.zip`) and XTEA keys JSON (`keys.json`).
4. Verify the SHA-256 checksums to ensure zero data corruption.
5. Extract the files directly into the client cache path:
   `android-client/app/src/main/assets/cache/` (or mobile external storage).

---

## 5. Cloud Alternative: GitHub Actions CI/CD

If your mobile device runs low on storage or memory when compiling C++/NDK or Gradle:

1. Create a GitHub repository (e.g., `https://github.com/YourUsername/chronos718-mobile`).
2. Push your project code:
   ```bash
   git init
   git add .
   git commit -m "Initial Chronos 718 mobile setup"
   git branch -M main
   git remote add origin https://github.com/YourUsername/chronos718-mobile.git
   git push -u origin main
   ```
3. Look at the `.github/workflows/build-android-apk.yml` file already included in this repository.
4. On GitHub, navigate to the **Actions** tab.
5. The workflow runs automatically on every `git push`:
   - Configures JDK 17
   - Installs Android SDK 34 and Build Tools 34.0.0
   - Sets up CMake and Android NDK r25c
   - Runs `./gradlew assembleDebug`
   - Uploads the compiled `.apk` to the workflow run's **Artifacts** section!
6. Download the APK directly to your phone browser and install it.
