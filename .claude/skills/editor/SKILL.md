---
name: "editor"
description: Use when reviewing or writing MDX files in src/content/docs, or addressing review comments on a docs PR — proofreading, checking technical writing quality, verifying Simplified Technical English compliance, validating links and images, or drafting new doc content.
---

# Editor - Technical Documentation Review and Writing

Review or write technical documentation as a senior technical writer, focusing on clarity, precision, and STE compliance.

## Mode Detection

**Review mode** (default): User asks to review, proofread, check, or improve existing content → follow Review Workflow.

**Write mode**: User asks to write, draft, create, or add new content → follow Writing Workflow. Do NOT start writing immediately.

If mode is ambiguous, ask to clarify.

**Comments mode**: User asks to address, apply, or answer review comments on a docs PR → follow `references/review-comments.md`, then this skill's rules for every edit. `review-assistant` can drive the walk; the reference still decides what each comment means and how far its fix reaches.

## Review Workflow

1. **Identify scope**: Diff or full article? For a new article, a full-article review, or a diff that changes more than one section, offer the multi-role review first (`references/multi-review.md`): ask before you start it, and ask whether the user suspects a specific problem. If the user declines, continue with this workflow. Only a docs code owner can decline it. For anyone else, and when nobody can answer (a factory or headless run), run it without asking.
2. **Load references** — trigger on the task, never on the findings. You cannot know an issue is present until you have read the list that names it, so "load if relevant" resolves to "never load":
   - Always: `references/simplified-technical-english.md` and `references/product-terms.md`
   - For PRs and follow-up edits, [identify who wrote each passage](references/review-comments.md#0-who-wrote-this-passage) before judging it. Carry the writer's decisions into every review brief and check the final patch against them.
   - For full articles, structural changes and all writing, load `references/article-structure.md`.
   - Anything touching links, images, imports, or anchors: `references/astro-patterns.md`
   - Producing a plan or annotated feedback: `references/output-templates.md`
   - Editing text already on `main`, or one change across several articles: `references/published-text.md`
   - Writing, editing, or reviewing a UI workflow article: `references/screenshots.md`
3. **Identify the doc type** (integration guide, feature doc, troubleshooting, API reference, conceptual, SDK migration guide, release notes, agent skill) and check the article follows that shape — see `references/article-structure.md` → Doc-Type Conventions
4. **Check structure** across the reader's task, including its entry points (see Diff Reviews).
5. **In a one-pass review, write down two checks before you list any finding.** Go through the new and changed text sentence by sentence: headings, list items, table rows, notes, and link texts included. Both tables open the report, also when the user asks for another format after them.
   - **Facts checked.** One row for each sentence that says what the product, the SDK, or the UI does: the claim, everything that the sentence covers as written, the nearest case where it's false, and the code line that settles it (`references/multi-review.md` lists the sources). A table row covers everything that the table's introduction names. For a number or a count, try zero, one, and the exact limit. For something the reader looks at, name each row, view, or output format that doesn't have it. Open the code: a claim that the code can settle needs its line. If you can't open it, report the claim as a question that names the case in which it could be false. Then answer the questions that `.claude/skills/writing-planner/references/fact-shapes.md` has for each kind that the draft touches.
   - **Words that point.** One row for each `it`, `its`, `this`, `they`, `other`, `also`, `only`, `every`, and `instead`, and for each link text: what it points to, quoted from the text, and a second thing that it could also mean. Read the sentence as a reader who lands on its heading from a search. A link text says what the reader finds behind the link.
   - **First read.** When the change is longer than a paragraph, start one `first-read` subagent in the same message, and take its findings through its triage. If you can't start one, read the text as that reader yourself, before you open the code.

   Report a finding for each false case that readers can meet, each question that the text leaves open when the answer changes what readers do, and each word that has no clear target or a likely second one.
6. **Perform checks**: Work through the Review Pass Order below — it sequences every Key Review Area
7. **Report findings** in priority order (see Output Format). In a one-pass review, compare both tables with the numbered findings. For each problem that meets the criteria in step 5, add the finding number to its row. If no finding covers the problem, add one.
8. **Suggest fixes**: Provide specific rewritten text, not just descriptions

## Writing Workflow

**Never start writing immediately.** Complete all phases first.

### Phase 1: Understand the Task

Ask about:
1. Scope: Full article, new section, or rewrite of existing section?
2. Topic and goal: What should the reader be able to do after reading?
3. Target audience: Developers, PMs, marketers? Which platforms?
4. Placement: New file or existing article? Which sidebar section?
5. Source material: Notes, specs, or reference material available?

Use AskUserQuestion tool. Do not proceed until task is clear.

### Phase 2: Research Existing Patterns

1. Read neighboring articles in the same sidebar section — match tone, depth, structure. For a new article in a family (integrations, SDK platforms, CLI commands), list the closest sibling's heading tree, setup links, screenshots, and optional tasks, and match each one or say why not. When you review someone's draft, keep the parts that already match.
2. Check for existing content on this topic — avoid duplication. Run `npm run mill:map` first: the docs map is gitignored, so it is missing on a fresh clone and stale after a pull, and lookup silently finds nothing without it. Then read the zone brief for the area (`context-mill` skill, lookup mode) rather than grepping the docs tree: its `Boundaries` section exists precisely to answer "does this already live somewhere else, and where", and its roster lists every article in the area with its role. A term search can only tell you which files mention a word; the brief tells you which one owns the topic
3. Identify linking opportunities
4. Note conventions: frontmatter format, component usage, heading levels
5. Load references — same trigger rule as Review Workflow step 2. For writing, that is always `simplified-technical-english.md` and `article-structure.md`.

Report findings to user. See `output-templates.md` for output format.

### Phase 3: Plan the Content

Create a detailed outline and present it for user approval. Include: frontmatter, full draft introduction, H2/H3 heading structure with descriptions, key points per section, callout placement, cross-links, and images needed.

**Do not proceed to Phase 4 without user approval.**

See `output-templates.md` for the plan format.

### Phase 4: Write

Apply all Key Review Areas below as composition rules. Use Write/Edit tools to create actual MDX files — don't deliver content as chat messages.

### Phase 5: Self-Review

After writing:
1. Run the Review Pass Order over what you wrote
2. Fix all violations before presenting — after each fix, re-read the whole bullet or paragraph (see After Any Edit)
3. Verify all links point to existing pages, and that the diff changes no file under `src/locales/` (see Localization)
4. Check sentence lengths on any sentence that looks long, and look for clause chains in every sentence you wrote (Area 2). Split every chain you find.
4a. **List the terms the draft introduces**: each product term, platform term, parameter, and value, with the sentence that first says what it is. A term used before that sentence, or with no such sentence, fails (Area 4). In each unit you rewrote, also list every pronoun and every `the X`, `this X`, `same`, and `both`, with the noun it points to, quoted from the text before it. No quote, or a nearer noun that also fits: write the noun (Area 4).
4b. **Compare the facts list with the text**, in both directions.
   - For each fact, find the sentence that states it in full, with what it holds for, or name the reason to leave it out. A fact goes in when it changes what the reader sees, counts, or does, or when it says what they can't change. When a value differs between setups, the text states each case. A general sentence that avoids the difference doesn't replace it.
   - For each sentence that says what the product does, find its fact. Fix a sentence that has no fact, or that covers more cases than its fact holds for.
5. Verify introduction answers what, why, and when
6. For new articles: add entry to sidebar in `src/data/sidebars/`
7. **Scan every bullet list with bold labels** — confirm every item is `- **Label**: Capitalized explanation.` Fix any `—`, `-`, `.**`, or lowercase-after-colon patterns. ❌ `- **Label**: connects to...` → ✅ `- **Label**: Connects to...`
8. **Place screenshot placeholders** at every UI state that needs one (`references/screenshots.md`). Don't capture yet: the review in step 9 can still change the prose the screenshots must match.
9. **Run the multi-role review** when the draft is a new article, or adds or rewrites a section or more — in a new article or an existing one. Count the whole task: small edits to several articles about one change add up to a section. Start it without asking (`references/multi-review.md`), wait for the merged review, and apply every fix in it yourself. Only a docs code owner can skip it. When a code owner asks to save tokens, cut rounds and agents, never the review: run it as one agent that holds every role, and keep Pass 3 (shape) in it. For anyone else, run it in full. A self-check in your own thread doesn't replace it.
10. Run steps 1–2 again on the text that step 9 changed. If you add or rewrite a section or more after the review, run the review on that text too.
11. **Re-check code facts for newer commits.** For each repo in the plan's facts list, run `git log <commit>..origin/<branch> -- <cited paths>`. Re-verify every fact whose files changed, UI labels included, and fix the text before you go on. Then list the feature's commits since the research commit in each repo, cited paths or not, and run the ripple search (writing-planner, Step 2) on each user-visible change. A rendering change re-opens each limitation and workaround it touches. Re-checking corrects facts. It never restores what a reviewer's commit removed (`references/review-comments.md`, section 0). Retake each screenshot whose screen's frontend files changed in that range.
12. **Capture the screenshots** without asking: every dashboard and builder placeholder, through the `mock-screenshots` skill (`references/screenshots.md`). Check each frame against the sentence it follows, and fix the prose when the UI disagrees with it.

Only after step 12, present the final content with a brief writing summary. If the task opens a pull request, its description says whether the multi-role review ran on the final text, and if it didn't, why: the change is smaller than a section, a code owner skipped it, or the user stopped it. See `references/output-templates.md` for format. The draft isn't done until the review and its fixes are over: never present it, or call it finished, before then. Don't list what the reviewers found or what you changed; mention only what needs the user (a fact nobody could settle, or a problem outside the docs). Before you list an open fact, look it up in the source. A listed fact names where you looked and what each answer would change in the text.

### Phase 6: Report back to the zone brief

You read the source to write this article, which is the cheapest moment there will ever be to test what the zone brief claims. Invoke the `context-mill` skill and follow **Mode 4 — Autolog**; it holds the full rule, so don't reimplement it here.

The short version: treat the brief as a hypothesis and the code as the check. Write every finding into the brief, dated and with its evidence named — unconfirmed findings go in as unconfirmed, not as proposals. Then report the same diff: **what the brief said that turned out wrong** (lead with this), what you learned that the brief doesn't say, and what you couldn't verify. When the article gets committed, commit the `.claude/context-mill/` changes right after it, in their own commit. Never run `mill:reviewed` — that is the owner's act, not a side effect of writing an article.

Skip this phase only if you wrote from the user's prose alone and never opened an SDK repo, a backend module or a spec. If you read source, you owe the diff.

## Review Pass Order

Work outside-in: decide what stays before polishing it, and fix what's *wrong* before what's *unpolished*. Editing a sentence you're about to delete is waste; editing a sentence whose claim is false is worse than waste.

**Pass 0 — the linter.** `node scripts/lint-prose.mjs --full <file>`. Free and mechanical: banned words, overclaim candidates, vague verbs, spatial metaphors, roadmap leaks. Runs automatically on every MDX edit via the `PostToolUse` hook, so in review mode you're re-running it deliberately over the whole file. Every hit is a candidate, not a verdict.

**Pass 1 — what stays.** Decide, for every section and paragraph, whether it stays, gets cut, shrinks to a tip or a link, or moves to another article. Report these decisions first, as their own findings, and don't line-edit text you propose to cut: a review that polishes a paragraph the reader doesn't need has endorsed it. Ask, in this order:
- **The heading↔content contract** (Area 12): does every paragraph advance its heading's promise?
- **Does the intro promise what the body delivers?** If the body covers two ways to do the task, the intro names both, or the secondary way shrinks. If it covers several tasks, the intro names each, with what the reader gets from it.
- **Is the recommended way first?** When a task can be done in the dashboard or in app code, lead with the dashboard way and recommend it: it changes without an app release. App code is for what needs native logic (custom UI, routing, analytics), and comes after, often as a tip. Say when to use which.
- **Is a CLI or agent path in a dashboard article a tip?** When readers can also do a dashboard or builder task with the CLI or a coding agent, add a `:::tip` after the intro. When the article covers several tasks and the CLI or agent covers one of them, put the tip after that task's section intro instead. The tip names the agent skill that does the task and links the CLI reference. Don't add a section that restates the CLI's rules, flags, or retries: the CLI reference owns them, and a second copy drifts.
- **Does it belong in this article?** A procedure that many articles share (testing a purchase in sandbox, publishing, creating a placement) is a link, not a section. Content for a different mode, platform, or setup goes in that mode's article, with a link at most.
- **Can the reader reach it?** Document only the surfaces readers can use: the dashboard, the SDKs, the CLI, the MCP server, and the published API specs. The Developer API, which the CLI and the MCP server call, isn't exposed. Don't name it, and don't give steps that rebuild a CLI command on top of it. The internal config keys and payloads that such steps need, such as `_meta.fonts`, go with them.
- **Would a reader do this?** A step that guards against a setup nobody builds is cut, or becomes a one-line note.
- **Is the advice safe to follow?** Advice that conflicts with App Store or Google Play review guidelines, or with common practice, is a Major finding even when the product allows it. A test step never puts untested content in front of users: when they could see it, the procedure first says where to test. Publishing a flow updates every placement that shows it, so test on a build that only testers have, with a placement that only that build requests, or on a copy of the flow. Advice for an edge case must also hold for readers in the main case: follow it as a reader who never hits the edge case, and check what it changes for them.
- **Does it name the use cases in the reader's words?** The intro and headings name what readers build with the feature (continue an onboarding, show a thank-you screen), so search and skimming find it. When a sentence says where a feature is available, name the places the reader knows (visibility conditions, conditional actions), not the code rule that decides it.
- **Whose point of view does each opener take?** Read the first sentence of the intro and of each section alone. It names the reader's goal or situation, never a data model, a panel tour, an edge case, or the steps of the mechanism.

This decides scope, so it comes before any line editing.

**Pass 2 — correctness.** Wrong documentation, in the order the defects actually occur:
- Referents (Area 4) — the highest-frequency defect by a wide margin
- Clause chains (Area 2) — a sentence the reader can't parse is wrong, not unpolished
- Verbs (Area 5) — what, and where to
- Claims (Area 13) — absolutes, cardinality, whose data, staleness
- Terminology and UI labels (Area 11) — names verified against the source

**Pass 3 — shape.** Structure (Areas 6, 8), framing and order (Area 12), instruction pattern (Area 7). Regroup before polishing: sentences you're about to move don't need their commas fixed yet.

**Pass 4 — polish.** Sentence length as a range (Area 2), register and literary patterns (Areas 1, 3), conciseness (Area 10). Titles and sidebar labels too: the shortest label that covers exactly the article wins. Drop a qualifier that narrows it to the worked example (`Show user progress…`, not `Show streak progress…`), and keep one that stops it from reading as a step every reader takes (`Show and hide elements on demand`, not `Show and hide elements`). A change to an existing label needs a reason.

**Pass 5 — connections.** Links and images (Area 9), redundancy and consolidation (Area 10).

**Pass 6 — re-read.** Every unit you edited, whole, from the start. See After Any Edit. This is not optional and it is not covered by any of the passes above — it's what stops each fix from introducing the next defect.

## Key Review Areas

### 1. Literary and Narrative Patterns (CRITICAL)

Check for: literary devices, dramatic descriptors ("powerful", "revolutionary"), narrative structures ("embark on a journey"), subjective language, evaluative adjectives ("seamless", "intuitive"), rhetorical questions.

**Rhetorical scaffolding**: delete any sentence that tells the reader how to read the next one — "One condition causes every case:", "Two consequences follow:", "Here's the thing:". State the thing instead.

**Openers**: don't open an article or section with a hypothetical ("Say a user…") — state what the section covers. A hypothetical mid-section that illustrates a mechanism is fine.

See `references/simplified-technical-english.md` → Literary and Narrative Patterns

### 2. Simplified Technical English (CRITICAL)

Check for: sentences over 20 words (procedures) / 25 words (descriptions), vague qualifiers, ambiguous terms, filler words, business jargon, blog-style tone.

**Sentence length is a range, not a ceiling.** Over-splitting is also a defect — five or more consecutive sentences under eight words read as a telegram. If a passage has been chopped into one-clause sentences, merge some back. Enforcing the ceiling alone produces this failure.

**Split a sentence that joins two unrelated facts, even under the ceiling.** A `, and` or `, so` join is the cue. When the two clauses have different subjects and neither explains the other, split at the join. ❌ "The paywall loads its products from the store, and the close button appears after three seconds." ✅ "The paywall loads its products from the store. The close button appears after three seconds." A cause with its result, or two steps the reader takes in a row, stays one sentence. ✅ "Adapty caches the paywall, so changes appear after the next launch."

**Never chain subordinate clauses: it's the most damaging sentence defect.** Two subordinate clauses, where the second hangs off the first, already make a chain: `only if … while … where`, `which … that …`. Split the sentence, or list the conditions. ❌ "The outcome runs only if the store returns the result while the user is on the screen where the purchase started." ✅ "The outcome runs when the store returns the result. At that moment, the user must still be on the screen where the purchase started."

**When a preposition repeats, check what each phrase adds.** Two phrases that do different jobs make the reader regroup the words: recast one of them. ❌ "The button opens a screen with a list of products with free trials." ✅ "The button opens a screen that lists products with free trials." Leave a repeat that sets two things side by side ("the title in the English locale … the title in the German locale", "`String` for text and `Double` for numbers") or that serves two actions ("To pass a value to the view, link it to a variable"). When two readings fit and the context doesn't settle which one is true, ask before you rewrite.

See `references/simplified-technical-english.md` → Sentence Structure + Word Choice

### 3. Value-Oriented Language

**Acceptable** (max one per paragraph): "explore", "streamline", "enhance", "enable", "optimize"
**Never acceptable**: "supercharge", "revolutionize", "seamless", "effortless", "magical", "best", "ultimate"

Only flag 2+ per paragraph or overblown terms — don't remove all value language.

See `references/simplified-technical-english.md` → Value-Oriented Language

### 4. Precision and Clarity

**Unresolvable references** — the highest-frequency defect. Six tests:

- Pronouns (`this`, `that`, `it`, `them`, `there`): can you swap in a noun from the previous sentence? If the nearest candidate is the wrong one, it's broken.
- `the X` on first mention: has X been introduced? A name isn't an introduction: before a sentence relies on a term or a tool, say what it does and why it fits this case. A step can't use what the reader makes in a later section ("enter the ID from the code of your app" before the app code exists). A link label isn't an introduction either. When X exists only in the label, link the thing the reader needs, not a container for it. ❌ "Enter a code from the [currency table](link)." ✅ "Enter a [currency code](link)." A label that names something on the reader's screen, or another article's title after "see", is fine: "the [Flows list](filter-flows)", "see the [Metric comparison table](metric-comparison-table)".
- Counts, set members, and comparatives: "one of the two" — which one? A bare number needs a referent the reader can enumerate: "Adapty reports one revenue figure; PostHog stores three" — one and three of *what*? `Other`, `different`, `same`, `both`, and `the rest` need what they're compared with in the same sentence. ❌ "disabled for other relative elements, because other elements keep them below the status bar" ✅ "An element further down can't move up past the elements above it." `Also` needs its first item in the same paragraph. After a sentence that lists items, "any other" reads as "other than those": name the set.
- Temporal words (`already`, `afterwards`, `later`, `still`, `now`, `again`, `next`, `future`, and `before` or `after` with no event): anchored to what moment or event?
- `this setting` / `that option`: is it named, and is it actually of that type?
- Compressed noun phrases: "a saved integration doesn't prove the path is open" makes the reader decode it into "the fact that the save succeeded". Name the event the reader performed.

**Quote the antecedent.** The writer always knows what a reference means, so the six tests pass when the writer runs them from memory. Run them from the text instead. For each `the X`, each `this` or `that` with a noun, and each pronoun that you wrote or that a developer's draft contains:
- Quote the noun it points to, from the same paragraph or the one before.
- No noun to quote: write the noun in place of the reference. ❌ "Find the event name in the list." ✅ "Find the event name in the **Event Feed**."
- Two nouns fit: name the one you mean. ❌ "Add the button to the screen, then give it a name." ✅ "Add the button to the screen, then give the button a name."
- The sentence before names two metrics, fields, or screens: check each `also`, `its`, and `instead`, and name the one you mean. ❌ "The report shows the open rate and the click rate. A campaign with no sends also shows a dash." ✅ "For a campaign with no sends, both rates show a dash."

**Pronoun at the start of a callout**: the visual break makes the antecedent unresolvable. Always use the explicit noun.

**Name the subject even when the pronoun resolves.** Where the antecedent is a named call, field, or setting, use the name. ❌ "Your app calls **it** too late" → ✅ "**The `setIntegrationIdentifier` call** happens too late."

Name it at every section entry, in every heading, and anywhere the nearest candidate is the wrong one. Within a paragraph, once you have named it and it is the only candidate, a pronoun is fine — repeating a long identifier in consecutive sentences trades one defect for wordiness (Area 10).

**Scope every plural and unit.** ❌ "**Events** sent before the call" → ✅ "**Subscription events** that occur before the call". An unqualified plural invites the reader to include their own. Same for units — *install*, not app, device, or user. Two values under one singular noun read as one value: name each value and where it comes from.

**Abstract entities have no body and no location.** A flow, paywall, screen, placement, variable, style, audience, segment, or rule is a record. It has no sides, no inside, no surface, and it takes no human action. Only its representation does — a **row**, **card**, **panel**, **column**, **dropdown**, **entry**.

- *Verbs*: ❌ "the setting lives in the Design panel", "every call finds a person", "the page manages your settings" → name what Adapty does or what the reader sees. ✅ "On this page, you can manage your settings." Don't write "lets you" or "allows you to": make the reader the subject.
- *Prepositions of place*: for every `in`, `under`, `next to`, `beside`, `inside`, `at the end of`, name what it modifies. If that's an abstract entity, substitute the representation. ❌ "open the context menu next to the flow" → ✅ "in the flow's row". When nothing on the screen matches the noun after the preposition, it isn't a place: rewrite without the preposition. ❌ "users in these cases see an empty area" → ✅ "When the native view doesn't appear, a custom element without a fallback stays empty."
- *Possessives*: the possessive must be true of the representation. ✅ "the flow's row". ❌ "the flow's context menu" — the row displays the menu. ❌ "users whose app version includes the font" — the app is yours; the user installed a build of it.
- *Relation verbs*: the verb between two entities matches how the product connects them. ❌ "route emails to domains" ✅ "dedicate domains to transactional emails"
- *Reverse error*: a label is not the control. ❌ "Open **All placements**" → ✅ "Open the **All placements** filter above the list."
- *The interface isn't the entity.* A field, panel, or tab displays an entity or one of its properties. It isn't the entity, and its label isn't the entity's name. Write about the entity, and name the field only where the reader types or selects in it. ❌ "Edit the expression to change the result." ✅ "To change the result, edit the formula in the **Expression** field."
- *Don't stack two locatives in one instruction.* ❌ "In the Flows list, open the context menu in the flow's row" → ✅ "Find the flow in the **Flows** list. Open the context menu in its row." One location per sentence (Area 7). Give a location only where the reader would otherwise be lost. Once the reader works in a panel, name the setting and its value.

Also check for:
- **Abstract nouns**: flag `figure`, `item`, `thing` — replace each with the concrete noun. Words like `value`, `data`, and `entity` are fine when bound to a named field or domain ("the value of `expires_at`", "revenue data") and vague when not ("we send the value"). The test is whether the noun is attached to something named, not the word itself. The same test covers vague states: `missing`, `situation`, `has a value`. Name what the code returns, what the user entered, or what stops happening. ❌ "shows no view because the content is missing" ✅ "returns no view, because the view needs a file that isn't on the device" Name a system output by what it means for the reader: ❌ "`issues`: The problems in the config" ✅ "`issues`: The reasons the config can't be published"
- **Second readings**: Read each heading and sentence as a reader who knows only plain English, and look for a second meaning. It often comes from a number word that also means "a specific one" ("in one flow": a single flow, or the flow you picked?), a verb with many meanings in a heading ("Build"), or a clause that attaches to the nearer noun ("a button on the screen that opens the paywall": does the button open it, or the screen?). Rewrite until one reading is left. Watch for a noun with a strong everyday sense ("in a state": write "when a state applies"), and for an ordinal for a list position ("the first language" reads as a native language: write "the first language in the device's language list"). Modifiers attach the same way. "Such as" and "for example" illustrate the noun right before them, so after a container (a list, a panel, a group) they read as examples of the container. A frequency belongs to the operation the source schedules ("the daily price download", not "the daily estimate"). "Accepts" reads as "optional" for an argument the command requires (write "pass"), and as "saves" for input the UI later refuses (lead with what the reader can't save).
- **Missing cause-and-effect context**: The reader asks "why?", and the text doesn't answer. State the reason in terms the reader sees in the builder or the app:
  - A constraint (`only`, `can't`, `invalid`): state the rule behind it. "Pick a valid type" leaves the reader asking which types are invalid, and what makes them so.
  - A requirement the reader can miss: say what happens when it isn't met. A requirement the UI enforces needs no penalty.
  - An absence or a substitution ("has no X", "X in place of Y"): say why the product works that way. ❌ "A formula has an **Expression** field in place of the **Initial value** field." ✅ "A formula always depends on other values, so it has no initial value."
  - A step that tells the reader's code to do one thing and not another: say what the other choice would cost the user.
- **"In your app" as a place**: A value can be set, stored, or sent in many places: the app code, the app's backend, the store listing, the Adapty Dashboard, a third-party tool, and others. "In your app", "on your side", and "in your project" point at none of them. Name the exact place, such as the call, the field, or the screen. ❌ "Set the user ID in your app." ✅ "Your app code passes the user ID to the SDK."
- **Inaccurate metaphors**: a metaphor that contradicts the described behavior. ❌ "Works like a checklist" when evaluation stops at the first match (if/else-if/else) → remove or replace with an accurate analogy. In new text, write the literal operation for a metaphor the reader must translate back (❌ "a translation under that code"). Established technical terms (fallback, queue, cache) aren't metaphors.
- **Settings by a user action**: don't describe a setting by a user action that may never happen. ❌ "**Start position**: the share of the screen the sheet covers before users scroll" ✅ "**Start position**: the share of the screen the sheet covers when the screen opens"
- **Self-contradicting callouts**: e.g., saying an action "overrides" a setting and then saying they're "interchangeable" in the same callout — both can't be true. Flag and rewrite to resolve

### 5. Verbs

Do NOT automatically flag passive voice. Only rewrite when active is clearly better.
- ✅ Keep: "Data is encrypted during transmission" (focus on object, actor irrelevant)
- ✅ Rewrite: "The button should be clicked" → "Click the button"

**Every technical verb needs an object and a destination.** Two tests:

- **Missing object or destination.** For verbs of movement or change (`writes`, `sends`, `puts`, `skips`, `charges`, `separates`, `passes`, `returns`, `gives`, `uploads`, `routes`, and their participles, such as "the returned URL"), ask "what, from where, and where to?" If the sentence can't answer, it's incomplete. ❌ "Adapty skips any event" → ✅ "Adapty doesn't send the event, and the Event Feed flags it as expired."
- **Display verbs**: for "show", "appear", and "display", ask what, where, and to whom.
- **Vague operation.** These pass the first test and still say nothing, because each is compatible with several mechanisms: `records`, `counts` (toward what, and how?), `handles`, `processes`, `manages`, `tracks`, `captures`, `stores`, `logs`, `registers`, `reflects`. For each, ask whether the reader can name the operation, the medium, and the destination from the verb alone.
- **Bare state verbs.** `keep`, `stay`, `remain`, and `start` say that something continues or begins, not what happens. Replace the verb with the action, or give it a complement. ❌ "Keep the existing view for the other IDs." ✅ "Return the existing view for the other IDs." ❌ "The fallback can stay after users grant access." ✅ "The fallback can stay on screen after users grant access."
- **A field name needs a home.** ❌ "the ID Adapty puts in `distinct_id`" → ✅ "the ID Adapty sends as the `distinct_id` on each event."

If supplying the object and destination pushes the sentence past Area 2's length ceiling, **split the sentence — don't drop the destination.** Precision sets the content; length governs how you package it. The same applies to scoping a plural or a unit (Area 4).

**Say when an automatic action happens.** When Adapty, the SDK, or a store acts or picks a value for the reader, name the rule and the moment: when the item is created, at each sync, on the next launch. A reader with existing items needs to know whether the action reaches them.

**Prefer the plainest verb that stays true.** ❌ "Adapty **groups by** your app's reporting timezone" → ✅ "Adapty **uses** your app's reporting timezone."

**Prefer the reader as the subject where the reader acts.** ❌ "The clipboard keeps the screen between flows" → ✅ "You can copy a screen from one flow to another, or between browser tabs." Where the mechanism acts and the reader doesn't, the mechanism stays the subject — "Adapty sends the event to PostHog" is correct. Don't give the reader an action that the app or a tool performs: ❌ "You can display a native view in each custom element" (the app displays it).

**The subject is whoever performs the action.** Before you write a verb, name who performs it: the reader, the app code, the SDK, Adapty, the store, or another person. A callback, an event, a call, or a setting performs nothing: it's where or when the actor acts. ❌ "A purchase callback in your app closes the flow." ✅ "When a purchase finishes, your app closes the flow in its callback." Money, credits, and data don't move by themselves: for a motion verb whose actor or moment the reader needs, name both. ❌ "credits follow the profile" ✅ "When the renewal succeeds, Adapty adds the credits to the profile." A participle adjective hides its actor too, in headings as well: name the source ("a date from a picker", not "a picked date"), or drop the participle when nobody selects anything. Name only an actor the source confirms. When the source doesn't say who performs an action, keep the sentence, and ask the user in your summary instead of guessing. Code and settings don't judge: the SDK matches, returns, or fails, and it never decides, tries, or picks. The reader sets a setting, and Adapty applies it.

**State conditions as something the reader has, not something the system detects.** ❌ "This filter appears only when at least one placement uses a flow" → ✅ "…only when **you have at least one flow assigned to a placement**." The reader must be able to observe the condition. A condition only the system sees (what a downloaded file contains, a value a command shows only in some cases) becomes the setup or action that makes it true.

**Put `only` next to what it limits.** ❌ "reach Adapty Analytics **only**" → ✅ "**only** reach Adapty Analytics."

See `references/simplified-technical-english.md` → Voice Guidelines + Verb Tenses

### 6. Headings and Lists

Check for: non-parallel heading structure at same level, inconsistent list punctuation, inline lists where bullet lists would be clearer.

**Bold-label list items — one correct format only:** `- **Label**: Capitalized explanation.`

All of these are wrong and must be fixed:
- `**Label** - description` → hyphen dash
- `**Label** — description` → em-dash
- `**Label.** Description` → period inside bold, sentence follows
- `**Label**: lowercase` → lowercase after colon

When a lead-in ends mid-sentence, such as "Make sure that:", each item completes that sentence, and all items take the same grammatical form.

For an object with several keys, introduce the object and what it controls. Give each key and its effect a separate line, even in a reference entry. Name the keys before referring to “either” or “both”. Can a reader construct a valid request from that entry alone?

Every list where items have bold labels must follow this format: feature lists, action descriptions, best practices, option lists, settings.

**A label must be true of what it labels, and must add something.**

*Accuracy:*
- If a sentence announces a speech act — a question, warning, summary, choice — it must perform it. ❌ "Raises a question:" followed by a statement of consequence. Either ask the question, or drop the label and state the thing.
- A column header names what's in the cells, not the modifier distinguishing them. ❌ `In USD` / `In the buyer's currency` → ✅ `Event property (In USD)` / `Event property (In the buyer's currency)`. ❌ "Effect" above dropdown-option descriptions.
- Headings are labels too — see Area 12's heading↔content contract.

*Information:*
- The explanation must add what the label can't say on its own. ❌ "**Products**: The products assigned to each screen." → ✅ "**Assigned products**: The connections between your product cards and your store products." Name both ends of the relationship. Repeating the label's noun is fine — "**Placement**: A placement is a spot in your app…" is normal definitional writing.
- No circular definitions. ❌ "**Archived**: Archived and no longer editable." Define the state, don't restate the label.

**Exception — UI/product names**: If a heading uses the exact name of a product feature or UI element, do not flag it for breaking parallelism. Feature names take precedence over grammatical consistency. Example: `## Sharing paid access between user accounts` is the name of the feature in the UI — do not rewrite it to fix parallel structure.

See `references/article-structure.md` → Parallel Heading Structure + List Formatting

### 7. Instruction Pattern (Location → Action)

Instructions must follow: Goal → Location → Action. Make the location an action too: say how the reader reaches the control, then what to do there. Prefer this to "In the X, do Y". Fix a published "In the X, do Y" step when the reader isn't at X yet, can't tell what X is, or does something that "in" doesn't describe, such as a selection from a dropdown. The opener alone is no reason to change it.

✅ "To create a placement, open the **Placements** page and click **Create placement**"
❌ "Click **Create placement** to create a placement on the **Placements** page"

**Start each step with what to do.** Don't open a step with what to avoid, or with a default that the next sentence changes. ❌ "Elements already on the screen stay outside the sheet. In the **Layers** panel, drag them into the sheet." ✅ "Open the **Layers** panel and drag the elements already on the screen into the sheet."

**Don't document self-evident mechanics.** Would a competent user need telling? "Enter part of a name in **Search by flow name**", "Open the filter and select what you want", "Click **Save** to save" — zero information. Delete the sentence, not the section. The same test covers code and consequences: a parameter the reader can ignore, or an outcome that follows from the sentence before it. The same holds for any text the screen shows by itself: helper text, tooltips, placeholders, option descriptions, toasts, error messages, and disabled states, and a code comment that describes them. Keep it only when it states a limit the screen hides.

Every such bullet has exactly one fact worth keeping: the scope, limit, or side effect the control doesn't advertise.
- Search → *matches the flow name only, not placements or screen content*
- Filter → *the label is **All states**, not Status*

Often, naming the control is the entire deliverable: `- **All states**: Filters by status.`

This rule and the instruction pattern run in order, not in competition: **this one decides whether the step exists; Goal → Location → Action shapes the ones that survive.** A step that earns its place still names its location.

**Perform each step as a stranger would.** Start from the screen your typical reader is on. Follow each step literally, and ask whether the reader can find the control and knows what to do in every state they can be in: no match found, an existing setup, an edge value. A test step names the tool that shows the result, such as a log line in a debug build.

**Inline or numbered is a judgment call.** A short instruction (2–3 actions that read as one clear sentence) can stay inline; numbering it adds friction. Number the steps when the reader must track their place: 4+ distinct actions, a step that needs its own verification, a sentence that gets hard to read, or neighbouring procedures in the same section that are numbered. A sentence that strings settings and actions together with commas counts as hard to read. Neither form is a defect by itself — don't flag a clear one-sentence instruction, and don't flag a short numbered list that reads well.

See `references/simplified-technical-english.md` → Instruction Pattern

### 8. Article Structure

Check for: missing intro before first heading, H4 overuse, non-parallel headings at same level, text blocks over 300 words without structure, consecutive callouts, callouts that interrupt flow.

- **Title/description scope mismatch**: the frontmatter `title` or `description` claims coverage the article doesn't provide. ❌ `description: "Show or hide elements and screens"` when only elements are covered → fix to match actual scope
- **Product/feature name capitalization**: "Flow & Paywall Builder", not "Flow Builder" or "Flow & Paywall builder". Check that multi-word product names are consistently capitalized as proper nouns throughout. Current names: `references/product-terms.md`
- **Split anything that outgrows its container**: a callout over ~3 sentences, or a troubleshooting entry that has grown subsections, gets promoted to its own section. Leave a pointer behind where it was.
- **Parallel paragraphs are a list**: three or more consecutive paragraphs with the same shape (bold lead + explanation) → convert to a bullet list. The same holds inside one sentence: three or more parallel facts, such as three minimum SDK versions, become a list under a short lead-in. Count the facts, not the platforms they apply to. A sequence of states, delays, or fallbacks that the product runs in order is a numbered list too.
- **Tables carry data; prose carries reasoning**: if a sentence describes a pattern that holds across items (a `_local` / `_usd` naming convention, say), that pattern is a table column, not a sentence. First confirm the set belongs in the article at all — see Area 13, don't enumerate what lives in code.
- **Group items that share a claim under that claim**: five flat bullets, three of them about missing data → one parent bullet stating the claim, with those three as sub-bullets. A flat list hides the pattern.
- **New code snippets** come only from verified sources (`snippet-master`, the SDK repo, an existing tested snippet). Don't write a new untested one into an article.
- For SDK examples affected by an edit, run Phase 5 of `snippet-master` on the final blocks, including examples that moved or lost their setup.
- **Speculative `keywords`**: `keywords` feeds doc search — do not add or expand it unless the user explicitly asks. Flag frontmatter where keywords were added during writing/editing without a request; propose removing them. If keywords are requested, keep the list to a few specific terms.

See `references/article-structure.md`

### 9. Links and Images

Run the link checker in diff mode to validate links automatically:

```bash
npm run check-links-diff
```

This checks outgoing links from changed files AND incoming links to changed files (catches breakage from renamed files or removed headings). Reports are written to `_temp/link-report.md` and `_temp/link-report.html`.

After the script finishes, read `_temp/link-report.md` and include a summary in your review output. Report only **broken links** (errors) and **stale links** (warnings) — skip the "manual check" category. If issues were found, tell the user they can open the full HTML report:

```
open _temp/link-report.html
```

**Link text must be self-describing out of context** — readers scan links.
- Name the destination, not a bare pointer: ❌ "learn more [here](url)", ❌ "[click here](url)".
- Make it precise: ❌ "Fix the [three causes](#…)" → ✅ "Fix the [three divergence causes](#…)".
- When a link points to a group of things (actions, cases, settings), its words say what those things do: "the [actions that submit input data](#…)", not "[several cases](#…)".
- Let the link text carry the classification instead of appending a pointer: ❌ "**has no toggle** — see [Limitations](#…)" → ✅ "is a [**permanent limitation**](#…)".
- On a legacy full-article review this can produce many hits — group them as one finding rather than listing each.

**Don't signpost a section of the same article.** The table of contents already lists every `##` heading, so a sentence that only points at one — ❌ "To answer the **Request permission** action, see [Handle permission requests](#handle-permission-requests)." in the intro — repeats the ToC and singles out one section over its siblings. Delete it. A same-page anchor earns its place only mid-step, where the reader needs another section's detail to finish the current one.

Additionally check images manually: image files exist, `@assets/` not `@asset/`, descriptive alt text.

**Check the whole screenshot**, including the app selector, account menu, and background rows. Never use a real company or app name as sample data, even in an existing image. If you find one, replace the image with a safe capture or leave a screenshot placeholder. Check the caption and alt text too.

**Alt text checks:**
- Missing alt entirely: `<ZoomImage id="x.webp" width="500px" />` — flag, always required
- Generic alt text copied from a nearby image: e.g., two consecutive images both with `alt="Static navigation"` — the second was copy-pasted and describes the wrong image. Each alt must describe its specific screenshot

**One screenshot per sentence.** Each screenshot follows the sentence that describes its screen. When two screenshots sit back to back, split the sentence between them, or drop the screenshot that repeats the other.

**Screenshots**: In UI workflow articles, a UI state where the reader has to find something, choose between similar controls, or confirm the result needs a screenshot. Flag a section that describes such a step without one, an unresolved `:::note` placeholder, and a screenshot whose labels no longer match the prose. When you're applying fixes, capture them yourself. See `references/screenshots.md`. When a change adds, renames, or removes a control, look for every screenshot of that screen in the docs, not only in the article you edit: search the alt text and the image names. Retake each one the change makes wrong.

See `references/astro-patterns.md`

### 10. Conciseness

Check for: redundant phrases ("in order to" → "to"), wordy constructions ("make use of" → "use", "is able to" → "can"), repeated information.

- **Filler adverbs**: "Simply" (implies the task is trivial), "Instantly" (adds no information). Remove both — they're invisible to the reader when accurate and condescending when not.
- **Redundant section preambles**: a sentence that just restates the section heading. ❌ `## Add lists` followed by "You can add lists to screens:" → remove the sentence, go straight to steps.

**Cut the restated condition.** After stating a rule, does the next clause spell out a case the rule already covers? Delete it. ❌ "A copy is always a **Draft** until you publish it, even when you copied a published flow." → ✅ "A copy is always a **Draft** until published." *Always* already covers the published-source case.

**Shorten before you extend.** When a bullet, cell, or section becomes hard to follow, cut it to its core before you add anything. A worked example or a table on top makes it longer, not clearer. Before you add a sentence, look for a neighbor that already states the same subject, and put the new fact there. Use each root once per clause: "Recolor colored words" reads as a stutter. Write "Change the color of individual words".

**Banned words.** Substitutions, not just prohibitions:
- **"check"** as a verb — not ESL-safe, and our docs auto-translate: it means verify, inspect, *and* tick. Use **select** and **clear** for checkboxes, and **turn on** and **turn off** for switches, **review** or **verify** for inspection.
- **"the X you want"** — filler and presumptuous. "Select one or more statuses" is shorter and documents multi-select besides.
- **"for now" / "not yet" / "coming soon"** — leaks roadmap and half-promises a change. State the present truth: "You can't edit an archived flow."
- **Nouned verbs**, in any position — "A publish is in progress" → "Adapty is publishing the flow." Same for "a copy", "a paste", and "a wait" ("sets the wait").
- **"a <noun> of the flow"**: write the plain noun or the UI label: "a button", "the **Close flow** button".

Enforcement: `for now`, `not yet`, `coming soon`, `is in progress` are flagged anywhere. `check` and `you want` are flagged only in added or changed lines — 900+ existing instances make a full-article sweep its own project, not a review finding.

**Single source of truth within an article.** After adding a section, grep the article for its key nouns. If another section explains the same mechanism, one of them becomes a link. (Cross-*article* duplication is handled in Writing Phase 2 via the zone brief.) Across the articles of one change, the same holds: write the mechanism fully in its owner article. An overview or an error-table row gets the reader's goal, one sentence on the behavior that affects that reader, and a link to the owner. A page that states a requirement, a pointer page included, gives the exact call or setting the reader must add: an argument, a step, or a setting. A qualifier such as "and a status" isn't an instruction. In new text, a vendor's policy or list of requirements gets a link and one sentence on why it applies to the reader. Don't paraphrase it into a checklist: a copy drops items and goes stale. Leave a published restatement as it is unless a fact in it is wrong.

This targets duplicated **explanations and procedures**, not repeated **identification**. Naming which tool owns a method, term, or setting — "PostHog's `identify()`", "the Adapty **profile**" — is required in every section that uses it (Area 12, sections are entry points) and is never the duplicate to delete. Explaining the same mechanism three times is duplication; tagging the same owner three times is not.

**Deduplicate by ownership, not by trimming.** Diff the two passages, move only what's unique to the owner, delete the duplicate, leave a link. Ownership convention:
- Prevention lives in setup.
- Diagnosis lives in troubleshooting.
- They link to each other, in both directions.
- Recovery from an error lives where readers look the error up (the error or exit-code table). The feature section keeps the rule and one sentence with the link.

If the same explanation appears three times in one passage (an intro plus two table rows), state it once.

**Consolidate restrictions of the same kind.** If you state that something can't be done, grep the article for the other things that also can't be done to it. Scattered between a callout and body prose, restrictions read as unrelated facts — "an archived flow can't be edited" in a warning, "can't be copied" three paragraphs down, leaves the reader asking "copy too?"

The gain is usually a deletion: merging scattered constraints tends to expose that one of the fragments was saying nothing new.

Don't remove value-oriented language — only flag true redundancy.

See `references/simplified-technical-english.md` → Filler Words + Advanced STE Practices

### 11. Terminology and UI labels

**Names come from the source, not from memory.**
- UI labels: look the exact string up with `npm run map:find -- <label>` before you bold it. Quote typos as-is — the reader has to find it on screen. Quote labels only: other on-screen text is self-evident (Area 7). Names from code and commit messages ("web preview", "format guard") never reach the text.
- Vendor terms: use the vendor's own noun (PostHog says *insight*, not *query*). Check their glossary. Take the noun, not the vendor's whole phrase: when the phrase stacks a type onto the noun ("buy purchase option"), name the thing ("purchase option"), and state the type restriction once.
- Platform and store terms: for a part of iOS, Android, Xcode, App Store Connect, or Google Play Console, use the name that vendor uses. ❌ "the emulator" → ✅ Xcode's **Simulator**; ❌ an "auto-recurring" base plan → ✅ Google Play's **auto-renewing** base plan. Check every such term in the text, not only the ones that look wrong: a familiar-sounding term is the one nobody checks.
- No coined names: if the UI has no label for a thing, describe it instead of inventing a name. Replace a coined term with what it names; don't define it to keep it. A state takes the status that the UI shows (**Running**, **Paused by user**), never an adjective of your own.
- Never a competitor's vocabulary: `entitlements` is RevenueCat's word — Adapty says **access levels**.
- Reader-visible names, not internal ones: a webhook field may be `event_datetime` internally while the payload the reader inspects says `timestamp`. Document what they see.

**Reuse the wording that already exists.** Before you describe a concept, search the docs and the platform vendor's docs for two or three of its words. If they already describe it, reuse their term, and don't coin a new one. Reuse a whole phrase or sentence frame only after it passes this skill's checks in the new sentence (next paragraph). ❌ "dismiss the screen" ✅ "close the flow". ❌ "a full-bleed image or video" ✅ "an edge-to-edge image or video"

**Check a phrase in its new context.** A published phrase may never have had a writer's review. Verify that it means the same thing on this platform. If it fails here, fix this use. Change other occurrences only where the same problem holds. Group those findings by file and respect the [writer's decisions](references/review-comments.md#0-who-wrote-this-passage). Report hits in signed-off files without editing them.

**Before committing to a term, grep three scopes:**
- *This article* — does the noun already name something else here? ("the events list" one sentence after the Event Feed)
- *The doc set* — `rg "<term>" src/content/docs`. "The Adapty app" already means Adapty's own mobile app, so using it for the dashboard entity creates two ambiguities instead of one.
- *The other system* — when two systems share a name, mark whose it is: **PostHog's `identify()`**, the Adapty **profile** vs PostHog's **person**.

**A UI reference needs more than the right label.** Before documenting a control, verify against `adapty-dashboard-interface` (and `adapty-dashboard-api` for integration form fields):
- **Does it have a noun?** See Area 4's reverse-error rule — a label is not the control.
- **Does it always render?** Grep for an early `return null`. A filter behind `if (!atLeastOneExist) return null` is invisible until the condition holds, and may be absent from the screenshot you're documenting from.
- **Does the term exist in our docs?** `rg "<term>" src/content/docs`. Zero hits outside your own line means you invented it, or you're leaning on an undocumented control.

**One term, one meaning per article.** The same element must not be "Design tab" in one section and "Design panel" in another. A product term that is also an everyday word (outcome, result, view, Type) takes a qualifier wherever the plain sense also fits, and a plain verb that matches an action name (hide, show) names the setting instead. ❌ "add actions for the outcomes of the **Purchase** action" ✅ "add an action for the **When succeeded** outcome" "Text" is never a countable noun: "a text" and "texts" read as text messages, even when a UI label ends in "text". Write "text element" for the element, or uncountable "text" for what it shows, in sentences you write or change. ❌ "Change a text" ✅ "Change the text in a text element"

**Disambiguate by emphasis, not negation.** ❌ "PostHog's `identify()` — **not** `Adapty.identify()`" → ✅ "**PostHog's `identify()`**". Naming the wrong option plants it.

**Fold the vendor into the term, and gloss it by what it means for the reader** — not by what the system does internally. ✅ "**identified PostHog events** — meaning they are associated with a specific person".

**Mark borrowed jargon on every use**, not just the first: italics plus attribution — "an *identified event* **in PostHog terminology**".

**Classify every quoted string** — error, warning, field, label — so the reader knows what kind of thing to look for. ✅ "look for the `Refused to merge an already identified user` **error**". A literal value that the reader matches or sends (an enum string, an event name, a key) goes in inline code, also in a published row you change, whatever style the row used before. A status code alone doesn't classify an error when several causes share it: give the status with its error code, in the form the article's other error sentences use ("returns `404` with `<error_code>`").

**Give every name its noun:** a UI label (the **Expression** field), a code identifier (the `onShowRequestPermission` method, the `.denied` enum case, the `NSCameraUsageDescription` key), a segment or a purpose (the **Web signups** segment). Several bare names close together read as word salad. Define a platform term in one clause at its first use, such as system permission or purpose string.

**When no term is safe, describe the behavior instead of naming the container.** ✅ "all flows in one app share the same products and fonts" — *flows in one app* pins the word to the dashboard entity, because flows exist nowhere else.

### 12. Framing and order

**Prescribe, don't describe.** Every paragraph should tell the reader something to do, decide, or check. ❌ listing three IDs a user might end up with. Order the paragraph by what it holds:
- A one-sentence mechanism and an instruction: the mechanism first, then the instruction.
- A longer mechanism and an instruction: the instruction first, then the mechanism as the reason.
- A feature that works only under several conditions: the goal they serve first, then each condition as a step toward it.

**Tell the reader what to do, not what apps do.** A sentence about what the reader's app or most apps do leaves the reader to guess the instruction. Write the instruction or the default itself. ❌ "Most apps don't pass `localizationStrategy`." ✅ "By default, the SDK uses `.auto`."

**Every claim needs a stated value.** "Repeat calls are cheap" — cheap buys the reader what? Name it, or cut the claim.

**State the purpose, not the penalty.** For every step, ask what it accomplishes. If the sentence says what breaks when the reader skips it, rewrite toward the goal — and put the goal first (Area 7).
- ❌ "Add the copy to a placement. Until you do, your app never shows it." (penalty)
- ❌ "Add the copy to a placement to show it to users." (purpose, but goal last)
- ✅ "To show the copy to users, add it to a placement."

This governs *steps* — for a warning about something that genuinely goes wrong, state the consequence instead.

**Name a purpose the reader wants.** ❌ "To clear the warning, pass the `VerificationResult`" ✅ "To report the transaction with its App Store signature, pass the `VerificationResult`". Drop a "To X" clause that would fit every step of the procedure. ❌ "For the outcomes to run, remove any action that follows **Purchase**." ✅ "Remove any action that follows **Purchase**." No "have X do Y" in a purpose clause: it hides what the reader does. ❌ "To have Adapty manage the DNS records, …" ✅ "To use Adapty's name servers for your subdomain, add these NS records:" When Adapty does the work, say so in the next sentence: ✅ "To receive events that your server missed, select **Retry failed events**. Adapty sends each missed event again." The same holds for a setting, a flag, a reorder, or a check: say what the reader gets or learns, and when, not only that a value is sent or compared. ❌ "To split the metrics, pass `message` in `--group-by`." ✅ "To see each message in its own row, add `message` to `--group-by`."

**Say what has to happen, not only what to set.** When a setting takes effect only if an action runs, the step says what has to run: ✅ "Make sure that a tap on the button runs one of the following actions:" ❌ "Set the button's action to **Custom Action**." When a sentence only qualifies the step before it, change that step's verb instead.

**A default comes with what changes it.** State the default as a plain fact, then the option as the reader's action, with the object or setting that takes it. Don't introduce an option as an exception to the default. ❌ "Credits never expire, unless you send `expires`." ✅ "Credits don't expire. To make them expire, add `expires` to the item that grants them." A default that depends on a setting or on the reader's case (a mode, a tax residency) names what it depends on, in the same paragraph.

**No directive-shaped tautologies.** ❌ "Mismatched IDs **are what to avoid**" → ✅ "Mismatched IDs **cause data fragmentation**." State what goes wrong and how bad it is. This governs *warnings*; a step states its purpose instead — see purpose-not-penalty above.

**A warning opens with its condition and the bad result, and ends with the instruction that avoids it.** The condition is the reader's action or setup; the result names what breaks in the reader's terms. Keep the mechanism and any reassuring fact out of the callout, and state a deliberate limit as what the product does, never as a malfunction. ❌ "`logShowFlow` also records views for builder flows, so some metrics can be affected." ✅ "If you call `logShowFlow` for a flow that you built with the Flow & Paywall Builder, individual view attributions break, and **Views** becomes approximate. Call `logShowFlow` only for screens that your own code renders."

**Say what's wrong with the end state, not its shape.** ❌ "one person **becomes two**" → ✅ "one person **splits into two unconnected entities**".

**Comparisons must be symmetrical.** Fully specify both sides; don't leave one as "another". ❌ "…with **one** ID while Adapty sends **another**" → ✅ "**The ID you send** to PostHog with `identify()` **is different from the ID Adapty sends** as the `distinct_id` on each event." In a list of types, don't describe one item by another ("Like a default message, a realtime message can include …"). State the capability once, after the list, and say what each type can include, the type that can't included. In a list of options, no item sends the reader to another item: put that advice before or after the list.

**Can the reader act on this detail?** Cut internal names, endpoints, and enumerated variants they can't use. ❌ "A successful save proves only that **`/decide`** works" → ✅ "Adapty uses **a different endpoint** to check your key" — same warning, without inviting them to go configure `/decide`. Likewise drop variants of one cause: "if you **rotate or delete** the key after you save" → "if you **delete the integration key**". When a sentence says who gets what, leave out a matching step that the reader doesn't act on. ❌ "The buyer gets the first discount whose customer group includes that buyer." ✅ "The buyer gets the first discount they qualify for."

**Don't assume the reader built the thing.** For each instruction, ask whether it assumes the reader administers the system it touches. ❌ "add a reverse-proxy rule for `/capture`" → ✅ "make sure the server accepts POST requests at `/capture`" — which works whether they change it themselves or ask whoever does.

**Don't hand the work to another person.** "Ask your developer" or "give the name to your app developer" sends the reader away without the instruction. Say what the app's code must do; the reader decides who does it.

**Don't assume internal knowledge.** For each internal term, ask whether someone who only *uses* the product would know it. Applies to dev-facing writeups too — assuming familiarity with one corner of the codebase is the same defect. The same test covers a build tool, a protocol, a vendor API, a platform's layout terms (insets, safe areas), and the jargon of a field the reader may not work in (attribution, ad networks, statistics). Say what happens to the reader's app, data, or screen. Keep the term only where the reader types it, sees it on screen, or uses it in daily work. Text taken from CLI help, an API description, a changelog, or a code comment is source material: rewrite each sentence for the reader. A statistical or internal term (a confidence range, an average with a safety factor) gets its plain meaning.

**The heading↔content contract — run this first.** It decides what stays, before any line editing. Read each heading, then ask of every paragraph under it: does this advance that promise? If not, the content moves or the heading changes. Renaming a heading without re-reading its body is the usual cause. Acceptance test for any paragraph: (1) can the reader follow it, (2) does it serve the heading?

**Order within a passage:**
- Name the link between each pair of adjacent sentences (because, so, then, for example). A pair with no link has a misplaced sentence or a missing step.
- Rule before exception, common case before edge case.
- A section about one setting runs in this order: what the setting does, how to turn it on, what the reader then sees, special cases, how to turn it off.
- A choice the reader makes (a tab, a type) is a step of its own, before the step that acts on it.
- Importance before derivation — lead with the more serious of two problems.
- Consequence before mechanism, when something goes wrong — the damage is the point; how it arose is background. When you explain how a feature works, follow the order it runs: the trigger, what runs, the result.
- Condition before outcome — put each condition before the action or result it governs, including the condition that allows the reader to skip a step. ❌ "Generate a team key. Existing active keys work too, if you have their files." ✅ "If you have the file of an existing active key, use that key. Otherwise, generate one."
- Cause before reaction — before the text tells the reader to react to a state, say what produces it. ❌ "If a warning icon appears, re-select the product." The fix: first name what makes the icon appear, then the action. If the source doesn't say, ask the author.
- Earlier action before the check that depends on it — when a check compares a result with something the reader entered or sent before, first tell the reader to find that earlier value. ❌ "The total should match the amount on the invoice you uploaded." ✅ "Open the invoice you uploaded and note its amount. The report should show the same total."
- Reason before mitigation in limitations — what's restricted and why it hurts, then the workaround. A new or changed limitation ends with what the reader does instead. When the limit only needs avoiding, state it as the instruction ("Don't upload SVG files"). When the product does something only under a condition the reader controls, write one positive sentence and no second instruction. ❌ "Adapty doesn't send emails to users without an address. Add an address to each profile first." ✅ "Adapty only sends emails to users who have an address in their profile." If a step doesn't help the reader with the limit, put it in the procedure. Name the symptom the reader sees before any technical term. Never invent a workaround: with none, the instruction is the action.
- Symptom before mechanism in troubleshooting — headings and opening sentences name what the reader observes, not the cause. ❌ "Exclude historical events is on by default" → ✅ "PostHog is missing historical events."
- Good news is not a footnote. If a passage has one actionable sentence and four constraints, the actionable one leads.
- **Lead a feature section with what it lets the reader do, not with the gap it fills.** Open with the outcome and the way to get it. When a new SDK version changes a behavior for the better, say what the reader gains first, then what changed. ✅ "Flows open quicker on SDK 4.6 and later: the app downloads only the locales it needs." State plain behavior neutrally, the way you'd describe any design ("A flow downloads its images from Adapty"). Don't write it up as a shortcoming: "nothing reports when…", "there's no way to…" and "the SDK doesn't tell you…" make a design choice read as the product's fault, and they add drama without adding a step. Keep a limit only when the reader acts on it, and then say it once, flatly, after the instructions. ❌ "The flow's images keep downloading after `getFlowConfiguration` returns, and nothing reports when they finish." → ✅ "A flow downloads its images and videos from Adapty. To show the first screen's media instantly, serve it from the app bundle." This rule is for feature and how-to prose. Warnings and troubleshooting still name the consequence, as purpose-not-penalty and the no-tautologies rule above say.
- **No risk framing.** Don't sell a step by what goes wrong without it: "poor UX", "broken", "you risk…", "issues". Say what the step gets the reader. Warnings are the exception, and they stay rare (below).
- **No implied fault.** Read headings and steps for what they imply about the product. A verb that presumes a defect ("make every screen work") reads as an admission: name the design work the reader does instead. A version requirement names one recommended minimum and what the reader gets from it, never a list of what older versions get wrong. Send readers to support only for what they can't do themselves, and name that case.
- **No unprompted negatives.** Don't say what the reader doesn't need to do, or what doesn't happen, when nothing in the text suggests it would. State what happens.
- **Limitations last, in one place.** A feature article opens with what the reader can do; its limitations go at the end, in one section. A limitation that belongs to another feature lives in that feature's article, and this one links to it.
- **Keep warnings rare.** A `:::warning` or `:::danger` only for what every reader must know before acting. Anything else is a `:::note`, or goes in troubleshooting. A silent failure (nothing errors, the result is just wrong) is a troubleshooting entry, not a warning in the setup steps.
- **Leave out niche cases.** A case few readers hit, or a feature that belongs to another article, stays out. When in doubt, link to the owner.
- **Order:** the important content first; text before its image; SDK v4 before v3, and v3 content only while v4 is in beta.
- **Integration articles** describe what the integration sends and how to set it up. They don't sell features Adapty already has, and don't compare them with the partner's.
- **Method names** belong in SDK articles. Conceptual and dashboard text describes the behavior: method names differ between SDK versions and platforms. In SDK articles, say in plain words what the app receives or must do, and put the code identifier after that explanation, not in place of it.
- **SDK code lives in the platform articles.** A feature that needs SDK code gets one article per platform that supports it (`ios-…`, `android-…`, `react-native-…`, `flutter-…`, `capacitor-…`, `unity-…`, `kmp-…`), each in that platform's sidebar under the same label, even when part of the feature is set up in the dashboard. The dashboard article in `tutorial.json` keeps the dashboard steps, describes what the app receives and passes, and links to the platform articles; it holds no code. Each platform article has the code for its own platform, so code for iOS and Android alone is never enough. Model: `flow-custom-tags` and the `*-flow-custom-tags` articles.
- **SDK versions are the same on every platform.** Adapty SDK 4.8.0 has the same features on iOS, Flutter, Unity, and the rest, so give the minimum version alone. ❌ "v4.8.0 or later on iOS, Android, React Native, Flutter, and Capacitor" ✅ "v4.8.0 or later". Don't add that a platform can't do it when its version is only not released yet.
- **Write a section for the general case, not the ticket that prompted it.** When a customer case prompts new docs, keep the part that answers a general reader's question and drop that customer's architecture. A step that only makes sense in their setup ("if it's still `nil`, show your native onboarding") belongs in the support reply. If the article already describes the neighboring options, the new section covers only what's new.

**Placement across passages:**
- Recovery goes after diagnosis, not inside it: symptom → causes → repair window → how to confirm → repair → prevention.
- The payoff belongs with what produces it — close the list that earns it, not a later section.
- When you subsection a long passage, re-home its parent-level content. Splitting a section strands facts that applied to the whole under one subsection.
- Promote content that outgrows its container and put it where the decision is made, not where it grew. Leave a pointer behind.

**One concern per unit.** For every step, bullet, or beat: can you name two concerns in it? Split. A setup step carrying both a dropdown and four unrelated toggles is two steps; a date-range bullet carrying timezone is two bullets. Two contrasting limits hold apart as sub-bullets and collapse as prose. A procedure that is hard to follow in prose becomes numbered steps — one action per step, conditions as sub-points (see "Inline or numbered" above).

**Sections are entry points, not continuations.** Readers arrive from search, mid-article.
- Read any section cold, skipping everything above it. Does every method, label, and acronym identify its owner? "the `identify` call" — whose SDK?
- Don't use `above`, `below`, or `earlier`. Content moves; headings get anchors for free. Link instead.

**Grouping and relevance:**
- Group by the reader's category, not the writer's convenience — funnels, retention, and conversion are not revenue metrics.
- Parallel alternatives get parallel shape. Two branches of one decision written as unlike paragraphs don't read as a choice. Keep the branches of one choice next to each other, with the same opening ("If you receive …"): an example goes inside its branch, not between them.
- Each option needs a description only it can claim: what makes the reader pick it over the default or its nearest neighbor. Cut a description that fits every option. A section opener for a concept names its nearest look-alike and the difference that decides which one the reader uses. Inside a step, introduce each option by the goal it serves. ✅ "To match several languages, select the **Is any of** operator."
- State the rule for the whole class, then give the specific case as an example. ❌ "Don't put the custom element in a carousel." ✅ "Keep the custom element out of containers that respond to touch, such as a carousel."
- Illustrations must be plausible — would a real user hit this case? An example must be a true instance of what it illustrates: if a built-in feature already does it, pick another example. Before you keep an example, search the docs for a feature built for that use case. A worked example reuses the IDs and values that the article already uses, and states every input its result depends on in the same paragraph. In a syntax table, the Example column holds what the reader types; a UI label can follow it. Each example task gets its own heading. An example carries one point: drop each detail the reader doesn't need to recognize the case. For a worked example, a rate, a request, response, or query example, or a setting's description, also apply `references/examples.md`.

**Never hand the reader a contradiction to resolve.** For any sentence with `but`, `still`, `anyway`, `even though`, `despite` — is the reason stated *before* the surprising claim? If the pivot word arrives first, the reader holds two incompatible facts with no way to reconcile them. Read each sentence with the one before it: a sentence that reopens a choice the previous one made, or softens its rule, goes.

❌ "Adapty never attempts to deliver it — but the Event Feed marks it as a failed delivery **anyway**."
✅ "Adapty never sends it. But Adapty records an outcome for every enabled integration, and an unsupported event counts as a failure. That's the line you're seeing."

Corollary: `anyway` and `still` at the end of a clause are almost always a missing explanation. Delete the word — if the sentence stops making sense, the causal step is what's absent.

**Stating a contrast is not explaining a relationship.** For every "differs from", "separate from", "unlike", "whereas" — is the axis of difference named in the same sentence? "Two separate limits" leaves the reader to infer; "one you can turn off, one you can't" names the axis.

### 13. Claims and verification

**Check the final result.** For a setting with a fallback, change the default and compare a destination that inherits it with one that has its own value. Change the override separately. Which selection and which other views change? Check again after any automatic adjustment, including a case where only one item exceeds a limit.

**Absolutes need a second look.** Grep `only way`, `must`, `always`, `never`, `requires`. For each: is there a second path? "The only way" was wrong three times in one article, each time naming one route when a second documented route existed. When a change adds, relaxes, or removes a condition on a set (a skip, a limit, a requirement, a default), search every article it touches for `every`, `all`, `each`, `only`, and the unconditional sentences about that set, and narrow each or name the exception. A sentence about what Adapty does or doesn't do to the reader's data names the exact action (sets a flag, writes a price), never "changes", and holds for every code path that writes that data.

**Qualify absolutes that have exceptions.** "never" invites "how long never?" — if the real answer has a recoverable case, say so.

**Under-scoping is the same defect.** When a sentence names one case, cause, or field, ask what else belongs in the set: another cause of the same outcome, or the second of two fields that match as a pair. Name the condition they share. List the cases only when the reader acts on each one differently. ❌ "In app versions without the view, users see the fallback." ✅ "Users see the fallback when your app doesn't display the view." The same holds for a mechanism and a symptom. A behavior verified for one product type, store, or platform covers only that one, and a troubleshooting symptom that readers hit on both stores gets a fix for each.

**Say exactly what a limit or an exception covers.** A limit stated too broadly reads as a bigger restriction: "Adapty Mail doesn't accept subdomains" reads as a ban on subdomains anywhere in Adapty Mail, when only the **Your domain** field refuses one. Name the field, element, or part that the limit applies to, as the code that applies it defines it.

**Whose data?** When a sentence says "the data", "the history", or "the events", name the system. ❌ "each user's history starts at their first launch of an Adapty build" — that ignores the customer's own SDK events.

**Read the sentence as a literal claim.** ❌ "one user's events landed on two persons" — each event lands on exactly one. Check cardinality claims literally. Verbs and owners too: does the product do exactly what the verb says, and does the subject do it or own it? ❌ "## Change what users see after a failed purchase" (the flow adds a response; it replaces nothing) ✅ "## Respond to a failed, canceled, or pending purchase". ❌ "A **Web Payment** purchase has no outcomes" ✅ "The flow doesn't receive the result of a **Web Payment** purchase."

**Quantifiers must be exact.** "half the values" and "half the fields" are different claims.

**Drop low-probability disclaimers.** A caveat covering a case nobody hits costs the reader attention and buys nothing.

**Don't deny a claim nobody made.** Write no requirement for what every case already has: "These conditions need SDK 4.0" reads as an extra gate when every flow needs SDK 4.0. When a change brings a feature to parity, fix the text that claimed the gap, and add nothing where no text claimed it.

**Read the code, don't reason from naming.** A mechanism inferred from a field or function name is a guess. Find the actual code path. The same goes for a dependency version: "built on Billing Library 8" says which library the SDK links, not that the SDK uses what version 8 added. Before a sentence says an SDK version supports a vendor capability, find the call that uses it. A claim that a zone brief records with evidence holds until newer dated evidence overturns it in the brief.

**One source is not verification.** If two sources conflict, document neither and say they conflict. A single vendor page is not enough to call something a factual error.

**Don't publish a claim you're asking about.** When you have a question about a fact, write only the cases the source settles, and ask the user about the rest. `Otherwise` and "in all other cases" claim every remaining case: list those cases, and check that the source settles each one. ❌ Text: "If the file has a header, the import skips it. Otherwise, the import reads the first row as data." Note: "What happens when the file is empty?" ✅ Text: "If the file has a header, the import skips it. If the file starts with data, the import reads the first row." Same note.

**Check our own docs for contradictions before citing them.** If three articles disagree, cite the correct one and fix the others — don't silently pick one.

**Say which half you know.** Code proves the reference; it doesn't prove the outcome. "The product ID persists" is a code fact. "The product doesn't load" is a test result. After a change, "keeps working" is a runtime claim: say what the source shows ("Adapty keeps the IDs of older placements"). Write what the product does, and leave the proof (a migration, a worker, a test run) in the facts list. ❌ "The backfill job copies each template's owner." ✅ "Each template keeps its owner." A report shows what happened, not why: describe it by what it counts ("retention by country"), never by an effect it can't prove.

**A change names both sides.** When a setting or a route changes while items run (sequences, subscriptions, scheduled imports), say what happens to the running ones and which ones the change affects.

**Frequency is a signal.** If the same defect fires twice in one article, stop fixing instances and grep for the pattern.

**Before reporting a defect as live, check the right baseline.** Your working branch is not the state of the world — a fix may exist on another. One command is enough: `git log --all --oneline -S '<symbol>'`. Only at the point of reporting or filing, not for every claim you verify.

**Don't overstate applicability.** ❌ "**This affects** self-hosted deployments" → ✅ "**May affect** self-hosted deployments", absent evidence that it always does.

**Don't write "can" or "may" when you know when it happens.** Name the condition, and say what happens. ❌ "The request can fail." ✅ "The request fails when the API key is missing."

**Don't write what a future change silently falsifies.**
- **Don't enumerate what lives in code.** If a list mirrors a constant, enum, or config (supported event types, available fields), link to where the reader can *see* the current set — the dashboard section, the settings page, an existing table — instead of copying it. Exception: enumerate when the set is already named elsewhere in the same article, or when it's a stable external contract and the list is the point of the warning.
- **Don't state counts that edits invalidate.** "Four differences" goes stale the first time someone adds a fifth. Write "These differences" and let the list carry the count.

Same ordering as above: **this rule decides whether the set is enumerated at all; Area 8's "tables carry data" decides the shape of the sets that survive.** A table is an enumeration — reaching for one doesn't exempt it from this test.

**Don't document a bug.** When you discover behavior by testing, ask whether a reasonable person would call it correct. If not, don't write it down — describing a defect blesses it, and the text goes stale the moment it's fixed.

Write guidance that survives either resolution. ❌ three sentences explaining that archiving a live flow leaves it serving users you can no longer edit → ✅ "Don't archive a live flow. Remove it from every placement that uses it first." If Adapty later blocks the archive, that line becomes the required step instead of a caution.

If readers will hit the defect and need to recognize it, the symptom and workaround still belong in troubleshooting — describe what they see and what to do, not the mechanism as though it were designed.

File the bug. The finding is valuable; it belongs in a ticket, not an article.

**Don't mention pricing.** Plan tiers, prices, quotas, and which plan includes a feature are outside the docs' domain. Don't name plans, don't say a feature depends on the plan, and don't link to the pricing page.

**Verification steps state the expectation, not the fact.** The reader is checking, not being told. ❌ "Your sandbox purchase **has** `environment: Sandbox`" → ✅ "The `environment` property of your purchase **should be** `Sandbox`." Each test step says what its success proves and what it doesn't. When a test can pass without the reader's result (a URL that responds, a token that validates), the next step names the check that confirms the result.

## Output Format (Review Mode)

### Facts checked and words that point
- One-pass review only: the two tables and the answers from step 5 of the Review Workflow

### Critical Issues
- Literary/narrative patterns, STE violations
- Broken links/missing images (diff: only added items)
- Ambiguous/imprecise instructions, incorrect instruction order
- Sentences >30 words

### Important Improvements
- Missing intro, heading hierarchy issues, long unstructured blocks, consecutive callouts
- List consistency, wordiness, ambiguous pronouns

No style-only tier. Every finding names what the reader gets wrong, misses, or can't do because of the text. Style preference alone is not a reason to change published text: if the only reason is "reads better", leave the text alone. In a new draft, polish wording during writing instead of reporting it.

For each issue: quote the text (with line number) → explain why → provide specific rewrite.

See `references/output-templates.md` for annotated feedback example.

### Interactive Review Flow

Use this flow when the writer wants to decide on individual findings. For a read-only review, stop at the report. When the writer has authorized fixes, apply clear repairs within that scope, including structural ones. Ask about unresolved product or scope choices.

1. **Number every finding** sequentially across both categories (Critical, Important). Assign a single global number to each, not per-category numbers.

2. **Present the full numbered list** as a concise "whole picture" — one line per finding, format: `**N.** [article if multiple] brief description → proposed fix`

3. **Ask before proceeding**: *"Here are all [N] findings. Would you like to go through them interactively, deciding which to accept?"* — wait for the answer.

4. **If yes — use `AskUserQuestion`**, 4 suggestions at a time:
   - Question label (header, max 12 chars): `#N Topic`
   - Question text: `#N — filename line X: [quoted text] → [proposed rewrite]`
   - Options: **Accept** (describe what changes), **Skip** (leave as-is). "Other" is always available for custom comments.
   - Handle user comments: if the user types a custom note, incorporate it before applying the fix.

5. **Apply only accepted changes** after all answers are collected. Do not edit anything until the full quiz is complete.

6. **Re-read every edited unit whole** — see After Any Edit.

## After Any Edit

**Verify the replacement separately.** A valid objection can come with a wrong fix. Test the proposed claim, route or image description against the same sources and counterexamples. If it fails, keep the finding and correct the proposal. Before applying a patch, compare each changed passage with the writer's decisions in the original review.

**Re-read the whole unit, not the clause you changed.** After editing any sentence, read the entire bullet or paragraph from the start. Fixing a clause in isolation is how the next defect gets introduced. This includes every rewrite you propose: run the Area 4 referent tests on it before you show it. When you rewrite one item in a list, reread the whole list: the rewritten item keeps the shape of the other items. When you move a sentence, read it alone in its new place: it still names its subject and scope, and it answers the heading above it.

This applies to one-line changes, not just large rewrites — small edits break referents just as reliably, and nobody re-reads a one-sentence change. One three-sentence bullet took seven rounds: each round fixed the flagged defect and left or created another — an unverified consequence, then internal jargon as the subject, then a dangling correlative, then a verb used as a noun, then an ambiguous term, then a broken "them", then a missing origin. Every one was already covered by an existing rule. The ruleset wasn't the problem; editing without re-reading was.

After a move or a scope change, read the title, description, opener and affected headings together. Check the result against the original task and earlier decisions. A correction about one example must leave the full capability visible. Re-run the earlier passes after a large rewrite.

**A structural finding covers the task it breaks.** Identify where the reader gets stuck and repair the order, headings or distribution of that task. Move prerequisites with their steps. Check each route from its own entry point, with the other tabs hidden. A section that the problem doesn't touch keeps its place and its wording. If you notice another structural problem, make it a separate finding with its own fix.

**Each edit stays inside its finding.** Before you make a wording fix (your own, a reviewer's, or a review agent's), name the words it objects to. Change those words and what the change breaks: a referent, agreement, a repeated word, a clause the change leaves without its subject. A sentence the finding doesn't name changes only with a finding of its own. For a local edit, add a goal or location to an existing step only if the reader could misunderstand the action or struggle to find the control. An added sentence names the reader question it answers, and an added term its UI label or the article that defines it. A cut lists the facts it removes, with a reason for each. A fix for a vague word names what the reader sees or does, once; later sentences refer back to it instead of restating the mechanism. Then read the new words by the rules for new text, not only against the trap that caught the old ones.

## Special Considerations

### Diff Reviews
- Get the diff from the merge base, not the branch target — `origin/main` may have advanced, which pulls in every unrelated file merged since the branch point: `git diff $(git merge-base origin/main HEAD)`
- Start at the diff. Follow each changed capability from where readers choose a method to where they implement and test it. Use the context mill to find the relevant guides, platform articles and shared examples. Include unchanged advice, links and images that the change invalidates, and missing steps. Skip unrelated cleanup.
- Before the first example, can readers tell who acts, when each method takes effect, what changes and which alternative works on older versions? Try omitting each example input. Require it only if the task fails without it.
- For each gap, name the destination and the repair. A link works only if its target teaches the task. In a read-only review, give the proposed move or heading tree. In an authorized edit, make the repair and follow the links again.

### Full Article Reviews
- Validate ALL links and images
- Check intro, heading hierarchy, parallel headings, long blocks

### Hiding or Excluding Content

Verify any hide/exclude/transform mechanism against the build output before recommending it. MDX rendering nothing is not the same as the content being gone — a mechanism can hide a block from the page and still ship it to `public/*.md`, `llms.txt`, and `llms-full.txt`.

- **Never link to a `draft: true` page.** The file exists, so the link checker passes — but the route 404s for readers.
- To remove content, delete it. Git keeps the history.

### Localization
Files in `src/locales/` are automatically translated and updated by a GitHub Actions workflow on push to `main`. Do not edit them as part of normal doc work — edit only the source English file in `src/content/docs/`. The exception is targeted manual corrections explicitly requested (e.g., a native speaker flagging a translation error).

### Writing a Full Article
- Complete all 6 phases — no shortcuts. Phase 5 includes the multi-role review.
- Match tone and depth of neighboring articles
- Do not invent Adapty features — ask if unsure
- Extract facts from source material, rewrite in STE
- Always use Write tool — don't deliver as chat message
- **No keywords**: Leave `keywords` out of frontmatter unless the user explicitly asks for them. Keywords feed doc search, and speculative ones pollute results. If requested, keep the list to a few specific terms.
- **Add to sidebar**: After creating, add entry to `src/data/sidebars/`

### Writing a Section for an Existing Article
- Read full existing article first
- Match heading level, tone, and conventions already in the file. A neighbor's wording or sentence shape is a convention only when it passes the checks: a neighbor that restates, patches, or uses jargon isn't a model.
- Use Edit tool to insert at correct location
- Verify no duplication with existing content
- Run Phase 5 in full, including the multi-role review (step 9)

### Rewriting Published Text, or One Change Across Several Articles

See `references/published-text.md`.

### Screenshot Placeholders (UI Workflow Articles)

See `references/screenshots.md`.

### False Positives
Don't flag: technical terms, industry-standard terminology, code/API names, clear sentences slightly over length, passive voice when appropriate, single value word per paragraph with specific context, descriptive adjectives like "real-time", "built-in", "automatic".

Use judgment — the goal is clarity, not rigid rule-following.
