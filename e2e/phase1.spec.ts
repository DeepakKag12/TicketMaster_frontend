import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

test.describe('Phase 1 Full-Stack Journey & Responsive UI', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test('register, typo-tolerant search "coldplya", open event detail, favorite & capture screenshots', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Wait for home feed content and SVG posters to render cleanly from live backend
    await expect(page.getByRole('region', { name: 'Featured events' })).toBeVisible({
      timeout: 15000,
    });
    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'home-desktop-light.png'),
      fullPage: true,
    });

    // Dark mode toggle verification + screenshot (wait briefly for button color transition to settle)
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'home-desktop-dark.png'),
    });
    await page.getByRole('button', { name: /Switch to light theme/i }).click();

    // Register a unique account
    const uniqueEmail = `e2e.fan.${Date.now()}@showpass.dev`;
    await page.getByRole('button', { name: 'Sign In' }).first().click();
    const authDialog = page.getByRole('dialog');
    await authDialog.getByRole('button', { name: 'Create Account' }).click();
    await authDialog.getByLabel('Full name').fill('Diya Sharma');
    await authDialog.getByLabel('Email address').fill(uniqueEmail);
    await authDialog.getByLabel('Password', { exact: true }).fill('ShowPass@2026');
    await authDialog.locator('form button[type="submit"]').click();

    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible({
      timeout: 10000,
    });

    // Typo-tolerant search "coldplya"
    const searchInput = page.getByRole('searchbox').first();
    await searchInput.fill('coldplya');
    await searchInput.press('Enter');

    await expect(page).toHaveURL(/\/explore\?q=coldplya/);
    await expect(page.getByText(/Coldplay/i).first()).toBeVisible({ timeout: 10000 });

    // Open Coldplay event page
    await page.getByRole('link', { name: /Coldplay/i }).first().click();
    await expect(page).toHaveURL(/\/events\//);
    await expect(page.getByRole('heading', { name: 'Venues & Showtimes' })).toBeVisible({
      timeout: 10000,
    });

    // Save favorite and confirm on /favorites
    await page.getByRole('button', { name: /Save Event/i }).click();
    await expect(page.getByRole('button', { name: /^Saved$/i })).toBeVisible({ timeout: 5000 });

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'event-detail-desktop.png'),
    });

    await page.goto('/favorites');
    await expect(page.getByText(/Coldplay/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('verify responsive viewports 360px and 768px have zero horizontal overflow', async ({
    page,
  }) => {
    // Mobile 360px
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Mobile Navigation' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Featured events' })).toBeVisible({
      timeout: 15000,
    });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'home-mobile-360.png'),
    });

    // Tablet 768px Explore
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/explore?category=CONCERTS');
    await expect(page.getByRole('heading', { name: 'Explore Live Experiences' })).toBeVisible();
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(tabletOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'explore-tablet-768.png'),
    });

    // Dev UI Style Guide screenshot
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/dev/ui');
    await expect(page.getByRole('heading', { name: 'ShowTime UI Style Guide' })).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, 'dev-ui.png'),
      fullPage: true,
    });
  });
});
