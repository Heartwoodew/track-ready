/**
 * Track Ready web security helpers.
 * Loaded before the Expo bundles so URL opens and JSON.parse reject unsafe payloads.
 */
(function (root) {
  'use strict';

  var SAFE_PROTOCOLS = {
    'https:': true,
    'http:': true,
    'mailto:': true,
    'tel:': true,
    'sms:': true,
    'geo:': true,
  };

  var BLOCKED_PROTOCOLS = {
    'javascript:': true,
    'data:': true,
    'file:': true,
    'vbscript:': true,
    'blob:': true,
  };

  function isSafeExternalUrl(raw, base) {
    if (raw == null) return false;
    var value = String(raw).trim();
    if (!value) return false;
    var lowered = value.toLowerCase();
    if (
      lowered.indexOf('javascript:') === 0 ||
      lowered.indexOf('data:') === 0 ||
      lowered.indexOf('file:') === 0 ||
      lowered.indexOf('vbscript:') === 0
    ) {
      return false;
    }
    try {
      var url = new URL(value, base || 'https://heartwoodew.github.io/track-ready/');
      if (BLOCKED_PROTOCOLS[url.protocol]) return false;
      return SAFE_PROTOCOLS[url.protocol] === true;
    } catch (err) {
      return false;
    }
  }

  function stripDangerousKeys(value, depth) {
    if (depth > 40) return null;
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) {
        value[i] = stripDangerousKeys(value[i], depth + 1);
      }
      return value;
    }
    if (Object.prototype.hasOwnProperty.call(value, '__proto__')) {
      try {
        delete value.__proto__;
      } catch (err) {}
    }
    var keys = Object.keys(value);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      if (key === '__proto__' || key === 'prototype') {
        delete value[key];
        continue;
      }
      value[key] = stripDangerousKeys(value[key], depth + 1);
    }
    return value;
  }

  function sanitizeStoredJson(text, fallback) {
    if (typeof text !== 'string' || !text) return fallback;
    try {
      return stripDangerousKeys(JSON.parse(text), 0);
    } catch (err) {
      return fallback;
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeJsonForScript(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  }

  var api = {
    isSafeExternalUrl: isSafeExternalUrl,
    sanitizeStoredJson: sanitizeStoredJson,
    stripDangerousKeys: stripDangerousKeys,
    escapeHtml: escapeHtml,
    safeJsonForScript: safeJsonForScript,
  };

  root.TrackReadySecurity = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  if (typeof window === 'undefined') return;

  var originalParse = JSON.parse;
  JSON.parse = function (text, reviver) {
    var parsed = originalParse.call(this, text, reviver);
    return stripDangerousKeys(parsed, 0);
  };

  function isAuthPopupUrl(raw, base) {
    if (raw == null) return true;
    var value = String(raw).trim();
    if (!value || value.toLowerCase() === 'about:blank') return true;
    try {
      var parsed = new URL(value, base || window.location.href);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
      var host = parsed.hostname.toLowerCase();
      if (
        host === 'accounts.google.com' ||
        host.slice(-16) === '.firebaseapp.com' ||
        host.slice(-8) === '.web.app' ||
        parsed.pathname.indexOf('/__/auth/') === 0
      ) {
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  }

  if (typeof window.open === 'function') {
    var originalOpen = window.open;
    window.open = function (url, target, features) {
      if (isAuthPopupUrl(url, window.location.href)) {
        return originalOpen.call(window, url, target, features);
      }
      if (!isSafeExternalUrl(url, window.location.href)) {
        return null;
      }
      var safeFeatures = features;
      if (typeof safeFeatures === 'string') {
        if (safeFeatures.indexOf('noopener') === -1) {
          safeFeatures += (safeFeatures ? ',' : '') + 'noopener';
        }
        if (safeFeatures.indexOf('noreferrer') === -1) {
          safeFeatures += ',noreferrer';
        }
      } else if (target === '_blank' || target == null || target === '') {
        safeFeatures = 'noopener,noreferrer';
      }
      return originalOpen.call(window, url, target, safeFeatures);
    };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
