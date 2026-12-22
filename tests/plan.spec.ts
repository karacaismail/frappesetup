import { expect, test } from '@playwright/test';

test('320 | iki ürün ve beş aşama @touch', async ({ page }) => {
  await page.setViewportSize({width: 320, height: 568});
  await page.goto('./');
  await expect(page.getByRole('main').getByRole('heading', {level: 2})).toHaveText(['corecore', 'idpass']);
  for (const product of ['corecore', 'idpass']) {
    const overview = page.locator('main article#' + product);
    const phases = overview.getByRole('listitem');
    await expect(phases).toHaveCount(5);
    await phases.nth(1).getByRole('link').click();
    await expect(page).toHaveURL(new RegExp('/' + product + '/#mvp$'));
    await expect(page.locator('h1')).toHaveText(product);
    await expect(page.locator('main section')).toHaveCount(5);
    await expect(page.locator('#mvp h2')).toBeInViewport();
    await expect(page.locator('#mvp ol').first()).toBeVisible();
    await expect(page.locator('#mvp strong').first()).toHaveText('Kabul ölçütü');
    await page.getByRole('link',{name:'Tüm görevler'}).click();
  }
});
