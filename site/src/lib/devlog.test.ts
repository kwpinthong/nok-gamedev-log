import { describe, expect, it } from 'vitest';
import { filterPosts, readingMinutes } from './devlog';

const A = { title: 'A', round: 1 as const, tags: ['bug'], summary: 'เรียงด้วย Seq' };
const B = { title: 'B', round: 1 as const, tags: ['test'], summary: '' };
const C = { title: 'C', round: 2 as const, tags: ['bug'], summary: '' };
const posts = [A, B, C];

describe('PF-007_C1_filterPosts', () => {
  it('filters by round, tag, q', () => {
    expect(filterPosts(posts, { round: 1 })).toEqual([A, B]);
    expect(filterPosts(posts, { tag: 'bug' })).toEqual([A, C]);
    expect(filterPosts(posts, { round: 1, tag: 'bug' })).toEqual([A]);
    expect(filterPosts(posts, { q: 'seq' })).toEqual([A]);
    expect(filterPosts(posts, { q: '' })).toEqual([A, B, C]);
    expect(filterPosts(posts, { round: 'jam' })).toEqual([]);
  });
});

const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');

describe('PF-007_C2_readingMinutes', () => {
  it('counts words, rounds up, min 1', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes(words(200))).toBe(1);
    expect(readingMinutes(words(201))).toBe(2);
    // Thai has no spaces: 'เขียนเทสต์ก่อน' must be segmented into >1 word (400 repeats > 200 words => 2+ min)
    expect(readingMinutes('เขียนเทสต์ก่อน '.repeat(100))).toBeGreaterThan(1);
    expect(readingMinutes('เขียนเทสต์ก่อน '.repeat(100).replaceAll(' ', ''))).toBeGreaterThan(1);
  });
});
