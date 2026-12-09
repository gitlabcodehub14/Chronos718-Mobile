# Rebranding & Custom Asset Replacement Guide (Revision 718)

This guide provides a safe, standard procedure for renaming the project, replacing models/textures, and injecting custom assets into the Revision 718 cache without breaking existing archive indices or XTEA region decryption.

---

## 1. Project Rebranding & Package Renaming

To rebrand the project to your own custom game name (e.g. `Aether718` or `Vortex718`):

### A. Android Client
1. **Application ID & Package Name:**
   - In `android-client/app/build.gradle`: Change `applicationId "org.chronos718.mobile"` to `"com.yourbrand.game"`.
   - In `android-client/app/src/main/AndroidManifest.xml`: Update `package="com.yourbrand.game"`.
   - Rename folder `android-client/app/src/main/java/org/chronos718/mobile/` to match your package path (e.g. `com/yourbrand/game/`).
2. **Game Title & Config:**
   - Open `ClientConfig.kt`:
     ```kotlin
     const val GAME_NAME = "Aether 718 Mobile"
     const val SERVER_HOST = "192.168.1.100" // or your public VPS domain
     const val SERVER_PORT = 43594
     const val CACHE_DIR_NAME = ".aether718_cache"
     ```
   - In `android-client/app/src/main/res/values/strings.xml`:
     ```xml
     <string name="app_name">Aether 718</string>
     ```

### B. Server
1. **Server Branding:**
   - Open `server/src/main/java/org/chronos718/server/ServerConfig.java`:
     ```java
     public static final String SERVER_NAME = "Aether 718";
     public static final int REVISION = 718;
     public static final int SUB_REVISION = 1;
     public static final int PORT = 43594;
     ```

---

## 2. Understanding Revision 718 Cache Indices

The Revision 718 cache consists of `main_file_cache.dat2` (raw sectors) and index descriptors `main_file_cache.idx0` through `.idx35`, plus master index `main_file_cache.idx255`.

Key index numbers for asset replacement:
- **Index 3 (Interfaces):** RS3/Pre-EoC interface layouts and component definitions.
- **Index 5 (Maps & Landscapes):** Map regions and object placements (protected by 128-bit XTEA keys).
- **Index 7 (Models):** 3D polygonal models in `.dat2` binary format.
- **Index 8 (Sprites):** UI buttons, icons, background images, and custom textures.
- **Index 18 (NPC Definitions):** NPC names, combat levels, animations, and model overlays.
- **Index 19 (Item Definitions):** Item names, inventory models, ground models, equipment slots, bonuses.
- **Index 20 (Object Definitions):** Scenery objects, doors, interactive props.

---

## 3. Safe Custom Asset Injection Rule: ID Partitioning

> **Golden Rule of 718 Cache Modding:**
> Never overwrite low-range stock IDs (0 to ~25,000) unless you are intentionally replacing an existing asset. To add **new** custom items, NPCs, or models, always use **Safe Custom ID Offsets** starting at `30,000+` or `40,000+`.

### Example: Adding a Custom Sword (Model & ItemDef)
1. **Step 1: Model Injection (Index 7):**
   - Save your custom 3D model in `.dat2` format as `model_30500.dat2`.
   - Run the custom asset packer (`cache-tools/custom_asset_packer.py`):
     ```bash
     python3 custom_asset_packer.py --inject-model --id 30500 --file ./assets/my_custom_sword.dat2
     ```
2. **Step 2: Item Definition Injection (Index 19):**
   - Assign item ID `30500`.
   - Set inventory model ID to `30500`.
   - Set male/female wield model IDs to `30500`.
   - Set item name to `"Aether Crystal Blade"`.
   - Run the definition packer:
     ```bash
     python3 custom_asset_packer.py --inject-item --id 30500 --name "Aether Crystal Blade" --model-id 30500
     ```

---

## 4. Replacing UI Sprites (Mobile Touch Buttons & Logos)

To replace the game logo or button textures:
1. Sprites are stored inside **Index 8**.
2. Convert your custom PNG images into 24-bit/32-bit ARGB sprite formats.
3. Replace the target archive index in Index 8 (e.g., login screen background or touch control joystick art).
4. Re-calculate the CRC32 and update the master index (`idx255`), which ensures the mobile AutoCacheDownloader recognizes the updated assets.
