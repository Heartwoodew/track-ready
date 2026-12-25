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

test.describe('Bot 2 — USA Region & Imperial Units', () => {
  test('switches AU/US/ALL and Metric/Imperial, then checks US circuits and unit conversions', async ({ page }) => {
    const sink = await preparePage(page);
    await bootRider(page, { types: ['4x4', 'car', 'road-bike'], category: '4wd' });

    await gotoApp(page, '/settings');
    await expect(page.getByTestId('settings-screen')).toBeVisible();
    await expect(page.getByTestId('settings-region-units')).toBeVisible();

    await page.getByTestId('settings-region-us').click();
    await expect(page.getByTestId('settings-units-imperial')).toBeVisible();
    await assertNoNanOrBrokenUnits(page);

    await page.getByTestId('settings-region-all').click();
    await assertNoNanOrBrokenUnits(page);

    await page.getByTestId('settings-units-imperial').click();
    await assertNoNanOrBrokenUnits(page);
    await page.getByTestId('settings-units-metric').click();
    await assertNoNanOrBrokenUnits(page);

    await page.getByTestId('settings-region-us').click();
    await page.getByTestId('settings-units-imperial').click();

    await pickCategory(page, 'track-car');
    await gotoApp(page, '/tune');
    await expect(page.getByTestId('tune-screen')).toBeVisible();
    await assertNoNanOrBrokenUnits(page);

    await gotoApp(page, '/map');
    await expect(page.getByTestId('australian-circuits-card')).toBeVisible();
    const circuits = page.getByTestId('australian-circuits-card');
    await circuits.getByText('USA', { exact: true }).click();
    await expect(page.getByText(/Laguna Seca/i).first()).toBeVisible();
    await assertNoNanOrBrokenUnits(page);
    const usCircuitText = await circuits.innerText();
    expect(usCircuitText).toMatch(/mi|km/);

    await circuits.getByText('Australia', { exact: true }).click();
    await circuits.getByText('NSW', { exact: true }).first().click();
    await expect(page.getByText('Sydney Motorsport Park (Gardner GP)')).toBeVisible();
    await circuits.getByText('All', { exact: true }).click();
    await assertNoNanOrBrokenUnits(page);

    await pickCategory(page, '4wd');
    await gotoApp(page, '/tune/spring-stack');
    await expect(page.getByTestId('spring-stack-screen')).toBeVisible();
    await fillTestId(page, 'spring-air-psi', '120');
    const springText = await page.locator('body').innerText();
    expect(springText).toMatch(/psi/);
    expect(springText).toMatch(/bar/);
    await fillTestId(page, 'spring-rec-total', '1980');
    await expect(page.getByTestId('spring-rec-main')).toBeVisible();
    const rec = await page.getByTestId('spring-rec-main').innerText();
    expect(rec).toMatch(/N\/mm|lb\/in/);
    await assertNoNanOrBrokenUnits(page);

    await gotoApp(page, '/tune/wheel-speed');
    await expect(page.getByTestId('wheel-speed-screen')).toBeVisible();
    const seeResults = page.getByTestId('ws-see-results');
    if (await seeResults.isVisible().catch(() => false)) {
      await seeResults.click();
    }
    await assertNoNanOrBrokenUnits(page);

    await gotoApp(page, '/spots');
    await expect(page.getByTestId('spots-screen')).toBeVisible();
    await page.getByTestId('spots-search').fill('Manar');
    await page.getByTestId('spots-list-toggle').click();
    await expect(page.getByTestId('spots-add')).toBeVisible();
    await assertNoNanOrBrokenUnits(page);

    await gotoApp(page, '/map');
    await expect(page.getByTestId('map-tab-screen')).toBeVisible({ timeout: 20_000 });
    await page.getByTestId('map-search-input').fill('Moab');
    await page.waitForTimeout(800);
    await assertNoNanOrBrokenUnits(page);
    await page.getByTestId('map-search-input').fill('Manar Park');
    await expect(page.getByTestId('map-search-results')).toBeVisible({ timeout: 10_000 });
    await assertNoNanOrBrokenUnits(page);

    await gotoApp(page, '/settings');
    await page.getByTestId('settings-region-au').click();
    await page.getByTestId('settings-units-metric').click();
    await assertNoNanOrBrokenUnits(page);

    assertCleanErrors(sink);
  });
});
