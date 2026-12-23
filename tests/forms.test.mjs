import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const products = JSON.parse(readFileSync('src/data/products.json', 'utf8'));
const ids = new Set();
for (const product of products) {
  test(product.id + ' bağımsız küçük işler', () => {
    assert.ok(product.rules.length >= 2);
    const outcomes = new Set();
    for (const stage of product.stages) {
      for (const task of stage.tasks) {
        assert.match(task.id, product.id === 'idpass' ? /^ID-\d{2,3}$/ : /^CC-\d{2,3}$/);
        assert.ok(!ids.has(task.id));
        assert.deepEqual(task.depends, [], task.id + ' bekleyen iş olmamalı');
        assert.ok(task.fixture?.length > 15, task.id);
        assert.ok(task.steps.length <= 4);
        for (const key of ['title','persona','problem','story','setup','exclude','risk','file','test','counter','reject','accept']) {
          assert.ok(task[key]?.trim(), task.id + ' ' + key);
        }
        assert.doesNotMatch(JSON.stringify(task).replace(task.id, ''), /(?:CC|ID)-\d{2,3}/);
        assert.ok(!outcomes.has(task.accept), task.id);
        outcomes.add(task.accept);
        assert.notEqual(task.accept, task.reject);
        assert.notEqual(task.test, task.counter);
        assert.doesNotMatch(task.title, /ajan|görev panosu|teslim koşulu|denetim kapısı|dal aç|rapor yaz/i);
        assert.ok(task.area);
        if (product.id === 'idpass') {
          assert.equal(task.repository, 'atonota/idpass');
          assert.doesNotMatch(JSON.stringify(task), /corecore|platform_core|press_tr/i);
          if (/frappe/i.test(JSON.stringify(task))) {
            assert.equal(task.area, 'Frappe bağlantısı');
            if (task.file !== 'frappe.mjs') {
              assert.match(task.file, /^(?:control|sdk\/frappe)\/(?:[a-z_]+\/)*[a-z_]+\.py$/);
            }
          }
        } else {
          assert.equal(task.repository, 'atonota/corecore');
          assert.doesNotMatch(task.file, /hrms|\/hr\/|ecommerce|\/crm\//);
        }
        assert.ok(!task.file.startsWith('src/'));
        ids.add(task.id);
      }
    }
  });
}

test('her işin ayrı bir deneme girdisi vardır', () => {
  const fixtures = products.flatMap(p => p.stages.flatMap(s => s.tasks.map(t => t.fixture)));
  assert.equal(new Set(fixtures).size, ids.size);
});

test('Bölge yönetimi beş aşamada kullanıcıdan sunucuya gider', () => {
  for (const stage of products[0].stages) {
    assert.ok(stage.tasks.some(t => t.area === 'Bölge yönetimi'), stage.id);
  }
  const flow = products[0].stages.flatMap(s => s.tasks).filter(t => t.area === 'Bölge yönetimi');
  for (const term of ['klavye','fare','cldr','geri al','taslak','yürürlük','yetki','önizleme','şirket','kaynak']) {
    assert.ok(JSON.stringify(flow).toLocaleLowerCase('tr').includes(term), term);
  }
});
