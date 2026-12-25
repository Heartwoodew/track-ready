import { test, expect } from '@playwright/test';
import {
  assertCleanErrors,
  assertNoNanOrBrokenUnits,
  bootRider,
  fillTestId,
  gotoApp,
  pickCategory,
  preparePage,
} from '../helpers';

const ROUTES = [
  '/',
  '/garage',
  '/tune',
  '/tune/spring-stack',
  '/tune/solo-sag',
  '/tune/tuning-log',
  '/tune/feel-wizard',
  '/tune/four-link',
  '/ride-test',
  '/settings',
  '/learn',
  '/spots',
  '/map',
  '/design',
  '/wizard',
];

test.describe('Bot 5 — Edge Cases, State Resilience & Validation', () => {
  test('survives boundary inputs, rapid switching, corrupt storage, and deep links', async ({ page }) => {
    const sink = await preparePage(page);
    await bootRider(page, { types: ['4x4', 'car'], category: '4wd' });

    await gotoApp(page, '/tune/spring-stack');
    await expect(page.getByTestId('spring-stack-screen')).toBeVisible();
    for (const value of ['0', '-12', '99999', '', 'abc']) {
      await fillTestId(page, 'spring-main', value);
      await fillTestId(page, 'spring-stroke', value === '' ? '0' : value);
      await fillTestId(page, 'spring-rec-total', value);
      await assertNoNanOrBrokenUnits(page);
    }
    await fillTestId(page, 'spring-main', '60');
    await fillTestId(page, 'spring-stroke', '250');
    await fillTestId(page, 'spring-rec-total', '2000');

    await gotoApp(page, '/garage');
    await page.getByTestId('garage-add-vehicle').click();
    await expect(page.getByTestId('add-vehicle-save')).toHaveAttribute('aria-disabled', 'true');
    await page.getByTestId('add-vehicle-cancel').click();

    for (let i = 0; i < 4; i += 1) {
      await pickCategory(page, i % 2 === 0 ? 'track-car' : '4wd');
      await gotoApp(page, i % 2 === 0 ? '/tune' : '/garage');
    }

    await gotoApp(page, '/tune/spring-stack');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('spring-stack-screen')).toBeVisible();

    await gotoApp(page, '/garage');
    await expect(page.getByText('Garage').first()).toBeVisible();

    await page.evaluate(() => {
      localStorage.setItem('@suspension/vehicles', '{not-json');
      localStorage.setItem('@suspension/selectedVehicleTypes', 'nope');
      localStorage.setItem('@trackready/active-category-v1', 'not-a-category');
    });
    await gotoApp(page, '/');
    await page.waitForTimeout(800);
    const afterCorrupt = await page.locator('body').innerText();
    expect(afterCorrupt.length).toBeGreaterThan(10);
    await assertNoNanOrBrokenUnits(page);

    await page.evaluate(() => localStorage.clear());
    await gotoApp(page, '/login');
    await expect(page.getByTestId('login-screen')).toBeVisible({ timeout: 20_000 });

    await bootRider(page, { types: ['4x4'], category: '4wd' });
    for (const route of ROUTES) {
      await gotoApp(page, route);
      await page.waitForTimeout(350);
      const text = await page.locator('body').innerText();
      expect(text.length, `route ${route} rendered empty`).toBeGreaterThan(5);
      await assertNoNanOrBrokenUnits(page);
    }

    await gotoApp(page, '/this-route-does-not-exist');
    await page.waitForTimeout(400);
    const missing = await page.locator('body').innerText();
    expect(missing.length).toBeGreaterThan(5);

    assertCleanErrors(sink);
  });
});
