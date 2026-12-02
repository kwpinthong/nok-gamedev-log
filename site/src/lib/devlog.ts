export type Round = number | 'jam';
export type Filter = { q?: string; round?: Round; tag?: string };

export const filterPosts = <T extends { title: string; summary: string; tags: string[]; round: Round }>(posts: T[], { q, round, tag }: Filter): T[] => {
  const needle = (q ?? '').trim().toLowerCase();
  return posts.filter(
    (p) =>
      (round === undefined || p.round === round) &&
      (!tag || p.tags.includes(tag)) &&
      (!needle || [p.title, p.summary, ...p.tags].some((s) => s.toLowerCase().includes(needle))),
  );
};

const seg = new Intl.Segmenter('th', { granularity: 'word' });

export const readingMinutes = (text: string): number => {
  const words = [...seg.segment(text)].filter((s) => s.isWordLike).length;
  return Math.max(1, Math.ceil(words / 200));
};
