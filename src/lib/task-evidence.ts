// Görev panosu kanıtının sayfa metni (AJA-5528). Gezgin ve tutarlılık testi aynı işlevi kullanır.
// Kanıt satırı: commit, yayın PR numarası (0: henüz yayımlanmadı), test dosyası adları ve kanıtın deposu.
// Depo yoksa kanıt bu sitenin deposundadır. Depo varsa kanıt o depodadır (AJA-5522 kararı).
export type EvidenceRow = [commit: string, pr: number, tests: string, repo?: string];

// Başka depo kanıtının izin listesi. Bu sitenin deposu listeye yazılmaz; onun kanıtında repo alanı olmaz.
export const EVIDENCE_REPOS: readonly string[] = ['atonota/corecore'];

export interface EvidenceView {
  lead: string;
  link: { text: string; href: string } | null;
  tail: string;
}

// homeUrl sitenin kendi deposudur (REPO_URL). Bu modül site.ts dosyasını okumaz; test Node'da koşar.
export function evidenceView([commit, pr, tests, repo]: EvidenceRow, homeUrl: string): EvidenceView {
  if (repo) {
    // Başka depo kanıtında release her zaman doludur; PR o deponun main dalına birleşmiştir.
    return {
      lead: `Kanıt: Commit ${commit} ${repo} deposundadır. `,
      link: { text: `${repo} PR #${pr} ile main dalına girdi`, href: `https://github.com/${repo}/pull/${pr}` },
      tail: `. Test: ${tests}.`,
    };
  }
  return {
    lead: `Kanıt: Denetim commit'i ${commit} backend dalındadır. `,
    link: pr > 0 ? { text: `PR #${pr} ile yayımlandı`, href: `${homeUrl}/pull/${pr}` } : null,
    tail: `${pr > 0 ? '' : 'Henüz yayımlanmadı'}. Test: ${tests}.`,
  };
}
