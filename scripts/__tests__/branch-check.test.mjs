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

function check(t, { pr, branch = 'topic', commits = pr?.commits ?? [], localLog = '', me = 'reviewer', prNumber, accounts = {}, later = [] }) {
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

  const prLookup = ['pr', 'view', ...(prNumber ? [prNumber] : []), '--json', 'author,baseRefName,commits,files,headRefName,mergeCommit,number,state'];
  // Each account's email was pushed once, in a commit whose SHA is the email.
  const pushed = Object.fromEntries(Object.keys(accounts).map((email) =>
    [`log --remotes=origin --fixed-strings --author=<${email}> -1 --format=%H`, email]));
  const logins = Object.fromEntries(Object.entries(accounts).map(([email, login]) =>
    [`api repos/{owner}/{repo}/commits/${email} --jq .author.login // ""`, login]));
  const merged = pr?.mergeCommit?.oid;
  const articles = (pr?.files ?? []).map((f) => f.path).join(' ');
  const mocks = {
    git: {
      'rev-parse --abbrev-ref HEAD': branch,
      'rev-parse --verify --quiet origin/main': base,
      'merge-base HEAD origin/main': base,
      [`log --no-merges --format=%H ${base}..HEAD`]: commits.map((item) => item.oid).join('\n'),
      [`log --no-merges --format=%h%x09%ad%x09%an%x09%ae%x09%s --date=short ${base}..HEAD`]: localLog,
      [`merge-base ${merged} origin/main`]: merged ?? '',
      [`log --no-merges --format=%h%x09%ad%x09%an%x09%ae%x09%s --date=short ${merged}..origin/main -- ${articles}`]: later.join('\n'),
      ...pushed,
    },
    gh: {
      [prLookup.join(' ')]: pr ? JSON.stringify(pr) : '',
      ...logins,
    },
  };
  const prArgs = prNumber ? ['--pr', prNumber] : [];
  return execFileSync(process.execPath, [script, ...prArgs, '--me', me], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${cwd}:${dirname(process.execPath)}:${process.env.PATH}`, BRANCH_CHECK_MOCKS: JSON.stringify(mocks) },
  });
}

test('lists the commits of an owner who opened the PR when someone else runs the check', (t) => {
  const pr = { state: 'OPEN', baseRefName: 'main', author: owner, commits: [
    commit('a111111', 'Rewrite introduction', owner),
    commit('a222222', 'Tighten walkthrough', contributor, owner),
    commit('a333333', 'Generate sample prose', bot),
    commit('a444444', 'Generate a second draft', bot, contributor),
  ] };
  const [output] = check(t, { pr }).split('Branch check: other contributors');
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

test('hides your own commits on a PR that you opened, and shows them on a PR that someone else opened', (t) => {
  const commits = [commit('e111111', 'Draft the setup', contributor), commit('e222222', 'Reword the opener', owner)];
  const pr = { state: 'OPEN', baseRefName: 'main', commits };
  assert.doesNotMatch(check(t, { pr: { ...pr, author: owner }, me: owner.login }), /Reword the opener/);
  assert.match(check(t, { pr: { ...pr, author: contributor }, me: owner.login }), /Reword the opener/);
});

test('without a PR, GitHub matches a private email to its code owner', (t) => {
  const localLog = [
    'd111111\t2026-01-01\tA Pen Name\towner@example.com\tRewrite the setup',
    'd222222\t2026-01-01\tApp Developer\tdeveloper@example.com\tDraft the setup',
  ].join('\n');
  const accounts = { 'owner@example.com': owner.login, 'developer@example.com': contributor.login };
  const [ownerSection, others] = check(t, { localLog, accounts }).split('Branch check: other contributors');
  assert.match(ownerSection, /Rewrite the setup/);
  assert.doesNotMatch(ownerSection, /Draft the setup/);
  assert.match(others, /Draft the setup/);
  // You review a developer's branch: your commits show. On a branch you started, they don't.
  assert.match(check(t, { localLog, accounts, me: owner.login }), /Rewrite the setup/);
  assert.doesNotMatch(check(t, { localLog: localLog.split('\n')[0], accounts, me: owner.login }), /Rewrite the setup/);
});

test('without GitHub, a noreply address or a name that is an owner login still counts', (t) => {
  const output = check(t, { localLog: [
    'd111111\t2026-01-01\tDocs Owner\t31+docs-owner@users.noreply.github.com\tRewrite the setup',
    'd222222\t2026-01-01\tdocs-owner\towner@example.com\tTighten the steps',
    'd333333\t2026-01-01\tApp Developer\tdeveloper@example.com\tDraft the setup',
  ].join('\n') });
  const [ownerSection] = output.split('Branch check: other contributors');
  assert.match(ownerSection, /Rewrite the setup/);
  assert.match(ownerSection, /Tighten the steps/);
  assert.doesNotMatch(ownerSection, /Draft the setup/);
});

test('a merged PR lists the owner review that landed in a follow-up PR', (t) => {
  const pr = { state: 'MERGED', number: 45, baseRefName: 'main', author: contributor, mergeCommit: { oid: 'f'.repeat(40) },
    files: [{ path: 'src/content/docs/setup.mdx' }], commits: [commit('f111111', 'Draft the setup', contributor)] };
  const later = [
    'f222222\t2026-01-02\tDocs Owner\t31+docs-owner@users.noreply.github.com\tReview the setup (#46)',
    'f333333\t2026-01-02\tApp Developer\t32+app-developer@users.noreply.github.com\tFix a link (#47)',
  ];
  const output = check(t, { pr, prNumber: '45', later });
  assert.match(output, /no code owner commits in PR #45/);
  assert.match(output, /after PR #45/);
  assert.match(output, /Review the setup/);
  assert.doesNotMatch(output, /Fix a link|Draft the setup/);
  assert.match(check(t, { pr, prNumber: '45' }), /no code owner commits in PR #45/);
});
