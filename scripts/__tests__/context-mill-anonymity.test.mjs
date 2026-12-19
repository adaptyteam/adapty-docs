import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// The context mill ships in a public repo, so it must carry no support
// tickets, task-tracker keys, chat links, or pointers into closed-source repos. The rule lives in
// .claude/skills/context-mill/SKILL.md ("The mill is public: keep it anonymous").
// Names and customer-case retellings can't be matched mechanically — the rule
// covers those.

const ROOT = new URL('../..', import.meta.url).pathname;
// The dashboard map, its scripts and its tests ship in the same public repo, under the same rule.
const DIRS = [
  '.claude/context-mill', '.claude/skills/context-mill', 'src/data/dashboard-map', 'scripts/dashboard-map',
  'scripts/context-mill/dashboard.mjs', 'scripts/__tests__/dashboard-map.test.mjs',
];
// The private term list `npm run map:pull` keeps in the map's gitignored local layer: the dashboard's flag keys and
// the revisions the map came from. Only checkouts that pulled have it.
const TERMS = join(process.env.DASHBOARD_MAP_DIR || join(ROOT, 'src/data/dashboard-map'), '.local', 'private-terms.json');

// Hyphenated identifiers that look like tracker keys but are standards.
const NOT_TRACKER_KEYS = new Set(['ISO-8601', 'ISO-639', 'ISO-4217', 'UTF-16', 'UTF-32', 'SHA-256', 'SHA-512']);
// Braze names its data centers US-01 … US-08 and EU-01, EU-02; the dashboard's Braze page quotes them.
const BRAZE_INSTANCE = /^(US|EU)-0\d$/;

const PATTERNS = [
  { kind: 'tracker key', re: /\b[A-Z][A-Z0-9]{1,9}-\d{2,}\b/g, skip: (m) => NOT_TRACKER_KEYS.has(m) || BRAZE_INSTANCE.test(m) },
  { kind: 'helpdesk link', re: /usepylon\.com|intercom\.(com|io)|zendesk\.com|atlassian\.net/gi },
  { kind: 'helpdesk ticket', re: /\b(pylon|intercom|zendesk)\s+#?\d+/gi },
  { kind: 'chat link', re: /slack\.com\/(archives|app_redirect)/gi },
  { kind: 'private repo path', re: /\b(packages|domains)\/[A-Za-z]/g },
  { kind: 'internal host', re: /gitlab(-ssh)?\.adapty\.io|\/api\/v4\//gi },
  { kind: 'closed-source repo', re: /adapty-dashboard-(api|interface|web)|dashboard-(backend|interface)|noty-wave|unified-builder|adapty-agents|asa-analytics|figma-flow|adapty-swift-app|UniversalDevtool|revenue-cat-migrator/gi },
];

// The files git would publish: tracked files and new ones that aren't ignored. Gitignored files,
// such as sources.local.md and the generated docs-map.jsonl, stay local, so they may name private repos.
function files(dir) {
  return execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', dir], { cwd: ROOT, encoding: 'utf8' })
    .split('\0')
    .filter((path) => path && existsSync(join(ROOT, path)));
}

export function findLeaks(text) {
  const leaks = [];
  for (const { kind, re, skip } of PATTERNS) {
    for (const [match] of text.matchAll(re)) {
      if (!skip?.(match)) leaks.push({ kind, match });
    }
  }
  return leaks;
}

test('findLeaks catches tracker keys, branch names, and helpdesk links', () => {
  assert.deepEqual(findLeaks('read `origin/ABC-1234`'), [{ kind: 'tracker key', match: 'ABC-1234' }]);
  assert.deepEqual(findLeaks('see [Pylon 1234](https://app.usepylon.com/issues?issueNumber=1234)'), [
    { kind: 'helpdesk link', match: 'usepylon.com' },
    { kind: 'helpdesk ticket', match: 'Pylon 1234' },
  ]);
  assert.deepEqual(findLeaks('https://adapty.slack.com/archives/C01/p123'), [{ kind: 'chat link', match: 'slack.com/archives' }]);
});

// The dashboard map's own shape check, on the kinds that need a real private name to test. Its other kinds are tested
// in dashboard-map.test.mjs, which this file scans, so it holds invented values only.
test('the dashboard map refuses private repo names and internal hosts', async () => {
  const { privateShapes } = await import('../dashboard-map/resolve.mjs');
  const kinds = (v) => privateShapes(v).map((f) => f.kind);
  assert.deepEqual(kinds('the noty-wave service'), ['private repo']);
  assert.deepEqual(kinds('https://gitlab.adapty.io/group'), ['internal host']);
});

test('findLeaks catches internal hosts and closed-source repos', () => {
  assert.deepEqual(findLeaks('clone https://gitlab.adapty.io/x.git'), [{ kind: 'internal host', match: 'gitlab.adapty.io' }]);
  assert.deepEqual(findLeaks('read `dashboard-backend` on develop'), [{ kind: 'closed-source repo', match: 'dashboard-backend' }]);
  assert.deepEqual(findLeaks('labels from adapty-dashboard-web'), [{ kind: 'closed-source repo', match: 'adapty-dashboard-web' }]);
});

test('findLeaks ignores standards and SDK versions', () => {
  assert.deepEqual(findLeaks('ISO-8601 dates, SHA-256 hashes, the SDK-3 line, `migration-to-ios-sdk-41`'), []);
  assert.deepEqual(findLeaks('dashboard-03.braze.com is US-03, dashboard-01.braze.eu is EU-01'), []);
});

test('the context mill carries no tickets, tracker keys, chat links, or closed-source pointers', () => {
  const leaks = [];
  for (const dir of DIRS) {
    for (const path of files(dir)) {
      for (const leak of findLeaks(readFileSync(join(ROOT, path), 'utf8'))) {
        leaks.push(`${path}: ${leak.kind} ${leak.match}`);
      }
    }
  }
  assert.deepEqual(leaks, [], 'Anonymize these — see SKILL.md, "The mill is public"');
});

// Every file git would publish, across the whole repo: tracked files and untracked ones that aren't ignored. The term
// list itself is gitignored, so it never counts.
export function findTerms(terms, root = ROOT) {
  if (!terms.length) return [];
  const args = ['grep', '--untracked', '-n', '-F', ...terms.flatMap((t) => ['-e', t])];
  let out = '';
  try {
    out = execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
  } catch (err) {
    if (err.status === 1) return []; // no match
    throw err;
  }
  const hits = [];
  for (const line of out.split('\n').filter(Boolean)) {
    const binary = line.match(/^Binary file (.+) matches$/);
    if (binary) { hits.push(`${binary[1]}: a binary file names a private term`); continue; }
    const [file, lineNo, ...rest] = line.split(':');
    const text = rest.join(':');
    // Only the start of each term: test output can end up in logs.
    for (const t of terms) if (text.includes(t)) hits.push(`${file}:${lineNo}: ${t.slice(0, 7)}…`);
  }
  return hits;
}

test('no file git would publish names a private term from the last map:pull', { skip: !existsSync(TERMS) && 'no private term list: this checkout never ran map:pull' }, () => {
  const terms = (JSON.parse(readFileSync(TERMS, 'utf8')).terms ?? []).filter((t) => typeof t === 'string' && t.length >= 6);
  assert.deepEqual(findTerms(terms), [], 'These files name a private flag key or dashboard revision. Replace it with an invented value.');
});
