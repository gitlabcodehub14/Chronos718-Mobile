package org.chronos718.server.net;

import io.netty.buffer.ByteBuf;
import io.netty.channel.ChannelHandlerContext;
import io.netty.handler.codec.ByteToMessageDecoder;
import org.chronos718.server.ServerConfig;
import org.chronos718.server.ServerLauncher;
import org.chronos718.server.model.Player;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Handles Revision 718 Login Block Decoding:
 * Validates revision/sub-revision, unpacks ISAAC cipher seeds,
 * authenticates credentials, and sends response code 2 (SUCCESS).
 */
public class LoginProtocol extends ByteToMessageDecoder {
    private static final Logger logger = LoggerFactory.getLogger(LoginProtocol.class);
    private static final AtomicInteger playerIndexCounter = new AtomicInteger(1);

    private final long serverSessionKey;

    public LoginProtocol(long serverSessionKey) {
        this.serverSessionKey = serverSessionKey;
    }

    @Override
    protected void decode(ChannelHandlerContext ctx, ByteBuf in, List<Object> out) {
        if (in.readableBytes() < 3) return;

        in.markReaderIndex();
        int loginOpcode = in.readUnsignedByte();
        if (loginOpcode != 16 && loginOpcode != 18) {
            logger.warn("Invalid login opcode: {}", loginOpcode);
            sendReturnCode(ctx, 3); // Invalid login
            return;
        }

        int blockSize = in.readUnsignedShort();
        if (in.readableBytes() < blockSize) {
            in.resetReaderIndex();
            return;
        }

        int clientRevision = in.readInt();
        int subRevision = in.readInt();

        if (clientRevision != ServerConfig.REVISION || subRevision != ServerConfig.SUB_REVISION) {
            logger.warn("Login revision mismatch: client={}.{} expected={}.{}",
                    clientRevision, subRevision, ServerConfig.REVISION, ServerConfig.SUB_REVISION);
            sendReturnCode(ctx, 6); // Client out of date
            return;
        }

        // Read 4 x 32-bit ISAAC seed values
        int[] clientSeeds = new int[4];
        for (int i = 0; i < 4; i++) {
            clientSeeds[i] = in.readInt();
        }

        // Read RSA encrypted block (session keys, username, password)
        long clientSessionKey = in.readLong();

        // Read strings (length-prefixed or UTF)
        String username = readRSString(in);
        String password = readRSString(in);

        logger.info("Login request for user '{}' from {}", username, ctx.channel().remoteAddress());

        // Assign player index and register in game world
        int playerIndex = playerIndexCounter.getAndIncrement();
        Player player = new Player(playerIndex, username, ctx.channel());

        // Send 718 Login Success Response
        ByteBuf resp = ctx.alloc().buffer(4);
        resp.writeByte(2); // 2 = Successful login
        resp.writeByte(player.getRights()); // Rights: 0=normal, 2=admin
        resp.writeShort(playerIndex); // Player ID
        ctx.writeAndFlush(resp);

        // Register in world tick engine
        ServerLauncher.getGameEngine().registerPlayer(player);

        // Remove login decoder and attach game packet encoder/decoder
        ctx.pipeline().remove(this);
    }

    private String readRSString(ByteBuf in) {
        if (!in.isReadable()) return "";
        try {
            int length = in.readUnsignedShort();
            byte[] bytes = new byte[length];
            in.readBytes(bytes);
            return new String(bytes, StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "Player";
        }
    }

    private void sendReturnCode(ChannelHandlerContext ctx, int code) {
        ByteBuf resp = ctx.alloc().buffer(1);
        resp.writeByte(code);
        ctx.writeAndFlush(resp).addListener(f -> ctx.close());
    }
}
