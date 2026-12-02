// npm --prefix site run dojo:sync : run Exercise tests locally, write results to src/data/dojo.json.
// dotnet's exit code is NOT the verdict (failing exercises exit 1 by design); the TRX file is.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mergeDojo, parseBrief, parseTrx, serializeDojo } from '../src/lib/dojo.mjs';

export const runSync = async ({ run, trxPath, dataPath, briefsDir }) => {
  try {
    const briefs = readdirSync(briefsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(join(briefsDir, d.name, 'brief.md')))
      .map((d) => parseBrief(readFileSync(join(briefsDir, d.name, 'brief.md'), 'utf8'), `${d.name}/brief.md`));
    rmSync(trxPath, { force: true }); // a stale TRX must not pass as this run's result
    await run();
    const results = existsSync(trxPath) ? parseTrx(readFileSync(trxPath, 'utf8')) : {};
    if (!Object.keys(results).length) {
      console.error('ไม่พบผลเทสต์: dotnet ไม่มี หรือ build ไม่ผ่าน (ไม่ได้แตะ dojo.json เดิม)');
      return 1;
    }
    writeFileSync(dataPath, serializeDojo(mergeDojo(briefs, results)));
    console.log(`อัปเดต ${dataPath} แล้ว`);
    return 0;
  } catch (e) {
    console.error(`dojo:sync ล้มเหลว: ${e.message} (ไม่ได้แตะ dojo.json เดิม)`);
    return 1;
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const resultsDir = join(root, 'dojo', 'TestResults');
  mkdirSync(resultsDir, { recursive: true });
  const run = () =>
    spawnSync('dotnet', ['test', join(root, 'dojo'), '--filter', 'Category=Exercise', '--logger', 'trx;LogFileName=dojo.trx', '--results-directory', resultsDir], { stdio: 'inherit' }).status ?? 1;
  process.exitCode = await runSync({
    run,
    trxPath: join(resultsDir, 'dojo.trx'),
    dataPath: join(root, 'site', 'src', 'data', 'dojo.json'),
    briefsDir: join(root, 'dojo', 'Exercises'),
  });
}
