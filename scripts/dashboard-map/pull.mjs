#!/usr/bin/env node
// npm run map:pull: regenerates src/data/dashboard-map/ from the Adapty Dashboard code that app.adapty.io runs.
//
//   npm run map:pull                                         # the live build: the commit app.adapty.io names
//   npm run map:pull -- --dry-run                            # print what would change, write nothing
//   npm run map:pull -- --dry-run --ref origin/main          # preview any branch or commit, write nothing
//   npm run map:pull -- --pending <feature> --ref <branch>   # an unreleased feature, into the local layer only
//   npm run map:pull -- --offline                            # skip the docs-site requests; keep known landings
//   npm run map:pull -- --allow-removals                     # let a pull delete pages from the committed map
//
// It needs the private recorder repo (adapty-demo-videos) and the clone of the new dashboard's repo that the recorder
// names (its README; DASHBOARD_WEB_REPO). The recorder's extractor reads one dashboard revision through git and
// returns public facts only. Before this script writes anything, it refuses output shaped like a code path, a
// translation key, a launch flag or a commit hash, and any field, status or link origin the map doesn't allow. It
// writes new files first and deletes stale ones after, then the recorder's keys.json. It never commits.
//
// The Flow & Paywall Builder's labels come from a second clone, the Legacy Dashboard's, through the same extractor.
// Without that clone, a pull keeps the builder labels the map has. After a pull, the summary lists every article line
// that names a label the dashboard renamed or removed: fix those lines in the same pull request.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import {
  ROOT, MAP_DIR, SPECIAL, readFiles, loadMap, mapFromFiles, mergePull, coverageContext, docsTodo, todoText, glossaryDiff,
  formatJson, walkNodes, localDate, digestOf, featureChanges, clearPending, isBuilderArea,
} from './resolve.mjs';
import { runExtractor, refuseShapes, liveBuild, writeKeys } from './recorder.mjs';

// -- options -------------------------------------------------------------------------------------------------------

const OPTIONS = {
  'dry-run': { type: 'boolean' },
  offline: { type: 'boolean' },
  'no-fetch': { type: 'boolean' },
  'allow-removals': { type: 'boolean' },
  pending: { type: 'string' },
  ref: { type: 'string' },
};

// Strict: an unknown option, a repeated one, a blank value or a misplaced --ref stops the pull before the extractor
// runs. Exported for the tests.
export function parseOptions(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: OPTIONS, strict: true, allowPositionals: false, tokens: true });
  } catch (err) {
    return { error: err.message.replace(/\. To specify a positional argument.*$/, '.') };
  }
  const { values, tokens } = parsed;
  const seen = new Map();
  for (const t of tokens) if (t.kind === 'option') seen.set(t.name, (seen.get(t.name) ?? 0) + 1);
  for (const [name, n] of seen) if (n > 1) return { error: `--${name} appears ${n} times. Give it once.` };
  for (const [name, v] of Object.entries(values)) if (typeof v === 'string' && !v.trim()) return { error: `--${name} needs a value.` };
  if (values.pending !== undefined) {
    if (!/^[a-z0-9-]+$/.test(values.pending) || /^[a-z]{2,10}-\d+/.test(values.pending)) {
      return { error: '--pending takes a feature name in lowercase words and hyphens, such as hidden-placements. Never a ticket key.' };
    }
    if (!values.ref) return { error: '--pending needs --ref <the feature branch>.' };
  }
  if (values.ref && values.pending === undefined && !values['dry-run']) {
    return { error: '--ref works only with --pending <feature> or --dry-run. A plain pull reads the live build, so the committed map shows what users see.' };
  }
  if (values['allow-removals'] && (values.pending !== undefined || values['dry-run'])) {
    return { error: '--allow-removals applies to a plain pull only.' };
  }
  return { values };
}

// -- writing -------------------------------------------------------------------------------------------------------

// New files first, then the stale ones: a pull that stops halfway leaves every page it had. `keep` names files the
// pull never deletes (overrides.json, the local layer).
function writeTree(dir, files, { keep = () => false } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, json] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const text = `${formatJson(json)}\n`;
    let old = null;
    try { old = fs.readFileSync(full, 'utf8'); } catch { /* new */ }
    if (old !== text) fs.writeFileSync(full, text);
  }
  const stale = [];
  const visit = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      const rel = path.relative(dir, full).split(path.sep).join('/');
      if (e.isDirectory()) { if (!keep(`${rel}/`)) visit(full); }
      else if (e.name.endsWith('.json') && !files[rel] && !keep(rel)) stale.push(full);
    }
  };
  visit(dir);
  for (const f of stale) fs.rmSync(f);
  // Empty folders left by removed pages.
  const prune = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) prune(path.join(d, e.name));
    if (d !== dir && fs.readdirSync(d).length === 0) fs.rmdirSync(d);
  };
  prune(dir);
  return stale.length;
}

// Offline pulls don't ask the docs site where links land: keep the landing the previous map recorded.
function keepLandings(before, after) {
  const known = new Map();
  for (const [rel, json] of Object.entries(before)) {
    if (json?.readDocs?.lands) known.set(`${rel}|readDocs|${json.readDocs.url}`, json.readDocs.lands);
    walkNodes(json?.nodes, (n, address) => { if (n.docs?.lands) known.set(`${rel}|${address}|${n.docs.url}`, n.docs.lands); });
  }
  for (const [rel, json] of Object.entries(after)) {
    if (json?.readDocs && !json.readDocs.lands) {
      const l = known.get(`${rel}|readDocs|${json.readDocs.url}`);
      if (l) json.readDocs.lands = l;
    }
    walkNodes(json?.nodes, (n, address) => {
      if (n.docs && !n.docs.lands) {
        const l = known.get(`${rel}|${address}|${n.docs.url}`);
        if (l) n.docs.lands = l;
      }
    });
  }
}

// The private term list: what no file git would publish may contain. The anonymity test reads it when it exists.
// Terms from earlier pulls stay.
function writeTerms(localDir, result) {
  const file = path.join(localDir, 'private-terms.json');
  let old = [];
  try { old = JSON.parse(fs.readFileSync(file, 'utf8')).terms ?? []; } catch { /* first */ }
  const commits = [result.dashboard?.commit, result.builder?.commit, result.base?.dashboard?.commit].filter((c) => /^[0-9a-f]{40}$/.test(c ?? ''));
  const terms = [...new Set([...old, ...(result.private?.flagKeys ?? []), ...commits, ...commits.map((c) => c.slice(0, 12))])].sort();
  fs.mkdirSync(localDir, { recursive: true });
  fs.writeFileSync(file, `${formatJson({ note: 'Private: the dashboard\'s flag keys and the revisions the map came from. scripts/__tests__/context-mill-anonymity.test.mjs fails when a file git would publish contains one.', terms })}\n`);
}

// A builder area isn't a page: its file comes and goes as the builder's code moves.
const isPageFile = (rel, json) => !rel.endsWith('_section.json') && !SPECIAL.has(rel) && !isBuilderArea(json);

// -- the pull ------------------------------------------------------------------------------------------------------

async function main() {
  const { values: opts, error } = parseOptions(process.argv.slice(2));
  if (error) {
    console.error(error);
    process.exit(1);
  }
  const DRY = Boolean(opts['dry-run']);
  const pending = opts.pending;
  const LOCAL_DIR = path.join(MAP_DIR, '.local');
  const today = localDate();
  const preview = 'To preview the dashboard\'s main branch instead, run npm run map:pull -- --dry-run --ref origin/main.';

  // What to read: the live build, unless a preview or a pending feature names a ref.
  let ref = opts.ref;
  if (!ref) {
    try { ref = await liveBuild(); } catch (err) {
      console.error(`Can't read the live build: ${err.message}. Nothing written.`);
      console.error(preview);
      process.exit(1);
    }
  }
  const extractorArgs = ['--ref', ref];
  if (pending) extractorArgs.push('--base', 'origin/main', '--offline');
  else if (opts.offline) extractorArgs.push('--offline');
  if (opts['no-fetch']) extractorArgs.push('--no-fetch');

  const result = runExtractor(extractorArgs, { hint: opts.ref ? null : `The live build (${ref.slice(0, 7)}…) may not be in the dashboard clone yet. ${preview}` });
  refuseShapes(result);
  const before = readFiles(MAP_DIR);
  const previousMeta = before['meta.json'] ?? null;
  const previousChanges = before['changes.json'] ?? null;
  delete before['meta.json'];
  delete before['changes.json'];

  if (pending) {
    // The branch tip against its merge base with origin/main: the feature's own changes, nothing main gained since.
    const changes = featureChanges(result.base?.files ?? before, result.files);
    const overlay = {
      feature: pending,
      pulled: today,
      status: 'pending',
      note: 'Labels from a dashboard feature branch, not live yet. Each item clears when a public map:pull finds it in the live build.',
      ref,
      ...changes,
    };
    const file = path.join(LOCAL_DIR, 'pending', `${pending}.json`);
    console.log(`pending ${pending}: ${Object.keys(changes.newPages).length} new page(s), ${changes.added.length} new label(s), ${changes.renamed.length} renamed, ${changes.removed.length} removed`);
    if (DRY) {
      console.log('dry run: nothing written.');
      return;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${formatJson(overlay)}\n`);
    writeTerms(LOCAL_DIR, result);
    console.log(`wrote ${path.relative(ROOT, file)} (local, gitignored). Nothing committed.`);
    return;
  }

  const { after, diff } = mergePull(before, result, { today });
  keepLandings(before, after);
  const firstPull = Object.keys(before).length === 0;
  delete diff.pending;

  // Pages the committed map has and this pull would delete: a pull stops on them unless you allow it.
  const removedPages = Object.keys(before).filter((r) => isPageFile(r, before[r]) && !after[r]).map((r) => r.replace(/\.json$/, ''));

  // Released: pages that were in the local layer at the last pull and are committed now.
  const prior = loadMap(MAP_DIR);
  const releasedPages = prior ? [...prior.local.pages.keys()].filter((p) => after[`${p}.json`]) : [];
  diff.released = releasedPages.map((p) => ({ page: p }));

  // Pending overlays, item by item: what the live build now has clears; the rest stays.
  const pendingResults = prior ? [...prior.local.pending].map(([feature, overlay]) => ({ feature, ...clearPending(overlay, after) })) : [];

  const countNodes = (files) => {
    let n = 0;
    for (const json of Object.values(files)) walkNodes(json?.nodes, () => { n++; });
    return n;
  };
  const meta = {
    pulled: today,
    dashboard: result.dashboard.date,
    previous: previousMeta?.dashboard ?? null,
    pages: result.stats.pages,
    localPages: result.stats.localPages,
    labels: result.stats.labels,
    nodes: countNodes(after),
    strings: result.stats.strings,
    screenshots: result.stats.screenshotsMatched,
    docsLinks: result.stats.docsLinks,
    // The builder's own date: its code comes from another branch than the dashboard's.
    ...(result.builder
      ? { builder: result.builder.date, builderLabels: result.builder.labels }
      : previousMeta?.builder ? { builder: previousMeta.builder, builderLabels: previousMeta.builderLabels } : {}),
  };
  const changes = firstPull
    ? { pulled: today, dashboard: result.dashboard.date, previous: null, first: true, note: 'The first pull: everything is new, so nothing is listed.', renamed: [], removed: [], added: [], moved: [], released: [], fromLegacy: [] }
    : { pulled: today, dashboard: result.dashboard.date, previous: previousMeta?.dashboard ?? null, ...diff };
  // A pull that finds nothing new keeps the last list of changes, so map:check --retake still has something to show.
  const listed = (c) => ['renamed', 'removed', 'added', 'moved', 'released', 'fromLegacy', 'menus', 'docLinks'].reduce((n, k) => n + (c?.[k]?.length ?? 0), 0);
  if (!firstPull && listed(changes) === 0 && listed(previousChanges) > 0 && !previousChanges.first) Object.assign(changes, previousChanges);

  // Summary.
  const changedPages = new Set([...diff.renamed, ...diff.removed].map((c) => c.node.split('#')[0]));
  for (const a of diff.added) changedPages.add(a.page);
  const newPages = diff.added.filter((a) => a.newPage).length;
  console.log(`dashboard code: ${opts.ref ? ref : 'the live build'}, dated ${result.dashboard.date}`);
  if (meta.builder) console.log(`builder code: ${result.builder ? `dated ${meta.builder}, ${meta.builderLabels} labels` : `not read, so the map keeps its labels of ${meta.builder}`}`);
  console.log(`pages ${meta.pages} (${firstPull ? 'first pull' : `${changedPages.size} changed, ${newPages} new, ${removedPages.length} removed`}) · labels ${meta.labels} · local only ${meta.localPages}`);
  if (!firstPull) {
    console.log(`labels: ${diff.renamed.length} renamed, ${diff.removed.length} removed, ${diff.added.reduce((a, x) => a + x.count, 0)} new`);
    for (const r of diff.renamed.slice(0, 15)) console.log(`renamed  ${r.node}: "${r.was.en ?? '?'}" is now "${r.now.en ?? '?'}"`);
    for (const a of diff.added.slice(0, 10)) console.log(`new      ${a.page}: ${a.labels.slice(0, 4).join(', ')}${a.count > 4 ? ` (+${a.count - 4})` : ''}`);
    for (const r of diff.released) console.log(`released ${r.page}`);
    for (const r of diff.fromLegacy) console.log(`moved from the Legacy Dashboard: ${r.name}`);
  }
  for (const p of pendingResults) if (p.cleared) console.log(`pending ${p.feature}: ${p.cleared} of ${p.total} item(s) reached the live build${p.left ? `, ${p.left} still pending` : ', all done'}`);
  let docsDict = {};
  try { docsDict = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/locales/dictionary.json'), 'utf8')); } catch { /* none */ }
  const gloss = glossaryDiff(docsDict, result.glossary);
  if (gloss.length) {
    console.log(`glossary ${new Set(gloss.map((g) => g.term)).size} terms (${gloss.length} translations) differ between src/locales/dictionary.json and the dashboard, for example:`);
    for (const g of gloss.slice(0, 8)) console.log(`         ${g.lang}  ${g.term.padEnd(22)} docs: ${g.docs.padEnd(28)} dashboard: ${g.dashboard}`);
  }
  for (const w of result.warnings) console.log(`warning  ${w}`);

  const todoCtx = prior ? coverageContext(mapFromFiles(after, prior)) : null;
  const todo = todoCtx ? docsTodo(todoCtx) : [];
  if (todo.length) {
    console.log(`docs     ${todo.length} line(s) name a label or a menu path the dashboard replaced or removed:`);
    for (const t of todo) console.log(`         ${t.rel}:${t.line}  ${todoText(todoCtx, t)}`);
  }

  if (removedPages.length) {
    console.log(`${removedPages.length} committed page(s) would be removed:`);
    for (const p of removedPages) console.log(`  ${p}`);
    if (!opts['allow-removals'] && !DRY) {
      console.error('Stopped: nothing written. If the dashboard really dropped these pages, pull again with --allow-removals.');
      process.exit(1);
    }
  }
  if (DRY) {
    console.log('dry run: nothing written.');
    return;
  }
  const removed = writeTree(MAP_DIR, { ...after, 'meta.json': meta, 'changes.json': changes }, { keep: (rel) => rel === 'overrides.json' || rel.startsWith('.local') });
  const localFiles = { ...result.local, 'state.json': { pulled: today, commit: result.dashboard.commit, dashboard: result.dashboard.date, builder: result.builder?.commit ?? null, digest: digestOf(readFiles(MAP_DIR)) } };
  writeTree(LOCAL_DIR, localFiles, { keep: (rel) => rel.startsWith('pending') || rel === 'private-terms.json' });
  // The last live check compared an older map.
  fs.rmSync(path.join(LOCAL_DIR, 'watch.json'), { force: true });
  for (const p of pendingResults) {
    const file = path.join(LOCAL_DIR, 'pending', `${p.feature}.json`);
    if (p.left === 0) fs.rmSync(file, { force: true });
    else if (p.cleared) fs.writeFileSync(file, `${formatJson(p.overlay)}\n`);
  }
  writeTerms(LOCAL_DIR, result);
  const keysChanged = writeKeys(result.ids);
  const shown = path.relative(ROOT, MAP_DIR).startsWith('..') ? MAP_DIR : path.relative(ROOT, MAP_DIR);
  console.log(`wrote ${shown}/ (${Object.keys(after).length} files, ${removed} removed), its local layer (.local/, gitignored)${keysChanged ? ' and the recorder\'s keys.json' : ''}. Nothing committed.`);
}

// Run as a command; the tests import parseOptions.
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
