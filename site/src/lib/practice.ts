export type Exercise = {
  id: string;
  title: string;
  round: number;
  stars: number;
  hints: string[];
  cases: string[];
  passed: number;
  total: number;
  ranAt: string | null;
};
export type Status = 'locked' | 'passed' | 'todo' | 'in_progress';

const isPassed = (e: Exercise) => e.total > 0 && e.passed === e.total;

export const exerciseStatus = (ex: Exercise, all: Exercise[]): Status => {
  if (all.some((o) => o.round < ex.round && !isPassed(o))) return 'locked';
  if (isPassed(ex)) return 'passed';
  return ex.total === 0 ? 'todo' : 'in_progress';
};

// Bangkok is UTC+7 with no DST: shift then read the UTC date.
const bangkokDay = (iso: string) => new Date(Date.parse(iso) + 7 * 3600_000).toISOString().slice(0, 10);
const dayBefore = (day: string) => new Date(Date.parse(day + 'T00:00:00Z') - 86400_000).toISOString().slice(0, 10);

export const streakDays = (exercises: Exercise[], todayIso: string): number => {
  const days = new Set(exercises.filter((e) => isPassed(e) && e.ranAt && !Number.isNaN(Date.parse(e.ranAt))).map((e) => bangkokDay(e.ranAt!)));
  let day = days.has(todayIso) ? todayIso : dayBefore(todayIso);
  let n = 0;
  for (; days.has(day); day = dayBefore(day)) n++;
  return n;
};

export const pickToday = (exercises: Exercise[]): Exercise | null => {
  const by = (s: Status) => exercises.filter((e) => exerciseStatus(e, exercises) === s);
  const time = (e: Exercise) => (e.ranAt ? Date.parse(e.ranAt) || 0 : 0);
  const doing = by('in_progress').sort((a, b) => time(b) - time(a) || a.id.localeCompare(b.id));
  return doing[0] ?? by('todo').sort((a, b) => a.id.localeCompare(b.id))[0] ?? null;
};

export const runCommand = (ex: Pick<Exercise, 'id'>) => `dotnet test dojo --filter "FullyQualifiedName~${ex.id}Tests"`;

export const reviewPrompt = (ex: Exercise, hintsOpened: number): string => {
  const hints = ex.hints.slice(0, Math.max(0, hintsOpened)).map((h, i) => `hint ${i + 1}: ${h}`);
  return [
    `ช่วยรีวิวโค้ดแบบฝึก ${ex.id} ${ex.title}`,
    `ไฟล์: dojo/Exercises/${ex.id}/Starter.cs`,
    `ผลเทสต์: ${ex.passed} / ${ex.total}`,
    hints.length ? `hint ที่เปิดดู ${hints.length} ข้อ:\n${hints.join('\n')}` : 'ไม่ได้เปิด hint',
    'ขอข้อเสนอแนะเรื่องความอ่านง่ายและ edge case',
  ].join('\n');
};

export const postTemplate = (ex: Exercise): string =>
  `---\ntitle: "${ex.title.replace(/"/g, '\\"')}"\ndate: \nround: ${ex.round}\ntags: [dojo]\nsummary: ""\nproblem: ""\nlesson: ""\n---\n`;

// Same never-throws storage pattern as settings.ts. Value is {[id]: number}; anything broken reads as 0.
type Store = Pick<Storage, 'getItem' | 'setItem'>;
export const HINTS_KEY = 'nq.dojo.hints.v1';
export const loadHints = (storage: Store, id: string, max: number): number => {
  try {
    const n = JSON.parse(storage.getItem(HINTS_KEY) ?? 'null')?.[id];
    return Number.isInteger(n) && n > 0 ? Math.min(n, max) : 0;
  } catch {
    return 0;
  }
};
export const saveHints = (storage: Store, id: string, n: number): void => {
  try {
    let all: Record<string, number> = {};
    try {
      const raw = JSON.parse(storage.getItem(HINTS_KEY) ?? 'null');
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) all = raw;
    } catch { /* corrupt: start over */ }
    storage.setItem(HINTS_KEY, JSON.stringify({ ...all, [id]: n }));
  } catch {
    // storage blocked: hints still open for this visit
  }
};
