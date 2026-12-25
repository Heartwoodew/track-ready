import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page, type ConsoleMessage } from '@playwright/test';

export const APP = '/track-ready';

export const CATEGORIES = ['4wd', 'sxs', 'dirt-bike', 'road-bike', 'track-car'] as const;
export type CategoryId = (typeof CATEGORIES)[number];

export const LOCAL_SPOTS = [
  {
    id: 'e2e-spot-manar',
    name: 'E2E Manar Park',
    lat: -35.32,
    lng: 149.12,
    difficulty: 4,
    terrain: ['dirt', 'rock'],
    vehicleTypes: ['4x4'],
    vehicleType: '4x4',
    status: 'open',
    state: 'NSW',
    address: 'Local test park, NSW',
    notes: 'Seeded local test spot. Not production data.',
    lengthKm: 12,
    hidden: false,
    reportCount: 0,
  },
  {
    id: 'e2e-spot-qld',
    name: 'E2E Scenic Rim Loop',
    lat: -28.15,
    lng: 152.9,
    difficulty: 6,
    terrain: ['dirt'],
    vehicleTypes: ['4x4', 'sxs'],
    vehicleType: '4x4',
    status: 'open',
    state: 'QLD',
    address: 'Local test trail, QLD',
    notes: 'Seeded local test trail.',
    hidden: false,
    reportCount: 0,
  },
];

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost']);

export type ErrorSink = {
  pageErrors: string[];
  consoleErrors: string[];
};

export function attachErrorSink(page: Page): ErrorSink {
  const sink: ErrorSink = { pageErrors: [], consoleErrors: [] };
  page.on('pageerror', (err) => {
    sink.pageErrors.push(err.message);
  });
  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (isIgnorableConsole(text)) return;
    sink.consoleErrors.push(text);
  });
  return sink;
}

function isIgnorableConsole(text: string): boolean {
  return (
    /Service Worker registration blocked/i.test(text) ||
    /GL Driver Message/i.test(text) ||
    /Download the React DevTools/i.test(text) ||
    /Failed to load resource/i.test(text) ||
    /net::ERR_FAILED/i.test(text) ||
    /net::ERR_ABORTED/i.test(text) ||
    /Firebase/i.test(text) ||
    /Firestore/i.test(text)
  );
}

function localLeafletAsset(url: string): { status: number; contentType: string; body: Buffer } | null {
  let pathname = '';
  try {
    pathname = new URL(url).pathname;
  } catch {
    return null;
  }
  const marker = pathname.includes('/dist/') ? pathname.split('/dist/')[1] : '';
  if (!marker || !/leaflet/i.test(url)) return null;
  const file = path.join(process.cwd(), 'node_modules', 'leaflet', 'dist', marker);
  if (!file.startsWith(path.join(process.cwd(), 'node_modules', 'leaflet', 'dist'))) return null;
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  const ext = path.extname(file).toLowerCase();
  const types: Record<string, string> = {
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
  };
  return {
    status: 200,
    contentType: types[ext] || 'application/octet-stream',
    body: fs.readFileSync(file),
  };
}

export async function mockExternalNetwork(page: Page): Promise<void> {
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    let host = '';
    try {
      host = new URL(url).hostname;
    } catch {
      return route.continue();
    }
    if (LOCAL_HOSTS.has(host) || url.startsWith('blob:') || url.startsWith('data:')) {
      return route.continue();
    }

    const leaflet = localLeafletAsset(url);
    if (leaflet) {
      return route.fulfill(leaflet);
    }

    const type = req.resourceType();
    if (
      type === 'image' ||
      /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url) ||
      /tile|arcgis|opentopo|usgs|googleapis\.com\/maps|basemap/i.test(url)
    ) {
      return route.fulfill({ status: 200, contentType: 'image/png', body: PNG_1X1 });
    }

    if (/firestore|firebase|identitytoolkit|securetoken|googleapis/i.test(url)) {
      return route.abort('failed');
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, features: [], results: [], items: [] }),
    });
  });
}

export async function seedLocalSpots(page: Page): Promise<void> {
  await page.addInitScript((spots) => {
    try {
      localStorage.setItem(
        '@trackready/riding-spots-cache/v1',
        JSON.stringify({ savedAt: new Date().toISOString(), spots }),
      );
    } catch {
      /* ignore */
    }
  }, LOCAL_SPOTS);
}

export async function writeLocalSpots(page: Page): Promise<void> {
  await page.evaluate((spots) => {
    localStorage.setItem(
      '@trackready/riding-spots-cache/v1',
      JSON.stringify({ savedAt: new Date().toISOString(), spots }),
    );
  }, LOCAL_SPOTS);
}

export async function preparePage(page: Page): Promise<ErrorSink> {
  await mockExternalNetwork(page);
  await seedLocalSpots(page);
  return attachErrorSink(page);
}

export async function gotoApp(page: Page, path = '/'): Promise<void> {
  const suffix = path.startsWith('/') ? path : `/${path}`;
  await page.goto(`${APP}${suffix === '/' ? '/' : suffix}`, { waitUntil: 'domcontentloaded' });
}

export async function continueAsGuest(page: Page): Promise<void> {
  await gotoApp(page, '/');
  const guest = page.getByTestId('login-continue-guest');
  await guest.waitFor({ timeout: 20_000 });
  await guest.click();
}

export async function completeOnboarding(page: Page, types: string[] = ['4x4']): Promise<void> {
  await page.getByTestId('type-picker').waitFor({ timeout: 20_000 });
  for (const type of types) {
    await page.getByTestId(`type-card-${type}`).click();
  }
  await page.getByTestId('picker-continue').click();
}

export async function pickCategory(page: Page, category: CategoryId): Promise<void> {
  const picker = page.getByTestId('category-start-picker');
  if (!(await picker.isVisible().catch(() => false))) {
    if (!(await page.getByTestId('home-screen').isVisible().catch(() => false))) {
      await gotoApp(page, '/');
      await page.getByTestId('home-screen').waitFor({ timeout: 15_000 });
    }
    const switcher = page.getByTestId('home-category-switcher');
    await switcher.click();
    await picker.waitFor({ timeout: 10_000 });
  }
  await page.getByTestId(`category-picker-card-${category}`).click();
  await picker.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {});
  await expect(page.getByTestId(`home-hero-${category}`)).toBeVisible({ timeout: 15_000 });
}

export async function bootRider(
  page: Page,
  opts: { types?: string[]; category?: CategoryId } = {},
): Promise<void> {
  const types = opts.types ?? ['4x4'];
  const category = opts.category ?? '4wd';
  await continueAsGuest(page);
  await completeOnboarding(page, types);
  await page.getByTestId('home-screen').waitFor({ timeout: 20_000 });
  await pickCategory(page, category);
  await expect(page.getByTestId('home-screen')).toBeVisible();
}

export async function openNav(page: Page, testId: string, fallbackPath: string): Promise<void> {
  const nav = page.getByTestId(testId);
  if (await nav.isVisible().catch(() => false)) {
    await nav.click();
    return;
  }
  await gotoApp(page, fallbackPath);
}

export async function addGarageVehicle(
  page: Page,
  opts: { type: string; name: string },
): Promise<void> {
  await gotoApp(page, '/garage');
  await page.getByTestId('garage-add-vehicle').click();
  await page.getByTestId('garage-add-overlay').waitFor();
  await page.getByTestId('add-vehicle-type-open').click();
  await page.getByTestId(`add-vehicle-type-option-${opts.type}`).click();
  const name = page.getByPlaceholder('Enter vehicle name');
  await name.fill(opts.name);
  await page.getByTestId('add-vehicle-save').click();
  await expect(page.getByText(opts.name).locator('visible=true').first()).toBeVisible({ timeout: 15_000 });
}

export async function fillTestId(page: Page, testId: string, value: string): Promise<void> {
  const field = page.getByTestId(testId);
  const tag = await field.evaluate((el) => el.tagName.toLowerCase()).catch(() => '');
  if (tag === 'input' || tag === 'textarea') {
    await field.fill(value);
    return;
  }
  const input = field.locator('input, textarea').first();
  if (await input.count()) {
    await input.fill(value);
    return;
  }
  await field.fill(value);
}

export async function bodyText(page: Page): Promise<string> {
  return page.locator('body').innerText();
}

export async function assertNoNanOrBrokenUnits(page: Page): Promise<void> {
  const text = await bodyText(page);
  expect(text, 'page should not render NaN').not.toMatch(/\bNaN\b/);
  expect(text, 'page should not render undefined values').not.toMatch(/\bundefined\b/);
  expect(text, 'page should not render Infinity').not.toMatch(/\bInfinity\b/);
}

export async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
    };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

export function assertCleanErrors(sink: ErrorSink, extraIgnore: RegExp[] = []): void {
  const pageErrors = sink.pageErrors.filter((msg) => !extraIgnore.some((re) => re.test(msg)));
  const consoleErrors = sink.consoleErrors.filter((msg) => !extraIgnore.some((re) => re.test(msg)));
  expect(pageErrors, `uncaught page errors:\n${pageErrors.join('\n')}`).toEqual([]);
  expect(consoleErrors, `console errors:\n${consoleErrors.join('\n')}`).toEqual([]);
}

export async function visibleTestIds(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('[data-testid]')].map((el) => el.getAttribute('data-testid') || ''),
  );
}
