// The dashboard map in the context mill: a block in each zone brief's `## Surfaces`, the `ui` field of each article
// in docs-map.jsonl, and the DASHBOARD section of mill:status. It reads src/data/dashboard-map/ and the docs. It
// never pulls: `npm run map:pull` regenerates the map from the dashboard code.
//
// Briefs are public, so the blocks use the committed map only: pages behind a launch flag stay in the local layer
// and never reach a brief. mill:status prints to the terminal, so it may count them.
import fs from 'node:fs';
import path from 'node:path';
import { replaceAutoBlock } from './briefs.mjs';
import {
  loadMap, coverageContext, articleUi, pageLabel, checkDocsLink, docsTarget, mapAge, isStale,
} from '../dashboard-map/resolve.mjs';

const OPEN = '<!-- mill:auto:dashboard -->';
const CLOSE = '<!-- /mill:auto -->';

// Everything the blocks, the `ui` field and the status section need, or null when the checkout has no map.
export function loadDashboard(mapDir, zonesData) {
  if (!mapDir) return null;
  const map = loadMap(mapDir, { local: false });
  if (!map) return null;
  const zones = zonesData
    ? { zones: [...zonesData.zones.values()], zoneOf: new Map([...zonesData.articles].map(([id, e]) => [id, e.zone])) }
    : null;
  const ctx = coverageContext(map, { zones, local: false });
  // The article behind each docs address: its id, from the file name or a customSlug.
  ctx.articleOfSlug = (slug) => {
    const f = ctx.files.get(slug);
    return f ? path.basename(f.file).replace(/\.mdx?$/, '') : null;
  };
  ctx.mapDir = mapDir;
  return ctx;
}

// -- the `ui` field ------------------------------------------------------------------------------------------------

export function uiField(ctx, articleId) {
  const article = ctx.articles.get(articleId);
  const ap = ctx.perArticle.get(articleId);
  if (!article || !ap) return null;
  return articleUi(ctx.index, article, ap);
}

// -- zone blocks ---------------------------------------------------------------------------------------------------

const few = (list, n = 4) => (list.length > n ? `${list.slice(0, n).join(', ')} (+${list.length - n})` : list.join(', '));

export function renderZoneBlock(ctx, zoneId) {
  const { map, index } = ctx;
  const pages = ctx.byZone.get(zoneId) ?? new Map();
  const zoneOf = (id) => ctx.zones?.zoneOf.get(id);
  const links = index.docsLinks
    .map((d) => ({ ...d, target: docsTarget(d), check: checkDocsLink(d, ctx.files) }))
    .filter((d) => d.target?.slug && zoneOf(ctx.articleOfSlug(d.target.slug)) === zoneId);
  const lines = [];
  if (pages.size === 0 && links.length === 0) {
    lines.push('No article in this zone names a dashboard page, and the dashboard links to none of them. Script-owned: `npm run mill` rewrites this block.');
    return lines.join('\n');
  }
  lines.push('Dashboard pages this zone\'s articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.');
  if (pages.size) {
    lines.push('', '| Page | Status | Read docs opens | Articles here | Also documented in | Shots |', '|---|---|---|---|---|---|');
    const rows = [...pages].map(([p, ids]) => {
      const page = index.pages.get(p);
      const rd = page?.readDocs;
      const rdCheck = rd ? checkDocsLink(rd, ctx.files) : null;
      const readDocs = rd ? `\`${rd.lands ?? rd.url}\`${rdCheck && !rdCheck.ok ? ' (misses)' : ''}` : '—';
      const others = [...(ctx.zonesOfPage.get(p) ?? new Map()).keys()].filter((z) => z !== zoneId).sort();
      const legacyName = page?.legacy ? index.pages.get(page.legacy)?.page?.en : null;
      const status = page?.status === 'placeholder' ? `placeholder${legacyName ? `: the pages are in the Legacy Dashboard's ${legacyName}` : ''}` : page?.status ?? 'released';
      return { label: pageLabel(map, p), n: ids.size, row: `| ${pageLabel(map, p)} | ${status} | ${readDocs} | ${few([...ids].sort())} | ${few(others) || '—'} | ${page?.screenshots?.length ?? 0} |` };
    });
    rows.sort((a, b) => b.n - a.n || a.label.localeCompare(b.label));
    lines.push(...rows.map((r) => r.row));
  }
  if (links.length) {
    const misses = links.filter((d) => !d.check.ok);
    lines.push('', `The dashboard links into this zone's articles ${links.length} time${links.length === 1 ? '' : 's'}.${misses.length ? ` ${misses.length} ${misses.length === 1 ? 'misses its target' : 'miss their target'}: see \`npm run mill:status\`.` : ''}`);
    const anchors = [...new Set(links.filter((d) => d.target.anchor).map((d) => `\`${d.target.slug}#${d.target.anchor}\``))].sort();
    if (anchors.length) lines.push(`Anchors the dashboard links to. Keep them when you rename a heading: ${anchors.join(', ')}.`);
  }
  return lines.join('\n');
}

// Puts the block at the end of `## Surfaces`, or adds the section before `## Sources of truth` when a brief has none.
export function upsertDashboardBlock(brief, content) {
  if (brief.includes(OPEN)) return replaceAutoBlock(brief, 'dashboard', content);
  const block = `${OPEN}\n${content.trim()}\n${CLOSE}`;
  const lines = brief.split('\n');
  const start = lines.findIndex((l) => /^## Surfaces\s*$/.test(l));
  if (start >= 0) {
    let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
    if (end < 0) end = lines.length;
    while (end > start + 1 && lines[end - 1].trim() === '') end--;
    const before = lines.slice(0, end);
    const after = lines.slice(end);
    return [...before, '', block, '', ...after.filter((l, i) => !(i === 0 && l.trim() === ''))].join('\n');
  }
  const at = lines.findIndex((l) => /^## Sources of truth\s*$/.test(l));
  const insert = ['## Surfaces', '', block, ''];
  if (at >= 0) return [...lines.slice(0, at), ...insert, ...lines.slice(at)].join('\n');
  return `${brief.trimEnd()}\n\n${insert.join('\n')}`;
}

// -- mill:status ---------------------------------------------------------------------------------------------------

export function statusLines(ctx) {
  const { map, index } = ctx;
  const out = ['', 'DASHBOARD'];
  const age = mapAge(map);
  out.push(`  map        pulled ${map.meta.pulled} from dashboard code dated ${map.meta.dashboard} (${age} day${age === 1 ? '' : 's'} old)${isStale(map) ? ' · stale: run npm run map:pull' : ''}`);
  const ch = map.changes;
  if (!ch) out.push('  last pull  no changes.json');
  else if (ch.first) out.push(`  last pull  the first one (${ch.pulled}): nothing to compare yet`);
  else {
    const added = (ch.added ?? []).reduce((n, a) => n + a.count, 0);
    const touched = new Set([...(ch.renamed ?? []), ...(ch.removed ?? [])].map((c) => c.node.split('#')[0]));
    for (const a of ch.added ?? []) touched.add(a.page);
    out.push(`  last pull  ${(ch.renamed ?? []).length} renamed, ${(ch.removed ?? []).length} removed, ${added} new, on ${touched.size} page file(s), since the code of ${ch.previous ?? '?'}`);
  }
  const full = loadMap(ctx.mapDir);
  if (full?.local.state) out.push(`  local      ${full.local.pages.size} page(s) behind launch flags, ${full.local.overlays.size} with flagged labels, ${full.local.pending.size} pending feature(s) (gitignored)`);
  else out.push('  local      no local layer in this checkout: run npm run map:pull to see unreleased pages');

  const zoneOf = (id) => ctx.zones?.zoneOf.get(id) ?? '(no zone)';
  const section = (title, rows) => {
    if (!rows.length) return;
    out.push('', `  ${title}`);
    for (const r of rows.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]))) out.push(`    ${r[0].padEnd(28)} ${r[1]}`);
  };

  // Old wording: menu paths and bold labels that use a name the dashboard replaced. It stays until the docs change.
  const old = [];
  for (const [id, a] of ctx.articles) {
    const ap = ctx.perArticle.get(id);
    if (!ap) continue;
    for (const p of ap.paths) if (p.status === 'old name') old.push([zoneOf(id), `${id}:${p.line} ${p.text}: the dashboard says ${pageLabel(map, p.page)}`]);
    const ui = articleUi(index, a, ap);
    for (const u of ui?.unresolved ?? []) if (u.why === 'old name') old.push([zoneOf(id), `${id}:${u.line} "${u.text}" is now "${u.now}"`]);
  }
  section('OLD WORDING STILL IN THE DOCS', old);

  // New labels from the last pull on pages a zone covers, that no article of the zone names.
  const fresh = [];
  if (ch && !ch.first) {
    for (const a of ch.added ?? []) {
      if (index.pages.get(a.page)?.status === 'placeholder') continue;
      const zones = ctx.zonesOfPage.get(a.page);
      if (a.newPage) { fresh.push(['(no zone)', `${pageLabel(map, a.page)}: a new page`]); continue; }
      for (const [zone, ids] of zones ?? []) {
        const named = new Set();
        for (const id of ids) for (const b of ctx.articles.get(id)?.bold ?? []) named.add(b.text.toLowerCase());
        const missing = [...new Set(a.labels)].filter((l) => l && !named.has(l.toLowerCase()));
        if (missing.length) fresh.push([zone, `${pageLabel(map, a.page)}: ${few(missing)}`]);
      }
    }
  }
  section('NEW ON PAGES THIS ZONE COVERS (no article names them)', fresh);
  section('RELEASED SINCE THE PULL BEFORE', (ch?.released ?? []).map((r) => [[...(ctx.zonesOfPage.get(r.page)?.keys() ?? ['(no zone)'])].join(', '), pageLabel(map, r.page)]));
  section('MOVED FROM THE LEGACY DASHBOARD', (ch?.fromLegacy ?? []).map((r) => ['(legacy)', `${r.name ?? r.page}${r.built ? ': the new dashboard built its placeholder' : ''}`]));

  // Links from the dashboard into the docs whose article or anchor is gone.
  const misses = [];
  for (const d of index.docsLinks) {
    const check = checkDocsLink(d, ctx.files);
    if (check.ok) continue;
    const target = d.lands ?? d.url;
    const id = check.slug ? ctx.articleOfSlug(check.slug) : null;
    const where = `${pageLabel(map, d.page)}${d.where && d.where !== 'Read docs' ? ` > ${d.where}` : ''}`;
    misses.push([id ? zoneOf(id) : '(no article)', `${where} links ${target}: ${check.why}${check.near ? `; the heading's anchor is #${check.near}` : ''}`]);
  }
  section('DASHBOARD LINKS INTO THE DOCS THAT MISS', misses);
  if (!old.length && !fresh.length && !misses.length) out.push('  nothing to do');
  return out;
}

export function mapDirFor(root, env) {
  if (env.DASHBOARD_MAP_DIR) return env.DASHBOARD_MAP_DIR;
  // A test run with a scratch MILL_DIR leaves the dashboard out unless it names a map too.
  if (env.MILL_DIR) return null;
  const dir = path.join(root, 'src/data/dashboard-map');
  return fs.existsSync(path.join(dir, 'meta.json')) ? dir : null;
}
