# Track Ready Security Audit & Hardening Report

Date: 2026-12-25  
Scope: published web app in this repository, plus the latest public Android APK (`v1.1.0-android`).  
This repository contains the GitHub Pages web build only. TypeScript/Expo source, `android/`, `app.json`, and `package-lock.json` are not present here, so source-level patches and `npm audit` have to land in the private app project before the next publish.

## Critical

None confirmed in the published web entry or the audited APK signing/debug flags.

## High

### H1. Map iframe XSS via unsanitized pin labels and `srcDoc` JSON
- **Where:** `_expo/static/js/web/__common-*.js` (`OsmMap`)
- **Issue:** Pin labels were passed to Leaflet `bindPopup()` as HTML, and map state was interpolated with `JSON.stringify()` into a `srcDoc` script. A label containing HTML or `</script>` could execute inside the map iframe.
- **Fix:** Escape popup labels, Unicode-escape `<` in the embedded JSON, sandbox the iframe, and send `no-referrer`.
- **Status:** Fixed in this PR.

### H2. Missing Content-Security-Policy and referrer policy
- **Where:** `index.html`, `404.html`; live GitHub Pages responses also omit CSP, `Referrer-Policy`, `X-Content-Type-Options`, and `X-Frame-Options`.
- **Issue:** Any injected script would run with full page privileges. GitHub Pages cannot set custom HTTP response headers.
- **Fix:** Added a meta CSP that still allows Expo, MapLibre workers, Leaflet/unpkg, Firebase Auth frames, OSM/Esri/GA/NSW/QLD tiles, and HTTPS APIs. Added `Referrer-Policy` via meta.
- **Status:** Fixed in this PR for the published HTML. `X-Frame-Options` / `X-Content-Type-Options` still need a host that can emit HTTP headers.

### H3. Android `allowBackup=true`
- **Where:** `TrackReady-android.apk` v1.1.0 manifest
- **Issue:** App data can be included in device backups.
- **Fix:** Set `android:allowBackup="false"` (or encrypted backup rules) in the Android source/`app.json`, then rebuild the APK.
- **Status:** Not patched here. APK source is not in this repository, and this PR does not publish a new APK.

## Medium

### M1. `window.open` / `Linking.openURL` had no scheme allowlist
- **Where:** React Native web Linking helper opens whatever URL it is given.
- **Fix:** `security.js` wraps `window.open`, blocks `javascript:`, `data:`, `file:`, `vbscript:`, and `blob:`, and adds `noopener,noreferrer`.
- **Status:** Fixed for the published web app.

### M2. `JSON.parse` of stored/imported data
- **Where:** Local caches, drafts, tracks, crew rides, closure feeds.
- **Issue:** Most loaders catch parse errors, but a crafted `__proto__` payload could still pollute objects after parse.
- **Fix:** `security.js` wraps `JSON.parse` and strips `__proto__` / `prototype` keys. Garage draft parsing already validates shape.
- **Status:** Defense-in-depth added for web.

### M3. Leaflet loaded from unpkg without Subresource Integrity
- **Where:** `OsmMap` `srcDoc`
- **Issue:** A compromised CDN response would run inside the map iframe.
- **Fix:** Documented. Adding SRI requires the app source so the Leaflet tags can be updated at export time. CSP currently allows `https://unpkg.com` so maps keep working.
- **Status:** Follow-up in source.

### M4. Public Firestore `users` listing
- **Where:** Firebase project `track-ready-sxs` (not modified)
- **Issue:** Unauthenticated list/get of `users` succeeds. Sampled documents currently expose `displayName` and `updatedAt` only. Other probed collections (`posts`, `rigs`, `handles`, `follows`, `setups`, build logs, spots, tracks) returned permission denied.
- **Fix:** Tighten Firestore rules if profile listing should require auth.
- **Status:** Follow-up. Rules are not in this repository.

### M5. Android deep link `trackready://`
- **Where:** APK `MainActivity` is exported with a custom scheme, which is required for the launcher and in-app links.
- **Issue:** Query/path handling lives in JS source that is not in this repo.
- **Fix:** Keep exported=true for the launcher activity; validate every deep-link parameter in source.
- **Status:** Follow-up.

### M6. Android permissions broader than a maps/setup app usually needs
- **Where:** APK requests `SYSTEM_ALERT_WINDOW`, `RECORD_AUDIO`, background location, camera, boot completed.
- **Fix:** Drop unused permissions in source if the features are gone.
- **Status:** Follow-up.

## Low

### L1. GitHub Pages cannot emit `X-Frame-Options` or `X-Content-Type-Options`
- HSTS is already present on `heartwoodew.github.io`. Clickjacking protection needs a header-capable host or Cloudflare in front of Pages.

### L2. A few citation links still use `http://`
- CSP `upgrade-insecure-requests` upgrades subresource loads. Update the source URLs to HTTPS on the next export.

### L3. Firebase web config is in the client bundle
- Expected for Firebase web/Android clients. No private key or service-account material was found. Restrict the API key by HTTP referrer / Android package in Google Cloud.

### L4. `npm audit` / TypeScript / web export
- Not runnable in this repository: there is no app `package.json` lockfile or Expo project. Re-run those checks in the source project. This PR adds Node security regression tests for the published artifacts.

### L5. Android cleartext, exported components, signing
- `usesCleartextTraffic` is unset and `targetSdkVersion` is 36, so cleartext is off by default.
- No `network_security_config.xml`.
- File providers and most services/receivers are `exported=false`. Firebase messaging receiver is exported with the platform send permission.
- APK is v2-signed; not debuggable. No keystore passwords are in this repo.
- WebView file-access flags were not present as strings in the JS bundle; native WebView defaults should still be confirmed in source.

## Verification

- `npm test`: 13 security regression tests passed.
- Local serve of `/track-ready/` with the new CSP: login, guest onboarding, home, garage, settings, Offline Maps, Saved Spots, and Route & Measure rendered. Map tiles from OpenTopoMap and Esri loaded. No CSP violations were observed.
- TypeScript check and Expo web export cannot run here because this repository has no app source.
- Pre-existing functional bug, not introduced by this PR: `/map` (`GoogleStyleMapScreen`) throws `ReferenceError: useGloveMode is not defined` and renders a blank page. Fix that in the app source.

## What this PR changes

- Adds CSP + referrer policy to `index.html` and `404.html`
- Adds `security.js` URL and JSON guards
- Hardens the published OsmMap iframe
- Precaches `security.js` and bumps the offline cache
- Adds automated security regression tests and a GitHub Actions workflow
- Does not merge, does not republish GitHub Pages, and does not ship a new APK

## Follow-up in the private source project

1. Set Android `allowBackup` false and review overlay/audio permissions.
2. Add SRI to Leaflet tags and escape map labels in TypeScript, not only in the published bundle.
3. Re-export web/Android so future publishes keep these fixes.
4. Review Firestore `users` list rules.
5. Run `npm audit` and the TypeScript check in the Expo app.
6. Host the site where HTTP security headers can be set, or put a header-capable CDN in front of GitHub Pages.
