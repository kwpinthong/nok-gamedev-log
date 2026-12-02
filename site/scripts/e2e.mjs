// Runs e2e one fixture at a time: build (NQ_FIXTURE) -> preview :4321 (via playwright webServer) -> tagged tests.
// Last pass = real content (no fixture): every test NOT tagged @fixture-*.
// A fixture is a folder under tests/fixtures/; tag a test with { tag: '@fixture-<name>' }.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const run = (cmd, args, fixture) => {
  const env = { ...process.env };
  delete env.NQ_FIXTURE; // real pass must see it unset, not ''
  if (fixture) env.NQ_FIXTURE = fixture;
  return spawnSync(cmd, args, { stdio: 'inherit', shell: true, env }).status ?? 1;
};

const specs = readdirSync('e2e').filter((f) => f.endsWith('.ts')).map((f) => readFileSync(`e2e/${f}`, 'utf8')).join('\n');
const fixtures = readdirSync('tests/fixtures', { withFileTypes: true })
  .filter((d) => d.isDirectory() && specs.includes(`@fixture-${d.name}`))
  .map((d) => d.name);

const passes = [...fixtures.map((f) => ({ f, grep: ['--grep', `"@fixture-${f}$"`] })), { f: '', grep: ['--grep-invert', '@fixture-'] }];
let failed = 0;
for (const { f, grep } of passes) {
  console.log(`\n== e2e pass: ${f || 'real content'} ==`);
  if (run('npm', ['run', 'build', '--silent'], f) || run('npx', ['playwright', 'test', ...grep], f)) failed = 1;
}
process.exit(failed);
