// Refresh config
import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { defineCollection, z } from 'astro:content';
import { glob, type Loader, type LoaderContext } from 'astro/loaders';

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

// A build of locale pages alone renders an English article only where a locale has no translation of
// it (the fallback in src/pages/[locale]/[...slug].astro). By default Astro still compiles every
// English article into the bundle, which is about half of the MDX work of each locale job.
//
// This wrapper keeps the metadata and the raw body of a translated English article (titles, slugs,
// breadcrumbs, cards) and leaves out only its compiled module. The locale route throws if it is ever
// asked to render such an article, so a mismatch fails the build and never ships an empty page.
//
// A `slug` in the frontmatter of a translation replaces its whole id, the locale prefix too. The route does not
// find that translation and renders the English article, so the English body stays.
const isTranslatedEverywhere = (id: string) =>
  Boolean(buildLocalesEnv) && selectedLocales.length > 0 &&
  selectedLocales.every(locale => {
    const translation = `./src/locales/${locale}/${basename(id)}.mdx`;
    return existsSync(translation) && !/^slug:/m.test(readFileSync(translation, 'utf8'));
  });

function withoutUnusedBodies(loader: Loader): Loader {
  return {
    ...loader,
    load: (context: LoaderContext) => {
      const { store } = context;
      return loader.load({
        ...context,
        store: {
          ...store,
          // The data store outlives a build. An entry saved by a build of other locales is loaded again.
          get: ((id: string) => {
            const entry = store.get(id);
            return entry?.deferredRender && isTranslatedEverywhere(id) ? undefined : entry;
          }) as typeof store.get,
          set: (entry) => store.set(
            entry.deferredRender && isTranslatedEverywhere(entry.id)
              ? { ...entry, deferredRender: undefined, digest: `${entry.digest}:metadata-only` }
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
