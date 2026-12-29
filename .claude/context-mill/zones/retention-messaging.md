---
zone: retention-messaging
sources: []
reviewed_shape:
reviewed_at:
---

## What this is

Apple requests a retention message from Adapty when a subscriber views the details of a subscription
they can cancel. Apple displays the message when the subscriber selects **Cancel Subscription**.
On a repeat visit, Apple may reuse its previous result. Adapty hosts the endpoint. Customers
write, localize, and test messages in the dashboard without adding an SDK call or releasing a new app version.

Each App Store subscription can have one enabled **default** message per environment. Adapty sends
Apple the live default if it finds no eligible audience for the subscriber and product. A **promo** offers a discount or a plan switch, with no image or bullet points.
A message of type 'realtime text' addresses selected subscribers without an offer. Like a default message,
it can have an image and up to 5 bullet points. In prose, put the noun first, as in "a message of type
'promo' or 'realtime text'". This keeps readers from mistaking the message for an SMS. Keep the dashboard
label **Realtime text** and the CLI value `realtime`. Adapty selects these messages and promos from the
ordered audience list for their environment.
With audience targeting enabled, the new dashboard, Developer API, CLI 0.58.0 and MCP tools can
create, edit and list messages of type 'realtime text' (release notes and backend, 2026-12-28). The legacy
dashboard lists them and offers activation or deactivation according to their state. The message
report includes their metrics.
Sandbox and production have separate messages, audience lists, and endpoint configuration in Apple.
An audience can run an A/B test of its message against up to 3 other variants: other messages or
**Without this audience**. For that variant, Adapty skips the audience and can still send a message from a
later audience or the product's live default. Apps with audience A/B tests enabled can manage tests
in the new dashboard, the Developer API, the CLI and the MCP tools.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Retention Messaging > Messages | released | `retention-messaging` | retention-messaging, retention-messaging-analytics, retention-messaging-audiences, retention-messaging-create (+1) | agent-tooling | 7 |
| Retention Messaging > Audiences | released | `retention-messaging` | retention-messaging, retention-messaging-audiences | — | 6 |
| Retention Messaging > Messages > new | released | `retention-messaging` | retention-messaging, retention-messaging-create | — | 6 |
| App settings > App Store | released | `ios-settings` | retention-messaging-setup | agent-tooling, app-and-account-settings, apple-platform, getting-started (+4) | 10 |
| Retention Messaging > Audiences > {audience} | released | `retention-messaging` | retention-messaging | — | 0 |
| Retention Messaging > Messages > {message} | released | `retention-messaging` | retention-messaging | — | 0 |

The dashboard links into this zone's articles 7 times.
<!-- /mill:auto -->

## Sources of truth

- **Selection, states, and reporting** (backend, dashboard, and release testing, 2026-12-08).
  Verify serving and reporting against the backend and verify controls in the relevant dashboard.
  [Apple's request lifecycle](https://developer.apple.com/documentation/retentionmessaging/responding-to-realtime-retention-messaging-requests)
  distinguishes requesting a message from displaying it. Apple's [API changelog](https://developer.apple.com/documentation/retentionmessaging/retention-messaging-changelog)
  gives the fallback order when no usable response arrives: App Store Connect, then the API-configured default.
  Activating a default in Adapty configures it through Apple's Retention Messaging API for each product and
  locale, so it replaces any default the app set through that API directly (`retention-messaging`, 2026-12-13).
- **Message states** (dashboard, Developer API, and backend, 2026-12-08). The CLI accepts four
  `--state` values: `live`, `in_review`, `rejected`, and `inactive`. The dashboard distinguishes
  **Needs attention** and **Send failed** as well. A new message stays in the browser until submission.
- **Preconditions and gating** (dashboard code, 2026-08-20). Setup is blocked in order: app not
  registered → no products → sandbox URL. Sandbox is complete when credentials are present **and** the
  app is registered **and** the sandbox URL points to Adapty **and** the performance test passed;
  production additionally needs the production URL. The legacy dashboard's **Sandbox mode** toggle is disabled until
  sandbox setup is complete, so production is genuinely unreachable before the test passes — not merely
  discouraged.
- **The endpoint URL the customer submits to Apple** appears in two places: the 3-step guide shown on
  the Retention Messaging page while the app is not registered, and an **Apple Retention Messaging API**
  section on **App settings → iOS SDK**. **One URL serves both environments** — stated verbatim in the
  dashboard copy. If Adapty has not provisioned a URL for the app yet, the block renders a
  contact-support message.
- **Performance test** (dashboard and backend, checked 2026-12-08). The test requires an active
  sandbox or TestFlight subscription. The dashboard gives a duration of up to an hour and can show a
  generic error. The error alone does not identify the cause.
- **Content limits** (dashboard code, 2026-08-20): name 60, title 66, body 144 characters; 20 products
  per message; default locale `en-US`; image hint "PNG · 3840 px wide · 160–2160 px tall · No
  transparency", enforced pixel by pixel. The load-bearing one: the **title and body limits apply to
  every locale**, so an AI translation that runs long blocks **Send to review** on a cell the reader
  never typed in.
- **Locales are App Store Connect locale codes, exact case** (backend, 2026-12-12): most are the
  language code alone (`ru`, `ja`); a region or script is part of the code only where App Store
  Connect lists it (`de-DE`, `zh-Hant`). [Apple's locale shortcode table](https://developer.apple.com/documentation/appstoreconnectapi/managing-metadata-in-your-app-by-using-locale-shortcodes) is the full list; the docs
  link it and copy none of it. The backend holds the one list of 50 codes and refuses any other code on create and
  update, in the dashboard, the Developer API, the CLI and MCP; the 400 on `localizations.<N>.locale`
  names the code, adds `Use "<code>"` when one code has that language (`nb` and `nb-NO` get
  `Use "no"`), and lists every code.
  English (U.S.) is the source language: `en-US` is never a `localizations` entry, and its text also
  serves `en-GB`, `en-AU` and `en-CA` until Apple approves the message's own entry for that code. The
  dashboard **Add locale** list is its own copy, each code mapped to a translation code, without
  those three variants. There is no locales endpoint, CLI command or MCP tool. Documented in
  `developer-cli-retention-messaging` → *Locale codes*, with links from `retention-messaging-create`
  and `retention-messaging-skill`.
- **Which edits require review** (backend and dashboard, 2026-12-08). Renaming a message, changing
  products or offers, or removing a locale preserves the enabled setting and does not trigger Apple
  review. Apple reviews new or changed content per locale. The previous approved version stays
  available during review. An enabled message can serve once English (U.S.) and its required assets
  are approved. A locale with no approved translation falls back to English (U.S.).
- **Title position** (dashboard, 2026-12-08; realtime text by product decision, 2026-12-10). When authors create
  a message of type 'default' or 'realtime text' with an image, they can select **Place the image below the title**.
  The control is disabled on an existing message. If the message had no image at creation, a
  later image appears above the title. Promo messages use no image.
- **Bullet points** (dashboard code and release QA notes, 2026-11-09; realtime text by product decision,
  2026-12-10). Messages of type 'default' or 'realtime text' support up to 5 bullet points, with or without an image.
  Promo messages have none. Each bullet needs an icon (PNG, exactly 1024 × 1024 px, no transparency, 10 MB cap), text up to 66
  characters, optional alt text up to 150 (empty → a default is sent). Icons are shared across locales and only
  the text is translated; alt text is not localized. A locale with any text must fill every bullet point, and an
  over-long or empty bullet cell blocks **Send to review**. Bullet points can't be reordered. Icons count toward the message state as the image does: before the first
  approval, the message stays **In review** until Apple approves every icon, and a rejected or unsent icon gives
  **Rejected** or **Send failed** (backend, 2026-12-18). Not yet shipped: removing replaced icons from Apple — don't
  document it until it lands. Documented in `retention-messaging-create` → *Write the message* and *Translate the message*.
- **Alt text is not localized** (dashboard code, 2026-10-28): one alt text is sent for the message, not per locale.
- **Locales with an empty title and body are dropped on submit**, silently (dashboard code, 2026-10-28).
- **Activation** (backend and status tests, 2026-12-08). Activation reuses approved content.
  An enabled message can be deactivated during review. A repeated request for its current activation
  setting makes no change. For a message of type 'promo' or 'realtime text', the subscriber and product must also qualify
  for an audience to which the customer assigned the message.
- **Analytics** (backend metrics query and release QA, checked 2026-12-08). The table has six
  columns: **Shown**, **Retained users**, **Saved users**, **Retention rate**, **Save rate**, and
  **Saved revenue**. **Shown** counts a response once per message, original transaction, and UTC day.
  It does not confirm that Apple displayed the message. All audiences for a message contribute to one row.
  Retained requires a paid transaction after that day's last response and before cancellation or expiry.
  A zero-price period or refund does not qualify. Saved requires no recorded cancellation within 24 hours
  of that day's first response. Save rate uses only entries at least 24 hours old. Saved revenue
  credits each payment to the latest qualifying response before it, up to cancellation or expiry.
  Family Sharing payments can count toward Retained users but contribute no revenue.
  Documented in `retention-messaging-analytics`.
- **The metrics have a period, not a lifetime** (dashboard code, 2026-11-27; the backend window is a
  product decision of 2026-11-26). The **Overview** above the table offers **Last 7 days**, **Last 30
  days** (default), **Last 90 days** and **Custom**; a custom range starts no earlier than 6 calendar
  months back. The cards (**Save rate**, **Saved users**, **Saved revenue**) and the table count the
  message responses in the selected period; each card compares with the period of the same length right before it.
  The cards are production only: in Sandbox they fold and the period and message controls are disabled,
  and the table keeps the period selected in Production. A list read with no period (the CLI, the
  Developer API) counts message responses from the last 12 months, UTC days. The Overview's **Message** filter counts one message in the cards and only marks its
  row in the table. Documented in `retention-messaging-analytics`, `developer-cli-retention-messaging`
  and `retention-messaging-skill`.
- **The message report** (feature spec, 2026-12-16 and CLI 0.58.0 release notes, 2026-12-28).
  The report is available in the CLI and MCP tools. The counting rules below have not been
  checked against a live report.
  The report shows metrics by any combination of message, product, country, and day. It uses the same
  counting rules and six-month limit as the Overview and never asks Apple for review results.
  The product comes from the last response of the UTC day. For the country, the latest qualifying purchase
  or trial start takes precedence. If that record has no country, the entry counts as `Unknown`.
  Only if there is no qualifying record does Adapty use subscription events. See `retention-messaging-analytics`,
  *Results by product, country, and day*, for the time windows and event order.
  Report rates have up to two decimal places and are empty with a zero divisor. The message list uses
  one decimal and `0.0`. Sandbox outcomes can be missing because Adapty imports only production transactions
  for analytics. `developer-cli-retention-messaging`, *Export a message report*, covers flags, columns, and limits.
- **Audiences** (dashboard and backend code, and dashboard checks on mocked data, 2026-12-08). One
  ordered list per app and environment, under **Retention Messaging** > **Audiences**. Each audience has a
  name, segments (any one suffices, none means **Everyone**), and a message of type 'promo' or 'realtime text'.
  A default message cannot belong to an audience. Adapty checks audiences in priority order. It skips paused audiences, messages it cannot
  use for the subscription, and audiences whose segments exclude the subscriber. **Everyone** requires
  no segment check. If Adapty cannot sign an offer, it checks the next audience. If it reaches the
  end of the list, it checks the product's live default. The Fallback row lists products already associated
  with retention messages in that environment. Adapty matches the subscription owner, including the
  current holder of transferred paid access. With no profile or a profile lookup timeout, only
  **Everyone** audiences remain eligible. A list change applies to Apple's next request; a segment's
  filters, within 5 minutes. A new segment audience goes to the top, a new Everyone audience to the
  bottom (Duplicate follows the same rule and makes a paused copy); an edit keeps the place. Order changes
  are saved for the whole list with **Save order**; a concurrent change elsewhere is refused with a
  reload message. At most 30 user-created audiences per environment; the Everyone audiences Adapty adds
  itself don't count. For **Never reached** and **Partly reached**, count the products covered
  collectively by earlier live **Everyone** audiences with live messages. These warnings ignore
  A/B test variants. The Developer API returns `never_reached` and `partly_reached` for product
  coverage, `skipped` for a message that isn't live, and `last_known_fields` for a segment that
  reads app version, device, OS, platform or intent index from the profile (backend tests, 2026-12-28).
  Templates **In free trial**, **Paying subscribers** and **New in the last N days** (N 1–365,
  default 7) create segments. Adapty reuses a segment only if its title and filters are identical
  to the template's (backend tests, 2026-12-28).
- **Segments an audience can't use** (backend code, 2026-12-08): filters on subscription product,
  subscription expiration date (fixed or relative), paid access level, or any virtual currency balance.
  The **Who** list hides them; the backend refuses them; a segment in use can't be deleted or given one
  of those filters, through the dashboard and `adapty segments update` alike. Documented in
  `retention-messaging-audiences`, `segments` and `developer-cli-placements`.
- **Existing promos and product selection** (backend and CLI 0.58.0, 2026-12-28).
  A message or audience change can initialize both environment lists, even if Adapty rejects
  the change. Each enabled promo or plan switch gets an **Everyone** audience in its environment.
  With audience targeting off, promo product suggestions can report `used` or `no_default_message`.
  With targeting on, multiple promos can cover one App Store subscription without a default,
  even before the first list change. An enabled default still reserves its subscriptions.
  A promo must have the same incentive type for all its products.
  With audiences enabled, omitting `show_to` on a new message of type 'promo' or 'realtime text' adds an automatic
  **Everyone** audience last (Developer API and CLI 0.58.0, 2026-12-28). Explicit `everyone` and `some`
  require the current list version and count toward the limit. `nobody` creates no audience.
  Activating an unassigned promo adds an automatic **Everyone** audience, even after `nobody`.
  A paused assignment counts. Activation creates no audience for a message of type 'realtime text'.
- **Show to** (dashboard and release testing, 2026-12-08). For a new message of type 'promo' or 'realtime text',
  **Everyone** (the initial selection) and **Some subscribers** create an audience with the message's name on submission.
  **Nobody yet** creates only the message. The edit page of a saved message lists its audiences; the
  **Messages** table has an **Audiences** column (links, **Fallback**, **Not used in any audience**).
- **Audience actions** (dashboard code, 2026-12-21): the audience's page and row menu say **Pause audience**
  and **Set audience live**, each behind a confirmation. Deleting an audience deletes its draft A/B
  test (backend code, 2026-12-21).
- **A/B tests** (dashboard and backend code, 2026-12-21). A message can belong to several audiences. Each
  test splits eligible subscriptions in the selected audience. Each audience can have one Draft or Live test at a time.
  **Retention Messaging** > **A/B tests** lists all the environment's tests, with an optional **Status**
  filter; a test's row menu holds **Edit** and **Start A/B test** for a Draft and **Stop A/B test** for a Live
  test, and **New A/B test** is on this page only. The audience's **Messages** tab shows the test's variants
  and weights read-only. On the **Messages** page, the **Audiences** cell shows an A/B test icon per Draft or
  Live test (tooltip "In A/B test «name»", click opens the test's audience). A test has 2–4 variants. Variant A is the
  audience's message, which must be Live to save the draft and stays fixed. Other variants can include Live messages
  of type 'promo' or 'realtime text' from the same environment (no defaults, each message once) or at most one
  **Without this audience**, which sends the subscriber on to the next audience or the product's default message.
  Weights are whole percents summing to 100, 0% allowed; adding or removing a variant resets the even split
  (34/33/33); they lock at Start. **Edit** opens the whole Draft editor (name, variants, weights,
  **Delete**). **Start A/B test** (disabled with the reasons in its hover hint) needs every message variant Live, the same languages in each, each
  language approved, and no unresolved text, image or bullet point icon change: a change in review, a failed
  send and a rejected change all block Start. A Live test assigns a
  subscription (original transaction ID) to a stable variant when the walk reaches a live audience whose
  segments match and whose test covers the product; a variant message that lacks the product, or
  has a promotional offer that Adapty can't sign, passes the walk on. A paused audience enrols nobody, and set live again restores the variants.
  While Live, the dashboard disables the audience's **Edit**, **Edit conditions**, **Replace message**,
  **Delete audience**, and each variant message's edit, status change, retry, resubmit and discard, with
  "Used in A/B test «name». Stop the test to change it."; the backend refuses the message writes and the
  audience's segment, message and delete changes with 409 `retention_ab_test_locked` (CLI exit code 4). Pause, set live, reorder, duplicate,
  segment filter edits and the message's use in other audiences stay allowed. Results (audience page,
  **A/B test results** tab): P2BB, **Subscriptions** and the six message metrics per variant; a variant
  counts one **Shown** entry per subscription per UTC day with a message, from enrolment to Stop, whichever
  audience or default sent the message (the **Messages** page counts one per message, subscription and UTC
  day); a request without a message adds no entry; P2BB is on Save rate (95% hint); **Product** filter; Sandbox shows only Subscriptions and
  Shown; the first 12 months from Start. **Stop A/B test** asks for the variant to keep (preselected:
  highest P2BB across all products, whatever the **Product** filter; the first variant in a tie; A when no
  variant has a P2BB): a message winner becomes the audience's message at once with no Apple review, **Without this audience**
  pauses the audience and keeps its message, a paused audience stays paused. Stop is final; results keep maturing.
  The Developer API, CLI 0.58.0 and MCP tools support audience tests (release notes and backend,
  2026-12-28). The CLI groups them under `retention-messaging ab-tests`. Top-level `ab-tests`
  covers paywalls and flows. During a live test the API still accepts an audience title change.
  Even `messages list --status ready` can include a message with an edit under review.
  Before starting a test, inspect `pending_changes` in `messages get` for every variant message.
  At 12 months after the start, the test list omits the leader. Test details and results still
  report the leader for the first 12 months, if any. Documented in `retention-messaging-ab-tests`,
  `retention-messaging-audiences`, `retention-messaging-analytics` and `developer-cli-retention-messaging`.

## What we document, what we don't

Delta from `scope.md` only.

- **The Apple access request is ours to document, even though Apple owns the decision.** The reader
  cannot guess that the endpoint URL is Adapty-provided, self-serve, and the same for both environments —
  and Apple's form asks for it before anything in Adapty can be configured. This was the single
  highest-volume gap in the zone (the most frequent support handoff in a one-week sample).
- **Skip the visible gating, keep the delayed gating.** Disabled buttons with hints, per-message state
  badges, the 20-product hint and the image-format hint are all on screen — `scope.md`'s obvious-UI rule
  covers them. The exception is a limit that only bites later: the title/body limits reappear on
  *translated* cells and block submission, which the form does not announce up front.
- **Write the prescription for the performance test, not the failure taxonomy.** The product shows one
  generic error, and the causes are backend-side and partly unconfirmed. Documented guidance is
  therefore "use your longest-duration product, keep it active, start the test right after the purchase."
- **Don't restate Apple's program terms, review criteria or SLAs.** We document what Adapty does, what
  the reader supplies, and that Apple's review takes up to a month and is Apple's alone.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| retention-messaging | entry | — | 2 | tutorial |
| retention-messaging-ab-tests | — | — | 14 | tutorial |
| retention-messaging-analytics | — | — | 8 | tutorial |
| retention-messaging-audiences | — | — | 9 | tutorial |
| retention-messaging-create | — | — | 11 | tutorial |
| retention-messaging-setup | — | — | 7 | tutorial |
<!-- /mill:auto -->
## Boundaries

- **`apple-platform`** — the App Store Connect API key and the **App settings → iOS SDK** page belong
  there (`app-store-connection-configuration`). Here we name the key as a prerequisite and point at the
  **Apple Retention Messaging API** section on that page; anything about obtaining or fixing the key
  itself is that zone's.
- **`testing-and-release`** — sandbox accounts, TestFlight, and the accelerated renewal schedule are
  `test-purchases-in-sandbox`. The performance test links to that schedule instead of restating it,
  which is what keeps the two from drifting.
- **`analytics`** — `retention-messaging-analytics` is this zone's (the Shown / Retained / Retention rate
  columns on the Retention Messaging page). `analytics-retention` is cohort retention charts in
  `analytics`, an unrelated feature with a confusingly similar name.
- **`agent-tooling`** — `developer-cli-retention-messaging` (2026-11-18) is the CLI topic page for the same actions, and
  `adapty-mcp` has a Retention Messaging row. They link here for message states, setup steps and metric meanings; a change to
  those belongs here first, then the CLI page if it restates a value (the image limits and the metric formulas).
- **`products-and-offers`** — a promo message attaches an App Store promotional offer or a plan switch,
  but creating either is `app-store-offers` / `create-product`.
- **`ab-tests`** — paywall and flow A/B tests run in placements and have their own results and math.
  An A/B test of retention messages runs in a retention audience and is `retention-messaging-ab-tests`.
  Use the retention article for assignment, save rates and the winner.

## Reader jobs

One reader, moving through three stages, and almost every ticket comes from the first two. Grounded in
aggregated support handoffs; the third stage has no ticket evidence yet.

1. **"I'm trying to turn this on and I'm blocked by Apple or by the dashboard."** They are pre-launch,
   often before Apple has approved the app, and the blocker is an unexplained gate: Apple's form wants a
   URL they don't have, a button is disabled, or the performance test fails with one generic error. They
   land on `retention-messaging-setup` and need the sequence and the gates, not the concepts. This is the
   zone's dominant reader by ticket volume. Use dashboard copy, setup checks, and support history.
2. **"The message is written and something about the review or the state is confusing me."** They are on
   `retention-messaging-create`, watching a state that isn't moving, or blocked at **Send to review**
   by a cell they didn't type. They need the state semantics, what re-enters Apple's review and what
   doesn't, and the per-locale limits.
3. **"It's live and I want to read the numbers."** `retention-messaging-analytics`. Their real question is
   why **Retained** trails **Shown**, which is a definition question, not a bug.

## Ticket language

| How a ticket says it | Where it actually lives |
|---|---|
| "Apple is asking for an endpoint URL", "what URL do I give Apple", "do we have to build the endpoint", "how do we get approved" | `retention-messaging-setup` → *Request access from Apple*. The URL is Adapty's and self-serve: **App settings → iOS SDK** → **Apple Retention Messaging API**, or the 3-step guide on the Retention Messaging page while the app is unregistered. Same URL for sandbox and production. Adapty runs the endpoint, so there is nothing to build. Apple's review takes up to a month and is Apple's alone. Only the Account Holder of the Apple Developer account can submit Apple's form (`retention-messaging-setup` step 2, 2026-12-13). |
| "the performance test failed", "test failed again", "what am I supposed to purchase" | `retention-messaging-setup` → *Pass the performance test*. The purchase is the developer's, it must be a **sandbox or TestFlight** purchase of a normal App Store Connect product (there is no sandbox-only product), and it must stay **active** for the whole run. Use the **longest-duration** product: sandbox subscriptions renew on the accelerated schedule in `test-purchases-in-sandbox` and stop after a set number of renewals, so a monthly one can lapse inside the window. The product shows one generic error either way — read Gaps before promising a cause. |
| "how long does the test take", "it's been 20 minutes" | `retention-messaging-setup`. **Up to an hour**, not minutes — the docs said "a few minutes" until 2026-08-20, which is what set the wrong expectation. |
| "can't turn off Sandbox mode", "the production option is greyed out" | `retention-messaging-setup` → *Switch to production*, and `retention-messaging-create` for the create dialog. Production needs the sandbox performance test **passed** and the production URL configured; the toggle is disabled until the first of those, so this is a real block, not a UI glitch. |
| "one locale is still in review" | `retention-messaging-create` > *Message states*. An enabled message can serve once its English (U.S.) version is ready. An approved translation stays available during review of an edit. Other pending locales use English (U.S.). A rejected translation in another locale doesn't stop the message: that locale keeps its previous approved version, or English (U.S.). Apple gives no rejection reason (`retention-messaging-create`, 2026-12-13). |
| "do I have to resubmit after deactivating?" | `retention-messaging-create` > *Deactivate and reactivate*. Activation reuses approved content. The product and audience rules still apply. |
| "can't submit, a translation is too long", "the AI translation broke my message" | `retention-messaging-create` → *Localization*. Every locale must fit the English limits (66 title / 144 body); an over-long translated cell blocks **Send to review** until it is shortened. |
| "Retained is lower than Shown" | `retention-messaging-analytics`. Shown counts the message Adapty sent to Apple, once per subscription per UTC day. Subscription events determine the outcome. Adapty cannot observe whether Apple displayed the message. |
| "can't edit or deactivate the message", "Edit is greyed out on the audience", `retention_ab_test_locked` | `retention-messaging-ab-tests` → *What a live test locks*. The message or audience is in a live A/B test; the hint and the error name the test. Stopping every live test that uses it unlocks it; there is no way to change weights or variants mid-test. |
| "the Without this audience variant has Shown", "results don't match the Messages table" | `retention-messaging-ab-tests` → *Read the results*. A variant counts one Shown entry per subscription per UTC day, and the message can come from any audience or default; the Messages rows still count each message's own responses, test ones included. |

## Gaps and misses

- **2026-12-08, `retention-messaging-create` follows the dashboard that has audiences**, labels and
  screenshots alike: **Send to review**, **Save changes** for edits that need no review, **Add locale**,
  **AI translate all cells** (fills empty cells; after an English change it replaces the text of locales
  Apple already received, although the step's description says manual edits are never overwritten), the
  six message states **Live**, **Needs attention**, **In review**, **Rejected**, **Send failed**,
  **Inactive**, all keyed to English (U.S.). Serving and the audience **Skipped** state use the same
  English (U.S.) rule. The new dashboard has a **Sandbox** / **Production** selector. The legacy
  dashboard uses a **Sandbox mode** toggle.
- **2026-12-08, agent skill**: default-first is the skill's workflow. Once an app uses
  audiences, a default is optional for promos. See the product suggestion rules above for existing apps.
- **2026-12-08, the promo product hint in the dashboard** still reads "Each product needs a default
  message too", which no longer holds for promos. A product copy issue, not a docs one.
- **Setup checks** (backend, 2026-11-17). A setup status read can save the performance test result.
  Reading a message or list can refresh Apple's review result. Production setup requires a successful
  sandbox test. Configuring the sandbox URL creates a hidden test message.
- **Setup copy fixed 2026-10-28**: alt texts and the two-click **Configure Sandbox URL** path updated, and
  both setup screenshots recaptured from a mocked dashboard.
- **Plan switches** (backend and setup article, 2026-12-08). Listing switch plans requires an
  App Store Connect API key. A switch target must be another subscription in the same group.
- **Other controls** (dashboard, 2026-10-28). The message table offers type, state, and name filters and a **Started at** column. The locale picker can add all locales.
- **Fixed 2026-10-28:** the Content, promo-offer and plan-switch screenshots in `retention-messaging-create`
  were recaptured from a mocked dashboard (labels **Associated product**, **Associated offers**,
  **Associated plan**, **Link Promo Offer** / **Link Plan Switch**).
- **Product suggestions** (backend, 2026-12-08). The picker lists App Store subscriptions.
  For a promo, offer suggestions require an existing promotional offer on the selected product or on another
  product in its subscription group (2026-12-29).
- **Promotional offers of the subscription group (autolog)** (backend, CLI, and MCP code before the release,
  2026-12-29). Until this date the brief limited offers to the selected product. The **Link promo offer** list
  groups offers by product: the selected product first, then the others in its group by title. A product with no
  promotional offer is absent. When Adapty doesn't know the group, only the product's own offers appear. The group
  comes from App Store Connect, so it needs the App Store Connect API key. The list itself never fails without the key,
  unlike the plan list. An offer ID can repeat in a group, so a link stores the product together with the offer ID.
  Adapty refuses a new or changed link with 400 `retention_promo_offer_invalid` when the named product lacks the offer
  or doesn't share a known group. It doesn't check a saved link again. Documented in `retention-messaging-create`,
  `developer-cli-retention-messaging`, `retention-messaging-setup`, `retention-messaging-skill`,
  `app-store-connect-api-key`, and `troubleshoot-app-store-integration`. The offer list screenshot in
  `retention-messaging-create` still shows the offers of one product. Not verified: a redeemed offer in the sandbox.
