package com.apmwalletbridge

import android.content.Context.MODE_PRIVATE
import android.os.Handler
import android.util.Log
import androidx.core.content.edit
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule.RCTDeviceEventEmitter
import kotlin.concurrent.atomics.AtomicBoolean
import kotlin.concurrent.atomics.ExperimentalAtomicApi

@OptIn(ExperimentalAtomicApi::class)
class APMBridgeModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

    private val prefs by lazy { reactContext.getSharedPreferences(PREFS_NAME, MODE_PRIVATE) }
    private val handler by lazy { Handler(reactContext.mainLooper) }
    private val isUnlocked = AtomicBoolean(false)

    fun sendEvent(event: Event) {
        reactApplicationContext
            .getJSModule(RCTDeviceEventEmitter::class.java)
            .emit(event.name, null)
    }

    fun isUnlocked(): Boolean = isUnlocked.load()

    fun getToken(): String? = prefs.getString(PREFS_TOKEN, null)

    @ReactMethod
    fun unlockService(durationMs: Int, promise: Promise) {
        sendEvent(Event.OnTap)
        Log.d("APMBridgeModule", "Service unlocked for $durationMs ms")
        handler.removeCallbacks(runnable)
        handler.postDelayed(runnable, durationMs.toLong())
        promise.resolve(true)
    }

    private val runnable = Runnable {
        isUnlocked.store(false)
        sendEvent(Event.OnServiceLocked)
    }

    @ReactMethod
    fun updateToken(token: String, promise: Promise) {
        prefs.edit { putString(PREFS_TOKEN, token) }
        promise.resolve(true)
    }

    // JSI Installation will happen here or in a separate step
    @ReactMethod(isBlockingSynchronousMethod = true)
    fun setTokenSync(token: String): Boolean {
        prefs.edit { putString(PREFS_TOKEN, token) }
        return true
    }

    override fun getName(): String = MODULE_NAME

    private companion object {
        const val MODULE_NAME = "APMBridgeModule"
        const val PREFS_NAME = "APMBridge"
        const val PREFS_TOKEN = "token"
    }
}
