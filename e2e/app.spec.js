const { test, expect } = require('@playwright/test');

test('renders main dashboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Portable Hole' })).toBeVisible();
  await expect(page.getByText('Inventory')).toBeVisible();
  await expect(page.getByText('Encumbrance')).toBeVisible();
});
