// The dashboard map: the public rule, the committed files' shape, and the lookups that map:find, map:check and the
// context mill build on. Run with `node --test scripts/__tests__/dashboard-map.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  MAP_DIR, readFiles, loadMap, privateShapes, norm, buildIndex, resolvePath, readArticle, diffMaps, carryFormerly,
  formatJson, checkDocsLink, lookupLabel, walkNodes, LANGS, affectedByChanges, articleUi, digestOf, mergePull, docsTodo,
  todoText, coverageContext, mapFromFiles, pageLabel,
} from '../dashboard-map/resolve.mjs';
import { upsertDashboardBlock } from '../context-mill/dashboard.mjs';

const label = (en) => Object.fromEntries(LANGS.map((l) => [l, l === 'en' ? en : `${en} (${l})`]));

// -- the public rule -----------------------------------------------------------------------------------------------

// Invented values only: this file is public, and the anonymity test scans it. The real flag keys and revisions are in
// the private term list (`.local/private-terms.json`); the private repo and internal host kinds are tested in
// context-mill-anonymity.test.mjs.
test('privateShapes catches code, keys, flags and hashes', () => {
  const kinds = (v) => privateShapes(v).map((f) => f.kind);
  assert.deepEqual(kinds('see apps/dashboard/src/products/x.tsx'), ['code path']);
  assert.deepEqual(kinds('auth:onboarding.stores.title'), ['translation key']);
  assert.deepEqual(kinds('release_example_feature'), ['launch flag']);
  assert.deepEqual(kinds('built from 0a1b2c3d4e5f'), ['commit hash']);
  assert.deepEqual(kinds({ nested: ['ok', { deeper: 'common:apps.switchApp' }] }), ['translation key']);
});

test('privateShapes leaves labels, page paths, docs targets and public addresses alone', () => {
  for (const v of [
    'Bundle ID', 'App Store shared secret', 'Pick a {{types}} file.', 'Step {{current}} of {{total}}',
    'core/app-settings/app-store', 'core/products/products', 'ios-settings', 'general#5-app-store-price-increase-logic',
    'https://app.adapty.io/settings/ios-sdk', 'https://adapty.io/docs/ios-settings', 'Time: 12:30', 'deadbeef', '1234567',
    'The last period ends today. You can add a new one from tomorrow.',
  ]) assert.deepEqual(privateShapes(v), [], v);
});

test('a formula in the builder\'s text is not a translation key, there and in the list of changes', () => {
  const text = 'Write eggGroup.selectedOption in the condition';
  assert.deepEqual(privateShapes({ page: 'core/x', labels: [text] }).map((f) => f.kind), ['translation key']);
  assert.deepEqual(privateShapes({ added: [{ page: 'builder/variables', labels: [text] }] }), []);
  assert.deepEqual(privateShapes({ 'builder/variables.json': { nodes: [{ label: { en: text } }] } }, 'files'), []);
  assert.deepEqual(privateShapes({ page: 'builder/x', labels: ['release_example_feature'] }).map((f) => f.kind), ['launch flag']);
});

// -- the committed map ---------------------------------------------------------------------------------------------

const committed = fs.existsSync(path.join(MAP_DIR, 'meta.json'));

test('the committed map carries nothing shaped like private code, and only allowed fields, statuses and origins', { skip: !committed && 'no map pulled' }, async () => {
  const { checkPublicFiles } = await import('../dashboard-map/resolve.mjs');
  const files = readFiles(MAP_DIR);
  const found = [];
  for (const [rel, json] of Object.entries(files)) for (const f of privateShapes(json, rel)) found.push(`${f.at}: ${f.kind} ${f.match}`);
  for (const f of checkPublicFiles(files)) found.push(`${f.at}: ${f.kind} ${f.match}`);
  assert.deepEqual(found, []);
});

test('the committed map has dates and counts in meta.json, and no commit', { skip: !committed && 'no map pulled' }, () => {
  const meta = JSON.parse(fs.readFileSync(path.join(MAP_DIR, 'meta.json'), 'utf8'));
  assert.match(meta.pulled, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(meta.dashboard, /^\d{4}-\d{2}-\d{2}$/);
  for (const k of ['pages', 'labels', 'nodes', 'strings', 'screenshots', 'docsLinks']) assert.equal(typeof meta[k], 'number', k);
  assert.ok(!('commit' in meta) && !('ref' in meta));
});

test('every committed page is released, legacy, or an entry point, with valid nodes', { skip: !committed && 'no map pulled' }, () => {
  const map = loadMap(MAP_DIR, { local: false });
  assert.ok(map.pages.size > 50, `only ${map.pages.size} pages`);
  for (const [p, page] of map.pages) {
    assert.ok(page.page?.en, `${p}: no page name`);
    assert.notEqual(page.status, 'flagged', `${p}: a flagged page in the committed map`);
    const seen = new Map();
    walkNodes(page.nodes, (n, address, parents) => {
      assert.match(n.id, /^[a-z0-9][a-z0-9-]*$/, `${p}#${address}: bad id`);
      assert.ok(n.type, `${p}#${address}: no type`);
      assert.ok(n.label?.en || n.text?.en, `${p}#${address}: no English text`);
      const sibling = `${parents.length ? parents.map((x) => x.id).join('/') : ''}|${n.id}`;
      assert.ok(!seen.has(sibling), `${p}#${address}: duplicate id among siblings`);
      seen.set(sibling, true);
    });
  }
  assert.ok(Array.isArray(map.navigation.sidebar) && map.navigation.sidebar.length, 'navigation.json has no sidebar');
});

test('a placeholder page holds only an empty state and points to a legacy section', { skip: !committed && 'no map pulled' }, () => {
  const map = loadMap(MAP_DIR, { local: false });
  for (const [p, page] of map.pages) {
    if (page.status !== 'placeholder') continue;
    walkNodes(page.nodes, (n, address) => assert.ok(['empty-state', 'button', 'link'].includes(n.type), `${p}#${address}: ${n.type} on a placeholder`));
    if (page.legacy) assert.equal(map.pages.get(page.legacy)?.status, 'legacy', `${p}: legacy points to ${page.legacy}`);
  }
});

// -- lookups -------------------------------------------------------------------------------------------------------

function fixture() {
  const pages = new Map([
    ['core/app-settings/app-store', {
      page: label('App Store'), kind: 'tab', status: 'released', url: '/apps/<app>/settings/ios-sdk', link: 'https://app.adapty.io/settings/ios-sdk',
      menu: { via: 'app switcher', en: ['App settings', 'App Store'] }, formerly: ['iOS SDK'],
      nodes: [{ id: 'purchase-validation', type: 'card', label: label('Purchase validation'), nodes: [{ id: 'shared-secret', type: 'field', label: label('Shared secret') }] }],
    }],
    ['core/placements/flow-placements', {
      page: label('Flows'), kind: 'tab', status: 'released', url: '/apps/<app>/placements/flows', link: 'https://app.adapty.io/placements/flows',
      menu: { via: 'sidebar', en: ['Placements', 'Flows'] },
      nodes: [{ id: 'more-placement-actions', type: 'label', label: label('More placement actions') }, { id: 'apply-all', type: 'button', label: label('Apply to all {{count}} apps') }],
    }],
    ['core/paywalls/custom-paywalls', {
      page: label('Paywalls'), kind: 'page', status: 'released', url: '/apps/<app>/paywalls', link: 'https://app.adapty.io/paywalls',
      menu: { via: 'sidebar', en: ['Flows & Paywalls', 'Custom Paywalls'] }, nodes: [],
    }],
    ['legacy/finance', { page: label('Adapty Finance'), kind: 'legacy-section', status: 'legacy', menu: { via: 'product rail', en: ['Finance'] } }],
    ['core/integrations/catalog', {
      page: label('Integrations'), kind: 'page', status: 'released', url: '/apps/<app>/integrations', link: 'https://app.adapty.io/integrations',
      menu: { via: 'sidebar', en: ['Integrations'] }, nodes: [{ id: 'mixpanel', type: 'card', label: label('Mixpanel') }],
    }],
    ['attribution/integrations', {
      page: label('Integrations'), kind: 'page', status: 'placeholder', legacy: 'legacy/attribution', url: '/attribution/integrations',
      link: 'https://app.adapty.io/attribution/integrations', menu: { via: 'Attribution sidebar', en: ['Integrations'] },
      nodes: [{ id: 'on-its-way', type: 'empty-state', label: label('{{area}} is on its way') }],
    }],
    ['legacy/attribution', { page: label('Adapty Attribution'), kind: 'legacy-section', status: 'legacy', menu: { via: 'product rail', en: ['Attribution'] } }],
  ]);
  const navigation = {
    sidebar: [{ group: null, items: [
      { id: 'placements', label: label('Placements'), section: 'core/placements' },
      { id: 'flows-and-paywalls', label: label('Flows & Paywalls'), children: [
        { id: 'custom-paywalls', label: label('Custom Paywalls'), alt: [label('Custom Paywalls & Legacy'), label('Paywalls')], page: 'core/paywalls/custom-paywalls' },
      ] },
    ] }],
    appSwitcher: { name: label('Switch app'), items: [{ id: 'app-settings', type: 'menu-item', label: label('App settings'), page: 'core/app-settings/general' }] },
    addresses: { redirects: { 'https://app.adapty.io/placements': 'core/placements/flow-placements' }, signIn: [] },
  };
  return { pages, sections: new Map(), shared: { nodes: [] }, navigation, local: { pages: new Map(), overlays: new Map(), pending: new Map() } };
}

test('norm folds case, quotes, spaces, placeholders and trailing punctuation', () => {
  assert.equal(norm('  App Store’s  “secret”: '), "app store's \"secret");
  assert.equal(norm('Step {{current}} of {{total}}'), 'step of');
});

test('resolvePath names correct, old, skipped, legacy and foreign paths', () => {
  const index = buildIndex(fixture());
  assert.equal(resolvePath(index, ['App settings', 'App Store']).status, 'correct');
  assert.equal(resolvePath(index, ['App settings', 'App Store', 'Shared secret']).status, 'correct');
  assert.deepEqual(resolvePath(index, ['App settings', 'iOS SDK']), { status: 'old name', page: 'core/app-settings/app-store' });
  const skipped = resolvePath(index, ['Placements', 'More placement actions']);
  assert.equal(skipped.status, 'partial');
  assert.deepEqual(skipped.skips, ['Flows']);
  assert.equal(resolvePath(index, ['Flows & Paywalls', 'Custom Paywalls & Legacy']).status, 'correct');
  assert.equal(resolvePath(index, ['Finance', 'Reports']).status, 'legacy');
  assert.equal(resolvePath(index, ['Settings', 'APIs and Identifiers']).status, 'not a dashboard path');
});

test('a path into a placeholder counts like a legacy path, unless a real page has the rest', () => {
  const index = buildIndex(fixture());
  assert.deepEqual(resolvePath(index, ['Integrations', 'Google Ads']), { status: 'placeholder', page: 'attribution/integrations', legacy: 'legacy/attribution' });
  assert.deepEqual(resolvePath(index, ['Integrations', 'Mixpanel']), { status: 'correct', page: 'core/integrations/catalog' });
});

test('diffMaps reports a built placeholder as moved from the Legacy Dashboard', () => {
  const before = { 'attribution/x.json': { page: label('X'), status: 'placeholder', nodes: [] } };
  const after = { 'attribution/x.json': { page: label('X'), status: 'released', nodes: [] } };
  assert.deepEqual(diffMaps(before, after).fromLegacy, [{ page: 'attribution/x', name: 'X', built: true }]);
});

test('lookupLabel matches a label with a placeholder', () => {
  const index = buildIndex(fixture());
  assert.equal(lookupLabel(index, 'Apply to all N apps')[0]?.address, 'apply-all');
  assert.equal(lookupLabel(index, 'iOS SDK')[0]?.field, 'formerly');
});

test('readArticle reads menu paths, links in bold, arrows, and skips code', () => {
  const text = [
    'Go to [**App settings** > **iOS SDK**](https://app.adapty.io/settings/ios-sdk).',
    'Open **[Placements](https://app.adapty.io/placements)** > **More placement actions**.',
    'Old style: **App Settings** -> **Apple Search Ads** tab, then https://app.adapty.io/eu-login.',
    '```',
    '**Not** > **A path**',
    '```',
  ].join('\n');
  const a = readArticle('/x/demo.mdx', text);
  assert.deepEqual(a.paths.map((p) => p.parts), [['App settings', 'iOS SDK'], ['Placements', 'More placement actions'], ['App Settings', 'Apple Search Ads']]);
  assert.deepEqual(a.links.map((l) => l.url), ['https://app.adapty.io/settings/ios-sdk', 'https://app.adapty.io/placements', 'https://app.adapty.io/eu-login']);
  assert.ok(a.bold.every((b) => b.text !== 'Not'));
});

test('diffMaps finds renames by id, and carryFormerly keeps the old label', () => {
  const before = { 'core/x.json': { nodes: [{ id: 'save', type: 'button', label: label('Save') }, { id: 'gone', type: 'button', label: label('Gone') }] } };
  const after = { 'core/x.json': { nodes: [{ id: 'save', type: 'button', label: label('Save changes') }, { id: 'new', type: 'button', label: label('New') }] } };
  const diff = diffMaps(before, after);
  assert.deepEqual(diff.renamed.map((r) => [r.node, r.was.en, r.now.en]), [['core/x#save', 'Save', 'Save changes']]);
  assert.deepEqual(diff.removed.map((r) => r.node), ['core/x#gone']);
  assert.deepEqual(diff.added.map((a) => [a.page, a.labels]), [['core/x', ['New']]]);
  carryFormerly(before, after);
  assert.deepEqual(after['core/x.json'].nodes[0].formerly, ['Save']);
});

test('formatJson keeps a label on one line and round-trips', () => {
  const value = { id: 'a', label: label('A'), nodes: [{ id: 'b', label: label('B') }], values: ['x', 'y'] };
  const text = formatJson(value);
  assert.deepEqual(JSON.parse(text), value);
  assert.ok(text.split('\n').some((l) => l.includes('"label": {"en": "A"')));
});

test('checkDocsLink finds a missing anchor and the heading it moved to', () => {
  const files = new Map([['general', { file: '/x/general.mdx', text: '## 5. App Store price increase logic\n\n## Other\n' }]]);
  assert.equal(checkDocsLink({ url: 'general#5-app-store-price-increase-logic' }, files).ok, true);
  const miss = checkDocsLink({ url: 'general#4-app-store-price-increase-logic' }, files);
  assert.equal(miss.why, 'no such anchor');
  assert.equal(miss.near, '5-app-store-price-increase-logic');
  assert.equal(checkDocsLink({ url: 'nowhere' }, files).ok, false);
  assert.equal(checkDocsLink({ url: 'api-adapty/operations/x' }, files).ok, true);
});

// -- the context mill's block ---------------------------------------------------------------------------------------

test('upsertDashboardBlock appends to Surfaces, creates it when missing, and is idempotent', () => {
  const withSurfaces = '# Z\n\n## What this is\n\nx\n\n## Surfaces\n\nHand-written.\n\n## Sources of truth\n';
  const once = upsertDashboardBlock(withSurfaces, 'Table one');
  assert.match(once, /## Surfaces\n\nHand-written\.\n\n<!-- mill:auto:dashboard -->\nTable one\n<!-- \/mill:auto -->\n\n## Sources of truth/);
  assert.equal(upsertDashboardBlock(once, 'Table one'), once);
  assert.match(upsertDashboardBlock(once, 'Table two'), /mill:auto:dashboard -->\nTable two\n/);
  const without = '# Z\n\n## What this is\n\nx\n\n## Sources of truth\n\ny\n';
  assert.match(upsertDashboardBlock(without, 'T'), /x\n\n## Surfaces\n\n<!-- mill:auto:dashboard -->\nT\n<!-- \/mill:auto -->\n\n## Sources of truth/);
});

// -- the pull: options, the live build, pending features, and writes that hold -------------------------------------
//
// These run scripts/dashboard-map/pull.mjs against disposable copies: DASHBOARD_MAP_DIR points at a temporary map, and
// DEMO_VIDEOS_REPO at a stub recorder whose extract.mjs prints canned results. The real map and the recorder's
// keys.json never change. Every value is invented.

import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { parseOptions } from '../dashboard-map/pull.mjs';
import { clearPending, featureChanges, mapAge, checkPublicFiles } from '../dashboard-map/resolve.mjs';

const PULL = path.join(path.dirname(new URL(import.meta.url).pathname), '../dashboard-map/pull.mjs');
const LIVE = 'a1b2c3d4e5f60718293a4b5c6d7e8f9001122334';
const LATER = 'b1b2c3d4e5f60718293a4b5c6d7e8f9001122335';
const TIP = 'c1b2c3d4e5f60718293a4b5c6d7e8f9001122336';

const node = (id, en, extra = {}) => ({ id, type: 'button', label: label(en), ...extra });
const appStore = (nodes) => ({
  page: label('App Store'), kind: 'tab', status: 'released', url: '/apps/<app>/settings/ios-sdk', link: 'https://app.adapty.io/settings/ios-sdk',
  menu: { via: 'app switcher', en: ['App settings', 'App Store'] }, nodes,
});
const BASE_NODES = [node('save', 'Save'), node('card', 'Purchase validation', { type: 'card', nodes: [node('secret', 'Shared secret', { type: 'field' })] })];
function revision(hash, files, { date = '2026-12-01', errors = [], warnings = [] } = {}) {
  return {
    version: 2, dashboard: { commit: hash, date },
    stats: { pages: Object.keys(files).length, localPages: 0, overlays: 0, labels: 3, strings: 3, screenshots: 0, screenshotsMatched: 0, docsLinks: 0 },
    files: { 'navigation.json': { sidebar: [] }, 'shared.json': { note: 'Shared labels.', nodes: [] }, ...files },
    local: {}, glossary: {}, warnings, errors,
    ids: { salt: 'invented-salt', ids: { [`fp-${hash.slice(0, 6)}`]: 'save' } },
    private: { flagKeys: ['release_invented_one'] },
  };
}
const STUB = `import fs from 'node:fs';
const fx = JSON.parse(fs.readFileSync(new URL('./fixture.json', import.meta.url), 'utf8'));
const args = process.argv.slice(2);
fs.appendFileSync(new URL('./calls.log', import.meta.url), JSON.stringify(args) + '\\n');
const opt = (n) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : undefined; };
const hash = fx.refs[opt('ref')] ?? opt('ref');
const rev = fx.revisions[hash];
if (!rev) { console.error("can't resolve " + opt('ref')); process.exit(1); }
if (rev.exit) { console.error(rev.exit); process.exit(1); }
const out = structuredClone(rev);
if (opt('base')) out.base = fx.revisions[fx.mergeBase[hash]];
process.stdout.write(JSON.stringify(out));
`;

// A temporary map and stub recorder. `fixture` holds the extractor's canned results by revision.
function sandbox(fixture) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'map-pull-'));
  const map = path.join(dir, 'map');
  const rec = path.join(dir, 'recorder');
  fs.mkdirSync(path.join(rec, 'dashboard-map'), { recursive: true });
  fs.mkdirSync(map, { recursive: true });
  fs.writeFileSync(path.join(map, 'overrides.json'), '{"formerly": {}}\n');
  fs.writeFileSync(path.join(rec, 'dashboard-map/extract.mjs'), STUB);
  fs.writeFileSync(path.join(rec, 'dashboard-map/keys.json'), '{\n  "salt": "invented-salt",\n  "ids": {}\n}\n');
  const box = {
    dir, map, rec,
    setFixture(fx) { fs.writeFileSync(path.join(rec, 'dashboard-map/fixture.json'), JSON.stringify({ refs: {}, mergeBase: {}, ...fx })); },
    pull(args = [], { live = LIVE } = {}) {
      const env = { ...process.env, DASHBOARD_MAP_DIR: map, DEMO_VIDEOS_REPO: rec, DASHBOARD_MAP_LIVE_URL: live === null ? 'data:text/html,no build here' : `data:text/html,<meta name="build" content="${live}">` };
      const res = spawnSync(process.execPath, [PULL, ...args], { env, encoding: 'utf8' });
      return { code: res.status, out: `${res.stdout}${res.stderr}` };
    },
    calls() { try { return fs.readFileSync(path.join(rec, 'dashboard-map/calls.log'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } },
    // Every file of the map (local layer included) and keys.json, byte for byte.
    snapshot() {
      const out = {};
      const walk = (d, base) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, e.name);
          if (e.isDirectory()) walk(full, base); else out[path.relative(base, full)] = fs.readFileSync(full, 'utf8');
        }
      };
      walk(map, dir);
      out.keys = fs.readFileSync(path.join(rec, 'dashboard-map/keys.json'), 'utf8');
      return out;
    },
    tracked() { // the map files git would publish: everything but .local/
      return Object.entries(box.snapshot()).filter(([f]) => f.startsWith('map/') && !f.startsWith('map/.local/')).map(([, t]) => t).join('\n');
    },
    readJson(rel) { return JSON.parse(fs.readFileSync(path.join(map, rel), 'utf8')); },
    done() { fs.rmSync(dir, { recursive: true, force: true }); },
  };
  box.setFixture(fixture);
  return box;
}

// A sandbox with a first public pull of the live build done.
function pulled(extra = {}) {
  const box = sandbox({ revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }) }, ...extra });
  const first = box.pull();
  assert.equal(first.code, 0, first.out);
  return box;
}

test('parseOptions rejects bare refs, missing and blank values, repeats, unknown options and bad names', () => {
  const err = (argv) => parseOptions(argv).error;
  assert.match(err(['--ref', 'feature-x']), /--ref works only with --pending/);
  assert.match(err(['--pending']), /argument missing/);
  assert.match(err(['--ref', 'feature-x', '--pending']), /argument missing/);
  assert.match(err(['--pending=', '--ref', 'x']), /--pending needs a value/);
  assert.match(err(['--dry-run', '--ref', '  ']), /--ref needs a value/);
  assert.match(err(['--dry-run', '--ref', 'a', '--ref', 'b']), /--ref appears 2 times/);
  assert.match(err(['--dry-run', '--dry-run']), /--dry-run appears 2 times/);
  assert.match(err(['--surprise']), /Unknown option/);
  assert.match(err(['stray']), /positional/i);
  assert.match(err(['--pending', 'Example_Draft', '--ref', 'x']), /lowercase words/);
  assert.match(err(['--pending', 'abc-1234', '--ref', 'x']), /ticket key/);
  assert.match(err(['--pending', 'example-draft']), /--pending needs --ref/);
  assert.match(err(['--allow-removals', '--dry-run']), /plain pull only/);
  assert.deepEqual({ ...parseOptions(['--pending', 'example-draft', '--ref', 'feature-x']).values }, { pending: 'example-draft', ref: 'feature-x' });
  assert.deepEqual({ ...parseOptions(['--dry-run', '--ref', 'origin/main']).values }, { 'dry-run': true, ref: 'origin/main' });
  assert.deepEqual({ ...parseOptions([]).values }, {});
});

test('a bad invocation stops before the extractor runs and writes nothing', () => {
  const box = pulled();
  try {
    const before = box.snapshot();
    const calls = box.calls().length;
    for (const args of [['--ref', 'feature-x'], ['--ref', 'feature-x', '--pending'], ['--pending'], ['--pending=', '--ref', 'x'], ['--offline', '--offline'], ['--bogus']]) {
      const r = box.pull(args);
      assert.notEqual(r.code, 0, `${args.join(' ')} passed`);
    }
    assert.equal(box.calls().length, calls, 'the extractor ran');
    assert.deepEqual(box.snapshot(), before);
  } finally { box.done(); }
});

test('a plain pull reads the live build, writes the private term list, and dates the map by the code', () => {
  const box = pulled();
  try {
    assert.deepEqual(box.calls()[0].slice(0, 2), ['--ref', LIVE]);
    const terms = box.readJson('.local/private-terms.json').terms;
    for (const t of ['release_invented_one', LIVE, LIVE.slice(0, 12)]) assert.ok(terms.includes(t), t);
    const meta = box.readJson('meta.json');
    assert.equal(meta.dashboard, '2026-12-01');
    assert.ok(!JSON.stringify(meta).includes(LIVE.slice(0, 7)));
    assert.equal(mapAge({ meta }, new Date('2026-12-11T12:00:00')), 10);
    assert.match(box.snapshot().keys, /fp-a1b2c3/);
  } finally { box.done(); }
});

test('without a readable live build, the pull stops and suggests a dry run of main', () => {
  const box = pulled();
  try {
    const before = box.snapshot();
    const r = box.pull([], { live: null });
    assert.notEqual(r.code, 0);
    assert.match(r.out, /--dry-run --ref origin\/main/);
    const unknown = box.pull([], { live: LATER }); // the clone doesn't have it yet
    assert.notEqual(unknown.code, 0);
    assert.match(unknown.out, /--dry-run --ref origin\/main/);
    assert.deepEqual(box.snapshot(), before);
  } finally { box.done(); }
});

// The feature branch: from LIVE, it renames Save, adds labels on App Store and adds a page.
function featureFixture(addCount = 2) {
  const added = Array.from({ length: addCount }, (_, i) => node(`new-${i + 1}`, `New control ${i + 1}`));
  const tipNodes = [node('save', 'Save changes'), ...BASE_NODES.slice(1), ...added];
  const tip = revision(TIP, {
    'core/app-settings/app-store.json': appStore(tipNodes),
    'core/app-settings/example.json': { ...appStore([node('only', 'Example only')]), page: label('Example'), url: '/apps/<app>/settings/example', menu: { via: 'app switcher', en: ['App settings', 'Example'] } },
  });
  return { tip, added, tipNodes };
}

test('a pending pull writes only its local overlay, and an unchanged pull leaves it and leaks nothing', () => {
  const { tip } = featureFixture();
  const box = pulled({ refs: { 'feature-x': TIP }, mergeBase: { [TIP]: LIVE } });
  try {
    box.setFixture({ refs: { 'feature-x': TIP }, mergeBase: { [TIP]: LIVE }, revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }), [TIP]: tip } });
    const before = box.snapshot();
    const r = box.pull(['--pending', 'example-draft', '--ref', 'feature-x']);
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(box.calls().at(-1), ['--ref', 'feature-x', '--base', 'origin/main', '--offline']);
    const after = box.snapshot();
    for (const f of Object.keys(before)) if (!f.includes('.local/private-terms')) assert.equal(after[f], before[f], `${f} changed`);
    const overlay = box.readJson('.local/pending/example-draft.json');
    assert.equal(overlay.added.length, 3); // two controls and the new page's one
    assert.deepEqual(overlay.renamed.map((x) => [x.node, x.now.en]), [['core/app-settings/app-store#save', 'Save changes']]);
    assert.deepEqual(Object.keys(overlay.newPages), ['core/app-settings/example']);

    // The live build hasn't changed: a pull keeps the overlay whole.
    const again = box.pull();
    assert.equal(again.code, 0, again.out);
    assert.deepEqual(box.readJson('.local/pending/example-draft.json'), overlay);
    const tracked = box.tracked();
    for (const secret of ['example-draft', 'feature-x', TIP.slice(0, 7), LIVE.slice(0, 7)]) assert.ok(!tracked.includes(secret), `${secret} in a tracked file`);
  } finally { box.done(); }
});

test('a partial release clears only the items that shipped', () => {
  const { tip, added } = featureFixture(2);
  const later = revision(LATER, { 'core/app-settings/app-store.json': appStore([...BASE_NODES, added[0]]) });
  const box = pulled({ refs: { 'feature-x': TIP }, mergeBase: { [TIP]: LIVE } });
  try {
    box.setFixture({ refs: { 'feature-x': TIP }, mergeBase: { [TIP]: LIVE }, revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }), [TIP]: tip, [LATER]: later } });
    assert.equal(box.pull(['--pending', 'example-draft', '--ref', 'feature-x']).code, 0);
    const r = box.pull([], { live: LATER });
    assert.equal(r.code, 0, r.out);
    const overlay = box.readJson('.local/pending/example-draft.json');
    assert.deepEqual(overlay.added.map((a) => a.label.en).sort(), ['Example only', 'New control 2']);
    assert.equal(overlay.renamed.length, 1, 'the rename has not shipped');
    assert.deepEqual(Object.keys(overlay.newPages), ['core/app-settings/example']);
    assert.ok(!box.tracked().includes('example-draft'));
  } finally { box.done(); }
});

test('a rename-only release clears the overlay once the exact rename ships', () => {
  const tip = revision(TIP, { 'core/app-settings/app-store.json': appStore([node('save', 'Save changes'), ...BASE_NODES.slice(1)]) });
  const later = revision(LATER, { 'core/app-settings/app-store.json': appStore([node('save', 'Save changes'), ...BASE_NODES.slice(1)]) });
  const box = pulled();
  try {
    box.setFixture({ refs: { 'feature-x': TIP }, mergeBase: { [TIP]: LIVE }, revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }), [TIP]: tip, [LATER]: later } });
    assert.equal(box.pull(['--pending', 'rename-only', '--ref', 'feature-x']).code, 0);
    assert.equal(box.readJson('.local/pending/rename-only.json').renamed.length, 1);
    const r = box.pull([], { live: LATER });
    assert.equal(r.code, 0, r.out);
    assert.ok(!fs.existsSync(path.join(box.map, '.local/pending/rename-only.json')), 'the overlay stayed');
    assert.ok(!box.tracked().includes('rename-only'));
  } finally { box.done(); }
});

test('a second pull with nothing new keeps the last list of changes, field for field', () => {
  const later = revision(LATER, { 'core/app-settings/app-store.json': appStore([node('save', 'Save changes'), ...BASE_NODES.slice(1)]) });
  const box = pulled();
  try {
    box.setFixture({ revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }), [LATER]: later } });
    assert.equal(box.pull([], { live: LATER }).code, 0);
    const changes = box.readJson('changes.json');
    assert.equal(changes.renamed.length, 1);
    const again = box.pull([], { live: LATER });
    assert.equal(again.code, 0, again.out);
    assert.deepEqual(box.readJson('changes.json'), changes);
  } finally { box.done(); }
});

test('more than 12 additions are all recorded, and each clears on its own', () => {
  const { tip, added } = featureFixture(13);
  const later = revision(LATER, { 'core/app-settings/app-store.json': appStore([...BASE_NODES, ...added.slice(0, 12)]) });
  const box = pulled();
  try {
    box.setFixture({ refs: { 'feature-x': TIP }, mergeBase: { [TIP]: LIVE }, revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }), [TIP]: tip, [LATER]: later } });
    assert.equal(box.pull(['--pending', 'many-labels', '--ref', 'feature-x']).code, 0);
    assert.equal(box.readJson('.local/pending/many-labels.json').added.filter((a) => a.page === 'core/app-settings/app-store').length, 13);
    assert.equal(box.pull([], { live: LATER }).code, 0);
    const left = box.readJson('.local/pending/many-labels.json').added.map((a) => a.label.en).sort();
    assert.deepEqual(left, ['Example only', 'New control 13']);
  } finally { box.done(); }
});

test('clearPending matches the exact label at the same place, not the same words elsewhere', () => {
  const overlay = { added: [{ page: 'core/x', path: ['Dialog'], label: label('Save') }], renamed: [], removed: [{ node: 'core/x#gone', was: label('Gone') }] };
  const elsewhere = { 'core/x.json': { nodes: [node('save', 'Save'), node('gone', 'Gone')] } };
  assert.equal(clearPending(overlay, elsewhere).left, 2);
  const shipped = { 'core/x.json': { nodes: [node('dialog', 'Dialog', { type: 'dialog', nodes: [node('save', 'Save')] })] } };
  const r = clearPending(overlay, shipped);
  assert.equal(r.left, 0);
  assert.equal(r.cleared, 2);
  const changes = featureChanges({ 'core/x.json': { nodes: [] } }, { 'core/x.json': { nodes: Array.from({ length: 20 }, (_, i) => node(`n${i}`, `N${i}`)) } });
  assert.equal(changes.added.length, 20);
});

// H1: a pull that can't be trusted leaves the previous map, its local layer and keys.json byte-identical.
function refusedLeavesAll(make, { args = [], expect } = {}) {
  const box = pulled();
  try {
    const before = box.snapshot();
    box.setFixture({ revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }), [LATER]: make() } });
    const r = box.pull(args, { live: LATER });
    assert.notEqual(r.code, 0, r.out);
    if (expect) assert.match(r.out, expect);
    assert.deepEqual(box.snapshot(), before);
  } finally { box.done(); }
}

test('a shot list that fails to load writes nothing', () => {
  // The extractor stops on it (exit 1), and a result that still carries the error is refused too.
  refusedLeavesAll(() => ({ exit: "extractor: shot list didn't load: example.mjs: Cannot find module. Nothing written." }), { expect: /extractor failed/ });
  refusedLeavesAll(() => revision(LATER, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }, { errors: ["shot list didn't load: example.mjs"] }), { expect: /Refused/ });
});

test('broken locale JSON writes nothing', () => {
  refusedLeavesAll(() => revision(LATER, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }, { errors: ["locale file isn't valid JSON: es/example.json"] }), { expect: /Refused/ });
  refusedLeavesAll(() => revision(LATER, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }, { warnings: ["files that didn't parse: 1"] }), { expect: /Refused/ });
});

test('a dropped page stops the pull unless removals are allowed', () => {
  refusedLeavesAll(() => revision(LATER, {}), { expect: /core\/app-settings\/app-store[\s\S]*--allow-removals/ });
  const box = pulled();
  try {
    box.setFixture({ revisions: { [LIVE]: revision(LIVE, { 'core/app-settings/app-store.json': appStore(BASE_NODES) }), [LATER]: revision(LATER, {}) } });
    const r = box.pull(['--allow-removals'], { live: LATER });
    assert.equal(r.code, 0, r.out);
    assert.ok(!fs.existsSync(path.join(box.map, 'core/app-settings/app-store.json')));
    assert.ok(fs.existsSync(path.join(box.map, 'overrides.json')), 'overrides.json was deleted');
  } finally { box.done(); }
});

test('an extra field, status or link origin in a public file refuses the pull', () => {
  refusedLeavesAll(() => revision(LATER, { 'core/app-settings/app-store.json': { ...appStore(BASE_NODES), owner: 'someone' } }), { expect: /field: owner/ });
  refusedLeavesAll(() => revision(LATER, { 'core/app-settings/app-store.json': { ...appStore(BASE_NODES), status: 'flagged' } }), { expect: /status: flagged/ });
  refusedLeavesAll(() => revision(LATER, { 'core/app-settings/app-store.json': { ...appStore(BASE_NODES), link: 'https://preview.example.com/x' } }), { expect: /origin/ });
  assert.deepEqual(checkPublicFiles({ 'core/a.json': appStore(BASE_NODES) }), []);
});

test('a payload shaped like private code refuses the pull', () => {
  refusedLeavesAll(() => revision(LATER, { 'core/app-settings/app-store.json': appStore([...BASE_NODES, node('x', 'release_example_feature')]) }), { expect: /launch flag/ });
});

// -- stages 2 and 3: membership, menu paths, English-only matching, the complete change list ------------------------

function withShared(pages) {
  const m = fixture();
  m.shared = { nodes: [{ id: 'save', type: 'button', label: label('Save'), pages }, { id: 'custom', type: 'label', label: label('Custom'), pages: ['core/placements/flow-placements'] }] };
  return m;
}

test('renaming a shared control reports the zones of the pages it is on', () => {
  const page = 'core/app-settings/app-store';
  const index = buildIndex(withShared([page]));
  const ctx = { index, articles: new Map(), perArticle: new Map(), articlesOfPage: new Map(), zonesOfPage: new Map([[page, new Map([['zone-a', new Set(['article-a'])]])]]) };
  const rename = { node: 'shared#save', was: label('Save'), now: label('Store') };
  assert.equal(affectedByChanges(ctx, { renamed: [{ ...rename, pages: [page] }] }).size, 1);
});

test('a shared label counts only on its own pages, and a partial match is not "correct"', () => {
  const m = withShared(['core/app-settings/app-store']);
  m.pages.delete('attribution/integrations');
  const index = buildIndex(m);
  assert.notEqual(resolvePath(index, ['Integrations', 'Custom']).status, 'correct');
  assert.equal(resolvePath(index, ['Integrations', 'Custom']).status, 'uncertain');
});

test('article label checks match English only', () => {
  const m = fixture();
  m.pages.get('core/app-settings/app-store').nodes.push({ id: 'name', type: 'field', label: { en: 'Name', tr: 'Ad' } });
  const index = buildIndex(m);
  const ap = { pages: new Map([['core/app-settings/app-store', 'menu path']]), paths: [], linkedFrom: [], screenshots: [] };
  const ui = articleUi(index, { bold: [{ line: 1, text: 'Ad', inPath: false }] }, ap);
  assert.equal(ui.unresolved[0].why, 'not in the dashboard');
});

test('diffMaps lists every addition, and counts a move between files as a move', () => {
  const many = Array.from({ length: 15 }, (_, i) => node(`n${i}`, `New label ${i}`));
  const before = { 'core/x/a.json': { page: label('A'), menu: { en: ['X', 'A'] }, nodes: [node('save', 'Save')] }, 'shared.json': { nodes: [] } };
  const after = { 'core/x/a.json': { page: label('A'), menu: { en: ['X', 'B'] }, nodes: many }, 'shared.json': { nodes: [node('save', 'Save', { pages: ['core/x/a'] })] } };
  const d = diffMaps(before, after);
  assert.equal(d.added[0].labels.length, 15);
  assert.equal(d.removed.length, 0);
  assert.equal(d.moved.length, 1);
  assert.deepEqual(d.menus, [{ page: 'core/x/a', was: 'X > A', now: 'X > B' }]);
});

test('a pull with no changes keeps the last list of changes, and stores a digest of the map files', () => {
  const renamed = BASE_NODES.map((n) => (n.id === 'save' ? node('save', 'Store') : n));
  const box = pulled();
  try {
    const file = 'core/app-settings/app-store.json';
    box.setFixture({ revisions: { [LIVE]: revision(LIVE, { [file]: appStore(renamed) }), [LATER]: revision(LATER, { [file]: appStore(renamed) }) } });
    assert.equal(box.pull().code, 0);
    assert.equal(box.readJson('changes.json').renamed.length, 1);
    assert.equal(box.pull([], { live: LATER }).code, 0);
    assert.equal(box.readJson('changes.json').renamed.length, 1);
    const files = readFiles(box.map);
    assert.equal(box.readJson('.local/state.json').digest, digestOf(files));
  } finally { box.done(); }
});

// -- option lists, retired labels and the docs' work list ----------------------------------------------------------

const DAY = '2026-12-02';
const coop = (nodes, extra = {}) => ({
  page: label('Coop'), kind: 'page', status: 'released', url: '/apps/<app>/coop', link: 'https://app.adapty.io/coop',
  menu: { via: 'sidebar', en: ['Coop'] }, nodes, ...extra,
});
const mapFiles = (files) => ({ 'navigation.json': { sidebar: [{ group: null, items: [{ id: 'coop', label: label('Coop'), page: 'core/coop/coop' }] }] }, 'shared.json': { nodes: [] }, ...files });
const article = (id, text) => [id, { ...readArticle(`src/content/docs/${id}.mdx`, text), id, rel: `src/content/docs/${id}.mdx` }];
const todoFor = (after, articles) => {
  const ctx = coverageContext(mapFromFiles(after), { articles, zones: { zones: [], zoneOf: new Map() } });
  return docsTodo(ctx).map((t) => `${t.line}: ${todoText(ctx, t)}`);
};

test('diffMaps compares the options of a control, which have no address of their own', () => {
  const view = (alt, extra = []) => ({ 'core/coop/coop.json': coop([node('view', 'View', { alt: alt.map(label) }), ...extra]) });
  const d = diffMaps(mapFiles(view(['By flight', 'By nest'])), mapFiles(view(['By nest', 'By feather'])));
  assert.deepEqual(d.removed, [{ node: 'core/coop/coop#view', was: { en: 'By flight' } }]);
  assert.deepEqual(d.added, [{ page: 'core/coop/coop', count: 1, labels: ['By feather'] }]);
  // From an option to a control of its own: the page shows it before and after.
  const moved = diffMaps(mapFiles(view(['By flight'])), mapFiles(view([], [node('by-flight', 'By flight')])));
  assert.deepEqual([moved.removed, moved.added], [[], []]);
});

test('an article line that names a removed option or a renamed control is on the work list until it is fixed', () => {
  const before = mapFiles({ 'core/coop/coop.json': coop([node('view', 'View', { alt: [label('By flight')] }), node('pause', 'Pause flock')]) });
  const files = mapFiles({ 'core/coop/coop.json': coop([node('view', 'View'), node('pause', 'Rest flock')]) });
  const stale = new Map([article('coop-guide', '1. Open [Coop](https://app.adapty.io/coop).\n2. Select **By flight**.\n3. Click **Pause flock**.\n')]);
  const first = mergePull(before, { files, builder: null }, { today: DAY, articles: stale });
  assert.deepEqual(first.after['retired.json'].labels, [{ label: { en: 'By flight' }, page: 'core/coop/coop', gone: DAY }]);
  const expected = ['2: "By flight" is gone from Coop', '3: "Pause flock" is now "Rest flock"'];
  assert.deepEqual(todoFor(first.after, stale), expected);
  // The next pull finds no change and still reports both lines.
  const second = mergePull(first.after, { files: structuredClone(files), builder: null }, { today: '2026-12-09', articles: stale });
  assert.equal(second.diff.removed.length + second.diff.renamed.length, 0);
  assert.deepEqual(todoFor(second.after, stale), expected);
  // The article is fixed: the record goes away.
  const fixed = new Map([article('coop-guide', '1. Open [Coop](https://app.adapty.io/coop).\n2. Click **Rest flock**.\n')]);
  const third = mergePull(second.after, { files: structuredClone(files), builder: null }, { today: '2026-12-10', articles: fixed });
  assert.deepEqual(third.after['retired.json'].labels, []);
  assert.deepEqual(todoFor(third.after, fixed), []);
});

test('a label that left the page behind a row counts for the article about the list', () => {
  const nest = (nodes) => ({ ...coop(nodes), page: label('Nest'), url: '/apps/<app>/coop/$nest', link: undefined, menu: { via: 'sidebar', en: ['Coop', '{nest}'] } });
  const list = coop([node('sort', 'Sort nests')]);
  const before = mapFiles({ 'core/coop/coop.json': list, 'core/coop/nest.json': nest([node('evict', 'Evict')]) });
  const files = mapFiles({ 'core/coop/coop.json': list, 'core/coop/nest.json': nest([node('sweep', 'Sweep floor')]) });
  const articles = new Map([article('coop-guide', 'Open [Coop](https://app.adapty.io/coop). To empty a nest, click **Evict**.\n')]);
  const { after } = mergePull(before, { files, builder: null }, { today: DAY, articles });
  assert.equal(todoFor(after, articles).length, 1);
});

// -- the builder's labels ------------------------------------------------------------------------------------------

const area = (en, nodes) => ({ page: { en }, kind: 'builder-area', status: 'builder', parent: 'builder/entry', nodes: nodes.map((n) => ({ ...n, label: { en: n.label.en } })) });

test('a pull without the builder\'s clone keeps the builder labels, and new areas are not new pages', () => {
  const before = mapFiles({ 'builder/tabs.json': area('Tabs', [node('add-tab', 'Add tab')]) });
  const without = mergePull(before, { files: mapFiles({}), builder: null }, { today: DAY, articles: new Map() });
  assert.deepEqual(without.after['builder/tabs.json'], before['builder/tabs.json']);
  assert.equal(without.diff.removed.length, 0);
  const files = mapFiles({ 'builder/tabs.json': area('Tabs', [node('add-tab', 'New tab')]), 'builder/sheets.json': area('Sheets', [node('open', 'Open sheet')]) });
  const { diff, after } = mergePull(before, { files, builder: { date: DAY } }, { today: DAY, articles: new Map() });
  assert.deepEqual(diff.renamed.map((r) => [r.was.en, r.now.en]), [['Add tab', 'New tab']]);
  assert.deepEqual(diff.added, [{ page: 'builder/sheets', count: 1, labels: ['Open sheet'] }]);
  assert.deepEqual(after['builder/tabs.json'].nodes[0].formerly, ['Add tab']);
  assert.equal(pageLabel(mapFromFiles(after), 'builder/sheets'), 'Flow & Paywall Builder > Sheets');
  assert.deepEqual(checkPublicFiles(after), []);
});

test('the committed map has the builder\'s labels, in English only', { skip: !committed && 'no map pulled' }, () => {
  const map = loadMap(MAP_DIR, { local: false });
  const areas = [...map.pages].filter(([, p]) => p.kind === 'builder-area');
  assert.ok(areas.length > 20, `only ${areas.length} areas`);
  assert.match(map.meta.builder, /^\d{4}-\d{2}-\d{2}$/);
  let labels = 0;
  for (const [p, page] of areas) {
    assert.equal(page.status, 'builder', p);
    walkNodes(page.nodes, (n, address) => { labels += 1; assert.deepEqual(Object.keys(n.label), ['en'], `${p}#${address}`); });
  }
  assert.equal(labels, map.meta.builderLabels);
});

// -- the check that runs when a session starts ---------------------------------------------------------------------

const WATCH = path.join(path.dirname(PULL), 'watch.mjs');
function watch(box, args = ['--hook'], { live = LATER, recorder = box.rec } = {}) {
  const env = { ...process.env, DASHBOARD_MAP_DIR: box.map, DEMO_VIDEOS_REPO: recorder, DASHBOARD_MAP_LIVE_URL: live === null ? 'data:text/html,no build here' : `data:text/html,<meta name="build" content="${live}">` };
  const res = spawnSync(process.execPath, [WATCH, ...args], { env, encoding: 'utf8' });
  return { code: res.status, out: res.stdout, err: res.stderr };
}
const FILE = 'core/app-settings/app-store.json';
const noticeOf = (r) => JSON.parse(r.out).hookSpecificOutput;

test('the session check says nothing when the dashboard shows what the map has', () => {
  const box = pulled();
  try {
    box.setFixture({ revisions: { [LATER]: revision(LATER, { [FILE]: appStore(BASE_NODES) }) } });
    assert.deepEqual(watch(box), { code: 0, out: '', err: '' });
    assert.equal(box.readJson('.local/watch.json').notice, null);
  } finally { box.done(); }
});

test('the session check hands a changed dashboard to the agent, once in four hours, and writes no public file', () => {
  const box = pulled();
  try {
    const before = box.tracked();
    box.setFixture({ revisions: { [LATER]: revision(LATER, { [FILE]: appStore(BASE_NODES.map((n) => (n.id === 'save' ? node('save', 'Store') : n))) }, { date: '2026-12-04' }) } });
    const first = watch(box);
    assert.equal(first.code, 0);
    const { hookEventName, additionalContext: text } = noticeOf(first);
    assert.equal(hookEventName, 'SessionStart');
    assert.match(text, /1 renamed, 0 removed, 0 new/);
    assert.match(text, /App settings > App Store/);
    assert.match(text, /npm run map:pull/);
    assert.ok(text.length < 10000);
    assert.ok(!text.includes(LATER.slice(0, 7)), 'the notice names a private commit');
    assert.equal(box.tracked(), before);
    const calls = box.calls().length;
    assert.equal(watch(box).out, first.out);
    assert.equal(box.calls().length, calls, 'the second check read the live dashboard again');
    // A pull makes the stored answer worthless.
    assert.equal(box.pull([], { live: LATER }).code, 0);
    assert.equal(watch(box).out, '');
  } finally { box.done(); }
});

test('the session check stays silent without the private clones and offline, and reports a broken extractor', () => {
  const box = pulled();
  try {
    assert.deepEqual(watch(box, ['--hook'], { recorder: '/nonexistent' }), { code: 0, out: '', err: '' });
    assert.deepEqual(watch(box, ['--hook'], { live: null }), { code: 0, out: '', err: '' });
    box.setFixture({ revisions: { [LATER]: { exit: 'No dashboard clone at /nonexistent.' } } });
    assert.deepEqual(watch(box), { code: 0, out: '', err: '' });
    box.setFixture({ revisions: { [LATER]: { exit: 'extractor: an invented failure' } } });
    assert.match(noticeOf(watch(box)).additionalContext, /check of the live Adapty Dashboard failed: extractor: an invented failure/);
  } finally { box.done(); }
});

test('--json gives a tool the same comparison as data, and writes nothing', () => {
  const box = pulled();
  try {
    const before = box.tracked();
    box.setFixture({ revisions: { [LATER]: revision(LATER, { [FILE]: appStore(BASE_NODES.map((n) => (n.id === 'save' ? node('save', 'Store') : n))) }, { date: '2026-12-04' }) } });
    const r = watch(box, ['--json']);
    assert.deepEqual([r.code, r.err], [0, '']);
    const f = JSON.parse(r.out);
    assert.equal(f.live.dashboard, '2026-12-04');
    assert.deepEqual([f.counts.renamed, f.counts.removed, f.counts.added], [1, 0, 0]);
    const place = f.places.find((p) => p.place.includes('App Store'));
    assert.deepEqual([place.goneCount, place.freshCount], [1, 0]);
    for (const l of f.lines) assert.ok(l.file && l.line > 0 && l.texts.length);
    assert.ok(!r.out.includes(LATER.slice(0, 7)), 'the data names a private commit');
    assert.equal(box.tracked(), before);
    // The session check still reads the live dashboard itself: --json leaves no answer behind for it.
    assert.equal(fs.existsSync(path.join(box.map, '.local/watch.json')), false);
  } finally { box.done(); }
});

test('--json fails with a reason instead of an empty answer', () => {
  const box = pulled();
  try {
    const offline = watch(box, ['--json'], { live: null });
    assert.equal(offline.code, 1);
    assert.match(offline.err, /Can't compare: /);
    const alone = watch(box, ['--json'], { recorder: '/nonexistent' });
    assert.equal(alone.code, 1);
    assert.match(alone.err, /Can't compare: no recorder clone or no map/);
  } finally { box.done(); }
});

test('map:watch takes only --hook and --json', () => {
  const box = pulled();
  try {
    const r = watch(box, ['--bogus']);
    assert.equal(r.code, 1);
    assert.match(r.err, /map:watch takes --hook or --json/);
  } finally { box.done(); }
});

test('a session starts the check in the background', () => {
  const settings = JSON.parse(fs.readFileSync(path.join(path.dirname(PULL), '../../.claude/settings.json'), 'utf8'));
  const hook = settings.hooks.SessionStart.flatMap((g) => g.hooks).find((h) => h.command.includes('dashboard-map/watch.mjs'));
  assert.match(hook.command, / --hook$/);
  assert.equal(hook.async, true);
});
