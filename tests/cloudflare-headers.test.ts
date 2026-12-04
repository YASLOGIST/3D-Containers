import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
const lines = text.trim().split(/\r?\n/);
const entries = new Map(lines.slice(1).map(line => {
  const match = /^\s{2}([A-Za-z-]+):\s*(.+)$/.exec(line);
  assert.ok(match, 'Cloudflare Pages header must have two-space indent: ' + line);
  return [match[1].toLowerCase(), match[2].trim()];
}));

test('Cloudflare Pages applies security headers to all static routes', () => {
  assert.equal(lines[0], '/*');
  assert.equal(entries.size, 4);
  assert.equal(entries.get('strict-transport-security'), 'max-age=31536000');
  assert.equal(entries.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(entries.get('x-content-type-options'), 'nosniff');
  assert.equal(entries.get('referrer-policy'), 'strict-origin-when-cross-origin');
});

test('no subdomain-wide HSTS preload or unreviewed CSP that can break WebGL', () => {
  const hsts = entries.get('strict-transport-security');
  assert.doesNotMatch(hsts, /includeSubDomains|preload/i);
  assert.equal(entries.has('content-security-policy'), false);
  assert.equal(entries.has('cross-origin-opener-policy'), false);
  assert.equal(entries.has('permissions-policy'), false);
});
