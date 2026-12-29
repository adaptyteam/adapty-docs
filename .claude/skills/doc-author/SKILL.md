---
name: doc-author
description: Use when documentation needs to be planned and written end-to-end — from a Jira task, feature spec, or verbal description through to a polished draft. Not for review-only or planning-only tasks.
---

# Doc Author - Technical Writing Orchestrator

Manage the full lifecycle of a documentation task by coordinating specialized skills. Accept any input — a Jira task, feature spec, verbal description, or development task — and produce a reviewed, polished draft.

## Core Principle

This skill orchestrates other skills. It does NOT duplicate their logic. Each phase invokes the appropriate skill and passes its output to the next phase. When a skill produces output, trust it and build on it — don't redo its work.

## Input Acceptance

Accept any of these as a starting input:
- **Jira task description** (pasted or via MCP)
- **Feature spec or PRD**
- **Verbal description** ("We added X to Y")
- **Development task** ("We shipped PR #123 that adds...")
- **Diff or PR reference**
- **Vague request** ("Document the new onboarding feature")

If the input is too vague to determine what changed, who it affects, or where it lives in the product — ask clarifying questions before proceeding. Otherwise, move to Phase 1.

Read the whole source thread. Each point a developer raises, and each answer to the writer's questions, is a doc request unless the user says otherwise. List them in the plan, each with the article where it lands.

## Workflow

> **Rule:** Each phase invokes a sub-skill via the Skill tool. Never substitute your own knowledge for an invoked skill — trust the skill's output and build on it.

### Before Phase 1: build the docs map

Run `npm run mill:map`. The map is gitignored, so it is missing on a fresh clone and stale after a pull — and every phase below searches it through `context-mill`, where a missing map finds nothing and reads as "no article covers this". The sub-skills also build it when invoked on their own; building once here keeps every phase on the same map. Use `mill:map`, not `mill`: plain `mill` re-renders the roster blocks in the committed briefs and leaves unrelated diffs in the article PR.

### Phase 1: Plan — `writing-planner`

**REQUIRED SUB-SKILL:** Use the Skill tool to invoke `writing-planner`.

The writing-planner will:
1. Parse the input and extract what changed
2. Research affected articles and existing content — it does this zone-first through the `context-mill` skill, so don't pre-empt it with your own grep of the docs tree
3. Assess documentation scope (small / medium / large)
4. Interview the user for details it can't infer
5. Produce a documentation plan

**Your role in this phase:**
- Pass the user's input to writing-planner
- Let writing-planner drive the conversation — don't duplicate its questions
- When writing-planner produces a plan, present it to the user for approval

**Do NOT proceed to Phase 2 until the user explicitly approves the plan.**

After approval, ask the user: "Ready to start drafting, or do you want to adjust anything first?"

### Phase 2: Draft — `editor`

**REQUIRED SUB-SKILL:** Use the Skill tool to invoke `editor` in **write mode**.

Pass the approved plan as input. The editor will:
1. Research existing patterns in neighboring articles
2. Write content following STE rules, Astro/MDX conventions, and the approved plan
3. Self-review the draft against its checklist

**Your role in this phase:**
- Pass the approved plan from Phase 1 to the editor
- Skip the editor's own planning phases (Phases 1-3) since the writing-planner already produced the plan — go straight to writing (Phase 4) and self-review (Phase 5)
- If the draft requires code snippets, use the Skill tool to invoke `snippet-master`. See "Code snippets" below.
- Don't present the draft yet: go on to Phase 3.

### Phase 3: Product Review — `product-manager`

**If the editor ran the multi-role review in Phase 2**, skip the `product-manager` skill: the review's product manager role already ran it on the draft. Start only the `first-read` subagent (below), and apply its findings through its triage.

**Otherwise**, use the Skill tool to invoke `product-manager`. This is the case for a change smaller than a section.

The product-manager will evaluate:
1. Value clarity and positioning
2. Persona-based usage (developer, PM, marketer)
3. Technical accuracy of Adapty concepts
4. Onboarding effectiveness and adoption barriers
5. Mobile context awareness

**Your role in this phase:**
- Pass the written draft to the product-manager for review
- In the same message, start the `first-read` subagent (see that skill). Apply its findings through its triage, after the product-manager's content changes.
- Collect the product-manager's feedback
- Apply improvements that align with both the product-manager's feedback and the editor's style rules
- If the product-manager and editor rules conflict (e.g., product-manager wants more context but editor's STE rules say keep it concise), favor the product-manager for content decisions and the editor for style execution. In practice: include the information the product-manager recommends, but write it in STE-compliant style.
- Present the improved draft to the user

### Phase 4: Feedback — Iterate with the User

Present the draft and ask for feedback. The user may:
- **Approve** → Done. Before you commit, run the editor's newer-commits check again (Self-Review, step 11), and fix any fact whose source changed. Then commit or finalize as appropriate. Brief changes from Phase 4.5 go into their own commit at the same time — see that phase.
- **Request changes** → Apply changes and re-present. If changes are substantial (new sections, restructured content), re-run the product-manager review on the changed sections.
- **Disagree with a skill's recommendation** → See "Skill Evolution" below.

Repeat this phase until the user approves.

### Phase 4.5: Report back to the zone brief

Once the draft is approved, close the loop on the context the task started from. **REQUIRED SUB-SKILL:** invoke `context-mill` and follow **Mode 4 — Autolog**.

Whoever wrote this article has just been in the SDK repo, the backend module or the spec, and that is the cheapest moment there will ever be to test what the brief claims. Write the findings into the brief, then report the same **diff**: **what the brief said that turned out wrong** — lead with that, it is the highest-value output — what the source says that the brief doesn't, and what could not be verified.

Three rules the sub-skill states and that you must not soften: every finding goes into the brief dated and with its evidence named, and unconfirmed ones go in as unconfirmed rather than waiting for the owner's call; the `.claude/context-mill/` changes get their own commit, made when the article is committed, never before and never left behind; and never run `mill:reviewed`, because that is the owner saying "I read this and it is right", not a side effect of shipping an article.

Skip only if the whole task ran on the user's prose and no source was opened.

### Phase 4.6: The shipped-skill half

Run this only if the plan's `## Affected skills` section named something. If it said *None*, the
task is done — do not go looking for work in the other repository.

**Order is fixed, and Phase 4.5 must already be done.** Crossing repositories moves the session's
project settings, so the target repo's own `CLAUDE.md` loads — which is what makes the edit safe —
but the mill and the docs `CLAUDE.md` unload with it. Autolog first, cross second. Crossing back is
another move, not free.

1. Cross into the skills repository. Its location is the `path:` of `sdk-integration-skill` in
   `.claude/context-mill/sources.md`, with any `sources.local.md` override applied.
2. **Check the branch on arrival.** That repository is routinely mid-way through unrelated work.
   Branch from `main`; never write into whatever happens to be checked out.
3. Make the edit. Follow that repository's `CLAUDE.md` — it is long, it is the authority there, and
   its conventions (evidence bars, calibration, "do not write guidance for a trap the baseline
   already closed") are not optional.
4. **REQUIRED SUB-SKILL:** for anything beyond a one-line factual correction, use the Skill tool to
   invoke `superpowers:writing-skills`.
5. Run both gates before handing back: `node scripts/lint-symbols.mjs` and
   `node scripts/lint-links.mjs`. Exit 0, or report why not.
6. Report what changed in the skill, in the reply. **Do not write a handoff file** — the work
   happens in one session, and a file is another artefact to go stale.

### Phase 5: Skill Evolution (When Needed)

**This is about the docs skills that run this workflow — `writing-planner`, `editor`, `product-manager`, `context-mill` — not the shipped Adapty skills of Phase 4.6.**

If user feedback at any phase contradicts a skill's instructions, evaluate whether the feedback represents:

**A one-off preference** (don't update the skill):
- "In this specific article, keep the intro shorter"
- "Skip the PM review for this small update"
- "Use a different heading style here because of [specific context]"

**A reproducible pattern** (update the skill):
- "Stop flagging X as an issue — it's always fine in our docs"
- "Always include Y in the intro — not just sometimes"
- "The product-manager should also check for Z"
- Style corrections that apply broadly: "We never use 'utilize' — add it to the banned words"
- Product corrections: "That's not how access levels work — update the product knowledge"

**Before you call feedback a pattern**, run three tests, and tell the user the results:
1. Scope: the user's words make it general ("always", "never", "in all docs"), or the same correction came up in a second, unrelated task. One correction of one sentence is a one-off, however strong its wording. A decision about the current task is never a pattern.
2. Trigger: write the condition an agent can see when the rule fires (a word in one sense, a check that fails, a source that contradicts the text), and what stays fine. A rule that bans a word names the sense it bans and the senses it keeps; its replacement passes the checks on its own.
3. Replay: Do not test the rule on any example you used to write it. Find another past sentence with the same problem and a similar sentence that is already correct. The rule must fix the first and leave the second unchanged. If either test fails, revise the rule and try again. If you can’t find an independent example, say so.

Run the same tests before you save a correction to memory.

**When updating a skill:**
1. Tell the user what you're about to change and why
2. Read the current skill file using the Read tool (do NOT use `@` syntax)
3. Make a targeted edit — don't rewrite the whole skill
4. Show the user the change
5. If the change affects a reference file (e.g., `adapty-product-knowledge.md`), update that file instead of the main SKILL.md
6. For non-trivial skill changes (new sections, structural changes, behavior changes), use the Skill tool to invoke `superpowers:writing-skills` to guide the update properly

## Orchestration Rules

### Don't duplicate skill work
Each skill has deep expertise. Don't second-guess the writing-planner's scope assessment, the editor's STE compliance, or the product-manager's persona analysis. Trust their output and focus on stitching phases together.

### Keep the user in control
- Never auto-advance between phases, except from Phase 2 to Phase 3. Always pause for user confirmation at the other phase boundaries.
- After Phase 1 (plan approved): Ask what to start with.
- After Phase 3 (every review applied): Present the draft. The user reads it once, with the reviews' fixes in it.
- After Phase 4 (feedback applied): Check if the user is satisfied.

### Handle scope mismatches
If the writing-planner assesses a "small update" but the user's feedback keeps expanding scope, flag it: "This has grown beyond the original small update scope. Want me to re-plan as a medium update?" Re-invoke writing-planner if needed.

### Multi-article coordination
For tasks affecting multiple articles, the writing-planner will produce a multi-article plan with execution order. Follow that order. Draft each article separately through Phases 2-4, completing one before starting the next (unless the user prefers parallel drafting).

A drafting subagent gets the approved heading tree and keeps it. A section that won't fit one purpose comes back as a question, not as a merged heading.

### Code snippets
When the plan or draft calls for code snippets, use the Skill tool to invoke `snippet-master`. **REQUIRED SUB-SKILL:** `snippet-master` handles SDK code across all 7 platforms (iOS, Android, React Native, Flutter, Unity, Kotlin Multiplatform, Capacitor) — don't write snippets yourself. Present a draft with a new or changed code block only after `snippet-master` has compiled it, and name any block it couldn't compile.
