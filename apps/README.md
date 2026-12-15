# Raynuc Learning apps

The apps open with the live scribble logo, then show the live Raynuc site
(https://raynuclearning.vercel.app). Every website update reaches the apps straight away;
you only rebuild an app to change its icon, name or splash screen.

| Platform | Folder | What you get |
| --- | --- | --- |
| Android phones and tablets | `apps/mobile` (Capacitor) | `Raynuc-Learning.apk` |
| iPhone and iPad | `apps/mobile` (Capacitor) | Xcode project in `apps/mobile/ios` |
| Windows | `apps/desktop` (Electron) | `Raynuc-Learning-Setup.exe`, `Raynuc-Learning-Portable.exe` |

## Building

GitHub builds them for you: the **Apps** workflow (`.github/workflows/apps.yml`) runs on every
push to `main` that touches `apps/`, and from the Actions tab with "Run workflow". The files
appear under the run's Artifacts. Pushing a tag such as `v1.1.0` also attaches the APK and the
Windows files to a GitHub Release, so these links always give the newest version:

- https://github.com/ceoraynuc/raynuclearning/releases/latest/download/Raynuc-Learning.apk
- https://github.com/ceoraynuc/raynuclearning/releases/latest/download/Raynuc-Learning-Setup.exe

On your own computer:

```bash
# Android (needs Android Studio or the Android SDK)
cd apps/mobile && npm ci && npm run android:apk

# iPhone and iPad (needs a Mac with Xcode)
cd apps/mobile && npm ci && npm run ios:open

# Windows
cd apps/desktop && npm ci && npm run dist:win
```

## Before the stores

- **Google Play:** create a release keystore, then `npm run android:release` gives the `.aab` to upload.
- **App Store:** needs an Apple Developer account and a Mac (or a cloud Mac service such as Codemagic)
  to sign and upload. Apple asks that apps do more than show a website, so plan app-only
  features (notifications, offline practice) before submitting.
- **Windows:** the installer is unsigned, so Windows SmartScreen shows "More info, Run anyway" the
  first time. A code-signing certificate removes that warning.

## Logo

`raynuc-logo.js` (the live scribble r) is the same file as `public/raynuc-logo.js` on the website.
Copy it into `apps/mobile/www/` and `apps/desktop/app/` when it changes.
