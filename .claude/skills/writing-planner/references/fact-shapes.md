# Fact shapes

The main path of a rule isn't the fact. The most common wrong sentence in a draft describes the usual case as if it were every case.

## Every fact has its limits

Write each fact in the facts list with four parts:

| Fact | Holds for | Otherwise | Source |
|---|---|---|---|
| The weekly report arrives on Monday | Reports turned on before Monday, 00:00 UTC | Turned on later: the first one arrives a week later. A week with no data: no email | `reports/schedule.py:41` and `:58` |

- **Holds for**: the cases that the source covers, such as product types, stores, platforms, versions, item types, and states.
- **Otherwise**: what readers get in the nearest case outside it. Look for that case in the code that decides the fact: the other branch of a condition, an early return, a default, an empty value, the exact value at a limit, a second item that also matches. "None" needs the line that proves it.
- **Source**: a code line, a vendor page, a test, or a release tag.

An empty cell is a gap in the research. The text states a fact together with what it holds for. It adds the **Otherwise** only when readers can end up in that case and would see or do something different there.

## Questions for each kind

Find each kind that the task touches, and write an answer to each of its questions in the facts list. "Doesn't apply", with the reason, is an answer.

### What readers see and set

- **A control, a badge, a hint, or a column**: on which rows, item types, views, and states it appears, and what stands there otherwise. Whether the click acts at once or asks first, and whether readers can undo the result.
- **A builder or flow setting**: when a change reaches users (draft, publish, cache, fallback). Every instruction to change the setting carries its publish step.
- **A setting that changes how a screen looks or behaves**: the reader's app shows the result.
  - The app can show the screen in a smaller area: a sheet, a split window, a part of another screen. What does the setting do there?
  - When the setting depends on a limit: which devices come close to it on either side, in each orientation and with each option that takes up space? Can the reader change the limit? If they can't, the text says so.
  - Which other settings does it change, hide, or turn off? What happens to it when the reader changes one of those later?
  - What does it do in each state of the element, and in which state can the reader set it?
- **A claim about a screen, an agent skill, or what reaches app code** ("sends X when Y"): cite the code that decides it, per screen and per trigger. For what reaches app code, also cite the code that receives it. An API description or a backend model is a claim, not a source. A label, a hint, and an empty or disabled state come from the component that the documented page renders: a label in a translation file can belong to another page.
- **A shared value or a fallback.** Trace who supplies it, when each view first reads it and what can replace it. Compare a missing value, an explicit override and a later update. Record which views share the change. For a feature with a fallback path, record what each path gets from each setting. Name a value that the app picks at runtime by its rule, and say when the app picks it again. If the product adjusts values automatically, check the result when only one item exceeds a limit.
- **A rule that picks one of several** (an audience, an offer, a default, a winner): who picks (Adapty, the store, the SDK, or the app), and in which order. What happens when two match, and when none does. Whether the last fallback always exists.
- **A lock or a limit**: exactly which fields or actions it blocks, which stay open, and what ends it. Whether the exact value at the limit passes. What happens when several items share it.
- **An option that skips a step**: the path of the request after the skip, step by step, and the case in which nothing is left. The text says what the user receives, not what the option lacks.
- **A setup that serves several goals.** Check the smallest setup that works for each goal on its own. Which fields, triggers, and steps can the reader skip? Which must they leave out?
- **An eligibility rule**: every check that disqualifies, and the level the server checks it at (company, app, flow, screen, element).

### What readers count and export

- **A metric or a report**: what one entry is (a subscription, a user, a message, a day), who it counts, over which time window, by which identity, and for which version. Which items it leaves out (a store, an item type, an environment). For a metric that relates two events, how they join (keys, time order); words like "lead to" or "drive" are checked against the join. When a row exists, and what an empty value looks like in each output format. Neighboring definitions state their difference. Record whether the product compares counts or rates: a higher rate doesn't mean more users.
- **A data export, a file, a webhook, or a payload**: the reader also loads the data.
  - Per field: what does one row stand for, what makes a value empty or repeated, and how does it join the reader's own data?
  - What does a re-delivery do, what is the file format, and does the data hold personal information?
  - What else arrives in the same folder, table, or endpoint? How does the reader keep this data apart, and how do they select it when it's already mixed?
  - Which other Adapty output has the same values? What does the reader count twice when they use both?
  - Which value does the reader need next that this data doesn't have, and where is it?
  - Which values in the reader's query or filter differ between setups, and how do they tell which ones are theirs?
- **A value in an output** (an export column, a webhook field, an API response): trace it from the request that sets it to each output. Check it with a display name and an ID that differ, and record the exact property name in each output, and how a missing value looks there: an absent field, `null`, an empty cell, or a dash. Before the text tells readers to match rows across two outputs, record which operation creates each row, for each store or source, and the cases in which one side never exists.
- **An identifier that readers group data by**: what an edit, a publish, a restore, and a copy do to it, and where two objects can share it. The text states those outcomes, not "unique".

### Values, codes, and jobs

- **A value whose role depends on a mode** (a computed default or a recommendation): one fact per mode. Each sentence that uses the value names its mode.
- **A value that differs between setups** (by creation date, plan, store, or SDK version): every value, and how readers tell which one is theirs. The text gives both. "It depends on your setup" leaves readers without an answer.
- **A number** (a limit, an error rate, a recommended threshold): the code or the data that sets it. Cut a number that has neither. A dialog's default doesn't prove what most people use.
- **A reason code or an error code**: the order of the checks in the code. A cause that an earlier check catches never goes into a later code's row. When the product forwards another service's status, list the causes on both sides.
- **A scheduled or background job**: when an item is due, when the job writes it, and when the total the reader sees changes. Each sentence names the one of the three it means.
- **A CLI command**: its behavior with a flag and with a file property, in a terminal and in a pipe, and with `--json` and with text output. Which inputs it needs together. Which layer refuses what: the CLI before it sends, or the server. When it merges input with saved state, what error positions and keys refer to after the merge, and every value with more than one match.

### Changes, releases, and other services

- **A change to existing behavior**: what existed before (a "before X" sentence names it and what changed), what the old behavior left behind (records it suppressed, rejected, or migrated, and how readers find them), and what released app versions keep doing (an ID or a setting compiled into the app). What readers must do with the items they already have, such as publish them again, and how past data looks under a new name or rule. Reuse the owner article's wording for the transition.
- **An instruction to turn something off, or to stop a manual task**: every output that ends with it, not only the one the instruction is about, and a milder option if one keeps the others. For a manual task that Adapty takes over, the setup that the automatic path needs, and how the reader checks that it works. The text gives both before the "don't".
- **A release fact**: a minimum version names the first release tag whose tree has the change. Docs are written before the release and describe the feature as released: until the tag exists, use the next version after the latest tag, and tell the author it's a guess to confirm before the merge. A platform-support table cites one source per row, from that platform's own repo. A "before <date>" boundary comes from the deploy time, and a deploy during the day includes that day.
- **A third-party permission, transfer, or policy**: for a role, a token, or a permission in the third party, open the vendor's own permission reference, and map each request the product makes to a permission listed there. For a transfer between services, record what leaves the sender before the receiver filters it, and every secret the reader handles. The text states the transfer conditions, and how to protect the secret, before the step that exposes it. For a store's policy, fee, or tax rule, verify the program, the table, and the effective date for the specific event (a purchase, a download, a payout), and test each condition apart (residency, payout currency).
