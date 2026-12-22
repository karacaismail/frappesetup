import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { parseBrand, fillBrand, fillBrandData } from '../src/lib/brand.mjs';
import { readBrand } from '../src/lib/brand-file.mjs';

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
