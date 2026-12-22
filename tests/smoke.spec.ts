import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';

const paths = ['./', 'corecore/', 'idpass/', 'tasks/CC-08/', 'tasks/ID-25/'];
const sizes = [320, 360, 375, 390, 511, 512, 513, 740, 768, 863, 864, 865, 1024, 1366];

for (const path of paths) {
  for (const width of sizes) {
    test(path + ' genişlik ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 740 ? 360 : 768 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => {
        const minimum = matchMedia('(any-pointer: coarse)').matches ? 48 : 44;
        const links = Array.from(document.links);
        const small = Array.from(document.querySelectorAll('body *')).filter(el =>
          [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) &&
          parseFloat(getComputedStyle(el).fontSize) < 16);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          short: links.filter(a => a.getBoundingClientRect().height < minimum).map(a => a.textContent),
          broken: links.filter(a => a.hash && a.pathname === location.pathname && !document.getElementById(a.hash.slice(1))).map(a => a.href),
          small: small.map(el => el.textContent),
        };
      });
      expect(result).toEqual({ overflow: 0, short: [], broken: [], small: [] });
    });
  }
  for (const colorScheme of ['light','dark'] as const) {
    test(path + ' erişim ' + colorScheme, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const {violations} = await new AxeBuilder({ page })
        .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']).analyze();
      expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
    });
  }
  test(path + ' üretim dosyaları @touch', async ({ page }) => {
    const bytes = { font: 0, stylesheet: 0, script: 0, document: 0 };
    const reads: Promise<void>[] = [];
    page.on('response', response => {
      const kind = response.request().resourceType() as keyof typeof bytes;
      if (Object.hasOwn(bytes, kind)) reads.push(response.body().then(body => {
        bytes[kind] += kind === 'font' ? body.length : gzipSync(body).length;
      }));
    });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await Promise.all(reads);
    expect(bytes.document).toBeGreaterThan(0);
    expect(bytes.document).toBeLessThanOrEqual(25 * 1024);
    expect(bytes.script).toBe(0);
    expect(bytes.stylesheet).toBeLessThanOrEqual(70000);
    expect(bytes.font).toBeGreaterThan(0);
    expect(bytes.font).toBeLessThanOrEqual(200000);
    await test.info().attach('bytes', { body: JSON.stringify(bytes), contentType: 'application/json' });
  });
}

test('odak, fare, hareket ve geri dönüş', async ({page}) => {
  await page.goto('./');
  const link = page.locator('.road a').first();
  const first = page.locator('header a').first();
  const initial = await link.boundingBox();
  await link.hover();
  expect(await link.boundingBox()).toEqual(initial);
  const motion = async () => link.evaluate(a => {
    const style = getComputedStyle(a);
    return [parseFloat(style.transitionDuration), style.transitionTimingFunction.split(')')[0] + ')'];
  });
  expect(await motion()).toEqual([.16, 'cubic-bezier(0.65, 0, 0.35, 1)']);
  await page.mouse.move(1,1);
  expect((await motion())[0]).toBeGreaterThan(0);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveAttribute('data-keyboard');
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(first).toHaveCSS('text-decoration-line','underline');
  await expect(first).toHaveCSS('outline-style','none');
  await expect(first).toHaveCSS('box-shadow','none');
  await link.focus();
  await expect(link).toHaveCSS('text-decoration-line','underline');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/corecore\/#poc$/);
  await page.getByRole('link', { name: 'MVP', exact: true }).click();
  await expect(page.locator('#mvp h2')).toBeInViewport();
  await expect(page.locator('html')).not.toHaveAttribute('data-keyboard');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  expect((await motion())[0]).toBe(0);
});

test('dokunma ve yön değişimi @touch', async ({page}, info) => {
  test.skip(info.project.name !== 'iphone-13');
  await page.goto('./');
  await page.locator('#idpass .road a').last().tap();
  await expect(page.locator('#enterprise h2')).toBeInViewport();
  await page.setViewportSize({width: 844, height: 390});
  await expect(page).toHaveURL(/idpass\/#enterprise$/);
  await expect(page.locator('html')).not.toHaveAttribute('data-keyboard');
  await page.locator('.guide nav a').first().tap();
  await expect(page.locator('#poc h2')).toBeInViewport();
});

test('200% yazı boyutu', async ({page}) => {
  await page.setViewportSize({width: 320, height: 568});
  for (const path of paths) {
    await page.goto(path);
    await page.addStyleTag({content:'html{font-size:200%}'});
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

for (const javaScriptEnabled of [false, true]) {
  test('320 | etkin ürün odağı, betik ' + javaScriptEnabled, async ({browser, baseURL}) => {
    const context = await browser.newContext({javaScriptEnabled, viewport: {width: 320, height: 568}});
    try {
      const page = await context.newPage();
      for (const colorScheme of ['light','dark'] as const) {
        await page.emulateMedia({colorScheme});
        await page.goto(new URL('corecore/', baseURL).href);
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        const current = page.locator('a[aria-current]');
        await expect(current).toBeFocused();
        await expect(current).toHaveCSS('text-decoration-line', 'underline');
        await expect(current).toHaveCSS('outline-style', 'none');
        const colors = await current.evaluate(a => {
          const style = getComputedStyle(a);
          return [style.color, style.textDecorationColor];
        });
        expect(colors[0]).toBe(colors[1]);
      }
    } finally {
      await context.close();
    }
  });
}
