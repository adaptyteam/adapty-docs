---
rollout: stripe-payment-sheet
status: in-progress
zones: [sdk-flows-display, web-payments]
unattended: false
---

## What changes

A guide for selling Stripe subscriptions from a flow, one per platform (`<platform>-stripe-payment-sheet`). The app passes Stripe prices to the flow as custom tags. A **Custom Action** button makes the app ask its backend for a Stripe Subscription, with `customer_user_id` and `variation_id` in the metadata. The app then opens Stripe's PaymentSheet over the flow. Stripe's webhook grants the access level, and the app polls `getProfile` until the access level is active. No SDK change is involved: this is a docs-only pattern on top of the flows API and Stripe's mobile SDKs.

## Canon — decisions made on the first platform

- One article per platform, in the platform sidebar under Flows & paywalls, right after "Implement web paywalls", labeled "Accept Stripe payments".
- Ports keep the iOS text word for word. They change only where the platform differs: store policy, the flows API, the Stripe SDK, presentation, and URL handling. The Node.js backend (`/prices`, `/subscriptions`) is shared verbatim, apart from the casing of the SDK call in one comment.
- The callout states what an in-app Stripe payment is for: physical goods and services that users consume outside the app. Decided 2026-11-30: the callout doesn't point to web paywalls for digital content. Steering users to an outside checkout is allowed only in some regions, which differ between the two stores, so the callout makes no such claim. The iOS article still has the sentence; it predates the decision.
- Google Play's [Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738) forbids Play billing for physical goods and services. So "Add Stripe as another way to pay for App Store products" has no Android equivalent. It is dropped on Android, and React Native and Flutter mark it iOS only. Whether a shared flow should differ per platform is a general flows-and-products question, left out of these guides (decided 2026-11-30).
- Each port verifies PaymentSheet stacking over the flow from source, keeps the double-tap and close-while-paying guards, and polls for access with the iOS 20 × 3 s loop.
- Every port is checked against the published SDK, not a local clone. Android compiles, Flutter passes `flutter analyze`, and React Native passes `tsc --strict`. None of the ports was run on a device as of 2026-11-30.

## Platform state
| platform | code branch | code | docs | articles written | docs commit | docs PR |
|---|---|---|---|---|---|---|
| ios | — | shipped (SDK 4.0.0+, no SDK change) | shipped | ios-stripe-payment-sheet | af8473121 | #878 |
| android | — | shipped (SDK 4.0.0+; compiled against 4.0.0, 4.4.2, 4.5.0) | in progress | android-stripe-payment-sheet | — | — |
| react-native | — | shipped (SDK 4.0.0+; type-checked against 4.0.0 and 4.4.1) | in progress | react-native-stripe-payment-sheet | — | — |
| flutter | — | shipped (SDK 4.0.0+; analyzed against 4.4.1) | in progress | flutter-stripe-payment-sheet | — | — |
| unity | — | not started | — | — | — | — |
| kmp | — | not started | — | — | — | — |
| capacitor | — | not started | — | — | — | — |

## Open questions for the SDK team

- Not runtime-tested on any port (2026-11-30). PaymentSheet stacking over the flow is established from source only:
  - **Flutter and React Native on iOS:** the bridge presents the flow from the key window's top view controller (AdaptySDK-iOS 4.4.1 `Sources.AdaptyUI/Crossplatform/Plugin.swift`). flutter_stripe 15.0.0 and stripe-react-native 0.85.1 present the sheet from the top-most presented view controller (`StripeSdkImpl.swift` `findViewControllerPresenter`).
  - **Android, on every platform:** PaymentSheet is its own `Activity`.
  - **Still to test on a device:** the iOS return URL, and the flow's `showDialog` right after a failed payment on Android.
