package org.chronos718.server;

/**
 * Server Configuration & Constants for Chronos 718.
 * Rebrandable identifiers and network parameters.
 */
public final class ServerConfig {
    public static final String SERVER_NAME = "Chronos 718 Pre-EoC World";
    public static final String VERSION = "1.0.0";

    // Revision 718 Pre-EoC Protocol Identifiers
    public static final int REVISION = 718;
    public static final int SUB_REVISION = 1;

    // Networking
    public static final int PORT = 43594;
    public static final int JS5_PORT = 43594; // Shared or separate cache on-demand streaming port

    // Engine Tick Loop
    public static final long TICK_RATE_MS = 600L; // 600ms World Tick cycle

    // Game World Limits
    public static final int MAX_PLAYERS = 2048;
    public static final int MAX_NPCS = 32768;

    // Path to Cache and XTEA Keys
    public static final String CACHE_PATH = "./data/cache/";
    public static final String XTEA_KEYS_PATH = "./data/xteas.json";

    private ServerConfig() {}
}
