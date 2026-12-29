---
zone: analytics
sources: [analytics-export-api-spec]
reviewed_shape:
reviewed_at:
---

## What this is

Kept as one zone on purpose (37 articles): the full Adapty Analytics product — the concepts behind it
(how Adapty analytics works, discrepancies and troubleshooting, controls/filters/grouping/comparing
proceeds), every named chart and metric (MRR, ARR, LTV, ARPU/ARPPU, active subscriptions/trials, churn,
billing issues, grace periods, refunds, installs, revenue, and comparison reference tables), reports,
and push notifications about new analytics events. This is the general revenue/subscription metrics
reference used by anyone reading dashboard charts, independent of which acquisition channel or ad
product drove the numbers.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Analytics > Charts | released | `charts` | active-subscriptions, active-trials, analytics, analytics-conversion (+22) | app-and-account-settings | 31 |
| Analytics > Cohorts | released | `analytics-cohorts` | analytics, analytics-cohorts | ai-advisory | 9 |
| Analytics > Funnels | released | `analytics-funnels` | analytics, analytics-funnels | getting-started | 12 |
| Analytics > LTV | released | `ltv` | analytics, ltv | — | 2 |
| Analytics > Retention | released | `analytics-retention` | analytics, analytics-retention | — | 7 |
| App settings > General | released | `general` | analytics-retention, discrepancies-and-troubleshooting | ab-tests, ads-manager, agent-tooling, app-and-account-settings (+12) | 11 |
| Overview | released | `overview` | analytics, overview | app-and-account-settings, getting-started, migration-from-competitors | 3 |
| Settings > Profile | released | `account#general-settings` | analytics, reports | app-and-account-settings | 2 |
| Analytics > Conversion | released | `analytics-conversion` | analytics-conversion | — | 1 |
| Flow & Paywall Builder > Products | builder | — | controls-filters-grouping-compare-proceeds | flow-logic | 0 |

The dashboard links into this zone's articles 8 times.
<!-- /mill:auto -->

## Sources of truth

Almost every claim in this zone is a *definition*, and a definition that drifts from the backend is
invisible until someone's number looks wrong. So the question for a task here is rarely "which article"
— it's "how does the backend compute this".

- **Backend and dashboard behavior: Adapty's closed-source code, not citable here — confirm with the
  product team or by testing in the dashboard.** Every chart metric is computed backend-side, one formula
  per chart, and *which events* feed a metric is defined separately from the formula. Three worked
  examples verified against backend code while writing this brief: New subscriptions is
  `{subscription_started, trial_converted}`, which is exactly why the metric outruns the
  `subscription_started` event; MRR divides each transaction by *its own* purchase→expiry span in days ÷
  (365/12) rather than by the product's declared duration, which is where the article's "weekly ≈ 0.23
  months" comes from and why an offer or a partial period moves the divisor; ARPPU divides gross revenue
  (refund rows included, negative) by distinct payers counted from purchase events only, which is the
  asymmetry `refund-events` describes.
- **These definitions change under the docs.** Checked 2026-08-11: a backend change on 2026-08-06 added
  an App Store Brazil proceeds rate of 0.74 effective 2026-07-06 — confirm the current state, not a stale
  snapshot, before writing a definition.
- **Adapty-computed versus passed through from a store, and therefore who can settle a discrepancy.**
  Per transaction the store supplies price, currency, country and refund events. **Corrected 2026-12-21
  (backend code, feature branch unmerged at writing):** an earlier version said every store also supplies
  its own commission and tax rate. The App Store and Google Play supply neither, and charts and
  integration events ignore any rate stored on their transactions (imported history, the Server-side
  API). Rates are stored only for Stripe (the fee from the charge; the tax only when the invoice has one),
  Paddle (fee and tax of each charge) and `setTransaction` requests that send `price.fee_amount` /
  `price.tax_amount`; the backend records "not reported" when a rate is missing.
  Adapty computes everything else — the USD conversion (one stored currencylayer historical rate per
  currency per date), every bucket and aggregation, and the fallbacks in the next bullet. That split is
  the triage rule for a "your number differs from the store's" ticket: if the disputed figure traces to a
  store-supplied field, the store's own transaction record is the arbiter and reading Adapty code will
  not settle it — which is why `discrepancies-and-troubleshooting` opens by telling the reader to compare
  raw per-transaction exports rather than totals.
- **Proceeds / net revenue (verified against backend code).** One computation produces the three
  columns behind the gross / after-commission / after-commission-and-taxes dropdown, and net is proceeds
  **÷ (1 + tax rate)** — tax is divided out of a tax-inclusive price, not subtracted from it. The
  order, rewritten 2026-12-21 from backend code (feature branch unmerged at writing; charts and
  integration events now share it): (1) App Store and Google Play always take the store rules — the
  commission ladder (0.85 for Small Business / 364-day-plus / Play auto-renew, country overrides, 0.7
  default) and the tax from App Store Brazil 0.225, then Adapty's tax-rate table keyed on (country,
  store, currency); (2) any other store takes its stored rates, each on its own; (3) a missing proceeds
  rate falls back to Stripe 0.955, Paddle 1.0, anything else 0.7 / 0.85 after 364 days, and a missing tax
  rate to no tax, never to the table (**2026-12-25**, contract of a backend change in progress, not in code
  at writing: FunnelFox Billing falls back to 0.955, like Stripe, instead of 0.7 / 0.85); (4) a Paddle refund with both rates stored keeps the fee and
  returns the tax (proceeds rate 1, tax t·p / (1 + t − t·p)). The earlier version of this bullet said no
  article mentions the fallbacks: `how-adapty-analytics-works` has explained the App Store and Google
  Play tax estimate on `main` since before this date, and since 2026-12-21 documents the non-store
  defaults in `#stripe-paddle-and-custom-stores`. Two consequences still hold: don't source a published
  **App Store or Google Play** commission percentage from the ladder (the stores' own terms are the
  truth); the Stripe 4.5%, Paddle no-fee, FunnelFox Billing 4.5% and custom store 30% / 15% defaults are
  Adapty's own rule with no store terms behind them, so the docs publish them as Adapty's defaults. Charts
  apply the fallback each time they show data, and integration events when they are sent, so a change of a
  default moves past purchases in charts but not events already sent (same contract, 2026-12-25; now a
  paragraph after the default-fee table in `#stripe-paddle-and-custom-stores`). A tax without a fee is
  stored against the store default, so net = price − default fee − tax; when the default fee and the tax
  reach the price, no tax rate is stored and only the default fee applies (backend code,
  2026-12-25; the worked example after the defaults paragraph in the same
  section). And never promise a reader
  that a proceeds figure is store-reported without checking whether their store reports the rate at all.
- **Timezone and install definition re-scope every chart (verified against backend code).** Both are
  per-app analytics settings (timezone, default UTC; install-counting method, default profile ID, three
  values). A single-app request inherits the app's settings, anything else is forced back to UTC +
  profile ID, while the Overview page passes its own timezone in. That is the mechanism behind
  `overview`'s "its own timezone and install-counting settings" note. Every date bucket starts at
  midnight in the chosen timezone, and `analytics-cohorts` / `ltv` bucket on the profile's install date,
  so both settings silently move cohort membership too. The settings' own dashboard UI is documented in
  `general` (`app-and-account-settings` zone), so a behaviour change lands in two zones.
- **The row a metric sums is assembled before any metric formula runs.** That is where the amount a
  chart later sums is decided: a refund row is written as a negative amount into the same amount column
  (refunds are negative revenue rather than a separate subtraction — the mechanism behind negative
  buckets), and an upgrade-driven cancellation is written as `0`, not as a negative. Confirm refund,
  upgrade, or proration amounts at that layer with the backend team; the per-metric formula will not
  tell you.
- **Do not infer a claim class from a neighbouring metric's article — this is the zone's standing
  hazard.** With 37 near-siblings the tempting move is to copy the adjacent article's wording, but the
  ~30 metric formulas were written independently and genuinely disagree. Refund handling is the worst
  case (`mrr` excludes refunded transactions and so rewrites history; `revenue` sums a negative row on
  the refund date; `arppu` keeps the refunded payer in the denominator) and its doc-side matrix is
  `refund-events#how-metrics-handle-refunds`. Filter and grouping support is the second case: the
  per-article "Available filters and grouping" lists differ per metric on purpose, and
  `controls-filters-grouping-compare-proceeds` says so explicitly. Paywall and flow **view** counts are a
  third source entirely — they only count what the SDK logged, so ground truth for whether a view exists
  is an SDK repo (see Boundaries).

  **"The SDK logged it" is necessary but not sufficient — corrected 2026-12-02.** Which report a
  logged show lands in is decided backend-side. An earlier version of this paragraph (2026-08-26) called
  "flow screens count as paywall views" unmerged branch state; the change reached the backend's main
  branch on 2026-09-01. Funnels counted rendered flow screens before that; the charts and the View → Trial /
  View → Paid conversions count them since that change. Production deploy dates aren't verified. Current
  behaviour, verified against backend code on 2026-12-02:
  - In paywall-view reports (Funnels' **Paywall displayed**, the View → Trial / View → Paid
    conversions, and the same numbers in the Export Analytics API and the CLI) a rendered flow screen
    counts only when it shows a paywall.
  - Since a backend change merged on 2026-12-02 (deploy date not verified), a `logShowFlow` call for a
    flow drawn with the app's own UI counts there too, as a
    view of the paywall screen of the flow version shown; a version with no paywall screen gives none.
    Before that these reports showed zero for such flows while A/B, flow and placement metrics counted
    them. The rule is applied at read time, so past periods were recalculated.
  - One source per user and flow variant: if the Adapty SDK rendered a screen, the user's `logShowFlow` calls
    for that variant are ignored. Scope = the app and the report's date range, plus the comparison
    period when Compare is on (a rendered screen in either period cancels the calls in both). Filters
    differ by report: in the paywall-view reports filters and groupings don't change the choice; flow,
    A/B test, placement and cross-placement metrics apply their filters (store, country, attribution,
    flow) before the choice. A user who saw a rendered flow but never reached a paywall screen gets no
    paywall view, and that user's calls don't count either.
  - Unique views count each user once across both sources (approximate above about 65,000 users per
    row); total Views of a mixed variant can be an estimate, made for the filtered and
    grouped data, so the rows of a grouped report need not add up to the variant's total. Don't publish
    an error size. Completions, the completion rate and the flow funnel use rendered screens only.
  - A `logShowFlow` / `logShowPaywall` call for a paywall from the old Paywall Builder still adds a second
    view. Views double, so CR purchases and CR trials (purchases or trials divided by Views) drop.
    Unique views, the unique rates, Funnels and the conversions don't change: they count unique users.
  - The cloud export (S3 / GCS paywall visits) carries rendered paywall screens only, never `logShowFlow`
    calls for own-UI flows.
  The canonical statement is `how-adapty-analytics-works#how-adapty-counts-flow-and-paywall-views`;
  every other article links there instead of restating it. Do not document which screen a call is
  credited to when a version has several paywall screens: that choice is temporary, pending a product
  decision. The general lesson stands: for a view-count ticket, "the SDK logged it" and "the metric
  counts it" are two questions, and the routing between them is a backend fact.

- **Where a filter/group attribute's label and per-chart availability actually live — backend, with the
  dashboard able to subtract.** Added 2026-08-26 while adding the Flow / Flow screen dimensions. The
  display label of every filter and grouping attribute is backend-owned, the same way integration form
  fields are, and so is which attributes each chart offers (a common set plus per-chart-type extras).
  **Never take an attribute name from the dashboard code's internal ids** — the label is not there. The
  catch is that the backend returns **one** attribute list for the whole analytics page, so the chart
  drops what it cannot resolve: that is why Installs and ARPU offer no Paywall, Placement, Product, Flow
  or Flow screen even though the backend grants ARPU all of them. Verified against backend and dashboard
  code (merged, 2026-08-26), so this ownership split is current, not branch state. Check a metric
  article's "Available filters and grouping" list against the live dashboard.
- **The Export API spec has one shared filter schema.** Checked 2026-11-12: all six data operations
  reference `#/components/schemas/MetricsFilters`, so a new filter key is one edit there, not six. Source
  notes for a new filter can assume per-operation schemas; check the spec before following them.
- **Virtual currency filter (added 2026-11-12, backend feature branch, unmerged at writing).** Filter
  only, no grouping. The API key is `virtual_currency`, the no-currency value is `no-virtual-currency`
  (hyphens; a planning note had underscores, the backend code has hyphens). It follows the product's
  *current* currency links for all dates, and is absent from Installs and ARPU, like Product. Re-check
  the ARPU/Installs exclusion and the label against the live dashboard after release.
- TODO(owner): there is no registered public source for the analytics computation layer or the event
  ingest behind it; a verified live transaction or the product team is the only check.

## What we document, what we don't

Delta from `scope.md` only; the rules there about obvious UI affordances and evidence for absence apply
here unchanged and are not restated.

- **We document how a number is computed; we stop before telling anyone what to do about it.** The
  house shape is visible across the roster: 18 of the 37 articles carry a `## Calculation` heading, 19 a
  `## Available filters and grouping`, 19 a `## Similar metrics`. Business interpretation is capped at
  one or two sentences in the intro that name the control or grouping worth reaching for (`revenue`:
  monthly resolution, group by product, watch the new-vs-renewal mix; `analytics-retention`: the four
  questions the chart answers). What we never write is a target value or an industry benchmark —
  confirmed by `grep -niE "benchmark|industry average|a good (rate|number)"` across all 37, which returns
  two hits, neither of them a number. A ticket asking "is our churn bad" is not a docs task.
- **Definitions and store-side rules split by who owns the rule.** We document what Adapty does with a
  commission or tax rate; the authoritative rates and the stores' own metric definitions stay with the
  stores and are linked, not restated. The one exception is deliberate and canonical: the Adapty ↔ App
  Store Connect ↔ Play Console name mapping in
  `discrepancies-and-troubleshooting#differences-in-terminology`, which exists precisely because the same
  word means different things on each side.
- **Chart affordances: the hub carries the enumerable and the invisible; the metric articles carry only
  what differs.** `controls-filters-grouping-compare-proceeds` is where a control gets written up, and it
  earns that space by documenting what the reader cannot see — which control exists on which tab, which
  attributes filter versus group, how country is resolved per transaction and why switching App Store
  country doesn't rewrite the past. Individual metric articles never re-explain a control; they list
  their own supported attributes (because support really is per-metric) and link the hub with a
  `:::link` callout — 25 of the 37 do exactly that. A new control is one hub edit plus a line in the
  metric articles whose support changed, not 37 edits.
- **`other-apis` gets the mechanics, we get the meaning.** A metric's definition is written here; the
  Analytics Export API's auth, endpoints, rate limits and response shapes are written in
  `analytics-export-api-spec` and `export-analytics-api` / `export-analytics-api-requests`, and per house
  rule the spec is the maintained reference. The overlap to watch is naming, not prose: the spec carries
  the same metric list as enums (`revenue, mrr, arr, arppu, subscriptions_active, …` and
  `revenue, proceeds, net_revenue`) with a one-line gloss each, so **adding or renaming a metric is a
  spec edit too**, while expanding a definition never is. In the other direction we don't restate export
  mechanics here — `controls-filters-grouping-compare-proceeds` and `discrepancies-and-troubleshooting`
  point at the API and stop.
- **`ai-advisory` gets the model; we get enough to read the column.** Realized numbers are written here,
  predicted ones there — but the boundary already leaks by design: `analytics-cohorts` and
  `metric-comparison-table` define Predicted revenue and Predicted LTV to the depth needed to read a
  cohort column, and that is the intended ceiling. How the model works, what it needs, and when
  predictions are unavailable belong to `predicted-ltv-and-revenue` (and `predictions-in-ab-tests`).
  Don't grow prediction method in a metric article.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| active-subscriptions | — | analyst | 4 | tutorial |
| active-trials | — | analyst | 3 | tutorial |
| analytics | entry | analyst | 11 | tutorial |
| analytics-cohorts | — | analyst | 10 | tutorial |
| analytics-conversion | — | analyst | 22 | tutorial |
| analytics-funnels | — | analyst | 7 | tutorial |
| analytics-retention | — | analyst | 5 | tutorial |
| arppu | — | analyst | 5 | tutorial |
| arpu | — | analyst | 5 | tutorial |
| arr | — | analyst | 6 | tutorial |
| billing-issue | — | analyst | 3 | tutorial |
| billing-issue-converted | — | analyst | 4 | tutorial |
| billing-issue-converted-revenue | — | analyst | 4 | tutorial |
| cancelled-subscriptions | — | analyst | 3 | tutorial |
| charts | entry | analyst | 3 | tutorial |
| churned-expired-subscriptions | — | analyst | 3 | tutorial |
| controls-filters-grouping-compare-proceeds | — | analyst | 10 | tutorial |
| discrepancies-and-troubleshooting | — | analyst | 27 | tutorial |
| expired-churned-trials | — | analyst | 3 | tutorial |
| grace-period | — | analyst | 3 | tutorial |
| grace-period-converted | — | analyst | 4 | tutorial |
| grace-period-converted-revenue | — | analyst | 4 | tutorial |
| how-adapty-analytics-works | — | analyst | 13 | tutorial |
| installs | — | analyst | 8 | tutorial |
| ltv | — | analyst | 5 | tutorial |
| metric-comparison-table | — | analyst | 7 | tutorial |
| mrr | — | analyst | 6 | tutorial |
| new-trials | — | analyst | 3 | tutorial |
| non-subscriptions | — | analyst | 3 | tutorial |
| overview | — | analyst | 3 | tutorial |
| push-notifications | — | analyst | 2 | tutorial |
| reactivated-subscriptions | — | analyst | 4 | tutorial |
| refund-events | — | analyst | 6 | tutorial |
| refund-money | — | analyst | 4 | tutorial |
| reports | — | analyst | 1 | tutorial |
| revenue | — | analyst | 6 | tutorial |
| trials-renewal-cancelled | — | analyst | 3 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **FunnelFox Billing has two sources of fee and tax (2026-12-30, backend code).** Purchases from the FunnelFox integration carry the price only (default fee, no tax); purchases from the direct FunnelFox Billing connection carry the tax of each order but no fee (default fee plus that tax). `how-adapty-analytics-works#stripe-paddle-and-custom-stores` lists both, and `funnelfox-billing` (**web-payments**) links there. A change to either source changes that list.

- **A change in how views are counted touches one canonical section and links, not a retelling.** The
  rules live in `how-adapty-analytics-works#how-adapty-counts-flow-and-paywall-views` (2026-12-02). The docs offer two paths only: Flow & Paywall Builder flows that the
  SDK renders, and custom paywalls on paywall placements. The backend also counts `logShowFlow` calls on flow
  placements (an app that draws a flow itself), but the docs leave that path out on purpose (2026-12-03): don't
  reintroduce it. Short
  pointers to it sit in `analytics-funnels` (Paywall displayed), `analytics-conversion` (both Paywall view
  conversions), `discrepancies-and-troubleshooting` (two "numbers changed" entries, which can both apply), `flow-metrics`,
  `flows-and-paywalls` (Analytics row), `results-and-metrics`,
  `paywall-metrics`, `placement-metrics`, `metric-comparison-table`, `controls-filters-grouping-compare-proceeds`
  (Paywall attribute: flow screens fall under **No Data**), `s3-exports` and `google-cloud-storage`, plus
  three seven-platform families: `present-remote-config-paywalls*`, `migration-to-*-sdk-v4` and
  `*-troubleshoot-paywall-builder` (no Capacitor page in the last one).

- **An App Store commission change touches four articles, not one.** Checked 2026-10-05 (EU 26%/15% from
  2026-10-01, China 25%/12%, Japan and Brazil 26%/15%). The per-storefront table lives
  only in `how-adapty-analytics-works` (`#app-store-commission-rates`). Three more articles state a rate
  or the "30% → 15%" pair in prose: `analytics-cohorts` (Revenue vs Proceeds), `app-store-small-business-program`
  (intro and Losing eligibility), and `set-up-app-store-connect` (the closing link list). The
  `rate_after_first_year` field rows in `webhook-event-types-and-fields`, `analytics-integration` and
  `messaging` say "typically 15%", which stays true with China at 12%. Found with
  `grep -rniE "commission|service fee|tax|VAT|small business"` over `src/content/docs` and
  `src/components/reusable`. The shipped skills restate no rate (grep of the skills repo
  `*.md`, same date).
- **A change to the fee and tax of non-store purchases touches the spec and nine articles** (checked
  2026-12-21; the list is in the `server-side-api` brief's Ripple rules). The owner of the defaults and
  of the Paddle refund rule is `how-adapty-analytics-works#stripe-paddle-and-custom-stores`; the others
  carry one sentence and a link. The `tax_amount_*` rows in `webhook-event-types-and-fields`,
  `s3-exports` and `google-cloud-storage` say `0` for Stripe, Paddle and custom stores, where only
  `net_revenue_*` excludes the tax. A change to one store's default fee is the table row in
  `#stripe-paddle-and-custom-stores` plus each article that restates that rate: `custom-store` and
  `sync-purchases-from-custom-stores` restate the custom store's 30% / 15%, and `stripe` restates its 4.5%;
  none restates the FunnelFox Billing default (`git grep -n "30%\|4\.5%"` over `src/content/docs`,
  2026-12-25). The 4.5% in the `ua-*` articles is Adapty Attribution's, a separate calculation.
- **Source the rates from Apple, not from the backend ladder.** The backend's new rates matched Apple's pages
  on 2026-10-05: the EU payment-options page (`#commissions`), the China news item `developer.apple.com/news/?id=dadukodv`, and the
  Japan and Brazil "Business terms" sections. Japan and Brazil quote 21% + a 5% payment processing fee
  (10% + 5% reduced), so the docs table shows the sum.

## Boundaries

- **`attribution`** — does the question concern subscription/revenue performance generally (here), or
  specifically tie revenue back to an ad campaign or acquisition source (`ua-analytics`, `ua-metrics` in
  `attribution`)? If ad spend or ROAS is part of the question, it's `attribution`.
- **`ads-manager`** — same test — does the metric concern Apple Ads campaign performance
  (`adapty-ads-manager-analytics`/`-metrics`), or general app subscription analytics unrelated to a
  specific ad platform (here)?
- **`ai-advisory`** — is the ticket about a raw metric/chart definition (here), or a prediction/forecast
  built on top of it (`predicted-ltv-and-revenue`, `predictions-in-ab-tests` in `ai-advisory`)?
- **`ab-tests`** — `results-and-metrics` (in `ab-tests`) covers one specific experiment's statistical
  results; the general chart-by-chart analytics reference is here.
- **`sdk-flows-display` / `sdk-flows-manual` — a wrong *number* is not always an analytics question.**
  Added 2026-08-10 after an acceptance test started dashboard-side on "our paywall views doubled" and
  never reached the answer: paywall and flow view counts are produced by SDK-side logging, so an inflated
  or missing count is usually a `logShowFlow`/`logShowPaywall` problem, not a metric definition. Doubled
  views on a paywall from the old Paywall Builder = a manual log call the SDK already makes (the
  `troubleshoot-paywall-builder` family). A `logShowFlow` call for a flow from the Flow & Paywall Builder
  breaks individual view attributions and makes **Views** approximate — see the analytics rule above. Zero views on a hand-rendered screen = the required manual call
  is missing (`sdk-flows-manual`, `present-remote-config-paywalls`). Rule of thumb: if the metric is a
  *view* or *impression* count, rule out the SDK before reading a definition here.
- **`subscribers-and-profiles`** — aggregate/chart-level questions are here; a single customer's own
  record and history is `subscribers-and-profiles`.

## Ticket language

This zone has one article per named metric, so "what is MRR" / "ARPU formula" / "trial churn chart"
phrasings are pure title restatement — the map already resolves them and they are deliberately absent
below. What's here is the other kind of ticket: a number that looks wrong, two metrics that disagree,
or a business question whose wording matches no metric's name. Money-field and revenue-vs-proceeds
synonyms live in `aliases.md` and aren't repeated.

| How a ticket says it | Where it actually lives |
|---|---|
| "Adapty doesn't match App Store Connect", "revenue differs from Google Play", "numbers don't match AppsFlyer/Adjust" | `discrepancies-and-troubleshooting` first — it's a definition or calendar difference, not a bug. The three usual causes: UTC day boundaries vs the store's, Apple's fiscal calendar (a "month" is 4–5 weeks and can start before the calendar month, so never compare a payout report to a calendar month), and same-name-different-meaning metrics (`#differences-in-terminology` maps Adapty ↔ ASC ↔ Play Console). `how-adapty-analytics-works` is the companion for the pipeline side (commission, tax, near-real-time delay). Added 2026-12-13: compare revenue with App Store Connect **Sales and Trends**; **Payments and Financial Reports** count by Apple's fiscal month of collection and pay out at the payment-date exchange rate. A conversion rate over 100% comes from the estimated viewer count (up to about 0.7%) in Paywall view conversions and the Funnels **Paywall displayed** step; with a segment filter the count is exact (`discrepancies-and-troubleshooting`). |
| "how much do we actually get paid", "after Apple's cut", "is this before or after tax", "why is this lower than Sales" | Split: the dropdown that switches gross / proceeds after commission / proceeds after commission and taxes is `controls-filters-grouping-compare-proceeds#display-gross-or-net-revenue`; how the rate is arrived at is `how-adapty-analytics-works#commissions-and-taxes`. Load-bearing constraint, corrected 2026-12-21: for the App Store and Google Play, Adapty **estimates** the tax itself, one rate per country (`#how-adapty-estimates-the-tax`), so net revenue can differ from the store's payout; for Stripe, Paddle and custom stores it deducts only the tax that comes with the purchase (`#stripe-paddle-and-custom-stores`). An earlier version of this row said "Adapty does not calculate taxes" — the article itself contradicts that. |
| "revenue went negative", "chart shows minus", "last month's MRR changed on its own", "historical numbers moved" | Both are `refund-events`, but two different mechanisms — say which one you mean. Forward: refunds are dated to the **refund** day, so a bucket with refunds and no new sales goes negative (`#negative-values`; also `revenue`). Backward: `mrr`, `arr` and `active-subscriptions` apply refunds **retroactively**, removing the subscription from every period it was active, so already-reported figures drop. |
| "does this metric deduct refunds", "retention looks better than revenue for the same cohort", "subscriber count includes refunded users" | `refund-events#how-metrics-handle-refunds` — the master matrix, and the single place to edit when refund behavior changes. The answers that surprise people: `analytics-retention`, `reactivated-subscriptions` (New subscriptions) and `non-subscriptions` deduct nothing; `arppu` subtracts the refund from the numerator but keeps the user in the denominator. |
| "cohort numbers changed when I changed the date range", "can't reproduce ARPPU from Revenue ÷ Payers" | `analytics-cohorts#refund-handling`. Refund effects differ between the **by renewals** and **by days** view modes, so establish the mode before debugging anything. ARPPU cells are cumulative from the cohort's first period, so they never equal a single period's Revenue ÷ Payers. |
| "when do we recoup ad spend", "payback period", "CAC payoff" | `analytics-cohorts` for the grid, `ltv` for the curve. Neither is a single number — both have a by-renewals and a by-days mode that answer different questions. |
| "install count is too high", "install chart is zero", "installs don't match the MMP" | `installs`. Cause is almost always the **Installs definition for analytics** mode: `New device_ids` counts reinstalls (so it exceeds store downloads), `New customer_user_ids` returns zero if the app never identifies users. Second cause: an install is the **first app launch**, not the download, so it lands on a later day than the store reports. A one-time spike follows adding Adapty to an app with existing users or switching from another SDK: each existing user counts as an install on the first launch of an Adapty version (`analytics-charts`, 2026-12-13). |
| "the all-apps dashboard disagrees with the per-app chart", "which timezone is the homepage using" | `overview`. It combines all apps using **its own** timezone and install-counting setting — the per-app App Settings values do not apply there. |
| "which metric should we use", "MRR vs revenue", "ARPU vs ARPPU", "views vs unique views", "two conversion-rate numbers disagree" | `metric-comparison-table` — the side-by-side. It also maps paywall/placement metric names (a different zone) onto their analytics-chart equivalents, which is what most "two numbers disagree" tickets actually need. |
| "first-time subscribers", "new subscriptions count doesn't match `subscription_started` events" | The New subscriptions chart is `reactivated-subscriptions` — the filename is legacy and does **not** describe the content; every "new subscriptions" link resolves there. The event mismatch is `discrepancies-and-troubleshooting#new-subscriptions-metric-vs-the-subscription_started-event`: the metric includes trial-to-paid conversions, the event doesn't (`trial_converted` fires instead), so the metric is always higher. |
| "churn rate", "how many users left", "cancellations", "voluntary vs involuntary churn" | Ambiguous by design — split before answering. Auto-renew switched off while access continues to period end is `cancelled-subscriptions` (trials: `trials-renewal-cancelled`); access actually ending is `churned-expired-subscriptions` (trials: `expired-churned-trials`). The voluntary/involuntary breakdown itself comes from the Expiration reason grouping in `controls-filters-grouping-compare-proceeds` or the churn-reason step in `analytics-funnels`. |
| "failed payment", "card declined", "dunning", "did we win those subscribers back", "how much revenue did retries recover" | A four-way family. Entering the retry window = `grace-period` (6 days weekly, 16 days otherwise); the state reached only **after** grace expires unpaid = `billing-issue`; recovery counts = `grace-period-converted` / `billing-issue-converted`; recovered money = `grace-period-converted-revenue` / `billing-issue-converted-revenue`. Recovery *rates* are in `analytics-conversion`. |
| "paywall views missing from the funnel", "funnel step 2 is empty or too low" | `analytics-funnels#paywall-displayed`. Two causes, both easy to miss: a flow version with no paywall screen adds no view (rendered screens count only when they show a paywall; a `logShowFlow()` call is credited to the version's paywall screen), and the step counts only users whose **install** date falls in the selected range — a view by an older user is excluded. |
| "filter by country", "compare to last month", "group by product", "export the chart data" | `controls-filters-grouping-compare-proceeds`. Not every chart supports every attribute (ARPU and Installs are notably limited), so check the metric's own "Available filters and grouping" section too. Country is stamped **per transaction** from store country → IP country → purchase currency (corrected 2026-10-07; this row and the article used to put device IP first — backend code shows store country first), so switching App Store country doesn't rewrite past transactions. The same country picks the App Store commission rate. Added 2026-12-13 (`controls-filters-grouping-compare-proceeds`, `analytics-conversion`, `analytics-funnels`): with a segment filter or grouping, Funnels and the Paywall view > Trial / > Paid conversions cover at most the last year, and the Export Analytics API and `adapty analytics` reject an earlier start instead of shortening it; a segment with a VC balance filter can't filter or group; **Paywall** > **No Data** also holds purchases Adapty didn't link to a paywall; renewal conversions always count a product change as a new first payment. |
| "email me the metrics", "notify me when we make a sale", "daily revenue digest" | Two unrelated products, neither named after email or phone. Email digests are `reports` — they mirror whatever your `overview` page is configured to show (metrics, order, timezone, revenue type), delivered 9 AM local. Phone alerts are `push-notifications` — the Adapty companion app, capped at 1000/day across all apps. |
| "consumable count is higher than the money we made", "one-time purchase chart" | `non-subscriptions`. It counts purchase events and subtracts nothing for refunds, and it's broader than "one-time purchase" — consumables and non-renewing subscriptions can each be bought repeatedly. |

## Gaps and misses

- **2026-10-07: the commission rate follows the store country, and the fallback differs by surface.**
  Per developer feedback, Adapty picks an App Store country rate by the store country (the buyer's
  Apple account country), never by location or IP. When the store country is unknown, analytics
  (charts, A/B tests, onboardings) fall back to the IP country, then the purchase currency, while
  integrations and webhooks use the App Store country in Apple's transaction. So one purchase can carry
  different proceeds in a chart and in an integration; reported as under 0.1% of EU revenue since
  2026-10-01. Documented in `how-adapty-analytics-works#commissions` as a note. Backend code (2026-10-07)
  confirms store country → IP country for the backfill and profile paths; the live chart ingest isn't in
  that code, so the currency step rests on developer feedback. `controls-filters-grouping-compare-proceeds#how-country-is-determined`
  was changed to the same order in the same pass.
  **Update 2026-12-21 (backend code, feature branch unmerged at writing):** for the commission,
  integration events now go profile store country → the transaction's store country → IP country →
  currency country, so they match charts when Apple's transaction has no country either; the note in
  `#commissions` says so. **Resolved the same day (backend code, uncommitted on the feature branch):**
  the realtime webhook tax lookup now uses that chain too, so events, webhooks and S3 / GCS exports take
  the commission and the tax rate from one country. The export also writes that country into its
  `store_country` column; the column rows in `s3-exports` and `google-cloud-storage` now describe the
  chain, and the `#commissions` note says both analytics and integrations take commission and tax from
  the country they select.
  **Corrected 2026-12-22 (backend code, review fix on the same branch):** the export no longer writes the
  commission country into `store_country`. The column keeps the store country of the profile, then of the
  transaction, and stays empty without them, as before; only the commission and the tax rate fall back to
  the IP country and the currency country. The column rows in `s3-exports` and `google-cloud-storage` say
  so. Also from the same branch: Paddle (and every store outside the App Store and Google Play) applies
  the stored proceeds rate and tax rate separately; a missing proceeds rate means the full amount, a
  missing tax rate means no tax. `paddle#proceeds-and-refunds-in-event-data` was corrected to match.

- **Corrected 2026-10-05: "the stores automatically report" country-specific rates was wrong for the App
  Store.** `how-adapty-analytics-works#commissions` said App Store renewals after year one and country
  rates are reported by the stores. Backend code (2026-10-05) shows Apple reports no commission rate on
  App Store transactions, so Adapty's own country rules always decide it. The article now says Adapty
  applies the rate.
- **Resolved, checked 2026-12-21:** `how-adapty-analytics-works#taxes` on `main` says Adapty estimates the App Store and Google Play tax on its own (subsection *How Adapty estimates the tax*); the phrase below is gone. The original entry, kept for history:
  **Open, 2026-10-05: "Adapty does not calculate taxes" is still in `how-adapty-analytics-works#taxes`.**
  Backend analysis (2026-10-05) describes App Store VAT as derived by Adapty from Apple's price points
  (customer price against Apple's proceeds) and stored in a synced tax-rate table, which contradicts "Apple and Google … report it back". Not edited: it needs a decision
  from the docs owner on how much of the estimate to explain. Checked from that analysis only, not by reading the code.

