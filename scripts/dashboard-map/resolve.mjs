// The dashboard map, read and indexed: pages, nodes, labels in five languages, menu paths, links, screenshots, and
// what each English article says about the dashboard. `map:find`, `map:check`, `map:watch` and the context mill all
// read the map through this module. It reads only `src/data/dashboard-map/` and the docs; it never needs the
// dashboard code.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { headingIdsFromContent } from '../check-links/check-internal.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '../..');
// Overridable for tests. Production runs never set it.
export const MAP_DIR = globalThis.process?.env?.DASHBOARD_MAP_DIR || path.join(ROOT, 'src/data/dashboard-map');
export const LANGS = ['en', 'es', 'ru', 'tr', 'zh'];
export const DOCS_DIRS = [path.join(ROOT, 'src/content/docs'), path.join(ROOT, 'src/components/reusable')];
const STALE_DAYS = 14;

// -- loading -------------------------------------------------------------------------------------------------------

function readJson(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function* jsonFiles(dir, base = dir) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== '.local') yield* jsonFiles(full, base); }
    else if (e.name.endsWith('.json')) yield path.relative(base, full).split(path.sep).join('/');
  }
}

export const SPECIAL = new Set(['navigation.json', 'shared.json', 'meta.json', 'changes.json', 'retired.json', 'overrides.json']);

// Every generated file of a map folder, as { relPath: json }. `overrides.json` is hand-written and left out.
export function readFiles(dir = MAP_DIR) {
  const out = {};
  for (const rel of jsonFiles(dir)) if (rel !== 'overrides.json') out[rel] = readJson(path.join(dir, rel));
  return out;
}

// A digest of the committed map files (not the local layer): map:pull stores it, map:watch compares it.
export function digestOf(files) {
  const h = createHash('sha256');
  for (const rel of Object.keys(files).sort()) if (!rel.startsWith('.local') && rel !== 'overrides.json') h.update(`${rel}\0${JSON.stringify(files[rel])}\0`);
  return h.digest('hex').slice(0, 16);
}

export function loadMap(dir = MAP_DIR, { local = true } = {}) {
  if (!fs.existsSync(path.join(dir, 'meta.json'))) return null;
  const map = {
    dir,
    meta: readJson(path.join(dir, 'meta.json'), {}),
    changes: readJson(path.join(dir, 'changes.json'), null),
    overrides: readJson(path.join(dir, 'overrides.json'), {}),
    navigation: readJson(path.join(dir, 'navigation.json'), {}),
    shared: readJson(path.join(dir, 'shared.json'), { nodes: [] }),
    retired: readJson(path.join(dir, 'retired.json'), { labels: [] }),
    sections: new Map(),
    pages: new Map(),
    local: { pages: new Map(), overlays: new Map(), pending: new Map(), state: null, navigation: null },
  };
  for (const rel of jsonFiles(dir)) {
    if (SPECIAL.has(rel)) continue;
    const json = readJson(path.join(dir, rel));
    const p = rel.replace(/\.json$/, '');
    if (p.endsWith('/_section')) map.sections.set(p.slice(0, -'/_section'.length), json);
    else map.pages.set(p, json);
  }
  const localDir = path.join(dir, '.local');
  if (local && fs.existsSync(localDir)) {
    map.local.state = readJson(path.join(localDir, 'state.json'));
    map.local.navigation = readJson(path.join(localDir, 'navigation.json'));
    for (const rel of jsonFiles(localDir)) {
      const json = readJson(path.join(localDir, rel));
      if (rel.startsWith('pages/')) map.local.pages.set(rel.slice(6, -5), json);
      else if (rel.startsWith('overlays/')) map.local.overlays.set(rel.slice(9, -5), json);
      else if (rel.startsWith('pending/')) map.local.pending.set(rel.slice(8, -5), json);
    }
  }
  applyOverrides(map);
  return map;
}

// The same map from files in memory: what a pull would write. `base` lends the parts a pull doesn't touch.
export function mapFromFiles(files, base = null) {
  const map = {
    local: { pages: new Map(), overlays: new Map(), pending: new Map() },
    ...base,
    navigation: files['navigation.json'] ?? {},
    shared: files['shared.json'] ?? { nodes: [] },
    retired: files['retired.json'] ?? { labels: [] },
    sections: new Map(),
    pages: new Map(),
  };
  for (const [rel, json] of Object.entries(files)) {
    if (SPECIAL.has(rel)) continue;
    const p = rel.replace(/\.json$/, '');
    if (p.endsWith('/_section')) map.sections.set(p.slice(0, -'/_section'.length), json);
    else map.pages.set(p, json);
  }
  applyOverrides(map);
  return map;
}

// overrides.json, written by hand: old names that articles still use (`formerly`, by page).
function applyOverrides(map) {
  for (const [p, names] of Object.entries(map.overrides?.formerly ?? {})) {
    const page = map.pages.get(p) ?? map.local.pages.get(p);
    if (!page || !Array.isArray(names)) continue;
    page.formerly = [...new Set([...(page.formerly ?? []), ...names])];
  }
}

// Today in the local time zone, as YYYY-MM-DD: the date a pull records.
export function localDate(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// How old the map's facts are: the date of the dashboard code it came from, not the day of the pull. A pull of old
// code doesn't make the map fresh.
export function mapAge(map, today = new Date()) {
  const dated = map?.meta?.dashboard ?? map?.meta?.pulled;
  if (!dated) return null;
  return Math.round((Date.parse(`${localDate(today)}T00:00:00Z`) - Date.parse(`${dated}T00:00:00Z`)) / 86400000);
}

export const isStale = (map, today) => (mapAge(map, today) ?? Infinity) > STALE_DAYS;

// -- nodes ---------------------------------------------------------------------------------------------------------

export function walkNodes(nodes, visit, prefix = '', parents = []) {
  for (const n of nodes ?? []) {
    const address = prefix ? `${prefix}/${n.id}` : n.id;
    visit(n, address, parents);
    walkNodes(n.nodes, visit, address, [...parents, n]);
  }
}

// Every page the map knows, released or not: committed pages, then the local layer's.
export function allPages(map, { local = true } = {}) {
  const out = new Map(map.pages);
  if (local) for (const [p, page] of map.local.pages) if (!out.has(p)) out.set(p, page);
  return out;
}

// The Flow & Paywall Builder: one file per area, English labels only. Its areas have no address or menu path.
export const isBuilderArea = (page) => page?.kind === 'builder-area';
const isBuilderFile = (file) => file.startsWith('builder/') && file !== 'builder/entry';

export function sectionsOf(pagePath) {
  const parts = pagePath.split('/');
  const out = [];
  for (let i = parts.length - 1; i >= 2; i--) out.push(parts.slice(0, i).join('/'));
  return out;
}

export function menuText(page, lang = 'en') {
  const m = page?.menu;
  if (!m) return null;
  const parts = m[lang] ?? m.en;
  return parts?.length ? parts.join(' > ') : null;
}

export function pageLabel(map, pagePath, lang = 'en') {
  const page = allPages(map).get(pagePath);
  if (pagePath === 'shared') return 'controls on many pages';
  if (!page && pagePath.endsWith('/_section')) {
    const folder = pagePath.slice(0, -'/_section'.length);
    const first = [...allPages(map)].find(([p]) => p.startsWith(`${folder}/`));
    return `every page of ${first?.[1]?.menu?.[lang]?.[0] ?? first?.[1]?.menu?.en?.[0] ?? folder}`;
  }
  if (!page) return pagePath;
  if (isBuilderArea(page)) return `Flow & Paywall Builder > ${page.page.en}`;
  const menu = menuText(page, lang);
  if (page.kind === 'detail' || page.kind === 'form') {
    // A page under a list (a test's metrics, a new product): the list's menu path, then the rest of its address.
    const parent = page.parent && allPages(map).get(page.parent);
    const base = parent ? menuText(parent, lang) : menu;
    const own = (page.url ?? '').replace(/^\/apps\/<app>/, '');
    const from = (parent?.url ?? '').replace(/^\/apps\/<app>/, '');
    const tail = (from && own.startsWith(`${from}/`) ? own.slice(from.length + 1) : own.replace(/^\//, '')).replace(/<([^>]+)>/g, '{$1}');
    const name = tail || (page.page?.[lang] ?? page.page?.en);
    return base ? `${base} > ${name}` : name;
  }
  if (page.kind === 'integration') return `${menu ?? 'Integrations'} > ${page.page?.en}`;
  return menu ?? page.page?.[lang] ?? page.page?.en ?? pagePath;
}

// -- labels --------------------------------------------------------------------------------------------------------

export function norm(text) {
  return String(text ?? '')
    .replace(/\{\{[^}]*\}\}/g, ' ')
    .replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/^[\s"'(]+|[\s"'):.,;]+$/g, '')
    .toLowerCase();
}

const TEXT_FIELDS = ['label', 'text', 'hint'];
const LIST_FIELDS = ['values', 'alt', 'messages'];

// Every label-like text in a node: its label, texts, values, other states, and old names.
export function textsOf(node) {
  const out = [];
  for (const f of TEXT_FIELDS) if (node[f]) out.push({ field: f, text: node[f] });
  for (const f of LIST_FIELDS) for (const t of node[f] ?? []) out.push({ field: f, text: t });
  for (const old of node.formerly ?? []) out.push({ field: 'formerly', text: { en: old } });
  return out;
}

// The index the lookups and checks run on.
export function buildIndex(map, { local = true } = {}) {
  const entries = []; // { file, page, address, node, scope }
  const pages = allPages(map, { local });
  const add = (file, page, nodes) => walkNodes(nodes, (node, address, parents) => entries.push({ file, page, address, node, parents }));
  for (const [p, page] of pages) {
    // The page itself, by its title and old names, so `**App Store**` and "iOS SDK" find it.
    // A page users reach from a menu is named by its menu entry; its own title (often the browser tab's) is `alt`.
    const fromMenu = ['tab', 'page'].includes(page.kind) && page.menu?.en?.length
      ? Object.fromEntries(LANGS.filter((l) => page.menu[l]?.length).map((l) => [l, page.menu[l].at(-1)]))
      : null;
    const name = fromMenu ?? page.page;
    const alt = fromMenu && page.page && page.page.en !== fromMenu.en ? [page.page] : undefined;
    if (name) entries.push({ file: p, page: p, address: '', node: { id: '', type: 'page', label: name, alt, formerly: page.formerly }, parents: [] });
    add(p, p, page.nodes);
  }
  for (const [s, section] of map.sections) add(`${s}/_section`, null, section.nodes);
  add('shared', null, map.shared?.nodes);
  const nav = (local && map.local.navigation) || map.navigation || {};
  const navNodes = [];
  for (const g of nav.sidebar ?? []) {
    for (const item of g.items ?? []) {
      navNodes.push({ id: item.id, type: 'menu-item', label: item.label, alt: item.alt, page: item.page, section: item.section, nodes: (item.children ?? []).map((c) => ({ id: c.id, type: 'menu-item', label: c.label, alt: c.alt, page: c.page, section: c.section })) });
    }
    if (g.group) navNodes.push({ id: `group-${g.group.en.toLowerCase()}`, type: 'group', label: g.group });
  }
  if (nav.appSwitcher) navNodes.push({ id: 'app-switcher', type: 'menu', label: nav.appSwitcher.name, nodes: nav.appSwitcher.items });
  if (nav.personalMenu) navNodes.push({ id: 'personal-menu', type: 'menu', label: { en: 'Personal menu' }, nodes: nav.personalMenu.items });
  for (const r of nav.productRail ?? []) navNodes.push({ id: `rail-${r.id}`, type: 'product-rail-tile', label: r.label, page: r.page, status: r.status });
  if (nav.pageHeader?.readDocs) navNodes.push({ id: 'read-docs', type: 'link', label: nav.pageHeader.readDocs });
  add('navigation', null, navNodes);

  const byLabel = new Map();
  const patterns = []; // labels with a placeholder (`Apply to all {{count}} apps`), as regular expressions
  for (const e of entries) {
    for (const { field, text } of textsOf(e.node)) {
      for (const lang of LANGS) {
        const v = text[lang];
        if (!v) continue;
        const k = norm(v);
        if (!k) continue;
        if (!byLabel.has(k)) byLabel.set(k, []);
        byLabel.get(k).push({ ...e, field, lang, text: v });
        if (lang === 'en' && v.includes('{{') && v.length <= 60 && ['label', 'alt', 'values'].includes(field)) {
          const parts = norm(v.replace(/\{\{[^}]*\}\}/g, '\u0000')).split('\u0000').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          // The words around the placeholder carry the match: two or more, and the placeholder stands for one or two.
          if (parts.join(' ').trim().split(/\s+/).length >= 2) patterns.push({ re: new RegExp(`^${parts.join('[^ ]+(?: [^ ]+)?')}$`), entry: { ...e, field, lang, text: v } });
        }
      }
    }
  }

  const shots = new Map();
  for (const [p, page] of pages) for (const s of page.screenshots ?? []) shots.set(s.file, { page: p, node: s.node ?? null });

  // Menu labels the dashboard swaps at runtime: each English label → its other English states.
  const menuAlt = new Map();
  const addAlt = (item) => {
    const all = [item.label, ...(item.alt ?? [])].map((l) => norm(l?.en)).filter(Boolean);
    if (all.length < 2) return;
    for (const a of all) menuAlt.set(a, new Set([...(menuAlt.get(a) ?? []), ...all]));
  };
  for (const g of nav.sidebar ?? []) for (const item of g.items ?? []) { addAlt(item); for (const c of item.children ?? []) addAlt(c); }

  // Entry labels: where a dashboard menu path can start.
  const entryLabels = new Set();
  for (const g of nav.sidebar ?? []) for (const item of g.items ?? []) for (const l of [item.label, ...(item.alt ?? [])]) entryLabels.add(norm(l.en));
  for (const item of nav.appSwitcher?.items ?? []) entryLabels.add(norm(item.label?.en));
  for (const item of nav.personalMenu?.items ?? []) entryLabels.add(norm(item.label?.en));
  for (const r of nav.productRail ?? []) entryLabels.add(norm(r.label?.en));
  for (const [, page] of pages) if (page.menu?.en?.[0]) entryLabels.add(norm(page.menu.en[0]));
  entryLabels.delete('');

  const docsLinks = [];
  for (const [p, page] of pages) {
    if (page.readDocs) docsLinks.push({ page: p, address: null, where: 'Read docs', ...page.readDocs });
    walkNodes(page.nodes, (node, address) => {
      for (const d of [node.docs, ...(node.moreDocs ?? [])].filter(Boolean)) docsLinks.push({ page: p, address, where: node.label?.en, ...d });
    });
  }

  // Labels the dashboard no longer shows and an article still names, by text.
  const retired = new Map();
  for (const r of map.retired?.labels ?? []) {
    const k = norm(r.label?.en);
    if (k) retired.set(k, [...(retired.get(k) ?? []), r]);
  }
  const builderFiles = [...pages].filter(([, page]) => isBuilderArea(page)).map(([p]) => p);

  return { map, pages, entries, byLabel, patterns, shots, entryLabels, menuAlt, docsLinks, retired, builderFiles, scopeCache: new Map() };
}

// The files whose labels count as on a page: the page, its section files, shared.json and navigation.
// Every entry a label matches: exactly, or a label with a placeholder (`Apply to all N apps`).
export function lookupLabel(index, text) {
  const k = norm(text);
  const exact = index.byLabel.get(k);
  if (exact?.length) return exact;
  return (index.patterns ?? []).filter((p) => p.re.test(k)).map((p) => p.entry);
}

export function scopeFiles(pagePath) {
  return new Set([pagePath, ...sectionsOf(pagePath).map((s) => `${s}/_section`), 'shared', 'navigation']);
}

export function labelsOnPages(index, pagePaths) {
  const files = new Set();
  for (const p of pagePaths) for (const f of scopeFiles(p)) files.add(f);
  return files;
}

// -- links ---------------------------------------------------------------------------------------------------------

// `https://app.adapty.io/settings/ios-sdk` or `/apps/<app>/settings/ios-sdk` → the page.
export function pageOfUrl(index, url) {
  let p;
  try { p = new URL(url, 'https://app.adapty.io').pathname; } catch { return null; }
  p = p.replace(/\/$/, '') || '/';
  const redirect = index.map?.navigation?.addresses?.redirects?.[`https://app.adapty.io${p.replace(/^\/apps\/[^/]+/, '')}`];
  if (redirect && index.pages.has(redirect)) return redirect;
  let best = null;
  for (const [pagePath, page] of index.pages) {
    const candidates = [];
    if (page.link) candidates.push(new URL(page.link).pathname.replace(/\/$/, ''));
    if (page.url) candidates.push(page.url.replace(/\/$/, ''));
    for (const c of candidates) {
      const re = new RegExp(`^${c.split('/').map((seg) => (/^<.+>$/.test(seg) ? '[^/]+' : seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('/')}$`);
      if (re.test(p) || re.test(p.replace(/^\/apps\/[^/]+/, '/apps/<app>'))) {
        const score = c.split('<').length;
        if (!best || score < best.score) best = { page: pagePath, score };
      }
    }
  }
  return best?.page ?? null;
}

// The sign-in and sign-up addresses: not pages, but real addresses.
export function isSignInUrl(index, url) {
  const clean = String(url).replace(/[?#].*$/, '').replace(/\/$/, '');
  return (index.map?.navigation?.addresses?.signIn ?? []).includes(clean);
}

// -- articles ------------------------------------------------------------------------------------------------------

export function* walkDocs(dirs = DOCS_DIRS) {
  for (const dir of dirs) {
    const stack = [dir];
    while (stack.length) {
      const d = stack.pop();
      let entries;
      try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
      for (const e of entries) {
        const full = path.join(d, e.name);
        if (e.isDirectory()) stack.push(full);
        else if (/\.mdx?$/.test(e.name)) yield full;
      }
    }
  }
}

// Blank out fenced code, keeping line numbers.
export function blankFences(text) {
  return text.replace(/^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm, (m) => m.replace(/[^\n]/g, ' '));
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;
const PATH_RE = /\*\*([^*\n]+?)\*\*(?:\s*(?:-?>|→|›|&gt;)\s*\*\*([^*\n]+?)\*\*)+/g;
// `**[Placements](https://app.adapty.io/placements)**` → `Placements`. The link itself is read with the others.
const unlink = (t) => t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();
const BOLD_RE = /\*\*([^*\n]{1,80}?)\*\*/g;

// What one article says about the dashboard: menu paths, dashboard links, screenshots and bold labels, with lines.
export function readArticle(file, text) {
  const id = path.basename(file).replace(/\.mdx?$/, '');
  const body = blankFences(text);
  const paths = [];
  for (const m of body.matchAll(PATH_RE)) {
    const parts = [...m[0].matchAll(/\*\*([^*\n]+?)\*\*/g)].map((x) => unlink(x[1]));
    paths.push({ line: lineOf(body, m.index), parts, text: parts.join(' > '), start: m.index, end: m.index + m[0].length });
  }
  const links = [];
  for (const m of body.matchAll(/https:\/\/app\.adapty\.io(\/[^\s)"'`>\]]*)?/g)) links.push({ line: lineOf(body, m.index), url: m[0].replace(/[.,;:!]+$/, '') });
  const shots = [];
  for (const m of body.matchAll(/(?:ZoomImage\s+[^>]*?id=|img\/)["']?([\w.-]+\.(?:webp|png|jpe?g|gif|mp4))/g)) shots.push({ line: lineOf(body, m.index), file: m[1] });
  const bold = [];
  for (const m of body.matchAll(BOLD_RE)) {
    const t = unlink(m[1]);
    if (!t) continue;
    const inPath = paths.some((p) => m.index >= p.start && m.index < p.end);
    bold.push({ line: lineOf(body, m.index), text: t, inPath });
  }
  // An article about the builder: its bold text can be a builder label.
  const builder = /[\\/]flow-builder[\\/]/.test(file) || /Flow (?:& Paywall )?Builder/i.test(body) || /\]\((?:builder-|flow-|adapty-flow-builder)/.test(body);
  return { id, file, paths, links, shots, bold, builder };
}

export function readCorpus(dirs = DOCS_DIRS) {
  const articles = new Map();
  for (const file of walkDocs(dirs)) {
    const a = readArticle(file, fs.readFileSync(file, 'utf8'));
    a.rel = path.relative(ROOT, file);
    a.snippet = a.rel.includes('components/reusable');
    if (!articles.has(a.id) || !a.snippet) articles.set(a.id, a);
  }
  return articles;
}

// -- menu paths ----------------------------------------------------------------------------------------------------

// A `**A** > **B**` sequence: correct, partial, old name, legacy, or not a dashboard path.
export function resolvePath(index, parts) {
  const want = parts.map(norm);
  if (!index.entryLabels.has(want[0])) {
    const legacy = [...index.pages].find(([, p]) => p.status === 'legacy' && (norm(p.page?.en) === want[0] || (p.menu?.en ?? []).map(norm)[0] === want[0]));
    if (legacy) return { status: 'legacy', page: legacy[0] };
    return { status: 'not a dashboard path' };
  }
  // Is a label on the page (its own files, its section, shared controls, the menus)? 'yes', 'old' (an old name), 'no'.
  // A shared or section label counts only on the pages its node lists; a menu item counts only as the first step.
  const onPage = (label, files, page) => {
    const hits = (index.byLabel.get(label) ?? []).filter((e) => files.has(e.file) && e.file !== 'navigation' && e.lang === 'en'
      && (!e.node.pages || e.node.pages.includes(page)));
    return hits.some((e) => e.field !== 'formerly') ? 'yes' : hits.length ? 'old' : 'no';
  };
  let best = null;
  for (const [p, page] of index.pages) {
    // A child named like its parent (Products > Products) is often left out of a path: accept both forms.
    const menus = [page.menu?.en].filter(Boolean);
    const collapsed = menus[0]?.filter((x, i, arr) => i === 0 || norm(x) !== norm(arr[i - 1]));
    if (collapsed && collapsed.length < menus[0].length) menus.push(collapsed);
    for (const menu of menus) {
      const m = menu.map(norm);
      const formerly = (page.formerly ?? []).map(norm);
      const same = (a, b) => a === b || (index.menuAlt?.get(a)?.has(b) ?? false);
      let k = 0;
      while (k < m.length && k < want.length && same(m[k], want[k])) k++;
      const files = scopeFiles(p);
      let status = null;
      let skips = null;
      if (page.status === 'placeholder') {
        // A page the new dashboard hasn't built: the path counts up to it, and what follows is on the Legacy
        // Dashboard. A real page that has the rest of the path still wins.
        if (k === m.length || k === want.length) status = 'placeholder';
      } else if (k === m.length) {
        const rest = want.slice(k).map((r) => onPage(r, files, p));
        status = rest.every((x) => x === 'yes') ? 'correct' : rest.every((x) => x !== 'no') ? 'old name' : 'uncertain';
      } else if (k === want.length) status = 'partial';
      else if (k === m.length - 1 && k === want.length - 1 && (formerly.includes(want[k]) || oldNameOf(index, p, want[k]))) status = 'old name';
      else if (k >= 1 && want.slice(k).every((r) => onPage(r, files, p) === 'yes')) {
        // The path leaves out a level: `Placements > More placement actions` skips the Flows tab.
        status = 'partial';
        skips = menu.slice(k);
      }
      if (!status) continue;
      const rank = ({ correct: 300, 'old name': 200, partial: skips ? 150 : 100, uncertain: 100, placeholder: 120 })[status] + k * 10 - (page.kind === 'detail' ? 1 : 0);
      if (!best || rank > best.rank) best = { status, page: p, rank, skips };
    }
  }
  // A section only the Legacy Dashboard has: its pages carry names, not labels.
  if (best && index.pages.get(best.page)?.status === 'legacy') return { status: 'legacy', page: best.page };
  if (best?.status === 'placeholder') {
    const legacy = index.pages.get(best.page)?.legacy;
    return { status: 'placeholder', page: best.page, ...(legacy ? { legacy } : {}) };
  }
  if (best) return { status: best.status, page: best.page, ...(best.skips ? { skips: best.skips } : {}) };
  // `**Settings** > **APIs and Identifiers**` is another tool's menu (or the phone's) when its second step is no label
  // of the pages that dashboard menu opens.
  const under = new Set();
  for (const [p, page] of index.pages) {
    const first = norm(page.menu?.en?.[0]);
    if (first === want[0] || index.menuAlt?.get(first)?.has(want[0])) for (const f of scopeFiles(p)) if (f !== 'shared') under.add(f);
  }
  const second = (index.byLabel.get(want[1]) ?? []).some((e) => under.has(e.file) && e.lang === 'en' && (e.file !== 'navigation' || e.parents.some((x) => norm(x.label?.en) === want[0])));
  if (!second) return { status: 'not a dashboard path' };
  return { status: 'partial', page: null, note: 'starts at a dashboard entry but matches no page' };
}

function oldNameOf(index, pagePath, label) {
  const page = index.pages.get(pagePath);
  return (page?.formerly ?? []).some((f) => norm(f) === label);
}

// -- coverage: which pages each article and zone documents -----------------------------------------------------------

export function docsTarget(ref) {
  const raw = ref.lands ?? ref.url ?? '';
  if (/^https?:/.test(raw)) return null;
  const [slug, anchor] = raw.split('#');
  return { slug: slug.replace(/^\/+|\/+$/g, ''), anchor: anchor ?? null };
}

// The pages an article is about: its menu paths, dashboard links, screenshots, and the dashboard links into it.
export function articlePages(index, article) {
  if (!index.linkedInto) {
    index.linkedInto = new Map();
    for (const d of index.docsLinks) {
      const t = docsTarget(d);
      if (!t?.slug) continue;
      if (!index.linkedInto.has(t.slug)) index.linkedInto.set(t.slug, new Set());
      index.linkedInto.get(t.slug).add(d.page);
    }
  }
  const pages = new Map(); // page → via
  const paths = [];
  for (const p of article.paths) {
    const r = resolvePath(index, p.parts);
    paths.push({ line: p.line, text: p.text, status: r.status, page: r.page ?? null });
    if (r.page && !['not a dashboard path', 'partial', 'uncertain'].includes(r.status)) pages.set(r.page, pages.get(r.page) ?? 'menu path');
  }
  for (const l of article.links) {
    const p = pageOfUrl(index, l.url);
    if (p) { pages.set(p, pages.get(p) ?? 'app.adapty.io link'); paths.push({ line: l.line, text: l.url, status: 'link', page: p }); }
  }
  const screenshots = [];
  for (const s of article.shots) {
    const hit = index.shots.get(s.file);
    if (hit) { screenshots.push(s.file); pages.set(hit.page, pages.get(hit.page) ?? 'screenshot'); }
  }
  const linkedFrom = [...(index.linkedInto.get(article.id) ?? [])];
  for (const p of linkedFrom) pages.set(p, pages.get(p) ?? 'Read docs link');
  for (const p of builderAreasOf(index, article)) pages.set(p, 'builder labels');
  return { pages, paths, screenshots: [...new Set(screenshots)], linkedFrom };
}

// The builder areas an article documents: three of its bold labels are there, counting only labels that are in no more
// than two areas. "Cancel" says nothing about where the reader is.
const AREA_LABELS = 3;
function builderAreasOf(index, article) {
  if (!article.builder || !index.builderFiles.length) return [];
  const labels = new Map(); // area → distinct labels
  for (const b of article.bold) {
    const k = norm(b.text);
    const files = new Set((index.byLabel.get(k) ?? []).filter((h) => isBuilderFile(h.file) && h.address && h.field !== 'formerly').map((h) => h.file));
    if (!files.size || files.size > 2) continue;
    for (const f of files) labels.set(f, (labels.get(f) ?? new Set()).add(k));
  }
  return [...labels].filter(([, set]) => set.size >= AREA_LABELS).map(([f]) => f);
}

export function readZones(file = path.join(ROOT, '.claude/context-mill/zones.json')) {
  const raw = readJson(file, null);
  if (!raw) return null;
  const zoneOf = new Map(Object.entries(raw.articles ?? {}).map(([id, e]) => [id, e.zone]));
  return { zones: raw.zones ?? [], zoneOf };
}

// Pages per zone, computed from the zone's articles. Never assigned by hand.
export function zoneCoverage(index, articles, zones) {
  const byZone = new Map();
  const perArticle = new Map();
  for (const [id, a] of articles) {
    const ap = articlePages(index, a);
    perArticle.set(id, ap);
    const zone = zones?.zoneOf.get(id);
    if (!zone) continue;
    if (!byZone.has(zone)) byZone.set(zone, new Map());
    for (const [p] of ap.pages) {
      if (!byZone.get(zone).has(p)) byZone.get(zone).set(p, new Set());
      byZone.get(zone).get(p).add(id);
    }
  }
  return { byZone, perArticle };
}

// Everything the lookups, checks and the mill share: the index, the articles, and which zones document each page.
export function coverageContext(map, { zonesFile, zones = readZones(zonesFile), articles = readCorpus(), local = true } = {}) {
  const index = buildIndex(map, { local });
  const { byZone, perArticle } = zoneCoverage(index, articles, zones);
  const articlesOfPage = new Map(); // page → Set(article ids), zoned or not
  for (const [id, ap] of perArticle) {
    for (const [p] of ap.pages) {
      if (!articlesOfPage.has(p)) articlesOfPage.set(p, new Set());
      articlesOfPage.get(p).add(id);
    }
  }
  const zonesOfPage = new Map(); // page → Map(zone → Set(article ids))
  for (const [zone, pages] of byZone) {
    for (const [p, ids] of pages) {
      if (!zonesOfPage.has(p)) zonesOfPage.set(p, new Map());
      zonesOfPage.get(p).set(zone, ids);
    }
  }
  return { map, index, articles, zones, byZone, perArticle, articlesOfPage, zonesOfPage, files: articleFiles() };
}

// A label that left a page next to one of the article's: an article about a list also describes the page behind its rows.
function goneNearby(records, scope) {
  const folder = (p) => p.slice(0, p.lastIndexOf('/'));
  const near = new Set([...scope].filter((p) => p.split('/').length > 2).map(folder));
  return records.find((r) => near.has(folder(r.page)) && !r.page.endsWith('/_section'));
}

// The `ui` field of one article: pages in scope, resolved nodes with lines, unresolved bold text.
export function articleUi(index, article, ap, zonePages = new Set()) {
  const scope = new Set([...ap.pages.keys(), ...zonePages]);
  if (scope.size === 0 && ap.paths.length === 0 && !(article.builder && index.builderFiles.length)) return null;
  const files = labelsOnPages(index, scope);
  // An article about the builder can name a label from any of its areas.
  if (article.builder) for (const f of index.builderFiles) files.add(f);
  const nodes = {};
  const unresolved = [];
  for (const b of article.bold) {
    const hits = lookupLabel(index, b.text).filter((h) => h.lang === 'en');
    const inScope = hits.filter((h) => files.has(h.file) && h.field !== 'formerly');
    if (inScope.length) {
      const h = inScope.find((x) => x.lang === 'en') ?? inScope[0];
      const key = h.address ? `${h.file}#${h.address}` : h.file;
      (nodes[key] ??= []).push(b.line);
      continue;
    }
    const retired = index.retired?.get(norm(b.text)) ?? [];
    const gone = retired.find((r) => files.has(r.page) || (r.pages ?? []).some((p) => scope.has(p)));
    if (gone) { unresolved.push({ line: b.line, text: b.text, why: 'gone', page: gone.page, gone: gone.gone }); continue; }
    if (b.inPath) continue;
    const old = hits.find((h) => files.has(h.file) && h.field === 'formerly');
    if (old) { unresolved.push({ line: b.line, text: b.text, why: 'old name', now: old.node.label?.en }); continue; }
    const nearby = goneNearby(retired, scope);
    if (nearby) { unresolved.push({ line: b.line, text: b.text, why: 'gone', page: nearby.page, gone: nearby.gone }); continue; }
    if (hits.length) { unresolved.push({ line: b.line, text: b.text, why: 'on another page', page: hits[0].page ?? hits[0].file }); continue; }
    unresolved.push({ line: b.line, text: b.text, why: 'not in the dashboard' });
  }
  for (const k of Object.keys(nodes)) nodes[k] = [...new Set(nodes[k])];
  return {
    pages: [...ap.pages.keys()].sort(),
    ...(ap.linkedFrom.length ? { linkedFrom: ap.linkedFrom.sort() } : {}),
    paths: ap.paths.map(({ line, text, status, page }) => ({ line, text, status, ...(page ? { page } : {}) })),
    nodes,
    unresolved,
    screenshots: ap.screenshots,
  };
}

// The pages a changed node is on: the pages its record lists (a lifted control), else its own page or section.
export function pagesOfChange(index, file, rec = {}) {
  if (rec.pages?.length) return rec.pages.filter((p) => index.pages.has(p) || index.map.local.pages.has(p));
  if (file.endsWith('/_section')) return [...index.pages.keys()].filter((p) => p.startsWith(`${file.slice(0, -'/_section'.length)}/`));
  return index.pages.has(file) ? [file] : [];
}

// Every change as page, node, text, in one place for map:watch and map:check --retake.
export function changeNotes(index, changes) {
  const out = [];
  for (const r of changes.renamed ?? []) { const [f, n] = r.node.split('#'); for (const p of pagesOfChange(index, f, r)) out.push({ page: p, node: `${f}#${n}`, address: n, what: `"${r.was.en ?? '?'}" is now "${r.now.en ?? '?'}"` }); }
  for (const r of changes.removed ?? []) { const [f, n] = r.node.split('#'); for (const p of pagesOfChange(index, f, r)) out.push({ page: p, node: `${f}#${n}`, address: n, what: `"${r.was.en ?? '?'}" is gone` }); }
  for (const r of changes.moved ?? []) if (r.node) { const [f, n] = r.node.split('#'); for (const p of pagesOfChange(index, f, r)) out.push({ page: p, node: `${f}#${n}`, address: n, what: `"${r.label}" moved to ${r.to.split('#')[0]}` }); }
  for (const a of changes.added ?? []) if (!a.newPage) { const l = [...new Set(a.labels)]; out.push({ page: a.page, node: null, address: null, what: `new: ${l.slice(0, 4).join(', ')}${a.count > 4 ? ` (+${a.count - 4})` : ''}` }); }
  for (const m of changes.menus ?? []) out.push({ page: m.page, node: null, address: null, what: `menu path is now "${m.now}" (was "${m.was}")` });
  for (const d of changes.docLinks ?? []) out.push({ page: d.page, node: d.node ?? null, address: d.node?.split('#')[1] ?? null, what: `docs link changed: ${d.was ?? 'none'} to ${d.now ?? 'none'}` });
  return out;
}

// The changes a screenshot can show: short labels that were renamed or removed. A reworded tooltip or message isn't in
// the picture, and a new label may sit anywhere on its page.
export function visibleChanges(diff) {
  const short = (t) => (t ?? '').length <= 40;
  return {
    renamed: (diff.renamed ?? []).filter((r) => short(r.was.en) && short(r.now.en)),
    removed: (diff.removed ?? []).filter((r) => short(r.was.en)),
  };
}

// What a set of map changes touches, per zone: the changed labels, the articles that use them (with lines), and the
// screenshots that show them. `changes` has the shape of changes.json (or of diffMaps).
export function affectedByChanges(ctx, changes) {
  const { index } = ctx;
  const notes = new Map(); // page → [{ node, what }]
  const push = (page, node, what) => { if (!notes.has(page)) notes.set(page, []); notes.get(page).push({ node, what }); };
  const pagesOfFile = (file) => pagesOfChange(index, file);
  for (const c of changeNotes(index, changes)) {
    if (c.page === null) continue;
    push(c.page, c.node, c.what);
  }
  for (const a of changes.added ?? []) if (a.newPage) push(a.page, null, 'a new page');
  // Which article lines use each changed node.
  const uses = new Map(); // node key → [{ article, lines }]
  const wanted = new Set([...notes.values()].flat().map((x) => x.node).filter(Boolean));
  if (wanted.size) {
    for (const [id, a] of ctx.articles) {
      const ap = ctx.perArticle.get(id);
      const ui = ap && articleUi(index, a, ap);
      for (const [key, lines] of Object.entries(ui?.nodes ?? {})) {
        if (!wanted.has(key)) continue;
        if (!uses.has(key)) uses.set(key, []);
        uses.get(key).push({ article: id, lines });
      }
    }
  }
  const usedIn = new Map(); // screenshot → articles
  for (const a of ctx.articles.values()) for (const s of a.shots) { if (!usedIn.has(s.file)) usedIn.set(s.file, new Set()); usedIn.get(s.file).add(a.id); }
  const overlaps = (a, b) => !a || !b || a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
  const byZone = new Map(); // zone → [{ page, changes, articles, screenshots }]
  for (const [p, list] of notes) {
    const page = index.pages.get(p) ?? index.map.local.pages.get(p);
    const addresses = list.map((x) => x.node?.split('#')[1] ?? null);
    const screenshots = (page?.screenshots ?? []).filter((s) => addresses.some((ad) => overlaps(ad, s.node))).map((s) => ({ file: s.file, articles: [...(usedIn.get(s.file) ?? [])].sort() }));
    const articleLines = list.flatMap((x) => (x.node ? uses.get(x.node) ?? [] : []));
    // A section file or shared.json counts for every page it is on.
    let zones = ctx.zonesOfPage.get(p);
    if (!index.pages.has(p) && !index.map.local.pages.has(p)) {
      zones = new Map();
      for (const q of p === 'shared' ? [] : pagesOfFile(p)) for (const [z, ids] of ctx.zonesOfPage.get(q) ?? []) zones.set(z, new Set([...(zones.get(z) ?? []), ...ids]));
    }
    const targets = zones?.size ? [...zones.keys()] : ['(no zone)'];
    for (const zone of targets) {
      if (!byZone.has(zone)) byZone.set(zone, []);
      const zoneArticles = zones?.get(zone) ?? ctx.articlesOfPage.get(p) ?? new Set();
      byZone.get(zone).push({
        page: p,
        changes: list.map((x) => x.what),
        uses: articleLines.filter((u) => zoneArticles.has(u.article)),
        articles: [...zoneArticles].sort(),
        screenshots,
      });
    }
  }
  return byZone;
}

// -- anchors of docs articles --------------------------------------------------------------------------------------

export function articleFiles() {
  const out = new Map();
  for (const file of walkDocs([DOCS_DIRS[0]])) {
    const text = fs.readFileSync(file, 'utf8');
    const id = path.basename(file).replace(/\.mdx?$/, '');
    const slug = text.match(/^customSlug:\s*["']?([^"'\n]+)["']?\s*$/m)?.[1]?.trim();
    out.set(id, { file, text });
    if (slug) out.set(slug, { file, text });
  }
  return out;
}

// Anchors an article renders: its headings and id attributes, plus those of the snippets it renders.
let snippetTexts = null;
export function anchorsOf(text) {
  if (!snippetTexts) {
    snippetTexts = new Map();
    for (const file of walkDocs([DOCS_DIRS[1]])) snippetTexts.set(path.basename(file).replace(/\.mdx?$/, ''), fs.readFileSync(file, 'utf8'));
  }
  const ids = headingIdsFromContent(text);
  for (const m of text.matchAll(/<([A-Z][A-Za-z0-9]+)\b/g)) {
    const snippet = snippetTexts.get(m[1]);
    if (snippet) for (const id of headingIdsFromContent(snippet)) ids.add(id);
  }
  return ids;
}

// Pages the site generates from the API specs: no article file, always there.
const GENERATED = /^(api-adapty|api-web|api-export-analytics|api-mail)(\/|$)/;

// Whether a dashboard link into the docs arrives: ok, or why not, with the closest anchor when the heading moved.
export function checkDocsLink(ref, files) {
  const t = docsTarget(ref);
  if (!t) return { ok: true, external: true };
  if (ref.status) return { ok: false, why: `the docs site answers ${ref.status}`, ...t };
  if (!t.slug || GENERATED.test(t.slug)) return { ok: true, ...t };
  const f = files.get(t.slug);
  if (!f) return { ok: false, why: 'no article has this address', ...t };
  if (t.anchor) {
    f.anchors ??= anchorsOf(f.text);
    if (!f.anchors.has(t.anchor)) {
      const bare = (a) => a.replace(/^(step-)?\d+-/, '');
      const near = [...f.anchors].find((a) => bare(a) === bare(t.anchor) && a !== t.anchor) ?? null;
      return { ok: false, why: 'no such anchor', ...t, ...(near ? { near } : {}) };
    }
  }
  return { ok: true, ...t };
}

// -- pulls ---------------------------------------------------------------------------------------------------------

// What a page shows, by English text, wherever the map keeps it: a node's label, or its options and other states. A
// lifted control counts for the pages its record lists. Returns (page, text) → does the page show it?
function shownOn(files) {
  const own = new Map(); // file → texts
  const lifted = []; // { file, pages, texts } of section files and shared.json
  for (const [rel, json] of Object.entries(files)) {
    if (!json?.nodes || rel.startsWith('.local') || (SPECIAL.has(rel) && rel !== 'shared.json')) continue;
    const file = rel.replace(/\.json$/, '');
    const isLifted = file === 'shared' || file.endsWith('/_section');
    const texts = new Set();
    walkNodes(json.nodes, (n) => {
      const mine = textsOf(n).filter((t) => t.field !== 'formerly').map((t) => norm(t.text.en)).filter(Boolean);
      if (isLifted) lifted.push({ file, pages: n.pages?.length ? new Set(n.pages) : null, texts: new Set(mine) });
      else mine.forEach((t) => texts.add(t));
    });
    own.set(file, texts);
  }
  return (page, text) => {
    const k = norm(text);
    if (own.get(page)?.has(k)) return true;
    const scope = scopeFiles(page);
    return lifted.some((l) => l.texts.has(k) && (l.pages ? l.pages.has(page) : scope.has(l.file)));
  };
}

// The labels a node keeps in a list, without an address of their own: its options, its other states, its short text.
const OPTION_LENGTH = 60;
function optionsOf(node) {
  const label = norm(node.label?.en);
  const out = new Map();
  for (const { field, text } of textsOf(node)) {
    if (field === 'label' || field === 'formerly' || field === 'messages' || !text.en || text.en.length > OPTION_LENGTH) continue;
    const k = norm(text.en);
    if (k && k !== label && !out.has(k)) out.set(k, text.en);
  }
  return [...out.values()];
}

// What changed between two maps, by node address. Ids survive renames, so a changed English label at the same
// address is a rename. A label counts as removed when its page no longer shows it anywhere, and as new when the page
// didn't show it before: moving from a button into another control's options is neither.
export function diffMaps(before, after) {
  const changes = { renamed: [], removed: [], added: [], moved: [], released: [], fromLegacy: [], pending: [], menus: [], docLinks: [] };
  const pagesOf = (files) => Object.entries(files).filter(([rel, j]) => j && rel !== 'navigation.json' && !rel.startsWith('.local'));
  const nodesOf = (files) => {
    const out = new Map();
    for (const [rel, json] of pagesOf(files)) walkNodes(json.nodes, (n, address) => out.set(`${rel.replace(/\.json$/, '')}#${address}`, n));
    return out;
  };
  const a = nodesOf(before);
  const b = nodesOf(after);
  const withPages = (n) => (n.pages?.length ? { pages: n.pages } : {});
  for (const [addr, n] of b) {
    const old = a.get(addr);
    if (!old) continue;
    if (old.label?.en !== n.label?.en) {
      const was = {};
      const now = {};
      for (const lang of LANGS) if (old.label?.[lang] !== n.label?.[lang]) { if (old.label?.[lang]) was[lang] = old.label[lang]; if (n.label?.[lang]) now[lang] = n.label[lang]; }
      changes.renamed.push({ node: addr, was, now, ...withPages(n) });
    }
    const docOf = (x) => [x.docs, ...(x.moreDocs ?? [])].filter(Boolean).map((d) => d.lands ?? d.url).join(' ');
    if (docOf(old) !== docOf(n)) changes.docLinks.push({ page: addr.split('#')[0], node: addr, was: docOf(old) || null, now: docOf(n) || null });
  }
  // A control that left one file and appeared in another (lifted into a section or shared file, or back) moved.
  const keyOf = (n) => `${n.type}|${n.label?.en}`;
  const gone = [...a].filter(([addr]) => !b.has(addr));
  const fresh = [...b].filter(([addr]) => !a.has(addr));
  const freshBy = new Map();
  for (const [addr, n] of fresh) { const k = keyOf(n); if (!freshBy.has(k)) freshBy.set(k, []); freshBy.get(k).push(addr); }
  const movedTo = new Set();
  const fileOf = (addr) => addr.split('#')[0];
  const showsNow = shownOn(after);
  const showedBefore = shownOn(before);
  // Every page of a control: the pages its record lists, else its own file.
  const everywhere = (shows, addr, n, text) => (n.pages?.length ? n.pages : [fileOf(addr)]).every((p) => shows(p, text));
  for (const [addr, n] of gone) {
    const to = freshBy.get(keyOf(n));
    if (!to && n.label?.en && everywhere(showsNow, addr, n, n.label.en)) continue;
    if (!to) { changes.removed.push({ node: addr, was: { en: n.label?.en }, ...withPages(n) }); continue; }
    to.forEach((t) => movedTo.add(t));
    changes.moved.push({ node: addr, to: to[0], label: n.label?.en, ...withPages(n) });
  }
  const addedByPage = new Map();
  const addTo = (page, text) => { if (!addedByPage.has(page)) addedByPage.set(page, []); addedByPage.get(page).push(text); };
  for (const [addr, n] of fresh) {
    if (movedTo.has(addr) || (n.label?.en && everywhere(showedBefore, addr, n, n.label.en))) continue;
    addTo(fileOf(addr), n.label?.en);
  }
  // The labels without an address of their own.
  const seen = new Set();
  const once = (kind, addr, text) => { const k = `${kind}|${fileOf(addr)}|${norm(text)}`; if (seen.has(k)) return false; seen.add(k); return true; };
  for (const r of changes.removed) if (r.was.en) once('removed', r.node, r.was.en);
  for (const [page, labels] of addedByPage) for (const l of labels) if (l) once('added', `${page}#`, l);
  for (const [addr, n] of a) for (const text of optionsOf(n)) {
    if (!everywhere(showsNow, addr, n, text) && once('removed', addr, text)) changes.removed.push({ node: addr, was: { en: text }, ...withPages(n) });
  }
  for (const [addr, n] of b) for (const text of optionsOf(n)) {
    if (!everywhere(showedBefore, addr, n, text) && once('added', addr, text)) addTo(fileOf(addr), text);
  }
  const beforePages = new Set(pagesOf(before).map(([r]) => r));
  for (const [page, labels] of addedByPage) {
    // A builder area isn't a page: its first labels are new labels.
    const isNewPage = !beforePages.has(`${page}.json`) && !isBuilderArea(after[`${page}.json`]);
    changes.added.push({ page, count: labels.length, labels, ...(isNewPage ? { newPage: true } : {}) });
  }
  // Menu paths and page-level docs links.
  for (const [rel, json] of pagesOf(after)) {
    const old = before[rel];
    if (!old) continue;
    const page = rel.replace(/\.json$/, '');
    const m = (x) => x.menu?.en?.join(' > ') ?? null;
    if (m(old) !== m(json) && (m(old) || m(json))) changes.menus.push({ page, was: m(old), now: m(json) });
    const d = (x) => x.readDocs?.lands ?? x.readDocs?.url ?? null;
    if (d(old) !== d(json)) changes.docLinks.push({ page, was: d(old), now: d(json) });
  }
  for (const [rel, json] of pagesOf(before)) {
    if (json.status === 'legacy' && !after[rel]) changes.fromLegacy.push({ page: rel.replace(/\.json$/, ''), name: json.page?.en });
    // A placeholder the new dashboard has now built: its pages moved from the Legacy Dashboard.
    if (json.status === 'placeholder' && after[rel] && after[rel].status !== 'placeholder') changes.fromLegacy.push({ page: rel.replace(/\.json$/, ''), name: json.page?.en, built: true });
  }
  // A page whose address moved to another file.
  const urlOf = (files) => new Map(pagesOf(files).filter(([, j]) => j.url).map(([r, j]) => [j.url, r]));
  const ua = urlOf(before);
  for (const [url, rel] of urlOf(after)) if (ua.has(url) && ua.get(url) !== rel) changes.moved.push({ from: ua.get(url).replace(/\.json$/, ''), to: rel.replace(/\.json$/, '') });
  return changes;
}

// Carry old English labels forward: a rename adds the old label to the node's `formerly`.
export function carryFormerly(before, after) {
  const index = new Map();
  for (const [rel, json] of Object.entries(before)) walkNodes(json?.nodes, (n, address) => index.set(`${rel}#${address}`, n));
  for (const [rel, json] of Object.entries(after)) {
    walkNodes(json?.nodes, (n, address) => {
      const old = index.get(`${rel}#${address}`);
      if (!old) return;
      const formerly = new Set(old.formerly ?? []);
      if (old.label?.en && old.label.en !== n.label?.en) formerly.add(old.label.en);
      formerly.delete(n.label?.en);
      if (formerly.size) n.formerly = [...formerly];
    });
  }
}

// Labels a pull removes and an article still names. The next pulls keep each one until no article names it or the
// dashboard shows it again, so a refresh of the map never hides a change the docs haven't followed.
export function retireLabels(before, diff, today, articles) {
  const named = new Set();
  for (const a of articles.values()) for (const b of a.bold) named.add(norm(b.text));
  const old = before['retired.json']?.labels ?? [];
  const fresh = (diff.removed ?? []).filter((r) => r.was?.en).map((r) => ({
    label: { en: r.was.en }, page: r.node.split('#')[0], ...(r.pages ? { pages: r.pages } : {}), gone: today,
  }));
  const seen = new Set();
  const labels = [...old, ...fresh].filter((r) => {
    const k = `${r.page}|${norm(r.label.en)}`;
    if (seen.has(k) || !named.has(norm(r.label.en))) return false;
    seen.add(k);
    return true;
  });
  return {
    note: 'Labels the dashboard no longer shows and at least one article still names. map:pull keeps an entry until no article names the label. map:watch, map:check and mill:status list the lines to fix.',
    labels,
  };
}

// What a pull writes, computed from the committed files and the extractor's result: old names and links carried
// forward, and the labels that are gone. `before` and `after` are { relPath: json } without meta.json and changes.json.
export function mergePull(before, result, { today = localDate(), articles = readCorpus() } = {}) {
  const after = { ...result.files };
  // The extractor ran without the builder: keep the builder labels the map has.
  if (!result.builder) for (const [rel, json] of Object.entries(before)) if (rel.startsWith('builder/') && !after[rel]) after[rel] = json;
  carryFormerly(before, after);
  const diff = diffMaps(before, after);
  after['retired.json'] = retireLabels(before, diff, today, articles);
  // A label that left one place and still shows elsewhere on the article's pages isn't gone: articleUi looks there
  // first, so it needs no entry here.
  return { after, diff };
}

// The docs' work list: every line that names a label or a menu path the dashboard replaced or removed.
export function docsTodo(ctx) {
  const out = [];
  const zoneOf = (id) => ctx.zones?.zoneOf.get(id) ?? '(no zone)';
  for (const [id, a] of ctx.articles) {
    const ap = ctx.perArticle.get(id);
    if (!ap) continue;
    const add = (x) => { if (!out.some((y) => y.article === id && y.line === x.line && y.text === x.text)) out.push({ zone: zoneOf(id), article: id, rel: a.rel, ...x }); };
    for (const p of ap.paths) if (p.status === 'old name') add({ line: p.line, text: p.text, why: 'renamed', now: pageLabel(ctx.map, p.page) });
    const ui = articleUi(ctx.index, a, ap);
    for (const u of ui?.unresolved ?? []) {
      if (u.why === 'old name') add({ line: u.line, text: u.text, why: 'renamed', now: u.now });
      else if (u.why === 'gone') add({ line: u.line, text: u.text, why: 'gone', page: u.page });
    }
  }
  return out.sort((x, y) => x.zone.localeCompare(y.zone) || x.article.localeCompare(y.article) || x.line - y.line);
}

export const todoText = (ctx, t) => (t.why === 'renamed' ? `"${t.text}" is now "${t.now}"` : `"${t.text}" is gone from ${pageLabel(ctx.map, t.page)}`);

// -- pending features ----------------------------------------------------------------------------------------------

// Every node of a set of map files, by address (`core/x#card/field`), with its English ancestor labels.
export function nodeIndex(files) {
  const out = new Map();
  for (const [rel, json] of Object.entries(files)) {
    if (!json || !Array.isArray(json.nodes) || SPECIAL.has(rel) && rel !== 'shared.json' || rel.startsWith('.local')) continue;
    const page = rel.replace(/\.json$/, '');
    walkNodes(json.nodes, (n, address, parents) => out.set(`${page}#${address}`, { page, address, node: n, path: parents.map((x) => x.label?.en ?? '') }));
  }
  return out;
}

// A feature branch's own changes, one record per node: what it adds, renames and removes against its merge base. No
// cap on the count, so a later pull can clear each item on its own.
export function featureChanges(before, after) {
  const a = nodeIndex(before);
  const b = nodeIndex(after);
  const added = [];
  const renamed = [];
  const removed = [];
  for (const [addr, x] of b) {
    const old = a.get(addr);
    if (!old) added.push({ page: x.page, path: x.path, id: x.node.id, type: x.node.type, label: x.node.label });
    else if (old.node.label?.en !== x.node.label?.en) renamed.push({ node: addr, was: old.node.label, now: x.node.label });
  }
  for (const [addr, x] of a) if (!b.has(addr)) removed.push({ node: addr, was: x.node.label });
  const beforePages = new Set(Object.keys(before));
  const newPages = Object.fromEntries(Object.entries(after)
    .filter(([rel, j]) => !beforePages.has(rel) && j?.status && !['navigation.json', 'shared.json'].includes(rel) && !rel.endsWith('_section.json'))
    .map(([rel, j]) => [rel.replace(/\.json$/, ''), j]));
  return { added, renamed, removed, newPages };
}

// After a public pull, which items of a pending overlay the live map now has: an added label when that exact English
// label sits at the same place (the same ancestors, on its page, its section file or shared.json), a rename when the
// node has the new label, a removal when the node is gone. Returns the overlay with the unmatched items, and counts.
export function clearPending(overlay, live) {
  const index = nodeIndex(live);
  const where = new Map(); // `${file}|${ancestor labels}|${label}` present
  for (const x of index.values()) where.set(`${x.page}|${x.path.join('>')}|${x.node.label?.en}`, true);
  const placesOf = (page) => [page, ...sectionsOf(page).map((s) => `${s}/_section`), 'shared'];
  const hasAdded = (a) => placesOf(a.page).some((f) => where.has(`${f}|${(a.path ?? []).join('>')}|${a.label?.en}`));
  const added = (overlay.added ?? []).filter((a) => !hasAdded(a));
  const renamed = (overlay.renamed ?? []).filter((r) => index.get(r.node)?.node.label?.en !== r.now?.en);
  const removed = (overlay.removed ?? []).filter((r) => index.has(r.node));
  const waiting = new Set(added.map((a) => a.page));
  const newPages = Object.fromEntries(Object.entries(overlay.newPages ?? {}).filter(([p]) => waiting.has(p) || !live[`${p}.json`]));
  const total = (overlay.added ?? []).length + (overlay.renamed ?? []).length + (overlay.removed ?? []).length;
  const left = added.length + renamed.length + removed.length;
  return { overlay: { ...overlay, added, renamed, removed, newPages }, cleared: total - left, left, total };
}

// -- the public rule -----------------------------------------------------------------------------------------------

// Shapes that must never reach a docs-repo file: code paths, translation keys, launch flags, commit hashes, private
// repo names, internal hosts.
const PRIVATE = [
  { kind: 'code path', re: /(^|[\s"'(])(apps|src|packages|products|platform|features|entities)\/[\w$@.-]+\/[\w$@.\/-]+|\.(tsx?|jsx?)\b(?![a-z])|(^|\s)@\/[\w-]+/ },
  { kind: 'translation key', re: /\b[a-z][a-z0-9]+(?:-[a-z0-9]+)*:[a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_-]+)+\b|\b[a-z]+[A-Z][A-Za-z0-9]*\.[a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9]+)*\b/ },
  { kind: 'launch flag', re: /\brelease_[a-z0-9_]+\b|\bRELEASE_[A-Z0-9_]+\b|FEATURE_FLAG/ },
  { kind: 'commit hash', re: /(?<![\w/#.-])(?=[0-9a-f]*[a-f])(?=[0-9a-f]*[0-9])[0-9a-f]{7,40}(?![\w.-])/ },
  { kind: 'private repo', re: /adapty[-_]dashboard[-_](web|interface|api)|unified[-_]builder|noty[-_]wave|dashboard[-_]backend/i },
  { kind: 'internal host', re: /gitlab(-ssh)?\.adapty\.io|\.adpinfra\.|mail-dev\.adapty\.io|localhost:\d+/i },
];

export function privateShapes(value, where = '') {
  const found = [];
  // The builder has no translations, and its hints quote formulas such as `groupID.selectedOption`: nothing there is a
  // translation key. That goes for the builder's files and for the changes that name them.
  const ofBuilder = (x) => [x.page, x.node].some((v) => typeof v === 'string' && v.startsWith('builder/'));
  const visit = (v, at, builder) => {
    if (typeof v === 'string') {
      for (const { kind, re } of PRIVATE) {
        if (kind === 'translation key' && builder) continue;
        const m = v.match(re);
        if (m) found.push({ kind, at, match: m[0].trim(), value: v.length > 120 ? `${v.slice(0, 117)}…` : v });
      }
    } else if (Array.isArray(v)) v.forEach((x, i) => visit(x, `${at}[${i}]`, builder));
    else if (v && typeof v === 'object') {
      const inside = builder || ofBuilder(v);
      for (const [k, x] of Object.entries(v)) { visit(k, `${at}.<key>`, inside); visit(x, `${at}.${k}`, inside || /^builder\//.test(k)); }
    }
  };
  visit(value, where, /^(files\.)?builder\//.test(where));
  return found;
}

// What a public map file may contain, on top of the shape check: these fields, these statuses, links to these
// origins. Anything else refuses the pull, so a new field from the extractor gets a look before it ships.
const PUBLIC_FIELDS = new Set([
  // pages, sections, special pages
  'page', 'kind', 'status', 'url', 'link', 'menu', 'via', 'parent', 'heading', 'readDocs', 'nodes', 'screenshots',
  'legacy', 'opens', 'note', 'entry', 'from', 'formerly', 'section', 'tabs', 'legacyPath', 'gone',
  // nodes and links
  'id', 'type', 'anchor', 'label', 'text', 'hint', 'values', 'alt', 'messages', 'docs', 'moreDocs', 'lands', 'file',
  'node', 'name', 'children', 'group', 'items',
  // navigation.json
  'sidebar', 'appSwitcher', 'personalMenu', 'productRail', 'pageHeader', 'addresses', 'redirects', 'signIn',
  // meta.json and changes.json
  'pulled', 'dashboard', 'builder', 'builderLabels', 'previous', 'first', 'pages', 'localPages', 'labels', 'strings', 'docsLinks', 'renamed',
  'removed', 'added', 'moved', 'plurals', 'menus', 'docLinks', 'released', 'fromLegacy', 'was', 'now', 'count', 'newPage', 'built', 'to',
]);
const PUBLIC_STATUSES = new Set(['released', 'placeholder', 'legacy', 'builder', 'mail', 'soon', 'external']);
export const PUBLIC_ORIGINS = new Set([
  'https://app.adapty.io', 'https://adapty.io', 'https://mail.adapty.io', 'https://developer.apple.com',
  'https://support.google.com', 'https://developers.google.com',
]);

export function checkPublicFiles(files) {
  const found = [];
  const originOf = (v) => { try { return new URL(v).origin; } catch { return null; } };
  const visit = (v, at, key) => {
    if (typeof v === 'string') {
      if (/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[a-z]+:\/\//i.test(v) && !PUBLIC_ORIGINS.has(originOf(v))) found.push({ kind: 'origin', at, match: v });
      if (key === 'status' && !PUBLIC_STATUSES.has(v)) found.push({ kind: 'status', at, match: v });
      return;
    }
    if (typeof v === 'number') {
      // A docs link's HTTP status, when the docs site answered with an error.
      if (key === 'status' && !(Number.isInteger(v) && v >= 300 && v < 600)) found.push({ kind: 'status', at, match: String(v) });
      return;
    }
    if (Array.isArray(v)) return v.forEach((x, i) => visit(x, `${at}[${i}]`, key));
    if (!v || typeof v !== 'object') return;
    const keys = Object.keys(v);
    // A text in five languages, or fewer.
    if (keys.length && keys.every((k) => LANGS.includes(k))) {
      for (const [k, x] of Object.entries(v)) if (typeof x !== 'string') found.push({ kind: 'field', at: `${at}.${k}`, match: typeof x });
      return;
    }
    for (const [k, x] of Object.entries(v)) {
      if (key === 'plurals') { visit(x, `${at}.${k}`, null); continue; }
      if (key === 'redirects') {
        if (!PUBLIC_ORIGINS.has(originOf(k))) found.push({ kind: 'origin', at: `${at}.<key>`, match: k });
        visit(x, `${at}.${k}`, null);
        continue;
      }
      if (!PUBLIC_FIELDS.has(k) && !LANGS.includes(k)) found.push({ kind: 'field', at: `${at}.${k}`, match: k });
      visit(x, `${at}.${k}`, k);
    }
  };
  for (const [rel, json] of Object.entries(files)) {
    if (!/^[a-z0-9][a-z0-9/_-]*\.json$/.test(rel) || rel.includes('..') || rel.startsWith('.local')) found.push({ kind: 'file name', at: rel, match: rel });
    visit(json, rel, null);
  }
  return found;
}

// Glossary differences between the docs' dictionary and the dashboard's own.
export function glossaryDiff(docsDict, dashboardGlossary) {
  const out = [];
  for (const [term, dash] of Object.entries(dashboardGlossary ?? {})) {
    const docs = docsDict?.[term];
    if (!docs) continue;
    for (const lang of ['es', 'ru', 'tr', 'zh']) {
      if (docs[lang] && dash[lang] && docs[lang] !== dash[lang]) out.push({ term, lang, docs: docs[lang], dashboard: dash[lang] });
    }
  }
  return out;
}

// -- writing -------------------------------------------------------------------------------------------------------

// JSON with one line per label: an object of plain values (a label in five languages) stays on one line, so a
// changed translation is a one-line diff.
export function formatJson(value, indent = '') {
  const inner = `${indent}  `;
  const flat = (v) => v === null || typeof v !== 'object';
  if (flat(value)) return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (value.every(flat) && JSON.stringify(value).length <= 100) return JSON.stringify(value).replace(/","/g, '", "');
    return `[\n${value.map((v) => inner + formatJson(v, inner)).join(',\n')}\n${indent}]`;
  }
  const entries = Object.entries(value);
  if (entries.length === 0) return '{}';
  if (entries.every(([, v]) => flat(v))) {
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')}}`;
  }
  return `{\n${entries.map(([k, v]) => `${inner}${JSON.stringify(k)}: ${formatJson(v, inner)}`).join(',\n')}\n${indent}}`;
}
