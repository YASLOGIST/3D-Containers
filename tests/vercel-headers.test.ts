import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const policy = new Map(config.headers?.find(x => x.source === '/(.*)')?.headers?.map(x => [x.key.toLowerCase(), x.value]));

test('all Vercel responses carry conservative transport and browser security headers', () => {
  assert.ok(policy);
  assert.equal(policy.get('strict-transport-security'), 'max-age=31536000');
  assert.equal(policy.get('x-content-type-options'), 'nosniff');
  assert.equal(policy.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(policy.get('referrer-policy'), 'strict-origin-when-cross-origin');
});

test('do not apply unreviewed CSP or cross-origin restrictions that break 3D rendering', () => {
  assert.equal(policy.has('content-security-policy'), false);
  assert.equal(policy.has('cross-origin-opener-policy'), false);
  assert.equal(policy.has('permissions-policy'), false);
  assert.equal(config.rewrites, undefined);
  assert.equal(config.redirects, undefined);
});
