import { expect, test } from '@playwright/test';

test('smoke: ShowTime shell and UI style guide render without runtime errors', async ({ page }) => {
  await page.goto('/dev/ui');
  await expect(page.getByRole('heading', { name: 'ShowTime UI Style Guide' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Primary CTA' })).toBeVisible();

  await page.goto('/');
  await expect(page.getByRole('link', { name: /ShowTime/i }).first()).toBeVisible();
  await expect(page.getByRole('search')).toBeVisible();
});
