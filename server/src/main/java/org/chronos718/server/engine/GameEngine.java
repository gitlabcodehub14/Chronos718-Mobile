package org.chronos718.server.engine;

import org.chronos718.server.ServerConfig;
import org.chronos718.server.model.Player;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;
import java.util.concurrent.*;

/**
 * High-precision 600ms World Tick Engine for Revision 718.
 * Executes world logic, pathfinding, player/NPC synchronization, and task queues.
 */
public class GameEngine implements Runnable {
    private static final Logger logger = LoggerFactory.getLogger(GameEngine.class);

    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
    private final Map<Integer, Player> activePlayers = new ConcurrentHashMap<>();
    private long currentTick = 0;
    private volatile boolean running = false;

    public void start() {
        running = true;
        scheduler.scheduleAtFixedRate(this, 0, ServerConfig.TICK_RATE_MS, TimeUnit.MILLISECONDS);
        logger.info("Chronos 718 GameEngine initialized at 600ms tick frequency.");
    }

    @Override
    public void run() {
        if (!running) return;

        long startTime = System.currentTimeMillis();
        currentTick++;

        try {
            // 1. Process incoming packets and queued player actions
            for (Player player : activePlayers.values()) {
                // Process pathfinding & combat timers
            }

            // 2. Player movement & World Synchronization Cycle
            for (Player player : activePlayers.values()) {
                // Send Player Updating Packets to nearby viewports
                player.resetUpdateFlags();
            }

            // 3. NPC Updating & AI logic
            // ...

            long elapsed = System.currentTimeMillis() - startTime;
            if (elapsed > ServerConfig.TICK_RATE_MS) {
                logger.warn("World Tick #{} exceeded 600ms threshold! Took {}ms ({} players)",
                        currentTick, elapsed, activePlayers.size());
            }

        } catch (Throwable t) {
            logger.error("Unhandled exception in World Tick #{}: {}", currentTick, t.getMessage(), t);
        }
    }

    public void registerPlayer(Player player) {
        activePlayers.put(player.getIndex(), player);
        logger.info("Player registered: {} (Index {}, Total: {})",
                player.getUsername(), player.getIndex(), activePlayers.size());
    }

    public void unregisterPlayer(int index) {
        Player removed = activePlayers.remove(index);
        if (removed != null) {
            logger.info("Player disconnected: {} (Total: {})", removed.getUsername(), activePlayers.size());
        }
    }

    public long getCurrentTick() { return currentTick; }
    public int getOnlinePlayerCount() { return activePlayers.size(); }

    public void shutdown() {
        running = false;
        scheduler.shutdown();
    }
}
