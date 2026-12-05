# Android development and Google Play

Use Android Studio for project navigation, device management, visual debugging and profilers. Use the Android CLI and each project's Gradle Wrapper for repeatable, focused builds and checks. Keep SDK, Gradle Plugin, Kotlin and Java versions pinned by the project; do not add a global Gradle installation in place of `./gradlew`.

## Installed on this Mac

- Android Studio 2026.2.2.11 (Rabbit 2 Patch 3), installed from the official Homebrew cask.
- Android CLI 1.1.16919734 from Android SDK command-line tools. It supplies agent-facing project, build, device, emulator, layout inspection, preview, documentation and skill commands. The Google `android-cli` skill is installed for Codex in `~/.codex/skills/android-cli`.
- Shared Android SDK: `~/Library/Android/sdk`, exposed through `ANDROID_HOME` and `ANDROID_SDK_ROOT` in `~/.zprofile`. It has Android platforms 35–37, Build Tools 35–37, NDK 27.1, and an existing API 36 Play Store ARM64 image. An Android emulator was already running during setup; do not stop or replace it as part of routine work.
- Android CLI 1.1.16919734 manages SDK packages through `android sdk`; the legacy `sdkmanager` entry point now delegates to Android CLI and prints a deprecation notice. The normal SDK also has `avdmanager`, `apkanalyzer`, Emulator 35.5.10, Platform Tools, and `adb` 37.0.1 on the active shell path.
- bundletool 1.18.3 for inspecting and locally testing Android App Bundles.
- Maestro 2.13.0 for concise device-level UI flows.
- fastlane 2.242.0, including `supply`, for Google Play Developer API operations.
- Google Cloud CLI 594.0.1 for Cloud project setup and API discovery; installed with Homebrew as `gcloud`.
- Official Android CLI Codex skills: `android-cli`, `testing-setup`, `android-permissions-security`, and `android-intent-security`. These are loaded when relevant rather than added to every prompt.

The Unity editor also has its own SDK under `Unity.app/../PlaybackEngines/AndroidPlayer/SDK`. Keep that editor-pinned SDK separate from `~/Library/Android/sdk`; use the standard SDK for native Android work and the editor's SDK when Unity requires its pinned toolchain.

Use `android --no-metrics info` to check the active SDK, `android --no-metrics docs "<topic>"` for current first-party Android guidance, and `android --no-metrics skills list --agent=codex` to inspect available agent skills. Use `android --no-metrics update` to update the CLI and `android --no-metrics skills update` to refresh its skills. `--no-metrics` disables the Android CLI's usage telemetry.

Use `gcloud` only for Cloud project and API administration once signed in to the correct Google account. Before store work, verify the selected project and `androidpublisher.googleapis.com`; a successful `gcloud` login alone does not grant Play Console access. Never store service-account keys in this repository.

For Android Studio's built-in agent, open **View → Tool Windows → Agent**. The agent requires Google sign-in and its own service/quota choices. Codex remains the CLI-first option; avoid installing broad skill bundles when the just-in-time `android-cli` skill is enough. Android Studio's built-in agent and Android CLI are separate integrations. ([Android CLI overview](https://developer.android.com/tools/agents/android-cli), [Android Studio Agent Mode](https://developer.android.com/studio/gemini/agent-mode))

## Project workflow

1. Read the repository's `AGENTS.md`, pinned Android Gradle Plugin/Kotlin/JDK versions, Gradle Wrapper, and existing build/test scripts.
2. Run targeted checks through the project wrapper, such as `./gradlew test` or a project-defined build task. Use `android --no-metrics describe` to locate project targets and artifacts; use `android --no-metrics build` only when the project supports the Android CLI's build integration.
3. Use `adb` for focused device queries and installs. Use Maestro for readable, repeatable UI flows; preserve app data on any device the user already has running.
4. For distribution through Google Play, produce a signed `.aab` and inspect/test it with `bundletool` before upload. Keep signing material outside the repository. Check current Play target API, testing-track and developer-verification requirements before every release. ([Android App Bundles](https://developer.android.com/guide/app-bundle), [bundletool command-line build guide](https://developer.android.com/build/building-cmdline))

## Connect Fastlane to Google Play

No Google account, Play Console service account, API key or store permission was configured during this tool setup. A Play Console owner must establish the account connection:

1. Select or create the Google Cloud project and enable the Google Play Developer API.
2. Create a service account, then invite its address in Play Console with only the app-level permissions needed for the intended operation. Google documents both steps; do not grant account-wide administrator access by default.
3. For workstation-only Fastlane use, place the JSON service-account key in a protected location outside every repository, restrict its file permissions, and set `PLAY_STORE_JSON_KEY_FILE` to its path. Prefer short-lived/keyless identity for approved automation; GitHub Actions remain disabled unless the owner separately authorizes them.
4. In the app's Fastlane `Appfile`, use `json_key_file(ENV["PLAY_STORE_JSON_KEY_FILE"])` and the app's actual package name. Validate the connection with `fastlane run validate_play_store_json_key json_key:"$PLAY_STORE_JSON_KEY_FILE"` before configuring a release lane.

Do not add a key, secret, package-name guess, upload lane, or automatic release to this shared tooling repository. A successful credential check does not authorize publishing. Obtain release-specific authorization before uploading to any Play track.

As of November 2026, verify developer identity and package registration against Google's current Android Developer Console/Play Console requirements before distribution; official guidance says verified identity and app registration apply to Play-distributed apps as well. ([Google Play Developer API setup](https://developers.google.com/android-publisher/getting_started), [Fastlane Supply](https://docs.fastlane.tools/actions/supply/), [Play Console developer-verification guide](https://developer.android.com/static/developer-verification/guides/pdf-guides/pdc-guide.pdf))
