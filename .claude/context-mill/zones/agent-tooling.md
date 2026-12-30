---
zone: agent-tooling
sources: [adapty-cli, analytics-export-api-spec, capacitor-sdk, developer-api-spec, jscore, kmp-sdk, sdk-integration-skill, server-side-api-spec]
reviewed_shape:
reviewed_at:
---

## What this is

Adapty's tooling for coding agents and AI-assisted development: the SDK integration skill and its per-platform variants, the step-by-step "integrate with AI" guides (adapty-cursor and its platform variants) that walk an AI coding tool through SDK integration stage by stage, the Adapty Developer CLI (a terminal tool an agent can drive to manage apps, products, paywalls, and placements), the Adapty MCP server (the same account access for any MCP client, chat apps included), and guides for pointing an AI agent at the Export Analytics API or at webhook payloads. It's about how a developer's AI coding tool — Cursor, Claude, ChatGPT, or similar — integrates Adapty into an app or automates routine backend/dashboard tasks. It is explicitly not about any AI feature inside the Adapty product itself. Readers are developers setting up an AI-assisted workflow, most often during initial SDK integration or when scripting dashboard changes from the terminal.

## Surfaces

<!-- mill:auto:dashboard -->
Dashboard pages this zone's articles cover, from the dashboard map in `src/data/dashboard-map/`. Script-owned: `npm run mill` rewrites this block. To look up a label, run `npm run map:find -- <label>`.

| Page | Status | Read docs opens | Articles here | Also documented in | Shots |
|---|---|---|---|---|---|
| App settings > General | released | `general` | adapty-cursor, adapty-cursor-android, adapty-cursor-capacitor, adapty-cursor-flutter (+4) | ab-tests, ads-manager, analytics, app-and-account-settings (+12) | 11 |
| App settings > Google Play | released | `android-settings` | adapty-cursor-android, adapty-cursor-capacitor, adapty-cursor-flutter, adapty-cursor-kmp (+3) | app-and-account-settings, getting-started, google-platform, integrations (+1) | 4 |
| App settings > App Store | released | `ios-settings` | adapty-cursor, adapty-cursor-capacitor, adapty-cursor-flutter, adapty-cursor-kmp (+2) | app-and-account-settings, apple-platform, getting-started, integrations (+4) | 10 |
| Flows & Paywalls > Flow & Paywall builder | released | `adapty-flow-builder` | flow-generator-skill, migrate-placements-skill | ab-tests, flow-logic, getting-started | 11 |
| AI Growth Advisor | released | `autopilot` | manage-adapty-with-ai | ai-advisory, getting-started | 3 |
| Flow & Paywall Builder > Save and publish | builder | — | flow-generator-skill | flow-design, flow-logic | 0 |
| Integrations > Webhook | released | `webhook` | handle-webhooks-with-ai | integrations | 4 |
| Products > Virtual currency | released | `virtual-currencies` | developer-cli-virtual-currencies | products-and-offers, sdk-users-access | 1 |
| Refund Saver | released | `refund-saver` | refund-saver-skill | apple-platform, sdk-users-access | 2 |
| Retention Messaging > Messages | released | `retention-messaging` | developer-cli-retention-messaging | retention-messaging | 7 |

The dashboard links into this zone's articles 3 times.
<!-- /mill:auto -->

## Sources of truth

Unusual for this corpus: half of what this zone asserts is owned by two Adapty repos that
`sources.md` does not list, and a further slice is owned by nobody we can commit to.

- **The CLI — `adapty-cli` (`https://github.com/adaptyteam/adapty-cli`), `origin/main`. Not in
  `sources.md`.** Command surface is one oclif command per file under `src/commands/<topic>/<verb>.ts`.
  Updated 2026-12-22: most files under `src/commands/` (169 of 262) only re-export the implementation in
  `src/cli/commands/`; flags are there, table output is in `src/cli/views/`.
  The topic list is the `oclif.topics` block in `package.json`. There is **no committed manifest** —
  `prepack` runs `oclif manifest && oclif readme` and `postpack` deletes `oclif.manifest.json` — so the
  flag definitions in the TypeScript are the only checked-in truth, and both the repo's `README.md` and
  `skills/adapty-cli/references/cli-commands.md` are restatements of it that can drift. Auth flow is
  `src/commands/auth/login.ts`: OAuth device grant, `POST /auth/device` then poll `POST /auth/token`
  with `client_id: adapty-cli`, handling `authorization_pending` / `slow_down` / `expired_token`.
  Config is `src/lib/config.ts` — `~/.config/adapty/config.json`, written with mode `0o600`, holding
  `access_token` plus `user`. The npm package is named **`adapty`**, and `origin/main` is `v0.8.3` (checked 2026-09-09 via
  `package.json` in a shallow clone of `main` and `npm view adapty version`, which agree; it was v0.8.2
  on 2026-08-31 and v0.4.0 on 2026-08-17).
- **The CLI's API is the one API in the corpus with no spec we publish.** `src/lib/api-client.ts` sets
  `DEFAULT_API_URL = 'https://api-admin.adapty.io/api/v1/developer'`, and `developer-api-spec`
  (`developer-api.yaml`) is the empty stub its own `sources.md` entry warns about — 14 lines,
  `paths: {}`, not in `config.json`. So a question about what a CLI flag sends or what a returned field
  means resolves only in `src/lib/api-schemas.ts` and the command files. Nothing machine-checked exists
  to diff a `developer-cli-reference` claim against.
- **Three CLI behaviours live in the source and in no article.** `ADAPTY_TOKEN` (checked before the
  config file in `src/lib/auth.ts`, and documented in the repo's own README), `ADAPTY_API_URL`, and the
  config path itself: `auth login`/`auth status` read and write oclif's `this.config.configDir`, not the
  `~/.config/adapty` constant, so `ADAPTY_CONFIG_DIR` or `XDG_CONFIG_HOME` silently relocates the file
  that `developer-cli-authentication` prints as a fixed path. Established by grep over the whole corpus,
  not assumed.
  **Deliberately undocumented, per the CLI team (2026-10-16):** keep the env-var token path out of
  the docs until the CLI has token management.
- **The skill — `adapty-sdk-integration-skill`, `origin/main`. Also not in `sources.md`.** Content is
  `skills/adapty-integration/SKILL.md` plus `references/<platform>.md`. It is not generated from the
  SDKs: it is **pinned to our published docs**, and `scripts/lint-symbols.mjs` says so in its own header
  ("the docs are verified against SDK sources by the docs team's own release process, so 'symbol appears
  in the docs' transitively means 'symbol exists in the SDK'. This lint closes the remaining gap:
  skill <-> docs drift"). It resolves every Adapty-branded symbol in the references against
  `https://adapty.io/docs/` `llms.txt` and `.md` pages. **This makes our docs upstream of the skill**:
  renaming a page or a symbol breaks it, and the thing that tells you is
  `.github/workflows/skill-lints.yml` — a daily cron that files (or comments on) a `skill-drift` issue
  when the docs move with no skill commit involved. To judge a skill instruction stale: check that repo
  for an open `skill-drift` issue and run `node scripts/lint-symbols.mjs` / `node scripts/lint-links.mjs`.
- **Version pins are exactly what that lint does not cover, so they go stale in docs and skill
  together.** `references/kmp.md` pins `io.adapty:adapty-kmp:4.0.0-beta.1`, identical to
  `sdk-installation-kotlin-multiplatform`'s pin, while `kmp-sdk`'s newest tag is `4.0.1-beta.1`. The
  lint checks symbols against docs and never versions against an SDK, so agreement between the skill and
  our install article is not evidence of currency. Re-establish a pin from the platform source per
  `platforms.md`, never from the skill or from a neighbouring article.
- **The `adapty-cursor*` guides are hand-written and pinned to nothing.** Every stage's payload is a
  literal list of `https://adapty.io/docs/<id>.md` URLs, so the only automation touching them is this
  repo's own `scripts/check-links/`, which confirms a URL resolves — not that the stage order, the API
  taught, or the version named is current. One guide pins a pre-release outright:
  `adapty-cursor-capacitor` instructs `npm install @adapty/capacitor@4.0.0-beta.2`, while the skill's own
  `references/capacitor.md` installs unpinned `npm install @adapty/capacitor` — the two families
  disagree about the very hazard the Ticket language table attributes to this platform. Re-derive the
  current pre-release from `capacitor-sdk`/`jscore` before repeating either.
- **For the "with AI" guides the spec YAML is authoritative for host, auth scheme and rate limit — never
  the article.** (`export-analytics-with-ai` no longer drives a spec: since 2026-10-19 it drives the
  `adapty analytics` CLI commands, whose truth is `adapty-cli` — see Gaps and misses.)
  `server-side-api-with-ai` drives `server-side-api-spec`:
  `https://api.adapty.io`, `Authorization: Api-Key {secret}`. **The spec and the article currently
  disagree on the server-side limit** — `server-side-api-with-ai` and `ss-authorization` both say 40,000
  requests per minute per app; the spec's `429` says "600 requests per minute per app and 6000 requests
  per minute globally". Quote the spec, and see Gaps and misses.
- **`handle-webhooks-with-ai` drives no API at all** — no host, no Adapty key; the reader's own endpoint
  receives the `POST` and the shared secret is a string they invent. Its ground truth is the webhook
  payload schema, which the `integrations` brief records as having no registered source: it is
  closed-source backend code, so confirm with the backend team and name what you checked. The delivery contract it restates (10-second ack,
  retries outside 200–404, `profile_event_id` for dedupe) is canonically
  `webhook-event-types-and-fields` and `set-up-webhook-integration`, not this page.
- **A third skill exists beyond the two above** (verified 2026-08-18, `git show origin/main:docs/agent/skills/adapty-cli-setup/SKILL.md` in `adapty-cli`): `adapty-cli-setup` — install + device-code auth for agent sessions (Cowork/cloud). It lives in the `adapty-cli` repo but **ships in the `adaptyteam/apple-ads-cli` plugin marketplace** alongside the `apple-ads` skill (its own closing line says so). That marketplace repo is the URL `developer-cli-cowork` and `developer-cli-ads-manager-skill` tell readers to add, and it is registered nowhere in `sources.md`. Cowork-behavior claims in `developer-cli-cowork` (settings apply at task start, clean machine per task, apex + wildcard both needed, ~15-min code TTL) trace to this skill file plus the PM's screenshots.
- **The MCP server is closed-source; read it live.** Two public surfaces settle its claims (2026-10-30):
  the OAuth metadata at `https://mcp.adapty.io/.well-known/oauth-protected-resource/mcp` and its
  authorization server's metadata, and the tool list a connected client receives. The tools are named
  `<topic>_<command>` after the CLI commands, plus `feedback_send`; segment writes, Apple Ads segments
  and Apple Ads change history have no tool on that date. The plugin entry that adds the server to
  Claude Code, Codex and Copilot CLI is `plugin/.mcp.json` in `adaptyteam/adapty-skills` (PR #203,
  open on that date). Which way each skill takes when both the server and the CLI are present is that
  repo's `## CLI or MCP` section in each `SKILL.md`, never this brief.
- **Delete, archive, and restore follow one confirmation rule (2026-12-08, `adapty-cli`
  `src/cli/input/confirm.ts`).** Each delete and archive command (`flows archive`, `paywalls archive`,
  `placements delete`, `products delete`, `segments delete`, `access-levels delete`, `ab-tests archive`)
  prints its effect and asks `Apply? [y/N]`: another answer is exit 1, Ctrl+C is exit 130, and `--json`, a
  pipe, or no terminal without `--yes` is exit 6 `confirm_required` with no write sent. `flows restore` and
  `paywalls restore` ask nothing and need no `--yes`. The MCP tools of the same names carry the
  destructive mark on all seven delete and archive tools (`ab_tests_archive` too) and the write mark on
  the two restore tools. Re-check the effect lines and the CLI version against the released commands.
- **Say plainly which claims have no source we control.** Context7's coverage, `skills.sh` / `npx skills`,
  `claude plugin marketplace add`, `gh skill install`, `gemini skills install`, Cursor's plan mode, and
  "which chat products can make HTTP calls" are third-party surfaces that can be invalidated with no
  commit anywhere in Adapty. Nothing in this repo or either skill repo verifies them — the link checker
  only proves a URL returns a status. Treat this class of claim as
  reader-reported: correct it when someone reports it, and never assert its freshness in a review.
- **The docs teach one install command, `npx adapty skills install`, and hand every per-agent route to
  the plugin README** (`plugin/README.md#install` in `adaptyteam/adapty-skills`) — the shape of
  Stripe's `stripe agent setup` (2026-10-12). The command is `adapty-cli`'s
  `src/cli/commands/skills/install/`, released in v0.9.3; the per-agent commands it runs live in its
  `lib/agents.ts`, not in this repo. `src/data/agent-tools.json` holds the command once, for
  `InstallToolsModal.astro` and `scripts/llm-skill-note.mjs`. In prose it lives in three places
  (2026-11-10): the `AdaptySkillsInstall.mdx` reusable, which the seven standalone skill articles
  render (flow-generator, flow-audit, migrate-placements, growth-advisor, ab-tests, attribution,
  mail); the `AdaptySdkIntegrationSkill.mdx` reusable; and the coding-agent tab of
  `manage-adapty-with-ai`, which can't render the reusable because the reusable links back to it. The Apple Ads toolset in the
  same JSON is a different plugin (`adaptyteam/apple-ads-cli`) and still lists per-agent commands.

## What we document, what we don't

The delta that matters here is that most of the surface belongs to someone else — a third-party editor
on one side, a non-deterministic agent on the other.

- **We document what to hand the tool and in what order; we never document the tool's own UI.** An
  install command, the plain-language prompt that starts a skill (not a slash command — only some agents map those to skills), and "use plan mode if your tool has one"
  are in scope. A walkthrough of Cursor's settings, an editor screenshot, or an MCP config file is not —
  it belongs to someone else's release schedule, and per `scope.md` the reader can see it anyway.
  Confirmed as current practice: `adapty-cursor` mentions plan mode in a single clause and delegates
  Context7 setup to `npx ctx7 setup` plus the upstream repo rather than walking it, and the skill pages
  are a one-screen wrapper (`AdaptySdkIntegrationSkill.mdx`) that hands off immediately. Corollary: we
  don't maintain a survey of which tools support skills — the reusable's "Supported tools" line plus
  `agent-tools.json` is the whole commitment, and extending it is a product decision.
  **One sanctioned exception (product decision, 2026-08-18): `developer-cli-cowork`** walks Claude's own
  settings with PM-supplied screenshots. The carve-out is narrow and shouldn't be generalized: it covers
  settings that are hard prerequisites the CLI cannot work without (the sandbox's domain allowlist, the
  plugin marketplace), in one article, for one tool, with the product team supplying the screenshots.
  "Cursor changed its settings page" still doesn't create doc work anywhere else in the zone — and when
  Anthropic changes Claude's UI, this one article is the whole blast radius (see Ripple rules).
  **A second sanctioned exception (product decision, 2026-10-30, split 2026-11-10):** claude.ai has
  no install command to hand over, so two articles walk its settings. `manage-adapty-with-ai` walks the
  plugin settings (**Settings → Plugins**, **Capabilities**) with two screenshots, in its claude.ai
  tab; `adapty-mcp` gives per-client connection steps (claude.ai's custom connector, the Claude Code
  and Codex commands, Codex's `config.toml`, and since 2026-11-19 the `*.adapty.io` allowed domain in
  claude.ai's **Capabilities**) and no screenshots. Same limits as the first:
  Anthropic-owned labels are reader-reported, and every other client gets one generic line, not a
  walkthrough. So Claude's UI has three articles in its blast radius: `developer-cli-cowork`,
  `manage-adapty-with-ai`, `adapty-mcp`.
  **ChatGPT is the third exception (2026-12-23):** the Adapty plugin is an official listing in
  ChatGPT's **Plugins** directory that bundles the skills and the MCP server (`mcp.adapty.io`, US only),
  so both articles' ChatGPT tabs give the listing link, **Connect**, and the sign-in — three steps, no
  screenshots. The listing page itself is the source for what the plugin bundles; Adapty Mail is not in
  it and stays on `mail-mcp`'s custom-connector steps. OpenAI-owned labels (**Plugins**, **Connect**,
  the disconnect control) are read from the logged-out listing and are unverified past it.
- **A skill article never lists the agent's connection to Adapty as a prerequisite.** Not the plugin,
  the MCP server, a connector, sign-in, or the CLI: the install snippet adds the plugin, the plugin adds
  the MCP server, and the skill sets up the CLI. Older skill articles still carry an "An AI tool
  connected to your Adapty account" bullet; it is a leftover to remove, not the pattern to copy. Rule:
  editor `references/article-structure.md` → Agent Skill Articles; check: `lint-prose.mjs`
  `skill-prereq-connection`.
- **Duplication in the agent-facing guides is deliberate and bounded.** `server-side-api-with-ai` and
  `handle-webhooks-with-ai` each open with a `:::tip` telling the reader to use **Copy for LLM** on the
  whole page, and then carry a runnable code block, the field gotchas, and the limits inline — content
  that also lives in the canonical articles. That is the design: a page pasted into an agent cannot
  depend on links the agent may not follow. So `scope.md`'s no-duplication reflex does not apply to
  these two; keep them self-contained, and keep the duplication scoped to what one paste needs (the full
  event list and full field tables stay a link, and do).
- **Duplication elsewhere in the zone is accidental and should not be blessed by the rule above.** The
  seven `adapty-cursor*` guides are near-identical prose differing mainly in their `.md` lists; their
  "Before you start: dashboard setup" section restates `developer-cli-quickstart`'s job and the
  quickstart articles it links to; and the install commands exist twice, in `agent-tools.json` and in
  the reusable, already disagreeing. When one of these changes, change both copies or delete one — don't
  cite the Copy-for-LLM rationale to justify them.
- **We do not promise determinism, and no guide may imply it.** A guide may state what to give the tool,
  in what order, what a correct result looks like, and what the tool cannot do. It may not promise that
  the agent produces particular code, finishes unattended, or produces the same result twice. The
  established shapes for this: the `:::tip[Checkpoint]` blocks in every `adapty-cursor*` guide, which
  assert an **Expected** observable state and a **Gotcha** rather than an agent behaviour; the one-line
  disclaimer both AI guides close their agent section with ("The agent writes the code, but it can't
  deploy your endpoint or configure the dashboard"); and the beta callout on every
  `adapty-sdk-integration-skill*` page, which answers "it went off the rails" with a documented fallback
  to the matching `adapty-cursor*` guide instead of a reliability claim. Write to observable end state,
  never to agent conduct.
- **Work the agent structurally cannot do gets one sentence and a link, not a procedure.** Store
  connection, dashboard credentials, hosting the endpoint, and setting keys are all stated as the
  reader's job in a single line in the guides that touch them — which is `scope.md`'s
  auto-provisioned/elsewhere-owned rule applied to a second reason (the agent has no browser and no
  secrets), and the reason `developer-cli-quickstart` stops at "connecting App Store Connect / Google
  Play still requires the dashboard".

## Articles
<!-- mill:auto:roster -->
| id | role | audience | sections | sidebars |
|---|---|---|---|---|
| ab-tests-skill | how-to | dev | 8 | tutorial |
| adapty-cursor | — | dev | 15 | ios |
| adapty-cursor-android | — | dev | 15 | android |
| adapty-cursor-capacitor | — | dev | 15 | capacitor |
| adapty-cursor-flutter | — | dev | 15 | flutter |
| adapty-cursor-kmp | — | dev | 15 | kmp |
| adapty-cursor-react-native | — | dev | 15 | react-native |
| adapty-cursor-unity | — | dev | 15 | unity |
| adapty-mcp | how-to | dev | 9 | tutorial |
| adapty-sdk-integration-skill | — | dev | 0 | ios |
| adapty-sdk-integration-skill-android | — | dev | 0 | android |
| adapty-sdk-integration-skill-capacitor | — | dev | 0 | capacitor |
| adapty-sdk-integration-skill-flutter | — | dev | 0 | flutter |
| adapty-sdk-integration-skill-kmp | — | dev | 0 | kmp |
| adapty-sdk-integration-skill-react-native | — | dev | 0 | react-native |
| adapty-sdk-integration-skill-unity | — | dev | 0 | unity |
| developer-cli | entry | dev | 0 | api |
| developer-cli-ab-tests | reference | dev | 27 | api |
| developer-cli-ads-manager | entry | dev | 24 | api |
| developer-cli-ads-manager-reference | — | dev | 93 | api |
| developer-cli-ads-manager-skill | — | dev | 10 | api |
| developer-cli-analytics | entry | dev | 17 | api |
| developer-cli-apps | reference | dev | 12 | api |
| developer-cli-authentication | — | dev | 10 | api |
| developer-cli-cowork | how-to | dev | 6 | api |
| developer-cli-fallbacks | reference | dev | 1 | api |
| developer-cli-flows | reference | dev | 61 | api |
| developer-cli-migrations | reference | dev | 11 | api |
| developer-cli-paywalls | reference | dev | 13 | api |
| developer-cli-placements | reference | dev | 16 | api |
| developer-cli-products | reference | dev | 23 | api |
| developer-cli-profiles | reference | dev | 16 | api |
| developer-cli-quickstart | — | dev | 10 | api |
| developer-cli-reference | — | dev | 7 | api |
| developer-cli-refund-saver | reference | dev | 11 | api |
| developer-cli-retention-messaging | reference | dev | 40 | api |
| developer-cli-virtual-currencies | reference | dev | 28 | api |
| export-analytics-with-ai | — | dev | 13 | tutorial |
| flow-agent-skills | entry | dev | 0 | tutorial |
| flow-audit-skill | — | dev | 7 | tutorial |
| flow-generator-skill | — | dev | 19 | tutorial |
| handle-webhooks-with-ai | — | dev | 7 | tutorial |
| manage-adapty-with-ai | entry | dev | 22 | tutorial |
| migrate-placements-skill | — | dev | 10 | tutorial |
| refund-saver-skill | how-to | dev | 8 | tutorial |
| server-side-api-with-ai | — | dev | 5 | tutorial |
| virtual-currencies-skill | how-to | dev | 6 | tutorial |
<!-- /mill:auto -->
## Reader jobs

## Ripple rules

- **`developer-cli-cowork` is the single Cowork-setup page; three things point at it and must move with
  it.** The `developer-cli-quickstart` intro links it as the "set up Cowork first" pointer, the
  `AdsManagerSkill.mdx` reusable links it (so the link renders on `developer-cli-ads-manager-skill`),
  and the `developer-cli` hub lists it in its doc-card list plus the api sidebar. It replaced an inline
  "Run the CLI in Cowork" section in the quickstart (2026-08-18); locale copies of the quickstart keep
  the old section and its `cowork-network-egress.png` until the next auto-translation run — don't delete
  that image or "fix" the locale files by hand.
- **Claude's UI labels and screenshots in `developer-cli-cowork` are Anthropic-owned** — Settings,
  Plugins, Capabilities, the allowlist controls — and can drift with no commit anywhere in Adapty, same
  class as the install-command claims in Sources of truth: reader-reported, corrected when someone
  reports them, freshness never asserted in a review. The Adapty-owned parts (marketplace repo URL,
  domain list, device-code flow, code TTL) verify against the adapty-cli-setup skill file instead.

- **This zone's articles describe the shipped skills, so a change here often has a counterpart
  in `sdk-integration-skill` — and the reverse.** Classify with
  `.claude/context-mill/surfaces/skills.md` first; what follows is only this zone's delta.
  - A CLI command, flag or metric documented in `developer-cli-ads-manager-reference` →
    `ads-manager/references/asa-management.md` (writes) or
    `ads-manager/references/asa-metrics.md` (reads). The skill links into those by **exact
    heading string**, so a renamed heading breaks its entry point silently.
  - A flows or placements command in `developer-cli-flows` / `developer-cli-placements` / `developer-cli-quickstart` →
    `flow-generator/references/placements.md` and `migrate-placements/references/api-surface.md`.
  - A change to `flows renders` in `developer-cli-flows`, or to the three MCP render tools → the device check in
    `flow-generator/SKILL.md`, and the reverse: `flow-generator-skill` describes that check (2026-12-23). What a render
    can't show has one owner, `paywall-device-compatibility-preview#test-what-a-device-render-cant-show`
    (`flow-logic`); `developer-cli-flows` links to it.
  - `adapty fallbacks get` in `developer-cli-fallbacks` → `adapty-integration/references/fallbacks.md`,
    which downloads the file at the closing review. The tip in `fallback-flows` and
    `local-fallback-paywalls`, and the `FallbackPaywallIntroduction` reusable on the seven
    `use-fallback-paywalls` pages, all point at the `developer-cli-fallbacks` page.
  - An `adapty-sdk-integration-skill*` page claiming what the skill does → the claim is settled
    by `adapty-integration/SKILL.md`, never the other way round.
  - **A version pin named in an `adapty-cursor*` guide has no automation behind it at all.**
    `lint-symbols.mjs` checks symbols, never versions; see `sources.md` under `sdk-integration-skill`.

- **`adapty-mcp` restates one thing owned elsewhere.** The "Which skills use the MCP server and
  which use the CLI" details block under "Choose the MCP server or the CLI" restates each skill's
  `## CLI or MCP` section in `adaptyteam/adapty-skills`; when a skill changes its way, that block
  moves. The article's old "Add the Adapty skills" section is gone (2026-11-10): plugin install lives
  in `manage-adapty-with-ai` only, and `adapty-mcp` opens with an `:::important` that sends the
  reader there first. The homepage's "Build with AI" panel links the article as its first
  card, with strings hand-written for eight locales in `src/components/Homepage.tsx`, so a rename of
  the article or of what the server does reaches all eight.

## Boundaries

- **ai-advisory** — is the AI acting as a coding/dev tool integrating Adapty (agent-tooling), or is it Adapty's own AI Growth Advisor/Autopilot feature analyzing a marketer's account (ai-advisory)? These are unrelated "AI" surfaces — never route an Autopilot ticket here.
- **ads-manager** — same distinction for the Search Ads Manager's "AI Agent" chat: that belongs to ads-manager, not agent-tooling.
- **sdk-quickstart / sdk-flows-manual** — is the ticket about the actual SDK integration steps/content (owned by the relevant platform SDK zone), or about the AI-driven wrapper around them (agent-tooling)? A bug in the installation instructions belongs to sdk-quickstart even if reached via the skill; a bug in the skill's own automation or prompting belongs here.
- **server-side-api / other-apis** — is the ticket about the API endpoint itself, or about the AI-agent guide that wraps it (server-side-api-with-ai, export-analytics-with-ai, handle-webhooks-with-ai)? The wrapping guide is agent-tooling; the endpoint reference is server-side-api or other-apis.

## Ticket language

Rows name articles. Where a row covers a per-platform variant set, it names the base id and the
suffixes rather than all seven: `adapty-cursor*` and `adapty-sdk-integration-skill*` both exist as
the bare id (= iOS) plus `-android`, `-react-native`, `-flutter`, `-unity`, `-kmp`, `-capacitor`.
Corpus-wide synonyms live in `aliases.md` and are not repeated here.

| How a ticket says it | Where it actually lives |
|---|---|
| "vibe code the integration", "have Cursor/Claude add Adapty to my app", "AI pair-programming for IAP" | `adapty-sdk-integration-skill*` — the Adapty plugin's integration skill; one command, the agent drives the whole thing. Since 2026-11-10 `manage-adapty-with-ai` routes only to the skill: the `adapty-cursor*` staged walkthroughs (developer feeds docs and reviews each step) are still live and in the platform sidebars, but no longer linked from the landing page. Send a reader there only when they ask to drive each stage themselves. |
| "which skill do I install", "the skill didn't set up my app/products" | Three *different* skills, easily conflated. `adapty-integration` (own repo, marketplace/`gh skill`/`npx skills` install) does the full app-code integration. The `adapty-cli` skill only drives dashboard entities through the CLI — it's linked from `developer-cli`, `developer-cli-quickstart`, `developer-cli-authentication`, and from the dashboard-setup step of every `adapty-cursor*`. The third, adapty-cli-setup (ships in the apple-ads-cli plugin), only installs and authenticates the CLI in agent sessions — `developer-cli-cowork` is the article that has readers install it. |
| "the skill stalled", "the agent went off the rails halfway" | The `adapty-sdk-integration-skill*` pages. The skill is beta and the documented fallback is the matching `adapty-cursor*` guide — that redirect is the answer, not a bug report. |
| "which key does my agent need", "agent got 401", "where's the API key" | The single commonest confusion in this zone, and it splits three ways. SDK integration (`adapty-cursor*`, `adapty-sdk-integration-skill*`) = **public SDK key**, passed to `activate`. The backend guide (`server-side-api-with-ai`) = **secret app-specific key** on `api.adapty.io`. The CLI (`developer-cli-authentication`) — and so `export-analytics-with-ai`, which drives it since 2026-10-19 — uses **no key at all** — browser device-code login. **Refined 2026-08-11 against `adapty-cli` `origin/main`:** the docs describe only the device-code path, but the CLI checks `ADAPTY_TOKEN` in the environment *before* it reads the config file, and the config location is oclif's `configDir` (`~/.config/adapty/config.json` by default on darwin, overridable via `XDG_CONFIG_HOME`), not a fixed path. So "no key at all" is true of the documented flow and false of the tool — a reader debugging a 401 in CI needs the env-var branch, which no article mentions. |
| "MCP server for Adapty", "connect Adapty to my agent via MCP", "connect Claude to Adapty" | `adapty-mcp`. **Corrected 2026-10-30:** this row used to say there is no first-party Adapty MCP server. There is one, at `https://mcp.adapty.io/mcp`: OAuth sign-in in the browser, no API key (live server, 2026-10-30: `/.well-known/oauth-protected-resource/mcp` names `auth.adapty.io`; that server's metadata has no `registration_endpoint` and sets `client_id_metadata_document_supported`, so clients that only do dynamic registration can't sign in). `manage-adapty-with-ai` presents it as one of the two connections the plugin uses, not as a product of its own. Context7 is a different, third-party MCP server that serves docs code snippets only. Adapty Mail runs its own server (`mail-mcp`). |
| "give my agent the docs", "llms.txt", "Copy for LLM", "context window too small" | `manage-adapty-with-ai` for the overview, `adapty-cursor*` ("Plain text doc index files") for the detail: per-platform subsets (`ios-llms.txt`) exist specifically to save tokens vs `llms-full.txt`, and ChatGPT needs `llms.txt` downloaded and uploaded as a file rather than linked. |
| "ChatGPT/claude.ai can't fetch my numbers", "the model made the metrics up" | `export-analytics-with-ai`. **Corrected 2026-10-30:** a chat product can read the numbers once the Adapty MCP server is connected (`adapty-mcp`; the server has `analytics_*` tools). The growth-advisor skill still prefers the CLI, because its audit reads run through the CLI; the article now says so instead of "chat tools can't reach your account". |
| "what should I test next", "audit my app", "why did revenue drop", "ask AI about my revenue" | `export-analytics-with-ai`, which since 2026-10-22 documents the `growth-advisor` skill: it reads `adapty analytics` with the CLI logged in and returns hypotheses grouped by placement. **Corrected 2026-11-10** (adapty-skills `plugin/skills/growth-advisor` at b19708b): it now does pricing — reads `product-prices list`, places prices against the State of In-App Subscriptions price index, suggests price hypotheses (raises only in Tier-1) and runs them on a product copy; it also reads past A/B tests and their results (`ab-tests metrics`), grades conversions, renewals and refunds against market grids, reads a flow's funnel, works over MCP, and answers without an Adapty account from a store link, code or screens. The article covers all of these; `adapty product-prices` has no CLI reference page yet (grep of `src/content/docs` for "product-prices", 2026-11-10: only `InvalidProductIdentifiers*` hits). Raw commands, flags, the rate limit and `--csv` are `developer-cli-analytics`. **Corrected 2026-11-26:** the limit is 25 requests per 10 seconds per app for each analytics command (was 2 per second), still 360 per minute for all callers (`adapty-cli` `docs/agent/analytics.md` and `README.md`; `adaptyteam/adapty-skills` ee91ef6 changed growth-advisor's pacing to match). The Export Analytics API keeps its 2 requests per second per app in `export-analytics-api-authorization`: the two APIs share the 360-per-minute shape but not counters, and only the CLI side changed (backend code on the production branch, 2026-11-26); a server-side or scheduled job with no browser login still belongs on the Export Analytics API (`export-analytics-api`). |
| "automate account setup", "configure Adapty without the dashboard", "scripted app/product creation" | `developer-cli-quickstart`. Store connection is no longer dashboard-only (2026-12-01): the keys are still made in App Store Connect and Google Cloud, but `adapty stores` (`developer-cli-stores`) writes them to Adapty. **Corrected 2026-12-07:** store connection is CLI or dashboard only; the MCP server has no store tools and takes no store key. Segments are no longer read-only: `segments create`/`update` take `--filter field:OPERATOR:value` and `update` replaces the whole segment; segments from Apple Ads entities go through `asa segments create` in `developer-cli-ads-manager-reference` (adapty-cli PR #48, `feat/segments-write`, 2026-10-12; needs the backend release that opens segment writes on the Developer API, which answers 405 before it). |
| "link a FunnelFox Billing price from the CLI", "create the FunnelFox Billing price from the terminal", "set the web checkout template from the CLI", "list the store products to link" | `developer-cli-stores` (`stores catalog`, `stores funnelfox-billing set`, the `funnelfox_billing` block of `stores status`) and `developer-cli-products` (`products push --store funnelfox-billing` with `--price-id`, `product-groups list --store funnelfox-billing`, the FunnelFox Billing check of `store-products upsert`). Added 2026-12-30 from the CLI source of the release that adds them (`src/cli/commands/stores/catalog.ts`, `stores/funnelfox-billing/set.ts`, `products/push/command.ts`). FunnelFox Billing itself is connected in the dashboard only (`funnelfox-billing#connect-funnelfox-billing`). The Adapty checkout guide carries a tip that links here. |
| "push a product to the App Store from the terminal", "create the IAP with the CLI", "change prices by country from the CLI", "bulk price update script" | `developer-cli-products`: `products push` (with `product-groups` for the App Store subscription group) and `product-prices` (`list --csv` prints the columns of the **Download** file in the dashboard; `set --file` previews and asks before it saves). A push needs a USD price (`--price-usd` on `products create` or `products update`), the store connected to Adapty (for the App Store, with the App Store Connect API key), and for the App Store a review screenshot. The first App Store product of an app still needs a manual review submission. The dashboard routes (`create-product`, `edit-product`) link here (CLI source, 2026-12-16). |
| "flow metrics from the terminal", "paywall metrics from the terminal", "export the flow tree to CSV", "placement metrics via CLI", "my agent can't see flow conversions" | `developer-cli-flows` (`flows metrics list/values/get`), `developer-cli-paywalls` (`paywalls metrics list/values/get`, v0.16.0) and `developer-cli-placements` (`placements metrics list/values/get`, `--type flow` or `--type paywall` required). Not `developer-cli-analytics`: that topic reads the Analytics charts, these read the per-flow, per-paywall and per-placement metrics pages. Flow and flow placement metrics: adapty-cli PR #58, released in v0.15.0 (2026-10-29). A paywall `get` needs a period, a paywall placement's lifetime row has no views, and a paywall test's arm numbers come from `--based-on paywall`. Two traps: `flows metrics get` requires both `--based-on` and `--date-type` (exit 2 without either), and a flow placement takes `--date-from`/`--date-to`/`--date-type` only all together — neither is lifetime, a range without `--date-type` is the server's 400 (exit 4). |
| "swap a paywall across placements", "`--paywall-id` deprecated warning", "segment routing disappeared" | `developer-cli-placements`. `--paywall-id` rewrites the placement's whole `audiences` array and silently drops segment-specific entries; the safe path is read with `placements get --json`, edit, write back with `--audiences`. |
| "the CLI doesn't work in Cowork", "Claude can't reach adapty.io", "network error installing the CLI", "it keeps asking me to log in again", "the authorization code expired" | `developer-cli-cowork`, and the causes are what make the lookup land: the sandbox blocks non-allowlisted domains and needs **both** `adapty.io` and `*.adapty.io` (a wildcard doesn't cover the apex); settings apply only when a task starts, so a mid-conversation change does nothing until a new task; every task starts on a clean machine, so reinstall-and-login each session is by design, not a bug; and the device code dies after ~15 minutes — the fix is a fresh link, never retyping the old one. |
| "CLI token expired", "log the CLI out everywhere", "credentials leaked" | `developer-cli-authentication`. `auth logout` only clears the local config — the token stays valid server-side; `auth revoke` is the one that invalidates it. `auth status` reads local state, `auth whoami` actually checks with the server. **Lifetime, 2026-11-23 (backend code):** a device-login token expires 90 days after issue; use doesn't extend it and there is no refresh token. Now in `developer-cli-authentication` → Token lifetime, which routes unattended jobs to `export-analytics-api` rather than documenting a CLI token-rotation recipe (a support ticket asked for one; `ADAPTY_TOKEN` is still undocumented, see the "Three CLI behaviours" note above). |
| "unlock premium for a support case / promo code / investor", "no `is_active` in the response" | `server-side-api-with-ai`, one article for both. Manual grants reach only the webhook integration and Event Feed, so they never show up in analytics; and the server-side profile has no `is_active` — status must be derived from `access_levels[].expires_at` (`null` = lifetime) plus `is_in_grace_period`. |
| "sync my backend with subscription status", "grant access server-side when someone buys" | Split by direction, and tickets rarely say which they want: event-driven push is `handle-webhooks-with-ai`; an on-demand check or a manual grant is `server-side-api-with-ai`. |
| "duplicate webhook events", "events arrive out of order", "Adapty keeps retrying" | `handle-webhooks-with-ai`. `event_datetime` is business time, so it must not be used for ordering — dedupe on `profile_event_id`. Acknowledge within 10 s; statuses outside 200–404 trigger backoff retries for up to 24 hours. |
| "the agent installed the wrong SDK version" | `adapty-cursor-capacitor` is the only variant that **warns** about this, not the only one exposed to it — corrected 2026-08-11. Capacitor's documented API is the v4 pre-release while an LLM left to itself installs the latest stable 3.x, and the guide says to pin the exact beta. KMP and Unity are v4-beta-only too (`platforms.md`), yet `adapty-cursor-kmp` and `adapty-cursor-unity` contain zero occurrences of `beta` or `4.0.0` — and KMP is worse, because Gradle cannot resolve a pre-release through a version range at all. Treat the silence in those two as a documentation gap, not as evidence the hazard is absent. |

## Gaps and misses

- **2026-12-25, FunnelFox Billing in `developer-cli-products` and `developer-cli-quickstart` (autolog):** written from
  the CLI feature branch (uncommitted at writing: `src/cli/commands/products/create.ts`,
  `src/cli/commands/products/store-products/upsert.ts` and `src/sdk/adapty/products/create.ts` in `adapty-cli`) and the
  backend code of the same change, before their release. The docs commit for these two pages is apart from the rest of
  the FunnelFox Billing docs, so it can wait for the CLI release; verify the two flag names against the merged
  `create.ts` before the pages go live. What the pages carry: `products create` takes `--funnelfox-billing-product-id`
  and `--funnelfox-billing-price-id`, both or neither, like the Stripe and Paddle pairs; `store-products upsert` takes
  `{"store": "funnelfox-billing", "product_id": …, "price_id": …}`, and Adapty refuses a FunnelFox Billing store product
  without `price_id` with 400 `funnelfox_billing_price_id_required` (backend code, released 2026-12-25). The IDs are
  FunnelFox's own product ID and price ID, and the pages link `funnelfox#how-the-integration-works` for where to find
  them (see **web-payments**). Not on the pages: `store-products list` returns FunnelFox Billing items with
  `product_id` and `price_id`, as for Paddle, and `products get` shows `vendor_products["funnelfox-billing"]` with
  `product_id` and `base_plan_id` (the price ID); the page describes neither shape for Paddle either. A FunnelFox Billing
  item with a null `price_id` (stored before FunnelFox Billing became a built-in store) isn't a valid upsert body until it
  gets one; the release move gave every such product a price or `unknown`, so the page's "a list item is a valid file"
  stays unqualified.
- **2026-12-25, `flows answers` and the funnel's answer flags (autolog):** `developer-cli-flows` documents
  `flows answers catalog`, `flows answers get`, and `--answer` / `--split-by-answer` of `flows funnel get`, from the
  merged command files, views and hints of `adapty-cli` and read-only runs against production. The page names 0.56.0 as
  their minimum CLI version. The sample tables are real output for one test flow, with the flow ID replaced.
  Facts to keep: Adapty refuses a fact key whose question the version doesn't have (neither in its catalog nor answered
  in it), a question that isn't counted in the version, and a split by a Number picker; it doesn't check answer values,
  so an unknown value matches nobody without an error. A question keeps its key across versions until its
  ID changes: the Group ID of a choice or toggle question, the Element ID of a Number picker. While collection is off,
  `flow_collection_off` hides every other reason of a question. `flows answers get`
  has no `--csv`; the funnel's `--csv` can't go with `--split-by-answer`. A Number picker question can filter (the
  dashboard's filter can't). `Share (all)` is the share without the answer filters.
  `adapty-mcp` has a **Flow analytics** row for the metrics, funnel and answers tools, from the released server's code.
  Not run: a version without a catalog, `--filter`, `--timezone`, and turning on collection through a draft file.
- **2026-12-28, Retention Messaging audiences and tests** (CLI 0.58.0 manifest, CLI tests and release notes).
  In `developer-cli-retention-messaging`, `audiences` writes and `ab-tests start` and `stop` prompt
  in both environments. Draft writes run without a prompt. MCP tools ask for approval before each
  audience or test write, including drafts. To stop without a winner, the CLI requires `--no-winner`.
  In MCP, omit `winner_variant_id`. After a lost response, read the affected resource before another attempt.
  For messages of type `realtime` and `--show-to`, see the `retention-messaging` brief. Keep `adapty-mcp` and
  `developer-cli-reference` in sync. Verify `retention-messaging-skill` against the published skill
  separately from the MCP tools.
- **2026-12-28, `adapty retention-messaging report` in `developer-cli-retention-messaging`.**
  CLI 0.58.0 includes the report (release notes and published command manifest).
  The CLI makes up to three attempts for a busy service, a request limit, a network error, or a server error
  other than HTTP 504. The MCP tool `retention_messaging_report` retries only a busy report. It needs no approval,
  refuses reports over 7 MB, and works with `analytics_execute`. Check the Retention Messaging row in `adapty-mcp`
  and the defaults in `retention-messaging-skill` against `adapty-skills` PR #434. The skill uses the last 30 days
  by default and reads the message list for 12-month totals.
- **2026-12-23, `adapty profiles` topic page `developer-cli-profiles` (autolog):** written from the accepted feature
  spec and the code of the backend, CLI and MCP branches before their release, so verify the flag names against the
  merged `src/cli/commands/profiles/` in `adapty-cli`, and the tool names and inputs against the live MCP tool list,
  before the page goes live. What the page carries: three reads only (`profiles search`, `profiles list`,
  `profiles get`; MCP `profiles_search`, `profiles_list`, `profiles_get`). The answer gives `ip_country` and
  `store_country` as ISO 3166-1 alpha-2 codes, unlike the dashboard, which shows country names. Personal data is
  `null` unless `--show-personal-data` / `show_personal_data`, with no marker of a hidden value; custom attributes and
  attribution are never hidden. An unknown or lowercase country code is refused (`invalid_value`), unlike the
  dashboard filter, which drops it. Known server defect, documented as a prescription: with a country filter, the list
  count and page count are those of all profiles of the app, so a reader pages until an empty page with count 0. When the server
  fixes the count, remove the warning in "List profiles" and the matching sentence of the `profiles_list` tool. The
  subscription has no product ID (`name` names the product). Rate limits per app: detail 10 per 10 s (both address
  forms share it), list and search 25 per 10 s each; the CLI retries a 429 up to 3 attempts, the MCP tools don't.
  Ripple: the `adapty-mcp` capability table row "Profiles", the `profiles-crm` tip, the `developer-cli-reference`
  topic row, and the `developer-cli` hub list.
- **2026-12-23, `adapty flows renders capacity|create|get` (`developer-cli-flows`), from `adapty-cli` 0.54.0 source
  (first in 0.53.0), backend code and live runs:**
  - `create` makes the iOS and the Android render together. An unknown `--locale` renders the default language with no
    warning. `--config-file` takes the output of `flows config get --json`, not of `flows draft get`.
  - `create` answers 422 when Adapty can't convert the flow. The reason can be on another screen.
  - 429 has two causes: a limit, or a renderer that refuses because a platform is offline. The text output prints the
    message, not the number. A 429 made no render; after a 5xx or a lost connection, the render may exist.
  - `get --wait` that runs out of time exits with 0 and `timed_out: true`. Exit code 4 means that the render failed or was
    cancelled, or that an image didn't download. When one platform fails, the image of the other is still served.
  - The docs state no limit numbers, because the renderer's limits change without a release.
- **2026-12-23, the device check of the flow-generator skill (`flow-generator-skill`), from the public skill:** it
  compares the web preview with the iOS and Android renders of screens it built or whose layout it changed. It runs
  through a script, so it needs the CLI. The skill skips the check, and says so, when it can't render: a view-only
  sign-in, a flow that isn't in Adapty yet, or an account without renders. The web preview uses the default locale
  unless the user asks for another, shows `$0.00` or sample prices, and draws the short phone as an iPhone SE.
  Unsettled: how often the skill repeats the check on one screen. Its own text can be read two ways, so the article
  gives no number.
- **2026-12-23, `validation` in the answer of `flows config update` (`developer-cli-flows`), from backend code and
  `adapty-cli` 0.51.0:** the check runs after the write and never refuses it, and the exit code stays 0 whatever the result.
  `valid` is `null` when `checked` is `false`, so a script must require `true`, not look for `false`. The text output drops
  empty values, so `valid` is missing there; `--json` prints it. The answer lists 50 entries at most, issues first; `total`
  is the count before that limit. `warnings` holds the `schema_` codes only. `flows config validate` returns the same
  `schema_` warnings beside the settings that Adapty changes on publish, has no `checked` or `total`, and exits with 1 when
  `valid` is `false`. The draft write (all layouts) returns no `validation`. Both commands check the shared data and the
  default layout; only the draft check covers every layout and the products of the flow.

- **2026-12-07, `probe_error` in the `developer-cli-retention-messaging` setup-status table (autolog):** written from the
  accepted feature spec and backend code before the backend release, so verify the field against the live Developer API
  setup-status answer before the page goes live. What the page carries: `sandbox.probe_error` and `production.probe_error`
  appear only when Apple's check of that environment failed, with `key_rejected` (Apple rejected the In-App Purchase key)
  and `no_access` (no Retention Messaging API access in that environment); the field is an open string, so a reader treats
  any other value as a failed check. While it is present, `realtime_url_status` of that environment is the placeholder
  `not_configured`. `registration_status` is deprecated and derived: `not_registered` when `credentials` is `missing` or
  `sandbox.probe_error` is present. While `sandbox.probe_error` is present, `setup-status` doesn't poll Apple for the
  performance test and shows the saved test status. Ripple: the `retention-messaging` skill in `adaptyteam/adapty-skills`
  reads the same field in its setup step; the translated copies of the page follow through CI.

- **2026-12-01, `adapty stores` topic page `developer-cli-stores`:** written from the accepted feature spec and the
  adapty-cli feature branch before merge (`src/cli/commands/stores/`, `docs/agent/stores.md`), so verify the flags against
  the merged commands before the page goes live. The CLI version that ships the topic is not known yet, so the page names
  no version. Product decisions the page carries: a key comes only from a file or stdin, never a flag value (exit 2, the
  value is never printed); each write asks first (exit 6 with no terminal unless `--yes`); a write over a stored key needs
  a second yes that names the stored key ID, and with no terminal `--replace --yes`; a failed key verification saves
  nothing of the write; the Google Play test message comes from Adapty, so it proves the topic-to-Adapty delivery, not the
  Play Console setting. The test result window (five minutes, then `not_received`) is in the pages. Ripple:
  `developer-cli-quickstart` (step 3 and the opening note now name the commands),
  `app-store-connection-configuration` and `google-play-store-connection-configuration` (one pointer line each, as
  `refund-saver` points at its commands). The store-connection skill in adaptyteam/adapty-skills has its page
  `store-connection-skill` (the refund-saver-skill shape), written from the skill's feature branch before merge
  (`plugin/skills/store-connection/SKILL.md` and its `references/app-store.md`, `references/google-play.md`); re-check it
  when the skill merges. It is listed in `manage-adapty-with-ai` and in the tutorial sidebar after the SDK integration.
  Review corrections, same day: the status `topic` is the topic of the Adapty push subscription, with
  `topic_source` (`push_subscription`, or the fallback `adapty_created` that can be stale after `play-store topic`); the
  App Store URL goes to both the Production and the Sandbox Server URL, Version 2, and the test proves Production only;
  the Adapty Play test message is no proof of the Play Console setting, only its test button is. Ripple:
  `retention-messaging-skill` and `refund-saver-skill` now point to `store-connection-skill`, with the dashboard as the
  other way; the two store connection pages carry a `:::tip` as `refund-saver` does.
  **2026-12-07, store connection is CLI only:** the product dropped the MCP store tools and the key upload link before
  release, so `adapty-mcp` stays without a store row or tool table, and `developer-cli-stores` and `store-connection-skill`
  say the stores connect with the CLI or in the dashboard. Added the same day: a `stores` command that refuses its input
  never prints a typed value (also an argument before the flags, exit 2); the skill shows suggested deny rules for the
  `.p8` files and the Google service account JSON before the first key step (a deny rule doesn't cover each shell
  program), and after a saved and checked key it offers to delete or move the key file, only on the user's yes.
  **Corrected the same day (code review r2):** the Claude Code examples are `Read(//**/*.p8)` and `Read(//**/AuthKey_*)`, not
  `Read(**/*.p8)`: per code.claude.com/docs/en/permissions, a rule path with no `//` or `~/` matches only under the
  current directory, and a key file usually sits in `~/Downloads`. A Read deny also covers recognized shell readers
  (`cat`, `head`), not a program that opens the file itself. With the Claude Code sandbox on, Read deny rules are merged into the sandbox, so a
  sandboxed `adapty` can't read the key either (code.claude.com/docs/en/sandboxing): the page sends that one write outside
  the sandbox or to the user's terminal. The rules go in `~/.claude/settings.json`, as a committed project file would
  name the Google key file. An unknown plain flag name is printed by the CLI (only its value is hidden), so the page
  no longer says "not an unknown flag". **Added the same day:** the shared secret file is a key file too: the skill
  asks the user to save it as `app-store-shared-secret.txt`, suggests `Read(//**/app-store-shared-secret*)` next to the
  other rules, and offers to delete or move that file after the save. **Corrected the same day (code review r3):** the
  Adapty Google Play test message also clears `play_console_topic` (backend status rule), so `developer-cli-stores`
  ends the Google list with the Play Console test button and says that `next_step` can be `null` with no topic in
  Play Console; the App Store list now sets the Apple App ID, which no `next_step` names; both pages link the App Store
  forwarding section before the URL replace and the Google "Activate the account immediately" shortcut.
  **Corrected 2026-12-08 (product round 3, the store routes behave as the dashboard does):** the status has no
  `next_step` and no order (the order lives in the pages and the skill); the App Store Connect API key is saved with
  no check with Apple, and `app-store check` has no result for it; a Google key is saved also when the topic can't be
  created, the status shows `notifications.topic_created`, and `play-store create-topic` (the dashboard repeat create)
  replaces `play-store topic`; no user topic, no `topic_source`, no `google_pubsub_permission_denied` code. Verify the command name against the merged CLI.
  **Corrected 2026-12-10 (product round 6, the store writes go through the dashboard app save):** `connect-key` and
  `notification-urls` are gone. The App Store Connect API key is a part of `app-store set`
  (`--app-store-connect-key-file`, `--app-store-connect-issuer-id`, `--app-store-connect-key-id`), and `stores status`
  gives both URLs (`notifications.url` of each store). An In-App Purchase key write also fills the promotional offers
  key, unless the app has a promotional offers key with another key ID, which stays; a replace with a new key ID also
  moves a promotional offers key that held the old In-App Purchase key to the new key (key rotation). The answer names
  each setting in `written` (`saved` or `kept`, `key_id`, `same_key_as`). The CLI reads no status before a write: a
  write over a stored key gets `store_key_already_set`, and the CLI turns it into its second question, or exit 6
  `confirm_required` when nobody can answer (`--json`, a pipe, a key from stdin), so a script never sees exit 4 with
  that code. The shared secret is 32 hexadecimal characters in either case. A failed `play-store create-topic` answers
  `google_topic_create_failed` with Google's reason, and the status gives `access_url`, the Google Cloud link of a
  failed create. Each save resets the roles of the topic, so the fix of `google_publish_forbidden` is the Pub/Sub
  Admin role in the project, not a role on the topic. Both pages now link the RTDN section that keeps an own topic
  (`enable-real-time-developer-notifications-rtdn#send-notifications-to-two-adapty-apps`), and the CLI page warns that
  a Google key from another Cloud project makes a new topic. The skill article's CLI prerequisite moved to Limits.
- **2026-11-26, balance correction in `developer-cli-virtual-currencies`, `virtual-currencies-skill`, `adapty-mcp` and
  `manage-adapty-with-ai` (autolog):** written from the accepted feature spec and backend code before the CLI release,
  so verify the flag names against the merged `src/cli/commands/virtual-currencies/profiles/transactions/create.ts` in
  `adapty-cli`, and the tool name and parameters against the live MCP tool list, before the pages go live. What the pages
  carry: `adapty virtual-currencies profiles transactions create` and the MCP tool
  `virtual_currencies_profiles_transactions_create` make the same change as the dashboard **Adjust balance** form (same
  fields, same operation-by-direction rule, transaction type `dashboard_transaction`), one currency of one profile per
  call. Each call has an idempotency key (UUID v4; the CLI and the tool make one when none is given and name it in the
  answer and in each failure after the send): one hour per app, profile and key, no compare of the rest of the request, a
  refused write frees the key. A repeat with the same key writes a second audit event, but the profile **Change
  history** list keeps only the first event of each transaction, so no reader sees it and the pages don't mention it
  (backend code, 2026-11-26). The ledger row gets the metadata key `source`
  next to `comment`: `cli` for a CLI login, `mcp` for the MCP server sign-in, `unknown` for another OAuth client (not
  documented: no public client gets it); a developer token that the MCP server forwards counts as `cli`. The pages state
  no role condition (`domain-rules.md`, Account roles), although the backend refuses roles other than owner, admin and
  support.

- **2026-11-18, `adapty retention-messaging` topic page `developer-cli-retention-messaging`:** written from the accepted feature spec
  and the backend contract before the CLI release, so verify the flag names against the merged
  `src/cli/commands/retention-messaging/` in `adapty-cli` before the page goes live (the list and suggest flags, and the
  create and changes file keys, are the parts most likely to move). Product decisions the page carries: `messages create` and
  `messages set-status` ask for a yes in `sandbox` and in `production`; `realtime-url configure` replaces a different URL only
  with `--replace-other-url` (a terminal prompt also with `--yes`); the CLI never resends a create or an update. The MCP tools are
  `retention_messaging_*`, one for each command; not verified against the live server's tool list. The MCP tools can't add an
  image, an icon or a new bullet point, so `adapty-mcp` and the topic page point to `messages update` or the dashboard for those.
  The dashboard side of the feature is the `retention-messaging` zone; this page links there for states and metrics instead of
  restating them.
- **2026-11-18, paywall `kind` in `developer-cli-paywalls`:** `paywalls list` rows and `paywalls get` carry a read-only `kind`, `custom` or `legacy_builder`, and `paywalls list --kind` filters by it; the server checks the value. `legacy_builder` follows the builder setting of the paywall (either builder flag), not a saved layout, and names no builder version. `paywalls update --file` with the `paywalls get --json` body ignores `kind`. Source: backend code and the adapty-cli feature branch before merge, 2026-11-18; not checked against a released CLI. Open: the CLI version that ships `--kind` is not known yet, so the page names no version for it. An update writes the older builder flag as false, so a paywall with only that flag reads `custom` after an update (backend code, 2026-11-18); the page leaves this out as a defect, not a behavior. Ripple: the same fields are named in `migrate-placements` and `growth-advisor` in `adaptyteam/adapty-skills`.
- **2026-11-19, file uploads over MCP in claude.ai:** the MCP server can hand the assistant a
  short-lived (3-minute) upload link on an `adapty.io` subdomain, so an image attached in claude.ai (a
  flow image, an App Store review screenshot) goes from Claude's sandbox to Adapty with `curl`. The
  sandbox reaches only allowed domains, so `adapty-mcp` now has a claude.ai step to add `*.adapty.io`
  once (**Settings → Capabilities**, with **Code execution and file creation** and **Allow network
  egress** on; on Team and Enterprise an organization owner in **Organization settings →
  Capabilities**) and a Troubleshooting row for the 403 of the sandbox proxy. The `:::tip` in
  `developer-cli-cowork` now names this exception: the MCP server needs an allowed domain only to send a
  file, and the tip links the `adapty-mcp` step. Product test in claude.ai, 2026-11-18: 403 before the
  entry, a pass after it; the first retry after the entry still got 403, so the pages say the setting
  can take a few minutes or a new conversation. Not run: the EU upload host behind the same wildcard.
- **2026-11-17, `adapty fallbacks get` shipped (adapty-cli 0.25.0, PR #44 merged):** moved from a section of `developer-cli-reference` to its own topic page `developer-cli-fallbacks`, because the reference became a topic index. From the merged `src/cli/commands/fallbacks/get/command.ts`: the full `--sdk-version` → format table (4.1–4.3 → 11, 4.4.0 and later → 12, down to below 3.0 → 5), flow placements only in formats 10–12, 30 downloads per hour per app shared by all tokens, the 300-second wait for the server to build the file, and the exit codes. The format table changes with the next SDK format; re-read the command's description when an SDK release changes the dashboard's Fallbacks options.
- **2026-11-11, Apple Ads over MCP:** the `ads-manager` skill works through the MCP server and prefers
  it when both ways are ready (`adaptyteam/adapty-skills` `plugin/skills/ads-manager/SKILL.md`,
  "This skill prefers MCP"; the repo README lists `ads-manager` among the MCP-first skills). This
  reverses the 2026-11-02 removal: `adapty-mcp` has an Apple Ads row in "What the assistant can do"
  again and lists Apple Ads under the MCP server in the skills details block. `asa segments create`
  still has no tool, so segment writes from Apple Ads entities need the CLI. Not verified: the live
  server's Apple Ads tool list (this session's server listing showed no `asa_*` tools); confirm
  against the server before adding tool names to the article. `adapty-attribution` is also MCP-first
  in the same README and its row is still absent from `adapty-mcp`.
- **2026-11-10, positioning (product decision):** the Adapty plugin is the product; the MCP server and
  the CLI are the two connections it uses. `manage-adapty-with-ai` was rewritten around that: why the
  plugin (flow config rules, tested methods, current APIs, confirmations, the connection), install in
  two tabs (coding agent with `npx adapty skills install` first and default, claude.ai settings second), then tasks. There is deliberately no section for clients without
  plugin support — treat a "can I use just the MCP server" ticket as a pointer to install the plugin,
  not as a gap. The tutorial sidebar category was renamed "Use Adapty with AI agents" and grouped by
  task; ids owned by another sidebar (`adapty-sdk-integration-skill` in `ios.json`,
  `developer-cli-attribution-skill` and `developer-cli-quickstart` in `api.json`, `mail-skill` under
  Adapty Mail) appear as `link` items, because adding the id would move the page to another sidebar.
  No id was renamed. Not verified: whether a plugin added on claude.ai registers its `.mcp.json`
  server as a connector on its own; the landing page keeps the connector as a separate step, matching
  `adapty-mcp`. If it does, that step goes from both.
- **2026-10-30:** New `adapty-mcp` for the Adapty MCP server: per-client connection, why the skills
  matter (flows and analytics need them), an example session, sign-in, troubleshooting. It is the first
  item of the tutorial sidebar's AI category and the first card of the homepage's AI panel.
  `manage-adapty-with-ai`, `developer-cli`, `developer-cli-cowork`, `ab-tests-skill`,
  `developer-cli-attribution-skill` and `export-analytics-with-ai` gained a section or a line each. The
  statements about which skill prefers which way assume `adaptyteam/adapty-skills` PR #203 is merged,
  so the docs merge after it. Not verified: sign-in from Codex through the plugin, and any client
  beyond the Claude app, Claude Code and Codex. Seen on the live server and kept out of every article,
  because it reads as a server defect: the `attribution_*` tools answered 401 `attribution_token_invalid`
  for an account whose CLI reads the same reports (the CLI's report answered 402
  `attribution_access_required`). Seen in the Claude app's marketplace sync: it strips
  `documentationUrl`, `icon`, `privacyPolicyUrl`, `supportUrl` and `termsOfServiceUrl` from the plugin
  manifest, warns on plugin descriptions over 500 characters, and listed the deprecated
  `adapty-sdk-integration` entry as a second "Adapty" plugin; a skills-repo branch removes that entry
  and shortens the description.
- **2026-10-29, adapty-cli v0.15.0 (PR #58):** the CLI's own agent reference `skills/adapty-cli/references/cli-commands.md` shows `adapty flows metrics get ... --based-on placement --filter country=US` with no `--date-type`, which the command refuses with exit 2 (`requiredDateTypeFlag` in `src/cli/base/adapty/metrics-flags.ts`). The docs examples carry `--date-type`. Not verified: whether `flows metrics get` without `--date-from`/`--date-to` returns lifetime — the CLI doesn't require the range and the tests run it without one against a mock, but the README says a flow "needs" the range; the docs mark the range optional and make no lifetime claim for flows. Also not verified: whether `placements metrics` accept `--type paywall` — every command description says "flow placement", so the docs document `--type flow` only.
- **2026-10-26:** `developer-cli-reference` split by topic. It is now the root: a topic table, the global and pagination flags, and `skills install` with its auto-update note. The commands moved verbatim, heading text unchanged so anchors survive, into `developer-cli-apps` (apps, access levels), `developer-cli-products` (products, and `product-offers` under a "Product offers" section), `developer-cli-paywalls`, `developer-cli-flows`, `developer-cli-placements` (placements, the audiences shape, segments and filter syntax) and `developer-cli-migrations`. The Auth table was dropped: `developer-cli-authentication` covers all five `auth` commands. In the api sidebar, "Command reference" is a category with those pages plus `developer-cli-analytics`; the Ads Manager and Attribution categories stay apart because they hold skill and setup pages too. English inbound anchors were repointed; locale copies keep the old `developer-cli-reference#…` anchors until the next translation run, and those land on the root page. A new CLI topic gets its own page, a row in the root table, and a sidebar entry under the category.
- **2026-10-23:** "The CLI returns no A/B test results" is true of the `ab-tests` topic only. Its resource has list, get, create, update, start, stop, replace and archive and nothing else (`src/sdk/adapty/ab-tests/resource.ts`, `adapty-cli` PR #59), and no other branch adds a results read. But `adapty analytics catalog` (CLI 0.12.0, read live 2026-10-23) lists a filter dimension `placement_audience_version_id` labelled "A/B tests" and `cross_ab_test_id` ("Cross-placement A/B tests"), accepted by every chart's filters and by conversion, funnel, retention, LTV and cohort; charts and conversion/funnel/retention group by `paywall_id` and `flow_id`. So per-arm numbers can be approximated; the dashboard's own test metrics (P2BB and the rest) cannot. Not verified: what a value of the "A/B tests" dimension is, or whether it equals `ab_test_id` — `analytics values` returned no values for it on every app of the account checked. The three pages that said "the CLI doesn't return test results" now say the `ab-tests` commands or the skill don't.
- **2026-10-23:** New `developer-cli-ab-tests` (task + reference, the `developer-cli-analytics` shape) for the CLI `ab-tests` topic, and `ab-tests-skill` for the `ab-tests` skill in `adaptyteam/adapty-skills`. Written ahead of the release: the commands are in `adapty-cli` PR #59, still open on this date, and npm `adapty` is 0.12.0; the page says 0.13.0 is the first release with the topic. Re-check every flag against `src/cli/commands/ab-tests/*.ts` and `src/cli/input/ab-tests.ts` when the PR merges. Facts the dashboard docs do not carry: `update` on a started test changes only title and goal (`run_stop_ab_tests` says a live test cannot be edited at all, which is the dashboard's own limit); a one-way command (`start`, `stop`, `replace`, `archive`) without `--yes` and with `--json` or a pipe exits 6 `confirm_required` with the effect text and sends nothing, so a script can read the effect first; a start on a segment with no row adds the row at the top, with no flag to place it lower. Server refusal texts in the page come from the skill's table, which quotes them from test runs, not from the CLI source.
- **2026-10-23:** `export-analytics-with-ai` (growth-advisor) "From hypothesis to A/B test" rewritten: the skill now hands a picked hypothesis to `ab-tests` once a read shows every piece exists, instead of sending the reader to the dashboard. The old text also said the CLI cannot see A/B-test audiences, wrong since CLI 0.11.0 (`placements get` returns test entries). The two example "Who" lines changed with it.
- **2026-10-19:** `export-analytics-with-ai` rewritten from the Export Analytics API (secret key + OpenAPI spec URL + `format: csv`) to the `adapty analytics` CLI commands (device-code login, `developer-cli-analytics.md` as the hand-off URL, `--csv`). No skill in `adaptyteam/adapty-skills` covers analytics on this date (checked `plugin/skills` via the GitHub API); the `adapty-cli` repo's own `skills/adapty-cli` skill does, but the docs don't link it as an install target, so the guide hands over the reference page. The secret-key screenshot `export-analytics-secret-key.webp` is no longer used by this article.
- **2026-10-22:** `export-analytics-with-ai` repurposed (filename kept for SEO) as the article for the `growth-advisor` skill in `adaptyteam/adapty-skills`: install, the audit steps, the hypothesis reply shape, how a picked hypothesis becomes an A/B test, and its limits (no pricing, no A/B test history, no ad spend). The "hand the agent the reference URL" setup moved out; `developer-cli-analytics` is linked for querying without the skill. Sidebar label is now "Find what to test next".
- **2026-10-19:** CLI v0.10.0 adds the read-only `adapty analytics` topic (`adapty-cli` PR #51, branch `wb-26-analytics-parity`, still open on this date while npm `adapty` already reports 0.10.0): `catalog`, `values`, `chart`, `conversion`, `funnel`, `retention`, `ltv`, `cohort`. Written into the new `developer-cli-analytics` (task + reference on one page, the `developer-cli-attribution` shape), with tips in `analytics`. Ground truth is the repo's `docs/agent/analytics.md` plus `src/cli/base/adapty/flags.ts`; the CLI holds no list of chart or conversion names, so the docs name only the examples the PR itself uses (`revenue`, `mrr`, `trial-paid`, `install-paid`) and send readers to `analytics catalog`. API error codes in the PR's tests are mock fixtures, so the article documents exit codes (2/3/4), not codes. A 403 exits 3 like a missing token (open reviewer point in the PR) — re-check if that mapping changes before merge.
- **2026-10-16:** `adapty fallbacks get` added to `developer-cli-reference` from adapty-cli PR #44 (`src/cli/commands/fallbacks/get/command.ts`; still a draft waiting on the Developer API fallback endpoint). Flags, the `--sdk-version` → format table, stdout versus `--output` and no-retry come from the command's own description. "Live placements only" was confirmed by the CLI team, not read from source. The format table is the help text's "latest mappings", not a full list; re-check it when the SDK file format changes.
- **2026-10-13:** CLI v0.9.3–v0.9.4 (`adapty-cli` `origin/main` at the merge of PR #49). Added `asa change-history list` / `get` (`src/commands/asa/change-history/`) to `developer-cli-ads-manager-reference` and a task section to `developer-cli-ads-manager`. Its id filters take Apple numeric ids, unlike every other `asa` list filter, and its rate budget (30/min, burst 5 per 10 s, one in flight) is separate from the analytics pool — limits per the repo's `docs/agent/asa-management.md`; the PR description's "5 calls/min" was superseded by a later commit. Re-checked the 2026-09-30 entry below against the merged `feat/migrate-code`: headless agent runs were dropped before merge (the action now hands instructions to the calling agent), agent data moved to `.git/adapty/<migration ID>/`, and the `skills install` fallback is pinned to `skills@1.7.0` and always asks — `--yes` never runs it. `developer-cli-reference` corrected.
- **2026-10-09:** CLI v0.9.1 and v0.9.2 (both tagged 2026-10-07, `git diff v0.9.0 v0.9.2` in `adapty-cli`). v0.9.1: the login token response no longer carries an email (`AuthUser` in `src/sdk/adapty/auth/model.ts` is `name` only), so `auth login` prints the name and `auth status` gains a `User:` line and a `name` JSON field; `Email:` survives only in a config written by an earlier version. v0.9.2: keyword-only metric names became `rank_all`/`rank_first` and `impression_midpoint_all`/`_first` (was `rank`, `impression_midpoint`), and `asa search-terms list` rows gained `impression_share_*`, `impression_midpoint_*`, `rank_*` (`AsaSearchTermDTO` in `src/lib/asa-schemas.ts`). Metric names are validated server-side, so the CLI source does not list them; the list lives in the repo's `docs/agent/asa-metrics.md`. Written into `developer-cli-authentication` and `developer-cli-ads-manager-reference`. Could not confirm the format of the string-typed `impression_share_*` values (no fixture in the repo), so the docs describe what they mean, not their shape. The Sources of truth version line (`v0.8.3`) is stale: `origin/main` is v0.9.2 as of this date.
- **2026-09-30:** `adapty migrations *` and `adapty skills install` added to `developer-cli-reference` from `adapty-cli` branch `feat/migrate-code` (not yet on `origin/main`; npm `adapty` was 0.8.8, the branch's `package.json` 0.8.6). Re-check flags against `origin/main` once it merges. `migrate_code` runs headless only with `claude-code` / `codex` (`src/cli/agents/headless.ts`); `skills install` also knows `gemini-cli` (`src/cli/agents/catalog.ts`). The server-side step logic behind these commands is Adapty's closed-source migration service — see the `migration-from-competitors` brief.

