# Editing published text

Load this file whenever a change edits text that is already on `main`, or carries one section, entry, or claim across several articles. New text in a new article doesn't need it.

## Rewriting an Existing Section
- Read and understand the section's purpose first
- A rewrite of a section or more gets the multi-role review: run Phase 5 in full, including step 9
- **Check whether the text is already published** — `git show main:<path>`. Other articles share published wording, and a writer may have settled it in review: rewriting it breaks that consistency, reopens settled arguments, and enlarges the diff for no gain. Quote it verbatim and change only what's inaccurate. When the correction fits in the sentence that holds the old fact, correct that sentence. Insert a sentence only for a fact on a new subject (see the bullet on new facts). Never append a clause or a sentence that restates, patches, or contradicts a published sentence: change the published sentence. Words that your correction makes false or ambiguous count as inaccurate too: a parenthetical, an example, a lead-in, or a neighboring sentence. For each, name the part of your correction that breaks it, and fix those words in the same change. An inserted word doesn't fix the claim around it. Before you edit a published paragraph, add each of its claims to the facts list, not only the ones you add, and read its examples against the new sentence. A shorter version repeats the claims it keeps, so check them for a cut too. In the hand-off, name each claim you couldn't check. Change only a claim that the facts contradict. The old fact can also stand in articles you didn't plan to touch: grep `src/content/docs` and `src/components/reusable` for its words, and fix each hit.
- **Preserve a writer's choices.** Follow [the history of the passage](review-comments.md#0-who-wrote-this-passage). State what a reader would take away and where that differs from the facts. A verified mistake can justify a local correction. Style preferences alone cannot.
- **Restructure when the content calls for it.** A new choice can turn one instruction into two paths. A new condition can change the order of steps. Within the authorized task, make that change and reuse the accurate wording in its new place. Apply Area 8 if the result outgrows a list or callout. Raise unrelated structural problems separately.
- **Label what you show.** When presenting a passage, say plainly whether it's the live text or your rewrite, and state how much you changed. Never display a rewrite in a way that reads as the current text.
- Preserve every fact the old text gave the reader, unless the user says otherwise. Before you replace a published sentence, list what it tells the reader (an instruction, a condition, a reason, a table column), and find each item in the new version.
- Check every new claim and every use in a new context. A restored draft still needs review. In a follow-up to a merged PR, distinguish the developer's draft from the wording the code owner chose.
- When a source proves a claim wrong, or a product change removes its reason, cut the claim. Don't add a sentence that corrects it.
- When an edit adds a fact on a new subject, put it in its own paragraph or bullet. Don't append it to a published paragraph about something else. ❌ a paragraph about linear flows that ends with "Users always see the default push animation." ✅ the same paragraph unchanged, and the animation note in a paragraph of its own.
- Use Edit — do not rewrite the entire file
- Show before/after comparison in summary

## Applying Content Across Multiple Articles

Sweeping the same section, entry, or claim across a set of articles (integration docs, the seven SDK platforms) has its own failure modes. The `context-mill` skill's Ripple rules list the articles that someone already found in scope. When a change removes a limit or adds a capability, writing-planner's plain-word search (Step 2, ripple effects) finds the rest. These tests decide what actually lands in each.

1. **Verify the mechanism per target.** Don't infer uniformity from the first two. One sweep across 19 integration articles turned up two with restricted event sets, one that needed the text generalized, and one where it didn't apply at all.
2. **Ask what it adds against that article's baseline.** Accuracy isn't sufficiency. Where failed rows are already the normal state, one more documented cause is noise.
3. **Script the verification, don't spot-check.** Assert placement across all targets — that every insertion landed inside a `## Troubleshooting` section, for instance. Appending at end-of-file files content under whichever heading happens to be last.
