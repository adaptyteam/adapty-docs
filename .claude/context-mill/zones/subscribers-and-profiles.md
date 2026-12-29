---
zone: subscribers-and-profiles
sources: []
reviewed_shape:
reviewed_at:
---

<!-- Stub: every section below is unwritten. Blank means nobody has recorded the
     rule yet — never that the zone has no rule, and never that the topic is
     undocumented. Fall back to docs-map.jsonl and the articles, and say which
     section was blank so it gets filled once. -->

## What this is

The customer record: how Adapty creates, links, and tracks user profiles (anonymous, identified,
parent/inheritor relationships), the CRM view for browsing and searching profiles, segmenting profiles
for support or targeting, the raw per-profile event feed, and sharing paid access across a user's
multiple accounts or devices. This is the "who is this user and what's true about them" layer, read by
support and analyst roles far more than by developers writing code.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| App settings > General | released | `general` | segments, sharing-paid-access-between-user-accounts | ab-tests, ads-manager, agent-tooling, analytics (+12) | 11 |
| Profiles & Segments > Profiles | released | `profiles-crm` | how-profiles-work, profiles-crm | access-levels, adapty-mail, apple-platform, getting-started (+7) | 10 |
| Event feed | released | `event-feed` | event-feed | getting-started, integrations, testing-and-release | 4 |
| Profiles & Segments > Profiles > {profile} | released | `profiles-crm` | profiles-crm | access-levels, integrations, products-and-offers | 5 |
| Profiles & Segments > Segments | released | `segments` | segments | paywalls-legacy | 8 |
| Profiles & Segments > Segments > {segment} | released | `segments` | segments | sdk-users-access | 0 |
| Profiles & Segments > Segments > create | released | `segments` | segments | sdk-users-access | 0 |

The dashboard links into this zone's articles 11 times.
<!-- /mill:auto -->

## Sources of truth

## What we document, what we don't

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| event-feed | — | support, analyst | 1 | tutorial |
| how-profiles-work | — | support, analyst | 6 | tutorial |
| profiles-crm | entry | support, analyst | 10 | tutorial |
| segments | — | support, analyst | 9 | tutorial |
| sharing-paid-access-between-user-accounts | — | support, analyst | 6 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **`how-profiles-work` › *Transactions without profiles* lists FunnelFox Billing webhook events since 2026-12-30.** The direct FunnelFox Billing connection takes the profile from the checkout link, then a customer user ID match, and records the purchase without a profile when neither exists in the app (backend code, 2026-12-30). Owner of the connection: `funnelfox-billing` (**web-payments**).

## Boundaries

- **`access-levels`** — is the ticket about a customer's current entitlement state as shown on their
  profile (here), or about defining/assigning the entitlement itself (`access-levels`)?
- **`analytics`** — is the ticket about one individual customer's record/history (here), or about
  aggregate metrics/charts across all customers (`analytics`)?
- **`placements-and-audiences`** — "segment" is used in both zones. Is the ticket about a CRM/profile
  segment for lookup and support (here), or an audience used to target a placement variant
  (`placements-and-audiences`)?
- **`attribution`** — does the ticket concern a profile's identity/CRM data (here), or the
  acquisition/campaign data attached to that profile (`attribution`)? `sharing-paid-access-between-user-accounts`
  is squarely here since it's about entitlement continuity, not acquisition.
- **`integrations`** — `event-feed` shows raw events on a profile for reading; the webhook/event
  delivery mechanism that forwards those same events to third parties is `integrations` — same events,
  different lens.

## Ticket language

Five articles, so rows name article ids directly. Corpus-wide synonyms (profile ↔ customer profile ↔
`getProfile`) live in `aliases.md` and are deliberately not repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "did this transaction even reach Adapty", "the webhook never fired", "integration didn't send", "check delivery status" | `event-feed` — the first debugging stop for anything shaped like *did Adapty see it, and did it forward it*. Two blind spots make the feed lie: server-side API **v1** transactions never appear (v2 `setTransaction` does), and events that arrived before the SDK identified anyone have no profile to hang on. AppsFlyer, Facebook Ads and Branch statuses can read as success wrongly — those partners don't always return errors. |
| "the event is in the export/analytics but not on the profile", "counts don't match the Profiles list" | `how-profiles-work` § Transactions without profiles. S2S store notifications (App Store, Google Play, Stripe, Paddle) for users who never touched your app through the SDK land with `profile_id = null` — visible in charts and exports, absent from Profiles. Filter `profile_id IS NULL` to find them. |
| "duplicate profiles for one person", "restore created a second profile", "`profile_id` changed after reinstall", "renewals only show on one of the two profiles" | `how-profiles-work` § Parent and inheritor profiles. The parent is whichever profile **recorded the purchase first** (receipt order, not creation order), and only it gets transactional events; inheritors get `access_level_updated` only. `profile_id` is therefore not stable across a chain — reconcile on `store_original_transaction_id`. |
| "webhook event dated in the future", "renewal event arrived a day early" | `how-profiles-work` § Event timestamps with future dates. Apple pushes renewal and trial-conversion notifications ahead of time (Google does not). The knock-on effect is the real ticket: future-dated events are hidden from Analytics and the Event Feed until the timestamp passes, but are forwarded to integrations immediately. |
| "find the user who complained", "search by email", "look up by transaction ID" | `profiles-crm` § Finding users. Only four keys are searchable, and email is one **only if the app sent it as a custom attribute** — a support team that never set it can't search by it. |
| "comp a subscription", "give this user premium after a billing issue", "extend their access manually" | `profiles-crm` § Granting a subscription. Constraints do the work: the expiration date must be in the future and can never be decreased, and granting creates **no** store purchase event — so this user's feed and analytics won't match a real purchase. Programmatic equivalent (`grantAccessLevel`) is `server-side-api`. Since 2026-12-13 the steps use the current labels (**Access level** card > **Add access level**, the pencil icon, **Expires at** / **Lifetime**, **Apply**), and the note says analytics charts don't count a grant as a purchase and it adds no revenue (`give-access-level-to-specific-customer#manual-grants-in-analytics`). Deleting a profile is now its own `profiles-crm` section (**Delete profile**, type `YES`, **Delete forever**; no restore), matching the `server-side-api` brief's `deleteProfile` entry. |
| "I just set the attribute / the user just signed up and I don't see it" | Expected: the shared delay note in `profiles-crm` and `segments`. Event-feed data reaches the dashboard with a lag, so new profiles and attribute changes aren't immediately visible there. Targeting has no such lag: Adapty matches the profile against segments at each placement fetch, so fetch the flow or paywall after the profile update completes (`segments`, corrected 2026-12-13; this row used to say changes aren't immediately segment-matched). |
| "one subscription across several logins", "user lost their sub after reinstalling", "stop people sharing accounts", "one device per subscriber" | `sharing-paid-access-between-user-accounts`. All of these are the same three-way policy choice on General settings. The load-bearing warning: **Disabled** risks failing store review, because a legitimate user reinstalling can end up unable to reach a purchase they made. |
| "switched to Transfer access and nothing changed", "both the old and new profile still have access" | `sharing-paid-access-between-user-accounts` § Transfer access to new user. Two separate mechanisms: existing profiles only re-evaluate on the **next store event** (renewal, restore), and the old profile is revoked only if the new one already has a Customer User ID when the transaction propagates — hence the required order `activate` → `identify` → `restorePurchases`. |
| "sandbox behaves differently from production", "the parent profile keeps changing while testing" | `sharing-paid-access-between-user-accounts` § Sharing paid access on sandbox. Sandbox has its own policy setting, and Apple's minutes-long sandbox renewals can reshuffle which profile is parent — a chain pattern production rarely produces. Don't conclude from sandbox. Sandbox mechanics themselves are `testing-and-release`. |
| "can't delete this segment", "segment is blocked / in use" | `segments` § Delete segments. Blocked by any non-deleted placement, **or an A/B test that is Live *or Completed*** — Completed still serves the post-test variant to that audience, which is the part nobody expects. Deletion is permanent. |
| "target users on app version X", "roll the paywall out to the new build" | `segments` § Available attributes — the **App version (current)** vs **App version (on install)** split is the whole answer, and picking wrong silently drops upgraders. For **>**, **≥**, **<**, **≤** and **between**, versions need two or three numeric parts and leading zeros are fine: parts compare as numbers (`26.03.4` = `26.3.4`, `2.10` > `2.9`), including versions already stored in profiles. A `v` prefix and `-beta`/`+build` suffixes are fine; a single number, four or more parts, or letters inside a numeric part (`1.x`) still don't qualify. **is one of** / **is not one of** compare the text exactly, so `2.00.00` is not `2.0.0` there. |
| "language/country targeting matches no users", "wrong paywall by region", "VPN users get the wrong variant" | `segments` § Available attributes. Language is stored as 2-letter ISO 639-1, so `pt-BR` and `zh-Hant-TW` appear in the dropdown and match zero users. **Country** is the IP country of the profile's first request, and it updates together with the stored IP address: when the IP changes, at most once every 7 days, so after a move or a VPN switch the old country can last up to a week. With IP address collection off, it stays the first request's country. A Server-side API `ip_country` replaces it, and later IP changes never overwrite that value (backend code, 2026-12-13; the refresh shipped 2026-11-26. This corrects the 2026-11-03 entry "never refreshed", which described the behavior before that date. `segments` **Country** and `profiles-crm` **IP country** carry the same rule); **Country from store account** is the store-account country instead. |
| "attribute isn't available for segmenting", "can't filter by age / gender / campaign / my own field" | `segments`. Not a dashboard limitation — those attributes are never set automatically. They have to arrive from the app (`sdk-users-access`) or from an attribution integration (`attribution`). Also a hard ceiling: 30 custom attributes per profile. Exception since 2026-12-13: Adapty Attribution sets the **Attribution** attributes itself, and **Attribution: Channel** holds the display name (**Meta Ads**), not the `facebook` value the app receives. A segment's profiles can't be exported from the dashboard, and relative date ranges cover only past dates (for an upcoming date, use a custom attribute). **Creation date** is when Adapty created the profile, so an anonymous reinstall gets a new one; it used to read "first installed" (`segments`). |
| "who sees this paywall", "target this group with a paywall or A/B test" | Split: defining the group is `segments`; wiring it to a placement or A/B test as an audience is `placements-and-audiences`. Tickets phrased as targeting usually need both, and the segment side is the one people skip. |

## Gaps and misses

- **A cancelled 12-month commitment has a state only in the open profile** (dashboard and backend code, 2026-12-22). The
  profile shows **Commitment cancelled**, while the **State** column of the Profiles list and the segment attribute keep
  **Subscribed** as long as monthly payments remain. Don't add the state to the shared `SubscriptionState` table: that
  table also serves segments. The **Access level** card shows **Commitment** ("Payment 3 of 12") and **Commitment ends**,
  which becomes **Charges continue until** after a cancellation. The number restarts with each new commitment, so it isn't
  the number of payments the user ever made. `app-store-12-month-commitment` owns the labels.


- **Device filter lists unseen iOS models (2026-11-10, confirmed by product).** For iOS apps the
  `segments` **Device** dropdown includes new Apple models (iPhone Duo, iPhone 18 Pro / Pro Max, the
  iPhone 17 line, 2025+ iPads) before any user on them reaches the app. Every other device enters the list only once the app's own
  users run the app on it (docs owner, 2026-11-10).
