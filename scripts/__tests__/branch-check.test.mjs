import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../branch-check.mjs', import.meta.url));
const owner = { login: 'docs-owner', name: 'Docs Owner' };
const contributor = { login: 'app-developer', name: 'App Developer' };
const bot = { login: 'draft-service[bot]', name: 'Draft Service' };
const base = '0000000000000000000000000000000000000000';

function commit(id, messageHeadline, ...authors) {
  return { oid: id.padEnd(40, '0'), authoredDate: '2026-01-01', messageHeadline, authors };
}

function check(t, { pr, branch = 'topic', commits = pr?.commits ?? [], localLog = '', me = 'reviewer', prNumber }) {
  const cwd = mkdtempSync(join(tmpdir(), 'docs-branch-check-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, '.github'));
  writeFileSync(join(cwd, '.github', 'CODEOWNERS'), '* @docs-owner @draft-service[bot]\n');

  const mock = `#!/usr/bin/env node
const bin = require('node:path').basename(process.argv[1]);
const key = process.argv.slice(2).join(' ');
const value = JSON.parse(process.env.BRANCH_CHECK_MOCKS)[bin][key];
if (value !== undefined) process.stdout.write(value);
`;
  for (const command of ['git', 'gh']) writeFileSync(join(cwd, command), mock, { mode: 0o755 });

  const prLookup = ['pr', 'view', ...(prNumber ? [prNumber] : []), '--json', 'baseRefName,commits,headRefName,number,state'];
  const mocks = {
    git: {
      'rev-parse --abbrev-ref HEAD': branch,
      'rev-parse --verify --quiet origin/main': base,
      'merge-base HEAD origin/main': base,
      [`log --no-merges --format=%H ${base}..HEAD`]: commits.map((item) => item.oid).join('\n'),
      [`log --no-merges --format=%h%x09%ad%x09%an%x09%ae%x09%s --date=short ${base}..HEAD`]: localLog,
    },
    gh: {
      [prLookup.join(' ')]: pr ? JSON.stringify(pr) : '',
    },
  };
  const prArgs = prNumber ? ['--pr', prNumber] : [];
  return execFileSync(process.execPath, [script, ...prArgs, '--me', me], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${cwd}:${dirname(process.execPath)}:${process.env.PATH}`, BRANCH_CHECK_MOCKS: JSON.stringify(mocks) },
  });
}

test('lists docs-owner commits even when the owner opened the PR and is running the check', (t) => {
  const pr = { state: 'OPEN', baseRefName: 'main', author: owner, commits: [
    commit('a111111', 'Rewrite introduction', owner),
    commit('a222222', 'Tighten walkthrough', contributor, owner),
    commit('a333333', 'Generate sample prose', bot),
    commit('a444444', 'Generate a second draft', bot, contributor),
  ] };
  const output = check(t, { pr, me: owner.login });
  assert.match(output, /docs code owner/i);
  assert.match(output, /a111111\w* .*Rewrite introduction/);
  assert.match(output, /a222222\w* .*Tighten walkthrough/);
  assert.match(output, /passage/i);
  assert.doesNotMatch(output, /Generate sample prose|Generate a second draft/);
});

test('keeps developer contributions separate and ignores PR commits absent from the branch', (t) => {
  const developerDraft = commit('b111111', 'Draft the setup', contributor);
  const ownerReview = commit('b222222', 'Clarify prerequisites', owner);
  const differentBranch = commit('b333333', 'Edit unrelated prose', owner);
  const pr = { state: 'OPEN', baseRefName: 'main', author: contributor,
    commits: [developerDraft, ownerReview, differentBranch] };
  const output = check(t, { pr, commits: [developerDraft, ownerReview] });
  const [ownerSection, contributorSection] = output.split('Branch check: other contributors');
  assert.match(ownerSection, /Clarify prerequisites/);
  assert.doesNotMatch(ownerSection, /Draft the setup|Edit unrelated prose/);
  assert.match(contributorSection, /Draft the setup/);
});

test('uses original commit history for an explicit merged PR after a squash merge', (t) => {
  const pr = { state: 'MERGED', number: 42, baseRefName: 'main', author: contributor,
    commits: [commit('c111111', 'Correct the setup explanation', owner)] };
  const output = check(t, { pr, branch: 'main', commits: [], prNumber: '42' });
  assert.match(output, /PR #42/);
  assert.match(output, /c1111110{33} .*Correct the setup explanation/);
  assert.match(output, /gh api 'repos\/\{owner\}\/\{repo\}\/commits\/<sha>' -H 'Accept: application\/vnd\.github\.diff'/);
});

test('reports when the owner contribution list exceeds its display limit', (t) => {
  const commits = Array.from({ length: 16 }, (_, index) =>
    commit(index.toString(16).padStart(7, '0'), `Editorial change ${index + 1}`, owner));
  const pr = { state: 'OPEN', baseRefName: 'main', commits };
  const output = check(t, { pr });
  assert.match(output, /Editorial change 15/);
  assert.doesNotMatch(output, /Editorial change 16/);
  assert.match(output, /Showing 15 of 16 code owner commits/);
});

test('finds owner revisions when reviewing an open PR from a different checkout', (t) => {
  const pr = { state: 'OPEN', number: 43, baseRefName: 'main', headRefName: 'new-guide',
    commits: [commit('c222222', 'Separate the two procedures', owner)] };
  for (const branch of ['main', 'unrelated']) {
    const output = check(t, { pr, branch, commits: [], prNumber: '43' });
    assert.match(output, /PR #43/);
    assert.match(output, /Separate the two procedures/);
  }
});

test('an unavailable explicit PR cannot borrow the local branch history', (t) => {
  const output = check(t, { prNumber: '44',
    localLog: 'd333333\t2026-01-01\tDocs Owner\tdocs-owner@users.noreply.github.com\tUnrelated draft' });
  assert.match(output, /PR #44/);
  assert.doesNotMatch(output, /Unrelated draft/);
});

test('uses local Git attribution for the current user when gh has no PR', (t) => {
  const output = check(t, { me: owner.login, localLog: [
    'd111111\t2026-01-01\tDocs Owner\t31+docs-owner@users.noreply.github.com\tRewrite the setup',
    'd222222\t2026-01-01\tdocs-owner\tdeveloper@example.com\tDraft from a matching display name',
  ].join('\n') });
  assert.match(output, /Rewrite the setup/);
  assert.doesNotMatch(output, /Draft from a matching display name/);
});
