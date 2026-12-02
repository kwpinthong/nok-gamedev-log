import { z } from 'astro/zod';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const https = z.string().url().startsWith('https://');
const isDate = (s: string) => {
  const d = new Date(s + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(+d) && d.toISOString().startsWith(s);
};
const roundId = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal('jam')]);

export const postSchema = z.object({
  title: z.string().min(1),
  // YAML turns an unquoted 2026-12-02 into a Date; keep it as the YYYY-MM-DD string.
  date: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), z.string().refine(isDate, 'date must be YYYY-MM-DD')),
  round: roundId,
  tags: z.array(z.string()),
  summary: z.string().refine((s) => [...s].length <= 160, 'summary max 160 chars'),
  problem: z.string().optional(),
  fix: z.string().optional(),
  lesson: z.string().optional(),
  cover: z.string().optional(),
  play: z.string().optional(),
  draft: z.boolean().default(false),
});

export const projectSchema = z.object({
  title: z.string().min(1),
  role: z.string(),
  year: z.number().int(),
  kind: z.enum(['work', 'personal', 'jam']),
  summary: z.string(),
  systems: z.array(z.string()),
  tags: z.array(z.string()),
  team: z.string().optional(),
  tools: z.array(z.string()).default([]),
  cover: z.string().optional(),
  play: z.string().optional(),
  clip: https.optional(),
  github: https.optional(),
  order: z.number().int(),
});

const roundSchema = z.object({
  id: roundId,
  title: z.string(),
  goal: z.string(),
  status: z.enum(['done', 'now', 'locked']),
});
export type Round = z.infer<typeof roundSchema>;

export const sortPublished = <T extends { slug: string; date: string; draft?: boolean }>(entries: T[]): T[] =>
  entries
    .filter((e) => !e.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

export const sortProjects = <T extends { order: number }>(entries: T[]): T[] =>
  [...entries].sort((a, b) => a.order - b.order);

export const parseRounds = (json: unknown): Round[] => z.array(roundSchema).parse(json);

type Env = Record<string, string | undefined>;
const fwd = (p: string) => p.replace(/\\/g, '/');

// Assumes cwd = site/ (astro and vitest both run there).
export const resolveContentRoot = (env: Env = process.env): string =>
  fwd(resolve(process.cwd(), env.NQ_FIXTURE ? `tests/fixtures/${env.NQ_FIXTURE}` : 'src'));

// Missing file = empty data (fixtures only contain what they need).
const readJson = (name: string): unknown[] => {
  const f = resolve(resolveContentRoot(), 'data', name);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : [];
};

export const getRounds = () => parseRounds(readJson('rounds.json'));
export const getDojo = () => readJson('dojo.json');

// Collections are read lazily so vitest never imports astro:content.
export const getPublishedPosts = async () => {
  const { getCollection } = await import('astro:content');
  return sortPublished((await getCollection('posts')).map((e) => ({ ...e, slug: e.id, ...e.data })));
};
export const getProjects = async () => {
  const { getCollection } = await import('astro:content');
  return sortProjects((await getCollection('projects')).map((e) => ({ ...e, slug: e.id, ...e.data })));
};
