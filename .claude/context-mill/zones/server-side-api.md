---
zone: server-side-api
sources: [server-side-api-spec, web-api-spec]
reviewed_shape:
reviewed_at:
---

<!-- Stub: every section below is unwritten. Blank means nobody has recorded the
     rule yet — never that the zone has no rule, and never that the topic is
     undocumented. Fall back to docs-map.jsonl and the articles, and say which
     section was blank so it gets filled once. -->

## What this is

Adapty's Server-Side API v2 — the REST API a developer's own backend calls to manage subscribers and entitlements without going through a mobile SDK: creating or updating a profile, granting or checking an access level programmatically, and syncing purchases made outside Apple/Google (web checkouts, custom stores) into Adapty so entitlements and analytics stay accurate. It's the backend counterpart to the SDKs — reached for when a server needs authoritative, server-to-server control over subscription state, e.g. granting a promo access level or reconciling a payment taken through a custom billing system. Authorization mechanics (API keys, request/response format) and the OpenAPI reference spec live here as guides. Readers are backend developers integrating Adapty server-to-server, not app developers embedding a mobile SDK.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| App settings > General | released | `general` | server-side-api-specs, ss-authorization | ab-tests, ads-manager, agent-tooling, analytics (+12) | 11 |
| Products > Products | released | `product` | sync-purchases-from-custom-stores | getting-started, products-and-offers, sdk-errors-events, web-payments | 5 |
| Products > Products > {product} | released | `product` | sync-purchases-from-custom-stores | access-levels, products-and-offers, web-payments | 15 |
| Profiles & Segments > Profiles | released | `profiles-crm` | ss-authorization | access-levels, adapty-mail, apple-platform, getting-started (+7) | 10 |
<!-- /mill:auto -->

## Sources of truth

**The maintained reference is the spec, not an article.** `src/api-reference/specs/adapty-api.yaml` is the only place endpoint truth lives — a new endpoint, a changed request/response shape, a new field, a renamed parameter, an auth change all mean editing that YAML. It is in this zone's roster as `adapty-api.yaml` for exactly this reason, and its `api_hash` moves when an `operationId` changes.

`server-side-api-objects.mdx` and `Offer.md` are **not maintained** — they are older hand-written object references that the team has stopped updating. Never edit them to describe a field change; put the field in the spec. (`ss-authorization` still links to `server-side-api-objects`; where that link should point instead is an open owner decision, not something to fix in passing.)

Backend ground truth, when the spec itself is what's in question: Adapty's closed-source backend, not citable here — confirm with the backend/product team. Field composition — which integrations or payloads carry a given field — must be confirmed there, never inferred from how a neighbouring doc describes it.

Naming and linking, both settled conventions:

- It is the **Server-side API**. Never "Server API".
- Concept-level link → `getting-started-with-server-side-api`.
- A specific endpoint → `api-adapty/operations/<operationId>`, the route the spec generates.
- Don't add "if you get a 403, contact support" boilerplate steps.

## What we document, what we don't

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| adapty-api.yaml | reference | dev | 12 | — |
| api-guides | entry | dev | 0 | api |
| getting-started-with-server-side-api | — | dev | 5 | api, tutorial |
| grant-access-level | — | dev | 3 | api |
| report-app2web-purchases | — | dev | 4 | api |
| server-side-api-specs | — | dev | 2 | api |
| ss-authorization | — | dev | 4 | api |
| sync-purchases-from-custom-stores | — | dev | 4 | api |
| sync-subscribers-from-web | — | dev | 7 | api |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **When a store becomes built in, check where readers send or receive store and product IDs.** For `funnelfox-billing` (backend code and tests, 2026-12-25), check both Set transaction schemas, `PriceDTO`, `ProfileRequest.store`, virtual currency transactions and all three Get profile collections in `adapty-api.yaml`. Keep `public/api-specs/adapty-api.yaml` in sync. Get profile returns the product and price together in `store_product_id` and repeats the price in `store_base_plan_id`. Both CSVs in `s3-exports` and `google-cloud-storage` use the pair in `product_id`, as they do for Stripe, Paddle and most Google Play subscriptions. Webhooks send separate `vendor_product_id` and `base_plan_id` values, including in Access Level Updated. Check the store and tax rows in the export and webhook tables, plus commissions, taxes and default fees in `how-adapty-analytics-works`. Preserve `#stripe-paddle-and-custom-stores` for links from the spec. Cover setup in `create-product` and `funnelfox`, credits in `virtual-currencies`, and reserved aliases in `custom-store` and `sync-purchases-from-custom-stores`. Exclude the unmaintained API object pages and snippets, SDK model lists and unreleased App2Web checkout. Also check `web-api.yaml`: the `store` lists of `GetPaywallRequest` and `RecordPaywallViewRequest` and `Product.base_plan_id` (missed on 2026-12-24, added 2026-12-25; see **other-apis**). For a store with a product and a price, also check the store flags of `products create` in `developer-cli-products`, the `adapty products store-products upsert` examples, and the store list of `developer-cli-quickstart` step 5 (added 2026-12-25, see **agent-tooling**).

- **A change to how fee and tax reach proceeds and net revenue touches the spec and nine articles.** Checked 2026-12-21 while adding `fee_amount` / `tax_amount` (backend feature branch, unmerged at writing): `adapty-api.yaml` (`PriceDTO`, `setTransaction` examples; keep `public/api-specs/adapty-api.yaml` in step, it is a build copy that already drifted from the src copy before this change), `how-adapty-analytics-works` (Commissions, Taxes, `#stripe-paddle-and-custom-stores`, owner of the defaults), `stripe#net-revenue-and-tax`, `paddle` (Important considerations), `custom-store`, `sync-purchases-from-custom-stores` (Step 3 callout), `report-app2web-purchases` (Report purchases to Adapty), and the `tax_amount_*` rows of `webhook-event-types-and-fields`, `s3-exports` and `google-cloud-storage`. Found with `grep -rniE "proceeds|commission|net revenue|tax|fee"` crossed with `stripe|paddle|custom store|setTransaction` over `src/content/docs` and `src/components/reusable`. Not changed and not verified: `ua-tiktok`, `ua-facebook`, `ua-google-ads-settings` state "price minus 4.5% for Stripe, full price for Paddle, no tax" for Adapty Attribution, a separate service whose calculation isn't in the dashboard backend. **Re-checked 2026-12-25** when each amount became optional on its own: the pair rule also stood in the `price_fee_tax_pair_error` example of `setTransaction`, the `store` description of both Set transaction schemas ("Without them"), and the two Price rows of `server-side-api-objects` (see Gaps and misses). Found with `git grep -niE "together|both amounts|both or neither|omit both|without them|fee_tax_pair"` over `src/content`, `src/components/reusable` and the spec. The localized `adapty-api.<locale>.yaml` copies are bot-translated from the English spec: don't edit them.

## Boundaries

- **other-apis** — is the endpoint part of the general Server-Side API v2 (profiles, access levels, custom-store/web sync), or a distinct versioned surface (Web API, Analytics Export API, Mail API)? The latter is other-apis.
- **agent-tooling** — is the ticket about the API itself (endpoints, auth, spec), or about using an AI coding agent/the Developer CLI to call that API on the developer's behalf (server-side-api-with-ai, handle-webhooks-with-ai, developer-cli-*)? The wrapping guide is agent-tooling.
- **sdk-flows-manual** — is access being granted or checked from the developer's own backend (server-side-api), or from inside the mobile app using the SDK's purchase/restore/observer-mode methods (sdk-flows-manual)?
- **access-levels** — is the ticket about the API mechanics of granting/revoking access programmatically (server-side-api), or about the access-level concept and its dashboard configuration — creating an access level, assigning it to a product (access-levels)?
- **web-payments** — is this about the general Server-Side API v2, or about integrating a specific payment processor (Stripe, Paddle, a custom store) for web checkout, which is web-payments' territory? `sync-purchases-from-custom-stores` bridges the two: the sync call is server-side-api, the payment-processor setup itself is web-payments.

## Ticket language

Many rows land on `adapty-api.yaml` rather than a guide: the guides cover five scenarios, the spec
covers every endpoint and every field, and several of the constraints tickets trip over exist only
there. Corpus-wide synonyms (server-side API ↔ S2S, access level ↔ entitlement, profile ↔ customer
profile) live in `aliases.md` and are not repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "comp a subscription", "free premium for an investor / beta tester / support case", "promo code unlocks premium" | `grant-access-level`. `access_level_id` is the only required field; `starts_at`/`expires_at` are optional and omitting `expires_at` means lifetime. |
| "web/Stripe purchase gave access but there's no revenue in analytics", "MRR missing for web subscribers" | The grant-vs-transaction split, and the most consequential distinction in this zone: `grantAccessLevel` deliberately does **not** reach analytics or the Event Feed (webhook integration only), while `setTransaction` records revenue and fires all integrations. `sync-subscribers-from-web` grants; `sync-purchases-from-custom-stores` sets a transaction. Pick by whether the ticket wants revenue tracked. |
| "Amazon Appstore purchases not showing up", "Microsoft Store / our own web store revenue missing", "third-party store transactions not attributed" | `sync-purchases-from-custom-stores`. Two dashboard prerequisites gate the call: a custom store must exist (the store itself is **web-payments**) and the product needs a **Store product ID** mapped to it — `store` and `store_product_id` in the body must match both exactly. The guide's curl samples use the spec's `purchase_type` values (`subscription`, `one_time_purchase`) since docs PR #930 (corrected 2026-12-21: this row used to call the sample stale). |
| "custom store revenue looks too high", "proceeds ignore our payment provider's fee", "how do we send VAT / sales tax", "net revenue equals proceeds for web purchases" | `adapty-api.yaml` (`PriceDTO.fee_amount` / `tax_amount` of `setTransaction`) for the contract; `how-adapty-analytics-works#stripe-paddle-and-custom-stores` for what Adapty deducts with and without them. Without `fee_amount` a custom store gets a 30% commission (15% for a subscription after 364 days); without `tax_amount`, no tax. Each amount can come alone (backend change contract, 2026-12-25). The usual trap: the amounts are read only from the first request for a transaction (see Gaps and misses). |
| "set transaction 400 for FunnelFox Billing", "`funnelfox_billing_price_id_error`", "`billing` store rejects our product ID" | `adapty-api.yaml` (`setTransaction`, `store_product_id`). For `funnelfox-billing` and its aliases, `store_product_id` must be the FunnelFox product ID and price ID joined with exactly one colon; anything else is a 400 with `source: "data.store_product_id"` (backend code, 2026-12-24). A custom store with the ID `billing` or `funnelfox_billing` now lands here too. |
| "set transaction returns 400", "PayPal transaction ID rejected" | `adapty-api.yaml` (`setTransaction`) — `store_transaction_id` is capped at 50 characters; longer store IDs must be trimmed or hashed. Spec-only, no guide mentions it. |
| "duplicate renewal events", "flagging a billing issue fired subscription_renewed" | `adapty-api.yaml` (`setTransaction`). To update `billing_issue_detected_at` or `renew_status_changed_at` without a spurious event, reuse the existing `store_transaction_id` under the same `store_original_transaction_id`; any new one is treated as a new transaction. |
| "attribute the web purchase to a paywall", "web revenue not counted in the A/B test", "trial/intro price on a synced transaction" | `report-app2web-purchases` maps the SDK's checkout URL parameters to the profile header and the transaction's variation ID. The Set transaction operation in `adapty-api.yaml` also documents the offer object for trial and introductory purchases. |
| "which key do I use", "public vs secret key", "Api-Key header format", "key works in one app but not the other", "rotate the secret key without downtime" | `ss-authorization` — keys are app-specific, the header value is `Api-Key secret_live_…`, and rotation is generate-then-delete plus a client update. The spec's auth scheme and the article both name the **secret** key only (article checked 2026-12-21); the public key is the Web API's key (**other-apis**). |
| "which header identifies the user", "profile ID vs customer user ID", "404 profile not found for a user we know exists" | `ss-authorization`. Either header works and one is required, but `adapty-customer-user-id` only resolves if the app actually called `identify` (SDK side = **sdk-users-access**); use `adapty-profile-id` for anonymous profiles. |
| "getting throttled", "429", "too many requests" | `ss-authorization` — the documented ceiling is 40,000 requests per minute per app. Separately, the API reference landing page (`adapty-api.yaml` `info.description`, 2026-12-13) gives an edge limit of 5,000 requests a minute per IP per Cloudflare data center, which blocks for 60 s with error 1015, not 429; virtual currency transactions have their own 429 limit. |
| "test API calls without writing code", "import the requests into Postman", "where's the secret key variable" | `server-side-api-specs`. The shipped environment is shared across the Server-side API, Web API, and Analytics Export API, so variables a reader can't place may belong to **other-apis**. |
| "change paywall copy without an app release", "update remote config from our backend/CMS" | `adapty-api.yaml` (`listPaywalls`, `getPaywall`, `updatePaywall`). No guide covers these; `remote_configs` are per locale and `data` is a JSON **string**, not an object. |
| "grant coins from our backend", "spend/convert virtual currency server-side", "retry credited the balance twice" | `adapty-api.yaml` (`createVirtualCurrencyTransaction`) — positive amount credits, negative debits, all items apply atomically, each currency code once per request, and `Idempotency-Key` (UUID v4) is what makes a retry safe. Defining the currencies is **products-and-offers**. |
| "set a user's refund preference from our backend", "record refund data-sharing consent" | `adapty-api.yaml` (`getRefundSaverSettings` / `setRefundSaverSettings`). The feature and its dashboard-wide default are **apple-platform**; only the per-profile override is an API call. |
| "import a user's Stripe history", "validate a Stripe/Paddle token", "profile created automatically after web checkout" | `adapty-api.yaml` (`validateStripePurchase`, `validatePaddlePurchase`) — both need processor credentials in App Settings (**web-payments**), take `customer_user_id` in the body rather than the header, and create the profile if it doesn't exist. The Stripe route is the odd one: `/api/v1/sdk/…` with `application/vnd.api+json`. |
| "grant access from the app", "why can't the SDK unlock premium", "where do I start with the backend integration" | `getting-started-with-server-side-api` — five worked scenarios, and the rule that a subscription cannot be granted from the mobile SDK for security reasons, which is what sends a would-be **sdk-flows-manual** ticket here. `api-guides` is only the card list over the guides. |

## Gaps and misses

- **FunnelFox Billing: the price rule and where else it holds** (backend code, 2026-12-24, feature branch unmerged at writing). Set transaction checks `store_product_id` after mapping the aliases: both parts non-empty and no second colon (`:price`, `prod:` and `a:b:c` fail). The 400 body is pinned by a wire-contract test and is now the spec's `funnelfox_billing_price_id_error` example. The same validation runs in the historical-data import path, which reuses the transaction schema (not documented, not checked against real import files). The legacy v1 grant has its own check, documented nowhere on purpose (the page is unmaintained): it uses the same error code but applies no aliases, and it accepts `:price` and `a:b:c`. Creating or editing a FunnelFox Billing store product in the dashboard also needs the price. The backend's message and the dashboard's field hints call the two IDs FunnelFox Billing idents, but the docs describe the IDs FunnelFox sends today, its own product ID and price ID (product decision, 2026-12-24; see **web-payments**).
- **FunnelFox Billing fees and taxes** (integration and backend code, 2026-12-25; **default fee corrected 2026-12-25** from the contract of a backend change in progress, not in backend code at writing: the entry said 30%, or 15% for renewals at least 364 days after the original purchase, which was the custom store rule). The FunnelFox integration sends the price without a fee or tax amount. Adapty deducts no tax and a default fee of 4.5% of the price, the same as Stripe. Charts compute the default each time they show data, so they apply 4.5% to earlier FunnelFox Billing purchases too; integration events already sent keep the proceeds they had. A backend can supply either amount, or both, through Set transaction. Charts and integration events use the reported amounts. Integration events include the tax deduction in net revenue and send `0` in `tax_amount_*`. Now in the default-fee table and a paragraph after it in `how-adapty-analytics-works#stripe-paddle-and-custom-stores`. Not verified: whether pre-release purchases that charts still hold under the custom store `billing` (see **web-payments**, Gaps and misses) get the FunnelFox Billing default or the custom store one; the article states the rule for a default change in general.
- **FunnelFox Billing credits and full refunds** (backend code and tests, 2026-12-25). For Create virtual currency transaction, send `funnelfox-billing`. Only Set transaction accepts the aliases. Once the custom store `billing` is gone, a credit request with `billing` fails with `unknown_store`. For a full refund, Adapty takes back unspent credits on the same profile with the same transaction ID, including credits from the Server-side API. The backend that grants custom store credits must reverse them. With grant rules enabled, store refunds exclude Server-side API credits. Coordinate the spec and `virtual-currencies` with [PR #1062](https://github.com/adaptyteam/adapty-docs/pull/1062) when those rules ship.

- **`renewal_cancelled_at` is filled for a cancelled 12-month commitment (corrected 2026-12-23, backend code).** Since
  2026-11-07 it holds the cancellation date, and `null` only when the date is unknown. The spec and
  `app-store-12-month-commitment` said it stays `null`. Payments and access continue after that date, so the docs point
  to `commitment.will_renew` and tell readers not to revoke access on `renewal_cancelled_at`.

- **`revokeAccessLevel` does not durably remove access. The caveat exists, but not here.**
  The next store transaction on the same subscription chain re-activates the access level. **Corrected
  2026-08-10** after an acceptance test: an earlier version of this entry said "neither the spec nor any
  article says so", which was flatly wrong — `test-purchases-in-sandbox` documents it explicitly, naming
  the Revoke access level API and stating it "**Returns** at the next renewal or reinstall — not a
  reliable sandbox reset". Neither `adapty-api.yaml`'s description of the operation nor this zone's
  articles carry it, which is what makes the endpoint look final to anyone reading the reference. Writing
  it into the spec's operation description is the obvious first move; see also [[access-levels]], whose
  gap is the production-support half of the same problem.
- **Resolved, checked 2026-12-21: both conflicts below are repaired.** The curl samples in `sync-purchases-from-custom-stores` send `subscription` / `one_time_purchase` (docs PR #930), and `ss-authorization` names the secret key only. The original entry, kept for history:
  **Two spec-vs-article conflicts are out for repair** (spawned 2026-08-10, not fixed here): the
  `sync-purchases-from-custom-stores` curl sample sends a `purchase_type` value the spec's enum rejects,
  and `ss-authorization` claims a public API key authenticates this API while the spec's only scheme is
  the secret key. Both are cases where the article drifted from the spec — the spec wins.

- **Lifetime purchases are in the profile's `subscriptions`, not `non_subscriptions`** (backend code,
  2026-12-07). The split follows the product's **Subscription duration** in Adapty: **Lifetime** joins
  the subscriptions with `expires_at: null` (or `expires_at` equal to `purchased_at` after a refund);
  **Non-Subscriptions** and **Consumables** go to `non_subscriptions`. Readers look for a non-consumable
  in `non_subscriptions` first. Now stated in the `Profile` schema of `adapty-api.yaml`, and since 2026-12-13
  in `ProfileObject.md` and the `subscriptions` / `nonSubscriptions` rows of the seven SDK model pages (both
  collections empty, not null, except React Native, which keeps "Can be null").
- **`deleteProfile` erases personal data, deletes purchase records, and keeps transactions** (backend
  code, 2026-12-07). Erased from the profile: customer user ID, name, gender, email, phone, birthday, IP
  address, `ip_country`, and the advertising IDs (also on each installation). Deleted: custom attributes,
  integration identifiers, subscriptions, non-subscriptions, access levels, and the profile's integration
  events with their delivery results. Kept: transactions and events, unlinked from the profile. Installation
  data other than the advertising IDs is not deleted, whatever a support answer says. A later SDK or API
  update that names the same profile ID makes the profile active again, so don't document "a returning
  user gets a new profile". Now stated in the operation description in `adapty-api.yaml`, which since
  2026-12-13 also says the profile comes back empty and to stop using the ID first; `profiles-crm` has the
  dashboard route (*Delete a profile*).

- **`setTransaction` fee and tax: the contract** (backend code, 2026-12-21, feature branch unmerged at writing). `price.fee_amount` and `price.tax_amount` are amounts in the price currency, both ≥ 0, parts of a tax-inclusive `value`. **Corrected 2026-12-25** (contract of a backend change in progress; the backend code at writing still has the pair check): each amount may come alone, and `price_fee_tax_pair_error` is no longer returned. Only `fee_amount`: Adapty deducts that fee and no tax. Only `tax_amount`: the store's default fee and that tax. When their sum is above 0 it must be below `value` (`price_fee_tax_amount_error`), a missing amount counting as 0. The spec dropped the pair error example, and `PriceDTO.tax_amount` states the 0 rule. Open: with only `tax_amount`, the tax rate formula below needs a fee; how the change computes it against the default fee wasn't in code at writing. The error returns `source: "data.price"`: the request body is validated wrapped in a `data` field. The backend's internal swagger shows `source: price`; the public spec follows the code. The pair is stored as two rates rounded to 4 decimals (proceeds = (value − fee) / value, tax = tax / (value − fee − tax)), so totals can be a cent off `value − fee − tax`. A fee of `0` means no fee (full price as proceeds), not "use the default". For `app_store` / `play_store` the pair is validated and stored but charts and events never use it. Now in `adapty-api.yaml` and the guides listed under Ripple rules.
- **The fee and tax of the first request win** (backend code, 2026-12-21). A later request for the same `store_transaction_id` rewrites the stored rates only when it also changes `value` or `currency`; then a request without the pair clears them back to the default. Since amounts may come alone (2026-12-25), the spec says an amount that such a request omits goes back to its default (the default fee, or no tax). That is inferred, not verified: the request builds the stored price with both rates (backend code, 2026-12-25), and the single-amount change wasn't in code at writing. So re-sending old transactions with fee and tax corrects nothing, and a fee that the provider settles after the first request is lost. Documented as current behavior in the spec and three guides. Open question for the backend owner: whether a stored null rate should accept a later pair.
- **Open, unverified: a Paddle refund reported through `setTransaction` may subtract no money.** Read in backend code only (2026-12-21), never run: for Paddle the stored price drops to the refunded amount only when the refund status is set, and only the Paddle integration sets it. That's why `how-adapty-analytics-works#stripe-paddle-and-custom-stores` scopes its Paddle refund rule to "a payment from the Paddle integration". Confirm with a sandbox refund before widening it.
- **`setTransaction` `store`: six reserved values, plus two aliases** (backend code, 2026-12-21; **corrected 2026-12-24**, backend code on the feature branch, unmerged at writing: the entry said five). `app_store`, `play_store`, `stripe`, `paddle`, `funnelfox-billing` and `adapty` map to a built-in store; `funnelfox_billing` and `billing` are exact-match aliases that Adapty saves as `funnelfox-billing`; any other value is a custom store ID. `funnelfox` (without "billing") is deliberately not an alias: apps report their own purchases under that custom store ID. FunnelFox Billing follows the custom store tax rules, but its default fee is 4.5%, like Stripe (corrected 2026-12-25, see "FunnelFox Billing fees and taxes"). With a built-in value, proceeds and tax follow the same rules as purchases that reach Adapty from that store directly (App Store and Google Play ignore `fee_amount` / `tax_amount`). `adapty` is the store of access levels granted without a purchase (Grant access level defaults to it), and the dashboard refuses it as a custom store ID; the spec names it as reserved, the analytics article doesn't. Now in the spec's `store` description.
- **`server-side-api-objects` got two rows despite the rule in Sources of truth** (2026-12-21, on request): its Price table lists `fee_amount` / `tax_amount` and links to `setTransaction` for the rules, because the migration guide and the `Purchase` / `Subscription` snippets link readers to `server-side-api-objects#price`. The snippet `reusable/Price.md` has the same table but no page renders it (grep for `<Price`), so it was left alone. On 2026-12-25 the two rows lost their "send together" sentences when each amount became optional on its own; they now only define the amounts and link to Set transaction.
