// Marka ayarı kopya kapısının testi (AJA-5308). Test ağa çıkmaz; kaynak sahte fetch ile verilir.
// Çalıştırma: node --test tests/brand-copy-gate.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compareBrand, SOURCE_URL, COPY_PATH } from '../scripts/brand-copy-gate.mjs';

const copy = (text) => {
  const path = join(mkdtempSync(join(tmpdir(), 'brand-copy-')), 'brand.env');
  writeFileSync(path, text);
  return path;
};
const answer = (body, status = 200) => async () => new Response(body, { status });

test('kaynak metafrappe/backend main dalındaki brand.env dosyasıdır', () => {
  assert.equal(SOURCE_URL, 'https://raw.githubusercontent.com/metafrappe/backend/main/brand.env');
  assert.match(COPY_PATH, /[/\\]brand\.env$/);
});

test('aynı baytlar geçer', async () => {
  const result = await compareBrand({ copyPath: copy('A=1\n'), fetchImpl: answer('A=1\n') });
  assert.deepEqual(result, { ok: true, problems: [] });
});

test('tek bayt farkı düşer ve güncelleme komutunu yazar', async () => {
  const result = await compareBrand({ copyPath: copy('A=1\n'), fetchImpl: answer('A=1') });
  assert.equal(result.ok, false);
  assert.match(result.problems.join('\n'), /curl -fsSL/);
});

test('HTTP hatası "aynı" sayılmaz', async () => {
  const result = await compareBrand({ copyPath: copy('A=1\n'), fetchImpl: answer('yok', 404) });
  assert.equal(result.ok, false);
  assert.match(result.problems[0], /HTTP 404/);
});

test('ağ hatası "aynı" sayılmaz', async () => {
  const fetchImpl = async () => { throw new Error('ağ yok'); };
  const result = await compareBrand({ copyPath: copy('A=1\n'), fetchImpl });
  assert.equal(result.ok, false);
  assert.match(result.problems[0], /ağ yok/);
});

test('kopya yoksa düşer', async () => {
  const result = await compareBrand({ copyPath: join(tmpdir(), 'yok', 'brand.env'), fetchImpl: answer('A=1\n') });
  assert.equal(result.ok, false);
  assert.match(result.problems[0], /Kopya okunamadı/);
});
