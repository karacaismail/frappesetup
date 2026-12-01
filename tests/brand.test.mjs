import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { satteri } from '@astrojs/markdown-satteri';
import { parseBrand, fillBrand, fillBrandData } from '../src/lib/brand.mjs';
import { readBrand } from '../src/lib/brand-file.mjs';
import { brandPlaceholders } from '../src/lib/satteri-brand.mjs';

const brand = { PRODUCT_NAME: 'Örnek & Güven <Giriş>', BRAND_DOMAIN: 'example.test', IDENTITY_DOMAIN: 'idp.example' };
const platform = `# Public branding\nPRODUCT_NAME=${brand.PRODUCT_NAME}\nBRAND_DOMAIN=${brand.BRAND_DOMAIN}\n`;
const setting = `${platform}IDENTITY_DOMAIN=${brand.IDENTITY_DOMAIN}\n`;
const identity = `# Site transition\nIDENTITY_DOMAIN=${brand.IDENTITY_DOMAIN}\n`;

test('reads the single UTF-8 setting, including spaces and CRLF', () => {
  assert.deepEqual(parseBrand(setting.replaceAll('\n', '\r\n')), brand);
  assert.deepEqual(Object.keys(readBrand(new URL('../', import.meta.url))).sort(), ['BRAND_DOMAIN', 'IDENTITY_DOMAIN', 'PRODUCT_NAME']);
});

test('identity domain comes from the shared setting or the site transition file', () => {
  assert.deepEqual(parseBrand(platform, identity), brand);
  assert.deepEqual(parseBrand(setting, identity), brand);
  assert.deepEqual(parseBrand(setting), brand);
  // No silent fallback to the platform domain, and the two sources must agree.
  assert.throws(() => parseBrand(platform), /missing required key/);
  assert.throws(() => parseBrand(setting, identity.replace(brand.IDENTITY_DOMAIN, 'other.example')), /IDENTITY_DOMAIN/);
  for (const invalid of ['', 'BRAND_DOMAIN=example.test\n', identity + identity]) {
    assert.throws(() => parseBrand(platform, invalid));
  }
});

test('identity domain is a bare domain and never an environment name under the platform domain', () => {
  for (const domain of ['https://idp.example', 'idp.example/path', 'idp.example:443', 'localhost', 'alpha.example.test', 'login.example.test']) {
    assert.throws(() => parseBrand(platform, `IDENTITY_DOMAIN=${domain}\n`), domain);
  }
  // The identity product may share the platform domain.
  assert.equal(parseBrand(platform, `IDENTITY_DOMAIN=${brand.BRAND_DOMAIN}\n`).IDENTITY_DOMAIN, brand.BRAND_DOMAIN);
});

test('the site sign-in and gateway addresses use the identity domain, platform addresses keep the brand domain', () => {
  assert.equal(fillBrand('https://login.{{IDENTITY_DOMAIN}} https://api.{{IDENTITY_DOMAIN}} login.beta.{{IDENTITY_DOMAIN}} press.{{BRAND_DOMAIN}}', brand),
    'https://login.idp.example https://api.idp.example login.beta.idp.example press.example.test');
});

test('rejects malformed settings instead of falling back to a brand', () => {
  for (const invalid of [
    '', setting.replace('PRODUCT_NAME=', 'UNKNOWN='), setting + 'EXTRA=value\n',
    setting + 'PRODUCT_NAME=Other\n', setting.replace(brand.PRODUCT_NAME, ''),
    setting.replace(brand.PRODUCT_NAME, 'Bad\u0000name'), setting.replace('PRODUCT_NAME=', 'PRODUCT_NAME '),
    ...['https://example.test', 'example.test/path', 'example.test:443', '-example.test', 'example..test', 'localhost', '"example.test"'].map(domain => setting.replace(brand.BRAND_DOMAIN, domain)),
  ]) assert.throws(() => parseBrand(invalid));
});

test('fills exact placeholders once and preserves technical identifiers', () => {
  assert.equal(fillBrand('{{PRODUCT_NAME}}: https://login.{{IDENTITY_DOMAIN}} atonota_login {{UNKNOWN}}', brand),
    `${brand.PRODUCT_NAME}: https://login.idp.example atonota_login {{UNKNOWN}}`);
  assert.equal(fillBrand('{{PRODUCT_NAME}}', { ...brand, PRODUCT_NAME: '{{BRAND_DOMAIN}}' }), '{{BRAND_DOMAIN}}');
});

test('fills nested JSON data without changing ids, types or the input', () => {
  const input = [{ id: 'G-12', title: '{{PRODUCT_NAME}}', detail: { host: '{{BRAND_DOMAIN}}', count: 2, active: true, empty: null } }];
  const result = fillBrandData(input, brand);
  assert.deepEqual(result, [{ id: 'G-12', title: brand.PRODUCT_NAME, detail: { host: brand.BRAND_DOMAIN, count: 2, active: true, empty: null } }]);
  assert.equal(input[0].title, '{{PRODUCT_NAME}}');
});

test('Sätteri fills text, headings, links, inline code and highlighted code safely', async () => {
  const renderer = await satteri({ hastPlugins: [brandPlaceholders(brand)] }).createRenderer({
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] },
  });
  const source = [
    '## {{PRODUCT_NAME}}', '',
    '[{{PRODUCT_NAME}}](https://login.{{IDENTITY_DOMAIN}} "{{PRODUCT_NAME}}")', '',
    '`{{PRODUCT_NAME}}`', '',
    '```json', '{ "name": "{{PRODUCT_NAME}}", "host": "{{BRAND_DOMAIN}}", "api": "api.{{IDENTITY_DOMAIN}}" }', '```', '',
    '```mermaid', 'flowchart LR', 'A["{{PRODUCT_NAME}}"]', '```',
  ].join('\n');
  const result = await renderer.render(source);
  assert.doesNotMatch(result.code, /\{\{(?:PRODUCT_NAME|BRAND_DOMAIN|IDENTITY_DOMAIN)\}\}|%7B%7B/i);
  assert.match(result.code, /https:\/\/login\.idp\.example/);
  assert.match(result.code, /api\.idp\.example/);
  assert.match(result.code, /Örnek &amp; Güven &lt;Giriş&gt;/);
  // Angle brackets are valid inside a quoted HTML attribute. Text stays escaped.
  assert.doesNotMatch(result.code.replace(/title="[^"]*"/g, ''), /<Giriş>/);
  assert.equal(result.metadata.headings[0].text, brand.PRODUCT_NAME);
});

test('fills placeholders split across Shiki tokens without removing highlighting', async () => {
  const renderer = await satteri({ hastPlugins: [brandPlaceholders(brand)] }).createRenderer({ syntaxHighlight: { type: 'shiki' } });
  for (const [language, code, expected] of [
    ['js', 'const host = {{BRAND_DOMAIN}};', 'const host = example.test;'],
    ['sh', 'HOST={{BRAND_DOMAIN}}', 'HOST=example.test'],
    ['sh', 'ISSUER=https://login.{{IDENTITY_DOMAIN}}/realms/platform', 'ISSUER=https://login.idp.example/realms/platform'],
  ]) {
    const result = await renderer.render(`\`\`\`${language}\n${code}\n\`\`\``);
    assert.ok(result.code.includes('<span'), 'syntax highlighting remains');
    assert.equal(result.code.replace(/<[^>]*>/g, '').trim(), expected);
  }
});

test('site files no longer use the retired api.login address', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  let hits = '';
  try {
    hits = execFileSync('git', ['grep', '-n', 'api\\.login\\.', '--', '.', ':!backend'], { cwd: root, encoding: 'utf8' });
  } catch (error) {
    if (error.status !== 1) throw error; // 1 means no match.
  }
  assert.equal(hits, '');
});

test('G-158 and G-159 describe the identity addresses and keep their ids', () => {
  const requirements = JSON.parse(readFileSync(new URL('../src/data/requirements.json', import.meta.url), 'utf8'));
  const byId = Object.fromEntries(requirements.map(item => [item.id, item]));
  const g158 = JSON.stringify(byId['G-158']);
  for (const address of ['login.{{IDENTITY_DOMAIN}}', 'api.{{IDENTITY_DOMAIN}}', 'login.<ortam>.{{IDENTITY_DOMAIN}}', 'api.<ortam>.{{IDENTITY_DOMAIN}}']) {
    assert.ok(g158.includes(address), `G-158: ${address}`);
  }
  assert.ok(JSON.stringify(byId['G-159']).includes('login.{{IDENTITY_DOMAIN}}'), 'G-159 return address');
  assert.doesNotMatch(g158 + JSON.stringify(byId['G-159']), /login\.\{\{BRAND_DOMAIN\}\}/);
});
