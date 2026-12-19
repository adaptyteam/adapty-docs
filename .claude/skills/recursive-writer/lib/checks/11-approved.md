# 11 Approved wording

**Applies when:** always.
**Requires:** reuse what's approved; never bring back what was rejected.
**Evidence:** the approved wording found for this idea and its source (`main`, a unit, section, or
article mark in `ledger.md`, a hand edit in `hand-edits.md`), or "none".

- Approved text is (1) what shipped on `origin/main` (fetch first), (2) the units, sections, and
  articles marked done in the ticket's `ledger.md`, and (3) the writer's hand edits in
  `hand-edits.md`. Never reword it unless the writer asks, a fact in it is wrong, or it fails 01,
  02, or 03 where it stands. Then propose the change, for every copy at once; never apply it in a
  round. Other text, the skill's own applied proposals
  included, isn't approved: run it through the checks before you reuse it.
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
  propose one fix for every copy, the original included.
- Model new content on the writer's manual edits in `hand-edits.md`; after the writer edits the
  source, update every copy.
- Rejected stays rejected: the strike list holds it; never re-propose a rejected version or its
  structure with swapped words.
- In a `hand-edits.md` entry, the writer's version is approved and the skill's version is rejected. A
  fact the writer removed by hand counts as rejected: never re-raise it, in text or in "Also noticed".
