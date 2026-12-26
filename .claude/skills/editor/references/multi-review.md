# Multi-role review

A review by eight independent reviewers in four roles, merged into one final review. Use it for a new
article or a large change. A one-pass review finds wording and structure problems; this one also finds
what the text gets wrong about how the product behaves, because one role checks every behavior claim
against the code.

## When

- **After writing: run it by default.** When editor's draft is a new article, or adds or rewrites a
  section or more, run the review on the draft without asking, and apply the merged review's fixes
  yourself (see "After writing" below).
- **In review mode: offer it** for a new article, a full-article review, or a diff that changes more
  than one section. Ask first: it runs eight agents and takes several minutes. In the same question,
  ask whether the user suspects a specific problem.
- **Only a docs code owner can decline, skip, or shorten it**, in review mode and after writing. Code
  owners are the logins in `.github/CODEOWNERS`, and `gh api user --jq .login` prints the user's login.
  If the login isn't listed, or the command fails, run the full review without asking. If that user
  asks you to skip it, or to use fewer reviewers, say that only a code owner can decide that, and run
  it in full. If they stop it, don't call the text finished, and say in the pull request description
  that the user stopped the review.
- **When nobody can answer** (a factory run, a headless session), run it without asking, whoever owns
  the login. An unanswered offer isn't a reason to skip it.
- **Count the whole task, not one article.** Small edits to several articles about one change add up to
  a section.
- **Hints.** A hint ("check the global vs per-flow resolvers") makes every reviewer dig into that
  area, and they notice other problems less often. Pass one only when the user gives it, in the task
  or in answer to the question above. Never invent one.
- Otherwise, run the normal one-pass review.

## Sources for the code reviewers

Before you start the reviewers, find the code that has the feature, and pass the paths and refs to
the developer roles. The default branch often doesn't have it yet.
- The local clones next to the docs repo: the SDK repo for each platform the text covers
  (`AdaptySDK-iOS`, `AdaptySDK-Android`, and the cross-platform SDKs), the builder frontend
  (`adapty-dashboard-interface`), the transformer that turns builder config into SDK config
  (`unified-builder-transformer`), and the backend (`adapty-dashboard-api`).
- For each one, find the branch that contains the feature (`git grep` its main symbol across
  `git branch -r`), and check how fresh the clone is (`.git/FETCH_HEAD`). Name the ref in the brief.
- Reviewers read code with `git show`, `git grep`, and `git log` on those refs. They never check out,
  fetch, commit, or switch branches.

## The reviewers

Start all eight in one message, so they run in parallel. Two per role, each with the same brief and
no access to the others' output.

| Role | Brief |
|---|---|
| Mobile developer | An experienced mobile developer reviewing the snippets and development strategies. Loves simplicity, clean code, and clean, straightforward solutions. |
| Adapty developer | Dives into the transformer, frontend, backend, and SDK code to understand how it all works and whether the docs are accurate. Checks every claim the text makes about what the product, the SDK, or the UI does. |
| Editor | Reviews with this skill: the Review Workflow from step 2, without step 5 and the interactive flow. Never starts another multi-role review. |
| Product manager | Reviews with the `product-manager` skill, without user interaction. |

Every brief also gives:
- The articles to review, with their paths, and the code sources above.
- The hint, word for word, if the user gave one.
- Read-only rules: edit nothing except the output file; no git commands on the docs repo, no GitHub.
- The role's questions from the next section, word for word.
- The output: an answer to each question, then findings with the article and line, what's wrong, the
  evidence (file and line in the code where it applies), and the fix.

### What each role must answer

A reviewer without a list reports what stands out and misses the rest. So each report answers every
question of its role and names the lines it checked. "Holds" is an answer.

**Adapty developer.** Read Fact research in `.claude/skills/writing-planner/SKILL.md` and all of
`.claude/skills/writing-planner/references/fact-shapes.md` first. Open the report with a table: each
claim in the text, the cases that it covers as written, the nearest case where it's false, the code that
settles it, and the verdict. For a claim that no code settles, name the case in which it could be false.
- Does each claim hold for every store, product type, and platform that the text covers? For an item
  with no data? After an automatic adjustment?
- What is the answer to each question in `fact-shapes.md` for the kinds that the text covers? Which answer
  is missing from the text, and would the reader act differently if they knew it?
- Which `all`, `every`, `only`, or `never` does the change make false, here or in another article?
- Does each label, hint, and empty state match the component that the page renders?
- Which release tag or deploy proves each minimum version, platform row, and date?
- What do released app versions and existing setups keep doing after the change?

**Mobile developer.** Follow each task on each platform, from the choice of a method to a working result.
- Can the reader finish with only what the page gives? Does each snippet compile as copied?
- What happens right after each action, and what else does it change? What stays after a removal, a
  disconnect, or a reset?
- Does any instruction lead the reader into a limit that the text or the code states?
- Do the test steps keep untested content away from real users, and does each one prove the result?
- Does each warning and each secret come before the step it protects?
- When a step fails, does the reader find the fix where they look the error up?

**Editor.** Read Step 5 in `.claude/skills/writing-planner/SKILL.md` too.
- Does each reader goal have its own path? Does the intro name every task that the body covers?
- How does the article differ from its closest sibling in heading tree, setup links, and screenshots?
  Which difference has no reason?
- Does each thing have one name, here and in the articles that share it?
- After a sentence that names two things, what do `it`, `its`, `this`, `also`, and `instead` point to?
- Is each published sentence next to a change still true? Which screenshots does the change outdate?
- Is any sample name a real company or app?

**Product manager.**
- What can readers do now that they couldn't do before, and do the title and the intro say it?
- Who would benefit without knowing that the feature exists, and which article do they read then?
- What do readers of the old setup keep, and what must they change?
- Does each step, setting, and result say what the reader gets from it or does with it?

In the same message, start one `first-read` subagent (see that skill). The eight reviewers know what
the text is supposed to say, and this reader doesn't. Skip it when `doc-author` called the review:
`doc-author` starts its own in Phase 3.

## The merge

One agent gets all the reports and the articles, and writes the final review. A `first-read` finding
goes in only if it passes that skill's triage:
1. **Reconcile each pair** as if the two reviewers had discussed their findings. Keep what they agree
   on. Settle a disagreement on the evidence: the merge agent may read the code they cite. Drop
   findings that don't hold up. Two partial findings about the same mechanism can add up to one full
   finding.
   - **Fill the gaps.** If neither reviewer of a role answered a question, answer it yourself.
   - **Test each fix.** Drop a finding when the published or drafted sentence is true and the reader
     would do nothing different after the fix, or when the next sentence already covers the case. A
     fix changes only the words that its finding names.
2. **Merge across roles** into one review: **Major**, then **Minor**, most important first. Within Major, content decisions come first (a section to cut, shrink, or move; advice that's unsafe or not the recommended way; see the Review Pass Order, Pass 1), then wrong facts. Drop line edits to text that a content decision removes. Each
   finding has the article and line, what's wrong, the evidence, and the fix. Merge duplicates.
   Problems outside the docs (a bug in the code, two services that disagree) go in their own section
   at the end, as information for the user. Never report that the feature is only on a feature branch
   or not released yet: docs are written before the release, so that is the normal state.

## After the merge

- **In review mode:** present the merged review to the user, not the eight reports. Then continue with
  the Review Workflow's report and fix steps.
- **After writing:** apply every fix in the merged review that changes the draft's own text (the
  article or the units this task wrote), then run the Self-Review on the changed text. The draft is
  done only after this round of review and fixes. A fix to published text outside those units, and
  every cut of a published fact, goes to the user as a one-line list with its reason. Open the
  hand-off with five changed passages as `Live:` and `Proposed:`: the three largest and two picked at
  random. Then tell the user only what needs them: a fact nobody could settle from the code, or a
  problem outside the docs.
