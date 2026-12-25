import { test, expect } from '@playwright/test';
import {
  assertCleanErrors,
  assertNoHorizontalOverflow,
  assertNoNanOrBrokenUnits,
  bootRider,
  gotoApp,
  preparePage,
} from '../helpers';

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test.describe('Bot 3 — Mobile Viewport Field / Trackside', () => {
  test('navigates phone tabs, logs a trackside run, and keeps controls on-screen', async ({ page }) => {
    const sink = await preparePage(page);
    await bootRider(page, { types: ['4x4'], category: '4wd' });

    await expect(page.getByTestId('phone-shell')).toBeVisible();
    await assertNoHorizontalOverflow(page);

    const tabs = [
      { name: 'Home', path: '/' },
      { name: 'Map', path: '/map' },
      { name: 'Tuning', path: '/tune' },
      { name: 'Ride Test', path: '/ride-test' },
    ];

    for (const tab of tabs) {
      const tabBtn = page.getByRole('tab', { name: tab.name }).or(page.getByText(tab.name, { exact: true }));
      if (await tabBtn.first().isVisible().catch(() => false)) {
        await tabBtn.first().click();
      } else {
        await gotoApp(page, tab.path);
      }
      await page.waitForTimeout(400);
      await assertNoHorizontalOverflow(page);
      await assertNoNanOrBrokenUnits(page);
    }

    await gotoApp(page, '/tune');
    await expect(page.getByTestId('tune-screen')).toBeVisible();
    await page.getByTestId('tune-glove-toggle').click();
    await expect(page.getByText('Gloves ON')).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await gotoApp(page, '/tune/tuning-log');
    await expect(page.getByTestId('tuning-log-screen')).toBeVisible();
    const logTab = page.getByTestId('log-tab');
    if (await logTab.isVisible().catch(() => false)) {
      await page.getByTestId('log-tab-log').click();
    }
    await page.getByTestId('log-track').fill('Local test loop');
    await page.getByTestId('log-notes').fill('Trackside clicker check');
    await page.getByTestId('log-lsc-f').fill('12');
    await page.getByTestId('log-reb-f').fill('10');
    const pressures = page.getByText('Pressures and springs');
    if (await pressures.count()) await pressures.first().click();
    const psi = page.getByTestId('log-psi-sf');
    if (await psi.count()) {
      await psi.scrollIntoViewIfNeeded();
      await psi.fill('28');
    }
    await page.getByTestId('log-save').scrollIntoViewIfNeeded();
    await page.getByTestId('log-save').click();
    await expect(page.getByText('Local test loop').first()).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await gotoApp(page, '/tune/feel-wizard');
    await expect(page.getByTestId('feel-wizard-screen')).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await gotoApp(page, '/ride-test');
    await expect(page.getByTestId('ride-test-tab')).toBeVisible();
    await assertNoHorizontalOverflow(page);

    const clipped = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('[role="button"], button, [data-testid]')];
      return buttons
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { id: el.getAttribute('data-testid'), w: r.width, h: r.height, right: r.right };
        })
        .filter((b) => b.w > 0 && b.h > 0 && b.right > window.innerWidth + 8)
        .slice(0, 8);
    });
    expect(clipped, `clipped controls: ${JSON.stringify(clipped)}`).toEqual([]);

    assertCleanErrors(sink);
  });
});
