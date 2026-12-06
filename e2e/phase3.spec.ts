import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

test.describe('Phase 3 Waiting Room, Pricing & Promos', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('high-demand waiting room -> admit -> seat selection -> itemized fees & promo code', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // 1. Register a fresh ephemeral user so parallel E2E workers never collide on holds
    const uniqueEmail = `phase3.${Date.now()}@test.showpass.dev`;
    await page.getByRole('button', { name: 'Sign In' }).first().click();
    const authDialog = page.getByRole('dialog');
    await authDialog.getByRole('button', { name: 'Create Account' }).click();
    await authDialog.getByLabel('Full name').fill('Phase3 Queue Fan');
    await authDialog.getByLabel('Email address').fill(uniqueEmail);
    await authDialog.getByLabel('Password', { exact: true }).fill('ShowPass@1234');
    await authDialog.locator('form button[type="submit"]').click();
    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible({
      timeout: 10000,
    });

    // 2. Navigate to Coldplay (isHighDemand=true) -> lands in Waiting Room
    await page.goto('/explore?q=coldplay');
    await page.getByRole('link', { name: /Coldplay/i }).first().click();
    await expect(page).toHaveURL(/\/events\//);

    const slotLink = page.locator('a[href^="/showtimes/"][href$="/seats"]').first();
    await expect(slotLink).toBeVisible({ timeout: 10000 });
    await slotLink.click();

    await expect(page).toHaveURL(/\/showtimes\/.+\/queue/, { timeout: 15000 });
    await expect(page.getByTestId('queue-position')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'waiting-room-desktop.png') });

    // 3. Admit batch via Demo button -> redirected to seat map
    await page.getByTestId('dev-admit-btn').click();
    await expect(page).toHaveURL(/\/showtimes\/.+\/seats/, { timeout: 15000 });
    await expect(page.getByRole('img', { name: 'Interactive venue seat map' })).toBeVisible({
      timeout: 15000,
    });

    // 4. Pick 2 available seats -> verify pre-hold itemized pricing breakdown appears
    const availableSeats = page.locator('g[data-seat-id][aria-disabled="false"]');
    await expect(availableSeats.first()).toBeVisible({ timeout: 10000 });
    await availableSeats.nth(2).click();
    await availableSeats.nth(3).click();

    await expect(page.getByTestId('pricing-breakdown')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Convenience Fee (10%)')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('GST (18% on Fees)')).toBeVisible({ timeout: 15000 });

    // 5. Hold seats -> apply WELCOME10 promo -> verify discount -> test EXPIRED20 error -> release
    await page.getByRole('button', { name: /Hold Seats & Continue/i }).last().click();
    await expect(page.getByText(/Seats reserved for/i)).toBeVisible({ timeout: 10000 });

    const promoInput = page.getByPlaceholder(/Promo code/i);
    await expect(promoInput).toBeVisible();
    await promoInput.fill('EXPIRED20');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByTestId('promo-error')).toBeVisible({ timeout: 10000 });

    await promoInput.fill('WELCOME10');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(
      page.getByTestId('pricing-breakdown').getByText('WELCOME10 applied'),
    ).toBeVisible({ timeout: 10000 });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'pricing-promo-desktop.png') });

    await page.getByRole('button', { name: /Release Seats/i }).click();
    await expect(page.getByText(/Seats reserved for/i)).toBeHidden({ timeout: 10000 });
  });
});
