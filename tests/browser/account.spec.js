import { test, expect } from '@playwright/test';
import { randomBytes } from 'node:crypto';

test('account, saved build, unpaid order, logout, and persisted order history', async ({ page }) => {
  test.setTimeout(90000);
  const email = `nexora-smoke-${randomBytes(8).toString('hex')}@example.com`;
  const password = randomBytes(24).toString('hex');
  await page.goto('/register');
  await page.getByLabel('Name', { exact: true }).fill('Nexora Verification');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  const cookies = await page.context().cookies();
  expect(cookies.find(cookie => cookie.name === 'nexora_session')?.httpOnly).toBe(true);
  if (page.url().startsWith('https:')) expect(cookies.find(cookie => cookie.name === 'nexora_session')?.secure).toBe(true);

  await page.goto('/builder');
  await page.locator('.component-card').first().getByRole('button', { name: 'Select', exact: true }).click();
  await page.getByRole('button', { name: 'Save build', exact: true }).click();
  await page.getByLabel('Build name').fill('Verification build');
  await page.getByRole('dialog').getByRole('button', { name: 'Save build', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/saved-builds');
  await expect(page.getByRole('heading', { name: 'Verification build', exact: true })).toBeVisible();

  let releasePreferences;
  const preferenceGate = new Promise(resolve => { releasePreferences = resolve; });
  await page.route('**/api/preferences', async route => {
    if (route.request().method() !== 'GET') return route.continue();
    const response = await route.fetch();
    await preferenceGate;
    await route.fulfill({ response });
  });
  await page.goto('/product/p23');
  await page.locator('.detail-info').getByRole('button', { name: 'Add to bag', exact: true }).click();
  releasePreferences();
  await page.getByRole('button', { name: 'Checkout', exact: true }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await page.getByLabel('Street address').fill('12 Verification Street');
  await page.getByLabel('City', { exact: true }).fill('Chennai');
  await page.getByLabel('PIN code').fill('600001');
  await page.getByRole('button', { name: 'Place order', exact: true }).click();
  await expect(page).toHaveURL(/\/order\/NX-/);
  await expect(page.getByText('Unpaid demonstration order. No payment was collected.', { exact: false })).toBeVisible();
  const orderId = new URL(page.url()).pathname.split('/').at(-1);
  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.goto('/orders');
  await expect(page.getByText(orderId, { exact: false }).first()).toBeVisible();
  await page.goto('/saved-builds');
  await expect(page.getByRole('heading', { name: 'Verification build', exact: true })).toBeVisible();
  console.log(`Verified account persistence and demo order: ${orderId}`);
});
