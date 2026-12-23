import {execFileSync} from 'node:child_process';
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
    assert.equal(form.target.action,'index');
    assert.equal(form.form_id,'product_index');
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
      assert.equal(data.project, 'atonota/' + product.id);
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
      if (product.id === 'idpass' && task.file.endsWith('.py')) {
        const folder = task.file.slice(0, task.file.lastIndexOf('/'));
        assert.equal(data.suggested_test_file, folder + '/tests/test_id_' + task.id.slice(3) + '.py');
        assert.equal(data.verification_command, 'python3 -m pytest -q ' + data.suggested_test_file);
      } else {
        assert.ok(data.suggested_test_file.endsWith(product.id === 'idpass' || task.output?.endsWith('.js') ? '.test.mjs' : '.py'));
      }
      assert.deepEqual(data.test_scenarios, [task.test,task.counter]);
      assert.deepEqual(data.examples.map(e => e.expected_output), [task.accept,task.reject]);
      assert.deepEqual(data.acceptance_criteria.map(c => c.id), [task.id + '-A',task.id + '-B']);
      assert.equal(form.form_id, 'product_implementation');
      assert.equal(form.form_version, '1.0.0');
      assert.deepEqual(form.target, {system:'github',repository:task.repository,action:'implement'});
      assert.equal(data.project, 'atonota/' + product.id);
      assert.equal(data.task_type, 'implementation');
      assert.equal(data.task_title, task.title);
      assert.deepEqual(data.implementation_steps, task.steps);
      assert.equal(data.delivery.method, 'pull_request');
      assert.equal(data.delivery.repository, task.repository);
      assert.ok(product.id === 'idpass' ? task.repository === 'atonota/idpass' : task.repository === 'atonota/corecore');
      assert.deepEqual(data.prerequisite_ids, task.depends);
      assert.deepEqual(data.acceptance_criteria.map(c => c.result), [task.accept,task.reject]);
      assert.ok(task.counter.includes(data.examples[1].input));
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
      const scope = 'feat/' + task.id.toLowerCase();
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

test('Plane formları aynı iki ürünü ve bağımsız geliştirme adımlarını taşır', () => {
  const products = JSON.parse(readFileSync('src/data/products.json','utf8'));
  const ids = products.flatMap(p => [p.id, ...p.stages.flatMap(s => s.tasks.map(t => t.id))]);
  assert.deepEqual(readdirSync('dist/plane').sort(),ids.map(id => id+'.json').sort());
  const branches = new Set();
  for (const id of ids) {
    const load = dir => JSON.parse(readFileSync('dist/'+dir+'/'+id+'.json','utf8'));
    const form = load('plane');
    assert.equal(form.form_id,'plane_icebox_task_form');
    assert.equal(form.form_version,'0.1.0');
    assert.deepEqual(form.target,{system:'plane',state:'icebox'});
    const {data} = load('forms');
    const epic = data.task_type === 'epic';
    assert.deepEqual(form.data,{...data,project:null,task_type:epic ? 'epic' : null});
    const page = readFileSync('dist/'+(epic ? '' : 'tasks/')+id+'/index.html','utf8');
    assert.ok(page.includes('/plane/'+id+'.json'), id);
    if (epic) continue;
    assert.deepEqual(data.sub_items, []);
    assert.equal(data.delivery.branch, 'main');
    const steps = form.agent_instructions.completion;
    assert.deepEqual(steps, load('forms').agent_instructions.completion);
    assert.ok(steps.some(step => step.includes('origin/main')), id);
    assert.ok(steps.some(step => step.includes('git diff --name-only origin/main...HEAD')), id);
    assert.ok(!branches.has(data.delivery.source_branch));
    branches.add(data.delivery.source_branch);
    const testName = data.suggested_test_file.split('/').pop();
    assert.ok(data.verification_command.includes(testName.replace(/\.py$/, '')), id);
    assert.ok(page.includes(data.verification_command));
    assert.notEqual(data.acceptance_criteria[0].condition,data.acceptance_criteria[1].condition);
    assert.deepEqual(data.examples.map(e => e.input), data.acceptance_criteria.map(c => c.condition));
  }
});

test('Aynı turda hiçbir dosyaya iki iş yazmaz', () => {
  const plan = JSON.parse(readFileSync('dist/plan.json','utf8'));
  const tasks = new Set();
  for (const group of plan.groups) {
    const claimed = new Set();
    for (const id of group) {
      const form = JSON.parse(readFileSync('dist/forms/' + id + '.json','utf8'));
      const {execution, identity_level} = form.data;
      assert.ok(identity_level.proof && identity_level.test && identity_level.items.length);
      assert.ok(!tasks.has(id));
      tasks.add(id);
      assert.equal(plan.groups[execution.round - 1], group);
      for (const file of execution.paths) {
        const key = form.data.project + '/' + file;
        assert.ok(!claimed.has(key), key);
        claimed.add(key);
      }
    }
  }
  assert.equal(tasks.size, plan.count);
  assert.equal(plan.identity_levels.length, 5);
});

test('Gerçek değişikliklerde ortak dosya kullanan işler ayrı turlara gider', () => {
  const { execution, identity_levels } = JSON.parse(readFileSync('dist/plan.json','utf8'));
  for (const [id, paths] of Object.entries({
    'ID-29':['headless.mjs','keycloak.json'],
    'ID-03':['tests/id-46.test.mjs'],
    'ID-05':['headless.mjs','keycloak.json','tests/id-46.test.mjs'],
    'ID-40':['theme/login/messages/messages_tr.properties','theme/login/messages/messages_en.properties']
  })) {
    for (const path of paths) assert.ok(execution[id].paths.includes(path), id + ' ' + path);
  }
  for (const [a,b] of [['CC-04','CC-05'],['CC-03','CC-06'],['CC-68','CC-78'],['ID-03','ID-40']]) {
    assert.notEqual(execution[a].round, execution[b].round);
  }
  const products = JSON.parse(readFileSync('src/data/products.json','utf8'));
  for (const [index, stage] of products[1].stages.entries()) {
    const level = identity_levels[index];
    assert.equal(level.phase, stage.id);
    for (const id of level.items) assert.ok(stage.tasks.some(t => t.id === id), id);
  }
});

test('Ek dosyayı kullanan işi atlar. Başka dosyada devam eder.', () => {
  const run = (...args) => JSON.parse(execFileSync(process.execPath,['scripts/sira.mjs', ...args], {stdio:'pipe'}));
  const ready = run('--active=CC-04','--done=ID-01','--file=CC-04:dev/bootstrap.py');
  for (const id of ['CC-01','CC-04','CC-05','ID-01']) assert.ok(!ready.includes(id));
  assert.ok(ready.includes('ID-02'));
  assert.throws(() => run('--active=CC-04','--active=CC-05'), /aynı dosyayı/);
  assert.throws(() => run('--active=CC-999'), /Bilinmeyen/);
  assert.throws(() => run('--active=CC-01','--file=CC-01:..\/a'), /Depoya/);
});
