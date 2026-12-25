import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { defineCollection, z } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';

const docs = defineCollection({
  loader: withoutUnusedBodies(glob({ pattern: "**/*.{md,mdx}", base: "./src/content/docs" })),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    metadataTitle: z.string().optional(),
    keywords: z.union([z.string(), z.array(z.string())]).optional(),
    rank: z.number().optional(),
    customSlug: z.string().optional(),
    draft: z.boolean().optional(),
    noindex: z.boolean().optional(),
  }),
});

// Scope the `locales` collection to the locales actually being built.
// Without this, every matrix job (e.g. BUILD_LOCALES=zh) parses every
// locale's MDX and OOMs as total locale content grows.
const SUPPORTED_LOCALES = ['zh', 'tr', 'ru', 'es', 'ja', 'vi', 'fr'] as const;
// Read through `globalThis` on purpose: astro.config.mjs sets
// `vite.define['process.env'] = '{}'`, so a bare `process.env` here is
// statically replaced with an empty object and BUILD_LOCALES always reads as
// undefined — which silently disabled the scoping below and made every job
// bundle all ~5000 locale MDX files (~120 MB of source) until it OOMed.
// `src/data/locales.ts` reads the same var the same way for the same reason.
const buildLocalesEnv = ((): string => {
  try { return globalThis.process?.env?.BUILD_LOCALES ?? ''; }
  catch { return ''; }
})().trim();
const selectedLocales = !buildLocalesEnv
  ? [...SUPPORTED_LOCALES]
  : buildLocalesEnv === 'none'
    ? []
    : buildLocalesEnv
        .split(',')
        .map(s => s.trim())
        .filter((l): l is typeof SUPPORTED_LOCALES[number] =>
          (SUPPORTED_LOCALES as readonly string[]).includes(l)
        );
const localesPattern =
  selectedLocales.length === 0
    ? '__no_locales__/**/*.mdx'
    : selectedLocales.length === 1
      ? `${selectedLocales[0]}/**/*.mdx`
      : `{${selectedLocales.join(',')}}/**/*.mdx`;

const metadataSuffix = ':metadata-only';

// Keep English metadata and raw text for navigation, but only compile the MDX
// modules that a locale route might need as a fallback.
function withoutUnusedBodies(loader: Loader): Loader {
  return {
    ...loader,
    load(context) {
      // The locale watcher can remove a translation without reloading its English entry.
      if (context.watcher || !buildLocalesEnv || !selectedLocales.length) return loader.load(context);

      const { store, config } = context;
      const translated = new Map<string, boolean>();
      function isTranslatedEverywhere(id: string) {
        const name = basename(id);
        const cached = translated.get(name);
        if (cached !== undefined) return cached;

        // Astro drops a trailing /index. An explicit slug can replace the entire
        // locale-prefixed ID, even when the filename matches the English article.
        const available = name !== 'index' && selectedLocales.every(locale => {
          const file = new URL(`src/locales/${locale}/${encodeURIComponent(name)}.mdx`, config.root);
          if (!existsSync(file)) return false;
          const { frontmatter } = parseFrontmatter(readFileSync(file, 'utf8'), { frontmatter: 'preserve' });
          return !frontmatter.slug;
        });
        translated.set(name, available);
        return available;
      }

      return loader.load({
        ...context,
        store: {
          ...store,
          get<T extends Record<string, unknown>>(id: string) {
            const entry = store.get<T>(id);
            if (!entry || !isTranslatedEverywhere(id)) return entry;
            // Hide a cached module so glob won't import it. For a metadata-only
            // hit, expose the source digest to glob but keep the marker on disk.
            if (entry.deferredRender) return undefined;
            const { digest } = entry;
            return typeof digest === 'string' && digest.endsWith(metadataSuffix)
              ? { ...entry, digest: digest.slice(0, -metadataSuffix.length) }
              : entry;
          },
          set: (entry) => store.set(
            entry.deferredRender && isTranslatedEverywhere(entry.id)
              ? { ...entry, deferredRender: undefined, digest: `${entry.digest}${metadataSuffix}` }
              : entry,
          ),
        },
      });
    },
  };
}

const locales = defineCollection({
  loader: glob({ pattern: localesPattern, base: "./src/locales" }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    metadataTitle: z.string().optional(),
    keywords: z.union([z.string(), z.array(z.string())]).optional(),
  }),
});

export const collections = { docs, locales };
