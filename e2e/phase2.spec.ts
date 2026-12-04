import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

test.describe('Phase 2 Seat Map, Holds & Live Sync', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('open event -> pick seats -> hold with countdown -> refresh retains hold -> release -> capture screenshots', async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // 1. Sign in via Demo user quick-fill
    await page.getByRole('button', { name: 'Sign In' }).first().click();
    const authDialog = page.getByRole('dialog');
    await authDialog.getByRole('button', { name: /Fan \(USER\)/i }).click();
    await authDialog.locator('form button[type="submit"]').click();
    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible({
      timeout: 10000,
    });

    // 2. Navigate to Coldplay event and click first available showtime
    await page.goto('/explore?q=coldplay');
    await page.getByRole('link', { name: /Coldplay/i }).first().click();
    await expect(page).toHaveURL(/\/events\//);

    const slotLink = page.locator('a[href^="/showtimes/"][href$="/seats"]').first();
    await expect(slotLink).toBeVisible({ timeout: 10000 });
    await slotLink.click();

    await page.waitForURL(/\/showtimes\/.+\/(queue|seats)/, { timeout: 15000 });
    if (page.url().includes('/queue')) {
      await expect(page.getByTestId('dev-admit-btn')).toBeVisible({ timeout: 10000 });
      await page.getByTestId('dev-admit-btn').click();
    }

    await expect(page).toHaveURL(/\/showtimes\/.+\/seats/, { timeout: 15000 });
    await expect(page.getByRole('img', { name: 'Interactive venue seat map' })).toBeVisible({
      timeout: 15000,
    });

    // Open second browser tab to watch live STOMP sync!
    const spectatorPage = await context.newPage();
    await spectatorPage.setViewportSize({ width: 1280, height: 800 });
    await spectatorPage.goto(page.url());
    await expect(spectatorPage.getByText('Live Sync')).toBeVisible({ timeout: 15000 });

    // 3. Pick 2 available seats manually
    const availSeats = page.locator('g[data-seat-id][aria-disabled="false"]');
    await expect(availSeats.first()).toBeVisible({ timeout: 10000 });
    const firstSeatId = await availSeats.nth(0).getAttribute('data-seat-id');
    await availSeats.nth(0).click();
    await availSeats.nth(1).click();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'seatmap-selected-desktop.png'),
    });

    // 4. Hold seats -> countdown banner appears
    await page.getByRole('button', { name: /Hold Seats & Continue/i }).last().click();
    await expect(page.getByText(/Seats reserved for/i)).toBeVisible({ timeout: 10000 });

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'seatmap-hold-desktop.png'),
    });

    // 5. Verify second browser tab receives live STOMP delta (firstSeatId is now disabled/held)
    if (firstSeatId) {
      await expect(
        spectatorPage.locator(`g[data-seat-id="${firstSeatId}"]`),
      ).toHaveAttribute('aria-disabled', 'true', { timeout: 10000 });
    }
    await spectatorPage.close();

    // 6. Reload page -> hold survives refresh
    await page.reload();
    await expect(page.getByText(/Seats reserved for/i)).toBeVisible({ timeout: 10000 });

    // 7. Mobile 360px check
    await page.setViewportSize({ width: 360, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'seatmap-mobile-360.png'),
    });

    // 8. Release hold cleanly
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('button', { name: /Release Seats/i }).click();
    await expect(page.getByText(/Seats reserved for/i)).toBeHidden({ timeout: 10000 });
  });
});
