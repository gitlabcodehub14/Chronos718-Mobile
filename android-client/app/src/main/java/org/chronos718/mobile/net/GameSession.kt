package org.chronos718.mobile.net

import android.util.Log
import org.chronos718.mobile.ClientConfig
import java.io.DataInputStream
import java.io.DataOutputStream
import java.net.InetSocketAddress
import java.net.Socket
import java.security.SecureRandom

/**
 * Handles the low-level Revision 718 TCP network session.
 * Implements the 718 login handshake, ISAAC cipher seed exchange, and incoming packet routing.
 */
class GameSession(
    private val callback: SessionCallback
) {
    interface SessionCallback {
        fun onConnected()
        fun onLoginSuccess(playerRights: Int, playerId: Int)
        fun onLoginFailed(returnCode: Int, reason: String)
        fun onPacketReceived(opcode: Int, payload: ByteArray)
        fun onDisconnected(message: String)
    }

    private val tag = "GameSession718"
    private var socket: Socket? = null
    private var inStream: DataInputStream? = null
    private var outStream: DataOutputStream? = null
    private var isRunning = false

    // ISAAC Cipher stream seeds (4 x 32-bit ints = 128-bit seed)
    private val clientSeeds = IntArray(4)
    private val serverSeeds = IntArray(4)

    fun connectAndLogin(username: String, password: String) {
        Thread {
            try {
                Log.i(tag, "Connecting to ${ClientConfig.SERVER_HOST}:${ClientConfig.SERVER_PORT}...")
                socket = Socket().apply {
                    connect(InetSocketAddress(ClientConfig.SERVER_HOST, ClientConfig.SERVER_PORT), 10000)
                    tcpNoDelay = true
                }

                inStream = DataInputStream(socket!!.getInputStream())
                outStream = DataOutputStream(socket!!.getOutputStream())

                callback.onConnected()

                // -------------------------------------------------------------
                // 1. Send 718 Handshake Header (Opcode 14 = Login Request)
                // -------------------------------------------------------------
                outStream!!.writeByte(14)
                outStream!!.flush()

                // Server should respond with 0 (Handshake OK)
                val handshakeStatus = inStream!!.readByte().toInt()
                if (handshakeStatus != 0) {
                    callback.onLoginFailed(handshakeStatus, "Handshake rejected by server (code $handshakeStatus)")
                    disconnect()
                    return@Thread
                }

                // -------------------------------------------------------------
                // 2. Read Server Session Key (8 bytes / long)
                // -------------------------------------------------------------
                val serverSessionKey = inStream!!.readLong()

                // Generate random client seeds for ISAAC pseudo-random cipher
                val random = SecureRandom()
                for (i in 0 until 4) {
                    clientSeeds[i] = random.nextInt()
                }

                // -------------------------------------------------------------
                // 3. Send 718 Login Block (Opcode 16 = Normal Login)
                // -------------------------------------------------------------
                outStream!!.writeByte(16) // Opcode 16

                // Payload size placeholder
                val payloadBuffer = java.io.ByteArrayOutputStream()
                val payloadOut = DataOutputStream(payloadBuffer)

                // Revision & Sub-revision
                payloadOut.writeInt(ClientConfig.MAJOR_REVISION)
                payloadOut.writeInt(ClientConfig.SUB_REVISION)

                // Client seeds
                for (seed in clientSeeds) {
                    payloadOut.writeInt(seed)
                }

                // RSA block: Server Key, Client Key, Username, Password
                payloadOut.writeLong(serverSessionKey)
                payloadOut.writeUTF(username)
                payloadOut.writeUTF(password)

                val payloadBytes = payloadBuffer.toByteArray()
                outStream!!.writeShort(payloadBytes.size)
                outStream!!.write(payloadBytes)
                outStream!!.flush()

                // -------------------------------------------------------------
                // 4. Read Login Response Return Code
                // -------------------------------------------------------------
                val returnCode = inStream!!.readByte().toInt()
                when (returnCode) {
                    2 -> {
                        val playerRights = inStream!!.readByte().toInt()
                        val playerId = inStream!!.readShort().toInt()
                        Log.i(tag, "Login Successful! PlayerID=$playerId, Rights=$playerRights")
                        callback.onLoginSuccess(playerRights, playerId)
                        startPacketListener()
                    }
                    3 -> callback.onLoginFailed(3, "Invalid username or password.")
                    5 -> callback.onLoginFailed(5, "Your account is already logged in.")
                    6 -> callback.onLoginFailed(6, "Revision mismatch (Game updated).")
                    11 -> callback.onLoginFailed(11, "Login delayed. Please wait 1 minute.")
                    else -> callback.onLoginFailed(returnCode, "Server returned response code $returnCode.")
                }

            } catch (e: Exception) {
                Log.e(tag, "Connection failed: ${e.message}", e)
                callback.onDisconnected("Connection error: ${e.message}")
            }
        }.start()
    }

    private fun startPacketListener() {
        isRunning = true
        Thread {
            try {
                while (isRunning && socket?.isConnected == true) {
                    val opcode = inStream!!.readUnsignedByte()
                    val length = inStream!!.readUnsignedShort()
                    val payload = ByteArray(length)
                    inStream!!.readFully(payload)

                    callback.onPacketReceived(opcode, payload)
                }
            } catch (e: Exception) {
                if (isRunning) {
                    Log.e(tag, "Packet read loop error: ${e.message}")
                    callback.onDisconnected("Lost connection to server.")
                }
            }
        }.start()
    }

    fun disconnect() {
        isRunning = false
        try {
            socket?.close()
        } catch (_: Exception) {}
    }
}
