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
