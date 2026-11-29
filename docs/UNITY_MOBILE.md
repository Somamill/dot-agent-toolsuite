# Unity mobile on Apple Silicon

Use this profile to give a contributor's agent the same required capabilities as the POBUMO maintainer. The game repository owns platform support, exact editor and package pins, and product identity. Use the [dot. agent development standard](https://github.com/Somamill/dot-brand-kit/blob/main/docs/AGENT_DEVELOPMENT.md) for how to work.

## Reproduce the toolchain

1. Install Xcode from Apple. Select its developer directory and run its first-launch setup. Use `xcodebuild -version` and `xcrun simctl list devices available` to verify access to the already installed iOS runtimes and devices.
2. Install missing shared utilities with `brew bundle --file=profiles/unity-mobile/Brewfile`. Use installed compatible tools when available. The Brewfile reproduces capabilities. The game pins engine and runtime dependencies.
3. Install Apple Silicon Unity Hub, sign in, and let it activate the chosen Unity license. Hub includes the Unity CLI. Run `unity --version` and `unity editors --installed`.
4. From the game repo, read the exact editor version in `Unity/ProjectSettings/ProjectVersion.txt`. Install that editor with Android Build Support, SDK, NDK and OpenJDK, plus iOS Build Support. Use the supported release change set when the archive requires one. The current POBUMO command is:

   ```sh
   unity install 6000.3.29f1 -a arm64 -m ios android --cm
   ```

   Hub can handle signing in, license acceptance, or an installer authorization prompt if the CLI session cannot. Verify the editor and both modules before removing a redundant install. Keep a separate existing project's engine until its owner has handled that dependency.
5. From POBUMO, run `scripts/unity doctor`, `scripts/unity setup`, and `scripts/unity check`. Use `scripts/unity android` for an ARM64 APK and `scripts/unity ios` for a device Xcode export. Pick one suitable existing iPhone simulator and run `scripts/ios-sim <UDID>`.

## Use the right tool for the job

| Work | Default | Verification |
| --- | --- | --- |
| Unity setup, gameplay, builds | Project wrapper around Unity batch mode | Exit code and short check summary. Keep the full log local. |
| iOS simulator | Xcode and `xcrun simctl` | Reuse an explicitly selected device. Capture a native launch or interaction. |
| Android | Unity-provided SDK, NDK and JDK, plus `adb` | Build the APK and check install/launch when a device is available. |
| 3D art | Blender background renders; FFmpeg when capture or conversion is needed | Review the relevant image or clip. Keep these tools out of the runtime dependency graph. |
| Source and release review | Git, GitHub CLI or connector, ripgrep, jq and ShellCheck | Review diffs and narrow logs. Keep project versions, build numbers and checksums. |

Run one costly Unity import/build at a time on a 16 GB Mac. Reuse a checkout's Unity cache for sequential work and separate checkouts for concurrent jobs. Keep credentials, signing, SDKs, logs, build outputs, and simulator identifiers out of public source. Use native or physical-device checks for input, haptics, or performance claims. Use an editor or device interface only when a task needs visual evidence or a user-controlled step.

## References

- [Unity CLI](https://docs.unity.com/en-us/unity-cli/use-unity-cli)
- [Unity batch builds](https://docs.unity.com/en-us/engine/6000.3/manual/building-and-publishing/build-command-line)
- [Unity iOS device and simulator builds](https://docs.unity.com/en-us/engine/6000.3/manual/platform-specific/iphone/ios-building-and-delivering/build-process)
- [POBUMO contributor setup](https://github.com/Somamill/POBUMO/blob/main/CONTRIBUTING.md)
