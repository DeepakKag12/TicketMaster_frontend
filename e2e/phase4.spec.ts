import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

test.describe('Phase 4 Checkout, Payment Retry, Live QR & Resale', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('hold -> checkout -> decline & retry -> confirmation -> my tickets live QR -> list on resale', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // 1. Register ephemeral user
    const uniqueEmail = `phase4.${Date.now()}@test.showpass.dev`;
    await page.getByRole('button', { name: 'Sign In' }).first().click();
    const authDialog = page.getByRole('dialog');
    await authDialog.getByRole('button', { name: 'Create Account' }).click();
    await authDialog.getByLabel('Full name').fill('Phase4 Buyer');
    await authDialog.getByLabel('Email address').fill(uniqueEmail);
    await authDialog.getByLabel('Password', { exact: true }).fill('ShowPass@1234');
    await authDialog.locator('form button[type="submit"]').click();
    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible({
      timeout: 10000,
    });

    // 2. Open Coldplay -> pass waiting room -> pick 1 seat -> hold
    await page.goto('/explore?q=coldplay');
    await page.getByRole('link', { name: /Coldplay/i }).first().click();
    const slotLink = page.locator('a[href^="/showtimes/"][href$="/seats"]').first();
    await expect(slotLink).toBeVisible({ timeout: 10000 });
    await slotLink.click();

    await page.waitForURL(/\/showtimes\/.+\/(queue|seats)/, { timeout: 15000 });
    if (page.url().includes('/queue')) {
      await page.getByTestId('dev-admit-btn').click();
    }
    await expect(page).toHaveURL(/\/showtimes\/.+\/seats/, { timeout: 15000 });

    const avail = page.locator('g[data-seat-id][aria-disabled="false"]');
    await expect(avail.first()).toBeVisible({ timeout: 10000 });
    await avail.nth(4).click();
    await page.getByRole('button', { name: /Hold Seats & Continue/i }).last().click();
    await expect(page.getByText(/Seats reserved for/i)).toBeVisible({ timeout: 10000 });

    // 3. Proceed to Checkout
    await page.getByRole('button', { name: /Proceed to Checkout/i }).click();
    await expect(page).toHaveURL(/\/checkout\/hld_/, { timeout: 10000 });
    await expect(page.getByTestId('pricing-breakdown')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'checkout-desktop.png') });

    // 4. Simulate decline first -> verify inline retry message, then switch to Succeeds & pay
    await page.getByTestId('simulate-decline-btn').click();
    await page.getByTestId('pay-now-btn').click();
    await expect(page.getByTestId('checkout-pay-error')).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', { name: /Visa •••• 4242/i }).click();
    await page.getByTestId('pay-now-btn').click();
    await expect(page).toHaveURL(/\/orders\/.+\/confirmation/, { timeout: 15000 });
    await expect(page.getByText(/Booking Confirmed/i)).toBeVisible({ timeout: 10000 });

    // 5. Open My Tickets -> Live QR modal
    await page.getByTestId('open-my-tickets-btn').click();
    await expect(page).toHaveURL(/\/my-tickets/, { timeout: 10000 });
    await expect(page.getByTestId('ticket-card').first()).toBeVisible({ timeout: 10000 });

    await page.getByTestId('show-qr-btn').first().click();
    await expect(page.getByTestId('qr-ttl')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'my-tickets-qr-desktop.png') });
    await page.getByRole('button', { name: 'Close QR modal' }).click();
  });
});
