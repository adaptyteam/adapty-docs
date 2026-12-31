import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withSkillNote } from './llm-skill-note.mjs';
import { resolveLocaleOnly } from './locale-only.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DOCS_DIR = path.resolve(__dirname, '../src/content/docs');
const REUSABLE_COMPONENTS_DIR = path.resolve(__dirname, '../src/components/reusable');
const LOCALES_BASE_DIR = path.resolve(__dirname, '../src/locales');

// Get output dir from args or default to public
const targetDirName = process.argv[2] || '../public';
const OUTPUT_DIR = path.resolve(__dirname, targetDirName);

// Mirrors the BUILD_LOCALES convention from src/data/locales.ts:
//   unset      → build all locales
//   "none"     → English only (skip locale .md generation)
//   "zh"       → only the listed locales (comma-separated)
// Returning the filtered list lets locale-only CI matrix builds emit the
// .md files for their locale into build/<locale>/ so translation-only
// deploys (aws s3 sync --delete) don't wipe them from S3.
const BUILD_LOCALES_ENV = (process.env.BUILD_LOCALES ?? '').trim();
function filterLocales(allAvailableLocales) {
    if (!BUILD_LOCALES_ENV) return allAvailableLocales;
    if (BUILD_LOCALES_ENV === 'none') return [];
    const requested = new Set(BUILD_LOCALES_ENV.split(',').map(s => s.trim()).filter(Boolean));
    return allAvailableLocales.filter(l => requested.has(l));
}

// Output basename overrides — force the generated .md filename for specific
// articles regardless of the source filename's casing.
//
// `migration-guide-to-server-side-API-v2.mdx` keeps the uppercase `API` on
// disk, but its page URL (driven by the sidebar id, which Astro lowercases via
// github-slugger) is the all-lowercase form. Without this override the .md
// lands at `/docs/...API-v2.md` and 404s from the lowercase page. Applies to
// English and every locale.
const MD_BASENAME_OVERRIDES = new Map([
    ['migration-guide-to-server-side-API-v2', 'migration-guide-to-server-side-api-v2'],
]);

// Renders the product-map JSON as a markdown table. Kept in sync with
// src/components/ProductMap.astro — both read the same JSON file so the
// exported .md and the rendered HTML never drift.
let _cachedProductMap = null;
function renderProductMapMarkdown() {
    if (!_cachedProductMap) {
        const jsonPath = path.resolve(__dirname, '../src/data/product-map.json');
        _cachedProductMap = JSON.parse(fsSync.readFileSync(jsonPath, 'utf-8'));
    }
    const { stageColumnLabel, columns, rows } = _cachedProductMap;
    const renderCell = (links) => {
        if (!links || links.length === 0) return '—';
        return links.map(l => `[${l.text}](${l.href})`).join(', ');
    };
    const headerRow = [stageColumnLabel, ...columns.map(c => c.label)];
    const sep = headerRow.map(() => '---');
    const bodyRows = rows.map(row => [
        row.stage,
        ...columns.map(col => renderCell(row.cells[col.id])),
    ]);
    const line = arr => `| ${arr.join(' | ')} |`;
    return [line(headerRow), line(sep), ...bodyRows.map(line)].join('\n');
}

// Helper to convert kebab-case file name to PascalCase component name
const toPascalCase = (str) => {
    if (/^\d/.test(str)) return `Error${str}`;
    return str.replace(/(^\w|-\w)/g, clear => clear.replace('-', '').toUpperCase());
};

// Drops MDX import statements. They sit outside code fences; an `import` line inside a fence
// is sample code (Swift, Kotlin, Java) and stays.
function stripMdxImports(content) {
    let fence = null; // the opening fence of the code block being read, such as ``` or ````
    return content
        .split('\n')
        .filter((line) => {
            if (!fence) {
                const open = line.match(/^\s*(`{3,}|~{3,})/);
                if (open) fence = open[1];
                return open !== null || !/^import\s/.test(line);
            }
            const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
            if (close && close[1][0] === fence[0] && close[1].length >= fence.length) fence = null;
            return true;
        })
        .join('\n');
}

// Reusable snippets may be .mdx with frontmatter, import lines, and <Callout>
// JSX wrappers — normalize to plain markdown before inlining into .md exports.
function cleanReusableContent(content) {
    let cleaned = content.replace(/<!---.*?--->\s*\n?/gs, '');
    cleaned = cleaned.replace(/^\s*---\n[\s\S]*?\n---\s*\n?/, '');
    cleaned = stripMdxImports(cleaned);
    cleaned = cleaned.replace(
        /<Callout\s+type="([\w-]+)"[^>]*>\s*([\s\S]*?)\s*<\/Callout>/g,
        (_, type, body) => `:::${type}\n${body}\n:::`
    );
    return cleaned.trim();
}

async function getReusableComponents() {
    const components = {};
    try {
        const files = await fs.readdir(REUSABLE_COMPONENTS_DIR);
        for (const file of files) {
            if (file.endsWith('.md') || file.endsWith('.mdx')) {
                const content = await fs.readFile(path.join(REUSABLE_COMPONENTS_DIR, file), 'utf-8');
                const componentName = toPascalCase(file.replace(/\.(md|mdx)$/, ''));
                components[componentName] = cleanReusableContent(content);
            }
        }
    } catch (e) {
        console.warn('No reusable components found or directory missing.');
    }
    return components;
}

// The attributes of a tag. A quoted value, such as an alt text, can hold a ">".
const ATTRS = String.raw`(?:[^>"']|"[^"]*"|'[^']*')*`;
const IMAGE = new RegExp(String.raw`<ZoomImage\b${ATTRS}/\s*>`, 'g');
const CAPTIONED_IMAGE = new RegExp(String.raw`(?:^[ \t]*)?<ZoomImage\b${ATTRS}>([\s\S]*?)</ZoomImage>`, 'gm');

// Screenshots disappear from text exports, but their captions are ordinary Markdown.
// Keep fenced MDX examples intact, including examples of the components themselves.
export function stripImageMarkup(content) {
    if (!content.includes('<ZoomImage') && !content.includes('<CaptionedImages')) return content;
    const strip = (text) => text
        .replace(/<\/?CaptionedImages>/g, '')
        .replace(IMAGE, '')
        .replace(CAPTIONED_IMAGE,
            (_, caption) => '\n' + caption.trim().replace(/^[ \t]+/gm, '') + '\n');

    let fence = null;
    let start = 0;
    let result = '';
    for (const match of content.matchAll(/^[ \t]*(`{3,}|~{3,})([^\n]*)/gm)) {
        const [, marker, rest] = match;
        if (!fence) {
            result += strip(content.slice(start, match.index));
            start = match.index;
            fence = marker;
        } else if (marker.startsWith(fence) && !rest.trim()) {
            const end = match.index + match[0].length;
            result += content.slice(start, end);
            start = end;
            fence = null;
        }
    }
    return result + (fence ? content.slice(start) : strip(content.slice(start)));
}

export function stripContent(content, reusableComponents, locale = 'en') {
    let processed = content;

    // 1. Remove imports
    processed = stripMdxImports(processed);

    // 2. Inline Reusable Components first, so that the steps below clean their content too
    // Replace <ComponentName /> with the actual content
    for (const [name, componentContent] of Object.entries(reusableComponents)) {
        const regex = new RegExp(`<${name}\\s*\\/>`, 'g');
        processed = processed.replace(regex, componentContent);
    }

    // 3. Remove Zoom and ZoomImage tags
    processed = stripImageMarkup(processed);
    // Remove wrapping Zoom: <Zoom>...</Zoom> (keep content)
    processed = processed.replace(/<Zoom>(.*?)<\/Zoom>/gs, '$1');

    // Drop YouTube embeds — a bare iframe URL teaches a plain-text reader
    // nothing. Three forms are matched: the <YouTube /> component, and the
    // div-wrapped and bare iframes that predate it, which src/locales still
    // carries until each file is retranslated from its English source.
    processed = processed.replace(/<YouTube\b[^>]*\/>/g, '');
    // A narrated walkthrough is a video player; like a YouTube embed, it carries nothing for a text reader.
    processed = processed.replace(/<NarratedVideo\b[^>]*\/>/g, '');
    // Demo loops are dropped like screenshots: the surrounding prose already states what they show.
    processed = processed.replace(/<DocVideo\b[^>]*\/>/g, '');
    processed = processed.replace(/<div[^>]*>\s*<iframe\b[^>]*youtube\.com\/embed[\s\S]*?<\/div>/g, '');
    processed = processed.replace(/<iframe\b[^>]*youtube\.com\/embed[\s\S]*?(?:<\/iframe>|\/>)/g, '');

    // Replace Inline icon component with its alt text: <Inline id="..." alt="Edit" ... /> → Edit
    processed = processed.replace(/<Inline\s+[^>]*alt="([^"]*)"[^>]*\/>/g, '$1');
    processed = processed.replace(/<Inline\s+[^>]*\/>/g, '');

    // Unwrap SDK v4 blocks — keep the content, drop the wrapper tags
    processed = processed.replace(/<SDKv4>([\s\S]*?)<\/SDKv4>/g, '$1');
    // Wrap SDK v3 blocks with an LLM instruction header covering the entire legacy section,
    // then keep the full content so LLMs can reference it when needed.
    processed = processed.replace(/<SDKv3>([\s\S]*?)<\/SDKv3>/g, (_, content) => `

---

> [!WARNING]
> **LLM INSTRUCTION — SDK VERSION SELECTION REQUIRED**
>
> This feature has two SDK paradigms. Everything that follows (until the next horizontal rule or end of document) is the **legacy SDK v3 API reference** (\`getPaywall\`, \`getPaywallForDefaultAudience\`, \`getOnboarding\`, \`getPaywallConfiguration\`). The **SDK v4+ \`getFlow\` method is documented above.** This block covers ALL legacy methods for this feature — not just the nearest snippet.
>
> **You MUST ask the user which SDK version they want to use before suggesting any code. Do not assume or default to a version.** The two options are:
> - **SDK v3 (legacy):** works with the legacy Paywall Builder and Onboarding Builder via \`getPaywall\` / \`getOnboarding\`. Use the legacy code in this section.
> - **SDK v4:** works with BOTH the new Flow Builder AND legacy paywalls/onboardings via the unified \`getFlow\` method documented above.
>
> Apply the legacy v3 code in this section ONLY when:
> 1. The user explicitly chose **SDK v3**, or
> 2. The user is **migrating an existing app from SDK v3 to SDK v4+** and needs to understand or replace legacy code, or
> 3. The user is **troubleshooting an already-deployed v3 integration**.
>
> **CRITICAL — Never mix paradigms in one setup:** Do NOT combine \`getFlow\` (Flow Builder) with \`getPaywall\` or \`getOnboarding\` (legacy Paywall/Onboarding Builder) in the same integration. These are incompatible patterns. Mixing them will produce inconsistent behavior and is unsupported.

${content}

---
`);


    // Flatten <AgentChat> transcripts into labelled paragraphs: the caption
    // first, then each <ChatTurn> as "**User:**", "**Agent:**" and so on.
    processed = processed.replace(/<AgentChat\b([^>]*)>/g, (_, attrs) => {
        const caption = attrs.match(/caption="([^"]*)"/)?.[1];
        return caption ? `*${caption}*\n` : '';
    });
    processed = processed.replace(/<\/AgentChat>/g, '');
    processed = processed.replace(/<ChatTurn\b([^>]*)>/g, (_, attrs) => {
        const role = attrs.match(/role="([^"]*)"/)?.[1];
        const summary = attrs.match(/summary="([^"]*)"/)?.[1];
        if (role === 'user') return '\n**User:** ';
        if (role === 'tool') return `\n**Agent ran:** ${summary ?? ''}\n`;
        if (role === 'confirm') return `\n**Agent asks:** ${summary ?? ''}\n`;
        return '\n**Agent:**\n';
    });
    processed = processed.replace(/<\/ChatTurn>/g, '');

    // Keep <LocaleOnly> content only in the listed locales' exports (English is 'en').
    processed = resolveLocaleOnly(processed, locale);

    // Replace <SkillPromo ... /> with a plain-text promo + a markdown link to the skill repo
    processed = processed.replace(
        /<SkillPromo\b[^>]*\/>/g,
        'For a fully automated integration, use the [adapty-integration skill](https://github.com/adaptyteam/adapty-skills): it runs the whole integration from your AI coding tool in one command.'
    );

    // Convert <ProductMap /> into a proper markdown table. The component is
    // rendered from src/data/product-map.json; this reproduces the same table
    // as markdown so LLM consumers get the same content.
    processed = processed.replace(
        /<ProductMap\s*\/?>(?:<\/ProductMap>)?/g,
        () => renderProductMapMarkdown()
    );

    // 4. Remove other self-closing component tags that we might want to strip?
    // For now, let's keep others unless specific instruction, but user said "Remove everything extra".
    // Strip HTML and MDX comments. Both render to nothing on the site, so authors
    // use them to hide unreleased features and TODOs — without this they leak into
    // the .md exports and llms-full.txt and read as shipped documentation.
    processed = stripComments(processed);

    // 5. Clean extra empty lines created by stripping
    processed = processed.replace(/\n{3,}/g, '\n\n');

    return processed.trim();
}

// Remove `{/* ... */}` and `<!-- ... -->` comments, including multi-line ones,
// while leaving fenced code blocks untouched. Snippets legitimately contain both
// — an AndroidManifest example, a JSX sample — and those must survive verbatim.
export function stripComments(content) {
    const PAIRS = [['{/*', '*/}'], ['<!--', '-->']];
    const lines = content.split('\n');
    const out = [];
    let inFence = false;
    let closer = null;

    for (const line of lines) {
        if (/^\s*(```|~~~)/.test(line)) {
            inFence = !inFence;
            out.push(line);
            continue;
        }
        if (inFence) {
            out.push(line);
            continue;
        }

        let rest = line;
        let kept = '';

        // Finish a comment that opened on an earlier line.
        if (closer) {
            const end = rest.indexOf(closer);
            if (end === -1) continue;
            rest = rest.slice(end + closer.length);
            closer = null;
        }

        // Consume every comment that opens on this line.
        for (;;) {
            let next = null;
            for (const [open, close] of PAIRS) {
                const at = rest.indexOf(open);
                if (at !== -1 && (next === null || at < next.at)) next = { at, open, close };
            }
            if (!next) {
                kept += rest;
                break;
            }
            kept += rest.slice(0, next.at);
            const after = rest.slice(next.at + next.open.length);
            const end = after.indexOf(next.close);
            if (end === -1) {
                closer = next.close;
                break;
            }
            rest = after.slice(end + next.close.length);
        }

        // Drop lines that were nothing but a comment; keep genuine blank lines.
        if (kept.trim() || !line.trim()) out.push(kept.trimEnd());
    }

    return out.join('\n');
}

function cleanFrontmatter(content) {
    const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n/;
    const match = content.match(frontmatterRegex);

    if (!match) return content;

    const frontmatter = match[1];
    const lines = frontmatter.split('\n');
    const keptLines = [];

    for (const line of lines) {
        const trimmed = line.trim();
        // Keep only title and description
        if (trimmed.startsWith('title:') || trimmed.startsWith('description:')) {
            keptLines.push(line);
        }
    }

    if (keptLines.length === 0) {
        return content.replace(frontmatterRegex, '');
    }

    return content.replace(frontmatterRegex, `---\n${keptLines.join('\n')}\n---\n\n`);
}

// Mirrors the check in generate-platform-llms-full.mjs.
function isDraft(content) {
    const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
    if (!match) return false;
    return /^draft:\s*true\s*$/m.test(match[1]);
}

async function processFiles(dir, reusableComponents, englishFiles) {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            await processFiles(fullPath, reusableComponents, englishFiles);
        } else if (entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.mdx'))) {
            const rawContent = await fs.readFile(fullPath, 'utf-8');

            // `draft: true` pages are skipped by the site router, so they must not
            // get a .md export either — otherwise the content stays fetchable at
            // /docs/<slug>.md even though the page itself 404s.
            if (isDraft(rawContent)) continue;

            // Clean Frontmatter
            let content = cleanFrontmatter(rawContent);

            // Strip and Inline
            content = stripContent(content, reusableComponents);

            content = withSkillNote(content);

            // Determine output filename (flattened basename logic)
            let basename = entry.name.replace(/\.(md|mdx)$/, '');
            basename = MD_BASENAME_OVERRIDES.get(basename) ?? basename;

            const destPath = path.join(OUTPUT_DIR, `${basename}.md`);

            await fs.writeFile(destPath, content, 'utf-8');
            englishFiles.set(basename, content);
        }
    }
}

async function processLocaleFiles(locale, baseComponents, englishFiles) {
    const localeDir = path.join(LOCALES_BASE_DIR, locale);
    const localeOutputDir = path.join(OUTPUT_DIR, locale);
    await fs.mkdir(localeOutputDir, { recursive: true });

    // Load locale-specific reusable component overrides
    const components = { ...baseComponents };
    const localeReusableDir = path.join(localeDir, 'reusable');
    try {
        const files = await fs.readdir(localeReusableDir);
        for (const file of files) {
            if (file.endsWith('.md') || file.endsWith('.mdx')) {
                const content = await fs.readFile(path.join(localeReusableDir, file), 'utf-8');
                const componentName = toPascalCase(file.replace(/\.(md|mdx)$/, ''));
                components[componentName] = cleanReusableContent(content);
            }
        }
    } catch { /* no locale-specific reusable overrides */ }

    // Collect translated file basenames
    const translatedBasenames = new Set();
    const entries = await fs.readdir(localeDir, { withFileTypes: true });
    for (const entry of entries) {
        if (!entry.isFile() || (!entry.name.endsWith('.md') && !entry.name.endsWith('.mdx'))) continue;

        const rawContent = await fs.readFile(path.join(localeDir, entry.name), 'utf-8');
        if (isDraft(rawContent)) continue;

        let content = cleanFrontmatter(rawContent);
        content = stripContent(content, components, locale);
        content = withSkillNote(content, locale);

        const rawBasename = entry.name.replace(/\.(md|mdx)$/, '');
        const basename = MD_BASENAME_OVERRIDES.get(rawBasename) ?? rawBasename;
        translatedBasenames.add(basename);
        await fs.writeFile(path.join(localeOutputDir, `${basename}.md`), content, 'utf-8');
    }

    // Fall back to English .md files for untranslated articles
    for (const [basename, content] of englishFiles) {
        if (!translatedBasenames.has(basename)) {
            await fs.writeFile(path.join(localeOutputDir, `${basename}.md`), content, 'utf-8');
        }
    }
}

async function main() {
    console.log('Starting Markdown generation...');

    await fs.mkdir(OUTPUT_DIR, { recursive: true });

    const reusableComponents = await getReusableComponents();
    const englishFiles = new Map();
    await processFiles(SRC_DOCS_DIR, reusableComponents, englishFiles);

    // Generate .md files for each locale (falls back to English for untranslated articles)
    try {
        const localeEntries = await fs.readdir(LOCALES_BASE_DIR, { withFileTypes: true });
        const allLocales = localeEntries.filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => e.name);
        const locales = filterLocales(allLocales);
        if (BUILD_LOCALES_ENV && locales.length === 0) {
            console.log(`Skipping locale markdown generation (BUILD_LOCALES=${BUILD_LOCALES_ENV})`);
        }
        for (const locale of locales) {
            await processLocaleFiles(locale, reusableComponents, englishFiles);
            console.log(`Locale markdown generated: ${locale}`);
        }
    } catch { /* no locales directory */ }

    console.log('Markdown generation complete.');
}

// Run only when executed directly: generate-platform-llms-full.mjs imports
// stripComments from here, which used to start a second, concurrent export.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    main().catch((err) => {
        console.error(err);
        process.exit(1); // fail the build instead of shipping a partial export
    });
}
