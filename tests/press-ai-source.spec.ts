import { existsSync } from 'node:fs';
import { test, expect } from '@playwright/test';

// press-ai paketi metafrappe/backend deposundaki tools/press-ai klasöründedir (AJA-5308, PM kararı).
// Site ZIP üretmez. AI sayfaları paket klasörüne bağlantı verir. Bağlantı başka sitededir; test ağa çıkmaz.
const PACKAGE = 'https://github.com/metafrappe/backend/tree/main/tools/press-ai';
const PAGES: Record<string, string[]> = {
  'ai-mcp': [`${PACKAGE}/press_ai`, PACKAGE],
  'ai-skills': [`${PACKAGE}/skills`, PACKAGE],
  'ai-agents': [`${PACKAGE}/agents`, PACKAGE],
  'ai-gelistirme': [PACKAGE],
};

test('the build has no press-ai download files', () => {
  expect(existsSync(new URL('../dist/downloads/', import.meta.url)), 'dist/downloads').toBe(false);
  expect(existsSync(new URL('../public/downloads/', import.meta.url)), 'public/downloads').toBe(false);
});

for (const [slug, expected] of Object.entries(PAGES)) {
  test(`/${slug}/ links to the press-ai folder in metafrappe/backend at 320 px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`${slug}/`);
    await expect(page.locator('[data-embed^="dl-"]'), 'yer tutucu yerinde kalmamalı').toHaveCount(0);
    const block = page.locator('.prose [data-embed-source^="dl-"]');
    await expect(block, 'blok metindeki yerine taşınır').toHaveCount(1);
    const links = block.locator('a.dl-link');
    expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual(expected);
    for (const link of await links.all()) {
      await expect(link).toHaveAccessibleName(/\S/);
      await expect(link).not.toHaveAttribute('download');
    }
    await expect(page.locator('a[href*="downloads/press-ai"]'), 'indirme bağlantısı kalmamalı').toHaveCount(0);
    await expect(block.locator('script, astro-island')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'yatay taşma').toBe(true);
  });
}
