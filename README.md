# MYRO CAST

MYRO CAST is a Firefox for Android video-source detector with a small Android companion app that sends supported, directly reachable media URLs to Google Cast devices.

## Project layout

- `extension/` — Firefox for Android WebExtension (based on the video-detection approach in [ethanm6/caster-extension](https://github.com/ethanm6/caster-extension)).
- `android/` — Android companion app using the Google Cast Sender SDK.
- `LICENSE` — GPL-3.0-or-later; the extension derives from a GPL-licensed project.

## Current status

Initial project scaffold. The Android app receives links through `myrocast://cast` and uses the Google Cast framework. The Firefox extension detects ordinary video elements and offers a MYRO CAST action. Network-stream detection, richer source selection, packaging and device testing are still in progress.

## Requirements

- Firefox for Android 142 or newer.
- Android device with Google Play services.
- Google TV / Chromecast on the same Wi-Fi network.
- The media URL must be reachable by the receiver. DRM-protected, blob/MSE-only and page-session-bound streams generally cannot be sent as a plain URL.

## Build the Android companion

Open the `android/` folder in Android Studio and let Gradle sync. Build the debug APK from the Build menu or run:

```bash
./gradlew assembleDebug
```

## Install the Firefox extension

In Firefox Nightly for Android, install the signed XPI from Releases or use the temporary add-on workflow available in the browser. The extension package is built from the `extension/` directory.

## Notes

The companion app uses Google's Cast Sender framework rather than implementing the Cast network protocol itself. The Cast SDK handles discovery and session management; the app submits a media URL after a session is established.

Google Cast documentation: https://developers.google.com/cast/docs/android_sender
