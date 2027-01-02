import test from 'node:test';
import assert from 'node:assert/strict';
import { readWorkflows, renderGuide } from '../lib/workflows.mjs';

test('Android native verification guide is discoverable and has safe, executable routing', async () => {
  const root = new URL('../', import.meta.url);
  const guides = await readWorkflows(root);
  assert.equal(new Set(guides.map(guide => guide.slug)).size, guides.length);
  const android = guides.find(guide => guide.slug === 'background-android-testing');
  assert.ok(android, 'Android needs a native guide beside the iOS and browser guides');
  assert.match(android.title, /Android/);
  assert.match(android.description, /approved/);
  assert.match(android.source, /adb -s "\$ANDROID_SERIAL" shell am instrument -w/);
  assert.match(android.source, /zero tests/i);
  assert.match(android.source, /no release/i);
  assert.match(android.source, /physical device/i);
  const html = renderGuide(android.body);
  assert.match(html, /<h2>Prerequisites<\/h2>/);
  assert.match(html, /<pre tabindex="0" aria-label="Shell example"><code>/);
  assert.match(html, /adb -s &quot;\$ANDROID_SERIAL&quot; shell am instrument -w/);
  assert.match(html, /<h2>Pass condition<\/h2>/);
});
