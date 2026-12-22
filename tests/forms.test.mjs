import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const products = JSON.parse(readFileSync('src/data/products.json', 'utf8'));
const ids = new Set();
for (const product of products) {
  test(product.id + ' küçük ve sıralı işler', () => {
    assert.ok(product.rules.length >= 2);
    for (const stage of product.stages) {
      for (const task of stage.tasks) {
        assert.match(task.id, product.id === 'idpass' ? /^ID-\d{2}$/ : /^CC-\d{2}$/);
        assert.ok(!ids.has(task.id));
        assert.ok(task.steps.length <= 4);
        for (const key of ['title','persona','problem','story','setup','exclude','risk','file','test','counter','reject','accept']) {
          assert.ok(task[key]?.trim(), task.id + ' ' + key);
        }
        assert.ok(task.depends.every(dep => ids.has(dep) || (product.id === 'corecore' && dep.startsWith('ID-'))));
        ids.add(task.id);
      }
    }
  });
}

test('görevlerin bütün bağımlılıkları çözülür', () => {
  const seen = new Set();
  const all = new Map(products.flatMap(p => p.stages.flatMap(s => s.tasks.map(t => [t.id,t]))));
  function visit(id, path) {
    assert.ok(all.has(id), id);
    assert.ok(!path.includes(id), 'döngü ' + id);
    if (seen.has(id)) return;
    for (const dep of all.get(id).depends) visit(dep, [...path, id]);
    seen.add(id);
  }
  for (const id of all.keys()) visit(id, []);
  assert.equal(seen.size, ids.size);
});
