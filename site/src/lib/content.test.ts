import { describe, it, expect } from 'vitest';
import { postSchema, projectSchema, sortPublished, sortProjects, parseRounds, resolveContentRoot } from './content';

const post = { title: 't', date: '2026-12-01', round: 1, tags: ['a'], summary: 's', problem: 'p', fix: 'f', lesson: 'l', cover: 'c.png', play: 'slug', draft: false };
const proj = { title: 't', role: 'r', year: 2026, kind: 'work', summary: 's', systems: ['x'], tags: [], order: 1 };
const fwd = (s: string) => s.replace(/\\/g, '/');

describe('PF-004 unit', () => {
  it('PF-004_C1_post_schema', () => {
    expect(postSchema.safeParse(post).success).toBe(true);
    const { title, ...noTitle } = post;
    const r = postSchema.safeParse(noTitle);
    expect(r.success).toBe(false);
    expect(!r.success && r.error.issues[0].path).toEqual(['title']);
    expect(postSchema.safeParse({ ...post, date: '2026-13-01' }).success).toBe(false);
    expect(postSchema.safeParse({ ...post, round: 5 }).success).toBe(false);
    expect(postSchema.safeParse({ ...post, round: 0 }).success).toBe(false);
    expect(postSchema.safeParse({ ...post, round: 'jam' }).success).toBe(true);
    const { problem, lesson, ...lean } = post;
    expect(postSchema.safeParse(lean).success).toBe(true);
  });

  it('PF-004_C2_summary_160', () => {
    expect(postSchema.safeParse({ ...post, summary: 'ก'.repeat(160) }).success).toBe(true);
    expect(postSchema.safeParse({ ...post, summary: 'ก'.repeat(161) }).success).toBe(false);
  });

  it('PF-004_C3_project_schema', () => {
    expect(projectSchema.safeParse({ ...proj, github: 'http://x' }).success).toBe(false);
    expect(projectSchema.safeParse({ ...proj, github: 'https://github.com/x' }).success).toBe(true);
    expect(projectSchema.safeParse({ ...proj, kind: 'game' }).success).toBe(false);
    expect(projectSchema.safeParse({ ...proj, order: 1.5 }).success).toBe(false);
    const r = projectSchema.safeParse(proj);
    expect(r.success && r.data.tools).toEqual([]);
  });

  it('PF-004_C4_sort_published', () => {
    const e = [
      { slug: 'a', date: '2026-12-02' },
      { slug: 'b', date: '2026-12-12', draft: true },
      { slug: 'c', date: '2026-12-05' },
      { slug: 'd', date: '2026-12-05' },
    ];
    expect(sortPublished(e).map((x) => x.slug)).toEqual(['c', 'd', 'a']);
  });

  it('PF-004_C5_sort_projects_rounds', () => {
    expect(sortProjects([{ order: 2 }, { order: 1 }, { order: 3 }]).map((x) => x.order)).toEqual([1, 2, 3]);
    const ok = [1, 2, 3, 4, 'jam'].map((id) => ({ id, title: 't', goal: 'g', status: 'locked' }));
    expect(() => parseRounds([{ ...ok[0], status: 'paused' }])).toThrow();
    expect(parseRounds(ok)).toHaveLength(5);
  });

  it('PF-004_C6_resolve_root', () => {
    expect(fwd(resolveContentRoot({ NQ_FIXTURE: 'empty' }))).toMatch(/site\/tests\/fixtures\/empty$/);
    expect(fwd(resolveContentRoot({}))).toMatch(/site\/src$/);
  });
});
