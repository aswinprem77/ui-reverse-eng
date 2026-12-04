import { test, expect } from '@playwright/test';

test('departments, direct routes, photos, and responsive page boundaries', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/shop?category=Smartphones', '/new-in', '/offers', '/pc-builder', '/product/p13', '/about']) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      if (route === '/') await page.screenshot({ path: `.git/nexora-${width}.png` });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.locator('.massive-wordmark').scrollIntoViewIfNeeded();
      const wordmark = await page.locator('.massive-wordmark img').boundingBox();
      expect(wordmark.x).toBeGreaterThanOrEqual(0);
      expect(wordmark.x + wordmark.width).toBeLessThanOrEqual(width + 1);
      await expect.poll(() => page.locator('img').evaluateAll(images => images.filter(image => image.complete && !image.naturalWidth).length)).toBe(0);
    }
  }
  expect(errors).toEqual([]);
});

test('header dropdown order, same-tab navigation, and empty search', async ({ page, context }) => {
  await page.goto('/shop');
  await page.getByRole('button', { name: 'Choose an aisle' }).click();
  await expect(page.locator('.dropdown a')).toHaveText(['Smartphones', 'Laptops', 'Headphones', 'Smartwatches', 'Tablets', 'Accessories']);
  await page.locator('.dropdown').getByRole('link', { name: 'Tablets', exact: true }).click();
  await expect(page).toHaveURL(/category=Tablets/);
  expect(context.pages()).toHaveLength(1);
  await page.goto('/shop?q=nonexistent-device-123');
  await expect(page.locator('.empty')).toBeVisible();
});

test('carousel keyboard and reduced motion remain usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Show Laptops', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Show Laptops', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.ring-stage').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Show Headphones', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.spotlight-journey')).toHaveAttribute('data-pinned', 'false');
});

test('spotlight advances to the final photographic card before unpinning', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.spotlight-journey')).toHaveAttribute('data-pinned', 'true');
  await page.evaluate(() => {
    const section = document.querySelector('.spotlight-journey');
    const rail = document.querySelector('.flagship-track');
    const header = document.querySelector('.header').getBoundingClientRect().height;
    window.scrollTo({ top: scrollY + section.getBoundingClientRect().top - header + rail.scrollWidth - rail.clientWidth, behavior: 'instant' });
  });
  await expect.poll(() => page.locator('.flagship-track').evaluate(rail => Math.abs(rail.scrollWidth - rail.clientWidth - rail.scrollLeft))).toBeLessThan(3);
  const last = await page.locator('.flagship-card').last().boundingBox();
  const rail = await page.locator('.flagship-track').boundingBox();
  expect(last.x + last.width).toBeLessThanOrEqual(rail.x + rail.width + 2);
});

test('guest variants, wishlist, shopping bag and persistence', async ({ page }) => {
  await page.goto('/product/p13');
  await page.getByLabel('Product configuration').selectOption('expanded');
  await page.getByLabel('Product quantity').fill('2');
  await page.getByRole('button', { name: 'Toggle wishlist', exact: true }).click();
  await page.locator('.detail-info').getByRole('button', { name: 'Add to bag', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'View bag', exact: true }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await page.reload();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('nexora-bag'))['p13:expanded']?.qty)).toBe(2);
  await page.goto('/wishlist');
  await expect(page.locator('.product-card')).toHaveCount(1);
});

test('homepage keeps its original scroll order', async ({ page }) => {
  await page.goto('/');
  const sections = ['.nexora-hero', '.service-marquee', '.manifesto', '.editorial-stats', '.bento-section', '.trending-collection', '.spotlight-journey', '.launch-banner', '.service-columns', '.testimonials', '.nexora-footer'];
  const positions = await page.evaluate(selectors => selectors.map(selector => document.querySelector(selector).getBoundingClientRect().top + scrollY), sections);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
});

test('primary content pages, product surfaces and budget dialog use the dark theme', async ({ page }) => {
  const isDark = color => {
    const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number);
    return Math.max(...channels) < 65;
  };
  for (const route of ['/', '/shop', '/new-in', '/builder', '/product/p13', '/cart', '/about']) {
    await page.goto(route);
    for (const selector of ['body', 'main']) {
      expect(isDark(await page.locator(selector).evaluate(element => getComputedStyle(element).backgroundColor)), `${route}: ${selector}`).toBe(true);
    }
  }
  await page.goto('/shop');
  for (const selector of ['.filters', '.product-card']) {
    expect(isDark(await page.locator(selector).first().evaluate(element => getComputedStyle(element).backgroundColor))).toBe(true);
  }
  await page.goto('/builder');
  await page.getByRole('button', { name: 'Expand budget and build summary' }).click();
  expect(isDark(await page.getByRole('dialog').evaluate(element => getComputedStyle(element).backgroundColor))).toBe(true);
});

test('homepage keeps light editorial sections between dark features', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    for (const selector of ['.ivory-home']) {
      const background = await page.locator(selector).evaluate(element => getComputedStyle(element).backgroundColor);
      const channels = background.match(/[\d.]+/g).slice(0, 3).map(Number);
      expect(Math.min(...channels)).toBeGreaterThan(230);
    }
    const activeText = await page.locator('.manifesto').evaluate(element => getComputedStyle(element).getPropertyValue('--manifesto-active').trim());
    expect(activeText).toBe('#171717');
    for (const selector of ['.header', '.nexora-hero', '.spotlight-journey', '.nexora-footer']) {
      const background = await page.locator(selector).evaluate(element => getComputedStyle(element).backgroundColor);
      const channels = background.match(/[\d.]+/g).slice(0, 3).map(Number);
      expect(Math.max(...channels)).toBeLessThan(65);
    }
    await page.locator('.manifesto').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `.git/home-editorial-${width}.png` });
  }
});

test('budget expands, stays synchronized, and persists on desktop and mobile', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/builder');
    const sidebar = page.locator('.build-summary');
    await sidebar.getByRole('button', { name: 'Expand budget and build summary' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByLabel('Build budget', { exact: true }).fill('150000');
    await expect(dialog.getByText('₹1,50,000.00 remaining', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(sidebar.getByLabel('Build budget', { exact: true })).toHaveValue('150000');
    await page.reload();
    await expect(sidebar.getByLabel('Build budget', { exact: true })).toHaveValue('150000');
  }
});

test('New In previews departments on hover, keyboard focus, and mobile tap', async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const navigation = page.getByRole('navigation', { name: 'Main navigation', exact: true });
  const newIn = navigation.getByRole('link', { name: 'New In', exact: true });
  await newIn.hover();
  const overview = page.getByRole('region', { name: 'New arrivals departments' });
  await expect(overview).toBeVisible();
  await expect(overview.locator('.new-in-department b')).toHaveText(['Smartphones', 'Laptops', 'Headphones', 'Smartwatches', 'Tablets', 'Accessories']);
  await overview.locator('.new-in-department').nth(2).hover();
  await expect(overview).toBeVisible();
  await page.screenshot({ path: '.git/new-in-overview.png' });
  await overview.getByRole('link', { name: /Headphones/ }).click();
  await expect(page).toHaveURL(/\/new\?category=Headphones/);
  await expect(overview).toHaveCount(0);
  expect(context.pages()).toHaveLength(1);
  await newIn.focus();
  await expect(overview).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(overview).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Preview new arrivals by department' })).toBeFocused();
  await page.mouse.move(1400, 850);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('button', { name: 'Preview new arrivals by department' }).click();
  await expect(overview).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await overview.getByRole('link', { name: /Accessories/ }).click();
  await expect(page).toHaveURL(/\/new\?category=Accessories/);
});

test('sign-in and registration have white backgrounds and readable forms', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/login', '/register']) {
      await page.goto(route);
      const background = await page.locator('.reference-auth').evaluate(element => getComputedStyle(element).backgroundColor);
      expect(background).toBe('rgb(255, 255, 255)');
      await expect(page.getByLabel('Email', { exact: true })).toBeVisible();
      await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
      const textColor = await page.locator('.auth-form input').first().evaluate(element => getComputedStyle(element).color);
      expect(textColor).toBe('rgb(23, 23, 23)');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    }
  }
});

test('Offers shows two promotions on a white page with working shopping links', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/offers');
    await expect(page.locator('.offer-card')).toHaveCount(2);
    await expect(page.locator('.offer-card code')).toHaveText(['NEXORA10', 'SOUND15']);
    expect(await page.locator('main').evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgb(255, 255, 255)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.locator('.offer-card').nth(1).getByRole('link', { name: 'Explore the offer' }).click();
    await expect(page).toHaveURL(/\/shop\?category=Headphones/);
  }
});

test('navigation from the bottom of a page starts the next screen at the top', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await page.locator('header nav').getByRole('link', { name: 'Shop', exact: true }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.getByRole('heading', { name: 'Find your next upgrade.', exact: true })).toBeAttached();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole('heading', { name: 'Find your next upgrade.', exact: true })).toBeVisible();
});
