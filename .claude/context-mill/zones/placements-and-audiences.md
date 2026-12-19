---
zone: placements-and-audiences
sources: [ios-sdk]
reviewed_shape:
reviewed_at:
---

## What this is

The placement system: the hardcoded IDs a mobile app calls that let Adapty remotely decide which flow,
paywall, onboarding, or A/B test is shown — without a new app release — plus audiences, the user
segments a placement can target, and placement-level visibility/performance metrics. This is the wiring
that decides *what shows where, to whom*, sitting between the content itself (a flow, legacy paywall, or
A/B test) and the one ID the app hardcodes.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Placements > Flows | released | `placements` | add-audience-paywall-ab-test, create-placement, delete-placement, edit-placement (+2) | flow-logic, getting-started, paywalls-legacy, sdk-migrations | 5 |
| Placements > Flows > {placement} | released | `placements` | add-audience-paywall-ab-test, change-audience-priority, placements | paywalls-legacy | 3 |
| Placements > Paywalls > {placement} | released | `placements` | add-audience-paywall-ab-test, change-audience-priority, placements | — | 0 |
| Placements > Paywalls | released | `placements` | create-placement, placements | getting-started | 1 |
| Flows & Paywalls > Custom Paywalls > {paywall}/metrics | released | — | placement-metrics | ab-tests, flow-logic, paywalls-legacy | 7 |
| Placements > Paywalls > {placement}/metrics | released | — | placement-metrics | — | 3 |
| Placements > placements/onboardings | placeholder: the pages are in the Legacy Dashboard's Onboardings | `placements` | placements | — | 0 |

The dashboard links into this zone's articles 13 times.
<!-- /mill:auto -->

## Sources of truth

- **Backend and dashboard behavior: Adapty's closed-source code, not citable here — confirm with the
  product team or by testing in the dashboard.** Audience matching *and* placement resolution both
  happen backend-side, not in any SDK (verified against backend code, 2026-08-12): a profile's segment
  membership is computed per request — every segment's filters, ANDed, against the profile just read;
  no membership is stored — then hashed (xxh64 over the sorted segment ids), then turned into the one
  winning audience per placement. The placement itself is resolved by its placement ID, the immutable
  ID the app hardcodes.
- **A profile is evaluated against audiences at fetch time, on every fetch, and the result is never
  stored per profile.** The segment hash the SDK sends is a staleness check, not the input: the backend
  recomputes membership and rejects a mismatch with HTTP 400 for flows, paywalls and onboardings alike.
  The hash itself is recomputed on every profile read, too, so a changed custom attribute produces a new
  hash on the next profile response (backend code, 2026-08-12). What makes a dashboard change *look*
  delayed is therefore caching, never stickiness: the variations response carries
  `Cache-Control: public, max-age=1200` and the CDN key is an md5 the SDK builds from builder version +
  segment hash + store + cross-placement eligibility (**ios-sdk**,
  `Sources/Backend/Main+Backend/Requests/FetchPlacementVariationsRequest.swift`), on top of the SDK's
  own cache.
- **Priority is enforced in two places, and it is a check order rather than a stored assignment**
  (backend code, 2026-08-12). At read time the lowest priority number wins — #1 — and a qualifying user
  is legitimately bypassed into a higher one. At write time the backend renumbers a placement's
  audiences densely with the default audience sorted last — that, not a convention, is what pins "All
  users" last, and it runs separately per audience type. Cross-placement rows sort ahead of regular
  priority (cross-placement flow children, then regular flows, then everything else) and apply only
  when the request declares cross-placement eligibility; without it those rows are dropped from the
  candidate set entirely.
- **Nothing is sticky at the audience level; stickiness lives one level down and is computed on the
  device.** The variant a profile draws inside an audience is
  `md5("<placement_audience_version_id>-<profile_id>") % 100` walked against the weight-sorted
  variations (**ios-sdk**, `Sources/Placements/Entities/AdaptyPlacement.Variation.swift:48`). So it is
  stable while that audience keeps the same assigned content and re-draws for everyone when the content
  is replaced, because that mints a new `placement_audience_version_id`. The backend writes a stickiness
  record once per (profile, audience version) and never updates it; it feeds cross-placement A/B tests
  and analytics, not the regular draw. Cross-placement stickiness has its own expiry (90 days by
  default) and belongs to `ab-tests`.
- **The downloadable fallback file spans dashboard and SDK, so cite both ends.** The dashboard generates
  it per platform and per SDK version picked from a fixed list; SDK 4.0+ selections get the flows
  format, and the file is stamped format `version` 10 plus `developer_ids` and a `ui_builder` map
  (backend code, 2026-08-12). The SDK end is the contract to match: **ios-sdk** `Sources/Versions.swift:13`
  sets `fallbackFormatVersion = 10` and `Sources/Placements/Entities/FallbackPlacements.swift:119`
  hard-fails a mismatch with either "download a new one" or "update the AdaptySDK". Do **not** read
  `Sources/Placements/adapty.fallback.schema.yaml` as the contract — it is not machine-checked (it
  carries a YAML syntax error and names `developer_id` where both the backend and the SDK's own decoder
  use `developer_ids`).
- **Two different things are called "fallback", and only one is this zone's download.** Besides the
  bundle above, the SDK fetches a hosted `.../flow/variations/<placement_id>/app_store/fallback.json`
  from a separate fallback host when the main backend is unreachable (**ios-sdk**,
  `Sources/Backend/Fallback+Backend/Requests/FetchFallbackPlacementVariationsRequest.swift:131`). That
  path sends no segment hash, so it cannot be audience-targeted. The bundle is the one
  `delete-placement`'s danger note is about; the file format is `flow-logic`'s. Establish which one a
  ticket means before answering.
- **A placement ID is unique per app, not per type, and the type itself is frozen at creation.** Verified
  against backend code, 2026-08-26: uniqueness covers app + placement ID among non-deleted placements —
  no type in it — and creation is refused when a live placement in the app already has that ID. So a
  new flow placement cannot take the ID of a live paywall or onboarding placement, and the backend also
  refuses to change a placement's type or its ID, closing the two workarounds a reader reaches for next.
  Two nuances: uniqueness ignores deleted placements, so deleting a placement does release its ID. Since
  2026-12-13 `migrate-to-flows` states this, with the caveat that the new placement is separate in analytics
  and starts with no history; never advise the deletion (`delete-placement`'s danger note applies). The
  placement-ID sentences in `adapty-flow-builder`, `convert-paywall-to-flow` and
  `paywall-onboarding-builder-deprecation` now say "an existing placement" instead of "the Dashboard rejects it".
  And the uniqueness is on the ID, **not** on the title, which carries no uniqueness rule at all. Tickets
  that say "can't reuse the placement *name*" mean the ID.
- **A new placement ID is limited to URL-safe characters and 255 characters; existing IDs are not**
  (product decision, 2026-12-11; backend code under review, 2026-12-14). On **creation only**, the ID
  must match `[A-Za-z0-9_.~-]+` (RFC 3986 unreserved), can't be `.` or `..`, and can't be longer than 255
  characters. A refused create is HTTP 400, `error_code` `placement_developer_id_invalid`, with the
  message on the `developer_id` field: `Placement ID can contain only A–Z, a–z, 0–9, and the characters
  - _ . ~, can't be "." or "..", and can't be longer than 255 characters.` (en dashes). Docs say
  "A–Z, a–z, 0–9", never "Latin letters": `é` is a Latin letter too. An update never checks the ID, so
  older placements with spaces or other characters keep working and stay editable from every client.
  Re-creating a deleted placement's out-of-rule ID is refused like any new ID — the advice is a new ID
  plus an app release. Why the rule exists: the SDK puts the ID in a request URL path
  (`.../variations/<placement_id>/...`, **ios-sdk** `FetchPlacementVariationsRequest.swift`), and a `/`
  can never match the backend route. The new dashboard's **ID** field drops every character outside the
  rule as it is typed or pasted — spaces anywhere, so a pasted `my id` becomes `myid` — refuses `.` /
  `..` on create, and no longer trims. The field is monospaced, takes at most 255 characters (typing
  stops there; a paste is filtered first, then cut to what fits in 255), and
  its caption reads "Can’t be changed later. A–Z, a–z, 0–9, -, _, . and ~. Read docs", linking to
  `create-placement` (dashboard code under review, 2026-12-14). The legacy dashboard sends the ID as typed, and the backend error shows on its
  **Placement ID** field (form submit error, like "ID taken"), so a leading or trailing space also gets
  the field error and nothing is created. **adapty-cli** 0.31.0 sends `--developer-id` untrimmed
  (`dist/commands/placements/create.js`). The docs give only the refusal text and the `error_code`,
  not the CLI's exit code or output prefix: in 0.36.0 `placements create` runs on oclif's bare
  `Command`, skips the CLI's error mapping (`src/cli/errors.ts`), and exits 1 with
  `ApiError: developer_id: <message>` plus `Code: placement_developer_id_invalid` (QA, 2026-12-14);
  re-check once the CLI routes it through the mapping. Rule documented in `create-placement`,
  `placements`, `developer-cli-placements`, `developer-cli-quickstart`, `migrate-to-flows`, and
  `migrate-placements-skill`. The last one tells the reader to check the proposed IDs, because the skill
  adds `-flow` to the old ID and checks only that the result is unique (**adapty-skills**
  `migrate-placements/references/migrate.py`, `propose_developer_id`, 2026-12-16); re-check when the
  skill changes.
- **Claim classes that must never be inferred from a neighbouring article in this zone:** which audience
  a user gets and why (confirm against backend behavior); what a segment filter can express
  (`subscribers-and-profiles`); how long a dashboard change takes to reach a device (two cache layers,
  both described above); what the fallback bundle contains for a given SDK version (the SDK-version
  branch, and the fixed list limits which versions are offered at all); and every metric definition in
  `placement-metrics`, which is computed backend-side and must never be copied from an `ab-tests`
  results article.
- TODO(owner): per backend code, the flow branch of the fallback generator builds
  paywall-derived plus native flow variations only, and nothing in that path adds onboarding placements,
  while the pre-4.0 branch explicitly does. `placements` tells readers the download covers flows,
  paywalls "or onboardings". Unsettled here: whether an SDK 4.0 bundle carries onboarding placements by
  some other route. Confirm with backend/product, or download an SDK 4.0 bundle from an app with an
  onboarding placement, before restating the sentence in either direction — do not delete it on the
  strength of this note alone.

## What we document, what we don't

Delta from `scope.md` only.

- **Mechanics yes, targeting strategy almost never.** `choose-meaningful-placements` is the single
  article licensed to be opinionated (cap at ~5, weight the onboarding journey), and that licence does
  not extend to the other nine: everywhere else we document what the system does when a marketer has
  already decided, not what they should target. Advice about which filters make a useful segment is
  `subscribers-and-profiles`' to give.
- **Where the line falls, in terms of what actually gets written:**
  - `flow-design` / `flow-logic` — we name the content a placement resolves to and never describe it. A
    change to what a flow *can contain* does not touch this zone; a change to how one is *chosen* does.
  - `ab-tests` — we write that an audience can hold an A/B test, and where priority puts a
    cross-placement one. Weights, results, and cross-placement stickiness duration are written there.
  - `subscribers-and-profiles` — an audience is a segment plus a priority plus assigned content, inside
    a placement. The segment's own definition, and its silent-mismatch traps, are written there and
    linked from here, never restated.
  - SDK zones — we may state the dashboard-side truth established above (evaluated at fetch, priority is
    a check order, "All users" is enforced last). We do not write cache policy, fetch timing, the
    explicit default-audience fetch, or the retry an `INCORRECT_SEGMENT_HASH_ERROR` triggers; those are
    `sdk-flows-manual` / `sdk-best-practices`.
  - What we *do* write, because no screen conveys it: the placement ID is immutable, deleting a
    placement pins released app versions to the local fallback permanently, nothing ships until **Save
    and publish**, and **Edit priority** appears only once a placement holds three audiences.
- **The pure UI walkthroughs, measured against the obvious-affordances rule.** `export-placements` and
  `delete-placement` earn their length: the CSV column list, the per-tab export caveat, the always-empty
  crossplacement column, and the deletion danger note are all things the screen does not say.
  `edit-placement` (197 words) is already at the limit — a five-step click path where only "Save and
  publish" is load-bearing; do not grow it, and route new placement facts to `create-placement`, which
  it already defers to. `add-audience-paywall-ab-test` (157 words) is thinner still: two intro
  paragraphs and then the `AddAudience` reusable, so treat the reusable as the article and edit there.
  Neither should gain screenshots for steps the reader is looking at.
- **`placement-metrics` (1905 words) is the zone's outlier and that is correct** — it is a definitions
  reference, not a walkthrough, and each metric section earns its lines. Its "Metrics controls" / "View
  options" subsections are the part closest to documenting affordances; keep new additions to the
  definitions, not the controls.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| add-audience-paywall-ab-test | — | marketer | 1 | tutorial |
| audience | entry | marketer | 0 | tutorial |
| change-audience-priority | — | marketer | 0 | tutorial |
| choose-meaningful-placements | — | marketer | 0 | tutorial |
| create-placement | — | marketer | 2 | tutorial |
| delete-placement | — | marketer | 0 | tutorial |
| edit-placement | — | marketer | 0 | tutorial |
| export-placements | — | marketer | 0 | tutorial |
| placement-metrics | — | marketer | 3 | tutorial |
| placements | entry | marketer | 2 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

## Boundaries

- **`ab-tests`** — is the ticket about attaching/prioritizing which experience a placement shows
  (`add-audience-paywall-ab-test`, `change-audience-priority`, here), or about the mechanics of running
  or reading the results of the A/B test itself (`ab-tests`)?
- **`flow-logic` / `paywalls-legacy` / `onboardings-legacy`** — this zone owns the placement/audience
  wrapper; the content being placed (a flow, a legacy paywall, a legacy onboarding) is documented in its
  own zone.
- **`subscribers-and-profiles`** — "segment" is used in both zones. Is the ticket about an audience
  targeting a placement's variant selection (here), or a CRM/profile segment used for support/lookup
  (`subscribers-and-profiles`' `segments`)?
- **`analytics` / `ab-tests`** — `placement-metrics` covers a placement's own visibility/performance
  numbers. Is the ticket about that, the full analytics chart suite (`analytics`), or an A/B test's
  statistical results (`results-and-metrics` in `ab-tests`)?

## Ticket language

Flat zone — rows name specific articles. Corpus-wide synonyms (Flow Builder ↔ Flow & Paywall Builder, paywall ↔ flow
in v4, segment vocabulary) live in `aliases.md` and are not repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "wrong audience got the paywall", "user matches the segment but sees the All users flow", "targeting is being ignored" | `change-audience-priority` — but rule out two SDK-side causes first, without re-explaining them: the explicit default-audience fetch (`sdk-flows-manual`) and fetching before `identify`/attribution resolves (`sdk-best-practices`). Dashboard-side, priority is a *check order*, #1 first, so a user who qualifies for a low-priority audience is legitimately bypassed into a higher one. Two rules override anything the marketer arranged: crossplacement audiences (from crossplacement A/B tests) always outrank regular audiences, and "All users" is always last because it is the fallback. |
| "show a discount only to churned users", "target by country / app version / custom attribute" | `audience` for the wiring and the order of operations — the segment must exist before it can be added to a placement. The filters themselves, and the silent-mismatch traps in them, are not in this zone: that's `segments` in `subscribers-and-profiles`. When an audience matches nobody, the definition is the suspect, not the placement. |
| "where do I reorder audiences", "there's no Edit priority button" | `change-audience-priority` — the button only appears once a placement holds three audiences ("All users" plus two). With fewer, the order is fixed and the UI hides the control rather than showing a no-op. |
| "attach a second paywall to an existing placement", "what is the Run flow button" | `add-audience-paywall-ab-test` (same steps are inlined in `create-placement`). Non-obvious part: "All users" is added to every placement automatically and still needs content assigned, and the button label tracks the placement type. |
| "changed the flow in the dashboard, the app still shows the old one" | `edit-placement` — nothing ships until **Save & publish**; the second suspect is the SDK's cache-first fetch policy (`sdk-flows-manual`), not the placement. |
| "placement returns 404 / `%20` in the URL", "the error `Placement ID can contain only A–Z, a–z, 0–9…`", "`placement_developer_id_invalid`", "can't re-create a deleted placement with its old ID" | `create-placement`, step 4: the ID rule (characters and 255-character limit) applies to new placements only, including ones that reuse a deleted placement's ID. Older out-of-rule IDs keep working; the fix for a new one is an ID that follows the rule plus an app release. For CLI users, `developer-cli-placements` (`placement_developer_id_invalid`). |
| "rename the placement ID", "we shipped a typo in the placement ID" | `create-placement`. The ID is immutable by design; only the display name is editable. A wrong ID means a new placement plus an app release, so say that instead of hunting for an edit control. |
| "one placement for the onboarding and its paywall", "can't add an onboarding here" | `create-placement`. Placements are typed (Flows / Paywalls / Onboardings tabs) and one placement cannot serve more than one type, because each type is measured with a different metric set. |
| "retire an old paywall slot", "clean up unused placements" | `delete-placement`, and the danger note is the whole answer: deleting a placement a released app still calls pins those users to the local fallback permanently — those versions can never be pointed at a dynamic flow again. Almost always the right action is editing the placement, not deleting it. |
| "audit which audience sees which paywall", "spreadsheet of our whole setup" | `export-placements`. Two things surprise people: each tab exports separately (no single all-types file), and the cross-placement A/B test column is always empty for flow placements because crossplacement tests don't support them. |
| "script our placement setup", "no dashboard clicks / do it from CI" | Split by direction: creating is the Developer CLI, referenced from `create-placement` with the command reference in `agent-tooling`; reading the config back is the server-side API export linked from `export-placements`. |
| "how many placements should we have", "where should the paywall go" | `choose-meaningful-placements` — deliberately opinionated: cap at ~5 or you lose statistical room to run experiments, and weight the onboarding journey because that's where most subscriptions start. |
| "paywall for users with no connection", "where do I download the fallback bundle" | The download button lives on the placements list (`placements`), and the SDK version chosen in the dialog decides whether the bundle contains flows (SDK 4.0+) or paywalls only — one **Fallbacks** download covers both. The file's own format docs are in `flow-logic`; wiring it into the app is `use-fallback-paywalls` in `sdk-flows-display`. |
| "views and unique views don't match", "why is CR lower than unique CR" | `placement-metrics` — same numerator, different denominator (total views vs one view per user). Nothing is double-counted. |
| "compare two paywalls in the same placement", "revenue per segment" | `placement-metrics` — the page has two groupings, paywall-based and audience-based, and only the audience-based view answers "which segment converts". |
| "onboarding completion rate", "ARPU for the onboarding" | `placement-metrics`, but scope it: ARPU, completions, unique completions and unique completion rate are defined for onboarding placements only. |

## Gaps and misses

### Open, 2026-12-11 — placement ID field label

The new dashboard's create dialog labels the fields **Name** and **ID** (dashboard code, 2026-12-11; placeholder
`onboarding_main` and the caption above from 2026-12-14); `create-placement` still says
**Placement name** / **Placement ID** and shows a legacy screenshot. Not changed with the ID-rule edit:
relabel and re-shoot together, once the legacy dashboard is no longer what readers see.

### Settled 2026-08-12 — this zone's two long-standing open questions are answered

Both were recorded as unresolved by earlier passes, and ten articles still say nothing about either.
Established against backend code and **re-verified against its current state** (the first pass read a
stale snapshot; the logic is identical on both, so the answer holds).

- **When is a profile evaluated against audiences? At every fetch, server-side, and it is never stored.**
  The backend ANDs every segment's filters against a freshly read profile. There is no stored
  membership. The segment hash the SDK carries is only a staleness check — a mismatch returns HTTP 400,
  it does not select anything.
  So an attribute change takes effect on the next fetch, and the lag readers report is **two cache
  layers** — a CDN entry at `max-age=1200` (20 minutes) plus the SDK's own cache — not stickiness.
  **Corrected 2026-12-13 (backend code):** saving a placement purges its CDN copies, so a dashboard save
  doesn't wait out the 20 minutes; segment rules are cached for 5 minutes per app and the cache is dropped
  when a segment changes. `add-audience-paywall-ab-test` now says testers get the new content at the app's
  next placement fetch, and a relaunch shows it at once. How each SDK caches a fetched flow between fetches
  is still unchecked.
- **What happens to users already in an audience? At the audience level, nothing is retained.** A
  priority or segment change simply changes which audience wins on the next fetch.
  Stickiness lives one level down and is client-side: the variant is a deterministic draw over
  `md5("<placement_audience_version_id>-<profile_id>") % 100`, so it holds while that audience keeps the
  same assigned content and re-draws for everyone the moment the content is replaced.

Priority turned out to be enforced **twice** — a read-time sort by priority, and a write-time
renumbering that sorts the default audience last, which is what actually pins "All users" last
rather than a convention anyone has to remember.

**This is documentation-shaped, not brief-shaped.** Every "wrong audience" ticket in the corpus depends
on it and no article contains it. Writing it up is a real content job and needs a decision about where
it belongs — the caching half arguably belongs with the SDK fetch docs.

- **Testing new content with a team before launch** (dashboard code, 2026-12-07;
  `add-audience-paywall-ab-test` "Test a flow or paywall with your team before launch"). The recipe
  composes from dashboard surfaces alone: a String custom attribute, the profile's **Add attribute**
  (free-text key and value), a segment on it, then **Add audience**, which inserts the new audience
  ahead of the default one. Launch is **Change Flow** / **Change Paywall** in the **All users** row
  (the label is capitalized per placement type), and **Delete audience** is offered for non-default
  audiences only. The placement save button reads **Save & publish**; since 2026-12-13 the `AddAudience` snippet and
  `edit-placement` say so too. The usual follow-up failure is the attribute set on a stale profile, not the
  tester's current install.
