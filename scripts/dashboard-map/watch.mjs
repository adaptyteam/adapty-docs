#!/usr/bin/env node
// npm run map:watch: has the live Adapty Dashboard or the Flow & Paywall Builder changed since the map, and which docs
// lines does the change make wrong?
//
//   npm run map:watch              # the full report
//   npm run map:watch -- --hook    # the session-start check: short, silent when nothing changed
//   npm run map:watch -- --json    # the same comparison as data, for a tool that files the work
//
// It reads the build that the public sign-in page of app.adapty.io names, extracts its labels (a dry run: the map stays
// as it is), and compares them with the committed map. Then it lists the article lines that name a label the dashboard
// renamed or removed, the new labels, and the screenshots to retake. It sends nothing about you: one anonymous GET to
// app.adapty.io, then git in your own clones. To update the map, run npm run map:pull.
//
// `--hook` is how a dashboard change reaches the docs without anyone asking. `.claude/settings.json` runs it in the
// background when a session starts, and its answer goes to the agent, with what to do. It asks the live site at most
// once in four hours and repeats its last answer in between. Without the private clones it says nothing.
//
// `--json` prints one JSON object: the dates and digest of the map, the date of the live code, the label counts, the
// article lines, the changed places and the screenshots. Like `--hook`, it compares with main's map when that is newer.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import {
  ROOT, MAP_DIR, readFiles, loadMap, mapFromFiles, mergePull, digestOf, coverageContext, affectedByChanges, docsTodo,
  todoText, pageLabel, isBuilderArea, visibleChanges,
} from './resolve.mjs';
import { runExtractor, refuseShapes, shapeProblems, liveBuild, hasRecorder } from './recorder.mjs';

const EVERY_HOURS = 4;

let HOOK = false;
let JSON_OUT = false;
try {
  const { values } = parseArgs({ args: process.argv.slice(2), options: { hook: { type: 'boolean' }, json: { type: 'boolean' } }, strict: true, allowPositionals: false });
  HOOK = Boolean(values.hook);
  JSON_OUT = Boolean(values.json) && !HOOK;
} catch (err) {
  // An unknown argument stops it, so a typo doesn't pass for a check.
  console.error(`${err.message.replace(/\. To specify a positional argument.*$/, '.')} map:watch takes --hook or --json.`);
  process.exit(1);
}

const withoutMeta = (files) => {
  const out = { ...files };
  delete out['meta.json'];
  delete out['changes.json'];
  return out;
};
const count = (diff) => diff.added.reduce((n, a) => n + a.count, 0);
const localFile = (name) => path.join(MAP_DIR, '.local', name);
const readLocal = (name) => { try { return JSON.parse(fs.readFileSync(localFile(name), 'utf8')); } catch { return null; } };

// The live dashboard against a map: the extractor's result, the difference, and the docs work it makes.
function compare(map, before, result) {
  const { after, diff } = mergePull(before, result);
  const released = [...map.local.pages.keys()].filter((p) => after[`${p}.json`]);
  const total = diff.renamed.length + diff.removed.length + diff.added.length + released.length + diff.fromLegacy.length;
  const ctx = coverageContext(map);
  const live = coverageContext(mapFromFiles(after, map), { zones: ctx.zones, articles: ctx.articles });
  return { diff, released, total, ctx, live, todo: docsTodo(live), byZone: affectedByChanges(ctx, diff) };
}

// -- the session-start check ---------------------------------------------------------------------------------------

const say = (text) => console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));

// The map to compare with: this checkout's, or main's when main has a newer one. A branch that is behind main must not
// report changes that main has already followed.
function newestMap() {
  const own = loadMap();
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
  const rel = path.relative(ROOT, MAP_DIR).split(path.sep).join('/');
  if (rel.startsWith('..')) return { map: own, behind: false };
  let tmp = null;
  try {
    const meta = JSON.parse(git('show', `origin/main:${rel}/meta.json`).toString());
    const age = (m) => `${m?.dashboard ?? ''}|${m?.builder ?? ''}`;
    if (age(meta) <= age(own?.meta)) return { map: own, behind: false };
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-map-'));
    execFileSync('tar', ['-x', '-C', tmp], { input: git('archive', 'origin/main', rel) });
    const map = loadMap(path.join(tmp, rel), { local: false });
    map.files = readFiles(path.join(tmp, rel));
    map.local = own?.local ?? map.local;
    return { map, behind: true };
  } catch { return { map: own, behind: false }; } finally { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); }
}

// What a comparison means for the docs, as data: the session-start notice and --json both read it.
function facts({ map, behind }, result, c) {
  const { diff, todo, live } = c;
  // One entry per article line, with every stale label on it.
  const lines = new Map();
  for (const t of todo) { const k = `${t.rel}:${t.line}`; lines.set(k, { file: t.rel, line: t.line, texts: [...(lines.get(k)?.texts ?? []), todoText(live, t)] }); }
  // One entry per place: what left it, what is new there, and the articles that describe it.
  const places = new Map();
  const at = (page) => { if (!places.has(page)) places.set(page, { page, gone: [], fresh: [], count: 0 }); return places.get(page); };
  for (const r of [...diff.renamed, ...diff.removed]) { const p = at(r.node.split('#')[0]); p.gone.push(r.was.en); p.count += 1; }
  for (const a of diff.added) { const p = at(a.page); p.fresh.push(...a.labels); p.count += a.count; }
  const short = (list) => [...new Set(list)].filter((l) => l && l.length <= 40);
  const shots = new Map();
  for (const items of affectedByChanges(c.ctx, visibleChanges(diff)).values()) {
    for (const it of items) for (const s of it.screenshots) if (s.articles.length) shots.set(s.file, { file: s.file, place: pageLabel(live.map, it.page), articles: s.articles });
  }
  return {
    behind,
    map: { dashboard: map.meta.dashboard, builder: map.meta.builder ?? null },
    live: { dashboard: result.dashboard.date, builder: result.builder?.date ?? null },
    counts: { renamed: diff.renamed.length, removed: diff.removed.length, added: count(diff), total: c.total },
    lines: [...lines.values()],
    places: [...places.values()].map((p) => ({
      place: pageLabel(live.map, p.page), count: p.count, articles: [...(live.articlesOfPage.get(p.page) ?? [])].sort(),
      gone: short(p.gone), goneCount: p.gone.length, fresh: short(p.fresh), freshCount: p.fresh.length,
    })).filter((p) => p.gone.length || p.fresh.length).sort((x, y) => y.count - x.count),
    screenshots: [...shots.values()],
  };
}

function notice(base, result, c) {
  const f = facts(base, result, c);
  const dates = (d) => [`dashboard ${d.dashboard}`, d.builder ? `builder ${d.builder}` : null].filter(Boolean).join(', ');
  const cap = (list, n, line) => [...list.slice(0, n).map(line), ...(list.length > n ? [`  … and ${list.length - n} more`] : [])];
  const out = [
    `The live Adapty Dashboard changed, and the docs may be out of date. Code dates: the map has ${dates(f.map)}; live is ${dates(f.live)}.`,
    `Labels: ${f.counts.renamed} renamed, ${f.counts.removed} removed, ${f.counts.added} new.`,
  ];
  if (f.behind) out.push('This branch is behind main, whose map is newer. The comparison uses main\'s map. Bring the branch up to date before you fix anything.');
  const { lines, places, screenshots } = f;
  if (lines.length) out.push('', `ARTICLE LINES THAT NAME A LABEL OR A MENU PATH THE DASHBOARD REPLACED OR REMOVED (${lines.length}):`, ...cap(lines, 25, (l) => `  ${l.file}:${l.line}  ${l.texts.join('; ')}`));
  const some = (list, all) => `${list.slice(0, 4).join(' | ')}${all > Math.min(4, list.length) ? ` (${all} in all)` : ''}`;
  if (places.length) {
    out.push('', 'WHERE THE LABELS CHANGED, AND THE ARTICLES THAT DESCRIBE THE PLACE:', ...cap(places, 15, (p) => {
      const names = p.articles.length ? `  [${p.articles.slice(0, 4).join(', ')}${p.articles.length > 4 ? ` +${p.articles.length - 4}` : ''}]` : '';
      return `  ${p.place}${names}${p.gone.length ? `\n    renamed or removed: ${some(p.gone, p.goneCount)}` : ''}${p.fresh.length ? `\n    new: ${some(p.fresh, p.freshCount)}` : ''}`;
    }));
  }
  if (screenshots.length) out.push('', `SCREENSHOTS TO CHECK: ${screenshots.length} show a page where a control was renamed or removed. npm run map:watch lists them.`);
  out.push(
    '', 'WHAT TO DO:',
    `Tell the user about it in your first reply, in one or two sentences: what changed${lines.length ? `, and that ${lines.length} article line(s) name labels that are gone` : ''}. Offer to update the docs. Their own request comes first.`,
    'When they agree: run npm run map:pull, then fix the article lines above. Reread each article whose page changed a lot: a redesign makes sentences wrong that name no label. Check whether the new labels need a sentence, and retake the outdated screenshots. Put the map and the articles in the same pull request.',
    'Full report: npm run map:watch.',
  );
  return out.join('\n');
}

async function hook() {
  if (!hasRecorder() || !fs.existsSync(path.join(MAP_DIR, 'meta.json'))) return;
  const digest = digestOf(readFiles(MAP_DIR));
  const last = readLocal('watch.json');
  const fresh = last && last.map === digest && Date.now() - Date.parse(last.at) < EVERY_HOURS * 3600000;
  if (fresh) { if (last.notice) say(last.notice); return; }
  const save = (text) => {
    fs.mkdirSync(localFile('.'), { recursive: true });
    fs.writeFileSync(localFile('watch.json'), `${JSON.stringify({ at: new Date().toISOString(), map: digest, notice: text }, null, 2)}\n`);
    if (text) say(text);
  };
  let live;
  try { live = await liveBuild(); } catch { return; } // offline: the next session tries again
  let result;
  try { result = runExtractor(['--ref', live, '--offline'], { quiet: true }); } catch (err) {
    // No clone of the dashboard: nothing to compare. Any other failure would leave the check dead without a word.
    if (/No dashboard clone/i.test(err.message)) return;
    return save(`The check of the live Adapty Dashboard failed: ${err.message.slice(0, 200)}\nTell the user in one sentence that the docs' dashboard map wasn't checked. To see the problem, run npm run map:watch.`);
  }
  if (shapeProblems(result)) return save('The check of the live Adapty Dashboard stopped: the extractor returned values that the public map refuses.\nTell the user in one sentence. To see them, run npm run map:watch.');
  const base = newestMap();
  const c = compare(base.map, withoutMeta(base.map.files ?? readFiles(MAP_DIR)), result);
  save(c.total ? notice(base, result, c) : null);
}

// -- the comparison as data -----------------------------------------------------------------------------------------

async function json() {
  if (!hasRecorder() || !fs.existsSync(path.join(MAP_DIR, 'meta.json'))) throw new Error('no recorder clone or no map');
  const result = runExtractor(['--ref', await liveBuild(), '--offline'], { quiet: true });
  if (shapeProblems(result)) throw new Error('the extractor returned values that the public map refuses: run npm run map:watch');
  const base = newestMap();
  const files = base.map.files ?? readFiles(MAP_DIR);
  console.log(JSON.stringify({ digest: digestOf(files), ...facts(base, result, compare(base.map, withoutMeta(files), result)) }));
}

// -- the full report -----------------------------------------------------------------------------------------------

async function report() {
  const map = loadMap();
  if (!map) {
    console.error('No dashboard map: src/data/dashboard-map/meta.json is missing. Run npm run map:pull first.');
    process.exit(2);
  }
  let live;
  try { live = await liveBuild(); } catch (err) {
    console.error(`Can't read the live build: ${err.message}`);
    process.exit(1);
  }
  console.log('Reading the live dashboard and the builder (dry run, nothing written)…');
  const result = runExtractor(['--ref', live, '--offline']);
  refuseShapes(result);
  const c = compare(map, withoutMeta(readFiles(MAP_DIR)), result);
  const { diff, released, ctx, live: liveCtx, todo } = c;
  console.log(`dashboard  live code dated ${result.dashboard.date}; the map has ${map.meta.dashboard}`);
  if (result.builder) console.log(`builder    production code dated ${result.builder.date}; the map has ${map.meta.builder ?? 'no builder labels'}`);
  else console.log('builder    not read: no clone of the Legacy Dashboard');
  if (c.total === 0) {
    console.log(todo.length ? 'No label changes since the map.' : 'No label changes since the map. Nothing to update in the docs.');
    for (const t of todo) console.log(`  still to fix  ${t.rel}:${t.line}  ${todoText(liveCtx, t)}`);
    return;
  }
  console.log(`labels     ${diff.renamed.length} renamed, ${diff.removed.length} removed, ${count(diff)} new in ${diff.added.length} place(s)`);
  for (const p of released) console.log(`released: ${p}, behind a launch flag at the last pull`);
  for (const r of diff.fromLegacy) console.log(`moved from the Legacy Dashboard: ${r.name}`);

  console.log(`\nDOCS LINES TO FIX (${todo.length})`);
  for (const t of todo) console.log(`  ${t.rel}:${t.line}  ${todoText(liveCtx, t)}`);
  if (!todo.length) console.log('  none: no article names a label or a menu path that the dashboard replaced or removed');

  console.log('\nCHANGES BY ZONE');
  for (const [zone, items] of [...c.byZone].sort(([a], [b]) => a.localeCompare(b))) {
    console.log(`\n${zone}`);
    for (const it of items) {
      console.log(`  ${pageLabel(liveCtx.map, it.page)}: ${it.changes.slice(0, 3).join('; ')}${it.changes.length > 3 ? ` (+${it.changes.length - 3})` : ''}`);
      if (it.uses.length && !isBuilderArea(ctx.index.pages.get(it.page))) console.log(`    uses: ${it.uses.map((u) => `${u.article}:${u.lines.join(',')}`).join(' · ')}`);
      else if (it.articles.length) console.log(`    articles: ${it.articles.slice(0, 6).join(', ')}${it.articles.length > 6 ? ` (+${it.articles.length - 6})` : ''}`);
      if (it.screenshots.length) console.log(`    screenshots: ${it.screenshots.map((s) => s.file).join(', ')}`);
    }
  }
  console.log('\nTo update: run npm run map:pull, fix the lines above, and put the map and the articles in the same pull request.');
}

if (HOOK) {
  // Never in the way of a session: whatever fails, it ends without an error.
  try { await hook(); } catch { /* the next session tries again */ }
  process.exit(0);
}
if (JSON_OUT) {
  try { await json(); } catch (err) { console.error(`Can't compare: ${err.message}`); process.exitCode = 1; }
} else await report();
