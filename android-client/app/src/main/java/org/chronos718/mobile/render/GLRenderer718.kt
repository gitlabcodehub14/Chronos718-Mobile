package org.chronos718.mobile.render

import android.opengl.GLES20
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.util.Log
import org.chronos718.mobile.ClientConfig
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10

/**
 * OpenGL ES 2.0/3.0 Renderer for Chronos 718 Mobile.
 * Recreates the pre-EoC / 718 visual rendering pipeline:
 * - Dynamic atmospheric distance fog (start, end, regional color)
 * - Directional sunlight and ambient terrain shading
 * - High-detail perspective matrix projection adapted for widescreen mobile devices
 */
class GLRenderer718 : GLSurfaceView.Renderer {

    private val tag = "GLRenderer718"

    private val projectionMatrix = FloatArray(16)
    private val viewMatrix = FloatArray(16)
    private val mvpMatrix = FloatArray(16)

    // Camera State
    var cameraYaw = 0f
    var cameraPitch = 45f
    var cameraDistance = 14f
    var cameraTargetX = 0f
    var cameraTargetY = 0f
    var cameraTargetZ = 0f

    // Fog & Lighting Parameters (Matching Revision 718 HD defaults)
    var fogColor = floatArrayOf(0.72f, 0.82f, 0.93f, 1.0f) // Soft sky blue
    var fogStart = 20.0f
    var fogEnd = 50.0f
    var sunDirection = floatArrayOf(0.4f, 0.8f, 0.45f)
    var ambientColor = floatArrayOf(0.35f, 0.35f, 0.38f)

    private var shaderProgram = 0
    private var uMVPMatrixHandle = 0
    private var uFogColorHandle = 0
    private var uFogParamsHandle = 0
    private var uSunDirHandle = 0
    private var uAmbientColorHandle = 0

    // Demo ground grid vertex buffer for immediate visual feedback
    private lateinit var vertexBuffer: FloatBuffer

    private val vertexShaderCode = """
        uniform mat4 uMVPMatrix;
        attribute vec4 aPosition;
        attribute vec3 aNormal;
        attribute vec4 aColor;
        
        varying vec4 vColor;
        varying float vDistance;
        varying vec3 vNormal;
        
        void main() {
            gl_Position = uMVPMatrix * aPosition;
            vColor = aColor;
            vDistance = length(gl_Position.xyz);
            vNormal = aNormal;
        }
    """.trimIndent()

    private val fragmentShaderCode = """
        precision mediump float;
        
        varying vec4 vColor;
        varying float vDistance;
        varying vec3 vNormal;
        
        uniform vec4 uFogColor;
        uniform vec2 uFogParams; // x = start, y = end
        uniform vec3 uSunDir;
        uniform vec3 uAmbientColor;
        
        void main() {
            // Directional diffuse lighting
            float diffuse = max(dot(normalize(vNormal), normalize(uSunDir)), 0.0);
            vec3 lightIntensity = uAmbientColor + vec3(diffuse * 0.65);
            vec4 litColor = vec4(vColor.rgb * lightIntensity, vColor.a);
            
            // Linear distance atmospheric fog
            float fogFactor = clamp((vDistance - uFogParams.x) / (uFogParams.y - uFogParams.x), 0.0, 1.0);
            gl_FragColor = mix(litColor, uFogColor, fogFactor);
        }
    """.trimIndent()

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        GLES20.glClearColor(fogColor[0], fogColor[1], fogColor[2], 1.0f)
        GLES20.glEnable(GLES20.GL_DEPTH_TEST)
        GLES20.glDepthFunc(GLES20.GL_LEQUAL)
        GLES20.glEnable(GLES20.GL_CULL_FACE)
        GLES20.glCullFace(GLES20.GL_BACK)

        initShaders()
        initDemoTerrainMesh()
        Log.i(tag, "GLRenderer718 surface initialized with OpenGL ES 2.0 / 3.0 pipeline.")
    }

    override fun onSurfaceChanged(gl: GL10?, width: Int, height: Int) {
        GLES20.glViewport(0, 0, width, height)
        val aspectRatio = width.toFloat() / height.toFloat()
        // 55 degree field of view standard for 718 HD viewport
        Matrix.perspectiveM(projectionMatrix, 0, 55.0f, aspectRatio, 0.5f, 150.0f)
    }

    override fun onDrawFrame(gl: GL10?) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT or GLES20.GL_DEPTH_BUFFER_BIT)

        // Calculate Camera Eye Position from spherical coordinates
        val pitchRad = Math.toRadians(cameraPitch.toDouble()).toFloat()
        val yawRad = Math.toRadians(cameraYaw.toDouble()).toFloat()

        val eyeX = cameraTargetX + cameraDistance * Math.cos(pitchRad.toDouble()).toFloat() * Math.sin(yawRad.toDouble()).toFloat()
        val eyeY = cameraTargetY + cameraDistance * Math.sin(pitchRad.toDouble()).toFloat()
        val eyeZ = cameraTargetZ + cameraDistance * Math.cos(pitchRad.toDouble()).toFloat() * Math.cos(yawRad.toDouble()).toFloat()

        Matrix.setLookAtM(
            viewMatrix, 0,
            eyeX, eyeY, eyeZ,
            cameraTargetX, cameraTargetY, cameraTargetZ,
            0f, 1f, 0f
        )

        Matrix.multiplyMM(mvpMatrix, 0, projectionMatrix, 0, viewMatrix, 0)

        // Use 718 Shader
        GLES20.glUseProgram(shaderProgram)
        GLES20.glUniformMatrix4fv(uMVPMatrixHandle, 1, false, mvpMatrix, 0)
        GLES20.glUniform4fv(uFogColorHandle, 1, fogColor, 0)
        GLES20.glUniform2f(uFogParamsHandle, fogStart, fogEnd)
        GLES20.glUniform3fv(uSunDirHandle, 1, sunDirection, 0)
        GLES20.glUniform3fv(uAmbientColorHandle, 1, ambientColor, 0)

        // Render Ground Grid
        renderTerrainGrid()
    }

    private fun initShaders() {
        val vertexShader = loadShader(GLES20.GL_VERTEX_SHADER, vertexShaderCode)
        val fragmentShader = loadShader(GLES20.GL_FRAGMENT_SHADER, fragmentShaderCode)

        shaderProgram = GLES20.glCreateProgram().also {
            GLES20.glAttachShader(it, vertexShader)
            GLES20.glAttachShader(it, fragmentShader)
            GLES20.glLinkProgram(it)
        }

        uMVPMatrixHandle = GLES20.glGetUniformLocation(shaderProgram, "uMVPMatrix")
        uFogColorHandle = GLES20.glGetUniformLocation(shaderProgram, "uFogColor")
        uFogParamsHandle = GLES20.glGetUniformLocation(shaderProgram, "uFogParams")
        uSunDirHandle = GLES20.glGetUniformLocation(shaderProgram, "uSunDir")
        uAmbientColorHandle = GLES20.glGetUniformLocation(shaderProgram, "uAmbientColor")
    }

    private fun initDemoTerrainMesh() {
        // Simple 10x10 tile mesh with grass/stone coloring
        val vertices = ArrayList<Float>()
        val size = 8
        for (x in -size until size) {
            for (z in -size until size) {
                val color = if ((x + z) % 2 == 0) floatArrayOf(0.28f, 0.48f, 0.18f, 1f) else floatArrayOf(0.32f, 0.52f, 0.22f, 1f)
                // Quad: 2 triangles
                addVertex(vertices, x.toFloat(), 0f, z.toFloat(), 0f, 1f, 0f, color)
                addVertex(vertices, (x + 1).toFloat(), 0f, z.toFloat(), 0f, 1f, 0f, color)
                addVertex(vertices, (x + 1).toFloat(), 0f, (z + 1).toFloat(), 0f, 1f, 0f, color)

                addVertex(vertices, x.toFloat(), 0f, z.toFloat(), 0f, 1f, 0f, color)
                addVertex(vertices, (x + 1).toFloat(), 0f, (z + 1).toFloat(), 0f, 1f, 0f, color)
                addVertex(vertices, x.toFloat(), 0f, (z + 1).toFloat(), 0f, 1f, 0f, color)
            }
        }

        val floatArray = vertices.toFloatArray()
        val bb = ByteBuffer.allocateDirect(floatArray.size * 4).apply {
            order(ByteOrder.nativeOrder())
        }
        vertexBuffer = bb.asFloatBuffer().apply {
            put(floatArray)
            position(0)
        }
    }

    private fun addVertex(list: ArrayList<Float>, x: Float, y: Float, z: Float, nx: Float, ny: Float, nz: Float, c: FloatArray) {
        list.add(x); list.add(y); list.add(z) // Pos
        list.add(nx); list.add(ny); list.add(nz) // Normal
        list.add(c[0]); list.add(c[1]); list.add(c[2]); list.add(c[3]) // Color
    }

    private fun renderTerrainGrid() {
        val stride = (3 + 3 + 4) * 4 // 40 bytes per vertex
        vertexBuffer.position(0)
        val posHandle = GLES20.glGetAttribLocation(shaderProgram, "aPosition")
        GLES20.glEnableVertexAttribArray(posHandle)
        GLES20.glVertexAttribPointer(posHandle, 3, GLES20.GL_FLOAT, false, stride, vertexBuffer)

        vertexBuffer.position(3)
        val normalHandle = GLES20.glGetAttribLocation(shaderProgram, "aNormal")
        GLES20.glEnableVertexAttribArray(normalHandle)
        GLES20.glVertexAttribPointer(normalHandle, 3, GLES20.GL_FLOAT, false, stride, vertexBuffer)

        vertexBuffer.position(6)
        val colorHandle = GLES20.glGetAttribLocation(shaderProgram, "aColor")
        GLES20.glEnableVertexAttribArray(colorHandle)
        GLES20.glVertexAttribPointer(colorHandle, 4, GLES20.GL_FLOAT, false, stride, vertexBuffer)

        val vertexCount = vertexBuffer.capacity() / 10
        GLES20.glDrawArrays(GLES20.GL_TRIANGLES, 0, vertexCount)

        GLES20.glDisableVertexAttribArray(posHandle)
        GLES20.glDisableVertexAttribArray(normalHandle)
        GLES20.glDisableVertexAttribArray(colorHandle)
    }

    private fun loadShader(type: Int, shaderCode: String): Int {
        return GLES20.glCreateShader(type).also { shader ->
            GLES20.glShaderSource(shader, shaderCode)
            GLES20.glCompileShader(shader)
        }
    }
}
