---
zone: sdk-flows-display
sources: [android-sdk, capacitor-sdk, flutter-sdk, ios-sdk, jscore, kmp-sdk, rn-sdk, unity-sdk]
reviewed_shape:
reviewed_at:
---

## What this is

The "Flows & paywalls" category of each platform SDK — the app code that presents a Flow-Builder-made flow (a paywall, or an onboarding-with-paywall) to the user: fetching a Flow & Paywall Builder paywall, presenting it, handling the actions and events it fires, localizing it, using fallback paywalls when the network is unavailable, presenting a web paywall from the SDK, and troubleshooting why a builder paywall won't render. It's the mobile-app side of Flow & Paywall Builder — the dashboard-built flow is data the SDK downloads and renders natively on device.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Flow & Paywall Builder > Other builder labels | builder | — | android-system-permissions, capacitor-handle-permissions, capacitor-handling-events, capacitor-present-flows-in-observer-mode (+10) | flow-design, flow-logic, migration-from-competitors | 0 |
| Flow & Paywall Builder > Interactions tab | builder | — | android-handle-permissions, android-system-permissions, capacitor-handle-permissions, flutter-handle-permissions (+5) | flow-design, flow-logic, getting-started, paywalls-legacy | 0 |
| Flow & Paywall Builder > Variables | builder | — | android-stripe-payment-sheet, flutter-stripe-payment-sheet, ios-stripe-payment-sheet, react-native-stripe-payment-sheet | flow-design, flow-logic | 0 |
| Flow & Paywall Builder > Settings that elements share | builder | — | capacitor-handle-paywall-actions, flutter-handle-paywall-actions | apple-platform, flow-design, flow-logic | 0 |
<!-- /mill:auto -->

## Sources of truth

Four classes of claim, four different places to read.

**1. "What is the method called, what does it take, what does it return."** The platform SDK repo at
the ref named in `platforms.md` / `sources.md` — never the local clone's checked-out branch, which on
several of these repos is task-specific and behind its own remote. Two layout facts this zone needs
that the registry doesn't carry, because on every native platform the presentation API sits in a
different module from the core fetch API:

- **ios-sdk** — fetch in `Sources/` (`getFlow`, `getFlowForDefaultAudience`:
  `Sources/Placements/Adapty+Placements.swift`, `Sources/Adapty+Completion.swift`); the entire
  presentation surface in a separate top-level directory, `Sources.AdaptyUI/` (`getFlowConfiguration`
  at `Sources.AdaptyUI/AdaptyUI+Public.swift:297`). Confirmed on `origin/master`.
- **android-sdk** — presentation is the `adapty-ui` module:
  `adapty-ui/src/main/java/com/adapty/ui/AdaptyUI.kt` (`getFlowConfiguration` at line 166, on
  `origin/master`).
- **kmp-sdk** — the committed ABI dumps `adapty/api/adapty.klib.api` and
  `adapty/api/android/adapty.api` are the fastest complete read of the public surface: every
  `AdaptyUI` entry point with its full parameter list in one file. Read them at
  `origin/release/4.0.0`; `origin/main` is still v3.
- **rn-sdk / capacitor-sdk plus jscore** — split, and *both* halves are needed for this zone. The
  function the doc names lives in the platform repo (`src/ui/create-flow-view.ts` in
  `AdaptySDK-React-Native`); its parameter *shape* is a `jscore` type (`src/ui-builder/types.ts`).
  `jscore`'s `cross_platform.yaml` is the bridge contract — it enumerates every request and event the
  wrappers can carry (`AdaptyUICreateFlowView.Request`, `FlowViewEvent.*`) and is the tie-breaker when
  a wrapper's own types look narrower than the native surface.

  Two things about *which* `jscore` ref to read, learned 2026-08-14 while documenting RN 4.0.3:

  - **The wrapper pins core to an exact commit SHA, and that SHA is usually on no branch.** RN's
    `package.json` on `origin/release/4.0.3` reads
    `"@adapty/core": "4.0.2-dev.7f2916d50c20823a81b13bead46906975bdf70d4"`, which `git cat-file -t`
    cannot resolve in the local `jscore` clone. `git fetch origin <sha>` and then reading
    `FETCH_HEAD:<path>` is what makes the shipped surface readable. Reading a branch tip instead is how
    this project previously documented a stale API — the pinned SHA *is* the release, so prefer it over
    `origin/master` whenever the two disagree.
  - **`jscore`'s `origin/release/capacitor` branch is a decoy — never read it to learn what Capacitor
    ships.** It looks authoritative and is stale: on 2026-08-14 it still declared
    `onAppeared: () => EventHandlerResult` and a narrower `FlowEventView` (`id` plus optional
    `placementId`/`variationId`, no `locale`), and `git merge-base --is-ancestor` puts both locale
    commits (`e96aefd`, `da747f1`) *outside* it, so it predates core v4.0.1. What Capacitor actually
    ships is whatever its own `package.json` pins: `AdaptySDK-Capacitor` `origin/master`
    (`4.0.1-beta.1`) pins the published `@adapty/core: 4.0.1` and does carry the locale work —
    `FlowViewController.locale` sits at `src/ui-builder/flow-view-controller.ts:52`. The rule for both
    JS wrappers is the same and has no exception: read the wrapper's core pin, then read that ref.
    A first pass at this note read the branch instead and concluded the two wrappers' event payloads
    had diverged into different shapes, when Capacitor was simply one core version behind.
- **flutter-sdk** — `lib/src/`, where the deprecation strings themselves carry facts worth quoting:
  `lib/src/adapty.dart` deprecates the `locale` argument of `getFlow`/`getFlowForDefaultAudience` with
  the reason attached ("the locale is applied when the flow view is built — pass it to
  AdaptyUI.createFlowView or AdaptyUIFlowPlatformView instead").

The per-platform generated reference sites (`swift.adapty.io`, `android.adapty.io`, `kmp.adapty.io`,
`capacitor.adapty.io`, `unity.adapty.io`) are downstream of those repos, not an independent check.
They are a citation target only, and used sparingly — about ten such links across all 69 articles.

**2. Which events and callbacks exist.** The observer/delegate/resolver declaration itself, not the
doc's section list and not the migration guide that announced it. iOS: `AdaptyFlowControllerDelegate`
and `AdaptyObserverModeResolver`, both in `Sources.AdaptyUI/AdaptyUI+Public.swift` (lines 50 and 220).
KMP: the ABI dump above, which also names the registration calls (`setFlowsEventsObserver`,
`setObserverModeResolver`, `setSystemRequestsHandler`). Cross-platform: the `FlowViewEvent.*`
definitions in `jscore`'s `cross_platform.yaml`.

**2a. What an analytics event carries.** Added 2026-09-07 while writing the `flow-input` family. The
SDK owns only the *delivery* of the analytics callback; the event names and their parameters are
compiled into the flow by the builder when it is published — `git grep flow_user_input` over every tag of
`AdaptySDK-iOS` finds nothing; the event definitions and firing rules live in Adapty's closed-source
builder code (verified against builder code as rolled out to production, 2026-09-07). Two customer-facing events exist, `flow_user_input`
and `flow_screen_showed`, and the params map is **flat**: `name`, `instanceId`, `isBackendEvent`,
`isCustomerEvent`, `element_id`, `element_type`, then `value` *or* `item_ids` + `item_titles`. There
is no `payload` string and no `version` field — an earlier draft documented both; they never shipped.
Each SDK gates on `isCustomerEvent` and forwards the map untouched: iOS
`Sources.UIBuilder/UIState/AdaptyUIActionHandler.swift:62-77`, Android
`adapty-ui/src/main/java/com/adapty/ui/internal/store/FlowReducer.kt:356`; both identical between the
platform's first v4 tag and HEAD, so the SDK floor for this feature is "first v4" on all seven
(4.0.0 for iOS, Android, Flutter, React Native; 4.0.0-beta.1 for Capacitor, Unity, KMP; all tagged
2026-07-10 … 07-31). Three per-wrapper shape facts that a sibling article cannot tell you: Android
delivers JSON numbers to the listener as `Double` before 4.3.0, and from 4.3.0 delivers whole numbers
inside the `Long` range as `Long`, keeping fractional and out-of-range values as `Double` — so a picker's
Unix-milliseconds value arrives as `Long` (2026-10-26, Android SDK 4.3.0 release branch:
`FlowReducer` now runs `normalizeJsonNumbers` on the listener path too; corrects this brief's earlier
"fix planned for 4.2"); Unity decodes into `Dictionary<string, object>` with Newtonsoft and no loose
converter (`Runtime/Adapty.Events.cs:424`, `Runtime/Serialization/AdaptyJson.cs:96-115`), so arrays
arrive as `JArray` and the listener signature is `IReadOnlyDictionary<string, object>`. **Corrected
2026-11-30** (this sentence said integers arrive as `long`): every JSON number arrives as `double` on both
platforms, in 4.1 and 4.3 alike (AdaptySDK-Unity `release/4.3.0`,
`tests/AdaptySDK.NextTests/EventDispatchTests.cs`, which asserts `TypeOf<double>`). The Android SDK 4.3.0
`Long` change doesn't reach C#, because the parameters cross the bridge as JSON; KMP hands the whole map over as one JSON string
(`paramsJsonString`). No SDK has a working way to write into a running flow. **Corrected 2026-11-18**
(this sentence said that no SDK exposes one): iOS 4.4.0 and Android 4.4.0 both have a public
`AdaptyUI.FlowConfiguration.sendAppMessage` (AdaptySDK-iOS 4.4.0
`Sources.AdaptyUI/Paywalls/Rendering/AdaptyFlowConfiguration.swift:220`; AdaptySDK-Android 4.4.0
`adapty-ui/src/main/java/com/adapty/ui/AdaptyUI.kt`, the `sendAppMessage` doc comment), and a custom
element's context can send a message too. But the flow script that the builder compiles ignores both
events (builder and transformer code, 2026-11-17). The docs don't mention `sendAppMessage`, on purpose.
The callback has no return channel except React Native/Capacitor's `EventHandlerResult` boolean, which
only closes the view (`jscore` `src/ui-builder/types.ts:27`).

**Added 2026-12-22, seen on the iOS simulator and the Android emulator; builder change in production
since 2026-12-23:** `flow_screen_showed` gains a `screen_name` param, the
screen name from the builder's **Screens** panel (the same value the flow config keeps as the screen's
name). The builder compiles it into every screen's event whatever **Send screen shown events** is;
that setting governs only the `adapty_screen_shown` custom action. No SDK change: every first-v4 tag
forwards extra params to the callback (iOS 4.0.0 `AdaptyUIStateActionHandler.swift:434-437`, Android
4.0.0 `FlowReducer.kt:354-368`). A flow version published before the builder change sends the event
without it. Adapty's own flow metrics keep grouping screen rows by screen ID, so the docs tell readers
to key funnels on `instanceId` and treat `screen_name` as a label (a rename changes it). The value is
the same normalized name that the `adapty_screen_shown` action sends and that the app passes as
`screen_name` to open a flow on a screen, so the docs let an app resume from the last
`flow_screen_showed` with **Send screen shown events** off. The 7 screen-views samples read it. Checked in
host apps on iOS SDK 4.8.0 and Android SDK 4.8.1 and 4.0.0, with the setting on and off.

**Corrected 2026-12-22** (section 2a said that each SDK forwards the map untouched): from 4.4.0, iOS and
Android remove `isBackendEvent` and `isCustomerEvent` before the callback of the app gets the map (iOS
`AdaptyUIActionHandler.swift`, Android `FlowReducer.kt`, `analyticsRoutingFlags`). iOS 4.3.2 and Android
4.3.4 still pass both flags.

**3. Everything the SDK does not own** — which in this zone is most of the interesting behaviour,
because the flow is dashboard-authored data that the SDK only renders. Adapty's backend owns
(closed-source, not citable here — confirm with the product team; checked against backend code):

- the view configuration and the flow's localization set, whose default locale defaults to `en`;
- whether a flow can render on device at all — a flow version moves through several publication
  states before it reaches `published`, and a version that was never published has no publication
  status at all.

The dashboard owns builder control labels, with a trap this zone walks into: **"Show on
device" is a legacy-Paywall-Builder control.** In the dashboard code the label exists only in the
legacy Paywall Builder; the Flow & Paywall Builder has no such control (dashboard code, checked
when this brief was written). All seven `troubleshoot-paywall-builder` articles answer a failed configuration fetch with
that toggle — right for a Paywall Builder paywall, unverified for a flow, where the publication
pipeline above is what to check.

**Corrected 2026-11-23: for SDK v4 flows, the device picks the localization, not the backend.** This
brief said *which* localization a user ends up with is decided in the backend. That holds only for SDK
3.x paywalls and for onboardings: the v4 flow endpoints take no locale, and the server-side matcher now
serves only the legacy paywall endpoints (backend code, 2026-11-23). `getFlow` itself carries no UI
localizations: its response points at a per-layout UI schema, which the SDK downloads (or reads from
cache) with every localization in it only when it builds the view, inside `getFlowConfiguration` or a
wrapper's `createFlowView` (`AdaptySDK-iOS` `Sources/Backend/Fallback+Backend/Requests/FetchUISchemaRequest.swift`,
checked 2026-11-23). The localization articles said "`getFlow` returns the flow with all of its
localizations" until 2026-11-23; don't reintroduce it. `getFlow` does return the remote configs of
every locale.
**Changed in iOS 4.6.0 (2026-12-02): one localization per download.** When the flow response lists
`ui_schema.locales` (and `default_locale`), the SDK resolves the locale *before* the download and
requests a layout that carries only that localization and the default one (`AdaptySDK-iOS` 4.6.0
`Sources/Placements/UIBuilder/Adapty+UIBuilder.swift`; backend code, 2026-12-02). The backend omits the
list for old Paywall Builder paywalls and for flows whose layouts list different locales: those still
download every localization and resolve afterwards, so the legacy single-language rule for old
paywalls is intact (the pre-download path hard-codes `isLegacyVersion: false`, which is safe only
because of that omission). The custom resolver now runs before the download, against the response's
locale list. The disk cache keeps one locale per layout: a `preferredLocales` change that resolves to
another locale downloads the layout again. Android 4.5.0 and every wrapper release still download every
localization (checked 2026-12-02).
On iOS, 4.0–4.4 looked up the passed code exactly (case-sensitive, no `_`/`-` folding; a miss gave the
default localization; no code asked for `en`). iOS 4.5.0 picks with a resolver (`preferredLocales` +
`localizationStrategy`, `AdaptySDK-iOS` `release/4.5.0`,
`Sources.UIBuilder/UISchema/LocalizationResolver/`): `.auto` applies Apple's
`Bundle.preferredLocalizations` to schema format 4.8+ (every Flow & Paywall Builder flow) and the old
server rule (first language only, lowercased, prefix truncation) to old Paywall Builder paywalls served
from a paywall placement (format below 4.8). `AdaptyLocale.normalizedIdentifier` still exists
(`Sources/Placements/Entities/AdaptyLocale.swift`) but no longer decides a flow's localization on 4.5.
Other platforms except Android weren't re-checked: read their SDK before stating their outcome.
Android 4.5.0 (SDK source, 2026-11-26) has the same shape: `preferredLocales: List<String>` is required,
and `AdaptyUiLocalizationStrategy` offers `Auto`, `System`, `Legacy`, and `Custom(resolver, fallbackResolver)`.
`System` asks Android resource selection: language and script must match, then the closest region wins
(`es-MX` > `es-419` > `es`), with the synonyms `tl`/`fil`, `no`/`nb`, `mo`/`ro`. Below API 24, for
each preferred locale, the SDK first checks for an exact match. If none exists, it selects the first
flow localization with the same language and script. `Auto` uses
`Legacy` below schema format 5.0.0, the same split as iOS in practice (old Paywall Builder paywalls only).
`Legacy` lowercases the passed code and drops subtags from the end, but compares the flow's IDs as
written. Android differs from iOS on Cantonese and Norwegian: `yue` gets no `zh-Hant`, `zh-Hant-HK`
gets no `yue`, and `nn`/`nb` don't match each other. A custom resolver runs on the main thread,
answers through a callback, and gets the flow's locales in the flow's order. Native Android still can't
read the displayed localization (`FlowConfiguration.localizationId` is internal), but a VERBOSE log line
`getFlowConfiguration: preferredLocales = …, strategy = … -> <id>` names it.
The recommended list is `LocaleListCompat.getAdjustedDefault()` (the app language that the user set,
else the device languages); `LocaleManagerCompat.getSystemLocales(context)` gives the device languages
on every Android version (androidx.core bytecode, 2026-11-26).

Asset, timer, and custom-tag **IDs** (`hero_image`, `hero_video`, dashboard-assigned custom media IDs,
Timer IDs) are authored in the builder — the SDK only keys off the strings. A claim about which IDs
exist belongs to `flow-design`'s sources, not to any repo listed here.

**4. Claims that must never be inferred from a neighbouring platform's article.** Seven near-identical
articles per topic make "the iOS article says X" the cheapest and most dangerous move available in
this zone. Three claim classes have already broken exactly that way, and all three defects are in the
corpus right now:

- **Which call a parameter belongs to — and it now differs per platform, so there is no corpus-wide
  answer to quote.** Verified 2026-08-11: Flutter's `getFlowForDefaultAudience` takes `String? locale`
  (`AdaptySDK-Flutter` `lib/src/adapty.dart`), while KMP's `createFlowView` takes no string at all — its
  ABI dump reads
  `createFlowView(AdaptyFlow, Duration?, Boolean, Map<String,String>?, Map<String,LocalDateTime>?, Map<String,AdaptyCustomAsset>?, Map<ProductIdentifier,PurchaseParameters>?)`
  (`AdaptySDK-KMP` `adapty/api/adapty.klib.api:1672`). On those two, locale is a parameter of the
  *fetch*, and their `*-localizations-and-locale-codes` articles are **correct** to say `createFlowView`
  takes no locale parameter; a first pass at this brief wrongly called them wrong by citing a locale
  param that lives on the fetch call.
  **Corrected 2026-08-14 — the generalization no longer holds for React Native.** `git log --oneline
  origin/master` in `AdaptySDK-JS-Core` shows `e96aefd feat(flow): add locale to
  CreateFlowViewParamsInput` and `da747f1 feat(flow): expose locale on AdaptyUiView` landing below
  `a98f216 chore: bump version to 4.0.1`, so core v4.0.1 → RN 4.0.2 puts `locale` on view creation and
  `locale?` on the returned `FlowViewController`. `react-native-localizations-and-locale-codes`
  documents that, correctly, and it is this brief that was stale. Capacitor has the same locale work
  via core 4.0.1 (see the `release/capacitor` decoy note in bullet 1 above). KMP and Flutter were not
  re-checked on 2026-08-14, so treat the
  2026-08-11 finding as still standing for them. The lesson survives the correction, only narrower:
  check which method a parameter hangs off **on the platform you are writing**, before writing that a
  doc is stale.
- **The outcome of omitting an optional argument.** One question, three answers inside one family:
  `localizations-and-locale-codes` (iOS) says the flow "renders in `en`, or in its default locale if
  the flow has no `en` localization"; `android-localizations-and-locale-codes` says "renders in its
  default locale"; the other four say "default locale — on iOS, in `en` when the flow has an English
  localization." `jscore`'s own docstring on that field says only "the flow's default localization is
  used." Settle it against the backend catalogue, not against a sibling.
  **Settled for iOS 2026-11-23** (`AdaptySDK-iOS` `master` and `release/4.5.0`): 4.0–4.4 with no code
  asked for `en` (`AdaptyLocale.defaultPlacementLocale`) and fell back to the default, so the iOS
  article was right for those versions; 4.5.0 with an empty `preferredLocales` shows the flow's default
  localization. The other six weren't re-checked.
- **Property names on the "same" object.** The remote-config entry is `dictionary` on iOS, `dataMap`
  on Android and KMP, `lang`/`data` on React Native and Capacitor, `data`/`dictionary` on Flutter. A
  property name is a per-wrapper fact; read that wrapper.

Read `platforms.md` before writing any v4 sentence here. Unity is this zone's v3-only surface: none of
its nine articles carries an `<SDKv4>` block, and `unity-paywalls` still heads its card list "Adapty
Paywall Builder" where the other six entry pages say "Adapty Flow & Paywall Builder."
**Corrected 2026-09-07 — stale.** `rg -c '<SDKv4>'` over the nine Unity articles on `main` finds a
block in five (`unity-present-paywalls`, `unity-get-pb-paywalls`, `unity-handling-events`,
`unity-handle-paywall-actions`, `unity-localizations-and-locale-codes`); `unity-paywalls` line 12
already reads "Adapty Flow & Paywall Builder"; and `AdaptySDK-Unity` carries the flow API from
tag `4.0.0-beta.1` (2026-07-31) through `4.1.1`. Unity is v4-beta here, not v3-only.

## What we document, what we don't

Only the delta from `scope.md`; its corpus-wide rules are not restated.

- **At depth: the call sequence a builder-rendered flow needs, per platform, and nothing past it.**
  Fetch (`get-pb-paywalls`), create and present the view (`present-paywalls`), the event surface
  (`handling-events`), the button/action callback (`handle-paywall-actions`), plus three side
  capabilities (`localizations-and-locale-codes`, `use-fallback-paywalls`, `web-paywall`). Full
  parameter tables for the methods this zone owns are written inline — `get-pb-paywalls` carries three
  in its v4 block alone — and the generated reference site is linked only for a type's exhaustive
  property list.
- **`troubleshoot-paywall-builder` is not a general troubleshooting reference.** Six of the seven carry
  the same two causes and nothing else (configuration fetch fails → the **Show on device** toggle;
  doubled view count → a manual `logShowFlow`/`logShowPaywall` call for a paywall from the old Paywall
  Builder, whose views the SDK already reports; for a Flow & Paywall Builder flow the call doesn't double
  views but breaks view attribution and makes **Views** approximate, per `how-adapty-analytics-works`), then close with an "Other issues" section pointing at the platform's migration
  guides; KMP has only the two causes. A new symptom either fits that shape — one issue, one reason,
  one solution — or it belongs in the article that owns the mechanism.
- **The boundary against `sdk-flows-manual` is who renders, and it decides what gets written, not just
  where it lives.** Same reader, same three steps: fetch, show, buy. When Adapty renders, everything
  the developer writes is a **handler** — this zone documents the callback the rendered view invokes,
  what the view does before and after it, and how to register it. When the developer renders, they
  write the **call** (`getPaywallProducts`, `makePurchase`, `restorePurchases`), and that is
  `sdk-flows-manual`, even when the paywall came out of Flow & Paywall Builder. The corpus holds this line
  precisely today: grep all 69 articles for `makePurchase|restorePurchases` and every one of the 20
  hits is a row in a callback table ("Invoked when `Adapty.makePurchase()` completes successfully").
  Not one article shows a purchase call as a step, and a new one must not. **On iOS, that quoted row was
  wrong** (corrected in `ios-handling-events` and `ios-present-paywalls` on 2026-11-18):
  `didFinishPurchase` also fires for `.userCancelled`, a StoreKit `paymentCancelled` included, and for
  `.pending`; only other errors reach `didFailPurchase` (AdaptySDK-iOS 4.4.0
  `Sources.AdaptyUI/Paywalls/Logic/AdaptyUIBuilder+Logic.swift:122-155`). The other platforms' rows,
  such as `capacitor-handling-events` and `react-native-handling-events-1`, still say "completes
  successfully" and were not checked.
- **Observer mode is the same rule under pressure.** `present-flows-in-observer-mode` (iOS:
  `ios-present-paywall-builder-paywalls-in-observer-mode`) documents the resolver and its
  start/finish callbacks, then stops: activating with `observerMode` links out to the platform's
  installation article, and reporting the transaction is a closing `:::warning` linking
  `report-transactions-observer-mode` in `sdk-flows-manual`. Don't absorb either half.
- **Mentioned and linked, never explained here:** the builder-side authoring of whatever is being
  displayed (`adapty-paywall-builder` 30 links from this zone, `paywall-buttons` 17, `custom-media`
  13 — all `flow-design`/`flow-logic`); the fallback file's contents and how to obtain it
  (`fallback-paywalls`, `local-fallback-paywalls`, `fallback-flows`); and the web paywall's dashboard
  configuration, which is this zone's single most-linked outbound target (`web-paywall`, 39 links,
  owned by `paywalls-legacy`).
- **How thin a per-platform article may get, and the two mechanisms that decide whether that's safe.**
  A reusable, when drift would be a defect: `FallbackPaywallIntroduction` carries the concept and the
  "download the files first" prerequisite into all eight fallback articles, which is why five of them
  are a single `## Configuration` section — where the file goes, one `setFallback` call, done.
  `PaywallAction` carries the "you must also implement button handling" pointer into five of the seven
  `handling-events` articles. `SampleApp` appears in 18 of the 69. **Hand-copied prose, where nobody
  made a reusable, is the failure mode:** the whole front half of the
  `localizations-and-locale-codes` family ("Why this is important", "Locale code standard at Adapty",
  "Locale code matching") is platform-independent and duplicated verbatim across all seven files with
  no snippet behind it. Treat platform-independent prose with no reusable behind it as seven copies to
  edit, not one.
- **The seven `paywalls` entry pages carry no prose.** All seven are `CustomDocCardList` routing
  between builder-rendered and manual, plus one `:::tip`. That is the intended shape — don't grow them
  into overviews.
- **31 of the 69 articles document two API generations in one file.** `<SDKv4>`/`<SDKv3>` wrap the
  whole article (each of the 31 contains exactly one `<SDKv4>`), the reader picks a generation with the
  tab switcher wired up in `src/pages/[...slug].astro`, and `scripts/generate-md.mjs` unwraps v4 while
  prefixing v3 with an LLM warning for the markdown export. Two scope consequences: the v3 block is
  maintained legacy text that a v4 edit usually leaves untouched, so decide explicitly rather than
  deleting it; and a version block cannot wrap a single section, so "document this for v4 only" means
  restructuring the article, not adding a third wrapper.
- **Per-kind permission facts live in the two platform references** (review of 2026-11-28). What each
  permission kind shows users, its `Info.plist` keys, capabilities, manifest permissions and API
  levels, and the native result → answer → section → outcome table are written once per platform, in
  `ios-system-permissions` and `android-system-permissions`; their H3 ids equal the wire values.
  `flow-permissions` (**Request permissions in a flow**, zone `flow-logic`) keeps the table of
  permissions you can request and the platform-independent setup. The seven `*-handle-permissions`
  guides carry the handler code, SDK minimums, the declaration table, the wrapper's plugin table and
  status mapping, testing, and one pointer sentence in `## Declare the permissions`. The references
  hold no Adapty SDK identifiers (no `AdaptyPermission`, `onShowRequestPermission`, `handlePermission`)
  and no minimum Adapty SDK versions: those differ per SDK. Third-party plugin mappings
  (permission_handler, react-native-permissions, Capacitor plugins, Unity APIs, moko-permissions) live
  only in the matching guide's `## Request each permission` section (KMP: `## If your app uses
  moko-permissions`). Each guide has `## Code for each permission`, with one H3 for each of push
  notifications, camera, and location while using the app: the reference's heading text and wire-value
  id, a pointer to the reference of the platform, and one self-contained code block.

## Articles
<!-- mill:auto:roster -->
| family | ios | android | react-native | flutter | unity | kmp | capacitor |
|---|---|---|---|---|---|---|---|
| android-system-permissions |  | android-system-permissions |  |  |  |  |  |
| flow-input | ios-flow-input | android-flow-input | react-native-flow-input | flutter-flow-input | unity-flow-input | kmp-flow-input | capacitor-flow-input |
| flow-screen-views | ios-flow-screen-views | android-flow-screen-views | react-native-flow-screen-views | flutter-flow-screen-views | unity-flow-screen-views | kmp-flow-screen-views | capacitor-flow-screen-views |
| flow-start-screen | ios-flow-start-screen | android-flow-start-screen | react-native-flow-start-screen | flutter-flow-start-screen |  | kmp-flow-start-screen | capacitor-flow-start-screen |
| get-pb-paywalls | get-pb-paywalls | android-get-pb-paywalls | react-native-get-pb-paywalls | flutter-get-pb-paywalls | unity-get-pb-paywalls | kmp-get-pb-paywalls | capacitor-get-pb-paywalls |
| handle-paywall-actions | handle-paywall-actions | android-handle-paywall-actions | react-native-handle-paywall-actions | flutter-handle-paywall-actions | unity-handle-paywall-actions | kmp-handle-paywall-actions | capacitor-handle-paywall-actions |
| handle-permissions | ios-handle-permissions | android-handle-permissions | react-native-handle-permissions | flutter-handle-permissions | unity-handle-permissions | kmp-handle-permissions | capacitor-handle-permissions |
| handling-events | ios-handling-events | android-handling-events |  | flutter-handling-events | unity-handling-events | kmp-handling-events | capacitor-handling-events |
| handling-events-1 |  |  | react-native-handling-events-1 |  |  |  |  |
| ios-system-permissions | ios-system-permissions |  |  |  |  |  |  |
| localizations-and-locale-codes | localizations-and-locale-codes | android-localizations-and-locale-codes | react-native-localizations-and-locale-codes | flutter-localizations-and-locale-codes | unity-localizations-and-locale-codes | kmp-localizations-and-locale-codes | capacitor-localizations-and-locale-codes |
| paywalls | ios-paywalls | android-paywalls | react-native-paywalls | flutter-paywalls | unity-paywalls | kmp-paywalls | capacitor-paywalls |
| present-flows-in-observer-mode |  |  | react-native-present-flows-in-observer-mode | flutter-present-flows-in-observer-mode | unity-present-flows-in-observer-mode | kmp-present-flows-in-observer-mode | capacitor-present-flows-in-observer-mode |
| present-paywall-builder-paywalls-in-observer-mode | ios-present-paywall-builder-paywalls-in-observer-mode |  |  |  |  |  |  |
| present-paywalls | ios-present-paywalls | android-present-paywalls | react-native-present-paywalls | flutter-present-paywalls | unity-present-paywalls | kmp-present-paywalls | capacitor-present-paywalls |
| stripe-payment-sheet | ios-stripe-payment-sheet | android-stripe-payment-sheet | react-native-stripe-payment-sheet | flutter-stripe-payment-sheet |  |  |  |
| troubleshoot-paywall-builder | ios-troubleshoot-paywall-builder | android-troubleshoot-paywall-builder | react-native-troubleshoot-paywall-builder | flutter-troubleshoot-paywall-builder | unity-troubleshoot-paywall-builder | kmp-troubleshoot-paywall-builder |  |
| use-fallback-paywalls | ios-use-fallback-paywalls | android-use-fallback-paywalls | react-native-use-fallback-paywalls | flutter-use-fallback-paywalls | unity-use-fallback-paywalls | kmp-use-fallback-paywalls | capacitor-use-fallback-paywalls |
| use-fallback-paywalls-expo |  |  | react-native-use-fallback-paywalls-expo |  |  |  |  |
| use-fallback-paywalls-pure |  |  | react-native-use-fallback-paywalls-pure |  |  |  |  |
| web-paywall | ios-web-paywall | android-web-paywall | react-native-web-paywall | flutter-web-paywall |  |  | capacitor-web-paywall |
| web-paywalls |  |  |  |  | unity-web-paywalls | kmp-web-paywalls |  |

| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| android-flow-input | — | dev | 10 | android |
| android-flow-screen-views | — | dev | 4 | android |
| android-flow-start-screen | how-to | dev | 7 | android |
| android-get-pb-paywalls | — | dev | 9 | android |
| android-handle-paywall-actions | — | dev | 9 | android |
| android-handle-permissions | — | dev | 16 | android |
| android-handling-events | — | dev | 9 | android |
| android-localizations-and-locale-codes | — | dev | 17 | android |
| android-paywalls | entry | dev | 4 | android |
| android-present-paywalls | — | dev | 9 | android |
| android-stripe-payment-sheet | — | dev | 10 | android |
| android-system-permissions | reference | dev | 28 | android |
| android-troubleshoot-paywall-builder | — | dev | 3 | android |
| android-use-fallback-paywalls | — | dev | 1 | android |
| android-web-paywall | — | dev | 3 | android |
| capacitor-flow-input | — | dev | 10 | capacitor |
| capacitor-flow-screen-views | — | dev | 4 | capacitor |
| capacitor-flow-start-screen | how-to | dev | 7 | capacitor |
| capacitor-get-pb-paywalls | — | dev | 9 | capacitor |
| capacitor-handle-paywall-actions | — | dev | 8 | capacitor |
| capacitor-handle-permissions | — | dev | 16 | capacitor |
| capacitor-handling-events | — | dev | 6 | capacitor |
| capacitor-localizations-and-locale-codes | — | dev | 17 | capacitor |
| capacitor-paywalls | entry | dev | 4 | capacitor |
| capacitor-present-flows-in-observer-mode | — | dev | 2 | capacitor |
| capacitor-present-paywalls | — | dev | 9 | capacitor |
| capacitor-use-fallback-paywalls | — | dev | 4 | capacitor |
| capacitor-web-paywall | — | dev | 3 | capacitor |
| flutter-flow-input | — | dev | 10 | flutter |
| flutter-flow-screen-views | — | dev | 4 | flutter |
| flutter-flow-start-screen | how-to | dev | 7 | flutter |
| flutter-get-pb-paywalls | — | dev | 11 | flutter |
| flutter-handle-paywall-actions | — | dev | 9 | flutter |
| flutter-handle-permissions | — | dev | 19 | flutter |
| flutter-handling-events | — | dev | 9 | flutter |
| flutter-localizations-and-locale-codes | — | dev | 17 | flutter |
| flutter-paywalls | entry | dev | 4 | flutter |
| flutter-present-flows-in-observer-mode | — | dev | 2 | flutter |
| flutter-present-paywalls | — | dev | 11 | flutter |
| flutter-stripe-payment-sheet | — | dev | 11 | flutter |
| flutter-troubleshoot-paywall-builder | — | dev | 3 | flutter |
| flutter-use-fallback-paywalls | — | dev | 1 | flutter |
| flutter-web-paywall | — | dev | 2 | flutter |
| get-pb-paywalls | — | dev | 11 | ios |
| handle-paywall-actions | — | dev | 8 | ios |
| ios-flow-input | — | dev | 11 | ios |
| ios-flow-screen-views | — | dev | 4 | ios |
| ios-flow-start-screen | how-to | dev | 7 | ios |
| ios-handle-permissions | — | dev | 15 | ios |
| ios-handling-events | — | dev | 16 | ios |
| ios-paywalls | entry | dev | 4 | ios |
| ios-present-paywall-builder-paywalls-in-observer-mode | — | dev | 2 | ios |
| ios-present-paywalls | — | dev | 9 | ios |
| ios-stripe-payment-sheet | — | dev | 11 | ios |
| ios-system-permissions | reference | dev | 33 | ios |
| ios-troubleshoot-paywall-builder | — | dev | 3 | ios |
| ios-use-fallback-paywalls | — | dev | 1 | ios |
| ios-web-paywall | — | dev | 5 | ios |
| kmp-flow-input | — | dev | 10 | kmp |
| kmp-flow-screen-views | — | dev | 4 | kmp |
| kmp-flow-start-screen | how-to | dev | 7 | kmp |
| kmp-get-pb-paywalls | — | dev | 9 | kmp |
| kmp-handle-paywall-actions | — | dev | 12 | kmp |
| kmp-handle-permissions | — | dev | 17 | kmp |
| kmp-handling-events | — | dev | 16 | kmp |
| kmp-localizations-and-locale-codes | — | dev | 17 | kmp |
| kmp-paywalls | entry | dev | 4 | kmp |
| kmp-present-flows-in-observer-mode | — | dev | 2 | kmp |
| kmp-present-paywalls | — | dev | 17 | kmp |
| kmp-troubleshoot-paywall-builder | — | dev | 2 | kmp |
| kmp-use-fallback-paywalls | — | dev | 1 | kmp |
| kmp-web-paywalls | — | dev | 3 | kmp |
| localizations-and-locale-codes | — | dev | 17 | ios |
| react-native-flow-input | — | dev | 10 | react-native |
| react-native-flow-screen-views | — | dev | 4 | react-native |
| react-native-flow-start-screen | how-to | dev | 7 | react-native |
| react-native-get-pb-paywalls | — | dev | 9 | react-native |
| react-native-handle-paywall-actions | — | dev | 8 | react-native |
| react-native-handle-permissions | — | dev | 17 | react-native |
| react-native-handling-events-1 | — | dev | 6 | react-native |
| react-native-localizations-and-locale-codes | — | dev | 17 | react-native |
| react-native-paywalls | entry | dev | 4 | react-native |
| react-native-present-flows-in-observer-mode | — | dev | 3 | react-native |
| react-native-present-paywalls | — | dev | 16 | react-native |
| react-native-stripe-payment-sheet | — | dev | 11 | react-native |
| react-native-troubleshoot-paywall-builder | — | dev | 3 | react-native |
| react-native-use-fallback-paywalls | entry | dev | 0 | react-native |
| react-native-use-fallback-paywalls-expo | — | dev | 2 | react-native |
| react-native-use-fallback-paywalls-pure | — | dev | 4 | react-native |
| react-native-web-paywall | — | dev | 3 | react-native |
| unity-flow-input | — | dev | 10 | unity |
| unity-flow-screen-views | — | dev | 4 | unity |
| unity-get-pb-paywalls | — | dev | 11 | unity |
| unity-handle-paywall-actions | — | dev | 11 | unity |
| unity-handle-permissions | — | dev | 18 | unity |
| unity-handling-events | — | dev | 8 | unity |
| unity-localizations-and-locale-codes | — | dev | 17 | unity |
| unity-paywalls | entry | dev | 4 | unity |
| unity-present-flows-in-observer-mode | — | dev | 2 | unity |
| unity-present-paywalls | — | dev | 6 | unity |
| unity-troubleshoot-paywall-builder | — | dev | 3 | unity |
| unity-use-fallback-paywalls | — | dev | 1 | unity |
| unity-web-paywalls | — | dev | 3 | unity |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **A wrapper release on native iOS 4.6+ stales its localization article** (added 2026-12-02). The
  Flutter, React Native, KMP, Capacitor and Unity `*-localizations-and-locale-codes` articles say the
  SDK loads all of a flow's localizations when it builds the view. That stays true until the wrapper
  ships on native iOS 4.6.0 or later; from then, on iOS it loads one localization and the default one.
  The same holds for Android once its SDK adopts per-locale layouts. `flow-size` (flow-logic zone)
  carries the iOS 4.6 exception in its text-content bullet.
  **Updated 2026-12-03:** the Android SDK adopts per-locale layouts in 4.6 (unreleased Android SDK 4.6
  code, read 2026-12-03: the SDK picks the localization before loading and requests the layout for that
  one only; a cached copy serves only a request for the same localization). Docs decision, 2026-12-03:
  the docs treat the 4.6 one-localization download as universal and write "On SDK 4.6 and later, apps
  …", without platform names, even where a wrapper's 4.6.0 still pins Android 4.5.0 (React Native
  4.6.0 on its release branch, 2026-12-03). `flow-size` now says this in its text-content bullet and its
  cache paragraph; the Flutter localization article (rewritten for 4.6 on 2026-12-03) carries it as a
  tip, and `flutter-optimize-paywall-fetching` in its data-source list and checklist.
- **The `flow-input` family is five reusables plus per-platform code** (added 2026-09-07).
  `FlowInputPrerequisites`, `FlowInputVerify`, `FlowInputTiming`, `FlowInputParams`,
  `FlowInputLimitations` in `src/components/reusable/` carry every platform-independent sentence,
  including the parameter table and the element-type table — edit them once and all seven articles
  follow. What stays per file: the callback registration, the decode code, the close-hook paragraph
  under `## Delivery and limitations` (the hook names differ: `flowControllerDidDisappear` /
  `didDisappear`, `onFlowClosed`, `flowViewDidDisappear`, `onDisappeared`, `FlowViewDidDisappear`),
  and the React Native / Capacitor variant of the backend-errors sentence, because their handler
  returns a boolean. A shared table cannot carry a platform-only caveat; the Android `Double` note
  lives in code comments for that reason.
- **Five dashboard-side articles link `ios-flow-input` inline** (added 2026-09-07):
  `builder-inputs-and-forms`, `flow-selectable-elements`, `onboarding-quizzes`, `builder-toggles`,
  `adapty-flow-builder` — all in the flow-design / flow-logic zones. They point at the iOS article
  only, by decision; the reader reaches the other six through the platform switcher. Renaming
  `ios-flow-input` breaks five links outside this zone.
- **"`flowControllerDidDisappear` is not a close" has one owner: the note in `ios-handling-events`
  (2026-11-18).** Three iOS articles treat the callback as the close: `ios-flow-input` (send the collected
  values), `ios-flow-screen-views` ("the flow itself went away"), and the BMI example in
  `ios-flow-custom-tags` (open the paywall after the onboarding flow). Each is right for its own
  scenario, because nothing covers the flow there. If one of them gains a step that presents something
  full screen over the flow, such as an ad, a login screen from a custom action, or a second flow, it
  needs the `.close` route instead. `ios-virtual-currency-top-up` stated the rule for ads until its
  2026-11-19 rebuild dropped the ad. It now closes one flow before it opens the other: in UIKit, it
  opens the next flow in the dismissal's completion, and in SwiftUI from the first flow's `didDisappear`.
  So it relies on the same semantics. A change to the lifecycle semantics moves the note and these four
  articles together.

- **The `handle-permissions` family has three landing points outside its seven articles** (added
  2026-11-20). The builder's "Your app must handle this request" callout links the
  `handle-paywall-actions` pages at their root, with no anchor (dashboard code, 2026-11-20), so each of
  the seven carries a `## Handle permission requests` section as the last v4 H2 plus a one-line pointer
  under its intro. `onboarding-actions#request-permission` (flow-logic) links all seven articles, and its
  warning lists the per-SDK no-handler outcome. The Flutter and Unity `handling-events` pages and the
  Flutter, KMP and Unity v4 migration bullets each carry one sentence on it. A change to what happens
  without a handler, to a minimum version, or to the handler names moves all of these.
- **Three reusables carry the platform-independent half of the `handle-permissions` family** (added
  2026-11-24; rewritten 2026-11-26, when the per-kind reference `flow-permissions` was added).
  `FlowPermissionAnswers` (which answer runs which section, and the statuses), `FlowPermissionEvents`
  (the three analytics events, the outcome values and the exact status strings) and
  `FlowPermissionDeclarations` (the summary table: builder label, value, `Info.plist` keys and
  capabilities, Android permissions with their Android versions folded into the cells) in
  `src/components/reusable/`. The five cross-platform guides render `FlowPermissionDeclarations`; the iOS
  and Android guides carry a one-platform copy inline, with the native value and first-column links to
  `flow-permissions#<value>`. `flow-permissions` renders all three reusables, so **no reusable may link
  to `flow-permissions`**: the link would point at the page it renders on. Its 21 H3s carry explicit ids
  equal to the wire value (`### Camera \{#camera\}`, `\{#location_when_use\}`); a later builder deep
  link may depend on them, so never rename an id. What moves together:
  - **New permission kind or renamed builder label:** a new H3 in its group in `flow-permissions` (id =
    wire value), a `FlowPermissionDeclarations` row, the iOS inline row (and its `AdaptyPermission`
    case), the Android inline row if Android has a permission, a row in each wrapper's plugin table, the
    builder labels and the builder's setup line (dashboard code), and `onboarding-actions` only if it
    names the kind.
  - **Changed declaration (key, manifest permission, API level, capability):** the kind's section in
    `flow-permissions`, `FlowPermissionDeclarations`, the iOS or Android inline table, the builder's
    setup line.
  - **The builder's setup line must stay equal to `FlowPermissionDeclarations`** (2026-11-27): the
    builder prints the full declarations row of the selected kind, with its qualifiers, so a changed row
    is a dashboard change too, and the reverse.
  - **Changed routing or a new status string:** `FlowPermissionAnswers`, the Section column of the 21
    per-kind tables, `onboarding-actions#request-permission`, the status-mapping tables of the five
    wrapper guides, and the handler samples if a status they send changes.
  - **Changed outcome mapping or events:** `FlowPermissionEvents`, the outcome column of the 21
    per-kind tables, the `FlowInputParams` event-name row.
  - **Changed no-handler behavior, SDK minimums or handler names:** the seven guides and the
    `onboarding-actions` warning only. Not the reference.
  - **Changed native result → answer mapping in a kind's table, or a changed rule in `## Rules for every
    permission`** (for example the Android rationale order): the code block of that kind in all seven
    guides' `## Code for each permission`, and the shared helpers in their dispatchers (Android and KMP
    `RuntimePermissionRequester` / runtime helpers, Unity's Android helper, React Native's
    `answerAndroid`). Re-run each platform's compile check after the change, and run the changed code on
    a device or emulator: compiling isn't enough. The device run of 2026-11-27 found an Android guide
    crash that compiled cleanly: `getSharedPreferences` in an activity property initializer runs before
    the activity has a context; `by lazy` fixed it.
  The Section and outcome columns are derived from `FlowPermissionAnswers` and the `FlowPermissionEvents`
  table, never chosen per kind. `FlowInputParams` names the permission events in its row for the event
  name, because the flow-input articles filter the same analytics callback. Each `*-handle-permissions`
  article introduces `FlowPermissionEvents` with "To see how users answer permission requests", so a
  change to what the events report moves that sentence in all seven.

## Boundaries

- **flow-design / flow-logic** — this is the most common routing mistake in this corpus. flow-design/flow-logic is the dashboard builder: designing the flow's screens, elements, and logic in the visual editor. sdk-flows-display is the app code that displays the result of that design. "The button doesn't look right" or "the logic branch didn't fire" is flow-design/flow-logic; "the SDK crashed while presenting the flow" or "the paywall doesn't localize on device" is sdk-flows-display. State this boundary explicitly in both directions when routing — it's easy to file an SDK-presentation ticket that's really a builder-configuration issue, or vice versa.
- **sdk-flows-manual** — is the flow a Flow-Builder-made flow being displayed with the SDK's built-in presentation methods (sdk-flows-display), or is the developer fetching raw paywall/product data to render their own UI, or handling the purchase/restore call directly (sdk-flows-manual)? Purchases and restore always live in sdk-flows-manual, never here, even when the paywall being purchased came from Flow & Paywall Builder.
- **sdk-onboardings** — is the flow being presented a paywall (sdk-flows-display) or an onboarding (sdk-onboardings)? Both can be built in Flow & Paywall Builder, but the SDK-side onboarding-presentation code has its own zone.
- **paywalls-legacy** — is the paywall a Flow-Builder flow (sdk-flows-display) or a legacy remote-config paywall being fetched/rendered manually (paywalls-legacy for the dashboard side, sdk-flows-manual for the app-code side)?

## Ticket language

Rows name a **family**, not a platform article — the roster above expands each one across the seven
platforms. Corpus-wide synonyms (Flow Builder ↔ Flow & Paywall Builder, paywall ↔ flow in v4) live in `aliases.md`
and are deliberately not repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "paywall doesn't show on device", "blank paywall", "view configuration fetch fails" | `troubleshoot-paywall-builder`. Almost always the **Show on device** toggle or a missing view configuration — check `hasViewConfiguration` before anything else. |
| "impressions doubled", "analytics counted twice", "view count inflated" | `troubleshoot-paywall-builder`. The cause is a manual `logShowFlow`/`logShowPaywall` call for a paywall from the old Paywall Builder, whose views the SDK already reports. |
| "button does nothing", "close button won't dismiss", "login button", "terms of use link" | `handle-paywall-actions`. All builder buttons arrive as one action callback keyed by a custom action ID. On iOS, an implementation of `flowController(_:didPerform:)` replaces the default handling of every action, so one without `.close` and `.openURL` cases leaves the close button and links dead. A `.custom` action never closes the flow (AdaptySDK-iOS 4.4.0 `Sources.AdaptyUI/AdaptyUI+DefaultConfiguration.swift`; 2026-11-18). |
| "Android back button doesn't close the paywall" | `handle-paywall-actions` — a distinct case from the close button, and Android-only. Since 2026-12-13 `android-handle-paywall-actions` has *Handle the system back button*: by default back closes an open bottom sheet or date picker and otherwise does nothing; to let it close the flow, override `onBackPressed` and return `false`. The iOS counterpart, "swipe down doesn't close the flow", is the `fullScreen` row of the `present-paywalls` family: a page sheet closes with a swipe down, a full-screen flow doesn't. |
| Either of the two rows above **but the ticket says "after we upgraded"** | Check `sdk-migrations` first, then come back. v4 changed two defaults without breaking the build: the system back press is now consumed, and the default purchase handler no longer dismisses the view. A handler that "stopped being called" after an upgrade is a migration symptom, not a wiring mistake — and on iOS and Android that content is prose inside the guide's `## Handling events`, not a named section. |
| "purchase callback never fires", "restore failed", "paywall stays open after purchase" | `handling-events`. In v4 the view no longer auto-dismisses after a purchase; a missing required observer method is the other usual cause (it surfaces as a compile error). |
| "the flow closed after the user cancelled", "a cancelled purchase ran our success code", "Ask to Buy closed the paywall" | `handling-events`. On iOS, `didFinishPurchase` fires for `.success`, `.userCancelled`, and `.pending`, so the handler checks `purchaseResult` (for example, `isPurchaseSuccess`) before it closes the flow or acts on a purchase (2026-11-18; see What we document). |
| "`flowControllerDidDisappear` fired but the flow is still open", "the flow 'closed' when the ad appeared", "`flowControllerDidAppear` fires twice", "how do I know the user closed the flow" | `handling-events`, iOS: the note under the UIKit lifecycle callbacks (2026-11-18). `AdaptyFlowController` presents with `.fullScreen`, so any `.fullScreen` view controller over it, such as a rewarded ad or another flow, fires `flowControllerDidDisappear`, then `flowControllerDidAppear` when it closes (AdaptySDK-iOS 4.4.0 `Sources.AdaptyUI/Paywalls/Rendering/AdaptyFlowController.swift:75`, `:104-129`). The flow keeps its screen and variables, and its timers pause and resume. To detect a close, handle `.close`: it arrives when a **Close flow** action runs, while the flow is still on screen. In SwiftUI, covering the flow doesn't fire `didDisappear` (medium-high: `AdaptyFlowView` has `.onAppear` and no `.onDisappear`). Not run on a device with an ad SDK. |
| "own purchase logic with Adapty's UI", "bring my own IAP handling" | `present-flows-in-observer-mode` (iOS: `present-paywall-builder-paywalls-in-observer-mode`). Reporting the transaction afterwards is mandatory, not optional. |
| "wrong language shown", "not translated for the user's locale", "pt-BR vs pt_BR" | `localizations-and-locale-codes`. Locale-code normalization and fallback resolution are the answer to nearly every phrasing here. On iOS and Android 4.5+ the app passes a list (`preferredLocales`), and case and separators don't matter; before 4.5, and on every other platform, the code has to match exactly, and the dashboard's lowercase spelling misses canonical-cased flows (see Gaps and misses, 2026-11-23). |
| "offline paywall", "Adapty servers unreachable", "bundled backup config" | `use-fallback-paywalls`. Two constraints do the work: the fallback must be set *before* the fetch, and Android's `res/raw` restricts the file name. React Native splits Expo and bare. |
| "avoid Apple/Google commission", "external checkout", "Stripe or Paddle from the app" | `web-paywall` (Unity and KMP: `web-paywalls`) when the user leaves the app for a web checkout. Commission avoidance is the business phrasing of what the docs call a web paywall. Corrected 2026-11-19: an **in-app** Stripe payment is a different job, see the next row. |
| "Stripe PaymentSheet in a flow", "alternative payment method", "pay another way", "Stripe sheet over the paywall" | `stripe-payment-sheet`: iOS, Android, React Native and Flutter as of 2026-11-30 (`ios-stripe-payment-sheet`, `android-stripe-payment-sheet`, `react-native-stripe-payment-sheet`, `flutter-stripe-payment-sheet`). Prices reach the flow as custom tags, a **Custom Action** button opens PaymentSheet from app code, and Stripe's webhook grants access. The flow never receives the payment result: the app closes it. For physical goods and real-world services only (App Store guideline 3.1.3(e); Google Play's Payments policy forbids Play billing for them, so the "pay another way" setup next to a store product is iOS only). Digital content goes to `web-paywall`. |
| "custom hero image per user", "swap the video remotely", "asset override" | `get-pb-paywalls` — custom asset override, not a builder-side edit. |
| "countdown timer wrong/not updating" | Split by cause: a timer whose value comes from app code is `get-pb-paywalls`; a timer that renders but doesn't tick is `present-paywalls`. |
| "paywall loads slowly", "cache the paywall", "preload products" | `get-pb-paywalls` — fetch policy choice (`returnCacheDataElseLoad` vs `reloadRevalidatingCacheData`). The default-audience fetch is the other speed lever, and it costs targeting: see the same row in `sdk-flows-manual`. |
| "full screen vs sheet", "embed the paywall in an existing screen", "inline paywall" | `present-paywalls`. Flutter additionally requires `FlutterFragmentActivity` on Android. |
| "view already presented", "error when reusing the paywall view" | `present-paywalls`. **Corrected 2026-11-18** (this row said only that a view instance is single-use, which contradicted this brief's own 2026-11-04 gap entry): on the cross-platform bridges, `viewAlreadyPresented` means that a modal flow is already on screen, so React Native, Flutter, Capacitor, Unity, and KMP can't present a flow over a flow (AdaptySDK-iOS `Sources.AdaptyUI/Crossplatform/Plugin.swift:20-27`, `:152-154`; AdaptySDK-Android `crossplatform/src/main/java/com/adapty/internal/crossplatform/ui/CrossplatformUiHelper.kt:59`, `:97-98`). A released React Native view fails `present()` with `viewNotFound` (see Gaps). Native iOS has no such guard. |
| "native alert hidden behind the paywall", "paywall overlaps the status bar", "edge-to-edge insets" | `present-paywalls`, Android-specific presentation issues. |
| "where do I start with paywalls" | The `paywalls` family — the per-platform entry pages, whose job is routing to builder vs manual. |
| "get the email the user typed in the flow", "read quiz answers in the app", "save onboarding answers as custom attributes" | `flow-input`. Values ride the analytics callback as `flow_user_input`; text fields report on focus loss, selectables per tap, pickers on close. A default or pre-selected value never fires an event — the shared `FlowInputTiming` snippet is where that lives. |
| "the input event never arrives", "no flow_user_input on my device" | `flow-input`, the `## Before you start` snippet: the flow must have been published after 2026-09-07; the SDK floor is only "first v4". The Adapty preview app never shows these events — its `AdaptyUIFlowView` call registers no analytics callback (preview app code, closed-source) — so the test has to run in the developer's own build. |
| "app crashes when the flow asks for X", "Info.plist key for X", "which capability does Health need" | `flow-permissions#<kind>`. iOS terminates the app for most kinds when the purpose string is missing; Siri needs the Siri capability for authorization (Apple), and one Simulator run crashed on an `INPreferences` call without it. The guide's handler must answer the status "unsupported" for kinds the app doesn't declare. |
| "location always never asked", "background location", "Allow all the time missing" | `ios-system-permissions#location_always` and `android-system-permissions#location_always`. Two steps on both OSes: iOS gives provisional Always and asks later; Android 11+ sends the user to a settings page, after foreground location. |
| "flow stuck on the location screen", "permission screen never moves on" | `ios-system-permissions#location_when_use` first: `requestWhenInUseAuthorization()` never calls back when the status is decided or the key is missing. Then the guide's no-handler warning for the SDK. |
| "ATT from the onboarding", "tracking dialog doesn't show at launch" | `ios-system-permissions#tracking`. The alert needs an active app; **On Screen Appear** on the first screen can fire too early. Sending the status to Adapty is `ios-deal-with-att`. |
| "no notification dialog on Android 12" | `android-system-permissions#push`. No runtime permission below Android 13; the app answers from `areNotificationsEnabled()`. |
| "photos limited access", "selected photos reported as granted on Android 14" | `android-system-permissions#photos`. Declare `READ_MEDIA_VISUAL_USER_SELECTED`, or Android reports a selection as a full grant. |
| "which permissions work on Android", "unsupported on Android" | `android-system-permissions#permissions-that-android-doesnt-have`: for these kinds, the app answers `unsupported` with no dialog. |
| "permission_handler returns granted on Android for reminders" | `flutter-handle-permissions#request-each-permission`. permission_handler answers iOS-only kinds without a dialog on Android. |
| "date picker value is 6.45E11", "picker gives a Double on Android" | `flow-input`, the Android / Flutter / KMP code comments. Not a doc bug: the Android listener receives JSON numbers as `Double` before SDK 4.3.0, and whole numbers as `Long` from 4.3.0. The Android article states both. |

## Gaps and misses

- **`isBackendEvent: false` no longer means "Adapty never sees the answer" (2026-12-06, ahead of release).**
  The `FlowInputParams` row said what users enter reaches the app and nowhere else. When answer collection is on (off by
  default in every flow), flows also send choice, toggle and Number picker answers to Adapty in a separate backend-only
  event that the SDK doesn't deliver to the app; `flow_user_input` itself is unchanged. The row now says so,
  and the seven `*-flow-input` pages render `FlowAnswersInAdapty` after the intro list. The two
  customer-facing events above stay the only ones the app receives. Owner: `flow-answers`.

### Observer-mode presentation across platforms — 2026-08-20

Verified during the `flows-with-your-own-payments` guide work; refs named per item.

- **Unity's observer-mode API breaks the family naming pattern.** Verified in `AdaptySDK-Unity`
  `origin/release/4.0.0`, `Packages/com.adapty.unity-sdk/Runtime/IAdaptyEventListener.cs`: the
  interface is `IAdaptyUIObserverModeResolver` (`:224`) and its methods are
  `FlowViewDidInitiatePurchase` (`:236`) and `FlowViewDidInitiateRestore` (`:252`) — **not**
  `observerModeDidInitiatePurchase`/`…Restore` as on Flutter and KMP. Registration is
  `Adapty.SetObserverModeResolver` (`:390`), on `Adapty`, not `AdaptyUI`. A case-insensitive grep
  for the family name finds nothing on Unity, which reads as "Unity lacks the feature". It doesn't.
- **Unity is the only platform that recovers from a missing resolver.** `IAdaptyEventListener.cs:1076`
  logs a named warning and then fires the start/finish events itself, so the loader doesn't hang.
  React Native, Capacitor and Flutter return silently, leaving the flow view untouched.
- **Registration object differs per platform and is easy to get wrong.** Flutter's
  `setObserverModeResolver` is on the `AdaptyUI()` singleton; KMP's is on `AdaptyUI`; Unity's is on
  `Adapty`. iOS passes the resolver as a parameter to `getFlowConfiguration` rather than registering
  it at all; Android passes a handler to the view/screen constructor.
- **React Native and Capacitor take neither a view nor a product on the restore hook**, unlike the
  three resolver-based platforms — `onObserverPurchaseInitiated` / `onObserverRestoreInitiated`.
- **Roster note:** `ios-present-paywall-builder-paywalls-in-observer-mode` and
  `android-present-paywall-builder-paywalls-in-observer-mode` keep their filenames for SEO, but as
  of 2026-08-20 both carry `Present flows in Observer mode…` titles and flows-and-paywalls prose.
  The filename no longer indicates the content — do not infer scope from it.
- **`IDictionary<string, object>` is a compile error in four Unity articles** (verified 2026-09-07 with
  `rg -n "IDictionary<" src/content/docs/unity/*.mdx` on `main`): `unity-quickstart-paywalls.mdx:261`,
  `unity-handling-events.mdx:445`, `unity-flow-screen-views.mdx:34` and `:53`. The listener signature is
  `IReadOnlyDictionary<string, object>` (`Packages/com.adapty.unity-sdk/Runtime/IAdaptyFlowsEventsListener.cs:135`,
  tag `4.1.1`). `unity-flow-input` was fixed in PR #522; the other four are open.
- **A kept React Native flow view doesn't survive a handler that returns `true` (2026-11-04, react-native-adapty `v4.3.0`, iOS `4.3.2`, Android `4.3.1`).** The emitter calls `onRequestClose` (`src/ui/flow-view-emitter.ts`), which is a plain `dismiss()` (`src/ui/flow-view-controller.ts`), and `destroy` defaults to `true`. That covers the default `onCloseButtonPress` and `onError`. A released view fails `present()` with `viewNotFound` on both bridges (`Sources.AdaptyUI/Crossplatform/Plugin.swift`, `crossplatform/.../ui/CrossplatformUiHelper.kt`, `handlePresentView`). `viewAlreadyPresented` means a modal flow is already on screen, not that the view was used before. Both bridges report these as code `3001` (`wrongParam`), and the name appears only in the message: `react-native-adapty` exports no `AdaptyUIError`. The React Native flow articles state both as of 2026-11-04. Flutter `4.1.1` differs in mechanism: the default close is plain Dart (`view.dismiss()`, `lib/src/adaptyui_observer.dart`), and `dismiss` defaults to `destroy: true`. Overriding `flowViewDidPerformAction` covers the close path only: `flowViewDidReceiveError` also dismisses, in the default observer (`lib/src/adaptyui_events_defaults.dart`) and in the `flutter-handling-events` sample. The observer is global (`lib/src/adaptyui_events_proxy.dart`) and Flutter has no `destroy()`, so an unconditional `destroy: false` would leave views that the app can't release. `flutter-present-paywalls` compares `view.id` for that reason, as of 2026-11-04.
- **React Native onboardings don't follow the flow lifecycle (2026-11-04, react-native-adapty `v4.3.0`).** `src/ui/onboarding-view-controller.ts` always sends `destroy: false` and then removes the listeners, so the native view stays cached and the once-only warnings aren't literally what the bridge enforces. Creating a new view is still the right instruction, because the old one has no handlers. Runtime behavior of a second `present()` on an onboarding was not tested.
- **`destroy` is a cross-platform bridge concept (checked 2026-11-04).** `grep -n -iE "reuse|again|once"` on `ios-present-paywalls` and `android-present-paywalls` finds no once-only claim, and neither article documents `destroy`. iOS `4.3.2` has no `dismiss` or `destroy` function under `Sources.AdaptyUI` outside `Crossplatform`. The public Android API was not checked separately.

**Verified 2026-11-17 while documenting the Number picker.**

- **`flow_user_input` for `wheel_range_picker`** (transformer code, plus the public SDKs): `value` is a JSON number
  that can have decimals; the untouched default is sent; the event fires on a navigation action or a non-product
  option/toggle tap on the same screen, and not again while the value is unchanged. Both native SDKs render the
  picker from 4.0.0 (`AdaptySDK-iOS` `AdaptyUIWheelRangePickerView.swift`; `AdaptySDK-Android`
  `WheelRangePickerElementMapping.kt`), so no version gate.
- **Value types per platform.** iOS: an `NSNumber`, read as `Double` (`as? Int` fails on 70.5; bridging is
  Foundation behavior, medium confidence). Android: `Long` for a whole value on 4.3.0 and later
  (`utils/jsonNumbers.kt`), `Double` otherwise. Flutter `num`; React Native and Capacitor `number`; KMP raw JSON.
  Unity: every JSON number in `params` is a boxed `double` (`AdaptyConverterLooseJson.cs`), so a cast to `long`
  throws.
- **Pre-existing errors found, not fixed (2026-11-17):** `FlowInputParams.mdx` says Element IDs are unique within a
  screen — the builder rejects a duplicate anywhere in the flow (builder code). `unity-flow-input` said date values
  are `long` (they're `double`; fixed 2026-11-30, together with the 4.3 migration guide, which had claimed a
  `double`-to-`long` change on Android) and its `item_ids as JArray` example is always null (the converter returns
  `List<object>`), so "Customize flows shown later" does nothing on Unity.

**Verified 2026-11-18 for the virtual currency top-up recipe** (AdaptySDK-iOS 4.4.0 unless noted; the
open items name how each was checked). The recipe dropped its rewarded ad on 2026-11-19; the facts
below stay as SDK facts for any app that presents a view controller over a flow.

- **Presenting a view controller over an open flow (UIKit) is unblocked, and the SDK does it itself.**
  The default Open URL action with the in-app browser finds the top presented view controller and
  presents `SFSafariViewController` from it (`Sources.UIBuilder/UIBuilder/AdaptyUIBuilder+OpenURL.swift`,
  `:31` and `:58`). No SDK check blocks a presentation over the flow. AdMob and AppLovin MAX present a
  rewarded ad themselves, from a view controller, with no view to place in a layout (their iOS API
  references, read 2026-11-18), so a custom element can't host one. Other ad networks were not checked.
- **Open: a device run.** Nobody has run an ad, or a second flow, over an open flow on a device. The
  behavior above, and the didDisappear/didAppear pair in `Ticket language`, rest on code and standard
  UIKit semantics.
- **Open: SwiftUI stacking.** `.flow` wraps the flow in `.fullScreenCover`, or `.sheet` with
  `fullScreen: false` (`Sources.AdaptyUI/Paywalls/Rendering/AdaptyFlowViewModifier.swift:131-155`), and
  gives app code no place to attach a second `.flow` inside the first. Presenting `AdaptyFlowView` in
  the app's own `.fullScreenCover` with a nested `.flow` should work but is untested, and without the
  modifier the covered flow's `didDisappear` never fires. The docs show no SwiftUI pattern for it.
  **2026-11-19:** the rebuilt recipe avoids stacking in SwiftUI: two sibling `.flow` modifiers, the
  second opened from the first one's `didDisappear`, which runs in the `onDismiss` of its
  `.fullScreenCover` or `.sheet` (`AdaptyFlowViewModifier.swift:134-147`). Standard SwiftUI, not run on
  a device.
- **Open: Android native flow over flow.** One process-wide script state handler serves every flow, so a
  second flow takes over the first flow's state until the first is shown again (AdaptySDK-Android
  `origin/master` at 4.3.4, read 2026-11-17; medium-low, code reading only; 4.4.0 not re-read).
- **Open: `didFinishPurchase` wording off iOS.** `capacitor-handling-events`,
  `react-native-handling-events-1`, and the `*-troubleshoot-purchases` articles say a purchase callback
  fires when the purchase "completes successfully". Found with `rg -l "completes successfully"`
  (2026-11-17); only iOS was checked against code.

- **2026-11-19, from writing and running `ios-stripe-payment-sheet` end to end (simulator, Stripe test mode, AdaptySDK-iOS `master` b3ed2694 and tags 4.0.0–4.4.0):**
  - **`.custom` changed shape in 4.4.0.** `case custom(id: String)` through 4.3.0, `case custom(id: String, arguments: [String: any Sendable]?)` from 4.4.0 (`Sources.AdaptyUI/AdaptyUI+Public.swift`, compared across tags). Builder-made custom actions send no arguments at all (builder code, 2026-11-18), so a guide that only reads the ID works from 4.0.0 with a `// 4.0–4.3: case let .custom(id)` comment, which is what `handle-paywall-actions` already does.
  - **Implementing `didPerform` replaces the default close and open-URL handling** in both UIKit (`AdaptyUI+DefaultConfiguration.swift:20-32`, protocol-extension default) and SwiftUI (`AdaptyFlowView.swift`, `didPerformAction ?? default`). A guide that overrides it must handle `.close` and `.openURL(url, in:)` itself. The SDK's own presentation-aware URL opener is `package`-scoped (`Sources/WebPaywall/Adapty+WebPaywall.swift`), so apps rebuild the in-app browser with `SFSafariViewController`.
  - **Required handlers:** UIKit requires exactly the four purchase/restore delegate methods; the SwiftUI `.flow` modifier also requires `didReceiveError` (`AdaptyFlowViewModifier.swift`). `didReceiveError` fires for non-fatal runtime errors (JS exceptions, a bad link), so closing the flow there can close an app-presented sheet on top of it.
  - **`AdaptyFlowController` holds its delegate `weak`** (`AdaptyFlowController.swift:56`): a guide that creates the delegate inline must tell the reader to keep a reference.
  - **`didSelectProduct` doesn't fire for the product a builder flow selects by default**; it fires on tap only. Flows converted from legacy paywalls still report the initial selection (`AdaptyFlowConfiguration.swift:183-197`). The SDK docstring still says "by user or by system": a code issue, not a docs one.
  - **The SDK refreshes the profile every 60 s** (`LifecycleManager.swift:21`), not on a server push. Access granted by a store-independent webhook (Stripe) reaches the app only through `getProfile()` or the next sync.
  - **`FlowConfiguration.sendAppMessage(_:)` exists in 4.4.0** and reaches the flow script as `applicationMsg`, but builder-generated scripts ignore that event (builder code, 2026-11-18). So no doc can tell readers to branch a builder flow on an app-reported result yet.
  - **Not verified at runtime:** the PaymentSheet return URL (cards don't redirect), the in-app browser path, and a `didReceiveError` while PaymentSheet is open. The snippets for them compile under Swift 6 only.

- **2026-11-30, from porting `ios-stripe-payment-sheet` to Android, React Native and Flutter.** Checked against the published SDKs, not local clones, which were stale. Android: AdaptySDK-Android 4.0.0, 4.4.2 and 4.5.0, compiled. React Native: react-native-adapty 4.0.0 and 4.4.1, `tsc --strict`. Flutter: AdaptySDK-Flutter 4.4.1, `flutter analyze`, and its 4.0.0 tag. None of it was run on a device.
  - **PaymentSheet opens over the flow on every platform. Confirmed on devices 2026-11-30** (Android 15 emulator, iOS 26.0 simulator). On Flutter Android with `view.present()`, though, the result is held: see the Flutter bullet below.
    - **Native Android:** a flow is a View (`AdaptyFlowView`, an `AbstractComposeView`) or the `AdaptyFlowScreen` composable inside the app's own `Activity`. PaymentSheet starts its own `Activity` above it.
    - **React Native on Android:** the modal flow is a full-screen `DialogFragment` on the host `FragmentActivity` (crossplatform `AdaptyUiFlowDialogFragment`, `CrossplatformUiHelper.kt:66`). In React Native before 4.3.0 it was a separate `AdaptyUiActivity` (`AdaptyReactModule.kt`, `isPresentationEmbedded`). Confirmed on device 2026-11-30 with RN 4.4.1: while the flow is open, `MainActivity` is the only activity and is RESUMED. While PaymentSheet's own `Activity` is open, `MainActivity` is PAUSED, so the sheet's result reaches JS at once.
    - **Flutter on Android: corrected 2026-11-30.** The source reading above wrongly put Flutter on the same `DialogFragment` path. On device (adapty_flutter 4.4.1), `view.present()` starts `com.adapty.internal.crossplatform.ui.AdaptyUiActivity`, an opaque activity, so the Flutter `MainActivity` is STOPPED (`dumpsys activity activities`). flutter_stripe attaches PaymentSheet's result to the plugin's activity, MainActivity (14.2.0 `PaymentSheetManager.kt`, `PaymentSheet.Builder(...).build(activity, …)`). Android delivers that result only when MainActivity is visible again, which is after the flow closes. A guide that ignores close while paying therefore traps the user. Bringing MainActivity to the front with `am start --activity-reorder-to-front` released the held result, which proves the cause. The fix that `flutter-stripe-payment-sheet` uses is to embed the flow with `AdaptyUIFlowPlatformView` in a Flutter route: MainActivity stays RESUMED, and is PAUSED under PaymentSheet.
    - **React Native and Flutter on iOS:** the bridge presents the flow from the key window's top view controller (AdaptySDK-iOS 4.4.1 `Sources.AdaptyUI/Crossplatform/Plugin.swift`, `presentFlowView`). flutter_stripe and stripe-react-native present the sheet from the top-most presented view controller.
  - **Android `onActionPerformed`:** overriding it replaces the default close and open-URL handling, as on iOS. Unlike iOS, `super.onActionPerformed` restores them (`AdaptyFlowDefaultEventListener.kt`; the default close calls `onBackPressed`, the default open-URL uses an internal browser launcher). `AdaptyUI.Action.Custom.customId` is the same from 4.0.0 to 4.5.0, so Android needs no version comment like the iOS `.custom` one.
  - **Required handlers differ by platform:**
    - **Android:** `AdaptyFlowDefaultEventListener` requires none.
    - **React Native:** ships a default for every handler (`src/ui/types.ts` `DEFAULT_FLOW_EVENT_HANDLERS`).
    - **Flutter:** its single app-wide `AdaptyUIFlowsEventsObserver` must implement `flowViewDidFinishPurchase`, `flowViewDidFinishRestore` and `flowViewDidReceiveError`.
  - **React Native modal flows close on any async handler.** In `flow-view-emitter.ts`, a handler that returns `true` closes the flow, and a returned Promise is truthy, so an `async` handler closes it too. The embedded `AdaptyFlowView` ignores return values.
  - **A JS or Dart alert can open behind a native flow.** React Native's `Alert` opens behind a modal flow on Android only before RN 4.3.0, when the flow was a separate `Activity`. The "Show dialog" section of `react-native-present-paywalls` said it always does; since 2026-12-13 it scopes this to SDK versions before 4.3.0. A Flutter dialog renders behind the native flow. The flow view's `showDialog` works on both platforms and every version, so the ports use it. Device-checked 2026-11-30: `view.showDialog` showed over presented flows (RN modal on both OSes, Flutter on Android). For an **embedded** Flutter flow, `view.showDialog` fails on iOS with `AdaptyUIError.viewNotFound` (3001, view ID `flutter_native_<n>`). A plain Flutter `AlertDialog` renders over the embedded flow on both OSes, so the embedded guide uses that. `flutter-present-paywalls` now says (2026-12-13) that on iOS `view.showDialog` works only for a flow shown with `present()`, and that an embedded flow uses a Flutter `AlertDialog`.
  - **Flutter, three claims to fix in existing docs** (not fixed here; out of scope for the port):
    - **Error default:** In 4.4.1, the default observer leaves the flow on screen after errors (`adaptyui_events_defaults.dart`). `flutter-handling-events` says the built-in default dismisses it.
    - **Selected product ID:** On Android, `flowViewDidSelectProduct` gets `basePlanId:productId` for subscriptions (crossplatform `AdaptyUiEventListener.kt:44`, the same at tags 4.0.0 and 4.4.1). On iOS it gets the vendor product ID. `flutter-handling-events` shows only `'premium_monthly'`.
    - **FragmentActivity:** Modal flows on Android present only from a `FragmentActivity` (`CrossplatformUiHelper.kt:65`). The docs, and the "full screen vs sheet" row above, mention `FlutterFragmentActivity` only for the embedded platform view. Note 2026-11-30: on device, the presented Flutter flow ran as the separate `AdaptyUiActivity`, not as a dialog on the host activity. So the line-65 path wasn't the one exercised; the `FragmentActivity` claim is kept, but not confirmed for presented flows.
  - **`AdaptyFlowView` on Android keeps state across a configuration change only with a stable view ID** (`AdaptyFlowView.resolveViewModelKey`; without one it logs a warning). `AdaptyFlowScreen` keeps state on its own.
  - **The 60 s profile refresh holds on Android too** (AdaptySDK-Android `LifecycleAwareRequestRunner.PERIODIC_REQUEST_INTERVAL`), as on iOS. Webhook-granted access reaches all four platforms only through `getProfile` or the next sync.
  - **Android 4.5 makes `preferredLocales` required:** the old `getFlowConfiguration(flow, locale…)` overload is `DeprecationLevel.ERROR` (`AdaptyUI.kt:200-214`). On Android, `tagResolver` goes to `getFlowView`, `showFlow` or `AdaptyFlowScreen`, not to `getFlowConfiguration`. React Native and Flutter have no `preferredLocales` equivalent as of 4.4.1. React Native falls back to `en` when no `locale` is passed.
  - **Card declines never reach the app (2026-11-30, every platform tested).** PaymentSheet shows "Your payment method was declined." (Android) or "Your card was declined." (iOS) inside the sheet, keeps the sheet open, and the user retries there. A `Failed` result, and so a guide's error dialog, appears only for errors the sheet can't handle. In testing, those were the backend's own errors, such as a 409 for an existing subscription.
  - **System back on native Android doesn't close an idle flow in 4.5.0.** `AdaptyFlowDefaultEventListener.onBackPressed` returns `true` and consumes it (device and compiled code, 2026-11-30). The default **Close** action does close the flow. Flutter's embedded flow in a route gets back through the route's `PopScope`, not through `AndroidSystemBackAction`, which never arrived in testing.
  - **An embedded Flutter flow draws edge to edge on Android,** so its close button sat under the status bar and couldn't be tapped (Android 15 emulator, adapty_flutter 4.4.1, 2026-11-30). Wrapping `AdaptyUIFlowPlatformView` in a `SafeArea` fixes it on Android. On iOS the embedded flow applies the safe area itself. A `SafeArea` there causes no double padding, but leaves strips in the Scaffold color behind the status bar and the home indicator (iOS 26.0 simulator, 2026-11-30). So the guide applies it only on Android (`top: Platform.isAndroid, bottom: Platform.isAndroid`). The SDK's `androidEnableSafeArea` parameter exists only from 4.0.4, absent in 4.0.2 (`adaptyui_flow_platform_view.dart:66-69`).
  - **A Stripe-only flow logs `loadProducts fail: noProductIDsFound`** on every load (RN iOS, 2026-11-30). The default `onLoadingProductsFailed` keeps the flow open, so nothing visible happens. Readers who see the log aren't looking at a fault.
  - **Open question: identifying a second user after a paid one.** On RN Android, a relaunch that calls `identify` with a new customer user ID still reported the previous user's access level until the app data was cleared (2026-11-30, reproduced twice). Not investigated. Access sharing and an identified-to-identified switch are both possible causes.

**Verified 2026-11-20 while documenting the `handle-permissions` family** (public SDK repos at the tags
named; builder and transformer behavior from dashboard code and transformer code, 2026-11-20):

- **What happens without a handler depends on the Adapty SDK, not on the OS.** The cross-platform
  bridges always forward the request to the wrapper (AdaptySDK-iOS `Sources.AdaptyPlugin/HostRequest/PluginSystemRequestsHandler.swift`),
  so the wrapper decides. The flow stays on the screen with native iOS
  (`Sources.UIBuilder/UIBuilder/Logic/AdaptyUIStateActionHandler.swift`, `guard let handler … else { return }`),
  Flutter before 4.4.1, Unity (logs `System requests handler is not set`) and KMP. Corrected 2026-11-27:
  Flutter 4.4.1 and later answer `denied` without a status, so the flow runs **After response**; the
  Flutter guide, its `handling-events` and `handle-paywall-actions` pages, and
  `onboarding-actions#request-permission` say so. It moves on with `denied` and no
  dialog with native Android (`AdaptyFlowDefaultEventListener` answers `false`), React Native and
  Capacitor (default handler logs a warning and answers `denied`, on both OSes).
- **A throwing handler:** React Native and Capacitor answer `denied`; Flutter before 4.4.1 and Unity send no answer
  (the flow stays); KMP crashes the app (`AdaptyUIImpl.kt`, `MainScope().launch` with no exception
  handler, 4.1.0 and 4.3.0-beta.1); native Android doesn't catch exceptions from
  `onShowRequestPermission`. iOS `handlePermission` can't throw.
- **Minimum versions stated in the articles:** iOS, Android, React Native, Flutter 4.0.0; KMP and
  Capacitor 4.1.0 (their 4.0 line shipped only as betas); Unity 4.1.0 (4.0.0-beta.1 had a different
  signature). Corrected 2026-11-26: the Unity guide no longer requires "4.3.0 on Android", because no
  stable 4.3.0 exists (tags 4.0.0-beta.1, 4.1.0–4.1.2, 4.3.0-beta.1; `git ls-remote --tags`). It states
  the two Android fixes that Unity's CHANGELOG `[4.3.0-beta.1]` lists (GameActivity gets no events; a
  `respond` made off Unity's thread waits until the flow closes) and that 4.3.0-beta.1 requires Unity 6.
- **The flow sends the permission selected in the builder with no custom arguments** (corrected
  2026-11-24: until the builder's Permission select shipped, the only value was `push`; dashboard code,
  2026-11-24), and never sends an app review request (no such action in the builder). Flutter's base
  `handleAppReviewRequest` does nothing once a handler is registered, so the Flutter example overrides it.
- **Open question, not verified on a device:** on Android, Flutter, Unity, KMP and React Native before
  4.3.0 present a modal flow in a separate activity (AdaptySDK-Android `crossplatform/…/CrossplatformUiHelper.kt`,
  no `isPresentationEmbedded`), while permission libraries ask from the app's activity underneath.
  Android delivers permission results to an activity only when it resumes, so the answer may arrive
  only after the flow closes. The KMP article asks from the resumed activity; the Flutter, Unity and
  React Native articles say nothing until an Android 13+ device check settles it.

**Verified 2026-11-23 while documenting iOS SDK 4.5.0 flow localization** (public iOS SDK at `release/4.5.0`;
builder and transformer behavior from dashboard code and transformer code, 2026-11-23):

- **Casing mismatch for exact-match lookups.** The Flow & Paywall Builder shows locale codes in lowercase
  (`pt-br`, `zh-hant`), but flows published since 2026-07-23 carry canonical BCP 47 casing in their config
  (`pt-BR`, `zh-Hant`); flows published earlier and never republished may still carry lowercase IDs
  (unconfirmed). An SDK that looks the passed code up exactly misses when the app passes the dashboard
  spelling, which is what the `localizations-and-locale-codes` family and the v4 migration guides told
  readers to do. Exact lookups: iOS 4.0–4.4 (dictionary key), Android every 4.x (Kotlin `==` on the
  localization `id`, `AdaptySDK-Android` 4.4.1
  `adapty-ui/.../mapping/viewconfig/ViewConfigurationMapper.kt`), and every wrapper, because Flutter,
  React Native, Capacitor, Unity, and KMP forward `locale` verbatim to the native SDK (checked
  2026-11-23). Fixed for iOS 4.5+ by case-insensitive matching. The other platforms' docs now say: pass
  the published flow's spelling (`pt-BR`), lowercase (`pt-br`) for old Paywall Builder paywalls
  (2026-11-23). Native Android can't read which localization rendered (`FlowConfiguration.localizationId`
  is internal); wrapper views expose it as `view.locale`. **Open questions:** whether production still
  holds flows with lowercase IDs (published before 2026-07-23, never republished), and the casing of
  remote-config `locale` codes; neither checked against production data.
- **Only old Paywall Builder paywalls are "legacy" to the iOS 4.5 resolver.** They reach SDK v4 `getFlow`
  from a paywall placement with schema format 4.0.0–4.4.1, lowercase locale IDs, and `en` as the
  default; every Flow & Paywall Builder flow is format 5.x. Republishing an old paywall keeps it below
  4.8; **Move to new builder** creates a separate flow (dashboard code, 2026-11-23).
- **The dashboard's language list** (**Select languages**) offers lowercase codes, with region or script
  variants only for `es-419`, `es-mx`, `fr-ca`, `pt-br`, `zh-hans`, `zh-hant`, `zh-hk`; no `pt-PT`, `nb`,
  `sr-Latn`, or `en-*` (backend code, computed from pinned libraries, not read from the live API).
  Locale-set advice must stay inside this list.
- **Single-localization loading shipped in iOS 4.6.0, not 4.5.0** (corrected 2026-12-02). 4.5.0 loaded
  every localization; the backend started serving per-locale layouts and the `ui_schema.locales` list
  on 2026-11-26 (backend code), and 4.6.0 uses them. See claim 3 under Sources of truth.


**Capacitor custom elements, checked 2026-11-26** against `AdaptySDK-Capacitor` `release/4.4.0` (PR #124):

- **Custom elements are app-level native code; the plugin has no API for them.** The app registers the
  resolver in `AppDelegate` and in an `Application` subclass (`examples/adapty-devtools/README.md`,
  `AGENTS.md`). From 4.4.0 the plugin exports the Adapty BOM with `api platform` (`android/build.gradle`),
  so the app adds `io.adapty:android-ui` without a version (commit message of `959de2b99`).
- **The Capacitor 8 Android template has no Kotlin and no `Application` class**: `MainActivity.java`
  only, no Kotlin Gradle plugin in the root buildscript before the example added it. The generated
  `android/app/capacitor.build.gradle` sets Java 21, `variables.gradle` sets `compileSdkVersion = 36`, and the
  plugin's own Kotlin default is `2.2.20` (it reads the root `kotlin_version` when one is set).
- **An iOS product named `App` (the Capacitor default) crashes in dyld below iOS 18 when built with
  Xcode 26** and linked to `SwiftUICore`. The devtools example renamed its product; the CocoaPods test app
  links with `-Xlinker -ignore_auto_link_library -Xlinker SwiftUICore` (commit message of `4829d8f24`,
  `examples/adapty-devtools/AGENTS.md`). Open: the README says the crash hits "any app that uses SwiftUI,
  including through AdaptyUI", which would include apps with no SwiftUI code of their own. Not confirmed;
  only the app-code case is shown by the example.
  Docs decision (writer, 2026-11-26): the linker-flag fix lives only in the troubleshooting section of
  `sdk-installation-capacitor`, never in setup steps. The fault is Xcode's, and a setup step would alarm
  every reader.
- **Capacitor 8.5+ projects create the root view controller in `SceneDelegate.swift`** (`window?.rootViewController =
  CAPBridgeViewController()`), not in `Main.storyboard`, and Xcode 27 requires this scene setup (Capacitor's "Updating
  to 8.5" guide, 2026-11-27; confirmed in the 8.6.3 template). A local plugin registered in a `CAPBridgeViewController`
  subclass only works when `SceneDelegate.swift` instantiates that subclass. The storyboard route applies only to
  projects without `SceneDelegate.swift`. Capacitor's own "Custom ViewController" page still describes the storyboard.
- **Zoning gap:** the custom-elements articles of every platform and the RN, Flutter, and Capacitor 4.4
  migration guides have no entry in `zones.json` (checked with a lookup of each id, 2026-11-26).

**Verified 2026-11-24 while documenting permission kinds and the three outcome sections** (public SDK
repos: AdaptySDK-iOS and AdaptySDK-Android 4.4.0, Flutter 4.3.1, KMP 4.3.0-beta.1, Unity 4.3.0-beta.1,
`@adapty/core` 4.3.4 for React Native and Capacitor; builder and flow-script behavior from dashboard code
and transformer code, 2026-11-24):

- **Permission values per SDK.** iOS: `AdaptyPermission` (`AdaptyUIPermission`) has 21 cases plus
  `.custom(String)` for an unknown value (`Sources.UIBuilder/UIBuilder/Public/AdaptyUIBuilder+Permissions.swift`,
  `init(jsString:)` maps the wire strings). Android: `onShowRequestPermission(permission: String?, …)`
  gets the wire string. Flutter: `AdaptyUIPermission` class with camelCase constants and `value`
  (`lib/src/models/adaptyui/adaptyui_permission.dart`). KMP: class with UPPER_CASE companion constants
  and `value` (`adapty/api/adapty.klib.api`). React Native and Capacitor: `AdaptyPermission` is a string
  literal union with `(string & {})` (`src/types/flow-events.ts` in `@adapty/core`), so samples compare
  strings. Unity: a plain `string` with no constants (`Runtime/IAdaptyUISystemRequestsHandler.cs`).
- **Statuses are free strings on every SDK.** iOS `.granted(String?)` / `.denied(String?)`, Android
  `PermissionCallback(granted, detailResult)`, Flutter `AdaptyUIPermissionResult.granted([detail])`, KMP
  `granted(detail)` / `denied(detail)`, Unity `respond(bool, string)`, React Native and Capacitor
  `{ status, detail? }` (`FlowPermissionResponse`, exported from both packages in the versions above).
  No SDK defines constants for `granted`, `denied`, `restricted`, `permanently_denied`, `limited`,
  `provisional`, or `unsupported`: the flow script reads `detailResult`, so the docs give the strings.
- **Every default handler answers without a status**, so it runs **After response**: Android
  `callback.invoke(false, null)`; React Native and Capacitor `{ status: 'denied' }`, also for a throwing
  handler. Corrected 2026-11-26 (AdaptySDK-iOS 4.4.1 and 4.0.0, 4.1.3, 4.2.2, 4.3.2
  `Sources.AdaptyPlugin/Events/EventHandler.swift`, `HostRequest/HostRequestRegistry.swift`): the iOS
  bridge resolves pending requests as `.denied("cancelled")` only in `HostRequestRegistry.flushCancelled()`,
  which runs only inside `AdaptyPlugin.register(eventHandler:)`, not when a view is torn down. Each
  wrapper registers once, so an unanswered request stays pending for the life of the process. The
  KMP KDoc and migration guide and the Unity code comment that say "resolved as denied when the flow
  tears down" are wrong per the native source; the docs don't repeat them.
- **Snippets checked 2026-11-24:** the iOS handler type-checks under Swift 6 against stubs copied from the
  SDK; the React Native and Capacitor handlers type-check against `@adapty/core` 4.3.4 with
  react-native-permissions 5 and `@capacitor/camera` / `@capacitor/push-notifications` 7; the Flutter
  handler passes `dart analyze` against the SDK's permission classes and a permission_handler stub. The
  Android, KMP and Unity samples were not compiled.
- **Not verified:** whether `FlowPermissionResponse` is exported from React Native 4.0.0 and Capacitor
  4.1.0 (the minimum versions the articles state): only the current tags were read.
- **Review findings, 2026-11-24 (multi-role review of this change):**
  - The builder's warning callout prints one key per platform, so it is less complete than the docs
    tables (dashboard code, 2026-11-24). Corrected 2026-11-27 (dashboard code): the callout now lists
    every key and permission the app declares, from the same table as `FlowPermissionDeclarations`, with
    Health Connect as a note for health on Android. `onboarding-actions` says it "lists" them.
  - Platform caveats the builder table doesn't carry and the docs now state: the pre-iOS 17 calendar and
    reminders keys (`NSCalendarsUsageDescription`, `NSRemindersUsageDescription`; the SDK supports iOS 15),
    the HealthKit / HomeKit / Siri capabilities, the Android API levels of `ACTIVITY_RECOGNITION` (10),
    `BLUETOOTH_CONNECT` (12) and `READ_MEDIA_*` (13), and that Android 12+ ignores a fine-location request
    without coarse. Corrected 2026-11-26 against developer.android.com (training/permissions/requesting,
    develop/sensors-and-location/location/permissions/runtime, reference/android/Manifest.permission):
    the API levels hold; "ignores fine alone" holds only for *some* Android 12 releases; Bluetooth needs
    `BLUETOOTH_SCAN` as well as `BLUETOOTH_CONNECT` on 12+, and `ACCESS_FINE_LOCATION` up to 11; photos
    needs `READ_MEDIA_VIDEO` and `READ_MEDIA_VISUAL_USER_SELECTED` (14) too. The iOS keys hold against
    developer.apple.com, plus `NSLocationWhenInUseUsageDescription` for Precise location and the
    Communication Notifications capability for Focus status.
  - The flow runs nothing when the selected section and **After response** are both empty (transformer
    code, 2026-11-24), so the guides and `onboarding-actions` tell authors to keep a navigation action in
    **After response**.
  - Still open: the Android modal-activity question above (Flutter, Unity) — no Android device check yet.
  - The Unity guide requires 4.3.0 on Android, but the newest Unity tag read on 2026-11-24 was
    `4.3.0-beta.1`. Since 4.3.0 requires Unity 6, the Unity sample no longer has a pre-Unity-6 branch.
    Corrected 2026-11-26: the requirement is gone (see the minimum-versions bullet). Superseded
    2026-11-27: the Unity Android code now uses its own Java `.androidlib` plugin, not
    `PermissionCallbacks`.

### Permission kinds: verified facts and open items — 2026-11-26/27

Sources: developer.apple.com and developer.android.com (fetched 2026-11-26), the public SDK and plugin
repos at the tags named in the guides, dashboard code (2026-11-26/27), and device runs of the guides'
code on 2026-11-27 (an iOS 26.5 Simulator with real dialogs, an Android 16 emulator, a physical iPhone on
iOS 27.2). Corrections to earlier notes are made in place above.

- **Builder (dashboard code, 2026-11-27):** the select's groups and 21 labels equal the reference's H2s
  and H3s. The builder prints the full declarations row of the selected kind with its qualifiers, warns
  that `local_network` and `health` give no refusal on iOS, and shows the generalized "no way out"
  warning. It links the setup guides for `push` only until this docs PR ships.
- **Analytics:** no SDK floor above 4.0.0 for `flow_permission_*` (AdaptySDK-iOS
  `Sources/Events/AdaptyUI+Events.swift`; `session_id` from 4.1.0; AdaptySDK-Android
  `adapty-ui/.../store/AnalyticsEffectHandler.kt`). The contract (outcome = the user's answer; unanswered
  after 60 s; `instanceId` = the screen that sent the request) was checked on devices against the branch
  build, 2026-11-26.
- **SDK layer:** every wrapper passes the detail string through unchanged. Without a handler, Unity, KMP
  and Flutter before 4.4.1 send no answer; Flutter 4.4.1+, React Native, Capacitor and native Android
  answer `denied` with no status. Under a wrapper, the public `crossplatform` module of AdaptySDK-Android
  replaces the native default listener. The iOS bridge flushes pending requests only on event-handler
  registration.
- **Mapping facts from vendor docs** (each in the reference with its source): the Android rationale is
  also false after a dialog closed without a choice, so the rule reads it before and after and keeps a
  "requested before" flag, checking rationale first; iOS ignores Always requests after Allow Once;
  `locationManagerDidChangeAuthorization` also fires on manager creation; ATT shows a full-page sheet in
  France, Germany, Italy, Poland and Romania and can ask again in the EU after a year;
  `kCLErrorPromptDeclined` means the alert wasn't presented, while a decline completes with no error
  (`CLError.h`, `CLLocationManager.h`; corrected 2026-11-27, the earlier note said the opposite); photos
  add-only apps request `.addOnly`; Google Play limits `READ_MEDIA_IMAGES`/`VIDEO`; photo compatibility
  mode applies to target SDK 34+; `NSRemindersUsageDescription` is a fallback on iOS 17+; `CAMERA`
  implies `android.hardware.camera` and `.autofocus`; HealthKit write types map all/some/none to
  `granted`/`limited`/`denied`; HomeKit's `.restricted` flag isn't a device policy; Focus status needs
  notification authorization; local network is keyed on target SDK and device version (API 37).
- **Verified on devices (2026-11-27):** **Allow While Using App** in the first Always alert reports
  `.authorizedAlways` and **Allow Once** `.authorizedWhenInUse` (the first answered `provisional`; the review of 2026-11-28 answers the second
  `denied`, `ios-system-permissions#location_always`);
  `music` and `media_library` share one authorization status; a new `HMHomeManager` has a decided status
  synchronously, a HomeKit refusal calls no delegate, and the iOS guide polls every 0.25 s; iOS 18
  limited contacts takes four steps and can exceed 60 s; a local network refusal is never reported
  (timeout answer after 20.8 s on iOS 27.2); the temporary precise-location alert shows **Allow Once**
  and **Don't Allow**, and Bluetooth access can survive a reinstall of the same bundle ID (physical
  iPhone, docs commit 19b7fa625). Those two labels are device-verified, so they stay; the other iOS
  button labels removed on 2026-11-26 stay out. On Android 16, the precise-location and photos dialogs
  use new labels, so the reference describes them without labels; `pm revoke` doesn't clear the app's
  own flags (use `pm clear`); `getSharedPreferences` in a property initializer crashed (fixed with
  `by lazy`).
- **Plugin traps the guides document:** permission_handler_android answers iOS-only kinds without a
  dialog; permission_handler and react-native-permissions report every iOS refusal as permanent;
  react-native-permissions reports iOS restricted as unavailable; Capacitor `prompt-with-rationale` is
  Android's first refusal; `@capacitor/camera` reports Android `photos` granted with no permission;
  moko-permissions throws on iOS `restricted` and its `MOTION` doesn't wait. Flutter needs
  permission_handler `^13.0.2` with permission_handler_apple 9.6.4+.
- **Guide conventions:** handler code for push, camera and location while using the app in every guide; one `See [System permissions](…#<id>)`
  pointer under each H3, to the reference of the platform; the KMP
  moko section is `## If your app uses moko-permissions`; the Unity Android code uses its own Java
  `.androidlib` plugin with AndroidX ActivityResult (it replaced the `PermissionCallbacks` sample).
- **Softened or removed as unsourced:** a crash on an `INPreferences` status read without the Siri
  capability and a crash without `NSFocusStatusUsageDescription` (one Simulator observation each);
  Simulator Bluetooth and motion behavior; "without a crash" wording; speech `.denied` on unsupported
  devices (removed 2026-11-27: Apple defines `.denied` as the user's refusal).
- **Added 2026-11-30 (device runs and SDK code):** leaving the requesting screen and coming back within
  60 s still reports `on_screen`, and a request the flow skips while it waits sends no event
  (`FlowPermissionEvents`). The Adapty iOS SDK keeps one pending-result slot, so after the 60 s lock a late
  result can reach the next request: a defect, kept out of the guides (they only say to pass a result for
  every request) and listed in the rollout's open questions.
- **Still unverified:** whether HomeKit sets `.restricted` on a refusal; whether Android stops showing the
  precise-location upgrade or the background-location settings request after repeated refusals; Unity
  coroutines on iOS under a presented flow; Android results delivered to an activity behind the flow's
  `AdaptyUiActivity`; the iOS 2-second "no alert" heuristic for `location_always`; the iOS 17 calendar
  upgrade prompt from write-only to full access; whether `RecognizerIntent` needs `RECORD_AUDIO`; media
  library `.restricted` ("may access some of the content") kept as `restricted` by product decision.
