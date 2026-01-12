A React Native implementation of a private-loop payment system using NFC HCE (Host Card Emulation).

### Prerequisites
- Node.js >= 20
- Ruby & CocoaPods (for iOS metadata, though this project targets Android HCE)
- Android Studio & SDK (API Level 29+)
- A physical Android device with NFC for real terminal testing (Emulator does not support NFC).

### Installation
1. Clone the repository.
2. Install dependencies:
   ```sh
   npm install
   ```
3. (Optional) Install iOS pods:
   ```sh
   cd ios && pod install && cd ..
   ```

### Running the App
1. Start Metro:
   ```sh
   npm start
   ```
2. Run on Android:
   ```sh
   npm run android
   ```

### Testing

#### Native Kotlin Tests
Run unit tests for the bridge logic:
```sh
cd android && ./gradlew test
```

#### React Native Jest Tests
Run unit tests for JS services:
```sh
npm test
```