'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

describe('web entry security headers', () => {
  for (const file of ['index.html', '404.html']) {
    it(`${file} sets CSP, referrer policy, and loads security.js first`, () => {
      const html = read(file);
      assert.match(html, /http-equiv="Content-Security-Policy"/);
      assert.match(html, /default-src 'self'/);
      assert.match(html, /object-src 'none'/);
      assert.match(html, /upgrade-insecure-requests/);
      assert.match(html, /https:\/\/unpkg\.com/);
      assert.match(html, /server\.arcgisonline\.com|img-src 'self' data: blob: https:/);
      assert.match(html, /name="referrer" content="strict-origin-when-cross-origin"/);
      const securityAt = html.indexOf('/track-ready/security.js');
      const expoAt = html.indexOf('/track-ready/_expo/static/js/web/');
      assert.ok(securityAt > 0, 'security.js script tag missing');
      assert.ok(expoAt > securityAt, 'security.js must load before Expo bundles');
    });
  }
});

describe('published bundle and service worker invariants', () => {
  it('escapes OsmMap srcDoc JSON and popup labels', () => {
    const dir = path.join(root, '_expo/static/js/web');
    const bundleName = fs.readdirSync(dir).find((name) => {
      if (!name.endsWith('.js')) return false;
      return fs.readFileSync(path.join(dir, name), 'utf8').includes('OsmMap');
    });
    assert.ok(bundleName, 'OsmMap web bundle missing');
    const bundle = read(path.join('_expo/static/js/web', bundleName));
    assert.match(bundle, /JSON\.stringify\(e\)\.replace\(\/</);
    const frame = path.join(root, 'osm-map-frame.js');
    if (fs.existsSync(frame)) {
      // v1.2.3+: the Leaflet iframe logic is an external script (CSP without 'unsafe-inline').
      const frameJs = fs.readFileSync(frame, 'utf8');
      assert.match(frameJs, /bindPopup\(\(pin\.label\|\|''\)\.replace/);
      if (!/osm-map-frame\.js/.test(bundle)) assert.match(bundle, /bindPopup\(\(pin\.label\|\|''\)\.replace/);
    } else {
      assert.match(bundle, /bindPopup\(\(pin\.label\|\|''\)\.replace/);
    }
    assert.match(bundle, /sandbox:"allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"/);
    assert.doesNotMatch(bundle, /bindPopup\(pin\.label \|\| ''\)/);
  });

  it('keeps the service worker same-origin and precaches security.js', () => {
    const sw = read('sw.js');
    assert.match(sw, /url\.origin !== self\.location\.origin/);
    assert.match(sw, /\.\/security\.js/);
    assert.match(sw, /track-ready-shell-/);
    assert.match(sw, /\.\/goatcounter-spa\.js/);
  });

  it('does not commit private keys, Android keystores, or signing passwords', () => {
    const skip = new Set(['.git']);
    const hits = [];
    function walk(dir) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (skip.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
          continue;
        }
        if (!/\.(js|html|json|md|txt|xml|gradle|properties)$/i.test(entry.name) && entry.name !== 'security.js') {
          continue;
        }
        const text = fs.readFileSync(full, 'utf8');
        if (/BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY/.test(text)) hits.push(full + ' private key');
        if (/storePassword\s*=\s*['"][^'"]+['"]/.test(text)) hits.push(full + ' storePassword');
        if (/keyPassword\s*=\s*['"][^'"]+['"]/.test(text)) hits.push(full + ' keyPassword');
      }
    }
    walk(root);
    assert.deepEqual(hits, []);
  });
});

describe('security.js runtime guards', () => {
  it('exports URL and JSON helpers for regression tests', () => {
    const security = require('../../security.js');
    assert.equal(typeof security.isSafeExternalUrl, 'function');
    assert.equal(typeof security.sanitizeStoredJson, 'function');
  });
});
