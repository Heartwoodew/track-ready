'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const SNIPPET =
  '<script data-goatcounter="https://trackready.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>';

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function htmlFiles() {
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (entry.name.endsWith('.html')) files.push(path.relative(root, full));
    }
  }
  walk(root);
  return files.sort();
}

describe('GoatCounter analytics wiring', () => {
  it('adds the tracking snippet and SPA helper to every HTML entry', () => {
    const files = htmlFiles();
    assert.ok(files.length >= 2, 'expected published HTML entries');
    for (const file of files) {
      const html = read(file);
      assert.match(html, /http-equiv="Content-Security-Policy"/);
      assert.match(html, /default-src 'self'/);
      assert.match(html, /object-src 'none'/);
      assert.match(html, /upgrade-insecure-requests/);
      assert.match(html, /script-src[^"]*https:\/\/gc\.zgo\.at/);
      assert.match(html, /connect-src[^"]*https:\/\/trackready\.goatcounter\.com/);
      assert.match(html, /img-src[^"]*https:\/\/trackready\.goatcounter\.com/);
      assert.equal(html.includes(SNIPPET), true, `${file} is missing the GoatCounter snippet`);
      assert.match(html, /src="\/track-ready\/goatcounter-spa\.js"/);
      assert.doesNotMatch(html, /allow_local/);
      const spaAt = html.indexOf('/track-ready/goatcounter-spa.js');
      const countAt = html.indexOf('gc.zgo.at/count.js');
      const securityAt = html.indexOf('/track-ready/security.js');
      const expoAt = html.indexOf('/track-ready/_expo/static/js/web/');
      assert.ok(securityAt > 0 && expoAt > securityAt, `${file} must keep security.js before Expo`);
      assert.ok(spaAt > 0 && countAt > spaAt, `${file} must load the SPA helper before count.js`);
    }
  });

  it('counts the first path once and later History API routes without double-counting', () => {
    const counts = [];
    const listeners = {};
    const history = {
      pushState(state, title, url) {
        if (url) location.assignPath(url);
      },
      replaceState(state, title, url) {
        if (url) location.assignPath(url);
      },
    };
    const location = {
      origin: 'https://heartwoodew.github.io',
      pathname: '/track-ready/',
      search: '',
      assignPath(url) {
        const parsed = new URL(url, this.origin + this.pathname + this.search);
        this.pathname = parsed.pathname;
        this.search = parsed.search;
      },
    };
    const window = {
      goatcounter: undefined,
      addEventListener(type, fn) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(fn);
      },
    };
    const document = { title: 'Track Ready', readyState: 'complete' };
    const sandbox = {
      window,
      document,
      location,
      history,
      setInterval(fn) {
        sandbox._tick = fn;
        return 1;
      },
      clearInterval() {
        sandbox._tick = null;
      },
    };
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(read('goatcounter-spa.js'), sandbox);

    assert.equal(window.goatcounter.no_onload, true);

    history.replaceState({}, '', '/track-ready/login');
    window.goatcounter.count = (vars) => counts.push(vars.path);
    sandbox._tick();
    assert.deepEqual(counts, ['/track-ready/login']);

    history.replaceState({}, '', '/track-ready/login');
    history.pushState({}, '', '/track-ready/garage');
    history.pushState({}, '', '/track-ready/garage');
    assert.deepEqual(counts, ['/track-ready/login', '/track-ready/garage']);

    location.assignPath('/track-ready/settings');
    for (const fn of listeners.popstate || []) fn();
    assert.deepEqual(counts, ['/track-ready/login', '/track-ready/garage', '/track-ready/settings']);
  });
});
