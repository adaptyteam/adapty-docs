---
zone: retention-messaging
sources: []
reviewed_shape:
reviewed_at:
---

## What this is

Apple's Retention Messaging API shows a subscriber a custom message on the iOS **Cancel Subscription**
screen, right before they confirm. Apple calls a realtime endpoint at that moment, and **Adapty hosts and
answers that endpoint** — so the customer writes, localizes, tests and submits messages entirely in the
dashboard, with no SDK call and no app release. The dashboard page is titled **Apple Retention Messaging
API**.

Three message types: a **default** message (plain copy, optional image, one per product, answers in
the **Fallback**), a **promo** message (adds a promotional offer or a plan switch) and a **realtime
text** (title and body only). Promos and realtime texts reach subscribers only through **audiences**: an
ordered list per environment, walked top-down, first match answers (`retention-messaging-audiences`).
Two environments — sandbox and production — with **separate message lists and audience lists**, switched by a
**Sandbox mode** toggle (the dashboard that has audiences draws it as a **Sandbox** | **Production** control). Apple reviews every locale of every message before it goes live. App Store only;
there is no Google Play equivalent.

## Sources of truth

- **Backend and dashboard behavior: Adapty's closed-source code, not citable here — confirm with the
  product team or by testing in the dashboard.** Everything below was verified against dashboard code on
  2026-08-17–20; the backend carries no retention-messaging logic that could be read. The feature moved
  fast in August 2026 (the access-request flow, the app-level preconditions, the realtime-URL query and
  the per-locale field limits all landed then), so re-confirm anything older than that.
- **Message states are exactly `live | in_review | rejected | inactive` — there is no `draft` state on
  the API.** **Draft** is a display-only badge in the message form header and is absent from the
  table's State filter.
- **Preconditions and gating** (dashboard code, 2026-08-20). Setup is blocked in order: app not
  registered → no products → sandbox URL. Sandbox is complete when credentials are present **and** the
  app is registered **and** the sandbox URL points to Adapty **and** the performance test passed;
  production additionally needs the production URL. The **Sandbox mode** toggle is disabled until
  sandbox setup is complete, so production is genuinely unreachable before the test passes — not merely
  discouraged.
- **The endpoint URL the customer submits to Apple** appears in two places: the 3-step guide shown on
  the Retention Messaging page while the app is not registered, and an **Apple Retention Messaging API**
  section on **App settings → iOS SDK**. **One URL serves both environments** — stated verbatim in the
  dashboard copy. If Adapty has not provisioned a URL for the app yet, the block renders a
  contact-support message.
- **UI copy is the only source for what the performance test actually requires**: an active **sandbox
  or TestFlight** transaction, which the developer purchases; **up to an hour** to run; retry button
  **Try Again**. Note what is *not* knowable here — the dashboard shows a flat "Failed to start
  performance test. Please try again." whatever the backend's reason. **Why a test failed is invisible
  in the product**, which is why these tickets all reach support.
- **Content limits** (dashboard code, 2026-08-20): name 60, title 66, body 144 characters; 20 products
  per message; default locale `en-US`; image hint "PNG · 3840 px wide · 160–2160 px tall · No
  transparency", enforced pixel by pixel. The load-bearing one: the **title and body limits apply to
  every locale**, so an AI translation that runs long blocks **Submit To Review** on a cell the reader
  never typed in.
- **The locale set is a fixed 48-entry list**, each Apple locale code mapped to a translation code.
  English (U.S.) is the source language.
- **An edit always resubmits the whole message.** Name, title, body, products and localizations go
  through a single update no matter which step's button was pressed — so **Save Changes** on the
  General step is not a lighter-weight save, and "any edit to a Live message returns it to review" is
  correct as the docs state it.
- **Title position** (dashboard code, 2026-10-28): a Default message with an image has a **Title position**
  choice on the Content step — **Below the image** (default) or **Above the image**; the body stays below the
  image either way. It is fixed at creation: in edit mode the radios are disabled with a hint to create a new
  message. No image at creation → the default position is stored, so an image added later in edit shows the
  title below. Promo messages carry no image, so no choice.
- **Bullet points** (dashboard code and release QA notes, 2026-11-09): Default messages only, with or without an
  image; up to 5; each needs an icon (PNG, exactly 1024 × 1024 px, no transparency, 10 MB cap), text up to 66
  characters, optional alt text up to 150 (empty → a default is sent). Icons are shared across locales and only
  the text is translated; alt text is not localized. A locale with any text must fill every bullet point, and an
  over-long or empty bullet cell blocks **Submit To Review**. Bullet points can't be reordered. Not yet shipped:
  the **Rejected** state for an icon Apple turns down, and removing replaced icons from Apple — don't document
  either until they land. Documented in `retention-messaging-create` → *Content* and *Localization*.
- **Alt text is not localized** (dashboard code, 2026-10-28): one alt text is sent for the message, not per locale.
- **Locales with an empty title and body are dropped on submit**, silently (dashboard code, 2026-10-28).
- **Reactivation does not re-enter Apple's review.** The confirm-modal copy is explicit: deactivating
  hides the message "but not deleted. You can reactivate it anytime without going through review
  again", and activating "may take a few minutes to appear for all users".
- **The analytics metrics are now readable in the backend** (backend metrics query on the production line
  and the release QA notes, 2026-10-29) — this corrects "the backend carries no retention-messaging
  logic" above, for analytics only. The table has six columns: **Shown**, **Retained users** (was
  **Retained** until 2026-10-28), **Saved users**, **Retention rate**, **Save rate**, **Saved revenue**.
  The unit is one (message, original transaction, day) — still attempts, not people, despite the "users"
  labels. Retained = a paid start, renewal or trial conversion billed after the view and before the first
  auto-renew-off or expiry; ties go to churn. Not retained: offer accepted then cancelled before paying,
  a $0 period, cancel → re-enable → pay, resubscribe after expiry, a charge Apple billed before the view,
  a refunded payment. Saved = no auto-renew-off within 24 h of the day's first view, counted only once
  24 h have passed; Save rate = saved / views older than 24 h. Saved revenue = USD price before Apple's
  commission of the retained attempts' payments until the first cancel or expiry, each payment credited
  to the latest retaining view before it; Family Sharing payments count as retained but add no revenue.
  Documented in `retention-messaging-analytics`.
- **The metrics have a period, not a lifetime** (dashboard code, 2026-11-27; the backend window is a
  product decision of 2026-11-26). The **Overview** above the table offers **Last 7 days**, **Last 30
  days** (default), **Last 90 days** and **Custom**; a custom range starts no earlier than 6 calendar
  months back. The cards (**Save rate**, **Saved users**, **Saved revenue**) and the table count the
  views of the selected period; each card compares with the period of the same length right before it.
  The cards are production only: in Sandbox they fold and the period and message controls are disabled,
  and the table keeps the period selected in Production. A list read with no period (the CLI, the
  Developer API) counts the views of the last 12 months, UTC days. The Overview's **Message** filter counts one message in the cards and only marks its
  row in the table. Documented in `retention-messaging-analytics`, `developer-cli-retention-messaging`
  and `retention-messaging-skill`.
- **Audiences** (dashboard and backend code, and dashboard checks on mocked data, 2026-12-08). One
  ordered list per app and environment, under **Retention Messaging** > **Audiences**. An audience is a
  name, segments ("any of"; none = **Everyone**) and one promo or realtime text; a default can't be in an
  audience. Apple's request walks the list top-down and skips an audience that is paused, whose message
  isn't live (**Skipped**), whose segments the subscriber isn't in, or whose message doesn't cover the
  product; the first one left answers, else the product's default (the **Fallback** row), else no
  message. The subscriber is the profile that owns the subscription's transactions; with paid access
  transferred, the profile that now holds the access; no profile or a read past the time budget means no
  segment, so only Everyone audiences can match. A list change applies to the next request; a segment's
  filters, within 5 minutes. A new segment audience goes to the top, a new Everyone audience to the
  bottom (Duplicate follows the same rule and makes a paused copy); an edit keeps the place. Order changes
  are saved for the whole list with **Save order**; a concurrent change elsewhere is refused with a
  reload message. At most 30 user-created audiences per environment; the Everyone audiences Adapty adds
  itself don't count. Warnings: **Never reached** / **Partly reached** (a **Live** Everyone audience
  above covers all / some of the products) and a last-known-data icon for segments on app version,
  device, OS version or platform. Templates **In free trial**, **Paying subscribers**, **New in the last
  N days** (N 1–365, default 7) become segments of the app on save.
- **Segments an audience can't use** (backend code, 2026-12-08): filters on subscription product,
  subscription expiration date (fixed or relative), paid access level, or any virtual currency balance.
  The **Who** list hides them; the backend refuses them; a segment in use can't be deleted or given one
  of those filters, through the dashboard and `adapty segments update` alike. Documented in
  `retention-messaging-audiences`, `segments` and `developer-cli-placements`.
- **Promo exclusivity and the default requirement are gone** (backend code, 2026-12-08): promos and
  realtime texts hold no product and need no default, and a default can be deactivated while a promo uses
  its product; only a default still holds its products alone (`retention_product_claimed`). The products
  suggest marks `used` only for defaults and never returns `no_default_message`. Activating a promo
  with no audience, or creating one with no **Show to** (CLI), adds an Everyone audience at the bottom.
  The CLI and the Developer API don't list, read, edit or change the status of a realtime text.
- **Show to** (dashboard code, 2026-12-08): the last block of the General step of a new promo or
  realtime text — **Everyone** (default), **Some subscribers**, **Nobody yet**. Sending creates the
  audience, named after the message. The edit page of a saved message lists its audiences instead; the
  **Messages** table has an **Audiences** column (links, **Fallback**, **Not used in any audience**).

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
  therefore "use your longest-duration product, keep it active, start the test right after the
  purchase" — which stays correct whichever way the underlying causes are resolved.
- **Don't restate Apple's program terms, review criteria or SLAs.** We document what Adapty does, what
  the reader supplies, and that Apple's review takes up to a month and is Apple's alone.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| retention-messaging | entry | — | 2 | tutorial |
| retention-messaging-analytics | — | — | 6 | tutorial |
| retention-messaging-audiences | — | — | 8 | tutorial |
| retention-messaging-create | — | — | 10 | tutorial |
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

## Reader jobs

One reader, moving through three stages, and almost every ticket comes from the first two. Grounded in
aggregated support handoffs; the third stage has no ticket evidence yet.

1. **"I'm trying to turn this on and I'm blocked by Apple or by the dashboard."** They are pre-launch,
   often before Apple has approved the app, and the blocker is an unexplained gate: Apple's form wants a
   URL they don't have, a button is disabled, or the performance test fails with one generic error. They
   land on `retention-messaging-setup` and need the sequence and the gates, not the concepts. This is the
   zone's dominant reader by ticket volume, and its questions are answerable only from UI copy and
   support history — never from a spec.
2. **"The message is written and something about the review or the state is confusing me."** They are on
   `retention-messaging-create`, watching a state that isn't moving, or blocked at **Submit To Review**
   by a cell they didn't type. They need the state semantics, what re-enters Apple's review and what
   doesn't, and the per-locale limits.
3. **"It's live and I want to read the numbers."** `retention-messaging-analytics`. Their real question is
   why **Retained** trails **Shown**, which is a definition question, not a bug.

## Ticket language

| How a ticket says it | Where it actually lives |
|---|---|
| "Apple is asking for an endpoint URL", "what URL do I give Apple", "do we have to build the endpoint", "how do we get approved" | `retention-messaging-setup` → *Request access from Apple*. The URL is Adapty's and self-serve: **App settings → iOS SDK** → **Apple Retention Messaging API**, or the 3-step guide on the Retention Messaging page while the app is unregistered. Same URL for sandbox and production. Adapty runs the endpoint, so there is nothing to build. Apple's review takes up to a month and is Apple's alone. |
| "the performance test failed", "test failed again", "what am I supposed to purchase" | `retention-messaging-setup` → *Pass the performance test*. The purchase is the developer's, it must be a **sandbox or TestFlight** purchase of a normal App Store Connect product (there is no sandbox-only product), and it must stay **active** for the whole run. Use the **longest-duration** product: sandbox subscriptions renew on the accelerated schedule in `test-purchases-in-sandbox` and stop after a set number of renewals, so a monthly one can lapse inside the window. The product shows one generic error either way — read Gaps before promising a cause. |
| "how long does the test take", "it's been 20 minutes" | `retention-messaging-setup`. **Up to an hour**, not minutes — the docs said "a few minutes" until 2026-08-20, which is what set the wrong expectation. |
| "can't turn off Sandbox mode", "the production option is greyed out" | `retention-messaging-setup` → *Switch to production*, and `retention-messaging-create` for the create dialog. Production needs the sandbox performance test **passed** and the production URL configured; the toggle is disabled until the first of those, so this is a real block, not a UI glitch. |
| "message says In review days later", "one locale is holding up the whole message" | `retention-messaging-create` → *Message states*. Apple reviews each locale separately and the message goes live only when all are approved. There is no **Draft** state in the list — a message is not saved at all until you submit it. |
| "reactivated a message and it went back to review", "do I have to resubmit after deactivating" | `retention-messaging-create` → *Deactivate and reactivate*. Reactivation **skips** Apple's review and takes a few minutes to reach subscribers. The docs said the opposite until 2026-08-20. |
| "can't submit, a translation is too long", "the AI translation broke my message" | `retention-messaging-create` → *Localization*. Every locale must fit the English limits (66 title / 144 body); an over-long translated cell blocks **Submit To Review** until it is shortened. |
| "Retained is lower than Shown", "the retention numbers don't add up" | `retention-messaging-analytics`. Metrics count cancellation attempts, not people, and Adapty infers the outcome from subscription events — it cannot see the Cancel Subscription screen. |

## Gaps and misses

- **2026-12-08, `retention-messaging-create` follows the dashboard that has audiences**, labels and
  screenshots alike: **Send to review**, **Save changes** for edits that need no review, **Add locale**,
  **AI translate all cells** (fills empty cells; after an English change it replaces the text of locales
  Apple already received, although the step's description says manual edits are never overwritten), the
  six message states **Live**, **Needs attention**, **In review**, **Rejected**, **Send failed**,
  **Inactive**, all keyed to English (U.S.). Serving and the audience **Skipped** state use the same
  English (U.S.) rule. `retention-messaging-setup` and the **Sandbox mode** wording elsewhere still carry
  the other dashboard's labels: not yet reconciled.
- **2026-12-08, `retention-messaging-skill`** no longer states "a promo needs a default"; it says only
  that the skill creates default messages first. If the shipped skill still refuses a promo on a product
  without a default, the article needs a line about that skill behavior.
- **2026-12-08, the promo product hint in the dashboard** still reads "Each product needs a default
  message too", which no longer holds for promos. A product copy issue, not a docs one.
- **2026-11-18, the backend does carry retention-messaging logic** (backend code, 2026-11-17, read for the CLI topic): this
  corrects "the backend carries no retention-messaging logic that could be read" in Sources of truth for setup, messages and
  suggestions too, not only analytics. From that read: setup status values `credentials`, `registration_status`,
  `realtime_url_status` (`not_configured`, `configured_to_other_url`, `configured_to_adapty`) and `performance_test_status`; a
  status read can save the test result; a list or message read asks Apple about review and can queue an approved message;
  configuring sandbox creates a hidden test message; production configure is refused before the test passes; header image PNG
  3840 px wide, 160–2160 px tall, no transparency, 10 MB; title position is stored as `header_position` (`above_body`,
  `above_image`).
- **Open question, 2026-11-18: does activation re-enter review?** `retention-messaging-create` says reactivation skips Apple's
  review. The same backend read says `activate` moves an `inactive` message to `in_review` and that approved locales don't wait
  for a new review. Both can be true (a state change with no new upload), but the article's sentence and the API state disagree
  on the surface. `developer-cli-retention-messaging` states the API behavior; the create article is unchanged. Confirm with
  product before you edit either.
- **Resolved 2026-10-28 in favor of the dashboard code** (the docs owner's call: "trust the code"):
  `retention-messaging-create` now says a message goes live once Apple approves **at least one** locale
  (Localization step footer: "Production stays gated until at least one locale is approved."), and that
  **AI Translate All Cells** overwrites manual edits in every added locale (the UI intro still claims
  otherwise). Unconfirmed against the backend — revisit if a ticket shows a message stuck in review with
  some locales approved.
- **Setup copy fixed 2026-10-28**: alt texts and the two-click **Configure Sandbox URL** path updated, and
  both setup screenshots recaptured from a mocked dashboard.
- **A pending dashboard change will surface the missing App Store Connect key on Plan Switch** (2026-10-28,
  unmerged): today the plan list just stays empty when the key is missing. Once it ships, a ticket line
  ("plan switch list is empty") belongs under Ticket language pointing at the key.
- **Unwritten but verified** (2026-10-28): the analytics table's filters (type, state, name search) and its
  **Started at** column; the locale picker's **Add All Locales**; the empty-state copy. Low reader impact.
- **Open question, 2026-11-27: the environment switch label.** The articles and this brief say **Sandbox
  mode** toggle. The current dashboard code draws a **Sandbox** | **Production** segmented control in the
  Overview row instead. Not changed in the articles: confirm which dashboard the articles describe before
  you rename it.
- **The backend's "no active sandbox transaction" failure remains unverified.** The dashboard has no
  error branch for it (checked 2026-08-20), and the backend carries no retention-messaging code that
  could be read, so this needs product or backend confirmation — another code read will not settle it.
  The documented prerequisite (active sandbox/TestFlight purchase, longest duration) is confirmed
  independently from UI copy and from support, so the published guidance does not depend on this answer.
- **`retention-messaging-create`'s activation-conflict claim could not be confirmed** — "if another
  message of the same type claimed the product while this one was inactive, activation fails". The
  dashboard has no conflict error path for status changes (checked 2026-08-20) and surfaces a flat
  "Failed to update message status. Please try again." Left in the article unchanged and flagged here: it
  may well be a backend rule that was known when the article was written, and this is not evidence
  against it.
- **Fixed 2026-10-28:** the Content, promo-offer and plan-switch screenshots in `retention-messaging-create`
  were recaptured from a mocked dashboard (labels **Associated product**, **Associated offers**,
  **Associated plan**, **Link Promo Offer** / **Link Plan Switch**).
- **(Superseded 2026-10-28 — recaptured.)** Both setup screenshots were stale, neither caused by a docs edit: the sandbox card was retitled and
  its button relabelled 2026-08-04–11, and the test card's copy changed with it.
  `retention-messaging-configure-sandbox-url.webp` and `retention-messaging-test-sandbox-url.webp` both
  need recapture, plus a new one for the access-request guide.
- **How promo offers and plan switches get chosen in the General step is unwritten here** — the
  dashboard asks the backend for suggestions, but what makes a product or plan eligible to appear is
  backend logic this zone has no source for. Wants an interview pass, not another code read. The same
  applies to stage 3 of Reader jobs, which has no ticket evidence behind it yet.
