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
    await page.locator('#mvp ol a').first().click();
    await expect(page.getByRole('heading', {name:'Kapsam dışında'})).toBeVisible();
    await expect(page.getByRole('heading', {name:'Nasıl yapılır?'})).toBeVisible();
    await expect(page.getByRole('heading', {name:'Kabul ölçütleri'})).toBeVisible();
    const json = page.getByRole('link', {name:'JSON dosyası'});
    const path = await json.getAttribute('href');
    const response = await page.request.get(new URL(path!, page.url()).href);
    expect(response.ok()).toBeTruthy();
    const form = await response.json();
    expect(form.data.task_title).toEqual(await page.locator('h1').textContent());
    expect(form.data.tags).toContain(product);
    await page.getByRole('link',{name:'Tüm görevler'}).click();
  }
});

test('320 | toplu dosyada yalnız seçilen ürünün işleri yer alır', async ({ page }) => {
  for (const product of ['corecore','idpass']) {
    await page.goto(product + '/');
    const link = page.getByRole('link', {name: /görevlerini tek dosyada indir/});
    const href = await link.getAttribute('href');
    const response = await page.request.get(new URL(href!, page.url()).href);
    expect(response.ok()).toBeTruthy();
    const forms = await response.json();
    expect(forms.map((f: {data:{local_id:string}}) => f.data.local_id))
      .toEqual(await page.locator('ol.items .phase').allTextContents());
  }
});
