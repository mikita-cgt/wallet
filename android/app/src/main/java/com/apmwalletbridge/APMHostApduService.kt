package com.apmwalletbridge

import android.nfc.cardemulation.HostApduService
import android.os.Bundle
import android.util.Log

class APMHostApduService : HostApduService() {
    private val module by lazy { APMBridgeModuleHolder.getInstance() }

    override fun processCommandApdu(commandApdu: ByteArray?, extras: Bundle?): ByteArray {
        val apdu = commandApdu ?: return STATUS_FAILED
        module?.sendEvent(Event.OnTap)
        return when {
            SELECT_AID_COMMAND contentEquals apdu -> STATUS_SUCCESS
            GET_TOKEN_COMMAND contentEquals apdu && module?.isUnlocked() != true -> STATUS_LOCKED
            GET_TOKEN_COMMAND contentEquals apdu && module?.isUnlocked() == true ->
                module?.getToken()?.let { it.toByteArray() + STATUS_SUCCESS } ?: STATUS_FAILED
            else -> STATUS_FAILED
        }
    }

    override fun onDeactivated(reason: Int) {
        Log.d(TAG, "Deactivated: reason $reason")
        module?.sendEvent(Event.OnDeactivated)
    }

    companion object {
        private const val TAG = "APMHostApduService"
        private val SELECT_AID_COMMAND = byteArrayOf(
            0x00.toByte(), 0xA4.toByte(), 0x04.toByte(), 0x00.toByte(),
            0x06.toByte(), 0xF0.toByte(), 0x01.toByte(), 0x02.toByte(),
            0x03.toByte(), 0x04.toByte(), 0x05.toByte(),
        )
        private val GET_TOKEN_COMMAND = byteArrayOf(
            0x00.toByte(), 0xB0.toByte(), 0x00.toByte(), 0x00.toByte(),
        )

        private val STATUS_SUCCESS = byteArrayOf(0x90.toByte(), 0x00.toByte())
        private val STATUS_LOCKED = byteArrayOf(0x69.toByte(), 0x82.toByte())
        private val STATUS_FAILED = byteArrayOf(0x6F.toByte(), 0x00.toByte())
    }
}
