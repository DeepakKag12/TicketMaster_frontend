import { expect, test } from '@playwright/test';

test('smoke: ShowPass shell and UI style guide render without runtime errors', async ({ page }) => {
  await page.goto('/dev/ui');
  await expect(page.getByRole('heading', { name: 'ShowPass UI Style Guide' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Primary CTA' })).toBeVisible();

  await page.goto('/');
  await expect(page.getByRole('link', { name: /ShowPass/i }).first()).toBeVisible();
  await expect(page.getByRole('search')).toBeVisible();
});
