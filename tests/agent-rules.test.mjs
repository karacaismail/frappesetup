import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = name => readFileSync(new URL('../'+name, import.meta.url),'utf8');
const FAST_SCRIPT = 'test:e2e:hizli';

test('kılavuzlar aynı iki ürün deposunu gösterir', () => {
  const guide = read('AGENTS.md');
  assert.equal(guide,read('CLAUDE.md'));
  for (const expected of ['atonota/corecore','atonota/idpass','Görev metnini değiştirerek ürün işi kapatmayın.',
    'Kilidi atlatmayın.', 'Veri birimlerini silmeyin.', 'yalnız kendi açtığınız ortamı kapatın',
    'npm run test:e2e:hizli','npm run test:e2e','gerekçeyi kaydedin']) assert.ok(guide.includes(expected), expected);
  assert.doesNotMatch(guide,/AJA-\d|astro dev stop|ProPR|Paperclip|Temporal/i);
});

test('yerel tarayıcı testlerinde ortak kilit ve işçi sınırı korunur', () => {
  const {scripts} = JSON.parse(read('package.json'));
  assert.match(scripts['test:e2e'], /^scripts\/agir-test playwright test$/);
  const shell = read('scripts/agir-test');
  assert.doesNotMatch(shell, /PAPERCLIP|TEMPORAL|PROPR|komut=\$\*/i);
  assert.ok(shell.includes('pid=') && shell.includes('basladi='));
  for (const term of ['for yer in yer-1 yer-2;', '/usr/bin/lockf','-k -s -t 0',
    'Test sırası bekleniyor','AGIR_TEST_YER','GITHUB_ACTIONS','id -un','frappesetup-test-kilidi']) {
    assert.ok(shell.includes(term),term);
  }
  const config = read('playwright.config.ts');
  assert.ok(config.includes('!CI_KOSUSU && !process.env.AGIR_TEST_YER'));
  assert.ok(config.includes('workers: CI_KOSUSU ? undefined : 4'));
});

test('fast Playwright script: one project, 320 px only, through the heavy-test lock', () => {
  const { scripts } = JSON.parse(read('package.json'));
  const cmd = scripts[FAST_SCRIPT];
  assert.ok(cmd, `package.json içinde ${FAST_SCRIPT} yok`);
  assert.match(cmd, /^scripts\/agir-test playwright test /, 'komut ağır test kilidinden geçmiyor');
  assert.equal((cmd.match(/--project[= ]/g) || []).length, 1, 'tek proje seçilmeli');
  assert.match(cmd, /--project[= ]chromium\b/);
  assert.match(cmd, /--grep[= ]\S*320/, 'yalnız 320 px testleri seçilmeli');
});
