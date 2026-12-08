// Rebuilds ProPR's local services with ProPR's own start-up code.
// Run this script after the .env file changes. `docker restart` does not read some settings.
//
// The order is:
//   1. The script stops the ProPR services one by one, gracefully.
//   2. The script rebuilds the services with `startStack`.
// ProPR 0.9.3 refuses the database migration while services are running, so they must stop first.
//
// The script only touches the services named below. It does not touch the `propr-tls-proxy` container.
// The docs and tunnel services stay off.
//
// Dry run: `node restart-propr-stack.mjs --dry-run`
// A dry run stops and starts no container. It only prints what would be done.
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

// The stop order is the reverse of the start order: the UI stops first, Redis last.
// A leftover `analysis-worker` container is stopped too. ProPR counts it as a database service.
const toStop = [...SERVICES].reverse().concat('analysis-worker');
const proxyName = `${cfg.stack}-tls-proxy`;
if (toStop.some((service) => `${cfg.stack}-${service}` === proxyName)) {
  throw new Error(`${proxyName} durdurma listesinde olamaz.`);
}

// Reads the proxy container ID and start time. Returns an empty string when the container is missing.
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
