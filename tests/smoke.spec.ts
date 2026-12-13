import { readBrand } from '../src/lib/brand-file.mjs';
import { fillBrandData } from '../src/lib/brand.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { waitForRequirementsView } from './requirements-view';

const require = createRequire(import.meta.url);
const brand = readBrand(new URL('../', import.meta.url));
const requirements: { id: string; title: string; detail: string; priority: string; phase: string; owner?: string }[] =
  fillBrandData(require('../src/data/requirements.json'), brand);
type Release = { pr: number; commit: string } | null;
const board: {
  update: { date: string; commit: string; release: Release; note: string; mergesRead: number; mergesWithoutRequirement: number };
  audit: { commit: string; release: Release; note: string };
  epics: { id: string; title: string }[];
  statuses: { id: string; label: string }[];
  substatuses: { id: string; label: string; rule: string }[];
  levels: { id: string; label: string }[];
  evidenceClasses: { id: string; label: string; rule: string }[];
  liveCheckOrder: string[][];
  items: Record<
    string,
    {
      epic: string;
      status: string;
      substatus?: string;
      level: string;
      evidence?: { commit: string; release: Release };
      evidenceClass?: string;
      missingEvidence?: string;
      liveCheck?: { environment: string; order: number; result: null | string };
    }
  >;
} = fillBrandData(require('../src/data/task-board.json'), brand);
const phaseList: { id: string; title: string }[] = fillBrandData(require('../src/data/phases.json'), brand);

test('MVP summary matches the board and fits at 320 CSS px', async ({ page }) => {
  const mvp = Object.values(board.items).filter(({ level }) => level === 'mvp');
  const count = (status: string) => mvp.filter((item) => item.status === status).length;
  const unverified = count('unverified');
  const expected = `MVP: ${mvp.length} kalem, ${count('done')} bitti, ${count('in-progress')} sürüyor, ${count('not-started')} başlamadı`
    + (unverified ? `, ${unverified} doğrulanmadı.` : '.');

  await page.setViewportSize({ width: 320, height: 640 });
  for (const route of ['./', 'gereksinimler/']) {
    const response = await page.goto(route);
    const summary = page.getByTestId('mvp-summary');
    await expect(summary).toHaveText(expected);
    await expect(summary).toBeVisible();
    expect(await summary.evaluate((element) => {
      const root = document.documentElement;
      const bounds = element.getBoundingClientRect();
      return parseFloat(getComputedStyle(element).fontSize) >= parseFloat(getComputedStyle(root).fontSize)
        && bounds.left >= 0 && bounds.right <= root.clientWidth
        && element.scrollWidth <= element.clientWidth;
    })).toBe(true);
    if (route === './') {
      expect(gzipSync(await response!.body()).length).toBeLessThanOrEqual(25 * 1024);
    } else {
      await expect(page.locator('header:has(h1)').getByTestId('mvp-summary')).toHaveCount(1);
    }
  }
});

// Kabul: 320→360→375→390→yatay telefon→tablet→masaüstü; yatay taşma yok; metin ≥ 1rem (SVG dahil);
// tek odak göstergesi yalnız klavye odağında; menü, tema, gezgin, diyagramlar ve erişilebilirlik.
const VIEWPORTS = [
  { name: '320', width: 320, height: 640 },
  { name: '360', width: 360, height: 740 },
  { name: '375', width: 375, height: 812 },
  { name: '390', width: 390, height: 844 },
  { name: 'landscape-phone', width: 844, height: 390 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1366, height: 900 },
];

// Sayfa listesi içerik dizininden türer: yeni bölüm eklendiğinde testler kendiliğinden kapsar.
const DOC_SLUGS = readdirSync(new URL('../src/content/docs/', import.meta.url))
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''))
  .sort();
const ALL_PAGES = ['', ...DOC_SLUGS.map((slug) => `${slug}/`)];
const KEY_PAGES = ['', 'kararlar/', 'raylar/', 'gereksinimler/', 'yol-haritasi/', 'rail-4-keycloak/', 'atonota-login-tanitim/'];
// AI grubundaki sayfa sayısı bölüm üst verisinden türer: yeni AI sayfası eklendiğinde test kendiliğinden uyar.
const AI_NAV_COUNT = (
  readFileSync(new URL('../src/data/sections.ts', import.meta.url), 'utf8').match(/group: 'AI'/g) ?? []
).length;

async function noHorizontalOverflow(page: Page) {
  const r = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScroll: document.body.scrollWidth,
  }));
  expect(r.scrollWidth, `document scrollWidth ${r.scrollWidth} > clientWidth ${r.clientWidth}`).toBeLessThanOrEqual(
    r.clientWidth,
  );
  expect(r.bodyScroll).toBeLessThanOrEqual(r.clientWidth);
}

// Görünür metnin etkin yazı boyutu: HTML'de hesaplanmış font-size; SVG içinde font-size × çizim ölçeği.
async function minEffectiveFontPx(page: Page) {
  return page.evaluate(() => {
    let min = Infinity;
    let count = 0;
    let where = '';
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (!node.textContent || !node.textContent.trim()) continue;
      const el = node.parentElement;
      if (!el || el.closest('script, style, noscript, template, title, desc')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      let size = parseFloat(cs.fontSize);
      const svg = el.closest('svg') as SVGSVGElement | null;
      if (svg) {
        const vb = svg.viewBox.baseVal;
        const rendered = svg.getBoundingClientRect().width;
        if (vb && vb.width > 0 && rendered > 0) size = size * (rendered / vb.width);
      }
      if (size < min) {
        min = size;
        where = `${el.tagName}.${String(el.className).slice(0, 40)} "${(el.textContent || '').trim().slice(0, 40)}"`;
      }
      count++;
    }
    return { min, count, where };
  });
}

// Tüm Astro adaları hidrasyonunu bitirene kadar bekler (ssr özniteliği hidrasyonda kalkar).
async function waitForHydration(page: Page) {
  // Astro görünürlüğü display: contents sarmalayıcısında değil, adanın içindeki öğede izler.
  await page.evaluate(() => {
    document.querySelector('astro-island[ssr][client="visible"] > .req-explorer')
      ?.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'), undefined, { timeout: 20_000 });
  await waitForRequirementsView(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
}

// Mermaid blokları varsa çizimin bitmesini bekler (ölçümler yerleşmiş SVG üzerinde yapılır).
async function waitForMermaid(page: Page) {
  await page.waitForFunction(
    () =>
      !document.querySelector('pre > code.language-mermaid') &&
      !document.querySelector('figure.mermaid-figure:not([data-state])'),
    undefined,
    { timeout: 20_000 },
  );
}

// Alt sınır 1rem = tarayıcı varsayılanı (16 px) × testin kök ölçeği (%100, %125, %200). Kök boyut da denetlenir:
// site `html` yazısını küçülterek (ör. %87,5) kuralı dolaylı biçimde aşamaz.
const BROWSER_DEFAULT_PX = 16;
async function expectMinFont(page: Page, rootPct = 100) {
  const expectedRoot = (BROWSER_DEFAULT_PX * rootPct) / 100;
  const rootPx = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  expect(rootPx, `kök yazı boyutu ${rootPx}px, beklenen ${expectedRoot}px`).toBeCloseTo(expectedRoot, 1);
  const { min, count, where } = await minEffectiveFontPx(page);
  expect(count).toBeGreaterThan(20);
  expect(Number.isFinite(min)).toBe(true);
  expect(min, `en küçük etkin yazı boyutu ${min}px (1rem = ${expectedRoot}px): ${where}`).toBeGreaterThanOrEqual(
    expectedRoot - 0.05,
  );
}

// Satır kırılımı (kalıcı kural, AGENTS.md): metin sözcük aralarından ve tarayıcının doğal fırsatlarından (tire, eğik
// çizgi, noktalama) sarılır. Zorlayıcı kural (overflow-wrap: anywhere, word-break: break-all/break-word, line-break: anywhere) yoktur; bunlar
// içsel genişliği küçültüp tablo sütununda ve esnek öğede sığan sözcüğü böler. overflow-wrap: break-word yalnız satırın
// tamamından uzun dizgide devreye giren güvenlik ağıdır.
async function forcedBreakRules(page: Page) {
  return page.evaluate(() => {
    const out = new Set<string>();
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
      if (el.closest('svg')) continue;
      const cs = getComputedStyle(el);
      if (cs.overflowWrap === 'anywhere' || ['break-all', 'break-word'].includes(cs.wordBreak) || cs.lineBreak === 'anywhere') {
        out.add(`${el.tagName}.${String(el.className).split(' ')[0]}: overflow-wrap ${cs.overflowWrap}, word-break ${cs.wordBreak}, line-break ${cs.lineBreak}`);
      }
    }
    return [...out].slice(0, 10);
  });
}

// Gerçek sözcük ortası bölünme: iki satıra yayılan belirtecin kırılma noktası iki tanımlayıcı karakteri (harf, rakam,
// alt çizgi) arasındaysa ve (a) belirteç satır içi koddaysa (kod bölünmez, kendi kutusunda kayar), (b) başlık, kimlik ya
// da başlık/model adıysa (`names`: %100 yazıda; büyük yazıda satırdan uzun ad satır sonunda kırılabilir) ya da (c)
// bölünmemiş doğal genişliği satır genişliğinden en az 1 px darsa (sığan sözcük) ihlaldir. Satırdan uzun dizginin satır
// sonunda kırılması güvenlik ağıdır. Doğal genişlik aynı ebeveynde görünmez, sarılmayan bir kopyayla ölçülür: bölünmüş
// parçaların toplamı alt piksel ve kerning farkı taşır, yarım piksellik sınır durumunu sığıyor gösterebilir.
const NAME_TEXT = 'h1, h2, h3, h4, th, td:first-child, .req-id, .req-title, .brand-name, .nav-link-label, .toc-link';
async function midWordSplits(page: Page, { names = true }: { names?: boolean } = {}) {
  return page.evaluate(
    ({ names, nameText }) => {
      const out: string[] = [];
      const lineWidth = (el: HTMLElement) => {
        let box: HTMLElement | null = el;
        while (box && getComputedStyle(box).display === 'inline') box = box.parentElement;
        if (!box) return Infinity;
        const cs = getComputedStyle(box);
        return box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      };
      const naturalWidth = (parent: HTMLElement, word: string) => {
        const probe = document.createElement('span');
        probe.textContent = word;
        probe.style.cssText = 'position:absolute;top:0;left:0;visibility:hidden;white-space:nowrap';
        parent.appendChild(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        return width;
      };
      // Tanımlayıcı karakterleri (harf, rakam, alt çizgi) arasında doğal satır fırsatı yoktur.
      const wordChar = /[\p{L}\p{N}_]/u;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n as Text);
      for (const node of nodes) {
        if (out.length >= 10) break;
        const parent = node.parentElement;
        const text = node.textContent ?? '';
        if (!parent || !/\S/.test(text) || parent.closest('pre, svg, script, style')) continue;
        const whole = document.createRange();
        whole.selectNodeContents(node);
        const lines = new Set(Array.from(whole.getClientRects()).filter((r) => r.width > 0).map((r) => Math.round(r.top)));
        if (lines.size < 2) continue;
        const re = /\S+/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(text))) {
          const range = document.createRange();
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
          if (new Set(rects.map((r) => Math.round(r.top))).size < 2) continue;
          let at = -1;
          let prev: number | null = null;
          for (let i = 0; i < m[0].length; i++) {
            const c = document.createRange();
            c.setStart(node, m.index + i);
            c.setEnd(node, m.index + i + 1);
            const r = c.getClientRects()[0];
            if (!r || r.width === 0) continue;
            const top = Math.round(r.top);
            if (prev !== null && top > prev + 2) {
              at = i;
              break;
            }
            prev = top;
          }
          if (at <= 0 || !wordChar.test(m[0][at - 1]) || !wordChar.test(m[0][at])) continue;
          const inCode = Boolean(parent.closest('code'));
          const isName = names && Boolean(parent.closest(nameText));
          const line = lineWidth(parent);
          const natural = naturalWidth(parent, m[0]);
          if (inCode || isName || natural <= line - 1) {
            const where = `${parent.tagName}.${String(parent.className).split(' ')[0]}`;
            const why = inCode ? 'kod' : isName ? 'ad' : 'sığan sözcük';
            out.push(`${where} "${m[0].slice(0, 40)}" ${at}. karakterde (${why}; doğal ${natural.toFixed(1)} / satır ${line.toFixed(1)} px)`);
          }
        }
      }
      return out;
    },
    { names, nameText: NAME_TEXT },
  );
}

// Belgede görünür outline taşıyan öğeler (tek odak göstergesi kuralı için).
async function outlinedElements(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('body *'))
      .filter((el) => {
        if (el.getClientRects().length === 0) return false; // çizilmeyen (display:none) öğeler
        const cs = getComputedStyle(el);
        return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && cs.visibility !== 'hidden';
      })
      .map((el) => `${el.tagName}.${String(el.className).split(' ')[0]}`),
  );
}

/* ------------------------------------------------------------------ */
test('page typography follows the semantic scale @touch', async ({ page }) => {
  for (const [path, body] of [['', '.lede'], ['kararlar/', '.prose > p']]) {
    for (const width of [320, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const heading = page.locator('main h1');
      const rootSize = await page.locator('html').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      const headingSize = await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(headingSize).toBeGreaterThanOrEqual(rootSize * 1.75);
      expect(headingSize).toBeLessThanOrEqual(rootSize * 2);
      const prose = page.locator(body).first();
      await expect(prose).toHaveCSS('font-size', `${rootSize}px`);
      await expect(prose).toHaveCSS('line-height', `${rootSize * 1.5}px`);
    }
  }
});

test('home sections and decisions use the shared typography scale', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('');
  await expect(page.locator('.block-head h2').first()).toHaveCSS('font-size', '28px');
  await expect(page.locator('.decision p').first()).toHaveCSS('line-height', '24px');
});

test('traceability keeps typography open until visual approval', async ({ page }) => {
  await page.goto('izlenebilirlik/');
  const typography = page.getByRole('row', { name: /^Yazı boyutları Sürüyor/ });
  await expect(typography).toContainText('Görsel referans onayı bekliyor');
  const openWork = page.getByRole('region', { name: /Açık işler/ });
  await expect(openWork).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Gereksinimler sayfası HTML payı' })).toBeVisible();
  await expect(openWork.getByRole('row', { name: /Gereksinimler sayfası HTML payı/ })).toHaveCount(0);
});

test('requirement fragment scrolls to the table row below the fixed header', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('gereksinimler/#req-G-151');
  await waitForRequirementsView(page);
  const table = page.getByTestId('req-table');
  await expect(table).toBeVisible();
  await expect(table.locator('tbody tr[id^="req-"]')).toHaveCount(requirements.length);
  const row = table.locator('#req-G-151');
  await expect.poll(() => row.evaluate((el) => {
    const bounds = el.getBoundingClientRect();
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    return { rowTop: bounds.top, headerBottom: header.bottom, inView: bounds.top >= header.bottom && bounds.top < innerHeight };
  })).toMatchObject({ inView: true });
  await expect(page.locator('#req-G-151')).toHaveCount(1);
  await expect(row).toHaveAttribute('tabindex', '-1');
  await expect(row).toBeFocused();
  const focusStyle = () => row.evaluate((el: HTMLTableRowElement) => ({
    outline: getComputedStyle(el).outlineStyle,
    indicator: getComputedStyle(el.cells[0]).boxShadow,
  }));
  expect(await focusStyle()).toEqual({ outline: 'none', indicator: 'none' });

  await row.evaluate((el: HTMLTableRowElement) => {
    const next = document.createElement('input');
    next.setAttribute('aria-label', 'Tab odağı deneme alanı');
    el.cells[0].append(next);
  });
  const next = row.getByRole('textbox', { name: 'Tab odağı deneme alanı' });
  await page.keyboard.press('Tab');
  await expect(next).toBeFocused();

});

test('requirement fragment jumps immediately in cards and restores normal scroll behavior', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    window.addEventListener('scroll', () => {
      document.documentElement.dataset.firstFragmentScroll = String(
        document.getElementById('req-G-151')?.getBoundingClientRect().top,
      );
    }, { once: true });
  });
  await page.goto('gereksinimler/#req-G-151');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-first-fragment-scroll', /^\d/);
  expect(Number(await root.getAttribute('data-first-fragment-scroll'))).toBeLessThan(844);
  await expect(root).toHaveCSS('scroll-behavior', 'smooth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(root).toHaveCSS('scroll-behavior', 'auto');
});

test('requirement fragment preserves the reading position on rotation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('gereksinimler/#req-G-151');
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.setViewportSize({ width: 844, height: 390 });
  await waitForRequirementsView(page);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
  });
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('requirement fragment does not pull the reader back after a late hydration', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Gezgin JS'i okur sayfanın başına döndükten sonra iner (yavaş cihaz). Gezgin okuru satıra geri çekmemeli.
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/RequirementsExplorer\.[^/]+\.js$/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('gereksinimler/#req-G-151', { waitUntil: 'domcontentloaded' });
  // Tarayıcı önce bağlantının satırına kaydırır. Sonra okur sayfanın başına döner.
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  release();
  await page.waitForFunction(() => !document.querySelector('astro-island[component-url*="RequirementsExplorer"][ssr]'));
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
  });
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('#req-G-151')).not.toBeFocused();
});

test('requirement fragment keeps a scripted scroll made while the page is still loading', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Yazı tipleri geç iner. Sayfa bu sürede yükleniyor durumunda kalır.
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/\.woff2$/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('gereksinimler/#req-G-151', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.readyState)).toBe('interactive');
  // Düzen bayatken betik sayfayı başa alır. WebKit bu sırada satıra kaydırma işini sıraya koyar.
  await page.evaluate(() => {
    document.body.append(document.createElement('div'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  const settle = () => page.evaluate(async () => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
  });
  await settle();
  expect(await page.evaluate(() => scrollY), 'yükleme sürerken').toBe(0);
  release();
  await page.waitForFunction(() => document.readyState === 'complete');
  await page.waitForFunction(() => !document.querySelector('astro-island[component-url*="RequirementsExplorer"][ssr]'));
  await page.evaluate(() => document.fonts.ready);
  await settle();
  expect(await page.evaluate(() => scrollY), 'yükleme bitince').toBe(0);
  await expect(page.locator('#req-G-151')).not.toBeFocused();
  expect(new URL(page.url()).hash).toBe('#req-G-151');
});

for (const [width, height, cpu] of [[1366, 900, 1], [800, 1000, 1], [1024, 1366, 1], [1366, 900, 8]]) {
  const label = cpu > 1 ? ` with a ${cpu}x slower CPU` : '';
  test(`requirements initial CLS stays within budget at ${width}x${height}${label}`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Layout Instability API Chromium üzerinde ölçülür.');
    await page.setViewportSize({ width, height });
    // Yavaş işlemcide tarayıcı uzun HTML'nin ortasında çizer. Yerinden taşınan blok o çizimde gezginin üstünde görünmemeli.
    if (cpu > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
    page.on('console', (msg) => { if (msg.text().startsWith('CLS shift')) console.log(width, msg.text()); });
    await page.addInitScript(() => {
      const root = document.documentElement;
      let start = -Infinity;
      let previous = -Infinity;
      let sum = 0;
      let max = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (entry.hadRecentInput) continue;
          if (entry.value >= 0.1) {
            type Source = { node?: Element; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly };
            const shift = entry as typeof entry & { sources: Source[] };
            console.log('CLS shift', entry.startTime, entry.value, JSON.stringify(shift.sources.map(
              ({ node, previousRect, currentRect }) => [node?.nodeName, node?.className, previousRect.top, currentRect.top])));
          }
          if (entry.startTime - previous >= 1000 || entry.startTime - start >= 5000) {
            start = entry.startTime;
            sum = 0;
          }
          previous = entry.startTime;
          sum += entry.value;
          max = Math.max(max, sum);
        }
        (root ?? document.documentElement).dataset.requirementsCls = String(max);
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.route(/RequirementsExplorer\.[^/]+\.js$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      await route.continue();
    });
    await page.goto('gereksinimler/', { waitUntil: 'domcontentloaded' });
    const initialRow = await page.locator('#req-G-151').elementHandle();
    await expect(page.locator('astro-island[component-url*="RequirementsExplorer"][ssr]')).toHaveCount(0);
    expect(await initialRow?.evaluate((row) => row === document.getElementById(row.id))).toBe(true);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.waitForTimeout(500);
    const cls = Number(await page.locator('html').getAttribute('data-requirements-cls'));
    console.log(`[CLS] ${width}x${height} ${cls.toFixed(3)}`);
    expect(cls).toBeLessThanOrEqual(0.1);
  });
}

test.describe('viewport matrix', () => {
  for (const vp of VIEWPORTS) {
    const pages = vp.name === '320' ? ALL_PAGES : KEY_PAGES;
    test.describe(`viewport ${vp.name}`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });
      for (const path of pages) {
        test(`no horizontal overflow and text >= 1rem on /${path}`, async ({ page }) => {
          await page.goto(path);
          await expect(page.locator('h1')).toBeVisible();
          if (path === 'gereksinimler/') await waitForHydration(page);
          await waitForMermaid(page);
          // Ayrıştırılamayan diyagram (ör. mesajda ';') hata çıktısıyla yayımlanmaz.
          await expect(page.locator('figure.mermaid-figure[data-state="error"]'), 'Mermaid ayrıştırma hatası').toHaveCount(0);
          await noHorizontalOverflow(page);
          await expectMinFont(page);
          expect(await forcedBreakRules(page), 'zorlayıcı satır kırma kuralı').toEqual([]);
          expect(await midWordSplits(page), 'sözcük ortasından bölünme').toEqual([]);
        });
      }
    });
  }
});

test.describe('text scaling', () => {
  // Kullanıcının kök yazı boyutu (tarayıcı ayarı) büyüdüğünde: taşma yok, tüm metin yeni 1rem'in altına inmez.
  const SCALES = [
    { root: 125, viewport: { width: 320, height: 640 } },
    { root: 200, viewport: { width: 390, height: 844 } },
    { root: 200, viewport: { width: 1366, height: 900 } },
  ];
  for (const { root, viewport } of SCALES) {
    test(`${root}% root font at ${viewport.width}px keeps layout and text >= 1rem`, async ({ page }) => {
      await page.setViewportSize(viewport);
      // Tarayıcının yazı ayarı sayfa betiklerinden önce geçerlidir. Kök yazı bu yüzden ayrıştırma bitince, ertelenen
      // betikler koşmadan önce büyür ("interactive"). DOMContentLoaded betiklerden sonra gelir: kod kutusu ölçümü eski
      // kök yazıyla yapılır, yeniden ölçüm bir sonraki kareye kalır ve test arada geçici taşmayı okur (AJA-5358).
      await page.addInitScript((pct) => {
        document.addEventListener('readystatechange', () => {
          if (document.readyState === 'interactive') document.documentElement.style.fontSize = `${pct}%`;
        });
      }, root);
      for (const path of ['', 'kararlar/', 'gereksinimler/', 'yol-haritasi/', 'rail-4-keycloak/']) {
        await page.goto(path);
        await expect(page.locator('h1')).toBeVisible();
        if (path === 'gereksinimler/') await waitForHydration(page);
        await waitForMermaid(page);
        await noHorizontalOverflow(page);
        await expectMinFont(page, root);
        // Büyük yazıda satırdan uzun sözcük ya da ad satır sonunda kırılabilir (güvenlik ağı); satırına sığan sözcük bölünmez.
        expect(await midWordSplits(page, { names: false }), 'sözcük ortasından bölünme').toEqual([]);
        // Sabit başlık çubuğu scrollWidth'e yansımaz: eylem düğmesi görünür alanda kalmalı (işlev kaybı yok).
        const toggle = await page.getByTestId('color-scheme-toggle').boundingBox();
        expect(toggle, 'tema düğmesi çizilmeli').not.toBeNull();
        expect(toggle!.x + toggle!.width, 'tema düğmesi görünür alanda').toBeLessThanOrEqual(viewport.width);
      }
    });
  }

  test('semantic typography uses the shared body and page title scale', async ({ page }) => {
    for (const width of [320, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [path, body] of [['', '.lede'], ['kararlar/', '.prose']]) {
        await page.goto(path);
        await expect(page.locator(body)).toHaveCSS('font-size', '16px');
        await expect(page.locator(body)).toHaveCSS('line-height', '24px');
        const titleSize = parseFloat(await page.locator('h1').evaluate((title) => getComputedStyle(title).fontSize));
        expect(titleSize).toBeGreaterThanOrEqual(24);
        expect(titleSize).toBeLessThanOrEqual(32);
      }
    }
  });

  test('@touch page and section headings stay distinct at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const [path, section] of [['', '.block-head h2'], ['kararlar/', '.prose h2']]) {
      await page.goto(path);
      await expectMinFont(page);
      await noHorizontalOverflow(page);
      const titleSize = await page.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      const sectionSize = await page.locator(section).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect.soft(titleSize - sectionSize, `başlık boyutu farkı: /${path}`).toBeGreaterThanOrEqual(4);
    }
  });

  test('card headings share a size and supporting copy uses body leading', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('');
    const phaseTitle = page.locator('.phase h3').first();
    const cardTitleSize = await phaseTitle.evaluate((title) => getComputedStyle(title).fontSize);
    await expect.soft(page.locator('.decision h3').first()).toHaveCSS('font-size', cardTitleSize, { timeout: 1000 });
    for (const selector of ['.rail-detail', '.section-title', '.decision p']) {
      await expect.soft(page.locator(selector).first()).toHaveCSS('line-height', '24px', { timeout: 1000 });
    }
    await page.goto('gereksinimler/');
    await expect.soft(page.locator('.req-meta').first()).toHaveCSS('line-height', '24px', { timeout: 1000 });
  });

  for (const { width, root } of [
    { width: 320, root: 150 },
    { width: 320, root: 200 },
    { width: 360, root: 200 },
    { width: 412, root: 200 },
  ]) {
    test(`@touch home action labels fit at ${width}px with ${root}% root font`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto('');
      await page.evaluate((pct) => { document.documentElement.style.fontSize = `${pct}%`; }, root);
      await page.evaluate(() => document.fonts.ready);
      await noHorizontalOverflow(page);
      await expectMinFont(page, root);

      const actions = page.locator('.hero .actions a');
      await expect(actions).toHaveCount(3);
      for (const action of await actions.all()) {
        await expect(action).toBeVisible();
        await expect(action).toHaveCSS('font-size', `${BROWSER_DEFAULT_PX * root / 100}px`);
        const layout = await action.evaluate((link) => {
          const hero = link.closest('.hero')!.getBoundingClientRect();
          const actions = link.closest('.actions')!.getBoundingClientRect();
          const button = link.getBoundingClientRect();
          const label = document.createRange();
          const text = (link.querySelector('span') ?? link).firstChild!;
          label.selectNodeContents(text);
          const labelRects = Array.from(label.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
          const fits = labelRects.length > 0 && [button, ...labelRects].every((rect) =>
            rect.left >= Math.max(hero.left, actions.left, button.left) - 0.5 &&
            rect.right <= Math.min(hero.right, actions.right, button.right) + 0.5 &&
            rect.top >= Math.max(hero.top, button.top) - 0.5 &&
            rect.bottom <= Math.min(hero.bottom, button.bottom) + 0.5,
          );
          const splitWords = [...(text.textContent ?? '').matchAll(/\S+/g)].filter((word) => {
            label.setStart(text, word.index);
            label.setEnd(text, word.index + word[0].length);
            return label.getClientRects().length > 1;
          }).map(([word]) => word);
          return { fits, splitWords };
        });
        expect(layout, await action.innerText()).toEqual({ fits: true, splitWords: [] });
      }
    });
  }

  test('reduced motion disables smooth scrolling', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('kararlar/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  });
});

/* ------------------------------------------------------------------ */
test.describe('shell', () => {
  test.describe('narrow header', () => {
    test.use({ viewport: { width: 320, height: 640 } });
    test('brand name and header actions fit at 320 px with fine and coarse pointers @touch', async ({ page }) => {
      await page.goto('');
      await waitForHydration(page);
      const name = await page.locator('.brand-name').evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
      expect(name.scroll, 'marka adı kısalmaz').toBeLessThanOrEqual(name.client);
      for (const sel of ['.burger', '.header-end .icon-btn[href]', '[data-testid="color-scheme-toggle"]']) {
        const b = await page.locator(sel).boundingBox();
        expect(b, sel).not.toBeNull();
        expect(b!.x, `${sel} görünür alanda`).toBeGreaterThanOrEqual(0);
        expect(b!.x + b!.width, `${sel} görünür alanda`).toBeLessThanOrEqual(320);
      }
      // Menü simgesi kendi etkili alanında ortalanır.
      const offset = await page.locator('.burger').evaluate((el) => {
        const r = el.getBoundingClientRect();
        const g = el.querySelector('.mantine-Burger-burger')!.getBoundingClientRect();
        return Math.abs(r.left + r.width / 2 - (g.left + g.width / 2));
      });
      expect(offset, 'menü simgesi ortada').toBeLessThanOrEqual(1);
    });
  });

  test('active section link is scrolled into view in the navigation list', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 700 });
    for (const path of ['izlenebilirlik/', 'gereksinimler/', '']) {
      await page.goto(path);
      await waitForHydration(page);
      const inside = await page.evaluate(() => {
        const nav = document.querySelector('.nav-scroll')!.getBoundingClientRect();
        const a = document.querySelector('.nav-link[data-active]')!.getBoundingClientRect();
        return a.top >= nav.top - 1 && a.bottom <= nav.bottom + 1;
      });
      expect(inside, `/${path}: etkin bağlantı gezinme listesinde görünür`).toBe(true);
    }
  });

  test('mobile burger opens navigation without overflow and navigates @touch', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('');
    await waitForHydration(page);
    const burger = page.getByRole('button', { name: 'Menüyü aç' });
    await expect(burger).toBeVisible();
    await expect(burger).toHaveAttribute('aria-expanded', 'false');
    await burger.click();
    await expect(page.getByRole('button', { name: 'Menüyü kapat' })).toHaveAttribute('aria-expanded', 'true');
    await noHorizontalOverflow(page);
    const link = page
      .getByRole('navigation', { name: 'Bölümler', exact: true })
      .getByRole('link', { name: 'Kararlar', exact: true });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/frappesetup\/kararlar\/$/);
    await expect(page.locator('h1')).toContainText('Sabitlenen kararlar');
  });

  test('desktop navbar lists every section, marks the current page, skip link works', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('raylar/');
    await waitForHydration(page);
    const nav = page.getByRole('navigation', { name: 'Bölümler', exact: true });
    // Kapalı AI grubunun bağlantıları da DOM'dadır (hidden); varsayılan rol sorgusu bunları saymaz.
    await expect(nav.getByRole('link', { includeHidden: true })).toHaveCount(ALL_PAGES.length);
    const current = nav.getByRole('link', { name: 'Raylar', exact: true });
    await expect(current).toHaveAttribute('data-active', 'true');
    await expect(current).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#icerik$/);
  });

  test('color scheme toggle switches to dark and persists', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('');
    await waitForHydration(page);
    await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', 'light');
    await page.getByTestId('color-scheme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', 'dark');
  });

  test('color scheme toggle follows a dark OS preference when nothing is stored', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('');
    await waitForHydration(page);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-mantine-color-scheme', 'dark');
    // 'auto' tercihte düğme gerçek şemaya göre adlanır; tek tıklama açık temaya geçirir.
    const toggle = page.getByTestId('color-scheme-toggle');
    await expect(toggle).toHaveAccessibleName('Açık temaya geç');
    await toggle.click();
    await expect(html).toHaveAttribute('data-mantine-color-scheme', 'light');
    await expect(toggle).toHaveAccessibleName('Koyu temaya geç');
  });

  test('stored color scheme applies before hydration (ColorSchemeScript)', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() => {
      try {
        window.localStorage.setItem('mantine-color-scheme-value', 'dark');
      } catch {
        /* yok say */
      }
    });
    // Adalar engellenir: yalnız <head> içindeki satır içi betik çalışır.
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('kararlar/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', 'dark');
  });
});

// Çerçeve üreten hesaplanmış stiller (outline, box-shadow, kenarlık), belge sırasıyla. Ölçüm ve karşılaştırma sayfada
// yapılır: her Tab adımında Node'a yalnız sonuç (değişen çerçeveler, çizili göstergeler) döner, büyük DOM listesi taşınmaz.
// outline-style 'none' ise genişlik/renk görünmez olduğundan 'none' sayılır (WebKit odak kaybında bu değerleri farklı
// raporlar); saydam outline (ör. Mantine Burger çizgisinin yüksek kontrast modu için taşıdığı) gösterge sayılmaz.
type FrameProbe = {
  __fsCollect: () => { tag: string; outline: string; frame: string; focused: boolean; proxy: boolean; opaque: boolean }[];
  __fsBase: ReturnType<FrameProbe['__fsCollect']>;
};
async function installFrameProbe(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as FrameProbe;
    w.__fsCollect = () => {
      const active = document.activeElement as HTMLElement | null;
      // Görsel vekil: odaklanan kontrol görünmezse (Switch'in opacity 0 input'u) göstergeyi aynı kapsayıcıdaki kardeş çizer.
      const activeHidden = active ? getComputedStyle(active).opacity === '0' : false;
      return Array.from(document.querySelectorAll<HTMLElement>('body *')).map((el) => {
        const cs = getComputedStyle(el);
        const transparent = cs.outlineColor === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(cs.outlineColor);
        const drawn = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && !transparent;
        return {
          tag: `${el.tagName}.${String(el.className).split(' ')[0]}`,
          outline: drawn ? `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}` : 'none',
          frame: [
            cs.boxShadow,
            cs.borderTopColor,
            cs.borderRightColor,
            cs.borderBottomColor,
            cs.borderLeftColor,
            cs.borderTopWidth,
            cs.borderBottomWidth,
          ].join(' | '),
          focused: el === active,
          proxy: Boolean(active && activeHidden && el !== active && active.parentElement?.contains(el)),
          opaque: cs.opacity !== '0' && el.getClientRects().length > 0,
        };
      });
    };
    w.__fsBase = w.__fsCollect();
  });
}
// Karşılaştırma tabanını yeniler (ör. açılan bölümden sonra).
async function frameBaseline(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as FrameProbe;
    w.__fsBase = w.__fsCollect();
  });
}
async function frameStep(page: Page) {
  return page.evaluate(() => {
    const w = window as unknown as FrameProbe;
    const now = w.__fsCollect();
    const base = w.__fsBase;
    return {
      sameLength: now.length === base.length,
      secondFrames: now.filter((s, j) => base[j] && s.frame !== base[j].frame).map((s) => s.tag),
      focused: now.find((s) => s.focused)?.tag ?? null,
      drawn: now.filter((s) => s.opaque && s.outline !== 'none').map(({ tag, focused, proxy }) => ({ tag, focused, proxy })),
    };
  });
}

/* ------------------------------------------------------------------ */
test.describe('documents without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });

  test('desktop AI links remain usable without JavaScript', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('kararlar/');
    const group = page.getByRole('group', { name: 'AI', exact: true });
    await expect(group).toBeVisible();
    const links = group.locator('a[href*="/ai-"]');
    await expect(links).toHaveCount(DOC_SLUGS.filter((slug) => slug.startsWith('ai-')).length);
    await expect(links.first()).toBeVisible();
    await links.first().click();
    await expect(page).toHaveURL(/\/ai-bakis\/$/);
  });

  test('embeds stay under their headings and script controls are disabled @touch', async ({ page }) => {
    await page.goto('yol-haritasi/');
    await expect(page.locator('[data-embed]')).toHaveCount(0);
    for (const [name, heading] of [['phase-table', 'Faz tablosu'], ['timeline', 'Faz sırası']]) {
      const block = page.locator(`.prose [data-embed-source="${name}"]`);
      await expect(block).toBeVisible();
      await expect(block).not.toHaveClass(/\bprose\b/);
      await expect(block.locator('xpath=preceding-sibling::h2[1]')).toHaveText(heading);
    }
    await expect(page.getByRole('button', { name: 'Menüyü aç' })).toBeDisabled();
    await expect(page.getByTestId('color-scheme-toggle')).toBeDisabled();
    await expect(page.getByTestId('nav-wrapper-ai')).toBeDisabled();
  });

  test('the product logo stands still and its button stays hidden without JavaScript', async ({ page }) => {
    await page.goto('atonota-login/');
    const block = page.locator('.prose [data-embed-source="product-logo"]');
    await expect(block.locator('object')).toBeVisible();
    await expect(block.locator('button.logo-toggle')).toBeDisabled();
    await expect(block.locator('button.logo-toggle')).toBeHidden();
    // The script of the SVG does not run either: the resting picture stays in the document.
    await expect
      .poll(() =>
        block.locator('object').evaluate((el: HTMLObjectElement) => !!el.contentDocument?.getElementById('logo-fallback')),
      )
      .toBe(true);
  });

  test('mobile readers can reach the section list without JavaScript @touch', async ({ page }) => {
    await page.goto('kararlar/');
    await page.getByRole('link', { name: 'Doküman bölümlerini aç' }).click();
    await expect(page).toHaveURL(/\/#sections-h$/);
    await expect(page.getByRole('heading', { name: 'Doküman bölümleri' })).toBeVisible();
  });
});

test.describe('AI nav group', () => {
  test('keeps its initial AI group state when the shell loads', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    let releaseShell!: () => void;
    const shellGate = new Promise<void>((resolve) => { releaseShell = resolve; });
    await page.route(/\/_astro\/Shell\.[^/]+\.js$/, async (route) => {
      await shellGate;
      await route.continue();
    });

    try {
      await page.goto('kararlar/', { waitUntil: 'domcontentloaded' });
      const group = page.getByTestId('nav-wrapper-ai');
      const firstLink = page.locator('#site-nav a[href*="/ai-"]').first();
      await expect(group).toBeDisabled();
      await expect(group).toHaveAttribute('aria-expanded', 'false');
      await expect(firstLink).toBeHidden();

      releaseShell();
      await waitForHydration(page);
      await expect(group).toBeEnabled();
      await expect(group).toHaveAttribute('aria-expanded', 'false');
      await expect(firstLink).toBeHidden();
    } finally {
      releaseShell();
    }
  });

  test('wrapper is collapsed elsewhere, open on AI pages, keyboard operable', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('kararlar/');
    await waitForHydration(page);
    const wrapper = page.getByTestId('nav-wrapper-ai');
    const links = page.locator('#site-nav a[href*="/ai-"]');
    expect(AI_NAV_COUNT, 'sections.ts içinde AI grubu sayfası yok').toBeGreaterThan(0);
    await expect(wrapper).toBeVisible();
    await expect(links.first()).toBeHidden();
    await wrapper.focus();
    await page.keyboard.press('Enter');
    await expect(links).toHaveCount(AI_NAV_COUNT);
    await expect(links.first()).toBeVisible();

    await page.goto('ai-mcp/');
    await waitForHydration(page);
    await expect(links).toHaveCount(AI_NAV_COUNT);
    await expect(page.locator('#site-nav a[aria-current="page"]')).toHaveText(/MCP sunucuları/);
  });
});

/* ------------------------------------------------------------------ */
test.describe('focus', () => {
  // Klavye odağı yalnız odaklanan öğenin outline'ını değiştirir: box-shadow/kenarlık ikinci çerçeve
  // üretmez, başka hiçbir öğe (kapsayıcı, satır, bölüm) değişmez. Gezgindeki metin kutusuna kadar Tab.
  test('keyboard focus adds only one outline; border and box-shadow never form a second frame', async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    await page.mouse.move(1, 1);
    const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
    const seen = new Set<string>();
    // Bir Tab adımı: kenarlık/gölge hiçbir öğede değişmez; görünür gösterge tam bir tanedir ve odaklanan öğede ya da
    // görünmez kontrolün görsel vekilindedir (Switch girdisi opaklık 0, gösterge izde).
    const step = async () => {
      await page.keyboard.press(tab);
      const r = await frameStep(page);
      expect(r.sameLength, 'öğe sayısı değişmez').toBe(true);
      expect(r.focused, 'odaklanan öğe yok').toBeTruthy();
      seen.add(r.focused!);
      expect(r.secondFrames, `odakta ikinci çerçeve (kenarlık/gölge): ${r.focused}`).toEqual([]);
      // Belgenin tamamında çizili gösterge tam bir tanedir: önceki öğede takılı kalan outline da yakalanır.
      for (const d of r.drawn) expect(d.focused || d.proxy, `odak dışı öğede gösterge: ${d.tag}`).toBe(true);
      expect(r.drawn.length, `tek görünür odak göstergesi: ${r.focused}`).toBe(1);
      return { indicator: r.drawn[0], tag: r.focused! };
    };
    const isActive = (selector: string) => page.locator(selector).evaluate((el) => el === document.activeElement);

    // 1) Öncelik düğmeleri ve metin kutusundan süzgeç bölümünün özetine kadar.
    await installFrameProbe(page);
    for (let i = 0; i < 60 && !(await isActive('.req-more > summary')); i++) await step();
    expect(await isActive('.req-more > summary')).toBe(true);
    expect([...seen].some((t) => t.startsWith('INPUT')), `metin kutusuna ulaşılmadı: ${[...seen].join(', ')}`).toBe(true);

    // 2) Özet Enter ile açılır; içindeki süzgeç düğmeleri ve ayrıntı anahtarı aynı kurala tabidir.
    await page.keyboard.press('Enter');
    await expect(page.locator('.req-more')).toHaveAttribute('open', '');
    await frameBaseline(page);
    const switchInput = '.req-explorer input[role="switch"]';
    let switchIndicator: { proxy: boolean } | undefined;
    let facetButtons = 0;
    // Açılan bölümde faz, düzey, durum, epic, ray ve kaynak düğmeleri, ardından görünüm düğmeleri gelir.
    for (let i = 0; i < 90; i++) {
      const { indicator, tag } = await step();
      if (tag.startsWith('BUTTON')) facetButtons++;
      if (await isActive(switchInput)) {
        switchIndicator = indicator;
        break;
      }
    }
    expect(facetButtons, 'açılan bölümdeki süzgeç düğmeleri Tab sırasında').toBeGreaterThan(0);
    expect(switchIndicator, 'Tab ayrıntı anahtarına ulaşmadı').toBeTruthy();
    expect(switchIndicator!.proxy, 'anahtarın göstergesi izde (görsel vekil) çizilir').toBe(true);
  });

  test('mouse never shows a ring; keyboard shows exactly one, radius unchanged', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('kararlar/');
    await waitForHydration(page);

    // Fare: odaklanabilir bir kontrole (tema düğmesi) ve içeriğe tıkla → hiçbir yerde outline yok.
    const toggle = page.getByTestId('color-scheme-toggle');
    const radiusBefore = await toggle.evaluate((el) => getComputedStyle(el).borderRadius);
    await toggle.click();
    await toggle.click();
    expect(await toggle.evaluate((el) => el.matches(':focus-visible'))).toBe(false);
    await page.locator('.prose .table-wrap').first().click({ position: { x: 20, y: 20 } });
    await page.locator('h1').click();
    expect(await outlinedElements(page)).toEqual([]);

    // Klavye: Tab → belgede tam olarak bir outline, odaklanan öğede; yarıçap değişmez.
    // WebKit varsayılanı bağlantıları Tab sırasına almaz; Safari'deki Option+Tab karşılığı kullanılır.
    const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
    await page.keyboard.press(tab);
    let outlined = await outlinedElements(page);
    expect(outlined).toHaveLength(1);
    expect(await page.evaluate(() => document.activeElement?.matches(':focus-visible'))).toBe(true);

    await page.keyboard.press(tab);
    outlined = await outlinedElements(page);
    expect(outlined).toHaveLength(1);

    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
    outlined = await outlinedElements(page);
    expect(outlined).toHaveLength(1);

    // Tema düğmesi klavyeyle odaklandığında köşe yarıçapı korunur (odak kuralı şekli değiştirmez).
    await toggle.focus();
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
    await page.keyboard.press(tab);
    const focusedToggle = await toggle.evaluate((el) => ({
      focusVisible: el.matches(':focus-visible'),
      radius: getComputedStyle(el).borderRadius,
      outline: getComputedStyle(el).outlineStyle,
    }));
    expect(focusedToggle.focusVisible).toBe(true);
    expect(focusedToggle.outline).not.toBe('none');
    expect(focusedToggle.radius).toBe(radiusBefore);
  });
});

/* ------------------------------------------------------------------ */
// Etkili dokunma alanı (AGENTS.md, --fs-hit): tek başına duran kontrol ince işaretçide ≥ 44, kaba işaretçi varsa ≥ 48
// CSS px. Metin içi bağlantılar politikanın açık istisnasıdır ve ölçülmez. Görünmeyen (kapalı panel) öğeler atlanır.
const STANDALONE_CONTROLS = [
  '.skip-link',
  '.icon-btn',
  '.burger',
  '.brand',
  '.nav-link',
  '.toc-link',
  '.pager-link',
  '.footer-link',
  '.btn',
  '.dl-link',
  '.logo-toggle',
  '.more',
  '.rail',
  '.section-card',
  '.req-explorer .mantine-Button-root',
  '.req-more > summary',
  '.req-explorer .mantine-Switch-body',
  '.req-explorer .mantine-Input-input',
  'details.mermaid-details > summary',
].join(', ');

async function hitAreas(page: Page) {
  return page.evaluate((sel) => {
    const coarse = matchMedia('(any-pointer: coarse)').matches;
    const rows = Array.from(document.querySelectorAll<HTMLElement>(sel))
      .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden')
      .map((el) => {
        const r = el.getBoundingClientRect();
        const name = `${el.tagName}.${String(el.className).split(' ')[0]} "${(el.textContent || '').trim().slice(0, 24)}"`;
        return { name, w: r.width, h: r.height };
      });
    return { coarse, rows };
  }, STANDALONE_CONTROLS);
}

async function expectHitAreas(page: Page, expectCoarse: boolean) {
  const { coarse, rows } = await hitAreas(page);
  expect(coarse, 'any-pointer: coarse profili').toBe(expectCoarse);
  const min = coarse ? 48 : 44;
  expect(rows.length, 'ölçülen kontrol sayısı').toBeGreaterThan(3);
  const small = rows.filter((r) => r.w < min - 0.5 || r.h < min - 0.5).map((r) => `${r.name} ${r.w.toFixed(0)}×${r.h.toFixed(0)}`);
  expect(small, `etkili alan < ${min} CSS px`).toEqual([]);
}

test.describe('touch targets', () => {
  test('standalone controls keep a 44 px hit area with a fine pointer', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    for (const path of ['', 'kararlar/', 'rail-4-keycloak/', 'gereksinimler/', 'ai-skills/', 'atonota-login/']) {
      await page.goto(path);
      await waitForHydration(page);
      await waitForMermaid(page);
      if (path === 'gereksinimler/') await page.locator('.req-more > summary').click();
      await expectHitAreas(page, false);
    }
  });

  test('standalone controls keep a 48 px hit area with a coarse pointer @touch', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Kaba işaretçi profili (iPhone 13) gerekir; ince işaretçi 44 px testinde.');
    await page.goto('');
    await waitForHydration(page);
    await expectHitAreas(page, true);
    await page.getByRole('button', { name: 'Menüyü aç' }).tap();
    await expect(page.locator('.nav-link').first()).toBeVisible();
    await expectHitAreas(page, true);
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    await page.locator('.req-more > summary').tap();
    await expectHitAreas(page, true);
    await page.goto('ai-skills/');
    await waitForHydration(page);
    await expectHitAreas(page, true);
    await page.goto('atonota-login/');
    await waitForHydration(page);
    await expect(page.locator('.logo-toggle')).toBeEnabled();
    await expectHitAreas(page, true);
  });
});

test.describe('requirements explorer', () => {
  const shouldCount = requirements.filter((r) => r.priority === 'SHOULD').length;
  const mayCount = requirements.filter((r) => r.priority === 'MAY').length;
  const keycloakCount = requirements.filter((r) =>
    `${r.id} ${r.title} ${r.detail} ${r.owner ?? ''}`.toLocaleLowerCase('tr').includes('keycloak'),
  ).length;
  const shouldIyzico = requirements.filter(
    (r) =>
      r.priority === 'SHOULD' &&
      `${r.id} ${r.title} ${r.detail} ${r.owner ?? ''}`.toLocaleLowerCase('tr').includes('iyzico'),
  ).length;

  test('filters by priority and search with exact counts', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const count = page.getByTestId('req-count');
    await expect(count).toContainText(`${requirements.length} / ${requirements.length}`);
    // Erken girdi yokken hidrasyon varsayılanı değiştirmez: ayrıntılar açık kalır.
    await expect(page.getByRole('switch', { name: 'Ayrıntıları göster' })).toBeChecked();
    await expect(page.locator('.req-detail').first()).toBeVisible();
    await page.getByRole('button', { name: new RegExp(`^SHOULD · ${shouldCount}$`) }).click();
    await expect(count).toContainText(`${shouldCount} / ${requirements.length}`);
    await page.getByRole('textbox', { name: 'Ara' }).fill('iyzico');
    await expect(count).toContainText(`${shouldIyzico} / ${requirements.length}`);
    await page.getByRole('button', { name: 'Filtreleri temizle' }).click();
    await expect(count).toContainText(`${requirements.length} / ${requirements.length}`);
  });

  test('facet filters are keyboard operable toggle groups (no dropdown code)', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const count = page.getByTestId('req-count');
    const summary = page.locator('.req-more > summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.req-more')).toHaveAttribute('open', '');
    const p1 = requirements.filter((r) => r.phase === 'P1').length;
    const phaseGroup = page.getByRole('group', { name: 'Faz' });
    const p1Button = phaseGroup.getByRole('button', { name: new RegExp(`^P1 · ${p1}$`) });
    await p1Button.focus();
    await page.keyboard.press('Space');
    await expect(p1Button).toHaveAttribute('aria-pressed', 'true');
    await expect(count).toContainText(`${p1} / ${requirements.length}`);
    await expect(summary).toContainText('1 etkin');
    await page.keyboard.press('Enter');
    await expect(p1Button).toHaveAttribute('aria-pressed', 'false');
    await expect(count).toContainText(`${requirements.length} / ${requirements.length}`);
    // Açılır liste yok: combobox/listbox rolü ve floating-ui portalı sayfada bulunmaz.
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expect(page.getByRole('listbox')).toHaveCount(0);
  });

  test('titles and details keep every character in table and cards', async ({ page }) => {
    // Metin işlenmez: gezgin yalnız `kod` parçalarını <code> yapar; satır fırsatı eklenmez (<wbr>, U+200B, U+00AD yok).
    const strip = (t: string) => t.replace(/`/g, '');
    const titles = requirements.map((r) => r.title).sort();
    const details = requirements.map((r) => strip(r.detail)).sort();
    for (const v of [
      { width: 1366, title: '.req-table .req-title', detail: '.req-table .req-detail' },
      { width: 390, title: '.req-title', detail: '.req-detail' },
    ]) {
      await page.setViewportSize({ width: v.width, height: 900 });
      await page.goto('gereksinimler/');
      await waitForHydration(page);
      await expect(page.locator(v.title)).toHaveCount(requirements.length);
      const got = await page.evaluate(
        ({ t, d }) => ({
          titles: Array.from(document.querySelectorAll(t)).map((el) => el.textContent ?? ''),
          details: Array.from(document.querySelectorAll(d)).map((el) => el.textContent ?? ''),
          inserted: document.querySelectorAll('main wbr').length + ((document.querySelector('main')?.textContent ?? '').match(/[\u200b\u00ad]/g) ?? []).length,
        }),
        { t: v.title, d: v.detail },
      );
      expect(got.titles.sort(), `${v.width}px başlıklar`).toEqual(titles);
      expect(got.details.sort(), `${v.width}px ayrıntılar`).toEqual(details);
      expect(got.inserted, `${v.width}px eklenmiş satır fırsatı`).toBe(0);
    }
  });

  test('requirements table keeps six columns and scrolls only inside its own container', async ({ page }) => {
    // 1280 ve 1366 px'te altı sütun kapsayıcıya sığar (uzun kod ayrıntı hücresinde kendi kutusunda kayar, sütunu
    // genişletmez); daha dar kapsayıcıda tablo kendi kapsayıcısında kayar, sayfa yatay taşmaz.
    for (const width of [1024, 1280, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('gereksinimler/');
      await waitForHydration(page);
      const region = page.locator('.req-results');
      if (width === 1024) {
        await expect(region).toHaveAttribute('role', 'region');
        await expect(region).toHaveAttribute('tabindex', '0');
      } else {
        await expect(region).not.toHaveAttribute('role');
        await expect(region).not.toHaveAttribute('tabindex');
      }
      await expect(region.locator('thead th')).toHaveCount(6);
      expect(await region.evaluate((el) => getComputedStyle(el).overflowX)).toBe('auto');
      if (width >= 1280) {
        const m = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
        expect(m.scroll, `${width}px: tablo kapsayıcısına sığar`).toBeLessThanOrEqual(m.client);
      }
      await noHorizontalOverflow(page);
    }
  });

  test('non-overflowing requirements cards stay out of the tab order at 320px @touch', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const results = page.locator('.req-results');
    expect(await results.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(results).not.toHaveAttribute('tabindex');
    await expect(results).not.toHaveAttribute('role');
    const first = results.locator('tbody tr').first();
    for (const label of ['Ray:', 'Faz:', 'Kaynak:']) {
      await expect(first.getByRole('cell', { name: new RegExp(label) })).toBeVisible();
    }
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(results).toHaveAttribute('tabindex', '0');
    await expect(results).toHaveAttribute('role', 'region');
    await expect(first.getByText('Ray:', { exact: true })).toBeHidden();
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(results).not.toHaveAttribute('tabindex');
    await expect(results).not.toHaveAttribute('role');
  });

  test('shows cards at 320px and priority chips filter @touch', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const cards = page.locator('.req-table .req-card');
    await expect(cards.first()).toBeVisible();
    await expect(cards).toHaveCount(requirements.length);
    await expect(cards.first()).toHaveCSS('display', 'grid');
    await page.getByRole('button', { name: new RegExp(`^MAY · ${mayCount}$`) }).click();
    await expect(cards).toHaveCount(mayCount);
    await noHorizontalOverflow(page);
  });

  test('table scrolls inside its own container at 1024px', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const table = page.getByTestId('req-table');
    await table.scrollIntoViewIfNeeded();
    await expect(table).toBeVisible();
    const sc = await page.evaluate(() => {
      const t = document.querySelector('[data-testid="req-table"]') as HTMLElement;
      let p = t.parentElement;
      while (p && getComputedStyle(p).overflowX !== 'auto' && getComputedStyle(p).overflowX !== 'scroll') p = p.parentElement;
      return p ? { scrollWidth: p.scrollWidth, clientWidth: p.clientWidth } : null;
    });
    expect(sc).not.toBeNull();
    expect(sc!.scrollWidth).toBeGreaterThan(sc!.clientWidth);
    await noHorizontalOverflow(page);
  });

  test('resizing the focused requirements wrapper preserves focus until blur', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const results = page.locator('.req-results');
    await expect(results).toHaveAttribute('tabindex', '0');
    await results.focus();
    await expect(results).toBeFocused();
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(results).not.toHaveAttribute('role');
    await expect(results).toBeFocused();
    await page.getByRole('textbox', { name: 'Ara' }).focus();
    await expect(results).not.toHaveAttribute('tabindex');
  });

  test('overflowing requirements use a single keyboard focus edge', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const results = page.getByRole('region', { name: 'Gereksinim tablosu (yatay kaydırılabilir)' });
    await page.keyboard.press('Tab');
    await results.focus();
    await expect(results).toBeFocused();
    await expect(results).toHaveCSS('outline-style', 'none');
    await expect(results).toHaveCSS('box-shadow', /0px -2px 0px/);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => results.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await page.mouse.click(1, 1);
    await results.focus();
    await expect(results).toHaveCSS('outline-style', 'none');
    await expect(results).toHaveCSS('box-shadow', 'none');
  });

  // Regresyon (rapor Y-10): ada JS'i gecikirken bir kez yazılan metin kaybolmamalı ve filtre uygulanmalı.
  // JS isteği bekletilir; yazım hidrasyondan önce tek sefer yapılır, test yazmayı yinelemez. Sayaç kesin metinle
  // eşleşir (alt dizgi değil): süzülmemiş "N / N" metni hiçbir veri durumunda kabul edilmez.
  const exactCount = (n: number) => new RegExp(`^${n} / ${requirements.length} görev$`);
  for (const vp of [
    { name: 'desktop', width: 1366, height: 900, tag: '' },
    { name: '320', width: 320, height: 640, tag: ' @touch' },
  ]) {
    test(`text typed once before hydration is kept and applied at ${vp.name} (slow island JS)${vp.tag}`, async ({ page }) => {
      expect(keycloakCount).toBeGreaterThan(0);
      expect(keycloakCount).toBeLessThan(requirements.length);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await page.route(/\/_astro\/RequirementsExplorer\.[^/]+\.js$/, async (route) => {
        await gate;
        await route.continue();
      });
      await page.goto('gereksinimler/', { waitUntil: 'domcontentloaded' });
      const island = page.locator('astro-island[component-url*="RequirementsExplorer"]');
      const search = page.getByRole('textbox', { name: 'Ara' });
      const detail = page.getByRole('switch', { name: 'Ayrıntıları göster' });
      await expect(island).toHaveAttribute('ssr', '');
      await expect(page.locator('.req-detail').first()).toBeVisible();
      await search.fill('Keycloak');
      await detail.uncheck();
      // Girdi anında ada hâlâ sunucu HTML'idir (React bağlı değil).
      await expect(island).toHaveAttribute('ssr', '');
      release();
      await expect(page.getByTestId('req-count')).toHaveText(exactCount(keycloakCount));
      await expect(search).toHaveValue('Keycloak');
      await expect(detail).not.toBeChecked();
      const results = page.getByTestId('req-table');
      await expect(results).toBeVisible();
      await expect(page.locator('.req-detail')).toHaveCount(0);
      await expect(island).not.toHaveAttribute('ssr', '');
    });
  }

  test('responsive table keeps a focused code box through hydration', async ({ page }) => {
    await page.setViewportSize({ width: 770, height: 900 });
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route(/\/_astro\/RequirementsExplorer\.[^/]+\.js$/, async (route) => {
      await gate;
      await route.continue();
    });
    try {
      await page.goto('gereksinimler/', { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%';
      });
      // Kök yazı değişince betik kutuları ResizeObserver + rAF ile yeniden ölçer. Ölçüm bitmeden odak verilirse
      // %100 düzenindeki ilk kutu odaklanır, ölçümden sonra `.first()` başka (daha önceki) bir kutuyu gösterir.
      // Önce ölçümün %200 düzenine yetiştiğini bekle, sonra hedef kutuyu sıra numarasıyla sabitle.
      await expect.poll(() => mismatched(page)).toBe(0);
      const index = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.req-detail code')).findIndex((c) => c.getAttribute('tabindex') === '0'),
      );
      expect(index).toBeGreaterThanOrEqual(0);
      const code = page.locator('.req-detail code').nth(index);
      await code.focus();
      await expect(code).toBeFocused();
      await expect(code).toHaveAttribute('tabindex', '0');
      release();
      await waitForHydration(page);
      await expect(code).toBeFocused();
      await expect(code).toHaveAttribute('tabindex', '0');
      await expect(page.getByTestId('req-table')).toBeVisible();
    } finally {
      release();
    }
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

    test('requirements stay readable @touch', async ({ page }) => {
      await page.goto('gereksinimler/');
      await expect(page.locator('.prose #dağılım-özeti')).toBeVisible();
      await expect(page.getByRole('region', { name: /Tablo: Gereksinim dağılımı/ })).toBeVisible();
      const table = page.getByRole('table', { name: 'Gereksinimler', exact: true });
      const rows = table.locator('tbody').getByRole('row');
      await expect(table).toBeVisible();
      await expect(rows).toHaveCount(requirements.length);
      await expect(rows.first()).toHaveCSS('display', 'grid');
      await expect(page.getByRole('textbox', { name: 'Ara' })).toBeHidden();
      await expect(page.getByRole('group', { name: 'Önceliğe göre süz' })).toBeHidden();
      await expect(page.locator('.req-more > summary')).toBeHidden();
      await expect(page.getByRole('switch', { name: 'Ayrıntıları göster' })).toBeHidden();
      const note = page.locator('noscript > p');
      await expect(note).toBeVisible();
      await expect(note).toContainText('Arama ve süzgeçler JavaScript gerektirir.');
      await noHorizontalOverflow(page);
      await page.setViewportSize({ width: 1024, height: 768 });
      await expect(rows.first()).toHaveCSS('display', 'grid');
      expect(await page.locator('.req-results').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      await page.setViewportSize({ width: 1366, height: 900 });
      await expect(rows.first()).toHaveCSS('display', 'table-row');
      await noHorizontalOverflow(page);
    });
  });

  test('search text and focus survive orientation change', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const search = page.getByRole('textbox', { name: 'Ara' });
    const count = page.getByTestId('req-count');
    // Tek yazım: hidrasyon sırasında yazılan metni bileşen kendisi korur (yukarıdaki regresyon testi).
    await search.fill('Keycloak');
    await expect(count).toHaveText(exactCount(keycloakCount));
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(search).toHaveValue('Keycloak');
    await expect(count).toHaveText(exactCount(keycloakCount));
    await expect(search).toBeFocused();
    await expect(page.getByTestId('req-table').locator('tbody tr')).toHaveCount(keycloakCount);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.req-table .req-card')).toHaveCount(keycloakCount);
    await expect(search).toBeFocused();
    await noHorizontalOverflow(page);
  });
});

/* ------------------------------------------------------------------ */
// Görev panosu: gereksinimler görev olarak gösterilir (durum, olgunluk düzeyi, epic). Bitti görevin başlığı üstü
// çizilidir; görünür "Bitti" etiketi ve ekran okuyucunun okuduğu metin de vardır. Gruplu görünüm faz, sonra epic sırasıyla
// "bitti / toplam" sayısını verir. Veri src/data/task-board.json dosyasındadır.
const statusLabel = (id: string) => board.statuses.find((s) => s.id === id)!.label;
const doneIds = requirements.filter((r) => board.items[r.id].status === 'done').map((r) => r.id);
const countWhere = (f: (r: (typeof requirements)[number]) => boolean) => requirements.filter(f).length;

test.describe('task board', () => {
  for (const vp of [
    { name: 'desktop', width: 1366, height: 900, title: '.req-table .req-title', row: (id: string) => `tr:has(code.req-id:text-is("${id}"))` },
    { name: '320', width: 320, height: 640, title: '.req-title', row: (id: string) => `#req-${id}` },
  ]) {
    test(`done tasks are struck through, labelled and keep text contrast at ${vp.name}`, async ({ page }) => {
      expect(doneIds.length).toBeGreaterThan(0);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('gereksinimler/');
      await waitForHydration(page);
      if (vp.name === 'desktop') await expect(page.getByTestId('req-table')).toBeVisible();
      const done = page.locator(vp.row(doneIds[0]));
      const open = page.locator(vp.row(requirements.find((r) => board.items[r.id].status !== 'done')!.id));
      const style = (row: typeof done) =>
        row.locator(vp.title.split(' ').pop()!).evaluate((el) => {
          const cs = getComputedStyle(el);
          return { line: cs.textDecorationLine, color: cs.color };
        });
      const d = await style(done);
      const o = await style(open);
      expect(d.line, 'bitti başlığı üstü çizili').toContain('line-through');
      expect(o.line, 'açık başlık çizili değil').not.toContain('line-through');
      expect(d.color, 'çizili başlık rengi açık başlıkla aynı (karşıtlık korunur)').toBe(o.color);
      // Görünür etiket ve erişilebilir ad: yalnız çizgi gösterge değildir.
      await expect(done.locator('.task-status')).toHaveText(statusLabel('done'));
      await expect(done.locator('.task-status')).toBeVisible();
      await expect(done).toContainText(/Kanıt:/);
      // Kanıt commit'i işi yapan commit değil, denetim commit'idir; metin bunu ve commit'in dalını açıkça söyler.
      const ev = board.items[doneIds[0]].evidence!;
      await expect(done).toContainText(`Denetim commit'i ${ev.commit} backend dalındadır.`);
      // Okur commit'i main yayınından bulur: PR bağlantısı ya da "henüz yayımlanmadı" (inceleme 1, Ö-1).
      if (ev.release) {
        const link = done.getByRole('link', { name: `PR #${ev.release.pr} ile yayımlandı` });
        await expect(link).toHaveAttribute('href', `https://github.com/karacaismail/frappesetup/pull/${ev.release.pr}`);
      } else {
        await expect(done).toContainText('Henüz yayımlanmadı.');
      }
      // Pano başlığı ile markdown kuralları başlığı aynı adı taşımaz (ekran okuyucu başlık listesi).
      const h2 = (await page.locator('main h2').allTextContents()).map((t) => t.trim());
      expect(h2.filter((t, i) => h2.indexOf(t) !== i), 'tekrarlanan h2').toEqual([]);
      await expect(page.locator(`${vp.title}.is-done`)).toHaveCount(doneIds.length);
      await noHorizontalOverflow(page);
    });
  }

  test('the board says when and at which commit the statuses were updated', async ({ page }) => {
    // Okur durumun hangi güne ve hangi commit'e göre yazıldığını panonun kurallar bölümünde görür.
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    const stamp = page.getByTestId('task-board-updated');
    const day = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'UTC' })
      .formatToParts(new Date(`${board.update.date}T00:00:00Z`))
      .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
    await expect(stamp).toContainText(
      `Durumlar ${day.day} ${day.month} ${day.year} ${day.weekday} günü backend dalındaki ${board.update.commit} commit'ine göre güncellendi.`,
    );
    await expect(stamp).toBeVisible();
    const audit = page.getByTestId('task-board-audit');
    await expect(audit).toContainText(`Denetim backend dalındaki ${board.audit.commit} commit'inde yapıldı.`);
    // İki commit aynı biçimde görünür (inceleme 1, K-3).
    await expect(stamp.locator('code')).toHaveText(board.update.commit);
    await expect(audit.locator('code')).toHaveText(board.audit.commit);
    // Okur commit'i main yayınından bulur: PR bağlantısı ya da "henüz yayımlanmadı" (inceleme 1, Ö-1).
    for (const [where, rel] of [[stamp, board.update.release], [audit, board.audit.release]] as const) {
      if (rel) {
        await expect(where.getByRole('link', { name: `PR #${rel.pr} ile yayımlandı` })).toHaveAttribute(
          'href',
          `https://github.com/karacaismail/frappesetup/pull/${rel.pr}`,
        );
      } else {
        await expect(where).toContainText('Bu commit henüz yayımlanmadı.');
      }
    }
    // Cümleler arasında boşluk kalır: derleme metni bitişik yazarsa "güncellendi.Güncelleme" tek sözcük olur.
    const lead = (rel: Release) => (rel ? `PR #${rel.pr} ile yayımlandı.` : 'henüz yayımlanmadı.');
    await expect(stamp).toContainText(`${lead(board.update.release)} ${board.update.note}`);
    await expect(audit).toContainText(`${lead(board.audit.release)} ${board.audit.note}`);
    await noHorizontalOverflow(page);
  });

  test('in-progress substatuses and kaizen counts are shown at 320 (AJA-6330)', async ({ page }) => {
    // In-progress items carry one of three sub-statuses. The rules table shows each sub-status rule and its task count.
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    const region = page.getByRole('region', { name: 'Tablo: Sürüyor alt durumları (yatay kaydırılabilir)' });
    await expect(region).toBeVisible();
    for (const s of board.substatuses) {
      const row = region.locator('tbody tr').filter({ has: page.locator('th', { hasText: s.label }) });
      await expect(row).toHaveCount(1);
      await expect(row.locator('td').first()).toHaveText(s.rule);
      const n = countWhere((r) => board.items[r.id].substatus === s.id);
      await expect(row.locator('td').nth(1)).toHaveText(String(n));
    }
    const kaizen = page.getByTestId('task-board-kaizen');
    await expect(kaizen).toHaveText(
      `Son güncelleme ${board.update.mergesRead} birleşme okudu. Bunların ${board.update.mergesWithoutRequirement} tanesinin gereksinim bağı yoktur.`,
    );
    await noHorizontalOverflow(page);
  });

  test('evidence classes and items with missing evidence are shown at 320 (AJA-6622)', async ({ page }) => {
    // A done item carries an evidence class. An item that waits for evidence shows what is missing and its alpha order.
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    const classes = page.getByRole('region', { name: 'Tablo: Kanıt sınıfları (yatay kaydırılabilir)' });
    await expect(classes).toBeVisible();
    for (const c of board.evidenceClasses) {
      const row = classes.locator('tbody tr').filter({ has: page.getByRole('rowheader', { name: c.label, exact: true }) });
      await expect(row).toHaveCount(1);
      await expect(row.locator('td').first()).toHaveText(c.rule);
      const n = countWhere((r) => board.items[r.id].status === 'done' && board.items[r.id].evidenceClass === c.id);
      await expect(row.locator('td').nth(1)).toHaveText(String(n));
    }
    const waiting = Object.entries(board.items).filter(([, it]) => it.status !== 'done' && it.missingEvidence);
    await expect(page.getByTestId('task-board-missing-evidence')).toContainText(`${waiting.length} görevin kodu ve testi vardır`);
    const region = page.getByRole('region', { name: 'Tablo: Eksik kanıtı yazılı görevler (yatay kaydırılabilir)' });
    await expect(region.locator('tbody tr')).toHaveCount(waiting.length);
    for (const [id, it] of waiting) {
      const row = region.locator('tbody tr').filter({ has: page.getByRole('rowheader', { name: id, exact: true }) });
      const label = board.evidenceClasses.find((c) => c.id === it.evidenceClass)!.label;
      const order = board.liveCheckOrder.findIndex((step) => step.includes(id)) + 1;
      await expect(row.locator('td')).toHaveText([label, it.missingEvidence!, String(order)]);
    }
    // Rows follow the alpha order. A finished item leaves the table, so the first row is not fixed.
    const shown = await region.locator('tbody th').allTextContents();
    expect([...shown].sort()).toEqual(waiting.map(([id]) => id).sort());
    const orders = shown.map((id) => board.liveCheckOrder.findIndex((step) => step.includes(id)) + 1);
    expect(orders.every((order) => order > 0)).toBe(true);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    await expect(region.locator('tbody th').last()).toHaveText('G-156');
    await noHorizontalOverflow(page);
  });

  test('live trial debt list shows the open debt count and rows at 320 (AJA-6623)', async ({ page }) => {
    // A done item in class ayar or dagitim owes a live trial until its liveCheck result is written.
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    const debts = requirements
      .filter((r) => board.items[r.id].liveCheck?.result === null)
      .map((r) => ({ ...r, live: board.items[r.id].liveCheck! }))
      .sort((a, b) => a.live.order - b.live.order);
    await expect(page.getByRole('heading', { level: 3, name: 'Canlı deneme borcu' })).toBeVisible();
    const count = page.getByTestId('task-board-live-debt');
    await expect(count).toContainText(`Panoda ${debts.length} açık canlı deneme borcu vardır.`);
    expect(await count.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
    const region = page.getByRole('region', { name: 'Tablo: Canlı deneme borcu (yatay kaydırılabilir)' });
    if (debts.length === 0) {
      // No table is drawn for an empty list; the page says so in a full sentence.
      await expect(region).toHaveCount(0);
      // The sentence names the reason: no debt was ever opened, or every debt is closed (AJA-6714).
      const everOpened = Object.values(board.items).some((it) => it.liveCheck !== undefined);
      const empty = page.getByTestId('task-board-live-debt-empty');
      await expect(empty).toHaveText(
        everOpened
          ? 'Bütün canlı denemelerin sonucu yazıldı. Açık borç kalmadı.'
          : 'Ayar ya da Dağıtım sınıfında Bitti olan görev henüz yoktur. Bu yüzden liste boştur.',
      );
      expect(await empty.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
    } else {
      await expect(region.locator('tbody tr')).toHaveCount(debts.length);
      await expect(region.locator('tbody th')).toHaveText(debts.map((d) => d.id));
      for (const d of debts) {
        const row = region.locator('tbody tr').filter({ has: page.getByRole('rowheader', { name: d.id, exact: true }) });
        await expect(row.locator('td')).toHaveText([d.title, d.live.environment, String(d.live.order)]);
      }
    }
    await noHorizontalOverflow(page);
  });

  test('status, level and epic filters are toggle groups with exact counts', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    const count = page.getByTestId('req-count');
    await page.locator('.req-more > summary').click();
    const total = requirements.length;
    const press = async (group: string, label: string, n: number) => {
      const b = page.getByRole('group', { name: group }).getByRole('button', { name: new RegExp(`^${label} · ${n}$`) });
      await b.click();
      await expect(b).toHaveAttribute('aria-pressed', 'true');
      await expect(count).toContainText(`${n} / ${total}`);
      await b.click();
      await expect(count).toContainText(`${total} / ${total}`);
    };
    await press('Durum', statusLabel('done'), doneIds.length);
    await press('Durum', statusLabel('unverified'), countWhere((r) => board.items[r.id].status === 'unverified'));
    for (const l of board.levels) await press('Olgunluk düzeyi', l.label, countWhere((r) => board.items[r.id].level === l.id));
    const epic = board.epics[0];
    await press('Epic', epic.title, countWhere((r) => board.items[r.id].epic === epic.id));
    // Süzgeçler birleşir: MVP + Bitti.
    const mvpDone = countWhere((r) => board.items[r.id].level === 'mvp' && board.items[r.id].status === 'done');
    await page.getByRole('group', { name: 'Olgunluk düzeyi' }).getByRole('button', { name: /^MVP · / }).click();
    await page.getByRole('group', { name: 'Durum' }).getByRole('button', { name: new RegExp(`^${statusLabel('done')} · `) }).click();
    await expect(count).toContainText(`${mvpDone} / ${total}`);
    await expect(page.getByRole('combobox')).toHaveCount(0);
  });

  for (const vp of [
    { name: 'desktop', width: 1366, height: 900, tag: '' },
    { name: '320', width: 320, height: 640, tag: ' @touch' },
  ]) {
    test(`grouped view lists phases, then epics, with done / total counts at ${vp.name}${vp.tag}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('gereksinimler/');
      await waitForHydration(page);
      const viewGroup = page.getByRole('group', { name: 'Görünüm' });
      const grouped = viewGroup.getByRole('button', { name: 'Gruplu' });
      await expect(viewGroup.getByRole('button', { name: 'Tablo' })).toHaveAttribute('aria-pressed', 'true');
      await grouped.focus();
      await page.keyboard.press('Space');
      await expect(grouped).toHaveAttribute('aria-pressed', 'true');
      const groups = page.locator('.task-phase');
      const phasesWithItems = phaseList.filter((p) => requirements.some((r) => r.phase === p.id));
      await expect(groups).toHaveCount(phasesWithItems.length);
      await expect(page.locator('.req-cards')).toHaveCount(0);
      await expect(page.getByTestId('req-table')).toHaveCount(0);
      for (const [i, p] of phasesWithItems.entries()) {
        const items = requirements.filter((r) => r.phase === p.id);
        const done = items.filter((r) => board.items[r.id].status === 'done').length;
        const g = groups.nth(i);
        await expect(g.locator('h3')).toContainText(p.title);
        await expect(g.locator('h3 .task-count')).toHaveText(`${done} / ${items.length} bitti`);
        const epics = board.epics.filter((e) => items.some((r) => board.items[r.id].epic === e.id));
        await expect(g.locator('h4')).toHaveCount(epics.length);
        const first = items.filter((r) => board.items[r.id].epic === epics[0].id);
        await expect(g.locator('h4').first()).toContainText(epics[0].title);
        await expect(g.locator('h4 .task-count').first()).toHaveText(
          `${first.filter((r) => board.items[r.id].status === 'done').length} / ${first.length} bitti`,
        );
      }
      await expect(page.locator('.task-phase .req-card')).toHaveCount(requirements.length);
      // Süzgeç gruplu görünümde de çalışır; boş grup gösterilmez.
      // Bitti görevin başlığı tek görevi bulur.
      await page.getByRole('textbox', { name: 'Ara' }).fill(requirements.find((r) => r.id === doneIds[0])!.title);
      await expect(page.locator('.task-phase')).toHaveCount(1);
      await expect(page.locator('.task-phase .req-card-title.is-done')).toHaveCount(1);
      await page.getByRole('textbox', { name: 'Ara' }).fill('');
      await noHorizontalOverflow(page);
      await expectMinFont(page);
      expect(await forcedBreakRules(page)).toEqual([]);
      expect(await midWordSplits(page)).toEqual([]);
      await viewGroup.getByRole('button', { name: 'Tablo' }).click();
      await expect(page.locator('.task-phase')).toHaveCount(0);
    });
  }

  for (const scheme of ['light', 'dark'] as const) {
    test(`axe ${scheme} grouped task view and done labels`, async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('gereksinimler/');
      await waitForHydration(page);
      await page.locator('.req-more > summary').click();
      await page.getByRole('group', { name: 'Görünüm' }).getByRole('button', { name: 'Gruplu' }).click();
      await expect(page.locator('.task-phase').first()).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include('.req-explorer')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }

  test('task board rules are rendered from the data file', async ({ page }) => {
    await page.goto('gereksinimler/');
    const rules = page.locator('.task-rules');
    for (const l of board.levels) await expect(rules).toContainText(l.label);
    for (const e of board.epics) await expect(rules).toContainText(e.title);
    for (const s of board.statuses) await expect(rules).toContainText(s.label);
  });
});

/* ------------------------------------------------------------------ */
// Uzun satır içi kod bölünmez; satırdan uzunsa kendi kutusunda kayar (global.css). Yalnız gerçekten taşan kutu Tab
// sırasındadır (sayfa betiği; WebKit taşan kutuyu kendiliğinden odaklamaz), ok tuşuyla kayar, sığınca sıradan çıkar.
const INLINE_CODE = '.prose :not(pre, a) > code, .req-detail > code';
async function codeBoxes(page: Page) {
  return page.evaluate((sel) =>
    Array.from(document.querySelectorAll<HTMLElement>(sel))
      .filter((c) => c.getClientRects().length > 0)
      .map((c) => {
        // Yalnız kaydırma kutusu taşabilir: satır içi (display: inline) kod kutu değildir (Firefox satır içi öğede de
        // scrollWidth raporlar); taşma, kaydırılabilecek en az bir piksel demektir.
        const cs = getComputedStyle(c);
        const box = cs.display !== 'inline' && ['auto', 'scroll'].includes(cs.overflowX);
        return { overflows: box && c.scrollWidth > c.clientWidth, tabbable: c.getAttribute('tabindex') === '0' };
      }),
  INLINE_CODE);
}
const mismatched = async (page: Page) => (await codeBoxes(page)).filter((c) => c.overflows !== c.tabbable).length;
// Satır içi kod ve kaydırma kutusu, satır kutusunun içerik sağ kenarını aşmaz (yarım piksel tolerans).
async function codeOutsideLine(page: Page) {
  return page.evaluate((sel) => {
    const out: string[] = [];
    for (const c of Array.from(document.querySelectorAll<HTMLElement>(sel)).filter((c) => c.getClientRects().length > 0)) {
      let box = c.parentElement!;
      while (box.parentElement && getComputedStyle(box).display === 'inline') box = box.parentElement;
      const cs = getComputedStyle(box);
      const right = box.getBoundingClientRect().right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight);
      for (const r of Array.from(c.getClientRects())) if (r.right > right + 0.5) out.push(`${(c.textContent ?? '').slice(0, 30)} ${Math.round(r.right - right)} px`);
    }
    return out.slice(0, 5);
  }, INLINE_CODE);
}

test.describe('long inline code', () => {
  test('requirement code tab stops are named and capped at 320px @touch', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    await page.evaluate(() => document.fonts.ready);
    const codes = page.locator('.req-table .req-detail > code');
    const stops = codes.and(page.locator('[tabindex="0"]'));
    const namedStops = stops.and(page.getByRole('group', { name: 'Kaydırılabilir kod', exact: true }));
    await expect.poll(() => stops.count()).toBeGreaterThan(0);
    const count = await stops.count();
    console.log(`[kod durakları] ${test.info().project.name}: ${count}`);
    expect(count, '320 px kod durakları').toBeLessThanOrEqual(186);
    await expect(namedStops).toHaveCount(count);
    expect(await namedStops.evaluateAll((elements) => elements.every((element) => element.textContent?.trim()))).toBe(true);
    await expect(codes.and(page.locator('[role="group"]:not([tabindex="0"])'))).toHaveCount(0);
  });

  test('all requirement cards fit plain text without emergency breaks at 320px @touch', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    const details = page.locator('.req-detail');
    await expect(details).toHaveCount(requirements.length);
    await page.evaluate(() => document.fonts.ready);
    const overflows = await details.evaluateAll((cards) => cards.flatMap((card) => {
      const detail = card as HTMLElement;
      const right = detail.getBoundingClientRect().right;
      const range = document.createRange();
      detail.style.overflowWrap = 'normal';
      const escaping: string[] = [];
      for (const text of detail.childNodes) {
        if (text.nodeType !== Node.TEXT_NODE) continue;
        range.selectNodeContents(text);
        if ([...range.getClientRects()].some((rect) => rect.right > right + 1)) {
          escaping.push(`${detail.closest('tr')?.id}: ${text.textContent?.trim()}`);
        }
      }
      detail.style.removeProperty('overflow-wrap');
      return escaping;
    }));
    expect(overflows).toEqual([]);
    expect(await midWordSplits(page)).toEqual([]);
    await noHorizontalOverflow(page);
  });

  test('requirement code preserves complete identifiers and allows spaces to wrap', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('gereksinimler/');
    const code = page.locator('.req-table .req-detail code');
    await expect(code.filter({ hasText: /^marketplace_app_subscription\.py$/ })).toHaveCount(1);
    await expect(code.filter({ hasText: /^Press Settings\.enable_mcp=1$/ })).toHaveCSS('white-space', 'normal');
    await expect(code.filter({ hasText: /^frappe\.local\.system_user\(\)$/ })).toHaveCount(1);
  });

  test('keeps long requirement settings and paths in their own scrollable code boxes @touch', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    const examples = [
      { id: 'SA-2', text: 'skip_team_filter_for_system_user_and_support_agent' },
      { id: 'G-134', text: 'frappe/utils/telemetry/pulse/client.py' },
    ];
    for (const { id, text } of examples) {
      const code = page.locator(`#req-${id} code`).filter({ hasText: text });
      await expect(code).toHaveText(text);
      await expect(code).toHaveAttribute('data-scroll', 'single-line');
      await expect(code).toHaveAttribute('tabindex', '0');
      expect(await code.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
    }
    const longCall = page.locator('#req-G-30 code').filter({ hasText: /^press\.api\.client\.run_doc_method\(/ });
    await expect(longCall).toHaveAttribute('data-scroll', 'single-line');
    await expect(longCall).toHaveCSS('white-space', 'nowrap');
    await noHorizontalOverflow(page);
  });


  test('scrolls in its own box, is keyboard reachable while it overflows and leaves the tab order when it fits', async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('rail-6-operasyon/');
    await expect(page.locator('h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(async () => (await codeBoxes(page)).filter((c) => c.overflows).length, 'taşan kod kutusu').toBeGreaterThan(0);
    await expect.poll(() => mismatched(page), 'yalnız taşan kod Tab sırasında').toBe(0);
    await noHorizontalOverflow(page);

    // Klavye: Tab sırasında hedeften önceki öğeden tek Tab ile ilk taşan koda gelinir; ok tuşu kutuyu kaydırır.
    const hasPrev = await page.evaluate((sel) => {
      const target = Array.from(document.querySelectorAll<HTMLElement>(sel)).find((c) => c.getAttribute('tabindex') === '0')!;
      target.setAttribute('data-test-code', '');
      const order = Array.from(
        document.querySelectorAll<HTMLElement>('main a[href], main button, main input, main summary, main [tabindex="0"]'),
      ).filter((el) => el.getClientRects().length > 0);
      const prev = order[order.indexOf(target) - 1];
      prev?.setAttribute('data-test-prev', '');
      return Boolean(prev);
    }, INLINE_CODE);
    await page.locator(hasPrev ? '[data-test-prev]' : '#icerik').focus();
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    const code = page.locator('[data-test-code]');
    await expect(code).toBeFocused();
    expect(await code.evaluate((el) => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none')).toBe(true);
    // WebKit odak değişiminden sonraki ilk ok tuşunu kaydırmaya kullanmaz ve kaydırmayı canlandırır: her basıştan sonra
    // sonuç 1 sn'ye kadar beklenir, en çok üç basış.
    const scrolled = async () => {
      for (let t = 0; t < 10; t++) {
        if ((await code.evaluate((el) => el.scrollLeft)) > 0) return true;
        await page.waitForTimeout(100);
      }
      return false;
    };
    let moved = false;
    for (let i = 0; i < 3 && !moved; i++) {
      await page.keyboard.press('ArrowRight');
      moved = await scrolled();
    }
    expect(moved, 'ok tuşu kod kutusunu kaydırır').toBe(true);
    expect(await page.evaluate(() => window.scrollX), 'sayfa yatay kaymaz').toBe(0);

    // Satır içi kod ve kaydırma kutusu satır kutusunun içerik kenarını aşmaz.
    expect(await codeOutsideLine(page), 'kod satır kutusunu aşmaz').toEqual([]);

    // Geniş ekranda aynı kod sığar: odaktayken odak kaybolmaz; odak ayrılınca Tab sırasından çıkar.
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.waitForTimeout(300);
    await expect(code, '1366 px: odaktaki kod kutusu odakta kalır').toBeFocused();
    await page.locator('#icerik').focus();
    await expect.poll(() => mismatched(page), '1366 px: yalnız taşan kod Tab sırasında').toBe(0);
    await expect.poll(() => code.evaluate((el) => el.hasAttribute('tabindex')), '1366 px: sığan kod Tab sırasında değil').toBe(false);
  });

  test('requirement card code stays keyboard reachable after filtering re-renders the cards', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('gereksinimler/');
    await waitForHydration(page);
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(async () => (await codeBoxes(page)).filter((c) => c.overflows).length).toBeGreaterThan(0);
    await expect.poll(() => mismatched(page)).toBe(0);
    await page.getByRole('textbox', { name: 'Ara' }).fill('press');
    await expect.poll(() => mismatched(page), 'süzme sonrası yalnız taşan kod Tab sırasında').toBe(0);
    expect(await codeOutsideLine(page), 'kart kodu satır kutusunu aşmaz').toEqual([]);
    await noHorizontalOverflow(page);
  });
});

/* ------------------------------------------------------------------ */
test.describe('diagrams', () => {
  test('mermaid renders 3 diagrams with accessible names and source fallback', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('rail-4-keycloak/');
    const figs = page.locator('figure.mermaid-figure[data-state="ok"]');
    await expect(figs).toHaveCount(3, { timeout: 20_000 });
    const labels = await figs.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
    for (const l of labels) expect(l).toMatch(/^Akış diyagramı: .+/);
    await expect(page.locator('details.mermaid-details')).toHaveCount(3);
  });

  test('mermaid keeps natural width at 320px (text stays >= 1rem) and scrolls in its figure', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('rail-1-press/');
    await waitForMermaid(page);
    const fig = page.locator('figure.mermaid-figure[data-state="ok"]').first();
    await expect(fig).toBeVisible({ timeout: 20_000 });
    const m = await fig.evaluate((f) => {
      const svg = f.querySelector('svg') as SVGSVGElement;
      return {
        rendered: svg.getBoundingClientRect().width,
        viewBox: svg.viewBox.baseVal.width,
        figScroll: f.scrollWidth,
        figClient: f.clientWidth,
      };
    });
    expect(m.rendered).toBeGreaterThanOrEqual(m.viewBox - 1);
    expect(m.figScroll).toBeGreaterThan(m.figClient);
    await noHorizontalOverflow(page);
    await expectMinFont(page);
  });

  test('static SVG labels stay inside the viewBox and do not collide', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('');
    const problems = await page.evaluate(() => {
      const out: string[] = [];
      for (const svg of Array.from(document.querySelectorAll<SVGSVGElement>('.diagram svg'))) {
        const vbW = svg.viewBox.baseVal.width;
        const vbH = svg.viewBox.baseVal.height;
        // Hale kopyaları (.halo) dolgu metninin altındaki çizimdir, ayrı etiket sayılmaz.
        const texts = Array.from(svg.querySelectorAll('text:not(.halo)'));
        const boxes = texts.map((t) => ({ t, b: t.getBBox() }));
        for (const { t, b } of boxes) {
          if (b.x < 0 || b.x + b.width > vbW + 0.5 || b.y + b.height > vbH + 0.5) {
            out.push(`overflow: "${t.textContent}" right=${(b.x + b.width).toFixed(0)}`);
          }
        }
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i].b;
            const c = boxes[j].b;
            const overlap = a.x < c.x + c.width && c.x < a.x + a.width && a.y < c.y + c.height && c.y < a.y + a.height;
            if (overlap) out.push(`collision: "${boxes[i].t.textContent}" × "${boxes[j].t.textContent}"`);
          }
        }
      }
      return out;
    });
    expect(problems).toEqual([]);
  });

  test('roadmap timeline renders in the document', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('yol-haritasi/');
    await expect(page.locator('.prose .diagram-timeline')).toHaveCount(1);
    await expect(page.locator('[data-embed]')).toHaveCount(0);
  });
});

/* ------------------------------------------------------------------ */
test.describe('content', () => {
  test('heading anchors, TOC scroll-spy and reading progress work', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('rail-4-keycloak/');
    const anchors = page.locator('.prose h2 .heading-anchor');
    expect(await anchors.count()).toBeGreaterThan(2);
    await expect(anchors.first()).toHaveAttribute('href', /^#/);
    const bar = page.locator('#progress-bar');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect
      .poll(async () => bar.evaluate((el) => parseFloat(getComputedStyle(el).width)))
      .toBeGreaterThan(100);
    await expect(page.locator('.toc-link[aria-current="true"]')).toHaveCount(1);
  });

  test('markdown tables scroll in a focusable wrapper and never split words at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const path of ['raylar/', 'yol-haritasi/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const wrap = page.locator('.prose .table-wrap').first();
      const m = await wrap.evaluate((el) => ({
        overflowX: getComputedStyle(el).overflowX,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        tabIndex: (el as HTMLElement).tabIndex,
      }));
      expect(m.overflowX).toBe('auto');
      expect(m.scrollWidth).toBeGreaterThan(m.clientWidth);
      expect(m.tabIndex).toBe(0);
      // İlk sütun ad sayılır: sözcük yalnız doğal fırsatta (boşluk, tire, eğik çizgi) sarılır, iki harf/rakam arasında
      // hiçbir genişlikte bölünmez (midWordSplits `names`).
      expect(await midWordSplits(page), `/${path}: sözcük ortasından bölünme`).toEqual([]);
      await wrap.click({ position: { x: 10, y: 10 } });
      expect(await wrap.evaluate((el) => el.matches(':focus-visible'))).toBe(false);
    }
  });
});

/* ------------------------------------------------------------------ */
// G-165 tanıtım sayfası: değer önerisi gereksinime bağlıdır, fiyat yazmaz, ölçüm satıcısına istek gitmez,
// durum tabloları görev panosuyla aynıdır.
test.describe(`${brand.PRODUCT_NAME} landing page`, () => {
  const PATH = 'atonota-login-tanitim/';
  const reqIds = new Set(requirements.map((r) => r.id));

  test('loading the page sends no request outside the site origin', async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const outside: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('data:') && !url.startsWith('blob:') && new URL(url).origin !== origin) outside.push(url);
    });
    await page.goto(PATH, { waitUntil: 'networkidle' });
    await waitForHydration(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForLoadState('networkidle');
    expect(outside, 'ölçüm satıcısına ya da başka bir origin\'e istek').toEqual([]);
  });

  test('every value proposition names an existing requirement and no price is written', async ({ page }) => {
    await page.goto(PATH);
    const items = await page.evaluate(() => {
      const h = [...document.querySelectorAll('.prose h2')].find((el) => el.textContent?.includes('Değer önerileri'));
      let el = h?.nextElementSibling ?? null;
      while (el && el.tagName !== 'OL' && el.tagName !== 'H2') el = el.nextElementSibling;
      return el?.tagName === 'OL' ? [...el.querySelectorAll(':scope > li')].map((li) => li.textContent ?? '') : [];
    });
    expect(items.length, 'değer önerisi listesi').toBeGreaterThan(0);
    for (const text of items) {
      const ids = text.match(/\bG-\d+\b/g) ?? [];
      expect(ids.length, `gereksinim kimliği yok: ${text}`).toBeGreaterThan(0);
      for (const id of ids) expect(reqIds.has(id), `${id} gereksinim listesinde yok`).toBe(true);
    }
    const body = (await page.locator('.prose').textContent()) ?? '';
    expect(body).not.toMatch(/[₺$€£]|\b(TL|TRY|USD|EUR)\b|\d\s*(lira|dolar|avro)\b|\/\s*ay\b/i);
  });

  test('status tables match the task board', async ({ page }) => {
    await page.goto(PATH);
    const tables = await page.evaluate(() => {
      const out: Record<string, string[]> = {};
      for (const h of document.querySelectorAll('.prose h3')) {
        let el = h.nextElementSibling;
        while (el && !el.querySelector('table') && !/^H[23]$/.test(el.tagName)) el = el.nextElementSibling;
        const rows = el?.querySelectorAll('tbody tr') ?? [];
        out[(h.textContent ?? '').replace('#', '').trim()] = [...rows].map((r) => r.children[1]?.textContent?.trim() ?? '');
      }
      return out;
    });
    const status = (id: string) => board.items[id]?.status;
    const done = tables['Bitti'] ?? [];
    const ongoing = tables['Kodu yazıldı, iş sürüyor'] ?? [];
    const soon = tables['Yakında'] ?? [];
    expect(done.length * ongoing.length * soon.length, 'üç durum tablosu').toBeGreaterThan(0);
    for (const id of done) expect(status(id), `${id} "Bitti" tablosunda`).toBe('done');
    for (const id of [...ongoing, ...soon]) expect(status(id), `${id} panoda bitti, "Bitti" tablosuna taşınmalı`).not.toBe('done');
    const boardDone = Object.entries(board.items)
      .filter(([, it]) => it.epic === 'login-product' && it.status === 'done')
      .map(([id]) => id);
    expect([...new Set(done)].sort(), 'panoda biten her ürün kalemi "Bitti" tablosundadır').toEqual(boardDone.sort());
  });
});

/* ------------------------------------------------------------------ */
// Product logo (AJA-4308): the moving SVG has its own section on the product page and sits on a dark surface in
// both themes. The file is checked as the site serves it: no dark ground and nothing loaded from elsewhere.
const LOGO_FILE = 'brand/idp-pass-logo.svg';
// Read on demand: a missing file fails the logo tests, not the whole spec file.
const logoSource = () => readFileSync(new URL(`../public/${LOGO_FILE}`, import.meta.url), 'utf8');
const logoViewBox = () => (logoSource().match(/<svg [^>]*viewBox="([^"]+)"/)?.[1] ?? '').split(' ').map(Number);
const LOGO_PATH = 'atonota-login/';
const logoBlock = (page: Page) => page.locator('.prose [data-embed-source="product-logo"]');
const logoObject = (page: Page) => logoBlock(page).locator('object');

type LogoState = { view: string; playing: boolean; reduced: boolean; clock: number; hero: string };
// The script inside the SVG document exposes window.logoDemo; the object shares the page origin.
async function logoState(page: Page): Promise<LogoState> {
  const handle = await page.waitForFunction(() => {
    const object = document.querySelector<HTMLObjectElement>('.prose [data-embed-source="product-logo"] object');
    type Demo = {
      state(): { view: string; playing: boolean; reduced: boolean; clock: number };
      config: { heroState: string };
    };
    const demo = (object?.contentDocument?.defaultView as (Window & { logoDemo?: Demo }) | null | undefined)?.logoDemo;
    if (!demo) return null;
    const { view, playing, reduced, clock } = demo.state();
    return { view, playing, reduced, clock, hero: demo.config.heroState };
  });
  return (await handle.jsonValue()) as LogoState;
}
// Real motion: the logo clock moves while the logo plays. WebKit pauses animation frames of a nested document
// outside the viewport, so the logo is brought into view first.
async function logoMoves(page: Page) {
  await logoBlock(page).scrollIntoViewIfNeeded();
  const before = (await logoState(page)).clock;
  await page.waitForTimeout(600);
  return (await logoState(page)).clock > before;
}
// At rest: a change that was already under way may finish first; after that the clock stands still.
async function expectLogoAtRest(page: Page, message: string) {
  await expect.poll(() => logoMoves(page), { message, timeout: 8_000 }).toBe(false);
}

test.describe('product logo', () => {
  // The motion setting is fixed before the page opens, so the nested SVG document never sees it change.
  test.use({ reducedMotion: 'no-preference' });
  const name = `${brand.PRODUCT_NAME} logosu`;
  const toggle = (page: Page) => logoBlock(page).locator('button.logo-toggle');

  test('the logo file is served without a dark ground and loads nothing else', async ({ request }) => {
    const res = await request.get(LOGO_FILE);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/svg+xml');
    const svg = await res.text();
    expect(svg, 'the served file is the repository copy').toBe(logoSource());
    expect(svg).not.toContain('logo-ground');
    expect(logoViewBox()).toEqual([-210, -80, 420, 160]);
    expect(svg, 'the file is used with <img> or <object>, never pasted into a page').toContain(
      'Do not paste it into the HTML of a page',
    );
    expect(svg).toContain('prefers-reduced-motion');
    expect(svg).toContain('SIL Open Font License, Version 1.1');
    const markup = svg.replace(/<!--[\s\S]*?-->/g, '');
    expect(markup.match(/\b(?:href|src)="(?!#)[^"]*"/g) ?? [], 'references outside the file').toEqual([]);
    expect(markup).not.toMatch(/@import|url\((?!#)|fetch\(|XMLHttpRequest|importScripts|<foreignObject/);
    // The script runs with the rights of the site origin: it must not reach the page or stored data.
    expect(markup).not.toMatch(
      /\b(?:parent|top|opener)\s*\.|window\.(?:parent|top|opener)|localStorage|sessionStorage|indexedDB|document\.cookie|\beval\s*\(|\bFunction\s*\(|postMessage/,
    );
  });

  test('the product page shows the logo in its own section with an accessible name', async ({ page }) => {
    await page.goto(LOGO_PATH);
    const block = logoBlock(page);
    await expect(block).toBeVisible();
    await expect(block.locator('xpath=preceding-sibling::h2[1]')).toHaveText(/^Logo#?$/);
    const object = logoObject(page);
    await expect(object).toHaveCount(1);
    await expect(object).toHaveAttribute('type', 'image/svg+xml');
    await expect(object).toHaveAttribute('data', `/frappesetup/${LOGO_FILE}`);
    await expect(object).toHaveAttribute('role', 'img');
    await expect(object).toHaveAccessibleName(name);
    const fallback = object.locator('img');
    await expect(fallback).toHaveAttribute('src', `/frappesetup/${LOGO_FILE}`);
    await expect(fallback).toHaveAttribute('alt', name);
    expect((await logoState(page)).view, 'the SVG document and its script loaded').toBeTruthy();
    await expect(toggle(page)).toBeEnabled();
    await expect(toggle(page)).toHaveText('Logoyu durdur');
  });

  test('the logo plays by itself', async ({ page }) => {
    await page.goto(LOGO_PATH);
    expect(await logoState(page)).toMatchObject({ playing: true, reduced: false });
    expect(await logoMoves(page), 'the logo clock moves').toBe(true);
  });

  test('the button stays hidden when the logo file does not load', async ({ page }) => {
    await page.route(`**/${LOGO_FILE}`, (route) => route.abort());
    await page.goto(LOGO_PATH, { waitUntil: 'load' });
    const button = toggle(page);
    await expect(button).toBeDisabled();
    await expect(button).toBeHidden();
  });

  test('the button pauses and restarts the motion with the mouse and the keyboard', async ({ page, browserName }) => {
    await page.goto(LOGO_PATH);
    expect((await logoState(page)).playing).toBe(true);
    const button = toggle(page);
    await button.click();
    await expect(button).toHaveText('Logoyu oynat');
    expect((await logoState(page)).playing).toBe(false);
    await expectLogoAtRest(page, 'paused');
    await button.click();
    await expect(button).toHaveText('Logoyu durdur');
    expect(await logoMoves(page), 'playing again').toBe(true);

    const anchor = logoBlock(page).locator('xpath=preceding-sibling::h2[1]').locator('a.heading-anchor');
    await anchor.focus();
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(button).toBeFocused();
    await page.keyboard.press('Space');
    await expect(button).toHaveText('Logoyu oynat');
    await page.keyboard.press('Enter');
    await expect(button).toHaveText('Logoyu durdur');
  });

  test('the logo sits on a dark surface in both themes without a frame', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(LOGO_PATH);
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      const surface = await logoBlock(page).locator('.product-logo').evaluate((el) => {
        const cs = getComputedStyle(el);
        const probe = document.createElement('div');
        probe.style.backgroundColor = 'var(--fs-logo-surface)';
        el.append(probe);
        const token = getComputedStyle(probe).backgroundColor;
        probe.remove();
        const [r, g, b] = (cs.backgroundColor.match(/[\d.]+/g) ?? []).map(Number).map((c) => {
          const s = c / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return {
          background: cs.backgroundColor,
          token,
          luminance: 0.2126 * r + 0.7152 * g + 0.0722 * b,
          borders: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
          outline: cs.outlineStyle,
          shadow: cs.boxShadow,
        };
      });
      expect(surface.background, `${scheme}: surface comes from --fs-logo-surface`).toBe(surface.token);
      expect(surface.luminance, `${scheme}: surface is dark`).toBeLessThan(0.02);
      expect(surface.borders, `${scheme}: no decorative border`).toEqual(['0px', '0px', '0px', '0px']);
      expect(surface.outline).toBe('none');
      expect(surface.shadow).toBe('none');
    }
  });

  test('the logo stays fluid at 320px and keeps the aspect ratio of the file @touch', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(LOGO_PATH);
    await logoState(page);
    const object = await logoObject(page).boundingBox();
    const block = await logoBlock(page).boundingBox();
    expect(object && block).toBeTruthy();
    expect(object!.width).toBeLessThanOrEqual(block!.width);
    expect(object!.x).toBeGreaterThanOrEqual(block!.x);
    const [, , width, height] = logoViewBox();
    expect(object!.width / object!.height).toBeCloseTo(width / height, 1);
    await noHorizontalOverflow(page);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the logo stands still on its brand view and the button offers to play', async ({ page }) => {
      await page.goto(LOGO_PATH);
      const still = await logoState(page);
      expect(still).toMatchObject({ playing: false, reduced: true });
      expect(still.view).toBe(still.hero);
      await expectLogoAtRest(page, 'the logo clock stands still');
      // Playing is an explicit choice of the reader: the button offers it and the views change again.
      const button = toggle(page);
      await expect(button).toBeVisible();
      await expect(button).toHaveText('Logoyu oynat');
      await button.click();
      await expect(button).toHaveText('Logoyu durdur');
      await expect.poll(async () => (await logoState(page)).view, { timeout: 8_000 }).not.toBe(still.hero);
    });

    test('keyboard focus skips the logo and marks the button with one underline, never a ring', async ({
      page,
      browserName,
    }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(LOGO_PATH);
      await logoState(page);
      const button = toggle(page);
      const look = () =>
        button.evaluate((el) => {
          const cs = getComputedStyle(el);
          return {
            outline: cs.outlineStyle,
            underline: cs.textDecorationLine,
            shadow: cs.boxShadow,
            radius: cs.borderRadius,
            background: cs.backgroundColor,
          };
        });
      // Rest look before the pointer ever touches the button. The hover colour clears some frames after the
      // pointer leaves, so each later read waits for the rest colour first.
      const rest = await look();
      expect(rest).toMatchObject({ outline: 'none', underline: 'none' });
      const leave = async () => {
        await page.mouse.move(0, 0);
        await expect.poll(async () => (await look()).background).toBe(rest.background);
      };
      // Mouse: the click keeps the button focused but draws no mark.
      await button.click();
      await leave();
      expect(await look()).toEqual(rest);
      await button.click();
      await leave();
      const anchor = logoBlock(page).locator('xpath=preceding-sibling::h2[1]').locator('a.heading-anchor');
      await anchor.focus();
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
      const next = await page.evaluate(() => {
        const active = document.activeElement;
        const object = document.querySelector<HTMLObjectElement>('.prose [data-embed-source="product-logo"] object');
        return {
          tag: active?.tagName,
          className: String(active?.className ?? ''),
          afterLogo: !!object && !!active && !!(object.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING),
        };
      });
      expect(next.tag, 'the object is not a tab stop').not.toBe('OBJECT');
      expect(next.afterLogo, 'the next tab stop follows the logo').toBe(true);
      expect(next.className).toContain('logo-toggle');
      // The only change is the underline: no outline ring, and edge, radius and colour stay as they were.
      expect(await look()).toEqual({ ...rest, underline: 'underline' });
    });
  });
});

/* ------------------------------------------------------------------ */
test.describe('accessibility (axe)', () => {
  // Kapı: WCAG 2.0/2.1/2.2 A ve AA kuralları + axe best-practice; HER etki düzeyi (minor dahil) başarısızlıktır.
  // Bu, otomatik kuralların kapsadığı kadarını kanıtlar; tam WCAG AA uyumu iddiası değildir (elle denetim ayrı).
  for (const scheme of ['light', 'dark'] as const) {
    for (const path of ALL_PAGES) {
      test(`axe ${scheme} /${path}`, async ({ page }) => {
        await page.setViewportSize({ width: 1366, height: 900 });
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(path);
        await expect(page.locator('h1')).toBeVisible();
        if (path === 'gereksinimler/') await waitForHydration(page);
        await waitForMermaid(page);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map(
            (v) =>
              `${v.impact} ${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')} — ${v.nodes[0]?.any?.[0]?.message ?? ''}`,
          ),
        ).toEqual([]);
      });
    }
  }
});

/* ------------------------------------------------------------------ */
// Ağ bütçesi (AGENTS.md tablosu): her rota gerçekten indirdiği varlıklarla ölçülür; gzip boyutu `gzip -c` ile
// aynı yöntemle (zlib, varsayılan düzey) hesaplanır. Koşullu yükleme de burada kanıtlanır.
test.describe('network budget', () => {
  type Asset = { url: string; kind: string; gz: number };
  async function load(page: Page, path: string): Promise<Asset[]> {
    const assets: Asset[] = [];
    const pending: Promise<void>[] = [];
    // Dinleyici yalnız bu yükleme süresince açıktır: sonraki sayfaların istekleri bu listeye karışmaz.
    const onResponse = (res: import('@playwright/test').Response) => {
      const url = res.url();
      if (!url.includes('/frappesetup/') || res.status() !== 200) return;
      pending.push(
        res
          .body()
          .then((body) => {
            const kind = url.endsWith('.js')
              ? 'js'
              : url.endsWith('.css')
                ? 'css'
                : /\.woff2?$/.test(url)
                  ? 'font'
                  : res.request().resourceType() === 'document'
                    ? 'html'
                    : 'other';
            // Yazı tipleri zaten sıkıştırılmıştır: aktarılan bayt olarak sayılır.
            assets.push({ url, kind, gz: kind === 'font' ? body.length : gzipSync(body).length });
          })
          .catch(() => undefined),
      );
    };
    // Yarıda kalan istek ölçümü eksik bırakır: aynı origin'de başarısız istek testi düşürür.
    const failed: string[] = [];
    const onFailed = (req: import('@playwright/test').Request) => {
      if (req.url().includes('/frappesetup/')) failed.push(`${req.url()} ${req.failure()?.errorText ?? ''}`);
    };
    page.on('response', onResponse);
    page.on('requestfailed', onFailed);
    try {
      await page.goto(path, { waitUntil: 'networkidle' });
      await waitForHydration(page);
      await waitForMermaid(page);
      await page.waitForLoadState('networkidle');
      await Promise.all(pending);
    } finally {
      page.off('response', onResponse);
      page.off('requestfailed', onFailed);
    }
    expect(failed, `yarıda kalan istek: /${path}`).toEqual([]);
    return assets;
  }
  const kb = (assets: Asset[], kind: string, filter: (a: Asset) => boolean = () => true) =>
    assets.filter((a) => a.kind === kind && filter(a)).reduce((sum, a) => sum + a.gz, 0) / 1024;
  const isMermaid = (a: Asset) => /mermaid|cytoscape|dagre|katex|elk|d3/i.test(a.url.split('/').pop() ?? '');
  const isExplorer = (a: Asset) => /RequirementsExplorer/.test(a.url);
  const isLogo = (a: Asset) => a.url.endsWith(`/${LOGO_FILE}`);

  test('budgets per route and conditional loading', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Bayt bütçesi tarayıcıdan bağımsızdır; tek motorda ölçülür.');
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1366, height: 900 });

    const home = await load(page, '');
    expect(kb(home, 'html'), 'ana sayfa HTML').toBeLessThanOrEqual(25);
    // Kabuk bütçesinin kapsamı kabuğun ilk görünümde gerektirdiği TOPLAM JS'tir (giriş parçaları + paylaşılan
    // Mantine/tema ve React parçaları). Giriş parçaları ayrıca raporlanır, bütçe onlarla daraltılmaz.
    const shellEntry = (a: Asset) => /\/(client|Shell)\.[^/]+\.js$/.test(a.url);
    const shellTotal = kb(home, 'js');
    test.info().annotations.push({
      type: 'ölçüm',
      description: `kabuk ilk görünüm JS toplam ${shellTotal.toFixed(1)} KB gzip; giriş parçaları (client + Shell) ${kb(home, 'js', shellEntry).toFixed(1)} KB`,
    });
    console.log(`[bütçe] kabuk toplam JS ${shellTotal.toFixed(1)} KB; giriş parçaları ${kb(home, 'js', shellEntry).toFixed(1)} KB`);
    expect(shellTotal, 'kabuk: ilk görünümde gerekli toplam JS').toBeLessThanOrEqual(100);
    expect(kb(home, 'css'), 'CSS').toBeLessThanOrEqual(70);
    expect(kb(home, 'font'), 'ilk görünüm yazı tipleri').toBeLessThanOrEqual(200);
    expect(home.filter(isExplorer), 'gezgin adası yalnız Gereksinimler sayfasında').toEqual([]);
    expect(home.filter(isMermaid), 'mermaid yalnız diyagramlı sayfada').toEqual([]);
    expect(home.filter(isLogo), 'the product logo loads only on the product page').toEqual([]);

    // Koşullu yükleme ad bağımsız denetlenir: kabuk dışındaki her JS parçası "ek" sayılır.
    const shellUrls = new Set(home.filter((a) => a.kind === 'js').map((a) => a.url));
    const extraJs = (assets: Asset[]) => assets.filter((a) => a.kind === 'js' && !shellUrls.has(a.url)).map((a) => a.url);

    const section = await load(page, 'kararlar/');
    expect(kb(section, 'html'), 'tipik bölüm HTML').toBeLessThanOrEqual(25);
    expect(section.filter(isMermaid), 'diyagramsız bölümde mermaid yok').toEqual([]);
    expect(extraJs(section), 'adasız ve diyagramsız bölüm kabuk dışında JS indirmez').toEqual([]);

    const reqs = await load(page, 'gereksinimler/');
    const reqsHtml = kb(reqs, 'html');
    test.info().annotations.push({ type: 'ölçüm', description: `Gereksinimler HTML ${reqsHtml.toFixed(1)} KB gzip (bütçe 180)` });
    console.log(`[bütçe] Gereksinimler HTML ${reqsHtml.toFixed(1)} KB`);
    expect(reqsHtml, 'Gereksinimler HTML').toBeLessThanOrEqual(180);
    // Ada bütçesi: Gereksinimler sayfasının kabuğa EK olarak indirdiği tüm JS (adanın kendi parçası + yalnız onun
    // çektiği paylaşılmayan parçalar).
    const islandExtra = kb(reqs, 'js', (a) => !shellUrls.has(a.url));
    expect(kb(reqs, 'js', isExplorer), 'gezgin adası yüklendi').toBeGreaterThan(0);
    test.info().annotations.push({ type: 'ölçüm', description: `gezgin adası ek JS ${islandExtra.toFixed(1)} KB gzip` });
    console.log(`[bütçe] gezgin adası ek JS ${islandExtra.toFixed(1)} KB`);
    expect(islandExtra, 'gezgin adasının kabuğa ek JS toplamı').toBeLessThanOrEqual(30);

    const diagram = await load(page, 'rail-4-keycloak/');
    expect(diagram.filter(isMermaid).length, 'diyagramlı sayfada mermaid dinamik yüklenir').toBeGreaterThan(0);
    expect(extraJs(diagram).length, 'diyagram parçaları kabuğa ek olarak yalnız burada iner').toBeGreaterThan(0);

    // The logo is one SVG file with its own script; the <img> fallback names the same file.
    const product = await load(page, LOGO_PATH);
    const logos = product.filter(isLogo);
    expect(logos.length, 'the product page loads its logo once (the <img> fallback is lazy)').toBe(1);
    const logoKb = logos[0].gz / 1024;
    test.info().annotations.push({ type: 'ölçüm', description: `logo SVG ${logoKb.toFixed(1)} KB gzip (budget 25)` });
    console.log(`[bütçe] logo SVG ${logoKb.toFixed(1)} KB`);
    expect(logoKb, 'product logo SVG').toBeLessThanOrEqual(25);
  });
});
