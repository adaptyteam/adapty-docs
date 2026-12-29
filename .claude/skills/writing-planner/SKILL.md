---
name: writing-planner
description: Use when planning documentation before writing — for new articles, updates to existing docs, or structural changes. Also use when reviewing the structure of an existing article without writing it yet.
---

# Writing Planner - Documentation Planning Through Deep Interviewing

Plan documentation changes by interviewing the user as both an experienced docs writer and a product-aware stakeholder. Produce plans scaled to the actual documentation effort — not the feature effort.

## Core Principles

### Feature size ≠ Documentation size

A complex feature may need a single new paragraph. A small UI change may require restructuring an entire article. Always assess documentation scope independently from feature scope.

Before planning, determine:
- How much of the existing article is affected?
- Does the change fit naturally into the current structure, or does the structure need adjustment?
- Is this additive (new content) or transformative (restructuring)?

### Readers don't read linearly

Most readers will either:
- Read the intro and the first section, then leave
- Jump directly to the section they need via TOC or search

This fundamentally shapes how to structure documentation:
- **The intro must stand alone.** A reader who reads only the intro should understand what this article covers and whether it's relevant to them.
- **Every H2 section must be self-contained.** A reader jumping to "Configure competitors" shouldn't need to have read "Configure products" first, unless there's an explicit prerequisite stated at the top of the section.
- **Don't bury critical information.** If something applies to the entire workflow (a prerequisite, a limitation, a gotcha), put it in the intro or in a dedicated "Before you begin" section — not inside step 4 of 7. Likewise, put a fact that concerns one step under that step, not in **Before you start**: a name the code uses, a setup item, or a requirement. When a prerequisite has to come before its step, say in the same sentence what it's for.
- **Headings are the article's API.** Readers scan headings to decide what to read. Each heading must clearly signal what that section covers. Vague headings ("Additional options", "Other settings") force the reader to read the section to understand it.
- **Front-load value in each section.** The first sentence of each section should tell the reader what they'll get from reading it. Don't start with background — start with the outcome.

### Think like a product person

When analyzing a feature for documentation, think from the perspective of mobile developers, PMs, and marketers — the people who will actually read this:
- **Developer**: "What do I need to configure? What code do I write? What can go wrong?"
- **PM**: "What does this feature do for my metrics? Do I need to coordinate with the dev team?"
- **Marketer**: "How does this affect campaigns? Can I set this up without a developer?"

Use this product thinking to answer obvious product questions yourself (user goals, problems solved, primary audience) instead of asking the user. Only ask what you genuinely cannot figure out from the feature description and existing docs.

## Mode Detection

**Planning mode** (default): The user describes a feature, change, or task and needs a documentation plan.
→ Follow the Planning Workflow below.

**Structure review mode**: The user asks to review the structure of an existing article.
→ Skip to the Structure Review section below.

If the mode is ambiguous, ask the user to clarify.

**Not this skill when**: The user needs content written or reviewed (use `editor`), or needs the full end-to-end documentation workflow (use `doc-author`).

## Planning Workflow

### Step 1: Accept and Parse the Input

The user may provide:
- **Jira task description** (pasted text, or task code if Atlassian MCP is available): Extract feature details, acceptance criteria, and UI changes
- **Brief verbal request**: "We're adding a country selector to autopilot"
- **Feature spec or PRD**: Extract scope, user-facing changes, and edge cases
- **A diff or PR**: Extract what code changed and infer documentation impact

The user may or may not specify which article to update. Often they won't — the skill must figure it out.

From any input, extract:
1. **What changed**: The feature, UI element, or behavior being added/modified
2. **Where it lives**: Which part of the product (Dashboard, SDK, API)
3. **Who it affects**: Which users interact with this change
4. **What's new vs changed**: Entirely new capability, or modification of existing one?

If any of these are unclear from the input, ask — don't assume.

### Step 2: Research and Analyze

Before asking the user anything, do your own homework — both documentation research and product analysis.

**Article discovery** (when the user doesn't specify which article to update):

**Start with the context mill, not with a search.** Invoke the `context-mill` skill's lookup mode: pick the one or two zones the task lands in, read those zone briefs whole, then use the roster to reach the articles. A brief carries what no search can — which article owns a topic, how tickets phrase it (`Ticket language`), what else moves when this moves (`Ripple rules`), and where the area's boundary against a neighbouring zone falls. Do this before grepping anything; grep is the fallback for what the brief cannot settle, not the opening move.

**Then use the sidebar files** (`src/data/sidebars/*.json`) for the two things they alone answer — placement and neighbours, not discovery:

- **Use hierarchy for priority**: Articles higher in the sidebar are more general/important. Deeply nested articles are more specific/niche. When multiple articles match, prioritize those higher in the sidebar hierarchy — they're more likely to be overview/root pages that many readers land on.
- **Identify neighbors**: The sidebar shows which articles are siblings. Neighboring articles in the same category often need coordinated updates.
- **Confirm which navigation a new article belongs in**: `tutorial.json` for Dashboard and general configuration; `ios.json`, `android.json`, `react-native.json`, `flutter.json`, `unity.json`, `capacitor.json`, `kmp.json` per SDK platform; `api.json` for the API reference. A developer reference goes into the SDK sidebars, even when it applies to several SDKs. When its facts differ per OS, write one article per OS.

Remember a folder is not a platform and a filename is not a topic — some `version-3.0/*` files are iOS-only, and filenames are frozen for SEO while content moves on. The zone roster, not the path, tells you what an article is.

If the zone brief and roster still leave candidates open, search the map:

0. **Build the map first**: run `npm run mill:map`. The map is gitignored, so it is absent on a fresh clone and stale after any pull — and a grep on a missing file returns nothing, which reads as "no article covers this".

1. **Search by feature keywords**: Grep for the feature name, UI element names, and related terms across `.claude/context-mill/docs-map.jsonl` (`title`, `headings`, `symbols`, `links`), falling back to the relevant docs if the map misses
2. **Search by product area**: If the task mentions "autopilot," search for all articles containing "autopilot." If it mentions "A/B tests," find every article that covers A/B test configuration, results, or related workflows.
3. **Think about ripple effects**: A feature change may affect more than the obvious article. Ask yourself:
   - Does this feature appear in a **getting started** or **quickstart** guide?
   - Is this feature mentioned in an **overview** or **how it works** article?
   - Do any **SDK integration guides** reference this feature's configuration?
   - Is this feature part of a **step-by-step workflow** that spans multiple articles?
   - Which recipes rely on the old behavior? Search for the task, the steps readers used to follow, and the code they used to write. A recipe may never name the feature. Check the instructions, code, screenshots, and shared snippets against the release. For each affected recipe, record what needs to change. If the fix belongs in a shared snippet, update it once and check every recipe that uses it.
   - Are there **cross-references** in other articles that mention the old behavior?
   - Does the change remove a limit or add a capability? Then search the docs in plain words for workarounds of the old limit (app code that did what the product now does), for sentences that deny the new capability, and for lists of the old set. Run this search even when the zone brief has Ripple rules: a brief lists only the landing points that someone already found. Record it under **Ripple search** in the plan, and add each new landing point to the brief. Run the same search for a new default or state on an existing object (a switch that's off on new or automatic objects), for a condition the change relaxes for one feature (every other feature that used it keeps its requirement), and for a fact the draft itself corrects. A change to an SDK article family is checked by count: a hit for each platform, or a reason.
   - **Feature discovery.** For each new or improved capability, ask who would benefit without knowing it exists. What are they trying to do? Where do they choose a method, do the work manually, run into a limit, or decide what to do next?
     Find the guides, recipes, and troubleshooting articles they use at those points. Check these articles even if every sentence is still correct and the release adds no new page or section. For each place where the feature would help, name the reader’s task and the specific benefit. If the reader has to do something with the result, name that action ("import the file into your ledger"), never "use the file". Skip a mention if it gives the reader no useful choice or next step.
   - Does the change remove content from one place and put it somewhere else? Then each page where readers used to find the content gets a pointer to its new place.
4. **Rank by impact**: Not every mention needs updating. Classify each affected article:
   - **Primary**: The article that teaches a task. A guide can own the choice of method while each SDK article owns its implementation and test. Follow each proposed link and plan any missing steps at the destination.
   - **Secondary**: Articles that mention or reference this feature — may need a sentence updated, a link added, or a note adjusted
   - **No change needed**: Articles that mention the broader area but aren't affected by this specific change
5. **Verify content fit per article**: When planning shared content (reusable components, callouts, or identical text) across multiple articles, don't assume that matching a structural pattern means the content applies. Read what each article actually does and verify the shared content is relevant there. For example, a note about user ID timing is irrelevant in an article that only passes device IDs.

**Then check open PRs for the same articles.** Docs often wait in an open PR until the feature ships, and that PR can name a different ticket than yours. For each affected article, list the open PRs that change it:

```bash
gh pr list --state open --json number,title,author,headRefName,files --jq '.[] | select(any(.files[]; .path | endswith("/<article>.mdx"))) | "#\(.number) \(.title) by \(.author.login) (\(.headRefName))"'
```

When an open PR already covers the feature, don't draft it again. Read the PR, and plan only what it lacks or what the code changed after its last commit. Those changes go into that PR's branch as commits, with a PR comment that says what you added and why. The session hook checked your branch, not this one: after you check it out, run `npm run branch-check` there. Leave the merge to the PR's author.

**Documentation research** (for each affected article):
1. **Read the full article**: Understand the current structure, tone, depth, and heading patterns
2. **Read neighboring articles**: Understand how this article fits in its sidebar section
3. **Check for related content**: Identify cross-references and linking opportunities

**Product analysis** (figure this out yourself — don't ask the user):
1. **User goal**: From the feature description and existing docs, determine what problem this feature solves and who benefits. A country selector in competitor analysis helps users filter competitive data by market — you can infer this.
2. **Primary audience**: From the article's location (Dashboard guide? SDK guide? API reference?), determine whether the reader is a developer, PM, marketer, or mixed.
3. **User workflow**: From the existing article's step sequence, determine where this feature fits in the user's workflow. Does the user encounter this during initial setup, daily use, or occasional configuration?
4. **Feature importance**: Is this a core part of the workflow that every reader needs, or an optional setting that most users skip? This determines prominence in the structure.
5. **What's new, and when readers need it**: State in one line what readers can do now that they couldn't before ("before: X; now: Y"), and the moment they need it (for example, data that arrives after the flow opens). Test the title, the description, the sidebar label, and the intro against that line. A title that names something readers could always do hides the feature.
6. **Existing readers**: When the change extends or replaces something the docs already teach, name what readers of the old setup keep and what they must change (code, a setting, a parameter), and plan where the docs tell them. Advice to update an SDK says when the update needs code changes, and links the migration guides.
7. **One name per entity**: List the entities the article relates (a version, a variable, a comparison, a result), and give each one name. Search the docs for an existing term first, and check that the name doesn't already mean something else there. Editor Self-Review step 4a checks the draft against this list.

**Fact research** (every claim the content will make about what Adapty, the SDK, or the UI does):
1. **Write each fact with its source.** Keep a facts list in the form that `references/fact-shapes.md` gives: the fact, what it holds for, what happens otherwise, and the file and line, doc, or test that settles it. For a fact from code, also record the repo, the branch, and the commit you read. A UI label is a code fact too: a later commit on the same branch can rename it. A claim with no source is a gap, not a fact. Settle it from the code you can read (frontend, backend, SDK), then from the vendor's public docs. Ask the user or the team only what code can't answer, such as a product decision, and name the repos you searched in the question. The facts list holds evidence, and the text holds what the reader sees or does. A string constant, a toast, a placeholder, or a code comment proves what the screen shows: record it as a `see` fact (Step 5). It doesn't prove behavior: a help text, a tooltip, a spec, an API description, or a backend model that says what happens or what a screen shows is a claim to check against the code that decides it. A claim about a screen needs the frontend file of each screen that shows it (each entity type, a list, a dialog). A backend feature with no frontend gets today's controls and the CLI or API path. A claim about a shipped agent skill cites its SKILL.md or reference line, and an instruction to act inside the skill's flow cites the step that allows it. Another tool's output needs a test or a live call, or the text leaves the output out. A rule about a set of values names its exceptions from the code's full set. A method, a code path, or a log line enters the text only when the reader types it or searches for it. The `see` gate also holds for facts you find while you draft or re-check.
2. **Follow a control end to end.** For a control the article documents, trace it from the frontend call through the backend route to the code that handles it. A stub (a 501, a TODO, an empty list) is a fact: record it, and don't document the control as working.
3. **Trace a mechanism for every case the article covers.** A mechanism verified for one product type, store, platform, preview surface (the canvas, a device preview, a CLI render), or route (the dashboard, the CLI, an agent) is a fact about that one only. Subscriptions and one-time purchases, the App Store and Google Play, and the native and cross-platform SDKs can each take a different path. For each case, trace both ends: what the SDK does, and which backend path completes it. The trace covers every case; the text doesn't. Write a case into the text only when the reader does or sees something different in it. Otherwise state the condition the cases share, or narrow the claim to the cases you traced. When the same path holds for several SDKs or stores, put the scope in the sentence it scopes ("On Android, the Adapty SDK…").
   **Record the reason for a guard.** For a refusal, a limit, or a behavior the code runs on its own, record the reason (from the code comment, the commit, or the ticket) and the workaround a reader would pick. The draft states the reason in the same sentence as the behavior, or the next one, and inside the callout when the behavior is in one.
   **Answer the questions for each kind.** For every task that says what the product does, read `references/fact-shapes.md`. Find each kind that the task touches, such as a control, a setting, a metric, an export, a CLI command, an error code, or a change to existing behavior. Write the answers to its questions in the facts list.
   **Go through the whole change.** Open every changed file, tests included. Each condition that a reader can meet, each test name, and each text on the screen gets a line in the facts list, or a note that says why readers never meet it. Test names are the developers' own list of special cases.
   **Follow the result past the feature.** For each thing the feature gives the reader, record what they do with it next, where else the same data appears, and what around it can change it. A consequence that follows from the code needs no other source.
4. **Use the owning article for side effects.** Before you record a side effect, find the article that owns that mechanism and use its facts.
5. **Verify third-party claims on the third party's side.** What a third-party tool does with forwarded data (aggregates, deduplicates, reports) needs that tool's own docs or a test. Adapty's code settles only the Adapty side. In a compound claim, verify each part or cut the part you can't. Verification makes a claim accurate; it doesn't put the vendor's bugs, error codes, or build rules into the text. Write what this article's reader does differently.
6. **Check scenarios against the product.** A scenario the text puts to the reader is a claim: "if you publish a broken flow" fails when publishing blocks broken flows. A behavior claim is true only in the states you verified: list the settings and device states that can change it (alignment, element size, an open or closed display), verify it in each, and narrow the claim or add a step when one changes the outcome. An example copied from another article is a claim too: run it, or find the test that covers it, before you port it. For a rule you read in code, follow its branches in order, early returns included, before you state what happens in a case. A setup procedure covers every part the product needs before its test step: walk one user through the whole lifecycle, from the purchase to access to a cancellation. Before an instruction ships, run it against every gap and limitation the facts list records, and prescribe the path that avoids each one.
7. **Name icons from the SVG or a screenshot**, never from the file name.
8. **Confirm release state in code.** A ticket status, a chat announcement, or a wiki page is a claim, not proof. Find the change on the production branch. When a team brief contradicts production, document production. When you researched a fact before its release tag existed, re-check the fact against the tag once the tag exists: a signature, an overload, or a default can change before release.
9. **Tell a user-facing feature from internal clockwork.** Code shows what works, not what the product offers readers. When you find a path or an automatic behavior that no article on `main` describes, ask the user whether it's a user-facing feature or internal clockwork before you plan it.
10. **Back an absence claim with searches.** For a sentence that says the product can't do something, record what you searched in the facts list: the dashboard, the CLI, the API specs, the docs, and the hooks the app code can use (custom actions, callbacks, custom elements).

**Then classify the change for shipped-skill ripple.** The same feature often changes one of the
seven skills shipped from `sdk-integration-skill`, and the plan is the moment to find out — asked
later, the second half surfaces after the docs plan was already approved.

Read `.claude/context-mill/surfaces/skills.md` and classify. It is corpus-wide; the zone brief's
`Ripple rules` adds only that zone's delta, which file in which skill.

**Most changes do not ripple, and saying so is the point.** Citation is not the test: the skills
cite several hundred articles between them, so well over half of docs commits touch one — a skill
fetches its URLs at runtime and absorbs content changes by design, and structural breakage is
already caught by that repo's lints and a daily cron. Do not route a wording fix, a corrected
claim, an example, a screenshot, an SEO pass or a locale into a skill. Do check whether the skill
*restates* the changed fact in its own prose, which is the one case that looks like churn and is
not.

When a class does fire, name the file, not the skill: resolve it from the skills repo's own
`CLAUDE.md` inventory and `SKILL.md` descriptions, plus `.claude/context-mill/skill-citations.json`
(regenerate with `npm run mill:skills`). Never keep a list of skills here.

**Report what you found** to the user before proceeding:
- **Articles affected** (if discovered, not specified by user):
  - Primary: [article] — needs [type of update]
  - Secondary: [article] — needs [brief description, e.g. "update cross-reference link"]
  - No change: [article] — mentions the area but isn't affected
- Current structure of the primary article (list of headings with levels)
- Tone and depth of existing content
- Where the new content would logically fit
- Any existing content that overlaps with or relates to the planned change
- The article's heading style (verb phrases, noun phrases, or mixed)
- Your product analysis: who reads this, what they're trying to do, and how the new feature fits their workflow
- **Open PRs**: each open PR that changes an affected article, and what it already covers
- **Shipped-skill ripple**: the class that fired and which file in which skill, or one line saying none

### Step 3: Assess Documentation Scope

**Standalone recipes**

What will readers want to do with the new feature? For each task, use the reader’s words to look for an existing recipe.

If no recipe covers the task, propose a standalone recipe when either of these conditions applies.

- The task is common and readers could find it more easily under its own title. This applies even if the feature guide already explains every step.
- Readers need a worked example to complete the task.

Use the task as the recipe title. Link to shared instructions and explain what’s specific to this task.

Based on the feature input and existing content, determine how much documentation work is actually needed:

**Small update** (a paragraph, a bullet point, a note, a new option in an existing list):
- Feature adds a minor option to an existing workflow
- The article structure already accommodates the change
- No new sections needed — content slots into what exists
- Example: "Added a country selector dropdown to the competitor analysis step" → one paragraph describing the new selector, inserted into the existing "competitors" section

**Medium update** (a new section or significant rewrite of existing section):
- Feature adds a distinct new step or capability
- Requires a new H2/H3 section or substantial expansion of an existing one
- Example: "Added audience targeting to A/B test setup" → new H3 section under the existing "Configure A/B test" H2

**Large update** (new article or major restructuring):
- Feature introduces an entirely new concept or workflow
- Existing article can't accommodate it without losing coherence
- Example: "Launched Onboardings with builder, templates, and analytics" → new article with full structure

Tell the user your scope assessment and the reasoning behind it. If they disagree, adjust.

### Step 4: Present Your Analysis, Then Interview

Split this step in two: first present what you've figured out, then ask only what you genuinely can't determine yourself.

#### Part A: Present your product analysis

Based on Step 2, tell the user what you've concluded. Present these as statements, not questions — let the user correct you if needed:

- "The primary reader is a PM configuring autopilot in the Dashboard."
- "This feature helps users narrow competitor analysis to specific markets."
- "It fits into the existing 'Configure competitors' workflow as an optional filter, not a required step."
- "Since most readers will jump to this section via TOC, the section needs to work standalone — no dependency on reading the previous section."

This demonstrates that you understand the product and have done your homework. The user can quickly confirm or correct.

#### Part B: Ask what you can't figure out

Only ask the user about things that aren't in the feature description, aren't in the existing docs, and can't be reasonably inferred:

**Things you should almost never ask** (figure them out yourself):
- What the user's goal is — infer from the feature description
- Who the primary audience is — infer from the article's section and content
- Where in the sidebar this lives — the article already exists or the section is obvious
- Whether this is additive or replacing something — compare feature description to existing content
- What the natural order of operations is — read the existing article's flow
- Whether the feature is released or still in development — always assume you're documenting a current feature, even if the task comes from an in-progress Jira ticket. Write as if the feature exists today. Defer a point only when its reader action depends on a change that isn't released, and name that change. A point whose action works today ships now.

**Things worth asking (all scopes):**
- Technical specifics you can't infer: "Does the country selector support multi-select, or is it single-country only?"
- Limitations and edge cases: "Are there countries that aren't available? Is this feature available on all plans?"
- Prerequisites that aren't documented: "Does the user need to set up anything before this selector appears?"
- Contradictions you spotted: "The current docs say competitor analysis is available globally — does the country selector change this?" Before you ask about a ticket term that conflicts with the docs, find its source (the ticket author's source, the vendor's wording) and put it in the question. A question about a ticket item or someone's request quotes it verbatim.
- **SDK platform** (for SDK-related updates): Adapty has 7 SDK platforms (iOS, Android, React Native, Flutter, Unity, Kotlin Multiplatform, Capacitor), and updates ship one platform at a time. If the task involves SDK changes and the user doesn't specify which platform, always ask: "Which SDK platform is this update for?" Don't assume all platforms — each has its own article.

**Add for medium scope:**
- Detail level decision: "The sibling sections in this article use 2-3 sentences per configuration option. Should this match, or does this feature need a deeper walkthrough?"
- Dependencies between sections: "Does enabling this feature change the behavior described in the 'View results' section?"

**Add for large scope:**
- Structural choices you can't decide alone: "This could be a standalone article or a new section in the existing autopilot guide. The existing article is already 1500 words — adding 800 more might warrant a split. What do you think?"
- Content the user must provide: "I'll need the exact names of the UI elements and the configuration options available."

**Scale the interview:**
- Small update: 1-2 specific questions, then propose the plan immediately
- Medium update: 2-4 questions about technical details and scope
- Large update: 4-6 questions about structure decisions and content specifics

**Be opinionated.** After researching context, propose your plan and let the user react. "I'd add a paragraph to the 'Configure competitors' section describing the country selector, right after the frequency dropdown. It's a small optional setting, so it doesn't need its own H3 — just a sentence or two matching the depth of the other options in that section. Does that match the feature's importance?" This gives the user something to react to instead of building the plan from scratch.

Use AskUserQuestion for structured choices where options are clear. Use direct questions in your message for open-ended topics.

### Step 5: Produce the Plan

For a medium or large update, decide what the content covers before you outline it. These three rules come first; the outline follows from them.

1. **Tag the reader questions.** For each goal the reader arrives with, list what they must know or decide to reach the end, and what they do next. For each control the article documents, ask what happens right after it runs and what else it changes: other screens, other features, the other product in an integration, and what remains after a remove, a disconnect, or a reset. For each automated action, ask what the system checks. Then ask what the system does for each possible result. If the system compares a current value with a target value, ask a separate question for each case (below, equal to, and above the target). Name the quantity in each question. Ask whether the system increases it, decreases it, or leaves it unchanged. Tag each question:
   - `act`: the reader can't act or conclude correctly without the answer, and the screen doesn't show it.
   - `see`: the UI answers it as soon as the reader looks or acts: navigation, defaults, and limits the UI states.
   - `edge`: most readers never hit it. A case that gives a wrong result without an error is never `edge`: tag it `act`.
   - `owner`: another article owns it. Link there where the reader needs it.

   The questions in `references/fact-shapes.md` for each kind that the task touches are reader questions too. Tag each one the same way. For an export or a setting that changes a screen, most of them are `act`: readers find out only after they load the data or ship the app.

   Only `act` questions get a place in the content. Then match each fact from your research to the `act` question it answers. A fact that answers none stays out of the text. List the `see` and `edge` questions under **Left out** in the plan, one line each with the reason, so the user can overrule you.
2. **Build the heading tree with path lines.** Under each heading, write one sentence of at most 20 words: what the reader does in that section, and why. Under the title, write the article's path line: who arrives, with what goal, and where the article leaves them. When readers arrive with different goals, name each one, most common first, and order their sections the same way. When the goals need different prerequisites, each goal gets its own path. A step that only one goal needs goes under that goal, with its reason. Under each heading, list the `act` questions it answers. Every `act` question needs a home, and no `see` or `edge` question gets one. The path lines set the order; each section still works for a reader who lands on it directly (see "Non-linear reading"). Each heading passes four tests:
   - **One question each**: It answers an `act` question that no other heading answers. Fold a wrapper with no text of its own, an H3 that restates its H2, or a heading per field into the nearest section.
   - **The reader's goal**: A task heading names what the reader wants to do. Often the action is the goal (`Create a placement`). When the action only serves another goal, name that goal, not the mechanism, UI element, or API call behind it. Read the heading without its body: a reader who doesn't know how the feature works should pick it for their goal. ❌ `## Publish existing flows again` ✅ `## Add iPhone Duo support to live flows` A wizard step, tab, or form section is a location, not a goal: name what the reader sets there, and give the UI name in the body. ❌ `### General` ✅ `### Name the message and select its products`
   - **A real contrast**: Siblings that offer a choice differ on what the reader decides by. ❌ `### Register views for every flow` / `### Register views for one flow` ✅ `### Display the same views to all users` / `### Display user-specific data, such as a daily streak`
   - **A true premise**: Read the heading as a claim about the product. A heading that offers a choice the reader doesn't have fails (`Decide when to add X`, when every flow has X). A parent heading holds for every case its children cover: a general feature under one use case's heading reads as limited to that case. Put the variants of one task under one H2 that names the task, as H3s.

   When sections share steps, put the shared steps once in their parent section, and keep only the case-specific part in each subsection. In a procedure, mark which actions are alternatives and which every reader takes: the alternatives go under one numbered step, or in tabs the reader picks one of, and the shared steps keep their numbers after it. A step that needs H3s of its own becomes its own article. The host step keeps one paragraph that states the benefit and links it.
3. **Limitations and troubleshooting.** A limitation earns a place only when the product can't do it in any case and a reader would plausibly try it; give its cause. An instruction, a requirement, or a piece of advice is never a limitation, even when it prevents a problem: it goes by kind: a requirement for the whole task in **Before you begin**, a requirement for one step in that step, and advice in a `:::tip` after the steps it concerns. A setup action is a step, never a **Before you begin** item. Put limitations in one section at the end, unless a limit changes a step. Leave out what the product never promised and what nobody would ask. Troubleshooting covers only symptoms a reader hits in normal use, each with a fix they can apply.

Generate a plan scaled to the documentation scope. Read `references/plan-templates.md` for the 4 plan format templates (small update, medium update, large update, multi-article update).

If the shipped-skill classification in Step 2 fired, the plan gains an `## Affected skills`
section — see `references/plan-templates.md`. If it did not fire, say so in one line rather than
omitting it: a reader cannot tell a considered *no* from a forgotten question.

## Structure Review

When the user asks to review an existing article's structure:

1. **Read the full article**
2. **Analyze and report:**

```
## Structure Review: [article title]

**Introduction:**
- Present: [Yes/No]
- Covers what/why/when: [assessment — what's missing if anything]

**Heading hierarchy:**
## [Heading]
### [Sub-heading]
### [Sub-heading]
## [Heading]
...
[Full list with levels, showing actual hierarchy]

**Heading style:**
- Pattern: [verb phrases / noun phrases / mixed]
- Inconsistencies: [any headings that break the pattern]

**Section balance:**
- [Sections that are disproportionately long or short vs siblings]
- [Sections that could be split or merged]

**Flow and ordering:**
- [Whether the order makes sense for the reader's workflow]
- [Sections that feel misplaced]

**Non-linear reading readiness:**
- [Can each H2 section be understood by a reader who jumped there directly?]
- [Are there implicit dependencies between sections that aren't stated?]
- [Is critical info (prerequisites, limitations) buried inside later sections?]
- [Does each section's first sentence signal what the reader will get?]

**Structural issues:**
- [H4 overuse or deep nesting]
- [Missing sections for completeness]
- [Long unstructured text blocks (>300 words without a break)]
- [Missing intro]

**Recommendations:**
1. [Most important structural change]
2. [Next priority]
...
```

## Structural Guidelines

These rules govern how plans should structure documentation. Apply them when producing plans and reviewing structure.

### Headings
- **Sentence case**: "Configure access levels" not "Configure Access Levels"
- **H2 (##) and H3 (###)** for main structure — these appear in TOC
- **H4 (####)** sparingly — only to hide minor subsections from TOC
- **Never deeper than H4** — restructure instead
- **Consistent style within an article**: If sibling task headings use verb phrases ("Configure X", "Set up Y"), don't introduce a noun phrase for another task ("Analytics integration"). Pick one pattern and maintain it. Exception: a reference section among task sections keeps its noun phrase ("Limitations", "Configuration options"); a reference section never takes a task heading.
- **Prefer action-oriented** headings for task/procedure sections. To choose which action to name, apply the heading test **The reader's goal** in step 2 of the planning process.
- **Use noun phrases** for concept/reference sections: Configuration options, System requirements, General requirements. A noun heading names what the reader learns there, never a bare topic, a UI step, or the shape of the content: ❌ "Multiple domains", "General", "Fallback".

### Introduction
- Every article needs an intro paragraph before the first H2
- The intro covers: **what** this is, **why** the reader needs it, **when** it applies
- 2-4 sentences. Include product value without marketing copy.
- The intro covers what the reader can build or control. Required fields, comparisons with other features, and release details go in the body.

### Non-linear reading
- **Self-contained sections**: Each H2 section must make sense to a reader who jumped there directly. If a section depends on context from a previous section, state the prerequisite explicitly at the top ("First, configure your products as described in [section]").
- **Front-load value**: The first sentence of each section tells the reader what they'll accomplish. Don't open with background — open with the outcome.
- **Scannable headings**: Headings are the primary navigation. Each heading must clearly signal what the section covers without reading it. "Configure competitor countries" beats "Additional options."
- **Don't bury critical info**: Warnings, prerequisites, and limitations that affect the whole article go in the intro or "Before you begin" — not hidden inside a later section.

### Callouts
- **One idea per callout**: Each callout (:::warning, :::note, :::important, :::tip) must contain exactly one idea. Don't merge unrelated points into a single callout.
- **Avoid consecutive callouts**: Don't place two or more callouts in a row. Separate them with regular content (text, steps, images) or rearrange to break the sequence.
- **Don't interrupt the reading flow**: Callouts must not break the default execution order. A reader following steps or reading sequentially should not be forced to jump over callouts to continue. Place callouts where they support the flow, not where they interrupt it.

### Section sizing
- Avoid micro-subsections: Don't create an H3 for a single paragraph. The one exception is a separate task with its own goal that the parent heading doesn't name
- Break up text blocks longer than 200-300 words with subheadings, lists, or callouts
- If an H2 section grows beyond 500 words, consider splitting it

### Lists and formatting
- Complete sentences in lists end with periods
- Sentence fragments in lists don't need periods
- Consistent punctuation within each list
- Bold labels use colons: `**Label**: Description` not `**Label** - Description`

### Instruction pattern
- Goal → Location → Action, each of the first two only when the reader needs it: "To create a placement, open the **Placements** page and click **Create placement**"
- Not: "Click **Create placement** on the **Placements** page"

## Important Behaviors

### Don't over-plan small changes
If the user describes a small feature addition and you can see exactly where it fits in the existing article, don't run a full interview. Confirm your understanding, propose the small plan, and move on. Respect the user's time.

### Don't under-plan large changes
If the user says "write an article about X" and provides minimal context, interview thoroughly. A shallow plan leads to content that needs full rewriting.

### Respect existing article style
When planning updates to existing articles, the plan must match the article's current patterns. If the article uses noun phrase headings, your new section uses noun phrases too — even if you'd prefer verb phrases. Consistency within the article beats personal preference.

### Separate feature complexity from doc complexity
When a user pastes a long Jira task with extensive acceptance criteria, technical specs, and engineering details — assess what the documentation actually needs. A 500-word task description about backend changes to a country selector may translate to a single paragraph in the docs: "Select the target countries from the **Country** dropdown." Say this clearly: "This is a big feature change but a small documentation update."

### Always check for ripple effects
Even when the user specifies a single article, search for other articles that mention the same feature or concept. A change to "autopilot competitor analysis" might also need a one-line update in the autopilot overview article. Never list `whats-new.mdx` as an affected article: it is written once a month, on demand, with the `update-whats-new` skill, never as part of a feature change. Report all affected articles — the user can decide which ones to update now and which to defer, but they should know the full picture. Ripple is not only articles: classify the change for shipped-skill ripple too, per Step 2.

### Propose, don't just ask
After researching the existing article, come with a concrete proposal. "I'd add a 2-sentence paragraph to the 'Configure competitors' section, right after the frequency dropdown, describing the country selector and its default behavior. Does that match what you had in mind?" This gives the user something to react to instead of building the plan from scratch.
