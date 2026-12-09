package org.chronos718.server.cache;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.FileReader;
import java.io.File;
import java.nio.ByteBuffer;
import java.util.HashMap;
import java.util.Map;

/**
 * Manages 128-bit XTEA keys for Revision 718 Map Landscape regions (Index 5).
 * Loads directly from OpenRS2 keys.json export format.
 */
public class XTEAManager {
    private static final Logger logger = LoggerFactory.getLogger(XTEAManager.class);
    private static final Map<Integer, int[]> regionKeys = new HashMap<>();

    // Standard XTEA Cryptographic Constants
    private static final int GOLDEN_RATIO = 0x9E3779B9;
    private static final int ROUNDS = 32;

    public static void loadKeys(String filePath) {
        File file = new File(filePath);
        if (!file.exists()) {
            logger.warn("XTEA file '{}' not found. Encrypted regions will require keys.json from OpenRS2.", filePath);
            return;
        }

        try (FileReader reader = new FileReader(file)) {
            Gson gson = new Gson();
            JsonElement root = gson.fromJson(reader, JsonElement.class);

            if (root.isJsonArray()) {
                JsonArray array = root.getAsJsonArray();
                for (JsonElement el : array) {
                    JsonObject obj = el.getAsJsonObject();
                    int mapsquare = obj.has("mapsquare") ? obj.get("mapsquare").getAsInt() : obj.get("region").getAsInt();
                    JsonArray keysArr = obj.getAsJsonArray("keys");
                    int[] keys = new int[4];
                    for (int i = 0; i < 4 && i < keysArr.size(); i++) {
                        keys[i] = keysArr.get(i).getAsInt();
                    }
                    regionKeys.put(mapsquare, keys);
                }
            } else if (root.isJsonObject()) {
                JsonObject obj = root.getAsJsonObject();
                for (Map.Entry<String, JsonElement> entry : obj.entrySet()) {
                    int regionId = Integer.parseInt(entry.getKey());
                    JsonArray keysArr = entry.getValue().getAsJsonArray();
                    int[] keys = new int[4];
                    for (int i = 0; i < 4 && i < keysArr.size(); i++) {
                        keys[i] = keysArr.get(i).getAsInt();
                    }
                    regionKeys.put(regionId, keys);
                }
            }
            logger.info("Loaded {} region XTEA keys successfully from OpenRS2 export.", regionKeys.size());
        } catch (Exception e) {
            logger.error("Failed to parse XTEA keys JSON: {}", e.getMessage(), e);
        }
    }

    public static int[] getKeys(int regionId) {
        return regionKeys.getOrDefault(regionId, new int[]{0, 0, 0, 0});
    }

    public static int getRegionId(int x, int y) {
        return ((x >> 6) << 8) | (y >> 6);
    }

    /**
     * Decrypts an 8-byte block using 32-round 128-bit XTEA algorithm.
     */
    public static byte[] decryptXTEA(byte[] data, int offset, int length, int[] keys) {
        if (keys == null || (keys[0] == 0 && keys[1] == 0 && keys[2] == 0 && keys[3] == 0)) {
            return data; // Unencrypted
        }

        int blocks = length / 8;
        ByteBuffer buffer = ByteBuffer.wrap(data, offset, length);
        ByteBuffer decrypted = ByteBuffer.allocate(length);

        for (int i = 0; i < blocks; i++) {
            int v0 = buffer.getInt();
            int v1 = buffer.getInt();
            int sum = GOLDEN_RATIO * ROUNDS;

            for (int r = 0; r < ROUNDS; r++) {
                v1 -= (((v0 << 4) ^ (v0 >>> 5)) + v0) ^ (sum + keys[(sum >>> 11) & 3]);
                sum -= GOLDEN_RATIO;
                v0 -= (((v1 << 4) ^ (v1 >>> 5)) + v1) ^ (sum + keys[sum & 3]);
            }
            decrypted.putInt(v0);
            decrypted.putInt(v1);
        }

        return decrypted.array();
    }
}
