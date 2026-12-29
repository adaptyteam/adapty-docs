# Product terms and domain rules

Current Adapty names and the product-domain rules that no linter checks. Current names win; a date
marks when a term changed. UI labels still come from the frontend (Area 11).

## Terms

- **Flows** are the entity. The tool is the **Flow & Paywall Builder** (capital B, ampersand). Use
  the full name on first mention and wherever it doesn't hurt readability; later mentions can say
  "the builder". Never "Flow Builder" in new text. In text that covers both builder generations,
  "our builder". Never "flow" for a sequence of steps.
- **Old Paywall Builder** is the deprecated builder. Keep "old Paywall Builder" wherever it's used;
  don't change it to "legacy builder". Its paywalls are "paywalls from the old Paywall Builder" or
  "legacy builder paywalls", never "legacy Paywall Builder paywalls".
- **Custom paywall** (2026-09-30): a paywall the app renders itself from SDK product data; remote
  config is optional. Not "headless". In intros where remote config isn't the subject, "manually
  implemented paywall" also works. Keep "custom paywall" where it already exists.
- Flows come before paywalls in every enumeration.
- A placement **serves** one content type (a flow, a paywall, or an onboarding); it doesn't include,
  contain, or have it. Each type has its own remote config.
- "Paywall" has three senses: the SDK paywall object, a paywall from the old Paywall Builder, and a
  paywall screen in a flow. Name the one you mean.
- **Purchases**: a flow displays products and triggers a purchase; a button or a **Purchase** action
  starts it; the store completes it. Nothing in a flow buys, sells, or purchases, and nothing sells
  "on" or "from" a screen.
- **Access levels**, never "entitlements".
- **Profiles**, not "user accounts" or "users", where anonymous profiles count.
- **Field** only for something on screen. SDK and API members are **properties** or **parameters**.
- **Requirements** for the format of an input (an ID, a name, a code). An input that meets them is
  **valid**; one that doesn't is **invalid**. Not "rule": some features have rules as entities (Apple
  Ads automation rules), and "breaks the rule" reads as one of them.
- **Google Analytics** and **Firebase**, never "GA4" or "Firebase Analytics".
- **Apple Ads**, never "Apple Search Ads" in new text; code values such as `apple_search_ads` stay as they are. **Adapty SDK**, not a bare "SDK", where another SDK could be meant.
- **Products panel**: "the products you added to the screen", never "products on the screen".
- **Add element** panel: "Open the **Add element** panel.", with no route: it has several entry
  points.
- A labeled group of controls in a builder panel is a **section**, also when it's nested: "the **Text colors in…** section".
- 12-month commitment: **upfront plan** and **commitment plan**, never "monthly plan".
- Adapty Mail terms that shadow core Adapty terms get a qualifier: Adapty Mail's **Profiles** vs
  Adapty profiles, Adapty Mail flows vs flows. An article title does the same: when core Adapty or another Adapty product has an article for the same task, the title names its product ("Export Adapty Mail data to S3").
- SDK versions: no "current", "legacy", "deprecated", "new", or "modern" labels. Name the version.

## Domain rules

- **Deprecated features**: don't teach, sell, or link a deprecated path. Say it "isn't recommended",
  firmly, scoped to new items. Mention the legacy sense in one line, and say that existing items keep
  working.
- **Rollout state**: document a flag-gated or early-access feature as available. Never mention its
  flag, gating, beta, or limited availability. This covers reference tables too: leave out an error
  code or an error row that only the gate returns (such as a `*_not_enabled` code), and any sentence
  that compares apps by rollout ("the same for all apps", "wait until X is on for your app").
- **Betas**: whether the docs describe a beta (an SDK pre-release, a beta feature) is decided per
  case. Some get a tip, some stay out of the docs. When the task doesn't say, ask. When the beta is
  documented in an SDK rollout, follow the beta rule in the `context-mill` skill's rollout mode.
- **Account roles**: a task article assumes the reader has the role the task needs. No role
  prerequisites, role tables, or "only admins can" sentences. The article about roles owns their
  definitions.
- **Integrations**: present a third-party tool by what only it does (external channels, its own
  reports). Don't suggest it for what Adapty already does (in-app targeting, paywall A/B tests,
  subscription analytics).
- **Version scope**: mention SDK version support only where versions behave differently, and then name the minimum version that has the behavior. Give a range only when a later version drops the behavior.
- **Version markers**:
  - When every SDK with that version number behaves the same way, write "On SDK 4.6 and later, apps …", with no platform name: "On iOS SDK 4.6" reads as the OS version. When the SDKs behave differently, give each platform its own sentence or tab, with the platform in the subject ("On SDK 4.6 and later, iOS apps …").
  - When the sentence says what a flow shows on the device, the flow is the subject, and the version goes with the app: "In apps on SDK 4.4 or later, the flow shows every shadow of an element." The same holds for a paywall or an onboarding from the builder. A version marker holds while the version is out on some platforms only: the sentence stays true, and it needs no platform list or release state.
  - Leave the version out where a tab or the guide already sets it.
  - Describe an older version's behavior in the past tense ("Before SDK 4.6, your app passed …"). The present tense reads as current behavior.
- **Scope**: edit release notes and What's new only as their own task. A `whats-new.mdx` hunk in a feature or SDK-release branch is a finding: remove it from the branch, even when an earlier release's PR added one. Code samples are the
  developers' call: never add, drop, or merge them on the writer's authority.
