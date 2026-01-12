package com.apmwalletbridge

sealed class Event(val name: String) {
    data object OnTap : Event("onTapDetected")
    data object OnDeactivated : Event("onDeactivated")
    data object OnServiceLocked : Event("onServiceLocked")
}