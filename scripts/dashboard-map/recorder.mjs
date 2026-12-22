// Finds the private recorder repo and runs its dashboard map extractor. The same lookup as the mock-screenshots
// skill: DEMO_VIDEOS_REPO, else adapty-demo-videos next to the main checkout. The extractor reads the new dashboard's
// repo, which the recorder finds through its README and the DASHBOARD_WEB_REPO variable.
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, privateShapes, checkPublicFiles } from './resolve.mjs';

export function recorderRepo() {
  if (process.env.DEMO_VIDEOS_REPO) return path.resolve(process.env.DEMO_VIDEOS_REPO);
  // Next to the main checkout, so a run from a git worktree finds the same clone.
  let main = ROOT;
  try {
    main = path.dirname(execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: ROOT, encoding: 'utf8' }).trim());
  } catch { /* not a git checkout */ }
  return path.resolve(main, '../adapty-demo-videos');
}

// The build app.adapty.io serves: the commit in its public `<meta name="build">`. One anonymous GET.
// DASHBOARD_MAP_LIVE_URL overrides the address, for tests.
export const LIVE = process.env.DASHBOARD_MAP_LIVE_URL || 'https://app.adapty.io/';
export async function liveBuild() {
  const res = await fetch(LIVE, { headers: { 'user-agent': 'docs-map', accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`app.adapty.io answered ${res.status}`);
  const html = await res.text();
  const m = html.match(/<meta\s+name=["']build["']\s+content=["']([0-9a-f]{7,40})["']/i);
  if (!m) throw new Error('app.adapty.io names no build: the page changed. Update scripts/dashboard-map/recorder.mjs.');
  return m[1];
}

const extractorPath = () => path.join(recorderRepo(), 'dashboard-map/extract.mjs');
export const hasRecorder = () => fs.existsSync(extractorPath());

// Runs the extractor. On failure, prints `hint` (what to try instead) and exits with the extractor's code. With
// `quiet`, it prints nothing and throws: the session-start check reports in its own words.
export function runExtractor(extra = [], { hint, quiet = false } = {}) {
  const repo = recorderRepo();
  const bin = extractorPath();
  if (quiet) {
    const res = spawnSync(process.execPath, [bin, ...extra], { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'pipe'] });
    if (res.status !== 0) throw new Error((res.stderr || '').trim().split('\n').pop() || `the extractor stopped (exit ${res.status})`);
    return JSON.parse(res.stdout);
  }
  if (!fs.existsSync(bin)) {
    console.error(`Can't find the extractor at ${bin}.`);
    console.error('Set DEMO_VIDEOS_REPO to your adapty-demo-videos clone. Without it, everything but the pull works from the committed map.');
    process.exit(2);
  }
  const res = spawnSync(process.execPath, [bin, ...extra], { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'inherit'] });
  if (res.status !== 0) {
    console.error(`The extractor failed (exit ${res.status}). Nothing written.`);
    if (hint) console.error(hint);
    process.exit(res.status || 1);
  }
  return JSON.parse(res.stdout);
}

const hardErrors = (result) => [
  ...(result.errors ?? []),
  ...(result.warnings ?? []).filter((w) => /didn't parse|isn't valid JSON|shot list|fetch failed/i.test(w)),
];

const privateValues = (result) => [
  ...privateShapes(result.files, 'files'),
  ...privateShapes(result.local, 'local'),
  ...privateShapes(result.glossary, 'glossary'),
  ...privateShapes(result.warnings, 'warnings'),
  ...(result.base ? privateShapes(result.base.files, 'base') : []),
];

// How many problems refuseShapes would stop on, for a caller that must not exit.
export const shapeProblems = (result) => hardErrors(result).length + privateValues(result).length + checkPublicFiles(result.files ?? {}).length;

// Everything the pull checks before it writes a byte: hard errors the extractor reported, values shaped like private
// code, and public files with a field, a status or a link origin the map doesn't allow.
export function refuseShapes(result) {
  const hard = hardErrors(result);
  if (hard.length) {
    console.error(`✗ Refused: the extractor reported ${hard.length} problem(s) that can drop pages or labels. Nothing written.`);
    for (const h of hard.slice(0, 20)) console.error(`  ${h}`);
    process.exit(1);
  }
  const found = privateValues(result);
  if (found.length) {
    console.error(`✗ Refused: the extractor returned ${found.length} value(s) shaped like private code. Nothing written.`);
    for (const f of found.slice(0, 20)) console.error(`  ${f.kind}: ${f.match}  (${f.at})`);
    console.error('Fix the extractor in the recorder repo, then pull again.');
    process.exit(1);
  }
  const shape = checkPublicFiles(result.files ?? {});
  if (shape.length) {
    console.error(`✗ Refused: ${shape.length} value(s) in the public files aren't on the allowed list of fields, statuses and link origins. Nothing written.`);
    for (const f of shape.slice(0, 20)) console.error(`  ${f.kind}: ${f.match}  (${f.at})`);
    console.error('If the new value is public, add it to checkPublicFiles in scripts/dashboard-map/resolve.mjs; else fix the extractor.');
    process.exit(1);
  }
}

// The recorder's node-id registry, written last: only after the pull's checks pass and the map is on disk.
export function writeKeys(ids) {
  if (!ids?.salt || !ids.ids) return false;
  const file = path.join(recorderRepo(), 'dashboard-map/keys.json');
  // One fingerprint per line, sorted, so a pull's change to the IDs reads as a short diff.
  const lines = Object.entries(ids.ids).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  // The builder's labels, one source file per block and one label per line, for the same reason.
  const builder = Object.entries(ids.builder ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, list]) => `    ${JSON.stringify(k)}: [\n${list.map((l) => `      ${JSON.stringify(l)}`).join(',\n')}\n    ]`);
  const text = `{\n  "salt": ${JSON.stringify(ids.salt)},\n  "ids": {\n${lines.join(',\n')}\n  }${builder.length ? `,\n  "builder": {\n${builder.join(',\n')}\n  }` : ''}\n}\n`;
  let before = null;
  try { before = fs.readFileSync(file, 'utf8'); } catch { /* new */ }
  if (before === text) return false;
  fs.writeFileSync(file, text);
  return true;
}
