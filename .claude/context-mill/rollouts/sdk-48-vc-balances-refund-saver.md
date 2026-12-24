---
rollout: sdk-48-vc-balances-refund-saver
status: in-progress
zones: [sdk-users-access, products-and-offers, apple-platform]
unattended: false
---

## What changes

SDK 4.8 adds two things the docs cover: virtual currency balances on the profile (read-only; spending stays on the server-side API), and, on iOS and the wrappers over it, Refund Saver reads, `getServerRefundSaverSettings()` and the `grant_prorated` refund preference. The flow `startPayload` is documented since 2026-12-22 (#1140) for one use, to open a flow on a named screen: `<platform>-flow-start-screen`, after "Pass data to flows" in the sidebar. This corrects the 2026-12-14 decision to leave it out. `VC_<CODE>` balance tags in flows are still deliberately not documented (docs owner, 2026-12-14: the builder can't insert them yet).

## Canon — decisions made on the first platform

- A top-level **Virtual currencies** sidebar category with an index page (`<platform>-virtual-currencies`, only `<CustomDocCardList />`) and a `<platform>-virtual-currency-balance` how-to. iOS also files the flow recipe `ios-virtual-currency-top-up` there; no other platform has that recipe.
- Refund Saver is one page in **Users & access** (`<platform>-refund-saver`), right after the store messages page, not a category.
- No migration guide. A compile break is a `:::note` on the page it affects: on iOS, `AdaptyRefundPreference` became a struct (Refund Saver page); in KMP, Swift calls need `startPayload` (`kmp-present-paywalls`).
- A missing currency is an unknown balance, not 0: a profile from the server lists every currency with 0 for none, but an offline start can have none.
- The balance can be behind the balance in Adapty (offline, in the background): never "up to a minute old" (docs owner, 2026-12-15).
- A stored **Grant prorated refund** reads back as **Grant**: the server stores the prorated value but returns `grant` to every SDK (backend team, 2026-12-15). The read-back table says so and tells the app to keep its own record.
- The Refund Saver delay is "at least 15 minutes", not the SDK docstrings' "up to about 15 minutes".
- The Dashboard articles `virtual-currencies`, `virtual-currency-balance`, `virtual-currency-quickstart` and `refund-saver` link each platform's SDK page in one parenthetical list: `([iOS](…), [React Native](…))`.

## Platform state
| platform | code branch | code | docs | articles written | docs commit | docs PR |
|---|---|---|---|---|---|---|
| ios | tag 4.8.0 | shipped (4.8.0, 2026-12-15) | shipped | ios-virtual-currencies, ios-virtual-currency-balance, ios-refund-saver, subscription-status | a7c37f105 + 0e79e4a15 | #1081, #1089 |
| android | — (not on the public repo yet) | release branch (4.8.0, unreleased on 2026-12-16) | shipped | android-virtual-currencies, android-virtual-currency-balance | 59749aecb | #1094 |
| react-native | release/4.8.0 | release branch (4.8.0, untagged on 2026-12-16) | shipped | react-native-virtual-currencies, react-native-virtual-currency-balance, react-native-refund-saver | 0eed7da52 | #1093 |
| flutter | tag 4.8.0 | tagged (4.8.0, 3c8e41a1, fetched 2026-12-18; Android BOM 4.8.1) | in review | flutter-virtual-currencies, flutter-virtual-currency-balance, flutter-refund-saver | — | #1096 |
| unity | feature/sdk-4.8-update | feature branch (4.8.0, tip 19ccad49, unreleased on 2026-12-22) | in progress | unity-virtual-currencies, unity-virtual-currency-balance, unity-refund-saver | — | — |
| kmp | release/4.8.0 | release branch (4.8.0, tip f33b509, unreleased on 2026-12-23) | in progress | kmp-virtual-currencies, kmp-virtual-currency-balance, kmp-refund-saver, kmp-flow-start-screen | — | — |
| capacitor | release/4.8.0 | release branch (4.8.0, tip 42b3de82, unreleased on 2026-12-17) | in progress | capacitor-virtual-currencies, capacitor-virtual-currency-balance, capacitor-refund-saver | — | — |

## Open questions for the SDK team

- Resolved 2026-12-16 (docs owner): React Native 4.8.0 ships with native Android 4.8, so `virtualCurrencies` is filled on both platforms, as `react-native-virtual-currency-balance` says. `release/4.8.0` (`dcbcb30`) still pinned the Android BOM to `4.6.0` when the docs were written.
- Resolved 2026-12-16 (AdaptySDK-React-Native `release/4.8.0` `src/adapty-handler.ts`): `updateCollectingRefundDataConsent`, `updateRefundPreference` and `getServerRefundSaverSettings` don't call native on Android. The first two resolve, the third resolves `null`. `RefundPreference` (AdaptySDK-JS-Core `release/4.8.0` `src/types/index.ts`) is an open string type with `GrantProrated`, and `virtualCurrencies` is optional: `undefined` when the native profile carries no balances.
- Resolved 2026-12-16 (AdaptySDK-iOS 4.8.0 `Sources/Profile/Adapty+ProfileUpdates.swift`): `didLoadLatestProfile`, which feeds the React Native `onLatestProfileLoad` event, fires for every profile sent to `Adapty.profileUpdates`, including the one `getProfile` fetches, but doesn't replay the latest profile to a new listener. So the React Native example calls `getProfile` once for the first value.
- Open (2026-12-23): nobody has confirmed on a device that `startPayload` with `screen_name` opens the named screen in KMP 4.8.0. The snippets compile for Android and iOS against the release branch.
