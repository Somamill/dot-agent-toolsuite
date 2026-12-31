import { readFile } from 'node:fs/promises';

// Evidence is local and deliberately separate from public tool receipts.
// A pass means the declared evidence matrix is complete and consistent,
// not that this script independently ran any platform's tests.
const sha = /^[a-f0-9]{40}$/;
const digest = /^[a-f0-9]{64}$/;
const id = /^[a-z][a-z0-9-]{0,63}$/;
const evidenceId = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/;
const matches = (pattern, value) => typeof value === 'string' && pattern.test(value);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const require = (condition, message) => { if (!condition) throw new Error(message); };
const statuses = ['passed', 'failed', 'blocked'];

function validateContract(c) {
  require(object(c) && c.schemaVersion === 1, 'Invalid contract schema');
  require(matches(sha, c.kitRevision), 'Invalid kit revision');
  require(matches(digest, c.fixtureSha256) && matches(digest, c.behaviorSha256) &&
          matches(digest, c.tokensSha256), 'Invalid contract digest');
  require(Array.isArray(c.platforms) && c.platforms.length >= 2, 'At least two platforms required');
  const platforms = new Set();
  for (const platform of c.platforms) {
    require(object(platform) && matches(id, platform.id) && !platforms.has(platform.id),
            'Invalid or duplicate contract platform');
    platforms.add(platform.id);
    require(matches(sha, platform.sourceRevision), 'Invalid platform source revision');
    require(Array.isArray(platform.checks) && platform.checks.length > 0 &&
            platform.checks.every(check => typeof check === 'string' && id.test(check)) &&
            new Set(platform.checks).size === platform.checks.length, 'Invalid platform checks');
  }
}

function validatedStatus(value) {
  require(object(value) && statuses.includes(value.status), 'Invalid check status');
  require(value.status !== 'passed' || (typeof value.evidenceId === 'string' &&
          evidenceId.test(value.evidenceId)), 'Passed check requires an evidence ID');
  return value.status;
}

function assess(c, reports) {
  validateContract(c);
  require(Array.isArray(reports), 'Reports must be an array');
  const byPlatform = new Map();
  for (const r of reports) {
    require(object(r) && c.platforms.some(p => p.id === r.platform) &&
            !byPlatform.has(r.platform), 'Unknown or duplicate report platform');
    require(matches(sha, r.sourceRevision) && matches(sha, r.kitRevision), 'Invalid report revision');
    byPlatform.set(r.platform, r);
  }
  const platforms = c.platforms.map(p => {
    const r = byPlatform.get(p.id);
    if (!r) return { platform: p.id, provenance: 'missing', behavior: 'missing',
      tokens: 'missing', platformChecks: Object.fromEntries(p.checks.map(k => [k, 'missing'])) };
    const provenance = r.sourceRevision === p.sourceRevision && r.kitRevision === c.kitRevision
      ? 'passed' : 'mismatch';
    const status = (actual, expected, checkFixture = false) => {
      if (actual === undefined) return 'missing';
      const state = validatedStatus(actual);
      if (state !== 'passed') return state;
      require(matches(digest, actual.sha256), 'Invalid passed result digest');
      if (checkFixture) require(matches(digest, actual.fixtureSha256), 'Invalid fixture digest');
      return actual.sha256 === expected &&
          (!checkFixture || actual.fixtureSha256 === c.fixtureSha256) ? 'passed' : 'mismatch';
    };
    require(r.platformChecks === undefined || object(r.platformChecks), 'Invalid platform checks object');
    const native = r.platformChecks ?? {};
    require(Object.keys(native).every(k => p.checks.includes(k)), 'Undeclared platform check');
    return { platform: p.id, provenance,
      behavior: status(r.behavior, c.behaviorSha256, true),
      tokens: status(r.tokens, c.tokensSha256),
      platformChecks: Object.fromEntries(p.checks.map(k => [k,
        Object.hasOwn(native, k) ? validatedStatus(native[k]) : 'missing'])) };
  });
  const passed = platforms.every(p => [p.provenance, p.behavior, p.tokens,
    ...Object.values(p.platformChecks)].every(value => value === 'passed'));
  return { schemaVersion: 1, status: passed ? 'passed' : 'incomplete-or-mismatch', platforms };
}

try {
  require(process.argv.length === 4, 'Usage: node scripts/check-parity.mjs contract.json reports.json');
  const [contract, reports] = await Promise.all(process.argv.slice(2).map(async path =>
    JSON.parse(await readFile(path, 'utf8'))));
  const result = assess(contract, reports);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.status === 'passed' ? 0 : 1;
} catch (error) {
  // Do not echo file paths or input contents from parse/read errors.
  const message = error instanceof SyntaxError || error.code ? 'Cannot read or parse parity inputs' : error.message;
  console.error(message);
  process.exitCode = 2;
}
