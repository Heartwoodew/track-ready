'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const security = require('../../security.js');

describe('URL scheme validation', () => {
  const base = 'https://heartwoodew.github.io/track-ready/';

  it('allows https, mailto, tel, geo, and sms URLs', () => {
    assert.equal(security.isSafeExternalUrl('https://heartwoodew.github.io/track-ready-sxs/', base), true);
    assert.equal(security.isSafeExternalUrl('mailto:crew@example.com', base), true);
    assert.equal(security.isSafeExternalUrl('tel:+61400000000', base), true);
    assert.equal(security.isSafeExternalUrl('geo:-27.47,153.02', base), true);
    assert.equal(security.isSafeExternalUrl('sms:+61400000000', base), true);
  });

  it('allows http URLs used by older source citations', () => {
    assert.equal(security.isSafeExternalUrl('http://www.offroad-engineering.com/52700-104.html', base), true);
  });

  it('rejects javascript, data, file, vbscript, and blob URLs', () => {
    assert.equal(security.isSafeExternalUrl('javascript:alert(1)', base), false);
    assert.equal(security.isSafeExternalUrl('JAVASCRIPT:alert(1)', base), false);
    assert.equal(security.isSafeExternalUrl('data:text/html,<script>alert(1)</script>', base), false);
    assert.equal(security.isSafeExternalUrl('file:///etc/passwd', base), false);
    assert.equal(security.isSafeExternalUrl('vbscript:msgbox(1)', base), false);
    assert.equal(security.isSafeExternalUrl('blob:https://heartwoodew.github.io/abc', base), false);
  });

  it('rejects empty, relative junk, and malformed values', () => {
    assert.equal(security.isSafeExternalUrl('', base), false);
    assert.equal(security.isSafeExternalUrl('   ', base), false);
    assert.equal(security.isSafeExternalUrl(null, base), false);
    assert.equal(security.isSafeExternalUrl('https://', base), false);
  });
});

describe('storage and import sanitization', () => {
  it('returns the fallback for malformed JSON instead of throwing', () => {
    assert.deepEqual(security.sanitizeStoredJson('{not json', []), []);
    assert.equal(security.sanitizeStoredJson('', null), null);
    assert.equal(security.sanitizeStoredJson(null, 'fallback'), 'fallback');
  });

  it('strips prototype-pollution keys from imported objects', () => {
    const parsed = security.sanitizeStoredJson('{"name":"Rig","__proto__":{"admin":true},"nested":{"prototype":{"x":1},"ok":true}}', null);
    assert.equal(parsed.name, 'Rig');
    assert.equal(Object.prototype.hasOwnProperty.call(parsed, '__proto__'), false);
    assert.equal(parsed.nested.ok, true);
    assert.equal(Object.prototype.hasOwnProperty.call(parsed.nested, 'prototype'), false);
    assert.equal({}.admin, undefined);
  });

  it('escapes HTML and script-breaks in map labels', () => {
    assert.equal(security.escapeHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
    const encoded = security.safeJsonForScript({ label: '</script><script>alert(1)</script>' });
    assert.equal(encoded.includes('</script>'), false);
    assert.equal(encoded.includes('\\u003c/script\\u003e'), true);
  });
});
