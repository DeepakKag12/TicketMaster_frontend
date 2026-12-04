import fs from 'node:fs';
import path from 'node:path';
import { test } from '@playwright/test';

const PHASE = process.env.AUDIT_PHASE === 'after' ? 'after' : 'before';
const OUT_DIR = path.resolve(process.cwd(), `docs/screenshots/${PHASE}`);

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'explore', path: '/explore' },
  { name: 'resale', path: '/resale' },
];

test.describe(`UI Redesign ${PHASE} screenshots`, () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test(`capture ${PHASE} 360px and 1280px light and dark`, async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      for (const width of [1280, 360] as const) {
        await page.setViewportSize({ width, height: 800 });
        for (const route of ROUTES) {
          await page.goto(route.path, { waitUntil: 'networkidle' });
          await page.evaluate((t) => {
            const meta = document.querySelector('meta[name="color-scheme"]');
            if (meta) meta.setAttribute('content', t);
          }, theme);
          await page.waitForTimeout(250);
          await page.screenshot({
            path: path.join(OUT_DIR, `${route.name}-${width}-${theme}.png`),
          });
        }
      }
    }
  });
});
