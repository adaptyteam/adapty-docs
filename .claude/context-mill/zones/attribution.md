---
zone: attribution
sources: []
reviewed_shape:
reviewed_at:
---

## What this is

The `ua-*` article family plus the Meta and TikTok campaign guides: Adapty's own built-in
attribution/acquisition product ("Adapty Attribution" / "Adapty User Acquisition") that matches app
installs and subscription revenue to ad campaigns using tracking links and platform data, without
needing a third-party MMP. Covers getting started, analytics that blend ad spend with subscription
revenue, integrations with ad platforms and cloud-storage data sources, tracking links, deferred
deeplinks, predicted metrics, and setting up specific ad-platform campaigns (Meta, TikTok). It also owns
attribution *integrations* — the ad-platform and cloud-storage connections that feed this product.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Integrations | placeholder: the pages are in the Legacy Dashboard's Adapty Attribution | `ua-integrations` | ua-custom-s3, ua-deferred-data, ua-facebook, ua-funnelfox (+3) | — | 0 |
| Integrations > Adapty Attribution | released | `user-acquisition` | ua-paddle, ua-stripe, user-acquisition | paywalls-legacy | 0 |
| Analytics | placeholder: the pages are in the Legacy Dashboard's Adapty Attribution | `ua-analytics` | ua-analytics | integrations | 0 |
| Integrations > Amazon S3 | released | `s3-exports` | ua-amazon-s3 | integrations | 4 |
| Integrations > Google Cloud Storage | released | `google-cloud-storage` | ua-google-cloud-storage | integrations | 4 |

The dashboard links into this zone's articles 3 times.
<!-- /mill:auto -->

## Sources of truth

- **Backend and dashboard behavior: Adapty's closed-source code, not citable here — confirm with the
  product team or by testing in the dashboard.** The User Acquisition service behind api-ua.adapty.io owns
  almost every fact in this zone; claims below carry the date they were verified against its code.
- **The attribution data model is defined entirely in that service, not in any SDK** (UA service code,
  2026-08-11). The wire object has exactly seven fields: channel, campaign_id, campaign_name, adset_id,
  adset_name, ad_id, ad_name. Inside the object all seven keys are always emitted and any of them may be
  `null`; the *object itself* is omitted from the payload when no click matched.
- **Settle the organic contradiction in favour of the prose, not the field table.** `ua-attribution-data`
  offers `organic` as an example `channel` value while also saying the object is absent when attribution
  could not be determined. Only the second statement is what the code does: an unattributed install
  carries no attribution object to put `organic` in. `channel` on the object is always the *matched
  click's* channel, and a click whose channel cannot be determined is discarded at ingestion rather than
  stored as organic.
- **Channel is not a closed enum on the SDK wire, and the dashboard's channel list is a different list.**
  Two producers only: a four-entry map from native ad-platform partners to channels, and an explicit
  `channel` query parameter on manual tracking links — free text, whatever the marketer typed in the
  **Channel** field. The thirteen-value channel list used by analytics is the reporting taxonomy (it is
  where `organic` legitimately lives). Never document one as the other.
- **Where the SDK's side ends.** The SDKs carry no attribution field names at all — `payload` is an
  opaque JSON string (`AdaptyInstallationDetails.Payload.jsonString`, iOS and Android alike), so the SDK
  repos can confirm *how* to read the data and never *what* is in it. Setting attribution from app code
  is the other product: `updateAttribution(_:source:)` writes third-party MMP data to the Adapty core
  profile and its own doc comment points at attribution-integration in the `integrations` zone. Apple
  Search Ads data does not arrive on the tracking-link path either — it reaches the UA service from
  Adapty core, which is why the export's `asa_*` columns exist without any ASA tracking link.
- **"Deferred" is backend-owned and has two producers, not one.** The response merges the campaign's own
  stored iOS/Android deferred data with the click's query parameters, click values winning. Both land at
  the top level of `payload`, outside the attribution object.
- **The export destinations share one writer and a schedule the articles state loosely** (UA service
  code, 2026-08-11). All three storage articles describe the same 39-column install CSV; the storage type
  selects only the upload adapter, so a column difference between the three articles is drift, never a
  product difference. The schedule is three runs a day, at 02:00, 04:00 and 06:00 UTC, each
  idempotently creating or retrying *yesterday's* job, and skipped outright for companies that are
  neither paid nor in trial. "Every 24h at 4:00 UTC" is the articles' phrasing, not the code's.
- **Web-payment attribution (Stripe, Paddle, the web pixel) lives in this zone and this service** — added
  2026-08-17 while writing `ua-stripe`/`ua-paddle`/`ua-web-pixel`. The UA service holds merchant API keys,
  auto-provisions webhooks and runs a polling sync every 2 hours, and a web-transactions assembly every
  30 minutes unions Stripe ∪ Paddle ∪ FunnelFox transactions by invoice. The checkout-side contract is one
  metadata key, `adpt_click_id`, read from Stripe `metadata` and Paddle `custom_data`. The pixel snippet is
  per campaign configuration and exists for Meta, TikTok, and Google Ads **Other Campaigns** (corrected
  2026-12-22 against UA service and dashboard code: the brief said Meta and TikTok only). The snippet
  isn't tied to the network it comes from: it records visits from ads on any network. Channel for these
  transactions: fbclid → facebook, ttclid → tiktok, gclid/gbraid/wbraid → google,
  `utm_source`+`utm_medium=paid` fallback, else organic. (Corrected 2026-10-01 against UA service code: the brief said "no google on this path"; any
  Google click id now maps to `google`, gbraid/wbraid being the iOS no-consent variants, and FunnelFox
  transactions carry all three ids.) Stripe/Paddle cohort = the subscription's first charge date,
  matching FunnelFox's first-paid-date rule. Test-mode/sandbox events are dropped on arrival on every
  path, so a test key connects, shows Valid, and yields nothing.
- **Google Ads has two campaign types with different wiring** (2026-09-29, UA service and dashboard
  code). A configuration is either an app or a web campaign type (unset = web). The UI calls them the
  **App Campaigns** and **Other Campaigns** tabs. App campaigns report through Google's App Conversion API
  keyed on per-platform App Link IDs, with a hard-coded **Provider ID** `8222663145` shown on the campaign
  settings page; Google does the install attribution and returns campaign/ad group/ad/keyword. Other
  (web) campaigns go through the Data Manager API keyed on gclid/gbraid/wbraid to one selected client
  account; saving creates one click-upload conversion action per target name, named as typed. The user
  pastes a **Tracking template** (the `/track` link with `{lpurl}`) and, for web funnels, the **Final URL
  suffix**; auto-tagging must be on. Google configs have no General/Settings tabs, no Additional
  parameter, no Send all events and no Predicted LTV; Revenue override and Qualified trial exist on both
  types. Metrics sync runs every 4 hours with a 3-day lookback (changed from 2-hourly on 2026-05-01);
  country breakdown is exact for campaign/ad group, proportional for ad, absent for keyword. The Data
  Manager OAuth scope was added for every company on 2026-09-10; tokens granted earlier must reconnect.
- **Which Google campaign types fit which tab** (2026-09-29, UA service code). Nothing branches on
  Google's advertising channel type; support follows from the wiring. App tab = App campaigns **for
  installs** (marketers still say UAC): Adapty asks Google for install attribution at first open and
  sends transaction events only for installs Google attributed then, so **App engagement** campaigns get
  nothing. Pre-registration is Google-side — unverified, left out of the doc. **App campaigns are
  documented as Android-only** (2026-10-01, product decision): the backend still wires iOS end to end
  (verified against UA service code, 2026-10-01), but Google sends no attribution for iOS, and only one
  link ID field is required. Don't document the iOS link ID or the reason; the dashboard may drop the
  field. iOS apps go through the Other tab. **No SKAN anywhere in the UA service** (2026-10-01, UA
  service code), so the article says SKAN setup isn't needed. Other tab = anything taking a tracking
  template with auto-tagging: Search, PMax (tested end to end per product), Demand Gen, Display, Video.
  Analytics depth: campaign metrics for all types, ad metrics where Google reports ads (PMax
  has none → campaign only), keyword metrics for Search only. Reviewer feedback (2026-09-29): readers
  search "UAC" and "PMax", so those words belong in the article text and keywords.
- **Google's own rules narrow what the wiring allows** (corrected 2026-11-24, reviewer walkthrough of a
  live Google Ads account, checked against Google's help pages). "Support follows from the wiring" is
  only Adapty's half. **Shopping** is incompatible: its ads land on product pages of the advertiser's
  site, never a store, and Google's Shopping policy bans digital content with recurring payment
  subscriptions (support.google.com/merchants/answer/4752265). **PMax** suits web funnels only: Google
  offers it under Sales, Leads, Website traffic and Local store visits, and app promotion is App
  campaigns' objective. **Conversion window:** Adapty creates every click-upload action with a 30-day
  click-through window and never edits an action it reuses, so an advertiser can raise it to Google's
  90-day maximum (UA service code, 2026-11-24). **Open question:** whether Google creates the app
  conversion action by itself on the first App Conversion API event. The UA team's product doc says it
  does; Google documents that only for its listed App Attribution Partners, which don't include Adapty
  (support.google.com/google-ads/answer/17086025), and describes a manual import for everyone else. The
  guide now carries an import fallback step. **"Unverified" link ID status** is Google's documented
  wording (support.google.com/google-ads/answer/7365001). Adapty's tracking domain `api-ua.adapty.io` is
  on Google's certified click-tracker list (support.google.com/adspolicy/answer/13690010).
- **Click-to-install matching: no IDFA, no Advertising ID, and the docs must not say "fingerprint"**
  (2026-10-02, UA service and dashboard code). Deterministic = the click id in Android's Play Install
  Referrer (`adpt_click_id`, then Google's `gclid`), default 168 h, range 1–720 h. iOS has **no**
  deterministic matching. Probabilistic = clicks from the same IP prefix and OS, scored on time since
  click, language, and country; past 6 h a click also needs the install's device model and OS version in
  its User-Agent; default 6 h, range 1–24 h; applies to iOS (every user, whatever their ATT answer) and
  Android. Each kind has an on/off switch per configuration (added 2026-10-01); Probabilistic off = iOS
  installs from that configuration are not attributed. A product decision (2026-10-02) ruled the word
  "fingerprint" out of the docs, because Adapty doesn't fingerprint devices, to follow Apple's rules.
  Describe the signals, never an internal label.
- **Some claims are the ad network's and cannot be verified here.** Meta token expiration and the
  `ads_read` permission, system-user token generation, whether Meta approves an ad URL, TikTok's
  Tracking URL field, and the meaning of Apple's ASA fields all live in the provider's product. Give
  them one sentence and a link out; do not restate them as Adapty behaviour, and do not treat a support
  report about them as a docs defect until the provider's own docs are checked.
- **Google Ads network columns and the Google Ads preset** (backend and dashboard code on the production
  line, 2026-10-29). New analytics columns, Google Ads rows only ("—" elsewhere): **Conversions (Network)**,
  **All Conv. (Network)**, **Cost per Conversion (Network)** (`Spend / Conversions (Network)`, only the spend
  of rows that report conversions), **First Page Bid Est.**, **First Position Bid Est.** (keyword rows,
  shown only under a keyword grouping; none for Display/App keywords or automated-bidding Search campaigns),
  and **Status** (Enabled / Paused / Removed, daily structure sync, needs Google spend in range; a name shared
  by several campaigns shows Enabled > Paused > Removed). Conversions are by click date, re-pulled for 3 days
  then frozen, not back-filled. The columns join no default or saved view; a built-in **Google Ads** preset
  appears in the preset list for companies with a Google Ads login, adds Impressions, Clicks and the new
  columns except Cost per Conversion after Spend, and is saved as a company-shared preset on first pick.
  Documented in `ua-metrics` (Google Ads metrics), `ua-analytics` (Google Ads preset), pointer in
  `ua-google-ads`. Unverified: the production release date, which is why the docs give no date for when
  conversions start.
- **Revenue sent to Meta / TikTok / Google Ads** (backend and dashboard code on the production line,
  2026-10-29). One dropdown per Meta, TikTok and Google configuration (Google App and Other campaigns
  alike), right after **Send events from all users** and before **Revenue override**, with the dashboard
  revenue selector's three labels: **Gross revenue** (the default; a configuration that never chose sends
  gross), **Proceeds after store commission**, **Proceeds after store commission and taxes**. App Store
  and Google Play purchases send Adapty's per-purchase proceeds or net, in the purchase currency. Stripe
  sends price × 0.955 and Paddle the full price for both proceeds types: these are Attribution analytics'
  flat web rates with no tax deducted, while the main Analytics deducts the Stripe/Paddle tax, so never
  write "as in the dashboard" without naming which one. A purchase with no amount of the type (or, Google
  only, from another store) goes out at gross. The Revenue override percentage applies to the price of
  the selected type. Refunds: Meta gets a negative value in the type; TikTok and Google App campaigns get
  the refund event with no value; Google Other campaigns get no refund events at all. A save reaches the
  senders within about 5 minutes, nothing already sent is re-sent, and a trial held by Qualified trial
  keeps the type it was held with. Configurations sharing a pixel (or, on Google Other campaigns, one
  conversion action across apps) may pick different types with no guard, so the docs prescribe one type
  per pixel and per Google Ads account. Documented in the **Revenue sent to …** sections of `ua-facebook`,
  `ua-tiktok` and `ua-google-ads`. Product decision (2026-10-29): the docs say nothing about how this
  setting relates to Predicted LTV; don't add it without product sign-off. Left out as Google-side and
  unverified: whether a conversion action's value setting makes Google ignore the sent value.

- **The Predictions page of Adapty Attribution** (dashboard and UA service code, 2026-12-23; in the product
  since 2026-11-17, documented in `ua-predictions`). It lists only channels, campaigns, ad sets, and ads
  with ad spend in the range, so organic installs, Apple Search Ads, and other channels without imported
  spend appear only in Analytics. Horizons are 30, 90 (default), 120, 180, and 365 days; revenue is always
  gross and in USD; the range is at most 90 days, and a longer one is cut to its latest 90. The table
  has no Installs column: to see the installs of one campaign, filter by it and read the **Installs** tile.
  The visible buttons read "By campaign" and "Predictions 90 days"; "Break down by" and "Prediction horizon"
  are only accessible names, so don't bold them.
- **Which ad spend predictions count** (UA service code, 2026-12-23). pROAS and pAdProfit count the spend of
  every Meta, TikTok, and Google Ads campaign that Adapty can match to the app: by the store page the
  campaign promotes, by the destination URLs of its ads, or by its tracked clicks and installs. A tracking
  link isn't required. The spend of a campaign that matches no app is dropped. Spend syncs every 4 hours
  for the last 3 days and isn't back-filled.
- **How a prediction is built** (UA service code, 2026-12-23). All revenue of a cohort gets one growth
  multiplier, learned from the app's own past cohorts. The subscription mix and the revenue per transaction
  only decide which past cohorts weigh more. There is no separate projection per subscription type; the
  article said so until this date. With no usable history, the multiplier is 1, so every period
  shows the revenue by the baseline day. With history for the shortest periods only, the Predictions page
  shows "–" in every row for the longer ones, and still predicts 30 days.
- **What "Too early to predict" covers** (dashboard and UA service code, 2026-12-23). An install day gets no
  prediction while it's younger than the baseline day, and also when its users paid nothing by that day,
  even if they pay later. So a campaign with no early revenue reads "Too early to predict" until its installs
  are 14 days old, and then shows a pROAS of 0%.

## What we document, what we don't

- **Adapty's own acquisition product gets documented end to end; an MMP gets only its Adapty-side
  wiring.** Everything in this roster is Adapty Attribution: tracking links, campaign configuration and
  its matching settings, the analytics and metrics pages, the install payload the app receives, and the
  daily export out. When the reader's attribution comes from a third-party MMP instead, we document the
  Adapty-side call and stop — the MMP's console, SDK, identifiers and attribution model are its own
  docs. The reliable tell for which product a task is about is the API surface it touches:
  `onInstallationDetailsSuccess` is this zone, `updateAttribution` is the `integrations` zone.
- **Campaign-platform setup is a deliberate exception, and a narrow one.** `meta-create-campaign` and
  `tiktok-create-campaign` walk another vendor's UI — objective, ad set, targeting, creative — because a
  campaign built wrongly breaks attribution silently and the reader blames Adapty. We stop at anything
  that cannot change what Adapty receives: bidding strategy, creative advice, audience building,
  billing, account structure. Two things must survive every edit to those guides, because they are the
  only load-bearing steps: where the click link goes, and the rule that splits it across **Website URL**
  and **URL parameters** so the ad gets approved.
- **Backend support is not a documented integration — until the UI ships it.** The UA service also
  carries Adjust and AppsFlyer ingest support; do not add an integration article for those on the
  strength of the code existing — confirm shipped status with product first. **Google Ads shipped
  (corrected 2026-09-29):** on 2026-09-28 the dashboard opened the Google Ads integration to every
  company by removing its feature flag, and `ua-google-ads` went back into `tutorial.json` the same week.
  So native spend integrations are now Meta, TikTok and Google Ads. The feature-flag removal is the kind
  of evidence that settles "shipped"; the backend support existing was not.
- **Boundary with `ads-manager`, stated as what gets written.** All Apple Search Ads *campaign
  management* writing — connection flow, bids, automations, keyword work — belongs to `ads-manager`. Here
  ASA appears only as a channel value and as the `asa_*` columns in the export, and this zone never
  re-explains how ASA campaigns are run even when a reader arrives with an ASA question.
- **Boundary with `integrations`, stated the same way.** Writing about a destination's own wire format,
  its credentials screen, and its identifier call belongs there; writing about install, click and
  campaign data entering or leaving Adapty Attribution belongs here. The sharp case: a new column in
  this zone's install CSV is written here, a new webhook or subscription-export field is written there,
  and neither implies the other — same providers, different products, separately maintained schemas.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| adapty-user-acquisition | entry | marketer, analyst | 4 | tutorial |
| meta-create-campaign | — | marketer, analyst | 7 | tutorial |
| tiktok-create-campaign | — | marketer, analyst | 8 | tutorial |
| ua-amazon-s3 | — | marketer, analyst | 5 | tutorial |
| ua-analytics | entry | marketer, analyst | 11 | tutorial |
| ua-attribution-data | — | marketer, analyst | 1 | tutorial |
| ua-custom-s3 | — | marketer, analyst | 3 | tutorial |
| ua-deferred-data | — | marketer, analyst | 0 | tutorial |
| ua-facebook | — | marketer, analyst | 12 | tutorial |
| ua-funnelfox | — | marketer, analyst | 6 | tutorial |
| ua-google-ads | — | marketer, analyst | 9 | tutorial |
| ua-google-cloud-storage | — | marketer, analyst | 5 | tutorial |
| ua-integrations | entry | marketer, analyst | 4 | tutorial |
| ua-metrics | — | marketer, analyst | 7 | tutorial |
| ua-paddle | — | marketer, analyst | 6 | tutorial |
| ua-predicted-metrics | — | marketer, analyst | 7 | tutorial |
| ua-predictions | — | marketer, analyst | 4 | tutorial |
| ua-stripe | — | marketer, analyst | 6 | tutorial |
| ua-tag-ad-urls | — | marketer, analyst | 3 | tutorial |
| ua-tiktok | — | marketer, analyst | 11 | tutorial |
| ua-tracking-links | — | marketer, analyst | 2 | tutorial |
| ua-web-pixel | — | marketer, analyst | 5 | tutorial |
| user-acquisition | — | marketer, analyst | 8 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **A change to predictions** lands in `ua-predicted-metrics` (the model, availability, size limits, the
  spend rule), `ua-predictions` (the page, its messages, what to do per result), the *Predicted metrics*
  section of `ua-metrics`, and the screenshot `ua-predictions.webp`.
- **A change to which campaigns get spend or installs** (a new native network, app campaigns that start to
  report installs) also changes the campaign-type list under *Check the campaign setup when pROAS is low*
  in `ua-predictions`.

## Boundaries

- **`integrations`** — `attribution-integration` (in `integrations`) is about forwarding attribution
  data to third-party MMPs (Adjust, AppsFlyer, etc.) — a different product from Adapty's own built-in
  attribution here. Same word "attribution," two products: is the reader routing data *to* an external
  MMP (`integrations`), or using Adapty's own built-in acquisition dashboard (here)? Likewise,
  `ua-amazon-s3`/`ua-custom-s3`/`ua-google-cloud-storage` are **exports, not data sources** — corrected
  2026-08-10 after reading all three: each documents a toggle literally named "Export install events
  to …", Adapty uploading raw `.csv` reports into the customer's bucket, and a key that needs *write*
  access. So the direction is the same as `integrations`' S3/GCS exports; the distinction is *which
  product's events* travel, acquisition data here versus subscription events there — not which way.
- **`ads-manager`** — is the ticket about Apple Search Ads campaign management specifically
  (`ads-manager`, its own dedicated product), or about Adapty's cross-channel attribution spanning
  multiple ad platforms (here)? Meta/TikTok campaign setup lives here, not `ads-manager`, because those
  are attribution-side campaign-creation guides, not a dedicated campaign-management product the way
  Ads Manager is for Apple.
- **`analytics`** — does the metric blend ad spend/ROAS/campaign performance with revenue (here), or is
  it a pure subscription/revenue metric with no acquisition-channel dimension (`analytics`)?
- **`integrations` (general destinations)** — third-party integration *setup* in general (analytics
  platforms, messaging platforms, generic webhooks) belongs to `integrations`; only attribution-specific
  sources/destinations that feed this product's own dashboard belong here.

## Ticket language

This zone is flat, so rows name articles directly. Corpus-wide synonyms (Adapty Attribution ↔ user
acquisition ↔ the `ua-` prefix ↔ web campaigns ↔ tracking links) live in `aliases.md` and are not
repeated here.

Note the two id names that mislead constantly: `adapty-user-acquisition` is the *overview* ("what it is,
how attribution works end to end"), and `user-acquisition` is the *get-started* ("do these three steps").
A ticket asking "how do I turn it on" wants `user-acquisition`, not the one whose id sounds official.

| How a ticket says it | Where it actually lives |
|---|---|
| "Snapchat/Pinterest/X/AppLovin purchases show as organic", "utm_medium=cpc isn't recognized" | `ua-tag-ad-urls`, the section on these four networks. The ad URL needs `utm_medium=paid` and a `utm_source` from the table; these networks have no click ID that Adapty reads. |
| "export attribution data to a bucket", "which S3 article do I follow", "MinIO / DigitalOcean Spaces / Wasabi", "self-hosted object storage" | `ua-custom-s3` is the answer for anything S3-*compatible* — it is the only one of the three with a **Custom Endpoint URL** field, and that field is the whole distinction. Real AWS → `ua-amazon-s3` (the only one carrying the IAM policy + access-key walkthrough). GCP → `ua-google-cloud-storage` (Service Account HMAC key only, and it needs three roles: Storage Object Viewer, Storage Legacy Bucket Writer, Storage Object Creator). |
| "yesterday's data isn't in the bucket", "why isn't this streaming", "re-export a specific day" | Same three articles. There is no streaming: one CSV per *previous full UTC calendar day*, plus a manual per-date export. **Corrected 2026-08-11 against UA service code:** the schedule is three runs a day at 02:00, 04:00 and 06:00 UTC, each idempotently creating or retrying *yesterday's* job — not the single 4:00 run all three articles state. And the likelier cause of an empty bucket is not the schedule at all: the scheduler skips companies that are neither paid nor in trial, which no article mentions. Rule out the account state before the connection. |
| "does the export include IDFA / fbclid / the ASA fields", "what columns are in the dump" | The column table in each of `ua-amazon-s3`, `ua-custom-s3`, `ua-google-cloud-storage`. Read the one the customer actually uses — the tables are **not** identical: `ua-custom-s3` documents `bundle_id`, device brand/model, and OS/app/SDK version, the other two do not. Treat that as suspected doc drift, not a product difference, before telling anyone a field is unavailable. |
| "S3 export" with no other context | Decide direction and product first. The three `ua-*` storage articles export *Adapty Attribution's install events*; `s3-exports` / `google-cloud-storage` in **integrations** export the main dashboard's *subscription events*. Same provider, different product, different table — and the wrong one is a plausible-looking wrong answer. |
| "read which ad drove this install from app code", "personalize onboarding by campaign", "organic vs paid inside the app" | `ua-attribution-data`. Fields arrive in a nested `attribution` object inside the `payload` of `onInstallationDetailsSuccess`, and `payload` is escaped JSON the app parses itself. Every field is optional. Note the article says two things about organic installs — that `channel` can be `organic`, *and* that the `attribution` object is absent when attribution could not be determined — so app code has to handle both shapes. |
| "deep link the user to a screen after install", "show a welcome screen based on which ad was clicked" | `ua-deferred-data`, not `ua-attribution-data`, even though it is the same callback. The difference is who authored the values: deferred data is parameters *you* appended to the click link yourself (`ios_deferred_data`, `android_deferred_data`, `deferred_data_sub[1-10]`), so the setup step is in the ad's destination URL, not anywhere in the Adapty UI — and they sit at the top level of `payload`, not inside `attribution`. |
| "no ad spend for this channel", "ROAS/CPI is empty", "why is my Google Ads campaign missing cost" | `user-acquisition`. Only Meta (`ua-facebook`), TikTok (`ua-tiktok`) and — since 2026-09-28 — Google Ads (`ua-google-ads`) have native integrations that pull spend; for Google, missing cost is usually an ad-account token that went INVALID or a manager account (skipped for metrics). Every other network is tracking-links-only, so every metric with Spend in its formula is structurally unavailable there. This is also what decides link type: native links fill campaign/adset/ad dynamically and can be reused across ads, manual links (`ua-tracking-links`) need every parameter typed at creation. |
| "what do I have to implement", "which SDK version", "we don't use Adapty for purchases", "Attribution doesn't appear in the dashboard", "stop sending events to Attribution" | All `user-acquisition`. No API keys, tokens, or identifiers are passed — just an SDK floor (3.9.1 iOS/Android/Flutter, 3.10.0 RN/Capacitor, 3.12.0 Unity, 3.15.0 KMP) and, if purchases are handled outside Adapty, observer mode. If **Attribution** is missing from the product switcher under the Adapty logo, the documented fix is clearing cookies and site data for adapty.io — check that before debugging anything else. Pausing event delivery is the **Integrations > Adapty** toggle. Added 2026-12-13: Adapty Attribution needs no ATT permission, because it doesn't use the IDFA (`user-acquisition`), and the same article now ends Step 3 with *Test attribution before launch* (delete the app, no iCloud Private Relay or VPN, one Wi-Fi network, open the link in Safari, install right away; the install appears within about 10 minutes). |
| "Meta rejected/disapproved the ad because of the URL" | `meta-create-campaign`, repeated in `user-acquisition`. The click link must be split at the `?`: the part before it — `https://api-ua.adapty.io/api/v1/attribution/c/<code>`, different for each web campaign — in **Website URL**, everything after it (no leading `?`) into **URL parameters** under Tracking. Pasting the whole link into Website URL is what gets ads rejected. **Corrected 2026-10-17 against UA service code:** since 2026-10-16 every generated Meta, TikTok and Universal link is a path link, with the code in the path and no `adpt_cid` in the query, so the old split — bare `https://api-ua.adapty.io/api/v1/attribution/click` in Website URL — drops every click of a new link. Older `/click?adpt_cid=` links already in ads keep working; Google's tracking template stays on `/track`. |
| "how do I run a Meta/TikTok campaign", "campaign objective", "budget and creative setup" | `meta-create-campaign` / `tiktok-create-campaign` — these are ad-platform-side walkthroughs (objective, ad set, targeting, creative) with almost no Adapty configuration in them. The Adapty-side connection is `ua-facebook` / `ua-tiktok`. Don't answer one from the other. |
| "attribution suddenly stopped", "Meta token expired", "data stopped after I added a custom parameter" | `ua-facebook` (or `ua-tiktok`), two separate causes. A Meta token with an expiration date must be regenerated and reconnected before it lapses or attribution stops — `ads_read` is the only permission needed, and there are two connection paths (OAuth vs. system user token; TikTok documents only OAuth). Separately, adding an **Additional parameter** rewrites the **Click link**, so the link already live in the ad platform is stale and must be re-copied. Added 2026-12-13: after a Meta checkpoint, events sent before the reconnect are lost, not resent; **Add system token** keeps the connection independent of a personal account (`ua-facebook`). When a `ua-*` storage export turns itself off, the storage refused uploads for 7 export days in a row: fix the access, turn the toggle back on, and export the missed dates manually (`ua-custom-s3`, `ua-amazon-s3`, `ua-google-cloud-storage`). |
| "installs attributed to the wrong campaign", "attribution window", "fingerprinting / probabilistic match" | The **Settings** tab of the campaign configuration, documented in `ua-facebook` and `ua-tiktok` (deterministic 168 h, probabilistic 6 h by default). It is per campaign configuration, not a project-wide setting — which is why two campaigns can disagree. "Does matching use the IDFA / apply to users who denied ATT" → no IDFA; probabilistic applies to all iOS users (see Sources of truth). As of 2026-10-02 both articles still say IDFA and "device fingerprinting" — wrong, see Gaps. |
| "Meta/TikTok isn't optimizing", "send conversions back to the pixel", "trials report $0 revenue", "the pixel should see organic users too" | One page each — `ua-facebook` / `ua-tiktok` — three different controls: **Events names** mapping, **Revenue override** (a percentage of the subscription price for trial events; the section only appears once **Trial started** is enabled), and **Send all events** (forwards organic and non-attributed events to the pixel). Only the events in **Events mapping** can be sent, never other in-app events such as a finished onboarding (`ua-facebook`, `ua-tiktok`, `ua-google-ads-settings`, 2026-12-13; product decision 2026-10-15). A custom tracking link sends nothing back to its network; its parameters can hold the network's macros (`ua-tracking-links`). |
| "Meta's ROAS is higher than in Adapty", "send net revenue / proceeds to Meta", "which revenue do you send to TikTok / Google Ads" | The **Revenue sent to …** section of `ua-facebook` / `ua-tiktok` / `ua-google-ads`. The default is **Gross revenue**, so a network's ROAS runs above an Adapty view in proceeds until the configuration is switched. A switch applies only to events sent after it, and a ROAS goal or target set against gross then needs lowering. |
| "web funnel", "charge users outside the App Store", "purchases with no install event", "web2app A/B test" | `ua-funnelfox`. Linked by Project ID; channel is derived automatically from the click ID, not configured. The load-bearing constraint: FunnelFox transactions cohort on **first paid date**, not install date, so those cohorts don't line up with install cohorts elsewhere in the dashboard. Google Ads spend of a web funnel campaign lands under the app the tracking template was copied from, and Adapty doesn't unlink it later (`ua-google-ads`, 2026-12-13). For a Search or PMax campaign whose Final URL is a website with a download button, the button keeps a plain store link, and Adapty matches the install to the ad click probabilistically within the matching window (`google-ads-search-pmax-campaigns` step 13). |
| "prediction shows a dash", "forecast ROAS before the cohort matures", "why is pRevenue missing" | `ua-predicted-metrics`. A prediction appears once the cohort reaches its **baseline day**, the first day by which 90% of its first-week purchase revenue has typically landed. **Corrected 2026-12-23 (UA service code):** a long trial does not push predictions later. The baseline day is never later than day 7. It falls back to day 14 only for a new app (no installs older than 30 days yet), or one with no purchases within a week of install, because every user starts with a longer trial. A dash on an older cohort usually means no attributed revenue so far, or too few past cohorts for that period; with too few, the same value can also repeat for every period. Only `pRevenue` is modeled; the other four derive from it arithmetically. Predictions on the Cohort analysis page are a different feature (`predicted-ltv-and-revenue`). |
| "Predictions tab", "which campaigns will pay back", "Too early to predict", "awaiting prediction", "do predictions count all spend or only our links" | `ua-predictions` for the page and its messages. The spend rule is in `ua-predicted-metrics#ad-spend-counted-in-proas-and-padprofit`: all imported spend counts, also for ads without a tracking link, but revenue counts only from installs that Adapty attributes. |
| "pROAS is different on Predictions and Analytics" | `ua-predictions#compare-proas-between-predictions-and-analytics`. Analytics divides by all spend in the range; the Predictions page leaves out spend from days with no prediction. The Predictions page always uses gross revenue, while the Analytics default is proceeds. |
| "ROAS / CPI / LTV formula", "which metrics support cohorts", "ARPU and LTV disagree", "I can't chart this metric" | `ua-metrics` for definitions and formulas — cost-side metrics are non-cohort, revenue and event-count ones are, and LTV is `Revenue / Installs` while ARPU is `Revenue / Users`, which is the usual reason two numbers "don't match". A metric existing in the table does not make it chartable: the **Charts** tab plots a fixed 15-metric subset, listed in `ua-analytics`. |
| "show a different paywall to users who came from Apple Search Ads" | Not this zone, despite reading like it. That's **sdk-best-practices** (`ios-show-aa-targeted-paywall` and its platform siblings), where the source value is the string `'apple_search_ads'` and `appliedAttributionSources` is optional. What makes the misfile tempting is that Attribution's own exports do carry `asa_*` columns. |
| "yesterday's campaign numbers changed", "the install moved to another campaign", "what is the '-' campaign row" | `ua-analytics`. Apple Search Ads or a Google App campaign can still claim an install, and the install and its revenue then move to that campaign, usually within minutes of the first app open and never later than 30 days after the install (also L20 of the three `ua-*` storage articles; corrected 2026-12-13 from "for up to 30 days, Adapty Attribution can still credit the install to another channel"). The "-" row with no spend holds clicks and installs whose link reached Adapty without a campaign ID; on Meta most come from Meta's ad review. A table with predicted metrics loads only for ranges up to 90 days, and filters work by dimension (channel, campaign, ad set, ad, country, store) and by metric threshold. |
| "use our own domain for tracking links", "the link opens the wrong store on desktop", "attribute store listing experiments", "AppsFlyer and Adapty both count the install" | `ua-tracking-links` (2026-12-13): every tracking link uses Adapty's domain, with no custom domain; a link opens the App Store on an iPhone, iPad or Mac and Google Play on Android, and a One Link on Windows or Linux opens the App Store, or Google Play without an App Store URL. Store listing experiment variants can't be attributed: lead each ad to its own custom product page or custom store listing through a platform-specific link. Adapty Attribution and an MMP attribute installs independently, with no deduplication; to compare them, run them in different markets (`adapty-user-acquisition`, *Use Adapty Attribution with an MMP*). |

## Gaps and misses

- **Open (2026-12-23): when a tracking link added later starts to count.** `ua-predictions` says that a setup
  change affects only later installs. That follows from attribution at install time in the UA service code;
  no test or product note confirms it.

- **Snapchat, Pinterest, X, and AppLovin get a channel from UTM parameters only** (UA service code,
  released 2026-12-17, re-checked 2026-12-23). Without a Meta, TikTok, or Google click ID, `utm_medium`
  must be `paid`, and `utm_source` one of `snapchat`, `snap`, `pinterest`, `x`, `twitter`, `applovin`; case
  doesn't matter. Any other medium, `cpc` included, counts as organic. `ua-tag-ad-urls` owns the rule and
  the table; `ua-web-pixel`, `ua-funnelfox`, and `ua-stripe` link to it. The pixel makes a new
  `click_id` only for a new Meta, TikTok, or Google click ID, so a later visit that carries only UTM
  parameters keeps the stored `click_id` (7 days) and its channel.
- **These four networks have no ad spend in Attribution, like Apple Search Ads** (UA service code,
  2026-12-22). The CLI returns `null` for spend-based metrics. The dashboard shows 0 for spend, CPI, and
  ROAS, but not for every spend-based metric: **Ad Profit** shows the full revenue, and the network
  conversion columns show "—". Never write "the dashboard shows 0 for all of them".
- **Open questions (2026-12-22, UA service code read, product team not asked yet).** A Paddle payment that
  only the web pixel tracks seems to reach the reports with no channel or campaign, so `ua-paddle` doesn't
  carry the new UTM sentence that `ua-stripe` has. Whether purchases from before 2026-12-17 were moved from
  organic to the four networks is also unknown, and the docs don't mention older purchases.

- **`ua-facebook` and `ua-tiktok` Settings sections misdescribe matching** (2026-10-02; grep `idfa|fingerprint|probabilis|determinis` across every article in
  this zone — only these two hit). Both say deterministic uses "IDFA on iOS or Advertising ID on Android"
  and probabilistic uses "device fingerprinting"; neither mentions that iOS is probabilistic-only or the
  on/off switches. Ground truth is in Sources of truth above. `ua-google-ads` has no Settings tab, so it
  is out of scope. Rewritten 2026-10-02, with the shared
  screenshot `ua-meta-attribution-settings.webp` replaced. UI naming: the section heading is **New user
  attribution**; **Clicks** is only the row label — don't call it a section (dashboard code, 2026-10-02).

- **Revenue override's button is "Add event", not "Add override", on every network** (2026-09-29,
  dashboard code — one shared form). Fixed as of 2026-10-29: `ua-facebook`, `ua-tiktok` and
  `ua-google-ads` all say **Add event**, and `ua-tiktok` says **Events mapping** (grep of
  `Add override|Events names` in the three articles: no hits).


- **Attribution segments lag the install callback** (UA service and backend code, 2026-12-07). The SDK
  gets the attribution in the install response at once, but the profile receives it only through a
  background export after the install is finalized, so placements fetched right after
  `onInstallationDetailsSuccess` can still miss an attribution audience. Waiting for the callback is not a
  guarantee; `ua-attribution-data` prescribes choosing the placement in app code from `channel`. The
  payload carries the raw channel (`facebook`, `tiktok`, `google`); the profile, and so segment filters,
  carry the display name (**Meta Ads**, **TikTok Ads**, **Google Ads**). The `facebook` example in the
  field table is correct. Not verified: SDK placement-cache replacement after a refetch.
