import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const products = JSON.parse(read('src/data/products.json'));
const stages = ['poc','mvp','post-mvp','scale','enterprise'];

test('yalnız iki ürün ve tek görev kaynağı bulunur', () => {
  assert.deepEqual(products.map(product => product.id), ['corecore','idpass']);
  assert.deepEqual(readdirSync('src/data').sort(), ['forms.ts','plan.ts','products.json']);
  assert.deepEqual(readdirSync('src/pages').sort(), ['[product].astro','forms','index.astro','plan.json.ts','plane','tasks']);
  for (const path of ['src/content/docs','apps','Propr_setup']) {
    assert.equal(existsSync(path), false, path);
  }
});

for (const product of products) {
  test(product.id + ' aşamalarında uygulama ve kabul ölçütü bulunur', () => {
    assert.deepEqual(product.stages.map(s => s.id), stages);
    const titles = new Set();
    for (const stage of product.stages) {
      assert.ok(stage.goal.trim() && stage.title.trim());
      assert.ok(stage.tasks.length);
      for (const task of stage.tasks) {
        assert.ok(task.title.trim() && !titles.has(task.title), task.title);
        titles.add(task.title);
        assert.ok(task.steps.length >= 2);
        for (const step of task.steps) {
          assert.match(step, /\.$/);
          assert.ok(step.split(/\s+/).length <= 10, step);
        }
        assert.ok(task.accept.trim() && task.accept !== task.title);
        assert.doesNotMatch(JSON.stringify(task), /AJA-\d|\b(?:G|SA)-\d|ProPR|AGENTS\.md|CI\/CD|commit|pull request|\bHRMS\b/i);
      }
    }
  });
}

test('ilk denemede modül, alan zekâsı ve bağımsız kimlik vardır', () => {
  const [core, login] = products;
  const initial = JSON.stringify(core.stages[0]);
  for (const area of ['Modül sözleşmesi','Alan zekâsı','Üretken arayüz','Türkiye ve dil']) {
    assert.ok(initial.includes(area), area);
  }
  assert.match(core.rules.join(' '), /modüler monolit/i);
  assert.match(core.rules.join(' '), /OOP/);
  assert.match(JSON.stringify(core.stages[2]), /ödeme/i);
  assert.match(JSON.stringify(login.stages[0]), /Bağımsız arayüz/);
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

test('ilk giriş idpass kullanır ve yerelleştirme dört başlığı kapsar', () => {
  const [core, identity] = products;
  assert.ok(core.stages[0].tasks.some(t => t.title.includes('idpass')));
  assert.ok(identity.stages[0].tasks.some(t => t.file === 'frappe.mjs'));
  for (const area of ['Küreselleştirme','Uluslararasılaştırma','Yerelleştirme','Çeviri']) {
    assert.ok(core.stages.some(s => s.tasks.some(t => t.area === area)), area);
  }
});
