#!/usr/bin/env node
// Prints what a docs session needs to know about the current branch before it edits:
// - review commits by a docs code owner (.github/CODEOWNERS): their cuts and rewrites are decisions;
// - commits by other contributors, which may touch the same lines;
// - a stacked PR, whose base is another branch;
// - how far the branch is behind main, with the files changed on both sides.
// A review commit is a code owner's commit on a PR that someone else opened, so it shows up for
// a code owner too: two owners review each other. Other contributors' commits stay quiet for a
// code owner, who reviews them.
// Uses the PR from `gh` when it can (base branch, commit authors and co-authors), and local git otherwise.
// Usage: node scripts/branch-check.mjs [--head <ref>] [--pr <number>] [--me <login>]
// Prints nothing when there is nothing to report. Always exits 0.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const run = (cmd, a, timeout = 4000) => {
  try {
    return execFileSync(cmd, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout }).trim();
  } catch {
    return '';
  }
};
const git = (...a) => run('git', a, 10000);
const gh = (...a) => run('gh', a);

const head = opt('--head') || 'HEAD';
const branch = opt('--head') || git('rev-parse', '--abbrev-ref', 'HEAD');
if (!branch || ['main', 'develop', 'HEAD'].includes(branch)) process.exit(0);
if (!git('rev-parse', '--verify', '--quiet', 'origin/main')) process.exit(0);

// Docs code owners: the last CODEOWNERS rule that matches an article path wins, as on GitHub.
const owners = (() => {
  const file = ['.github/CODEOWNERS', 'CODEOWNERS', 'docs/CODEOWNERS'].find((f) => existsSync(f));
  if (!file) return new Set();
  let found = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const [pattern, ...who] = line.replace(/#.*/, '').trim().split(/\s+/);
    if (!pattern || !who.length) continue;
    const p = pattern.replace(/^\//, '').replace(/\*\*?$/, '');
    if (pattern === '*' || 'src/content/docs/'.startsWith(p) || p.startsWith('src/content/docs')) {
      found = who.filter((w) => w.startsWith('@')).map((w) => w.slice(1).toLowerCase());
    }
  }
  return new Set(found);
})();

// The PR of this branch, if gh can see it: base branch and commit authors, co-authors included.
const prArgs = opt('--pr') ? [opt('--pr')] : [];
const prJson = gh('pr', 'view', ...prArgs, '--json', 'author,baseRefName,commits');
const pr = prJson ? JSON.parse(prJson) : null;
const me = (opt('--me') || gh('api', 'user', '--jq', '.login')).toLowerCase();
const iAmOwner = me && owners.has(me);
const author = ((pr && pr.author && pr.author.login) || '').toLowerCase();

const baseRef = pr && pr.baseRefName && pr.baseRefName !== 'main' ? `origin/${pr.baseRefName}` : 'origin/main';
const stacked = baseRef !== 'origin/main' && !!git('rev-parse', '--verify', '--quiet', baseRef);
const forkFromBase = git('merge-base', head, stacked ? baseRef : 'origin/main');
const forkFromMain = git('merge-base', head, 'origin/main');
if (!forkFromMain) process.exit(0);

// Commits on this branch since it left its base, merges excluded.
const mine = new Set(git('log', '--no-merges', '--format=%h', `${forkFromBase}..${head}`).split('\n').filter(Boolean));
let commits;
if (pr) {
  commits = pr.commits
    .map((c) => ({
      sha: c.oid.slice(0, 9),
      date: (c.authoredDate || '').slice(0, 10),
      logins: c.authors.map((a) => (a.login || '').toLowerCase()).filter(Boolean),
      names: c.authors.map((a) => a.name),
      subject: c.messageHeadline,
    }))
    .filter((c) => [...mine].some((s) => s.startsWith(c.sha) || c.sha.startsWith(s)));
} else {
  // No PR or no gh: read authors from git. A GitHub noreply address carries the login.
  commits = git('log', '--no-merges', '--format=%h%x09%ad%x09%an%x09%ae%x09%s', '--date=short', `${forkFromBase}..${head}`)
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [sha, date, name, email, subject] = l.split('\t');
      const login = (email.match(/^\d+\+([^@]+)@users\.noreply\.github\.com$/) || [])[1] || name;
      return { sha, date, logins: [login.toLowerCase()], names: [name], email: email.toLowerCase(), subject };
    });
}
const myEmail = git('config', 'user.email').toLowerCase();
const isMe = (c) => (me && c.logins.includes(me)) || (c.email && c.email === myEmail);
const isBot = (c) => c.logins.every((l) => /\[bot\]$|^github-actions/.test(l));
// The PR author's own commits are a draft, even when the author is a code owner.
const ownerCommits = commits.filter((c) => !isMe(c) && c.logins.some((l) => owners.has(l) && l !== me && l !== author));
const otherCommits = commits.filter((c) => !isMe(c) && !isBot(c) && !ownerCommits.includes(c));

const DOCS = /^(src\/content\/docs|src\/components\/reusable|src\/data\/sidebars|\.claude\/|CLAUDE\.md$)/;
const behindMain = Number(git('rev-list', '--count', `${head}..origin/main`)) || 0;
const behindBase = stacked ? Number(git('rev-list', '--count', `${head}..${baseRef}`)) || 0 : 0;
const behindRemote = Number(git('rev-list', '--count', `${head}..origin/${branch}`)) || 0;
const onBranch = new Set(git('diff', '--name-only', `${forkFromMain}..${head}`).split('\n').filter((f) => DOCS.test(f)));
const onMain = git('diff', '--name-only', `${forkFromMain}..origin/main`).split('\n').filter((f) => DOCS.test(f));
const both = onMain.filter((f) => onBranch.has(f));
const toolsOnMain = onMain.filter((f) => /^\.claude\/(skills|context-mill)\//.test(f) || f === 'CLAUDE.md');
const forkDate = git('log', '-1', '--format=%ad', '--date=short', forkFromMain);

const line = (c) => `  ${c.sha} ${c.date} ${c.names.join(' + ')}: ${c.subject}`;
const out = [];
if (!pr) out.push('Branch check: no PR found with gh, so commit authors come from git and may miss co-authors.');
if (stacked) {
  out.push(`Branch check: this PR builds on ${baseRef.replace('origin/', '')}, not on main.`);
  if (behindBase) out.push(`  It is ${behindBase} commit(s) behind its base. Bring it up to date with ${baseRef} first.`);
}
if (behindRemote) out.push(`Branch check: origin/${branch} has ${behindRemote} commit(s) that this checkout lacks (as of the last fetch). Pull them before you edit.`);
if (ownerCommits.length) {
  out.push('Branch check: a docs code owner committed to this branch:');
  ownerCommits.slice(0, 15).forEach((c) => out.push(line(c)));
  out.push(
    '  Read them (git show <sha>) before you change the lines they touched. Their cuts and rewrites are decisions:',
    '  see section 0 of .claude/skills/editor/references/review-comments.md.',
  );
}
if (!iAmOwner && otherCommits.length) {
  out.push('Branch check: other contributors committed to this branch:');
  otherCommits.slice(0, 15).forEach((c) => out.push(line(c)));
  out.push('  Read them before you change the same lines.');
}
if (behindMain > 0 && (both.length || toolsOnMain.length)) {
  out.push(`Branch check: this branch forked from main on ${forkDate} and is ${behindMain} commit(s) behind origin/main (as of the last fetch).`);
  if (both.length) {
    out.push('  Files changed on both this branch and main since then:');
    both.slice(0, 20).forEach((f) => out.push(`  ${f}`));
    if (both.length > 20) out.push(`  … and ${both.length - 20} more`);
  }
  if (toolsOnMain.length) out.push(`  Skills or zone briefs changed on main since then: ${toolsOnMain.length} file(s).`);
  out.push(
    '  Bring the branch up to date with origin/main before you plan or edit. A branch behind main carries',
    '  older skills, older zone briefs, and an older docs map.',
  );
}
if (out.length && !(out.length === 1 && !pr)) console.log(out.join('\n'));
