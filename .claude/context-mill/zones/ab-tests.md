---
zone: ab-tests
sources: []
reviewed_shape:
reviewed_at:
---

<!-- Stub: every section below is unwritten. Blank means nobody has recorded the
     rule yet — never that the zone has no rule, and never that the topic is
     undocumented. Fall back to docs-map.jsonl and the articles, and say which
     section was blank so it gets filled once. -->

## What this is

Running controlled experiments across flow/paywall variants attached to a placement: test types, the
underlying statistics ("Maths behind it"), starting/stopping a test, running a test where one variant
skips the flow or paywall entirely (controlled by a remote-config flag), and reading results and
metrics. This zone owns the experiment mechanism and its statistical interpretation, not the content
being varied or the placement wiring that attaches the test.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| A/B tests | released | `ab-tests` | ab-tests, results-and-metrics, run_stop_ab_tests | — | 3 |
| A/B tests > new | released | `ab-tests` | ab-test-types, ab-tests, run_stop_ab_tests | — | 2 |
| A/B tests > ab-tests/{test}/metrics/regular | released | — | results-and-metrics, run_stop_ab_tests | ai-advisory | 7 |
| A/B tests > {test}/edit | released | `ab-tests` | ab-tests | — | 0 |
| A/B tests > ab-tests/{test}/metrics/cross | released | — | results-and-metrics | — | 0 |
| A/B tests > ab-tests/{test}/metrics/cross/flows | released | — | results-and-metrics | — | 0 |
| A/B tests > ab-tests/{test}/metrics/flows | released | — | results-and-metrics | — | 0 |
| App settings > General | released | `general` | ab-test-types | agent-tooling, analytics, app-and-account-settings, apple-platform (+11) | 11 |
| Flows & Paywalls > Custom Paywalls | released | `paywalls` | ab-test-no-paywall-variants | flow-logic, getting-started, paywalls-legacy | 10 |
| Flows & Paywalls > Custom Paywalls > {paywall}/metrics | released | — | results-and-metrics | flow-logic, paywalls-legacy, placements-and-audiences | 7 |
| Flows & Paywalls > Flow & Paywall builder | released | `adapty-flow-builder` | ab-test-no-paywall-variants | agent-tooling, flow-logic, getting-started | 11 |

The dashboard links into this zone's articles 11 times.
Anchors the dashboard links to. Keep them when you rename a heading: `ab-tests#ab-test-types`, `results-and-metrics#ab-test-results`.
<!-- /mill:auto -->

## Sources of truth

- **When P2BB, the p-value and Predicted P2BB are empty, and why:** backend code (checked 2026-12-21). An arm
  with no viewers and no payers is left out of the comparison: it gets no P2BB, no p-value and a 0 / 0 / 0 range,
  while two or more arms with viewers are still compared. An arm with payers but no viewers counts as more payers
  than viewers. Fewer than two arms with viewers, more payers than viewers on any arm, or a model failure empties
  P2BB on every arm. The p-value exists only on flow tests and needs exactly two arms; an arm without viewers counts
  as one of them. Its `no_conversion_rate` code can't occur without a control arm, and no caller sets one (backend code, 2026-12-21), so the
  dashboard article leaves it out and the CLI table keeps it for scripts. No prediction while more than 20 % of the test's trials are active, or when no arm has a
  P2BB.
- **What the dashboard says about an empty value:** the hover hint on the dash (P2BB, p-value) or on
  **insufficient data** (Predicted P2BB), one text per reason code (dashboard code, 2026-12-21). The leader the
  dashboard marks green and preselects at stop is the arm with the highest P2BB (dashboard code, 2026-12-21).
- **The reason codes in the terminal:** `adapty-cli` `src/cli/views/ab-tests/metrics.ts` (table marks such as
  `— [1]`, the legend under the table, the last two CSV columns).

## What we document, what we don't

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| ab-test-no-paywall-variants | — | marketer | 5 | tutorial |
| ab-test-types | — | marketer | 6 | tutorial |
| ab-tests | — | marketer | 3 | tutorial |
| maths-behind-it | — | marketer | 2 | tutorial |
| results-and-metrics | — | marketer | 36 | tutorial |
| run_stop_ab_tests | — | marketer | 6 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **The reasons for an empty P2BB, p-value or Predicted P2BB live in three articles, added 2026-12-21.**
  `results-and-metrics` (dashboard: P2BB and p-value), `predictions-in-ab-tests` (ai-advisory zone: Predicted P2BB)
  and `developer-cli-ab-tests` (agent-tooling zone: the codes in the table legend, `--json` and `--csv`). A new or
  changed reason moves all three. `developer-cli-placements` (agent-tooling zone) carries the same codes for the A/B
  arms of a placement tree in `--json`, with the only table of the predicted P2BB codes; it moves with them. A regular flow
  test's page predicts from the test's whole life, not the selected range. On the page of a paywall or crossplacement
  test, a range or filter that leaves no arm with a P2BB empties the prediction too (checked 2026-12-21). The dashboard's own P2BB tooltip and the "We've updated how P2BB…" notice are
  dashboard texts in the dashboard map: they change with a map pull, never by hand.
- **The run/stop/edit behaviour in `run_stop_ab_tests` has a terminal twin in `developer-cli-ab-tests` (agent-tooling zone), added 2026-10-23.** A change to what a start, stop or Modify does (who moves into the test, the three stop options, archive rules) moves both; the CLI page states it from `adapty-cli` source, the dashboard page from the UI. Every article in the A/B tests sidebar category except `results-and-metrics` (`ab-tests`, `ab-test-types`, `run_stop_ab_tests`, `ab-test-no-paywall-variants`, `maths-behind-it`) carries the same `:::tip` before its first heading, linking the CLI and skill pages; a new article in the category gets it too. `results-and-metrics` has none by request (2026-10-23), when the CLI read no results. Since CLI 0.18.0 it does (`ab-tests metrics`), and `results-and-metrics` links those commands in its intro instead of a tip (checked 2026-12-21).

## Boundaries

- **`placements-and-audiences`** — is the ticket about attaching an A/B test to a placement/audience
  (`add-audience-paywall-ab-test`, `placements-and-audiences`), or about the test's own lifecycle, math,
  or results (here)?
- **`flow-logic` / `flow-design` / `paywalls-legacy`** — the variants themselves (a flow or a legacy
  paywall) are built and styled in their own zones; this zone only covers testing them against each
  other.
- **`ai-advisory`** — `predictions-in-ab-tests` (in `ai-advisory`) forecasts a test's outcome using AI
  Growth Advisor's predictive models. Is the ticket about the prediction model itself (`ai-advisory`) or
  the test mechanics/actual results (here)?
- **`ads-manager`** — `ads-manager-cpp-ab-tests` is a different, Apple-Ads-specific A/B test (comparing
  Custom Product Pages). Distinguish by whether the experiment concerns Adapty flows/paywalls (here) or
  App Store Custom Product Pages inside Ads Manager (`ads-manager`).

## Ticket language

Rows name article ids from the roster above. Corpus-wide synonyms (Flow Builder ↔ Flow & Paywall Builder, paywall ↔
flow in v4, remote config ↔ custom JSON) live in `aliases.md` and are deliberately not repeated here.
Note that statistics questions arrive phrased as bugs — read them as questions before believing them.

| How a ticket says it | Where it actually lives |
|---|---|
| "test result isn't significant yet", "how many users do I need", "why isn't the result final" | `maths-behind-it`. The main output is probability to be best from a Bayesian model, and **you** pick the decision threshold (95% is only a convention). Corrected 2026-12-21: flow tests do show a p-value for purchase conversion, beside P2BB (`results-and-metrics` *p-value*). The metric is also a proxy: 14-day ARPU standing in for 12-month revenue per user, so a young test genuinely cannot be read yet. |
| "P2BB says A wins but the dashboard picked B", "which variant is actually winning" | `results-and-metrics`. Corrected 2026-12-21 (dashboard code): the green highlight and the preselected winner at stop come from **P2BB**, as the article says; the brief used to say Revenue per 1K users. P2BB and Predicted P2BB can still disagree (`predictions-in-ab-tests`). |
| "P2BB shows a dash", "P2BB is 0% on one variant", "no p-value", "the dash on one variant only" | `results-and-metrics` *Probability to be best* and *p-value*; `developer-cli-ab-tests` *Why a value is empty* for the codes. A dash on every arm means the arms aren't compared; a dash on one arm means it has no views and no payers while the others are compared (it used to read 0 %). The hint on the dash names the reason. |
| "numbers changed after we stopped the test", "the leader moved overnight" | `run_stop_ab_tests` for the mechanism (metrics keep updating after a stop as later purchase and revenue events are attributed to users who participated), `results-and-metrics` for what each number means. |
| "holdout group", "control that sees nothing", "incremental lift of showing a paywall at all" | `ab-test-no-paywall-variants`. There is no built-in empty variant: you add a `show_paywall` remote-config flag to both variants and your app branches on it. Do not log a view for the empty variant — it was never shown. |
| "conversion rate is wrong", "views are zero", "test stats don't match our own analytics" | `ab-tests` and `run_stop_ab_tests` both carry the constraint: outside Flow/Paywall Builder you must call `logShowFlow` (iOS v4+) / `logShowPaywall` yourself. Two second-order causes in `results-and-metrics`: views update periodically rather than in real time, and every metric except views is attributed to the product, not the flow. To label the variant in the app's own analytics, `run_stop_ab_tests` *Send the variant to your analytics* (2026-12-13) uses the fetched flow's or paywall's `variationId`, plus `variationName` for flows (SDK 4.2+; 4.3+ for Flutter, Unity and KMP), or the webhook and S3/GCS export fields. |
| "can't change a running test", "need to fix the weights mid-flight" | `run_stop_ab_tests`. Only drafts are editable. **Modify** duplicates the test under the same name and stops the original — so the data splits into two entries in analytics, which is usually the real cost the ticket is about. |
| "restart the test", "undo the stop", "we stopped it by accident" | `run_stop_ab_tests`. Stopping is irreversible; there is no restart. |
| "what do users see now that the test ended" | `run_stop_ab_tests` — three explicit choices at stop time; the "don't show any specific" option hands the placement back to audience priority. |
| "user is stuck on the old variant", "can we reassign this user", "still seeing the test after we stopped it" | `ab-test-types`, crossplacement stickiness. The first placement the user hits fixes the assignment, it cannot be changed, and it persists 90 days *even after the test stops* — tunable in General settings as Cross-placement variation stickiness. The period is fixed when the test stops: changing the setting afterwards doesn't release that test's users (backend code, checked 2026-11-23; `general` used to say the opposite). |
| "test isn't reaching our users", "only new installs are in it", "some users skip the test entirely" | `ab-test-types`. Crossplacement admits **new users only** (no flow or paywall variant assigned in about the last 4 months, from assignment records, not fetches: `ab-test-types`, corrected 2026-12-13 from "`getPaywall` never called") and outranks regular tests; regular tests are the option for existing users. Users on older SDKs skip tests silently — crossplacement needs v3.5.0+, flows v4.0.0+, onboardings v3.8.0+. |
| "same prices across onboarding and settings", "keep the variant consistent app-wide" | `ab-test-types`, crossplacement — but paywall placements only; it cannot include flow or onboarding placements. |
| "two tests fight over one placement", "which test wins", "can we set test priority" | `ab-test-types`. Priority is assigned automatically by the order tests were added and cannot be set by hand; narrower audiences outrank All Users. |
| "our crossplacement test shows up as several tests in analytics" | `ab-test-types` — expected: one `<test-name> child-N` per placement, numbered in placement order. Filter by Placement. |
| "more than two variants", "test suddenly became crossplacement" | `run_stop_ab_tests`. In the Variants table rows are variants (up to 20) and columns are placements — adding a second *column* silently converts the test to crossplacement, paywalls only. |
| "ARPU / completion rate missing from our test" | `results-and-metrics`. ARPU, completions, and unique completion rate are onboarding-test-only metrics. |

## Gaps and misses

