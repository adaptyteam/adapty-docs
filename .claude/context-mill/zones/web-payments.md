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
FunnelFox Billing**), the checkout link as the web paywall URL, sandbox tests, and Apple Pay. The dashboard's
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
- Who onboards a client (payment provider setup, business verification) is a product statement, not code: the
  FunnelFox team does it with the client (confirmed by product, 2026-12-30). The dashboard's own strings describe
  it as self-service; the article follows the product statement.

## What we document, what we don't

- `funnelfox-billing` leaves out on purpose (product decision, 2026-12-30): checkout templates, a return-to-app
  button on the checkout, a subscription management or cancellation page, Developer CLI and MCP support for the
  FunnelFox Billing product links, and account roles (canon). Don't add them until product says they ship.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| custom-store | — | dev | 1 | tutorial |
| funnelfox | — | dev | 13 | tutorial |
| funnelfox-billing | how-to | dev | 11 | tutorial |
| paddle | — | dev | 13 | tutorial |
| payment-integrations | entry | dev | 4 | tutorial |
| stripe | — | dev | 25 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **A change to the FunnelFox Billing checkout or connection (added 2026-12-30)** reaches beyond
  `funnelfox-billing`: `payment-integrations` (App2Web bullet list), `web-paywall` (intro pointer and the
  one-product-per-custom-paywall line), `funnelfox` (intro pointer, step 2 menu path), `create-product` (push step
  10, the FunnelFox Billing fields and the warning, step 7), `store-sync` (*Stripe, Paddle, FunnelFox Billing, and
  custom stores*), `how-profiles-work` (transactions without profiles), `how-adapty-analytics-works` (fee and tax
  sources), `test-devices` (sandbox checkout purchases), and `event-flows` (partial refunds and access).

## Boundaries

- **`paywalls-legacy` (`web-paywall`, `web-paywall-configuration`)** — App2Web with a web paywall that the client
  builds in the FunnelFox editor and a provider connected there is `web-paywall`; App2Web through the checkout that
  Adapty hosts, sold through FunnelFox Billing, is `funnelfox-billing`. Both share the button, unlock and region
  steps, which live in `web-paywall` (steps 2–4); `funnelfox-billing` links them and states only what differs.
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
| "Test purchases are for test devices", "sandbox purchase on the checkout", "test the FunnelFox Billing checkout" | `funnelfox-billing`, step 4, and `test-devices`. A test purchase needs both `?environment=sandbox` in the checkout link and a profile that is a test device of the app; without the parameter the purchase is production (backend and checkout code, 2026-12-30). |
| "Apple Pay button doesn't show on the checkout", "Apple Pay domain verification for FunnelFox Billing" | `funnelfox-billing` (*Offer Apple Pay*). Adapty's checkout host serves the provider's domain association file (Primer: its production file; Stripe and Adyen: one file each), so the client only registers `<app ID>.paywall.adapty.io` with the provider, in production, after a provider is selected. Apple Pay can't work in sandbox (checkout worker code, 2026-12-30). |
| "Google Pay on the FunnelFox Billing checkout" | `funnelfox-billing` (*Limitations*): production checkouts don't offer it (confirmed by product, 2026-12-30). The sandbox checkout can show it, and PayPal, from the provider's test setup (seen 2026-12-30). |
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
  - **Open: how a client reaches the FunnelFox team** for onboarding. The article says "the FunnelFox team does
    this with you" without a channel; checked the docs, the dashboard strings and the product statement.
  - **Open: what to do when a live organization has no `sndbx_` twin.** Connect then leaves test mode
    **Not connected**, and a twin created later is only picked up by connecting again (backend code).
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
  - **Refunds through the direct connection:** only a refund of the whole order is recorded; FunnelFox Billing
    turns off renewal on any refund that isn't a soft refund, and Adapty records a full soft refund as a refund
    (backend code; FunnelFox Billing backend and dashboard, read 2026-12-30).

