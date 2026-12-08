import { test, expect } from '@playwright/test';
import { readBrand } from '../src/lib/brand-file.mjs';

const brand = readBrand(new URL('../', import.meta.url));

test('brand setting reaches the document, navigation, code and phase diagram @touch', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('atonota-login/');
  await expect(page.locator('h1')).toHaveText(`${brand.PRODUCT_NAME}: bağımsız giriş ürünü`);
  await expect(page.locator('#site-nav a[href$="/atonota-login/"]')).toHaveText(brand.PRODUCT_NAME);
  await expect(page).toHaveTitle(new RegExp(brand.PRODUCT_NAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  await expect(page.locator('.prose')).toContainText(`login.${brand.IDENTITY_DOMAIN}`);
  await expect(page.locator('.prose')).toContainText(`api.${brand.IDENTITY_DOMAIN}`);
  await expect(page.locator('.prose')).not.toContainText(/api\.login\./);
  expect(await page.locator('body').innerText()).not.toMatch(/\{\{(?:PRODUCT_NAME|BRAND_DOMAIN|IDENTITY_DOMAIN)\}\}/);
  await test.info().attach('brand-320', { body: await page.screenshot(), contentType: 'image/png' });
  await page.goto('yol-haritasi/');
  await expect(page.locator('.diagram-timeline')).toContainText(brand.PRODUCT_NAME);
  await expect(page.locator('.phase-table')).toContainText(brand.PRODUCT_NAME);
  expect(await page.locator('body').innerText()).not.toMatch(/\{\{(?:PRODUCT_NAME|BRAND_DOMAIN|IDENTITY_DOMAIN)\}\}/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  expect(overflow).toBe(false);
  await page.setViewportSize({ width: 1366, height: 900 });
  await expect(page.locator('[data-brand-label]')).toHaveAttribute('data-brand-ready', 'true');
  await page.locator('.diagram-timeline').scrollIntoViewIfNeeded();
  await test.info().attach('brand-desktop', { body: await page.screenshot(), contentType: 'image/png' });
});

// AJA-4292: the owner chose a lowercase product name. CSS must not change its case anywhere.
test('the product name keeps its exact lowercase form on every page that shows it @touch', async ({ page }) => {
  const expected = ['idp', 'pass'].join(' ');
  expect(brand.PRODUCT_NAME).toBe(expected);
  await page.setViewportSize({ width: 320, height: 740 });
  for (const path of ['', 'atonota-login/', 'atonota-login-tanitim/', 'yol-haritasi/', 'gereksinimler/', 'raylar/']) {
    await page.goto(path);
    const result = await page.evaluate(name => {
      const pattern = new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const transformed = [];
      let count = 0;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent || !pattern.test(node.textContent)) continue;
        pattern.lastIndex = 0;
        count += 1;
        const style = getComputedStyle(node.parentElement);
        if (style.textTransform !== 'none') {
          transformed.push(`${node.parentElement.tagName}.${node.parentElement.className}: ${style.textTransform}`);
        }
      }
      const rendered = [...document.body.innerText.matchAll(pattern)].map(match => match[0]);
      return { count, transformed, rendered };
    }, expected);
    expect(result.count, `${path}: name appears`).toBeGreaterThan(0);
    expect(result.transformed, `${path}: no CSS case change`).toEqual([]);
    expect(result.rendered.filter(found => found !== expected), `${path}: rendered case`).toEqual([]);
  }
});
