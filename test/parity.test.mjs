import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../scripts/check-parity.mjs', import.meta.url));
const fixture = () => {
  const c = { schemaVersion: 1, kitRevision: 'b'.repeat(40),
    fixtureSha256: 'c'.repeat(64), behaviorSha256: 'd'.repeat(64), tokensSha256: 'e'.repeat(64),
    platforms: [{ id: 'ios', sourceRevision: 'a'.repeat(40), checks: ['build', 'device-playback'] },
      { id: 'android', sourceRevision: '1'.repeat(40), checks: ['build', 'emulator-playback'] }] };
  const evidence = { status: 'passed', evidenceId: 'synthetic-test' };
  const reports = c.platforms.map(p => ({
    platform: p.id, sourceRevision: p.sourceRevision, kitRevision: c.kitRevision,
    behavior: { ...evidence, fixtureSha256: c.fixtureSha256, sha256: c.behaviorSha256 },
    tokens: { ...evidence, sha256: c.tokensSha256 },
    platformChecks: Object.fromEntries(p.checks.map(k => [k, { ...evidence }]))
  }));
  return { c, reports };
};

async function run(t, mutate = () => {}) {
  const { c, reports } = fixture();
  mutate(c, reports);
  const root = await mkdtemp(join(tmpdir(), 'toolsuite-parity-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const [contract, results] = ['contract.json', 'reports.json'].map(name => join(root, name));
  await writeFile(contract, JSON.stringify(c));
  await writeFile(results, JSON.stringify(reports));
  const result = spawnSync(process.execPath, [cli, contract, results], { encoding: 'utf8' });
  return { exit: result.status, body: result.stdout ? JSON.parse(result.stdout) : null, error: result.stderr };
}

test('CLI accepts matching fixture, tokens, provenance and every platform check', async t => {
  const r = await run(t);
  assert.equal(r.exit, 0, r.error);
  assert.equal(r.body.status, 'passed');
  assert.equal(r.body.platforms.length, 2);
});
test('missing platform cannot pass, even with matching first platform', async t => {
  const r = await run(t, (c, reports) => reports.pop());
  assert.equal(r.exit, 1);
  assert.equal(r.body.platforms[1].provenance, 'missing');
});
test('shared fixture and token results are separately checked', async t => {
  const r = await run(t, (c, reports) => {
    reports[0].behavior.sha256 = 'f'.repeat(64);
    reports[1].tokens.sha256 = 'f'.repeat(64);
  });
  assert.equal(r.exit, 1);
  assert.deepEqual(r.body.platforms.map(p => [p.behavior, p.tokens]),
    [['mismatch', 'passed'], ['passed', 'mismatch']]);
});
test('same result from different fixture still fails', async t => {
  const r = await run(t, (c, reports) => { reports[1].behavior.fixtureSha256 = 'a'.repeat(64); });
  assert.equal(r.exit, 1);
  assert.equal(r.body.platforms[1].behavior, 'mismatch');
});
test('stale source or policy cannot pass', async t => {
  const r = await run(t, (c, reports) => {
    reports[0].sourceRevision = 'f'.repeat(40);
    reports[1].kitRevision = 'f'.repeat(40);
  });
  assert.equal(r.exit, 1);
  assert.deepEqual(r.body.platforms.map(p => p.provenance), ['mismatch', 'mismatch']);
});
test('failed, blocked and missing platform checks remain distinct', async t => {
  const r = await run(t, (c, reports) => {
    reports[0].platformChecks.build = { status: 'failed' };
    reports[0].platformChecks['device-playback'] = { status: 'blocked' };
    delete reports[1].platformChecks['emulator-playback'];
  });
  assert.equal(r.exit, 1);
  assert.deepEqual(r.body.platforms.map(p => p.platformChecks), [
    { build: 'failed', 'device-playback': 'blocked' },
    { build: 'passed', 'emulator-playback': 'missing' }
  ]);
});
test('passed checks without evidence, duplicate reports and undeclared checks reject input', async t => {
  for (const mutate of [
    (c, reports) => delete reports[0].behavior.evidenceId,
    (c, reports) => reports.push(reports[0]),
    (c, reports) => { reports[0].platformChecks.extra = { status: 'passed', evidenceId: 'fake' }; },
    (c, reports) => { c.platforms = [c.platforms[0]]; },
    (c, reports) => { reports[0].behavior.sha256 = 'not-a-digest'; },
    (c, reports) => { reports[0].behavior.sha256 = [c.behaviorSha256]; }
  ]) {
    const r = await run(t, mutate);
    assert.equal(r.exit, 2);
    assert.equal(r.body, null);
  }
});
