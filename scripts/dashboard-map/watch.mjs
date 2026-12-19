#!/usr/bin/env node
// npm run map:watch: has the live Adapty Dashboard changed since the last map:pull? Detection only.
//
// It reads the build the public sign-in page of app.adapty.io names, and compares it with the dashboard code the
// last pull read (the local layer remembers it). When they differ, it runs a dry-run pull of the live build and
// prints, per zone, the labels that changed, the articles that use them, and the screenshots that show them. It
// writes nothing and sends nothing about you: one anonymous GET to app.adapty.io, then git in your own clones.
// To update the map itself, run npm run map:pull.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import {
  MAP_DIR, readFiles, loadMap, digestOf, coverageContext, diffMaps, affectedByChanges, pageLabel,
} from './resolve.mjs';
import { runExtractor, refuseShapes, liveBuild } from './recorder.mjs';

// No options: an unknown argument stops it, so a typo doesn't pass for a check.
try {
  parseArgs({ args: process.argv.slice(2), options: {}, strict: true, allowPositionals: false, tokens: true });
} catch (err) {
  console.error(`${err.message.replace(/\. To specify a positional argument.*$/, '.')} map:watch takes no options.`);
  process.exit(1);
}

const map = loadMap();
if (!map) {
  console.error('No dashboard map: src/data/dashboard-map/meta.json is missing. Run npm run map:pull first.');
  process.exit(2);
}
let state = null;
try { state = JSON.parse(fs.readFileSync(path.join(MAP_DIR, '.local', 'state.json'), 'utf8')); } catch { /* none */ }
if (!state?.commit) {
  console.error('This checkout has no local layer yet, so it doesn\'t know which dashboard build the map came from. Run npm run map:pull once.');
  process.exit(2);
}

let live;
try { live = await liveBuild(); } catch (err) {
  console.error(`Can't read the live build: ${err.message}`);
  process.exit(1);
}
const sameBuild = state.commit.startsWith(live) || live.startsWith(state.commit);
// The committed files must still be the ones the last pull wrote: a branch switch or an edit makes them differ.
const filesMatch = !state.digest || state.digest === digestOf(readFiles(MAP_DIR));
if (sameBuild && filesMatch) {
  console.log(`The map matches the live dashboard: both come from the dashboard code dated ${state.dashboard}.`);
  process.exit(0);
}
if (sameBuild) console.log('The live build is the one the last pull read, but the map files differ from what that pull wrote (an edit or another branch). Comparing them with the live build…');
else console.log('The live dashboard runs a different build than the map. Reading it (dry run, nothing written)…');
const result = runExtractor(['--ref', live, '--offline']);
refuseShapes(result);
const before = readFiles(MAP_DIR);
delete before['meta.json'];
delete before['changes.json'];
const diff = diffMaps(before, result.files);
const released = [...map.local.pages.keys()].filter((p) => result.files[`${p}.json`]);
const total = diff.renamed.length + diff.removed.length + diff.added.length + released.length + diff.fromLegacy.length;
console.log(`live dashboard code dated ${result.dashboard.date}; the map has ${state.dashboard}.`);
if (total === 0) {
  console.log('No label changes: the new build changed code only. Nothing to update in the docs.');
  process.exit(0);
}
console.log(`labels: ${diff.renamed.length} renamed, ${diff.removed.length} removed, ${diff.added.reduce((a, x) => a + x.count, 0)} new on ${diff.added.length} page(s)`);
for (const p of released) console.log(`released: ${p}, behind a launch flag at the last pull`);
for (const r of diff.fromLegacy) console.log(`moved from the Legacy Dashboard: ${r.name}`);

const ctx = coverageContext(map);
const byZone = affectedByChanges(ctx, diff);
for (const [zone, items] of [...byZone].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`\n${zone}`);
  for (const it of items) {
    console.log(`  ${pageLabel(map, it.page)}: ${it.changes.slice(0, 3).join('; ')}${it.changes.length > 3 ? ` (+${it.changes.length - 3})` : ''}`);
    if (it.uses.length) console.log(`    uses: ${it.uses.map((u) => `${u.article}:${u.lines.join(',')}`).join(' · ')}`);
    else if (it.articles.length) console.log(`    articles on this page: ${it.articles.slice(0, 6).join(', ')}${it.articles.length > 6 ? ` (+${it.articles.length - 6})` : ''}`);
    if (it.screenshots.length) console.log(`    screenshots: ${it.screenshots.map((s) => s.file).join(', ')}`);
  }
}
console.log('\nTo update the map: npm run map:pull. Then npm run mill:status lists the old wording left in the docs.');
