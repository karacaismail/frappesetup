#!/usr/bin/env node
/**
 * Görev panosunun backend kaynak listesini denetler (AJA-5308).
 *
 * src/data/backend-sources.json, metafrappe/backend deposunun bir commit'ini ve dosya adlarını taşır.
 * Site testleri bu listeye bakar ve ağa çıkmaz. Bu betik listeyi backend deposunun yerel kopyasıyla karşılaştırır.
 * Betik her dosyanın listedeki commit'te var olduğunu denetler. Eksik dosya varsa 1 ile çıkar.
 *
 * Kullanım: node scripts/backend-sources.mjs --repo <metafrappe/backend kopyası>
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const list = JSON.parse(readFileSync(new URL('../src/data/backend-sources.json', import.meta.url), 'utf8'));
const at = process.argv.indexOf('--repo');
const repo = at > 0 ? process.argv[at + 1] : undefined;
if (!repo) {
  console.error('Kullanım: node scripts/backend-sources.mjs --repo <metafrappe/backend kopyası>');
  process.exit(2);
}
const exists = (file) => {
  try {
    execFileSync('git', ['-C', repo, 'cat-file', '-e', `${list.commit}:${file}`], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};
const missing = list.files.filter((file) => !exists(file));
if (missing.length) {
  console.error(`${list.commit} commit'inde bu dosyalar yok:\n${missing.join('\n')}`);
  process.exit(1);
}
console.log(`${list.files.length} dosya ${list.repository} ${list.commit.slice(0, 8)} commit'inde var.`);
