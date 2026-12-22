import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { readBrand } from '../src/lib/brand-file.mjs';

const brand = readBrand(new URL('../', import.meta.url));

test('yayında yalnız ana sayfa ve iki ürün sayfası yer alır', () => {
  const paths = readdirSync('dist', { recursive: true }).filter(path => path.endsWith('.html')).sort();
  assert.deepEqual(paths, ['corecore/index.html', 'idpass/index.html', 'index.html']);
  for (const path of paths) {
    const html = readFileSync(join('dist', path), 'utf8');
    assert.doesNotMatch(html, /\{\{|AJA-\d|\bG-\d|SA-\d|(?:src|href)="\/(?!frappesetup\/)/);
    if (path.startsWith('idpass/')) assert.ok(html.includes('login.' + brand.IDENTITY_DOMAIN));
    if (path.startsWith('corecore/')) assert.ok(html.includes(brand.BRAND_DOMAIN));
  }
});
