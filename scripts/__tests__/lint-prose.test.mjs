import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const lint = (mdx) => {
  const file = join(mkdtempSync(join(tmpdir(), 'lint-prose-')), 'article.mdx');
  writeFileSync(file, mdx);
  return execFileSync('node', ['scripts/lint-prose.mjs', '--full', file], { encoding: 'utf8' });
};

const SHOT = '<ZoomImage id="a.webp" width="300px" alt="A" />';
const LEGACY = '<Zoom>\n  <img src="/b.webp" alt="B" />\n</Zoom>';

test('flags two screenshots with nothing between them', () => {
  assert.match(lint(`Intro.\n\n${SHOT}\n\n${SHOT}\n`), /Two screenshots in a row/);
});

test('flags a legacy Zoom block followed by a ZoomImage', () => {
  assert.match(lint(`Intro.\n\n${LEGACY}\n\n${SHOT}\n`), /Two screenshots in a row/);
});

test('does not flag the img inside a single Zoom block', () => {
  assert.doesNotMatch(lint(`Intro.\n\n${LEGACY}\n\nText.\n`), /Two screenshots in a row/);
});

test('does not flag screenshots with a sentence between them', () => {
  assert.doesNotMatch(lint(`${SHOT}\n\nSelect the sheet.\n\n${SHOT}\n`), /Two screenshots in a row/);
});

test('does not flag screenshots inside a fenced code block', () => {
  assert.doesNotMatch(lint('```mdx\n' + `${SHOT}\n${SHOT}\n` + '```\n'), /Two screenshots in a row/);
});

test('flags "yes" as a noun, but not a yes/no value', () => {
  assert.match(lint('It runs the change only after your yes.\n'), /"Yes" as a noun/);
  assert.doesNotMatch(lint('The formula uses a yes/no value.\n'), /"Yes" as a noun/);
});

test('flags "exactly one of A and B"', () => {
  assert.match(lint('Exactly one of `--file` and `--from-file` is required.\n'), /reads as both/);
  assert.doesNotMatch(lint('Pass `--file` or `--from-file`, not both.\n'), /reads as both/);
});

test('flags three dots in a bold label and a conversational verb for a failed call', () => {
  assert.match(lint('Select **Copy to app...**.\n'), /ellipsis character/);
  assert.doesNotMatch(lint('Select **Copy to app…**.\n'), /ellipsis character/);
  assert.match(lint('If the CLI gets no answer, run it again.\n'), /Name what the tool reports/);
});

const SKILL = (bullets, extra = '') =>
  `Intro.\n\n## Before you start\n\n${bullets}\n\n## Install the skill\n\n<AdaptySkillsInstall />\n${extra}`;
const CONNECTION =
  '- **An AI tool connected to your Adapty account**: The skill works through the Adapty MCP server or the Adapty CLI.';
const CONNECTION_HINT = /plugin install and the skill set up the connection/;

test('flags a connection prerequisite in a skill article', () => {
  assert.match(lint(SKILL(CONNECTION)), CONNECTION_HINT);
});

test('flags a CLI version prerequisite in a skill article', () => {
  assert.match(lint(SKILL('- **For the CLI, version 0.13.0 or later**: The skill installs it.')), CONNECTION_HINT);
});

test('does not flag a product prerequisite in a skill article', () => {
  assert.doesNotMatch(lint(SKILL('- **Products in Adapty**: A currency grants credits through its products.')), CONNECTION_HINT);
});

test('does not flag a CLI bullet outside Before you start', () => {
  assert.doesNotMatch(lint(SKILL('- **Products**: Text.', '\n## Limits\n\n- **CLI only**: Text.\n')), CONNECTION_HINT);
});

test('does not flag a connection prerequisite in an article without the skill install snippet', () => {
  assert.doesNotMatch(lint(`Intro.\n\n## Before you start\n\n${CONNECTION}\n`), CONNECTION_HINT);
});

// Migration guides give the upgrade path only. The rule is scoped to
// `migration-to-*` files, so the same words elsewhere stay unflagged.
const lintAs = (name, mdx) => {
  const file = join(mkdtempSync(join(tmpdir(), 'lint-prose-')), name);
  writeFileSync(file, mdx);
  return execFileSync('node', ['scripts/lint-prose.mjs', '--full', file], { encoding: 'utf8' });
};
const STAY_HINT = /upgrade path only/;
const GUIDE = 'migration-to-capacitor-sdk-47.mdx';

test('flags an "if you need X, use Adapty SDK vN" sentence in a migration guide', () => {
  assert.match(lintAs(GUIDE, 'Capacitor 9 is required. If you need Capacitor 8, use Adapty SDK v4.6.\n'), STAY_HINT);
});

test('flags a "stay on" option in a migration guide', () => {
  assert.match(lintAs(GUIDE, '2. **Stay on Adapty SDK v4.6**: If upgrading is not feasible, continue using Adapty SDK v4.6.\n'), STAY_HINT);
});

test('does not flag upgrade steps in a migration guide', () => {
  assert.doesNotMatch(lintAs(GUIDE, '1. Update your project to Capacitor 9.\n2. Install Adapty SDK 4.7.\n'), STAY_HINT);
});

test('does not flag "stay on" outside a migration guide', () => {
  assert.doesNotMatch(lintAs('making-purchases.mdx', 'If you need promoted purchases on iOS 15, stay on SDK 3.x.\n'), STAY_HINT);
});
