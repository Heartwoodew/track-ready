# Track Ready (web)

Published static web build of Track Ready. **Source code is not included.**

Live site: https://heartwoodew.github.io/track-ready/

Older social features run on local test data. Riding Spots and GPS tracks use the shared track-ready-sxs Firebase project (photos only, no Storage billing).

To republish from the app on DESKTOP-IK0FJBM, run `E:\Projects\publish-web.ps1`.

## Playwright E2E bots

Five local Playwright bots exercise the published web build. They serve this repo at `http://127.0.0.1:4173/track-ready/`, use guest/offline flows, and mock map tiles plus Firebase/API calls so the suite stays deterministic and never talks to production services. The add-spot map loads Leaflet; tests fulfill that library from the local `leaflet` package instead of the public CDN.

```bash
npm install
npx playwright install chromium
npm run test:bots
```

Run one bot:

```bash
npm run test:bot1   # AU rider, categories, suspension calculators, garage persistence
npm run test:bot2   # AU/US/ALL region, Metric/Imperial units, US circuits
npm run test:bot3   # 390×844 mobile trackside flows
npm run test:bot4   # circuits, trails, map layers
npm run test:bot5   # edge cases, corrupt storage, deep links, console errors
```

`npm run test:e2e` is the same as `npm run test:bots`. `npm run serve` starts the local static server on its own. `npm test` still runs the published security regression tests.

This published repo does not include the original Jest unit tests or app source. Bot 2 switches Settings region (`Australia` / `United States` / `All Regions`) and units (`Metric` / `US Imperial`), then checks US circuits and calculator unit labels.
