import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

async function signInAs(page: Page, email: string, password: string) {
  await page.context().clearCookies();
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Sign In' }).first().click();
  const authDialog = page.getByRole('dialog');
  await authDialog.getByLabel('Email address').fill(email);
  await authDialog.getByLabel('Password', { exact: true }).fill(password);
  await authDialog.locator('form button[type="submit"]').click();
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible({ timeout: 10000 });
}

test.describe('Phase 5 Organizer Studio, Gate Scanner & Admin Console', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('organizer studio analytics, scanner PWA, and admin audit console', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. Organizer Studio
    await signInAs(page, 'organizer@showpass.dev', 'Demo@12345');
    await page.goto('/organizer');
    await expect(page.getByTestId('organizer-heading')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('analytics-sold')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'organizer-desktop.png') });

    // 2. Gate Scanner PWA
    await signInAs(page, 'scanner@showpass.dev', 'Demo@12345');
    await page.goto('/scanner');
    await expect(page.getByTestId('scanner-heading')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('scanner-verify-btn')).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'scanner-desktop.png') });

    // 3. Admin Console
    await signInAs(page, 'admin@showpass.dev', 'Demo@12345');
    await page.goto('/admin');
    await expect(page.getByTestId('admin-heading')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Recent Audit Trail/i)).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'admin-desktop.png') });
  });
});
