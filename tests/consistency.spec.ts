import { readBrand } from '../src/lib/brand-file.mjs';
import { fillBrand, fillBrandData } from '../src/lib/brand.mjs';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { EVIDENCE_REPOS, evidenceView } from '../src/lib/task-evidence';
import { liveCheckDebt, liveCheckEmptyText } from '../src/lib/live-check-debt';

// İçerik tutarlılığı (rapor E-15): gereksinim JSON'u, fazlar, açık kararlar ve markdown sayfaları aynı karar setine
// bağlı kalmalı. Tarayıcı gerektirmez; tek projede koşar.
const root = new URL('../', import.meta.url);
const brand = readBrand(root);
const domainPattern = brand.BRAND_DOMAIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');
type Req = { id: string; title: string; detail: string; rail: string; priority: string; phase: string; source: string; owner?: string };
const reqs: Req[] = fillBrandData(JSON.parse(read('src/data/requirements.json')), brand);
type Phase = { id: string; after: string[]; entryGate?: string };
const phases: Phase[] = fillBrandData(JSON.parse(read('src/data/phases.json')), brand);
const docsDir = new URL('src/content/docs/', root);
const docs = readdirSync(docsDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ slug: f.replace(/\.md$/, ''), text: fillBrand(readFileSync(new URL(f, docsDir), 'utf8'), brand) }));
const ids = new Set(reqs.map((r) => r.id));
// release: commit'i içeren main yayını (PR numarası ve yayın commit'i); null ise commit henüz yayımlanmadı.
type Release = { pr: number; commit: string } | null;
// repo: kanıt başka depodaysa o deponun adı (AJA-5522 kararı). Alan yoksa kanıt bu depodadır.
type Evidence = { repo?: string; commit: string; tests: string[]; release: Release };
// liveCheck is the live trial debt of a done item in class ayar or dagitim (AJA-6558 decision). result stays null until alpha is installed.
type LiveCheck = { environment: string; script: string; parityTest: string; order: number; result: null };
type TaskItem = {
  epic: string;
  status: string;
  level: string;
  substatus?: string;
  evidence?: Evidence;
  evidenceClass?: string;
  missingEvidence?: string;
  liveCheck?: LiveCheck;
};
type TaskBoard = {
  audit: { date: string; commit: string; release: Release; note: string; addedAfter: string[] };
  // mergesRead and mergesWithoutRequirement are the kaizen counts (AJA-6330).
  update: {
    date: string;
    commit: string;
    release: Release;
    note: string;
    reviewed: string[];
    mergesRead: number;
    mergesWithoutRequirement: number;
  };
  epics: { id: string; title: string; goal: string }[];
  statuses: { id: string; label: string; rule: string }[];
  substatuses: { id: string; label: string; rule: string }[];
  evidenceClasses: { id: string; label: string; rule: string }[];
  // liveCheckOrder lists the alpha trial steps in order. Items in one step do not depend on each other.
  liveCheckOrder: string[][];
  levels: { id: string; label: string; rule: string; phases?: string[]; ids?: string[] }[];
  items: Record<string, TaskItem>;
};
// The long history note of board updates lives in a separate file (AJA-6330). update.note briefly describes only the latest update.
type BoardHistory = { entries: { until: string; note: string }[] };
const HISTORY_FILE = 'src/data/task-board-history.json';
const boardHistory = () => (JSON.parse(read(HISTORY_FILE)) as BoardHistory).entries.map((e) => e.note).join(' ');
const UPDATE_NOTE_MAX = 600;
// Evidence classes and the ten locked items come from the AJA-6558 decision document.
const EVIDENCE_CLASSES = ['kod', 'ayar', 'dagitim'];
const LIVE_CLASSES = ['ayar', 'dagitim'];
const LIVE_CHECK_KEYS = ['environment', 'script', 'parityTest', 'order', 'result'];
const LIVE_CHECK_ORDER = [['G-112'], ['G-49'], ['G-37'], ['G-40', 'G-41', 'G-43', 'G-53'], ['G-13'], ['G-47'], ['G-156']];
const LOCKED_ITEMS: Record<string, string> = {
  'G-13': 'dagitim',
  'G-37': 'dagitim',
  'G-40': 'ayar',
  'G-41': 'ayar',
  'G-43': 'ayar',
  'G-47': 'dagitim',
  'G-49': 'dagitim',
  'G-53': 'ayar',
  'G-112': 'dagitim',
  'G-156': 'dagitim',
};
const filled = (v: unknown) => typeof v === 'string' && v.trim() !== '';
// Returns one message per broken rule of the evidence class decision. An empty list means the board obeys the decision.
function evidenceClassProblems(board: TaskBoard): string[] {
  const out: string[] = [];
  const order = new Map((board.liveCheckOrder ?? []).flatMap((step, i) => step.map((id) => [id, i + 1] as const)));
  for (const [id, it] of Object.entries(board.items)) {
    const cls = it.evidenceClass;
    if (cls !== undefined && !EVIDENCE_CLASSES.includes(cls)) out.push(`${id}: bilinmeyen kanıt sınıfı ${cls}`);
    if (it.level === 'mvp' && it.substatus === 'live-only') out.push(`${id}: mvp düzeyinde "Yalnız canlı deneme eksik"`);
    if (it.missingEvidence !== undefined && (it.status === 'done' || cls === undefined || !filled(it.missingEvidence)))
      out.push(`${id}: eksik kanıt yalnız sınıfı olan bitmemiş kalemde ve dolu yazılır`);
    if (it.status !== 'done') {
      if (it.liveCheck !== undefined) out.push(`${id}: Bitti olmayan kalemde liveCheck`);
      continue;
    }
    if (cls === undefined) out.push(`${id}: Bitti kalemde kanıt sınıfı yok`);
    const live = it.liveCheck as Record<string, unknown> | undefined;
    if (!LIVE_CLASSES.includes(cls ?? '')) {
      if (live !== undefined) out.push(`${id}: ${cls ?? 'sınıfsız'} kalemde liveCheck`);
      continue;
    }
    if (live === undefined || live === null || typeof live !== 'object') {
      out.push(`${id}: ${cls} sınıfındaki Bitti kalemde liveCheck yok`);
      continue;
    }
    for (const key of LIVE_CHECK_KEYS) if (!(key in live)) out.push(`${id}: liveCheck.${key} yok`);
    const extra = Object.keys(live).filter((k) => !LIVE_CHECK_KEYS.includes(k));
    if (extra.length > 0) out.push(`${id}: liveCheck fazla alan ${extra.join(', ')}`);
    for (const key of ['environment', 'script', 'parityTest'])
      if (key in live && !filled(live[key])) out.push(`${id}: liveCheck.${key} boş`);
    if ('order' in live && live.order !== order.get(id)) out.push(`${id}: liveCheck.order alpha sırası ${order.get(id) ?? 'yok'} olmalı`);
    if ('result' in live && live.result !== null) out.push(`${id}: liveCheck.result alpha kurulana kadar null kalır`);
  }
  return out;
}
const decisionRows = docs.flatMap(({ text }) => [...text.matchAll(/^\| (K-\d+) \|.*$/gm)]);
const RAILS = ['R1 Press', 'R2 Frappe yapılandırma', 'R2 Frappe geliştirme', 'R3 Frontend', 'R4 Keycloak', 'R5 AI', 'Shell', 'App çerçevesi', 'Çapraz', 'R6 Operasyon düzlemi'];

// Backend kanıtı metafrappe/backend deposundadır (AJA-5308). Yol "metafrappe/backend:<depo içi yol>" biçimindedir.
// Site dosyaların listesini src/data/backend-sources.json içinde tutar. Test bu listeye bakar ve ağa çıkmaz.
// Yerel yol yalnız sitenin kendi dosyası olabilir. Eski backend ve press-ai klasörlerindeki yollar kabul edilmez.
type BackendSources = { repository: string; ref: string; commit: string; files: string[] };
const backendSources: BackendSources = JSON.parse(read('src/data/backend-sources.json'));
const BACKEND_PREFIX = `${backendSources.repository}:`;
const evidencePathProblems = (id: string, t: string): string[] => {
  if (t.startsWith(BACKEND_PREFIX)) {
    return backendSources.files.includes(t.slice(BACKEND_PREFIX.length)) ? [] : [`${id}: ${t} kaynak listesinde yok`];
  }
  if (/^(backend\/|packages\/press-ai\/)/.test(t)) return [`${id}: ${t} eski yol; ${BACKEND_PREFIX}<yol> yazın`];
  return existsSync(new URL(t, root)) ? [] : [`${id}: test dosyası ${t} yok`];
};

// Git yardımcıları: kanıt commit'leri backend dalındadır; main dalına her yayın tek commit olarak girer.
const cwd = fileURLToPath(root);
const git = (...args: string[]) => execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
const gitOk = (...args: string[]) => {
  try {
    execFileSync('git', args, { cwd, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};
const isShallow = () => git('rev-parse', '--is-shallow-repository') === 'true';
const hasCommit = (c: string) => gitOk('cat-file', '-e', `${c}^{commit}`);
// Yayın commit'i backend commit'ini metninde adlandırır: "Birleşmeler" listesinde "- <kısa ad> " satırıyla ya da
// "Kaynak: <tam ad>" satırıyla. Kısa ad en az 7 karakterdir; iki ad önek olarak karşılaştırılır.
const samePrefix = (a: string, b: string) => a.length >= 7 && b.length >= 7 && (a.startsWith(b) || b.startsWith(a));
const namesCommit = (message: string, c: string) =>
  /^Kaynak: [0-9a-f]{7,40}$/m.test(message) &&
  message.split('\n').some((l) => {
    const m = l.match(/^(?:- |Kaynak: )([0-9a-f]{7,40})\b/);
    return m !== null && samePrefix(m[1], c);
  });
const releaseMessages = (ref: string) =>
  git('log', '--format=%H%n%B%x1e', ref)
    .split('\x1e')
    .map((e) => e.trim())
    .filter(Boolean)
    .map((e) => ({ sha: e.slice(0, e.indexOf('\n') < 0 ? e.length : e.indexOf('\n')), body: e }))
    .filter((e) => /^Kaynak: /m.test(e.body));
// Kanıt commit'leri backend dalındadır. Backend geçmişi GitHub'a gitmez ve CI kopyası sığdır (tek commit).
// Yayın commit'lerinin "Kaynak:" satırı backend commit'idir. Bu commit'lerden biri yerelde varsa backend geçmişi vardır.
const mainRef = () => (gitOk('rev-parse', '--verify', '--quiet', 'refs/remotes/origin/main') ? 'refs/remotes/origin/main' : null);
let backendCache: boolean | undefined;
const hasBackendHistory = () => {
  if (backendCache !== undefined) return backendCache;
  const refs = ['refs/heads/backend', 'refs/remotes/origin/backend'];
  const sources = [...releaseMessages('HEAD'), ...(mainRef() ? releaseMessages(mainRef()!) : [])]
    .map((e) => e.body.match(/^Kaynak: ([0-9a-f]{7,40})$/m)?.[1])
    .filter((x): x is string => Boolean(x));
  backendCache = refs.some((r) => gitOk('rev-parse', '--verify', '--quiet', r)) || sources.some(hasCommit);
  return backendCache;
};
// The check depends on the kind of clone (review 1 O-2, review r2-1 E-1 and K-1):
// 1. The commit is local and in the HEAD history. If release is set, the release commit must also be local and
//    its message must name the evidence commit. If release is null, no release commit on origin/main may name it.
// 2. The commit is local but not in the HEAD history. Then it can only have arrived through a release. This happens
//    in a main clone that has a local backend branch (AJA-1371). The release check of item 4 applies. An unreleased
//    commit fails.
// 3. The commit is not local and backend history exists. Then the commit is fabricated.
// 4. A full-history main clone does not have the commit. If release is set, the release commit must be in the HEAD
//    history and must name the evidence commit. If release is null, a release commit in the HEAD history must name
//    it. That is the release that brought the file to main.
// 5. A shallow clone has no history. If the release commit is local, it must name the evidence commit. Otherwise
//    only the field shape is checked. If release is null, the record is explicitly unpublished. The field cannot
//    be missing (releaseShape).
// head changes only in tests: the main clone is checked against origin/main instead of HEAD.
// A work branch can also reach main directly through a GitHub pull request (AJA-6877).
// Then the release commit is that PR's merge commit: its message names the PR number,
// and the evidence commit is in the merged branch but not already on main before the merge.
const mergedByPr = (r: NonNullable<Release>, c: string) =>
  new RegExp(`^Merge pull request #${r.pr} from `).test(git('log', '-1', '--format=%B', r.commit)) &&
  gitOk('rev-parse', '--verify', '--quiet', `${r.commit}^2`) &&
  gitOk('merge-base', '--is-ancestor', c, `${r.commit}^2`) &&
  !gitOk('merge-base', '--is-ancestor', c, `${r.commit}^1`);
const evidenceProblems = (label: string, c: string, rel: Release, head = 'HEAD'): string[] => {
  const out: string[] = [];
  const shallow = isShallow();
  const inRef = (x: string) => hasCommit(x) && gitOk('merge-base', '--is-ancestor', x, head);
  const relNames = (r: NonNullable<Release>) => {
    if (hasCommit(r.commit)) {
      if (!namesCommit(git('log', '-1', '--format=%B', r.commit), c) && !mergedByPr(r, c))
        out.push(`${label}: yayın commit'i ${r.commit} metninde ${c} commit'ini adlandırmıyor`);
    } else if (!shallow) {
      out.push(`${label}: yayın commit'i ${r.commit} depoda yok (origin/main çekilmemiş olabilir)`);
    }
  };
  // Kanıt commit'i HEAD geçmişine bir yayın commit'iyle gelmiş olmalıdır (madde 2 ve 4).
  const viaRelease = (missing: string) => {
    if (rel) {
      relNames(rel);
      if (hasCommit(rel.commit) && !inRef(rel.commit)) out.push(`${label}: yayın commit'i ${rel.commit} HEAD geçmişinde değil`);
    } else if (!releaseMessages(head).some((e) => namesCommit(e.body, c))) {
      out.push(`${label}: ${c} ${missing} ve HEAD geçmişindeki hiçbir yayın commit'i onu adlandırmıyor`);
    }
  };
  if (hasCommit(c)) {
    if (!inRef(c)) {
      viaRelease('HEAD geçmişinde değil');
      return out;
    }
    if (rel) relNames(rel);
    else if (mainRef()) {
      const named = releaseMessages(mainRef()!).filter((e) => namesCommit(e.body, c));
      if (named.length > 0) out.push(`${label}: ${c} ${named[0].sha.slice(0, 8)} ile yayımlandı ama release alanı null`);
    }
    return out;
  }
  if (shallow) {
    if (rel) relNames(rel);
    return out;
  }
  if (hasBackendHistory()) {
    out.push(`${label}: ${c} depoda yok`);
    return out;
  }
  viaRelease('depoda yok');
  return out;
};
const releaseShape = (label: string, rel: unknown): string[] => {
  if (rel === null) return [];
  if (typeof rel !== 'object' || rel === undefined) return [`${label}: release alanı yok`];
  const r = rel as Record<string, unknown>;
  const out: string[] = [];
  if (Object.keys(r).sort().join(',') !== 'commit,pr') out.push(`${label}: release yalnız pr ve commit taşır`);
  if (!Number.isInteger(r.pr) || (r.pr as number) < 1) out.push(`${label}: release.pr pozitif tam sayı değil`);
  if (typeof r.commit !== 'string' || !/^[0-9a-f]{7,40}$/.test(r.commit)) out.push(`${label}: release.commit biçimi`);
  return out;
};

// Kanıt kaydının biçimi (AJA-5522 kararı, AJA-5528). Ağa çıkmaz; her kopyada aynı sonucu verir.
const HOME_REPO = 'karacaismail/frappesetup';
const evidenceShapeProblems = (id: string, raw: unknown): string[] => {
  if (typeof raw !== 'object' || raw === null) return [`${id}: kanıt yok`];
  const ev = raw as Record<string, unknown>;
  const out: string[] = [];
  // repo alanı yoksa kanıt bu depodadır ve bugünkü denetim aynen sürer.
  const other = 'repo' in ev;
  const keys = other ? 'commit,release,repo,tests' : 'commit,release,tests';
  if (Object.keys(ev).sort().join(',') !== keys) out.push(`${id}: kanıt alanları`);
  if (typeof ev.commit !== 'string' || !/^[0-9a-f]{7,40}$/.test(ev.commit)) out.push(`${id}: commit biçimi`);
  out.push(...releaseShape(id, ev.release));
  if (other) {
    // Bu deponun adı yazılmaz: tek yazım biçimi alanın olmamasıdır.
    if (ev.repo === HOME_REPO) out.push(`${id}: ${HOME_REPO} kanıtında repo alanı yazılmaz`);
    else if (typeof ev.repo !== 'string' || !EVIDENCE_REPOS.includes(ev.repo)) out.push(`${id}: repo ${String(ev.repo)} izin listesinde yok`);
    // Kanıt commit'i o deponun main dalına girmiş olmalıdır; birleşmemiş iş "Sürüyor" kalır.
    if (ev.release === null) out.push(`${id}: başka depo kanıtında release null olamaz`);
  }
  const tests = Array.isArray(ev.tests) ? (ev.tests as unknown[]) : [];
  if (tests.length === 0) out.push(`${id}: test listesi boş`);
  for (const t of tests) {
    if (typeof t !== 'string') out.push(`${id}: test yolu metin değil`);
    // Başka depodaki yol o deponun köküne göredir; bu kopyada aranmaz. Yol depodan dışarı çıkamaz.
    else if (other) {
      if (t === '' || t.startsWith('/') || t.split('/').some((p) => p === '..' || p === '.' || p === ''))
        out.push(`${id}: test yolu ${t} depo köküne göre değil`);
    } else out.push(...evidencePathProblems(id, t));
  }
  return out;
};
// Kanıt commit'inin bu depodaki geçmişi. Başka depodaki kanıt ağdan ayrı bir betikle doğrulanır.
const evidenceHistoryProblems = (id: string, ev: Evidence, head = 'HEAD'): string[] =>
  ev.repo ? [] : evidenceProblems(id, ev.commit, ev.release, head);

test.describe('content consistency', () => {
  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== 'chromium', 'Dosya düzeyi denetim; tek motorda koşar.');
  });

  test('task board covers every requirement with a valid epic, status and level', () => {
    // Görev panosu verisi (src/data/task-board.json) gereksinim kaydını değiştirmez; yalnız sunum bilgisini taşır.
    expect(existsSync(new URL('src/data/task-board.json', root)), 'task-board.json yok').toBe(true);
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const itemIds = Object.keys(board.items);
    expect(itemIds.filter((id) => !ids.has(id)), 'gereksinimde olmayan kimlik').toEqual([]);
    expect(reqs.map((r) => r.id).filter((id) => !(id in board.items)), 'kaydı olmayan gereksinim').toEqual([]);
    const epicIds = board.epics.map((e) => e.id);
    expect(new Set(epicIds).size, 'epic kimliği tekil').toBe(epicIds.length);
    expect(board.statuses.map((s) => s.id)).toEqual(['done', 'in-progress', 'not-started', 'unverified']);
    expect(board.levels.map((l) => l.id)).toEqual(['poc', 'mvp', 'post-mvp', 'scale', 'enterprise']);
    for (const e of board.epics) {
      expect(e.title.trim(), e.id).not.toBe('');
      expect(e.goal.trim(), `${e.id} amacı`).not.toBe('');
      expect(itemIds.some((id) => board.items[id].epic === e.id), `${e.id} boş epic`).toBe(true);
    }
    for (const l of [...board.levels, ...board.statuses]) expect(l.rule.trim(), `${l.id} kuralı`).not.toBe('');
    for (const [id, it] of Object.entries(board.items)) {
      expect(epicIds, `${id} epic`).toContain(it.epic);
      expect(board.statuses.map((s) => s.id), `${id} durum`).toContain(it.status);
      expect(board.levels.map((l) => l.id), `${id} düzey`).toContain(it.level);
      // An in-progress item carries a sub-status (AJA-6330). A separate test checks the sub-status value.
      // Evidence class fields follow the AJA-6558 decision. A separate test checks their values.
      const allowed = [
        'epic',
        'status',
        'level',
        'evidenceClass',
        ...(it.status === 'done' ? ['evidence', 'liveCheck'] : ['missingEvidence']),
        ...(it.status === 'in-progress' ? ['substatus'] : []),
      ];
      expect(Object.keys(it).filter((k) => !allowed.includes(k)), `${id} fazla alan`).toEqual([]);
    }
  });

  test('task board levels follow the written mapping rules', () => {
    // Düzey elle seçilmez: sayfadaki kural (faz eşlemesi + adı yazılı istisna listesi) her kalemi tek düzeye bağlar.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const byId = new Map<string, string>();
    const byPhase = new Map<string, string>();
    for (const l of board.levels) {
      for (const id of l.ids ?? []) {
        expect(byId.has(id), `${id} iki istisna listesinde`).toBe(false);
        expect(ids.has(id), `${l.id} istisnasında bilinmeyen ${id}`).toBe(true);
        byId.set(id, l.id);
      }
      for (const p of l.phases ?? []) {
        expect(byPhase.has(p), `${p} iki düzeyde`).toBe(false);
        byPhase.set(p, l.id);
      }
    }
    expect([...byPhase.keys()].sort(), 'her faz bir düzeye bağlı').toEqual(phases.map((p) => p.id).sort());
    const wrong = reqs
      .map((r) => ({ id: r.id, want: byId.get(r.id) ?? byPhase.get(r.phase), got: board.items[r.id].level }))
      .filter((x) => x.want !== x.got)
      .map((x) => `${x.id}: ${x.got} (kural ${x.want})`);
    expect(wrong).toEqual([]);
    // MVP kapsam kararı: P2 ödeme katmanı ve P4 kendi kendine deneme ve etkinleştirme MVP dışındadır.
    for (const r of reqs.filter((x) => x.phase === 'P2')) expect(board.items[r.id].level, r.id).not.toBe('mvp');
    for (const id of ['G-31', 'G-95']) expect(board.items[id].level, id).toBe('post-mvp');
  });

  test('every done task carries evidence that exists in the repository', () => {
    // "Bitti" yalnız kanıtla yazılır: kanıt commit'i depoda olmalı, test dosyası yolu gerçek olmalı.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const done = Object.entries(board.items).filter(([, it]) => it.status === 'done');
    expect(done.length, 'en az bir bitti kaydı').toBeGreaterThan(0);
    const shape: string[] = [];
    for (const [id, it] of done) shape.push(...evidenceShapeProblems(id, it.evidence));
    expect(shape, 'kanıt, release ve test yolu biçimi').toEqual([]);
    // The rule texts state both limits (AJA-6558 decision). A local stack test is enough only for class kod.
    // An item that lacks its parity environment trial stays in progress.
    expect(board.statuses.find((s) => s.id === 'done')!.rule).toContain('yerel yığında geçen test');
    expect(board.statuses.find((s) => s.id === 'in-progress')!.rule).toContain('Canlıya eş ortam denemesi eksik');
    // Sığ kopyada da koşar: commit yerelde yoksa release eşlemesi ve yayın commit'i denetlenir (evidenceProblems).
    const problems = done.flatMap(([id, it]) => evidenceHistoryProblems(id, it.evidence!));
    expect(problems, 'kanıt commit geçmişi').toEqual([]);
    // Denetlenmemiş kalem bitti ya da sürüyor sayılmaz: denetim yalnız P0..P4 MUST kalemlerini okudu.
    // Denetimden sonra eklenen kalemler (audit.addedAfter) ayrıca adlandırılır; bunlar da denetim dışıdır.
    const addedAfter = new Set(board.audit.addedAfter);
    expect([...addedAfter].filter((id) => !ids.has(id)), 'addedAfter bilinmeyen kimlik').toEqual([]);
    expect(addedAfter.size, 'addedAfter tekrarsız').toBe(board.audit.addedAfter.length);
    expect(board.statuses.find((s) => s.id === 'unverified')!.rule).toContain('denetimden sonra eklen');
    // Güncelleme (update.reviewed) denetim dışındaki kalemleri adıyla okur; yalnız bu kalemler ek durum taşıyabilir.
    const reviewed = new Set(board.update.reviewed);
    expect([...reviewed].filter((id) => !ids.has(id)), 'reviewed bilinmeyen kimlik').toEqual([]);
    expect(reviewed.size, 'reviewed tekrarsız').toBe(board.update.reviewed.length);
    // Okunan kalem "Doğrulanmadı" kalamaz: güncelleme onu okudu ve bir durum verdi (inceleme 1, K-4).
    expect(
      [...reviewed].filter((id) => board.items[id]?.status === 'unverified'),
      'reviewed listesinde Doğrulanmadı kalan kalem',
    ).toEqual([]);
    const audited = (r: Req) =>
      reviewed.has(r.id) ||
      (!addedAfter.has(r.id) && r.priority === 'MUST' && ['P0', 'P1', 'P2', 'P3', 'P4'].includes(r.phase));
    const claimed = reqs.filter((r) => !audited(r) && board.items[r.id].status !== 'unverified').map((r) => r.id);
    expect(claimed, 'denetim dışı kalemde durum iddiası').toEqual([]);
  });

  test('no MVP task stays unverified after the AJA-2202 audit', () => {
    // AJA-2202 denetimi 15 MVP kalemini okudu. Her kalem bir durum aldı ve güncelleme listesine girdi.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const audited = ['G-36', 'G-51', 'G-54', 'G-72', 'G-91', 'G-92', 'G-99', 'G-100', 'G-118', 'G-140', 'G-153', 'SA-39', 'G-168', 'G-169', 'G-170'];
    const mvpUnverified = Object.entries(board.items)
      .filter(([, it]) => it.level === 'mvp' && it.status === 'unverified')
      .map(([id]) => id);
    expect(mvpUnverified, 'MVP düzeyinde Doğrulanmadı kalan kalem').toEqual([]);
    expect(audited.filter((id) => !board.update.reviewed.includes(id)), 'reviewed listesinde olmayan kalem').toEqual([]);
    // Panel rolleri PR 57 ile yayımlandı. Kanıt kurulum adımının testini de adlandırır.
    for (const id of ['G-168', 'G-169', 'G-170']) {
      expect.soft(board.items[id].status, id).toBe('done');
      expect.soft(board.items[id].evidence?.release, id).toEqual({ pr: 57, commit: 'd5ec6fe5' });
      expect.soft(board.items[id].evidence?.tests, id).toContain('metafrappe/backend:apps/platform_core/platform_core/setup/tests/test_panel_roles.py');
    }
    expect.soft(boardHistory()).toContain('AJA-2202');
  });

  test('G-178 white label rule follows G-177, is a P1 item after the MVP and names no vendor (AJA-5398)', () => {
    // Proje sahibi 1 Aralık 2026 Salı gecesi beyaz etiket kararını verdi. Kalem G-177 kalemini izler.
    // Yeni kalemler listenin sonuna eklenir (AJA-5814: G-179 bu kalemden sonra gelir).
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const r = reqs.find((x) => x.id === 'G-178')!;
    expect(reqs.findIndex((x) => x.id === 'G-178'), 'G-178 G-177 kalemini izler').toBe(reqs.findIndex((x) => x.id === 'G-177') + 1);
    expect.soft(r.priority).toBe('MUST');
    expect.soft(r.phase).toBe('P1');
    expect.soft(r.rail).toBe('Çapraz');
    // The 16 December 2026 decision moved this item after the MVP.
    expect.soft(board.items['G-178']).toEqual({ epic: 'security', status: 'not-started', level: 'post-mvp' });
    expect.soft(board.audit.addedAfter).toContain('G-178');
    expect.soft(board.update.reviewed).toContain('G-178');
    // Kabul ölçütü: denetim derleme çıktısını tarar ve yasak adda derlemeyi durdurur.
    for (const part of ['derleme çıktısını tarar', 'derleme durur', 'SHA-256', 'OIDC', 'commit mesajları', 'PR başlıkları']) {
      expect.soft(r.detail, part).toContain(part);
    }
    // Depo herkese açıktır. Yasak adlar düz metin yazılmaz; test yalnız küçük harfli adların SHA-256 özetini tutar.
    const banned = new Set([
      '88ccab686a7b6a5c5615cf91f96036853635b6a7c3bc29521dd1622f882af9e0',
      '9ad0884adda0b06bda82ab0f9519489d989ea43c02ae442f955fe0df8ff1924e',
      '842fcb5e60989a03d08ee07f9bea0a0a4a824d991fe8cc055f3a89e05c5c392e',
      '294aa8d75483b8331e3ba6a7f24aea15202747f36de65197e7bc6194880b2558',
      'd63f4a0cdaab52726d1ce895e4ac8c3507049e617b0a97d0a0af508bdad34a8d',
      '4b57195e8504cbd5cefa658a8ec2740c9723723e91fd0bf0805b35e4e38b1d26',
      'e08f4c9c36148019458d78d4baa84cbfa4beeb6e36be36c96f74c8655723b1ba',
      'a478b4566be5cb007a5d8ae532c7eeac2cd3be26ad639a65c1dd11b3bf95c51b',
      '34fb46c847bb9df96e5205a39d382f648a6e8dce1e014cd85b4ca6a88d88ed03',
      '424e9661130eeeb05edccfd89125d903eafd4e9f9cdf6d0b88fff6b51df92a69',
      'f24fd3749c1368328e2b149bec149cb6795619f244c5b584e844961215dadd16',
      '670d47ccb9a6cdef180e87d03ef6a3b783c771ecac19fb76c3ba5551ab369da8',
      '4abdd086cac36e8f0519f5fc5ff8d7e9bbe861bbc747ead311a6331bf2271b3f',
    ]);
    const words = `${r.title} ${r.detail}`.toLocaleLowerCase('en-US').match(/[a-z0-9]+/g) ?? [];
    const hits = words.filter((w) => banned.has(createHash('sha256').update(w).digest('hex')));
    expect(hits.length, 'G-178 metninde yasak ad').toBe(0);
  });

  test('G-179 account management is the last requirement and a post-MVP item with the re-login rule (AJA-5814)', () => {
    // The project owner decided account management and the re-login rule on 2 December 2026.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const r = reqs.at(-1)!;
    expect(r.id).toBe('G-179');
    expect.soft(r.phase).toBe('P7');
    expect.soft(r.priority).toBe('MUST');
    expect.soft(r.rail).toBe('R4 Keycloak');
    // Düzey elle seçilmez: P7 fazı "MVP sonrası" düzeyine bağlıdır.
    expect.soft(board.levels.find((l) => l.id === 'post-mvp')!.phases).toContain('P7');
    expect.soft(board.items['G-179']).toEqual({ epic: 'login-product', status: 'unverified', level: 'post-mvp' });
    expect.soft(board.audit.addedAfter).toContain('G-179');
    expect.soft(board.update.reviewed).not.toContain('G-179');
    // Kararın sekiz maddesi ve yeniden giriş kuralı metindedir.
    for (const part of [
      'SaaS sahibi', 'Son kullanıcı', '"Hesabım" sayfaları', 'kendi paneli', 'iki yeri birlikte açabilir',
      'seçim yapmazsa yalnız "Hesabım" sayfaları', 'API ile talimat verir', 'Panel bu veriyi kendine kopyalamaz',
      'tam bir kimlik ve hesap yönetimi ürünü', 'karar notunda',
      'yeniden giriş yapar', 'parola değiştirme', 'iki adımlı doğrulamayı kapatma', 'e-posta değiştirme', 'hesabı silme',
      'açık oturumları kapatma', 'geri kazanım kodlarını yeniden üretme', 'Panel bu adımı atlayamaz',
      'Birinci test', 'İkinci test', 'reddedilir', 'atlatamaz', '2 Aralık 2026 Çarşamba',
    ]) {
      expect.soft(r.detail, part).toContain(part);
    }
  });

  test('G-99 and G-179 follow decision notes 0021 and 0024 (AJA-6414)', () => {
    // Decision note 0021 closed the stock account console on the public address. Decision note 0024 put the account pages in its place.
    const g99 = reqs.find((x) => x.id === 'G-99')!.detail;
    expect.soft(g99).not.toContain('Account Console');
    for (const part of ['"Hesabım" sayfaları', 'G-179', '0021', '0024', 'Frappe User', 'G-57', "'Hesabımı sil' KVKK"]) {
      expect.soft(g99, part).toContain(part);
    }
    const g179 = reqs.find((x) => x.id === 'G-179')!.detail;
    expect.soft(g179).toContain('0024');
    expect.soft(g179).not.toContain('Not henüz birleşmedi.');
  });

  test('G-118 records MIT as the default licence with the legal exception list (AJA-5814)', () => {
    // Proje sahibi 2 Aralık 2026 Çarşamba günü varsayılan lisansı MIT yaptı. İstisnalar kaynağın lisansını korur.
    const d = reqs.find((x) => x.id === 'G-118')!.detail;
    expect.soft(d).toContain("varsayılan lisans MIT'tir");
    expect.soft(d).toContain('2 Aralık 2026 Çarşamba');
    expect.soft(d).not.toContain('lisans seçimi ürün sahibinin açık onayı');
    for (const part of [
      '`press_tr`: AGPL-3.0', '`hrms_tr`: GPL-3.0', '`press_tr_finance`', '`press_ops_bridge`', 'doğrulanmadı',
      '`tr_localization`', 'Apache-2.0', 'magic-link-fork', 'event-listener', "MIT'e çevrilemez",
    ]) {
      expect.soft(d, part).toContain(part);
    }
    // Git yazarlık politikası ve sır kuralı aynı kalemde kalır.
    expect.soft(d).toContain('karacaismail');
    expect.soft(d).toContain('G-112');
  });

  test('G-47 records the daily outbound email quota on the Site Plan field (AJA-6418)', () => {
    // The Business Owner set the quota on Wednesday 2 December 2026 (AJA-6411). The quota lives on the Site Plan field (AJA-6406).
    const r = reqs.find((x) => x.id === 'G-47')!;
    expect.soft(r.title).toContain('Giden e-posta');
    expect.soft(r.detail).not.toContain('App Plan features');
    for (const part of [
      'Başlangıç planı günde 500 e-posta gönderir',
      'Büyüme planı günde 2.000 e-posta gönderir',
      'Kurumsal planda sayı yazılmaz. Sayı teklifte belirlenir',
      'Her alıcı bir e-posta sayılır', 'Sayaç her gün sıfırlanır', 'Kota dolunca o günün gönderimi durur',
      '`Site Plan` kaydındaki `ptr_outbound_email_daily` alanındadır', '`press_tr/plans.py`',
      'toplu tanıtım e-postası için değildir', 'kötüye kullanımı önlemektir', '4 kat',
      'pazar araştırmasına dayanmaz', 'Business Owner', '2 Aralık 2026 Çarşamba', 'AJA-6406',
    ]) {
      expect.soft(r.detail, part).toContain(part);
    }
    // Plan prices do not change with this decision; the documentation page names the same field.
    const page = docs.find((d) => d.slug === 'rail-2-yapilandirma')!.text;
    expect.soft(page).not.toContain('App Plan özelliklerine');
    for (const part of ['ptr_outbound_email_daily', '500', '2.000', 'Her alıcı bir e-posta sayılır']) {
      expect.soft(page, part).toContain(part);
    }
  });

  test('G-166 and K-61 record the price decision; the old K-61 note stays (AJA-5814)', () => {
    // Fiyat Business Owner kararıdır. Karar 2 Aralık 2026 Çarşamba günü kayda girdi.
    const r = reqs.find((x) => x.id === 'G-166')!;
    expect.soft(r.title).not.toContain('açık karar');
    expect.soft(r.detail).not.toContain('açık karardır (K-61)');
    for (const part of [
      'Başlangıç: aylık 49 dolar, 5.000 aylık etkin kullanıcıya kadar',
      'Büyüme: aylık 199 dolar, 25.000 aylık etkin kullanıcıya kadar',
      'Kurumsal: fiyat yazılmaz, sınır teklifte belirlenir',
      'o ay en az bir kez giriş yapan son kullanıcıdır',
      'aylık 400 dolar', 'sekizde biri', 'pazar araştırmasına dayanmaz', 'ilk gerçek müşteri görüşmesinden sonra',
      'Business Owner', '2 Aralık 2026 Çarşamba', 'K-61',
    ]) {
      expect.soft(r.detail, part).toContain(part);
    }
    const decisions = new Map(decisionRows.map((row) => [row[1], row[0]]));
    const k61 = decisions.get('K-61') ?? '';
    // Tarihsel sayfa: eski not silinmez, yeni karar tarihli ek olarak yazılır.
    expect.soft(k61).toContain('Belgede fiyat yazılmaz');
    expect.soft(k61).toContain('Plan, fiyat ve ölçü birimi açık');
    expect.soft(k61).toContain('2 Aralık 2026 Çarşamba günü eki');
    for (const part of ['49 dolar', '5.000', '199 dolar', '25.000', 'aylık etkin kullanıcı', 'Business Owner']) {
      expect.soft(k61, part).toContain(part);
    }
  });

  test('G-166 and K-61 record the unpaid account decision; data deletion stays open (AJA-5805)', () => {
    // Ödeme yapmayan hesabın kararı Business Owner kararıdır. Karar 2 Aralık 2026 Çarşamba günü verildi.
    const d = reqs.find((x) => x.id === 'G-166')!.detail;
    // Eski cümle kalemden çıkar. Yerine tarihli karar girer.
    expect.soft(d).not.toContain('durumu açık kalır');
    for (const part of [
      'Ödeme yapmayan müşteri hesabının kararı 2 Aralık 2026 Çarşamba günü kayda girdi (AJA-5805)',
      // Kararın yedi maddesi.
      '1. Ödeme alınamazsa hesap 14 gün uyarı döneminde kalır',
      'Uyarı döneminde hizmet aynen sürer',
      '2. Sistem uyarı döneminde hesap sahibine e-posta ile haber verir',
      '3. Ödeme 14 günde gelmezse hesap "askıda" olur',
      'paneli yalnız okunur',
      'Yeni son kullanıcı kaydı kapanır',
      '4. Askıdaki hesabın mevcut son kullanıcıları giriş yapmayı sürdürür',
      'ödemenin alınamadığı günden sonraki 30. güne kadar sürer',
      '5. Ödeme 30. güne kadar gelmezse son kullanıcı girişi de durur',
      '6. Ödeme gelince hesap hemen eski durumuna döner',
      '7. Sistem ödeme yüzünden veri silmez',
      // Gerekçe.
      'bir giriş ürünüdür',
      'Giriş birden kesilirse müşterinin bütün uygulaması durur',
      'kesinti iki adımda gelir',
      'Veri silme geri alınamaz',
      'Veri saklama süresi yasal bir konudur',
      '14 gün ve 30 gün ürün kuralıdır',
      'iş süresi tahmini değildir',
      // Veri silme ve veri saklama süresi karara bağlanmaz.
      'Açık karar: veri silme ve veri saklama süresi',
      'O karar verilene kadar veri durur',
    ]) {
      expect.soft(d, part).toContain(part);
    }
    // Fiyat bu kararla değişmez.
    expect.soft(d).toContain('Başlangıç: aylık 49 dolar');
    expect.soft(d).toContain('Büyüme: aylık 199 dolar');

    const decisions = new Map(decisionRows.map((row) => [row[1], row[0]]));
    const k61 = decisions.get('K-61') ?? '';
    // Tarihsel sayfa: eski notlar silinmez, yeni karar satırın sonuna tarihli ek olarak yazılır.
    const oldNote = k61.indexOf('Ödeme yapmayan müşteri hesabının durumu açık kalır');
    const addendum = k61.indexOf('2 Aralık 2026 Çarşamba günü ikinci eki (AJA-5805)');
    expect.soft(oldNote, 'eski not durur').toBeGreaterThan(-1);
    expect.soft(addendum, 'yeni ek eski nottan sonra gelir').toBeGreaterThan(oldNote);
    const tail = addendum > -1 ? k61.slice(addendum) : '';
    for (const part of ['14 gün', '"askıda"', '30. güne kadar', 'veri silmez', 'açık karardır', 'G-166']) {
      expect.soft(tail, part).toContain(part);
    }

    // Pano aynı dalda güncellenir. G-166 Sürüyor kalır: kuralı uygulayan kod P7 işidir.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    expect.soft(board.items['G-166'].status).toBe('in-progress');
    expect.soft(boardHistory()).toContain('AJA-5805');
    expect.soft(boardHistory()).toContain('ödeme yapmayan hesap kararı');
  });

  test('every in-progress item carries a known substatus (AJA-6330)', () => {
    // An in-progress item carries one of three sub-statuses. Evidence decides the sub-status. Without evidence it is "no code".
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    expect(board.substatuses?.map((s) => s.id)).toEqual(['no-code', 'code-no-test', 'live-only']);
    for (const s of board.substatuses ?? []) {
      expect.soft(s.label.trim(), `${s.id} adı`).not.toBe('');
      expect.soft(s.rule.trim(), `${s.id} kuralı`).not.toBe('');
    }
    const known = new Set((board.substatuses ?? []).map((s) => s.id));
    const entries = Object.entries(board.items);
    const missing = entries.filter(([, it]) => it.status === 'in-progress' && it.substatus === undefined).map(([id]) => id);
    expect(missing, 'alt durumu olmayan Sürüyor kalemi').toEqual([]);
    const unknown = entries.filter(([, it]) => it.substatus !== undefined && !known.has(it.substatus)).map(([id, it]) => `${id}: ${it.substatus}`);
    expect(unknown, 'bilinmeyen alt durum').toEqual([]);
    const stray = entries.filter(([, it]) => it.status !== 'in-progress' && it.substatus !== undefined).map(([id]) => id);
    expect(stray, 'Sürüyor olmayan kalemde alt durum').toEqual([]);
    // Examples come from evidence. G-159 is a post-MVP item that lacks only a live trial. G-166 code is P7 work.
    expect.soft(board.items['G-159'].substatus).toBe('live-only');
    expect.soft(board.items['G-38'].substatus).toBe('code-no-test');
    expect.soft(board.items['G-166'].substatus).toBe('no-code');
  });

  test('every done item carries an evidence class, and ayar or dagitim items carry a live check (AJA-6622)', () => {
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    expect(board.evidenceClasses?.map((c) => c.id)).toEqual(EVIDENCE_CLASSES);
    for (const c of board.evidenceClasses ?? []) {
      expect.soft(c.label.trim(), `${c.id} adı`).not.toBe('');
      expect.soft(c.rule.trim(), `${c.id} kuralı`).not.toBe('');
    }
    expect(board.liveCheckOrder, 'alpha sırası karar belgesindeki sıradır').toEqual(LIVE_CHECK_ORDER);
    expect(evidenceClassProblems(board), 'kanıt sınıfı kuralları').toEqual([]);
    const mvpLiveOnly = Object.entries(board.items).filter(([, it]) => it.level === 'mvp' && it.substatus === 'live-only');
    expect(mvpLiveOnly.map(([id]) => id), 'mvp düzeyinde "Yalnız canlı deneme eksik" kalemi').toEqual([]);
    // The new definition of done is written in the board rules.
    const doneRule = board.statuses.find((s) => s.id === 'done')!.rule;
    expect.soft(doneRule).toContain('kanıt sınıfı');
    expect.soft(doneRule).toContain('canlıya eş ortam');
    expect.soft(read('CLAUDE.md')).toContain('liveCheck');
    expect.soft(read('CLAUDE.md')).toContain('canlıya eş ortam');
    expect.soft(read('src/components/TaskBoardRules.astro')).toContain('board.evidenceClasses');
  });

  test('the evidence class check rejects each broken board (AJA-6622)', () => {
    const base: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const withItem = (id: string, patch: (it: TaskItem) => void) => {
      const copy: TaskBoard = structuredClone(base);
      patch(copy.items[id]);
      return evidenceClassProblems(copy);
    };
    const evidence = base.items['G-11'].evidence!;
    const liveCheck = (): LiveCheck => ({
      environment: 'alpha',
      script: 'atonota/corecore:deploy/live/g112.sh',
      parityTest: 'atonota/corecore:deploy/parity/test_g112.py',
      order: 1,
      result: null,
    });
    const finish = (it: TaskItem, cls: string | undefined, live?: unknown) => {
      it.status = 'done';
      delete it.substatus;
      delete it.missingEvidence;
      it.evidence = evidence;
      if (cls === undefined) delete it.evidenceClass;
      else it.evidenceClass = cls;
      if (live !== undefined) it.liveCheck = live as LiveCheck;
    };
    // An MVP item that lacks only a live trial fails the check.
    expect(withItem('G-112', (it) => (it.substatus = 'live-only'))).toEqual(['G-112: mvp düzeyinde "Yalnız canlı deneme eksik"']);
    // A done item without an evidence class fails the check.
    expect(withItem('G-11', (it) => delete it.evidenceClass)).toEqual(['G-11: Bitti kalemde kanıt sınıfı yok']);
    expect(withItem('G-11', (it) => (it.evidenceClass = 'belge'))).toEqual(['G-11: bilinmeyen kanıt sınıfı belge']);
    // A done item in class ayar or dagitim without a live check fails the check.
    expect(withItem('G-112', (it) => finish(it, 'dagitim'))).toEqual(['G-112: dagitim sınıfındaki Bitti kalemde liveCheck yok']);
    expect(withItem('G-40', (it) => finish(it, 'ayar'))).toEqual(['G-40: ayar sınıfındaki Bitti kalemde liveCheck yok']);
    // A complete live check passes. Each of the five fields is required.
    expect(withItem('G-112', (it) => finish(it, 'dagitim', liveCheck()))).toEqual([]);
    for (const key of LIVE_CHECK_KEYS) {
      const live: Record<string, unknown> = liveCheck();
      delete live[key];
      expect(withItem('G-112', (it) => finish(it, 'dagitim', live)), `liveCheck.${key} eksik`).toEqual([`G-112: liveCheck.${key} yok`]);
    }
    for (const key of ['environment', 'script', 'parityTest']) {
      expect(withItem('G-112', (it) => finish(it, 'dagitim', { ...liveCheck(), [key]: ' ' })), `liveCheck.${key} boş`).toEqual([
        `G-112: liveCheck.${key} boş`,
      ]);
    }
    // The order is the alpha order of the decision. G-112 is first and G-156 is seventh.
    expect(withItem('G-112', (it) => finish(it, 'dagitim', { ...liveCheck(), order: 2 }))).toEqual(['G-112: liveCheck.order alpha sırası 1 olmalı']);
    expect(withItem('G-156', (it) => finish(it, 'dagitim', { ...liveCheck(), order: 7 }))).toEqual([]);
    expect(withItem('G-43', (it) => finish(it, 'ayar', { ...liveCheck(), order: 4 }))).toEqual([]);
    // The result stays null until alpha is installed.
    expect(withItem('G-112', (it) => finish(it, 'dagitim', { ...liveCheck(), result: 'pass' }))).toEqual([
      'G-112: liveCheck.result alpha kurulana kadar null kalır',
    ]);
    // A live check belongs only to a done item in class ayar or dagitim.
    expect(withItem('G-11', (it) => (it.liveCheck = liveCheck()))).toEqual(['G-11: kod kalemde liveCheck']);
    expect(withItem('G-112', (it) => (it.liveCheck = liveCheck()))).toEqual(['G-112: Bitti olmayan kalemde liveCheck']);
    expect(withItem('G-112', (it) => (it.missingEvidence = ' '))).toEqual(['G-112: eksik kanıt yalnız sınıfı olan bitmemiş kalemde ve dolu yazılır']);
  });

  test('the ten locked items carry their class and missing evidence (AJA-6622)', () => {
    // The evidence comes from the Team B work in AJA-6571. Until then the board names the missing evidence.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    expect(board.liveCheckOrder.flat().sort(), 'alpha sırası 10 kalemi kapsar').toEqual(Object.keys(LOCKED_ITEMS).sort());
    for (const [id, cls] of Object.entries(LOCKED_ITEMS)) {
      const it = board.items[id];
      expect.soft(it.evidenceClass, `${id} sınıfı`).toBe(cls);
      if (it.status !== 'done') expect.soft(filled(it.missingEvidence), `${id} eksik kanıtı`).toBe(true);
    }
  });

  test('live trial debt list shows open debts in alpha order (AJA-6623)', () => {
    // A debt is open while liveCheck.result is null. Rows follow the alpha order; items in one step keep the requirement order.
    const live = (order: number, result: unknown = null) => ({ environment: 'alpha', script: 's.sh', parityTest: 't.py', order, result });
    const list = [
      { id: 'G-1', title: 'Bir' },
      { id: 'G-2', title: 'İki' },
      { id: 'G-3', title: 'Üç' },
      { id: 'G-4', title: 'Dört' },
      { id: 'G-5', title: 'Beş' },
    ];
    const rows = liveCheckDebt(list, {
      'G-1': { liveCheck: live(7) },
      'G-2': {},
      'G-3': { liveCheck: live(1, 'pass') },
      'G-4': { liveCheck: live(4) },
      'G-5': { liveCheck: live(4) },
    });
    expect(rows).toEqual([
      { id: 'G-4', title: 'Dört', environment: 'alpha', order: 4 },
      { id: 'G-5', title: 'Beş', environment: 'alpha', order: 4 },
      { id: 'G-1', title: 'Bir', environment: 'alpha', order: 7 },
    ]);
    // The page count equals the number of open debts in the data.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const open = Object.values(board.items).filter((it) => it.liveCheck !== undefined && it.liveCheck.result === null);
    expect(liveCheckDebt(reqs, board.items)).toHaveLength(open.length);
    expect(read('src/components/TaskBoardRules.astro')).toContain('liveCheckDebt(');
  });

  test('live trial debt list tells its two empty states apart (AJA-6714)', () => {
    const live = (result: unknown) => ({ environment: 'alpha', script: 's.sh', parityTest: 't.py', order: 1, result });
    const none = 'Ayar ya da Dağıtım sınıfında Bitti olan görev henüz yoktur. Bu yüzden liste boştur.';
    const closed = 'Bütün canlı denemelerin sonucu yazıldı. Açık borç kalmadı.';
    // No item carries liveCheck: no debt was ever opened.
    expect(liveCheckEmptyText({})).toBe(none);
    expect(liveCheckEmptyText({ 'G-1': {}, 'G-2': {} })).toBe(none);
    // Every liveCheck has a result: all debts are closed.
    expect(liveCheckEmptyText({ 'G-1': { liveCheck: live('pass') }, 'G-2': {}, 'G-3': { liveCheck: live('fail') } })).toBe(closed);
    // An open debt means the list is not empty; the page draws the table.
    expect(liveCheckEmptyText({ 'G-1': { liveCheck: live('pass') }, 'G-2': { liveCheck: live(null) } })).toBeNull();
    // The page takes the sentence from the same function and keeps no copy of it.
    const page = read('src/components/TaskBoardRules.astro');
    expect(page).toContain('liveCheckEmptyText(');
    expect(page).not.toContain('Bu yüzden liste boştur');
  });

  test('update note stays short; the long history lives in its own file (AJA-6330)', () => {
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    expect(board.update.note.length, `update.note en çok ${UPDATE_NOTE_MAX} karakter`).toBeLessThanOrEqual(UPDATE_NOTE_MAX);
    expect(existsSync(new URL(HISTORY_FILE, root)), `${HISTORY_FILE} yok`).toBe(true);
    const history: BoardHistory = JSON.parse(read(HISTORY_FILE));
    expect(history.entries.length, 'geçmiş kaydı boş').toBeGreaterThan(0);
    for (const e of history.entries) {
      expect.soft(e.until, 'until YYYY-AA-GG').toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect.soft(e.note.trim(), 'geçmiş not boş').not.toBe('');
    }
    // The moved note is not lost: the history file keeps the trace of the last board reading.
    expect(boardHistory()).toContain('AJA-5398');
  });

  test('update records the kaizen counts of merges read and merges without a requirement (AJA-6330)', () => {
    const u = (JSON.parse(read('src/data/task-board.json')) as TaskBoard).update;
    for (const key of ['mergesRead', 'mergesWithoutRequirement'] as const) {
      expect(typeof u[key], `update.${key} sayı`).toBe('number');
      expect(Number.isInteger(u[key]) && u[key] >= 0, `update.${key} negatif olmayan tam sayı`).toBe(true);
    }
    expect(u.mergesWithoutRequirement, 'bağsız birleşme okunan birleşmeyi aşamaz').toBeLessThanOrEqual(u.mergesRead);
  });

  test('task board update names a commit that is an ancestor of HEAD', () => {
    // Pano güncel kalır: gereksinimi bitiren ya da ilerleten dal, aynı dalda task-board.json kaydını ve update
    // bloğunu da günceller. update.commit depoda olmalı ve HEAD'in atası olmalı; tarih denetim tarihinden önce olamaz.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const u = board.update;
    const a = board.audit;
    expect(u.date, 'update.date YYYY-AA-GG').toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(`${u.date}T00:00:00Z`)), 'update.date geçerli tarih').toBe(false);
    expect(u.date >= a.date, 'güncelleme denetimden önce olamaz').toBe(true);
    expect(u.commit, 'update.commit').toMatch(/^[0-9a-f]{7,40}$/);
    expect(a.commit, 'audit.commit').toMatch(/^[0-9a-f]{7,40}$/);
    expect(u.note.trim(), 'update.note').not.toBe('');
    expect([...releaseShape('update', u.release), ...releaseShape('audit', a.release)], 'release biçimi').toEqual([]);
    // Sığ kopyada da koşar: commit yerelde yoksa release eşlemesi ve yayın commit'i denetlenir (evidenceProblems).
    expect(
      [...evidenceProblems('update', u.commit, u.release), ...evidenceProblems('audit', a.commit, a.release)],
      'update ve audit commit geçmişi',
    ).toEqual([]);
    // Güncelleme denetimden sonra gelir: iki commit de varsa update.commit audit.commit'in torunudur (K-2).
    if (hasCommit(u.commit) && hasCommit(a.commit)) {
      expect(gitOk('merge-base', '--is-ancestor', a.commit, u.commit), `update.commit ${u.commit}, audit.commit ${a.commit} torunu`).toBe(true);
    }
  });

  test('backend evidence names the new repository and a pinned source list (AJA-5308)', () => {
    // Liste metafrappe/backend deposunun sabit bir commit'ini ve o commit'te var olan dosyaları taşır.
    expect(backendSources.repository).toBe('metafrappe/backend');
    expect(backendSources.ref).toBe('main');
    expect(backendSources.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(backendSources.files, 'liste sıralı ve tekrarsız').toEqual([...new Set(backendSources.files)].sort());
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const used = new Set(
      Object.values(board.items)
        .flatMap((it) => it.evidence?.tests ?? [])
        .filter((t) => t.startsWith(BACKEND_PREFIX))
        .map((t) => t.slice(BACKEND_PREFIX.length)),
    );
    expect(used.size, 'en az bir backend kanıtı').toBeGreaterThan(0);
    expect(backendSources.files.filter((f) => !used.has(f)), 'kullanılmayan liste kaydı').toEqual([]);
    expect(evidencePathProblems('X', 'backend/apps/a/test_x.py')).toHaveLength(1);
    expect(evidencePathProblems('X', `${BACKEND_PREFIX}apps/yok/test_x.py`)).toHaveLength(1);
    expect(evidencePathProblems('X', 'tests/consistency.spec.ts')).toEqual([]);
  });

  test('evidence from another repository is checked by shape only (AJA-5528)', () => {
    // Örnek değerler uydurmadır. Biçim denetimi ağa çıkmaz; gerçek commit ayrı betikle ağdan doğrulanır.
    const other = {
      repo: 'atonota/corecore',
      commit: '1a2b3c4d',
      release: { pr: 12, commit: '5e6f7a8b' },
      tests: ['apps/platform_core/tests/test_ornek.py'],
    };
    // Geçerli kayıt: test dosyası bu kopyada aranmaz, bu deponun yayın commit'i denetimi çalışmaz.
    expect(evidenceShapeProblems('iyi', other), 'başka depo kanıtı').toEqual([]);
    expect(evidenceHistoryProblems('iyi', other), 'yayın commit denetimi çalışmaz').toEqual([]);
    // Her kural bir bozuk örnekle düşer.
    const broken: [string, unknown][] = [
      ['izin listesinde olmayan depo', { ...other, repo: 'atonota/baska' }],
      ['bu deponun adı yazılmaz', { ...other, repo: 'karacaismail/frappesetup' }],
      ['depo adı biçimi', { ...other, repo: 'corecore' }],
      ['release null olamaz', { ...other, release: null }],
      ['release.pr sayı olur', { ...other, release: { pr: '12', commit: '5e6f7a8b' } }],
      ['release.commit biçimi', { ...other, release: { pr: 12, commit: 'main' } }],
      ['commit biçimi', { ...other, commit: 'HEAD' }],
      ['test listesi boş', { ...other, tests: [] }],
      ['mutlak test yolu', { ...other, tests: ['/etc/passwd'] }],
      ['depodan çıkan test yolu', { ...other, tests: ['../frappesetup/tests/x.py'] }],
      ['bilinmeyen alan', { ...other, branch: 'main' }],
    ];
    for (const [name, ev] of broken) expect(evidenceShapeProblems('bozuk', ev), name).not.toEqual([]);
    // Alan yoksa kanıt bu depodadır. Bugünkü denetim aynen sürer: dosya yoksa ve commit uydurmaysa düşer.
    const home = { commit: '1a2b3c4d', release: null, tests: ['apps/platform_core/tests/test_ornek.py'] };
    expect(evidenceShapeProblems('yerel', home), 'yerel kanıtta dosya aranır').not.toEqual([]);
    if (!isShallow()) expect(evidenceHistoryProblems('yerel', home), 'yerel kanıtta geçmiş denetlenir').not.toEqual([]);
  });

  test('evidence text names the repository and links its pull request (AJA-5528)', () => {
    const home = 'https://github.com/karacaismail/frappesetup';
    const other = evidenceView(['1a2b3c4d', 12, 'test_ornek.py', 'atonota/corecore'], home);
    const otherText = other.lead + (other.link?.text ?? '') + other.tail;
    expect(otherText).toContain('atonota/corecore');
    expect(otherText).not.toContain('backend dalındadır');
    expect(other.link?.href).toBe('https://github.com/atonota/corecore/pull/12');
    // Bugünkü kanıt metni değişmez.
    const own = evidenceView(['1a2b3c4d', 59, 'x.spec.ts'], home);
    expect(own.lead).toBe("Kanıt: Denetim commit'i 1a2b3c4d backend dalındadır. ");
    expect(own.link).toEqual({ text: 'PR #59 ile yayımlandı', href: `${home}/pull/59` });
    expect(evidenceView(['1a2b3c4d', 0, 'x.spec.ts'], home).tail).toBe('Henüz yayımlanmadı. Test: x.spec.ts.');
  });

  test('brand merge review preserves released product evidence and incomplete delivery', () => {
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const product = board.items['G-157'];
    expect.soft(product.status).toBe('done');
    expect.soft(product.evidence).toEqual({
      commit: '18a9fff8',
      release: { pr: 23, commit: '22e70ad7' },
      tests: [
        'metafrappe/backend:identity/atonota_login/tests/test_product_boundary.py',
        'metafrappe/backend:identity/keycloak/themes/atonota/test/tests/brand.spec.ts',
      ],
    });
    expect.soft(boardHistory()).toContain('Marka ayarı 30494610 birleşmesiyle geldi.');
    expect.soft(boardHistory()).toContain('backend/brand.env');
    expect.soft(boardHistory()).toContain('backend/brand-exclusions.txt');
    // A shared brand setting does not finish mail delivery, theme acceptance or live DNS.
    for (const id of ['G-47', 'G-80', 'G-158']) {
      expect.soft(board.items[id].status, id).toBe('in-progress');
      expect.soft(boardHistory(), id).toContain(`${id} için kanıt 30494610`);
    }
    // G-17 started later in the backend repository (corecore PR 60, AJA-5398); real delivery is still untested.
    expect.soft(board.items['G-17'].status).not.toBe('done');
    expect.soft(board.items['G-2'].status).toBe('not-started');
  });

  test('PR 59 release reading is recorded without altering released evidence (AJA-978)', () => {
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    expect(boardHistory()).toContain('PR 59 yayını okundu (AJA-978).');
    expect(boardHistory()).toContain("Yayın commit'i f2e3a401 commit'idir.");
    expect(boardHistory()).toContain("Kaynak commit 3b818084 commit'idir.");
    expect(boardHistory()).toContain('hiçbir release alanı değişmedi.');
    const pr59Items = Object.entries(board.items).filter(([, it]) => it.evidence?.release?.pr === 59);
    expect(pr59Items, 'PR 59 release alanı atanmış kayıt olmamalı').toEqual([]);
  });

  test('a GitHub pull request merge counts as the release of a commit it brought to main (AJA-6877)', () => {
    // Some work skips the backend branch: the work branch reaches main through a pull request.
    // The release commit is then the PR merge commit, and the evidence commit must arrive through that PR.
    test.skip(isShallow() || !hasCommit('019e5e65') || !hasCommit('a57c0b7b'), 'PR 130 geçmişi bu kopyada yok.');
    expect(evidenceProblems('pr', 'a57c0b7b', { pr: 130, commit: '019e5e65' }), 'PR 130 yayını').toEqual([]);
    expect(evidenceProblems('pr', 'a57c0b7b', { pr: 129, commit: '019e5e65' }), 'yanlış PR numarası').not.toEqual([]);
    // The PR 128 commit was already on main before PR 130 merged.
    expect(evidenceProblems('pr', '72420d86', { pr: 130, commit: '019e5e65' }), 'PR ile gelmeyen commit').not.toEqual([]);
  });

  test('fabricated evidence commits fail in full history', () => {
    // Uydurma commit kodu tam geçmişte geçmez (inceleme r2-1, E-1). release null olsa da geçmez.
    // Sığ kopyada geçmiş yoktur; orada bu denetim koşamaz.
    test.skip(isShallow(), 'Sığ kopya: commit geçmişi yok.');
    const fake = { pr: 18, commit: '1d3e6344' };
    for (const c of ['deadbeef', 'abcdef12']) {
      expect(evidenceProblems('sahte', c, null), `${c}, release null`).not.toEqual([]);
      expect(evidenceProblems('sahte', c, fake), `${c}, release dolu`).not.toEqual([]);
    }
    // Yayın commit'i uydurmaysa da geçmez (inceleme r2-1, K-1).
    expect(evidenceProblems('sahte', '36afb874', { pr: 18, commit: 'abcdef12' }), 'uydurma yayın commit').not.toEqual([]);
  });

  test('main copy with local backend history accepts released evidence (AJA-1371)', () => {
    // Ana dal kopyasında yerel backend dalı da olabilir. Kanıt commit'i o zaman yerelde vardır.
    // Commit ana dalın geçmişinde yoktur, çünkü ana dala yayın commit'iyle gelir. Bu commit'i yayın kabul ettirir.
    // Denetim ana dal ucunun pano dosyasıyla, HEAD yerine ana dal ucuna göre koşar.
    test.skip(isShallow(), 'Sığ kopya: commit geçmişi yok.');
    const main = mainRef();
    test.skip(main === null, 'origin/main yok.');
    test.skip(!hasBackendHistory(), 'Yerel backend geçmişi yok.');
    const board: TaskBoard = JSON.parse(git('show', `${main}:src/data/task-board.json`));
    // Başka depo kanıtı bu deponun geçmişinde aranmaz (AJA-5528).
    const done = Object.entries(board.items).filter(([, it]) => it.status === 'done' && !it.evidence?.repo);
    const evidence = done.map(([id, it]) => [id, it.evidence!.commit, it.evidence!.release] as const);
    evidence.push(['update', board.update.commit, board.update.release], ['audit', board.audit.commit, board.audit.release]);
    // Senaryo gerçek olmalı: en az bir kanıt commit'i yerelde var ama ana dal geçmişinde yok.
    expect(
      evidence.some(([, c]) => hasCommit(c) && !gitOk('merge-base', '--is-ancestor', c, main!)),
      'ana dal geçmişinde olmayan yerel kanıt commit',
    ).toBe(true);
    expect(evidence.flatMap(([id, c, rel]) => evidenceProblems(id, c, rel, main!)), 'ana dal kopyası').toEqual([]);
    // Kural gevşemez: uydurma commit yine düşer.
    for (const c of ['deadbeef', 'abcdef12']) {
      expect(evidenceProblems('sahte', c, null, main!), `${c}, release null`).not.toEqual([]);
      expect(evidenceProblems('sahte', c, { pr: 18, commit: '1d3e6344' }, main!), `${c}, release dolu`).not.toEqual([]);
    }
    // Yayımlanmamış backend commit'i de yine düşer. Örnek: hiçbir ana dal yayınının adlandırmadığı backend ucu.
    const tip = gitOk('rev-parse', '--verify', '--quiet', 'refs/heads/backend') ? git('rev-parse', 'refs/heads/backend') : null;
    if (tip && !gitOk('merge-base', '--is-ancestor', tip, main!) && !releaseMessages(main!).some((e) => namesCommit(e.body, tip))) {
      expect(evidenceProblems('yayımlanmamış', tip, null, main!), 'yayımlanmamış, release null').not.toEqual([]);
      expect(evidenceProblems('yayımlanmamış', tip, { pr: 18, commit: '1d3e6344' }, main!), 'yayımlanmamış, uydurma yayın').not.toEqual([]);
    }
  });

  test('task board names environments, not staging', () => {
    // Backend'de staging ortamı yoktur; canlı ortamlar alpha, beta, rc ve prod'dur. Pano kuralları ortam adını yazar.
    expect(read('src/data/task-board.json')).not.toMatch(/staging/i);
  });

  test('published retention, AI safeguards and decision caveats remain documented', () => {
    const text = (slug: string) => docs.find((doc) => doc.slug === slug)!.text;
    // AJA-5650 decision (AJA-5665, AJA-5678): conversation content is not stored.
    // Only the session_id summary is deleted after 90 days; the date and user stay in the log line for 365 days.
    const g87 = reqs.find((req) => req.id === 'G-87')!.detail;
    const g52 = reqs.find((req) => req.id === 'G-52')!.detail;
    for (const body of [text('rail-5-ai'), g87, g52]) {
      expect(body).toContain('Konuşma içeriği saklanmaz.');
      expect(body).toContain('AI Action Log ve AI Usage Log, konuşmanın kimliğini özet olarak tutar.');
      expect(body).toContain('Bu konuşma bağı 90 gün sonra silinir');
      expect(body).not.toMatch(/üst veri/i);
      expect(body).not.toMatch(/konuşma içeriği 90 gün/i);
      expect(body).not.toContain('Ajan veritabanı');
    }
    expect(g87).toContain('Günlük satırları 365 gün saklanır.');

    const k9 = text('kararlar').split('\n').find((line) => line.startsWith('| K9 |'));
    const homeCard = read('src/pages/index.astro').split('\n').find((line) => line.includes("id: 'K9'"));
    for (const decision of [k9, homeCard]) {
      expect(decision).toContain('AI eylemleri aynı sunucu izinlerinden geçer.');
      expect(decision).toContain('Yazma eylemleri önizleme ve onay gerektirir.');
      expect(decision).toContain('Sistem her eylemi denetim kaydına yazar.');
      expect(decision).toContain('KVKK uyumu zorunlu');
    }

    const introduction = text('acik-kararlar').split('\n## ')[0];
    expect(introduction).toContain('Kararlar üç türdür ve **Tür** sütununda yazılıdır');
    expect(introduction).toContain('"Öneri" sütunundaki sayılar ölçülmüş kapasite veya kabul edilmiş taahhüt değildir.');
  });

  test('revised rows retain their original ids and decision links', () => {
    // Bunlar incelemede karşılaştırılan önceki satırların bağlarıdır. CI için bir Git dalı gerekmez.
    const originalLinks: Record<string, string[]> = {
      'G-12': ['G-120'],
      'G-57': ['G-120'],
      'G-64': ['G-52'],
      'G-77': ['G-124', 'G-148', 'G-16', 'G-82', 'K-25'],
      'G-78': ['G-57'],
      'G-81': ['G-152'],
      'G-83': ['G-15'],
      'G-87': ['G-64'],
      'G-88': ['G-137'],
      'G-90': ['G-116'],
      'G-110': ['G-3'],
      'G-116': ['G-24', 'G-52'],
      'G-148': ['G-28', 'K-25'],
      'SA-41': ['G-22', 'K-13', 'SA-19', 'SA-21'],
    };
    const linksById = new Map(reqs.map((req) => [req.id, req.detail.match(/\b(?:G-|SA-|K-|X-)\d+\b/g) ?? []]));
    const missing = Object.entries(originalLinks).flatMap(([id, links]) => {
      const current = linksById.get(id);
      return current ? links.filter((link) => !current.includes(link)).map((link) => `${id} → ${link}`) : [id];
    });
    expect(missing).toEqual([]);

    const decisions = new Map(decisionRows.map((row) => [row[1], row[0]]));
    for (const [id, links] of Object.entries({ 'K-6': ['G-80', 'G-152'], 'K-8': ['G-43'], 'K-41': ['G-78', 'K-8'] })) {
      for (const link of links) expect(decisions.get(id), `${id} → ${link}`).toContain(link);
    }
  });

  test('revised approval and identity rules retain their acceptance conditions', () => {
    const requirements = new Map(reqs.map((req) => [req.id, req.detail]));
    const approval = requirements.get('G-86');
    for (const rule of [
      'approve_proposal', 'İnsan oturumu', 'fiyat sürümü', 'yeniden önizleme',
      'Otomatik zincirleme yazma yasaktır', 'silme', 'iptal', 'submit', 'toplu güncelleme',
      'ödeme', 'dış sisteme gönderim', 'tekrar gönderim', 'süresi dolan', 'değişen belge', 'başka kullanıcı',
    ]) expect(approval?.toLocaleLowerCase('tr'), `G-86: ${rule}`).toContain(rule.toLocaleLowerCase('tr'));

    const pressLogin = requirements.get('G-12');
    for (const endpoint of [
      'signup', 'send_otp', 'verify_otp', 'send_login_link', 'login_using_key',
      'reset_password', 'enable_2fa', 'verify_2fa', 'product_trial.send_verification_code_for_login',
      'Press Vue `/dashboard` yalnız iç ağa açıktır', 'Press 2FA kapalı, Keycloak MFA açık kalır',
    ]) expect(pressLogin, `G-12: ${endpoint}`).toContain(endpoint);

    for (const rule of ['K-25', 'açık', 'PKCE S256']) expect(requirements.get('G-77')).toContain(rule);
    for (const rule of ['yetki gereksinimi', 'yıkıcı', 'ücretli']) expect(requirements.get('G-84')).toContain(rule);
    for (const setting of ['enable_onboarding=0', 'disable_system_update_notification=1', 'disable_change_log_notification=1']) {
      expect(requirements.get('G-53')).toContain(setting);
    }
    expect(requirements.get('G-90')).toContain('Rail 6 ile aynı maskeleme sözlüğü');
  });

  test('requirement ids are unique, contiguous and well formed', () => {
    expect(ids.size).toBe(reqs.length);
    for (const prefix of ['G', 'SA']) {
      const nums = reqs.filter((r) => r.id.startsWith(`${prefix}-`)).map((r) => Number(r.id.split('-')[1])).sort((a, b) => a - b);
      expect(nums, `${prefix} serisi boşluksuz`).toEqual(nums.map((_, i) => i + 1));
    }
    const phaseIds = new Set(phases.map((p) => p.id));
    for (const r of reqs) {
      expect(r.title.trim(), r.id).not.toBe('');
      expect(r.detail.trim(), r.id).not.toBe('');
      expect((r.owner ?? '').trim(), `${r.id} sahibi`).not.toBe('');
      expect(['MUST', 'SHOULD', 'MAY'], `${r.id} öncelik`).toContain(r.priority);
      expect(phaseIds.has(r.phase), `${r.id} fazı ${r.phase}`).toBe(true);
      expect(['native', 'configure', 'develop', 'integrate'], `${r.id} kaynak`).toContain(r.source);
      expect(RAILS, `${r.id} ray`).toContain(r.rail);
    }
  });

  test('every G/SA reference in pages and requirement details exists', () => {
    const missing: string[] = [];
    const scan = (where: string, text: string) => {
      for (const m of text.matchAll(/\b(G|SA)-(\d+)\b/g)) {
        const id = `${m[1]}-${m[2]}`;
        if (!ids.has(id)) missing.push(`${where}: ${id}`);
      }
    };
    for (const d of docs) scan(d.slug, d.text);
    for (const r of reqs) scan(r.id, r.detail);
    expect(missing).toEqual([]);
  });

  test('decision ids are unique', () => {
    const seen = new Set<string>();
    const duplicates = new Set<string>();
    for (const [, id] of decisionRows) {
      if (seen.has(id)) duplicates.add(id);
      seen.add(id);
    }
    expect([...duplicates]).toEqual([]);
  });

  test('every K decision reference has a documented decision', () => {
    const defined = new Set(decisionRows.map((row) => row[1]));
    const missing: string[] = [];
    const scan = (where: string, text: string) => {
      for (const m of text.matchAll(/\bK-(\d+)\b/g)) if (!defined.has(`K-${m[1]}`)) missing.push(`${where}: K-${m[1]}`);
    };
    for (const d of docs) scan(d.slug, d.text);
    for (const r of reqs) scan(r.id, r.detail);
    expect(missing).toEqual([]);
  });

  test('all document embeds render once without placeholders', () => {
    for (const doc of docs) {
      const names = [...doc.text.matchAll(/<div data-embed="([a-z0-9-]+)"><\/div>/g)].map((match) => match[1]);
      expect(new Set(names).size, doc.slug).toBe(names.length);
      if (names.length === 0) continue;
      const html = read(`dist/${doc.slug}/index.html`);
      expect(html, doc.slug).not.toMatch(/<[^>]*\sdata-embed=/);
      const sources = [...html.matchAll(/data-embed-source="([a-z0-9-]+)"/g)].map((match) => match[1]);
      expect(sources, doc.slug).toEqual(names);
    }
  });

  test('internal links point to existing pages and anchors', () => {
    const slugs = new Set(docs.map((d) => d.slug));
    // Çapalar derlenmiş HTML'deki gerçek id'lere karşı denetlenir (başlık kimliği üreticisi kaynakta tahmin edilmez).
    const anchorCache = new Map<string, Set<string>>();
    const anchorsOf = (slug: string) => {
      if (!anchorCache.has(slug)) {
        const html = readFileSync(new URL(slug ? `dist/${slug}/index.html` : 'dist/index.html', root), 'utf8');
        anchorCache.set(slug, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
      }
      return anchorCache.get(slug)!;
    };
    const broken: string[] = [];
    let anchors = 0;
    const check = (from: string, slug: string, fragment?: string) => {
      if (slug && !slugs.has(slug)) return broken.push(`${from} → ${slug}`);
      if (!fragment) return;
      anchors++;
      if (!anchorsOf(slug).has(decodeURIComponent(fragment))) broken.push(`${from} → ${slug || '/'}#${fragment}`);
    };
    for (const d of docs) {
      for (const m of d.text.matchAll(/\]\(\/frappesetup\/([^/)#]*)\/?(?:#([^)\s]+))?\)/g)) check(d.slug, m[1], m[2]);
      for (const m of d.text.matchAll(/\]\(#([^)\s]+)\)/g)) check(d.slug, d.slug, m[1]);
    }
    expect(anchors, 'en az bir çapa denetlenmeli').toBeGreaterThan(0);
    expect(broken).toEqual([]);
  });

  test('G-11 lists press_tr.api methods one by one, without a wildcard path', () => {
    const g11 = reqs.find((r) => r.id === 'G-11')!;
    const text = `${g11.title} ${g11.detail}`;
    // İş sahibi liste yolunu seçti: kod izinli yöntemleri tek tek listeler.
    expect(text).not.toMatch(/ALLOWED_WILDCARD_PATHS/);
    expect(text).not.toMatch(/press_tr\.api\.`/);
    expect(g11.detail).toMatch(/tek tek listelenir/);
    expect(g11.detail).toMatch(/[Jj]oker yol kullanılmaz/);
    for (const kept of ['iyzico', 'ALLOWED_DOCTYPES', 'Method Permission', 'negatif test']) expect(g11.detail, kept).toContain(kept);
  });

  test('rail-1-press access step lists press_tr.api methods one by one, without a wildcard path (AJA-3587)', () => {
    const rail1 = docs.find((d) => d.slug === 'rail-1-press')!.text;
    const access = rail1.split('\n').find((line) => line.includes('**Erişim**'));
    expect(access, 'Erişim maddesi').toBeTruthy();
    // G-11 joker yolu kaldırdı. Belge de `press_tr.api.` joker yolunu anlatmamalı.
    expect(rail1).not.toMatch(/`press_tr\.api\.`/);
    expect(access).toMatch(/joker yol kullanılmaz/);
    expect(access!.replace('joker yol kullanılmaz', '')).not.toMatch(/wildcard|joker/i);
    expect(access).toMatch(/ALLOWED_PATHS/);
    expect(access).toMatch(/tek tek/);
    for (const kept of ['iyzico', 'ALLOWED_DOCTYPES', 'get_list_query', 'X-IYZ-SIGNATURE-V3']) expect(access, kept).toContain(kept);
  });

  test('G-79 shows the form on the Press trial page and keeps direct sign-up closed (AJA-3556)', () => {
    const g79 = reqs.find((r) => r.id === 'G-79')!;
    // AJA-3547 tasarımı: formu Press /trial/ sayfası gösterir, Keycloak kayıt sayfası kapalı kalır.
    expect(g79.title).toBe('Kayıt, davet ve çoklu uygulama tek hesap akışı');
    expect(g79.detail).not.toMatch(/Keycloak kayıt sayfası/);
    expect(g79.detail).toContain('`/trial/`');
    expect(g79.detail).toMatch(/[Dd]oğrudan kayıt kapalıdır/);
    expect(g79.detail).toMatch(/e-posta doğrulaması ve parola/);
    for (const kept of ['press_tr.api.trial.start', 'identity-sync', 'execute actions email', 'Website User', 'Geçici e-posta'])
      expect(g79.detail, kept).toContain(kept);
  });

  test('G-163 records the open risk of the trial path until the P7 gate (AJA-5055)', () => {
    const g163 = reqs.find((r) => r.id === 'G-163')!;
    // Mimari karar (AJA-3554): deneme ilk anahtar kaydını istemez; kapı P7'de gelir, o güne kadar açık risk vardır.
    expect(g163.title).toBe('Güçlü giriş, kurtarma, cihaz ve çıkış');
    expect(g163.phase).toBe('P7');
    expect(g163.detail).toMatch(/açık bir risk vardır/);
    expect(g163.detail).toMatch(/Deneme başlarken ilk anahtar kaydı istenmez/);
    expect(g163.detail).toMatch(/yalnız parolayla çalışır/);
    for (const gate of ['ödeme bilgisi', 'ücretli plan', 'üye daveti', 'rol verme', 'API anahtarı', 'site silme', 'takım devri'])
      expect(g163.detail, gate).toContain(gate);
    for (const kept of ['geçiş anahtarı', 'donanım anahtarı', 'Hesap kurtarma', 'Cihazı unutmak', 'Erişim belirteci', 'Frappe oturumlarını'])
      expect(g163.detail, kept).toContain(kept);
  });

  test('phase decisions from the evaluation report hold (Y-01, Y-02)', () => {
    const phaseOf = (id: string) => reqs.find((r) => r.id === id)!.phase;
    // P2 kabulü operasyon sitesi finans çekirdeğine dayanır: çekirdek P2'de, P6'da değil.
    for (const id of ['SA-17', 'SA-18', 'SA-19', 'SA-21', 'SA-22', 'SA-23', 'SA-34', 'SA-35', 'SA-41']) expect(phaseOf(id), id).toBe('P2');
    // İlk dikey dilimin AI ve destek adımları P1 prototipleridir; tam teslimler sonraki fazda.
    expect(phaseOf('G-129')).toBe('P1');
    expect(phaseOf('SA-40')).toBe('P1');
    // P0 çıkışı yalnız P0 kalemlerine dayanır: Press'e Keycloak girişi (G-12) P1'dedir.
    expect(phaseOf('G-12')).toBe('P1');
    const p0exit = JSON.stringify(phases.find((p) => p.id === 'P0'));
    expect(p0exit).not.toMatch(/Press'e (sosyal )?giriş/);
  });

  test('panel roles G-168, G-169 and G-170 are P1 items after the MVP (AJA-827)', () => {
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    for (const id of ['G-168', 'G-169', 'G-170']) {
      const r = reqs.find((x) => x.id === id)!;
      expect(r.priority, id).toBe('MUST');
      expect(r.phase, id).toBe('P1');
      // The 16 December 2026 decision moved the reseller and panel role items after the MVP.
      expect(board.items[id].level, id).toBe('post-mvp');
    }
    for (const id of ['G-169', 'G-170']) {
      const d = reqs.find((x) => x.id === id)!.detail;
      expect(d, id).not.toContain('Kalem G-33 partner programına bağlıdır.');
      expect(d, id).not.toContain('Kalem MVP kapsamında değildir.');
    }
    const g169 = reqs.find((x) => x.id === 'G-169')!.detail;
    expect(g169).not.toContain('Partner programı G-33 gereksinimindedir.');
    expect(g169).toContain('Press partner ödemeleri ve partner seviyeleri G-33 içinde kalır.');
    expect(g169).toContain('Bağ, platform_core içinde bir kayıtla tutulur.');
    expect(g169).toContain('Kayıt bayi kiracısını müşteri kiracısına bağlar.');
    expect(g169).toContain('Bu kaydı yalnız platform operatörü açar ve kapatır.');
    expect(g169).toContain('Platform operatörü isteği onaylar.');
  });

  test('26 November 2026 decisions are written in requirements and site pages (AJA-1070)', () => {
    // Backend belgelerinin denetimi metafrappe/backend deposuna taşındı (AJA-5308).
    // Orada deploy/tests/test_karar_2026_11_26.py dosyası devir notlarını ve dağıtım belgelerini denetler.
    // Karar 1: Google, Apple ve LinkedIn geliştirici hesaplarını hesap sorumlusu açar.
    expect(read('src/content/docs/atonota-login.md')).toContain('hesap sorumlusu');
    // Karar 2: zamanlayıcı ve düzenli yedek yalnız sunucularda açılır.
    for (const id of ['G-5', 'G-114']) {
      const d = reqs.find((x) => x.id === id)!.detail;
      expect(d, id).toContain('Frappe zamanlayıcısı ve düzenli yedek sunucularda açıktır');
      expect(d, id).toContain("Geliştirme Mac'inde zamanlanmış iş kurulmaz.");
    }
    const ops = read('src/content/docs/rail-6-operasyon.md');
    expect(ops).toContain("Geliştirme Mac'inde zamanlanmış iş kurulmaz.");
    expect(ops).not.toContain('Düzenli yedek yoktur');
  });

  test('every built HTML page has the robots meta tag in its head', () => {
    const dist = new URL('dist/', root);
    const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
    expect(pages.length).toBeGreaterThan(0);

    const missing = pages.filter((file) => {
      const head = readFileSync(new URL(file, dist), 'utf8').match(/<head>[\s\S]*?<\/head>/)?.[0];
      return !head?.includes('<meta name="robots" content="noindex, nofollow">');
    });
    expect(missing, 'Pages missing the robots meta tag').toEqual([]);
  });

  test('built pages have no table rows rendered as paragraphs', () => {
    // Tablo içindeki boş satır markdown tablosunu böler; kalan satırlar `<p>| …` olarak yayımlanır.
    const dist = new URL('dist/', root);
    const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
    expect(pages.length).toBeGreaterThan(docs.length);
    const broken = pages.filter((f) => /<p>\s*\|/.test(readFileSync(new URL(f, dist), 'utf8')));
    expect(broken).toEqual([]);
  });

  test('phase order is told only by dependencies and the diagram follows phases.json', () => {
    const ph = Object.fromEntries(phases.map((p) => [p.id, p]));
    // Belgelenen bağımlılıklar (yol haritası metni): tek ara kapı P1 içindeki Keycloak adımıdır ve yalnız P2'yi açar.
    expect(Object.fromEntries(phases.map((p) => [p.id, p.after]))).toEqual({
      P0: [],
      P1: ['P0'],
      P2: ['P0'],
      P3: ['P1'],
      P4: ['P1'],
      P6: ['P2'],
      P5: ['P2', 'P4'],
      P7: ['P1', 'P2'],
    });
    expect(ph.P2.entryGate).toMatch(/Keycloak/);
    expect(ph.P2.entryGate).toMatch(/G-12.*G-16.*G-79.*G-81/);
    for (const p of phases) if (p.id !== 'P2') expect(p.entryGate, `${p.id} entryGate`).toBeUndefined();
    const diagram = read('src/components/Timeline.astro');
    for (const p of phases) expect(diagram, `faz sırası ${p.id}`).toContain(`>${p.id}<`);
    for (const p of phases) for (const pre of p.after) expect(diagram).toContain(`data-edge='${pre}-${p.id}'`);
    expect(diagram).toContain('Keycloak adımı');
    expect(diagram).toContain('Yol haritası faz sırası');
  });

  test('phase diagram arrows read exactly as the after lists in phases.json', () => {
    // Okur, birbirine değen çizgileri tek bir bağlantı gibi okur. Bu yüzden değen oklar bir grup oluşturur.
    // Bir grupta her çıkış fazı her hedef faza bağlı görünür. Grubun okunan bağımlılıkları veriyle birebir aynı olmalı.
    // Aynı fazdan çıkan oklar (P0 → P1, P2) ve aynı faza giren oklar bu yüzden çizgi paylaşabilir.
    // Uçları değmeyen dik kesişme bağlantı sayılmaz. Çizimde kesişme noktası zemin renginde bir boşlukla ayrılır.
    const svg = read('src/components/Timeline.astro');
    type Pt = [number, number];
    const boxes = [...svg.matchAll(/<rect x='(\d+)' y='(\d+)' width='(\d+)' height='(\d+)'[^>]*\/>\s*<text[^>]*>(P\d)</g)].map((m) => ({
      id: m[5],
      x: +m[1],
      y: +m[2],
      w: +m[3],
      h: +m[4],
    }));
    expect(boxes.map((b) => b.id).sort()).toEqual(phases.map((p) => p.id).sort());
    const edges = [...svg.matchAll(/<path data-edge='([^']+)' d='([^']+)'/g)].map((m) => {
      const pts: Pt[] = [...m[2].matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((c) => [+c[1], +c[2]]);
      expect(m[2].replace(/[ML]\s*-?[\d.]+\s+-?[\d.]+/g, '').trim(), `${m[1]} yalnız M/L komutu kullanır`).toBe('');
      return { label: m[1], pts };
    });
    const onBoundary = ([x, y]: Pt, b: (typeof boxes)[number]) =>
      x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h && (x === b.x || x === b.x + b.w || y === b.y || y === b.y + b.h);
    const boxAt = (p: Pt) => boxes.filter((b) => onBoundary(p, b)).map((b) => b.id);
    const ends = edges.map((e) => {
      const from = boxAt(e.pts[0]);
      const to = boxAt(e.pts[e.pts.length - 1]);
      expect(from, `${e.label} tek bir fazdan çıkar`).toHaveLength(1);
      expect(to, `${e.label} tek bir faza girer`).toHaveLength(1);
      const expected = e.label.replace(/-gate$/, '');
      expect(`${from[0]}-${to[0]}`, `${e.label} çizilen uçlar`).toBe(expected);
      return { ...e, from: from[0], to: to[0] };
    });
    const deps = ends.filter((e) => !e.label.endsWith('-gate')).map((e) => e.label).sort();
    expect(deps, 'oklar phases.json after listesiyle birebir').toEqual(phases.flatMap((p) => p.after.map((a) => `${a}-${p.id}`)).sort());
    const onSeg = ([x, y]: Pt, [a, b]: [Pt, Pt]) =>
      (a[0] === b[0] && x === a[0] && y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1])) ||
      (a[1] === b[1] && y === a[1] && x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0]));
    const segs = (pts: Pt[]) => pts.slice(1).map((p, i) => [pts[i], p] as [Pt, Pt]);
    for (const e of ends) for (const [a, b] of segs(e.pts)) expect(a[0] === b[0] || a[1] === b[1], `${e.label} dik parçalı`).toBe(true);
    const touch = (a: Pt[], b: Pt[]) => a.some((p) => segs(b).some((s) => onSeg(p, s))) || b.some((p) => segs(a).some((s) => onSeg(p, s)));
    const parent = ends.map((_, i) => i);
    const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) if (touch(ends[i].pts, ends[j].pts)) parent[find(i)] = find(j);
    const groups = new Map<number, typeof ends>();
    for (const [i, e] of ends.entries()) groups.set(find(i), [...(groups.get(find(i)) ?? []), e]);
    for (const g of groups.values()) {
      const drawn = g.map((e) => `${e.from}-${e.to}`).sort();
      const seen = [...new Set(g.map((e) => e.from))].flatMap((f) => [...new Set(g.map((e) => e.to))].map((t) => `${f}-${t}`)).sort();
      expect(seen, `değen oklar (${g.map((e) => e.label).join(', ')}) yalnız çizilen bağımlılıkları göstermeli`).toEqual(drawn);
    }
  });

  test('phases and tasks carry no duration, week, story point or effort estimate', () => {
    // Ürün kuralı olan süreler (log saklama günleri, 14 günlük deneme, haftalık yedek, K-26 yama hedefleri) görev
    // süresi değildir ve kalıpların dışındadır; yasak olan faz/görev süresi ve efor ölçümüdür.
    const raw: Record<string, unknown>[] = JSON.parse(read('src/data/phases.json'));
    const FORBIDDEN_FIELDS = ['start', 'end', 'weeks', 'duration', 'estimate', 'points'];
    for (const p of raw) {
      for (const f of FORBIDDEN_FIELDS) expect(p, `${p.id} alanı ${f}`).not.toHaveProperty(f);
      expect(Array.isArray(p.after), `${p.id} after`).toBe(true);
    }
    const seen = new Set<string>();
    for (const p of phases) {
      for (const pre of p.after) expect(seen.has(pre), `${p.id} önkoşulu ${pre} dizide daha önce gelmeli`).toBe(true);
      seen.add(p.id);
    }

    // Metin iki biçimde küçültülür ve ikisi de denenir: Türkçe kural "BİTİŞ HAFTASI" için gerekir (JavaScript `i`
    // bayrağı "I" ile "ı" harfini eşlemez), İngilizce kural "STORY POINTS" ve "SPRINT 3" için gerekir (Türkçe kural
    // "I" harfini "ı" yapar ve İngilizce sözcüğü bozar). Kalıplar küçük harfle yazılır ve Türkçe eklerde ASCII `\b`
    // yerine Unicode harf sınırı kullanılır: `\b` yalnız ASCII harf sınırıdır, "haftada" ve "eforu" gibi ekli
    // biçimlerde sınır oluşmaz.
    const forms = (t: string) => [t.toLocaleLowerCase('tr'), t.toLowerCase()];
    const PATTERNS: [RegExp, string][] = [
      [/\d+\.\s*hafta/u, 'N. hafta'],
      [/\d+\s*[–-]\s*\d+\.\s*hafta/u, 'N–M. hafta'],
      [/≈\s*\d+\s*hafta/u, '≈N hafta'],
      [/\d+\s*haftalık plan/u, 'N haftalık plan'],
      [/göreli süre/u, 'göreli süre'],
      [/story[- ]?points?/u, 'story point'],
      [/(?<![\p{L}])sprint/u, 'sprint'],
      [/adam[- /]?(gün|ay)/u, 'adam-gün'],
      [/hafta sayısı/u, 'hafta sayısı'],
      [/\d+\s*hafta(?!l[ıi]k)/u, 'N hafta'], // "4 haftalık" ürün süresidir, geçer
      [/hafta(s[ıi]|da(?!\s+bir(?![\p{L}]))|ya|dan|lar|larca)(?![\p{L}])|hafta(s[ıi]n)/u, 'haftası'], // "haftada bir" ürün sıklığıdır, geçer
      [/(?<![\p{L}])efor/u, 'efor'],
      [/(?<![\p{L}\p{N}])\d+\s*sp(?![\p{L}])/u, 'N SP'],
    ];
    // Kalıpların kendisi denenir: görev süresi yakalanır, ürün süresi geçer ("ay" için kalıp yok: "ilk 6 ay açık" ürün kuralıdır).
    const hit = (t: string) => forms(t).some((f) => PATTERNS.some(([re]) => re.test(f)));
    for (const bad of ['P1 12 hafta sürer', '3 hafta', "P0'ın ilk haftasında başlar", 'bitiş haftası', '5 SP', 'efor: 10 gün', '3 adam/gün', '14–26. hafta', '≈12 hafta', '42 haftalık plan', 'story point', 'iki sprint', 'P1 12 haftada biter', '3 haftaya sığar', 'ilk haftadan sonra', 'haftasından', 'eforu 10 gün', 'BİTİŞ HAFTASI', 'sprintler', 'STORY POINTS', 'SPRINT 3', '13 story-point', 'haftalarca sürer']) {
      expect(hit(bad), `yakalanmalı: ${bad}`).toBe(true);
    }
    for (const ok of ['4 haftalık', 'haftalık realm export', '14 günlük deneme', 'ilk 6 ay açık', '7 günlük/4 haftalık/12 aylık', 'haftalık sapma kontrolü', '72 saat', '365 gün', 'spring', 'haftada bir yedek', 'Spring Boot', 'SPRING', 'HAFTALIK', '4 HAFTALIK', 'SP-1', 'ISP', 'sp_config', 'effort', 'perforce', 'wasp']) {
      expect(hit(ok), `geçmeli: ${ok}`).toBe(false);
    }
    const rootDir = fileURLToPath(root);
    const walk = (dir: string, exts: string[]): string[] =>
      readdirSync(dir).flatMap((name) => {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) return walk(full, exts);
        return exts.some((e) => name.endsWith(e)) ? [full] : [];
      });
    const files = [
      ...walk(join(rootDir, 'src/content/docs'), ['.md']),
      ...walk(join(rootDir, 'src/data'), ['.json', '.ts']),
      ...walk(join(rootDir, 'src/components'), ['.astro', '.tsx']),
      ...walk(join(rootDir, 'src/pages'), ['.astro']),
      ...walk(join(rootDir, 'src/layouts'), ['.astro']),
      join(rootDir, 'scripts/gen-diagrams.py'),
      join(rootDir, 'README.md'),
    ];
    expect(files.length).toBeGreaterThan(20);
    const offenders: string[] = [];
    for (const file of files) {
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, i) => {
        const fs = forms(line);
        for (const [re, why] of PATTERNS) if (fs.some((f) => re.test(f))) offenders.push(`${file.slice(rootDir.length)}:${i + 1}: ${why}`);
      });
    }
    expect(offenders).toEqual([]);
  });

  test('README counts match the requirement data', () => {
    const readme = read('README.md');
    const g = reqs.filter((r) => r.id.startsWith('G-')).length;
    const sa = reqs.filter((r) => r.id.startsWith('SA-')).length;
    expect(readme).toContain(`${reqs.length} numaralı gereksinim (G-1..G-${g}, SA-1..SA-${sa})`);
    expect(readme).toContain(`${docs.length} bölüm`);
  });

  test('KVKK roles, official sources, decisions and G-171 stay consistent (AJA-2608)', () => {
    const kvkk = docs.find((d) => d.slug === 'kvkk-roller-verbis')?.text ?? '';
    expect(kvkk, 'kvkk-roller-verbis.md bulunmalı').not.toBe('');
    expect(kvkk).toContain('## Veri sorumlusu');
    expect(kvkk).toContain('## Veri işleyen');
    expect(kvkk).toContain('### Bizim veri sorumlusu olduğumuz veriler');
    expect(kvkk).toContain('### Bizim veri işleyen olduğumuz veriler');
    expect(kvkk).toContain('kesin hukuki görüş değildir');
    expect(kvkk).toContain('avukat incelemesinden geçmelidir');
    expect(kvkk).toContain('"doğrulanmadı"');
    expect(kvkk).toContain('28 Kasım 2026');
    for (const url of [
      'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6698&MevzuatTur=1&MevzuatTertip=5',
      'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=24276&MevzuatTur=7&MevzuatTertip=5',
      'https://www.resmigazete.gov.tr/eskiler/2023/07/20230725-5.pdf',
      'https://www.resmigazete.gov.tr/eskiler/2025/10/20251001-4.pdf',
      'https://verbis.kvkk.gov.tr/sharedFolder/sorularla-verbis.pdf',
      'https://www.kvkk.gov.tr/Icerik/7929/Standart-Sozlesmeler',
    ]) expect(kvkk, url).toContain(url);

    const sectionsSrc = read('src/data/sections.ts');
    expect(sectionsSrc).toContain("'kvkk-roller-verbis'");

    const g116 = reqs.find((r) => r.id === 'G-116')!;
    expect(g116.detail).toContain('veri sorumlusu');
    expect(g116.detail).toContain('veri işleyen');
    expect(g116.detail).toContain('G-171');
    expect(g116.detail).toContain('6698 m.9/5');
    expect(g116.detail).toContain('m.18/2');
    expect(g116.detail).toContain('"doğrulanmadı"');
    expect(g116.detail).not.toMatch(/Anthropic/i);

    const g171 = reqs.find((r) => r.id === 'G-171')!;
    // Yeni kalem listenin sonuna eklenir (AJA-4532: G-172..G-177 G-171'den sonra gelir).
    expect(reqs.at(-1)?.id, 'G-171 sonrası yalnız yeni G kalemleri gelir').toMatch(/^G-\d+$/);
    expect(reqs.findIndex((r) => r.id === 'G-171'), 'G-171 G-170 kalemini izler').toBe(reqs.findIndex((r) => r.id === 'G-170') + 1);
    expect(g171.priority).toBe('SHOULD');
    expect(g171.phase).toBe('P2');
    expect(g171.rail).toBe('Çapraz');
    expect(g171.source).toBe('develop');
    expect(g171.detail).toContain('user_data_fields');
    expect(g171.detail).toContain('avukat incelemesi');

    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    expect(board.audit.addedAfter).toContain('G-171');
    expect(board.items['G-171']).toEqual({ epic: 'compliance', status: 'unverified', level: 'post-mvp' });

    const decisions = new Map(decisionRows.map((row) => [row[1], row[0]]));
    expect(decisions.get('K-64'), 'K-64 açık kararı').toContain('G-116');
    expect(decisions.get('K-64'), 'K-64 açık kararı').toContain('G-171');

    const p2 = phases.find((p) => p.id === 'P2') as { exit?: string } | undefined;
    expect(p2?.exit).toContain('KVKK veri işleyen sözleşmesi');
    expect(p2?.exit).toContain('kendi VERBİS değerlendirmemiz');
  });

  test('superseded names and hosts do not reappear in pages or requirements', () => {
    // Kaçışlı yazımlar (\\<kiracı\\>, &lt;kiracı&gt;) da yakalanır: metin önce normalleştirilir.
    const norm = (t: string) => t.replace(/\\([<>_])/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    const RULES: [RegExp, string][] = [
      // Adın geçersiz olduğunu söyleyen yasak cümleleri ("... adı kullanılmaz", "... açılmaz") muaftır.
      [/(?<![_\w])press\.api\.ops(?!.{0,40}(kullanılmaz|açılmaz))/, 'press.api.ops (press_tr.api.ops olmalı)'],
      [new RegExp(`<marka>\\.com\\.tr|<kiracı>\\.${domainPattern}`), `eski ad: kiracı <kiracı>.app.${brand.BRAND_DOMAIN}, marka alanı ${brand.BRAND_DOMAIN} olmalı (backend ad haritası)`],
      [/buy_credits_iyzico|press\.api\.billing\.create_iyzico/, 'iyzico ucu press_tr.api.billing.create_iyzico_checkout_form olmalı'],
      [/kullanıcının Keycloak token/, 'kiracı verisi kullanıcının Keycloak belirteciyle değil aracı belirteciyle (G-148)'],
    ];
    const offenders: string[] = [];
    const scan = (where: string, text: string) => {
      const t = norm(text);
      for (const [re, why] of RULES) if (re.test(t)) offenders.push(`${where}: ${why}`);
      if (/panel-spa/.test(t) && !/K-25/.test(t)) offenders.push(`${where}: panel-spa`);
    };
    for (const d of docs) scan(d.slug, d.text);
    for (const r of reqs) scan(r.id, `${r.title} ${r.detail}`);
    expect(offenders).toEqual([]);
  });
  test('the 16 December 2026 decision leaves 76 items at the MVP level', () => {
    // The project owner redefined the MVP on Wednesday 16 December 2026.
    // corecore is a general SaaS framework. The AI layer, the Keycloak link and sector-specific items are outside the MVP.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const kept = [
      'G-1', 'G-2', 'G-3', 'G-4', 'G-5', 'G-6', 'G-7', 'G-8', 'G-9', 'G-11', 'G-14', 'G-16', 'G-17', 'G-18', 'G-36', 'G-37',
      'G-38', 'G-39', 'G-40', 'G-41', 'G-42', 'G-43', 'G-45', 'G-47', 'G-48', 'G-49', 'G-50', 'G-52', 'G-53', 'G-54', 'G-55',
      'G-56', 'G-57', 'G-60', 'G-61', 'G-62', 'G-63', 'G-64', 'G-66', 'G-67', 'G-68', 'G-69', 'G-70', 'G-71', 'G-73', 'G-74',
      'G-75', 'G-79', 'G-93', 'G-94', 'G-97', 'G-98', 'G-99', 'G-102', 'G-103', 'G-104', 'G-107', 'G-110', 'G-111', 'G-112',
      'G-113', 'G-114', 'G-118', 'G-119', 'G-121', 'G-123', 'G-126', 'G-127', 'G-128', 'G-132', 'G-142', 'G-143', 'G-145',
      'G-146', 'G-150', 'SA-2',
    ];
    expect(kept).toHaveLength(76);
    const mvp = Object.entries(board.items).filter(([, it]) => it.level === 'mvp').map(([id]) => id);
    expect([...mvp].sort(), 'MVP düzeyindeki kalemler').toEqual([...kept].sort());
    // Examples: AI, the Keycloak link, help and sector-specific items come after the MVP.
    for (const id of ['G-84', 'G-12', 'G-137', 'G-108', 'G-65', 'G-10']) expect(board.items[id].level, id).toBe('post-mvp');
    const postMvp = board.levels.find((l) => l.id === 'post-mvp')!;
    expect(postMvp.rule).toContain('16 Aralık 2026 Çarşamba');
    // The roadmap page records the decision and the board rule states the same count.
    expect(docs.find((d) => d.slug === 'yol-haritasi')!.text).toContain('MVP düzeyinde 76 kalem kalır.');
    expect(board.levels.find((l) => l.id === 'mvp')!.rule).toContain('57 kalemi MVP dışına aldı');
  });
  test('the MVP task page splits every MVP item into small tasks (16 December 2026)', () => {
    // The page lists capabilities, stories and tasks. Each task names the old requirement it came from.
    const board: TaskBoard = JSON.parse(read('src/data/task-board.json'));
    const page = docs.find((d) => d.slug === 'mvp-gorevleri');
    expect(page, 'mvp-gorevleri page').toBeTruthy();
    const rows = [...page!.text.matchAll(/^\| ([A-Z]{1,2}\d+\.\d+) \| (.+?) \| (.+?) \| (.+?) \|$/gm)];
    const numbers = rows.map((r) => r[1]);
    expect(new Set(numbers).size, 'task numbers are unique').toBe(numbers.length);
    const stories = new Set([...page!.text.matchAll(/^### Hikâye ([A-Z]{1,2}\d+):/gm)].map((m) => m[1]));
    const capabilities = new Set([...page!.text.matchAll(/^## Yetenek ([A-Z]{1,2}):/gm)].map((m) => m[1]));
    for (const n of numbers) expect(stories.has(n.split('.')[0]), `${n} has a story`).toBe(true);
    for (const s of stories) expect(capabilities.has(s.replace(/\d+$/, '')), `${s} has a capability`).toBe(true);
    // The summary sentence states the same counts as the tables.
    expect(page!.text).toContain(`Sayfada ${capabilities.size} yetenek, ${stories.size} hikâye ve ${numbers.length} görev vardır.`);
    const mvp = new Set(Object.entries(board.items).filter(([, it]) => it.level === 'mvp').map(([id]) => id));
    const used = new Set<string>();
    for (const [, n, job, accept, old] of rows) {
      expect(job.trim().endsWith('.'), `${n} job is a full sentence`).toBe(true);
      expect(accept.trim().endsWith('.'), `${n} acceptance is a full sentence`).toBe(true);
      if (old.trim() === 'yeni') continue;
      const oldIds = old.match(/(?:G|SA)-\d+/g) ?? [];
      expect(oldIds.length, `${n} names an old item`).toBeGreaterThan(0);
      for (const id of oldIds) {
        expect(mvp.has(id), `${n}: ${id} is an MVP level item`).toBe(true);
        used.add(id);
      }
    }
    // Every MVP level item is split into at least one task.
    expect([...mvp].filter((id) => !used.has(id)), 'MVP items without a task').toEqual([]);
    // The page names no sector product in a task.
    const banned = /bordro|izin talebi|fatura|müşteri adayı|HRMS|CRM/i;
    expect(rows.filter((r) => banned.test(`${r[2]} ${r[3]}`)).map((r) => r[1]), 'tasks naming a sector product').toEqual([]);
  });
});
