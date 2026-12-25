import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import ts from 'typescript';

// Load the TypeScript modules without starting Vite. Supply Astro's virtual
// module and build flags separately for each test.
function loadModule(path, { locales, dev = false, getCollection } = {}) {
  const url = new URL(`../../src/${path}`, import.meta.url);
  const source = readFileSync(url, 'utf8').replaceAll('import.meta.env.DEV', String(dev));
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const imports = {
    'astro:content': { defineCollection: config => config, z, getCollection },
    'astro/loaders': { glob },
    '@astrojs/markdown-remark': { parseFrontmatter },
  };
  const require = createRequire(url);
  const exports = {};
  new Function('exports', 'require', 'globalThis', outputText)(
    exports, id => imports[id] ?? require(id), { process: { env: { BUILD_LOCALES: locales } } },
  );
  return exports;
}

// Run Astro's glob loader against a tiny site. Retain its entries across loads,
// just as Astro does when two builds share a content store.
function site(t) {
  const dir = mkdtempSync(join(tmpdir(), 'locale-build-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = pathToFileURL(dir + '/');
  const entries = new Map();
  function write(folder, text) {
    const path = join(dir, 'src', folder);
    mkdirSync(path, { recursive: true });
    writeFileSync(join(path, 'article.mdx'), text);
  }
  write('content/docs/group', '---\ntitle: English\n---\nOriginal');

  async function load(locales, watcher) {
    const { docs } = loadModule('content.config.ts', { locales }).collections;
    let parses = 0;
    let imports = 0;
    const store = {
      keys: () => entries.keys(),
      get: id => entries.get(id),
      delete: id => entries.delete(id),
      addModuleImport: () => imports++,
      set(entry) {
        if (entries.get(entry.id)?.digest === entry.digest) return false;
        entries.set(entry.id, entry);
        if (entry.deferredRender) imports++;
        return true;
      },
    };
    await docs.loader.load({
      config: { root, srcDir: new URL('src/', root), legacy: { collections: false } },
      store, watcher, logger: console,
      generateDigest: text => text,
      parseData({ data }) { parses++; return docs.schema.parse(data); },
      entryTypes: new Map([['.mdx', {
        contentModuleTypes: '',
        getEntryInfo({ contents }) {
          const { frontmatter, content } = parseFrontmatter(contents);
          return { data: frontmatter, body: content.trim() };
        },
      }]]),
    });
    return { entry: entries.get('group/article'), parses, imports };
  }
  return { write, load };
}

const { canRenderDoc, findDocEntry } = loadModule('utils/docs.ts');

test('only a frontmatter slug disqualifies a translation, including quoted YAML keys', async t => {
  const { write, load } = site(t);
  for (const key of ['slug', '"slug"', 'slug ']) {
    write('locales/zh', `---\n${key}: other-id\n---\nTranslation`);
    assert.equal((await load('zh')).imports, 1);
  }
  write('locales/zh', '---\ntitle: Translation\n---\n```yaml\nslug: example\n```');
  const { entry, imports } = await load('zh');
  assert.equal(imports, 0);
  assert.equal(entry.data.title, 'English');
  assert.equal(entry.body, 'Original');
  assert.equal(canRenderDoc(entry), false);
  assert.equal(canRenderDoc({ filePath: 'article.md' }), true);
});

test('warm loads reuse metadata, but restore the module if any locale needs English', async t => {
  const { write, load } = site(t);
  write('locales/zh', 'Translation');
  assert.equal((await load('zh')).imports, 0);
  const warm = await load('zh');
  assert.equal(warm.parses, 0);
  assert.equal(warm.imports, 0);
  assert.equal((await load('zh,tr')).imports, 1);
  write('locales/tr', 'Translation');
  assert.equal((await load('zh,tr')).imports, 0);
  for (const mode of ['none', undefined]) {
    assert.equal((await load(mode)).imports, 1);
    assert.equal((await load('tr')).imports, 0);
  }
});

test('a locale preview keeps the English fallback available if the translation disappears', async t => {
  const { write, load } = site(t);
  write('locales/zh', 'Translation');
  assert.equal((await load('zh')).imports, 0);
  const { entry, imports } = await load('zh', { add() {}, on() {} });
  assert.equal(imports, 1);
  assert.equal(canRenderDoc(entry), true);
});

test('production pages share the collection, dev requests see updates, and the first alias wins', async () => {
  const getCollection = async () => [{ id: 'group/article.mdx' }, { id: 'article' }];
  const prod = loadModule('utils/docs.ts', { getCollection });
  const dev = loadModule('utils/docs.ts', { getCollection, dev: true });
  const [a, b] = await Promise.all([prod.getDocs(), prod.getDocs()]);
  assert.equal(a, b);
  assert.notEqual(await dev.getDocs(), await dev.getDocs());
  for (const key of ['group/article.mdx', 'group/article', 'article']) {
    assert.equal(findDocEntry(a, key), a[0]);
  }
  assert.equal(findDocEntry([...a].reverse(), 'article'), a[1]);
});
