import { describe, it, expect } from 'vitest';
import { exerciseStatus, streakDays, pickToday, reviewPrompt, type Exercise } from './practice';

const ex = (id: string, passed = 0, total = 0, ranAt: string | null = null): Exercise => ({
  id, title: id === 'R1_01' ? 'Damage formula' : id, round: Number(id[1]), stars: 1,
  hints: ['h-one', 'h-two', 'h-three'], cases: ['Given a When b Then c'], passed, total, ranAt,
});
const st = (e: Exercise, all: Exercise[]) => exerciseStatus(e, all);

describe('PF-010 unit', () => {
  it('PF-010_C1_status', () => {
    for (const [p, t, want] of [[4, 4, 'passed'], [2, 4, 'in_progress'], [0, 4, 'in_progress'], [0, 0, 'todo']] as const) {
      const e = ex('R1_01', p, t);
      expect(st(e, [e])).toBe(want);
    }
    const r2 = ex('R2_01');
    expect(st(r2, [ex('R1_01', 3, 4), r2])).toBe('locked');
    const r3 = ex('R3_01');
    expect(st(r3, [ex('R1_01', 4, 4), ex('R2_01', 1, 4), r3])).toBe('locked');
  });

  it('PF-010_C2_streak', () => {
    const d = (day: string) => ex('R1_01', 4, 4, `2026-12-${day}T10:00:00+07:00`);
    const today = '2026-12-05';
    expect(streakDays([d('03'), d('04'), d('05')], today)).toBe(3);
    expect(streakDays([d('02'), d('04')], today)).toBe(1);
    expect(streakDays([d('01')], today)).toBe(0);
    expect(streakDays([ex('R1_01', 4, 4, '2026-12-04T18:30:00Z')], today)).toBe(1);
    expect(streakDays([ex('R1_01', 4, 4, '2026-12-04T18:30:00Z'), d('04')], today)).toBe(2);
  });

  it('PF-010_C3_today_and_prompt', () => {
    expect(pickToday([ex('R1_02', 1, 4, '2026-12-04T10:00:00+07:00'), ex('R1_03', 1, 4, '2026-12-05T10:00:00+07:00')])!.id).toBe('R1_03');
    expect(pickToday([ex('R1_03'), ex('R1_02', 4, 4, '2026-12-04T10:00:00+07:00'), ex('R1_04')])!.id).toBe('R1_03');
    expect(pickToday([ex('R1_01', 4, 4, '2026-12-04T10:00:00+07:00')])).toBeNull();
    const p = reviewPrompt(ex('R1_01', 4, 4), 2);
    expect(p).toContain('Damage formula');
    expect(p).toContain('dojo/Exercises/R1_01/Starter.cs');
    expect(p).toContain('h-two');
    expect(p).not.toContain('h-three');
  });
});
