---
name: first-read
description: Use in /doc-author Phase 3, in parallel with the product-manager review, in the editor's reviews, and when someone asks for a first-read or misreading check of a docs draft. Not for facts, structure, or style rules.
---

# First read

Readers skim, many read English as a second language, and the docs are machine-translated and read by LLMs. A
sentence that misreads on the first pass sends the reader to the wrong action, and a translation keeps the wrong
reading. The writer can't see this, because they know what they meant.

## Start the subagent

Give it the files and the diff base, and nothing else: not the plan, the ticket, or the conversation.

    Read .claude/skills/first-read/reader.md and follow it.
    Files: <repo paths>. Diff base: <ref>. New files: <paths; read them whole>.
    Report only on new or changed lines. Don't edit any file.

## After the pass

For each finding, decide before you change anything:
1. **Likely:** would a skimming reader read it this way on the first pass? A reading you have to work for is a drop.
2. **Harm:** does the misreading change what the reader does or believes? A funny misreading with no consequence is
   a drop.
3. **Cheap and better:** can a change to the misread words alone fix it, and is the new text clearly better? If the
   fix needs a rewrite of the sentence, or brings a new misreading, drop it and say why.

In a review, report the findings that pass all three. When you may edit, apply only those. A fix changes the misread words and whatever that change breaks, nothing
else. Never extend one finding to other files or other sentences: list the other occurrences for the user instead.
Text that the task didn't write or change, and wording already approved in this task, stays as is: list the finding.

Report two lines: applied (each with the change), and dropped (the count and the reason in a few words).
