#!/usr/bin/env node
// npm run map:check: what the English docs say about the dashboard, checked against the dashboard map.
//
//   npm run map:check                      # the three summaries below
//   npm run map:check -- --paths [--all]   # menu paths (`**A** > **B**`) and app.adapty.io links
//   npm run map:check -- --labels [--all]  # bold labels on the pages an article covers
//   npm run map:check -- --retake          # screenshots of pages whose labels changed in the last pull
//   npm run map:check -- --paths ios-settings general   # only these articles
//
// Reports only. It never edits an article. Without --all, it lists what is wrong for certain (old names, paths
// that reach no page, links to no page) and counts the rest.
import path from 'node:path';
import {
  loadMap, coverageContext, resolvePath, articleUi, pageLabel, menuText, pageOfUrl, isSignInUrl, isStale, mapAge, allPages,
} from './resolve.mjs';

const args = process.argv.slice(2);
const has = (f) => args.includes(`--${f}`);
const all = has('all');
const only = args.filter((a) => !a.startsWith('--')).map((a) => path.basename(a).replace(/\.mdx?$/, ''));
const modes = ['paths', 'labels', 'retake'].filter(has);
const summary = modes.length === 0;

const map = loadMap();
if (!map) {
  console.error('No dashboard map: src/data/dashboard-map/meta.json is missing. Run npm run map:pull first.');
  process.exit(2);
}
const ctx = coverageContext(map);
const { index } = ctx;
const pages = allPages(map);
const articles = [...ctx.articles.values()].filter((a) => !only.length || only.includes(a.id)).sort((a, b) => a.rel.localeCompare(b.rel));
const where = (a, line) => `${a.rel}:${line}`;

if (isStale(map)) console.log(`note: the map is ${mapAge(map)} days old. Run npm run map:pull first for today's labels.\n`);

// -- menu paths and links ------------------------------------------------------------------------------------------
function checkPaths() {
  const counts = { correct: 0, 'old name': 0, partial: 0, legacy: 0, placeholder: 0, 'no page': 0, 'link to no page': 0 };
  const rows = [];
  for (const a of articles) {
    for (const p of a.paths) {
      const r = resolvePath(index, p.parts);
      if (r.status === 'not a dashboard path') continue;
      const status = r.status === 'partial' && !r.page ? 'no page' : r.status;
      counts[status]++;
      if (status === 'correct') continue;
      const page = r.page ? pages.get(r.page) : null;
      let note = '';
      if (status === 'old name') note = `the dashboard says ${menuText(page)}`;
      else if (status === 'partial' && r.skips) note = `leaves out ${r.skips.join(' > ')}: ${pageLabel(map, r.page)}`;
      else if (status === 'partial') note = `closest page: ${pageLabel(map, r.page)}`;
      else if (status === 'legacy') note = `${page?.page?.en ?? 'a section'} is in the Legacy Dashboard`;
      else if (status === 'placeholder') note = `the new dashboard shows a placeholder at ${pageLabel(map, r.page)}${r.legacy ? `; the pages are in the Legacy Dashboard: ${pages.get(r.legacy)?.page?.en ?? r.legacy}` : ''}`;
      else note = 'starts at a dashboard menu, but no page has this path';
      rows.push({ status, at: where(a, p.line), text: p.text, note });
    }
    for (const l of a.links) {
      if (pageOfUrl(index, l.url) || isSignInUrl(index, l.url)) continue;
      let pathname = '/';
      try { pathname = new URL(l.url).pathname; } catch { /* keep */ }
      if (pathname === '/' || pathname === '') continue; // the dashboard itself
      counts['link to no page']++;
      rows.push({ status: 'link to no page', at: where(a, l.line), text: l.url, note: 'no dashboard page has this address' });
    }
  }
  const certain = new Set(['old name', 'no page', 'link to no page']);
  console.log('MENU PATHS AND LINKS');
  console.log(`  ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  if (summary) return;
  for (const r of rows.filter((x) => all || certain.has(x.status))) console.log(`  ${r.status.padEnd(16)} ${r.at}  ${r.text}\n  ${''.padEnd(16)} ${r.note}`);
  if (!all && rows.some((x) => !certain.has(x.status))) console.log(`  (${rows.filter((x) => !certain.has(x.status)).length} partial, legacy or placeholder paths: add --all to list them)`);
}

// -- bold labels ---------------------------------------------------------------------------------------------------
function checkLabels() {
  const counts = { resolved: 0, 'old name': 0, 'on another page': 0, 'not in the dashboard': 0 };
  const rows = [];
  for (const a of articles) {
    const ap = ctx.perArticle.get(a.id);
    if (!ap) continue;
    const ui = articleUi(index, a, ap);
    if (!ui) continue;
    counts.resolved += Object.values(ui.nodes).reduce((n, lines) => n + lines.length, 0);
    for (const u of ui.unresolved) {
      counts[u.why]++;
      if (u.why === 'old name' || all) rows.push({ why: u.why, at: where(a, u.line), text: u.text, note: u.why === 'old name' ? `the dashboard now says "${u.now}"` : u.page ? `found on ${pageLabel(map, u.page)}` : '' });
    }
  }
  console.log('BOLD LABELS ON THE PAGES EACH ARTICLE COVERS');
  console.log(`  ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  if (summary) return;
  for (const r of rows) console.log(`  ${r.why.padEnd(20)} ${r.at}  **${r.text}**${r.note ? `  ${r.note}` : ''}`);
  if (!all) console.log('  (bold text that isn\'t a dashboard label is common: add --all to list "on another page" and "not in the dashboard")');
}

// -- screenshots to retake -----------------------------------------------------------------------------------------
function checkRetake() {
  const changes = map.changes;
  console.log('SCREENSHOTS TO RETAKE');
  if (!changes || changes.first) {
    console.log('  the last pull was the first one: no label changes to compare yet.');
    return;
  }
  const byPage = new Map(); // page → [{ node, what }]
  const note = (page, node, what) => { if (!byPage.has(page)) byPage.set(page, []); byPage.get(page).push({ node, what }); };
  for (const r of changes.renamed ?? []) { const [p, n] = r.node.split('#'); note(p, n, `"${r.was.en ?? '?'}" is now "${r.now.en ?? '?'}"`); }
  for (const r of changes.removed ?? []) { const [p, n] = r.node.split('#'); note(p, n, `"${r.was.en ?? '?'}" is gone`); }
  for (const r of changes.added ?? []) if (!r.newPage) note(r.page, null, `new: ${r.labels.slice(0, 4).join(', ')}${r.count > 4 ? ` (+${r.count - 4})` : ''}`);
  const usedIn = new Map(); // screenshot → articles
  for (const a of ctx.articles.values()) for (const s of a.shots) { if (!usedIn.has(s.file)) usedIn.set(s.file, new Set()); usedIn.get(s.file).add(a.id); }
  const overlaps = (a, b) => !a || !b || a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
  let total = 0;
  const lines = [];
  for (const [p, list] of byPage) {
    const page = pages.get(p);
    if (!page) continue;
    const shots = (page.screenshots ?? []).filter((s) => list.some((c) => overlaps(c.node, s.node)));
    if (!shots.length) continue;
    total += shots.length;
    lines.push(`  ${pageLabel(map, p)}: ${list.slice(0, 3).map((c) => c.what).join('; ')}${list.length > 3 ? ` (+${list.length - 3})` : ''}`);
    for (const s of shots) lines.push(`    ${s.file}${usedIn.has(s.file) ? `  in ${[...usedIn.get(s.file)].sort().join(', ')}` : '  (no article uses it)'}`);
  }
  console.log(`  ${total} screenshot(s) on ${lines.filter((l) => !l.startsWith('    ')).length} page(s) changed since the pull before (${changes.previous ?? '?'} to ${changes.dashboard})`);
  if (!summary) for (const l of lines) console.log(l);
}

if (summary || has('paths')) checkPaths();
if (summary || has('labels')) { if (summary || has('paths')) console.log(''); checkLabels(); }
if (summary || has('retake')) { console.log(''); checkRetake(); }
if (summary) console.log('\nDetails: npm run map:check -- --paths | --labels | --retake (add --all for everything).');
