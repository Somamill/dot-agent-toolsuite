# Test an iOS app in the background

Run an existing native test on a specific shared iPhone simulator and read the result bundle without screen sharing.

## Prerequisites

- Use macOS and the project's documented Xcode version, workspace or project, scheme, and test command.
- Read the repo's simulator instructions. Use the approved shared device by UDID, wait if another run owns it, and use one destination with parallel testing disabled. Ask the owner before creating or changing shared devices.
- If Mac Development Tools is installed, run its `preflight.py simulator` command. A passing preflight establishes tool availability. The native test below establishes app behavior.

## Run the workflow

1. Use the project's test entry point if it already handles destination and result capture. MobileBuildMCP or Xcode MCP can help discover the scheme and destination. The shell example uses native Xcode commands.
2. Use `xcodebuild -list` to confirm the scheme and `xcrun simctl list devices available` to verify the approved UUID and runtime. Substitute the scheme, test identifier, and UDID in the example. Add the project's `-workspace` or `-project` argument if needed.
3. Start with a relevant XCTest or Swift Testing target, class, or test identifier. Broaden coverage based on the change and the repository's release checks.
4. Retain the `xcresult` bundle and logs locally. Read the test summary even when the build or tests fail.

```sh
(
  set -eu
  : "${SCHEME:?Set SCHEME to the existing Xcode scheme}"
  : "${SIMULATOR_UDID:?Set SIMULATOR_UDID to the approved shared simulator}"
  : "${TEST_ID:?Set TEST_ID to the existing target or test identifier}"
  run_dir=$(mktemp -d "${TMPDIR:-/tmp}/dot-ios-test.XXXXXX")
  result="$run_dir/result.xcresult"
  printf 'Test artifacts: %s\n' "$run_dir"

  status=0
  xcodebuild test -scheme "$SCHEME" \
    -destination "platform=iOS Simulator,id=$SIMULATOR_UDID" \
    -parallel-testing-enabled NO -only-testing:"$TEST_ID" \
    -resultBundlePath "$result" >"$run_dir/xcodebuild.log" 2>&1 || status=$?
  if [ -d "$result" ]; then
    xcrun xcresulttool get test-results summary --path "$result"
  fi
  exit "$status"
)
```

## Pass condition

Xcode exits successfully, the result summary reports at least one expected test executed with no failures, and the destination is the intended simulator. Verify the focused test actually checks the relevant behavior. Skipped, filtered-out, and zero-test runs leave that behavior unverified.

## If you get stuck

- If another job is testing on the simulator, wait for it. For destination or build failures, inspect the selected scheme, runtime, and focused log. Keep shared simulator state intact.
- Use a paired physical device for hardware-dependent behavior or required review evidence. Xcode simulator results cover the simulator and selected tests.
- Report the scheme, model and runtime, selected test, and counts. Keep raw logs, private paths, and result bundles local.

## References

- [Apple on running tests and interpreting results](https://developer.apple.com/documentation/xcode/running-tests-and-interpreting-results)
- [Mac Development Tools](https://github.com/Somamill/mac-development-tools)
