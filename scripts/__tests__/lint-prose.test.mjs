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
