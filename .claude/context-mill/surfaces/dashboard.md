# Surface — the Adapty Dashboard

This file answers two questions. **Where is a control in the dashboard, and what is its exact label?**
And **does a dashboard change make an article or a screenshot wrong?** It is corpus-wide, like
`scope.md`. A zone brief's `## Surfaces` carries a script-owned dashboard block with that zone's pages.

The answers come from the dashboard map in `src/data/dashboard-map/`. A script generates it from the
dashboard code, so it holds the labels users see, in English, Spanish, Russian, Turkish and Chinese.
The Flow & Paywall Builder is in the map too. Its labels are in English only, because the builder isn't
localized.

## Look a label up before you write it

Run `npm run map:find -- <words>` before you bold a dashboard label or write a menu path. It takes
words in any of the five languages, and old names too. For each match, it prints:

- the exact label, its type (field, card, button, tab…) and its status
- the menu path to its page, and which menu opens it (sidebar, app switcher, personal menu)
- the other four languages
- the address users open, without an app ID
- where its **Read docs** link lands, and whether the anchor still exists
- the zones and articles that document the page, and the screenshots of it

A label the map doesn't have is not proof that the dashboard lacks it. See "What the map can't see".

## What the map holds

- **One file per page**, in a folder per section: `core/app-settings/app-store.json`. A page file has
  the page's name, its menu path, its address, its **Read docs** target, its controls as a tree of
  nodes, and the screenshots tied to the page or to one node.
- **A node** has a stable `id`, a `type`, a `label` in five languages, and where they apply `text`,
  `hint`, `values` (options), `alt` (other states of the same control), `messages` (errors and
  notices), `docs` (a docs link, with where it lands), and `formerly` (old English labels).
- **`_section.json`** holds labels on most pages of one section. **`shared.json`** holds labels on
  pages of three or more sections: lists, filters, dates, save and discard. A label counts as on a
  page when it is in the page file, its section file, `shared.json` or `navigation.json`.
- **`navigation.json`**: the sidebar, the app switcher, the personal menu, the product rail, and
  the addresses that open a page by redirect.
- **`legacy/`**: sections only the Legacy Dashboard has, by name and address. **`mail.json`**: Adapty
  Mail, a separate app.
- **`builder/`**: the Flow & Paywall Builder, one file per area: the **Add element** panel, conditions,
  variables, localizations, and so on. `builder/elements/` has a file per element, with its settings.
  `builder/entry.json` says how users open the builder.
- **A page's `status`**: `released` for a working page. `placeholder` for a page the new dashboard
  hasn't built: users who open it see only a "coming soon" empty state. Its `legacy` field names the
  `legacy/` entry with the real pages, when there is one. Today Adapty Attribution's **Analytics** and
  **Integrations** and the onboarding placements are placeholders, so the docs keep documenting the
  Legacy Dashboard's pages. `legacy` marks a `legacy/` entry itself.
- **`meta.json`** (dates and counts) and **`changes.json`** (what the last pull renamed, removed and
  added). Both come from the pull. The map's age counts from the date of the dashboard code it came
  from, not from the day of the pull.
- **`retired.json`**: labels the dashboard no longer shows and an article still names. An entry leaves
  the file at the next pull after the last article drops the label.
- **`overrides.json`** is the one file people edit: old page names that articles may still use.

## What stays out

The map is public, like the mill. It holds only what users can open:

- A page behind a launch flag goes to the local layer, `src/data/dashboard-map/.local/`, which git
  ignores. So does a label that only shows while a flag is on, a screenshot taken with such a flag on,
  and a pending feature pulled from a branch. `map:find` and `map:check` read the local layer; the
  briefs never do.
- A flag stops counting once its feature launches. The recorder keeps a private list of launched
  flags, and a writer adds a flag to it when the feature's docs ship. A flag can stay in the dashboard
  code for weeks after launch, so "behind a flag" alone doesn't mean unreleased.
- A page the extractor can't classify stays in the local layer until someone classifies it.
- A page no role can open stays out entirely.
- No code path, translation key, flag name or commit hash. The pull refuses output shaped like one,
  and any field, status or link origin that isn't on its allowed list. Either way, it writes nothing.
- After a pull, the local layer holds a private term list: the dashboard's flag keys and the
  revisions the map came from. The anonymity test fails when any file git would publish contains one.
- No marketing copy that names a customer, and no names from the mock account.

## After a dashboard release

Nobody has to remember this section. When a Claude Code session starts, a hook runs
`map:watch -- --hook` in the background. If the live dashboard or builder changed, the agent gets the
article lines to fix and offers to update the docs. The hook stays silent when nothing changed, when the
machine is offline, and for writers without access to the private repos. It asks the live site at most
once in four hours. An agent without the hook, such as Codex, runs `npm run map:watch` before it edits an
article about the dashboard.

1. `npm run map:watch` compares the build app.adapty.io serves with the map. It prints the article lines
   that name a renamed or removed label, then per zone what changed and the screenshots that show it. It
   writes nothing.
2. `npm run map:pull` regenerates the map from the build app.adapty.io runs. It needs the private
   recorder repo and clones of the dashboard repos, so only writers with access can run it. A
   renamed label keeps its `id` and gets its old English label in `formerly`. The pull stops and
   writes nothing when an input fails: a fetch, a file that doesn't parse, a locale file or a shot
   list. It also stops when it would delete a committed page. Check the list it prints, then pull
   again with `--allow-removals` if the dashboard really dropped those pages. To preview another
   branch, run `npm run map:pull -- --dry-run --ref <branch>`.
3. Fix the article lines the report lists, in the same pull request as the map. Then reread each article
   whose page changed a lot. A redesign also makes sentences wrong that name no changed label: a control
   moves into a menu, an option becomes the default, or a button disappears.
4. `npm run mill`, then `npm run mill:status`. The DASHBOARD section lists the old wording still in
   the docs, new labels no article names, released pages, sections that moved from the Legacy
   Dashboard, and dashboard links into the docs whose article or anchor is gone.
5. `npm run map:check -- --retake` lists the screenshots of pages whose labels changed.

An entry stays in `mill:status` until no article uses the old wording, so nobody has to clear it.

## Before a feature is live

`npm run map:pull -- --pending <feature> --ref <branch>` records a dashboard feature branch in the
local layer: its new pages, and the labels it adds, renames and removes compared with where it left
`origin/main`. Changes on `origin/main` since then stay out. Each later pull clears the labels that
reached the live build, one by one, and keeps the rest. The feature name and the branch never reach a
committed file.

## Ripple rules

- **A renamed label** changes every English article that bolds it or uses it in a menu path, and
  every screenshot of its node. Change the English source only: translations follow.
- **A renamed heading** breaks any dashboard link to its anchor. The zone block lists the anchors the
  dashboard links to. Report a link that already misses to the dashboard team rather than adding a
  second anchor: a heading takes only one custom anchor.
- **A page that moves to another section** keeps its address, so links still work, but its menu path
  changes. `map:check -- --paths` finds the old paths.
- **A placeholder isn't a page to document.** `map:check -- --paths` treats a path into one like a
  Legacy Dashboard path: it checks the path up to the placeholder and skips the rest. Don't move an
  article to a placeholder, and keep its labels out of any wording or translation swap. When the new
  dashboard builds the page, `mill:status` lists it under "moved from the Legacy Dashboard", and the
  articles move then.

## What the map can't see

- **Features a page turns on from data**, not from a flag check in the code. The map shows such a
  control as released.
- **Labels the dashboard builds at runtime**, beyond a choice between fixed labels. The sidebar's
  **Custom Paywalls** item, for example, also reads **Paywalls** or **Custom Paywalls & Legacy**: the
  map lists those as `alt`.
- **Lists the dashboard fills from data**, such as the integrations on Adapty Attribution's
  **Integrations** page. Their names are missing.
- **Which labels are only names for screen readers.** The map lists them like any other label, so a label
  that `map:find` calls released can be missing from the screen. When an article names a control from
  such a match, check the screen or the code first.
- **Builder text that the code assembles from pieces**, and names that come from data, such as fonts and
  template names.
- **Adapty Mail**, which is a separate app, and the Legacy Dashboard's pages, which have names only.

When the map can't settle a label, check today's dashboard, or ask the user for a screenshot.
