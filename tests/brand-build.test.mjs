import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { readBrand } from '../src/lib/brand-file.mjs';

const brand = readBrand(new URL('../', import.meta.url));

test('yayında yalnız iki ürün, alt işler ve bağlı formlar vardır', () => {
  const paths = readdirSync('dist', { recursive: true }).filter(path => path.endsWith('.html')).sort();
  const products = JSON.parse(readFileSync('src/data/products.json', 'utf8'));
  const tasks = products.flatMap(p => p.stages.flatMap(s => s.tasks));
  const taskPages = tasks.map(t => 'tasks/' + t.id + '/index.html');
  assert.deepEqual(paths, ['corecore/index.html', 'idpass/index.html', 'index.html', ...taskPages].sort());
  const forms = readdirSync('dist/forms').sort();
  const sets = products.map(p => p.id + '-gorevler.json');
  assert.deepEqual(forms, [...tasks, ...products].map(item => item.id + '.json').concat(sets).sort());
  const testFiles = new Set();
  for (const product of products) {
    const form = JSON.parse(readFileSync('dist/forms/' + product.id + '.json','utf8'));
    assert.equal(form.data.task_type, 'epic');
    assert.ok(form.agent_instructions.completion.includes('Ürünün tamamı için PR açmayın.'));
    assert.equal(form.data.acceptance_criteria.length, form.data.sub_items.length * 2);
    const items = product.stages.flatMap(s => s.tasks);
    assert.deepEqual(form.data.sub_items, items.map(t => ({task:t.id + ' ' + t.title})));
    const bundle = JSON.parse(readFileSync('dist/forms/' + product.id + '-gorevler.json','utf8'));
    assert.deepEqual(bundle.map(f => f.data.local_id), items.map(t => t.id));
    assert.deepEqual(form.data.acceptance_criteria, bundle.flatMap(f => f.data.acceptance_criteria));
    assert.equal(form.data.current_state, product.context);
    assert.equal(form.data.expected_result, product.outcome);
    assert.equal(form.data.test_scenarios.length, items.length * 2);
    for (const {data, agent_instructions} of [form, ...bundle]) {
      for (const field of [
        'project','task_title','task_type','epic_definition','sub_items','priority','severity',
        'related_modules','planned_modules','related_doctypes','tags','persona','problem_statement',
        'user_stories','current_state','expected_result','risks','test_scenarios','related_files',
        'screenshots','dependencies','open_questions','examples','delivery',
      ]) assert.ok(Object.hasOwn(data, field), field);
      assert.equal(data.project, null);
      assert.deepEqual(data.dependencies, []);
      assert.deepEqual(data.open_questions, []);
      assert.ok(agent_instructions.open_questions.trim());
      for (const field of ['persona','problem_statement','user_stories','risks','test_scenarios','related_files']) {
        assert.ok(data[field].length && data[field].every(value => value.trim()), field);
      }
      assert.ok(data.current_state.trim() && data.expected_result.trim());
      assert.ok(data.examples.every(e => e.kind && e.title && e.input && e.expected_output));
    }
    for (const [index,task] of items.entries()) {
      const form = JSON.parse(readFileSync('dist/forms/' + task.id + '.json','utf8'));
      assert.deepEqual(bundle[index], form);
      const {data} = form;
      assert.ok(!testFiles.has(data.suggested_test_file));
      testFiles.add(data.suggested_test_file);
      assert.ok(data.suggested_test_file.endsWith(product.id === 'idpass' ? '.test.mjs' : task.repository.endsWith('-web') ? '.test.tsx' : '.py'));
      assert.deepEqual(data.test_scenarios, [task.test,task.counter]);
      assert.deepEqual(data.examples.map(e => e.expected_output), [task.accept,task.reject]);
      assert.deepEqual(data.acceptance_criteria.map(c => c.id), [task.id + '-A',task.id + '-B']);
      assert.equal(form.form_id, 'plane_icebox_task_form');
      assert.equal(form.form_version, '0.1.0');
      assert.deepEqual(form.target, {system:'plane',state:'icebox'});
      assert.equal(data.project, null);
      assert.equal(data.task_type, null);
      assert.equal(data.task_title, task.title);
      assert.deepEqual(data.implementation_steps, task.steps);
      assert.equal(data.delivery.method, 'pull_request');
      assert.equal(data.delivery.repository, task.repository);
      assert.ok(product.id === 'idpass' ? task.repository === 'atonota/idpass' : ['atonota/corecore','atonota/corecore-web'].includes(task.repository));
      if (['CC-11','CC-12','CC-16','CC-19'].includes(task.id)) assert.equal(task.repository,'atonota/corecore-web');
      assert.deepEqual(data.prerequisite_ids, task.depends);
      assert.deepEqual(data.acceptance_criteria.map(c => c.result), [task.accept,task.reject]);
      assert.equal(data.examples[1].input,task.counter);
      assert.deepEqual(data.out_of_scope,[task.exclude]);
      assert.ok(data.risks.length && data.persona.length && data.user_stories.length);
      const brief = readFileSync('dist/tasks/' + task.id + '/index.html', 'utf8');
      for (const text of [task.file, task.title, task.accept, task.reject, task.exclude, task.counter, ...task.steps]) {
        assert.ok(brief.includes(text), task.id + ' ' + text);
      }
      assert.deepEqual(data.dependencies, []);
      assert.ok(brief.includes(task.fixture));
      assert.ok(brief.includes(data.suggested_test_file));
      assert.equal(data.test_fixture, task.fixture);
      const scope = 'task/' + task.id.toLowerCase();
      assert.equal(data.delivery.source_branch, scope);
      assert.ok(brief.includes(scope));
      assert.ok(form.agent_instructions.completion.some(step => step.includes('ortak deneme verisi')));
      assert.ok(brief.includes('https://github.com/' + task.repository + (product.id === 'idpass' ? '' : '/blob/main/' + task.file)));
    }
  }
  for (const path of paths) {
    const html = readFileSync(join('dist', path), 'utf8');
    assert.doesNotMatch(html, /\{\{|AJA-\d|\bG-\d|SA-\d|(?:src|href)="\/(?!frappesetup\/)/);
    if (path.startsWith('idpass/')) assert.ok(html.includes('login.' + brand.IDENTITY_DOMAIN));
    if (path.startsWith('corecore/')) assert.ok(html.includes(brand.BRAND_DOMAIN));
  }
});
