# Product terms

**Applies when:** always.
Current names win; a date marks when a term changed, where known. Check the frontend for UI labels.

- **Flows**: the entity. The tool is the **Flow & Paywall Builder** (capital B, ampersand): the full
  name on first mention and wherever it doesn't hurt readability; later mentions can say "the
  builder" or "the flow builder". In text that covers both builder generations, "our builder". Never
  "flow" for a sequence of steps.
- **Old Paywall Builder**: the deprecated builder. Keep "old Paywall Builder" wherever it's used; don't
  change it to "legacy builder". For its paywalls: "paywalls from the old Paywall Builder" or "legacy
  builder paywall", never "legacy Paywall Builder paywall".
- **Custom paywall** (2026-09-30): a paywall the app renders itself from SDK product data; remote
  config is optional. Not "headless". "Manually implemented paywall" in intros where remote config
  isn't the subject. Keep "custom paywall" where it already exists.
- Flows come before paywalls in every enumeration.
- A placement **serves** one content type (a flow, a paywall, or an onboarding); it doesn't include,
  contain, or have it. Each type has its own remote config. "Paywall" has three senses (the SDK
  paywall object, a paywall from the old Paywall Builder, a paywall screen in a flow): name the one
  you mean.
- **Purchases**: a flow displays products and triggers a purchase, a button or a **Purchase** action
  starts it, and the store completes it. Nothing in a flow buys, sells, or purchases, and nothing
  sells "on" or "from" a screen.
- **Access levels**, never "entitlements".
- **Profiles**, not "user accounts" or "users", where anonymous profiles count.
- **Field** only for something on screen; SDK and API members are **properties** or **parameters**.
- **Requirements** for the format of an input (an ID, a name, a code). An input that meets them is
  **valid**; one that doesn't is **invalid**. Not "rule": rules are an entity (Apple Ads automation
  rules), and "breaks the rule" reads as one of them.
- **Google Analytics** and **Firebase**; never "GA4" or "Firebase Analytics".
- **Products panel**: "the products you added to the screen", never "products on the screen".
- **Add element** panel: "Open the **Add element** panel." (no route; it has several entry points).
- 12-month commitment: **upfront plan** and **commitment plan**, never "monthly plan".
- Adapty Mail terms that shadow core Adapty terms get a qualifier: Adapty Mail's **Profiles** vs
  Adapty profiles; Adapty Mail flows vs flows.
- SDK versions: no "current", "legacy", "deprecated", "new", or "modern" labels; name the version.
- **Version markers**:
  - When every SDK with that version number behaves the same way, write "On SDK 4.6 and later, apps …", with no platform name: "On iOS SDK 4.6" reads as the OS version. When the SDKs behave differently, give each platform its own sentence or tab, with the platform in the subject ("On SDK 4.6 and later, iOS apps …").
  - When the sentence says what a flow shows on the device, the flow is the subject, and the version goes with the app: "In apps on SDK 4.4 or later, the flow shows every shadow of an element." The same holds for a paywall or an onboarding from the builder. The marker holds while the version is out on some platforms only: the sentence stays true, and it needs no platform list or release state.
  - Leave the version out where a tab or the guide already sets it.
  - Describe an older version's behavior in the past tense ("Before SDK 4.6, your app passed …"). The present tense reads as current behavior.
