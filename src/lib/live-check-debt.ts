// Live trial debt list of the task board (AJA-6623). The page and the consistency test use the same function.
// A done item in class ayar or dagitim owes a live trial. The debt stays open while liveCheck.result is null.
export interface LiveCheckDebtRow {
  id: string;
  title: string;
  environment: string;
  order: number;
}

type DebtItem = { liveCheck?: { environment: string; order: number; result: unknown } };

// Rows follow the alpha order. Items in one alpha step keep the order of the requirement list.
export function liveCheckDebt(requirements: readonly { id: string; title: string }[], items: Record<string, DebtItem>): LiveCheckDebtRow[] {
  return requirements
    .flatMap((r) => {
      const live = items[r.id]?.liveCheck;
      return live && live.result === null ? [{ id: r.id, title: r.title, environment: live.environment, order: live.order }] : [];
    })
    .sort((a, b) => a.order - b.order);
}

// The debt list is empty for two different reasons (AJA-6714). The page tells them apart.
// No item carries liveCheck: no debt was ever opened. Every liveCheck has a result: all debts are closed.
// The function returns null while a debt is open; then the page draws the table.
export function liveCheckEmptyText(items: Record<string, DebtItem>): string | null {
  const checks = Object.values(items).flatMap((it) => (it.liveCheck ? [it.liveCheck] : []));
  if (checks.some((live) => live.result === null)) return null;
  return checks.length === 0
    ? 'Ayar ya da Dağıtım sınıfında Bitti olan görev henüz yoktur. Bu yüzden liste boştur.'
    : 'Bütün canlı denemelerin sonucu yazıldı. Açık borç kalmadı.';
}
