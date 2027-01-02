# Test an Android app in the background

Run one native Android test on an approved disposable emulator or device and distinguish host compilation from actual Android behavior.

## Prerequisites

- Read the app repository instructions, pinned Gradle Wrapper, JDK/SDK, module, flavor, test runner, existing test task and supported API range. Use the app-specific task rather than blindly using the example.
- Confirm the approved disposable emulator/device with `adb devices -l` and use its exact serial for all device commands. Wait if another job owns the device. Do not create, reset, uninstall or clear data on a shared device. Install/replace app packages only when the destination is explicitly approved for testing.
- `android --no-metrics info`, `java -version`, `adb version`, and `./gradlew --version` establish availability, not successful app execution. Check that JDK/Gradle/SDK requirements match. If a device is absent or offline, report native verification blocked.
- Build with the existing variant tasks, such as `./gradlew :app:assembleDebug :app:assembleDebugAndroidTest` when those tasks exist. Verify the actual two artifact paths and test runner. Host unit tests and lint are separate results.

## Run the workflow

Use the project's instrumented test entry point when it can scope to the approved device. Do not assume a generic connected-test task isolates one device. The example explicitly targets a disposable device and uses app-owned debug/test APKs produced by the existing build. Run using actual fixture paths and exactly one test class; verify the target device and test package before installation. Keep artifacts and raw device output local.

```sh
(
  set -eu
  : "${ANDROID_SERIAL:?Set the approved disposable test device serial}"
  : "${APP_APK:?Set the built app debug APK path}"
  : "${TEST_APK:?Set the built instrumentation APK path}"
  : "${TEST_RUNNER:?Set the existing instrumentation component}"
  : "${TEST_CLASS:?Set the existing test class}"
  test "$(adb -s "$ANDROID_SERIAL" get-state)" = device
  test -f "$APP_APK" && test -f "$TEST_APK"

  run_dir=$(mktemp -d "${TMPDIR:-/tmp}/dot-android-test.XXXXXX")
  log="$run_dir/instrumentation.log"
  adb -s "$ANDROID_SERIAL" install -r "$APP_APK"
  adb -s "$ANDROID_SERIAL" install -r -t "$TEST_APK"
  status=0
  adb -s "$ANDROID_SERIAL" shell am instrument -w \
    -e class "$TEST_CLASS" "$TEST_RUNNER" >"$log" 2>&1 || status=$?
  cat "$log"
  test "$status" -eq 0
  grep -Eq '^OK \([1-9][0-9]* tests?\)' "$log"
  printf 'Native instrumentation result retained locally.\n'
)
```

## Pass condition

Verify that the app launched on the selected Android runtime, the expected instrumentation class ran, at least one expected test passed, and there are no errors/failures. Inspect the full result; a command's exit code alone is not enough, and zero tests, skipped or wrong-target checks are unverified. Confirm expected test count and actual assertion scope. Host unit/lint results, debug package generation, device launch and instrumented test are separate statuses.

## If you get stuck

- For build or install errors, inspect the actual Gradle wrapper, SDK/JDK, selected variant and device API. Do not change credentials, clear user data or use another connected device without permission.
- For core UI behavior, test navigation, IME/edge-to-edge, rotation/resizing, offline, permission denial and relaunch with synthetic fixtures. A physical device is necessary for representative performance, hardware-dependent behavior, and actual e-ink or device-specific behavior.
- No release, Play upload, live billing or ad activation follows from this result. For a separately authorized release, verify the signed AAB, target API and Play testing requirements independently.
- Keep raw logs, APKs, device IDs, private app paths, credentials and media local. Report exact source/variant, Android API/device class, test count, pass/fail and limits, not a blanket native parity claim.

## References

- [Build from the command line](https://developer.android.com/build/building-cmdline)
- [Run tests from command line](https://developer.android.com/studio/test/command-line)
- [Android Debug Bridge](https://developer.android.com/tools/adb)
- [Android native accessibility](https://developer.android.com/guide/topics/ui/accessibility/apps)
