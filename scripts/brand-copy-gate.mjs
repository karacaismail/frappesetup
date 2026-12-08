#!/usr/bin/env node
/**
 * Marka ayarı kopya kapısı (AJA-5308).
 *
 * Sitenin `brand.env` dosyası bir kopyadır. Kaynak, metafrappe/backend deposunun `main`
 * dalındaki `brand.env` dosyasıdır. Kapı iki dosyayı bayt bayt karşılaştırır.
 * Dosyalar farklıysa kapı 1 ile çıkar.
 *
 * Kaynak alınamazsa da kapı 1 ile çıkar. Ağ hatası "aynı" sayılmaz.
 * Kapı metafrappe/frontend deposundaki kural kopyası kapısıyla aynı yöntemi kullanır.
 *
 * Kopyayı güncellemek için kaynağı indirin ve dosyanın üstüne yazın:
 *   curl -fsSL <SOURCE_URL> -o brand.env
 *
 * Kullanım: node scripts/brand-copy-gate.mjs [--copy <dosya>] [--source-url <adres>]
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const SOURCE_URL = 'https://raw.githubusercontent.com/metafrappe/backend/main/brand.env';
export const COPY_PATH = resolve(root, 'brand.env');

const TIMEOUT_MS = 30_000;

/**
 * Kopyayı kaynakla karşılaştırır.
 * @param {{ copyPath?: string, sourceUrl?: string, fetchImpl?: typeof fetch }} [options]
 * @returns {Promise<{ ok: boolean, problems: string[] }>}
 */
export async function compareBrand({ copyPath = COPY_PATH, sourceUrl = SOURCE_URL, fetchImpl = fetch } = {}) {
  let copy;
  try {
    copy = readFileSync(copyPath);
  } catch (error) {
    return { ok: false, problems: [`Kopya okunamadı: ${copyPath} (${String(error)})`] };
  }
  let source;
  try {
    const response = await fetchImpl(sourceUrl, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) {
      return { ok: false, problems: [`Kaynak alınamadı: ${sourceUrl} yanıtı HTTP ${response.status}.`] };
    }
    source = Buffer.from(await response.arrayBuffer());
  } catch (error) {
    return { ok: false, problems: [`Kaynak alınamadı: ${sourceUrl} (${String(error)})`] };
  }
  if (!copy.equals(source)) {
    return {
      ok: false,
      problems: [
        `Kopya kaynaktan farklı: ${copyPath} (${copy.length} bayt), kaynak ${source.length} bayt.`,
        `Kopyayı güncelleyin: curl -fsSL ${sourceUrl} -o ${copyPath}`,
      ],
    };
  }
  return { ok: true, problems: [] };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--copy') args.copyPath = resolve(argv[++i] ?? '');
    else if (arg === '--source-url') args.sourceUrl = argv[++i];
    else throw new Error(`Bilinmeyen argüman: ${arg}`);
  }
  return args;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await compareBrand(parseArgs(process.argv.slice(2)));
  if (result.ok) {
    console.log(`brand.env kopyası kaynakla aynı: ${SOURCE_URL}`);
  } else {
    for (const problem of result.problems) console.error(problem);
    process.exitCode = 1;
  }
}
