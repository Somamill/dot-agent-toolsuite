# Agent workflow and evidence roadmap

Planning snapshot: 2027-01-02. This public, static field guide supports agents and developers selecting proven tools. It is not a universal interception service, an app dashboard, a credential manager or a release automation platform. Tool implementation belongs to Mac Development Tools. Read [local coding workflow](LOCAL_CODING_WORKFLOW.md), [learning journal](LEARNING.md), [freshness](FRESHNESS.md), PRODUCT.md and DESIGN.md.

| Priority | Engine | Target result and pass condition |
|---|---|---|
| P0 | Task-oriented tool selector | Map inspect → implement → validate → measure → review to actual official tools. E.g. targeted ripgrep/ast-grep, native git diff/difft, typos/shfmt, tests, Playwright, Hyperfine. Show required host and fallback, prerequisites, limits and tool evidence. One command/example with official source; keyboard and no-JS readability. |
| P0 | Native verification guide | Distinguish Swift/host tests, Apple simulator and physical device, signing/validation and Store receipt; Android JVM vs SDK build vs emulator/device vs signed release; Linux/Windows host and native packaging. Verify hardware/SDK presence, free space and task-owned artifacts. Use one sequential Mac build/sign/upload lane, existing approved keychain route, no prompt bypass. A successful compile is not a device run or upload. |
| P0 | Receipt integrity | Maintain existing allowlisted five-field JSONL schema and canonical IDs/dates/tool IDs/operation/result; reject invalid or extra fields, duplicate/damaged entries and partial writes through reviewed merge logic. Exercise concurrent writers and replay/idempotence in isolated fixtures. A validated receipt means observed process exit only, not correctness or release. No fabricated backfills or raw outputs. |
| P1 | Version/provenance engine | Preserve pinned upstream revisions, hashes, license and observed verification; don't convert upstream claims into verified ratings without actual use. Maintain review dates and drift status at task boundaries. Publish only data/activity.jsonl and data/kit.json through approved learning publisher. Never expose a private checkout, tokens, paths or internal names. |
| P1 | Reproducible evidence guide | Describe preflight host/version, exact target, commit, clean or dirty state, test fixture, command, exit, metric and limitation in local private record; publish only sanitized five-field receipt and reviewed lessons. Use before/after baseline with repeated warm/cold measurements, explicit thresholds and no destructive test commands. |
| P1 | Visual guide and safe handoff | Provide a copyable, concise procedure for each workflow: task, scope, required source docs, implementation, acceptance, known blockers and handoff. Keep editorial design and readable mobile output, no fake metrics. Include a separate step for Hallmark/Impeccable where supported and native UI inspection where necessary. |
| P2 | Maintained catalog / packages | Preserve static dependency-free architecture. Keep generated content tied to canonical source, hash-check packages, source/license metadata and locale scope. Public work instructions remain company-neutral; no tenant claims or personal data. No polling, webhooks, CI enablement or credential expansion. |

## Concrete task routing

- Web: build locally, serve on loopback, run Playwright against known desktop/mobile widths, keyboard and no-JS states; inspect screenshots and console. A screenshot alone is not functional evidence.
- Apple: determine real schemes and destinations; test simulator and device separately, use task-owned derived data, keep external workspace capacity checked; preserve existing signing identity and native prompts. Validate archive and inspect actual upload/processing status only when requested and authorized.
- Android: inspect Gradle/SDK/JDK requirements, execute host tests/lint, assemble separately from signing, use emulator/device for permission/codec/playback/visual checks. Do not claim release from jar compilation.
- Cross-platform: inventory actual targets and declare unsupported ones; shared engine contracts use deterministic fixtures, native UX tests prove each supported platform.
- Design/media: use kit-approved tools when installed and verify actual render; respect licences, original assets and music rights. No fake quality gates.

Pending proposals must be reconciled with main before implementation; do not modify unrelated public content. Review current upstream docs for real tool support, versions and licenses.

## Agent-executable task queue

All items are proposals/existing draft candidates; this pass inspected sources, not build or runtime results. Recheck current main and open PRs before selecting one; keep public logs restricted to the documented five fields.

### TS-01 — P0 | Canonical receipts (candidates #3, #7)
- Source: `lib/catalog.mjs` validates five fields, regex UUID/date, tool/kind/outcome and preserves historical tooling IDs during reads; `test/catalog.test.mjs`. #3 addresses older receipts, #7 malformed ID/calendar date.
- Work: reconcile drafts, then add missing negative cases for impossible date, uppercase/invalid ID, unknown new tool, extra field, duplicate ID conflict and legacy-only reading. Ensure an actual historical entry stays readable but cannot authorize insertion of unallowlisted receipts.
- Checks: `node --test test/catalog.test.mjs`; `npm test`; `npm run build`. Acceptance: input rejection is deterministic, valid published activity still reads/merges, output strictly five fields, no tool argument/output retained. No fake journal entries.

### TS-02 — P0 | Concurrent publication safety (candidate #5)
- Source: `scripts/record.mjs`, `scripts/run-tool.mjs`, `scripts/publish-learning.mjs`, `lib/storage.mjs`, `test/storage.test.mjs`; #5 adds `test/publish-learning.test.mjs`. Current atomic write renames temp file, mode 0600; preservation of concurrently added entries is separate from a successful write.
- Work: reconcile #5 and use synthetic temp dirs/fake publisher only; test a receipt added between read/push/final replace, duplicate retry, network failure, interrupted write and cleanup. Validate arbitrary paths/logs cannot become publish targets. Test canonical validator after TS-01.
- Checks: `node --test test/storage.test.mjs`; on adopted candidate `node --test test/publish-learning.test.mjs`; `npm test`; `npm run build`. Acceptance: both legitimate receipts preserved exactly once, original safe file survives failure, only allowlisted publish data touched. Do not invoke real publication while testing.

### TS-03 — P0 | Native task workflow and evidence routing (gap)
- Source: `docs/workflows/background-ios-testing.md` already recommends one simulator by UDID/serial XCTest and xcresult; `docs/ANDROID_AGENT_REQUIREMENTS.md` records historical tool availability, not a current device guarantee; `lib/workflows.mjs` explicitly lists three slugs, `scripts/build.mjs` generates guide output.
- Work: add one canonical Android emulator/device or desktop native workflow guide and register supported slug. Route host checks before native runtime (Xcode `xcodebuild -list`, `xcrun simctl list devices available`; Android `adb devices`, `./gradlew tasks`, project-provided test/lint). Use documented project target and exact commit; no generic installation/SDK reset. Document cancellation, lack of device/SDK, signed/upload status vs build. Check free workspace capacity; existing approved serial Mac lane only.
- Checks: `npm test`; `npm run build`; inspect actual generated guide/command escaping and verify desktop/mobile route and keyboard navigation; local real target example when authorized records sanitized receipt only. Accept a native execution claim only with test result/device evidence; unsupported host must show blocked. Dependencies: TS-01 and TS-02 when recording.

### TS-04 — P1 | Reproducible cross-platform evidence gate (candidate #6)
- Source in #6 only: `docs/PARITY_CHECK.md`, `scripts/check-parity.mjs`, `test/parity.test.mjs`; checker accepts local contract + reports for exact kit/source revisions and hashed behavior/tokens.
- Work: reconcile reviewed draft, then test mismatch, missing mandatory platform check, blocked runtime, stale SHA, fake/duplicate platform, missing evidence ID and malformed hashes. Keep actual artifacts in owner-controlled workspace; don't publish raw evidence IDs or private paths. Match normalized *semantic* tokens across platform source languages, not source byte identity.
- Checks after adoption: `node --test test/parity.test.mjs`; `node scripts/check-parity.mjs contract.json reports.json` on synthetic fixtures; `npm test`; `npm run build`. Acceptance means checker returns 0 for complete matching declared fixture, 1 for blocked/mismatch, 2 for invalid data; actual consumer native results still required. Depends on TS-03 task routing.

### TS-05 — P1 | Discoverable, accessible tools and reproducible command hints (candidate #4)
- Source: `lib/catalog.mjs` filter, `app.js`, `index.html`, `styles.css`, `scripts/build.mjs`, `data/tools.json`. #4 changes navigation/filtering; `lib/workflows.mjs` renders escaped HTML and supported Markdown.
- Work: reconcile #4 and test one scenario filtering by task + category + evidence status, no-results, clear and back navigation. Command hints state OS/prereq and no unsupported tool claims. Preserve keyboard focus, actual result count announcement, reduced motion and no-JS readability. No new runtime package.
- Checks: `node --test test/catalog.test.mjs`; `npm test`; `npm run build`; `npm run dev` in task-owned local dev session, Playwright/real browser desktop/mobile keyboard/focus/no-JS and console inspection. Accept verified links, exact filter result, select/copy behavior and readable native guidance. Record missing browser check explicitly.

### Execute exactly one item
Read AGENTS + handoff, choose highest unblocked task ID, inspect current PR/head and reproduce the precise gap. Implement on task-owned branch, run tests, note actual host/commands/results and native evidence vs blocked, then update evidence in roadmap/PR. Push normal non-force branch and verify exact remote head. Observe tools through supported receipts only. No live publication, CI service, app release or account change from this queue.

## Android native product development and Play readiness

Use [ANDROID_PRODUCT_ROADMAP.md](ANDROID_PRODUCT_ROADMAP.md) for the prioritized Android-native workflow, Material 3/adaptive/accessibility, actual runtime performance, current target API dates, signed bundle and Play checklist, user privacy/localization and test-only monetization. It supplements the existing task IDs without changing scope or release authority. Never claim Android parity from a host compile or an unsigned artifact.

## Implementation evidence update — 2027-01-02 (TS-03 / AT-01)

- **Source candidate, open draft:** [#9](https://github.com/Somamill/dot-agent-toolsuite/pull/9), exact candidate `d285dabb589b8c7c696d403b9aa992df2ace3687`, tested against main `2a6ff4cc508cd45ebd186e26a56519e81eccff54`. Existing Android reference docs were not included in the generated searchable guide catalog (three hard-coded slugs). Added the native Android testing guide, registered slug, README and AGENTS discovery, and executable regression. User-authorized disposable device only; host compilation distinct from native instrumentation with positive/expected test count and no failures.
- **Observed test receipt:** cloud Linux Node 24.24; new test failed on original source (guide not registered), then `npm test` passed 15/15, `npm run build` passed. Generated HTML guide, source Markdown, workflow JSON (4 guides), sitemap, root link, escaping and diff checks verified. Actual Chromium executable unavailable; desktop/mobile interaction and native Android execution are not verified. No device install, signed build, upload, publication or receipt journal change.
- **Next:** real browser legibility/navigation check, then route an app-specific existing instrumentation test on approved Android target; keep exact result private and publish only permitted observed safe receipt when authorized.

## Video-backed design and engineering research (pass 2)

See [VIDEO_RESEARCH_PASS_2.md](VIDEO_RESEARCH_PASS_2.md) for additional timecoded first-party transcript procedures, authentic published competitor visual evidence, Android written companion references, and specific refinements mapped to existing task IDs. No task IDs were added or renumbered; this is planning and research, not a native test, build or release.
