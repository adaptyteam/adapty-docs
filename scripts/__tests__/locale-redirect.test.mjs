import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Regression for the language redirect dropping the #fragment and the ?query.
// Runs the inline language-detection script from DocsLayout.astro against a fake
// window. At build time define:vars supplies `locales` from SUPPORTED_LOCALES;
// the test reads the same list from src/data/locales.ts and passes it in.
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const layout = read('../../src/layouts/DocsLayout.astro');
const script = layout.match(/<!-- Language auto-detection[^>]*>\s*<script([^>]*)>([\s\S]*?)<\/script>/);
assert.ok(script, 'Language auto-detection script not found in DocsLayout.astro');
const [, attrs, body] = script;
const LOCALES = JSON.parse(
  read('../../src/data/locales.ts')
    .match(/SUPPORTED_LOCALES = (\[[^\]]*\])/)[1]
    .replace(/'/g, '"'),
);

function run(href, { language = 'en-US', saved = null, storageBlocked = false } = {}) {
  const url = new URL(href, 'https://adapty.io');
  const store = new Map(saved == null ? [] : [['preferred-locale', saved]]);
  let replaced = null;
  const window = {
    location: { pathname: url.pathname, search: url.search, hash: url.hash, replace: (u) => { replaced = u; } },
  };
  const blocked = () => { throw new Error('SecurityError'); };
  const localStorage = storageBlocked
    ? { getItem: blocked, setItem: blocked }
    : { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
  new Function('locales', 'window', 'localStorage', 'navigator', body)(LOCALES, window, localStorage, { language });
  return { replaced, saved: store.get('preferred-locale') ?? null };
}

test('the script gets the locale list from SUPPORTED_LOCALES', () => {
  assert.match(attrs, /define:vars=\{\{\s*locales:\s*SUPPORTED_LOCALES\s*\}\}/);
  assert.ok(LOCALES.includes('ru') && LOCALES.includes('zh'));
});

test('keeps the fragment and the query', () => {
  assert.equal(run('/docs/ios-handle-permissions#push', { language: 'ru-RU' }).replaced, '/docs/ru/ios-handle-permissions#push');
  assert.equal(run('/docs/x?platform=android&utm_source=a#h', { language: 'ru' }).replaced, '/docs/ru/x?platform=android&utm_source=a#h');
});

test('trailing slash and docs root', () => {
  assert.equal(run('/docs/x/#h', { language: 'ja-JP' }).replaced, '/docs/ja/x/#h');
  assert.equal(run('/docs/', { language: 'zh-CN' }).replaced, '/docs/zh/');
  assert.equal(run('/docs', { language: 'zh-CN' }).replaced, null);
});

test('locale pages, with or without a trailing slash, are left alone', () => {
  assert.equal(run('/docs/ru', { language: 'zh-CN' }).replaced, null);
  assert.equal(run('/docs/ru/', { language: 'zh-CN' }).replaced, null);
  assert.equal(run('/docs/ru/x#h', { language: 'zh-CN' }).replaced, null);
});

test('an unknown two-letter prefix is an English path: one redirect, no loop', () => {
  const first = run('/docs/de/x?q=1#h', { language: 'ru-RU' }).replaced;
  assert.equal(first, '/docs/ru/de/x?q=1#h');
  assert.equal(run(first, { language: 'ru-RU' }).replaced, null);
});

test('no browser language and nothing saved: no redirect', () => {
  assert.deepEqual(run('/docs/x#h', { language: '' }), { replaced: null, saved: null });
});

test('English stays English', () => {
  assert.equal(run('/docs/x#h', { language: 'ru-RU', saved: 'en' }).replaced, null);
  assert.equal(run('/docs/x#h', { language: 'pt-BR' }).replaced, null);
  assert.equal(run('/docs/x#h', { language: 'de-DE' }).replaced, null);
});

test('a saved choice wins over the browser language and is stored', () => {
  assert.deepEqual(run('/docs/x', { language: 'en-US', saved: 'fr' }), { replaced: '/docs/fr/x', saved: 'fr' });
  assert.deepEqual(run('/docs/x', { language: 'ru-RU' }), { replaced: '/docs/ru/x', saved: 'ru' });
  assert.equal(run('/docs/x', { language: 'zh-TW' }).replaced, '/docs/zh/x');
});

test('blocked storage falls back to the browser language without throwing', () => {
  assert.equal(run('/docs/x#h', { language: 'es-ES', storageBlocked: true }).replaced, '/docs/es/x#h');
});
