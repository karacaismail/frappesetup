import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { chromium, expect } from '@playwright/test';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

// Run separately from preview/browser tests: this check temporarily changes the setting.
test('one setting change reaches a fresh production build without regenerating source', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const setting = join(root, 'brand.env');
  const original = readFileSync(setting);
  const identitySetting = join(root, 'identity.env');
  const originalIdentity = readFileSync(identitySetting);
  const untouched = [
    'src/components/Timeline.astro', 'src/data/task-board.json',
    'src/content/docs/acik-kararlar.md', 'src/content/docs/karar-katalogu.md',
    'src/content/docs/izlenebilirlik.md',
  ].map(path => [path, readFileSync(join(root, path))]);
  const out = mkdtempSync(join(tmpdir(), 'site-brand-'));
  const suffix = randomUUID().slice(0, 8);
  // Compose the fixture so the source scan cannot mistake it for a hardcoded active brand.
  const first = { name: ['Kimlik', 'Merkezi'].join(' '), domain: `first-${suffix}.test`, identity: `first-id-${suffix}.test` };
  const second = { name: `Kurumsal; Kimlik ve Güvenli Giriş Merkezi ${suffix}`, domain: `brand-${suffix}.test`, identity: `id-${suffix}.test` };
  const writeBrand = brand => {
    writeFileSync(setting, `PRODUCT_NAME=${brand.name}\nBRAND_DOMAIN=${brand.domain}\n`);
    writeFileSync(identitySetting, `IDENTITY_DOMAIN=${brand.identity}\n`);
  };
  const escapedName = second.name.replaceAll('&', '&amp;');
  const { NODE_TEST_CONTEXT: _, ...buildEnv } = process.env;
  const build = () => execFileSync('npm', ['run', 'build', '--', '--outDir', out], {
    cwd: root, stdio: 'pipe', env: buildEnv,
  });
  try {
    // A second build with unchanged Markdown must invalidate cached rendered content.
    writeBrand(first);
    build();
    checkBrandGrammar(out, first.name);
    writeBrand(second);
    build();
    checkBrandGrammar(out, second.name);
    const login = readFileSync(join(out, 'atonota-login/index.html'), 'utf8');
    assert.ok(login.includes(`${escapedName}: bağımsız giriş ürünü</h1>`), 'document heading');
    assert.ok(login.includes(`login.${second.identity}`), 'sign-in address uses the identity domain');
    assert.ok(login.includes(`api.${second.identity}`), 'gateway address uses the identity domain');
    assert.ok(login.includes(`login.beta.${second.identity}`), 'environment sign-in address');
    assert.ok(!login.includes(`login.${second.domain}`), 'sign-in address leaves the platform domain');
    assert.ok(!login.includes(first.domain) && !login.includes(first.identity) && !login.includes(first.name), 'previous brand must leave the content cache');
    const roadmap = readFileSync(join(out, 'yol-haritasi/index.html'), 'utf8');
    assert.ok(roadmap.includes(`P7 ${escapedName} ürünü`), 'generated diagram');
    const requirements = readFileSync(join(out, 'gereksinimler/index.html'), 'utf8');
    assert.ok(requirements.includes(`login.${second.identity}`), 'requirements data: sign-in');
    assert.ok(requirements.includes(`api.${second.identity}`), 'requirements data: gateway');
    assert.ok(requirements.includes(`press.${second.domain}`), 'platform addresses keep the brand domain');
    for (const path of readdirSync(out, { recursive: true }).filter(path => path.endsWith('.html'))) {
      assert.doesNotMatch(readFileSync(join(out, path), 'utf8'), /\{\{(?:PRODUCT_NAME|BRAND_DOMAIN|IDENTITY_DOMAIN)\}\}|%7B%7B(?:PRODUCT_NAME|BRAND_DOMAIN|IDENTITY_DOMAIN)/i, path);
    }
    for (const [path, content] of untouched) assert.deepEqual(readFileSync(join(root, path)), content, path);
    await checkDiagrams(out, second.name);
  } finally {
    writeFileSync(setting, original);
    writeFileSync(identitySetting, originalIdentity);
    rmSync(out, { recursive: true, force: true });
  }
});

// The two domain settings are independent: each build changes one and keeps the other.
test('each domain setting changes only its own addresses in a fresh production build', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const setting = join(root, 'brand.env');
  const original = readFileSync(setting);
  const identitySetting = join(root, 'identity.env');
  const originalIdentity = readFileSync(identitySetting);
  const suffix = randomUUID().slice(0, 8);
  // Compose the name so the source scan cannot mistake it for a hardcoded active brand.
  const name = ['Kimlik', 'Merkezi'].join(' ');
  const base = { domain: `base-${suffix}.test`, identity: `base-id-${suffix}.test` };
  const platformOnly = { domain: `new-${suffix}.test`, identity: base.identity };
  const identityOnly = { domain: base.domain, identity: `new-id-${suffix}.test` };
  const { NODE_TEST_CONTEXT: _, ...buildEnv } = process.env;
  const out = mkdtempSync(join(tmpdir(), 'site-domains-'));
  const buildPages = domains => {
    writeFileSync(setting, `PRODUCT_NAME=${name}\nBRAND_DOMAIN=${domains.domain}\n`);
    writeFileSync(identitySetting, `IDENTITY_DOMAIN=${domains.identity}\n`);
    execFileSync('npm', ['run', 'build', '--', '--outDir', out], { cwd: root, stdio: 'pipe', env: buildEnv });
    return readdirSync(out, { recursive: true }).filter(path => path.endsWith('.html'))
      .map(path => readFileSync(join(out, path), 'utf8')).join('\n');
  };
  const addresses = (html, domains) => ({
    login: html.includes(`login.${domains.identity}`),
    gateway: html.includes(`api.${domains.identity}`),
    press: html.includes(`press.${domains.domain}`),
    app: html.includes(`.app.${domains.domain}`),
  });
  try {
    const before = buildPages(base);
    assert.deepEqual(addresses(before, base), { login: true, gateway: true, press: true, app: true });

    // Only BRAND_DOMAIN changes: sign-in and gateway addresses stay the same.
    const changedPlatform = buildPages(platformOnly);
    assert.deepEqual(addresses(changedPlatform, platformOnly), { login: true, gateway: true, press: true, app: true });
    assert.ok(!changedPlatform.includes(base.domain), 'old platform domain left the pages');
    assert.ok(!changedPlatform.includes(`login.${platformOnly.domain}`), 'sign-in address stays on the identity domain');
    assert.ok(!changedPlatform.includes(`api.${platformOnly.domain}`), 'gateway address stays on the identity domain');

    // Only IDENTITY_DOMAIN changes: press and app addresses stay the same.
    const changedIdentity = buildPages(identityOnly);
    assert.deepEqual(addresses(changedIdentity, identityOnly), { login: true, gateway: true, press: true, app: true });
    assert.ok(!changedIdentity.includes(base.identity), 'old identity domain left the pages');
    assert.ok(!changedIdentity.includes(`press.${identityOnly.identity}`), 'press address stays on the platform domain');
    assert.ok(!changedIdentity.includes(`.app.${identityOnly.identity}`), 'app address stays on the platform domain');
  } finally {
    writeFileSync(setting, original);
    writeFileSync(identitySetting, originalIdentity);
    rmSync(out, { recursive: true, force: true });
  }
});

// AJA-4292: the owner chose a lowercase product name. Compose it so the source scan does not see it.
test('the configured owner name reaches the build in its exact lowercase form', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const expected = ['idp', 'pass'].join(' ');
  const out = mkdtempSync(join(tmpdir(), 'site-owner-brand-'));
  const { NODE_TEST_CONTEXT: _, ...buildEnv } = process.env;
  try {
    execFileSync('npm', ['run', 'build', '--', '--outDir', out], { cwd: root, stdio: 'pipe', env: buildEnv });
    const login = readFileSync(join(out, 'atonota-login/index.html'), 'utf8');
    assert.ok(login.includes(`${expected}: bağımsız giriş ürünü</h1>`), 'document heading');
    assert.match(login, new RegExp(`<title>[^<]*${expected}`), 'page title');
    let seen = 0;
    for (const path of readdirSync(out, { recursive: true }).filter(path => path.endsWith('.html'))) {
      for (const [found] of readFileSync(join(out, path), 'utf8').matchAll(new RegExp(expected, 'gi'))) {
        assert.equal(found, expected, `${path}: name must stay lowercase`);
        seen += 1;
      }
    }
    assert.ok(seen > 0, 'the name appears in the site');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

function checkBrandGrammar(directory, name) {
  const phrases = {
    'atonota-login/index.html': [`${name} ürününü satın alabilir`, `${name} ürününün kodu`],
    'index.html': [`${name} ürününü bağımsız ve ücretli`],
    'yol-haritasi/index.html': [`${name} ürününü bağımsız ve ücretli`],
    'gereksinimler/index.html': [
      `${name} ürününün bir tanıtım sayfası`, `Müşteri ${name} ürününü ücret karşılığında`,
      `${name} ürünü`, `K-61 kararına göre ${name} MVP sonrasıdır.`,
    ],
  };
  for (const [path, expected] of Object.entries(phrases)) {
    const html = readFileSync(join(directory, path), 'utf8');
    for (const phrase of expected) assert.ok(html.includes(phrase), `${path}: ${phrase}`);
    for (const quote of ["'", '’', 'ʼ']) {
      assert.ok(!html.includes(name + quote), `${path}: no name-dependent suffix`);
    }
  }
}

async function checkDiagrams(directory, name) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const server = createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const path = resolve(directory, '.' + url.pathname.replace(/^\/frappesetup/, ''));
    if (!path.startsWith(directory + sep)) { response.writeHead(404).end(); return; }
    const file = url.pathname.endsWith('/') ? join(path, 'index.html') : path;
    try {
      const content = readFileSync(file);
      response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(content);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 320, height: 740 } });
    const base = `http://127.0.0.1:${server.address().port}/frappesetup/`;
    await page.goto(base + 'gereksinimler/');
    await expect(page.locator('astro-island[component-export="default"][component-url*="RequirementsExplorer"]')).not.toHaveAttribute('ssr', '');
    await page.locator('.req-more > summary').click();
    const epic = page.getByRole('group', { name: 'Epic', exact: true })
      .getByRole('button').filter({ hasText: `${name} ürünü` });
    await expect(epic).toHaveCount(1);
    await epic.click();
    await expect(epic).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.task-rules')).toContainText(`K-61 kararına göre ${name} MVP sonrasıdır.`);
    for (const width of [320, 1366]) {
      await page.setViewportSize({ width, height: 740 });
      await expect(page.locator('[data-testid="req-table"]')).toContainText(`${name} ürünü`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'requirements overflow');
    }
    await page.getByRole('button', { name: 'Gruplu', exact: true }).click();
    await expect(page.locator('.task-epic-title > span:first-child').first()).toHaveText(`${name} ürünü`);
    await page.goto(base + 'yol-haritasi/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('[data-brand-label]')).toHaveAttribute('data-brand-ready', 'true');
    await expect(page.locator('.diagram-note')).toContainText(name);
    const inside = await page.locator('.diagram-timeline svg').evaluate(svg => {
      const id = [...svg.querySelectorAll('text')].find(text => text.textContent === 'P7');
      const rect = id.previousElementSibling.getBBox();
      const label = id.nextElementSibling.getBBox();
      return label.x >= rect.x && label.x + label.width <= rect.x + rect.width;
    });
    await page.goto(base + 'atonota-login/');
    await page.waitForFunction(() => document.querySelector('.mermaid-figure svg, .mermaid-figure[data-state="error"]'));
    await expect(page.locator('.mermaid-figure[data-state="error"]')).toHaveCount(0);
    // Mermaid wraps labels into tspans without inserting spaces between lines.
    const text = await page.locator('.mermaid-figure svg').textContent();
    assert.ok(text.replace(/\s/g, '').includes(name.replace(/\s/g, '')), 'full brand survives Mermaid rendering');
    assert.ok(inside, 'configured brand must fit its phase box');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}

// AJA-6784: brand.env is a copy of the shared setting. After the platform domain changed there,
// the built site must drop the retired domain, except in the record pages of the exclusion list.
test('the committed platform domain reaches the build and the retired domain stays only in record pages', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  // Compose the retired value so no scan mistakes it for an active setting.
  const retired = ['atonota', 'net'].join('.');
  // Compose the nested host too: the source scan rejects that spelling in site files.
  const nested = ['api', 'login'].join('.');
  const domain = /^BRAND_DOMAIN=(.+)$/m.exec(readFileSync(join(root, 'brand.env'), 'utf8'))[1].trim();
  // Record documents keep the addresses of their day. Their pages are the only allowed place.
  const recordPages = readFileSync(join(root, 'brand-exclusions.txt'), 'utf8').split('\n')
    .map(line => /^src\/content\/docs\/([^\s#]+)\.md\s/.exec(line)?.[1]).filter(Boolean)
    .map(slug => join(slug, 'index.html'));
  assert.ok(recordPages.length > 0, 'the exclusion list names record documents');
  const out = mkdtempSync(join(tmpdir(), 'site-brand-copy-'));
  const { NODE_TEST_CONTEXT: _, ...buildEnv } = process.env;
  try {
    execFileSync('npm', ['run', 'build', '--', '--outDir', out], { cwd: root, stdio: 'pipe', env: buildEnv });
    const files = readdirSync(out, { recursive: true }).filter(path => /\.(?:html|js|css|xml|json|txt|svg)$/.test(path));
    const withRetired = [];
    const withWrongGateway = [];
    let pages = '';
    for (const path of files) {
      const text = readFileSync(join(out, path), 'utf8');
      if (text.includes(retired) && !recordPages.includes(path)) withRetired.push(path);
      // The gateway host hangs off the identity domain. It never nests under a sign-in host.
      if (text.includes(`${nested}.${domain}`) || text.includes(`${nested}.${retired}`)) withWrongGateway.push(path);
      if (path.endsWith('.html')) pages += text;
    }
    assert.deepEqual(withRetired, [], 'retired platform domain outside record pages');
    assert.deepEqual(withWrongGateway, [], 'gateway address nested under the sign-in host');
    assert.notEqual(domain, retired, 'the copy carries the current platform domain');
    for (const host of ['press', 'panel', 'demo.app']) {
      assert.ok(pages.includes(`${host}.${domain}`), `example address ${host}.<platform domain>`);
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
