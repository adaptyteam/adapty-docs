---
zone: ads-manager
sources: []
reviewed_shape:
reviewed_at:
---

## What this is

Adapty Ads Manager: a dedicated product for managing Apple Search Ads campaigns from inside Adapty —
real-time analytics tied to installs/trials/revenue, campaign/ad-group/keyword creation and management,
automation rules (bid/budget/keyword/search-term rules), market intelligence (competitor keyword
visibility), Custom Product Page A/B tests, and a conversational AI agent scoped to the connected Apple
Ads account. This is campaign management and optimization for one ad platform (Apple Search Ads), run
inside Adapty instead of Apple's own console.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| App settings > General | released | `general` | ads-manager-settings | ab-tests, agent-tooling, analytics, app-and-account-settings (+12) | 11 |
<!-- /mill:auto -->

## Sources of truth

- **Backend and dashboard behavior: Adapty's closed-source code, not citable here — confirm with the
  product team or by testing in the dashboard.** The split from `integrations` is worth stating plainly:
  this zone's metric names, labels, column groups and form option lists are defined in the dashboard,
  not in the backend (dashboard code, 2026-10-01). Unlike integration setup forms, Ads Manager fields
  have no backend-owned labels. So the standing corpus rule "a form field's title is not in the
  front-end code" is an `integrations` rule, not a corpus rule; do not apply it here — the live
  dashboard's labels are the source.
- **Which numbers are ours and which are Apple's is exactly the column grouping**, and that decides who
  can answer a "numbers don't match" ticket:
  - **Performance** and **Advanced downloads** are Apple Ads report fields, relabelled — spend/local
    spend, impressions, taps, TTR, CPM, CPT, downloads / new downloads / redownloads split by
    tap-through and view-through, Avg CPA, DPM. Nothing in this group is sourced from Adapty data, so a
    discrepancy is between Adapty's copy of Apple's report and Apple's own console.
  - **Conversions** and **Cohort** are Adapty's funnel joined onto Apple's spend: Adapty installs, trials,
    trials converted, subscriptions, non-subscriptions, revenue/ARPU/ARPPU/ARPAS/ROAS/ROI, and every
    `*_cr` and `cost_per_*` derived from them. These are ours to explain and ours to fix.
  - The trap inside that split: **Downloads** (Performance) is Apple's count, **Installs** (Conversions)
    is Adapty's — "Installs" is Adapty's install count and "Downloads (Total)" is Apple's `totalInstalls`.
    Two adjacent columns, two different systems of record. Every "installs don't match downloads" ticket
    is this. Since 2026-12-13 `adapty-ads-manager-metrics` explains it after the Conversions table: an install
    comes from the Adapty SDK at first open, and with no Apple Ads attribution result within an hour it is
    credited to no campaign.
  - **Insights** — Impression share (all), Impression share (first), Rank (all), Rank (first), and Search
    popularity (current) (labels verified against dashboard code, 2026-10-01). Search-term rows carry
    Apple's values. **Keyword rows are Adapty's calculation** from the search terms matched to the
    keyword (the feature spec: "Based on the search terms matched to it"), because Apple's impression
    share report has no keyword dimension. Corrected 2026-10-01: this line used to say Insights are "not
    computed by us".
    - Unconfirmed, 2026-10-01: the feature spec specifies **>90%** for the 91–100% bucket, and Rank as the
      latest day only, whatever the date range. The released dashboard has no `>90` case (it rounds the
      bucket midpoint) and sends the date range with every request. The backend side is unchecked.
      The docs follow the spec.
  - The service models the reconciliation itself: it carries Apple's value and Adapty's internal value
    side by side, so an Apple-vs-Adapty gap is an expected state, not necessarily a bug.
  - **Revenue basis is not this zone's to define.** The gross / proceeds-after-commission /
    proceeds-after-commission-and-taxes control is the dashboard-wide control, reused verbatim by Ads
    Manager, and its own help link points into the `analytics` zone (article id
    controls-filters-grouping-compare-proceeds).
- **Enum values, required/optional flags and endpoint shapes** come from the ASA service's API contract,
  which is not public — confirm with the product team.
- **Automation-rule semantics** (dashboard code, 2026-08-17 — the four create-rule modals: keyword,
  ad group, campaign, search term):
  - **What a rule may act on**: one target type (campaign, ad group, targeting keyword, search term) and
    a closed action set — change bid / enable / pause / add-as-keyword-to /
    add-as-negative-keyword for keywords; change default bid / change CPA goal / pause / enable for ad
    groups; change daily budget / pause / enable for campaigns; add-as-keyword-to and
    add-as-negative-keyword only for search terms.
  - **Schedule granularity does not differ by rule level.** All four modals ship a byte-identical
    12-option list — Once, Every hour, Every 3/6/12 hours, Every day, Every 2/5/7/14/30/90 days — plus an
    hourly start-time picker on every non-Once option. The articles' disagreement is therefore a docs
    defect, not a product difference, and the daily-granularity phrasing understates the product. The
    API contract additionally accepts daily/weekly/monthly frequency shapes that no form offers —
    contract capability, not a documentable feature.
  - **The real per-level difference is the condition list, not the schedule.** Keyword, ad-group and
    campaign rules build conditions from the shared filter columns (all five metric groups), while the
    search-term rule builds from the search-terms filter columns, which are the Performance group only.
    Search-term rules can condition on Apple delivery metrics and nothing else — never on trials,
    subscriptions or revenue.
  - **Not established: what an enabled rule overrides.** Nothing in the dashboard says a rule's next run
    overwrites a manual bid edit; that is server-side behavior. Treat it as unverified until the product
    team confirms it.
- **Segments page** (dashboard code, 2026-10-20 — on for everyone from that date): a sidebar
  **Segments** page replaced the old **Create segment** window. The Ads Manager **Actions** menu now has
  **Create segment from …** and **Add to segment…**, both opening one editor drawer; rows must come from
  one app. A segment built there is an ordinary Adapty segment titled with a fixed `[ASA] ` prefix and
  exactly one `IN` condition on campaign, ad group or keyword (Apple Ads numeric IDs). Keywords can't share
  a segment with campaigns or ad groups; campaigns mixed with ad groups are saved as their *current* ad
  groups, so later ad groups don't join. The page lists only `[ASA]` segments of that exact shape; one
  edited elsewhere is hidden behind a link to **Profiles & Segments**. Creating a segment never attaches it
  to a placement. Apple Ads app → Adapty app matching: Apple Ads settings link, then Apple app ID, then a
  unique bundle ID, then a manual pick that only the current browser remembers.
  - The page's own hint says to add the App Store ID in the Adapty app's "general settings", but the
    matched field is the **Apple app ID** of the App Store integration. The docs point to the integration
    step, not general settings.
- **What is Apple's, and therefore not ours to define**: keyword match types (`BROAD`, `EXACT`, `AUTO`),
  placements (`SupplySources`), channel / billing-event / pricing model (`CPC`, `CPM`), and the entire
  not-serving vocabulary (`ServingStateReasons`, ~40 values from `APP_NOT_ELIGIBLE_SEARCHADS` to
  `CREDIT_CARD_DECLINED`). Custom Product Pages, creatives and the supported country/region list are read
  from Apple through explicit proxy endpoints. Adapty passes all of this through verbatim: their meaning,
  their constraints and their review requirements are Apple's, and Apple's docs are where a reader goes
  for them.
- **Keyword Suggester and Search Popularity (launched 2026-08-16) sit on a third API surface**, not the
  ASA admin API (dashboard code, 2026-08-17). Neither endpoint takes an app ID, so neither page has an
  app/campaign scope picker, and the Keyword Suggester page works without an Apple Ads connection. The
  load-bearing copy — the forbidden-language glossary (popularity ≠ search volume, categories ≠
  keywords), the 50-token list cap, the Keyword Suggester's 6-hour cache — is defined in the dashboard; check the live pages.
  Search Popularity states no cache since docs PR #1000: a Sunday–Saturday week or a calendar month
  becomes available 5 days after it ends, once Apple publishes it (`ads-manager-search-popularity`).
- TODO(owner): **the ASA service that computes all of the above is not a public source.** Server-side
  rule execution, scheduling behavior, sync cadence, and how any Conversions/Cohort metric is actually
  computed have **no readable ground truth** for an agent; confirm with the product team. Its only
  overlap with the main backend is the Apple Search Ads attribution integration, which belongs to
  `integrations`.
- **2026-12-23 — Members tab (dashboard code, 2026-12-23).** The Owner sets **Full**, **Read** or **Restricted** per
  member and campaign group. **Full** is the default, also for groups connected later. The Viewer role stays read-only
  even with **Full**; the Ads Manager role has no such limit in the dashboard. Open question: whether the limits also
  apply in the CLI and MCP. The CLI code has no such check, and the Ads Manager server code is not a public source.

## What we document, what we don't

- **We document Adapty's surface over Apple Search Ads, not Apple Search Ads.** A reader can always go
  read Apple's docs, and re-teaching campaign structure, match-type theory or the App Store review flow
  only ages badly in our repo. `ads-manager-manage-ads` is the model: it sends the reader to Apple to
  create and get a Custom Product Page approved, then documents only what Adapty does with the approved
  list. What we owe the reader instead is the part Apple cannot tell them — which Apple field Adapty
  relabels, what Adapty's own metrics add on top of Apple's, where the Adapty UI enforces an Apple
  constraint at a different moment than Apple's console does, and what Adapty's automations do on their
  behalf.
- **The one exception**: an Apple constraint that makes the Adapty UI look broken gets documented, in one
  sentence, attributed to Apple — a campaign that won't serve, a match type that can't be edited after
  saving, an ad group with no keywords. State the constraint and whose it is; don't rebuild Apple's
  tutorial around it.
- **The AI Agent (`ads-manager-ai-agent`) is the easiest thing in this zone to overstate.** A doc may
  state the entry point and the scoping — the **Ask AI Agent** button in the account header, one app
  selected before it will answer, thumbs-up/down feedback per reply — and that it answers questions about
  the connected Apple Ads account across the Apple-spend-to-Adapty-funnel join. A doc may **not** claim it
  changes a campaign, bid or budget, and may **not** claim it is incapable of doing so: the agent runs
  server-side tools that no source we can read enumerates. Write it around what the reader does with the
  answers, not around a capability boundary we cannot verify. Two more restraints: call it "AI Agent", the
  reader-facing name, and nothing else, and don't assert availability — the button is
  gated by a feature flag that merely defaults on, and the panel's own intro still reads
  "Early access · By invitation". A per-company AI token quota can also block sending; that is a real
  reader-visible limit and the only availability fact currently safe to state.
- **Boundary against `attribution`, in terms of what gets written**: this zone writes about Apple Ads
  objects, their metrics and the automations over them. Anything about *how* a user came to be attributed
  to a channel, comparing channels, or tracking links is written in `attribution` even when the channel is
  Apple Search Ads. Working test: if the sentence stays true with Meta or TikTok substituted for Apple, it
  is not an Ads Manager sentence.
- **Boundary against `analytics`**: this zone never defines a subscription metric or a revenue basis from
  scratch. `adapty-ads-manager-metrics` defines metrics *as they behave in the Ads Manager tables* — the
  cohort windows, and the joins onto Apple spend that make a `cost_per_*` or `*_cr` exist at all — and
  links out for the general definition. In particular, don't restate the store-commission and tax rules
  behind the gross/proceeds/net selector: it is literally the dashboard-wide control (see *Sources of
  truth*), and `analytics` owns its definition.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| adapty-ads-manager | entry | marketer | 2 | tutorial |
| adapty-ads-manager-analytics | entry | marketer | 15 | tutorial |
| adapty-ads-manager-get-started | — | marketer | 3 | tutorial |
| adapty-ads-manager-metrics | — | marketer | 4 | tutorial |
| ads-manager | entry | marketer | 0 | tutorial |
| ads-manager-ai-agent | — | marketer | 5 | tutorial |
| ads-manager-automations | entry | marketer | 10 | tutorial |
| ads-manager-automations-ad-group-rules | — | marketer | 3 | tutorial |
| ads-manager-automations-campaign-rules | — | marketer | 3 | tutorial |
| ads-manager-automations-keyword-rules | — | marketer | 5 | tutorial |
| ads-manager-automations-search-terms | — | marketer | 5 | tutorial |
| ads-manager-convert-to-skag | how-to | marketer | 3 | tutorial |
| ads-manager-cpp-ab-tests | — | marketer | 13 | tutorial |
| ads-manager-create-ad-group | — | marketer | 6 | tutorial |
| ads-manager-create-campaign | — | marketer | 7 | tutorial |
| ads-manager-create-segments | — | marketer | 7 | tutorial |
| ads-manager-keyword-suggester | — | marketer | 3 | tutorial |
| ads-manager-manage-ads | — | marketer | 5 | tutorial |
| ads-manager-manage-keywords | — | marketer | 14 | tutorial |
| ads-manager-market-intelligence | — | marketer | 6 | tutorial |
| ads-manager-overview | — | marketer | 3 | tutorial |
| ads-manager-search-popularity | — | marketer | 4 | tutorial |
| ads-manager-settings | — | marketer | 8 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **An Insights metric changes** (2026-09-30): `adapty-ads-manager-metrics` § Insights, and the
  **Insights** bullet in `adapty-ads-manager-analytics` § Metrics. Outside this repo, the API names live in
  `adapty-cli` (`docs/agent/asa-metrics.md`, `skills/adapty-cli/references/asa-agent-playbook.md`),
  `adapty-skills` (`skills/ads-manager/references/asa-metrics.md`), and the `apple-ads-cli` plugin, which
  syncs from `adapty-cli`. Report those; don't edit them from here.
- **Impression share is not Share of Voice.** Insights **Impression share** is your app's share per search
  term. Market intelligence reports competitors' **Share of Voice** (UI labels `Share of Voice` and
  `Avg SOV` on the by-app and by-country results). Keep the two terms apart in `ads-manager-market-intelligence`.

## Boundaries

- **`integrations`** — `apple-search-ads` (in `integrations`) is the basic ASA attribution/analytics-only
  SDK integration; Ads Manager is the full campaign-management product with its own separate connection
  flow. A ticket about "just getting ASA install attribution" is `integrations`; one about running or
  optimizing campaigns is here.
- **`attribution`** — is the ticket about Apple Search Ads campaigns specifically (here), or about
  Adapty's own cross-channel attribution product spanning Meta/TikTok/tracking links (`attribution`)?
  Ads Manager is Apple-only; `attribution` is multi-channel.
- **`ai-advisory`** — `ads-manager-ai-agent` answers questions about an Apple Ads account; AI Growth
  Advisor/Predictions (`ai-advisory`) recommend paywall/pricing experiments from subscription data —
  different data domains despite both being "AI."
- **`ab-tests`** — `ads-manager-cpp-ab-tests` tests Apple Ads Custom Product Pages, not Adapty
  flows/paywalls. The general A/B test mechanism for flows/paywalls is `ab-tests`.

## Ticket language

Corpus-wide synonyms (Adapty Search Ads / ASA ↔ Apple Search Ads, the `ads-manager-` prefix) live in
`aliases.md` and are not repeated here. The first row exists because four articles in this zone have
near-identical names and a ticket almost never says which one it means.

| How a ticket says it | Where it actually lives |
|---|---|
| "the Ads Manager overview page", "the Ads Manager landing page" | Settle the naming first. `adapty-ads-manager` is the product's top-level intro and feature index. `ads-manager` is only the mid-level category page for the campaign-management subsection (campaigns, ad groups, keywords, ads, segments, analytics) — thin, mostly a card list. `ads-manager-overview` documents the actual **Overview** screen: metric cards with trend charts, **Edit metrics**, date range, chart type, and the gross / proceeds-after-commission / proceeds-after-commission-and-taxes revenue selector. |
| "the table with all campaigns and keywords", "add a column", "save a view", "search term to keyword drill-down" | `adapty-ads-manager-analytics` — the tabbed tables (Campaigns, Apps, Ad groups, Keywords, Search terms, Negative keywords, Ads), column editing and saved column presets. Not `ads-manager-overview`, which is summary cards only and has no table. |
| "what does ROAS / CPA / CPI mean here", "how is this calculated", "cohort ROAS", "these numbers don't match Adapty analytics" | `adapty-ads-manager-metrics` — the only place with formulas, and the same metric list that every automation-rule condition picks from. Mismatch questions usually resolve to scope or the revenue selector: these metrics are Apple Ads spend/taps/downloads joined to Adapty's install → trial → subscription funnel, and Revenue is pre-commission unless a proceeds option is selected. |
| "automate bids", "rule to pause things automatically", "budget automation" | Route by the object the rule **changes**, not the metric it measures. Keyword bid, enable/pause keyword, copy keyword to another ad group, add as negative → `ads-manager-automations-keyword-rules`. Ad group default bid or CPA goal → `ads-manager-automations-ad-group-rules`. Campaign daily budget or status → `ads-manager-automations-campaign-rules`. Promoting real user queries into keywords → `ads-manager-automations-search-terms`. |
| "rule didn't run", "did the rule change anything", "undo a rule", "run it now", "start from a template" | `ads-manager-automations` — Logs with per-run CSV, **Date last run** / **Date next run**, run-now, duplicate, pause vs delete, and where **Templates** lives (keyword, search term and campaign rules have templates; ad group rules don't yet). Two constraints do most of the work: an enabled rule can overwrite manual bid changes on its next run, so pause it rather than managing bids by hand; deleting is permanent. A rule scheduled **Once** runs when it's saved, then Ads Manager turns it off, and **Run now** runs it again (`ads-manager-automations`, 2026-12-13). |
| "harvest keywords from search queries", "negate wasted search terms", "Discovery → Probing pipeline" | `ads-manager-automations-search-terms`. The rule needs a Discovery or Search Match campaign as its source — exact-match-only campaigns generate no search term reports, so there is nothing to evaluate. Promoting without negating at source makes both campaigns bid on the same query. |
| "AI recommendations for ads", "chatbot for ad performance", "have the AI pause my keywords" | `ads-manager-ai-agent`. Advisory only: it analyzes the account and recommends, but changes no campaign, bid or budget. Entered from **Ask AI Agent** in the account header, and an app must be picked first to scope it. An AI tool that should make the change goes through the Adapty MCP server (`adapty-mcp`, from 2026-11-11) or the Apple Ads plugin over the CLI (`developer-cli-ads-manager-skill`). |
| "connect Apple Ads", "we already enabled the Apple Search Ads integration", "import historical spend" | `adapty-ads-manager-get-started`. Ads Manager deliberately does **not** use the Apple Ads integration in App settings — it needs its own Apple sign-in, and the Account Admin role in Apple Ads. It is a standalone product: observer-mode SDK plus App Store server notifications is the minimum for revenue data, no full migration to Adapty required. |
| "connect a second Apple Ads account", "billing / plan", "hide paused campaigns" | `ads-manager-settings`. **Campaign groups** is the tab where Apple Ads accounts are connected and aggregated into one dashboard; subscription/payment method and the **Hide Paused by Default** switch are there too. One Apple Ads account belongs to one Adapty company; to remove an account or move it to another company, contact support, and connecting it in another company disconnects it from the first (`ads-manager-settings`, 2026-12-13). |
| "can't delete a campaign", "campaign created but not serving", "CPA cap vs max CPT bid" | `ads-manager-create-campaign` for the wizard — **Actions > Delete selected campaigns** deletes a campaign and, in Apple Ads, everything under it, with no undo (pause to keep it; `ads-manager-create-ad-group` has the same for ad groups; ads can't be deleted), and placement, bid strategy and scheduling can't be edited after creation. `ads-manager-create-ad-group` for why nothing serves: bid, audience and keywords all live on the ad group, so a campaign without one has no targeting or bidding. The ad group's CPA cap sets an effective ceiling of `CPA cap × tap-through CR`, which can undercut a higher max CPT bid. Deleting a campaign or an ad group keeps the segments built from it, its ad groups or its keywords, and users from the campaign stay in them (2026-12-13). Deletion is dashboard-only: the `adapty asa` CLI commands create, update and pause but can't delete (`developer-cli-ads-manager`, corrected 2026-12-13 from a blanket "the CLI has no delete"). **App not categorized** in the not-serving reasons means Apple Ads hasn't assigned the app a category; only Apple Ads support can fix it (`adapty-ads-manager-analytics`). |
| "change a keyword's match type", "bulk bid edit", "SKAG", "who changed this bid" | `ads-manager-manage-keywords`. Match type is immutable once saved — delete and re-add. Bulk **Edit CPT bids** can peg bids to average CPT or CPA with a multiplier. **Bid History** attributes each change either to a manual edit or to an automation rule ID, which is the fastest way to answer "who moved this bid". **Add keywords as SKAG** adds no negative keywords: select the new ad groups, then **Actions** > **Add cross group negative keywords**, which adds each one's keyword as an exact negative to the other selected ad groups in the same campaign (`ads-manager-manage-keywords`, 2026-12-13). |
| "assign a custom product page to an ad", "second ad in the same ad group" | `ads-manager-manage-ads`. One active ad per ad group — creating a new one pauses the existing ad. The CPP must be created and App Store-approved in App Store Connect first; Adapty only reads the approved list. |
| "test two product pages", "which App Store page converts better", "statistical significance" | `ads-manager-cpp-ab-tests`. The mechanism is what tickets trip over: Adapty clones the source ad group once per variant and rotates them, pausing the original until the test ends and then restoring it. The source ad group must be at least 28 days old with traffic, precision and confidence set the required sample, and stopping a test is final. |
| "competitor keywords", "what are rivals bidding on", "brand protection", "new country research" | `ads-manager-market-intelligence` — 30-day aggregate across 50+ countries, refreshed daily. Selected keywords can be pushed straight into a campaign as keywords, negatives or SKAG from the results table, so a ticket about "acting on competitor keywords" doesn't need `ads-manager-manage-keywords`. |
| "personalize the paywall by campaign or keyword", "audience from ad source" | `ads-manager-create-segments` — **Actions > Create segment from…** on the Campaigns, Ad groups or Keywords tab. Selecting several rows produces one combined segment, not one per row. |
| "impression share over 100%", "impression share doesn't match Apple", "first-position impression share" | `adapty-ads-manager-metrics` § Insights. Keyword values above 100%, and search-term values that read low, are a known defect (fix in review on 2026-09-24, deploy unconfirmed). Don't document it. |
- **CPP A/B test eligibility (dashboard code, 2026-12-07):** the ad group picker of the CPP test wizard
  lists only campaigns with the Search Results placement, and greys out every ad group with Search Match
  on, labelled **Not eligible for CPP A/B test**. Tickets arrive as "all my ad groups are not eligible"
  after reading a prerequisites list that lacked the rule; it now sits in `ads-manager-cpp-ab-tests`
  § Prerequisites. Search Match is editable on an existing ad group except an automated one.
