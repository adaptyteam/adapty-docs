import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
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

test('flags "text" as a countable noun, but not a text element', () => {
  assert.match(lint('Change a conditional text in the flow.\n'), /reads as a text message/);
  assert.doesNotMatch(lint('Select a text element, then change the text color.\n'), /reads as a text message/);
});

test('flags an identifier without its noun, but not a literal value', () => {
  assert.match(lint('Add the font in `customAssets`.\n'), /Give the identifier its noun/);
  assert.doesNotMatch(lint('Add the font in the `customAssets` parameter.\n'), /Give the identifier its noun/);
  assert.doesNotMatch(lint('Set the property to `true`.\n'), /Give the identifier its noun/);
});

test('flags a comparison that ends on a bare verb', () => {
  assert.match(lint('iOS apps load the file the same way as Android apps do.\n'), /shared fact for both sides/);
  assert.doesNotMatch(lint('iOS apps load the file from the same folder as Android apps.\n'), /shared fact for both sides/);
});

test('flags three "and"s in one sentence', () => {
  assert.match(lint('Add the key and the ID and the name and the URL.\n'), /Three "and"s/);
  assert.doesNotMatch(lint('Add the key and the ID. Then add the name and the URL.\n'), /Three "and"s/);
});

test('flags a vague quantity', () => {
  assert.match(lint('Adapty sends far more emails on the first day.\n'), /State the number/);
  assert.doesNotMatch(lint('Adapty sends up to 500 emails on the first day.\n'), /State the number/);
});

test('flags a thing that decides', () => {
  assert.match(lint('The audience decides which message each subscriber sees.\n'), /abstract entity takes no human action/);
  assert.doesNotMatch(lint('You decide which message each subscriber sees.\n'), /abstract entity takes no human action/);
});

test('flags a list item that describes one type by another', () => {
  assert.match(lint('- Like a default message, a realtime message can include a promo offer.\n'), /opening with "Like X,"/);
  assert.match(lint('Default messages show text. Like the default message, a realtime one can include an image.\n'), /opening with "Like X,"/);
  assert.doesNotMatch(lint('- A realtime message can include a promo offer, like a default message.\n'), /opening with "Like X,"/);
});

test('flags handing the work to the reader\'s developer', () => {
  assert.match(lint('Give the placement ID to your app developer.\n'), /hand the work to another person/);
  assert.match(lint('Ask your developers to call the method.\n'), /hand the work to another person/);
  assert.doesNotMatch(lint('Sign in to your developer account.\n'), /hand the work to another person/);
});

test('flags a rollout gate in prose and in an error table', () => {
  assert.match(lint('| `exports_not_enabled` | Exports are off for the app. |\n'), /rollout gate/);
  assert.match(lint('Wait until exports are on for your app.\n'), /rollout gate/);
  assert.doesNotMatch(lint('| `invalid_date` | The date is in the future. |\n'), /rollout gate/);
});

// Claude Code passes a PostToolUse hook's output to the agent only as this JSON. It drops plain text.
test('the edit hook sends its hits to the agent, and sends nothing for a clean edit', () => {
  const settings = JSON.parse(readFileSync('.claude/settings.json', 'utf8'));
  const { command } = settings.hooks.PostToolUse.flatMap((h) => h.hooks).find((h) => h.command.includes('lint-prose.mjs'));
  const dir = join(mkdtempSync(join(tmpdir(), 'lint-hook-')), 'src/content/docs');
  mkdirSync(dir, { recursive: true });
  const hook = (mdx) => {
    const file = join(dir, 'article.mdx');
    writeFileSync(file, mdx);
    return execFileSync('bash', ['-c', command], {
      encoding: 'utf8',
      input: JSON.stringify({ tool_input: { file_path: file } }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: process.cwd() },
    });
  };
  const { hookSpecificOutput } = JSON.parse(hook('This simply works.\n'));
  assert.equal(hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.match(hookSpecificOutput.additionalContext, /simply/);
  assert.equal(hook('Open the page.\n').trim(), '');
});
