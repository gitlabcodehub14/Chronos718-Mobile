package org.chronos718.server.net;

import io.netty.buffer.ByteBuf;
import io.netty.channel.ChannelHandlerContext;
import io.netty.handler.codec.ByteToMessageDecoder;
import org.chronos718.server.ServerConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.security.SecureRandom;
import java.util.List;

/**
 * Decodes the initial Revision 718 network handshake:
 * - Opcode 14: Game Login Request
 * - Opcode 15: JS5 Cache On-Demand Streaming Request
 */
public class HandshakeDecoder extends ByteToMessageDecoder {
    private static final Logger logger = LoggerFactory.getLogger(HandshakeDecoder.class);
    private static final SecureRandom random = new SecureRandom();

    @Override
    protected void decode(ChannelHandlerContext ctx, ByteBuf in, List<Object> out) {
        if (!in.isReadable()) return;

        int opcode = in.readUnsignedByte();
        switch (opcode) {
            case 14: // Game Login Handshake
                logger.info("Received Login Handshake (Opcode 14) from {}", ctx.channel().remoteAddress());
                ByteBuf response = ctx.alloc().buffer(9);
                response.writeByte(0); // 0 = Accepted
                long serverSessionKey = random.nextLong();
                response.writeLong(serverSessionKey);
                ctx.writeAndFlush(response);

                // Switch pipeline to 718 Login Decoder
                ctx.pipeline().addAfter("handshakeDecoder", "loginDecoder", new LoginProtocol(serverSessionKey));
                ctx.pipeline().remove(this);
                break;

            case 15: // JS5 Cache On-Demand Update Handshake
                if (in.readableBytes() < 4) {
                    in.resetReaderIndex();
                    return;
                }
                int clientRevision = in.readInt();
                logger.info("Received JS5 Update Handshake (Opcode 15) for Revision {}", clientRevision);
                ByteBuf js5Response = ctx.alloc().buffer(1);
                if (clientRevision == ServerConfig.REVISION) {
                    js5Response.writeByte(0); // Revision match
                } else {
                    logger.warn("Revision mismatch: Server is {}, Client sent {}", ServerConfig.REVISION, clientRevision);
                    js5Response.writeByte(6); // Game has been updated
                }
                ctx.writeAndFlush(js5Response);
                break;

            default:
                logger.warn("Unknown Handshake Opcode: {} from {}", opcode, ctx.channel().remoteAddress());
                ctx.close();
                break;
        }
    }
}
