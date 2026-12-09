package org.chronos718.server;

import io.netty.bootstrap.ServerBootstrap;
import io.netty.channel.*;
import io.netty.channel.nio.NioEventLoopGroup;
import io.netty.channel.socket.SocketChannel;
import io.netty.channel.socket.nio.NioServerSocketChannel;
import org.chronos718.server.cache.XTEAManager;
import org.chronos718.server.engine.GameEngine;
import org.chronos718.server.net.HandshakeDecoder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Main Entry Point for Chronos 718 Game Server.
 * Initializes world state, loads XTEA map keys, starts the 600ms tick cycle,
 * and opens the Netty network listener on port 43594.
 */
public class ServerLauncher {
    private static final Logger logger = LoggerFactory.getLogger(ServerLauncher.class);
    private static final GameEngine gameEngine = new GameEngine();

    public static GameEngine getGameEngine() {
        return gameEngine;
    }

    public static void main(String[] args) {
        logger.info("==========================================================");
        logger.info("  Starting {} v{}", ServerConfig.SERVER_NAME, ServerConfig.VERSION);
        logger.info("  Protocol: Revision {} (Sub-Revision {})", ServerConfig.REVISION, ServerConfig.SUB_REVISION);
        logger.info("==========================================================");

        // 1. Load OpenRS2 XTEA Region Decryption Keys
        logger.info("Loading OpenRS2 XTEA Map Keys from '{}'...", ServerConfig.XTEA_KEYS_PATH);
        XTEAManager.loadKeys(ServerConfig.XTEA_KEYS_PATH);

        // 2. Start the 600ms World Tick Engine
        logger.info("Starting World Tick Loop at {}ms cadence...", ServerConfig.TICK_RATE_MS);
        gameEngine.start();

        // 3. Initialize Netty Network Engine
        EventLoopGroup bossGroup = new NioEventLoopGroup(1);
        EventLoopGroup workerGroup = new NioEventLoopGroup();

        try {
            ServerBootstrap bootstrap = new ServerBootstrap();
            bootstrap.group(bossGroup, workerGroup)
                    .channel(NioServerSocketChannel.class)
                    .childHandler(new ChannelInitializer<SocketChannel>() {
                        @Override
                        protected void initChannel(SocketChannel ch) {
                            ch.pipeline().addLast("handshakeDecoder", new HandshakeDecoder());
                        }
                    })
                    .option(ChannelOption.SO_BACKLOG, 128)
                    .childOption(ChannelOption.SO_KEEPALIVE, true)
                    .childOption(ChannelOption.TCP_NODELAY, true);

            ChannelFuture future = bootstrap.bind(ServerConfig.PORT).sync();
            logger.info("Chronos 718 Server is ONLINE and listening on port {}.", ServerConfig.PORT);

            // Register shutdown hook
            Runtime.getRuntime().addShutdownHook(new Thread(() -> {
                logger.info("Initiating graceful shutdown of Chronos 718...");
                gameEngine.shutdown();
                bossGroup.shutdownGracefully();
                workerGroup.shutdownGracefully();
                logger.info("Server stopped cleanly.");
            }));

            future.channel().closeFuture().sync();

        } catch (InterruptedException e) {
            logger.error("Server interrupted: {}", e.getMessage());
            Thread.currentThread().interrupt();
        } finally {
            bossGroup.shutdownGracefully();
            workerGroup.shutdownGracefully();
        }
    }
}
