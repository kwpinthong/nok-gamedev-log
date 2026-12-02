import { describe, it, expect } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
// @ts-expect-error plain .mjs, no types
import { parseTrx, parseBrief, mergeDojo, serializeDojo } from './dojo.mjs';
// @ts-expect-error plain .mjs, no types
import { runSync } from '../../scripts/dojo-sync.mjs';

const trx = readFileSync(join(__dirname, '../../tests/fixtures/trx/pass3of4.trx'), 'utf8');
const brief = (o: Record<string, string> = {}) => {
  const f: Record<string, string> = {
    id: 'id: R1_01', title: 'title: Damage formula', round: 'round: 1', stars: 'stars: 2',
    hints: 'hints:\n  - "a"\n  - "b"', cases: 'cases:\n  - "Given x When y Then z"\n  - "Given p When q Then r"', ...o,
  };
  return `---\n${Object.values(f).filter(Boolean).join('\n')}\n---\nbody\n`;
};
const ranAt = '2026-12-05T10:00:00+07:00';

describe('PF-009 unit', () => {
  it('PF-009_C3_parse_trx', () => {
    expect(parseTrx(trx)).toEqual({ R1_01Tests: { passed: 3, total: 4, ranAt } });
  });

  it('PF-009_C4_parse_trx_bad', () => {
    expect(parseTrx('')).toEqual({});
    expect(parseTrx('<bad')).toEqual({});
  });

  it('PF-009_C5_parse_brief', () => {
    expect(() => parseBrief(brief({ id: '' }), 'R1_09/brief.md')).toThrow(/R1_09\/brief\.md/);
    expect(() => parseBrief(brief({ stars: 'stars: 4' }), 'x.md')).toThrow();
    expect(() => parseBrief(brief({ hints: 'hints:\n  - a\n  - b\n  - c\n  - d' }), 'x.md')).toThrow();
    const b = parseBrief(brief(), 'x.md');
    expect(b).toMatchObject({ id: 'R1_01', title: 'Damage formula', round: 1, stars: 2, hints: ['a', 'b'] });
    expect(b.cases).toEqual(['Given x When y Then z', 'Given p When q Then r']);
  });

  const briefs = () => [parseBrief(brief(), 'a.md'), parseBrief(brief({ id: 'id: R1_02' }), 'b.md')];
  const results = { R1_01Tests: { passed: 3, total: 4, ranAt } };

  it('PF-009_C6_merge', () => {
    const { exercises } = mergeDojo(briefs(), results);
    expect(exercises.find((e: { id: string }) => e.id === 'R1_01')).toMatchObject({ passed: 3, total: 4, ranAt });
    expect(exercises.find((e: { id: string }) => e.id === 'R1_02')).toMatchObject({ passed: 0, total: 0, ranAt: null });
  });

  it('PF-009_C7_serialize_stable_sorted', () => {
    const a = serializeDojo(mergeDojo(briefs(), results));
    expect(serializeDojo(mergeDojo(briefs(), results))).toBe(a);
    const rev = serializeDojo(mergeDojo(briefs().reverse(), results));
    expect(rev).toBe(a);
    expect(JSON.parse(rev).exercises.map((e: { id: string }) => e.id)).toEqual(['R1_01', 'R1_02']);
  });

  const setup = () => {
    const dir = mkdtempSync(join(tmpdir(), 'dojo-'));
    const briefsDir = join(dir, 'ex');
    const dataPath = join(dir, 'dojo.json');
    const trxPath = join(dir, 'dojo.trx');
    writeFileSync(dataPath, '{"keep":"me"}\n');
    return { dir, briefsDir, dataPath, trxPath };
  };
  const seedBrief = (briefsDir: string) => {
    const d = join(briefsDir, 'R1_01');
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, 'brief.md'), brief());
  };

  it('PF-009_C8_sync_no_trx_keeps_data', async () => {
    const s = setup();
    seedBrief(s.briefsDir);
    const before = readFileSync(s.dataPath);
    const code = await runSync({ run: async () => 1, trxPath: s.trxPath, dataPath: s.dataPath, briefsDir: s.briefsDir });
    expect(code).not.toBe(0);
    expect(readFileSync(s.dataPath).equals(before)).toBe(true);
    rmSync(s.dir, { recursive: true, force: true });
  });

  it('PF-009_C9_sync_trx_with_failures_writes', async () => {
    const s = setup();
    seedBrief(s.briefsDir);
    const run = async () => { writeFileSync(s.trxPath, trx); return 1; };
    const code = await runSync({ run, trxPath: s.trxPath, dataPath: s.dataPath, briefsDir: s.briefsDir });
    expect(code).toBe(0);
    expect(JSON.parse(readFileSync(s.dataPath, 'utf8')).exercises[0]).toMatchObject({ id: 'R1_01', passed: 3, total: 4 });
    rmSync(s.dir, { recursive: true, force: true });
  });
});
