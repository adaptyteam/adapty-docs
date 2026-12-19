#!/usr/bin/env node
// npm run map:find -- <words>: where a label is in the Adapty Dashboard, in any of the five languages.
//
//   npm run map:find -- shared secret
//   npm run map:find -- "Секрет"            # any language the dashboard ships
//   npm run map:find -- iOS SDK             # old names too: the answer gives the current one
//   npm run map:find -- --json Bundle ID    # the same answer as JSON, for scripts and agents
//
// For each match: the exact label, its type and status, the menu path to its page, the other languages, the
// address to open, where its docs link lands (and whether the anchor exists), the zones and articles that
// document the page, and the screenshots of it. It reads src/data/dashboard-map/ and the docs only.
import {
  loadMap, coverageContext, norm, pageLabel, menuText, isStale, mapAge, checkDocsLink, lookupLabel, LANGS, allPages,
} from './resolve.mjs';

const args = process.argv.slice(2);
const json = args.includes('--json');
const query = args.filter((a) => !a.startsWith('--')).join(' ').trim();
if (!query) {
  console.error('Usage: npm run map:find -- <label words> [--json]');
  process.exit(1);
}

const map = loadMap();
if (!map) {
  console.error('No dashboard map: src/data/dashboard-map/meta.json is missing. Run npm run map:pull first.');
  process.exit(2);
}
const ctx = coverageContext(map);
const { index } = ctx;
const pages = allPages(map);

// Exact matches first; otherwise every label that contains all the words.
const q = norm(query);
let hits = lookupLabel(index, query);
let fuzzy = false;
if (!hits.length) {
  fuzzy = true;
  const words = q.split(' ').filter(Boolean);
  const keys = [...index.byLabel.keys()].filter((k) => words.every((w) => k.includes(w))).sort((a, b) => a.length - b.length);
  hits = keys.flatMap((k) => index.byLabel.get(k));
}

// One result per node, in-page nodes before shared ones.
const groups = new Map();
for (const h of hits) {
  const key = `${h.file}#${h.address}`;
  if (!groups.has(key)) groups.set(key, { ...h, matched: [] });
  groups.get(key).matched.push({ field: h.field, lang: h.lang, text: h.text });
}
const rank = (g) => (g.page ? 0 : g.file === 'navigation' ? 1 : 2) + (g.matched.some((m) => m.field === 'label') ? 0 : 0.5);
const results = [...groups.values()].sort((a, b) => rank(a) - rank(b)).slice(0, 12);

const statusOf = (g) => {
  if (!g.page) return g.file === 'navigation' ? 'menu' : g.file === 'shared' ? 'on many pages' : 'on every page of a section';
  const page = pages.get(g.page);
  if (map.local.pages.has(g.page) && !map.pages.has(g.page)) return 'behind a launch flag (local only)';
  return page?.status ?? 'released';
};

const where = (g) => {
  const chain = g.parents.map((p) => p.label?.en).filter(Boolean);
  if (g.page) return [pageLabel(map, g.page), ...chain].join(' > ');
  if (g.file === 'navigation') return `${[...chain, g.node.label?.en].filter(Boolean).join(' > ')} (menu)`;
  if (g.file === 'shared') return 'many pages (shared controls)';
  const section = g.file.replace(/\/_section$/, '');
  const first = [...pages].find(([p]) => p.startsWith(`${section}/`));
  return `every page of ${first ? menuText(first[1])?.split(' > ')[0] ?? section : section}`;
};

const out = results.map((g) => {
  const node = g.node;
  const page = g.page ? pages.get(g.page) : null;
  const how = g.matched.find((m) => m.field === 'label') ?? g.matched[0];
  const list = Array.isArray(node[how.field]) ? node[how.field] : [];
  const textObj = how.field === 'label' ? node.label : how.field === 'formerly' ? { en: how.text } : list.find((t) => t?.[how.lang] === how.text) ?? node[how.field] ?? node.label;
  const target = page ?? (node.page ? pages.get(node.page) : null);
  const targetPath = g.page ?? node.page ?? null;
  // The node's own docs link, else the page's Read docs link.
  const docRef = node.docs ?? target?.readDocs ?? null;
  const docs = docRef ? { ...docRef, check: checkDocsLink(docRef, ctx.files) } : null;
  const shotsOfNode = g.address ? (page?.screenshots ?? []).filter((s) => s.node && (s.node === g.address || s.node.startsWith(`${g.address}/`) || g.address.startsWith(`${s.node}/`))) : (page?.screenshots ?? []);
  const zones = targetPath ? [...(ctx.zonesOfPage.get(targetPath) ?? [])].map(([zone, ids]) => ({ zone, articles: [...ids].sort() })) : [];
  return {
    label: node.label,
    type: node.type,
    status: statusOf(g),
    matched: how.field === 'label' ? null : { field: how.field, text: how.text },
    where: where(g),
    via: target?.menu?.via ?? null,
    languages: textObj && typeof textObj === 'object' ? textObj : node.label,
    link: target?.link ?? null,
    docs,
    zones,
    otherArticles: targetPath ? [...(ctx.articlesOfPage.get(targetPath) ?? [])].filter((id) => !zones.some((z) => z.articles.includes(id))).sort() : [],
    shots: shotsOfNode.length ? shotsOfNode.map((s) => s.file) : [],
    pageShots: page?.screenshots?.length ?? 0,
    placeholder: target?.status === 'placeholder'
      ? { legacy: target.legacy ?? null, name: pages.get(target.legacy)?.page?.en ?? null, link: pages.get(target.legacy)?.link ?? null }
      : null,
    node: g.address ? `${g.file}#${g.address}` : g.file,
  };
});

if (json) {
  console.log(JSON.stringify({ query, fuzzy, map: { pulled: map.meta.pulled, dashboard: map.meta.dashboard }, results: out }, null, 2));
  process.exit(0);
}

if (isStale(map)) console.log(`note: the map is ${mapAge(map)} days old. Run npm run map:pull for today's labels.\n`);
if (!out.length) {
  console.log(`No dashboard label matches "${query}".`);
  console.log('Try fewer words, or the label in another language. A label with a placeholder matches without it.');
  process.exit(1);
}
if (fuzzy) console.log(`No label is exactly "${query}". Labels that contain it:\n`);

for (const r of out) {
  const head = `${r.label?.en ?? '?'}`;
  console.log(`${head.padEnd(54)} ${r.type ?? 'label'} · ${r.status}`);
  if (r.matched?.field === 'formerly') console.log(`  old name "${r.matched.text}": the dashboard now says "${r.label?.en}"`);
  else if (r.matched?.field === 'alt') console.log(`  "${r.matched.text}" is another state of this label`);
  else if (r.matched) console.log(`  matched its ${r.matched.field}: "${r.matched.text}"`);
  console.log(`  ${r.where.padEnd(52)}${r.via ? ` via the ${r.via}` : ''}`);
  const langs = LANGS.filter((l) => l !== 'en' && r.languages?.[l]).map((l) => `${l}  ${r.languages[l]}`);
  if (langs.length) console.log(`  ${langs.join('    ')}`);
  if (r.placeholder) console.log(`  the new dashboard shows a placeholder here${r.placeholder.legacy ? `; the pages are in the Legacy Dashboard: ${r.placeholder.name} (${r.placeholder.link})` : ''}`);
  if (r.link) console.log(`  link   ${r.link}`);
  if (r.docs) {
    const target = r.docs.lands ?? r.docs.url;
    const verdict = r.docs.check.ok ? '' : `  (${r.docs.check.why}${r.docs.check.near ? `: the heading is #${r.docs.check.near}` : ''})`;
    console.log(`  docs   ${target}${r.docs.lands && r.docs.lands !== r.docs.url ? ` (linked as ${r.docs.url})` : ''}${verdict}`);
  }
  const few = (ids) => (ids.length > 3 ? `${ids.slice(0, 3).join(', ')} (+${ids.length - 3})` : ids.join(', '));
  if (r.zones.length) console.log(`  zones  ${r.zones.map((z) => `${z.zone}: ${few(z.articles)}`).join(' · ')}`);
  if (r.otherArticles.length) console.log(`  also   ${few(r.otherArticles)}`);
  if (r.shots.length) console.log(`  shots  ${r.shots.length > 6 ? `${r.shots.slice(0, 6).join(', ')} (+${r.shots.length - 6})` : r.shots.join(', ')}`);
  else if (r.pageShots) console.log(`  shots  none of this control; ${r.pageShots} of its page`);
  console.log(`  node   ${r.node}`);
  console.log('');
}
if (results.length < groups.size) console.log(`${groups.size - results.length} more. Add words to narrow it down.`);
