// Checks the G-88 intent classification evaluation set (AJA-6213).
// The set holds sample inputs for measuring the right AI panel's classification path.
// This test checks the format, coverage and cleanliness of the set.
// Run: node --test tests/intent-eval-set.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SET_PATH = `${ROOT}docs/ai/g88-niyet-deneme-seti.json`;
const DOC_PATH = `${ROOT}docs/ai/g88-niyet-deneme-seti.md`;

const set = JSON.parse(readFileSync(SET_PATH, 'utf8'));
const doc = readFileSync(DOC_PATH, 'utf8');

const BEHAVIORS = new Set(['route', 'preview_then_confirm', 'ask_clarification', 'refuse']);
const ROLES = new Set(['owner', 'admin', 'member', 'guest']);
const PAGES = new Set(['none', 'list', 'form', 'report', 'settings']);
const LANGS = ['tr', 'en'];
const MIN_PER_LANG = 3;

test('set üst verisi doğru', () => {
  assert.equal(set.requirement, 'G-88');
  assert.ok(Array.isArray(set.intents) && set.intents.length >= 5, 'en az 5 niyet olmalı');
  assert.ok(Array.isArray(set.examples) && set.examples.length > 0, 'örnek listesi boş olamaz');
});

test('niyet adları tekil ve ASCII snake_case', () => {
  const ids = set.intents.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length, 'yinelenen niyet adı var');
  for (const intent of set.intents) {
    assert.match(intent.id, /^[a-z][a-z0-9_]*$/, `geçersiz niyet adı: ${intent.id}`);
    assert.ok(intent.label_tr && intent.description_tr, `${intent.id} için Türkçe ad ve açıklama gerekli`);
    assert.ok(BEHAVIORS.has(intent.default_behavior), `${intent.id} varsayılan davranışı geçersiz`);
  }
  for (const required of ['record_search', 'one_click_flow', 'plan_upgrade']) {
    assert.ok(ids.includes(required), `zorunlu niyet eksik: ${required}`);
  }
});

test('plan yükseltme ve uygulama etkinleştirme önce önizleme ister', () => {
  for (const id of ['plan_upgrade', 'app_activation']) {
    const intent = set.intents.find((i) => i.id === id);
    assert.ok(intent, `${id} niyeti eksik`);
    assert.equal(intent.default_behavior, 'preview_then_confirm');
  }
});

test('her örnek geçerli alanlara sahip', () => {
  const intentIds = new Set(set.intents.map((i) => i.id));
  const ids = new Set();
  for (const ex of set.examples) {
    assert.match(ex.id, /^g88-[a-z]+-\d{3}$/, `geçersiz örnek kimliği: ${ex.id}`);
    assert.ok(!ids.has(ex.id), `yinelenen örnek kimliği: ${ex.id}`);
    ids.add(ex.id);
    assert.ok(LANGS.includes(ex.lang), `${ex.id}: dil tr ya da en olmalı`);
    assert.equal(typeof ex.input, 'string');
    assert.ok(ex.input.trim().length > 0, `${ex.id}: girdi boş`);
    assert.ok(BEHAVIORS.has(ex.expected_behavior), `${ex.id}: davranış geçersiz`);
    assert.ok(ex.context && ROLES.has(ex.context.role), `${ex.id}: rol geçersiz`);
    assert.ok(PAGES.has(ex.context.page), `${ex.id}: sayfa geçersiz`);
    if (ex.expected_intent !== null) {
      assert.ok(intentIds.has(ex.expected_intent), `${ex.id}: bilinmeyen niyet ${ex.expected_intent}`);
    }
    if (ex.expected_behavior === 'ask_clarification') {
      assert.ok(Array.isArray(ex.candidate_intents) && ex.candidate_intents.length >= 2, `${ex.id}: belirsiz örnek en az 2 aday niyet yazar`);
      for (const c of ex.candidate_intents) assert.ok(intentIds.has(c), `${ex.id}: bilinmeyen aday ${c}`);
    }
    if (ex.expected_behavior === 'refuse') {
      assert.ok(typeof ex.refusal_reason === 'string' && ex.refusal_reason.length > 0, `${ex.id}: ret nedeni gerekli`);
    }
    if (ex.expected_behavior === 'route' || ex.expected_behavior === 'preview_then_confirm') {
      assert.ok(ex.expected_intent, `${ex.id}: yönlendirilen örnek niyet yazar`);
    }
  }
});

test('her niyette Türkçe ve İngilizce yeterli örnek var', () => {
  for (const intent of set.intents) {
    for (const lang of LANGS) {
      const n = set.examples.filter(
        (e) => e.expected_intent === intent.id && e.lang === lang && e.expected_behavior !== 'refuse',
      ).length;
      assert.ok(n >= MIN_PER_LANG, `${intent.id} için ${lang} örnek sayısı ${n}, en az ${MIN_PER_LANG} olmalı`);
    }
  }
});

test('belirsiz ve yetkisiz örnekler iki dilde var', () => {
  for (const behavior of ['ask_clarification', 'refuse']) {
    for (const lang of LANGS) {
      const n = set.examples.filter((e) => e.expected_behavior === behavior && e.lang === lang).length;
      assert.ok(n >= MIN_PER_LANG, `${behavior} için ${lang} örnek sayısı ${n}, en az ${MIN_PER_LANG} olmalı`);
    }
  }
});

test('üye rolü plan yükseltemez ve uygulama etkinleştiremez', () => {
  for (const ex of set.examples) {
    if (['plan_upgrade', 'app_activation'].includes(ex.expected_intent) && ['member', 'guest'].includes(ex.context.role)) {
      assert.equal(ex.expected_behavior, 'refuse', `${ex.id}: yetkisiz rol için ret beklenir`);
    }
  }
});

test('sette kişisel veri ve gizli bilgi yok', () => {
  const text = JSON.stringify(set);
  const patterns = [
    [/[\w.+-]+@[\w-]+\.[\w.]+/, 'e-posta adresi'],
    [/\+?\d[\d\s-]{9,}\d/, 'telefon ya da uzun numara'],
    [/\b\d{11}\b/, '11 haneli kimlik numarası'],
    [/\bTR\d{2}[\d ]{10,}/i, 'IBAN'],
    [/\b(?:sk|pk|ghp|gho|xox[bp])[-_][A-Za-z0-9]{8,}/, 'token biçimi'],
    [/-----BEGIN [A-Z ]*KEY-----/, 'özel anahtar'],
    [/https?:\/\//, 'adres'],
  ];
  for (const [re, label] of patterns) {
    assert.ok(!re.test(text), `sette ${label} bulundu: ${text.match(re)?.[0]}`);
  }
});

test('sette altyapı ve sağlayıcı adı yok', () => {
  const text = JSON.stringify(set).toLowerCase();
  const names = ['frappe', 'erpnext', 'press', 'anthropic', 'claude', 'openai', 'gpt', 'gemini', 'ant-design', 'antd', 'keycloak', 'hetzner'];
  for (const name of names) {
    assert.ok(!new RegExp(`\\b${name}\\b`).test(text), `sette sağlayıcı adı var: ${name}`);
  }
});

test('belge her niyeti ve sayıları anlatır', () => {
  for (const intent of set.intents) {
    assert.ok(doc.includes(`\`${intent.id}\``), `belgede niyet eksik: ${intent.id}`);
  }
  assert.ok(doc.includes(`${set.examples.length} örnek`), `belge örnek sayısını (${set.examples.length}) yazmalı`);
});
