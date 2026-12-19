---
zone: adapty-mail
sources: [mail-api-spec]
reviewed_shape:
reviewed_at:
---

## What this is

Adapty Mail is a separate product surface that turns existing Adapty profile data into AI-generated
email sequences aimed at converting trial users into paid subscribers: brand setup, email collection,
flow/purpose and segment targeting, campaign creation, A/B testing of emails, checkout pages,
sending-domain/DNS setup, suppression/unsubscribe handling, analytics, and a server-side API for sending
data without the mobile SDK. It requires its own domain and its own web checkout, and is not part of the
core in-app paywall/subscription product.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Integrations > Adapty Mail | released | `adapty-mail` | adapty-mail, mail-collect-emails, mail-funnelfox, mail-get-started | — | 0 |
| Settings > Apps | released | `quickstart` | mail-create-campaign, mail-get-started, mail-suppression | getting-started | 0 |
| Profiles & Segments > Profiles | released | `profiles-crm` | mail-collect-emails | access-levels, apple-platform, getting-started, integrations (+7) | 10 |

The dashboard links into this zone's articles 1 time.
<!-- /mill:auto -->

## Sources of truth

- **Backend and dashboard behavior is Adapty Mail's closed-source code, not citable here** — confirm
  with the Mail team or by testing in the dashboard. The public API surface is `adapty-mail-api.yaml`
  (`mail-api-spec`). Claims below are dated by when they were checked against that code or the live
  dashboard.
- **Campaign generation is gated on two things; paywall generation on a third** (dashboard, 2026-08-26).
  **Generate emails** stays disabled until the brand is saved and the company address is filled in,
  both from the onboarding status, with tooltips *"Set up your brand to enable generation"* / *"Add your
  company address in Settings to enable generation"*. **Company address** is a section on Settings >
  **Company**: five required fields (legal name, address line 1, city, postal code, country), two
  optional (address line 2, state), banner *"Campaign generation is blocked until the address is filled
  in"*, and it reaches every campaign email through a `{{ company_address }}` merge tag rendered as
  legal name / address line 1 / address line 2 / "City, State Postal" / country. AI **paywall**
  generation blocks separately when the brand isn't ready ("Brand is not ready"), when no Stripe account
  is connected, or when there are no Stripe products, each replacing the plan picker with a panel plus
  action button; a **Refresh** control on the prerequisites checklist re-syncs status. None of these
  gate *sending*, manual **Add email**, or the manual-URL paywall path — so "blocked without a brand"
  must always be scoped to generation. `mail-brand`'s "New campaigns … are blocked" is too broad for the
  same reason.
- **Setup order is the in-product checklist, and `mail-get-started` now mirrors it** (dashboard,
  2026-08-26): brand saved, domain verified, company address filled, checkout created, campaign
  created, data sending, then either "Enable sending" (links to Settings > Project) or "Start sending" (links to our
  `mail-send-data-via-api`). It hides itself once complete. **The dashboard deep-links
  `mail-get-started` with no anchor**, so renumbering its headings is safe.
- **Sending-domain setup starts on the Domains page** (Mail dashboard and DNS verification behavior, checked 2026-12-08). Open **Domains** in the sidebar. An empty project opens the delegation form. The customer chooses an unused subdomain, such as `em.yourapp.com`, and adds four NS records for it at their DNS provider. If the project has room for a sending domain, Adapty Mail creates the first sending domain and its link subdomain under `em.yourapp.com` in this example. Adapty Mail maintains their records. **Add self-managed domain** is the alternative for customers who want to publish about 15 records per sending domain.
- **DMARC is required for warm-up and initial sending setup** (Mail DNS verification behavior, checked 2026-12-08). The TXT value must match `v=DMARC1; p=reject` at the sending subdomain or the root domain. Adapty Mail publishes DMARC for delegated sending domains. The self-managed record list shows the root-domain policy, and a customer with a different root policy can publish the required value on the sending subdomain.
- **The record status determines who acts** (Mail dashboard, checked 2026-12-08). A missing NS record or self-managed record is the customer's to publish. **Published, not visible yet** refers to a record Adapty Mail has published under the subdomain it manages. **Wrong value** on a managed record calls for **Check now**, then support if it persists. A self-managed record with that status needs a DNS change. The four setup stages for a delegated sending domain are **Sending records**, **Warm-up mailbox**, **Link subdomain**, and **Warm-up**.
- **A brand can only be started from a store listing, in the UI.** The setup form offers **App Store** and
  **Google Play** only; empty state reads *"Drop in your App Store or Google Play link and we'll build a
  brand profile from it."*, submit is **Build my brand** (dashboard, 2026-08-26). **The restriction is the
  setup screen's, not the backend's** (settled 2026-08-27 against the Mail service's live schema): the
  backend accepts six source types — App Store, Google Play, landing page, terms and privacy, social
  media, screenshots — with the source type as the only required field and **no ordering constraint**,
  so nothing requires a store source first. The dashboard's own addable-source list agrees (five types,
  landing page among them). Two limits on that finding: the endpoint authenticates with a dashboard
  account session, so it is **internal and undocumentable** by the authentication rule below; and
  acceptance of a source is not proof that a landing page *alone* yields a brand — the dashboard has an
  empty state ("Sources are processed but no brand was produced") for exactly that outcome. Docs
  consequence: `mail-get-started` scopes the claim to the setup screen and routes web-to-app readers to
  support. **Product ask raised 2026-08-27: the setup screen should offer a landing page source, since
  the backend already accepts it.**
- **Adapty Mail's vocabulary shadows Adapty's in three places, and all three reach the reader**
  (2026-08-27): **flows** (email routing here, in-app screens there — `tutorial.json` now carries a
  top-level *Flows (Beta)* **and** an *Adapty Mail > Flows* category), **segments** (Mail's own filter
  sets over Mail profiles, 11 fields, vs Adapty's placement/A-B-test audiences), and **profiles**.
  Mitigation adopted in the docs: scope the noun on first use ("Adapty Mail includes its own **flows**"),
  define each term where the reader first meets it, and never call the brand object a "profile". This is
  a product naming collision, not a wording problem — raised for the Mail team 2026-08-27.
- **Flow, purpose and send-eligibility behaviour** lives in the backend's campaign logic. **The fixed
  trigger model ended on 2026-11-24** (backend code and live dashboard, checked 2026-11-27). Each flow
  now belongs to a **purpose**, and each purpose carries rules the project edits on the dashboard's
  **Purposes** page: an **Entry rule** (one or more events, plus an optional **Condition** checked
  against the profile when the event arrives), an **Exit rule** (optional reasons to stop early: the
  profile stops meeting the condition, or a listed event happens) and a **Re-entry rule** (**Never**,
  **After a number of days**, **On every entry event**). A purpose is **Marketing** or
  **Transactional**, chosen at creation and never changed. A new project starts with one purpose,
  **Double opt-in**; every other purpose comes from a template (such as **Never purchased** or
  **Receipt**), from AI, or from scratch (`mail-purposes`, corrected 2026-12-13; this entry used to say
  every project starts with eight standard purposes). A project created before purpose templates keeps
  its standard purposes: five marketing (Never purchased, Renewal cancelled, Expired, Billing issue,
  Refunded) and three transactional (Double opt-in, App activation, Cancellation page). A project can
  edit or delete all of them except Double opt-in, and add its own. **Cancellation page** has no
  template; the closest, **Subscription management**, only starts on a new subscription. A **flow** is one segment of one purpose plus its
  content (a campaign or an A/B test), with a page of its own. The backend now uses the same two words,
  so the old container-and-row mapping no longer applies. A live send is still a per-profile sequence
  with one scheduled email per email. Since 2026-11-27 the event lists of the **Entry rule** and the **Exit rule** also take the
  project's own **custom events**, sent through the public API. Transactional campaigns carry no
  unsubscribe link or `List-Unsubscribe` header and are not gated by consent (verified 2026-09-03, not
  re-checked). The dashboard shows both classes as a **Marketing** | **Transactional** switch on Flows,
  Campaigns, A/B Tests, Purposes and Email Destinations. It never says "trigger": treat the word as
  ticket language.
- **Whether a profile gets a sequence** is decided on each event about it, except deletion and
  suppression (backend code, checked 2026-11-26). The exit rules of the profile's running sequences run
  first, then Adapty Mail tries the purposes that list the event in their **Entry rule**. Transactional purposes
  are tried independently, so one event can start several. Marketing allows one sequence per profile at
  a time: marketing purposes are tried in the order set with **Change order** on the **Purposes** page,
  and within a purpose the flows by priority, the first segment that includes the profile winning. A failed condition, or
  no matching flow, passes the profile to the next purpose. A **Re-entry rule** that refuses the profile,
  or a sequence of that purpose still running for it, ends the search: lower purposes don't get the
  profile. Nothing replaces a running marketing sequence, and exit rules run only when an event about
  the profile arrives. Marketing never starts for a suppressed profile, one with `email_consent` false,
  or one held for double opt-in. Since 2026-11-26, with **On every entry event**, each purchase, and since 2026-11-27 each custom event, starts
  its own sequence even while an earlier one runs (marketing stays one at a time). Confirm this order
  before writing any "configured but nothing sent" content — every branch is a distinct reason a reader
  sees silence, and only some of them surface in the UI. The throttle cooldown of the order before
  2026-11-24 was not re-checked. **The double opt-in hold** (since 2026-08-20, verified 2026-09-03): a
  *marketing* campaign is held back while the profile still owes a confirmation — setting enabled,
  profile created at or after the setting was last updated, and no email confirmation recorded.
  Confirming records an **Email confirmed** event, which enters only the purposes that list it in their
  entry rule (Never purchased, in the standard set): a profile with a subscription that lapsed before it
  confirmed doesn't enter Expired then. Turning the setting off lifts the gate but emits no event, so
  held profiles are not started retroactively.
- **Suppression** has **nine** reasons as of 2026-12-11 (backend code): `no_apple_private_relay_domain` joined
  the eight of 2026-09-03, see the Apple private relay bullet below. On 2026-09-03 this bullet said five;
  `deleted`, `internal` and `email_validation_invalid` were added, the last by an email-validator
  release merged 2026-09-02, a pre-save third-party reachability check that suppresses
  invalid/disposable/full/disabled mailboxes at creation. It is a single nullable field on the profile,
  first write wins, and nothing in backend code clears it. Note the ownership split inside the original
  five reasons: `bounce`, `complaint` and `reject` are reported by AWS SES, while `unsubscribe` and
  `throttle` are generated by us. The stop condition (since 2026-11-24 a purpose's **Exit rule**; the journey and
  analytics still show **Stop condition met**) is a different object entirely: a cancellation reason on
  the assignment, not on the profile.
- **Apple private relay addresses** (the addresses of users who signed in with Apple and chose **Hide My
  Email**) create a profile like any address but skip the reachability check: Apple's relay rejects the
  checker's sender, so every relay address came back invalid (backend code and production data,
  2026-12-11). Two domains count: `private.icloud.com`, which Apple issues new Sign in with Apple
  addresses on ("later this year" in Apple's 2026-08-24 notice; first seen in production 2026-12-08),
  and `privaterelay.appleid.com`, the older one. iCloud+ Hide My Email stays on `icloud.com` and is an
  ordinary address. Each sending domain card on **Domains** has an **Apple private relay support** switch,
  off by default on every domain, old and new: the client's word that the From domain (the sending
  domain) and the Return-Path domain (`hello.<sending domain>`) are registered in Apple Developer, which
  offers no way to read the registration. Verified in backend code, 2026-12-11:
  - Relay recipients get email only from domains with the switch on, the sticky domain included; the
    sending routes then choose among those domains only. So a switched-on domain with the route for all
    transactional emails, alone, cancels every marketing email to relay recipients as **No sending
    domain**, and the sequence ends.
  - When an email is due and no live domain has the switch on, the email isn't sent, the profile is
    suppressed with **No Apple private relay domain** (unreachable: transactional emails stop too), and
    the project's other sequences for the profile are cancelled. A stopped domain counts as switched on;
    a deleted one doesn't, so deleting the last switched-on domain suppresses like switching it off.
    Nothing clears the suppression, so switching on later doesn't bring the profile back.
  - The email that hit the rule shows the **No Apple private relay domain** chip in the journey and gets
    no Cancelled event (dashboard and backend code, 2026-12-11), so cancellation analytics don't count it.
  - A test send to a relay address that no domain can reach is dropped without an event while the
    dialog reports success; a test email that bounces suppresses nobody, because test events aren't
    published.
  - Profiles on `private.icloud.com` created before the switch existed were suppressed by the
    reachability check (**Blocked by email validation**) and stay suppressed.
  Owners: `mail-apple-private-relay` (setup, turning off), `mail-suppression` (the suppression and the
  **No sending domain** case), `mail-sending-domain` (selection rules, stopping, deletion).
- **The public API surface is established by authentication, not by the OpenAPI tag.** Four routes
  take the project-scoped Adapty Mail secret key: `profile/save/`, `profile/delete/`,
  `profile/transaction-event/save/` and, since 2026-11-27, `profile/custom-event/save/`. Corrected 2026-08-14 — this bullet said two; `profile/delete/`
  (right-to-erasure by anonymization) shipped since, and returns 204. Everything else, including the
  profile list / detail / journey / suppress routes behind the `mail-profiles` screen, takes a dashboard
  account session, and those sit under the **same `Profile` tag** as the public routes in the service's
  own schema — so "the Profile tag is the public surface" is wrong. `adapty-mail-api.yaml` is
  hand-curated to the public paths (nothing but `config.json` references it; there is no generator),
  which makes the live service schema a strict superset of it and not a docs source: a path present
  there and absent from the YAML is internal by construction.
- **`profile/delete/` is idempotent only for the identifier-based paths, never for email** (verified
  2026-08-14 against backend code). Deletion resolves through the same ladder as save, and the stored
  source-identity links survive the wipe — so a repeat carrying `external_profile_id` or
  `customer_user_id` still finds the tombstone, deletion no-ops on an already-deleted profile, and the
  caller gets 204 again. A repeat carrying only `email` returns 404: deletion nulls the email and
  lookups exclude deleted profiles, so an email has nothing left to match, and an email is never
  promoted to an identity key. Never write a flat "the request is idempotent" — the spec did, with
  `byEmail` as its worked example, which documented the one path that fails.
- **Which profile a payload belongs to is decided by one ladder** (backend code): the sender's own
  source plus `external_profile_id`, then `customer_user_id` under the custom source, then project plus
  `email`. Profile sources are Adapty, FunnelFox and custom, defaulting to custom so the public API stays
  backward-compatible. Three consequences worth writing down, all verified 2026-08-14: **email is
  write-once** (set at creation, never overwritten, so two sources disagreeing on an address can't
  ping-pong); a transaction that arrives before its identity is stored with no profile and
  **late-bound** on the next profile save; and `external_profile_id` was dropped from the profile record
  itself on 2026-08-07, so any claim that profiles are keyed by it is now false.
- **"FunnelFox" means three different things here, at three different stages** (checked 2026-08-14).
  **(1) The checkout engine — implemented and live.** Adapty Mail makes real FunnelFox calls (auth,
  funnel creation, publish status, Stripe account and products), and every AI-generated checkout *is* a
  FunnelFox funnel, which is why sandbox test emails route through the FF `/preview/` page. **(2) A
  profile source — half-built.** FunnelFox is accepted as a source and the resolution ladder merges it,
  but Adapty Mail itself never *sends* it; the sender is the `adaptymail` integration on the FunnelFox
  side. **(3) A partner workspace — stubs.** The partner-account and partner-workspace pieces are not
  implemented yet. Do not document (2) or (3) as available. When writing about (1), avoid framing it as
  an "integration" the reader sets up — it's the builder they already use, and a reader who connected
  FunnelFox for checkout will otherwise think they've done the data integration.
- **Self-serve and partner are distinct product experiences, and the docs must carry both.** A company
  created by self-serve signup has no linked partner, and a per-project flag decides whether the
  **Data integration** section on Settings > Project renders at all and which sending step the
  onboarding checklist shows. So "enable the Adapty integration" is not universal advice — for a
  self-serve project that section does not exist, and the equivalent step is posting to the API.
- **CTA placeholders are per-source and the old single form is gone.** Adapty Mail substitutes
  `{email}`, `{scheduled_email_id}`, and `{<source>.external_profile_id}` for each of the three sources;
  stored paywall URLs were rewritten from `{external_profile_id}` on 2026-08-07. The canonical list a
  reader sees is the placeholder list on the dashboard's web paywall creation page. Unknown placeholders
  are left intact and a source the profile lacks resolves to `''`. There is no `cid` parameter and no
  `customer_user_id` placeholder anywhere in Adapty Mail's code.
- **Deliverability has several owners** (Mail dashboard and service behavior, checked 2026-12-08). Adapty Mail sets the sending limits and reviews tiers for each mailbox provider group. Amazon SES handles delivery and reports bounces, complaints, and rejections. The warm-up mailbox exchanges email through external services. Attribute provider behavior to the provider.
- **Each sending domain has an optional Reply-to address** (verified 2026-10-14 against backend and
  dashboard code, both on the production line). It sits on the verified domain card under **Email
  sender name** and saves with it. The `hello@` From mailbox is the warm-up inbox and nobody reads it,
  so before this field existed every reader reply was lost — "my customers' replies vanish" is this.
  The address is a plain Reply-To header on each send: any domain, no verification or DNS. It applies
  to emails sent after saving; empty means no header. Documented in the sender settings section of `mail-sending-domain` and a
  troubleshooting row. Not confirmed: whether double opt-in confirmation emails carry it too — the
  send path suggests every email from the domain does, but no test was run.
- **Sending domains and delegated zones have separate project limits of five** (Mail dashboard and service behavior, checked 2026-12-08). Several sending domains can share a root within one project. Registration in another project blocks reuse. For the first sending domain under a subdomain it manages, Adapty Mail uses `mail1` for mail and `go1` for links. A self-managed domain defaults to `mail` and `go`. DNS verification covers the sender, warm-up mailbox, and link subdomain. A domain can send once its sending records verify and its link subdomain is active, while mailbox warm-up continues. **Check now** restarts verification after a timeout.
- **Sending routes decide which domains may send an email** (backend and dashboard code, checked 2026-12-09; shipped 2026-12-07). A route ties one sending domain to exactly one target: a campaign type (Marketing or Transactional), a purpose, or a flow. Dashboard: **Sending routes** section on an expanded domain card (**Add route**, **Route by**: **Campaign type** / **Purpose** / **Flow**), and a **Sending domains** column on the **Purposes** and **Flows** pages (**Default** when none). For each email, the candidate group is the first non-empty level among the running domains: routed to its flow, to its purpose, to its campaign type, domains without routes, then every running domain except that a domain with the Transactional campaign-type route never takes marketing. Overflow from a routed group goes only to domains without routes. Routes of a stopped domain are ignored. Past the first email of a campaign the recipient stays on the domain that sent the first one (while it runs), so a route change affects only sequences that start after it. The open-rate ordering runs inside the group, then inside the overflow set. The dashboard copy says a domain with routes "sends only the emails of its routes"; that holds only while a domain without routes is running. Constraints: only a domain whose setup finished can take routes; a stopped domain can't get new ones; one domain can't hold the Transactional campaign-type route and any marketing target. A route that leaves a campaign type without a domain asks for confirmation: a domain still in setup takes over, else Adapty Mail creates one under the oldest delegated zone; until then other running domains send it or it is cancelled; with neither option, the route is refused. Deleting a domain, purpose, or flow deletes its routes (finishing an A/B test with no winner deletes the flow). The **Stop sending** and delete dialogs list where each route's and campaign type's emails would go. Documented in `mail-sending-domain` (2026-12-09).
- **Adapty Mail adds a sending domain on its own** (backend code, checked 2026-12-09). Daily at 00:30 UTC, on the previous day's counters: a project with a verified delegated zone, where a running domain had sent plus held-back emails of at least three times its daily limit for a not-yet-warmed provider group, gets one new domain without routes, under that domain's zone or else the oldest zone. None while any domain was created in the last 7 days (a code comment calls this value a first guess, so the docs may need updating), and none at the five-domain cap. Like every new domain, it starts at Tier 1, its sender name is the project name, and it has no reply-to address; no dashboard notice announces it. Documented in `mail-sending-domain` (2026-12-09).
- **The setup-order gate is real but narrower than "a flow must exist."** The dashboard's *Enable Adapty
  integration* button is disabled until the onboarding status reports data sending, which the backend
  computes as an active flow **or** "the project has ever called the ingestion API" (backend and
  dashboard code). So an API-only project satisfies the gate with no flow at all. The check is
  also UI-only — enabling the integration in the backend takes no flow into account — so "Enable sending
  last" is correct ordering advice, not an enforced invariant, and must not be written as one.
- **Settings has two tabs, Company and Project. Sending domains live on the Domains page in the sidebar** (Mail dashboard code, checked 2026-12-09). The **Domains** page holds domain setup and the sender name, and each domain has its own deliverability page. Old `settings?tab=dns` links redirect to **Domains**, so any Settings > DNS path is stale. The Adapty integration is the **Data integration** section on Settings > Project. Two button labels sit behind the same flow gate
  and are easy to swap by mistake: **Enable Adapty integration** on first setup, plain **Enable** when a
  disabled integration already exists. The tooltip is *"Set up at least one flow before enabling Adapty
  integration"* with no trailing period. Check these strings in the dashboard before writing any
  navigation path here — a tab rename ships without a docs ticket, and nothing in this repo catches it.
- **Marketing consent is opt-out: only a recorded `false` blocks it** (verified 2026-10-27 against backend
  and dashboard code on the production line). A profile carries `email_consent` (true / false / none),
  set by the public `profile/save/` field or by a custom attribute `email_consent` (`true`/`false`/`1`/`0`)
  from any source except FunnelFox (Adapty Mail ignores its attribute). `false` stops marketing, the double
  opt-in request, and already-scheduled marketing at send time; other transactional email is unaffected.
  `true` does not skip double opt-in. A save without the field keeps the stored answer; a later answer
  replaces it. The dashboard shows it as **Email consent** (Granted / Denied / Not provided) on the
  Profile card and a **Consent denied** header badge. A 30-day "answer required" deadline and US
  exemption existed for two days (2026-10-24..26) and were removed with their dashboard banner and
  settings section — never document them.

## What we document, what we don't

- **We document operating the product, not email marketing.** Our line is the mechanics and constraints
  the interface cannot show: what locks when a segment goes Live, which purpose takes a profile when one
  event enters several, why a flow never started, what a metric counts, what must happen before what. Craft is out —
  subject-line writing, sequence length, delay tuning, cadence, segmentation strategy, "what converts
  best". The AI generates the copy, which makes the copywriting question moot by design; where the
  product has one fixed answer we state the mechanic (three subject variants per email, best performer
  continues automatically), and where it is a judgement call we say what the control does and stop.
- **Internal endpoints are never documentable, however visible they are.** A route seen in the service's
  Swagger, in a dashboard network tab, or in a backend router is not public because it exists — the test
  is the project-scoped secret key. When a ticket asks for "the Mail API endpoint that does X", check its
  authentication first; if it is the account session, the honest answer is that no public endpoint
  exists and the action is dashboard-only.
- **Nothing that reads as a deliverability guarantee.** We may describe the mechanism and that it runs
  automatically; we may not state or imply an outcome — no inbox-placement or deliverability rates, no
  "this keeps you out of spam", no promise of how fast a domain reaches full capacity, and no commitment
  phrased on the sending provider's behalf. Treat any claim that bounce or complaint rates *change tier
  advancement* as unverified until confirmed against backend code with the Mail team: it is the exact shape of sentence
  that turns a mechanism into a promise.
- **What gets written here versus the three neighbours.** Against **`other-apis`**: an endpoint, field,
  enum value, required flag or error shape is an edit to `adapty-mail-api.yaml` in that zone — here we
  write only the walkthrough (what to send first, which purposes need transaction events, what happens to
  profiles sent before setup finishes). A guide that grows a field table has taken over the spec's job.
  Against **`subscribers-and-profiles`**: that zone owns how an email address and a stable
  `customer_user_id` get onto a profile; here we write only the delivery consequence — no email or no
  stable id means excluded from sends *and* from campaign analytics — and link rather than restate the
  SDK call. Against **`analytics`**: `mail-analytics` is its own surface with its own numbers, so email
  metrics are written here, but we never reconcile them with Adapty's revenue/LTV metrics — where a
  reader will compare the two, state the definition difference and stop.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| adapty-mail | entry | marketer | 4 | tutorial |
| mail-ab-testing | — | marketer | 9 | tutorial |
| mail-analytics | — | marketer | 10 | tutorial |
| mail-apple-private-relay | how-to | marketer | 5 | tutorial |
| mail-brand | — | marketer | 10 | tutorial |
| mail-checkout | — | marketer | 7 | tutorial |
| mail-collect-emails | — | marketer | 7 | tutorial |
| mail-create-campaign | — | marketer | 6 | tutorial |
| mail-create-flow | — | marketer | 5 | tutorial |
| mail-double-opt-in | — | marketer | 6 | tutorial |
| mail-email-campaigns | entry | marketer | 0 | tutorial |
| mail-entry-points | entry | marketer | 0 | tutorial |
| mail-flows | entry | marketer | 9 | tutorial |
| mail-funnelfox | how-to | marketer | 4 | tutorial |
| mail-get-started | — | marketer | 16 | tutorial |
| mail-mcp | — | — | 14 | tutorial |
| mail-profiles | — | marketer | 14 | tutorial |
| mail-segments | — | marketer | 7 | tutorial |
| mail-send-data-via-api | — | marketer | 7 | tutorial |
| mail-sending-domain | — | marketer | 19 | tutorial |
| mail-skill | — | — | 4 | tutorial |
| mail-suppression | — | marketer | 13 | tutorial |
| mail-testing | — | marketer | 6 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **Adding a new entry point** (the FunnelFox source, when it ships) is a pure addition — the
  2026-08-14 restructure shaped every touchpoint as a list so nothing needs rewriting. Create the
  article, add it under the **Entry points** category in `tutorial.json` beside `mail-collect-emails`
  and `mail-send-data-via-api`, then add one bullet to each of these four forks: `mail-entry-points`
  (the category landing page, which also feeds the `CustomDocCardList`), `mail-get-started` §1
  *Connect your data*, `mail-get-started` §6 *Start sending* (what "start sending" means for that
  source), and `adapty-mail`'s *Requirements*. Nothing in those passages counts the entry points —
  phrasing like "both paths" and "the two sources" was deliberately removed, so **don't reintroduce a
  count**. Note the API belongs *inside* Entry points, not in a section of its own: a sibling
  "Server API" category was tried and dropped — it collided with the existing top-level **Server API**
  category (Adapty's own server-side API) and hid the self-serve path from anyone browsing the nav.
  Also check `mail-checkout`'s placeholder table, which currently omits `{funnelfox.external_profile_id}`
  even though the dashboard lists it, and `adapty-mail-api.yaml`, which omits the sender-source field for the
  same reason. Both are deliberate deferrals, not oversights.

- **A change to which domains may send an email** (sending routes, since 2026-12-07) ripples into every sentence that says "all your domains" or "every domain" is over its limit: the Throttle section of `mail-suppression`, the **Throttled** row and cancellation list of `mail-profiles`, and the *Campaigns go out slowly* bullet of `mail-domain-health`. All were narrowed to "the domains that can send the email" on 2026-12-09. **Apple private relay support**
  (2026-12-11) is the same kind of change, for one class of recipients: it moved into the domain-selection
  rules, the list of when a stopped domain's emails are cancelled, and the deletion bullet of
  `mail-sending-domain`, the chip table and early-end list of `mail-profiles`, and step 4 of
  `mail-get-started`. A later change to which domains may send to relay addresses touches all of them. The same pass found that `mail-domain-health` still described the throttle as "marketing by a week, transactional by a day" and hourly caps only on a tier's first day; the backend retries in the next hour or after midnight UTC, and cancels after three UTC days (backend code, 2026-12-09). Corrected there.

## Boundaries

- **`integrations`** — is the destination an email/messaging channel Adapty Mail sends to as its own
  product (here), or a third-party messaging/push destination Adapty forwards subscriber events to
  (`integrations`' `messaging`/`braze`/`onesignal`/`pushwoosh`/`slack`)? Adapty Mail composes and sends
  its own emails; `integrations` only forwards event data to platforms the customer already owns.
- **`web-payments`** — `mail-checkout` builds a checkout page for email-driven purchases. Is the ticket
  about the payment-provider connection itself (Stripe/Paddle account setup, `web-payments`), or the
  Adapty-Mail-specific checkout flow/page built on top of it (here)?
- **`subscribers-and-profiles`** — `mail-segments`/`mail-profiles` use the same profile data as
  `subscribers-and-profiles`. Is the ticket about profile data generally (`subscribers-and-profiles`), or
  about how Adapty Mail selects/targets recipients from it (here)?
- **`server-side-api`** — `mail-send-data-via-api` is Adapty Mail's own dedicated API surface
  (`api-mail.adapty.io`), separate from the general `server-side-api` zone's Profile/Purchase endpoints
  on the main Adapty API. Distinguish by which base URL/spec is involved. Note where each half lives:
  the *guide* (`mail-send-data-via-api`) is this zone's, while the endpoint and field reference is the
  `adapty-mail-api.yaml` spec, zoned to **`other-apis`** — so an endpoint or field change is an edit
  there, not here.

## Ticket language

One article per feature, so the roster's own titles already answer "where is segments/analytics/brand".
Rows below are only the cross-cutting concerns — ordering constraints, where data comes from, and the
boundaries that get mis-filed. Corpus-wide synonyms (Adapty Mail, email campaigns, the `mail-` prefix)
live in `aliases.md` and are deliberately not repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "everything is configured but nothing is sending", "Enable button is greyed out", "campaign stuck in draft" | `mail-get-started` step 6 (**"Start sending"** since the 2026-08-14 restructure) — the setup order is load-bearing and this is the classic failure. **Sending comes last, on both paths**: the Adapty integration toggle on Settings > Project is disabled until at least one flow exists ("Set up at least one flow before enabling Adapty integration"), and on the API path, an event that arrives before its flow exists starts no sequence. The profile enters on its next qualifying event instead: a subscription event or, for Never purchased, a profile update (corrected 2026-11-27; "profiles posted before setup never receive anything" has been false since 2026-11-24). The product itself branches here — the onboarding checklist ends in either "Enable sending" (links to Settings) or "Start sending" (deep-links our `mail-send-data-via-api`) depending on whether the project has the Adapty integration available, so the docs must keep both branches. A campaign is a separate blocker — it has no publish action and stays `draft` until attached to a flow (`mail-create-campaign`). |
| "our app doesn't collect emails", "no login in the app", "not enough recipients to launch", "how do I connect Adapty to Mail" | `mail-collect-emails` — **retitled "Connect Adapty to Adapty Mail" on 2026-08-14 and now the Adapty *integration* page**, not just an email-collection guide. Filename kept for SEO per the CLAUDE.md convention, so the slug still reads `mail-collect-emails`. It absorbed `mail-get-started`'s SDK-setup and enable-sending sections, and is the whole Adapty path end to end: observer mode, identify, `updateProfile`, then enable the integration. Two values, in order: a stable `customer_user_id` first (there's no profile to attach an email to otherwise), then `email` via `updateProfile`. Anonymous profiles and profiles with no email are excluded from delivery *and* from campaign analytics. The 30–50% coverage target is a launch gate, not 100%. |
| "which payment provider does Mail support", "can we use Paddle / PayPal" | `mail-checkout`. **Stripe only for the generated checkout** — the Stripe account and Stripe products lookups are the only payment-provider calls in Adapty Mail's code, which never mentions Paddle or PayPal (2026-08-14). Any other provider works only via **Use your own hosted paywall**, where payment happens entirely on the customer's side and Adapty Mail just redirects with substituted placeholders. Corrected 2026-08-14: `adapty-mail` and `mail-get-started` both listed "Stripe, Paddle, or PayPal" flatly, which pointed readers down the AI-generated path with a provider it can't use. |
| "checkout link errors out", "user not identified at checkout", "purchase not attributed to the email" | `mail-checkout`. Three distinct causes: the web paywall was never **published**; `Adapty.identify()` wasn't called before the email was sent; or the manual URL is missing the identity placeholder. Corrected 2026-08-14 — this row named a **`cid` parameter, which exists nowhere in Adapty Mail's code**; see the CTA-placeholder bullet in Sources of truth for the real list. The attribution mechanism itself (last-click on `scheduled_email_id`, back-filled only onto purchases with no existing attribution that post-date the click) is documented in `mail-analytics` — personalization placeholders are a separate mechanism from attribution. |
| "launch the campaign", "schedule the sequence", "change who gets it and when" | Split by which half of the pair it is. Content (copy, images, delays, email count) is `mail-create-campaign`; audience + going live is a **flow** — `mail-create-flow` for the mechanics, `mail-flows` for the concepts — and what starts and stops the sequence is the flow's **purpose**. Nearly every "campaign doesn't send" ticket is really a flow or purpose ticket. Emails, languages, delays and **Email Destination** are editable only while the campaign is a draft; to change or translate a live or inactive campaign, duplicate it, edit the copy and add the copy to the flow (`mail-localization`, `mail-create-campaign`, `mail-flows`, 2026-12-13; `mail-localization` used to say a live campaign could gain a translation). |
| "wrong sequence went out", "the broad audience swallowed my targeted one", "All Users row rejected on save" | `mail-flows` priority: the flows of one purpose are tried in priority order, the first segment that includes the profile wins, and later flows are never evaluated for that profile. A flow for **All Users** shows **Last** in the **Priority** column and always stays last. Which purpose gets the profile in the first place is the **Purposes** order (see the eligibility bullet in Sources of truth). |
| "which trigger fires for a cancelled/failed/lapsed/refunded subscription", "add a custom trigger", "start emails on our own app event" | `mail-purposes` owns the rules; `mail-flows` keeps what each standard purpose is for. Nothing has been hard-coded since 2026-11-24: each purpose's **Entry rule** (events plus an optional condition) decides what starts it, and a project can edit every standard purpose except Double opt-in, reorder the marketing ones and add its own. A new project has only **Double opt-in** and adds the others from templates, so the defaults below describe the standard purposes of older projects and the matching templates (`mail-purposes`, 2026-12-13). Since 2026-11-27 the rules also take the project's own custom events, sent through the public API. Defaults that surprise people: trial users are **not** in Never purchased — starting a trial counts as an active subscription — and neither is anyone with a one-time purchase; Renewal cancelled and Expired each cover both paid and trial audiences, split via segment filters; Refunded starts on a subscription refund only; and a standard marketing sequence ends when the profile makes a one-time purchase or leaves the state it entered on, so a Billing issue sequence stops when the subscription expires, and Expired starts on the same event. |
| "change the targeting on a running flow", "can't edit the segment filters", "combine two conditions with OR" | `mail-segments`. Filters lock as soon as the segment is Live (name and description stay editable) — to retarget, create a new segment and replace the flow (a flow's segment can't change). Filters are AND-only, one filter per field, and there's no audience-size preview. |
| "emails going to spam", "why can we only send 100 a day", "delivery is trickling out over a week" | `mail-sending-domain` explains DNS verification, mailbox warm-up, and the daily limits for each mailbox provider group. Open rates and sending volume can affect a group's tier. The article owns the rates and limits (Mail service behavior, checked 2026-12-08). The 100-a-day start and the hourly and daily caps apply to each mailbox provider group, and when at least three times as much email is due as the domains can send that day, the campaign is cancelled for that recipient at once (`mail-suppression`, `mail-domain-health`, 2026-12-13). |
| "keep transactional emails on their own domain", "one flow should send from a separate domain", "why does this domain never send our flow" | `mail-sending-domain`, *Dedicate domains to a campaign type, purpose, or flow*: sending routes. A domain with routes sends only its routes' emails while a domain without routes runs; the most specific route (flow, then purpose, then campaign type) wins. |
| "a sending domain appeared that we didn't add", "who created mail2" | `mail-sending-domain`, *Domains that Adapty Mail adds on its own*: the daily capacity domain under a delegated zone. Its sender name defaults to the project name and it has no reply-to address. |
| "domain verification stuck", "we want to send from a subdomain", "which DNS records do we add?" | `mail-sending-domain` owns both setup paths. Check whether the customer uses Adapty Mail’s name servers or manages each record. To use Adapty Mail’s name servers, the customer adds four NS records for an unused subdomain at their DNS provider. A self-managed sending domain needs its own records, including the exact DMARC policy. **Check now** restarts a delegation check that timed out. |
| "this specific person stopped getting emails", "take someone off the suppression list", "GDPR erasure request" | `mail-suppression`. Two mechanisms that read alike and aren't: **suppression** excludes the profile from all future sends in the project (unsubscribe, bounce, complaint, reject, throttle), while a purpose's **Exit rule** (shown as **Stop condition met**, whatever the reason) only ends the current sequence — converting is one default reason, not the only one — and the profile stays eligible for other campaigns. Any bounce suppresses immediately, including a full mailbox; there's no soft/hard split and no retry. **Unsuppressing** still has no UI and is a support request. **Erasure no longer is** — corrected 2026-08-14: `POST /api/v1/profile/delete/` erases PII and cancels scheduled emails, resolving the profile by any of `external_profile_id` / `customer_user_id` / `email`, and it's final (a later save with the same identifiers won't resurrect the profile). If the ticket is about retries or a 404 on a second call, the answer is the identifier used, not a bug — see the `profile/delete/` idempotency bullet in Sources of truth. The one manual dashboard action is per-profile **Unsubscribe** on `mail-profiles`. |
| "open rate is impossibly high", "bounce numbers don't break down", "range too wide warning" | `mail-analytics`. Adapty Mail counts an open when the tracking pixel loads, and Apple Mail Privacy Protection pre-fetches the pixel on iOS 15+ — clicks and revenue are the trustworthy signals. Bounces collapse hard and soft into one count. Counts are eventually consistent, not streaming. **Opened** and **Clicked** count distinct emails, so a repeat open or click of one email doesn't add, and the Analytics, A/B Tests and Flows views all use the project's rates (`mail-analytics`, 2026-12-13). |
| "attributed revenue doesn't match LTV", "which email drove the purchase" | `mail-profiles` for the per-customer view and the definition split (attributed revenue = purchases after engaging with a campaign; LTV = all revenue from all sources), `mail-analytics` for the aggregate view and the attribution rule. A renewal is credited to the email of the earlier payment for the same subscription and product, and stays unattributed when that payment has none (`mail-analytics` step 4, 2026-12-13; the step used to say a renewal is never credited). |
| "how do I test this before launch", "send myself a test email", "sandbox is greyed out", "I paid but nothing shows in the app" | `mail-testing`. Two paths that prove different things, and conflating them is the whole failure mode: the **live chain** (fresh address, shortened delay, real card, then refund) is the only one that exercises the automation, while **Send test email** is a standalone send that proves the email renders and the checkout takes payment and nothing else. Three constraints that surprise people: the test goes to the **logged-in account's address** unless a profile is picked in the modal, **Sandbox is unavailable for a manual-URL paywall** (it routes through the FF `/preview/` page, which needs a funnel with sandbox products), and the 1-minute minimum delay applies only to **AI-generated plans** — the manual save path has no delay validator. Journey chip semantics live here too: **Delivered** replaces **Sent** rather than following it. |
| "we have no Adapty SDK", "import our existing subscriber base", "which `event_type` maps to which flow" | `mail-send-data-via-api` — the guide, plus the table that maps each `event_type` to a purpose. Two constraints, corrected 2026-11-27: a profile sent **before** its flow exists enters later, on its next qualifying event, not never; and with the standard purposes a profile alone only reaches Never purchased among the marketing purposes — the others enter on transaction events, while a custom purpose can enter on profile events or custom events. The endpoint/field reference is not here: the `api-mail.adapty.io` spec is owned by `other-apis`, and its public surface is the four secret-key routes under `profile/`: `save/`, `delete/`, `transaction-event/save/` and, since 2026-11-27, `custom-event/save/`. |
| "copy is off-brand", "tone is wrong", "replace the App Store URL the AI used" | `mail-brand` is where all generated copy, tone, and visuals come from — one brand per project, one source per type, and **no per-source removal**, so replacing a source means deleting the brand and re-onboarding. Edits are blocked while a source is processing. Tone is locked to a campaign at generation time, so retoning means a new campaign (`mail-create-campaign`). |
| "new users get nothing", "confirmation email", "verify your email", "EU / GDPR consent", "Transactional tab", "Profile created flow" | `mail-double-opt-in`. One per-project switch on Settings > Project; enabling it writes a Transactional campaign named **Double opt-in** with AI (needs a web paywall, else the generic *"Failed to update double opt-in"* toast) and launches a flow of the read-only **Double opt-in** purpose (entry event **Profile created**). Two fixed emails (1 min, then 72 h), marketing held for profiles **created after** switch-on only, confirmation recorded once and never re-asked. The silent failure is a Double opt-in purpose left without a flow while the setting is on — new profiles then receive nothing; the dashboard shows a banner for it. Not implemented despite the internal design spec: per-country opt-in/opt-out, a `marketing_consent` field — don't document them. |
| "test two subject lines", "compare two versions of the sequence" | Two different features. Subject lines need nothing: each generated email already ships three variants and the best performer continues automatically (`mail-create-campaign`). Comparing whole sequences is `mail-ab-testing` — each variation is a full campaign, routing is weighted-random per event (not sticky per user), and a test launches from the **A/B Tests** page or on a flow, and finishes from the row menu on **Flows**, the flow's edit page, or the **A/B Tests** page. |
| "Generate button is greyed out", "can't generate emails", "nothing happens when I click Generate" | `mail-get-started` steps 2 and 4. Two independent gates, and the tooltip names which: brand and company address. The company address (Settings > **Company**) was undocumented anywhere until 2026-08-27 and is the one people never guess. Paywall generation is a *different* gate — brand, Stripe account, Stripe products — so "generation is blocked" always needs a which. |
| "we don't use Stripe", "can we generate a paywall with Paddle", "no payable Stripe products" | `mail-get-started` step 5 / `mail-checkout`. **Generate with AI is Stripe-only** and blocks with a named panel: no account, or no products carrying prices. Any other provider means **Use your own hosted paywall**, where payment happens entirely on the customer's side. Do not soften this into "Stripe, Paddle, or PayPal" — that error has shipped twice. |

## Gaps and misses

The 2026-08-27 pass left several questions open. All turn on backend behaviour, and Adapty Mail's
backend code was not available to that pass — confirm with the Mail team. Each names the mechanism
already checked, so the next agent does not redo the dashboard half. A sixth — whether a landing page can start a
brand — **was settled** on 2026-08-27 via the live spec; the answer moved to Sources of truth, and the
lesson generalises: the Mail service's live schema answers schema and enum questions the dashboard
cannot. Try it before recording a backend question as unanswerable.

- **Settled 2026-12-11 (backend code): a profile's email is write-once.** The save path excludes `email` when
  it updates an existing profile, so a later address is ignored; `mail-collect-emails` already says so
  ("Emails go to the first address you pass"), and `mail-apple-private-relay` repeats it for relay
  addresses. The original question follows for the record.
- **Can a profile's email be updated?** This brief says write-once (2026-08-14), but
  `adapty-mail-api.yaml`'s `saveProfile` says "Sending the same `external_profile_id` again **updates**
  the existing profile" with no carve-out for `email`, and `mail-collect-emails` tells apps to call
  `updateProfile` with the `email` attribute. Checked in the dashboard: the only change it can make to a
  recipient profile is suppression — no email edit or clear exists in the dashboard, which corroborates
  write-once without proving it. If write-once holds, `mail-collect-emails` needs a warning that a
  corrected address is silently ignored. The claim was deliberately kept out of `mail-get-started`
  pending an answer.
- **Can an email CTA deep-link into the app instead of a web page?** Checked in the dashboard: the manual
  URL field has no client-side validation, no URL- or scheme-related errors exist, and nothing mentions
  deep links, universal links or app links. The deciding logic is the backend's CTA URL building plus
  the send-time rewrite through the link subdomain of the sending domain.
- **Do imported historical transaction events classify a profile's purchase state**, or do only events
  arriving live enter purposes? Decides whether a one-time subscriber import can reach any purpose
  beyond Never purchased.
- **Do erased profiles stay in campaign analytics?** The tombstone surviving deletion hints yes, but
  that is inference from the delete-idempotency bullet, not a finding.
- **Campaign type is a dashboard analytics filter** (settled 2026-12-13; the 2026-09-03 check found
  it in the backend only). `mail-analytics` lists **Campaign type** (marketing or transactional), and
  `mail-double-opt-in` now tells readers to add a **Campaign type** filter and select marketing to
  leave out the transactional **Double opt-in** campaign, instead of the old group-by-**Campaigns**
  workaround.
- **Unverified, deliberately left out of `mail-double-opt-in`**: whether a purchase made on the offer page
  reached from the confirmation click is attributed to the confirmation email. The confirmation click is
  not counted as a content click (so no click-attribution record), but the redirect URL may carry
  `scheduled_email_id` into the checkout; nobody followed that path to the purchase side.

- **Unconfirmed on 2026-12-11: Apple's console for email sources.** `mail-apple-private-relay` gives the
  labels (**Configure** under **Sign in with Apple for Email Communication**, **Email Sources**, the add
  button, **Next**, **Register**) and the SPF check result only from Apple's help page on the private
  email relay service, and the statement that Sign in with Apple offers **Hide My Email** only on an Apple
  Account's first sign-in to an app from general knowledge of Sign in with Apple. On 2026-12-12 a live
  Apple Developer account confirmed the **Configure Sign in with Apple for Email Communication** page,
  the **Email Sources** list with its add button (+), and a per-domain **SPF** status (the article's
  screenshot); the add dialog (**Next**, **Register**) and the first-sign-in rule remain unconfirmed.
