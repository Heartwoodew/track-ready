/**
 * GoatCounter SPA helper for Track Ready.
 *
 * Expo Router changes routes with the History API, so count.js would only
 * record the first document load. This script:
 * - sets no_onload so the automatic first hit does not race a later count()
 * - waits for window load so the first count is the settled route
 * - records later path changes once each
 */
(function () {
  'use strict';

  window.goatcounter = window.goatcounter || {};
  window.goatcounter.no_onload = true;

  var lastPath = currentPath();
  var lastCounted = null;
  var started = false;

  function currentPath() {
    return location.pathname + location.search || '/';
  }

  function ready() {
    return window.goatcounter && typeof window.goatcounter.count === 'function';
  }

  function countPath(path, referrer) {
    if (!ready() || path === lastCounted) return false;
    lastCounted = path;
    var vars = { path: path, title: document.title };
    if (referrer) vars.referrer = referrer;
    window.goatcounter.count(vars);
    return true;
  }

  function onRouteChange() {
    var path = currentPath();
    if (path === lastPath) return;
    var referrer = location.origin + lastPath;
    lastPath = path;
    if (started) countPath(path, referrer);
  }

  function wrapHistory(method) {
    var original = history[method];
    if (typeof original !== 'function') return;
    history[method] = function () {
      var result = original.apply(this, arguments);
      onRouteChange();
      return result;
    };
  }

  function startCounting() {
    if (started) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (ready()) {
        clearInterval(timer);
        started = true;
        lastPath = currentPath();
        countPath(lastPath);
        return;
      }
      if (tries >= 50) clearInterval(timer);
    }, 100);
  }

  wrapHistory('pushState');
  wrapHistory('replaceState');
  window.addEventListener('popstate', onRouteChange);

  if (document.readyState === 'complete') startCounting();
  else window.addEventListener('load', startCounting);
})();
