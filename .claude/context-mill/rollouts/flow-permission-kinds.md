---
rollout: flow-permission-kinds
status: in-progress
zones: [sdk-flows-display, flow-logic]
unattended: false
---

## What changes

The Flow & Paywall Builder's **Request permission** action asks for any permission the Adapty SDK knows (21 kinds: push, tracking, location, camera, microphone, photos, contacts, health and others), not only push notifications. It has three outcome sections, **When allowed**, **When denied** and **After response**; the app's answer and the status it passes as the detail string pick one. The flow sends one request at a time and reports `flow_permission_requested` / `flow_permission_answered` / `flow_permission_unanswered` to the app's flow analytics callback; `outcome` of the answered event is the user's answer category (`granted`, `limited`, `provisional`, `denied`, `restricted`, `permanently_denied`, `unsupported`, `other`, `no_status`), not the section that ran (decision of 2026-11-25). No SDK API changed: the handlers already received a permission value and returned an optional detail string, so every platform that had the v1 guide gets the new contract at once.

## Canon — decisions made on the first platform

- All seven guides change in one pass, because nothing is platform-gated: the change ships in the flow, and an app built for v1 keeps working: a not-granted answer without `denied`, `restricted` or `permanently_denied` runs **After response** (`flow-permissions#after-response-as-a-fallback`, review of 2026-11-28).
- Handler samples cover three kinds in `## Code for each permission`: push notifications, camera, and location while using the app. The handler calls only the functions it has a case for (review of 2026-11-28; it replaced the 21-kind dispatcher). An answer carries a status string, except when the user made no choice: then the app passes no argument, and the flow runs **After response** (`FlowPermissionStrings`).
- The `Info.plist` crash is a `:::warning` at the top of `## Implement the handler` on the six guides that run on iOS. Android gets the same rule as prose, without the crash.
- Platform-independent text lives in three reusables: `FlowPermissionAnswers` (routing and statuses), `FlowPermissionDeclarations` (the summary table of every kind; rendered in the five cross-platform guides and in `flow-permissions`) and `FlowPermissionEvents` (the analytics events, in the test section). iOS and Android carry one-platform tables inline, with first-column links to `flow-permissions#<value>`. No reusable links to `flow-permissions`, because the reference renders all three.
- Per-kind detail (dialog, declarations, OS versions, native result → answer → section → outcome, limitations) lives in two platform references, `ios-system-permissions` (**System permissions on iOS**) and `android-system-permissions` (**System permissions on Android**), in the SDK sidebars (review of 2026-11-28). Their H3 ids equal the wire values. `flow-permissions` (**Request permissions in a flow**, `flow-logic`) keeps the platform-independent part: the table of permissions you can request, the screen setup, and the result sections.
- The five cross-platform guides gain `## Request each permission` (KMP: `## If your app uses moko-permissions`): one table of what the usual permission library requests per kind, and its status mapping to the flow's strings.
- The analytics events are documented once, in `FlowPermissionEvents`; the seven guides only point to it. The builder's warning about a screen whose only way off is the request lives in `onboarding-actions#request-permission`, not in the guides.
- The guides keep their v1 outline and gain `## Declare the permissions` before the registration section, and, on the five cross-platform guides, `## Request each permission` before it.
- Every guide has `## Code for each permission` after `## Implement the handler`: one H3 for each of the three kinds, with the reference's id, a `See [System permissions](<platform>-system-permissions#<id>)` pointer and one self-contained block. To request another kind, the reader writes its function in the pattern that fits the platform API (review of 2026-11-28).

## Platform state
| platform | code branch | code | docs | articles written | docs commit | docs PR |
|---|---|---|---|---|---|---|
| ios | — | no SDK change (4.0.0+) | written | ios-handle-permissions, handle-paywall-actions | d175086b7 + 97b790005 + e299dbe23 + fb1b40d13 + 562270115 + e8a11c8c6 + 7827758be + 3fbae1674 + 4ebf777a2 + a45ccc973 + 6a2c1fca7 + 19b7fa625, plus the review-fix commit | #915 |
| android | — | no SDK change (4.0.0+) | written | android-handle-permissions, android-handle-paywall-actions, android-handling-events | d175086b7 + 97b790005 + e299dbe23 + fb1b40d13 + 562270115 + e8a11c8c6 + 7827758be + 3fbae1674 + 4ebf777a2 + a45ccc973 + 6a2c1fca7 + 19b7fa625, plus the review-fix commit | #915 |
| react-native | — | no SDK change (4.0.0+) | written | react-native-handle-permissions, react-native-handle-paywall-actions, react-native-handling-events-1 | d175086b7 + 97b790005 + e299dbe23 + fb1b40d13 + 562270115 + e8a11c8c6 + 7827758be + 3fbae1674 + 4ebf777a2 + a45ccc973 + 6a2c1fca7 + 19b7fa625, plus the review-fix commit | #915 |
| flutter | — | no SDK change (4.0.0+) | written | flutter-handle-permissions, flutter-handle-paywall-actions, flutter-handling-events | d175086b7 + 97b790005 + e299dbe23 + fb1b40d13 + 562270115 + e8a11c8c6 + 7827758be + 3fbae1674 + 4ebf777a2 + a45ccc973 + 6a2c1fca7 + 19b7fa625, plus the review-fix commit | #915 |
| unity | — | no SDK change (4.1.0+; Android fixes in 4.3.0-beta.1) | written | unity-handle-permissions, unity-handle-paywall-actions, unity-handling-events | d175086b7 + 97b790005 + e299dbe23 + fb1b40d13 + 562270115 + e8a11c8c6 + 7827758be + 3fbae1674 + 4ebf777a2 + a45ccc973 + 6a2c1fca7 + 19b7fa625, plus the review-fix commit | #915 |
| kmp | — | no SDK change (4.1.0+) | written | kmp-handle-permissions, kmp-handle-paywall-actions | d175086b7 + 97b790005 + e299dbe23 + fb1b40d13 + 562270115 + e8a11c8c6 + 7827758be + 3fbae1674 + 4ebf777a2 + a45ccc973 + 6a2c1fca7 + 19b7fa625, plus the review-fix commit | #915 |
| capacitor | — | no SDK change (4.1.0+) | written | capacitor-handle-permissions, capacitor-handle-paywall-actions, capacitor-handling-events | d175086b7 + 97b790005 + e299dbe23 + fb1b40d13 + 562270115 + e8a11c8c6 + 7827758be + 3fbae1674 + 4ebf777a2 + a45ccc973 + 6a2c1fca7 + 19b7fa625, plus the review-fix commit | #915 |

## Open questions for the SDK team

- iOS SDK (2026-11-30): the SDK keeps one pending-result slot. After the 60 s lock, a new permission request takes the slot, and a late result of the earlier request is delivered to the new one. Do the wrappers on iOS share it? The docs only say to pass a result for every request within 60 seconds.
- Unity passes the permission as a plain `string` with no constants, unlike Flutter and KMP (`AdaptyUIPermission` constants) and React Native / Capacitor (`AdaptyPermission` literal union). The Unity guide compares strings. Is a constants class planned?
- No SDK defines constants for the statuses (`granted`, `denied`, `restricted`, `permanently_denied`, `limited`, `provisional`, `unsupported`). The guides spell the strings out; a typo silently routes a refusal to **After response**.
- Not verified: whether `FlowPermissionResponse` is exported from React Native 4.0.0 and Capacitor 4.1.0, the minimum versions the guides state. The samples import it; the current tags export it.
- Unity: no stable 4.3.0 exists; the latest stable release is 4.1.2, and the Android fixes ship in `4.3.0-beta.1` (Unity 6). The guide now states these facts instead of "4.3.0 or later on Android". When will 4.3.0 ship, and should the guide then require it on Android?
- Unity: on Android, 4.1.0–4.1.2 with GameActivity deliver no event to C# (`CHANGELOG.md` of `4.3.0-beta.1`, Fixed). The guide now says so. Is a 4.1.x patch planned for Unity 2022.3 apps?
- Unity: the Android code now uses its own Java `.androidlib` plugin with AndroidX ActivityResult instead of `PermissionCallbacks` (2026-11-27). It isn't built with minification yet: confirm that release builds keep the plugin classes.
- Unity and KMP: the SDK code comments and the KMP migration guide say a pending request "resolves as denied when the flow tears down"; the native bridges flush pending requests only when the event handler is registered again (AdaptySDK-iOS `Sources.AdaptyPlugin/Events/EventHandler.swift`; AdaptySDK-Android `crossplatform/.../ui/FlowUiManager.kt`). Fix the comments, or make the bridge answer at teardown?
- Unity and KMP stable releases pin AdaptySDK-iOS 4.1.3 exactly. Is a 4.3 stable release with a newer native pin planned?
- Builder setup line (2026-11-27): the builder prints the full declarations row with its qualifiers, from the same data as `FlowPermissionDeclarations`, once the frontend change ships. The two must stay equal.
- Dashboard follow-up: until this docs PR ships, the builder links the setup guides for `push` only. Links for the other kinds are added after the docs release.
- Pre-permission screens (review of 2026-11-28): on iOS, the button with the request is the only way off the screen, as Apple's guidelines ask; on Android, a **Skip** button runs **Navigate Next** and shows on Android only (`flow-permissions#add-the-request-to-a-screen`).
- Not verified on a device: whether Unity `PermissionCallbacks` and moko-permissions results reach the app while the wrapper's flow activity covers the app's activity, and whether Unity keeps running coroutines on iOS while a flow is presented.
- Unverified claims kept out of the docs on 2026-11-26 are listed in the `sdk-flows-display` brief, `Gaps and misses`, "Permission kinds: verified facts and open items".
- Android refusal rule: the reference treats "no rationale before a repeated request" as `permanently_denied`, which also catches a dialog dismissed on the previous request. Is that acceptable, or should the flow script get a separate status for "dismissed"?
- Capacitor on Android: a dialog closed without a choice returns `denied`, so the Capacitor mapping sends it to **When denied** with `permanently_denied`. Accept, or document native code to tell them apart?
- Media library: Apple defines `MPMediaLibraryAuthorizationStatus.restricted` as "may access some of the content". The reference keeps `restricted` (decision of 2026-11-27); revisit if a device shows partial access.
- HomeKit: the reference no longer maps the `.restricted` flag to `restricted`; a device check of which flags iOS sets after a refusal would settle it.
- The iOS SDK doc comment for `.music` names `SKCloudServiceController`, deprecated in iOS 18 (`Sources.UIBuilder/UIBuilder/Public/AdaptyUIBuilder+Permissions.swift`). Update it to MusicKit?
- Not verified on a device (from the per-kind code, 2026-11-27): Unity coroutines on iOS under a presented flow; Android permission results while the wrapper's flow activity covers the app's activity; the iOS `location_always` "no alert within 2 seconds" heuristic; the iOS 17 calendar upgrade prompt from write-only to full access.
- Resolved 2026-12-01: `onboarding-actions` shows `flow-request-permission-action.webp`, with the **Permission** dropdown and the three result sections. The old `request-permission-action.webp` stays only for pages that still reference it.

## Release checklist

- Create the analytics table for the permission events on production before the backend that writes to it is deployed.
- Once the flow script sends permission events, don't roll the backend back to a version that doesn't know them: its event consumer stalls on the unknown events.
- After the docs ship, the builder adds setup-guide links for every kind, not only `push` (dashboard follow-up).

