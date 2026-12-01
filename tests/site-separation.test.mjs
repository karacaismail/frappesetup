// Site derlemesi ve testleri backend kodunu okumaz (AJA-5308, plan AJA-1519 İş 7).
// Backend kodu metafrappe/backend deposundadır. press-ai paketi orada tools/press-ai klasöründedir.
// Bu test site kodunda bu iki klasöre giden yol arar. Yol bulunursa test düşer.
// CI ayrıca iki klasörü siler ve siteyi öyle derleyip test eder (.github/workflows).
// Çalıştırma: node --test tests/site-separation.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
// Arama kalıpları parçalardan kurulur. Böylece bu dosya kendi kalıbına takılmaz.
const BACKEND = ['back', 'end/'].join('');
const PRESS_AI = ['packages', 'press-ai'].join('/');
// Yeni deponun adı yol değildir. Örnek: "metafrappe/backend:apps/x.py" ya da GitHub adresi.
const REPO_NAME = new RegExp(`metafrappe/${BACKEND.slice(0, -1)}\\b`, 'g');
const PATTERN = new RegExp(`(?<![\\w.-])(?:${BACKEND}|${PRESS_AI})`);

// Site kodu: derleme ayarları, kaynak, betikler, testler ve CI.
const ROOT_FILES = ['astro.config.mjs', 'package.json', 'playwright.config.ts', 'tsconfig.json', 'postcss.config.cjs'];
const DIRS = ['src/', 'scripts/', 'tests/', '.github/'];
const CODE = new Set(['.mjs', '.js', '.cjs', '.ts', '.tsx', '.astro', '.py', '.yml', '.yaml', '.sh', '']);
// Yolu yazan ama klasörü okumayan satırlar. Her satırın nedeni yazılıdır. Satır kalkarsa test düşer.
const ALLOWED = [
  { file: '.github/workflows/ci.yml', line: 'run: rm -rf backend packages/press-ai', reason: 'CI klasörleri siler ve siteyi onlarsız dener.' },
  { file: '.github/workflows/deploy.yml', line: 'run: rm -rf backend packages/press-ai', reason: 'CI klasörleri siler ve siteyi onlarsız dener.' },
  { file: 'tests/consistency.spec.ts', line: "expect(evidencePathProblems('X', 'backend/apps/a/test_x.py')).toHaveLength(1);", reason: 'Test eski yolun reddedildiğini dener.' },
  { file: 'tests/consistency.spec.ts', line: "expect.soft(board.update.note).toContain('backend/brand.env');", reason: 'Geçmiş not o günkü yolu yazar.' },
  { file: 'tests/consistency.spec.ts', line: "expect.soft(board.update.note).toContain('backend/brand-exclusions.txt');", reason: 'Geçmiş not o günkü yolu yazar.' },
];
const allowed = (file, line) => ALLOWED.some((a) => a.file === file && a.line === line.trim());

function siteFiles() {
  const out = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
  // Bu dosya izin listesini yazar; kendisi taranmaz.
  const self = 'tests/site-separation.test.mjs';
  return out.split('\0').filter((f) => f && f !== self && (ROOT_FILES.includes(f) || (DIRS.some((d) => f.startsWith(d)) && CODE.has(extname(f)))));
}

/** @param {string} text */
export function backendHits(text) {
  const hits = [];
  text.split('\n').forEach((line, i) => {
    if (PATTERN.test(line.replace(REPO_NAME, ''))) hits.push(`${i + 1}: ${line.trim().slice(0, 160)}`);
  });
  return hits;
}

test('kalıp backend ve press-ai yollarını bulur, depo adını yol saymaz', () => {
  assert.equal(backendHits(`import x from '../../${BACKEND}brand.env?raw';`).length, 1);
  assert.equal(backendHits(`run: python3 -I ${PRESS_AI}/server.py`).length, 1);
  assert.equal(backendHits(`"tests": ["metafrappe/${BACKEND.slice(0, -1)}:apps/a/test_x.py"]`).length, 0);
  assert.equal(backendHits(`https://github.com/metafrappe/${BACKEND}tree/main/tools/press-ai`).length, 0);
  assert.equal(backendHits('Kanıt commit\'leri backend dalındadır.').length, 0);
  assert.equal(backendHits(`const x = 'my-${BACKEND}a';`).length, 0);
});

test('site kodu backend ve press-ai klasörlerini okumaz', () => {
  const files = siteFiles();
  assert.ok(files.length > 20, `taranan dosya sayısı az: ${files.length}`);
  const hits = [];
  const used = new Set();
  for (const f of files) {
    readFileSync(join(ROOT, f), 'utf8').split('\n').forEach((line, i) => {
      if (backendHits(line).length === 0) return;
      if (allowed(f, line)) used.add(`${f}\0${line.trim()}`);
      else hits.push(`${f}:${i + 1}: ${line.trim().slice(0, 160)}`);
    });
  }
  assert.deepEqual(hits, [], `Site kodu bu yolları yazıyor:\n${hits.join('\n')}`);
  const stale = ALLOWED.filter((a) => !used.has(`${a.file}\0${a.line}`)).map((a) => `${a.file}: ${a.line}`);
  assert.deepEqual(stale, [], 'İzin listesindeki satır artık yok');
});

test('marka ayarı sitenin kendi kopyasıdır', () => {
  const files = execFileSync('git', ['ls-files', 'brand.env', 'brand-exclusions.txt'], { cwd: ROOT, encoding: 'utf8' });
  assert.deepEqual(files.trim().split('\n').sort(), ['brand-exclusions.txt', 'brand.env']);
});

// AJA-1531 İş 8 (AJA-5341): eski kod klasörleri depodan çıkar.
const STANDARDS = ['docs', 'standartlar/'].join('/');
const OLD_DIRS = [BACKEND, `${PRESS_AI}/`, STANDARDS];

test('eski kod klasörleri depoda yoktur', () => {
  const out = execFileSync('git', ['ls-files', '-z', '--', ...OLD_DIRS], { cwd: ROOT, encoding: 'utf8' });
  const files = out.split('\0').filter(Boolean);
  assert.deepEqual(files.slice(0, 5), [], `Depoda ${files.length} eski dosya var`);
});

// Belgeler yeni depoya bağlantı verir. Yol `metafrappe/backend:<yol>` ya da GitHub adresi olur.
// Tarihsel kayıtlar o günkü commit'e bağlı yolu korur. Bu dosyalar taranmaz.
const HISTORICAL = new Set([
  'src/content/docs/izlenebilirlik.md',
]);
const DOC_PATTERN = new RegExp(`(?<![\\w.:/-])(?:${BACKEND}|${PRESS_AI}|${STANDARDS})`);
// Satır commit kodunu yazıyorsa o günkü yol tarihsel kayıttır. Örnek: K-31 satırı.
const COMMIT_ROW = /`c1fd2c6` kaydında/;

/** @param {string} text */
export function oldDocPaths(text) {
  const hits = [];
  text.split('\n').forEach((line, i) => {
    if (COMMIT_ROW.test(line)) return;
    if (DOC_PATTERN.test(line.replace(REPO_NAME, ''))) hits.push(`${i + 1}: ${line.trim().slice(0, 160)}`);
  });
  return hits;
}

test('belge kalıbı eski yolu bulur, yeni depo yolunu geçer', () => {
  assert.equal(oldDocPaths(`Kaynak \`${BACKEND}PROJECT-RECORD.md\` dosyasıdır.`).length, 1);
  assert.equal(oldDocPaths(`${PRESS_AI}/ eski kopya`).length, 1);
  assert.equal(oldDocPaths(`Bkz. ${STANDARDS}`).length, 1);
  assert.equal(oldDocPaths(`Kaynak \`metafrappe/${BACKEND}PROJECT-RECORD.md\` dosyasıdır.`).length, 0);
  assert.equal(oldDocPaths(`Kaynak \`metafrappe/${BACKEND.slice(0, -1)}:PROJECT-RECORD.md\` dosyasıdır.`).length, 0);
  assert.equal(oldDocPaths('Paket `tools/press-ai` klasöründedir.').length, 0);
});

test('belgeler eski kod klasörlerine yol vermez', () => {
  const out = execFileSync('git', ['ls-files', '-z', '--', 'src/content/docs', 'README.md', 'AGENTS.md'], { cwd: ROOT, encoding: 'utf8' });
  const files = out.split('\0').filter((f) => f && !HISTORICAL.has(f));
  assert.ok(files.length > 10, `taranan belge sayısı az: ${files.length}`);
  const hits = [];
  for (const f of files) for (const h of oldDocPaths(readFileSync(join(ROOT, f), 'utf8'))) hits.push(`${f}:${h}`);
  assert.deepEqual(hits, [], `Belgeler eski yolu yazıyor:\n${hits.join('\n')}`);
});
