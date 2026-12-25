import { test, expect } from '@playwright/test';
import {
  addGarageVehicle,
  assertCleanErrors,
  assertNoNanOrBrokenUnits,
  bootRider,
  fillTestId,
  gotoApp,
  pickCategory,
  preparePage,
} from '../helpers';

test.describe('Bot 1 — AU Rider / Circuit & Suspension Setup', () => {
  test('selects AU categories, runs suspension calculators, and persists a garage profile', async ({ page }) => {
    const sink = await preparePage(page);
    await bootRider(page, { types: ['4x4', 'sxs', 'dirt-bike', 'road-bike', 'car'], category: '4wd' });

    await expect(page.getByTestId('home-hero-4wd')).toBeVisible();
    await expect(page.getByText('4x4 · Crawlers · Ultra4').first()).toBeVisible();

    for (const category of ['sxs', 'dirt-bike', 'road-bike', 'track-car', '4wd'] as const) {
      await pickCategory(page, category);
      await assertNoNanOrBrokenUnits(page);
    }

    await pickCategory(page, '4wd');
    await gotoApp(page, '/tune/spring-stack');
    await expect(page.getByTestId('spring-stack-screen')).toBeVisible();
    await expect(page.getByTestId('spring-ride-rate')).toBeVisible();
    const rideRate = await page.getByTestId('spring-ride-rate').innerText();
    expect(rideRate).toMatch(/N\/mm/);
    expect(rideRate).not.toMatch(/NaN/);

    await fillTestId(page, 'spring-main', '72');
    await fillTestId(page, 'spring-rec-total', '2100');
    await expect(page.getByTestId('spring-rec-main')).toBeVisible();
    const rec = await page.getByTestId('spring-rec-main').innerText();
    expect(rec).toMatch(/N\/mm/);
    expect(rec).toMatch(/lb\/in/);
    await assertNoNanOrBrokenUnits(page);

    await gotoApp(page, '/tune/solo-sag');
    await expect(page.getByTestId('solo-sag-screen')).toBeVisible();
    await expect(page.getByText('Target Spring Rate')).toBeVisible();
    await expect(page.getByText(/N\/mm/).first()).toBeVisible();
    await assertNoNanOrBrokenUnits(page);

    await pickCategory(page, 'track-car');
    await gotoApp(page, '/');
    await page.getByTestId('home-subtab-circuits').click();
    await expect(page.getByTestId('australian-circuits-card')).toBeVisible();
    await expect(page.getByText('Phillip Island Grand Prix Circuit')).toBeVisible();

    await addGarageVehicle(page, { type: '4x4', name: 'E2E Trail Rig' });
    await page.reload({ waitUntil: 'domcontentloaded' });
    const visibleRig = page.getByText('E2E Trail Rig').locator('visible=true');
    await expect(visibleRig.first()).toBeVisible();

    await visibleRig.first().click();
    await expect(page.getByText('Edit specs').locator('visible=true')).toBeVisible();
    await page.getByText('Edit specs').locator('visible=true').click();
    await expect(page.getByTestId('edit-vehicle')).toBeVisible();
    const wheelbase = page.getByPlaceholder('mm').first();
    if (await wheelbase.count()) {
      await wheelbase.fill('2850');
      await page.getByText('Save', { exact: true }).click();
    }

    await gotoApp(page, '/garage');
    await expect(page.getByText('E2E Trail Rig').locator('visible=true').first()).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByText('E2E Trail Rig').locator('visible=true').first()).toBeVisible({ timeout: 20_000 });

    const stored = await page.evaluate(() => localStorage.getItem('@suspension/vehicles'));
    expect(stored).toBeTruthy();
    expect(stored!).toContain('E2E Trail Rig');

    assertCleanErrors(sink);
  });
});
