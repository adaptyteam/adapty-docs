---
name: rw-ripple
description: "Called by recursive-writer: the ripple stage. Finds every published sentence or screenshot the change makes wrong, in any article, and prepares and counts each edit up front."
user-invocable: false
when_to_use: "Only when a running /recursive-writer session's manager calls for this stage. Never on your own initiative, and never outside a /recursive-writer session."
argument-hint: "[session folder] [the task or gap list]"
context: fork
agent: general-purpose
---

# rw-ripple

Called by recursive-writer: mode F after gate 2, mode E after the primary file, and mode R when a
comment touches other articles.
- Runs as: its own agent (`context: fork`), which the manager starts with the Skill tool, passing the
  session folder and the diff. It reads lib/preamble.md and lib/pass1-shared.md itself.
- In: the diff, `facts.md`, `outline.md`, and the screenshots.
- Out (session folder): `ripple.md` (each hit: file and line, or the image) and `ripple-pairs.json`,
  whose files become rows in the change table. The edits wait for the primary article.
- Loads: lib/preamble.md, lib/pass1-shared.md, and `checks-all.txt`, with lib/checks/L4-article.md
  (one owner per fact), L3-section.md, and preserve-substance.md. `lib/` is
  `.claude/skills/recursive-writer/lib/`.

## Scope

Ripple scope comes from what the change does, not from the ticket's topic. List every user-visible
change in the diff (labels, dialogs, menus, defaults, behavior) and search the docs and the screenshots
for each. A new default, a relaxed condition, or the draft's own correction counts as a change of its
own. Every published sentence or screenshot the change makes wrong is in scope; the ticket only
limits what the primary article covers. A scope decision never drops such a hit: list it for the user.

## Ripple inventory

- **Ripple inventory** (one agent): list every user-visible change in the diff (labels, dialogs, menus,
  defaults, behavior), not only the ticket's topic. Search the docs and the screenshots for each, and
  record every hit (file and line, or image). Every hit is in scope ("Scope" above). A hit in an
  article about a deprecated feature, such as a deprecated builder, gets a "no change: deprecated" row
  and no pair, unless the task targets that article. Give the user a ripple count only from this
  inventory, never from a search of one folder.
- Which recipes rely on the old behavior? Search for the task, the steps readers used to follow,
  and the code they used to write. A recipe may never name the feature. Check the instructions,
  code, screenshots, and shared snippets against the release. For each affected recipe, record what
  needs to change. If the fix belongs in a shared snippet, update it once and check every recipe
  that uses it.
- **Feature discovery.** For each new or improved capability, ask who would benefit without knowing
  it exists. What are they trying to do? Where do they choose a method, do the work manually, run
  into a limit, or decide what to do next?
  Find the guides, recipes, and troubleshooting articles they use at those points. Check these
  articles even if every sentence is still correct and the release adds no new page or section. For
  each place where the feature would help, name the reader’s task and the specific benefit. Skip a
  mention if it gives the reader no useful choice or next step.

## Ripple articles

- For each task, follow the path from the choice of method through setup to a working result.
  Record where the reader can complete it on each supported platform. A mention or link counts
  only if the destination covers that path. If a platform article lacks steps, prepare them
  there. Check the page with the other platforms hidden, including any shared example it uses.

- **Articles that introduce the feature.** For each selected article, name the section and draft
  one sentence. Start with the result the reader wants or the work they can avoid. Link the action
  to the exact instructions or recipe. Include any condition that changes whether the reader can
  use the feature. If the reader has to do something with the result, name that action ("import the
  file into your ledger"), never "use the file". If the article already offers a useful next step, improve it only where needed.

- After each approval on the primary article, re-check every prepared ripple pair against the approved
  wording and the strike list, and update the pairs before the user sees them.
- In ripple articles, a round checks the whole unit around each change (L3 organization and budget),
  not only the changed lines.
- After the ripple, grep the touched files for each variant of a new phrase, and keep one.
