// Plain .mjs so both vitest and node scripts/dojo-sync.mjs import it with no build step.

const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:.-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const shortClass = (c) => c.split(/[.+]/).pop();

// shortcut: regex over TRX instead of an XML parser; fine for dotnet's flat TRX, upgrade if it ever nests oddly.
export const parseTrx = (xml) => {
  const text = String(xml ?? '');
  const classOf = {};
  for (const m of text.matchAll(/<UnitTest\b([^>]*)>[\s\S]*?<TestMethod\b([^>]*)>/g)) {
    const { id } = attrs(m[1]);
    const { className } = attrs(m[2]);
    if (id && className) classOf[id] = shortClass(className);
  }
  const ranAt = attrs(text.match(/<Times\b[^>]*>/)?.[0] ?? '').finish ?? null;
  const out = {};
  for (const m of text.matchAll(/<UnitTestResult\b([^>]*)>/g)) {
    const { testId, outcome } = attrs(m[1]);
    const cls = classOf[testId];
    if (!cls) continue;
    out[cls] ??= { passed: 0, total: 0, ranAt };
    out[cls].total += 1;
    if (outcome === 'Passed') out[cls].passed += 1;
  }
  return out;
};

const scalar = (v) => {
  const s = v.trim();
  return s.startsWith('"') ? JSON.parse(s) : s.replace(/^'(.*)'$/, '$1');
};

export const parseBrief = (md, fileName) => {
  const fail = (msg) => { throw new Error(`${fileName}: ${msg}`); };
  const fm = String(md).replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/);
  if (!fm) fail('ไม่มี frontmatter');
  const f = {};
  let key = null;
  for (const line of fm[1].split('\n')) {
    const item = line.match(/^\s+-\s+(.*)$/);
    const kv = line.match(/^([A-Za-z_]\w*):\s*(.*)$/);
    if (item && key) f[key].push(scalar(item[1]));
    else if (kv) { key = kv[1]; f[key] = kv[2] === '' ? [] : scalar(kv[2]); }
  }
  const str = (k) => (typeof f[k] === 'string' && f[k] !== '' ? f[k] : fail(`ต้องมี ${k}`));
  const int = (k, lo, hi) => {
    const n = Number(f[k]);
    return Number.isInteger(n) && n >= lo && n <= hi ? n : fail(`${k} ต้องเป็นจำนวนเต็ม ${lo}-${hi}`);
  };
  const list = (k, lo, hi) =>
    Array.isArray(f[k]) && f[k].length >= lo && f[k].length <= hi ? f[k] : fail(`${k} ต้องมี ${lo}-${hi} ข้อ`);
  return { id: str('id'), title: str('title'), round: int('round', 1, 4), stars: int('stars', 1, 3), hints: list('hints', 1, 3), cases: list('cases', 1, Infinity) };
};

export const mergeDojo = (briefs, results) => ({
  exercises: briefs.map((b) => {
    const r = results[`${b.id}Tests`];
    return { ...b, passed: r?.passed ?? 0, total: r?.total ?? 0, ranAt: r?.ranAt ?? null };
  }),
});

export const serializeDojo = (data) =>
  JSON.stringify({ ...data, exercises: [...data.exercises].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) }, null, 2) + '\n';
