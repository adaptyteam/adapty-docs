---
zone: integrations
sources: [analytics-export-api-spec, server-side-api-spec]
reviewed_shape: 99bfe705d975
reviewed_at: 2026-08-10
---

## What this is

Third-party integrations: the destinations Adapty forwards subscription, attribution, and paywall-visit
data to (attribution MMPs, analytics platforms, messaging/push platforms), plus the two bulk delivery
mechanisms — real-time webhook and daily-batch S3/Google Cloud Storage export — and the shared plumbing
around them (event catalog, event-sequence flows, dashboard-wide integration settings, delivery-status
and error troubleshooting). In the sidebar this is the "Third-party integrations" category in
`tutorial.json`, almost verbatim — plus two roster members the sidebar files elsewhere:
`apple-search-ads` is cross-listed under **App settings**, and `firebase-apps` sits under
**Platform resources**, not this category at all (see Boundaries and Gaps and misses).

## Surfaces

- Adapty Dashboard **Integrations -> \<Provider\>** setup pages — credentials, per-event toggles, and
  event-name mapping. One per destination article.
- The webhook JSON payload (`POST` to the developer's own endpoint) — canonical schema lives in
  `webhook-event-types-and-fields`.
- The daily S3 / Google Cloud Storage `.csv` export — a separate, narrower schema
  (`revenue_usd`/`proceeds_usd`/`net_revenue_usd` columns), not a re-serialization of the webhook's
  `event_properties` field names. **Corrected 2026-11-19:** this line said "gzip `.csv`"; the files
  are plain, uncompressed UTF-8 `.csv` with a header row (backend code, 2026-11-19: the export writes
  and uploads a `.csv` file and has no compression step). Three feeds, each with its own switch,
  credentials, bucket, and folder: events (`<app_id>_<date>.csv`), paywall visits
  (`<app_id>_paywalls_<date>.csv`), and virtual currency transactions
  (`<app_id>_virtual_currency_<date>.csv`, one row per balance change of one currency). `<date>` is
  the day after the exported UTC day (backend code and product spec, 2026-11-19).
- In-app SDK calls the reader adds to their own app code: `setIntegrationIdentifier()` (hand a
  destination's device/user ID to Adapty) and `updateAttribution()` (push attribution data Adapty
  received from a source back into the user's profile). Documented per destination under
  "SDK configuration" / "Connect your app to X".
- Dashboard-wide integration settings (Reporting Proceeds, Exclude Historical Events, Send User
  Attributes, Data residency, etc.) in `configuration`, shared across most destinations.

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Profiles & Segments > Profiles | released | `profiles-crm` | adjust, appsflyer, branch, firebase-and-google-analytics (+1) | access-levels, adapty-mail, apple-platform, getting-started (+7) | 10 |
| App settings > Apple Ads | released | `apple-search-ads` | apple-search-ads, asapty, attribution-integration, splitmetrics | — | 3 |
| Integrations > Webhook | released | `webhook` | set-up-webhook-integration, test-webhook, webhook, webhook-event-types-and-fields | agent-tooling | 4 |
| Integrations > webhook/endpoints/new | released | `attribution-integration` | attribution-integration, set-up-webhook-integration, webhook-event-types-and-fields | — | 0 |
| App settings > Google Play | released | `android-settings` | appsflyer, facebook-ads | agent-tooling, app-and-account-settings, getting-started, google-platform (+1) | 4 |
| Event feed | released | `event-feed` | event-statuses, events | getting-started, subscribers-and-profiles, testing-and-release | 4 |
| Integrations > Amplitude | released | `amplitude` | amplitude, configuration | — | 3 |
| Integrations > AppsFlyer | released | `appsflyer` | appsflyer, switch-from-appsflyer-s2s-api-2-to-3 | — | 3 |
| Integrations > Pushwoosh | released | `pushwoosh` | configuration, pushwoosh | — | 2 |
| App settings > App Store | released | `ios-settings` | appsflyer | agent-tooling, app-and-account-settings, apple-platform, getting-started (+4) | 10 |
| App settings > General | released | `general` | webhook-event-types-and-fields | ab-tests, ads-manager, agent-tooling, analytics (+12) | 11 |
| Integrations | released | `attribution-integration` | attribution-integration | getting-started, web-payments | 1 |
| Integrations > Adjust | released | `adjust` | adjust | — | 4 |
| Integrations > Airbridge | released | `airbridge` | airbridge | — | 2 |
| Integrations > Amazon S3 | released | `s3-exports` | s3-exports | attribution | 4 |
| Integrations > Appmetrica | released | `appmetrica` | appmetrica | — | 3 |
| Integrations > Asapty | released | `asapty` | asapty | — | 2 |
| Integrations > Branch | released | `branch` | branch | — | 2 |
| Integrations > Braze | released | `braze` | braze | — | 2 |
| Integrations > Facebook Ads | released | `facebook-ads` | facebook-ads | — | 2 |
| Integrations > Firebase + Google Analytics | released | `firebase-and-google-analytics` | firebase-and-google-analytics | — | 3 |
| Integrations > Google Cloud Storage | released | `google-cloud-storage` | google-cloud-storage | attribution | 4 |
| Integrations > Mixpanel | released | `mixpanel` | mixpanel | — | 2 |
| Integrations > OneSignal | released | `onesignal` | onesignal | — | 3 |
| Integrations > Posthog | released | `posthog` | posthog | — | 4 |
| Integrations > Singular | released | `singular` | singular | — | 2 |
| Integrations > Slack | released | `slack` | slack | — | 2 |
| Integrations > SplitMetrics Acquire | released | `splitmetrics` | splitmetrics | — | 2 |
| Integrations > Tenjin | released | `tenjin` | tenjin | — | 3 |
| Integrations > webhook/endpoints/{endpoint} | released | `attribution-integration` | attribution-integration | — | 0 |
| Profiles & Segments > Profiles > {profile} | released | `profiles-crm` | apple-search-ads | access-levels, products-and-offers, subscribers-and-profiles | 5 |

The dashboard links into this zone's articles 28 times.
<!-- /mill:auto -->

## Sources of truth

- **Backend and dashboard behavior: Adapty's closed-source code, not citable here — confirm with the
  product team or by testing in the dashboard.** Integration setup page field labels, `required` flags,
  and hint text are served by the backend, not defined in the dashboard code (which only carries the
  field key). For why a dashboard integration field says what it says, the live setup page is the
  citable source.
- **server-side-api-spec** — `webhook-event-types-and-fields` links two of its operations directly
  (`setTransaction`, `grantAccessLevel`) for the store-override and manually-granted-access cases it
  documents.
- TODO(owner): no entry in `sources.md` covers the webhook/event **payload schema** itself (field names,
  types, which fields are event-type-specific). The one clean precedent of a schema change (commit
  `c65300c71`, "New webhook fields", 2026-07-22) shows the docs PR itself introducing the new field
  definitions, with no backend source cited. The schema is owned by closed-source backend code, so a
  verified live test payload or the product team is the only ground truth an agent can check against.

## What we document, what we don't

- We document: how to connect a destination (dashboard credentials + the one-time SDK call it needs),
  which Adapty events reach it, the exact wire format Adapty sends to that destination's own API (Adjust's
  S2S params, AppsFlyer's `inappevent` body, Amplitude's HTTP API v2 shape, etc.), and how to read
  delivery status or troubleshoot a failure.
- We do not document how the destination itself processes or displays the data once received — every
  article stops at the wire and links out to the provider's own docs for anything past that.
- We do not document backend delivery mechanics beyond the contract already published to the reader
  (webhook retry timing: 5-60s typical delivery, exponential backoff up to 9 retries over 24h; daily
  export at a fixed UTC hour). How the CSV or webhook payload is assembled server-side is out of scope.
- Per the tool's standing rule, this brief does not evaluate whether a destination Adapty doesn't support
  is a coverage gap — both `attribution-integration` and `analytics-integration` already route that
  feedback to a feature-request link, and that's a product decision, not a docs one.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| adjust | — | dev, analyst | 9 | tutorial |
| airbridge | — | dev, analyst | 7 | tutorial |
| amplitude | — | dev, analyst | 6 | tutorial |
| analytics-integration | entry | dev, analyst | 4 | tutorial |
| apple-search-ads | — | dev, analyst | 12 | tutorial |
| appmetrica | — | dev, analyst | 10 | tutorial |
| appsflyer | entry | dev, analyst | 11 | tutorial |
| asapty | — | dev, analyst | 8 | tutorial |
| attribution-integration | entry | dev, analyst | 5 | tutorial |
| branch | — | dev, analyst | 7 | tutorial |
| braze | — | dev, analyst | 5 | tutorial |
| configuration | — | dev, analyst | 3 | tutorial |
| event-flows | — | dev, analyst | 24 | tutorial |
| event-statuses | — | dev, analyst | 0 | tutorial |
| events | — | dev, analyst | 10 | tutorial |
| facebook-ads | — | dev, analyst | 7 | tutorial |
| firebase-and-google-analytics | — | dev, analyst | 18 | tutorial |
| firebase-apps | — | dev, analyst | 1 | tutorial |
| google-cloud-storage | — | dev, analyst | 15 | tutorial |
| handle-integration-errors | — | dev, analyst | 8 | tutorial |
| messaging | entry | dev, analyst | 1 | tutorial |
| mixpanel | — | dev, analyst | 9 | tutorial |
| onesignal | — | dev, analyst | 9 | tutorial |
| posthog | — | dev, analyst | 15 | tutorial |
| pushwoosh | — | dev, analyst | 5 | tutorial |
| s3-exports | — | dev, analyst | 13 | tutorial |
| set-up-webhook-integration | — | dev, analyst | 9 | tutorial |
| singular | — | dev, analyst | 8 | tutorial |
| slack | — | dev, analyst | 6 | tutorial |
| splitmetrics | — | dev, analyst | 7 | tutorial |
| switch-from-appsflyer-s2s-api-2-to-3 | — | dev, analyst | 0 | tutorial |
| tenjin | — | dev, analyst | 7 | tutorial |
| test-webhook | — | dev, analyst | 6 | tutorial |
| webhook | entry | dev, analyst | 1 | tutorial |
| webhook-and-etl | entry | dev, analyst | 0 | tutorial |
| webhook-event-types-and-fields | — | dev, analyst | 7 | tutorial |
<!-- /mill:auto -->
## Reader jobs

Two readers, not one:

1. "I'm a developer wiring a specific destination into my app and dashboard." They land on one
   destination article (or a webhook setup/test page), match dashboard credentials to the third
   party's console, add the one SDK call that destination needs (`setIntegrationIdentifier` and/or
   `updateAttribution`), and confirm events are flowing. They rarely read two destination articles in one
   session.
2. "I'm an analyst or support person who already has data flowing and needs to know what a field means,
   why an expected event didn't fire, or what one JSON/CSV column contains." They land on
   `webhook-event-types-and-fields`, `event-flows`, `event-statuses`, `handle-integration-errors`, or a
   "Data structure" section of `s3-exports`/`google-cloud-storage` — never a destination page.

The roster marks six articles `entry` rather than one (`analytics-integration`, `appsflyer`,
`attribution-integration`, `messaging`, `webhook`, `webhook-and-etl`): a reader's actual landing page
depends on which of the four hub categories — attribution / analytics / messaging / webhook-and-ETL —
their task falls into, since search queries and tickets name the specific destination or delivery
mechanism, not "integrations" as a whole.

`configuration` is first in the sidebar under "Third-party integrations" but is *not* marked entry, and
correctly so: it lists dashboard-wide settings shared by most destinations but never links out to the
four category hub pages. A reader who lands there first (e.g. via search) gets no path forward into the
rest of the zone — they have to already know which category to browse next. This is a genuine
orientation gap in the current content, not a deliberate design choice.

## Ripple rules

**Duplication policy, from the docs owner (2026-08-10).** The goal is no duplication — prefer a link to
the canonical article, or a reusable snippet where the text is genuinely identical and load-bearing. But
apply it rationally rather than mechanically: reusables in this repo are often `Callout` components, and a
page stacked with them reads worse than the duplication it replaced. So before de-duplicating, ask whether
the reader loses a step they need in place; when in doubt prefer a link over a new reusable, and never add
a reusable purely to satisfy the rule.

Applied here: `messaging` and `analytics-integration` hold byte-identical copies of the ~50-row event
property table. Until one is made canonical, edit both — and if it is ever de-duplicated, a link is the
right shape, not a reusable: a 50-row table inside a callout would be unreadable.


1. **A new webhook/event property always touches `webhook-event-types-and-fields` (the canonical
   schema); whether it also lands in `messaging`/`analytics-integration`'s duplicated summary table or
   the S3/GCS CSV column tables is a product decision, not automatic.** Evidence: commit `c65300c71`
   ("New webhook fields", 2026-07-22) added `original_price_usd`/`original_price_local`,
   `discount_amount_usd`/`discount_amount_local`, and `store_offer_number_of_periods` only to
   `webhook-event-types-and-fields`'s tables. In the same commit, `messaging`, `analytics-integration`,
   `google-cloud-storage`, and `s3-exports` received only the shared `<UsdConversion />` disclaimer
   snippet — not the new field rows. Older base fields (`price_usd`, `proceeds_usd`, `net_revenue_usd`,
   `subscription_expires_at`, etc.) do appear in all of these tables, so the rule reads as "new fields
   default to webhook-only until told otherwise," not "these tables are always kept in lockstep."
   Counter-example, 2026-11-16: `virtual_currency_credits` went into the webhook schema *and* both
   duplicated tables, because the product brief named the destinations that receive it (Amplitude,
   Mixpanel, PostHog, Braze, Branch as an array; Adjust as a JSON string inside `callback_params`;
   Firebase, AppsFlyer and other fixed-parameter integrations not at all; confirmed by product,
   2026-11-13). So "told otherwise" means a per-destination list from product — ask for one. Amplitude,
   Branch and Adjust describe their payload as "all available event fields" with a link to the webhook
   schema, so they need no row of their own; only a destination that changes the wire shape (Adjust)
   needs a sentence.
   S3/GCS got `virtual_currency_credits` too, but only behind the opt-in export option **Add virtual
   currency credits** (off by default; backend code, 2026-11-19), as the last CSV column, after the
   flow and A/B test columns. The option also covers the manual export. The export rule differs from
   the webhook: a paying row with no credits gets `[]` (the webhook leaves the field out), every other
   row and an imported row get an empty cell, and a row of a transaction written before 2026-07-02
   (no import marker) gets `[]` even when it was imported. So an export-column change is documented in
   `s3-exports` (column table and "Events and tags" settings table), `google-cloud-storage` (column
   table and settings table) and the destination list of the webhook article, and the "come at the end
   of the file" sentence in both export articles moves with it.
2. **`messaging`'s and `analytics-integration`'s "## Event properties" tables are a maintained
   duplicate, not a canonical-plus-copy relationship.** Confirmed byte-identical today (`diff` of the
   current table sections returns nothing). Nothing enforces that an edit to one is mirrored in the
   other — a docs task must apply the change by hand to both.
3. **Only `braze` and `posthog` deep-link into that duplicated table** (`[Here](messaging#event-properties)`
   / `[event-specific properties](messaging#event-properties)`) — confirmed by grepping all 36 articles
   for the anchor. `onesignal`, `pushwoosh`, and `slack` do **not** link to it; each carries its own much
   smaller "custom tag" table (~10 destination-specific tags), unrelated to the shared event-properties
   list. Editing the shared table has no ripple into those three.
4. **Webhook schema/behavior changes ripple outside this zone** into `event-feed` (`subscribers-and-profiles`
   zone) and `server-side-api-objects` (`server-side-api` zone). Evidence: commit `39cdae512` ("Webhook
   docs — Improvements", 2026-05-26) touched `event-flows`, `set-up-webhook-integration`, and
   `webhook-event-types-and-fields` together with `event-feed`, `server-side-api-objects`, and both
   copies of `adapty-api.yaml` in one commit.
5. **The AI-agent guides for this zone's two delivery surfaces live in a different zone
   (`agent-tooling`), not here.** `webhook` tips into `handle-webhooks-with-ai`; the S3/GCS surface tips
   into `export-analytics-with-ai`. Both ids are assigned to `agent-tooling` in `zones.json`. A task that
   changes webhook or export behavior should check whether either agent guide needs a matching update,
   even though neither article is in this roster.
6. **The "Virtual currency transactions" section of `s3-exports` and `google-cloud-storage` is a
   maintained duplicate (added 2026-11-19).** Both pages carry the same setup steps, 19-column table,
   example SQL join with the events table, and limitations, adapted only for the destination's name and
   credential fields. Edit both. The column order is a contract with customer loaders: product decision
   (2026-11-19) that a new column goes only at the end. `virtual-currencies` (zone
   `products-and-offers`) links to both sections by the anchor `#virtual-currency-transactions`, so a
   heading rename there breaks that link.
7. **`subscription_deferred` covers both stores since 2026-10-15** (backend code, checked 2026-11-10): a
   Google Play deferral, and an App Store renewal date extension made through the App Store Server API.
   The extension moves the subscription's expiration date and the access level with it. The event's
   description lives once, in the `WebhookEvents` reusable (rendered in `events`, `webhook`, and
   `webhook-event-types-and-fields`), but destination articles carry their own labels: `facebook-ads` said
   "(Android only)" until 2026-11-11, matching the integration settings label, which dropped it at the
   same time. `rg -n -i deferr src/content/docs` finds every copy; `push-notifications` lists the event
   without naming a store. **Subscription paused** is still Android only.

## Boundaries

- `apple-search-ads` is this zone's article for basic ASA attribution (the AdServices/SDK-level
  integration also relied on by `splitmetrics` and `asapty`). The **Adapty Ads Manager** product
  (campaign management, bidding, automations) is a separate `ads-manager` zone with its own connection
  flow — the article itself says so explicitly ("The Apple Ads integration in App settings is used only
  for basic analytics... Adapty Ads Manager uses a separate connection"). Don't fold Ads Manager work
  into this zone.
- `attribution-integration` (third-party MMP attribution: Adjust, AppsFlyer, etc.) is a different thing
  from **Adapty Attribution**, Adapty's own built-in acquisition dashboard (docs ids `user-acquisition` /
  `adapty-user-acquisition`, zone `attribution`), which `attribution-integration` tips readers toward.
  Same word, two zones — the article even names Adapty's own feature "Adapty Attribution" and links out
  rather than describing it here.
- `firebase-and-google-analytics` (this zone — the analytics-forwarding integration) is unrelated to
  `firebase-apps` (also in this zone's roster, but filed under the "Platform resources" sidebar
  category, not "Third-party integrations"). `firebase-apps` is a short Firebase-Auth-identify-sync
  recipe written against a pre-v4 Adapty API — it predates, and has nothing to do with, the
  analytics-forwarding integration despite the shared "Firebase" name.
- `google-cloud-storage` / `s3-exports` (raw daily per-event `.csv` export, this zone) are unrelated to
  the **Export Analytics API** (an aggregated metrics query API — revenue, MRR, cohorts, funnels; docs id
  `export-analytics-with-ai`, spec `analytics-export-api-spec`, zone `agent-tooling`). Both get called
  "export" in casual language; they are different products with different schemas and different owners.
- `firebase-and-google-analytics`'s Stripe-purchase caveat links to `stripe`, which belongs to the
  `web-payments` zone, not this one.
- Push (webhook, real-time) vs. batch (S3/GCS, daily) is a real delivery-guarantee difference, but the
  docs already treat it as one area, and this brief keeps it that way: `webhook-and-etl` is the shared
  entry point for both, and each destination article states its own "Schedule" (e.g. "Real-time" vs.
  "every 24 hours") in an Integration Characteristics table rather than the docs splitting into two
  zones. Splitting would separate the entry article from half its own children for no reader benefit.

## Ticket language

A ticket that names its destination ("set up Mixpanel", "send events to Braze") routes itself — the map
already carries all 36 titles, and one article per vendor means there is nothing to disambiguate. So the
rows below are almost all *mechanism* rows: the cases where the ticket's vocabulary is about identity,
revenue figures, event delivery, or naming, and the right destination is a shared plumbing article rather
than the vendor page the reporter had open. Corpus-wide synonyms (payload field ↔ event property, the
money-field family, USD conversion, ASA naming, Adapty Attribution) live in `aliases.md` and are not
repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "what does field X contain", "dedupe webhook events", "events arriving out of order", "what's in a `subscription_started` payload" | `webhook-event-types-and-fields` — the canonical schema, and also where the ordering and idempotency guarantees are stated. Not `set-up-webhook-integration`, which is delivery setup only. Corrected there 2026-12-13 (backend code): `cancellation_reason` uses the public names (`subscription_expired`, `subscription_refunded`, `trial_expired`, `non_subscription_purchase_refunded`); `trial_duration` comes only with free-trial events, not `trial_converted`; `profile_total_revenue_usd` has refunds subtracted; `store` includes `adapty`; `store_offer_category` is only `introductory` or `promotional`, and an App Store offer code or retention offer arrives as `promotional` (retention offers since 2026-12-16); a consumable grant is keyed on `store` + `transaction_id`; App Store renewals and trial conversions can carry a future `event_datetime`, which the webhook's **Delay events with a future datetime** setting holds back. `messaging` and `analytics-integration` now link the webhook `store` row and say `access_level_id` and the access-level fields come only with the webhook-only `access_level_updated`. |
| "why didn't event X fire", "Restore Purchases sent nothing", "what order do upgrade/refund/trial-conversion events arrive in", "Family Sharing", "access moved between accounts" | `event-flows`. A sequence question, not a schema question — the reader wants which events a lifecycle produces, in what order. Since 2026-12-13 `event-flows` and `WebhookEvents.md` state when `access_level_updated` fires: on a store notification or transaction change; at expiry usually on the App Store, not on Google Play, and never for a dashboard or API grant, so read `expires_at`. They also say Transfer access keeps the events on the purchasing profile, a Google Play upgrade sends no **Subscription refunded**, and a paid introductory offer starts with **Subscription started** (`store_offer_category` = `introductory`). |
| "event exists in Adapty but never reached my destination" | `events` first: not every event type goes to every destination — `access_level_updated` is webhook-only. Confirm the event is even eligible before treating it as a delivery failure. |
| "event is red / grey in the dashboard", "event failed", "integration receives nothing", "missing integration ID", "it stopped after N days" | `event-statuses` for what a status colour and the feed retention window mean, then `handle-integration-errors` for causes — never the destination article. Two of the most common causes are non-bugs: credentials that never finished saving, and events that predate the integration, which is the **Exclude Historical Events** setting in `configuration` (also where "our old subscribers never showed up" and "backfill what we missed" belong). Since 2026-12-13 **Exclude Historical Events** means events dated before Adapty created the profile (it used to say before the install with the Adapty SDK; now the same in `configuration`, `amplitude`, `handle-integration-errors`, `s3-exports`, `google-cloud-storage`, `set-up-webhook-integration`, `appmetrica`, `posthog` and `appsflyer`; backend code: realtime sends and the S3/GCS export both compare the event date with the profile's creation). Such events show as expired, they aren't resent, and turning the option off affects only later events; a web purchase that creates the profile is the other usual cause. |
| "OneSignal integration doesn't work", "we set it up and nothing arrives" (OneSignal specifically) | `onesignal` — check the plan before debugging anything. Since 17 April 2023 OneSignal's **Free** plan no longer supports this integration; it needs Growth, Professional or higher. It presents as a broken integration, not as a plan limit. Since 2026-12-13 `onesignal` also says the tag limit is per user and per plan: Adapty sends 10 fixed tags per event plus custom attributes with **Send user attributes**, an update over the limit changes no tag (Event Feed error `entitlements-tag-limit`), `last_event_type` is overwritten by each event (segment on `active_subscription`), and Stripe and Paddle purchases don't reach OneSignal. |
| "AppsFlyer deprecated our endpoint", "move to S2S API 3", "which AppsFlyer API version are we on" | `switch-from-appsflyer-s2s-api-2-to-3`. Worth a row despite the descriptive title, because the load-bearing fact is not in it: **the switch is one-way** — you cannot return to API 2 once made. That belongs in the answer before anyone starts. |
| "user can't be found in the destination", "distinct_id / device id doesn't match", "events landed on the wrong profile", "appsflyer_id not set before login" | The destination article's own SDK section (`mixpanel`, `amplitude`, `appmetrica`, `posthog`, `onesignal`, `braze`, `pushwoosh`, …), i.e. `setIntegrationIdentifier`. The constraint that resolves nearly every phrasing: the identifier has to reach Adapty *before* the events you expect to see, or those events are already gone to a different (or anonymous) identity. |
| "our numbers don't match yours", "revenue undercounted in the destination", "gross vs net", "should this be after Apple's cut" | `configuration` — **Reporting Proceeds** is a dashboard-wide toggle, so check it before reading any destination article's own revenue caveats. A per-destination discrepancy section is the second stop, not the first. Destinations that never get Stripe or Paddle purchases: Facebook Ads, Airbridge, OneSignal and Singular (2026-12-13). Facebook Ads sends through Meta's App Events API, not the Conversions API, also for users without ATT permission (`advertiser_tracking_enabled` = `0`, the IDFV instead of the IDFA). Adjust gets events without ATT permission too, as events, not installs. Amplitude and Mixpanel never get flow screen views or flow inputs from Adapty; the app forwards them. |
| "revenue counted twice", "double counting" | Usually the destination's own SDK is also logging purchases: `facebook-ads` (disable Meta SDK automatic event logging) and `appmetrica`. Adapty sending a duplicate is the rarer cause. |
| "events dropped for Mixpanel / Amplitude", "we're on the EU cluster" | `configuration` plus `mixpanel` — a wrong data-residency setting drops events silently rather than erroring, so the ticket reads as "integration broken". Amplitude differs: since 2026-12-13 `amplitude` documents **Amplitude Data Residency** (**Europe** / **US**), and a wrong region makes Amplitude reject the keys, so the integration doesn't save. |
| "rename the events we send", "match our own event taxonomy", "map event names to our ids" | `configuration` for per-destination custom event names; `set-up-webhook-integration` for the webhook's own name mapping. Not the destination article. Airbridge is the exception: Adapty sends five events as Airbridge standard events with fixed names (`airbridge.*`), and Adjust takes one event token per Adapty event per platform (2026-12-13; `configuration` now uses Facebook Ads for the multi-name example). |
| "one webhook per environment?", "fan out to several services", "verification request keeps failing", "retry/backoff schedule", "auth header for our endpoint" | `set-up-webhook-integration` — all endpoint-side setup constraints. Split off the one adjacent phrasing that isn't: "it didn't fire after a test purchase" / "prove it works" is `test-webhook`, where the URL is already configured and the reader wants the verification loop. Added 2026-12-13 (`set-up-webhook-integration`, backend code): verification needs a 2xx with `Content-Type: application/json` and a JSON object in the body (it used to say any valid JSON), and a firewall challenge or `403` fails the save; the **Production endpoint URL** is required, so a sandbox-only setup points it at a stub that answers 2xx + JSON; 400–404 stops retries but still shows **Sending failed**, because only 200–399 counts as delivered. |
| "custom / in-house attribution source", "we push attribution ourselves", "which source wins" | `attribution-integration` — `updateAttribution`, plus the rules that explain most "our source was ignored" reports. Corrected 2026-12-13 (`attribution-integration`, `apple-search-ads`; backend code): saved attribution can change only within 15 minutes of profile creation; non-organic replaces organic, Apple Search Ads wins between two non-organic attributions, otherwise the one with the most data wins and a tie keeps the saved one. Organic ASA data saved at launch stays when MMP data arrives later, so to make the MMP the only source, turn ASA off. This row used to say Apple's data always takes priority. |
| "GDPR opt-out", "user asked not to be tracked", "disable IDFA / GAID collection" | `analytics-integration` (the `analyticsDisabled` profile parameter) — a zone-wide capability that readers look for on the destination page. |
| "connect SplitMetrics / Asapty" | `splitmetrics` / `asapty`, but both require the `apple-search-ads` integration to be connected first — an undocumented-looking prerequisite that surfaces as "not receiving events". |
| "field X isn't in our CSV", "which columns does the export have", "paywall impression columns" | `s3-exports` / `google-cloud-storage` "Data structure" — a narrower, separately-maintained schema, so a field's presence in the webhook reference says nothing about the export. Since 2026-12-13 (`s3-exports`, `google-cloud-storage`): `developer_id` is the placement ID (it used to read "Developer (SDK) ID of the paywall"), `profile_county` is fixed to `profile_country`, paywall visits have `placement_audience_content_id`, the **attributes** column is filled by this integration's own **Send User Attributes** setting, and there is no app-version-at-install column or Apple refund-reversal row. The manual export runs per tab (Events, Paywall visits, Virtual currency) with that tab's saved settings, one file per day that a re-export replaces; exports can't be scheduled or started through an API. GCS takes only a service account JSON key, not an HMAC key. |
| a "Firebase" ticket | Split by what it's about: event forwarding / GA4 / Google Ads → `firebase-and-google-analytics`; keeping Firebase Auth user ids in sync with Adapty profiles → `firebase-apps` (and see Gaps and misses before citing its code). |
| "subscription_deferred on iOS", "renewal date extension", "we extended subscriptions after an outage and users lost access" | `events` (the shared event table). Since 2026-10-15 an App Store renewal date extension moves the access level to the new date and sends `subscription_deferred`; before that, Adapty kept the old date, so users lost access early. The event has to be turned on per integration, like any other. |

## Gaps and misses

- **12-month commitment events have their own section in `event-flows`** (backend code, 2026-12-23), with the diagram
  `Commitment_Plan_Flow.webp`. When the user turns off auto-renewal, `subscription_renewal_cancelled` goes out once, and
  `access_level_updated` records the cancellation. Each remaining payment still sends `subscription_renewed` and
  `access_level_updated`. `subscription_expired` comes when the commitment ends. `will_renew` of the access level stays
  `true` until the last payment. No webhook or integration field carries the payment number (searched the integration
  code for the billing period field; adapters that pass on the whole object weren't checked).
  `app-store-12-month-commitment` owns failed payments and plan switches.

- **`appmetrica` doesn't say which AppMetrica event `subscription_deferred` becomes.** Backend code
  (2026-11-10) sends it as `cancellation`, for both stores. Checked with
  `rg -c -i deferr src/content/docs/version-3.0/appmetrica.mdx` (no hit, 2026-11-11).
- `firebase-and-google-analytics` is a recently and thoroughly rewritten article (Troubleshooting,
  Limitations, `ZoomImage` component, cross-links to Stripe/S3/GCS/Adapty Attribution) — visibly newer
  and deeper than the rest of the zone's destination articles, most of which still follow a shorter,
  older template (credentials screenshot → event toggles → one SDK snippet). A reader bouncing between,
  say, `posthog` and `firebase-and-google-analytics` will notice the depth mismatch.
- Least-recently-touched articles in the zone (last git-log date 2026-01-26, the oldest group): `asapty`,
  `event-statuses`, `firebase-apps`, `handle-integration-errors`, `pushwoosh`, `slack`, `webhook-and-etl`.
- `firebase-apps` uses a pre-v4 Adapty API throughout (`Adapty.activate("KEY")`, `PurchaserInfoModel`,
  `Adapty.delegate`) — see Boundaries. Flag before citing it as a pattern for any current-SDK task.
- **Answered by the docs owner (2026-08-10): there is no docs-side default. Which integrations carry a
  field is a fact about the backend, and it is verified against the backend, not inferred from the last
  ticket.** So a task that adds or changes an event field is not done when the webhook article is
  updated: confirm with backend/product (or a live test payload per destination) which destinations
  actually emit it, then update exactly those.
  Commit `c65300c71` scoping `original_price_*` and `discount_amount_*` to the webhook article is what
  the code said at that time, not a rule to reuse. See *Sources of truth* for where to read.
- The payload schema has no public ground-truth source, yet the rule above makes confirming backend
  behavior mandatory rather than optional for this zone. Say in the task how the field list was
  confirmed (product team, or which live payloads were checked).
- **Singular is no longer SDK-free (2026-10-05).** Profiles that carry `singular_sdid` are routed to
  Singular's v2 Event API (`POST /api/v2/evt`, form-urlencoded, `sdid` replaces IDFA/IDFV/AIFA/ASID/ANDI);
  without it, the v1 `GET` is unchanged. Every request gains `partner=adapty`. Singular accounts created
  on or after 2026-07-15 reject v1, so for them the SDK call is mandatory. No SDK ships a named constant
  for the key: all seven platforms pass the raw string through the open-ended key type. Side effect:
  webhook and S3/GCS `integration_ids` gain a `singular_sdid` key. The server-side API is out of scope
  for this change, so `adapty-api.yaml` stays as is.
- **S3 and GCS keys are checked at save time; the uploads are separate (2026-11-19, backend code).**
  When the integration settings are saved, the backend opens the bucket of each credential set whose
  export switch is on (events, paywall visits, virtual currency). One invalid set refuses the whole
  save, and the dashboard's one **Save** sends all tabs, so no tab's changes are saved. After the save,
  each feed's daily upload reads only its own credentials and catches its own error: a failed upload of
  one feed does not stop the others. The `google-cloud-storage` warning and its "Troubleshooting" said "all uploads will fail";
  corrected 2026-11-23 to the save-time check. Both pages state it in the virtual currency section.
- **S3 and GCS default event names depend on when the integration was created (2026-11-23, backend
  code).** Since mid-September 2025 a new S3 or GCS integration gets Adapty's internal event names as
  defaults, so a subscription start is `subscription_initial_purchase`; an older integration keeps its
  stored map, where it is `subscription_started`. The stored maps were not migrated. The example SQL of
  the virtual currency section lists both names: don't "fix" it to one.
- **Braze revenue goes out only as legacy purchases (2026-10-23, backend code + Braze docs).** Adapty
  sends revenue as the `purchases` array of `/users/track`, with no format setting in the integration.
  Braze put legacy purchase events in maintenance mode and does not enable them for new customers; such
  a workspace rejects the whole request with HTTP 400 ("Legacy purchase ingestion is disabled…"), so
  every revenue-bearing event (first purchase, renewal, trial conversion, refund) is lost, not only the
  revenue. Braze is not retried automatically. A revenue-format selector (eCommerce
  `ecommerce.order_placed` / `ecommerce.order_refunded` vs legacy) is planned but not shipped; until it
  is, `braze` carries a warning to check that the workspace accepts legacy purchases; replace it with
  the selector docs when the selector ships. The same check found the setup section
  stale: Braze now creates REST keys and lists app identifiers under **Settings** > **APIs and
  Identifiers**, and a key's permissions can't be edited after creation.
- **Flow and A/B test fields (2026-10-29, confirmed by the backend team and checked against backend code on the feature branch before merge; QA-tested on the webhook only).**
  Seven fields join the events that already carry `developer_id`/`variation_id`: `flow_id`, `flow_name`,
  `flow_variation_id`, `ab_test_id`, `ab_test_variant_id`, `ab_test_variant_name`, `ab_test_parent_name`.
  Absent rather than `null` when empty. Existing fields keep their values on purpose: for flows
  `variation_id` is a paywall-screen ID and `paywall_name` is `scr_...`; for crossplacement tests
  `ab_test_name` is the per-placement `<name> child-N`. Destination split, per the backend team: the
  whole event (so the new fields) reaches webhook, Amplitude, Mixpanel, Adjust, Branch, Braze, PostHog,
  SplitMetrics, AppMetrica, Pushwoosh; A/B fields still don't reach AppsFlyer, Facebook, Singular,
  Tenjin, Asapty, Airbridge, OneSignal, Slack. Firebase gets a subset (no `flow_variation_id`), only
  where the 25-parameter limit leaves room, except `purchase`/`refund`. S3/GCS get 8 trailing CSV
  columns. Unlike ripple rule 1's 2026-07-22 precedent, this change did land in the shared
  `messaging`/`analytics-integration` table and the S3/GCS tables.
- **Corrected 2026-10-29:** `mixpanel`'s "Mixpanel event structure" read as a closed list of ten
  properties; the backend team confirmed the whole event goes out in `properties`. And
  `firebase-and-google-analytics` cited a 36-character value limit for everything — that is the
  user-property limit; event parameter values allow 100, and Adapty now cuts text values to 100.
- **Code-verified details of the same change (backend code, 2026-10-29):** the four IDs are UUIDs; the
  names are strings. The fields are added in the same branch of the event body as `variation_id`, gated on
  `developer_id`, so `access_level_updated` carries them too. S3/GCS columns follow `attributes`, the
  last pre-existing column in the export (the docs tables list `integration_ids` last, so the file order
  and the table order differ). Firebase cuts every text value, `transaction_id` and the item ID included,
  to 100 characters. Regular onboarding A/B tests also get `ab_test_id` and the variant fields, which
  the docs don't call out. The same branch drops the segment-title fallback from `cohort_name`, which
  is now the audience title only (the docs already describe it that way).
- **`consecutive_payments` counts transactions in the chain, not uninterrupted periods (backend code,
  2026-12-07).** The value is the number of transactions with the same original transaction ID, up to and
  including the current one, so it keeps counting after a lapse when the user resubscribes under the same
  original transaction ID. The field rows in `webhook-event-types-and-fields`, `messaging` and
  `analytics-integration` used to say "periods without interruptions"; a support engineer found the count
  unchanged after a 2–3-month lapse. Ticket language: "comeback", "resubscribed but consecutive_payments
  didn't reset".
- **Identifying a user sends no event (backend code, 2026-12-07; two accounts in two weeks).** The webhook
  payload reads `customer_user_id` from the profile when the event is sent, and nothing in the integration
  layer reacts to identification. A purchase made before `identify()` therefore goes out with
  `customer_user_id: null`, and the ID appears only from the next event of that profile. The
  `customer_user_id` row of `webhook-event-types-and-fields` carries the prescription: store `profile_id`
  and look the user up with the server-side API Get profile request. Ticket language: "no webhook after
  identify", "customer_user_id null on the purchase event", "will we get another update once the user is
  identified".
- **Apple App ID without the `id` prefix (backend code, 2026-12-07):** Adapty builds the AppsFlyer S2S
  request path as `id` + the stored Apple App ID, and neither the dashboard nor the backend strips or
  rejects a leading `id`. An ID pasted from a store link (`id1234567890`) reaches AppsFlyer as `idid…`, and
  every iOS event fails while the S2S token is correct. Tickets phrase it as "token is right but iOS data
  doesn't arrive". Documented in `appsflyer` § Events don't reach AppsFlyer and in the `ProvideBundleID`
  snippet that `app-store-connection-configuration` renders.
- **2026-12-23 — integration IDs on the profile page (dashboard code, 2026-12-23).** The **Attributes** section shows
  one group per integration, and only when Adapty has the ID, so a missing group means the ID never arrived. Exception:
  Adapty stores the Singular SDID, but the page doesn't show it. `profiles-crm` owns the page;
  `firebase-and-google-analytics` has the verification steps.
- **Firebase refund amounts (backend code and tests on the feature branch before merge, 2026-12-25).**
  The integration's revenue and currency settings determine the amount. For the exact event name
  `refund`, Adapty sends its absolute value as `value` and item `price`. Zero stays zero. Google Analytics
  subtracts the amount from purchase revenue. A custom event name preserves the original sign and
  excludes the event from the standard refund total. This change applies only to Firebase. Webhooks
  and Braze keep the original sign. `firebase-and-google-analytics` owns the guidance.
- **Google Play transactions in Google Analytics (Google Analytics and Firebase docs, dashboard and
  backend code, 2026-12-25).** A Firebase link to Google Play can cover Crashlytics or App Distribution
  alone. Google Analytics also supports a direct Play link. Verify which transactions the Android
  data stream collects automatically before changing Adapty's event map. Automatic events such as
  `in_app_purchase` and `app_store_refund` can overlap with Adapty's `purchase` and `refund` in
  **Purchase revenue** and **Refund amount**. Turn off only matching events, or use distinct custom
  names to retain Adapty records and subscription property updates. Google Analytics excludes automatic
  Play renewals, trial conversions, and refunds from BigQuery. Neither option preserves those Adapty
  purchases in Google Ads conversion actions based on `purchase`. Google's guidance doesn't establish
  whether Analytics deduplicates these sources or whether `app_store_refund` requires a Play link.
- **Firebase delivery (backend code and Google Analytics Measurement Protocol docs, 2026-12-25).**
  Adapty applies the current event map to past renewals on first launch. A disabled event sends no
  subscription properties. To test delivery, trigger an enabled event, allow at least five minutes,
  then verify delivery in the Event feed and look for the mapped name in Google Analytics Realtime.
  Device debug mode alone doesn't add debug parameters to Adapty's server request.
