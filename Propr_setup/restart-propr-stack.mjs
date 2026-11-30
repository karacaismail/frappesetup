// ProPR'ın yerel servislerini ProPR'ın kendi başlatma koduyla yeniden kurar.
// .env dosyası değişince bu betiği çalıştırın. `docker restart` bazı ayarları okumaz.
//
// Sıra şöyledir:
//   1. Betik ProPR servislerini tek tek ve düzgünce durdurur.
//   2. Betik servisleri `startStack` ile yeniden kurar.
// ProPR 0.9.3, servisler çalışırken veritabanı geçişini reddeder. Bu yüzden önce durdurma gerekir.
//
// Betik yalnız adı aşağıda yazılı servislere dokunur. `propr-tls-proxy` kabına dokunmaz.
// Belge ve tünel servisleri kapalı kalır.
//
// Deneme kipi: `node restart-propr-stack.mjs --dry-run`
// Deneme kipi hiçbir kabı durdurmaz ve başlatmaz. Yalnız yapılacak işi yazar.
import { homedir } from 'node:os';
import { join } from 'node:path';

const dryRun = process.argv.includes('--dry-run');
const resources = '/Applications/propr-desktop.app/Contents/Resources';
const home = homedir();
process.env.DOCKER_HOST ??= `unix://${join(home, '.colima/propr/docker.sock')}`;
process.env.DOCKER_CONFIG ??= join(home, '.config/propr-docker');

const { resolveHostConfig, startStack, stopService, containerExists, isStackReplacementPending, docker, SERVICES } =
  await import(join(resources, 'orchestrator.mjs'));
const rootDir = join(home, 'Library/Application Support/ProPR Desktop/local-runtime');
const cfg = resolveHostConfig({ rootDir, env: process.env, manifestPath: join(resources, 'manifest.json') });
const log = (m) => console.log(String(m).slice(0, 200));

// Durdurma sırası başlatma sırasının tersidir. Önce arayüz, en son Redis durur.
// Eski `analysis-worker` kabı kaldıysa o da durur. ProPR bu kabı da veritabanı servisi sayar.
const toStop = [...SERVICES].reverse().concat('analysis-worker');
const proxyName = `${cfg.stack}-tls-proxy`;
if (toStop.some((service) => `${cfg.stack}-${service}` === proxyName)) {
  throw new Error(`${proxyName} durdurma listesinde olamaz.`);
}

// Vekil kabının kimliğini ve başlama anını okur. Kap yoksa boş metin döner.
function proxyState() {
  const res = docker(['inspect', '--format', '{{.Id}} {{.State.StartedAt}}', proxyName], { capture: true });
  return res.status === 0 ? res.stdout.trim() : '';
}

if (isStackReplacementPending(cfg)) {
  throw new Error('ProPR Desktop yarım kalmış bir kap değişimi bildiriyor. Betik hiçbir kaba dokunmadı. Önce ProPR Desktop ile kurulumu tamamlayın.');
}

const proxyBefore = proxyState();

console.log(dryRun ? 'Deneme kipi: hiçbir kaba dokunulmaz.' : '1. adım: servisler durduruluyor.');
for (const service of toStop) {
  const name = `${cfg.stack}-${service}`;
  if (!containerExists(cfg, name)) continue;
  if (dryRun) {
    console.log(`  durdurulacak: ${name}`);
    continue;
  }
  stopService(cfg, service, { onLog: log });
}

if (dryRun) {
  console.log('  sonra startStack çalışacak (belge ve tünel kapalı).');
  console.log(`  dokunulmayacak: ${proxyName}${proxyBefore ? '' : ' (kap bulunamadı)'}`);
  process.exit(0);
}

console.log('2. adım: servisler yeniden kuruluyor.');
try {
  await startStack(cfg, { docs: false, tunnel: false, onLog: log });
} catch (err) {
  console.error(`Servisler durdu ama yeniden kurulamadı: ${String(err.message).slice(0, 300)}`);
  console.error('Sorunu giderin. Sonra bu betiği yeniden çalıştırın.');
  process.exit(1);
}

if (proxyState() !== proxyBefore) {
  console.error(`Uyarı: ${proxyName} kabının durumu değişti. Vekili 7. bölüme göre denetleyin.`);
  process.exit(1);
}
console.log('ProPR servisleri yeniden kuruldu.');
