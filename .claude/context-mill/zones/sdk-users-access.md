---
zone: sdk-users-access
sources: [android-sdk, capacitor-sdk, flutter-sdk, ios-sdk, jscore, kmp-sdk, rn-sdk, server-side-api-spec, unity-sdk]
reviewed_shape:
reviewed_at:
---

## What this is

The "Users & access" category of each platform SDK: identifying a user to Adapty, setting custom user attributes, listening for subscription/access-level changes, checking current access or subscription status, handling Apple's App Tracking Transparency prompt, and Kids Mode (disabling ad-identifier collection). Readers are developers managing the identity and entitlement state of a user within their app, independent of any specific paywall or purchase flow.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Profiles & Segments > Profiles | released | `profiles-crm` | android-setting-user-attributes, capacitor-setting-user-attributes, flutter-setting-user-attributes, identifying-users (+4) | access-levels, adapty-mail, apple-platform, getting-started (+7) | 10 |
| App settings > General | released | `general` | kids-mode, kids-mode-android, kids-mode-capacitor, kids-mode-flutter (+3) | ab-tests, ads-manager, agent-tooling, analytics (+12) | 11 |
| Refund Saver | released | `refund-saver` | capacitor-refund-saver, flutter-refund-saver, ios-refund-saver, kmp-refund-saver (+2) | agent-tooling, apple-platform | 2 |
| Products > Virtual currency | released | `virtual-currencies` | android-virtual-currency-balance, ios-virtual-currency-balance, kmp-virtual-currency-balance, react-native-virtual-currency-balance (+1) | agent-tooling, products-and-offers | 1 |
| Profiles & Segments > Segments > {segment} | released | `segments` | identifying-users | subscribers-and-profiles | 0 |
| Profiles & Segments > Segments > create | released | `segments` | identifying-users | subscribers-and-profiles | 0 |

The dashboard links into this zone's articles 4 times.
<!-- /mill:auto -->

## Sources of truth

Refs below were read at `default_ref` as registered in `sources.md` (`origin/master`, except KMP/Unity
where it is `origin/main`) on 2026-08-11. Local clones go stale — re-read the ref, don't trust a
checked-out working tree, and see `platforms.md` for which platforms are GA vs. beta before quoting a
version boundary.

- **Method names, signatures and argument shapes** — the platform's own SDK repo (`ios-sdk`,
  `android-sdk`, `flutter-sdk`, `unity-sdk`, `kmp-sdk`), and `jscore` rather than `rn-sdk` /
  `capacitor-sdk` for the React Native and Capacitor public API. One documented exception to that last
  rule is Kids Mode — see below.
- **Where profile state comes from — the split that makes this zone hard.** The profile is a
  server-owned object; the SDK exposes a cached read of it. Two different questions, two different
  sources:
  - *"What is actually true for this user"* — the server. The maintained description of the object's
    shape is `server-side-api-spec`: its `Profile` schema carries `customer_user_id`,
    `custom_attributes` and `access_levels` → `AccessLevel`, and `getProfile` / `grantAccessLevel` /
    `revokeAccessLevel` are the operations that read and mutate it. The behaviour behind that spec is
    Adapty's closed-source backend, not citable here — confirm with backend/product.
  - *"What the app sees, and when"* — the SDK cache, and its refresh schedule lives in each platform's
    **lifecycle manager, not in its profile code**. Confirmed: `ios-sdk`
    `Sources/LifecycleManager.swift` defines `profileUpdateInterval = 60.0`,
    `profileUpdateShortInterval = 10.0` (used after a failed sync) and
    `profileUpdateAcceleratedInterval = 3.0` (for 5 minutes after a web paywall opens); `android-sdk`
    `adapty/src/main/java/com/adapty/internal/utils/LifecycleAwareRequestRunner.kt` defines
    `PERIODIC_REQUEST_INTERVAL = (60 * 1000)` and only schedules it while the process lifecycle is at
    least `RESUMED`, i.e. foreground. So the "queries the server every minute" sentence that all seven
    status articles carry is a *default constant on two platforms*, not a guarantee — read the constant
    for the platform in the ticket. Nothing equivalent exists in `Sources/Profile/`; grepping there for
    an interval finds nothing.
  - *Access-level **change events*** — `access_level_updated` and `subscription_started`, which the
    `CrossDeviceDetection.mdx` reusable makes claims about, are backend event types, not SDK behaviour
    (backend code, 2026-08-11). No SDK repo can settle "which event fires for an inheritor".
- **Attribute limits and allowed keys — the authoritative numbers are backend constants** (backend
  code, 2026-08-11): at most 30 attributes, key length 30, value length 50, and the key pattern
  `[\dA-Za-z_.-]+`. Every SDK re-implements the same three numbers client-side and can
  therefore drift from them — `ios-sdk`
  `Sources/Profile/Entities/AdaptyProfile.CustomAttributes.swift` (`validateKey`, `validateCount`,
  `validateLenght`) and `android-sdk`
  `adapty/src/main/java/com/adapty/internal/utils/CustomAttributeValidator.kt` (`MAX_ATTRS_COUNT`,
  `MAX_KEY_LENGTH`, `MAX_VALUE_LENGTH`) hold identical values today. Do not verify a limit from the
  article: all seven currently repeat the same three bullets verbatim (grep for
  `30 custom attributes` hits 7 of 7), so agreement between them proves nothing. Note both
  implementations apply the 50-character cap **only to string values** — numeric values are unbounded —
  which the articles' "string or float with no more than 50 characters" does not convey.
  The built-in key list is the wire contract of each SDK's profile-parameters type: `ios-sdk`
  `Sources/Profile/Entities/AdaptyProfileParameters.swift` `CodingKeys` gives `first_name`,
  `last_name`, `gender`, `birthday`, `email`, `phone_number` — plus `att_status`, `custom_attributes`,
  `analytics_disabled`, `store_country`, `ip_v4_address`, which the articles deliberately don't list.
- **Kids Mode mechanisms are per-platform and are a different *kind of thing* on each platform**, so
  each must be read from that platform's repo, never generalised: `ios-sdk` = a Swift package trait
  declared in `Package.swift` (`traits:` block, `KidsMode`); `android-sdk` = runtime builder flags
  `withAdIdCollectionDisabled` / `withIpAddressCollectionDisabled` in
  `adapty/src/main/java/com/adapty/models/AdaptyConfig.kt`, plus an `AD_ID` manifest removal;
  `rn-sdk` = a Podfile helper, `ios/adapty_kids_mode.rb`; `capacitor-sdk` = a published bin,
  `adapty-kids-mode` → `scripts/kids-mode.cjs` (declared in `package.json`). **This is the one topic
  where `jscore` is not the source for React Native and Capacitor** — `git grep -il kids origin/master`
  in `jscore` returns nothing, while both wrapper repos carry the tooling. Related correction to
  `platforms.md`: its "Capacitor has no Kids Mode mechanism" is a false absence produced by grepping
  only `src/` for `kidsMode`/`KidsMode`/`kids_mode`; the real spelling is hyphenated and the code is
  under `scripts/`. Re-derive before repeating either claim.
- **Never infer these across platforms**, even when the surrounding prose is identical: the profile
  setter's name *and type* (`kmp-deal-with-att` documents `withAttStatus(3)` — confirmed as
  `withAttStatus(attStatus: Int?)`, a raw Int, in `kmp-sdk`
  `adapty/src/commonMain/kotlin/com/adapty/kmp/models/AdaptyProfileParameters.kt`, where every other
  platform takes a typed enum); the Google Play obfuscated-account-ID argument's existence and name
  (`obfuscatedAccountId` nested under `android` on React Native and Capacitor,
  `androidObfuscatedAccountId` on Flutter and KMP, a positional third argument on Unity, absent from the
  two native articles); which Kids Mode mechanism class applies; and the poll interval plus whether it
  is foreground-gated.
- **Store messages work in opposite directions on iOS and Android** (2026-10-26; iOS from
  `ios-store-messages`, Android from the Android SDK code on its 4.3.0 release branch). On iOS, StoreKit
  shows App Store messages by itself, and the SDK's manual mode intercepts them into a pending list. Google
  Play shows nothing unless the app calls `BillingClient.showInAppMessages`, so on Android the default
  `AdaptyConfig.StoreMessagesHandling.AUTO` means *Adapty* makes that call on every `Activity` start, and
  `MANUAL` means nobody does until the app calls `Adapty.showStoreMessages(activity)`. Android has no
  pending list, no message types, no type filter and no error codes — the method returns `Unit` and is a
  no-op when the SDK isn't activated or the `Activity` is finishing, destroyed or not attached to a
  window. When Google Play reports that the subscription status was updated from the message, the SDK
  runs a purchase sync. Never carry an iOS sentence about pending messages or error codes into another
  platform's article without reading that platform's code. Requires Android SDK 4.3.0.

## What we document, what we don't

Delta from `scope.md` only.

- **Identity stops at the customer user ID.** All seven `identifying-users` articles open with the same
  one sentence — "if you have your own authentication system, you should set your own Customer User ID"
  — and then document only `activate(customerUserId:)`, `identify()` and `logout()`. Nothing in the zone
  touches how a reader's auth works: grepping all 40 articles for
  `authentication system|auth system|OAuth|JWT|Firebase Auth|sign in with apple|password` returns that
  shared sentence, 7 times, and nothing else. Keep the line there. What *is* ours is the choice of value
  to use as the customer user ID and what that choice costs — that guidance lives in the
  `CrossDeviceDetection.mdx` reusable's table. Issuing, storing or verifying the identity is not ours,
  and the Firebase-Auth-sync recipe that comes closest lives in the integrations zone and is written
  against a pre-v4 API — not a pattern to extend into this zone.
- **Privacy surfaces: document the switch, link the policy.** The six `kids-mode` articles link Apple's
  Kids policy and the FTC's COPPA application PDF and never restate either (6 of 6 link `ftc.gov`, 4
  link `developer.apple.com/kids`; the literal word "COPPA" appears in exactly one article,
  `kids-mode-react-native`). `ios-deal-with-att` and its five siblings likewise document only "forward
  the status you already have, as early as possible" — none says when to show the prompt, how to word
  it, or which `AppTrackingTransparency` request API to call. Hold that line: the claim we can own is
  "this flag stops Adapty from collecting X," never "this makes your app compliant" or "this will pass
  review." A dashboard toggle plus an SDK switch is a mechanism; whether the reader's app satisfies
  COPPA, GDPR or the Kids Category is not a docs answer.
- **Two profile-write surfaces are deliberately not here.** `analyticsDisabled` — a public field on the
  profile-parameters object in `ios-sdk`, `android-sdk` and `jscore` — is documented in the integrations
  zone as the tracking opt-out, and `updateAttribution` / `setIntegrationIdentifier` belong to the
  attribution and integrations zones. Confirmed absent from this zone: grepping all 40 articles for
  `analyticsDisabled` and for `updateAttribution|setIntegrationIdentifier` returns zero hits each. A
  "user asked not to be tracked" ticket is therefore *not* automatically this zone's, and adding either
  API here would create a second home for an answer that already has one.
- **The empty Android `deal-with-att` cell is correct, not a gap.** ATT is an Apple framework;
  `ls src/content/docs/**/*deal-with-att*` returns six files and no Android one. Per `scope.md`'s matrix
  rule, don't fill it.
- **A per-platform article may omit whatever a shared surface already carries**, and two shared surfaces
  exist here: `SampleApp.md` (imported by 21 of the 40) and `CrossDeviceDetection.mdx` (imported by all
  seven `identifying-users` articles). Cross-device identity, the Family-Sharing/inheritor event matrix,
  and the answer to "do I need to call restore on launch" live *only* in that reusable —
  `restorePurchases` appears in zero of the 40 article bodies. Don't inline any of it into one
  platform's article; that forks the answer for six others.
- **Two more things a platform article is right to compress to a link.** The access-level concept is a
  bare link and never an explanation (`(access-level)` appears exactly once each in 7 articles), because
  the `access-levels` zone owns it. The store-side server-notification prerequisite is one
  "before you start" sentence pointing into the Apple and Google platform zones
  (`App Store Server Notifications` in 5 files, `RTDN` in 6) rather than a procedure — that is
  `scope.md`'s auto-provisioned-setup rule applied, not a shortfall, even though a missing notification
  setup is the actual root cause of many tickets that land on `subscription-status` or
  `android-listen-subscription-changes`.
- **A platform whose SDK hasn't shipped the mechanism still gets the article.** `kids-mode-unity` keeps
  the full "What's required" and dashboard sections and replaces only the code section with
  "Support for Kids Mode in Unity is coming soon!" plus links to `kids-mode` and `kids-mode-android`.
  That is the house shape for a not-yet-supported platform in an otherwise complete family — a stub
  section, not a missing page.

## Articles
<!-- mill:auto:roster -->
| family | ios | android | react-native | flutter | unity | kmp | capacitor |
|---|---|---|---|---|---|---|---|
| deal-with-att | ios-deal-with-att |  | react-native-deal-with-att | flutter-deal-with-att | unity-deal-with-att | kmp-deal-with-att | capacitor-deal-with-att |
| identifying-users | identifying-users | android-identifying-users | react-native-identifying-users | flutter-identifying-users | unity-identifying-users | kmp-identifying-users | capacitor-identifying-users |
| kids-mode | kids-mode | kids-mode-android | kids-mode-react-native | kids-mode-flutter | kids-mode-unity | kids-mode-kmp | kids-mode-capacitor |
| listen-subscription-changes |  | android-listen-subscription-changes | react-native-listen-subscription-changes | flutter-listen-subscription-changes | unity-listen-subscription-changes | kmp-listen-subscription-changes | capacitor-listen-subscription-changes |
| refund-saver | ios-refund-saver |  | react-native-refund-saver | flutter-refund-saver | unity-refund-saver | kmp-refund-saver | capacitor-refund-saver |
| setting-user-attributes | setting-user-attributes | android-setting-user-attributes | react-native-setting-user-attributes | flutter-setting-user-attributes | unity-setting-user-attributes | kmp-setting-user-attributes | capacitor-setting-user-attributes |
| store-messages | ios-store-messages | android-store-messages | react-native-store-messages | flutter-store-messages | unity-store-messages |  | capacitor-store-messages |
| subscription-status | subscription-status |  |  |  |  |  |  |
| user | ios-user | android-user | react-native-user | flutter-user | unity-user | kmp-user | capacitor-user |
| virtual-currencies | ios-virtual-currencies | android-virtual-currencies | react-native-virtual-currencies | flutter-virtual-currencies | unity-virtual-currencies | kmp-virtual-currencies | capacitor-virtual-currencies |
| virtual-currency-balance | ios-virtual-currency-balance | android-virtual-currency-balance | react-native-virtual-currency-balance | flutter-virtual-currency-balance | unity-virtual-currency-balance | kmp-virtual-currency-balance | capacitor-virtual-currency-balance |
| virtual-currency-top-up | ios-virtual-currency-top-up |  |  |  |  |  |  |

| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| android-identifying-users | — | dev | 4 | android |
| android-listen-subscription-changes | — | dev | 4 | android |
| android-setting-user-attributes | — | dev | 4 | android |
| android-store-messages | how-to | dev | 3 | android |
| android-user | entry | dev | 0 | android |
| android-virtual-currencies | entry | dev | 0 | android |
| android-virtual-currency-balance | how-to | dev | 5 | android |
| capacitor-deal-with-att | — | dev | 0 | capacitor |
| capacitor-identifying-users | — | dev | 6 | capacitor |
| capacitor-listen-subscription-changes | — | dev | 4 | capacitor |
| capacitor-refund-saver | how-to | dev | 4 | capacitor |
| capacitor-setting-user-attributes | — | dev | 4 | capacitor |
| capacitor-store-messages | how-to | dev | 7 | capacitor |
| capacitor-user | entry | dev | 0 | capacitor |
| capacitor-virtual-currencies | entry | dev | 0 | capacitor |
| capacitor-virtual-currency-balance | how-to | dev | 5 | capacitor |
| flutter-deal-with-att | — | dev | 0 | flutter |
| flutter-identifying-users | — | dev | 6 | flutter |
| flutter-listen-subscription-changes | — | dev | 4 | flutter |
| flutter-refund-saver | how-to | dev | 4 | flutter |
| flutter-setting-user-attributes | — | dev | 4 | flutter |
| flutter-store-messages | how-to | dev | 7 | flutter |
| flutter-user | entry | dev | 0 | flutter |
| flutter-virtual-currencies | entry | dev | 0 | flutter |
| flutter-virtual-currency-balance | how-to | dev | 5 | flutter |
| identifying-users | — | dev | 5 | ios |
| ios-deal-with-att | — | dev | 0 | ios |
| ios-refund-saver | how-to | dev | 4 | ios |
| ios-store-messages | how-to | dev | 6 | ios |
| ios-user | entry | dev | 0 | ios |
| ios-virtual-currencies | entry | dev | 0 | ios |
| ios-virtual-currency-balance | how-to | dev | 5 | ios |
| ios-virtual-currency-top-up | how-to | dev | 17 | ios |
| kids-mode | — | dev | 8 | ios |
| kids-mode-android | — | dev | 5 | android |
| kids-mode-capacitor | — | dev | 6 | capacitor |
| kids-mode-flutter | — | dev | 4 | flutter |
| kids-mode-kmp | — | dev | 4 | kmp |
| kids-mode-react-native | — | dev | 6 | react-native |
| kids-mode-unity | — | dev | 11 | unity |
| kmp-deal-with-att | — | dev | 0 | kmp |
| kmp-identifying-users | — | dev | 6 | kmp |
| kmp-listen-subscription-changes | — | dev | 4 | kmp |
| kmp-refund-saver | how-to | dev | 4 | kmp |
| kmp-setting-user-attributes | — | dev | 4 | kmp |
| kmp-user | entry | dev | 0 | kmp |
| kmp-virtual-currencies | entry | dev | 0 | kmp |
| kmp-virtual-currency-balance | how-to | dev | 5 | kmp |
| react-native-deal-with-att | — | dev | 0 | react-native |
| react-native-identifying-users | — | dev | 6 | react-native |
| react-native-listen-subscription-changes | — | dev | 4 | react-native |
| react-native-refund-saver | how-to | dev | 4 | react-native |
| react-native-setting-user-attributes | — | dev | 4 | react-native |
| react-native-store-messages | how-to | dev | 6 | react-native |
| react-native-user | entry | dev | 0 | react-native |
| react-native-virtual-currencies | entry | dev | 0 | react-native |
| react-native-virtual-currency-balance | how-to | dev | 5 | react-native |
| setting-user-attributes | — | dev | 4 | ios |
| subscription-status | — | dev | 4 | ios |
| unity-deal-with-att | — | dev | 0 | unity |
| unity-identifying-users | — | dev | 6 | unity |
| unity-listen-subscription-changes | — | dev | 4 | unity |
| unity-refund-saver | how-to | dev | 4 | unity |
| unity-setting-user-attributes | — | dev | 4 | unity |
| unity-store-messages | how-to | dev | 7 | unity |
| unity-user | entry | dev | 0 | unity |
| unity-virtual-currencies | entry | dev | 0 | unity |
| unity-virtual-currency-balance | how-to | dev | 5 | unity |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **`ios-deal-with-att` is linked from `ios-system-permissions#tracking`** (sdk-flows-display, added
  2026-11-26): after a flow's ATT request, the reference sends the reader here to pass the status to
  Adapty. Renaming or removing `ios-deal-with-att` breaks that link; the other SDKs reach their
  `deal-with-att` page through the platform switcher.
- **The iOS Refund Saver calls live in two articles (2026-12-14).** `ios-refund-saver` (Users & access)
  owns the iOS SDK side: consent, preference, `getServerRefundSaverSettings`. `refund-saver` (zone
  `apple-platform`) keeps its multi-platform tabs for Flutter, React Native, Unity, Capacitor and Kotlin Multiplatform (added 2026-12-23), and links to
  `ios-refund-saver`. A change to an iOS signature or value list moves both. When another SDK ships a
  Refund Saver page, it joins the `refund-saver` family here, and its tab in `refund-saver` becomes a
  link. React Native joined on 2026-12-16 with `react-native-refund-saver` (React Native 4.8.0): its
  methods work on iOS only, and on Android they resolve without a native call (`getServerRefundSaverSettings`
  resolves `null`). The `refund-saver` sentences that named iOS alone now name iOS and React Native;
  Flutter joined them on 2026-12-17. See `rollouts/sdk-48-vc-balances-refund-saver.md`.
- **Virtual currencies is a top-level iOS category (2026-12-14, product decision).** The category holds
  `ios-virtual-currencies` (index), `ios-virtual-currency-balance` and `ios-virtual-currency-top-up`.
  The Dashboard articles `virtual-currencies`, `virtual-currency-balance` and
  `virtual-currency-quickstart` (zone `products-and-offers`) link to `ios-virtual-currency-balance` and
  name the platforms that read balances in the SDK, as one parenthetical list of links. When another SDK
  reads balances, it joins that list in all three articles, and that SDK's sidebar gets the same category.
  React Native joined on 2026-12-16 (`react-native-virtual-currencies`, `react-native-virtual-currency-balance`;
  no top-up recipe, so the category has one page). The React Native example listens to `onLatestProfileLoad`
  and calls `getProfile` once, because the event doesn't replay the latest profile to a new listener.
- **Android reads balances from SDK 4.8.0 (2026-12-16).** `android-virtual-currencies` (index) and
  `android-virtual-currency-balance` form a top-level **Virtual currencies** category with one page (no
  top-up recipe, no Refund Saver page: Android has no Refund Saver SDK methods). The Dashboard
  articles' link list names Android. The example reads the balance in `setOnProfileUpdatedListener`,
  which holds one listener (a new call replaces the old one, so the balance and the access levels share
  it), runs on the main thread, and doesn't replay the latest profile when set, so the article calls
  `getProfile` once. The SDK fetches the profile every 60 s while the app is in the foreground and at
  once on return to the foreground; `getProfile` emits to the listener too (Android 4.8 release branch,
  `LifecycleAwareRequestRunner`, `CacheRepository.saveProfile`, 2026-12-16).
- **Unity reads balances and Refund Saver settings from SDK 4.8.0 (2026-12-22).**
  `unity-virtual-currencies` (index, one page), `unity-virtual-currency-balance` and `unity-refund-saver`
  (Users & access, after `unity-store-messages`) follow the React Native pages. `VirtualCurrencies` is an
  `IReadOnlyDictionary` that is never null, only empty, and `Available` is a `long`. `Adapty.SetEventListener`
  holds one `IAdaptyEventListener` (a new call replaces the old one), and an event with no listener set is
  dropped, not kept, so the example calls `GetProfile` once and reads the balance in the listener that
  checks access levels. The example implements all four interface methods and completes promoted
  purchases in `OnReceivePromotedPurchase`, because an empty one drops a purchase. The SDK breaks one
  thing: `AdaptyRefundPreference` became a sealed class with `RawValue`, so `case` labels and `int` casts
  stop compiling. That is a `:::note` in `unity-refund-saver`, not a migration guide (rollout canon). A
  null preference fails with `WrongParam`. On Android the three methods complete without an error and
  `GetServerRefundSaverSettings` returns `null`. In `refund-saver`, the Unity tab keeps its `3.3.0+`
  label, and the prorated sentence no longer names an SDK without the value.
- **Capacitor reads balances and Refund Saver settings from SDK 4.8.0 (2026-12-17).**
  `capacitor-virtual-currencies` (index, one page), `capacitor-virtual-currency-balance` and
  `capacitor-refund-saver` mirror the React Native pages: both SDKs take their public API from `jscore`
  `4.8.0`. The differences are the Capacitor call shapes: options objects
  (`updateRefundPreference({ refundPreference })`, `updateCollectingRefundDataConsent({ consent })`), and
  `addListener` returns a promise of a handle and passes `{ profile }`. The native iOS bridge sends events
  with `retainUntilConsumed: true` and Android doesn't retain them, so the article says the event "might
  not" deliver the current profile and calls `getProfile` once. `refund-saver` had no Capacitor tab, and
  every Capacitor release has the consent and preference methods, so it gained a **Capacitor** tab with
  no version in the label. The Dashboard articles' link lists name Capacitor.
- **Flutter reads balances and Refund Saver settings from SDK 4.8.0 (2026-12-16).** `flutter-virtual-currencies`
  (index, one page), `flutter-virtual-currency-balance` and `flutter-refund-saver` mirror the React Native
  pages. `didUpdateProfileStream` is a broadcast stream with no replay (AdaptySDK-Flutter `feat/sdk-4.8`
  `lib/src/runtime/adapty_core_state.dart`), so the example calls `getProfile` once. The Refund Saver
  methods do nothing on Android, and `getServerRefundSaverSettings` returns `null` there
  (`lib/src/adapty.dart`). The Dashboard articles' link lists name Flutter.
  Re-checked against tag `4.8.0` on 2026-12-18: all of the above holds. One correction to the
  `AdaptyRefundPreference` note: "a `switch` needs a `default` case" was wrong for switch expressions,
  which take `_`, not `default`. A switch statement breaks only when the code relied on it covering every
  value (for example, each case returns), and `default:` fixes that (`dart analyze`, Dart 3.14, on a copy
  of the class; CHANGELOG 4.8.0 "A `switch` expression needs `_`"). Combined with the Capacitor PR, the
  Dashboard link lists run iOS, Android, React Native, Flutter, Capacitor.
- **Kotlin Multiplatform reads balances and Refund Saver settings from SDK 4.8.0 (2026-12-23).**
  `kmp-virtual-currencies` (index, one page), `kmp-virtual-currency-balance` and `kmp-refund-saver` mirror the
  Flutter and Unity pages. `setOnProfileUpdatedListener` holds one listener, runs on the main thread, and drops a
  profile that arrives with no listener set, so the example calls `getProfile` once. On Android the three Refund
  Saver methods return an error with `AdaptyErrorCode.DEVELOPER_ERROR` and make no native call
  (AdaptySDK-KMP `release/4.8.0` `internal/AdaptyImpl.kt`), so the page tells shared code to ignore it.
  `AdaptyRefundPreference` is a class that replaces the deprecated `AdaptyIosRefundPreference` enum: a `:::note` in
  `kmp-refund-saver`. `refund-saver` gained two Kotlin Multiplatform tabs with no version in the label, like Capacitor's: the refund methods ship in every KMP release, from the first one (3.6.0). `kmp-user` builds its guide
  list from the sidebar since this change; it was a hand-written list.
- **`Adapty.profileUpdates` (iOS 4.8.0) is documented in `subscription-status` and
  `ios-virtual-currency-balance`, not in the quickstart's `ios-check-subscription-status`**. The
  quickstart keeps the delegate (2026-12-14).

## Boundaries

- **sdk-flows-manual** — is the ticket about the ongoing state of a user's access (sdk-users-access), or about the purchase/restore call that changes that state (sdk-flows-manual)? Making the purchase is sdk-flows-manual; checking or reacting to its resulting access level afterward is sdk-users-access.
- **access-levels** — is the question about the SDK API for checking/observing a user's access level in app code (sdk-users-access), or about the access-level concept and its dashboard configuration — creating an access level, assigning it to a product (access-levels)?
- **sdk-quickstart** — is this the first-time identify call during initial setup (sdk-quickstart's quickstart-identify family), or ongoing identity/attribute/access management afterward (sdk-users-access)?
- **attribution** — is the "user tracking" question about ATT/Kids Mode privacy compliance (sdk-users-access), or about marketing attribution data itself (attribution)?

## Ticket language

Rows name a **family**, not a platform article — the roster above expands each one across the seven
platforms. Corpus-wide synonyms (access level ↔ entitlement ↔ premium access, profile ↔ customer
profile) live in `aliases.md` and are deliberately not repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "is the user premium", "unlock paid features", "check access on app launch", "does the user still have a subscription" | iOS: `subscription-status`. Every other platform: `listen-subscription-changes`. The family name differs only on iOS — an iOS ticket searched as "listen subscription changes" finds nothing. |
| "status is stale", "cached profile out of date", "how often does it sync", "poll or push" | Same pair of articles, cache section. The SDK polls the server about once a minute and the cache can't be read directly, so the answer is always "subscribe to profile updates", not "call `getProfile` in a loop". |
| "renewal/cancellation never arrives", "access didn't change after the store event" | Same pair — but the actual prerequisite is store-side server notifications (App Store Server Notifications on iOS, RTDN on Android), set up outside the SDK. Both articles state it as a "before you start" step; a ticket that stops at SDK code will keep failing. |
| "link purchases to my own user ID", "tie a StoreKit/Play transaction to an internal account", "custom auth integration" | `identifying-users`. Covers both shapes: passing the customer user ID at `activate` and calling `identify` later. Added 2026-12-13: the seven `identifying-users` pages say the server-side API can't change the customer user ID of an existing profile, and the seven `*-quickstart-identify` bullets name the condition (a profile with this customer user ID exists if the app identified it before or the server created it through the server-side API). |
| "user logged in and lost premium", "wrong user's subscription after sign-in", "log a user out" | `identifying-users`. Logout drops to a fresh anonymous profile, and after `identify` the anonymous profile's custom attributes and attribution do **not** migrate — you must resubmit them and re-request paywalls and products. That resubmission requirement is the usual root cause. |
| "same user on a new device", "subscription didn't carry over", "`subscription_started` missing", "returning users undercounted" | `identifying-users`, cross-device section. Access syncs automatically on `activate`, but a device-derived customer user ID creates a *second* profile that inherits the purchase — it fires **Access level updated**, never `subscription_started`. |
| "do I need to call restore on launch", "restore on a fresh install" | Also `identifying-users` (cross-device section): no, `activate` already syncs entitlements; the user-facing Restore button is required by App Review. The `restorePurchases` API itself is sdk-flows-manual. |
| "appAccountToken", "Apple can't match the user across installs" | `identifying-users`. Version boundary: iOS SDK 3.10.2+. |
| "obfuscated account ID", "Google Play fraud-prevention identifier" | `identifying-users` — but only on the cross-platform SDKs (React Native, Flutter, Unity, KMP, Capacitor). Hard constraint: it must be passed *together with* the customer user ID or it is silently dropped from the transaction. The native iOS/Android articles don't cover it; Android's copy sits in the SDK-installation article (sdk-quickstart). |
| "store the user's email/phone/name/gender/birthday", "push CRM fields from the app" | `setting-user-attributes`. These are a fixed allowed-key list, not custom attributes — a ticket asking for "a custom field for email" wants the built-in key. |
| "attribute rejected", "how many attributes can I set", "key naming rules", "clear/remove an attribute" | `setting-user-attributes`, limits section: 30 attributes per user, 30-char keys (alphanumerics plus `_ - .`), 50-char values, removal by passing null. Also: reading `customAttributes` back can be stale, since other devices write to the same profile. |
| "segment users by app usage", "target a paywall by user property" | `setting-user-attributes` for the SDK-side write; defining the segment that consumes it is dashboard-side and lives outside this zone. |
| "IDFA permission", "iOS 14 tracking prompt", "attribution data missing or wrong after the prompt" | `deal-with-att`. The SDK does not read the ATT status itself — you forward it via a profile update, and late forwarding is what corrupts integration data. iOS-only concern, so there is no Android article even though the cross-platform SDKs all have one. |
| "COPPA", "app rejected from the Kids Category", "disable IDFA/GAID collection", "remove AD_ID permission" | `kids-mode`. Two-part answer that tickets usually only half-know: a dashboard toggle to stop IP-address collection *plus* a build-time SDK variant (separate package/Podfile flag/manifest change per platform). Unity's article documents that support is still pending and points at the native guides. |
| "price increase popup over my paywall", "billing issue sheet interrupts onboarding", "Google Play payment declined message", "in-app messages" | `store-messages`. iOS and Android only so far. On Android the message appears only because Adapty requests it (default since SDK 4.3.0); on iOS StoreKit shows it unless the SDK runs in manual mode. |
| "where are the user/profile docs" | The `user` family — per-platform index pages with no content of their own. |

## Gaps and misses

- **React Native store messages differ from both native SDKs (2026-11-03, AdaptySDK-React-Native `dev` 4.3.0 `src/adapty-handler.ts`).** `getPendingStoreMessageTypes()` resolves `null` on Android without calling native (Google Play can't report pending messages); `[]` means nothing pending on iOS. The type filter is iOS-only and nested: `showStoreMessages({ ios: { filter } })`. The activation option is top-level `storeMessagesHandling: 'auto' | 'manual'`. The features first shipped in RN 4.3.0: the store messages and preload commits are not ancestors of tag `v4.2.0` (checked with `git merge-base --is-ancestor`), although npm published 4.2.0–4.2.3.
- **RN error 1060 arrives without a name (2026-11-03).** iOS 4.3.1 throws `billingPlanUnavailable = 1060` (`Sources/Errors/AdaptyError.swift`), and `@adapty/core` passes unknown native codes through, so `error.adaptyCode === 1060` reaches the app. Core `0726ac7`, `origin/master` and `v4.3.2` have no `1060` entry in `src/types/error.ts`, so `getErrorCode('billingPlanUnavailable')` is `undefined`. Documented in `react-native-handle-errors` as a literal-code comparison. The error lives in the errors zone, but is recorded here next to the other RN 4.3.0 findings.
- **RN commitment and profile fields have no per-field home (2026-11-03).** `billingPlan`, `commitmentInfo` and the top-level `offerId` (with `android.offerId` deprecated) on profile access levels and subscriptions were documented only in the generated reference, since `*-sdk-models` articles aren't edited. As of 2026-11-04, `billingPlan` and `commitmentInfo` are covered for iOS and React Native in `set-up-12-month-commitment`, under `Show commitment progress in your app`. The top-level `offerId` stays reference-only. Checked with `grep -n "offerId\|billingPlan" src/content/docs/react-native/*.mdx`.
- **Detect a commitment plan by value, never by presence (2026-11-04, iOS `4.3.2`, Android `4.3.1`, `@adapty/core` `4.3.2`).** On `Subscription`, a missing `billingPlan` becomes upfront on both native SDKs (`Sources/Profile/Entities/AdaptyProfile.Subscription.swift`, `adapty/.../utils/ProfileMapper.kt`), although the core comment says "Set for App Store purchases only". On `AccessLevel` it stays optional. The fields first appear in tag `4.3.0` on iOS and Android (absent at `4.2.2`). `android.offerId` is deprecated in core, and no article outside `react-native-sdk-models` uses it (`grep -rnE "android\??\.offerId"`).
