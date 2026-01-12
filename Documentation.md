## Overview
The APM Wallet Bridge is a secure, private-loop payment system integration for Android. It uses Host Card Emulation (HCE) to exchange secure dynamic tokens at merchant terminals via NFC.

## Architecture

### 1. HCE Native Service (Android)
- **`APMHostApduService`**: Implements `HostApduService`. It handles the NFC communication protocol.
- **AID**: Registered with `F00102030405` in `apduservice.xml`.
- **APDU Handling**:
    - `SELECT AID`: Returns `90 00` (Ready).
    - `GET_TOKEN` (`00 B0 00 00`): Returns the payment token if the service is unlocked, otherwise returns `69 82`.

### 2. Bridge Communication
- **`APMBridge`**: A thread-safe Kotlin object acting as a shared cache between the background HCE service and the React Native UI.
- **`APMBridgeModule`**: The React Native bridge module.
    - `setTokenSync`: A synchronous method allowed by JSI to push tokens into the native cache.
    - `unlockService`: Unlocks the HCE service for a specific duration (default 30s).
    - **Events**: Emits `onTapDetected` and `onDeactivated` to the JS layer.

### 3. Security & Storage
- **Token Fetching**: Tokens are fetched from a mock API and stored securely using `react-native-keychain`.
- **Keystore**: On Android, `react-native-keychain` uses the Android Keystore system to protect the tokens.
- **Unlock Logic**: The payment service is "Locked" by default. The user must "Slide to Pay" to unlock the service for a 30-second window.

### 4. UI/UX
- **Pulse Animation**: Uses Lottie for a high-quality visual indication of the "Ready to Tap" state.
- **Transaction Summary**: Automatically displayed after a successful tap (on `onDeactivated`).

## Technical Requirements Coverage
- [x] HostApduService implementation.
- [x] AID Registration (`F00102030405`).
- [x] Synchronous JSI/Native Bridge for performance.
- [x] Secure token storage (Keystore/Keychain).
- [x] "Slide to Pay" unlock mechanism.
- [x] Animation for active state (Lottie).
- [x] Transaction summary screen.
