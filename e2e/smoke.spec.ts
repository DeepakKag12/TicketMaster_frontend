import { expect, test } from '@playwright/test';

test('smoke: landing shell renders without errors', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'ShowPass Foundation Ready' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Explore Events' })).toBeVisible();
});
