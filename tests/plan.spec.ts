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
    await expect(page.locator('#mvp .accept')).toHaveCount(2);
    await expect(page.locator('a[href*="/tasks/"]')).toHaveCount(0);
    const path = await page.getByRole('link', {name:'Ürün verisini indir'}).getAttribute('href');
    const response = await page.request.get(new URL(path!, page.url()).href);
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.id).toEqual(product);
    expect(data.stages).toHaveLength(5);
    await page.getByRole('link', {name:'Tüm görevler'}).click();
  }
});
