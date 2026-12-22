import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { readBrand } from '../src/lib/brand-file.mjs';

const brand = readBrand(new URL('../', import.meta.url));

test('yayında yalnız ana sayfa, iki ürün görevi ve bunların verileri bulunur', () => {
  const paths = readdirSync('dist', { recursive: true }).filter(path => path.endsWith('.html')).sort();
  const products = JSON.parse(readFileSync('src/data/products.json', 'utf8'));
  assert.deepEqual(paths, ['corecore/index.html', 'idpass/index.html', 'index.html']);
  assert.deepEqual(readdirSync('dist/forms').sort(), ['corecore.json', 'idpass.json']);
  const home = readFileSync('dist/index.html', 'utf8');
  for (const product of products) {
    const data = JSON.parse(readFileSync('dist/forms/' + product.id + '.json', 'utf8'));
    assert.deepEqual(data, product);
    const page = readFileSync('dist/' + product.id + '/index.html', 'utf8');
    for (const stage of product.stages) {
      assert.ok(home.includes('/' + product.id + '/#' + stage.id));
      assert.ok(page.includes('id="' + stage.id + '"'));
      for (const text of [stage.title, stage.goal, ...stage.steps, stage.accept, stage.reject]) {
        assert.ok(page.includes(text), text);
      }
    }
  }
  for (const path of paths) {
    const html = readFileSync(join('dist', path), 'utf8');
    assert.doesNotMatch(html, /\{\{|tasks\/|(?:CC|ID|AJA)-\d|\bG-\d|SA-\d|(?:src|href)="\/(?!frappesetup\/)/);
    if (path.startsWith('idpass/')) assert.ok(html.includes('login.' + brand.IDENTITY_DOMAIN));
    if (path.startsWith('corecore/')) assert.ok(html.includes(brand.BRAND_DOMAIN));
  }
});
