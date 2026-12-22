import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const products = JSON.parse(readFileSync('src/data/products.json', 'utf8'));
const ids = new Set();
for (const product of products) {
  test(product.id + ' bağımsız küçük işler', () => {
    assert.ok(product.rules.length >= 2);
    for (const stage of product.stages) {
      for (const task of stage.tasks) {
        assert.match(task.id, product.id === 'idpass' ? /^ID-\d{2}$/ : /^CC-\d{2}$/);
        assert.ok(!ids.has(task.id));
        assert.deepEqual(task.depends, [], task.id + ' bekleyen iş olmamalı');
        assert.ok(task.fixture?.length > 15, task.id);
        assert.ok(task.steps.length <= 4);
        for (const key of ['title','persona','problem','story','setup','exclude','risk','file','test','counter','reject','accept']) {
          assert.ok(task[key]?.trim(), task.id + ' ' + key);
        }
        assert.doesNotMatch(JSON.stringify(task).replace(task.id, ''), /(?:CC|ID)-\d{2}/);
        ids.add(task.id);
      }
    }
  });
}

test('her işin ayrı bir deneme girdisi vardır', () => {
  const fixtures = products.flatMap(p => p.stages.flatMap(s => s.tasks.map(t => t.fixture)));
  assert.equal(new Set(fixtures).size, ids.size);
});
