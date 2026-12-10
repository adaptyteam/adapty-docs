# Editing published text

Load this file whenever a change edits text that is already on `main`, or carries one section, entry, or claim across several articles. New text in a new article doesn't need it.

## Rewriting an Existing Section
- Read and understand the section's purpose first
- A rewrite of a section or more gets the multi-role review: run Phase 5 in full, including step 9
- **Check whether the text is already published** — `git show main:<path>`. Other articles share published wording, and a writer may have settled it in review: rewriting it breaks that consistency, reopens settled arguments, and enlarges the diff for no gain. Quote it verbatim and change only what's inaccurate. Often the right change is one inserted sentence, not a replacement. Words that your correction makes false, redundant, or ambiguous count as inaccurate too: a parenthetical, an example, a lead-in, or a neighboring sentence. Fix or cut them in the same change. The old fact can also stand in articles you didn't plan to touch: grep `src/content/docs` and `src/components/reusable` for its words, and fix each hit.
- **Correctness justifies a change; style doesn't.** On published text the Key Review Areas apply to what's *wrong*, not what's *unpolished*. Do not restructure live prose to satisfy a formatting rule — bold-label lists, parallel-paragraphs-become-a-list, sentence length, register. Those govern new text. This is the rule that gets overridden in practice: a formatting rule always has a visible fix, so it wins unless you stop it. If a published passage genuinely needs restructuring, say so separately and let the user decide — never fold it into an accuracy fix. The ban covers restructuring for its own sake, not a need your own change creates. When your change grows a set that a published passage lists in prose, count the items after it, even if you add yours as a separate sentence. When your change makes a callout outgrow its container, the same holds. Area 8 then applies to the passage although it's published.
- **Label what you show.** When presenting a passage, say plainly whether it's the live text or your rewrite, and state how much you changed. Never display a rewrite in a way that reads as the current text.
- Preserve every fact the old text gave the reader, unless the user says otherwise. Before you replace a published sentence, list what it tells the reader (an instruction, a condition, a reason, a table column), and find each item in the new version.
- When a source proves a claim wrong, or a product change removes its reason, cut the claim. Don't add a sentence that corrects it.
- When an edit adds a fact on a new subject, put it in its own paragraph or bullet. Don't append it to a published paragraph about something else. ❌ a paragraph about linear flows that ends with "Users always see the default push animation." ✅ the same paragraph unchanged, and the animation note in a paragraph of its own.
- Use Edit — do not rewrite the entire file
- Show before/after comparison in summary

## Applying Content Across Multiple Articles

Sweeping the same section, entry, or claim across a set of articles (integration docs, the seven SDK platforms) has its own failure modes. The `context-mill` skill's Ripple rules list the articles that someone already found in scope. When a change removes a limit or adds a capability, writing-planner's plain-word search (Step 2, ripple effects) finds the rest. These tests decide what actually lands in each.

1. **Verify the mechanism per target.** Don't infer uniformity from the first two. One sweep across 19 integration articles turned up two with restricted event sets, one that needed the text generalized, and one where it didn't apply at all.
2. **Ask what it adds against that article's baseline.** Accuracy isn't sufficiency. Where failed rows are already the normal state, one more documented cause is noise.
3. **Script the verification, don't spot-check.** Assert placement across all targets — that every insertion landed inside a `## Troubleshooting` section, for instance. Appending at end-of-file files content under whichever heading happens to be last.
