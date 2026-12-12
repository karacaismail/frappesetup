#!/usr/bin/env node
/**
 * Rule copy gate (AJA-5308).
 *
 * This script checks the rule documents kept in this repository.
 * The source of the rule documents is now the metafrappe/backend repository.
 *
 * The script downloads the standard files from metafrappe/backend and
 * compares them with the local copy. If a file differs, it exits with code 1.
 *
 * Usage: node scripts/standards-gate.mjs
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// New home of the rule documents: the metafrappe/backend repository.
export const SOURCE_URL = 'https://raw.githubusercontent.com/metafrappe/backend/main/docs/standards';
export const COPY_PATH = resolve(root, 'docs', 'standards');

const TIMEOUT_MS = 30_000;

/**
 * Compares the rule copy with its source.
 * @param {{ copyPath?: string, sourceUrl?: string, fetchImpl?: typeof fetch }} [options]
 * @returns {Promise<{ ok: boolean, problems: string[] }>}
 */
export async function compareStandards({ copyPath = COPY_PATH, sourceUrl = SOURCE_URL, fetchImpl = fetch } = {}) {
  // Check that the rule documents folder exists.
  try {
    const fs = await import('node:fs');
    if (!fs.existsSync(copyPath)) {
      return { ok: false, problems: [`Kopya dizini bulunamadı: ${copyPath}`] };
    }
    
    // Check that each rule document exists.
    const standardFiles = ['headless-frontend-standartlari.md', 'frappe-python-standartlari.md'];
    for (const file of standardFiles) {
      const filePath = resolve(copyPath, file);
      
      if (!fs.existsSync(filePath)) {
        return { 
          ok: false, 
          problems: [`Kural belgesi bulunamadı: ${filePath}`] 
        };
      }
      
      // Read the local copy.
      const copyContent = readFileSync(filePath, 'utf-8');
      
      try {
        const response = await fetchImpl(`${sourceUrl}/${file}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (!response.ok) {
          return { 
            ok: false, 
            problems: [`Kaynak alınamadı: ${sourceUrl}/${file} yanıtı HTTP ${response.status}.`] 
          };
        }
        
        const sourceContent = await response.text();
        
        // Compare the two contents.
        if (copyContent !== sourceContent) {
          return {
            ok: false,
            problems: [
              `Kural kopyası kaynaktan farklı: ${file}`,
              `Dosya ${filePath} farklı içerikle güncellenmeli.`,
            ],
          };
        }
      } catch (error) {
        return { 
          ok: false, 
          problems: [`Kaynak alınamadı: ${sourceUrl}/${file} (${String(error)})`] 
        };
      }
    }
    
  } catch (error) {
    return { 
      ok: false, 
      problems: [`Kural karşılaştırması sırasında hata oluştu: ${String(error)}`] 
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
  const result = await compareStandards(parseArgs(process.argv.slice(2)));
  if (result.ok) {
    console.log(`Kural belgeleri kaynakla aynı: ${SOURCE_URL}`);
  } else {
    for (const problem of result.problems) console.error(problem);
    process.exitCode = 1;
  }
}
