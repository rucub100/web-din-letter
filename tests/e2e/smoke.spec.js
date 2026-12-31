// @ts-check
import { expect, test } from '@playwright/test';

test('loads index.html under the GitHub Pages subpath without errors', async ({ page }) => {
  /** @type {string[]} */
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });

  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page).toHaveTitle(/Web DIN Letter/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Web DIN Letter');
  expect(errors).toEqual([]);
});
