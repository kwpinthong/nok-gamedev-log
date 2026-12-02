import { describe, expect, it } from 'vitest';
import { buildDeck, loadProgress, recordAnswer, saveProgress, type CardPost } from './training';

const card = (slug: string, date: string, round: number, extra: Partial<CardPost> = {}): CardPost => ({ slug, date, round, problem: 'p', lesson: 'l', ...extra });
const slugs = (xs: CardPost[]) => xs.map((x) => x.slug);

describe('PF-008_C1_eligible', () => {
  it('only problem+lesson, not draft', () => {
    const A = card('A', '2026-11-01', 1);
    const B = card('B', '2026-11-01', 1, { lesson: undefined });
    const C = card('C', '2026-11-01', 1, { draft: true });
    expect(buildDeck([A, B, C], {}, { kind: 'all' })).toEqual([A]);
  });
});

describe('PF-008_C2_order_filters', () => {
  const posts = [
    card('A', '2026-11-01', 1), card('B', '2026-11-02', 1), card('C', '2026-11-03', 2),
    card('D', '2026-12-05', 2), card('E', '2026-11-04', 1), card('F', '2026-12-05', 2),
  ];
  const progress = {
    A: { last: '2026-12-01T00:00:00Z', result: 'again' as const },
    E: { last: '2026-11-28T00:00:00Z', result: 'again' as const },
    B: { last: '2026-11-20T00:00:00Z', result: 'known' as const },
    C: { last: '2026-11-25T00:00:00Z', result: 'known' as const },
  };
  it('orders again, unseen, known', () => {
    expect(slugs(buildDeck(posts, progress, { kind: 'all' }))).toEqual(['E', 'A', 'D', 'F', 'B', 'C']);
    expect(slugs(buildDeck(posts, progress, { kind: 'again' }))).toEqual(['E', 'A']);
    expect(slugs(buildDeck(posts, progress, { kind: 'round', round: 2 }))).toEqual(['D', 'F', 'C']);
  });
});

describe('PF-008_C3_recordAnswer', () => {
  it('returns new object, input untouched', () => {
    const p = { B: { last: 'x', result: 'again' as const } };
    const out = recordAnswer(p, 'A', 'known', '2026-12-02T10:00:00Z');
    expect(out.A).toEqual({ last: '2026-12-02T10:00:00Z', result: 'known' });
    expect(out.B).toEqual(p.B);
    expect(p).toEqual({ B: { last: 'x', result: 'again' } });
    expect(out).not.toBe(p);
  });
});

describe('PF-008_C4_storage', () => {
  it('survives bad or throwing storage', () => {
    expect(loadProgress({ getItem: () => '{x', setItem: () => {} })).toEqual({});
    expect(loadProgress({ getItem: () => { throw new Error('no'); }, setItem: () => {} })).toEqual({});
    expect(() => saveProgress({ getItem: () => null, setItem: () => { throw new Error('full'); } }, {})).not.toThrow();
  });
});
