# 11 Approved wording

**Applies when:** always.
**Requires:** reuse what's approved; never bring back what was rejected.
**Evidence:** the approved wording found for this idea and its source (a review or commit, `main`, a unit, section, or
article mark in `ledger.md`, a hand edit in `hand-edits.md`), or "none".

- For a PR or follow-up, trace [who wrote each passage](../../../editor/references/review-comments.md#0-who-wrote-this-passage)
  before review and again before applying a patch. Question the developer's draft, including its structure.
  Preserve the words a docs code owner chose and the distinction they make, even after a squash.
  For a factual correction, identify the false claim and the evidence against it. Verify the
  replacement separately. If the writer asked for facts only, leave the rest intact.
  When new content requires a split or a move, carry over the wording that still fits.
- Protected wording is what a docs code owner wrote or approved, the writer's hand edits in
  `hand-edits.md`, and units marked done in `ledger.md`. Propose a change to it only when the writer
  asks, the facts contradict it, the content requires a new structure, or 01, 02, or 03 finds a
  specific misreading. Never apply that change in a round.
- Other published text on `origin/main` (fetch first) may never have had a writer's review. Change it
  when a fact in it is wrong, or when the reader can't follow it or use it. Style alone is no reason
  to change it.
- Check text that nobody approved, including the skill's own applied proposals, before you reuse it.
- "Apply" doesn't approve the final wording: the writer often edits the text after an apply. When the
  writer moves on to the next item, each unit the item changed gets a mark with the unit's text at
  that moment, the writer's hand edits included. A section gets its mark when the writer says it's
  done. The article gets its mark when the work moves on to the next file, or when the writer says
  the file is done.
- The marks refresh at file done: `ledger.py file-done` brings every mark in the file to the live
  text.
- Approved wording is reused verbatim where the same concept recurs in the same role, after it
  passes 01, 02, and 03 in its new place. A phrase approved for one sentence isn't a term: don't
  turn it into a heading, an anchor, or a frame for other items without asking. When a copy fails,
  check all copies and propose a fix only where the problem occurs.
- Model new content on the writer's manual edits in `hand-edits.md`; after the writer edits the
  source, update every copy.
- Rejected stays rejected: the strike list holds it; never re-propose a rejected version or its
  structure with swapped words.
- In a `hand-edits.md` entry, the writer's version is approved and the skill's version is rejected. A
  fact the writer removed by hand counts as rejected: never re-raise it, in text or in "Also noticed".
