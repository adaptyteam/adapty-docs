---
zone: web-payments
sources: []
reviewed_shape:
reviewed_at:
---

<!-- Stub: every section below is unwritten. Blank means nobody has recorded the
     rule yet — never that the zone has no rule, and never that the topic is
     undocumented. Fall back to docs-map.jsonl and the articles, and say which
     section was blank so it gets filled once. -->

## What this is

Connecting web-based payment providers — Stripe, Paddle, and generic "other stores" — as a purchase
channel alongside or instead of App Store/Google Play billing, so a purchase made on a website can grant
access in the mobile app and be tracked in the same dashboard as store purchases. Covers the umbrella
"Web" article and the initial account/connection setup for each provider. Audience is developers setting
up a non-store purchase channel.

Since 2026-12-30 the zone also owns `funnelfox-billing`: App2Web through the checkout page that Adapty hosts at
`https://<app ID>.paywall.adapty.io/`, sold through FunnelFox Billing. It covers the App settings connection
(email code, live organization, its sandbox twin), the product links (**Connect existing product**, **Create in
FunnelFox Billing**), the button in a flow or custom paywall, the switch from a FunnelFox web paywall, sandbox tests,
the **Checkout** card (link back to the app, template on Primer), the cancellation page at `/manage`, and a pointer
to the wallets article. `app2web-apple-pay-google-pay` (added 2026-12-30) owns the Apple Pay and Google Pay setup for
both the Adapty checkout and FunnelFox web paywalls; the two checkout guides only link to it. Its title calls the page
the **Adapty checkout** (decided 2026-12-30); the dashboard label is
**Checkout link** on the **FunnelFox Billing** tab. The dashboard's
**Read docs** links of App settings > FunnelFox Billing and of the product's Product ID / Price ID hints point to
the slug `funnelfox-billing` (dashboard code, 2026-12-30): keep the slug.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Products > Products | released | `product` | custom-store, funnelfox, funnelfox-billing, paddle | getting-started, products-and-offers, sdk-errors-events, server-side-api | 5 |
| App settings > General | released | `general` | custom-store, funnelfox, funnelfox-billing | ab-tests, ads-manager, agent-tooling, analytics (+12) | 11 |
| Products > Products > {product} | released | `product` | custom-store, stripe | access-levels, products-and-offers, server-side-api | 15 |
| App settings > Paddle | released | `paddle` | paddle | — | 3 |
| App settings > Stripe | released | `stripe` | stripe | getting-started | 1 |
| Flow & Paywall Builder > Interactions tab | builder | — | funnelfox-billing | flow-design, flow-logic, getting-started, paywalls-legacy (+1) | 0 |
| Integrations | released | `attribution-integration` | custom-store | getting-started, integrations | 1 |
| Profiles & Segments > Profiles | released | `profiles-crm` | funnelfox | access-levels, adapty-mail, apple-platform, getting-started (+7) | 10 |

The dashboard links into this zone's articles 6 times.
Anchors the dashboard links to. Keep them when you rename a heading: `stripe#profile-creation-behavior`.
<!-- /mill:auto -->

## Sources of truth

- **FunnelFox Billing checkout (`funnelfox-billing`)**, all read 2026-12-30: dashboard code for every label of
  App settings > FunnelFox Billing and of the product's **FunnelFox Billing** tab (the page is behind a launch
  flag, so the public dashboard map has none of these labels); backend code for the connection, the webhook
  slots, the product listing and creation, the webhook intake (what is recorded, refunds, profile), and the
  checkout's reads; the checkout page and its worker (private) for the link parameters, the messages the
  checkout shows, and the Apple Pay files. The link parameters on the app side come from the public SDKs:
  AdaptySDK-iOS `Sources/WebPaywall/Adapty+WebPaywall.swift` and AdaptySDK-Android
  `adapty/src/main/java/com/adapty/internal/utils/WebPaywallUrlCreator.kt`.
- Onboarding to FunnelFox Billing is a product statement, not code. Decision of 2026-12-30 (later the same day):
  don't send readers to the FunnelFox team and don't dwell on live organizations without a sandbox twin. A new
  account gets an invitation email from FunnelFox Billing, and the reader sets up the payment provider there.
- Wallet setup (`app2web-apple-pay-google-pay`), read 2026-12-30: which wallets the checkout mounts per provider
  comes from the checkout code (Stripe's card form with wallets, Primer's SDK checkout, Adyen's Apple Pay and Google
  Pay when the account offers them). The provider steps come from public guides: FunnelFox
  (`funnelfox.com/docs/integrations/payments`, `funnelfox.com/docs/billing/integration-billing-funnelfox`), Stripe,
  Adyen, Primer. The FunnelFox web paywall Google Pay lines (Stripe and Solidgate need no setup, Paddle turns it on in
  the checkout element) are FunnelFox's docs for full FunnelFox, not checked in the web paywall editor.

## What we document, what we don't

- `funnelfox-billing` leaves out on purpose (product decision, 2026-12-30): MCP support for the FunnelFox Billing
  product links, and account roles (canon). The Developer CLI is in: a tip in step 2 names `stores catalog`,
  `products push --store funnelfox-billing` and `stores funnelfox-billing set`, and links `developer-cli-stores`
  (added 2026-12-30, with the CLI release that adds these commands). The templates, the return-to-app button and the
  cancellation page were on this list until product asked to document them, later on 2026-12-30.
- `funnelfox-billing` doesn't list the payment processors that FunnelFox Billing supports (product decision,
  2026-12-30).

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| custom-store | — | dev | 1 | tutorial |
| funnelfox | — | dev | 13 | tutorial |
| funnelfox-billing | how-to | dev | 13 | tutorial |
| paddle | — | dev | 13 | tutorial |
| payment-integrations | entry | dev | 4 | tutorial |
| stripe | — | dev | 25 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **A change to the FunnelFox Billing checkout or connection (added 2026-12-30)** reaches beyond
  `funnelfox-billing`: `payment-integrations` (App2Web bullet list), `web-paywall` (the *Choose a checkout* table and
  the shared sections), `web-paywall-configuration` (one-product pointers), `report-app2web-purchases` (button
  pointer), the seven SDK `*-web-paywall` articles (the paywall-only call refused by the checkout; the iOS return
  line), `funnelfox` (intro pointer, step 2 menu path), `create-product` (push step
  10, the FunnelFox Billing fields and the warning, step 7), `store-sync` (*Stripe, Paddle, FunnelFox Billing, and
  custom stores*), `how-profiles-work` (transactions without profiles), `how-adapty-analytics-works` (fee and tax
  sources), `test-devices` (sandbox checkout purchases), and `event-flows` (partial refunds and access).
- **A change to Apple Pay or Google Pay on a web checkout (added 2026-12-30)** lands in
  `app2web-apple-pay-google-pay`. Its pointers sit in `funnelfox-billing` (intro, *Offer Apple Pay and Google Pay*,
  *Change or disconnect the organizations*), `web-paywall-configuration` (Before you start, step 2), `web-paywall`
  (the sentence after the *Choose a checkout* table), and `payment-integrations` (App2Web bullet).

## Boundaries

- **`paywalls-legacy` (`web-paywall`, `web-paywall-configuration`)** — since the restructure of 2026-12-30,
  `web-paywall` is the App2Web overview: the comparison of the Adapty checkout, FunnelFox web paywalls and an own
  checkout, the store rules, and the mechanics all three share (*Open the checkout from your app*, Apple's notice in
  a flow, *Unlock access after the payment*, *Target users in the allowed regions*). Setup is split by checkout, not
  by flow vs custom paywall: `funnelfox-billing` (Adapty checkout) and `web-paywall-configuration` (FunnelFox web
  paywalls, with the cancellation funnel and its test) each carry their own button steps and link the shared
  sections. `report-app2web-purchases` borrows the Adapty checkout's button steps.
- **`apple-platform` / `google-platform`** — distinguished by which channel actually sells the product:
  store billing (App Store/Play) is those zones; a payment provider on a website is here.
- **`products-and-offers`** — is the ticket about connecting/configuring the payment provider account
  itself (here), or about creating the actual product/price record that gets sold through it
  (`create-product`)? The provider connection is here; the product record is `products-and-offers`.
- **`adapty-mail`** — `mail-checkout` also builds a web checkout page. Is the ticket about the payment
  provider's account/connection itself (here) or about the Adapty-Mail-specific checkout flow built on
  top of it for email-driven purchases (`adapty-mail`)?
- **`server-side-api`** — `sync-subscribers-from-web` / `sync-purchases-from-custom-stores` are the API
  mechanics for getting server-recorded web purchases into Adapty. If the ticket is about that
  endpoint/spec, it's `server-side-api`; if it's about setting up the provider account/dashboard
  connection, it's here.

## Ticket language

Four articles only, so most of the work here is *disambiguation*: "web purchases" is a phrase four
different zones can claim. Corpus-wide synonyms (profile ↔ `customer_user_id`, access level ↔
entitlement) live in `aliases.md` and are not repeated.

| How a ticket says it | Where it actually lives |
|---|---|
| "web purchase doesn't unlock the app", "web2app access not granted", "bought on the site, no premium in the app" | `stripe` / `paddle`, but establish which half broke first. Adapty can only link a web purchase to a profile by an ID passed *at checkout time* — Stripe `metadata`, Paddle `custom_data`, both keyed `customer_user_id` — and the app must then call `.activate()`/`.identify()` with that same value. A missing ID on either side produces this symptom. **Third origin, added 2026-09-11: `funnelfox`.** There the reader passes nothing at checkout — FunnelFox sets the ID itself, the buyer's checkout email by default — so the break is always on the app side. A hosted Paddle checkout URL can't carry `custom_data`: use an API transaction with `custom_data`, Paddle.js `customData`, or the email option (`paddle`, 2026-12-13). A Paddle destination created before December 7, 2026 must include `transaction.completed`. |
| "installed the app from the funnel link but the user isn't Pro", "FunnelFox purchase didn't grant access", "Custom entitlement" | `funnelfox`. Two distinct causes, both seen in support. (1) The install link carries no identity, so the app must call `.identify()` with the ID FunnelFox used — signing in with the checkout email is what makes it work, and a deferred deep link is what avoids the sign-in. (2) Access level resolution is two-level: the integration settings carry a default, and a checkout element's **Custom entitlement** overrides it for purchases through that element (confirmed by product 2026-09-16). A funnel can hold several checkout elements (Wallet button, accordion checkout), each with its own field; an empty one falls back to the default. Republish the funnel after changing either. |
| "FunnelFox revenue shows the wrong duration", "web purchase is uncategorized in analytics" | `funnelfox`. Unlike `stripe` / `paddle`, a matching Adapty product is **not** required for the purchase to be recorded — FunnelFox reports it over the Server-side API regardless. Without one Adapty has no subscription duration, so analytics can misreport the duration or leave the purchase uncategorized. Recommendation, not a prerequisite (product, 2026-09-16). |
| "which IDs for a FunnelFox Billing product", "funnel buyers get `premium` instead of the tier", "only one price of the product unlocks" | `funnelfox` (*2. Create an Adapty product for each price ID*) and `create-product` (steps 6–7). **For an app connected through App settings (the checkout), 2026-12-30:** the IDs are FunnelFox Billing idents (feature and price), picked from the live organization or created from Adapty (`funnelfox-billing`, step 2); purchases that come through the direct connection and match no Adapty product are dropped, not granted `premium` (backend code, 2026-12-30). For the built-in **FunnelFox Billing** store, Adapty matches both **Product ID** and **Price ID**. Each Adapty product can have one link per store, so each price needs its own product. An unmatched subscription grants `premium`. An unmatched one-time purchase grants no access level. Test each price and check both IDs, then the access level and **Product** row or the credit balance (backend and dashboard code, 2026-12-25). |
| "price ID is `unknown`", "our custom store `billing` disappeared", "webhooks/app code stopped matching store `billing`" | `funnelfox` (*Troubleshooting*). The migration moved products from `billing` and `funnelfox-billing` to the built-in store and removed those custom stores. It could select only one price per product, sometimes the price with the most purchases. Check all prices before you add links. Earlier records can retain `unknown` as the price ID or `billing` as the store. New purchases use the actual price ID and `funnelfox-billing` (backend code and tests, 2026-12-25). |
| "FunnelFox proceeds look wrong", "which fee does Adapty deduct for FunnelFox Billing", "proceeds of old FunnelFox purchases changed" | Not `funnelfox`, which doesn't cover fees: `how-adapty-analytics-works#stripe-paddle-and-custom-stores`. FunnelFox sends no fee or tax amount, so Adapty deducts the FunnelFox Billing default fee of 4.5%, like Stripe, and no tax. The direct FunnelFox Billing connection (`funnelfox-billing`) differs: each order carries its tax, so Adapty deducts the default fee and that tax (backend code, 2026-12-30; `how-adapty-analytics-works` now lists both sources). Charts recalculate past purchases with a new default; integration events already sent keep their proceeds. A backend can send the actual fee, the tax, or both through Set transaction (**server-side-api**). Contract of a backend change in progress, 2026-12-25: before it, the default was the custom store's 30% / 15%. |
| "do we also need the Adapty–Stripe integration", "double-counted web revenue with FunnelFox" | `funnelfox`. In a Stripe/Paddle → FunnelFox → Adapty chain the processor does **not** need its own Adapty connection. Connect it only when the customer also sells through that processor outside their funnels; Adapty deduplicates transactions arriving from both sources (product, 2026-09-16). |
| "purchase went through but there's no revenue/event in Adapty" | `stripe` / `paddle` — the product must exist in Adapty carrying the provider's `product_id` **and** `price_id` (Stripe `prod_…`/`price_…`, Paddle `pro_…`/`pri_…`). Adapty emits transaction events only for transactions tied to a registered product; skipping this is the single most common setup miss in both articles. |
| "we can't touch the checkout code", "match users by email instead", "purchase is anonymous" | Profile-creation behavior, configured per provider in App Settings. Stripe falls back to the Customer `email` or the Session `client_reference_id`; Paddle to the Customer `email` or the `ctm-…` Customer ID. Both can also be told not to create profiles. A transaction matching none of them stays anonymous: it shows in Analytics but is absent from LTV, cohorts, conversions, and the Event Feed. |
| "duplicate transaction", "a test purchase granted production access", "wrong environment in the API response" | `stripe` — `store_transaction_id` / `store_original_transaction_id` collide because Stripe invoice IDs can repeat across Test and Live. The fix is Stripe-side: an environment-specific invoice prefix, or customer-level invoice numbering. |
| "one-time purchase not tracked", "Payment Link purchase missing" | `stripe` — non-subscription Checkout purchases are recorded only when Stripe issues an invoice, and by default it doesn't. `payment_intent.succeeded` alone is not enough; invoice creation has to be enabled on the session. |
| "tiered pricing", "usage-based / metered billing", "customer chooses the price" | `stripe` — explicitly unsupported. Only flat-rate and package pricing behave enough like a store product. |
| "refund didn't cancel the subscription" | `paddle` — a Paddle refund affects only the refunded transaction; the subscription stays active until explicitly cancelled. Refund coverage also differs by processor: Paddle full **and** partial, Stripe full only. |
| "our numbers don't match the processor's dashboard" | `paddle` — Adapty's amounts include tax and Paddle fees, Paddle reports them net, so Adapty always reads higher. Not a sync bug. For Stripe: a free trial's country comes from the billing address, then the payment method, then the currency, so per-country trial-to-paid conversion can exceed 100%; one Adapty app takes one production and one sandbox Stripe key (`stripe` limitations, 2026-12-13). |
| "paid trial", "charge $0.99 for the trial then $9.99/month" | `paddle` — requires *two* Adapty products: a non-subscription one for the trial charge and a subscription one carrying the free-trial price. Paddle sends both prices in one transaction; Adapty splits it into a non-subscription purchase plus a trial-started event. |
| "billing issue", "dunning", "grace period", "stuck in `past_due`" | Split by processor. `paddle` documents the 30-day default grace period and that sandbox has no Retain, so `past_due` never resolves there. `stripe` states Stripe grace periods are *not* supported — access is revoked as soon as the billing issue event fires. |
| "Amazon Appstore", "Huawei AppGallery", "our own store", "direct sales" | `custom-store`. Defined by absence: Adapty neither validates nor processes the purchase, so the article names no specific store. Note `payment-integrations` (the "Web" entry page) lists Stripe, Paddle, and — since 2026-09-11 — FunnelFox; custom stores are still not reachable from it. Since 2026-12-13 `custom-store` uses the current labels (**+** > **Add a custom store**, **Manage custom stores**, **Create custom store**), says proceeds use the standard store commission (70%, then 85% after 364 days) because the server-side API takes no proceeds, and that Singular gets only App Store and Google Play events, so a custom store event shows **Sending failed** for Singular. |
| "web events aren't reaching Amplitude/AppsFlyer/our webhook" | `paddle` and `custom-store` both carry the same prerequisite: the user must have logged into the app with their App Store/Google Play account at least once before their events work with integrations. `stripe` does not state this. |
| "which paywall converted the web purchase", "attribute web revenue to an A/B test" | `stripe` / `paddle` — pass `variation_id` next to the user ID (Stripe reads it only from Subscription and Checkout Session metadata). Building or serving that web paywall is elsewhere: `sdk-flows-display` for a web paywall launched from the SDK, `other-apis` (Web API) for fetching a paywall and recording its view from your own web app, `paywalls-legacy` for the remote-config paywall such a page renders. |
| "Stripe PaymentSheet", "pay by card inside the app", "Stripe in the paywall" | `ios-stripe-payment-sheet`, `android-stripe-payment-sheet`, `react-native-stripe-payment-sheet`, `flutter-stripe-payment-sheet` (in `sdk-flows-display`, family `stripe-payment-sheet`). The Stripe side here still applies: the app's backend must create a **Subscription** (or an invoice) for the sheet to pay. A PaymentIntent created on its own is never recorded: without an invoice or a Checkout Session the event gets no transaction type and no product, and is dropped (backend code, 2026-11-18). `customer_user_id` and `variation_id` are read from the event object's metadata, then the invoice's `subscription_details`; Customer metadata is never read (same source). Verified end to end 2026-11-19: access within ~3 s, purchase event carries `flow_id`, `flow_variation_id`, `developer_id`. |
| "sync web purchases", "report the transaction from our backend", "import purchase history" | Not this zone — `server-side-api`. web-payments stops at the account/dashboard connection. `custom-store` is the one roster article that *depends* on that API call, and it links out rather than documenting it. |
| "can we sell outside the App Store", "avoid the 30% commission" | Genuinely ambiguous. Connecting the processor is `stripe` / `paddle` (both flag that Apple's external-payment allowance is US-only, so don't promote web subscriptions in-app elsewhere). Sending an in-app user *out* to a web checkout is the web paywall: `sdk-flows-display`. Building an email-driven checkout on top of the same processor is `adapty-mail`. |
| "checkout says This payment link is incomplete", "web checkout opens empty", "checkout link doesn't work in the browser" | `funnelfox-billing` (*Troubleshooting*). The checkout reads three IDs that the Adapty SDK appends (profile, variation, Adapty product) and an optional environment parameter that must be exactly `environment=sandbox` or `environment=production`. A link opened by hand, through an **Open URL** action, or with the paywall-only SDK call has no product (checkout code; iOS and Android SDK, 2026-12-30). |
| "web purchase button does nothing" with the FunnelFox Billing checkout | `funnelfox-billing`, step 2. The SDK opens the checkout only for a product that StoreKit or Play Billing returned, so the Adapty product also needs its App Store and Google Play products; a FunnelFox Billing-only product never reaches the app (backend code and both SDKs, 2026-12-30). |
| "Test purchases are for test devices", "sandbox purchase on the checkout", "test the FunnelFox Billing checkout" | `funnelfox-billing`, step 6, and `test-devices`. A test purchase needs both `environment=sandbox` in the address of the checkout page and a profile that is a test device of the app; without the parameter the purchase is production (backend and checkout code, 2026-12-30). The tester adds `&environment=sandbox` in the browser; the link in the flow or paywall stays production, so nothing is removed before release (decided by product, 2026-12-30). |
| "Apple Pay button doesn't show on the checkout", "Apple Pay domain verification for FunnelFox Billing" | `funnelfox-billing` (*Offer Apple Pay*). Adapty's checkout host serves the provider's domain association file (Primer: its production file; Stripe and Adyen: one file each), so the client only registers `<app ID>.paywall.adapty.io` with the provider, in production, after a provider is selected. Apple Pay can't work in sandbox (checkout worker code, 2026-12-30). |
| "Google Pay on the FunnelFox Billing checkout" | Not stated in `funnelfox-billing` since 2026-12-30. **Open, conflict:** product said production checkouts don't offer it (2026-12-30), but the checkout code mounts Google Pay with Stripe (`showWallets: true` → `googlePay: 'auto'`) and with Adyen when the session lists it (checkout code, 2026-12-30, multi-role review). The sandbox checkout can show it, and PayPal, from the provider's test setup (seen 2026-12-30). |
| "You already have this subscription" on the checkout | `funnelfox-billing` (*Troubleshooting*). FunnelFox Billing refuses a second active purchase of the same feature by one profile, at any price; testers hit it on a repeat purchase (FunnelFox Billing backend, read 2026-12-30). |

## Gaps and misses

- **FunnelFox Billing uses record IDs** (product decision, 2026-12-24, and integration and dashboard code, 2026-12-25). FunnelFox sends its 26-character product and price IDs together in `store_product_id`. The dashboard hints refer to idents, which differ from the IDs the integration sends. If the sender switches to idents, revisit `funnelfox`, `create-product` and the spec. In FunnelFox, copy **Product ID** on the product page. For an active price, click **Edit** in **Prices** and copy `price_id` from the URL. Get product also returns `prices[].id`. After the funnel connects to Adapty, the **Stored in Adapty** tab of a purchase event shows `vendor_product_id` and `base_plan_id` for the product and price. Test and live purchases use the same price record. The **Ident** column shows `price_` plus the price ID for a price created in FunnelFox, and the FunnelFox Billing ident (for example `premium_yearly_59_99`) for a price imported from FunnelFox Billing (FunnelFox code and a local FunnelFox console, 2026-12-25).
- **Open: the release move and the aliases disagree on `funnelfox_billing`** (backend code, 2026-12-24). Set transaction maps `funnelfox_billing` to the built-in store, but the release move handles only the custom stores `billing` and `funnelfox-billing`, and custom store creation still accepts `billing` and `funnelfox_billing` as Store IDs (only built-in values are refused). The spec now tells readers not to use the two values. The move also leaves the analytics store untouched, so charts may keep pre-release history under `billing` until a resync (medium confidence, traced in code, not observed).

- **Still open on `funnelfox`: whether the webhook's "Exclude historical events" setting still drops `subscription_started` for FunnelFox purchases.** FunnelFox delivered profile creation *after* the purchase, so the purchase read as historical; unlike the App Store and Google Play, no SDK guarantees that ordering for a web source (reported February 2026, never confirmed fixed). This is the one that breaks integrations silently, and it is deliberately not in the article.
- **Settled 2026-09-16 by the product owner, and now written into `funnelfox` and the rows above**: the separate-processor-connection question (no, plus dedup), the product-prerequisite question (recommended, not required), and the Custom-entitlement precedence question (the element overrides the integration default). The first of these had a misleading precedent: access that started working after the Stripe integration was added was a coincidence of a since-fixed FunnelFox bug, not evidence that the connection is required.
- **Verified, not a miss:** this zone's "web purchase doesn't unlock the app" row reached the same cause independently of support records — an August 2026 case classified as user error is the identity-match failure the row predicts, on a third payment path the row didn't yet name.

- **2026-10-05: iOS web paywall link-outs are documented for the US storefront only, on purpose.**
  `web-paywall` used to say the App Store allows external payments "only in the USA and Japan" and
  segmented on US + JP. Apple's EU, Japan and Brazil pages (read 2026-10-05) allow link-outs there
  only with a regional entitlement and Apple's disclosure sheet (`ExternalPurchaseCustomLink`), plus
  a 15% commission (10% reduced) on sales within 7 days of the tap; Japan and Brazil also require IAP
  on the same screen. AdaptySDK-iOS `origin/master` `e9faf355` (2026-09-30) opens the URL with
  `UIApplication.open` / `SFSafariViewController` in `Sources/WebPaywall/Adapty+WebPaywall.swift` and
  never calls the disclosure API (`git grep -i ExternalPurchase` over the 15 most recent remote
  branches: no hits). So the article now targets the US and carries an "Other App Store regions"
  section instead. If the SDK adds the sheet, that section and the segment step change together.
  Not checked: the Android sentence "no geographic restriction applies" in the same step, which
  `prepare-your-app-for-store-review` contradicts for Google Play billing.

- **2026-11-19, from an end-to-end PaymentSheet test in Stripe test mode (see `ios-stripe-payment-sheet`):**
  - **Test-mode purchases never reach analytics or flow metrics.** Only Production transactions are exported to the analytics store (backend code, 2026-11-19); the purchase still shows in the Event Feed and on the profile with `environment: Sandbox`. Views do show in flow metrics. Worth a line in `stripe` section 6 "Test your integration", which doesn't say it (checked 2026-11-19 by reading the section).
  - **Open question: what `variation_id` means on a Stripe event.** On SDK purchases from a flow it is documented as the paywall screen's ID (`webhook-event-types-and-fields`); on a Stripe purchase it carried the flow variation ID from the metadata, equal to `flow_variation_id`. Needs a product answer before the event-field articles mention Stripe.
  - **Open question: fee on Stripe subscriptions.** Two test-mode subscription events showed proceeds of exactly price × 0.955 (a flat 4.5%). `stripe` "Net revenue and tax" says the flat 4.5% applies to one-time purchases and subscriptions use the fee Stripe reports. Either test mode reports no fee and the backend falls back, or the article is wrong. Not settled.
  - **The restricted key from step 1 can't write.** Using it to create a product returned Stripe's `Permission denied … product_write` (2026-11-19). A guide that needs a backend writing to Stripe must ask for the standard secret key or the reader's own restricted key.
  - **One-time invoices on Stripe API `2025-03-31.basil` and later** lack `Invoice.payment_intent`, and the backend skips those invoice events (backend code, 2026-11-18; full support tracked as a separate backend task). Subscriptions are unaffected. `stripe` "One-time purchases" doesn't mention the API version (read 2026-11-19).
  - **Not checked:** Stripe Sandboxes (as opposed to test mode). The test used test mode; `stripe` step 1 says Sandboxes aren't supported, and that claim wasn't re-tested.

- **2026-11-30, from porting the PaymentSheet guide to Android, React Native and Flutter (rollout `stripe-payment-sheet`):**
  - **Google Play forbids its billing for physical goods and services.** Its [Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738) says Play billing "must not be used" when payment is primarily for physical goods or physical services, such as gym memberships and tickets for live events (read 2026-11-30). So the iOS "pay another way next to a store product" setup has no Android form.
  - **Stripe Android needs no return URL.** The SDK confirms with its own `stripesdk://payment_return_url/<packageName>` and handles it in an SDK activity (stripe-android v23.26.0 payments-core `DefaultReturnUrl.kt`). flutter_stripe's Android `PaymentSheetManager` never reads `returnURL`, and stripe-react-native's `handleURLCallback` is a no-op on Android. On iOS, flutter_stripe forwards incoming URLs through its own app and scene delegates. stripe-react-native's PaymentSheet reads `returnURL` and ignores `urlScheme`.
  - **Minimum Stripe SDK versions in the ports:** stripe-android 20.46.0 is the first with `PaymentSheet.Builder` (stripe-android CHANGELOG, checked in the v20.46.0 source, not compiled). flutter_stripe 15.0.0 needs Flutter 3.47 or later. The Flutter guide doesn't pin a version, matching iOS.
  - **Device-tested 2026-11-30** (Android 15 emulator, iOS 26.0 simulator, Stripe test mode). Each POST to the guide's `/subscriptions` endpoint carried the flow's `variationId`. Access became active on the first `getProfile` poll, 0.2–0.8 s after PaymentSheet returned. The iOS return URL wasn't exercised, because test cards never redirect.

- **2026-12-30, from writing `funnelfox-billing` (dashboard, backend, checkout and SDK code):**
  - **Closed by decision: how a client reaches the FunnelFox team, and live organizations without a `sndbx_`
    twin.** The article sends readers to FunnelFox Billing's invitation email instead, and leaves the missing twin
    out (product decision, 2026-12-30). Fact kept for support: Connect then leaves test mode **Not connected**, and
    a twin created later is only picked up by connecting again (backend code).
  - **Open: PayPal on production checkouts.** The checkout mounts whatever wallets the provider account offers;
    the sandbox showed PayPal and Google Pay. The article names only cards and Apple Pay.
  - **Open, product bug: the checkout's Adyen form ran in test mode** (checkout code, 2026-12-30), so an app whose
    provider type is Adyen may not take live payments. The article still lists Adyen among the providers whose
    Apple Pay file Adapty serves.
  - **Open: a price shared by several features.** Adapty records the purchase under the feature whose ident sorts
    first, so a price connected under another feature sells and the purchase is dropped (backend code). Not in the
    article.
  - **Open: FunnelFox funnel IDs in an app connected to FunnelFox Billing.** Saving a FunnelFox Billing link in a
    connected app verifies the pair in the live organization by ident, while FunnelFox funnels send their own
    product and price IDs (see the record-IDs entry above). Kept out of the article by product decision.
  - **Price ID changes drop renewals.** A renewal carries the price point of its subscription, and the backend
    drops a transaction whose price no Adapty product has, so changing a product's Price ID or
    removing FunnelFox Billing from it ends the access of existing subscribers while FunnelFox Billing keeps
    charging (backend code, multi-role review 2026-12-30). In the article since then.
  - **Documented: how checkout subscribers cancel.** The checkout serves `/manage?adapty_profile_id=…`, which lists
    the profile's subscriptions (no one-time purchases), cancels one and turns its renewal back on; the profile ID
    alone gives access; `environment=sandbox` is for test devices only; the page asks only the organizations that
    are connected now, and finds subscriptions by the profile ID that bought them, not by customer user ID (checkout
    and backend code, 2026-12-30). The merchant fallback stays in Limitations: turn off renewal in FunnelFox Billing
    by the customer ID, which is the Adapty profile ID.
  - **Dashboard text: the Checkout link hint said to add `?environment=sandbox` to the link** (dashboard strings,
    all locales), which contradicts the decided method. A dashboard change replaces it with the address-bar method
    (2026-12-30, not released yet); retake `funnelfox-billing-connection-connected.webp` from the released page if
    the wording changes in review. The article also guards against it at the copy step.
  - **Corrected: Apple's rules for the EU, Japan and Brazil** (Apple pages read 2026-12-30). What the brief said
    first was wrong: the StoreKit class page still lists the old EU link entitlement with the
    `SKExternalPurchaseCustomLinkRegions` key, but Apple's EU payment options page says those terms were phased out
    on 2026-10-01; the EU now uses the allowed-regions entitlement, no plist key, iOS 26.2 or later. Japan starts at
    iOS 26.2, Brazil at iOS 26.5. On iOS 27.2+ every region calls `showNotice(for:)` with `.outOfApp(destinationURL:)`,
    which throws outside the EU without the URL; `showNotice(type:)` is deprecated there. Before 27.2 the EU calls
    `showNotice(type: .browser)` and Japan and Brazil show the app's own disclosure. All three regions require
    reporting transactions to Apple. `web-paywall` now says so (App Store bullets, per-region segments with **OS** ≥,
    the custom paywall bullet, steps 4–5 of the flow notice). Open: whether `destinationURL` must equal the URL that
    opens; a flow only knows the **Web Paywall URL**.
  - **Wallets, settled in review (2026-12-30):** Stripe needs the checkout domain registered for Google Pay too;
    Stripe shows Apple Pay and Google Pay as tabs of its card form, not as separate buttons; Adyen shows wallets
    without a card in the wallet; "Apple Pay in production only" is proven by code for Primer only. On FunnelFox web
    paywalls, wallets show only when the checkout element turns them on or a **Wallet button** element is added
    (FunnelFox docs); **Show outside Safari** is a checkout element toggle. Open: FastSpring Google Pay in the editor;
    the Primer Dashboard labels in the Apple Pay steps.
  - **Naming (2026-12-30):** the `/manage` page is **the subscriptions page** ("cancellation page" is Adapty Mail's
    unsubscribe page); the setting is **a link back to your app**; the domain is **the checkout domain**. FunnelFox
    Billing shows the profile ID as **External ID** and cancels with **Cancel (disable autorenew)**. A new account
    gets one invitation per organization.
  - **Dashboard anchors (2026-12-30):** the new dashboard links `funnelfox-billing#connect-funnelfox-billing`,
    `#add-funnelfox-billing-to-your-products`, `#unlock-access-after-the-payment`, `#let-subscribers-cancel`,
    `#test-a-purchase-in-sandbox` and `#choose-the-look-of-the-checkout`; the headings carry these custom IDs, so
    renumbering the steps doesn't break them. Keep them. The dashboard also shows the **Manage subscription link**
    (`…/manage?adapty_profile_id=`) next to the **Checkout link**; step 6 tells readers to copy it.
  - **Return to the app** (checkout code, 2026-12-30): with **Link back to your app** set in the **Checkout** card,
    the screens after a payment (succeeded, processing, unknown) and **You already have this subscription** show
    **Back to the app**, a plain link to the saved address; an address the page can't use hides the button. The
    production checkout settings answer is cached up to 60 seconds. The template applies to Primer only;
    `classic` keeps the SDK's own colors and shows no amount on its button.
  - **Connect failures** (backend code, 2026-12-30): **FunnelFox Billing couldn't add Adapty's webhooks** covers
    Billing being unavailable, a new organization that Billing doesn't know yet, and an organization with no free
    spare webhook slot (six of seven). Rate limiting has its own **busy** message. The dashboard text now says to
    try again in 10 minutes and, if it fails again, to free a slot.
  - **Open: Google Pay on the checkout.** The checkout mounts Google Pay with Stripe (wallets in the card form) and
    with Adyen when the session offers it; on Primer, the SDK checkout shows what the Primer account has. This
    replaces the earlier product statement that the checkout has no Google Pay. Not tested on a production checkout.
  - **Open: the Primer Apple Pay file.** The worker serves a bundled Primer file, while the backend accepts an
    uploaded file only for Primer apps (checkout and backend code, 2026-12-30). The wallets article says Adapty
    serves the provider's file, which holds for both.
  - **Refunds through the direct connection:** only a refund of the whole order is recorded; FunnelFox Billing
    turns off renewal on any refund that isn't a soft refund, and Adapty records a full soft refund as a refund
    (backend code; FunnelFox Billing backend and dashboard, read 2026-12-30).

