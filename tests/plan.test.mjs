import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const products = JSON.parse(read('src/data/products.json'));
const stages = ['poc','mvp','post-mvp','scale','enterprise'];

test('yalnız iki ürün ve tek görev kaynağı bulunur', () => {
  assert.deepEqual(products.map(product => product.id), ['corecore','idpass']);
  assert.deepEqual(readdirSync('src/data').sort(), ['plan.ts','products.json']);
  assert.deepEqual(readdirSync('src/pages').sort(), ['[product].astro','forms','index.astro']);
  for (const path of ['src/content/docs','apps','Propr_setup']) {
    assert.equal(existsSync(path), false, path);
  }
});

for (const product of products) {
  test(product.id + ' tek görevdir ve beş aşaması vardır', () => {
    assert.deepEqual(Object.keys(product).sort(), ['id', 'stages', 'summary']);
    assert.ok(product.summary.trim());
    assert.deepEqual(product.stages.map(s => s.id), stages);
    for (const stage of product.stages) {
      assert.deepEqual(Object.keys(stage).sort(), ['accept','goal','id','reject','steps','title']);
      for (const value of [stage.title, stage.goal, stage.accept, stage.reject, ...stage.steps]) {
        assert.ok(value.trim());
      }
      assert.ok(stage.steps.length >= 2 && stage.steps.length <= 4);
      assert.notEqual(stage.accept, stage.reject);
      assert.doesNotMatch(JSON.stringify(stage), /(?:CC|ID|AJA|G|SA)-\d|ProPR|AGENTS\.md|CI\/CD|commit|pull request|\bPR\b|ajan talimat|Plane|\bHRMS\b/i);
    }
  });
}

test('ilk sürümde yerel giriş vardır, ücret ve ortak giriş sonraki aşamadadır', () => {
  const [core, login] = products;
  const initial = JSON.stringify(core.stages.slice(0, 2));
  assert.match(initial, /Frappe hesab/);
  assert.doesNotMatch(initial, /idpass|keycloak|ödeme|yapay zekâ/i);
  assert.match(JSON.stringify(core.stages[2]), /idpass/);
  assert.match(JSON.stringify(core.stages[2]), /ödeme/i);
  assert.match(JSON.stringify(login.stages[0]), /Keycloak/);
  assert.match(JSON.stringify(login.stages[1]), /kurtarma/);
});

test('etkileşimler ortak hareket ayarını kullanır', () => {
  const files = readdirSync('src', { recursive: true });
  assert.deepEqual(files.filter(file => file.endsWith('.css')), ['styles/global.css']);
  for (const file of files.filter(file => file.endsWith('.astro'))) {
    assert.doesNotMatch(read('src/' + file), /<style\b|\sstyle\s*=|\.animate\(/i, file);
  }
  const css = read('src/styles/global.css');
  assert.match(css, /--ease: cubic-bezier\(\.65, 0, \.35, 1\)/);
  assert.doesNotMatch(css, /box-shadow:|border-(?:left|right|top|bottom):|animation:|transition-(?:duration|timing-function):/);
  const transitions = [...css.matchAll(/transition: ([^;]+);/g)];
  assert.ok(transitions.length > 0);
  for (const [, properties] of transitions) {
    for (const value of properties.split(',')) assert.match(value, /^\s*[\w-]+ var\(--motion\)$/);
  }
});
