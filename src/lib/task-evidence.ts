// Görev panosu kanıtının sayfa metni (AJA-5528). Gezgin ve tutarlılık testi aynı işlevi kullanır.
// Kanıt satırı: commit, yayın PR numarası (0: henüz yayımlanmadı) ve test dosyası adları.
export type EvidenceRow = [commit: string, pr: number, tests: string];

export interface EvidenceView {
  lead: string;
  link: { text: string; href: string } | null;
  tail: string;
}

// homeUrl sitenin kendi deposudur (REPO_URL). Bu modül site.ts dosyasını okumaz; test Node'da koşar.
export function evidenceView([commit, pr, tests]: EvidenceRow, homeUrl: string): EvidenceView {
  return {
    lead: `Kanıt: Denetim commit'i ${commit} backend dalındadır. `,
    link: pr > 0 ? { text: `PR #${pr} ile yayımlandı`, href: `${homeUrl}/pull/${pr}` } : null,
    tail: `${pr > 0 ? '' : 'Henüz yayımlanmadı'}. Test: ${tests}.`,
  };
}
