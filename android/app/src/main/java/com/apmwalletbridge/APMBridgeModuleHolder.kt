package com.apmwalletbridge

import com.facebook.react.bridge.ReactApplicationContext

object APMBridgeModuleHolder {
    private var _module: APMBridgeModule? = null

    fun init(reactContext: ReactApplicationContext): APMBridgeModule {
        _module = APMBridgeModule(reactContext)
        return _module!!
    }

    fun getInstance() = _module
}
