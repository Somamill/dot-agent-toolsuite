# Cross-platform parity evidence

This optional local checker makes the scope of a cross-platform claim explicit. It does not install a kit, execute native tests, measure visual similarity, or infer behavior from a successful tool receipt. Run each consumer's own requirements and test commands first; adoption of an approved kit revision is distinct from shared behavior, matching design tokens and working platform-specific implementations. No new CI, scheduled job or publication is required.

## 1. Agree on the contract before running tests

Define the exact consumer source revision per target and approved Brand Kit revision, at least two target platforms, the common synthetic fixture, the expected behavior result, expected portable token values and mandatory checks per target. For different repositories, record the exact source revision for each target; for a common source tree the revisions can match. Scope the contract to the common feature, not the entire app. Do not imply identical binary or UI from source identity. Use canonical, deterministic UTF-8 artifacts; e.g. stable JSON key ordering, explicit units/roles, normalized line endings. Agree on the representation before hashing. Hash the common **semantic** token values (not Swift, Kotlin and CSS source bytes or screenshots), and verify platform-rendered UI separately. Never silently change the expected contract to match a failing implementation.

Contract shape (replace the illustrative placeholders with actual lowercase hex digests/revisions):

```json
{
  "schemaVersion": 1,
  "kitRevision": "<40-digit approved kit SHA>",
  "fixtureSha256": "<64-digit SHA-256>",
  "behaviorSha256": "<64-digit expected canonical output SHA-256>",
  "tokensSha256": "<64-digit expected canonical semantic tokens SHA-256>",
  "platforms": [
    {"id": "ios", "sourceRevision": "<40-digit iOS git SHA>", "checks": ["build", "device-playback", "ui-accessibility"]},
    {"id": "android", "sourceRevision": "<40-digit Android git SHA>", "checks": ["build", "emulator-playback", "ui-accessibility"]}
  ]
}
```

Use relevant checks for the app. For web and desktop, test each runtime independently; for native apps include the actual build/runtime, critical feature and accessibility/design checks (including platform conventions). Distinguish device tests from simulator tests, signed packaging from compilation, and release from both. If a platform cannot run, mark it blocked or leave the report absent. A Linux preview is not iOS or Android evidence.

## 2. Collect actual results

Run the same fixture on every target and capture the canonical observed output and normalized token values independently from each target's implementation. Compute SHA-256 over the produced artifacts with an available standard tool (e.g. `shasum -a 256 file`). Node's built-in crypto works on the toolsuite's supported hosts:

```sh
node -e "console.log(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(process.argv[1])).digest('hex'))" result.json
```

Store the reports as a JSON array in a local file, with one object per platform. Example shape for one row:

```json
{
  "platform": "ios",
  "sourceRevision": "<actual tested source SHA>",
  "kitRevision": "<actual verified kit SHA>",
  "behavior": {"status": "passed", "fixtureSha256": "<actual fixture hash>", "sha256": "<actual result hash>", "evidenceId": "ios-fixture-001"},
  "tokens": {"status": "passed", "sha256": "<actual token hash>", "evidenceId": "ios-token-001"},
  "platformChecks": {
    "build": {"status": "passed", "evidenceId": "ios-build-001"},
    "device-playback": {"status": "blocked"},
    "ui-accessibility": {"status": "passed", "evidenceId": "ios-ui-001"}
  }
}
```

Evidence IDs are local references to real retained test logs, build/test-result bundles, output artifacts or inspected screenshots. They are not URLs, paths, tokens or raw output. Include evidence IDs for each passed check; use `failed` or `blocked` without inventing evidence. The checker cannot establish that self-reported evidence is genuine; the reviewer must inspect the referenced artifacts, their environment and scope. Never publish private results, code, media or personal identifiers in the public toolsuite or its receipt journal.

## 3. Run and interpret the gate

```sh
node scripts/check-parity.mjs contract.json reports.json
```

Run from the toolsuite checkout, or invoke the script by its path. It prints a local JSON summary with separate provenance, behavior, tokens and declared platform checks. Exit 0 means all declared evidence exists, agrees with the contract and reports passing results. Exit 1 means incomplete, blocked, failed or mismatching evidence; exit 2 means invalid input. A matching digest is not visual or performance equivalence; accept only the exact named checks and platforms in the matrix. A passed result is not permission to deploy, publish or enable continuous integration.

See [shared policy verification](workflows/shared-policy-verification.md) for the authoritative consumer adoption workflow. Keep app-specific behavior, test fixtures and platform differences in the consumer rather than imposing one UI or binary across distinct runtimes.
