import { test, expect } from '@playwright/test';

test.skip(process.platform !== 'linux', 'Referanslar Ubuntu üzerinde üretilir.');

for (const [name, path, width, height, scheme] of [
  ['home-320-light', './', 320, 640, 'light'],
  ['home-1366-light', './', 1366, 900, 'light'],
  ['corecore-390-dark', 'corecore/', 390, 844, 'dark'],
  ['mvp-320-light', 'corecore/#mvp', 320, 740, 'light'],
  ['idpass-1366-light', 'idpass/', 1366, 900, 'light'],
] as const) {
  test(name, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    if (path.endsWith('#mvp')) await page.locator('#mvp').evaluate(el => el.scrollIntoView());
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot(name + '.png');
  });
}
