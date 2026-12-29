---
zone: flow-logic
sources: [ios-sdk, jscore]
reviewed_shape: fd915eb8bdcf
reviewed_at: 2026-08-10
---

## What this is

The behavioural and lifecycle half of Flow & Paywall Builder documentation: what a flow *does* (navigation,
conditional branching, actions, purchases, variables, remote config, fallbacks) and how a flow moves
through its *lifecycle* (create, tour the UI, preview, save/publish, measure, migrate, recipe). Its
sibling zone, `flow-design`, covers what a flow *looks like* (screens/layers, layout, elements, styles,
dark mode, fonts, localized copy). Both zones sit inside the Adapty Dashboard's Flow & Paywall Builder — this
zone owns the no-code authoring workflow for behavior and its lifecycle wrapper, not the SDK code that
renders the finished flow in an app (that's `sdk-flows-display` for `getFlow`/rendering,
`sdk-flows-manual` for remote-config consumption, `sdk-migrations` for the v4 upgrade path).

## Surfaces

- **Adapty Dashboard → Flows page**: flow list, status column, **Create flow**, **Fallbacks** download,
  the Flow metrics view. A flow's page has two tabs, **Metrics** (`/flows/{id}/metrics/`) and **Funnel**
  (`/flows/{id}/funnel/`). The `flowFunnel` feature flag that hid the Funnel tab was removed before
  release (2026-10-26), so the tab is open to everyone. Answers in flow analytics adds a third tab, **Answers**
  (`flow-answers`, written 2026-12-06 before release).
- **Flow & Paywall Builder editor**: top toolbar (save/publish, view-mode toggle), **Interactions** tab (triggers
  and actions, conditional-action if/then/else editor), **Variables** panel, the Remote Config JSON
  view, the bottom-toolbar preview controls, **Test on device** (QR to the Adapty mobile app), and the
  **Device render** window. **Show device render**, the phone button in the active screen bar, opens the window.
  Dashboard code, 2026-12-23: the button is hidden while **Compare layouts**, the Localizations panel or the
  remote config view is open.
- **Edit action window** (opens by itself when you add an action, or when you click one; dashboard code,
  2026-11-10). For **Show element** / **Hide element**: the **Elements** picker, then **Animation**
  (**None**, **Fade in** / **Fade out**, **Rise**, **Pop**) with **Easing**, **Duration**, **Distance**
  (Rise), **Start scale** (Pop), a looping preview, and **Delay** (0–5000 ms, shown even with **None**).
  For **Navigate to Screen**, **Delay** shows only when **Animation** isn't **None**. A screen itself has no
  triggers: with nothing selected, the right panel is **Screen settings**, which has no Interactions tab.
- **Adapty mobile app** (iOS/Android): receiving end of **Test on device** — not documented here beyond
  "download it and scan the QR code"; the app itself has no dedicated flow-logic article.
- **Placements page**: where a published flow is attached to go live — placements themselves are a
  different zone (`placements-and-audiences`); flow-logic only covers the flow side of that handoff.

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Flow & Paywall Builder > Interactions tab | builder | — | basic-paywall-screen, builder-loaders-and-progress-bars, builder-ui, flow-common-issues (+16) | flow-design, getting-started, paywalls-legacy, sdk-flows-display | 0 |
| Flow & Paywall Builder > Settings that elements share | builder | — | basic-paywall-screen, builder-loaders-and-progress-bars, builder-ui, element-states-in-conditions (+10) | apple-platform, flow-design, sdk-flows-display | 0 |
| Flow & Paywall Builder > Other builder labels | builder | — | builder-loaders-and-progress-bars, builder-save-publish, element-states-in-conditions, flow-common-issues (+8) | flow-design, migration-from-competitors, sdk-flows-display | 0 |
| Flow & Paywall Builder > Add element panel | builder | — | basic-paywall-screen, builder-loaders-and-progress-bars, flow-common-issues, onboarding-actions (+6) | flow-design | 0 |
| Flow & Paywall Builder > Variables | builder | — | builder-ui, element-states-in-conditions, flow-common-issues, flow-sdk-version-branching (+6) | flow-design, sdk-flows-display | 0 |
| Flow & Paywall Builder > Screens and layers | builder | — | basic-paywall-screen, flow-answers, onboarding-flow-tutorial, paywall-features-per-product (+4) | flow-design | 0 |
| Flow & Paywall Builder > Toolbars and canvas | builder | — | builder-ui, copy-flows, filter-flows, flow-answers (+4) | flow-design | 0 |
| Flows & Paywalls > Flow & Paywall builder | released | `adapty-flow-builder` | adapty-flow-builder, archive-flows, copy-flows, filter-flows (+4) | ab-tests, agent-tooling, getting-started | 11 |
| Flow & Paywall Builder > Conditions | builder | — | element-states-in-conditions, flow-sdk-version-branching, onboarding-actions, onboarding-element-visibility (+3) | flow-design | 0 |
| Flow & Paywall Builder > Save and publish | builder | — | builder-save-publish, builder-ui, filter-flows, flow-answers (+2) | agent-tooling, flow-design | 0 |
| Flow & Paywall Builder > Products | builder | — | flow-common-issues, onboarding-variables, paywall-device-compatibility-preview, paywall-product-block | analytics | 0 |
| Flow & Paywall Builder > Issues | builder | — | builder-save-publish, flow-answers, flow-common-issues | — | 0 |
| Flows & Paywalls > Custom Paywalls | released | `paywalls` | convert-paywall-to-flow, paywall-builder-templates, paywall-onboarding-builder-deprecation | ab-tests, getting-started, paywalls-legacy | 10 |
| Flows & Paywalls > Flow & Paywall builder > {flow}/metrics | released | `adapty-flow-builder` | adapty-flow-builder, flow-metrics | — | 3 |
| Placements > Flows | released | `placements` | fallback-flows, migrate-to-flows | getting-started, paywalls-legacy, placements-and-audiences, sdk-migrations | 5 |
| Flow & Paywall Builder > Flow settings and layouts | builder | — | builder-ui | flow-design | 0 |
| Flow & Paywall Builder > Loaders and progress bars | builder | — | builder-loaders-and-progress-bars | — | 0 |
| Flow & Paywall Builder > Localizations | builder | — | builder-ui | flow-design | 0 |
| Flow & Paywall Builder > Remote config | builder | — | customize-flow-with-remote-config | flow-design | 0 |
| Flow & Paywall Builder > Selectable | builder | — | flow-answers | flow-design | 0 |
| Flow & Paywall Builder > Template library | builder | — | paywall-builder-templates | flow-design | 0 |
| Flow & Paywall Builder > Version history | builder | — | builder-ui | — | 0 |
| Flows & Paywalls > Custom Paywalls > {paywall}/metrics | released | — | flow-metrics | ab-tests, paywalls-legacy, placements-and-audiences | 7 |
| Flows & Paywalls > Flow & Paywall builder > {flow}/answers | released | — | flow-answers | — | 4 |
| Flows & Paywalls > Flow & Paywall builder > {flow}/funnel | released | — | flow-funnel | — | 9 |

The dashboard links into this zone's articles 3 times.
<!-- /mill:auto -->

## Sources of truth

- **Builder code (closed-source, not citable here)** is the authority for exact in-product labels:
  the Interactions tab's trigger/action names, the conditional-action if/then/else editor and its
  comparison operators, and preset names like **Close flow**. Verified in this pass against the docs
  themselves: `onboarding-actions.mdx` and `onboarding-flow-tutorial.mdx` describe the conditional chain
  as IF / ELSE IF / ELSE, and `show-offer-on-close.mdx`'s screenshot alt text names the actual UI chips
  as lowercase **if** / **then** / **else** blocks — consistent with each other. **Corrected
  2026-11-29 (Builder code):** the condition row shows a symbol when the operator has one (`=`,
  `!=`, `>`, `<`). For **Device region** and **Device language**, the operator menu shows
  **Equals** (`=`), **Does not equal** (`!=`), **Is any of**, and **Is none of**. The menu for other
  operands shows the operator symbol when available.
- **Conditions that evaluate an element state** (the picker's **States** tab, released 2026-11-16;
  builder and transformer code, 2026-11-16). Owner article: `element-states-in-conditions`. Facts
  that article rests on:
  - The operand is `{type: elementState, elementId}` compared with a state id (`default`,
    `selected`, `focused` shown as **Active**, `invalid`, `disabled`); only `=` and `!=`.
  - The tab lists elements of the same screen (plus reusable components placed on it; inside a
    component, only its own elements) that have states of their own. A row shows the layer name,
    and the element's text only when it differs from the layer name.
  - The reference stores the internal element id, not the **Element ID** field, so renaming an
    **Element ID** does not break it.
  - A deleted element or state: a red label in the **Variable** field or **State** dropdown, and a
    tooltip that says the condition is always false until you pick another element or state.
    **Corrected 2026-11-20 (builder code, released 2026-11-19):** a condition that uses a deleted
    element, state, or variable now blocks publishing. **Publish to Live** opens **Can't publish
    yet** with the group **Broken references** and the toast "Fix N broken references before
    publishing."; a reference that only the server rejects fails the publish as **Condition uses a
    deleted element or state** or **Condition uses a deleted variable**. A delete of an element, a
    state, or a custom variable that conditions use asks first (`Delete “<name>”?`, Cancel and
    Delete). Owner rows: `flow-common-issues`, `builder-save-publish#troubleshooting`,
    `element-states-in-conditions#troubleshooting`, `onboarding-variables`, `copy-flows`. This entry
    used to say that publishing was not blocked.
  - The picker greys out an element that would close a loop of **Disabled** or custom-state
    conditions (the row reads "Circular reference: already reads this state"); a loop that arrives in
    an imported or hand-made config blocks publishing as **Circular state conditions**.
  - Custom states (2026-11-18, documented before release from the feature branch; rechecked 2026-11-23 after the release) have conditions
    of their own, a fifth kind of condition that can evaluate element states; the **State** dropdown
    lists them by name. While a state's condition is edited, the tab drops the element that owns the
    state, for any state, not only **Disabled**.
  - The canvas renders the state selected in the element's **States** section. The Builder
    evaluates state conditions when it determines which carousel slide can open first
    (Builder code, 2026-11-29).
  - **A visibility condition is stored as an AND group with a `predicates` list.** Selecting
    **Conditional** writes that group and opens the **Show element if** editor. A bare comparison
    passes `flows config validate`, but the editor's **Add Condition** does nothing on it until the
    user switches visibility away and back (measured 2026-11-16 on a flow authored through the
    CLI).
  - Element variables for inputs are `value` and `isValid`; no variable holds **Disabled**,
    **Active**, or a custom state, so those are reachable only through the **States** tab.
- **Conditions on the device platform** (the picker's **System** tab; builder and transformer
  code, 2026-11-18, before release). Owner sections: `onboarding-element-visibility` ("Show an
  element on one platform only") and `onboarding-actions` ("Show a screen on one platform only").
  - The operand is `{type: var, variableId: "system.platform"}`; the row shows `system.platform`,
    the value is a dropdown of **iOS** / **Android** (stored `ios` / `android`), operators `=` and
    `!=` only. Picking the variable presets **iOS**.
  - The SDK supplies the value on every version that renders flows (4.0.0+), so the app passes
    nothing. Huawei devices report `android`; no separate Huawei value exists.
  - Offered in every condition row (visibility, **Disabled** state, conditional text,
    conditional actions); not in text or **Set variable**, and the transformer refuses both.
  - The canvas evaluates it with the platform of the selected preview device.
  - A screen has no condition of its own: skipping a screen per platform is a conditional
    action on the screen before it, so the first screen cannot be skipped. Screen size and device
    model are not condition operands (open as of 2026-11-18).
- **Conditions on the Adapty SDK version** (the picker's **System** tab, `sdk.version`; product
  decision and builder and transformer code, 2026-11-26, before release; corrected 2026-11-27 after a
  docs review against the same code). Owner article: `flow-sdk-version-branching` (how the condition
  works, choosing the version to enter, the screen and paired-element patterns, text and state
  examples, testing, and limitations). The System tab line in `onboarding-element-visibility`, the rule sentence and a
  use-case bullet in `onboarding-actions`, a pointer in `onboarding-navigation-branching`, the
  **Invalid SDK version condition** row in `flow-common-issues`, and `onboarding-variables`,
  `paywall-device-compatibility-preview` and `builder-ui` link to it. The article names the two sides
  the main screen or element and the backward-compatible screen or element; a bare "compatible" and
  "fallback" were rejected, because "fallback" means only a custom element's fallback content.
  - **Updated 2026-11-29 (builder behavior and device tests).** The four condition editors are
    conditional actions, visibility, conditional text, and element states (custom and Disabled).
    **Updated 2026-12-13:** a fifth, the conditional screen background, takes `sdk.version` too;
    `onboarding-variables` now says "five editors" and `paywall-head-picture` links the guide.
    The text and state articles link to the guide. Two comparisons: **This version and above** (≥) and **Below this
    version** (<); picking `sdk.version` presets ≥. The value is a list (4.4 marked **Latest**, down
    to 4.0; it grows only when a feature needs a newer SDK) or free entry `major.minor[.patch]`; a
    missing patch counts as 0. **Corrected 2026-11-27 (builder code):** an empty or invalid value
    doesn't block previewing or publishing and isn't in the **Issues** panel. The row shows an error
    and the closed conditional action, visibility, or text editor marks the error. State conditions
    show the error on the row. The publication then fails with **Invalid SDK version
    condition**. **Details** gives the element link or the reported path. Users keep the last
    published version. This entry used to call an empty value an incomplete rule and to put the error
    at the condition.
  - The device compares the native iOS or Android Adapty SDK version, also inside the cross-platform
    SDKs, numerically (4.10 > 4.9). On Android it is the core library `io.adapty:android-sdk`
    version, not the BOM version. An unknown version counts as below every version, so **Below this
    version** matches. Device tests on 2026-11-29 confirmed that BOM 4.4.2 reports core 4.4.0.
  - The version to enter: feature articles state per-platform, BOM, or cross-platform versions, not
    the native version the condition reads. The article's rule: enter `major.minor`, round a patch
    requirement up to the next minor, and take the highest version across platforms. A version
    without a patch matches every patch of its minor, so rounding down shows a feature to builds
    without it (`prod_billing_price` needs iOS 4.3.1). The rule is safe because cross-platform and
    BOM releases keep the major.minor of the native SDKs they include, and only patches drift.
    Verified 2026-12-01 against the native pins of the recent 4.x releases of each cross-platform
    SDK and the BOM POMs on Maven Central: React Native 4.3.10 pins iOS 4.3.2, Unity 4.4.0 pins
    iOS 4.4.1 and core 4.4.0, and BOM 4.3.3 pins core 4.3.2.
  - The condition can't tell the app's framework. A feature that also depends on it (hero-screen taps
    outside the sheet on Android, a custom element's native view) needs the framework list from the
    feature's article.
  - **Corrected 2026-11-27 (builder code):** the canvas, which is the same surface as the dashboard
    preview, evaluates visibility and conditional text with the **Latest** minor and accepts any
    patch of that minor for **This version and above**. A hidden element is reachable in **Layers**.
    Conditional actions run on a device. The canvas displays the state selected in **States**.
    On device, a version-only custom state wins over built-in styles for the session. A matching
    Disabled condition still prevents interactions. The Adapty
    mobile app preview doesn't pass the app's version. On Android it passes the Adapty app's own SDK
    version (public `AdaptySDK-Android`, `adapty-ui/src/main/java/com/adapty/ui/internal/script/SDKGlobals.kt`).
    On iOS it passes the SDK's own version or none, depending on how the Adapty app opens the preview
    (open question).
  - **Corrected 2026-12-29 (builder and transformer code, iOS and Android SDKs 4.8).** The first
    screen in **Screens** is the default. An app can request a different start screen by name.
    A conditional action can run **On Appear**, but skipped screens run no actions.
    Put the condition on a screen that all users see before the feature.
    See `flow-start-screen` and `flow-sdk-version-branching`.
  - **Corrected 2026-11-27 (transformer code):** an element or property newer than format 5.0.0 is
    emitted only inside an `if version` with a 5.0 equivalent, so an earlier SDK never receives an
    element it can't read. A hidden element still ships to every build and adds to the flow's size.
    The visibility condition controls display after decoding. The custom element's own format
    check handles decoding and supplies its fallback on older SDKs. A visibility condition on the
    custom element can hide both the element and its fallback.
  - A declared custom variable with the id `sdk.version` keeps its meaning, and that flow's System
    tab doesn't offer the SDK version. Variables made in the builder get generated ids, so only a flow
    that sets the id itself (API, import, an AI chat) can hit this; the article no longer lists it.
  - **Corrected 2026-11-27, extended 2026-12-01 (public `AdaptySDK-iOS`):** in iOS SDK 4.0.0 through
    4.2.2, an element hidden by a visibility condition draws for one frame on every screen as it
    opens, not only on the first. `Sources.UIBuilder/UIBuilder/Rendering/Elements/AdaptyUISectionView.swift`
    is identical in every release of that range: the section starts at branch 0 and switches on
    appearance. 4.3.0 builds the right branch directly. The article states 4.0 through 4.2. For a
    main element on the first screen, it adds a new first screen, since no screen can replace the
    first one.
  - **Open question (2026-12-01): conditional text and element states on iOS 4.0 through 4.2.**
    Conditional text with a product or custom-variable case compiles to a section with the first case
    as branch 0, so that case can show for one frame on every screen. Plain conditional text
    reads a script variable; what shows before the script sets it is untraced. Element states are
    untraced. The article states neither.
- **Conditions on device region and language** (Builder code, 2026-11-29). The **System** tab
  offers both conditions in each editor that offers the platform condition. This includes
  visibility, conditional actions, conditional text, and conditions for **Disabled** and custom
  states. The owner sections are
  `onboarding-element-visibility#show-an-element-by-device-region-or-language` and
  `onboarding-actions#route-users-by-device-language-or-region`.
- **The SDK repos are explicitly not this zone's ground truth.** Articles here reference SDK-side shapes
  loosely (`AdaptyRemoteConfig`, the `remoteConfigs` array on `AdaptyFlow`, `getFlow`) only to hand the
  reader off to the platform SDK docs. Treat those shapes as owned by `sdk-flows-display` /
  `sdk-flows-manual` and their own sources (`jscore`, `ios-sdk`, etc. in `sources.md`) — don't correct or
  extend them from inside a flow-logic article.
- **What the in-dashboard preview can resolve is decided by the dashboard, not by the builder.** The
  builder's product variables can only resolve what the dashboard sent, and a field's *absence* is why a
  variable renders as a token. Updated 2026-11-27 (dashboard code): the product mapping now also has
  slots for the offer-type flags, the `offer_*` values, and the `intro_*` fields below, but it reads them
  from keys (`subscription.offer.phases`, `offerPrice`, `isFreeTrial`) that the typed dashboard product
  doesn't declare. Unless the product list returns those keys, which is unverified, offer and intro
  values still render as tokens and the flags still come only from **Preview as**. The docs keep saying
  offer values stay unresolved in the preview; confirm in the UI before changing that.
  **Superseded 2026-12-03** (builder code on the production line, confirmed in a mock-data capture of
  the builder): offer and intro values no longer render as tokens. Where the catalog has no offer data,
  the canvas shows example values by offer type: one free week; three months at half price; three
  monthly payments at half the monthly price. Only a product with no price keeps the token. The
  Variables panel gained **Products** and **System** tabs, with an editable preview value under every
  variable. The flow saves typed values, product switches and the `sdk.version` pick; Elements-tab
  selections reset on reload, and the SDKs never read any of them. The three payment-mode switches feed
  conditions only, not the example offer values. Documented in `paywall-device-compatibility-preview`
  (*Preview products and offers*, *Set preview values in the Variables panel*).
- **Device renders (2026-12-23; dashboard and backend code, `adapty-cli` 0.54.0, and live renders with iOS SDK
  4.8.0 and Android SDK 4.8.1).** Adapty opens one screen on a remote iOS simulator or Android emulator, the
  Adapty SDK draws the screen, and the reader gets one still image (mechanism confirmed by the feature team). The
  builder, the CLI and the MCP server share one renderer. Owner: `paywall-device-compatibility-preview`.
  - Uses: the flow with its unsaved edits, the font files uploaded to Adapty, and each variable's Initial
    value. It never uses the preview values of the Variables panel.
  - Shows test data for prices, periods and product titles: a random USD price and a yearly period for every
    product, with no trial or offer.
  - Shows the fallback content of a custom element, because no app code runs.
  - Doesn't show anything below the first viewport, an animation, a playing video, or the result of a tap.
  - Checks the whole flow first, so a problem on another screen can stop the render.
  - In the window, **Localization** and **Theme** also change the canvas. **Size** changes only the render.
  - The builder renders the selected layout. The CLI and the MCP server render the default layout at 402×874, in
    the light theme.
  - Not available to EU accounts on 2026-12-23. See Ripple rules for the articles that say so.
- **Intro price fields (2026-11-27, builder and transformer code).** `intro_price`,
  `intro_billing_period`, `intro_full_duration` (strings) and `has_intro_price` (boolean, conditions
  only; in text it is a publish error like the other booleans) read the first *paid* phase
  (pay-as-you-go or pay-up-front) of the offer, where `offer_*` read the first phase. They exist for a
  Google Play offer with a free trial and then a paid phase. Empty / `false` when no paid phase exists:
  a trial-only offer, any iOS free trial (StoreKit offers have one phase), and a trial + intro Google
  Play offer on an Android SDK older than 4.4.2, which sends the first phase only. Guard the intro line
  with `has_intro_price`. Settled 2026-12-13 (SDK fact check; `onboarding-variables` callout): the
  trial + intro case needs native Android 4.4.2, React Native, Capacitor, Unity or Kotlin Multiplatform
  4.4.0, or Flutter 4.4.1.
- **There is no `Offer required` publish issue (2026-11-27, builder code).** An `offer_*` or `intro_*`
  variable on a product without an offer publishes; the SDK resolves eligibility and the value is empty
  when the user has no offer. The issue went away with the per-screen product registry (2026-09-17).
  Checked: the builder's publish-issue title list, a case-insensitive search for
  `offer[-_ ]?required` in the builder, dashboard and transformer sources (titles can also be generated
  from an issue code, so the code form was searched too). Removed from `onboarding-variables`,
  `flow-common-issues` and `paywall-product-block` on 2026-11-27 — don't reintroduce it.
- **Formulas can read `offer_price` but no `intro_*` field** (2026-11-27, builder code: the formula
  operand list is the price fields plus `offer_price`).
- **The per-screen product registry (flow schema v12)** — panel behaviour, menu items, toasts, dialog
  labels, and the publish-blocking issues with their exact titles. `paywall-product-block` and
  `flow-common-issues` quote those titles verbatim — verify against the builder UI, not against a
  screenshot. Two label traps verified 2026-09-13 against builder code before release. First, the group
  label for already-used products depends on the picker: the card's **Product** dropdown and the plain
  product pickers say **Added** and mean this screen's list; a text element's `{ }` picker also says
  **Added** but spans every screen's list; the variables picker opened for a product-typed comparison or
  assignment says **Current**, and inside a card **Current** is the enclosing card's own product. Second,
  the panel's **Missing** badge (product deleted from the catalog) is a different state from **This
  product is off this screen** (product exists, not on the screen's list).
- **Flow metrics and the flow funnel are backend calculations with no source registered in
  `sources.md`** — cross-check `flow-metrics.mdx` against `paywall-metrics.mdx` for the terms they share.
  Facts settled for `flow-funnel` with the backend team before release (2026-10-02, completion rule
  revised 2026-10-23): a step is the screen's position in the profile's path, not its builder order; one
  path per profile (first appearance per screen within a run, then one run: a completing one first, else
  the longest, else the latest). Completion = a trial or purchase on a paywall screen (a purchase closes
  the flow), or the path ends on a last screen — except that a last screen which is a paywall completes
  only with a purchase. A later refund keeps the profile completed. The funnel's Completed deliberately
  differs from `flow-metrics` Completions, which count last screens only. Funnel Revenue/Purchases are
  initial purchases (first subscription payment or trial conversion, plus one-time purchases) net of
  their refunds, gross USD — unlike `flow-metrics` Revenue, which counts every transaction after the
  show; the Revenue card also counts purchases on the flow's paywall screens outside the kept run, so it
  can exceed the table's sum. Flows shown without a placement are excluded. The Platform and Subscription
  state filters exist only in the funnel; other flow views never see them.

- **Purchase and restoration outcomes** (builder and transformer code, 2026-11-19, before release).
  Owner article: `respond-to-purchase-outcomes`. Facts its neighbours rest on:
  - Labels: **Purchase** has **When succeeded**, **When failed**, **When cancelled by user**,
    **When pending**; **Restore purchases** has **When restore completed** and **When restore failed**.
    The **+** of a section adds a **Do nothing** action and opens its editor. A section without actions
    runs nothing, so the flow stays on the screen.
  - Only an **In-App Store** purchase has outcomes. Switching a **Purchase** to **Web Payment** drops
    them (undo brings them back), and the flow never receives a Web Payment result: the SDK reports only
    whether the checkout opened.
  - **Purchase** and **Restore purchases** are disabled inside an outcome, at any depth, a conditional
    action inside an outcome included.
  - The editor warns, verbatim: "Navigation or Close Flow after a purchase or restore runs right away,
    before the result. Move it into an outcome of the purchase or restore." It covers **Navigate to
    Screen**, **Navigate Next**, **Navigate back** and **Close Flow**, also inside a conditional branch.
  - Outcome actions run when the result arrives. At that moment, the screen where the purchase started
    must still be the current screen, at the same place in the navigation history. A user who went back
    to that screen before the result still gets them; a user who navigated forward to the same screen
    again doesn't. A result that arrives during a screen transition runs when the new screen appears.
  - Callback order (AdaptySDK-iOS and AdaptySDK-Android 4.4.0): native iOS and Android call the app's
    purchase or restoration callback first, then run the outcome. Closing the flow there doesn't cancel
    the outcome: its screens are lost, but **Open URL**, custom action and **Close Flow** outcomes still
    reach the app. The cross-platform SDKs deliver the event asynchronously, after the outcome has
    started, which is why the docs say only that closing the flow prevents users from seeing the screens the
    outcome actions open.
  - Android: `AdaptyFlowEventListener` is a required parameter of `getFlowView`, `showFlow` and
    `AdaptyFlowScreen`, and the cross-platform SDKs set their own. A listener callback that throws stops
    the outcome and most likely crashes the app (`FlowViewModel.handleEffect` has no `catch`), so the
    docs name no Android listener prerequisite.
  - While a purchase or restoration with outcomes waits for its result, a second tap on the same kind of
    action is ignored, for a bounded time. Actions without outcomes compile as before, with no such guard.
  - Observer mode: the SDK reports a fixed result whatever happened, **When pending** on iOS and
    **When succeeded** on Android (the builder shows this note under the sections).
  - Android drops a purchase of a product that Google Play hasn't returned yet, with no result at all
    (AdaptySDK-Android 4.3.1, `adapty-ui/src/main/java/com/adapty/ui/internal/store/FlowReducer.kt`,
    the `PurchaseProduct` branch); the button works again once the products load. iOS answers the same
    tap with a failure, so **When failed** runs.
  - Test on device: the iOS SDK's developer tools answer every purchase, restoration and web purchase
    with success after 1.5 s. The preview opens with no products, and its mock products arrive 1.5 s
    after it opens: a tap before then, or on a product missing from the mock list, fails, so **When
    failed** runs (AdaptySDK-iOS 4.4.0,
    `Sources.DeveloperTools/AdaptyUI/Dev_AdaptyUILogic.swift` and `Dev_AdaptyUITestRendererView.swift`).
    Android's developer preview answers success but drops a tap on a product that hasn't loaded.
    **Unconfirmed** which path the Adapty mobile app uses, so the docs say only that the preview can't
    make real purchases.

- **Figma import's ground truth is split across three places, and none of the closed-source ones is
  citable here.** The `/figma-import` landing page — its state machine, failure copy, and the mint call —
  is dashboard code, separate from the builder. The plugin is its own artifact, published to the Figma
  Community on 2026-08-31 as **Import to Adapty** (`figma.com/community/plugin/1674065404672377144`); the
  zip sideload was the early-access channel only. **The converter that actually maps a Figma tree to a
  flow config is closed-source and unreadable from here** (2026-09-08). What *is* reachable is the
  converter's output: `adapty flows config get --app <app> <flow-id> --json` returns the minted flow
  config, and reading two imports that way on 2026-09-08 is what the fidelity section of
  `import-from-figma` now rests on. Prefer that over task-tracker descriptions for any behaviour claim.

- **What an action does on a device is decided when the flow is compiled for the SDK, not by the editor**
  (builder code, 2026-11-10; closed-source). The canvas runs no actions at all: no **On Screen Appear**,
  no delays, no Show/Hide animation. The **Edit action** window's loop previews a Show/Hide animation
  without its delay, and a **Navigate to Screen** transition with its delay. **Test on device** plays
  everything. Check any claim about delays, animation, auto-advance, or what cancels it against the
  compiled behavior or a device, never against the canvas.

## What we document, what we don't

**Document:** building a flow's behavior in the no-code editor — screens' navigation wiring, triggers
and actions (including custom actions and the Action-ID hand-off contract), conditional
actions/branching, variables (custom, product, element) and where they can be used, assigning products
and purchase/restore buttons to a screen, the remote-config JSON authoring workflow, downloading and
scoping fallback flow files, the save/draft/publish lifecycle and flow status meanings, previewing on a
real device or in-dashboard, flow metric definitions, the six common-recipe walkthroughs, and the
conceptual case for migrating from separate onboardings/paywalls to a flow.

**Don't document:** the SDK code that fetches or renders a flow (`getFlow`, `AdaptyFlowView`,
observer mode — `sdk-flows-display`/`sdk-flows-manual`), the SDK migration steps themselves
(`sdk-migrations`), anything about a screen's visual design (`flow-design`), and the pre-Flow Paywall
Builder / Onboarding builder as if it were current (`paywalls-legacy`/`onboardings-legacy` — flows
replace them, this zone doesn't maintain them). Internal builder implementation not exposed in the UI
(e.g. how the backend resolves an A/B test weight) is also out of scope; the docs stop at what a marketer
or developer can see and click.

**Marketer's job vs. developer's job**, mixed in this zone rather than split by article:
- **Marketer/no-code, the majority of the zone**: `adapty-flow-builder`, `paywall-builder-templates`,
  `builder-ui`, `builder-navigation-actions`, `onboarding-navigation-branching`, `onboarding-actions`
  (aside from the custom-action app-handling parts), `onboarding-variables`,
  `onboarding-element-visibility`, `builder-loaders-and-progress-bars`, `paywall-product-block`,
  `builder-save-publish`, `paywall-device-compatibility-preview`, `flow-metrics`,
  `flow-builder-recipes` and its six recipes (`basic-paywall-screen`, `paywall-with-tabs`,
  `paywall-features-per-product`, `show-plans-bottom-sheet`, `show-offer-on-close`,
  `strikethrough-price`). None of these require writing app code.
- **Developer-facing, explicitly**: `fallback-flows` (download a file, add it to app code, keep an eye
  on the SDK version the file was generated for), `migrate-to-flows`'s last two of its four steps
  ("Create a new placement" is dev-adjacent, "Update the SDK" is stated in the article itself as "the
  main developer task"), and the "render the flow in your app" hand-off inside
  `customize-flow-with-remote-config` (the JSON authoring itself is no-code; reading `remoteConfigs` at
  runtime is not). `onboarding-actions`'s custom-action section also assumes a developer implements the
  handler, even though a marketer assigns the Action ID.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| adapty-flow-builder | entry | marketer, dev | 3 | tutorial |
| archive-flows | — | marketer, dev | 2 | tutorial |
| basic-paywall-screen | — | marketer, dev | 11 | tutorial |
| builder-loaders-and-progress-bars | — | marketer, dev | 13 | tutorial |
| builder-navigation-actions | entry | marketer, dev | 0 | tutorial |
| builder-save-publish | — | marketer, dev | 5 | tutorial |
| builder-ui | — | marketer, dev | 17 | tutorial |
| convert-paywall-to-flow | migration | marketer, dev | 4 | tutorial |
| copy-flows | — | marketer, dev | 11 | tutorial |
| customize-flow-with-remote-config | — | marketer, dev | 3 | tutorial |
| element-states-in-conditions | how-to | marketer, dev | 7 | tutorial |
| fallback-flows | — | marketer, dev | 4 | tutorial |
| filter-flows | — | marketer, dev | 6 | tutorial |
| flow-ai-editor | — | marketer, dev | 17 | tutorial |
| flow-answers | — | marketer, dev | 24 | tutorial |
| flow-builder-recipes | entry | marketer, dev | 0 | tutorial |
| flow-common-issues | reference | marketer, dev | 20 | tutorial |
| flow-funnel | — | marketer, dev | 19 | tutorial |
| flow-metrics | — | marketer, dev | 23 | tutorial |
| flow-permissions | — | dev, marketer | 10 | tutorial |
| flow-screen-transitions | — | marketer, dev | 3 | tutorial |
| flow-sdk-version-branching | how-to | marketer, dev | 8 | tutorial |
| flow-show-hide-animations | — | marketer, dev | 6 | tutorial |
| flow-size | — | marketer, dev | 9 | tutorial |
| flows-and-paywalls | entry | marketer, dev | 2 | tutorial |
| import-from-figma | how-to | marketer, dev | 12 | tutorial |
| migrate-to-flows | migration | marketer, dev | 8 | tutorial |
| onboarding-actions | — | marketer, dev | 28 | tutorial |
| onboarding-element-visibility | — | marketer, dev | 6 | tutorial |
| onboarding-flow-tutorial | — | marketer, dev | 10 | tutorial |
| onboarding-navigation-branching | — | marketer, dev | 5 | tutorial |
| onboarding-variables | — | marketer, dev | 13 | tutorial |
| paywall-builder-templates | — | marketer, dev | 7 | tutorial |
| paywall-device-compatibility-preview | — | marketer, dev | 7 | tutorial |
| paywall-features-per-product | — | marketer, dev | 10 | tutorial |
| paywall-onboarding-builder-deprecation | migration | marketer, dev | 5 | tutorial |
| paywall-product-block | — | marketer, dev | 18 | tutorial |
| paywall-with-tabs | — | marketer, dev | 12 | tutorial |
| paywall-with-trial-toggle | — | marketer, dev | 6 | tutorial |
| respond-to-purchase-outcomes | — | dev, marketer | 6 | tutorial |
| show-offer-on-close | — | marketer, dev | 7 | tutorial |
| show-plans-bottom-sheet | — | marketer, dev | 11 | tutorial |
| strikethrough-price | — | marketer, dev | 6 | tutorial |
<!-- /mill:auto -->
## Reader jobs

- **First-time flow builder (marketer/PM).** Lands on `adapty-flow-builder` from the Flows page or the
  sidebar. The article orients them correctly: it explains what a flow is, shows what's buildable, and
  routes onward through `paywall-builder-templates` ("Create a flow" — start from a template or
  scratch), the behavior building blocks (`onboarding-actions`, `onboarding-variables`,
  `onboarding-navigation-branching`) alongside the visual ones in `flow-design`, then
  `builder-save-publish` and attaching the result to a placement. **This is only half the job — the
  flow still has to reach a device.** The reader's next stop is `sdk-flows-display`: the platform's
  "Display flows & paywalls" article (for example `ios-present-paywalls`, which covers
  `AdaptyFlowView`/`AdaptyFlowController`) is where they learn how the SDK actually renders the flow
  they just built.
- **Marketer building a specific screen type.** Arrives at one of the six recipes in
  `flow-builder-recipes` (e.g. `paywall-with-tabs`, `show-offer-on-close`) via search or the "What you
  can build" list on `adapty-flow-builder`. Each recipe is self-contained, states its prerequisites
  (usually "build a paywall screen first, see `basic-paywall-screen`"), and ends with the same two-step
  "Next steps" (save & publish, add to a placement) — a consistent, non-dead-end pattern across all six.
- **Developer wiring runtime resilience.** Arrives at `fallback-flows` (often from a checklist or from
  `adapty-flow-builder`'s own links) to keep the flow visible when the SDK can't reach Adapty. The
  article is explicit that this is developer work: download the platform's fallback JSON, then continue
  into `sdk-flows-display`'s `use-fallback-paywalls` family (e.g. `ios-use-fallback-paywalls`) to wire
  the file into app code — the same family a paywall fallback uses, confirmed shared in the article
  itself.
- **Developer/PM updating copy without a release.** Arrives at `customize-flow-with-remote-config` to
  edit the flow's JSON payload — no code required for this half. To actually consume the payload, the
  article hands off to `present-remote-config-paywalls` (iOS) or `present-remote-config-paywalls-android`
  — both in `sdk-flows-manual`, a different neighbour than the one above, because reading remote config
  at runtime is a distinct SDK surface from rendering the flow itself.
- **Team deciding whether to migrate off separate onboardings/paywalls.** Arrives at `migrate-to-flows`,
  which compares flows against Paywall Builder paywalls and onboardings, then walks four steps ending in
  "Update the SDK" — which sends the reader to the platform's v4 migration guide (`sdk-migrations`) and a
  sandbox-purchase check (`testing-and-release`). See the open question below: a reader who reads this
  far and decides *not* to migrate yet has no forward link back to the legacy builders they're staying
  on.

## Ripple rules

- **Flow map (2026-12-29, builder code and UI, flow-generator map tests).** `builder-ui#flow-map`
  covers the controls for flows with at least two screens. `onboarding-navigation-branching`
  explains arrows and warnings. All layouts share a screen list, but the map draws the connections
  for the selected layout. One arrow can represent several elements. **Nothing leads here** means
  no path from **Start** reaches the screen, even through other screens. An app can still take
  users directly to that screen. Check every layout and app entry point before deletion
  (`paywall-layout-and-products`). An explicit **Navigate to Screen** reference elsewhere prompts
  for confirmation. **Navigate Next** alone does not.
  `flow-screen-map` covers the shareable HTML and text maps. The skill omits actions in shared
  components and flags a screen with only **Navigate back** as a dead end. The builder counts
  **Navigate back** as an exit, even when users have no previous screen.

- **Answers in flow analytics ripple (added 2026-12-06).** `flow-answers` owns what a flow sends to Adapty, the
  builder switches, the Issues warnings, the **Answers** tab and the counting rules. Restated, and moving with
  it: `flow-funnel#filter-and-split-by-answer` (its subsections and its control bullet), the `flow-metrics` intro,
  `builder-number-picker#see-the-numbers-in-adapty-analytics`, the paragraph after the tip in
  `builder-inputs-and-forms#use-input-values`, the `onboarding-quizzes` intro, the **Manage groups** list in
  `flow-selectable-elements`, two bullets in `flow-analytics-ids`, the **Won't block publishing** bullet in
  `builder-save-publish`, the **Flow settings** bullet of `builder-ui`, the question-settings bullet of
  `flow-layouts#edit-a-layout`, the `FlowAnswersInAdapty` snippet on the
  seven `*-flow-input` pages, the `isBackendEvent` row of `FlowInputParams`, and the privacy sections
  `apple-app-privacy#answers-to-flow-questions` and `google-play-data-safety#app-activity`. What happens to the answers
  of a deleted profile is also restated in `profiles-crm#delete-a-profile` and in the `deleteProfile` description
  of `adapty-api.yaml`. Since 2026-12-22 `developer-cli-flows` (`flows answers catalog`, `flows answers get`, and the
  split of `flows funnel get`) restates the reasons a question sends no answers, the **No answer** row and the
  multi-choice rule, and links the metric definitions here by anchor; `adapty-mcp` names the answers in its **Flow
  analytics** row. A change to which elements send
  answers (for example a slider) touches all of them.
  **Updated 2026-12-14:** the list of which elements are questions lives in one place,
  `flow-answers#which-elements-are-questions` (since 2026-12-17 the heading reads "Which flow elements send
  answers" and keeps the old anchor as a custom ID: a list of element types and what each sends, plus how to tell a
  question by its **Send to analytics** switch). The intro of `flow-answers`,
  `builder-number-picker`, `flow-selectable-elements`, `onboarding-quizzes`, `builder-inputs-and-forms` and
  `builder-save-publish` link to it instead of listing the types. **Keep that anchor stable:** the Flow & Paywall
  Builder's **Publish changes?** dialog banner ("Answers won't go to Adapty analytics") is planned to link to it once
  the page is live. Renaming the heading breaks a link in the product, which no docs link checker sees.

- **Custom element data (added 2026-12-09, updated 2026-12-11).** The data settings of a custom element
  are written once in `flow-custom-element-data`, a separate article since 2026-12-09 (review of
  PR #1042): the read-only **Payload** items, the equations of the **Variables** section (read
  `goal = user_goal`, save `user_age = age`, **Both ways** `zoom <-> map_zoom`), the **Include in
  Localizations** checkbox, the publish limits, and renaming after an app release. Its terms: "Payload
  item", "equation" (not "row"), "custom variable" (not "flow variable"), and "a variable from your
  native view code" (not "field name"). Other pages link to its sections and don't repeat its builder
  steps. `flow-custom-elements` owns adding a custom element, its fallback content, and the Type and ID.
  The same behavior shows in: the read and send sections of `ios-flow-custom-elements` and
  `android-flow-custom-elements` (the code; the wrapper pages and the recipes link to these two pages),
  the "Pass data between the flow and the native view" section of the five wrapper
  `*-flow-custom-elements` pages (links only), the comparison of the app message and the message from the native view in
  `flow-app-values#send-values-from-a-custom-element`, the On app value text of `onboarding-actions`, the
  config shape in `developer-cli-flows#custom-element-data-in-a-flow-config`, the shared intro snippet
  `FlowCustomElementsIntro.mdx`, and the recipe setup snippet `CustomElementInputBuilderSetup.mdx` with the
  seven `*custom-element-input` recipes. Since 2026-12-23, the builder snippets of the web page recipe
  (`CustomElementWebPageBuilderSetup.mdx`: Text Payload items, a **Both ways** equation and a write-only
  equation) and of the Rive recipe (`CustomElementRiveBuilderSetup.mdx`: Text and Image Payload items)
  link to the same sections. A change
  of a Payload or equation rule, an equation direction, or the send call moves all of them.
- **Web page and Rive recipes for custom elements (added 2026-12-23; five more platforms 2026-12-24).**
  `custom-element-web-page` and `android-custom-element-web-page` show a page of the reader's site in a
  web view of the app. `custom-element-rive-animation` and `android-custom-element-rive-animation` play a
  Rive file that the app downloads from an address in the flow. Since 2026-12-24, both recipes have a
  page for each of the seven platforms: `<platform>-custom-element-web-page` and
  `<platform>-custom-element-rive-animation` for `react-native`, `flutter`, `capacitor`, `kmp` and
  `unity`. The platform
  pages hold the prerequisites, the code blocks and the links to the platform guide; the shared text is
  in snippets: `CustomElementWebPageIntro.mdx`, `CustomElementWebPagePage.mdx` (the sample page and its
  two script functions), `CustomElementWebPageVariables.mdx`, `CustomElementWebPageBuilderSetup.mdx`,
  `CustomElementWebPageView.mdx`, `CustomElementWebPageTest.mdx`, `CustomElementWebPageNotes.mdx`,
  `CustomElementRiveIntro.mdx`, `CustomElementRiveAnimationFile.mdx`, `CustomElementRiveBuilderSetup.mdx`,
  `CustomElementRiveView.mdx`, `CustomElementRiveTest.mdx` and, since 2026-12-24,
  `CustomElementRiveNotes.mdx` (the **Requirements and limitations** section of the seven Rive pages).
  What moves together:
  - **Names.** The Types (`web_page`, `rive_animation`), the Payload items ("url" and "values" for the web
    page; "url", "artboard", "animation" and "poster" for Rive), the names that the page uses ("focus" and
    "action", the `flowBridge` handler, `sendToFlow`, `window.onFlowValues`) and the variables
    (`workout_focus`, `page_action`) are in the snippets, in the HTML block and in the Swift, Kotlin and
    Java blocks. A rename moves all of them, and the alt text of the demo videos when the visible text
    changes.
  - **Resolver and app class blocks.** The resolver block of each page is the same resolver with the one
    Type of the recipe. The Android `App` block of the Rive recipe has the call that starts the Rive
    runtime; the web page recipe has the same class without it.
  - **Copies of the code on the other platforms.** The React Native, Flutter, Capacitor and Kotlin
    Multiplatform pages hold copies of the Swift blocks of the iOS pages and of the Kotlin blocks of the
    Android pages: the view and the resolver, character for character. They don't copy the `App` blocks.
    Each of them sets the resolver with one line, in the file that the input recipe of its platform
    names, and the Rive pages add the line that starts the Rive runtime on Android. A change of a view
    or resolver block of an iOS or Android page moves the eight copies. The two Unity pages hold no view
    or resolver code. They link to the steps of the iOS pages and to the **Java** tab of the Android
    pages, and they depend on the step headings of those pages and on the class names (`WebPageView`,
    `WebPageLayout`, `RiveAnimationView`, `RiveAnimationLayout`, `CustomElementsResolver`). The Unity
    pages hold only the Unity files: `CustomElements.swift` and `CustomElements.java` on both pages,
    and, on the Rive page only, the `.androidlib` folder with its `build.gradle` file and the dependency
    file for the Rive Swift package. The Unity web page recipe has no `.androidlib` folder since
    2026-12-24: it needed the folder only for the Back button code, which is gone. Both dependency
    files of the Rive page have the names that the Unity Lottie recipe uses, so the page says what to
    add when the project already has them. The Unity pages follow
    `unity-flow-custom-elements#pass-the-resolver-to-the-sdk`; a change of the C# class or of the
    exported names there moves them.
  - **Platform wiring.** The file names and places that the eight tabbed pages name (the app target,
    the folder and the `package` line for the Kotlin file, the manifest path, the file that sets the
    resolver) are the ones of the input recipe and the guide of each platform. The Android setup bullets
    link to `#add-the-adapty-ui-library` of each guide (Capacitor also `#add-kotlin`), and the Kotlin
    Multiplatform pages link to `kmp-flow-custom-elements#set-up-your-ios-project`. A change of that
    wiring in a guide moves the two recipes of the platform too. Since 2026-12-24 the tabbed pages
    also hold three more platform facts: the Gradle block that adds the Android Rive runtime (the
    build file and the syntax of the platform), the Xcode project and target that get the Rive Swift
    package, and a sentence after the Android registration block that the resolver of the recipe takes
    no parameters, while the guide of the platform sets `CustomElementsResolver(this)`. The Capacitor
    setup bullet follows the Capacitor 8 and Capacitor 9 split of
    `capacitor-flow-custom-elements#add-kotlin`. A change of the resolver in a guide, of that split, or
    of a project template moves these lines.
  - **Builder rules.** `CustomElementWebPageBuilderSetup.mdx` and `CustomElementRiveBuilderSetup.mdx`
    link to `flow-custom-elements` (the element settings and the fallback) and `flow-custom-element-data`
    (Payload items and equations), and don't repeat their rules. `CustomElementWebPageBuilderSetup.mdx`
    also links to `onboarding-actions` (`#on-app-value`, `#navigate-next`, `#purchase` and
    `#set-variable`) and to the way-out warning in
    `flow-app-values#trigger-an-action-with-on-app-value`. `CustomElementWebPageVariables.mdx` and
    `CustomElementWebPageNotes.mdx` link to `onboarding-variables#let-your-app-set-a-variable`. A change
    of one of those rules or anchors moves the snippet that links to it.
  - **Inbound links.** Each recipe has a line in the Examples lists of `flow-custom-elements` (the
    `InlineTooltip` form, with a link for each of the seven platforms) and of the seven
    `*-flow-custom-elements` guides, and an entry in the seven platform sidebars after the input recipe.
  - **Runtime versions.** The Rive pages name the runtime version that the code was tested with
    (6.32.1 on iOS, 11.17.2 on Android). A runtime update that changes the view classes moves the code
    blocks and that sentence. All Rive pages with Android code also say that the Android runtime
    11.17.2 needs `compileSdk` 36 and Android Gradle plugin 8.9.1, and the Unity page has both
    versions in its dependency files and names the first Unity version that meets them (6000.0.61f1).
    Since 2026-12-24, next to each version sentence, the pages say that the code uses the legacy API
    of the runtime (`RiveViewModel` on iOS, `RiveAnimationView` on Android) and that the build shows
    deprecation warnings. A runtime update moves all of those lines.
  - **Android poster.** `android-custom-element-rive-animation` says that the view from `imageView`
    stretches the poster to the size of the custom element, as the Image Payload row of the table in
    `android-flow-custom-elements` does. A change of that behavior moves both. The iOS view keeps the
    proportions of the poster. For this reason `CustomElementRiveBuilderSetup.mdx` sets a **Fixed**
    width and a **Fixed** height with the proportions of the picture for a custom element with a
    poster, and **Fill** with a fixed height only for one without. The Android paragraph refers to
    that step.
  - **Way out of the web page screen.** Step 6 of `CustomElementWebPageBuilderSetup.mdx` is required
    since 2026-12-24: one button outside the custom element, with **Navigate Next** or **Close Flow**.
    It is the exit for two cases: the page doesn't load (the native view shows its error message and
    **Try again**, and the fallback doesn't appear), and the fallback is on screen. The fallback of
    step 4 holds a button for each option. Each button has two actions, **Set Variable** and then
    **Navigate Next**, because a change by **Set Variable** doesn't start the **On app value** trigger.
    A text message is the alternative. `CustomElementWebPageTest.mdx` verifies the
    button in the error test and in the fallback test, `CustomElementWebPageNotes.mdx` has the
    **Internet connection** bullet, and step 3 of the Unity page names the button. The step repeats
    the rule of `flow-custom-elements` (essential parts stay outside the custom element) and of the
    warning in `flow-app-values`. A change of one of these moves the others.
  - **No Back button code.** The Android web page view doesn't handle the system Back button since
    2026-12-24 (the reasons are in the Documentation gaps section). The Android tabs say that Back
    doesn't open the previous page and that linked pages need a link back, as the iOS text does. Don't
    add Back handling to a copy of the view without the checks listed there.
  - **What needs an app release.** The table in `flow-custom-elements#what-changes-require-an-app-release`
    has a row for the page or the animation file that the native view loads from an address in the
    Payload: a change of the `url` item and a publish, with no app update. The intros and the
    **App releases** bullets of `CustomElementWebPageNotes.mdx` and `CustomElementRiveNotes.mdx` say
    the same. A change of that promise moves the row and the four snippets.
- **`flow-funnel` ↔ `flow-metrics` ↔ the seven `*-flow-screen-views` guides (added 2026-10-02).**
  `flow-metrics` points at the funnel twice (intro, and the "not a per-screen funnel" paragraph under
  Metrics controls), and every `<platform>-flow-screen-views` guide in `sdk-flows-display` opens with a tip
  that now says the dashboard funnel already shows per-screen drop-off. If the funnel's scope changes
  (branching coverage, an all-versions mode), those eight sentences move with it. The two Revenue
  definitions differ on purpose (initial purchases vs every transaction after the show); a change to either
  must keep the contrast sentence in `flow-funnel#revenue` true. The same holds for completion: a change to
  `flow-metrics` Completions (last screen only) must keep the contrast sentence in `flow-funnel#completed`
  true.
- **`adapty-flow-builder` ↔ `migrate-to-flows`: verified duplicated content, not just co-change.** Both
  articles carry the identical "Flows require Adapty SDK v4.0 or later." `:::important` callout,
  word-for-word (rewritten 2026-08-13 from the five-platform list after the owner confirmed all seven
  SDK platforms support flows), and embed the same YouTube video (`8Cby6lVGI0o`). Cochange confirms
  this pair moves together (3× in `mill:cochange flow-logic`); a version-support change to Flow & Paywall Builder
  must update both copies of this sentence, not one.
- **`adapty-flow-builder` ↔ `builder-ui` ↔ `paywall-builder-templates` ↔ `flow-builder-recipes` ↔
  `onboarding-flow-tutorial`: the hub cluster.** Cochange shows every pair in this set at 1–3× (e.g.
  `adapty-flow-builder`+`builder-ui` 3×, `builder-ui`+`paywall-builder-templates` 2×). Directly confirmed
  in git history: commit `660fd74dd` ("New videos + YouTube playlist callout") touched all five in one
  pass (plus `flow-design`'s `manage-paywall-ui-elements`). Any change to the top-level Flow & Paywall Builder
  narrative, its embedded videos, or its "what you can build" list ripples across this whole cluster.
- **`flow-common-issues#a-flow-wont-preview-or-publish` is the single canonical list of "blocks
  previewing and publishing" conditions.** Adding a new publish-blocking condition anywhere in the
  builder needs a new callout at its source article *and* an entry in that section — co-change mining
  alone would likely miss this, which is exactly the kind of rule the read-through was for.

  **Moved 2026-08-13** (this branch): the list used to live at `builder-save-publish#troubleshooting`,
  rendered from the reusable `<FlowBuildErrors/>` in both `builder-save-publish.mdx` and
  `paywall-device-compatibility-preview.mdx`. It now lives inline on the new `flow-common-issues`
  article, both former hosts carry a cross-link instead, and all 13 inbound links were repointed.
  `FlowBuildErrors.mdx` is deliberately **left on disk but unreferenced from English** — seven
  `src/locales/*` copies of the two former hosts still import it, and deleting it would break their
  build until the translation workflow regenerates them. It joins 12 other already-orphaned reusables
  (`for f in src/components/reusable/*; do grep -rl "reusable/$(basename $f)" src/content/docs src/components; done`),
  so the orphan is normal here rather than a defect. Delete it once the locale copies regenerate.

  **The previous version of this rule undercounted the inbound links** — it named 9 across 3 articles
  (six callouts in `onboarding-actions`, two in `paywall-product-block`, one in
  `customize-flow-with-remote-config`). `grep -rn "builder-save-publish#troubleshooting\|builder-save-publish#publish-a-flow" src/content/docs/`
  returned **13 across 5**. The three it missed: `onboarding-actions.mdx` actually had **eight**, not
  six (the brief's list omits the **Select product** callout at line 188 and the "see the full list"
  summary at line 300); `onboarding-text.mdx:163` (empty **Open URL** action) was not mentioned at all;
  and `paywall-layout-and-products.mdx:53` (a deleted screen orphaning its **Navigate to Screen**
  action) pointed at `#publish-a-flow` — the publish *instructions*, not the error list — so a grep for
  `#troubleshooting` alone would never have found it. When re-auditing this rule, grep for the article
  id without an anchor.
- **`paywall-product-block` ("Set up purchases") is the canon for two duplicated micro-recipes, not just
  a cross-link target.** The "add a purchase button: On tap → Purchase → `products.selectedProduct`"
  steps are re-explained near-verbatim (not just linked) in `basic-paywall-screen`, `paywall-with-tabs`,
  `paywall-features-per-product`, `show-plans-bottom-sheet`, and `onboarding-flow-tutorial` — five
  duplicate copies. The "insert `products.selectedProduct.prod_price` into a button label" micro-recipe
  is duplicated the same way in `paywall-with-tabs`, `paywall-features-per-product`, and
  `show-plans-bottom-sheet`. A change to either mechanic (e.g. a renamed action type, a new required
  field) must be checked against all of these, not just against `paywall-product-block` itself.
- **The three previews have fixed names, and two headings keep an old anchor (2026-12-23).** The names say what
  draws the screen and where the reader opens it: **Hardware preview (Adapty app)** (`#preview-on-devices`), **Virtual
  device preview (Flow & Paywall Builder)** (`#virtual-device-preview-flow--paywall-builder`), and **Design preview
  (Flow & Paywall Builder)** (`#preview-in-the-adapty-dashboard`). The image is a *device render*, and the reader
  *generates* it. Reviewer feedback rejected "capture" (it reads as a screenshot the reader takes) and "request" (it
  reads as asking for approval); both stay only where a UI label, a CLI status or an HTTP request uses them. 16 other
  articles link to `#preview-on-devices`. The virtual-device heading has no custom anchor, so a rename breaks the links
  from `adapty-flow-builder`, `builder-ui`, `flow-layouts`, `using-custom-fonts-in-flow-builder`,
  `developer-cli-flows` and `adapty-mcp`.
- **Seven articles say that device renders aren't available to EU accounts (2026-12-23).** When the EU gets them,
  remove the sentence from all seven: `paywall-device-compatibility-preview`, `builder-ui`, `flow-generator-skill`,
  `developer-cli-flows`, `developer-cli-authentication`, `adapty-mcp` and `eu-cluster`. `developer-cli-authentication`
  and `eu-cluster` list the renders next to the Ads Manager and attribution commands, so remove only the renders there.
  Check the availability in backend code first.
- **The "Test on device" QR flow is described in three places, and two of them share a sentence.**
  `paywall-device-compatibility-preview.mdx`'s "Hardware preview (Adapty app)" section and `migrate-to-flows.mdx`'s
  "Preview on device" section both walk the same four steps (download the Adapty app, click **Test on
  device**, pick a locale, scan the QR) and both carry a near-identical "prices shown aren't real, Adapty
  can't reach the stores" caveat. Git confirms this pair already ripples together in practice: commit
  `9159e2e69` ("Add Android app links alongside iOS app links") touched both files in the same pass.
- **Test on device needs the Adapty mobile app signed in (2026-10-12).** Both walkthroughs now say to sign
  in with the account used in the dashboard, and the preview article's troubleshooting maps an HTTP 401 to
  a signed-out app. Verified against backend code: the mobile preview request requires an authenticated
  user with access to the app. The 401 wording comes from a customer report, not from the mobile app's
  source, which isn't available here.
- **The product card's offer dropdown is labelled in three articles across two zones.** `create-offer`
  (`products-and-offers`) is the canon for binding an offer to a product card
  (`create-offer#add-offer-to-flow`); `paywall-product-block` and the `paywall-with-trial-toggle` recipe
  each repeat the control's label in their own steps. When the control is relabelled, all three move
  together — `grep -rn "offer dropdown\|Select offer" src/content/docs/` finds them. This already went
  stale once: the dropdown's placeholder **Select offer (optional)** was replaced by **No offer** in the
  builder (builder code, 2026-08-24), and all three articles still carried the old label until 2026-08-24.
- **Metrics-field additions are a cross-zone ripple that still touches this zone.** Commit `c65300c71`
  ("New webhook fields") touched `flow-metrics.mdx` together with `paywall-metrics.mdx`,
  `placement-metrics.mdx`, `results-and-metrics.mdx`, and `webhook-event-types-and-fields.mdx` in one
  pass — mostly outside flow-logic, but a new revenue/proceeds/webhook field belongs in `flow-metrics`
  too whenever it lands in that cluster.
- **Purchase and restoration outcomes are restated in many places (2026-11-19).** The owner is
  `respond-to-purchase-outcomes`; short versions live in `onboarding-actions` (Purchase, Restore
  purchases, Action order), `paywall-product-block` (Continue the flow after the paywall),
  `onboarding-navigation-branching`, two `flow-common-issues` entries, the preview sentence in
  `paywall-device-compatibility-preview`, `flows-with-your-own-payments` (observer mode), and the
  purchase and restore callbacks of the seven `*-handling-events` pages in `sdk-flows-display`. A
  relabelled outcome, a new result, or a change to which actions may follow a purchase moves all of
  them.

- **`flow-show-hide-animations` owns how to use Show element and Hide element (2026-11-10).** It covers
  the default (every element appears when the screen opens), which trigger fits which moment and where it
  goes, the starting **Visibility** of each target, the **Delay** and **Animation** settings, and three
  cases where both settings do nothing: conditional visibility, reusable components, bottom sheets.
  `onboarding-actions#showhide-elements` stays a short reference entry with a link, as **Navigate to
  screen** does for `flow-screen-transitions`. A change to the action's settings or exceptions ripples
  into `onboarding-element-visibility` (a condition overrides Show/Hide when its variable changes;
  conditional elements neither animate nor wait), `show-plans-bottom-sheet` and `flow-design`'s
  `builder-containers` (a sheet ignores **Animation** and **Delay**), `flow-design`'s `builder-styling`
  (**Show** / **Hide** are starting states), `convert-paywall-to-flow` (a converted close-button delay is
  a hidden button with its own **On Screen Appear** **Show element**), `builder-loaders-and-progress-bars`
  (a hidden progress bar starts to fill when **Show element** reveals it; a spinner offers only **On Screen Appear**), and `flow-design`'s `flow-timer` (the close-button recipe).
- **Auto-advance has one canon: `flow-screen-transitions#move-users-to-another-screen-automatically`
  (2026-11-10).** Five pointers link to that anchor: `onboarding-actions` (Navigate to screen),
  `onboarding-navigation-branching`, `builder-navigation-actions`, `builder-loaders-and-progress-bars`,
  and the note in `flow-show-hide-animations`. Renaming the heading means retargeting all five
  (`rg -n move-users-to-another-screen-automatically src/content/docs`).
- **The 5-second **Delay** limit is stated in four articles, and one sentence is shared word for word.**
  `flow-screen-transitions`, `flow-show-hide-animations`, `flow-timer` (the Countdown route takes over
  beyond 5 seconds), and `builder-loaders-and-progress-bars`. The first two carry the identical "Use whole
  seconds: on iOS, a delay rounds up to a whole second." Keep that sentence identical in both.
- **Element state conditions have one owner: `element-states-in-conditions` (2026-11-16).** Pointers
  to it: `onboarding-element-visibility` (picker tab list and one intro sentence), `onboarding-text`
  (tab list and one sentence after the conditional-text steps), `onboarding-actions` (the "select a
  variable or the state of another element" sentence), `builder-navigation-actions` (router list),
  and `flow-design`'s `builder-element-states` (two pointers). Which state wins when several apply
  lives in `builder-element-states#when-several-states-apply-to-one-element`, and the article links
  there. A new picker tab, operand, or system state ripples into all of these. The **Circular state
  conditions** publish blocker has its row in `flow-common-issues`; the owner article covers only
  the picker side, as an item in its "you can't pick" list. Custom states (2026-11-18) reached the
  owner article's intro list, the **States** tab list, the **On Tap** rule, and both "you can't pick"
  items; `flow-common-issues` gained an **Invalid State Condition** row (a condition row with a value
  but no variable).
  Shipped-skill delta, flagged 2026-11-16 and not edited (the skills have their own owner):
  `flow-generator/references/verify-config.py` has no `elementState` case in its condition walker,
  so its local check rejects a flow the publish gate accepts; `flow-generator/references/flowkit.py`
  writes a bare comparison from `when()` (the builder expects the AND group above) and says there
  is no disabled mechanism; `flow-generator/references/flow-schema.md` says a button cannot be
  disabled. The builder supports a **Disabled** state with a condition.
- **The **On tap** "Supported on" cell in `onboarding-actions` was completed on 2026-11-11** from the
  element types that offer the trigger in the builder (dashboard code, 2026-11-10): buttons and other
  containers, quiz options, toggles, countdowns, images, videos, icons, text, carousels, bottom sheets,
  tabs, products. A new tappable element type needs an entry there and a check of the trigger table in
  `flow-show-hide-animations`.
- **`flow-builder-recipes` links platform recipes with a sentence, not a card (2026-11-18).** Its
  `<CustomDocCardList />` lists `tutorial.json` children only, so a recipe in a platform sidebar, such as
  `ios-virtual-currency-top-up`, gets a sentence link in the intro, next to the custom element examples.
  The same recipe has five more inbound links in prose: `onboarding-actions` (the custom action uses),
  `handle-paywall-actions`, `flow-custom-elements` and `ios-flow-custom-elements` (Examples), and
  `ios-flow-custom-tags`, plus three virtual currency articles that the `products-and-offers` brief
  lists (`rg -l ios-virtual-currency-top-up src/content/docs`, 2026-11-18: nine articles and `ios.json`).
  An Android version of the recipe adds its link in each of these places, in the `InlineTooltip` form
  that the custom element examples use. **The recipe was rebuilt on 2026-11-19** as "Spend and sell
  virtual currency in flows": two flows, no rewarded ad, no custom action, no upgrade offer. The links
  from `onboarding-actions` and `handle-paywall-actions` sent rewarded-ad readers to it, so their link
  text must not promise an ad. The rebuilt recipe puts one custom element Type on two elements
  (`spend_button` with the IDs `energy_refill` and `unlimited_energy`, one Swift view for both), and the
  balance element (Type `currency_balance`) in both flows. A change to how the resolver receives
  the Type and the ID, or to which resolver a flow uses, ripples into it.

- **`onboarding-actions#request-permission` owns the builder side of Request permission (2026-11-20).**
  Pointers to it: the seven `*-handle-permissions` articles in `sdk-flows-display` (their "Before you
  start" flow bullet) and `respond-to-purchase-outcomes` (the actions you can't add to an outcome). The
  section's warning names the per-SDK outcome without app setup; that list must match the
  `sdk-flows-display` brief's 2026-11-20 findings. The Action order bullet restates the builder's warning
  for navigation placed after the request (dashboard code, 2026-11-20). The trigger table above it still
  says **On screen appear** / **On tap** while the builder labels are **On Screen Appear** / **On Tap**.
- **Request permission's per-kind facts live in `flow-permissions` (2026-11-24, updated 2026-11-26).** The
  builder prints the full declarations row of the selected kind, with its qualifiers (OS versions,
  capabilities, Health Connect as a note for health on Android), from the same data as
  `FlowPermissionDeclarations` (dashboard code, 2026-11-27; until then it named one main key).
  Since 2026-11-26 the owner of every per-kind fact (dialog, all keys and capabilities, API levels, the
  native result → answer → section → outcome table) is the shared article `flow-permissions`, assigned to
  this zone on 2026-11-27 (its siblings, such as `respond-to-purchase-outcomes`, are here). Its summary
  table is the `FlowPermissionDeclarations` reusable; the iOS and Android guides carry inline copies. `onboarding-actions#request-permission` links
  `flow-permissions` once, after the sentence that lists example permissions. A new permission kind or a
  changed declaration moves those together, along with the routing list in
  `onboarding-actions#request-permission` and the builder's setup line, which must stay equal to
  `FlowPermissionDeclarations`.

## Boundaries

flow-logic is behaviour and lifecycle; `flow-design` is appearance. The distinguishing question: **is
the reader's task answered by describing a trigger, action, condition, variable, product/purchase
assignment, or a stage of the create→preview→publish→measure lifecycle (flow-logic) — or by describing
a screen's layout, an element's look, a style, dark mode, a font, or translated copy (flow-design)?**
The six "Common flow recipes" stay in flow-logic under this test even though each one also walks through
layout steps: what makes each recipe worth writing down is always a behaviour mechanic — a variable
binding (`strikethrough-price`), a conditional-visibility rule keyed to the selected product
(`paywall-features-per-product`), a Show/Hide action (`show-plans-bottom-sheet`), a conditional action on
a Boolean flag (`show-offer-on-close`), or a purchase/restore wiring pattern that repeats across all six.
The layout instructions in a recipe are scaffolding for that mechanic, not the reason the recipe exists.

`adapty-flow-builder` and `builder-ui` sit in flow-logic as the entry point and the full interface
reference, and both link out into `flow-design` topics (element library, styles, dark mode, localization)
constantly — that's expected of a hub and entry point, not a boundary violation. The reverse is also true:
`flow-design`'s hub articles are expected to link back into flow-logic's Interactions/Actions/Variables
topics whenever an element's *behaviour* (not its look) comes up.

`fallback-flows`, `customize-flow-with-remote-config`, and `migrate-to-flows` are inherently cross-zone
with the SDK side — see "Reader jobs" for exactly which `sdk-flows-display`/`sdk-flows-manual`/
`sdk-migrations` article each one hands off to. That hand-off is the boundary, not a gap: this zone owns
"what you configure in the dashboard," the SDK zones own "what code reads it."

Per-kind permission facts (what each permission shows users, its `Info.plist` keys, Android permissions
and OS versions, the answer to pass) route to `flow-permissions` (this zone since 2026-11-27); the app code that answers them is the
`handle-permissions` family in `sdk-flows-display`. The **Request permission** action itself (triggers, outcome sections, one request at a time) stays here in
`onboarding-actions#request-permission` (2026-11-26).

## Ticket language

Corpus-wide synonyms (Flow Builder ↔ Flow & Paywall Builder, paywall ↔ flow in v4, remote config ↔ custom JSON) live in
`aliases.md` and are deliberately not repeated here. Several filenames in this zone are frozen from the
pre-flow era (`paywall-*`, `onboarding-*`) — the ticket's word for a thing rarely matches the id.

| How a ticket says it | Where it actually lives |
|---|---|
| "flow logic", "flow behavior", "the branch didn't fire", "what does this panel do", "where is the publish button" | This zone, not `flow-design` — apply the Boundaries test (trigger/action/condition/variable/lifecycle = here; layout, look, style, copy = `flow-design`). A pure "tour the interface" question is `builder-ui`, which is also the fastest way to answer "where is X in the editor". |
| "create a flow", "start from a template", "template gallery", "duplicate flow name warning" | `paywall-builder-templates` — the create-a-flow entry point despite the pre-flow filename. `adapty-flow-builder` only orients; it doesn't walk the creation steps. |
| "buy button does nothing", "restore link", "price inside the button label", "pre-selected plan", "assign a product to a card" | `paywall-product-block` is canon for all of it — and an unassigned product element is also one of the conditions that blocks publishing, so a "flow won't publish" ticket often ends here. Five recipes re-explain these steps verbatim; fix the mechanic here first. Since flow schema v12 the "won't publish" half has names: **No product selected**, **This product no longer exists**, **This product is off this screen**, **Offer required** — all listed with fixes in `flow-common-issues`, and fixed in bulk from the **Products** panel (`paywall-product-block#product-actions`). |
| "product shows as Missing", "off this screen", "Can't publish yet", "the same product appears twice in the panel", "how do I swap a product on every screen" | `paywall-product-block#product-actions`. **Missing** = deleted from the Dashboard catalog; **off this screen** = exists but not on that screen's list (after a panel **Remove**). Two entries for one product = two product-and-offer pairs. **Replace in N places** rewrites every use on one screen and offers the same change on the other screens that use the pair. |
| "route users by quiz answer", "personalize a screen from an answer", "navigate on tap without a button" | Split by what the ticket actually wants: *which screen comes next* → `onboarding-navigation-branching`; *store the answer and reuse it in text* → `onboarding-variables`; *a worked end-to-end example* → `onboarding-flow-tutorial`. |
| "if/then/else", "conditional action", "close the flow from a button", "exit-intent offer", "last-chance discount before they leave" | `onboarding-actions` is canon for actions and conditional actions; the close-time discount itself is the `show-offer-on-close` recipe, which implements it as a conditional action on a Boolean flag — not as a separate feature. |
| "custom action doesn't do anything", "the flow needs the result back", "validate an SMS code inside the flow", "gate the flow behind login", "watch an ad for coins", "rewarded ad button" | `onboarding-actions` for the builder side (**Send values to your app**, **Continue the flow based on the result**, the **On app value** trigger); `flow-app-values` for the app code. **Corrected 2026-12-03:** a custom action is no longer one-way. With the app-values feature, a custom action carries arguments (a variable, an input, or a typed constant per key), and the app returns a result with `sendAppMessage` and a `{ "type": "set_variables", "values": {...} }` message that an **On app value** trigger reacts to (product decision and builder and transformer feature work, 2026-12-03; the earlier "the compiled script ignores app messages, don't document it" check of 2026-11-17 described the code before that work). Split across two placements only on SDKs earlier than 4.4.0. Release order (product decision, 2026-12-04): the docs PR merges and goes live before the builder release, because the builder's **Set by the app** tooltip and SDK warning link to `flow-app-values` and its `#supported-sdk-versions` section. A custom action also never closes the flow: the iOS default handler ignores `.custom`, and only `.close` dismisses (AdaptySDK-iOS 4.4.0 `Sources.AdaptyUI/AdaptyUI+DefaultConfiguration.swift`). So whatever app code presents for the action, such as a rewarded ad, opens over the flow. `ios-virtual-currency-top-up` showed this with a rewarded ad until its 2026-11-19 rebuild dropped the ad (reviewer feedback: real games cap rewarded ads per day), so no article shows the case now. |
| "explain why Continue is greyed out", "show a message when the button is disabled", "disable two buttons together", "condition on another element", "States tab", "is the field focused" | `element-states-in-conditions` (2026-11-16). Traps: **Selected** yields to **Disabled** (one state at a time; rule in `flow-design`'s `builder-element-states`), so "which option did users pick" is the group variable on the **Elements** tab, not the state; the canvas shows a state only after the user activates it in the element's **States** section; a condition written outside the builder as a bare comparison saves and validates, but its editor's **Add Condition** does nothing until visibility is switched away and back. **Disabled**, **Active**, and custom states have no variable: the **States** tab is the only route to them. |
| "hide an element for some users", "show only if the user is on trial", "progress bar", "step indicator", "spinner while the answer is processed" | Element-shaped tickets that are really behaviour: a state-based rule is `onboarding-element-visibility` (which also settles precedence against a Show/Hide *action* in `onboarding-actions`); progress/loading elements are `builder-loaders-and-progress-bars` because they are driven by flow state. Neither is `flow-design`. **Corrected 2026-11-18:** "show only if the user is on trial" is not a visibility rule. A condition can't read what the user owns (a subscription, a tier, an access level, a trial), because conditions read only custom variables, product variables, and element states (`onboarding-actions`: a condition can't read a profile attribute; since 2026-12-04 it can read a custom tag through **Set by the app**, but only the value the app sends, never the tag resolver value). `is_free_trial` is the product's offer eligibility, not the user's state. Build a separate flow per group and show it to an audience on the placement. `onboarding-actions` carried the counter-example "If not Premium, is the user on a Trial?" until 2026-11-18. |
| "the product name on the card is wrong", "the flow shows the App Store name, not ours", "show how many coins a pack gives" | `onboarding-variables`. On a device, `prod_title` is the store's localized product name (on iOS, StoreKit's `displayName`), never the Adapty product name. The flow gets `localizedTitle`, and the product data the SDK passes to the flow carries no Adapty product name (AdaptySDK-iOS `origin/master`, 2026-11-18: `Sources.UIBuilder/cue/jsBridge.SDKProducts.cue`, `Sources/StoreKit/Entities/AdaptyProduct.swift:35-37`). The `prod_title`-to-`localizedTitle` mapping itself is builder code, not read. The canvas differs: it resolves the catalog title (see the preview row below). No product variable carries a virtual currency amount (builder code, 2026-11-17). So "500 diamonds" is typed text, the store's display name through `prod_title`, or a custom tag, and nothing keeps any of them in sync with the amount in **Link Products**. |
| "price renders empty", "trial price missing for some users", "localized price in body text", "variable name with dots" | `onboarding-variables`. The usual cause is not a typo: offer variables resolve to empty for users who aren't eligible for that offer, so the text needs a fallback. **Ask which surface the reporter is looking at first** — that is the runtime answer, and in the builder preview the three offer values never resolve at all (see the preview row below), so a ticket filed from the canvas has a different answer from one filed against a device. Device-side price display (iOS formats `*_price_per_*` itself, so `zł` and `PLN` can share a screen; Android rounds per-period prices up, iOS to the nearest cent; prices stay empty until the store loads them; one product and offer per text element, or publishing is blocked) is `onboarding-variables#how-prices-appear-on-the-device` (2026-12-13). A variable inside text can take its own bold, italic, underline, strikethrough, color or font (same article; it used to say it couldn't). |
| "monthly/yearly toggle", "segmented control", "highlight one plan and hide the rest", "slide-up plan picker", "features per tier", "crossed-out price", "percent-off badge" | The recipes, chosen by mechanic rather than by look: `paywall-with-tabs` (multiple product groups on one screen), `show-plans-bottom-sheet` (Show/Hide action), `paywall-features-per-product` (condition on the selected product), `strikethrough-price` (product-variable binding). `flow-builder-recipes` is the index if the ticket is vague, and every one of them assumes the base screen from `basic-paywall-screen` already exists. |
| "push the change to users", "does saving make it live", "draft vs published", "flow status", "publish blocked/publish error", "swap a font without breaking older app builds" | `builder-save-publish` — saving is not publishing, and the "Flow status" table decodes the Flows-page column. **The canonical block list moved to `flow-common-issues` on 2026-08-13** (see Ripple rules); `builder-save-publish#troubleshooting` survives as a cross-link, so route a "publish blocked" ticket to `flow-common-issues` directly. Font/asset availability is an app-version compatibility constraint documented here and in `paywall-builder-templates`, not a typography question for `flow-design`: custom fonts do **not** ship with the flow, so changing one on a published flow means duplicating it and targeting the copy at app versions that bundle the file. Added 2026-12-13 in `builder-save-publish`: an app loads only published flows, so a TestFlight test needs a publish to a placement only the test build requests (or a published copy of a live flow); a publish ships every saved draft edit, and a builder fix from Adapty reaches users only after a republish; **Publishing** usually takes up to 20 minutes, and edits saved meanwhile (**A version is currently being published**) need another publish. `copy-flows`: no copy to an app of another Adapty account, and the target app's code must handle the same custom element Types and IDs and Timer IDs, which Import review doesn't list. |
| "test on device", "QR code", "prices are wrong in the preview", "iPad view", "check it before publishing" | `paywall-device-compatibility-preview`. **The three previews resolve different things (two until device renders, 2026-12-23), and conflating them is how this row was wrong until 2026-08-24.** A device render shows a random USD price and a yearly period for every product, so its prices are never a bug (`#test-what-a-device-render-cant-show`). Test-on-device can't reach the stores, so its prices aren't real — expected, not a bug, and `migrate-to-flows` carries a near-duplicate of that caveat. The in-dashboard canvas is not the same: `prod_title`, `prod_price` and `prod_price_per_*` do resolve, from the Adapty catalog in USD, so "the preview shows the wrong price" there usually means "the canvas shows the catalog USD price, not the localized store price". The offer values (`offer_price`, `offer_billing_period`, `offer_full_duration`, `offer_price_per_*`, `intro_*`) show example values on the canvas, marked by a dotted underline and an **Example value** tooltip; a free trial is always `$0.00` for `1 week`, and braces appear only for a product with no price (`paywall-device-compatibility-preview` since docs PR #989, and `flow-common-issues#an-offer-price-shows-an-example-value-on-the-canvas` since 2026-12-13, which replaced the `#an-offer-price-is-empty-in-the-preview` anchor; this row used to say they render as `{{token}}`s by design). Meanwhile `is_free_trial` / `is_pay_up_front` / `is_pay_as_you_go` do resolve from the card's bound offer and can be simulated per element with **Preview as**. All of this lives in `paywall-device-compatibility-preview#preview-products-and-offers`. Test on device also doesn't read offer eligibility from the store and doesn't report `flow_user_input`, so offer text and input events need an app build, with an eligible sandbox account for offers (`paywall-device-compatibility-preview`, Test on device note, 2026-12-13). |
| "where users drop off", "which screen loses users", "screen funnel", "drop-off per screen", "funnel per flow version", "why is the funnel empty", "N routes / N variants" | `flow-funnel` (2026-10-02). Per-screen path funnel on the flow's **Funnel** tab, one published version at a time. Not the account-level `analytics-funnels` chart (installs → paywall → trial → paid), which tickets also call "the funnel". A branched flow shows screens of different branches as one step with an **N routes** / **N variants** badge; branches of unequal length put the same screen on two steps — a known v1 limit, not a bug to file. Added 2026-12-13: the funnel covers one flow in every placement that shows it, so A/B-test flows are compared one at a time or with `adapty flows funnel get`; the **Type** column marks paywall screens with a purple icon; `flow-metrics` adds up all published versions, and its Completions count a visit to any last screen (a screen with nowhere further to go, several in a branched flow; each version keeps the last screens it was published with). |
| "what counts as a flow view", "conversion looks wrong", "revenue vs proceeds", "ARPPU/ARPAS", "cohort by install date" | `flow-metrics` — definition questions, answered by the article's own prose (there is no registered metrics spec; see Sources of truth). Shares vocabulary with `paywall-metrics` (`paywalls-legacy`) and `placement-metrics` (`placements-and-audiences`), which is why a new revenue field lands in all of them at once. |
| "change copy without an app release", "hard-paywall flag", "server-driven values", "per-locale JSON" | `customize-flow-with-remote-config` for authoring the JSON. Reading it at runtime (`remoteConfig` dictionary vs `jsonString`, `remoteConfigs` on the flow) is `sdk-flows-manual` — a different zone from the one that renders the flow. |
| "flow won't load without internet", "offline flow", "fallback file was generated for another SDK version" | `fallback-flows` for downloading and scoping the file; wiring it into app code is `sdk-flows-display`'s fallback family. The SDK-version stamp on the file is the usual cause of "the fallback loads but looks wrong". |
| "should we switch to flows", "combine onboarding and paywall", "keep the old paywall live during rollout", "`getFlow` vs `getPaywall`", "A/B test a flow" | `migrate-to-flows` for the decision, the comparison table, and the rollout sequence. Running the A/B test is not this zone — that's `ab-tests` (and `placements-and-audiences` for how a published flow goes live at all); the SDK call itself is `sdk-flows-display`. |
| "Set variable doesn't switch the plan", "the toggle doesn't change the selected product", "how do I assign `products.selectedProduct`" | `flow-common-issues#a-set-variable-action-doesnt-change-the-selected-product`; the mechanics are `onboarding-actions#select-product`. **The trap, which caught an agent on 2026-08-13:** the tempting explanation is "product variables are read-only", and it conflates two unrelated things. Product *variables* (`prod_price`, `offer_price`) are store-sourced display values (`onboarding-variables.mdx:52-54`), but which product is *selected* is not a variable at all — so there is nothing to assign, and variable mutability is the wrong frame entirely. Answer with **Select product**. |
| "can't upload the image/video", "upload fails", "my logo is an SVG", "the GIF doesn't animate" | The reader-facing entry is `flow-common-issues#an-image-or-video-wont-upload`, but the limits themselves are owned by `flow-design`'s `custom-media` (Image and Video sections). Cross-zone by construction: when a format, size or duration limit changes, edit `custom-media` first and mirror it here — the troubleshooting page restates those numbers rather than sourcing them. |
| "the flow loads slowly", "the flow is too heavy", "Large config", "Large flow", "reduce the flow size", "how big is my flow" | `flow-size`. Before the first screen, the app downloads the flow's layout: every screen, the text content of every locale (iOS SDK 4.6+: only the resolved locale and the default one, 2026-12-02), a small base64 preview of each image, and the icons. It does so once per device for each published version; full-size images and videos load later, by URL. Previews usually carry the weight: one per Image element, one per element or screen with its own background image, one per color style, and one more per locale with its own file (builder and backend code, 2026-11-23). How to see the size is in flux: today the builder shows a gray "Large config" icon next to the flow name only above 1 MB of the published version; an Issues panel with a "Flow size" line and a warning above 500 KB of Android download is coming, and the article keeps that text in MDX comments until it ships. Nothing reports the size of a light flow before that: no CLI command, no API field. The flow-generator skill names what is heavy before a save or publish. |
| "import from Figma", "the designer already built it", "turn our mockups into a flow", "the plugin won't run", "my import link expired", "the imported screen has no products", "the screens came in the wrong order", "the font says Select font", "my illustration is missing" | `import-from-figma`. Three traps (re-measured 2026-09-08 against two real imports read back with `adapty flows config get`). (1) The plugin is a Community plugin now, so "it doesn't appear in Figma" is a view-only file or an unsaved plugin, not the browser. (2) An import wires more than it looks: buttons get Navigate to screen actions to the *next screen in Layers-panel order*, quiz options become selectable groups with element IDs, text fields and date pickers become inputs, and pricing cards become a product-type group plus Purchase actions against placeholder product slots (`figma_import_*`). So "the buy button does nothing" is a products question (slots exist, no store product behind them), and "screens are out of order / every button opens the wrong screen" is one defect — layer order, not canvas order. (3) Missing illustrations have three known causes: a video fill, a hidden layer, or an image inside a boolean group; the chart case (auto-layout frames with solid fills) vanished for an unknown reason. Route all of these to that article's `Import limitations`, not to `paywall-product-block`. |
| "thank-you screen after purchase", "continue the onboarding after the paywall", "the flow closes after a purchase", "the next screen opens before the purchase finishes", "show an alert when the purchase fails", "welcome-back screen after restore" | `respond-to-purchase-outcomes` for setup; `flow-common-issues#the-flow-doesnt-run-the-actions-set-for-a-purchase-result` when outcomes don't run. The usual cause of "the flow closes after a purchase" is app code that closes the flow in its purchase callback, not the flow. "Opens before the purchase finishes" is a navigation placed after **Purchase** in the same trigger. |
| "buy button does nothing on Android", "first tap on Purchase is ignored" | `flow-common-issues#a-purchase-button-does-nothing-on-android` when the product exists: Google Play hasn't returned it yet. An unassigned product is still `paywall-product-block`. |
| "show the close button after 3 seconds", "Show after delay is gone", "delayed close button", "make an element appear later", "fade in a headline", "animate a button" | `flow-show-hide-animations`. The usual trap is that a **Show element** action on an element that is already visible does nothing, with no animation: the target must start with **Visibility** set to **Hide**. Users can't tap a hidden element, so its own **On Tap** can never reveal it, but its own **On Screen Appear** can (that is how a converted close button is built). **Delay** tops out at 5000 ms; longer waits go through a visible, transparent Countdown (`flow-design`'s `flow-timer`). There is no toggle action: **Show element** only shows, **Hide element** only hides. |
| "the animation doesn't play", "the delay is ignored", "it shows up instantly" | `flow-show-hide-animations#when-animation-and-delay-dont-apply`: a target with conditional visibility, anything inside a reusable component, or a bottom sheet changes at once, and publishing shows no warning. Rule out the canvas first: it plays nothing, so only **Test on device** shows the result. |
| "auto-advance", "splash screen should move on by itself", "go to the next screen after the loader", "timer to the next screen" | `flow-screen-transitions#move-users-to-another-screen-automatically`: **On Screen Appear** + **Navigate to Screen** + **Delay**. Traps: **Delay** shows only when **Animation** isn't **None** (an animated type with **Duration** 0 switches at once after the delay); opening an alert, a bottom sheet, a date picker, or a web page, or starting a purchase or a restore, cancels the pending move; coming back to the screen starts the delay again. "After the loader" with a progress bar is not this answer: **On Load Complete** + **Navigate to screen** on the bar itself (`builder-loaders-and-progress-bars#run-actions-when-a-progress-bar-is-full`) waits for 100% with no Delay cap; a spinner never completes, so it still goes through Delay or a Countdown. |

## Gaps and misses

- **Flow map availability (2026-12-29, public dashboard defaults and builder code).** The US
  default enabled the map. The EU response omitted the setting, which the builder treats as off.
  Access for signed-in accounts in both regions remains unconfirmed. Verify before promising
  access to everyone.

- **Answers in flow analytics (documented 2026-12-06 ahead of release; source: the cross-team product
  contract, backend contract, dashboard code, builder code and transformer code of the feature branches,
  plus their screenshots).** Flows send answers to Adapty by default: single-choice, multi-choice and
  toggle selectable groups, and Number pickers. Never text, e-mail, phone, password or Number inputs, and
  never date/time pickers. Product groups, tabs, and questions inside shared header/footer components are
  not questions. An answer carries option Element IDs (toggle `true`/`false`, picker number), sent on each
  change; an untouched default is sent once on leaving the screen (counted as "kept the default"). No SDK
  update (any 4.x SDK forwards it); a flow sends answers only after it is republished. The app keeps getting
  `flow_user_input` unchanged; the new event is backend-only (`isCustomerEvent: false`), so the app never
  receives it. Builder: **Flow settings › Analytics › Collect answers for analytics** (flow-wide, shown when
  the flow has a question or collection is on; in **Screen settings** until revision 8), **Send to analytics** + **Question title** (up to 120
  characters) in the **Edit group** dialog and in a Number picker's **Design › Analytics**; Issues warnings
  under **Won't block publishing** (no/duplicate/too-long/reserved `__all__`/`__no_answer__` IDs, more than 100
  options, several defaults in a single choice, options inside a component). Dashboard: the flow page gets a
  third tab, **Answers**, and the funnel gets an answer filter (superseded, see revision 2) and **Split by answer** (choice and toggle
  questions only, never Number pickers; CSV stays the whole funnel). Counting: latest answer per user per
  question per flow version, any time (no window); a default never replaces a real answer; multi-choice
  shares can exceed 100%; a user who signs in to an existing account mid-flow is two users and a purchase
  after sign-in isn't linked to earlier answers; versions published before the release have no list of
  questions. Question label in reports (superseded, see revision 2): **Question title** → screen caption → question ID; option label:
  Element Title → default-locale text → Element ID; toggles read On/Off.
- **Answers in flow analytics, revision 2 (documented 2026-12-07, before release; same sources).** Supersedes three
  points above. (1) Question label: **Question title**, else the question ID (**Group ID** / the picker's
  **Element ID**), never the screen name; the docs recommend a title for every tracked question. (2) The
  **Answers** tab is grouped by screen: a summary table on top (question with its screen, type, Reached,
  Response rate, Most chosen answer, Purchase conversion; a row click jumps to the card), a **Hide questions not
  sent to analytics** switch, then one collapsible section per screen (name, a **Step N** badge only when the
  screen sits on exactly one funnel step, "Saw the screen N"), cards in on-screen order. (3) Answer filters: the
  **Filter** menu's **Answers** entry → questions under screen titles (search from 8 questions) → values; one
  chip per question; AND across questions, OR within one; up to 10 questions; the same filters narrow the whole
  **Answers** tab (a filtered multi-choice card still shows those users' other options) and survive the switch
  from Funnel to Answers, while the split stays on the Funnel tab. A funnel row whose screen has tracked
  questions shows "N questions", which opens that screen's section on the **Answers** tab. Reached is "Saw the
  screen" for most questions and "Saw the question" for a question inside a sheet or under a visibility
  condition: the flow reports which such questions the user could see (IDs only, no answer content; stopped by
  the same switches). Accepted gap: an app closed on the screen loses the "seen" of a user who didn't answer.
  Store categories did not change with this revision (legal review of the round-1 proposals still open).
- **Answers in flow analytics, revision 3 (documented 2026-12-08, before release; same sources, the en locale
  strings of the new dashboard as the source of UI names).** Supersedes revision 2's summary columns and card
  layout. **Answers** tab: "N users entered the flow" on top; summary columns Reached ("x% of entered"),
  Response rate ("x% kept the default"), **Best converting answer**, **Best vs worst** (pp), **Most chosen
  answer**; flow order by default, sortable heads cycle highest → lowest → flow order. Cards have no chart: a
  table with **Users** (share bar), **CR purchases**, **CR trials**, **ARPU**, **Revenue**, the default option
  marked "· default" when some users kept it. A section toggles only by the arrow at the end of its header;
  sections start collapsed above 8 questions; an icon button (tooltip **Expand all** / **Collapse all**) under
  the summary table, shown with more than one section. **Few users** = fewer than 30 users (grey, never best, no
  **CR purchases** change, the `all:` share stays); a question reached by fewer than 30 users is marked in the
  summary too (no Response rate change, sorts after the others by a rate column); the same floor in the split
  funnel and in the "Only N users match these filters" note. A filtered question's selected answers show no
  `all:` share, and no CR purchases change when it is the only answer filter. With answer filters on: a lighter "all:" bar in
  **Users**, "x pp vs all users" under **CR purchases**, deltas in the summary, "Filtered:" on the filtered
  question's row. Funnel: answer filters and the split survive a version switch as grey dashed chips (**Not in
  vN**, also for a version with no list of questions, **Not sent to analytics in vN**, **Answers not in vN**, "+N not in vN" for some values), still counting
  toward the 10; one note lists few users, filters that don't apply, and "steps before step N show no
  drop-off". Split: the chart becomes **Funnel by answer · <question>**, one line per answer plus a dashed
  **All users** (**Filtered users** with filters) reference, up to 5 lines, answers under 30 users hidden, up to
  10 colour slots; the split table has CR purchases / CR trials / ARPU / Revenue with the **Answers** tab's
  definitions, a total row, and **Compare on Answers**. Its Revenue (every initial purchase of the
  version, each refund netted against its purchase) can differ from the funnel's Revenue card (paywall screens
  only, a refund netted only when booked on its purchase's screen): `flow-funnel#revenue-in-the-split-table`
  owns that difference. Significance marks are not shipped; don't document them.
- **Answers in flow analytics, revision 5 (documented 2026-12-11, before release; product contract and builder
  code).** Supersedes "by default" in the first entry: answer collection is **off by default** for every flow,
  existing flows included (a flow without the setting reads as off). Only a version published with **Collect
  answers for analytics** on sends answers; per question, **Send to analytics** still defaults on. The
  **Analytics** section shows when the flow has a question or while collection is on. The **Publish changes?**
  dialog shows "Answers won't go to Adapty analytics" on every publish while the flow has a question with **Send
  to analytics** on (a group with an option on a screen) and collection is off, with the same switch (turning it on there makes the version being published collect; it
  never blocks), and, once turned on, how many questions won't reach analytics. Issues warnings for untracked
  questions show only while collection is on. The **Answers** tab shows "Answer collection is off for this
  flow" with **Open builder** for a version published with collection off; such a version offers no questions
  to the funnel's answer filters or split. Owners: `flow-answers#set-up-answer-collection`, with `#turn-on-answer-collection` (the switch
  steps and the Publish reminder) and `#turn-off-answer-collection`, `builder-save-publish` (one paragraph pointing there). Ripple: the privacy
  pages, the seven kids-mode pages and the SDK install pages' privacy paragraph now say off by default and
  "update disclosures before you turn it on".
- **Answers in flow analytics, revision 6 (documented 2026-12-14, before release; builder and transformer code).**
  What a question is, read from the builder's question check and the transformer's answer catalog: a selectable
  group of type Single choice, Multi choice or Toggle, or a Number picker. A Tabs element keeps its tabs in a
  single-choice group, and that group is not a question; product groups are not questions. A question sends only
  when it is on a screen: a group with no option on a screen sends nothing, although the builder already shows
  its **Send to analytics** switch, so the author can set it up first. A group whose options are inside a reusable
  component sends nothing; a Number picker inside one sends nothing and its **Analytics** section has no switch.
  Owner: `flow-answers#which-elements-are-questions` (stable anchor, see Ripple rules). Product copy says
  "answers" and "questions", never "quiz answers"; a quiz page may still say "answers to the quiz questions".
- **Answers in flow analytics, revision 7 (2026-12-14, before release; new-dashboard strings and builder code).**
  The funnel split's link is **Compare on Answers**. A **Not in vN** or **Not sent to analytics in vN** chip
  opens no list: its reason (the value part, dotted) explains on hover or click; an **Answers not in vN** chip
  keeps its list. In a sorted **Answers** summary, questions not sent to analytics go last; unsorted, they keep
  the flow order. The Publish banner counts only questions with **Send to analytics** on, while Flow settings
  › **Analytics** shows for any question.
- **Answers in flow analytics, revision 8 (2026-12-14, before release; builder code).** The flow-wide
  **Collect answers for analytics** switch left **Screen settings** for **Flow settings** (the header button with
  the sliders icon), as the **Analytics** section after **Breakpoints**, with the same label and description.
  `paywall-layout-and-products` no longer has an **Analytics** section; `builder-ui` names it in the
  **Flow settings** bullet. While collection is off, the per-question hint reads "This flow collects no answers.
  Turn on collection in Flow settings." Question settings (**Send to analytics**, **Question title**) are
  flow-wide across layouts: an edit in one layout writes the question in every layout, so `flow-layouts` lists
  them among the shared parts. The **Publish changes?** banner and its switch didn't change.
- **Settled (2026-12-17): the Adapty Dashboard at `app.adapty.io` has answers in flow analytics.** Since that date
  `app.adapty.io` serves the dashboard that has the **Answers** tab, the funnel's answer filters and **Split by
  answer**. This supersedes the review decision of 2026-12-06 to name a separate dashboard for them: `flow-answers`
  links to the Adapty Dashboard, and `flow-funnel` no longer says where the controls are. The other screenshots of
  `flow-funnel` and `flow-metrics` predate the change and still show the previous dashboard (two tabs, **Add
  filter**, **Filter metrics by install date** checkbox). Answers are complete in the report about 15–20 minutes
  after users give them (screen events arrive about 15 minutes late); the docs say "about 20 minutes".
- **Custom element data (2026-12-09).** Native view code reads values from the **Payload** and **Variables** sections and sends
  values to custom variables. Read from public SDK source: AdaptySDK-iOS 4.4.0
  `Sources.UIBuilder/UIBuilder/Public/AdaptyUICustomElementContext.swift` (`payloadDictionary`,
  `attributedString(_:)`, `textView(_:)`, `asset(_:)`, `imageView(_:)`, `variableValue(_:byKey:)` with Bool,
  Int32, UInt32, Double, String, and `sendMessage(_:)`), and AdaptySDK-Android 4.4.0 to 4.6.0
  `adapty-ui/src/main/java/com/adapty/ui/AdaptyCustomElements.kt` (`payloadMap` with Long and Double,
  `annotatedString`, `text`, `textContent`, `textView`, `asset`, `imageContent`, `imageView`, `binding`
  with Boolean, Int, Long, Float, Double, String, and `send`, dropped with a warning after the element
  leaves the screen). The rules of the builder settings, the publish errors and the `customElementMsg`
  log warning come from the product decisions of 2026-12-09, not from shipped code. Not verified on a
  device: the read and send samples of the iOS and Android pages and recipes, the log text of the
  warning, and the redraw of a SwiftUI view on a variable change. The wrapper pages link to the native
  guides and claim no tested wrapper send; a Flutter device run is pending. The **Payload** and **Variables** sections are below **ID**. Their labels and the controls **Create field**,
  **Value Type**, **Include in Localizations**, **One way**, **Both ways**, and **Missing** have yet to
  be checked against a released builder.
- **App values (2026-12-03).** New article `flow-app-values` (developer side: message format, write rules,
  send code, argument code, three examples, minimum SDK versions, platform limits). Like the custom tag
  articles it belongs to no zone yet (see the unassigned list below). Facts read from public SDK source on
  2026-12-03: `sendAppMessage` on `AdaptyUI.FlowConfiguration` (AdaptySDK-iOS 4.4.0 and 4.5.0
  `Sources.AdaptyUI/Paywalls/Rendering/AdaptyFlowConfiguration.swift`; AdaptySDK-Android 4.4.0
  `adapty-ui/src/main/java/com/adapty/ui/AdaptyUI.kt`, which drops a message sent before the first
  presentation request and returns at once). For Flutter 4.4.0, send on `AdaptyUIFlowView` from
  `flowViewDidAppear`. For Unity 4.4.0, call `SendAppMessage` from `FlowViewDidAppear`. React Native
  4.4.0 sends from `onAppeared` on the presented controller or the embedded `AdaptyFlowView` ref.
  Capacitor 4.4.0 documents the presented controller and `onAppeared`. The native SDK on Android
  can drop a Capacitor message even just after `present()` resolves. Verify writes in the flow.
  Arguments: iOS `.custom(id:arguments:)`, Android `AdaptyUI.Action.Custom.arguments` (integral numbers
  as `Long`), Flutter `CustomAction.arguments`, Unity `AdaptyUIUserAction.Arguments` (null-valued keys
  dropped), and `onCustomAction(actionId, args)` from `@adapty/core` 4.4.0 (`{}` when none). The
  cross-platform iOS encoder omits null argument values (`Sources.AdaptyPlugin/Codable.AdaptyUI/AdaptyUI.Action+Encodable.swift`),
  so the docs tell readers to treat a missing key like `null`. **Checked 2026-12-04:** the builder
  labels **Set by the app** (a checkbox), **On app value**, **Arguments**, **Add argument** and the argument
  field **Argument name** match the feature branch of the builder (not yet shipped UI). The form snippet is a
  whole `set_variables` message, not an entry for `values`. Send timing read from SDK source on 2026-12-04:
  native Android has no presented mode (`getFlowView`, `AdaptyFlowView.showFlow`, Compose `AdaptyFlowScreen`);
  send in `AdaptyFlowEventListener.onFlowShown` or later (AdaptySDK-Android 4.4.2). iOS sends in
  `flowControllerDidAppear(_:)` or the `didAppear` closure of `.flow`; `FlowConfiguration` is `@MainActor`
  (AdaptySDK-iOS 4.4.1). Only Android has a resolver that returns `null`; iOS takes a dictionary and the
  cross-platform SDKs a `customTags` map, where "no value" means the key is left out. No SDK reports when the
  flow's products have loaded, so the docs tell authors not to use product data in On app value conditions. The minimum versions are the SDK release versions, shown with no
  device note (owner decision, 2026-12-03). The Kotlin Multiplatform send exists only in a prerelease, so the article lists no
  KMP version. Before this date the platform pages said `sendAppMessage` and the action arguments were
  "reserved for future Flow & Paywall Builder capabilities" (React Native, Capacitor, Unity, Flutter);
  those lines now point to `flow-app-values`, and so do the KMP lines (since 2026-12-04: the KMP pages
  already describe 4.4.0-beta.1 APIs, and "flows ignore these messages" stopped being true). The custom
  element `sendMessage`/`send` lines said "reserved" until 2026-12-09; since then the platform pages and the
  seven input recipes send with the element context (see the custom element data entry in Gaps and misses).
  **Changed 2026-12-04 (product decision):** the variable form has one checkbox, **Set by the app**, for
  String, Number, and Boolean; **Value comes from outside the app** is gone. A custom tag is a String with
  **Set by the app** on, and existing custom tags show it on: app messages write them and conditions can use
  them. New variables start with the checkbox off. In text the tag resolver value comes first, then the
  message or **Set Variable** value, then the Initial value; logic never reads the resolver. The resolver must
  return `null` (not an empty string) for an unknown tag. Several tags in one text fall back one by one (no
  whole-text fallback). Exception (product decision, 2026-12-05): in a text that also shows a product
  field, such as `<PRICE> for <user_name/>`, tags get only the resolver value; a sent or Set Variable value
  doesn't show there, and with no resolver value the text falls back as a whole. `flow-app-values` and
  `flow-custom-tags` say so. A flow version published before the feature keeps the old behavior (no message
  writes, whole-text fallback) until it is published again; the pages say so. Preview values of app-set
  variables show on the canvas and in the `adapty flows config preview` image, never in the Adapty mobile
  app preview (Test on device), which shows Initial values. Turning the checkbox off makes an ordinary String that messages don't write, but the
  resolver can still fill its text by name. App-set String names follow the custom tag name rules (reserved
  SDK names refused). `external` in the flow JSON is legacy: a save writes `appSet` in its place with no app
  change. Old SDKs (before 4.4.0): Number and Boolean keep the Initial value; a String shows the resolver
  value in text only. Pages changed: `flow-app-values`, `flow-custom-tags`, `onboarding-variables`,
  `onboarding-actions`, `flow-common-issues`, the custom tag guides of each platform, the Stripe PaymentSheet
  guides, and the shared custom tag snippets.
  **Added 2026-12-08 (product decision):** `flow-app-values#trigger-an-action-with-on-app-value` warns that a
  screen whose only way out is an **On app value** trigger can keep users on it: in app builds with an Adapty
  SDK earlier than 4.4.0, when the app doesn't send the value, or when the value matches no rule of the
  **Conditional Action**. It names three other ways out: a button, an **On Screen Appear** trigger with a
  delayed **Navigate to Screen**, or a Countdown with an **On Timer End** trigger.

- `migrate-to-flows` is framed as "the bridge" from the legacy builders to flows, and it correctly
  contrasts flows against "Paywall Builder paywall" and "Onboarding" in a table — but it contains **zero
  links into `paywalls-legacy` or `onboardings-legacy`**. A reader who reaches "Should you migrate?" and
  decides to stay on their existing paywall/onboarding for now has no forward link to keep managing it.
  Flagged as a question below rather than fixed, since it may be a deliberate choice not to point at a
  frozen zone.
- `builder-navigation-actions` (a roster "entry" role) is a pure router: one paragraph and a bulleted
  list of links, 0 H2s, and by `git log` it hasn't been touched since its creation on 2026-06-01 — the
  oldest last-touch date of any article in this zone. It's consistent with its job (routing, not
  content), so this is a note for future reference, not a defect.
- `flow-metrics` has no "Next steps" section, unlike every recipe and most workflow articles in this
  zone, which consistently end with a save/publish/placement pointer. It reads fine as a standalone
  reference page, but it's the one article in the zone that breaks the pattern.
- Five articles re-explain the purchase-button wiring steps instead of linking to `paywall-product-block`
  for them (see "Ripple rules"). Worth a deliberate editorial pass to replace duplication with links, but
  that's a content decision for the owner, not something this brief should decide unilaterally.
- **`flow-common-issues` (added 2026-08-13) is the zone's troubleshooting page, and nothing links into it
  except the two former hosts of the publish-blocker list.** Its other sections have no inbound links at
  all, so a reader configuring the thing that breaks won't find the entry: the natural sources are
  `onboarding-actions#set-variable` for the Select-product case and `flow-design`'s `custom-media` for the
  upload case. Deliberately deferred by the owner while cases are still being added — do a single
  discovery pass once the page settles, rather than a callout per case.
- **Tooling note:** `mill:assign` rejects `--role=troubleshooting`; the valid set is `entry`, `how-to`,
  `reference`, `conceptual`, `migration`, `legacy-orphan` (`scripts/context-mill/zones.mjs:8`), so this
  article is filed as `reference`.

- **`import-from-figma`'s fidelity claims were sourced from task descriptions and two of them were wrong** (written
  2026-08-27, re-measured 2026-09-08). "Prototype interactions are dropped" and "pricing cards import as
  plain frames" both failed against real imports: the converter wires Navigate to screen actions (linear, layer
  order, prototype links ignored) and builds product groups with Purchase actions and `_meta.screens.*.products`
  placeholder slots. Fonts split: SF Pro → `{type:"system"}`; anything else → `{type:"user", id:<name>}`
  plus a `_meta.fonts` entry pointing at a jsDelivr Fontsource `latin-400-normal.ttf`, which the app's
  font list doesn't know, so the dropdown shows **Select font** while the preview renders it — the article
  deliberately documents only the symptom. Still unverified: whether the mapper would bind products whose
  titles match the design (the test app had none), and why auto-layout chart bars drop out of a flattened
  raster. The mapper itself is closed-source and remains unreadable from here;
  the task's own description warns that "neither child statuses nor assignees carry signal here", so keep
  measuring against minted configs rather than tickets.
  One claim was already wrong and cut before publication: an earlier draft said designs on Google Fonts
  "import most cleanly", inferred from the task description saying non-Google faces fail — which does not follow, and
  `rg -i 'google font' src/content/docs/` returned hits in that draft only, so the term existed nowhere else
  in the corpus.

- **`flow-funnel` open questions, from the backend write-up on the funnel task (2026-10-02, unresolved there
  too).** (1) No all-versions mode: a flow republished often (one real flow had ~50 versions in a month)
  shows a few days of data per version; the article documents the per-version scope as a limitation. (2)
  Purchases are dated by payment date, so trial conversions after the period end are missing from it —
  documented as a limitation; a cohort mode was floated, not decided. (3) Country/Store/attribution filter
  values are taken from the flow's purchases, so a flow with no purchases offers none — not documented
  (reads as a defect; re-check before writing it up). Not verified from code: the "about once an hour"
  refresh of Subscription state, which is the backend author's statement; and the minimum SDK version that
  sends flow screen views, which the article avoids by saying only that the SDK reports them.

- **Open question (2026-11-19): what Test on device answers for a purchase.** The preview sentences in
  `paywall-device-compatibility-preview` and its two mirrors say only that the preview can't make real
  purchases. What the preview answers instead rests on the SDKs' developer tools (see Sources of
  truth), not on the Adapty mobile app's code, which isn't available here. Confirm on both apps before
  the docs say more.
- **Three published recipe sentences say hidden elements can't be edited** (`builder-containers.mdx:139`,
  `show-offer-on-close.mdx:33`, `show-plans-bottom-sheet.mdx:45`; found with
  `rg -n -i "can't be edited|can't edit" src/content/docs/guides/flow-builder/` on 2026-11-11). Dashboard
  code (2026-11-10) says only the canvas hides them: the **Layers** panel still selects a hidden element,
  and the right panel's **Design** and **Interactions** tabs stay enabled for it. "Build it visible first"
  is still good advice; the stated reason is wrong. `flow-show-hide-animations` and
  `convert-paywall-to-flow` already rely on the **Layers** route.
- **Element ID renames, corrected 2026-11-16 (builder code).** `flow-common-issues` and
  `flow-analytics-ids` said that changing an **Element ID** breaks every condition and text
  variable that refers to the element. Since 2026-08-24 the builder relinks input variables
  (`<id>.value`, `<id>.isValid`) across the flow on a rename; group IDs and element-state
  references follow too. What still breaks: a condition that compares a quiz option's **Element
  ID** as a text value (`quiz.selectedOptionId = option_1`). Both articles now say so; the section
  in `flow-common-issues` is "A condition stops matching after you change the Element ID of a quiz
  option". Not verified: what a device does with a variable reference that no longer resolves
  (looked for a transformer diagnostic, found none).
- **Not verified on a device (2026-11-10).** Auto-advance with an animated type at **Duration** 0 rests on
  compiled behavior only. The Countdown route in `flow-timer` (visible, transparent, digits kept) rests
  on builder code only: nobody has confirmed on a device that its **On timer end** fires.
- **Behavior deliberately left out of `flow-show-hide-animations`** (builder code, 2026-11-10): a delayed
  Show under **On Screen Appear** keeps its first deadline for the flow run (leave early and come back:
  it waits the rest; later visits: shown at once, no animation); a newer Show/Hide of the same element
  replaces a pending one; reversing a half-done animation jumps to its start value; **Duration** 0 is
  instant. Add any of these only when tickets show readers hit them.
- **Dropped before release, so don't document them** (builder code, 2026-11-10): auto-advance once per flow
  run (it re-arms on every appear), and the **Direction** and **Stagger** controls of the animation design.
  To stagger, the article uses one action per element with growing **Delay**.
- **Four screenshots show the Edit action window before the animation settings shipped:**
  `plans-bottom-sheet-show-action.webp`, `close-offer-dismiss.webp`, `close-offer-conditional-2.webp`,
  `flow-builder/on-tap-show.webp`. Not replaced as of 2026-11-11.

**TODO(owner):** Confirm whether `migrate-to-flows` deliberately omits links to `paywalls-legacy`/
`onboardings-legacy` (e.g. because that zone is frozen and shouldn't be pointed at as "current"), or
whether a "if you're not migrating yet, here's where your existing paywall/onboarding docs live" pointer
should be added.

**Duplication policy, from the docs owner (2026-08-10).** The goal is no duplication — prefer a link to
the canonical article, or a reusable snippet where the text is genuinely identical and load-bearing. But
apply it rationally rather than mechanically: reusables in this repo are often `Callout` components, and a
page stacked with them reads worse than the duplication it replaced. So before de-duplicating, ask whether
the reader loses a step they need in place; when in doubt prefer a link over a new reusable, and never add
a reusable purely to satisfy the rule.

Applied here: the five duplicated purchase-button/price-variable micro-recipes
(`basic-paywall-screen`, `paywall-with-tabs`, `paywall-features-per-product`, `show-plans-bottom-sheet`,
`onboarding-flow-tutorial`) are candidates to trim to a link into `paywall-product-block` — but a recipe
that stops being followable end to end is worse than the copy, so judge each one by whether the step is
needed in place.

**Verified 2026-11-17 while documenting the Number picker (builder code; transformer code).**

- **Number conditions.** For a number variable, the condition picker offers `=`, `!=`, `>`, `<`, **Is empty**, and
  **Is not empty** — no `>=` or `<=`. The right side takes a typed number or another number variable. A picker's
  variable is never empty, so **Is empty** never matches it. No article lists the operators; the conditional-action
  owners (`onboarding-actions`, `onboarding-element-visibility`) are where they'd go.
- **Arithmetic lives in formulas (corrected 2026-11-19, builder code).** Conditions, texts, and **Set variable** still
  can't calculate, but the builder gained two variable types: **Date** (a calendar day, Initial value `DD.MM.YYYY`) and
  **Formula** (an expression that gives a Number or a Date). `flow-formulas` owns the language, the functions, the
  no-value rule, the number and date text, and the formula errors; `onboarding-variables` lists the two types and
  links there; the formula publish errors have rows in `flow-common-issues`. The formulas page was written to go live
  before the builder release, because the builder's formula dialog links to `https://adapty.io/docs/flow-formulas`.
  **Ripple:** `builder-number-picker` now points the BMI calculation to `flow-formulas` (changed with the formulas
  page). `flow-custom-tags` (the BMI use case and the BMI example in the `<platform>-flow-custom-tags` guides) still
  calculates a BMI in app code and passes it through a custom tag; that stays valid, but a formula now does it in
  the flow. Applied 2026-12-13: `flow-custom-tags` and the `FlowCustomTagsBmiIntro` snippet (all seven
  `<platform>-flow-custom-tags` pages) now say a result from answers in the same flow needs a formula, not app code.
  `flow-formulas` says formulas and Date variables work on every Adapty SDK that displays flows (v4.0 and later).
- **Formulas, second round (2026-11-25, builder and transformer code before release).** The **Expression** field
  is a code editor: references show as chips (**Weekly · prod_price** for a product), typing `{{` opens hints that
  fit the cursor, and **Insert variable** has four tabs: **Functions**, **Elements**, **Products**, **Custom**. A
  formula reads the price and `prod_price_per_day|week|month|year` of any catalog product, and the per-period prices
  of the selected product. The builder adds a read catalog product to the end of the list of products of each screen
  that reads the formula (texts and conditions, through other formulas, and on the host screens of a reusable
  component), with no offer; it never removes the entry. Since 2026-12-13 `flow-formulas` says that while the
  entry stays, the product can't be deleted from the catalog (a current or published version that binds it,
  archived flows included, blocks the delete; backend code), and `delete-product` gives the release steps. A per-period price uses the text table (a month is 30 days,
  30/7 weeks), the same as the price variables in `onboarding-variables`; the builder preview takes the period from
  the product's **Subscription duration**, so a product without one has no preview value. New functions
  `daysBetween`, `weeksBetween`, `monthsBetween`, `yearsBetween` give a Number (whole units, negative when `end` is
  earlier). Date variables and Date formulas gained **Is empty** / **Is not empty** in conditions. All of it is in
  `flow-formulas`.
  **Ripple:** a flow from the CLI or the API whose read formula names a catalog product that no screen lists without
  an offer fails to publish with `formula_undeclared_product`; `flow-common-issues` has its row (the builder adds the
  entry itself, so builder users don't see it). Open: the screenshots of the new editor are not captured yet. The shipped `flow-generator` skill learns the
  same language in its own change. The `flow-formula-create.webp` screenshot shows the plain text field of the
  first release.
- **Navigate Next follows screen order, not answers.** It opens the next screen in the flow's order whatever users
  picked, so a branch to one of two parallel screens needs **Navigate to Screen** on both to rejoin.
- **What sends input values.** Navigation actions (**Navigate to Screen**, **Navigate Next**, **Navigate back**),
  including inside a conditional action, send the screen's pending input values; a tap on a quiz option or a toggle
  (not a product) sends them too. **Close flow**, a purchase, and a custom action don't. A hidden picker, or one in
  an unopened tab, still reports; an input inside a reusable component never reports (every input type).
- **Same-screen updates.** Texts and visibility that read a picker's `.value` re-evaluate when the wheel settles
  (code); not run on a device.
- **On Changed** is dropped at publish for every input (see `flow-design` Gaps); `onboarding-actions` still lists it.

**Verified 2026-12-10 while documenting picker answers in text elements (builder code and transformer code,
2026-12-10; the developer's answers).** Labels and display rules are in `flow-design` Gaps.

- **Only text elements format a picker answer.** Since the publish-side change of 2026-12-10, a Date, Time, or Date &
  Time picker's `.value` in a text element shows as a date or time. In a **Show alert** title or message, an
  **Open URL** address, and a **Set Variable** value, it stays Unix milliseconds, and publishing shows no warning
  (the action check refuses only Date variables and formulas). Documented in `builder-inputs-and-forms` and
  `flow-common-issues#a-date-or-time-from-a-picker-shows-as-a-number`.
- **Republish, per publication.** A flow last published before 2026-12-10 shows the number until it is published
  again; no SDK update (developer, 2026-12-10; the `date_time` converter is in AdaptySDK-iOS since tag 4.0.0
  (`Schema.AnyConverter.swift`; `Schema.Converter.swift` from 4.2.2); the Android SDK was not checked). **Publish to Live** is disabled after a
  publish until an edit; selecting a format in the text's menu writes to the text node, so it counts (developer,
  2026-12-10). Other unpublished edits go live with it.
- **Preview values.** On the Variables panel's **Elements** tab, a picker answer takes `DD.MM.YYYY`, `HH:mm`, or
  `DD.MM.YYYY HH:mm`, the field's placeholder, with two digits in each part and a real date and time. Other text shows
  on the canvas as typed; no value shows the `{{<id>.value}}` token. Canvas texts format Short, Medium, and Long
  with the browser, so punctuation can differ from the device.
- **App code unchanged.** The input callback still delivers Unix milliseconds; the `*-flow-input` articles stay.

**Verified 2026-11-18 for the virtual currency top-up recipe** (AdaptySDK-iOS 4.4.0, AdaptySDK-Android
4.4.0, builder code read 2026-11-17).

- **Custom elements ship on Android, and one hub sentence still says iOS-only.** AdaptySDK-Android tag
  `4.4.0` (2026-11-18) has `AdaptyCustomElementsResolver` (`adapty-ui/src/main/java/com/adapty/ui/AdaptyCustomElements.kt:54`)
  and flow format 5.2.0 (`adapty-ui/src/main/java/com/adapty/ui/internal/utils/consts.kt:18`), and docs
  PR #848 added the Android articles. `flow-builder-recipes.mdx:9` still ends with "(iOS-only)" after its
  custom elements link: `rg -n -i "ios-only" src/content/docs/guides/flow-builder/` finds that one line
  (2026-11-18). Not fixed in this pass.
- **Open, unconfirmed (2026-11-19): the builder's custom element callout and Android.** The custom
  element settings say "On Android, Flutter, React Native and other Adapty SDKs … users see the elements
  inside this block instead" (builder code, 2026-11-17), while AdaptySDK-Android 4.4.0 renders custom
  elements (the bullet above). Not traced: whether the callout predates Android 4.4, or the builder
  serves Android something else. The callout shows in `vc-top-up-custom-element.webp`. A question for
  the product team.
- **The custom element and custom tag articles belong to no zone.** `mill:status` on 2026-11-18 lists
  as unassigned `flow-custom-elements`, `flow-custom-tags`, the seven platform `*-flow-custom-tags`
  pages, the iOS and Android `*-flow-custom-elements` pages, the three custom element recipes on each of
  the two platforms, and `ios-virtual-currency-top-up`. The task decided that flow-logic owns the recipe
  (2026-11-17), but no `mill:assign` ran, and no brief describes custom elements or custom tags yet.
  Open: which zone owns them (this one, `flow-design`, or the SDK zones for the platform pages).
- **The action dropdown says Custom Action.** The UI label is **Custom Action**, and the ID input has no
  label, only the placeholder **Add action ID** (builder code, 2026-11-17). `onboarding-actions` and the
  v4 lines of the seven `*-handle-paywall-actions` articles say "the **Custom** action" and bold
  **Action ID** as a field; `respond-to-purchase-outcomes` matches the UI. Found by
  `rg "\*\*Custom\*\* action"` (2026-11-17). Not fixed; the docs owner decides.
- **Open: the purchase-outcome actions.** Builder and transformer work that runs actions per purchase
  result (succeeded, failed, cancelled, pending) was unmerged on 2026-11-17, and docs PR #822 (open on
  2026-11-18) describes it. Once it ships, a flow can close itself after a purchase, and the recipe's
  app-side close in `didFinishPurchase` becomes one of two options. Re-check before that PR merges.

**Request permission, 2026-11-24 (dashboard code and transformer code).**

- **Request permission covers every permission kind and has three outcome sections (2026-11-24,
  dashboard code and transformer code).** The **Permission** field is a searchable select of 21 kinds,
  grouped Notifications and tracking / Location / Camera and media / Personal data / Device and home,
  labelled **Push notifications**, **App tracking (ATT)**, **Location while using the app**… The sections
  are **When allowed**, **When denied**, **After response**, in that order. The app's answer runs one list:
  granted → When allowed; not granted with `detailResult` `denied`, `restricted` or `permanently_denied` →
  When denied; anything else (no status, `unsupported`) and an empty matching list → After response, so a
  flow with only After response behaves as before. A request whose lists are all empty is sent as a bare
  request: the screen-appear guard against re-asking after **Navigate back** applies only to requests with
  outcomes, which is why the article keeps "sends the request every time the screen appears" for that
  case. One request at a time, for bare requests too. Each request reports `flow_permission_requested`
  and each answer `flow_permission_answered` as customer analytics events. The builder's warning callout
  now names the `Info.plist` key and Android manifest permission for the selected kind; that table is
  mirrored in the `sdk-flows-display` reusable `FlowPermissionDeclarations`, so the two must change
  together.
- **Permission analytics report the answer, not the section (product contract, 2026-11-25; checked on
  devices against the branch build, 2026-11-26, with the iOS and Android SDKs).** `flow_permission_answered.outcome` is the answer category, computed
  from `result` and `detail_result` whatever sections the author filled: `granted`, `limited`,
  `provisional` for a granted answer; `denied`, `restricted`, `permanently_denied`, `unsupported`,
  `other` (any other status), `no_status` for a refusal. Bare requests get the same values (the earlier
  `granted` / `denied` / `response` / `none` set is gone). A new `flow_permission_unanswered` event fires
  once, 60 s after a request the app hasn't answered (`permission`, `with_outcome`, `outcome`:
  `on_screen` / `left_screen`); a closed flow sends nothing, and a late answer still sends
  `flow_permission_answered`. Section routing is unchanged. The builder also warns about a screen whose
  only way off is a permission request (no other action leaves the screen outside that request's
  outcomes); `onboarding-actions#request-permission` restates it and recommends a **Skip** button. The
  event list itself lives in the `FlowPermissionEvents` reusable (`sdk-flows-display`).
- **Late answers and the way-off rule (dashboard code, transformer code and device runs, 2026-11-30).**
  A result passed after 60 s still sends `flow_permission_answered`, but the flow runs the actions for the
  result only while the user is on the screen that sent the request (`onboarding-actions#request-permission`).
  The builder counts **Navigate to Screen**, **Navigate Next**, **Navigate back** and **Close Flow** on any
  trigger of the screen as a way off, also inside a **Conditional Action** and in the actions for a purchase
  or restoration result; the actions for the permission result and **Open URL** don't count. The warning
  never blocks publishing (`flow-permissions#add-the-request-to-a-screen`).
- **Open question (2026-11-26): pre-permission screen guidance vs the Skip button.** Apple's Human
  Interface Guidelines (developer.apple.com/design/human-interface-guidelines/privacy, "Pre-alert
  screens") recommend one button that opens the system alert and no way to leave the screen without
  seeing it. `onboarding-actions#request-permission` recommends a **Skip** button so that users of app
  versions that never answer can leave. Decided 2026-11-27 (product decision): the docs lead with the
  Skip button, and `flow-permissions` keeps Apple's one-button screen only as a caveat for flows that
  every app version answers. The builder's warning, generalized on 2026-11-27 (dashboard code), reads:
  "The user can leave this screen only through the permission request, and only once the app answers
  it. Add another way out, such as a Skip button." `onboarding-actions` quotes it. Superseded 2026-11-28
  (docs review, kept by product decision 2026-11-30): `flow-permissions#add-the-request-to-a-screen` follows
  the platform guidelines. On iOS the button with the request stays the only way off the screen (HIG); on
  Android a **Skip** button that runs **Navigate Next** is shown on Android only. The builder's warning text
  still suggests a Skip button on every platform.
- **The "Request a system permission other than push notifications" custom-action use case was
  replaced (2026-11-24)** by "Open the system settings", since the action now covers every permission.
- **The `request-permission-action.webp` screenshot still shows the push-only editor (2026-11-24)**:
  one **Permission** row and only **After response**. No recorder checkout was available to retake it
  with the `mock-screenshots` skill; retake it with **Location while using the app** selected and the
  three sections visible, from the branch that ships the select until it reaches the dashboard's main
  branch.
- **Archiving a flow is refused while any A/B test that is not archived uses it (backend code,
  2026-12-07).** Live, draft and stopped tests all block it; only archived tests don't. A draft test isn't
  assigned to a placement, so a flow on no placement can still be "in use". `archive-flows` says this in
  its "Before you archive the flow" list. Ticket language: "can't archive the flow, it says it's in use but
  it isn't on any placement".

**Logged 2026-12-23 with the web page and Rive recipes for custom elements.** The source is the recipe
code, which was built and run on Adapty iOS SDK 4.8.0 with the Rive runtime 6.32.1, and on Adapty Android
SDK 4.8.1 with the Rive runtime 11.17.2, with a demo flow built by hand in the builder. This pass read
that code and the published pages. It didn't open the SDK repos or the builder code. The entries dated
2026-12-24 come from a second pass. It also read the published guides and input recipes of the five
other platforms, the public files of the Rive runtimes, and the manifest of the Adapty Android SDK.
A third pass on the same day applied a review of the fourteen pages by several reviewers and the
findings of test app builds. Its entries say "review" or "build" where the fact comes from there.

- **The two recipes cover all seven platforms since 2026-12-24.** The first pass (2026-12-23) wrote the
  iOS and Android pages only. The pages for React Native, Flutter, Capacitor, Kotlin Multiplatform and
  Unity reuse the Swift, Kotlin and Java code that was run on iOS and Android. What is new on those
  pages is the place of each file and the setup of the libraries in a project of the platform. That
  part comes from the published guide and input recipe of each platform and from the files that the
  Rive runtimes publish.
  - **Built and run (2026-12-24): React Native, Flutter, Capacitor and Kotlin Multiplatform.** A new app
    from the current template of each platform (React Native 0.89.1, Flutter 3.50.4, Capacitor 9.2.1,
    and the JetBrains template with a `shared` and an `androidApp` module), with the latest Adapty SDK
    (4.8.0, and 4.6.0 for Kotlin Multiplatform) and the Rive runtimes 6.32.1 and 11.17.2, held the code
    of both recipes. After the review edits, each app built for iOS and Android with the page code, and
    opened a published flow with both recipes on an iOS simulator and an Android emulator. Not run: a
    real device, a real purchase, Capacitor 8, and a dynamic framework on Kotlin Multiplatform.
  - **Kotlin Multiplatform with a separate Android app module (2026-12-24).** The first build failed:
    code in the app module can't use the Adapty UI library or the Rive runtime. The views, the resolver
    and the `Application` class go to the `androidMain` source set of the module that adds the Adapty
    SDK, and the manifest edit goes to the app module. `kmp-flow-custom-elements` says both since
    this pass.
  - **Unity: native compile only (2026-12-24).** The Swift and Java files of the two Unity pages and
    the Java tabs of the Android pages compiled in native stand-in projects, without the Unity Editor.
    Not confirmed: that the dependency manager adds the Rive Swift package to the Xcode project that
    Unity generates, and to the right target; that Unity compiles the Swift files with the Adapty and
    Rive modules visible; that Unity adds the `.androidlib` folder to its Gradle build; the C# calls;
    and that the call that starts the Rive runtime works from the thread that runs the C# launch code.
    The Unity Rive page asks for Unity 6000.0.61f1 or later. The source is the Gradle version table of
    the Unity manual (earlier 6000.0 patches ship Android Gradle plugin 8.3.0 or 8.7.2, later ones
    8.10.0 or later). Not built in Unity: if a patch before 61f1 builds the recipe, cut the bullet.
    Also open: which Player setting gives `compileSdk` 36.
  - **Code hunks that the review changed, built and run (2026-12-24).** Swift web page view:
    the wrapper type is `WebPageContainer` (it was `WebPage`, the name of a WebKit type of the iOS 26
    SDK), and the handler of the HTTP response has the signature of the current SDK
    (`@escaping @MainActor @Sendable`). Swift Rive view: `load` selects the default state machine or
    the first animation itself, so that an artboard with nothing to play keeps the poster. Kotlin and
    Java web page view: no Back button code, the error state for a missing `url` item, and DOM storage
    on. The Swift files build in the Swift 5 and Swift 6 language modes, and a page that returns 404
    shows the error message on both platforms. Still open: a `.riv` file whose default artboard has no
    animation and no state machine.
- **The Android Rive runtime 11.17.2 needs `compileSdk` 36 and Android Gradle plugin 8.9.1
  (2026-12-24).** Read in the published files of the libraries: the runtime depends on
  `androidx.core:core-ktx` 1.17.0, whose metadata sets both minimums. Every Rive page with Android code
  says it, the Android page included. Build: the Flutter template (`compileSdk` 36, Android Gradle
  plugin 9.3.1) passes the metadata check with the runtime. No build tried lower values, so the two
  minimums themselves are read, not seen in a failed build. Open: the `minSdk` that the runtime needs
  (the Adapty SDK supports API level 21; the test apps had 24 or 26).
- **The Compose versions of the Adapty UI library and of the Rive runtime don't conflict (build,
  2026-12-24).** The Android Rive runtime raises the Compose BOM of the Adapty UI library from
  2025.04.01 to 2025.11.01 in the Capacitor app. The app builds and starts.
- **The Android Rive runtime doesn't start itself (2026-12-24).** Read in the manifest of the runtime
  11.17.2: it removes its own startup initializer, so the app must start the runtime before the first
  animation view. Every Rive page has this call next to the line that sets the resolver.
- **The `INTERNET` permission bullets are gone (2026-12-24).** The manifest of the Adapty Android SDK
  declares the `INTERNET` permission (read in the SDK repository), so an app with the SDK has it after
  the manifest merge. The review removed the ten bullets. Open: the main manifest of the Flutter
  template has no such permission of its own. To confirm that the merge covers a release build, read
  the permissions of a Flutter release build made without the line.
- **The iOS Rive runtime comes as a Swift package on every platform (2026-12-24).** Version 6.32.1, the
  tested one, isn't on CocoaPods trunk (read there: the latest is 6.29.0). The Rive pages tell readers
  to add the package `https://github.com/rive-app/rive-ios.git` with its `RiveRuntime` product in
  Xcode, and the Unity page declares the same package in a dependency file. Don't copy the CocoaPods
  line of the Lottie recipes to a Rive page. Build facts behind the target sentences:
  - **React Native.** The package goes to the target of the app in the app project. In a CocoaPods app
    this project is inside the `.xcworkspace`, next to the `Pods` project, and a second `pod install`
    keeps the package. An app on React Native's SPM integration (the default for new apps since React
    Native 0.89) has no Pods, and the reader opens the `.xcodeproj`. Such an app was built with the
    recipe code and the package, and `npx react-native spm` keeps the package. It wasn't run: the runs
    on a simulator are of the CocoaPods app.
  - **Capacitor.** The package goes to the `App` target of `ios/App/App.xcodeproj`, not to
    `CapApp-SPM/Package.swift`, which Capacitor generates again. `npx cap sync` keeps it.
  - **Flutter.** The package goes to the `Runner` target. The Flutter template adds the Adapty SDK
    through Swift Package Manager too and has no Podfile.
  - On React Native and Capacitor, `import AdaptyUI` and `import AdaptyUIBuilder` compile in files of
    the app target without adding the Adapty package to that target.
- **Open, unconfirmed (2026-12-24): a React Native app with `rive-react-native`.** That package adds
  the iOS runtime through CocoaPods and the Android runtime through Gradle, at other versions than the
  tested ones (read in its build files). Since the review, the React Native Rive page tells such a
  reader to skip the Swift package step and to add the version of `app.rive:rive-android` that the
  package uses. Not built. Check: a React Native app with `rive-react-native` and the recipe files,
  without the Swift package. If the recipe code doesn't compile with the versions that the package
  pins, the page must name the versions it needs.
- **The web page view has no Back button code (review, 2026-12-24).** The first version of the Android
  view opened the previous page of the web view on the system Back button. The review removed the code
  from the Kotlin view, its four copies and the Java tab, for reasons read in the SDK code and in the
  recipe code:
  - The default handling of the **Close Flow** action in the Android SDK is a call to
    `onBackPressed()` of the activity. While the page has a previous page, an enabled Back callback of
    the view takes that call: the web view goes one page back, and the flow stays open. The
    cross-platform SDKs don't close this way, so this is a native Android case.
  - After a link that fails to load, Back left the error message over the loaded page.
  - A flow that a Flutter app embeds as a platform view has no Back dispatcher in its view tree when
    the activity is a `FlutterActivity`, so the code did nothing there.
  - The order of the callback of the SDK and the callback of the view isn't fixed.
  The same applies to any custom element view that handles Back. The Android custom elements guide
  doesn't say it. Not run on a device: the **Close Flow** case. Before Back handling returns to the
  recipe, run that case on native Android with a page that links to a second page, and cover the three
  other points.
- **Platform guides and the recipes (build, 2026-12-24).**
  - **Capacitor and Kotlin.** `@adapty/capacitor` 4.7 and later need Capacitor 9 (read in the package
    files; 4.4 to 4.6 allow Capacitor 8). The Capacitor 9 template builds Kotlin code with no Kotlin
    plugin, and the line that applies `org.jetbrains.kotlin.android` breaks its build.
    `capacitor-flow-custom-elements#add-kotlin` is split by Capacitor version since this pass, and the
    setup bullets of the two Capacitor recipes follow it. The **Set up Jetpack Compose** section uses
    the `$kotlin_version` variable, which the Capacitor 9 template doesn't define, so the section sets
    it for Capacitor 9 (built). Not built: the Capacitor 8 path.
  - **Capacitor `AppDelegate.swift`.** The guide shows the class of the Capacitor 9 template since
    this pass (`class AppDelegate: NSObject, UIApplicationDelegate`), with a sentence for apps that an
    earlier Capacitor version created.
  - **`CustomElementsResolver(this)`.** The guides of React Native, Flutter, Capacitor and Kotlin
    Multiplatform set a resolver that takes a `Context`. The resolver of the two recipes takes no
    parameters, and a reader who keeps the line of the guide gets a compile error (seen in the
    Capacitor build). The eight tabbed pages say it after the Android registration block. The
    published input recipes of the four platforms have a resolver with no parameters too, and
    don't say it.
  - **React Native template.** The 0.89.1 template ends the launch method as the 0.88 one does, so the
    guide names no template version since this pass.
  - **Open, outside the recipes.** The Compose snippet of the Flutter guide shows Kotlin plugin 2.1.0
    as its example, and the Flutter 3.50.4 template has 2.4.20.
- **SDK versions of the other platforms (2026-12-24).** The latest React Native, Flutter and Capacitor
  SDKs (4.8.0) wrap the native SDK versions that ran the recipe code. The latest Kotlin Multiplatform
  SDK (4.6.0) wraps earlier native versions (iOS 4.6.1, Android 4.6.0). The recipe code builds and runs
  against those too. The pages keep the "4.4 or later" wording of the other recipes.
- **The recipe pages belong to no zone.** All fourteen are unassigned, like the other custom element
  pages (the 2026-11-18 entry in this section). No `mill:assign` ran. The open question about the zone
  that owns the custom element pages stands.
- **A custom element has no Interactions tab.** The web page recipe puts its **On app value** trigger on
  another element of the same screen for this reason. Reported from the builder session that built the
  demo flow (2026-12-23); not read in the builder code in this pass.
- **The code of the web page recipe passes strings only.** The page sends a JSON object of string
  values, and the native view reads each flow value as a string. The recipe tells readers to link only
  String variables. Not tested: a Number or a Boolean variable linked to the page.
- **Open, unconfirmed (2026-12-24): the store price on the page.** The recipe proposes a purchase from
  the page and says not to write the price into the page. The review proposed two more sentences: add a
  product group to the screen, link a product variable, and add `price` to the `values` item. They are
  not in the snippets, because nobody ran it. Check: a screen with a product group, an equation from
  the price of its selected product, and a page that shows the value. If the page shows the store
  price on iOS and Android, add the sentences to step 5 of `CustomElementWebPageBuilderSetup.mdx` and
  change the **Value types** bullet of `CustomElementWebPageNotes.mdx`, which now excludes it.
- **The error state of the Android web page view needs Android 6.0.** The view uses the `WebView` error
  callbacks of API level 23. The Android tabs say that the message doesn't appear on Android 5.0 and
  5.1. Open: what users of those versions see instead (the error page of the web view, the loading
  indicator, or a blank area). Check: an emulator with API level 21 or 22 and a `url` that doesn't
  answer. Then add the sentence.
- **The Rive view classes of the recipes are deprecated (build, 2026-12-24).** The builds show the
  warnings: six in the Swift file (`RiveViewModel`, `RiveModel`, `RiveFile`, `setAnimation`) and two in
  the Kotlin file (`RiveAnimationView`). The runtimes replace them with a concurrency runtime on iOS
  and the `app.rive` package on Android, and both deprecate the choice of a linear animation by name in
  favour of state machines. The pages disclose the legacy API and the warnings in one sentence per
  runtime. Open, a decision for the owner of the recipes: move both views to the current API and to a
  state machine, with a `stateMachine` Payload item in place of `animation`. Nobody wrote or built
  that code.
- **What the Rive recipe plays by default differs by platform (2026-12-24).** Without the `animation`
  item, the iOS view plays the default state machine, or the first animation when the artboard has no
  state machine. The Android view plays the first animation together with the first state machine, if
  the artboard has one. `CustomElementRiveBuilderSetup.mdx` states both and recommends the `animation`
  item for the same result on both platforms.
- **The demo video of the web page recipe shows the button outside the custom element (2026-12-24).**
  In `custom-element-web-page-demo.mp4`, the **Close** button below the page is the button that step 6
  requires. A change of that step can need a new video.
- **The recipe pages have no builder screenshots.** The builder steps link to the sections of
  `flow-custom-element-data` and `onboarding-actions` that show the Payload dialog, the **Both ways** menu
  and the **On app value** trigger, as the input recipe does. No recorder checkout was available in this
  pass. Candidates for a later capture: the settings of the `web_page` custom element with its two Payload
  items and two equations, and the **On app value** trigger with its two rules. The review of
  2026-12-24 asked for these two screenshots, after steps 3 and 5 of
  `CustomElementWebPageBuilderSetup.mdx`. Still open.
