#!/usr/bin/env node
// Prints what a docs session needs to know about the current branch before it edits:
// - commits by a docs code owner (.github/CODEOWNERS) to inspect for editorial decisions;
// - commits by other contributors, which may touch the same lines;
// - a stacked PR, whose base is another branch;
// - how far the branch is behind main, with the files changed on both sides.
// Other contributors' commits stay quiet for a code owner, who reviews them. Your own commits stay
// quiet on a branch that you started: much of that text can come from an agent.
// Uses the PR from `gh` when it can (base branch, commit authors and co-authors), and local git otherwise.
// Without a PR, GitHub matches each commit email to an account.
// With --pr, inspect the original commits even from another checkout or after a squash. For a merged
// PR, also list later code owner commits to the same articles: a review can land in a follow-up PR.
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
const prNumber = opt('--pr');
const onBaseBranch = !branch || ['main', 'develop', 'HEAD'].includes(branch);
if (!prNumber && onBaseBranch) process.exit(0);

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
const prArgs = prNumber ? [prNumber] : [];
const prJson = gh('pr', 'view', ...prArgs, '--json', 'author,baseRefName,commits,files,headRefName,mergeCommit,number,state');
const pr = prJson ? JSON.parse(prJson) : null;
if (prNumber && !pr) {
  console.log(`Branch check: could not read PR #${prNumber}. Verify its original commits before editing reviewed text.`);
  process.exit(0);
}
const isBotLogin = (login) => /\[bot\]$|^github-actions/.test(login);
const findOwnerCommits = (commits) => commits.filter((c) => c.canIdentifyOwners
  && c.logins.some((login) => owners.has(login) && !isBotLogin(login)));
// The GitHub login behind a commit email. A noreply address carries it. For any other address, ask
// GitHub about a pushed commit with that address. Without an answer, accept a name that is a code
// owner's login: a false match only adds a commit to read.
const loginByEmail = new Map();
function findLogin(email, name) {
  const noreply = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i)?.[1];
  if (noreply) return noreply.toLowerCase();
  if (!loginByEmail.has(email)) {
    const pushed = git('log', '--remotes=origin', '--fixed-strings', `--author=<${email}>`, '-1', '--format=%H');
    loginByEmail.set(email, pushed ? gh('api', `repos/{owner}/{repo}/commits/${pushed}`, '--jq', '.author.login // ""') : '');
  }
  const login = loginByEmail.get(email) || (owners.has(name.toLowerCase()) ? name : '');
  return login.toLowerCase();
}
// Commits from local git, merges excluded.
const readCommits = (range, ...paths) =>
  git('log', '--no-merges', '--format=%h%x09%ad%x09%an%x09%ae%x09%s', '--date=short', range, ...(paths.length ? ['--', ...paths] : []))
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [sha, date, name, email, subject] = l.split('\t');
      const login = findLogin(email, name);
      return { sha, date, logins: [login || name.toLowerCase()], names: [name], email: email.toLowerCase(),
        canIdentifyOwners: Boolean(login), subject };
    });
const line = (c, fullSha = false) =>
  `  ${fullSha ? c.sha : c.sha.slice(0, 9)} ${c.date} ${c.names.join(' + ')}: ${c.subject}`;
function ownerReport(commits, location, inspect, fullSha = false) {
  if (!commits.length) return [];
  const limit = 15;
  const lines = commits.slice(0, limit).map((c) => line(c, fullSha));
  if (commits.length > limit) lines.push(`  Showing ${limit} of ${commits.length} code owner commits.`);
  return [
    `Branch check: docs code owner contributions ${location}:`,
    ...lines,
    `  ${inspect}`,
    '  Verify who wrote or approved the passage before treating it as an editorial decision.',
    '  See section 0 of .claude/skills/editor/references/review-comments.md.',
  ];
}

const prCommits = (pr?.commits ?? []).map((c) => ({
  sha: c.oid,
  date: (c.authoredDate || '').slice(0, 10),
  logins: c.authors.map((a) => (a.login || '').toLowerCase()).filter(Boolean),
  names: c.authors.map((a) => a.name),
  canIdentifyOwners: true,
  subject: c.messageHeadline,
}));
if (prNumber && (pr.state === 'MERGED' || (!opt('--head') && pr.headRefName !== branch))) {
  const report = ownerReport(findOwnerCommits(prCommits), `in PR #${pr.number}`,
    "To read an original commit diff, run gh api 'repos/{owner}/{repo}/commits/<sha>' -H 'Accept: application/vnd.github.diff'",
    true);
  if (!report.length) report.push(`Branch check: no code owner commits in PR #${pr.number}.`);
  const articles = (pr.files ?? []).map((f) => f.path).filter((f) => /^src\/(content\/docs|components\/reusable)\//.test(f));
  const merged = pr.state === 'MERGED' && pr.mergeCommit?.oid;
  if (merged && articles.length) {
    if (git('merge-base', merged, 'origin/main') === merged) {
      report.push(...ownerReport(findOwnerCommits(readCommits(`${merged}..origin/main`, ...articles)),
        `on main to the same articles, after PR #${pr.number}`, 'Read each commit diff with git show <sha>.'));
    } else {
      report.push(`  Run git fetch to also see later commits to the articles of PR #${pr.number}.`);
    }
  }
  console.log(report.join('\n'));
  process.exit(0);
}
if (onBaseBranch || !git('rev-parse', '--verify', '--quiet', 'origin/main')) process.exit(0);

const me = (opt('--me') || gh('api', 'user', '--jq', '.login')).toLowerCase();
const iAmOwner = me && owners.has(me);

const baseRef = pr && pr.baseRefName && pr.baseRefName !== 'main' ? `origin/${pr.baseRefName}` : 'origin/main';
const stacked = baseRef !== 'origin/main' && !!git('rev-parse', '--verify', '--quiet', baseRef);
const forkFromBase = git('merge-base', head, stacked ? baseRef : 'origin/main');
const forkFromMain = git('merge-base', head, 'origin/main');
if (!forkFromMain) process.exit(0);

let commits;
if (pr) {
  // Only commits on this branch since it left its base, merges excluded.
  const mine = new Set(git('log', '--no-merges', '--format=%H', `${forkFromBase}..${head}`).split('\n'));
  commits = prCommits.filter((c) => mine.has(c.sha));
} else {
  commits = readCommits(`${forkFromBase}..${head}`);
}
const myEmail = git('config', 'user.email').toLowerCase();
// Your git email counts only when GitHub can't name you or the commit's author.
const isMe = (c) => (me && c.canIdentifyOwners ? c.logins.includes(me) : Boolean(c.email) && c.email === myEmail);
const isBot = (c) => c.logins.every(isBotLogin);
// Who started the branch: the PR's author or, without a PR, the author of its first commit.
const iStarted = pr ? (pr.author?.login || '').toLowerCase() === me : commits.length > 0 && isMe(commits.at(-1));
const ownerCommits = findOwnerCommits(commits).filter((c) => !(iStarted && isMe(c)));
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

const out = [];
if (!pr) out.push('Branch check: no PR found with gh, so the list of authors may miss co-authors.');
if (stacked) {
  out.push(`Branch check: this PR builds on ${baseRef.replace('origin/', '')}, not on main.`);
  if (behindBase) out.push(`  It is ${behindBase} commit(s) behind its base. Bring it up to date with ${baseRef} first.`);
}
if (behindRemote) out.push(`Branch check: origin/${branch} has ${behindRemote} commit(s) that this checkout lacks (as of the last fetch). Pull them before you edit.`);
out.push(...ownerReport(ownerCommits, 'on this branch', 'Read each commit diff (git show <sha>) before you change the lines it touched.'));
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
