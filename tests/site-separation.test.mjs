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

function siteFiles() {
  const out = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
  return out.split('\0').filter((f) => f && (ROOT_FILES.includes(f) || (DIRS.some((d) => f.startsWith(d)) && CODE.has(extname(f)))));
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
  const hits = files.flatMap((f) => backendHits(readFileSync(join(ROOT, f), 'utf8')).map((h) => `${f}:${h}`));
  assert.deepEqual(hits, [], `Site kodu bu yolları yazıyor:\n${hits.join('\n')}`);
});

test('marka ayarı sitenin kendi kopyasıdır', () => {
  const files = execFileSync('git', ['ls-files', 'brand.env', 'brand-exclusions.txt'], { cwd: ROOT, encoding: 'utf8' });
  assert.deepEqual(files.trim().split('\n').sort(), ['brand-exclusions.txt', 'brand.env']);
});
