export type Result = 'known' | 'again';
export type Progress = Record<string, { last: string; result: Result }>;
export type Filter = { kind: 'all' } | { kind: 'round'; round: number | string } | { kind: 'again' };
export type CardPost = { slug: string; date: string; round: number | string; problem?: string; lesson?: string; draft?: boolean };
type Store = Pick<Storage, 'getItem' | 'setItem'>;

export const KEY = 'nq.training.v1';

// again (oldest answer first) -> unseen (newest date first, slug tie) -> known (oldest answer first)
export function buildDeck<T extends CardPost>(posts: T[], progress: Progress, filter: Filter): T[] {
  const rank = (p: T) => ({ again: 0, known: 2 })[progress[p.slug]?.result as Result] ?? 1;
  return posts
    .filter((p) => p.problem && p.lesson && !p.draft)
    .filter((p) => filter.kind === 'all' || (filter.kind === 'again' ? progress[p.slug]?.result === 'again' : String(p.round) === String(filter.round)))
    .sort((a, b) => {
      const r = rank(a) - rank(b);
      if (r) return r;
      if (rank(a) === 1) return b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug);
      return progress[a.slug].last.localeCompare(progress[b.slug].last);
    });
}

export const recordAnswer = (progress: Progress, slug: string, result: Result, nowIso: string): Progress => ({
  ...progress,
  [slug]: { last: nowIso, result },
});

export function loadProgress(storage: Store): Progress {
  try {
    const raw = JSON.parse(storage.getItem(KEY) ?? 'null');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

export function saveProgress(storage: Store, progress: Progress): void {
  try {
    storage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // storage full or blocked: progress stays in memory for this visit
  }
}
