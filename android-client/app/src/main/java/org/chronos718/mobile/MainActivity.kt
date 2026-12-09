package org.chronos718.mobile

import android.annotation.SuppressLint
import android.app.Activity
import android.opengl.GLSurfaceView
import android.os.Bundle
import android.util.Log
import android.view.MotionEvent
import android.view.View
import android.view.Window
import android.view.WindowManager
import android.widget.*
import org.chronos718.mobile.cache.CacheArchive
import org.chronos718.mobile.net.AutoCacheDownloader
import org.chronos718.mobile.net.GameSession
import org.chronos718.mobile.render.GLRenderer718
import java.io.File

/**
 * Main Activity for Chronos 718 Mobile.
 * Integrates:
 * - Immersive fullscreen OpenGL ES 2.0/3.0 viewport
 * - Virtual mobile dual-stick / touch gesture controls (camera pan, pinch zoom, tap-to-move)
 * - AutoCacheDownloader lifecycle with non-blocking UI overlay
 * - GameSession login protocol integration
 */
class MainActivity : Activity(), AutoCacheDownloader.DownloadListener, GameSession.SessionCallback {

    private val tag = "Chronos718Main"

    private lateinit var glSurfaceView: GLSurfaceView
    private lateinit var renderer: GLRenderer718
    private lateinit var rootLayout: FrameLayout

    // UI Overlay Controls
    private lateinit var progressOverlay: LinearLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var statusText: TextView
    private lateinit var percentText: TextView
    private lateinit var loginButton: Button

    // Downloader & Cache Engine
    private lateinit var cacheDownloader: AutoCacheDownloader
    private var cacheArchive: CacheArchive? = null
    private var gameSession: GameSession? = null

    // Touch Handling State
    private var lastTouchX = 0f
    private var lastTouchY = 0f
    private var initialPinchDist = 0f

    @SuppressLint("ClickableViewAccessibility")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Force full screen & keep screen awake
        requestWindowFeature(Window.FEATURE_NO_TITLE)
        window.setFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN,
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        )
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        // Setup OpenGL Surface
        glSurfaceView = GLSurfaceView(this).apply {
            setEGLContextClientVersion(2)
            renderer = GLRenderer718()
            setRenderer(renderer)
            renderMode = GLSurfaceView.RENDERMODE_CONTINUOUSLY
        }

        // Build UI Programmatically for 100% self-contained Acode/Android Builder compilation
        rootLayout = FrameLayout(this).apply {
            addView(glSurfaceView)
        }

        setupUIOverlay()
        setContentView(rootLayout)

        // Setup Touch Controls for Camera and Movement
        setupTouchControls()

        // Initialize and check Cache
        cacheDownloader = AutoCacheDownloader(this, this)
        checkAndPrepareCache()
    }

    private fun setupUIOverlay() {
        progressOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(0xCC0a0f1d.toInt())
            gravity = android.view.Gravity.CENTER
            setPadding(48, 48, 48, 48)
        }

        val titleView = TextView(this).apply {
            text = ClientConfig.GAME_NAME
            textSize = 24f
            setTextColor(0xFFFFFFFF.toInt())
            gravity = android.view.Gravity.CENTER
            setPadding(0, 0, 0, 24)
        }

        statusText = TextView(this).apply {
            text = "Checking game files..."
            textSize = 14f
            setTextColor(0xFF94A3B8.toInt())
            gravity = android.view.Gravity.CENTER
            setPadding(0, 0, 0, 16)
        }

        progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            progress = 0
            layoutParams = LinearLayout.LayoutParams(600, 24)
        }

        percentText = TextView(this).apply {
            text = "0%"
            textSize = 12f
            setTextColor(0xFFCBD5E1.toInt())
            gravity = android.view.Gravity.CENTER
            setPadding(0, 12, 0, 24)
        }

        loginButton = Button(this).apply {
            text = "Connect & Enter World"
            visibility = View.GONE
            setBackgroundColor(0xFF2563EB.toInt())
            setTextColor(0xFFFFFFFF.toInt())
            setOnClickListener {
                statusText.text = "Handshaking with 718 Game Server..."
                loginButton.isEnabled = false
                gameSession?.connectAndLogin("Player1", "password123")
            }
        }

        progressOverlay.addView(titleView)
        progressOverlay.addView(statusText)
        progressOverlay.addView(progressBar)
        progressOverlay.addView(percentText)
        progressOverlay.addView(loginButton)

        rootLayout.addView(progressOverlay)
    }

    private fun checkAndPrepareCache() {
        if (cacheDownloader.isCacheComplete()) {
            val dir = cacheDownloader.getLocalCacheDir()
            onComplete(dir)
        } else {
            statusText.text = "Missing Revision 718 Cache. Starting AutoCacheDownloader..."
            cacheDownloader.startDownloadAsync()
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun setupTouchControls() {
        glSurfaceView.setOnTouchListener { _, event ->
            when (event.pointerCount) {
                1 -> {
                    // Single Touch: Camera Yaw / Pitch rotation or Click-to-Move
                    when (event.action) {
                        MotionEvent.ACTION_DOWN -> {
                            lastTouchX = event.x
                            lastTouchY = event.y
                        }
                        MotionEvent.ACTION_MOVE -> {
                            val dx = event.x - lastTouchX
                            val dy = event.y - lastTouchY
                            renderer.cameraYaw += dx * 0.25f * ClientConfig.CAMERA_SENSITIVITY
                            renderer.cameraPitch = (renderer.cameraPitch + dy * 0.15f * ClientConfig.CAMERA_SENSITIVITY).coerceIn(15f, 85f)
                            lastTouchX = event.x
                            lastTouchY = event.y
                        }
                    }
                }
                2 -> {
                    // Two-Finger Pinch: Zoom in / Zoom out camera
                    when (event.actionMasked) {
                        MotionEvent.ACTION_POINTER_DOWN -> {
                            initialPinchDist = getFingerDistance(event)
                        }
                        MotionEvent.ACTION_MOVE -> {
                            val currentDist = getFingerDistance(event)
                            if (initialPinchDist > 0 && Math.abs(currentDist - initialPinchDist) > 10f) {
                                val delta = (initialPinchDist - currentDist) * 0.05f
                                renderer.cameraDistance = (renderer.cameraDistance + delta).coerceIn(6f, 32f)
                                initialPinchDist = currentDist
                            }
                        }
                    }
                }
            }
            true
        }
    }

    private fun getFingerDistance(event: MotionEvent): Float {
        val dx = event.getX(0) - event.getX(1)
        val dy = event.getY(0) - event.getY(1)
        return Math.sqrt((dx * dx + dy * dy).toDouble()).toFloat()
    }

    // -------------------------------------------------------------------------
    // AutoCacheDownloader Callbacks
    // -------------------------------------------------------------------------
    override fun onProgressUpdate(percentage: Int, message: String, bytesDownloaded: Long, totalBytes: Long) {
        runOnUiThread {
            progressBar.progress = percentage
            statusText.text = message
            percentText.text = "$percentage% (${bytesDownloaded / (1024 * 1024)}MB / ${totalBytes / (1024 * 1024)}MB)"
        }
    }

    override fun onComplete(cacheDirectory: File) {
        runOnUiThread {
            progressBar.visibility = View.GONE
            percentText.visibility = View.GONE
            statusText.text = "718 Cache Verified! Ready to play."
            loginButton.visibility = View.VISIBLE

            // Initialize cache archive sector reader
            cacheArchive = CacheArchive(cacheDirectory).apply {
                initialize()
            }

            // Setup network session
            gameSession = GameSession(this)
        }
    }

    override fun onError(errorMessage: String, exception: Exception?) {
        runOnUiThread {
            statusText.text = errorMessage
            Toast.makeText(this, errorMessage, Toast.LENGTH_LONG).show()
        }
    }

    // -------------------------------------------------------------------------
    // GameSession 718 Protocol Callbacks
    // -------------------------------------------------------------------------
    override fun onConnected() {
        runOnUiThread { statusText.text = "Connected! Sending Revision 718 Handshake..." }
    }

    override fun onLoginSuccess(playerRights: Int, playerId: Int) {
        runOnUiThread {
            progressOverlay.visibility = View.GONE
            Toast.makeText(this, "Logged into Revision 718 World! ID: $playerId", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onLoginFailed(returnCode: Int, reason: String) {
        runOnUiThread {
            loginButton.isEnabled = true
            statusText.text = "Login Failed: $reason"
            Toast.makeText(this, reason, Toast.LENGTH_LONG).show()
        }
    }

    override fun onPacketReceived(opcode: Int, payload: ByteArray) {
        Log.i(tag, "Received Packet Opcode $opcode (Size: ${payload.size})")
    }

    override fun onDisconnected(message: String) {
        runOnUiThread {
            progressOverlay.visibility = View.VISIBLE
            loginButton.isEnabled = true
            statusText.text = message
        }
    }

    override fun onResume() {
        super.onResume()
        glSurfaceView.onResume()
    }

    override fun onPause() {
        super.onPause()
        glSurfaceView.onPause()
        gameSession?.disconnect()
    }

    override fun onDestroy() {
        super.onDestroy()
        cacheArchive?.close()
        gameSession?.disconnect()
    }
}
