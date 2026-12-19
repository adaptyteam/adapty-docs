#!/usr/bin/env node
/**
 * Prose linter for src/content/docs — a CANDIDATE FINDER, not a gate.
 *
 * Every rule here mirrors one in `.claude/skills/editor/SKILL.md`. The skill
 * documents them for judgment; this script fires them mechanically, because a
 * word list held in a model's head across a 3000-word article is the one thing
 * that reliably does not get applied. Rules that need judgment (is the reason
 * stated before the surprising claim? does this paragraph serve its heading?)
 * are deliberately absent — they cannot be grepped and a bad proxy is worse
 * than none.
 *
 * NOTHING HERE FAILS A BUILD. Exit code is always 0. Most hits are legitimate:
 * "you must call activate()" is correct, "revenue data" is correct. The output
 * is a list to read, not a list to fix.
 *
 * Two scopes, assigned by measured hit rate across the corpus:
 *
 *   always  — rare enough that every hit is worth reading (~150 corpus-wide).
 *   changed — common enough that whole-file reporting is noise, so these fire
 *             only on lines you actually touched. `check` alone has 622 existing
 *             hits; flagging them all on a one-line edit trains you to ignore
 *             the tool.
 *
 * Usage:
 *   node scripts/lint-prose.mjs <file.mdx> [more.mdx ...]
 *   node scripts/lint-prose.mjs --all           # every doc, `always` rules only
 *   node scripts/lint-prose.mjs --full <file>   # both scopes, ignore the diff
 *
 * Wired into the PostToolUse hook in .claude/settings.json so it runs on every
 * MDX edit without anyone remembering to ask for it.
 */

import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, relative, resolve } from 'node:path';

const DOCS_ROOT = 'src/content/docs';

/**
 * scope: 'always'  → report anywhere in the file
 *        'changed' → report only on added/modified lines
 * Each hint names the fix, not just the offence — a linter that only says "bad"
 * gets argued with.
 */
const RULES = [
  // ---------- phrases that recur in published developer text ----------
  // This list is their only copy: the editor skill points here from "Published text sets the
  // terms, not the quality bar" (Area 11).
  // `noun-yes` and `exactly-one-of-and` have no hits left in the corpus, so they run on whole files.
  // `ellipsis-label` and `system-answer` still match published lines whose fix needs a source
  // (a vendor's menu label, what a CLI prints), so they fire only on lines you touch.
  {
    id: 'noun-yes',
    scope: 'always',
    re: /\b(?:your|a|new) yes\b(?!\/no)/gi,
    hint: '"Yes" as a noun: write "your approval" or "after you approve". (Area 11)',
  },
  {
    id: 'exactly-one-of-and',
    scope: 'always',
    re: /\bexactly one of\b[^.\n]{1,80}?\band\b/gi,
    hint: '"Exactly one of A and B" reads as both: write "A or B, not both". (Area 4)',
  },
  {
    id: 'ellipsis-label',
    scope: 'changed',
    re: /\*\*[^*\n]*\.\.\.\*\*/g,
    hint: 'Copy the label from the source, which may end with the ellipsis character (…); a three-dot button is an <Inline> icon. (Area 11)',
  },
  {
    id: 'system-answer',
    scope: 'changed',
    re: /\b(?:doesn't|does not|didn't|did not) answer\b|\b(?:gets?|got) no answer\b|\bno answer from\b/gi,
    hint: 'Name what the tool reports, such as "the result is unknown", not a conversation. (Area 11)',
  },
  // ---------- always ----------
  {
    id: 'overclaim-only-way',
    scope: 'always',
    re: /\bonly way\b/gi,
    hint: 'Is there a second path? "The only way" was wrong 3× in one article. (Area 13)',
  },
  {
    id: 'competitor-vocabulary',
    scope: 'always',
    re: /\bentitlements?\b/gi,
    hint: '"Entitlement" is RevenueCat\'s word — Adapty says access level. (Area 11)',
  },
  {
    id: 'business-jargon',
    scope: 'always',
    re: /\b(leverage|utilize|facilitate)\b/gi,
    hint: 'Use "use", or name the specific action. (STE reference)',
  },
  {
    id: 'hedging',
    scope: 'always',
    re: /\b(it seems|it appears|generally speaking|in most cases|to some extent)\b/gi,
    hint: 'State it directly or be specific. (STE reference)',
  },
  {
    id: 'vague-qualifier',
    scope: 'always',
    re: /\b(pretty much|kind of|somewhat|fairly|quite|very|really|extremely|highly)\b/gi,
    hint: 'Remove, or replace with a number. (STE reference)',
  },
  {
    id: 'conversational-opener',
    scope: 'always',
    re: /^(Now|Of course|Basically|Well),/gim,
    hint: 'Cut the opener and state the content. (Area 1)',
  },
  {
    id: 'roadmap-leak',
    scope: 'always',
    re: /\b(for now|not yet|coming soon|is in progress)\b/gi,
    hint: 'State the present truth — "You can\'t restore an archived flow." (Area 10)',
  },
  {
    id: 'anthropomorphic-finds',
    scope: 'always',
    re: /\bfinds\b/gi,
    hint: 'Finds where? State the resulting state instead. (Area 4)',
  },

  // ---------- changed lines only ----------
  {
    id: 'vague-operation',
    scope: 'changed',
    re: /\b(records|handles|processes|manages|tracks|captures|stores|logs|registers|reflects)\b/gi,
    hint: 'Can the reader name the operation, medium, and destination from this verb? (Area 5)',
  },
  {
    id: 'verb-needs-object',
    scope: 'changed',
    re: /\b(writes|sends|puts|skips|charges|separates|passes)\b/gi,
    hint: 'What, and where to? (Area 5)',
  },
  {
    id: 'abstract-noun',
    scope: 'changed',
    re: /\b(figure|item|thing)s?\b/gi,
    hint: 'Replace with the concrete noun. (Area 4)',
  },
  {
    id: 'anthropomorphic-verb',
    scope: 'changed',
    re: /\b(sits|lives|holds|carries|picks|walks|arrives?|travels?|survives?|decides|tries|knows)\b/gi,
    hint: 'An abstract entity takes no human action — name what Adapty does. (Area 4)',
  },
  {
    id: 'text-countable',
    scope: 'changed',
    re: /\b(?:a|an|each|every|another|one)[ \t]+(?:[a-z-]+[ \t]+)?text\b(?![ \t]+(?:elements?|fields?|messages?|content|colou?rs?|styles?|box(?:es)?|inputs?|layers?|blocks?|strings?|files?|editors?|values?|variables?|propert(?:y|ies)|parameters?|tags?)\b)|\btexts\b/gi,
    hint: '"A text" reads as a text message: write "text element" or "the words". (Area 11)',
  },
  {
    id: 'comparison-bare-verb',
    scope: 'changed',
    // The third alternative: a sentence or list item that opens with "Like a/an/the X," describes one
    // item of a list of types by another.
    re: /\b(?:the (?:same )?way(?: as)?|as|than)[ \t]+(?:[\w*-]+[ \t]+){1,5}(?:does|do|did|requires|needs)\b(?=[ \t]*[.,;)])|\bas on [A-Z][\w ]{0,20}(?=[.,;])|(?:^[ \t]*(?:[-*][ \t]+|\d+\.[ \t]+)?|(?<=[.!?][ \t]))Like (?:a|an|the)[ \t]+(?:[\w*-]+[ \t]+){0,5}[\w*-]+,/gim,
    hint: 'State the shared fact for both sides instead of ending on "does" or "as on X", or opening with "Like X,". (Area 12)',
  },
  {
    id: 'hand-off-developer',
    scope: 'changed',
    re: /\byour (?:app |mobile |iOS |Android )?developers?\b(?![ \t]+(?:account|console|tools?|environment|setup)\b)/gi,
    hint: 'Don\'t hand the work to another person: say what the app\'s code must do. (Area 12)',
  },
  // Error codes sit in inline code, which maskNonProse blanks, so this rule reads
  // the source with only code blocks and comments blanked.
  {
    id: 'rollout-gate',
    scope: 'changed',
    source: true,
    re: /\b\w+_not_enabled\b|\bwait until\b[^.\n]{0,40}\b(?:on|enabled) for (?:the|your) apps?\b/gi,
    hint: 'A rollout gate isn\'t a reader state: document the feature as available. (Rollout state)',
  },
  {
    id: 'and-chain',
    scope: 'changed',
    re: /\band\b(?:[^.!?:\n]*?\band\b){2}/gi,
    hint: 'Three "and"s in one sentence: split it, or make a list. (Area 2)',
  },
  {
    id: 'vague-quantity',
    scope: 'changed',
    re: /\b(?:far|much|many times) (?:more|fewer|less)\b|\ba few\b|\bseveral\b|^#{2,6}[ \t]+.*\bsome\b/gim,
    hint: 'State the number, or name the set. (Area 2)',
  },
  {
    id: 'preposition-of-place',
    scope: 'changed',
    re: /\b(next to|beside|at the end of)\b/gi,
    hint: 'A flow has no sides. Use its representation — "in the flow\'s row". (Area 4)',
  },
  {
    id: 'overclaim-absolute',
    scope: 'changed',
    re: /\b(must|always|never|requires)\b/gi,
    hint: 'Is there a second path or a recoverable case? (Area 13)',
  },
  {
    id: 'relative-direction',
    scope: 'changed',
    re: /\b(above|below|earlier)\b/gi,
    hint: 'Content moves; headings get anchors for free. Link instead. (Area 12)',
  },
  {
    id: 'filler-word',
    scope: 'changed',
    re: /\b(actually|basically|essentially|simply|just|truly|certainly|definitely)\b/gi,
    hint: 'Remove. (STE reference)',
  },
  {
    id: 'banned-check',
    scope: 'changed',
    re: /\bcheck(s|ed|ing)?\b/gi,
    hint: 'Not ESL-safe and we auto-translate: "select" for checkboxes, "review"/"verify" for inspection. (Area 10)',
  },
  {
    id: 'banned-lets-you',
    scope: 'changed',
    re: /\b(lets you|allows you to)\b/gi,
    hint: 'Make the reader the subject: "you can …", or name what Adapty does. (Area 5)',
  },
  {
    id: 'banned-you-want',
    scope: 'changed',
    re: /\byou want\b/gi,
    hint: '"Select one or more statuses" — shorter, and documents multi-select. (Area 10)',
  },
  // Bold-label list format. The only accepted shape is:
  //   - **Label**: Capitalized explanation.
  // Precise enough to be near-zero false positive, but ~300 pre-existing hits,
  // so 'changed' scope keeps legacy articles from drowning the report.
  {
    id: 'bold-label-separator',
    scope: 'changed',
    re: /^[ \t]*[-*][ \t]+\*\*[^*\n]+\*\*[ \t]*[-—][ \t]/gm,
    hint: 'Bold-label lists use a colon: `- **Label**: Capitalized explanation.` (Area 6)',
  },
  {
    id: 'bold-label-period',
    scope: 'changed',
    re: /^[ \t]*[-*][ \t]+\*\*[^*\n]+\.\*\*[ \t]/gm,
    hint: 'Period belongs outside the bold: `- **Label**: Capitalized explanation.` (Area 6)',
  },
  {
    id: 'bold-label-lowercase',
    scope: 'changed',
    re: /^[ \t]*[-*][ \t]+\*\*[^*\n]+\*\*:[ \t]+[a-z]/gm,
    hint: 'Capitalize the word after the colon in a bold-label list. (Area 6)',
  },
  // Rules with `source: true` match the file with only code and comments
  // blanked, because they look at the tags that maskNonProse removes.
  // Six hits across the corpus, so every one is worth reading.
  {
    id: 'identifier-without-noun',
    scope: 'changed',
    source: true,
    re: /\b(?:in|to|from|with|of|on|by)[ \t]+`(?!(?:true|false|null|nil|undefined|-?\d[\d.]*)`)[^`\n]+`(?![ \t]*(?:method|parameter|property|properties|callback|function|field|key|enum|case|class|type|object|value|argument|event|listener|attribute|variable|flag|option|setting|component|module|package|file|folder|command|call|protocol|interface|error|code|tag|prop|hook|constant|header|endpoint)s?\b)/g,
    hint: 'Give the identifier its noun: "in the `customAssets` parameter". (Area 11)',
  },
  {
    id: 'adjacent-screenshots',
    scope: 'always',
    source: true,
    re: /(?:<ZoomImage\b[^>]*?\/>|<img\b[^>]*?\/?>|<Zoom>[\s\S]*?<\/Zoom>)\s*(?=<ZoomImage\b|<img\b|<Zoom>)/g,
    hint: 'Two screenshots in a row: split the sentence between them, or drop the one that repeats the other. (Area 9)',
  },
  // Agent skill articles: the plugin install adds the MCP server and the skill
  // sets up the CLI, so the agent's connection to Adapty is never a
  // prerequisite. Older skill articles still carry the bullet, and new ones
  // copy it from them. `when` and `section` keep the rule to Before you start
  // of articles that render the install snippet.
  {
    id: 'skill-prereq-connection',
    scope: 'always',
    when: (src) => /<AdaptySkillsInstall\b/.test(src),
    section: /^## Before you start\b/m,
    re: /^[ \t]*-[ \t]+\*\*[^*\n]*\b(AI tool|agent|MCP|CLI|connector|plugin|connected)\b[^*\n]*\*\*/gim,
    hint: 'The plugin install and the skill set up the connection to Adapty: drop this prerequisite. If the skill stops without the CLI or MCP, say so in Limits. (Agent Skill Articles)',
  },
  // SDK migration guides give the upgrade path only. Two older guides still
  // offer staying on the previous SDK version, and a new guide copies it from
  // them. `file` keeps the rule to migration guides; `changed` keeps it off
  // the two leftovers until someone edits those lines.
  {
    id: 'migration-stay-on-old-sdk',
    scope: 'changed',
    file: /^migration-to-/,
    re: /\b(?:stay(?:ing)? on|continue using|keep using|remain on)\b[^.\n]{0,40}\bSDK\b|\bif you need [^,.\n]{1,40}, use (?:Adapty )?SDK\b/gi,
    hint: 'A migration guide gives the upgrade path only: drop the option to stay on the previous SDK version. (SDK Migration Guides)',
  },
];

/** [start, end) offsets of the H2 section whose heading matches `re`, or null. */
function sectionRange(src, re) {
  const m = re.exec(src);
  if (!m) return null;
  const rest = src.slice(m.index + m[0].length);
  const next = rest.search(/^## /m);
  return [m.index, next === -1 ? src.length : m.index + m[0].length + next];
}

/**
 * Blank out everything that isn't prose, preserving offsets so line/column
 * numbers stay true: frontmatter, fenced code, inline code, link targets,
 * JSX/HTML tags and their attributes.
 */
const blank = (m) => m.replace(/[^\n]/g, ' ');

/** Blank frontmatter, fenced code, and JSX comments; keep tags. */
function maskCode(src) {
  let out = src;
  // Frontmatter (only when it opens the file)
  out = out.replace(/^---\n[\s\S]*?\n---/, blank);
  // Fenced code blocks
  out = out.replace(/^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\1[ \t]*$/gm, blank);
  // JSX comments — not rendered prose
  out = out.replace(/\{\/\*[\s\S]*?\*\/\}/g, blank);
  return out;
}

function maskNonProse(src) {
  let out = maskCode(src);
  // Inline code
  out = out.replace(/`[^`\n]+`/g, blank);
  // Link and image targets — keep the text, drop the URL
  out = out.replace(/\]\([^)\n]*\)/g, blank);
  // JSX / HTML tags with their attributes
  out = out.replace(/<[^>\n]+>/g, blank);
  // Bare URLs
  out = out.replace(/https?:\/\/\S+/g, blank);

  return out;
}

/** Line numbers (1-indexed) added or modified vs HEAD. */
function changedLines(file) {
  const abs = resolve(file);
  try {
    execFileSync('git', ['ls-files', '--error-unmatch', abs], { stdio: 'ignore' });
  } catch {
    return null; // untracked → treat every line as new
  }
  let diff;
  try {
    diff = execFileSync('git', ['diff', '-U0', 'HEAD', '--', abs], { encoding: 'utf8' });
  } catch {
    return new Set();
  }
  const lines = new Set();
  for (const m of diff.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
    const start = Number(m[1]);
    const count = m[2] === undefined ? 1 : Number(m[2]);
    for (let i = 0; i < count; i++) lines.add(start + i);
  }
  return lines;
}

function lintFile(file, { full = false } = {}) {
  const src = readFileSync(file, 'utf8');
  const prose = maskNonProse(src);
  const source = maskCode(src);
  const lineStarts = [0];
  for (let i = 0; i < prose.length; i++) if (prose[i] === '\n') lineStarts.push(i + 1);
  const lineOf = (idx) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid] <= idx) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };

  const needsDiff = !full && RULES.some((r) => r.scope === 'changed');
  const changed = needsDiff ? changedLines(file) : null;
  const isChanged = (ln) => full || changed === null || changed.has(ln);

  const findings = [];
  for (const rule of RULES) {
    if (rule.file && !rule.file.test(basename(file))) continue;
    if (rule.when && !rule.when(source)) continue;
    const range = rule.section ? sectionRange(source, rule.section) : null;
    if (rule.section && !range) continue;
    rule.re.lastIndex = 0;
    for (const m of (rule.source ? source : prose).matchAll(rule.re)) {
      if (range && (m.index < range[0] || m.index >= range[1])) continue;
      const line = lineOf(m.index);
      if (rule.scope === 'changed' && !isChanged(line)) continue;
      const text = rule.source ? m[0].trim().split('\n')[0].slice(0, 40) : m[0].trim();
      findings.push({ line, rule: rule.id, text, hint: rule.hint });
    }
  }
  findings.sort((a, b) => a.line - b.line || a.rule.localeCompare(b.rule));
  return findings;
}

function collectAllDocs() {
  const out = execFileSync('git', ['ls-files', `${DOCS_ROOT}/**/*.mdx`, `${DOCS_ROOT}/*.mdx`], {
    encoding: 'utf8',
  });
  return out.split('\n').filter(Boolean);
}

// ---------------------------------------------------------------------------

const argv = process.argv.slice(2);
const full = argv.includes('--full');
const all = argv.includes('--all');
let files = argv.filter((a) => !a.startsWith('--'));

if (all) files = collectAllDocs();
files = files.filter((f) => f.endsWith('.mdx') && existsSync(f));

if (files.length === 0) process.exit(0);

let total = 0;
for (const file of files) {
  // --all reports `always` rules only; per-file diff scoping is meaningless there.
  const findings = lintFile(file, { full: full && !all });
  if (findings.length === 0) continue;
  console.log(`\n${relative(process.cwd(), file)}`);
  for (const f of findings) {
    console.log(`  ${String(f.line).padStart(4)}  ${f.text.padEnd(14)} ${f.hint}`);
  }
  total += findings.length;
}

if (total > 0) {
  console.log(
    `\n${total} prose candidate${total === 1 ? '' : 's'} — judgment required, not a gate. ` +
      `Many will be correct as written.`
  );
}

process.exit(0);
