# Test a web app with headless Playwright

Verify a real browser workflow in the background with an isolated session, a targeted assertion, and a small result an agent can check.

## Prerequisites

- Read the project's instructions and run its existing browser test first when it covers the requested behavior.
- Use the project's pinned Playwright setup when present. The example below uses Playwright CLI, Chromium, and a local server. Run the Mac Development Tools web preflight when working on a Mac with that toolkit.
- Choose a test URL and fixture that you are authorized to use. Keep any test server running in its own terminal or tracked background session.

## Run the workflow

1. Start the project with its documented command. For this toolsuite, run `npm run dev` in another terminal. It builds the site and serves it at `http://127.0.0.1:4173`.
2. Create a new named browser session. Set the viewport to the size relevant to the task before asserting layout or responsive behavior.
3. Assert the behavior a user depends on. For this site, look up a workflow, confirm the other matches are hidden, and follow the remaining link. Save the full output locally when diagnosing a failure.
4. Close only the browser session and server process you started.

```sh
(
  set -eu
  session="dot-web-$(uuidgen)"
  trap 'playwright-cli -s="$session" close >/dev/null 2>&1 || true' EXIT

  playwright-cli -s="$session" open http://127.0.0.1:4173/
  playwright-cli -s="$session" run-code 'async page => {
    await page.getByRole("searchbox", { name: "Search workflow guides" }).fill("xcresult");
    const result = page.getByRole("link", { name: "Test an iOS app in the background" });
    const count = page.getByRole("status").filter({ hasText: /^1 workflow$/ });
    await count.waitFor({ state: "visible" });
    await result.click();
    await page.getByRole("heading", { level: 1, name: "Test an iOS app in the background" }).waitFor();
    return { workflow: "iOS testing", matchedGuides: 1 };
  }'
)
```

## Pass condition

The search returns one visible workflow, the link opens the iOS testing guide, and the heading is present. When adapting this test, use the resulting UI state, saved record, or other user-visible outcome as the assertion. A server response or successful browser launch alone leaves the workflow unverified.

## If you get stuck

- If the page never loads, check the server output and URL. If the page loads but the assertion fails, inspect the relevant DOM, console errors, or network request before changing the locator.
- Capture the relevant viewport when judging visual layout, clipping, or motion. Browser emulation covers web behavior. Use native tests for native apps.
- Report the checked behavior, browser and viewport, result, and any uncovered case. Keep credentials, raw logs, and private screenshots in local storage.

## References

- [Playwright CLI](https://github.com/microsoft/playwright-cli)
- [Playwright locators](https://playwright.dev/docs/locators)
