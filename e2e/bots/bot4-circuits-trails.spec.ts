import { test, expect } from '@playwright/test';
import {
  assertCleanErrors,
  assertNoNanOrBrokenUnits,
  bootRider,
  gotoApp,
  pickCategory,
  preparePage,
  writeLocalSpots,
} from '../helpers';

const BASEMAPS = ['standard', 'topo', 'satellite', 'hybrid', 'au_topo', 'qld_topo', 'nsw_topo', 'us_topo', 'us_imagery_topo', 'dark'];

test.describe('Bot 4 — Circuits, Trails & Map Layers', () => {
  test('browses circuits and trails, opens details, and toggles mocked basemap layers', async ({ page }) => {
    const sink = await preparePage(page);
    await bootRider(page, { types: ['4x4', 'car', 'road-bike'], category: 'track-car' });

    await gotoApp(page, '/map');
    await expect(page.getByTestId('circuits-tab-screen')).toBeVisible();
    await expect(page.getByTestId('australian-circuits-card')).toBeVisible();
    const circuits = page.getByTestId('australian-circuits-card');
    await circuits.getByText('VIC', { exact: true }).first().click();
    await expect(page.getByText('Phillip Island Grand Prix Circuit')).toBeVisible();
    await expect(page.getByText('Winton Motor Raceway (National)')).toBeVisible();
    await circuits.getByText('QLD', { exact: true }).first().click();
    await expect(page.getByText('Queensland Raceway (National)')).toBeVisible();
    await circuits.getByText('All states', { exact: true }).first().click();
    await expect(page.getByText('Sydney Motorsport Park (Gardner GP)')).toBeVisible();
    await circuits.getByText('USA', { exact: true }).click();
    await expect(page.getByText(/Laguna Seca/i).first()).toBeVisible();
    await circuits.getByText('New Zealand', { exact: true }).click();
    await expect(page.getByText(/Highlands|Pukekohe|Hampton|Ruapuna|Manfeild/i).first()).toBeVisible();
    await circuits.getByText('Australia', { exact: true }).click();
    await assertNoNanOrBrokenUnits(page);

    await pickCategory(page, 'road-bike');
    await gotoApp(page, '/');
    await page.getByTestId('home-subtab-circuits').click();
    await expect(page.getByTestId('australian-circuits-card')).toBeVisible();
    await expect(page.getByText(/tap a circuit for layouts/i)).toBeVisible();

    await pickCategory(page, '4wd');
    await gotoApp(page, '/map');
    await expect(page.getByTestId('map-tab-screen')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId('google-style-map')).toBeVisible();
    await page.getByTestId('map-search-input').click();
    await page.getByTestId('map-search-input').fill('Glass House');
    await expect(page.getByTestId('map-search-results')).toBeVisible();
    await page.getByTestId('map-search-result-0').click();
    await expect(page.getByTestId('map-place-sheet')).toBeVisible();
    await page.getByTestId('place-close-btn').click();

    await page.getByTestId('map-layers-btn').click();
    await expect(page.getByTestId('map-layers-sheet')).toBeVisible();
    for (const id of ['standard', 'topo', 'satellite', 'hybrid', 'au_topo', 'qld_topo', 'nsw_topo', 'us_topo', 'us_imagery_topo', 'dark']) {
      const tile = page.getByTestId(`layer-basemap-${id}`);
      if (await tile.count()) {
        await tile.click();
        await assertNoNanOrBrokenUnits(page);
      }
    }
    await page.getByTestId('overlay-hillshade').click();
    await page.getByTestId('map-layers-sheet').getByText('✕').first().click();
    await expect(page.getByTestId('map-layers-sheet')).toHaveCount(0);

    await writeLocalSpots(page);
    await gotoApp(page, '/spots');
    await expect(page.getByTestId('spots-screen')).toBeVisible();
    await expect(page.getByTestId('spots-map')).toBeVisible();
    for (const id of BASEMAPS) {
      const tile = page.getByTestId(`spots-basemap-${id}`);
      if (await tile.count()) {
        await tile.click();
        await expect(tile).toBeVisible();
      }
    }
    await page.getByTestId('spots-layers').click();
    await expect(page.getByTestId('spots-layer-chips')).toBeVisible();
    await page.getByTestId('spots-filters').click();
    await expect(page.getByTestId('spots-filter-difficulty')).toBeVisible();
    await page.getByTestId('spots-search').fill('Glass House');
    await page.getByTestId('spots-filters').click();
    await page.getByTestId('spots-list-toggle').click();
    await expect(page.getByTestId('spots-add')).toBeVisible();
    await page.getByTestId('spots-add').click();
    await expect(page.getByTestId('spot-editor-screen')).toBeVisible({ timeout: 10_000 });
    const spotMap = page.frameLocator('iframe[title="Map"]');
    await expect(spotMap.locator('.leaflet-container')).toBeVisible({ timeout: 15_000 });
    await assertNoNanOrBrokenUnits(page);

    const usgs = page.getByText(/USGS Topo|Imagery Topo/i);
    if (await usgs.count()) {
      await usgs.first().click();
    }

    assertCleanErrors(sink);
  });
});
