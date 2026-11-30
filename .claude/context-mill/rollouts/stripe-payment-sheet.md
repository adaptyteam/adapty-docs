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
- Every port is checked against the published SDK, not a local clone. Android compiles, Flutter passes `flutter analyze`, and React Native passes `tsc --strict`.
- **Device-tested 2026-11-30, before merge:** an Android 15 emulator and the iOS 26.0 simulator, with the guide's own Node backend and Stripe test mode. Each test app ran its article's code with only the placeholders filled. Six cases ran on every target: prices from custom tags, a payment with 4242, a declined card, the app's error display over the flow (via the backend 409), canceling PaymentSheet, and close while paying. Native Android added rotation. Results:
  - **Android, Views and Compose:** passed.
  - **React Native, modal and component tabs:** passed on both OSes.
  - **Flutter:** passed only after a rewrite (next bullet).
- **Flutter embeds the flow** (decided 2026-11-30): `AdaptyUIFlowPlatformView` in a Flutter route, on both OSes, instead of `view.present()`. On Android, `present()` runs the flow in a separate `AdaptyUiActivity`, and flutter_stripe's PaymentSheet result is held until that activity closes, which trapped the user. The embedded version shows errors in a Flutter `AlertDialog`, because `view.showDialog` fails for embedded flows. It wraps the flow in `SafeArea`, because the embedded flow draws edge to edge on Android.
- **The guides don't promise that a card decline reaches the app.** PaymentSheet handles declines inside the sheet on every platform.

## Platform state
| platform | code branch | code | docs | articles written | docs commit | docs PR |
|---|---|---|---|---|---|---|
| ios | — | shipped (SDK 4.0.0+, no SDK change) | shipped | ios-stripe-payment-sheet | af8473121 | #878 |
| android | — | shipped (SDK 4.0.0+; compiled against 4.0.0, 4.4.2, 4.5.0; device-tested 4.5.0) | in progress | android-stripe-payment-sheet | — | — |
| react-native | — | shipped (SDK 4.0.0+; type-checked against 4.0.0 and 4.4.1; device-tested 4.4.1 on both OSes) | in progress | react-native-stripe-payment-sheet | — | — |
| flutter | — | shipped (SDK 4.0.0+; analyzed against 4.4.1; device-tested 4.4.1 with flutter_stripe 14.2.0) | in progress | flutter-stripe-payment-sheet | — | — |
| unity | — | not started | — | — | — | — |
| kmp | — | not started | — | — | — | — |
| capacitor | — | not started | — | — | — | — |

## Open questions for the SDK team

- Device-tested 2026-11-30; see the canon above. Still untested on any port: the iOS return URL (test cards never redirect), and flutter_stripe 15.0.0 at runtime (tested with 14.2.0, because 15.0.0 needs Flutter 3.47).
- Should Flutter's `view.present()` on Android keep the host activity running, as React Native's does from 4.3.0? Today any library that delivers an activity result to the host activity, such as PaymentSheet, waits until the flow closes.
- Should system back close an idle flow on native Android? In 4.5.0, the default listener consumes it.
