---
zone: flow-design
sources: []
reviewed_shape: f5a30d497568
reviewed_at: 2026-08-10
---

## What this is

The visual half of Adapty's Flow & Paywall Builder documentation: how a flow's screens, layer hierarchy,
layout, styling, dark mode, every element type, custom fonts, and per-locale flow content get
designed in the dashboard. Split from `flow-logic` on 2026-08-06 by design-versus-behaviour, not by
sidebar shape — some of these 20 articles sit loose under **Flows (Beta)** rather than inside a
visual-looking subcategory.

The audience is a marketer or designer working the builder UI, not a developer. Every article assumes
the reader is looking at the Flow & Paywall Builder canvas and right panel, never at source code — code only
shows up as the occasional "and here's how the SDK reads that" pointer out of the zone.

## Surfaces

The Adapty Dashboard's Flow & Paywall Builder editing surface — the canvas, left panel (Screens/Layers,
Styles), and right panel (Design/Interactions/Screen settings) reached via **Flows (Beta)** in the
dashboard nav. Not the SDK, not any API, not the Paywall Builder (the pre-flow legacy product, whose
surviving articles live in `paywalls-legacy`).

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| Flow & Paywall Builder > Settings that elements share | builder | — | builder-containers, builder-element-states, builder-inputs-and-forms, builder-number-picker (+10) | apple-platform, flow-logic, sdk-flows-display | 0 |
| Flow & Paywall Builder > Interactions tab | builder | — | builder-containers, builder-element-states, builder-inputs-and-forms, builder-number-picker (+6) | flow-logic, getting-started, paywalls-legacy, sdk-flows-display | 0 |
| Flow & Paywall Builder > Add element panel | builder | — | builder-containers, builder-elements, builder-inputs-and-forms, builder-number-picker (+4) | flow-logic | 0 |
| Flow & Paywall Builder > Screens and layers | builder | — | builder-tabs, flow-layouts, flow-selectable-elements, manage-paywall-ui-elements (+4) | flow-logic | 0 |
| Flow & Paywall Builder > Other builder labels | builder | — | builder-element-states, builder-inputs-and-forms, builder-styling, onboarding-text | flow-logic, migration-from-competitors, sdk-flows-display | 0 |
| Flow & Paywall Builder > Conditions | builder | — | onboarding-quizzes, onboarding-text, paywall-head-picture | flow-logic | 0 |
| Flow & Paywall Builder > Other elements | builder | — | builder-containers, builder-elements, manage-paywall-ui-elements | — | 0 |
| Flow & Paywall Builder > Variables | builder | — | builder-element-states, builder-inputs-and-forms, onboarding-text | flow-logic, sdk-flows-display | 0 |
| Flow & Paywall Builder > Carousel | builder | — | builder-containers, manage-paywall-ui-elements | — | 0 |
| Flow & Paywall Builder > Number picker | builder | — | builder-inputs-and-forms, builder-number-picker | — | 0 |
| Flow & Paywall Builder > Selectable | builder | — | flow-selectable-elements, onboarding-quizzes | flow-logic | 0 |
| Flow & Paywall Builder > Toolbars and canvas | builder | — | add-paywall-locale-in-adapty-paywall-builder, builder-styling | flow-logic | 0 |
| Flow & Paywall Builder > Date and time pickers | builder | — | builder-inputs-and-forms | — | 0 |
| Flow & Paywall Builder > Flow settings and layouts | builder | — | flow-layouts | flow-logic | 0 |
| Flow & Paywall Builder > Inputs | builder | — | builder-inputs-and-forms | — | 0 |
| Flow & Paywall Builder > Inputs: settings that all inputs share | builder | — | builder-inputs-and-forms | — | 0 |
| Flow & Paywall Builder > Localizations | builder | — | add-paywall-locale-in-adapty-paywall-builder | flow-logic | 0 |
| Flow & Paywall Builder > Product elements | builder | — | onboarding-text | — | 0 |
| Flow & Paywall Builder > Remote config | builder | — | add-paywall-locale-in-adapty-paywall-builder | flow-logic | 0 |
| Flow & Paywall Builder > Save and publish | builder | — | flow-layouts | agent-tooling, flow-logic | 0 |
| Flow & Paywall Builder > Styles | builder | — | paywall-dark-mode | — | 0 |
| Flow & Paywall Builder > Template library | builder | — | builder-elements | flow-logic | 0 |
<!-- /mill:auto -->

## Sources of truth

- **Exact in-product labels, control names, and preset names** — verify against the builder UI, or
  confirm with the builder team; the builder's code is closed-source and not citable here. Do not invent
  a label that isn't in either an article or the product; several labels in this zone (e.g. the exact wording of layer
  context-menu actions, States-settings option names) are transcribed from the product and could drift.
- **Everything else** — the 20 articles are the source of truth for documented behaviour; there is no
  separate design spec for this zone.

## What we document, what we don't

**Document:** every visual property in the Design panel (fill, border, corners, effects, animation,
typography, states, layout, position, sizing, spacing, stacking order); the screen/layer model and its
clipboard/context-menu actions; every element type's presets and settings (containers, carousels,
bottom sheets, footers, dividers, text, media, buttons, tabs, toggles, reviews/testimonials, countdown
timer, quizzes, inputs/forms, selectable groups); dark-mode color-style mechanics; custom-font upload
and the app-bundling step; per-locale JSON payloads for flow content (remote config).

**Don't document:** purchase/product logic itself (`paywall-product-block` — "Products and purchases"
is explicitly `flow-logic`, even though a product card is dragged onto the canvas like any other
element); navigation, conditional actions, and variables mechanics (`flow-logic`), even though this
zone's elements are what those mechanics act on; the flow lifecycle (create, preview, save & publish,
metrics, fallbacks, migration — `flow-logic`); anything past "the SDK reads this field" — deep
per-platform integration is `sdk-flows-display`'s job. Per house rule, this brief does not flag "no
article for platform X" as a gap — coverage review isn't in scope for this tool.

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| add-flow-remote-config-locale | — | marketer | 4 | tutorial |
| add-paywall-locale-in-adapty-paywall-builder | — | marketer | 21 | tutorial |
| builder-containers | — | marketer | 15 | tutorial |
| builder-element-states | — | marketer | 13 | tutorial |
| builder-elements | entry | marketer | 20 | tutorial |
| builder-inputs-and-forms | — | marketer | 8 | tutorial |
| builder-number-picker | how-to | marketer, dev | 9 | tutorial |
| builder-reusable-styles | — | — | 8 | tutorial |
| builder-reviews-and-testimonials | — | marketer | 5 | tutorial |
| builder-styling | — | marketer | 23 | tutorial |
| builder-tabs | — | marketer | 6 | tutorial |
| builder-toggles | — | marketer | 4 | tutorial |
| custom-media | — | marketer | 10 | tutorial |
| flow-analytics-ids | — | — | 6 | tutorial |
| flow-layouts | — | marketer, dev | 19 | tutorial |
| flow-selectable-elements | entry | marketer | 6 | tutorial |
| flow-timer | — | marketer | 9 | tutorial |
| manage-paywall-ui-elements | — | marketer | 16 | tutorial |
| onboarding-quizzes | — | marketer | 3 | tutorial |
| onboarding-text | entry | marketer | 10 | tutorial |
| paywall-buttons | — | marketer | 6 | tutorial |
| paywall-dark-mode | — | marketer | 8 | tutorial |
| paywall-head-picture | — | marketer | 11 | tutorial |
| paywall-layout-and-products | — | marketer | 13 | tutorial |
| paywall-localization | entry | marketer | 0 | tutorial |
| reuse-flow-elements | — | marketer | 8 | tutorial |
| using-custom-fonts-in-flow-builder | — | marketer | 6 | tutorial |
<!-- /mill:auto -->
## Reader jobs

- **"I'm about to design my first flow screen and don't know where anything lives."** Readers land
  here (right after `flow-logic`'s `paywall-builder-templates` and `builder-ui`) on
  `paywall-layout-and-products` (titled "Screens and layers" despite its filename) → `manage-paywall-ui-elements`
  ("Layout and positioning", despite its filename) → `builder-styling` ("Styles and appearance"). These
  three, plus `builder-elements`, form the entry cluster — see Ripple rules.
- **"I need to add a specific kind of element to a screen."** `builder-elements` is the catalog/dispatch
  hub: it routes to `builder-containers`, `onboarding-text`, `custom-media`, `paywall-buttons`,
  `builder-tabs`, `builder-toggles`, `builder-reviews-and-testimonials`, `flow-timer`,
  `onboarding-quizzes`, or `builder-inputs-and-forms` depending on element family. Confirmed house fact:
  new elements always append to the layer tree root, so every one of these articles should say "click
  +, then drag into the target container," never "select the parent first."
- **"I want an element to look different when selected, focused, or disabled."**
  `flow-selectable-elements` (make it selectable, group types) → `builder-element-states` (style each
  state) → back into `builder-styling#state-specific-settings-interactive-elements` for the panel
  mechanics.
- **"I want an element to look different in a case of my own, or after a tap."**
  `builder-element-states#add-a-custom-state`: a custom state with a name and a condition (2026-11-18,
  documented before release). No action switches a state: a tap sets a custom variable, and the state's
  condition evaluates it (`builder-element-states#switch-an-element-to-a-custom-state-on-tap`).
- **"I want my flow's colors to adapt to the device's light/dark setting."** `builder-styling` (color
  styles, the two light/dark swatches) → `paywall-dark-mode` (dedicated toggle, status-bar theme,
  preview, removal).
- **"I need typography that matches my brand, not the system font."** `onboarding-text` (set up text
  styles) → `using-custom-fonts-in-flow-builder` (upload + the app-bundling step — the one place this
  zone hands off to Apple/Android's own docs directly, not to an Adapty SDK article).
- **"I've added per-locale content to my flow's remote config — now I need my app to load the right
  payload for the user's locale."** This is where the job leaves the dashboard: `add-flow-remote-config-locale`
  documents the JSON-per-locale mechanism and even names the runtime API (`AdaptyFlow.remoteConfigs`,
  `AdaptyRemoteConfig`) but links nowhere for it — the reader's actual next stop is the per-platform
  `get-pb-paywalls` family in `sdk-flows-display` (e.g. `android-get-pb-paywalls`,
  `flutter-get-pb-paywalls`), where fetching the flow object and reading its remote config is the
  documented SDK-side job. This zone's own `custom-media` article already links across this exact seam
  (`get-pb-paywalls#customize-assets`), confirming `get-pb-paywalls` is the right real target.

## Ripple rules

- **Color styles.** A property that accepts a color style (a fill, a text color, colored words, a state override) ripples to `builder-reusable-styles#apply-a-color-style`, which lists where a color style applies.
- **Screen/Layer/Layout/Elements core cluster.** `paywall-layout-and-products`,
  `manage-paywall-ui-elements`, `builder-elements`, and `builder-containers` co-change with each other
  2–3× each (`npm run mill:cochange flow-design`) and cross-link into each other's anchors
  (`paywall-layout-and-products#layer-actions`, `#screen-actions`, `#selectable-groups`;
  `manage-paywall-ui-elements#layout` referenced from `builder-elements`' List section). A change to
  layer-action names/shortcuts, the Wrap/Unwrap mechanic, or the Screens-and-Layers panel must be
  checked against all four, not just the one article it's nominally "about."
- **Text-styling trio.** `builder-styling`, `onboarding-text`, and `using-custom-fonts-in-flow-builder`
  co-change 2× each pair, and the same "Weight/Bold/Italic don't apply to custom fonts — upload each
  variant as a separate file" warning is duplicated near-verbatim in all three (`builder-styling.mdx`
  "Size and weight" warning, `onboarding-text.mdx` twice — once near "Set up text styles," once in
  "Typography properties," `using-custom-fonts-in-flow-builder.mdx` step 0 of "Add a custom font"). If
  that limitation ever changes, all three copies need editing together; editing one won't surface the
  others.
- **Fill is a layer stack, split across two articles.** A fill is an ordered list of layers composited
  bottom → top; the panel lists them top-most first, and a semi-transparent layer over a media layer is
  how a background tint is authored (since flow schema v10 every legacy single fill is a one-layer
  stack — builder code, read 2026-08-21). The
  panel mechanics (add, swatch, drag to reorder, remove) live in `builder-styling`'s Fill section; the
  screen-background tint recipe lives in `paywall-head-picture`. Either one changing means checking the
  other: the recipe assumes the mechanics, and the mechanics link to the recipe rather than repeating it.
  Note the opacity slider is a **gradient-row-only** control — solid-color rows carry opacity in their
  color input, and image and video rows have none — so "set the layer's opacity" is not a general
  sentence about layers.
- **Reused screenshot assets.** Confirmed pairs sharing the same image file: `builder-gradient-demo.webp`
  (`builder-styling` Fill section + `paywall-head-picture` Gradient section), `flow-builder/alignment-distribution-demo.webp`
  (`manage-paywall-ui-elements` + `builder-containers`), `builder-dark-mode-demo.webp` (`builder-styling`
  Dark mode subsection + `paywall-dark-mode` hero image), `countdown-templates.webp` (`builder-elements`
  Countdown section + `flow-timer` Templates section), `user-engagement-templates.webp`
  (`builder-elements` + `builder-reviews-and-testimonials`), `tab-templates.webp` (`builder-elements` +
  `builder-tabs`). A redesign of any of these controls invalidates every listed copy, not just the "main
  article."
- **Locale sweeps cross into every SDK platform and into `paywalls-legacy`.** Commit `40b608f0b`
  ("Big localization PR: default locale, media localization, fallback config edits...") touched this
  zone's `custom-media.mdx` in the same commit as `paywalls-legacy`'s
  `add-paywall-locale-in-adapty-paywall-builder.mdx`, all seven platforms'
  `*-localizations-and-locale-codes.mdx` (`sdk-flows-display`), and `flow-logic`'s
  `fallback-flows.mdx`/`fallback-paywalls.mdx`. A locale-mechanism change starting in this zone's media
  or locale articles should be checked against every platform's localizations article and the fallback
  articles, not just its sibling here.
- **Measured limitation:** co-change only surfaces sibling clusters and entry/detail pairs from small
  commits; large sweep commits (translation runs, link-checker passes) are excluded as noise, so an
  absent co-change signal is not evidence a ripple rule doesn't exist — the screenshot-reuse and
  duplicated-warning rules above were both found by reading, not by co-change.
- **`flow-timer`'s "Delay when a close button appears" now routes to `flow-logic` (2026-11-11).** Delays
  up to 5 seconds use a delayed **Show element** action (`flow-show-hide-animations`, the owner of how to
  use the action); the Countdown route stays only for longer delays. `builder-styling`'s
  **Visibility** options now describe starting states (**Hide**: hidden until a **Show element** action
  reveals it) and link to the same article, so a change to how Show/Hide works ripples into both.
- **Countdown timer has four behaviors (dashboard code, 2026-11-17).** **Every appear**, **First appear**,
  **First appear (persisted)**, and **Until date**. **Until date** hides the duration fields and shows
  **End date**, **Time** (hours and minutes, default 23:59), **Time zone** (full IANA list plus UTC,
  default the browser zone) and a **User's local time** checkbox; the flow schema stores it as
  `behavior: "until_date"` with `endDate: { date, time, timeZone }`, `timeZone: "local"` for the
  checkbox. The builder refuses to publish an **Until date** timer with no date; a past date is valid and
  shows zero. `flow-timer` owns this; the public `flow-generator` skill in `adapty-skills` documents the
  same schema values, so a change to the timer schema ripples into both.

- **The Number picker is restated in a dozen places (2026-11-17).** `builder-number-picker` owns the element. These
  copies repeat one of its facts and move with it: `builder-inputs-and-forms` (the input list, the sentence that the
  picker only has **Element ID** and **Typography** from the shared settings, the app-callback tip),
  `builder-elements` (the Inputs list and the paragraph after the date pickers), `flow-analytics-ids` (when
  `flow_user_input` fires), `flow-common-issues` (a picker variable is never empty), `builder-ui` and
  `add-paywall-locale-in-adapty-paywall-builder` (the **Unit** in the Localizations panel), the SDK snippets
  `FlowInputTiming`, `FlowInputParams`, `FlowInputVerify` and the seven `*-flow-input` type tables
  (`sdk-flows-display`), and the BMI setup snippet plus `custom-element-interactive-chart` (a picker sends a numeric
  type, not a string). A change to when the picker reports, or to its value type, touches all of them. The shipped
  `flow-generator` and `flow-audit` skills (public `adapty-sdk-integration-skill`) restate the input list and the
  localizable fields without the picker; skill changes go to the skill owner, not the docs writer (owner decision,
  2026-11-17), so `flow-generator-skill.mdx`'s "every localizable field" stays as is until the skill catalogs the Unit.
- **Custom element states rippled into seven articles (2026-11-18).** `builder-element-states` owns them. The
  others carry one mention each: `element-states-in-conditions` (`flow-logic`: a custom state's condition, the
  **States** tab list, the **On Tap** rule, the "you can't pick" list), `builder-styling` (one sentence in the state
  section), `flow-common-issues` (**Circular state conditions** and **Invalid State Condition** rows),
  `builder-inputs-and-forms` (the **State** item: text fields only), `onboarding-actions` (**Set variable**), and
  `builder-navigation-actions` (the router card). A change to which elements can have custom states, or to the
  priority order, touches the table and the priority list in `builder-element-states` first.
- **A date or time picker's answer in a text element has an owner and four mentions (2026-12-10).**
  `builder-inputs-and-forms#show-a-date-or-time-from-a-picker-in-a-text-element` owns the formats, the format menu, the
  Date & Time combination, and the canvas preview. One mention each: `flow-formulas` (the paragraph after the date
  format table: the same date formats, with a pointer), `onboarding-variables`
  (`flow-logic`: the paragraph after step 4 of "Use variables in text"), `paywall-device-compatibility-preview`
  (`flow-logic`: the **Elements** bullet's preview forms), and `flow-common-issues` (the republish entry). A change to
  the picker's **Format** options, to the menu labels, or to the five Date-variable formats touches the owner table
  first, then the `flow-formulas` table they share. The seven `*-flow-input` articles (`sdk-flows-display`) don't
  move with it: the app code still receives Unix milliseconds.

## Boundaries

**flow-design vs. flow-logic — the test:** does the change alter what an element *looks like*, or how
it's positioned, styled, or typed, without touching what it *does* when tapped or what data drives it?
→ `flow-design`. Does it alter navigation, conditions, purchases, remote-config *values*, fallback
behaviour, or the flow lifecycle (create / preview / save & publish / metrics / migrate)? →
`flow-logic`. The split is design-versus-behaviour, not sidebar shape — several of this zone's articles
(the Elements sub-pages) sit loose under **Flows (Beta)** rather than under a visual-sounding category.

Confirmed edge cases:
- **Trial toggle** (`builder-toggles`) is `flow-design` — it's the visual switch element itself. The
  purchase/product-swap behaviour it can trigger is documented in `flow-logic`'s `onboarding-actions`
  and `paywall-product-block`.
- **Products** (`paywall-product-block`, "Products and purchases" in the sidebar) is `flow-logic` even
  though a product card is dragged onto the canvas exactly like a `flow-design` element — because its
  content is live pricing data and purchase wiring, not static design. `builder-elements` and
  `flow-selectable-elements` both link out to it as flow-logic territory.
- **Per-locale flow content** (`add-flow-remote-config-locale`) is `flow-design` — it's translating
  copy. The general remote-config *values* mechanism (`customize-flow-with-remote-config`) is
  `flow-logic` — it's wiring dynamic values and conditions. The test: is the reader translating text per
  locale, or driving logic with a value?
- **Selectable/state mechanics** (`flow-selectable-elements`, `builder-element-states`) document what a
  state *looks like* once styled; the condition syntax that actually triggers a Disabled state or routes
  on a selection lives in `flow-logic` (`onboarding-actions`, `onboarding-element-visibility`).
  Since 2026-11-16, a condition that evaluates another element's state is `flow-logic`'s
  `element-states-in-conditions`. Which state an element is in when several apply stays here, in
  `builder-element-states#when-several-states-apply-to-one-element`, because it decides the look
  as well as every condition: the last match wins in the order Selected, Invalid, Active, Disabled,
  then custom states in the order they were added (transformer code, 2026-11-16; custom states from
  the feature branch before merge, 2026-11-18). A custom state wins the look over **Disabled**, but
  only **Disabled** blocks taps: a disabled element can show a custom look and still ignore taps.

**Boundary with `sdk-flows-display`:** this zone stops at what a marketer configures in the dashboard.
Anything requiring app code — fetching the flow object, reading `AdaptyFlow.remoteConfigs`, bundling a
custom font file into the app, supplying a runtime value for a custom media ID — is `sdk-flows-display`'s
job (or, for font/asset bundling specifically, an external Apple/Android doc this zone links to
directly, bypassing our own SDK docs).

TODO(owner): `add-paywall-locale-in-adapty-paywall-builder` sits in the sidebar's Flows > Localization
category, labeled "Add locale in Flow & Paywall Builder," directly beside this zone's
`add-flow-remote-config-locale` — but `zones.json` assigns it to `paywalls-legacy`, and three of this
zone's own articles (`custom-media`, twice in `onboarding-text`) link to it as the canonical "add a
locale" reference. Is that zoning intentional (the article is genuinely legacy Paywall-Builder-only
content and the sidebar label/links are stale), or should it move into `flow-design`? See Questions in
the interview report for the evidence trail.

## Ticket language

Corpus-wide synonyms (Flow Builder ↔ Flow & Paywall Builder, paywall ↔ flow in v4) live in `aliases.md` and are
deliberately not repeated here. Two ids in this zone actively mislead: `paywall-layout-and-products` is
"Screens and layers" and `manage-paywall-ui-elements` is "Layout and positioning" — never route by
filename. Rows below are the cases where the visual symptom has a structural cause, or where several
articles in this zone are plausible and one is right.

| How a ticket says it | Where it actually lives |
|---|---|
| "the element landed at the bottom instead of inside the card", "can't nest it", "z-index does nothing", "layer order isn't stacking order" | Two different layer-tree misconceptions. **Adding**: a new element always appends to the *root* of the tree, so the instruction is click **+** (catalog: `builder-elements`), then drag it into the target container in **Layers** — or select it and use **Wrap** (`paywall-layout-and-products#layer-actions`, `builder-containers#wrap-and-unwrap`). **Overlapping**: relative elements never overlap, so nothing stacks until an element is switched to **Absolute** or **Fixed**, and only those get a **Z-index** field (`manage-paywall-ui-elements#stacking-order`). A negative Z-index orders an element only among Absolute and Fixed elements, so it stays above relative siblings; the one exception is a full-width Absolute image or video at the top of a scrolling screen, which goes behind the content (`paywall-head-picture#images-and-videos-behind-the-screen-content`). |
| "safe area", "hide the status bar", "content won't scroll", "mirror the layout for Arabic/Hebrew", "no progress bar on the welcome screen" | Screen-level, not element-level — readers hunt for these in the selected element's panel. **Safe area**, **Status bar**, **Vertical scroll**, **Mirror for RTL** and **Include screen in progress indicator** are all in `paywall-layout-and-products#screen-settings`. The progress-indicator element itself is `flow-logic`'s `builder-loaders-and-progress-bars`; this is only the per-screen opt-out. |
| "button must stay visible while the page scrolls", "sticky bottom bar", "the slide-up plan picker opens by itself" | `builder-containers`. Footer vs a **Fixed** element is the actual decision: a Footer reserves its own height and covers the bottom safe area (one per screen, can't be duplicated), a Fixed element floats over scrolling content without reserving space and you manage its safe-area offsets yourself (`manage-paywall-ui-elements`). A Bottom Sheet renders as soon as the screen loads unless you set **Visibility → Hide** and trigger it with a **Show** action — and you have to build its content *before* hiding it, because hidden layers can't be edited. A footer stays on top of an open bottom sheet: hide it with the trigger's **Hide element** action and show it again from the sheet's close button (`builder-containers`, documented 2026-12-13). |
| "image is cut off by the notch", "edge-to-edge background", "content hidden behind the home indicator" | Depends which media it is. A screen **Fill** background, static or conditional, fills the area the app gives to the flow: it reaches behind the notch and system bars, even with Safe area enabled, only when the app shows the flow edge to edge (`paywall-head-picture`, `paywall-layout-and-products#screen-settings`; corrected 2026-12-13, it used to say the whole viewport). An image or video *element* stays inside the safe area until you position it **Fixed**, zero all four offsets and select **Ignore safe area** (`manage-paywall-ui-elements#ignore-safe-area`, restated in `custom-media`). A **Fill** image, video or carousel inside a **Hug** parent, such as a footer, can shrink to a thin strip on devices while the canvas shows it full size; the documented route is a hero screen with a sliding sheet (`manage-paywall-ui-elements`, Sizing; `flow-hero-screen`). |
| "darken the background photo", "add an overlay/scrim", "text is unreadable over the image", "how do I add a second fill" | `paywall-head-picture#tint-a-background`. Not an image-editing question and not an element the reader has to add to the canvas: the screen's **Fill** takes a stack of layers, so the answer is a semi-transparent gradient layer above the image layer. The opacity slider sits on the gradient layer's own row and scales every stop at once. Readers arriving from the element side land on `builder-styling`'s Fill section instead, which carries the same stack mechanics and links across. |
| "video doesn't play", "the animation doesn't move", "the image I upload isn't what users see" | The canvas is not the device. Video renders as a still frame in the editor (`custom-media`, `paywall-head-picture`); animations stay static until **Toggle animations** or **Play Animation** (`builder-styling#preview-the-animation`); and a media element tagged with a **custom media ID** treats the uploaded file as a *fallback* that app code can replace at runtime (`custom-media#custom-media-id` — the SDK half is `sdk-flows-display`'s `get-pb-paywalls`). Wrong prices in preview and on-device test builds are `flow-logic`'s `paywall-device-compatibility-preview`. |
| "font is right in the builder, wrong on device", "Bold does nothing", "can I delete this font" | `using-custom-fonts-in-flow-builder`. Adapty doesn't send the uploaded file to devices (the article dropped "editor preview only" 2026-12-13: the flow carries the font's names, and Test on device shows a system font; a device render does use the uploaded files, 2026-12-23), so without the file in the app bundle the SDK falls back to SF Pro / Roboto. **Weight, Bold and Italic don't apply to custom fonts** at all: upload one file per variant (the same warning is duplicated in `builder-styling` and `onboarding-text` — see Ripple rules). Deleting a font silently rewrites every reference to the system font across draft *and* published flows, with no undo. Whether a published flow may use a font at all is an app-version question: `flow-logic`'s `builder-save-publish`. Publishing needs every used face uploaded and an iOS name for it (**Deleted font** and **Font without an iOS name** rows in `flow-common-issues`). Without an **Android font name**, Android apps show the system font. So does the Android device render, with a warning (dashboard code, 2026-12-23). A font that looks right in a device render can still be missing from the app bundle. Also, a font change reaches users only after each flow that uses it is published again (`using-custom-fonts-in-flow-builder`, 2026-12-13). |
| "dark mode doesn't switch this element", "changed one heading and every screen changed", "roll out new brand colors" | `builder-styling#reusable-styles`: dark mode works **only** through named color styles — an element filled with a raw hex has no dark variant to switch to. The same mechanism is the other complaint: editing a color or text style updates every element referencing it, on every screen. The dedicated dark-mode surface (light/dark pair per style, status-bar theme, preview toggle, **Delete dark theme**) is `paywall-dark-mode`. |
| "crossed-out price", "different headline per plan", "translated text overflows its box" | `onboarding-text`. The **Old Price** element must sit *inside* a product card — outside one it renders an "Old price" placeholder — and it shows that card's own price × a **Multiplier**; crossing out a *different* product's real price is `flow-logic`'s `strikethrough-price` recipe instead. Content set to **Conditional** swaps the text itself (the content-swap sibling of `flow-logic`'s `onboarding-element-visibility`), and **Limit lines** (cut off with an ellipsis) or **Auto shrink** (smaller text until it fits) is the answer to variable-length dynamic or localized copy (`builder-styling#limit-lines-and-auto-shrink`; the control was called **Truncate** before the rename). |
| "Terms of Service link", "opens in the wrong browser", "'Learn more' inside a paragraph" | Split by the role the text plays: an **inline link** inside flowing copy always opens the in-app browser (`onboarding-text#add-links`); a standalone tap target is a button with an **Open URL** action, which can open in-app or externally (`paywall-buttons`; the action itself is `flow-logic`'s `onboarding-actions`). A purchase button that doesn't purchase is `flow-logic`'s `paywall-product-block`, not a button-design issue. |
| "quiz lets users pick several answers", "need single choice", "options on two screens won't group" | Most quiz presets are **multi-choice by default** — change **Group type** in **Screen settings > Selectable groups** (`onboarding-quizzes#change-quiz-type`, `flow-selectable-elements#group-types`). A group cannot span screens: all its elements must sit on one screen, though conditions on any screen can read it. Where the answer then routes the user is `flow-logic`. |
| "selected style only applied to one option", "grey out the submit button", "error style appears too late", "empty field counts as valid" | `builder-element-states` for the look, `builder-inputs-and-forms` for the rules. Four constraints do the work: state styling does **not** propagate to siblings (style one element, then duplicate it); **Disabled** never activates on its own — it needs a condition, typically `<elementId>.isValid = false`; **Invalid** activates only when the user submits, so nothing turns red while typing; and an empty input is always valid (Text inputs have no rules at all, so their `isValid` is always true). Unconfirmed since 2026-11-16: "Invalid activates only when the user submits" (`builder-inputs-and-forms`). Transformer code derives **Invalid** from `!isValid` with focus (**Active**) ranked higher, and no submit step was found there; the mechanism looked for was a submit flag in the state derivation, and the SDK may still gate it. Settle on a device before editing either article. An email field becomes **Invalid** only with **Validate email format** selected, which is off by default. |
| "make a button change color after a tap", "custom state", "my own state", "state not showing on the device", "emphasize a card while a toggle is on" | `builder-element-states` (custom states, 2026-11-18, documented before release). Traps: no action switches a state, so a tap sets a custom variable that the state's condition evaluates; one condition row with an empty **Value** field voids the whole condition, even in **any** mode, with no warning; a custom state only changes the look, and **Disabled** still blocks taps under it; removing a button's **On Tap** trigger stops its custom states from applying; tab headers, pickers, and bottom sheets can't have custom states. |
| "swipeable slides", "let users switch monthly/yearly", "branch on which slide they picked" | A Carousel's active slide is **not** a selectable group — slides can't be referenced in conditions or dynamic text, so it's for visual rotation only (`builder-containers#carousel`). `builder-tabs` is the single-choice-group version, exposing `selectedOptionId` / `selectedOptionTitle`. Switching whole product groups is `flow-logic`'s `paywall-with-tabs` recipe. |
| "countdown restarts every time the screen opens", "timer should survive an app restart" | `flow-timer` — the **Behavior** dropdown: **Every appear** (default), **First appear** (first view in the current app session), **First appear (persisted)** (keeps counting across launches). Hiding a badge or navigating when it reaches zero is an **On timer end** action (`flow-logic`'s `onboarding-actions`). |
| "show 48:00:00 / 72:00:00", "Black Friday timer without days", "hours field stops at 23" | `flow-timer` — **Change the time format**: the `timer_total_hours` variable shows all remaining hours (53 for 2d 5h), so `timer_total_hours:timer_minutes:timer_seconds` replaces a days block. The Duration hours field accepts up to 999; `timer_days`/`timer_hours` still split hours above 23 into days. Verified against builder code, 2026-11-12. |
| "translate the flow", "send strings to a translator", "TSV import failed", "some screens fell back to English" | Two unrelated surfaces; `paywall-localization` exists only to route between them. On-screen text and media: `add-paywall-locale-in-adapty-paywall-builder` — despite the filename it is the flow-era Localizations panel (see the Boundaries TODO on its zoning). Export/import is `.tsv`; the pinned default locale is the fallback for anything missing. Corrected 2026-10-01 against unreleased builder code, pending release: variables export as `{{name}}` and survive the import, locale columns the flow lacks are skipped rather than rejected, and a blank cell clears a non-default translation. Earlier this row said the export strips variables and that import locale codes must already exist. Per-locale remote-config JSON is `add-flow-remote-config-locale`. Icons, screen backgrounds and custom media IDs **can't** be localized at all (`custom-media#limitations`). |
| "can't upload the image/video", "upload fails", "file rejected", "my logo is an SVG", "the GIF doesn't animate" | `custom-media` carries the hard limits, and they are the answer to most "upload doesn't work" tickets (`custom-media.mdx:20,32`, read 2026-08-13): images `.JPG`/`.PNG`/`.WEBP` up to 20 MB; videos `.MP4`/`.WEBM` up to 50 MB, no longer than 30 s, width and height each at least 640 px (`custom-media` and `paywall-head-picture`, reworded 2026-12-13 from "minimum 640×640"). Videos play without sound, and users can't turn it on (`custom-media`). **SVG is not an accepted format** (it isn't in the list — export to PNG or WEBP), and animated GIFs and animated WEBPs are explicitly unsupported at any size, with a Video element as the documented way to add motion. Icons are never uploaded: the Icon element draws from the bundled Tabler Icons library. Note the reader-facing troubleshooting entry for this lives outside this zone, at `flow-logic`'s `flow-common-issues` — this zone stays the source of truth for the numbers. |
| "the Position toggle disappeared", "Fill and Hug are missing from Width", "the Spacing section is gone", "Fixed is greyed out" | The element and its container both use the **Free** direction. That combination leaves one legal configuration — Absolute position with a fixed width and height — so the builder removes every control that could express another. Rule and remedy in `manage-paywall-ui-elements` (section: Position in a Free container); symptom-first entry in `flow-common-issues`. Verified against builder code, 2026-09-18. |
| "pre-checked trial switch", "App Store rejected our paywall" | `builder-toggles` — a trial toggle that defaults to "on" can be flagged as a manipulative dark pattern under the App Store Review Guidelines; the documented advice is to default it to off and let users opt in. What flipping it then swaps is `flow-logic` (`onboarding-actions`, `paywall-product-block`). |
| "Countdown to show the close button doesn't fire", "On timer end never runs" | `flow-timer#delay-when-a-close-button-appears`. A Countdown set to **Hide** that no action targets isn't published, so its **On timer end** never fires; keep it visible with transparent text and its digits (partly confirmed in builder code 2026-11-10, not on a device). For delays up to 5 seconds the answer is no Countdown at all: a delayed **Show element** action (`flow-logic`'s `flow-show-hide-animations`). |
| "the date shows as a number", "the text shows a timestamp instead of the date", "format the date of birth in a sentence", "show 9:30 PM instead of 21:30" | `builder-inputs-and-forms#show-a-date-or-time-from-a-picker-in-a-text-element` for the format; `flow-common-issues#a-date-or-time-from-a-picker-shows-as-a-number` for the number. Two causes, both real: the flow was last published before 2026-12-10 (republish; **Publish to Live** needs an edit first, and selecting a format in the text counts), or the answer sits in a **Show alert**, **Open URL**, or **Set Variable** action, which keeps the number by design: only text elements format it. |
| "wheel picker", "scroll picker", "number wheel", "drum picker", "pick weight/height/age on the screen" | `builder-number-picker`. A **date** wheel isn't built: the first version of the element is numbers only, and dates stay with the **Date** input, which opens the system picker on tap (`builder-inputs-and-forms`). Three pickers side by side don't make a date (months as numbers, no day-month check, three events). For a number that can be any value or that users can skip, the **Number** input fits instead. |

## Gaps and misses

- **Published claims made wrong by quiz answers analytics (corrected 2026-12-06, ahead of release).**
  `builder-number-picker` said "The flow doesn't send the number to Adapty"; Number pickers now send it to
  Adapty analytics once answer collection is on for the flow and a new version is published (off by default;
  section **See the numbers in Adapty analytics**). `flow-analytics-ids` said
  nothing in the builder flags a group with missing or duplicate option IDs; the **Issues** panel now does,
  but only while answer collection is on and the question sends answers. The Number picker's restated facts
  (see Ripple rules) gain one more: it sends its number to Adapty analytics. Owner of the feature: `flow-answers`
  (`flow-logic` zone).
- **2026-12-08, conditional screen background** (dashboard code of the feature branch before merge; device and canvas observation). **Screen settings → Fill** has **Static** / **Conditional** segments. **Conditional** edits ordered rules in the conditions editor of conditional text (**if** / **then** / **else**, **+ Add else/if**); **else** is the screen's own fill. The first rule with a true condition wins; a rule with an incomplete condition (any blank operand, as the transformer checks) or no layers is ignored. **Transition** is **None** or **Fade** (default 300 ms, **Ease out**), and it plays only for a change while the screen is open. A semi-transparent rule color shows black behind it, not the **else** fill; with a **Slide in** or **Ease out bounce** screen transition it shows the first screen's bottom color or gradient, and in a flow with shared (promoted) media it can show that media (shared only when every screen's static or **else** fill has an opaque color or gradient layer). Rule media is localized like the static fill; conditions are not. Documented in `paywall-head-picture#change-the-background-based-on-a-condition`, linked from `builder-tabs`. Ripple applied 2026-12-13: the Ticket-language row about "edge-to-edge background" and `paywall-layout-and-products#screen-settings` now say a Fill, static or conditional, reaches under system bars only where the host app gives the flow that area. Only the first behind-all-screens element in screen-list order shows; on a screen with a conditional background it stays on its own screen (`paywall-head-picture#images-and-videos-behind-the-screen-content`). Layout limits from device checks may follow.
- **2026-12-08, text color can be a gradient** (dashboard code, live line, no flag). A Text element's color picker has **Solid color** / **Gradient** segments on its **Custom** tab; the gradient editor is the Fill one (stops, **Direction**) without an opacity field. Switching to **Gradient** starts from the text's current color. The gradient spans the element's box, covers words colored separately and the underline, and ignores stop opacity. Phones draw it from SDK 4.4 (verified for native iOS and Android 4.4.0; the cross-platform minimum is unconfirmed); earlier SDKs show the first stop as a solid color. Only the Text element takes it: Old Price, the loader percentage and input text stay solid. A color style applied to text still contributes only its solid layers, and the **Styles** tab is hidden while a gradient is selected. Documented in `builder-styling#color`. Unwritten (low impact): a gradient text's rotation and animations move with its whole box, and a text cut by a fixed-size box differs between the canvas and phones.

**Duplication policy, from the docs owner (2026-08-10).** The goal is no duplication — prefer a link to
the canonical article, or a reusable snippet where the text is genuinely identical and load-bearing. But
apply it rationally rather than mechanically: reusables in this repo are often `Callout` components, and a
page stacked with them reads worse than the duplication it replaced. So before de-duplicating, ask whether
the reader loses a step they need in place; when in doubt prefer a link over a new reusable, and never add
a reusable purely to satisfy the rule.

Applied here: the Bold/Italic limitation warning is duplicated verbatim in `builder-styling`,
`onboarding-text` and `using-custom-fonts-in-flow-builder`. Three copies of one warning is the case a
reusable is actually for — but it is already a callout, so folding it into a shared snippet must not add a
second callout layer around it.


- **Broken cross-link:** `builder-elements.mdx`'s Countdown section links "Countdown timer" to
  `paywall-timer` — the old Paywall-Builder-era article (`version-3.0/paywall-timer.mdx`) — instead of
  this zone's `flow-timer`, which is the actual flow-era Countdown timer article and matches the
  content described right there (Blocks/Inline/Inline with units/Badge presets). Looks like a simple
  fix, not a design choice — flagged as a question below rather than fixed here.
- **Dead-end found in Stage A:** `add-flow-remote-config-locale.mdx`'s "Read the matching locale in your
  app" section names `AdaptyFlow.remoteConfigs`/`AdaptyRemoteConfig` but links to no SDK article. The
  Reader jobs section above bridges this by hand into `sdk-flows-display`'s `get-pb-paywalls`; the
  article itself doesn't make the hop.
- **Unverified after the fill-stack change (2026-08-21):** `builder-styling`'s Fill screenshot
  (`flow-builder/fill.webp`) and `paywall-head-picture`'s four per-type shots
  (`flow-builder-bg-img/vid/solid/gradient.webp`) predate the layer-stack panel. I read the component
  source, not the rendered panel, so this is a suspicion, not a finding — open the Fill panel in the
  dashboard before deciding whether they need recapturing. `flow-builder-bg-tint.webp` is current.
- **Style debt (not a reader-facing gap):** `paywall-buttons.mdx` still uses the legacy
  `<Zoom><img src={require(...)}/></Zoom>` pattern and opens with a stray `:::info This section
  describes the new Flow & Paywall Builder...` banner that no other article in this zone carries — everything
  else already migrated to `<ZoomImage>`. Noted for a cleanup pass, not actioned here.

**Found 2026-11-16 in `builder-element-states` (builder code); the first two fixed 2026-11-18:**

- Fixed 2026-11-18: "Add the Disabled state" said to click **Settings** and choose **Add Disabled
  state**. The steps now use the **+ Add state** menu (feature branch before merge), and
  `element-states-in-conditions` "Synchronize element states" follows the same route.
- Fixed 2026-11-18: the table and the Disabled list named icons among elements that can be
  **Disabled**. Icons and texts have no **States** section of their own; the list is gone, and the
  table row now excludes texts and icons.
- Corrected 2026-11-18 (builder code): text, email, password, number and phone inputs come with
  **Active**, **Invalid** and **Disabled** only when added from the **Add element** panel, since
  2026-03-31; date and time pickers with **Disabled** only, since 2026-05-20. Inputs from templates,
  the AI Editor, or older flows may lack the state, and any state can be removed and added back, so
  the table keeps **Disabled** as addable for inputs (docs owner decision, 2026-11-18). The earlier
  entry said every such input is created with **Disabled**.
- A button, image or container gets a **Disabled** state only with a tap interaction, and most
  button presets ship without one.

**Custom element states, documented 2026-11-18 before release (feature branch before merge; builder
and transformer code):**

- Recheck after the merge: the labels (**+ Add state** shows a plus icon and the text "Add state",
  **Custom state**, **Edit state**, **Name**, **Save**), which elements get custom states (text inputs
  always; buttons, images, containers, videos, timers, carousels with an **On Tap** action; selectable
  elements and product cards with a tap action or a group; never tab headers, tab content, bottom
  sheets, pickers, or progress segments), and the error title **Invalid State Condition** (an
  unmapped error code shown in title case).
- A condition row with an empty value voids the whole condition, even in **any** mode, for **Disabled**
  and custom states alike; the author sees no warning. A row with a value but no variable blocks
  publishing instead.
- Open: a custom state that loses its element's **On Tap** trigger stays in the **States** list and
  stops applying, with no warning. The docs owner judged it intentional and the article describes it;
  not confirmed by the developers.

**Verified 2026-11-20 while documenting custom states in `builder-element-states` (builder code and builder screenshots):**

- The "Add the Disabled state" route above is fixed in the article. The **States** section shows an
  **Add state** menu (system states left, then **Custom state**); inside **States** settings it sits under
  the list of states. The single **Disabled state** button remains only when Disabled is the one state left
  and the element can't take a custom state.
- Custom states: up to 5 per element; a name of up to 30 characters, no case, trimmed, not **Default**,
  not a built-in state name or `focused`, not a repeat on the element. Allowed only where the device shows
  them: buttons, containers, images, videos, timers and carousels with a tap action; selectables with a tap
  action or in a group; text, email, password, number and phone inputs. Never bottom sheets, tab items,
  tab content, date and time pickers, progress indicator steps.
- Priority: a custom state wins over **Disabled**; among custom states the last in the list wins. The look
  follows the custom state, and **Disabled** still blocks taps.
- A state condition with an empty side never becomes true (custom and **Disabled**). A row with a value and
  no variable stops the publish (**Invalid State Condition**, a generated title from the error code).
- Unconfirmed: the article states that a video restarts and a carousel returns to its first slide on any
  state switch, with no platform named; only one platform was observed.


**Rechecked 2026-11-23 after the release (released builder, transformer and SDK code):**

- The labels hold: **Add state** (a plus icon and the text), **Custom state**, **Edit state** (a side panel
  with a close button, not a dialog), **Name**, **Add Condition**, **Save**, **Cancel**.
- On buttons, images, containers, videos, timers, and carousels, a custom state needs an **On Tap** trigger
  with at least one action; **Disabled** needs only the trigger. Without the action, the **Custom state**
  option is off with the caption "Add a tap action to use custom states".
- Resolves the open item above: a custom state that loses its element's tap action stays in the list with
  the warning "Not shown on the device. Add a tap action to the element." The device never shows its look,
  but other elements' conditions still read the state.
- Corrects the entry above: a row with a value but no variable never reaches the error title from the
  builder. **Publish to Live** lists it under **Can't publish yet** > **Broken references**. Only a publish
  from the CLI or the API returns `invalid_state_condition`, which the builder shows as **Invalid State
  Condition**.
- Video and carousel: the SDKs rebuild the view on a state change only when its structure differs between
  the two states, so a restart isn't guaranteed. The article says "can"; a device test would settle it.

**Verified 2026-09-18 while documenting the Free layout direction.** Four layout mechanics that no article carried and this
brief did not either — all from builder code, all pre-existing rather than part of that change:

- **Changing a container's Direction rewrites its children.** To `free`: every child becomes
  `position: absolute`, width and height convert to fixed, margin is cleared, and the container's own
  padding value is cleared. Away from `free`: every child becomes relative.
- **Stacking is Z-index first, layer-tree order only as a tie-break**; default zIndex is 0.
- **Absolute and fixed children never enter the parent stack at all**, so a positioned element always
  paints above its relative siblings whatever the layer order. Exception (documented 2026-12-13 in
  `manage-paywall-ui-elements#stacking-order`): a full-width Absolute image or video at the top of a
  scrolling screen with a negative Z-index goes behind the screen content.
- **Spacing visibility keys on different things for elements and screens.** An element's Spacing editor
  hides margin on the element's own absolute/fixed position, and padding on its *parent's* free layout;
  **Screen settings** hides a screen's padding editor on the *screen's own* free direction. Both hidden
  and the whole group returns null.

**Two published claims corrected on 2026-09-18 — don't reintroduce them.** `manage-paywall-ui-elements`
said Fixed was "the only available mode for elements with absolute or fixed positioning" (Hug has always
been available too, per builder code), and said a later relative sibling could render above an earlier
absolute one (the overlay split above makes that impossible). `custom-media` listed three Content mode
values including a "Cover" that no longer exists, and described "Fill" as stretching — the enum is exactly
`['fit','cover']`, default `cover`, UI labels Fit and Fill (builder schema, 2026-09-18).

**Open, and stated as unverified rather than guessed:**

- **Where Free containers come from.** The schema default is `vertical`, and nothing in the builder or
  dashboard code read on 2026-09-18 emits `direction: 'free'` — yet QA found the combination in
  20+ published flows. The Figma import conversion and the AI Editor generation backend were not
  readable; both are candidates, neither confirmed.
- **Whether an image can use an Auto width.** The image settings label Hug as **Auto** on both
  dimensions, but the builder's internal sizing rules have no Auto-width row and state that the SDK
  requires a known width to lay an image out (builder code, 2026-09-18).

### Questions for the owner

1. **`add-paywall-locale-in-adapty-paywall-builder` zoning.** It's labeled "Add locale in Adapty Flow
   Builder" in the sidebar, sits beside `add-flow-remote-config-locale`, and is linked from three of
   this zone's articles (`custom-media`, `onboarding-text` ×2) as the way to add a locale to a flow —
   but it's zoned to `paywalls-legacy`. Is the zoning correct (content is genuinely legacy-only, links
   are stale) or should the article move into `flow-design`?
2. **`paywall-timer` vs. `flow-timer` link in `builder-elements.mdx`.** Given `flow-timer` is this
   zone's flow-era Countdown timer article and `paywall-timer` is the unrelated legacy Paywall Builder
   one, is this just a broken link to fix, or is there a reason the flow-era catalog still needs to
   point at the legacy article (e.g. a "Developer-defined timers" feature not yet ported to flows)?
3. **Duplicated custom-font Bold/Italic warning** (three articles, see Ripple rules). Worth
   consolidating into a reusable MDX snippet per the house pattern (`src/components/reusable`, model:
   `SupportForum.mdx`), or is triplication acceptable because each occurrence is framed slightly
   differently for its article's context?

**Verified 2026-11-17 while documenting the Number picker (builder code; transformer code; the owner's screenshots).**

- **Labels and settings.** **Add element** panel > **Forms & Quiz** > **Input** > **Number picker** (the last of nine
  cards). It adds a container named **Number Picker** with a **Weight** text and the wheel, and the builder selects
  the container, so readers must select the wheel to reach **Picker Settings**: **Element ID**, **Min**, **Max**,
  **Step**, **Default**, **Unit**. The **Unit** field has a `{ }` button, so it can hold a variable (screenshot,
  2026-11-17). No Type dropdown, placeholder, icons, **States** section, validation, `isValid`, or **On submit**.
- **Range rules.** Numbers snap to multiples of 0.25; **Max** moves onto the last row; a wheel has at most 1000 rows;
  **Default** moves to the nearest row. Rows show 0, 1, or 2 decimals; a word unit gets a space ("70 kg"), `%`, `°`
  and similar don't.
- **Look.** The canvas draws a still wheel at the default, and canvas texts and conditions read the default. iOS uses
  the system wheel; Android's SDK draws its own. Font and color apply to every row; there's no picked-row style
  (promised in the first product scope, not shipped). **Size** sets the width only.
- **Localization.** Only the **Unit** is localizable; it gets its own row in the screen's section of the
  **Localizations** panel (screenshot, 2026-11-17). **Min**, **Max**, **Step**, and **Default** are the same in
  every language, so translating "kg" as "lb" relabels kilograms.
- **Published claims corrected on 2026-11-17 — don't reintroduce them.** `builder-inputs-and-forms` said to click
  **+** and select **Input** (the entry point is the **Add element** panel, **Forms & Quiz** > **Input**); named the
  inputs "Email" and "Date and time" (the builder says **E-mail** and **Date & Time**); said every input has leading
  and trailing icons (**Password** has only a leading one, the show-password icon takes the trailing spot); and said
  the **Type** dropdown converts any input to any type (there are two dropdowns: text fields among Text, E-mail,
  Password, Number, Phone number; pickers among Date, Time, Date & Time). Date and time pickers group their settings
  under **Picker Settings**, the five text fields under **Input Settings**.
- **Open, not fixed: On Changed.** The **Interactions** panel offers **On Changed** for every input, but publishing
  drops change interactions on every input with a warning the builder never shows (transformer code, 2026-11-17).
  `builder-inputs-and-forms` ("Available on all input types") and `onboarding-actions` (trigger table) still say it
  works. Owner's call; reported, not documented.
- **Screenshots.** `flow-builder/input-templates.webp` shows eight input presets beside a list of nine;
  `add-input.webp` predates the panel's search field. The owner declined both retakes on 2026-11-17 (too laborious;
  not significant). New: `number-picker-settings.webp`, `number-picker-card.webp`.

**Verified 2026-12-10 while documenting picker answers in text elements (builder code and transformer code,
2026-12-10; the developer's answers; prod screenshots of the released UI).**

- **Labels.** A text element's format menu opens on a click on the variable in the **Content** field. Sections:
  **Date format** (**Same as picker**, **Short**, **Medium**, **Long**, **Month D**, **Mon D**) for a Date or Date &
  Time picker's answer; **Time format** (**Same as picker**, **12h**, **24h**) for a Time or Date & Time picker's
  answer. Each item shows an English example for November 17, 2026, 21:30. The picker setting is **Format** on a
  Date picker (**DD/MM/YYYY**, **MM/DD/YYYY**, **YYYY-MM-DD**) and on a Time picker (**12-hour**, **24-hour**), and
  **Date format** plus **Time format** on a Date & Time picker, all in **Picker Settings**, next to **Type**.
- **What the device shows.** The answer looks like the picker field: **DD/MM/YYYY** is the pattern `dd-MM-yyyy`, so
  the device shows `17-11-2026`, with hyphens, in the field and in the text (developer, 2026-12-10). **12h** is
  `h:mm a`; the AM/PM marker comes from the device language's formatter, not verified on a device, so the docs give
  "9:30 PM" as an English example only. A Date & Time answer is always `<date> <time>`; a format chosen in one
  section changes only that part.
- **A new picker stores its format.** Creating any element writes each schema property's default, so a picker from
  the **Add element** panel stores `dd-mm-yyyy` / `24h` (builder code, 2026-12-10; the developer saw it in a saved
  prod config). A note in the builder's own docs says a picker with no stored format shows `DD/MM/YYYY` in the panel
  while the device uses the device style; that holds only for configs written outside the builder (API, CLI). Six of
  eight reviewers on 2026-12-10 took that note for the common case. Don't.
- **The Date & Time card adds two pickers.** **Add element** > **Forms & Quiz** > **Input** > **Date & Time** adds a
  separate Date picker and Time picker, each with its own `.value`; a single Date & Time picker comes only from
  **Type** (builder code, 2026-12-10; older than this change, kept as is by product decision, 2026-12-10).
- **Published claim corrected on 2026-12-10:** `builder-inputs-and-forms` said **Date & Time** "Opens a combined
  picker". It now says the card adds a Date picker and a Time picker.
- **Reported, not documented.** Converting a Time picker to Date & Time leaves the date with no stored format: the
  device shows `yyyy-MM-dd` while the panel shows **DD/MM/YYYY**. The **12-hour** caption in the picker's **Format**
  dropdown says `08:00 AM`, while the device shows `8:00 AM`. Both were raised with the builder team, 2026-12-10.

**A footer no longer needs Vertical scroll (2026-11-27, confirmed by the builder team and checked on
iOS SDK 4.4.0 and Android SDK 4.3.4).** From 2026-08-24 to 2026-11-27, `builder-containers#footer`,
`paywall-layout-and-products#scroll` and `flow-common-issues` said a footer renders only with
**Vertical scroll** on. That was a defect, now fixed: a non-scrolling screen draws its footer at the
bottom like the canvas does. Flows published before the fix keep the old output until they are
published again, which is the one thing `flow-common-issues#a-footer-doesnt-render` still tells the
reader. Don't bring the scroll requirement back on the strength of an old ticket or an old flow.

**Layouts for phones and tablets, documented 2026-12-02 before release (feature branch before merge; builder
code, backend code, and the public SDK repos).** `flow-layouts` owns the topic: add, rename, make default,
delete, reset a screen, split into iOS and Android, combine platforms, the preview sync, and the selection
order of the SDK. The **Breakpoints** section in **Flow settings** and what opens from it (the **Create breakpoint**
form, the **Delete breakpoint?** dialog, the limit and min-width messages) call a layout a *breakpoint*; the
switcher (**+ Add layout**) and the **Combine platforms** dialog say *layout*. The docs say *layout*. Facts that are
easy to get wrong:

- **The SDK selects at load, not at display.** Both native SDKs (4.1 and later) select the layout inside the
  view-configuration load (`getFlowConfiguration`, and `createFlowView` on the cross-platform SDKs), from the
  device kind and the screen width and height in the orientation of that moment (`AdaptySDK-iOS`
  `Sources.AdaptyUI/AdaptyUI+Public.swift`, `Adapty.DeviceInfo.current`; `AdaptySDK-Android`
  `FlowInteractor.kt`). A rotation after that keeps the layout. The cross-platform full-screen activity on
  Android is portrait-locked (`crossplatform/src/main/AndroidManifest.xml`), but the SDK still selects the
  layout for the width at the call. `flow-layouts` doesn't document that pairing: it reads as a defect, not a
  design. The article calls min-width layouts *custom-size layouts*, after the UI's **Add custom size**.
- **A tablet with no tablet layout gets a Phone layout, not the default (product decision, 2026-12-05).** After the
  custom and category layouts of its platform and the Universal ones, a tablet takes the Phone layout of its
  platform, then the Universal Phone layout, and only then the default. With iOS Phone (default) and Android Phone,
  an Android tablet shows Android Phone, not iOS Phone (backend and builder code, 2026-12-05).
- **Size categories (product decision, 2026-12-08).** Next to Phone and Tablet, each platform has Phone Small
  (up to 375), Phone Large (414 and more), Tablet Small (up to 767) and Tablet Large (1024 and more), pt on iOS and
  dp on Android, by the short side of the screen (the smaller of width and height), so a device keeps its size
  category in both orientations; the kind (phone or tablet) still comes from the SDK. Custom-size layouts stay by the
  width at load, so a phone in landscape can get one (never Phone Large by its landscape width). The SDKs compare
  whole numbers: iOS drops the fraction of the size in pt, Android rounds dp (375.65 dp reads 376, Phone) (SDK
  proof on iOS 4.6.1 and Android 4.6.0, 2026-12-08). Phone and Tablet cover what no size layout of
  their kind covers. On each platform, then Universal: custom, then size, then base; a tablet falls back to the base
  Phone only, never a phone size layout. Six
  categories on two platforms exceed the limit of 10. The section shows a "4/10" counter and, with two or more
  layouts, the notice "Needs SDK version 4.1+". The switcher puts the preview device in portrait first; a custom
  layout gets the narrowest portrait device that shows it, landscape only when none does. Android Phone Large,
  Tablet Small and Tablet Large have no device in the builder list. The screenshots predate this menu.
- **iOS tablet = iPad idiom.** The iOS SDK reads `userInterfaceIdiom`, so an iPhone-only app on an iPad is a
  phone. Android uses smallest width >= 600 dp.
- **Combine default.** The old default if it stays; else its counterpart on the kept platform (same category,
  or same min width); else the first kept Phone; else the first kept layout (builder code, 2026-12-02).
- **A Universal min width is one number for both platforms**: pt on iOS devices, dp on Android devices, though
  the **Min width** field shows pt.
- **Single-config writes** (the CLI `flows config` commands and the MCP server) change the shared content and the
  default layout only; a screen add, rename or delete and a new screen order reach each layout (backend code,
  2026-12-02 and 2026-12-06). They are refused when they would leave another layout unpublishable: a product
  removed or rebound on a screen that another layout sells, a screen deleted that another layout leads to, or a
  variable deleted or renamed that a formula of another layout reads (backend code, 2026-12-05 and 2026-12-07).
- **iPhone Duo is a phone (product decision, 2026-12-02).** The builder picks the Duo's layout as for a phone on both
  displays, because the iOS SDK decides by idiom; the Closed/Open switch selects again for each display width, while
  a device keeps the layout chosen at load. Not proved on a device or a simulator.
- **Where the layout controls sit (product decision on the builder look, 2026-12-03; builder code, 2026-12-03).**
  **Create breakpoint** is a form that opens next to the control that opened it, not a centered dialog. Split and
  Combine are both an item of the **Breakpoints** **+** menu and the icon to the left of **+**. The "split" look
  follows the builder's split rule (builder code, 2026-12-03): one iOS or Android layout is enough, also with no split (an
  iOS custom layout from the form). Then the icon is Combine, the section is one list (iOS, Universal, Android), the
  **iOS** and **Android** tabs are at the top of the **+** menu (not in the section), and the menu keeps Split while
  Universal layouts remain. A split refusal reason shows on that menu item, and in the icon tooltip only while all
  layouts are Universal. At 10 layouts **+** is disabled, so Split and Combine are reachable only by the icon.
  At 10 layouts the add controls stay unavailable, with "You've reached the maximum of 10 breakpoints." under the
  **Breakpoints** title and under **+ Add layout** in the switcher, not as a toast. The switcher is a chip right
  after the flow name; the default layout shows "(Default)" after its name, with no badge.
- **Screenshots:** `flow-layouts-breakpoints-section.webp` and `flow-layouts-create-breakpoint.webp` were taken
  2026-12-03 from the builder demo of the feature branch before release, on that look. Retake them if the
  released UI differs.
