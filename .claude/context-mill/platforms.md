# Platforms

Per-platform facts for the seven SDK platforms — ground-truth source, current version state, local
quirks, and the release-branch scope rule. Ids match `PLATFORMS` in
`scripts/context-mill/roster.mjs`: `ios`, `android`, `react-native`, `flutter`, `unity`, `kmp`,
`capacitor`. Source ids referenced below (`ios-sdk`, `jscore`, …) are defined in `sources.md`.

**Release-branch scope rule (applies to every platform below, stated once):** in a session working on
one platform's release branch, never edit another platform's docs. If work surfaces something that
belongs to a different platform, spin off a separate task instead of touching it in the same pass.

> **The version numbers below go stale fast — re-establish before writing any of them into a doc.**
> Measured drift after five days: on 2026-08-11 React Native's `origin/master` was already at `4.0.2`
> (recorded as `4.0.1`), Flutter's `pubspec.yaml` at `4.0.3` (recorded as `4.0.1`), and Capacitor at
> `4.0.1-beta.1` while this file still called v4 unreleased there. Treat every number here as "roughly
> where the platform was on the date stated", never as a fact to quote. One command re-establishes all
> of them:
>
> ```bash
> for r in iOS Android React-Native Flutter Unity KMP Capacitor; do printf '%s: ' "$r"; git -C ~/Documents/AdaptySDK-$r describe --tags --long origin/master 2>/dev/null || echo '(clone missing)'; done
> ```
>
> What does *not* rot is everything else in this file — which repo is ground truth, where a public API
> is actually declared, the local quirks. Those are why the file exists; the version lines are a
> convenience that has to be re-checked.

Version state established 2026-08-06 from each clone's tags and remote branches — see `sources.md` for
exactly which `git` calls were used per repo (`describe --tags --long` against `default_ref`,
`ls-remote --heads` for in-flight branches). Not from institutional memory or the local clone's
checked-out branch, which can be stale or task-specific.

## ios
source: `ios-sdk`

**Version (2026-12-14):** latest tag `4.6.1`; in flight `origin/release/4.8.0` (tip `b12dbb78`). There is no
4.7 on iOS: the version goes from `4.7.0-SNAPSHOT` straight to `4.8.0`. 4.8 adds virtual currency balances on
the profile, `Adapty.profileUpdates`, `getServerRefundSaverSettings()`, the `AdaptyRefundPreference` struct with
`.grantProrated`, and a flow `startPayload` (not documented: customers can't write flow scripts yet). It also
adds `VC_<CODE>` balance tags in flows (not documented: the builder can't insert them yet). Both decisions are
the docs owner's, 2026-12-14. No migration guide: the struct change is noted in `ios-refund-saver`.

**Version (2026-12-02):** latest release `4.6.0` (GitHub releases, published 2026-12-02); `origin/release/4.6.0`
is the release branch. The paragraph below is the 2026-08 state, kept for its 4.1 notes.

**Version (2026-08):** GA v4, tag `4.0.2` (established: `git describe --tags --long origin/master` →
`4.0.2-1-g706d185b`, i.e. `origin/master` is 1 commit past the `4.0.2` tag). **In flight:** 4.1 —
`origin/release/4.1.0` exists on the remote (confirmed via `git ls-remote --heads origin`). Per prior
session notes this line is attribution opt-in + API renames + promoted purchases return, tracked as
`migration-to-ios-sdk-41`; not independently re-derived from the 4.1 branch's diff in this pass, so
treat the scope as carried-over context, not freshly confirmed.

**Quirks:**
- SPM-only installation from v4 — CocoaPods support was dropped (commit `bbd8aeb0`, "chore: drop
  CocoaPods support"); no `.podspec` remains in the repo. Confirmed directly against the repo.
- Has a Kids Mode mechanism (confirmed: `KidsMode` references in `Sources/Adapty+Activate.swift` and
  `Sources/Envoriment/Environment.Device.idfa.swift`) — contrast with Capacitor, which has none.

## android
source: `android-sdk`

**Version (2026-12-16):** latest release `4.6.0` (2026-12-03). Android 4.8.0 is not on the public repo yet;
the docs were drafted from its unreleased release branch, which adds `AdaptyProfile.virtualCurrencies`
(`ImmutableMap<String, AdaptyVirtualCurrencyBalance>`, `available: Long`, empty when the profile carries
no balances), the flow `startPayload` and `VC_<CODE>` flow tags (both not documented, same decision as
iOS). Android has no Refund Saver SDK methods, so no Refund Saver page. Verify the API names against the
public repo once 4.8.0 is published.

**Version (2026-08):** GA v4, tag `4.0.1` (established: `git describe --tags --long origin/master` →
`4.0.1-0-g30ef638`, i.e. `origin/master` tip *is* the `4.0.1` tag). **In flight:** nothing — no
`release/4.1.*` branch, and no branch matching `4.1` or `attribution` exists on the remote as of
2026-08-06 (checked with `git ls-remote --heads origin`). Android is behind iOS in starting the 4.1
line.

**Quirks:**
- Flow & Paywall Builder / flows rework for Android was developed against a separate internal test app
  (per prior session notes, not re-verified this pass). That app is not a source of the public SDK API
  — read `AdaptySDK-Android` for any API claim.
- No other Android-specific quirk confirmed in this pass beyond the scope rule above.

**Local clone note:** the checked-out branch (`release/4.0.0`) is 3 commits behind
`origin/release/4.0.0` and carries 1 uncommitted local change that predates this task — don't read
version facts off this working tree, use `origin/master`.

## react-native
source: `rn-sdk` for the wrapper/bridge layer; **`jscore` for the public API** — this is the platform
the mill's `jscore` rule exists for.

**Version (2026-12-16):** latest release `v4.6.0`; in flight `origin/release/4.8.0` (tip `dcbcb30`, pins
`@adapty/core` `4.8.0-dev.24889eb`, native iOS `4.8.0`, but native Android BOM still `4.6.0`). No 4.7. 4.8 adds
`profile.virtualCurrencies`, `getServerRefundSaverSettings()` (iOS only; `null` on Android),
`RefundPreference.GrantProrated` with an open string type, and the flow `startPayload` (not documented, same
decision as iOS). No migration guide. Rollout: `sdk-48-vc-balances-refund-saver`.

**Version (2026-08):** GA v4, tag `v4.0.1` on `origin/master` (established: `git describe --tags --long
origin/master` → `v4.0.1-0-g616c7db`). **In flight:** nothing — no `release/4.1.*` branch found on the
remote.

**Quirks:**
- The public API is defined in `jscore`, not this repo. Confirmed stale pin as of 2026-08-06: this
  repo's `release/4.0.0` branch pins `@adapty/core@4.0.0-beta.1-dev.e467e14ee232001393e8b37ac05fc9d6906a8e4a`
  in `package.json`, while `jscore`'s own `origin/master` is already at GA `v4.0.1` — reading this
  repo's pinned core for a feature question would give an older iteration of the API.
- Installation docs are split into two articles, not one: `sdk-installation-react-native-expo` and
  `sdk-installation-react-native-pure` (confirmed present, and both wired into the `react-native.json`
  sidebar under those exact ids). Both files currently live under `src/content/docs/version-3.0/`, but
  per the filename-based URL rule the folder doesn't matter — don't assume "version-3.0" means legacy
  here.

## flutter
source: `flutter-sdk`

**Version (2026-12-18):** `4.8.0` is tagged (`3c8e41a1`, on `master`), with native iOS `4.8.0` and Android BOM
`4.8.1` (`android/build.gradle`, CHANGELOG "Native dependencies"). Between the docs' tip `71081e22` and the
tag, only docstrings, the changelog and the version numbers changed besides the BOM (`git diff 71081e22 4.8.0`).
The tag's changelog states the `VC_` custom-tag reservation with no platform prefix, so it isn't iOS-only
as the 2026-12-17 paragraph says; still not documented.

**Version (2026-12-17):** latest release `4.6.1`. **In flight:** `4.8.0` on `feat/sdk-4.8` (no
`release/4.8.0` yet; tip `71081e22`), native iOS `4.8.0` and Android BOM `4.8.0` (`android/build.gradle`), so
Android fills `virtualCurrencies` too; the docs cover both platforms. On 2026-12-16 the branch was still on BOM
`4.6.0` (tip `ddb7763`). The release waited for native Android 4.8.1, which fixes a 4.8.0 crash on Android 5–6
(reviewer feedback, 2026-12-17). 4.8 adds `profile.virtualCurrencies`,
`getServerRefundSaverSettings()` (iOS only, `null` on Android), `AdaptyRefundPreference.grantProrated`, and
breaks `AdaptyRefundPreference` from an enum into a class. Like iOS, the break is a `:::note` in
`flutter-refund-saver`, not a migration guide (docs owner, 2026-12-16). Not documented, same decisions as iOS: `startPayload` and the
`VC_` tags, including the changelog's breaking note that `VC_` custom tags are now reserved on iOS (docs owner,
2026-12-16: not worth a line).

**Version (2026-12-03):** latest release `4.4.1`. **In flight:** `4.6.0` on `feat/sdk-4.6` (PR #234, base
`dev`), built on the native 4.5.0 bridge; the release moves to the native 4.6.0 SDKs. There is no Flutter
4.5.x: commit `4a03094` bumped `4.5.0-dev.1` to `4.6.0-dev.1`. Its docs mirror the native 4.5 guides
(`migration-to-flutter-sdk-46`). The paragraph below is the 2026-08 state.

**Version:** GA v4, tag `4.0.1` (established: `pubspec.yaml`'s `version:` line on the checked-out
branch reads `4.0.1`, and `git describe --tags --long origin/master` independently confirms
`4.0.1-1-gb8a2d77`). **In flight:** 4.1 — branches `feat/sdk-4.1-update` and
`feat/sdk-4.1-ui-integration` exist on the remote (external attribution API alignment + UI
integration, by branch name; scope not independently confirmed from a diff in this pass).

**Quirks:**
- **Could not confirm "three required observer callbacks."** Inspected
  `lib/src/adaptyui_observer.dart` on `origin/master` (the GA/default_ref state): every method on both
  `AdaptyUIFlowsEventsObserver` and `AdaptyUIOnboardingsEventsObserver` has an empty default body
  (`{}`) — none is currently required to override. This may describe a state on the in-flight 4.1
  branches instead, or may be stale. **Recording as an open question, not a fact** — re-check against
  whichever branch is the actual target of a Flutter rollout task before repeating this claim in docs.
- Branch-naming gap: unlike every other platform, Flutter's `release/*` branches stop at `3.17.2` — v4
  shipped by merging straight to `master`, and 4.1 uses `feat/sdk-4.1-*` instead of `release/4.1.*`.
  See `sources.md`'s `flutter-sdk` entry; `mill:refs` candidates for this platform need a manual check
  against `feat/sdk-4.1-*` on top of the `release/*` pattern.

## unity
source: `unity-sdk`

**Version (2026-12-22):** latest release 4.6.0 (2026-12-14); 4.8.0 is in flight on
`feature/sdk-4.8-update` (tip `19ccad49`, base `dev`, unreleased), on native iOS `4.8.0` and Android SDK `4.8.0`
(AdaptyUI `4.8.1`). No 4.7. 4.8 adds `AdaptyProfile.VirtualCurrencies`, `Adapty.GetServerRefundSaverSettings`
(iOS only; `null` on Android), `AdaptyRefundPreference.GrantProrated`, and the flow `SetStartPayload` (not
documented, same decision as iOS). The one break: `AdaptyRefundPreference` is a sealed class, not an enum.
Rollout: `sdk-48-vc-balances-refund-saver`.

**Version (2026-08):** v3 GA on `origin/main` (reachable tag `3.17.0`, established via `git describe --tags
--long origin/main` → `3.17.0-1-geef2c09`). v4 is **beta only** — tag `4.0.0-beta.1` exists on
`origin/release/4.0.0`, not yet merged to `main`.

**Quirks:**
- `default_ref` is `origin/main`, not `master` — do not assume `master` for this repo (confirmed via
  `symbolic-ref`; see `sources.md`).
- SPM-only iOS packaging (a quirk carried over from prior session notes for the v4 line) — **could not
  confirm independently in this pass**: found no `Podfile`/`.podspec` for Unity's own iOS integration,
  but also no `Package.swift` or other SPM manifest specific to this repo, so there's no positive
  evidence either way from this repo alone (Unity's native plugin distribution may not go through a
  package manager the way RN/Capacitor's does). Recording as unconfirmed rather than asserting it.

## kmp
source: `kmp-sdk`

**Version (2026-12-23):** latest release 4.6.0 (2026-12-15); 4.8.0 is in flight on `release/4.8.0` (AdaptySDK-KMP
#74, tip `f33b509`, base `main`, unreleased), on native iOS `4.8.0` and Android BOM `4.8.1`. No 4.7. 4.8 adds
`AdaptyProfile.virtualCurrencies`, `Adapty.getServerRefundSaverSettings` (iOS only),
`AdaptyRefundPreference.GRANT_PRORATED`, and `startPayload` on `createFlowView`, `createNativeFlowView` and
`AdaptyUIFlowPlatformView` (documented in `kmp-flow-start-screen`). On Android the three Refund Saver methods
return an error with `AdaptyErrorCode.DEVELOPER_ERROR`; the other wrappers complete quietly there.
The one compile break is in Swift: Kotlin default values don't reach Swift, so `createFlowView` and
`createNativeFlowView` calls fail without `startPayload` (type-checked against the 4.8.0 iOS framework, 2026-12-23).
In Kotlin, `AdaptyIosRefundPreference` still compiles, with a deprecation warning. Every new parameter on those two
methods breaks Swift callers the same way: update the Swift example in `kmp-present-paywalls` each time.
Rollout: `sdk-48-vc-balances-refund-saver`.

**Version (2026-08):** v3 GA on `origin/main` (reachable tag `3.17.0`). v4 is **beta only** — tag
`4.0.1-beta.1` (dated 2026-08-05) on `origin/release/4.0.0`, 8 commits ahead of the local clone's
checked-out branch.

**Quirks:**
- `default_ref` is `origin/main`, not `master` — same caveat as `unity`, confirmed via `symbolic-ref`.
- Branch naming is mixed by era: `rel_v*` for everything pre-4.0 (`rel_v3.16.2`, `rel_v3.17.0`, …),
  `release/*` from the 4.x line on (`release/4.0.0`). `sources.md`'s `ref_pattern` for `kmp-sdk` lists
  both.
- No restore-behavior change expected for KMP's v4 line, per prior session notes — not independently
  re-verified against a diff in this pass; carried over as context, not a fresh finding.

## capacitor
source: `capacitor-sdk` for the wrapper/bridge layer; **`jscore` for the public API**, same rule as
`react-native`.

**Version (2026-12-17):** latest release `v4.7.0` (pins `@adapty/core` `4.6.0`); in flight `origin/release/4.8.0`
(tip `42b3de82`, unreleased; pins `@adapty/core` `4.8.0`, native iOS `4.8.0` via SPM, Android BOM `4.8.1`).
4.8 adds the same public API as React Native 4.8, because both come from `jscore`: `profile.virtualCurrencies`,
`getServerRefundSaverSettings()` (iOS only; `null` on Android), and `RefundPreference.GrantProrated` with an open
string type. Arguments are options objects (`updateRefundPreference({ refundPreference })`), and `addListener`
returns a promise of a handle and passes `{ profile }`. The native iOS bridge sends events with
`retainUntilConsumed: true`; Android doesn't retain them. No migration guide. Rollout:
`sdk-48-vc-balances-refund-saver`.

**Version (2026-08):** v3 GA (tag `v3.17.1`) on `origin/master`. v4 is **unreleased** — no v4 tag exists in this
repo at all (checked the full tag list, not just the recent ones). In flight on `origin/release/4.0.0`
and a newer `origin/release/4.0.1-beta.1`.

**Quirks:**
- The public API is defined in `jscore`, not this repo — same caveat as `react-native`. The
  checked-out `release/4.0.0` branch pins `@adapty/core@4.0.0-beta.1`; check `jscore`'s current state
  before writing docs against that pin, since v4 hasn't shipped here yet and the pin may move again.
- **Kids Mode: this entry used to say "no mechanism". That was wrong — corrected 2026-08-11.** The
  original check grepped this clone's *working tree* (`release/4.0.0`) for `kidsMode`/`KidsMode`/
  `kids_mode` and found nothing, which was true of that ref and false of the SDK. On `origin/master`
  the mechanism exists: `package.json` declares a `adapty-kids-mode` bin. Two lessons, both of which
  this entry is now the standing example of: the spelling was **hyphenated**, so the camel/snake grep
  could not have found it; and a local clone sits on whatever branch someone left it on, so an absence
  established against the working tree says nothing about the SDK. Grep `origin/master` — or better,
  `git show <ref>:<path>` — and vary the casing before concluding a mechanism does not exist.
  (`jscore` genuinely has zero `kids` hits; the mechanism lives in the wrapper repo, which is why the
  jscore half of the original check was a red herring rather than an error.)
- SPM-only iOS packaging — confirmed directly: `Package.swift` present under the repo root, no
  `Podfile` or `.podspec` anywhere in `ios/`.
