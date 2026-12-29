---
name: mock-screenshots
description: Use when an article needs a new or refreshed Adapty Dashboard or Flow & Paywall Builder screenshot, when `:::note` screenshot placeholders need real images, or when the user asks for a screenshot from mock data, without a login, or of a feature that has no real data yet.
---

# Mock Screenshots

Capture docs screenshots from the real dashboard code running on mock data. No login, no real
customer data, and the same shot can be retaken after the UI changes.

`scripts/shoot.mjs` runs a shot list through the `adapty-demo-videos` recorder, which opens the right
app on mock data. This skill covers what goes in the shot list and how to judge the result. Keep
recorder internals out of this repo: it is public. The shot lists themselves go in the recorder.

The recorder has three targets:

| `target` | App |
|---|---|
| `dashboard` (default) | The Adapty Dashboard at app.adapty.io |
| `legacy` | The Legacy Dashboard, for the sections that still open there: Ads Manager, Finance, Onboardings, Migrations and most of Attribution |
| `builder` | The Flow & Paywall Builder |

Don't use it for mobile app screens, the App Store Connect or Google Play consoles, or anything else
outside the dashboard. Those need a real capture, so list them for the user.

## First run

The skill needs private repos, and authors keep them in different places. Find them before anything
else:

| Repo | Needed for | Looked for in | Override |
|---|---|---|---|
| `adapty-demo-videos` (the recorder, on GitHub) | every target | next to the docs repo's main checkout, also from a worktree | `DEMO_VIDEOS_REPO` |
| The new dashboard's repo (on GitLab; the recorder's README names it) | `dashboard` | next to the recorder | `DASHBOARD_WEB_REPO` |
| `adapty-dashboard-interface` (on GitLab) | `legacy`, `builder` | next to the recorder | `DASHBOARD_REPO` |

1. If a repo isn't in that location, ask the author where their clone is, then prefix every command in
   this skill with the override, for example `DEMO_VIDEOS_REPO=/path/to/clone`.
2. If the author has no clone, offer to clone it. If they have no access to either repo, stop: give
   them the capture table instead.
3. If the recorder has no `node_modules/`, run `npm install` there. Node must be 22.18+.
4. If `recorder/explore.mjs` reports a missing browser, run `npx playwright install chromium
   chromium-headless-shell` in the recorder.
5. For the `dashboard` target, the dashboard's mock server must answer on port 5173 (`DASHBOARD_URL`
   for another address). If it doesn't, ask the author to start it in a terminal of their own, with
   Node 24: `corepack pnpm install && corepack pnpm dev` in the clone of the new dashboard's repo. Never
   start, stop or restart it yourself: the author may be working with it.
6. For `legacy` and `builder`, the first run takes a few minutes: it creates a worktree and installs
   dependencies.

The `legacy` and `builder` servers use ports 3000 and 3010, and keep running after the shoot. A run
restarts a recorder server that serves another checkout, so say so if the user may be working with it.
A foreign process on the port stops the run instead.

## Workflow

1. **List the shots.** Take them from the article's `:::note` placeholders. The `editor` skill invokes
   this skill on its own once an article's prose is final, so a placeholder means a shot to take. Read the prose around each one: the image must show what that
   sentence says.
2. **Pick the code version.**
   - `dashboard`: the shot shows whatever the mock server serves, the author's clone as it is. The run
     prints how many commits the clone lags behind `origin/main`, which production deploys from: tell
     the author. For an unreleased feature behind a launch flag, turn the flag on with `flags`. For an
     unmerged branch, a `branch` stops the run with the steps to serve that branch on another port.
   - `legacy` and `builder`: the default `branch` is `master`, the shipped UI. For an unreleased
     feature, set `branch` to the ticket branch, and get the feature flag from its E2E test.
3. **Explore before scripting.** It prints test ids, buttons, and inputs, and saves PNGs to the
   recorder's `out/explore/`. Dashboard routes start with the app: `/apps/<app id>/…`; the explore
   script's header shows the seeded app's route. For the builder, use `--target builder` with no
   `--route`.

   ```bash
   (cd <recorder> && node recorder/explore.mjs --target dashboard --route /apps/<app id>/products)
   ```

   For `legacy` and `builder`, explore runs at 1600x900 and `shoot.mjs` at 1440x900, so use its test
   ids, not its boxes, in a shot list. A route can redirect to a tab, and the same form can differ by
   tab: check which variant the prose means.

4. **Write the shot list.** For the dashboard, save it in the recorder's `shots/dashboard/`, named after
   the area, so anyone can retake its images when the UI changes. A file it uploads goes in the
   recorder's `fixtures/screenshots/`, and must be fake. Other lists go in the scratchpad. Never put a
   shot list in this repo. See the format below.
5. **Shoot to the scratchpad first**, from the docs repo root, and convert to PNG to look at the result:

   ```bash
   node .claude/skills/mock-screenshots/scripts/shoot.mjs <list.mjs> --out <scratchpad>/shots
   ```

6. **Check every frame** against the checklist below. Fix the list and retake with `--only file.webp`.
7. **Publish.** Rerun without `--out`, which writes to `src/assets/shared/img/`. Replace each `:::note`
   placeholder with a `<ZoomImage>` that has a specific `alt` and a `width` from the table below.

Before overwriting an existing image, view it and keep its crop and framing. Report any shot you could
not take, and why.

## Shot list

```js
export default {
  target: 'dashboard',                 // the default; or 'legacy', 'builder'. One target per list
  flags: [],                           // dashboard: launch flags to turn on in the mock
  mockScenario: undefined,             // dashboard: a mock scenario, such as an account with no SDK
  client: false,                       // dashboard: navigate inside the app, so the mock keeps what setup created
  // branch: 'master',                 // legacy and builder: the default; a ticket branch for unreleased UI
  // featureFlags: {},                 // legacy: for example { flowFunnel: true }
  // flow: 'paywall.json',             // builder: a file in the recorder's fixtures/
  viewport: { width: 1440, height: 900 },  // the default; a shot can set its own
  async setup(page) {                  // optional, once before the first shot
    return { app: '…' };               // values for the routes: `{app}` below
  },
  shots: [
    {
      file: 'products-create-drawer.webp',
      route: '/apps/{app}/products',
      async prepare(page) {            // reach the state, and wait for it to appear
        await page.getByRole('button', { name: 'Create product' }).click();
        await page.getByRole('dialog').waitFor();
      },
      clip: '[role=dialog]',           // a selector, a rectangle in CSS pixels, or an array of either
      pad: 16,                         // optional: grows a selector clip on every side
      remove: ['text=Read the docs'],  // optional, taken out of the page right before the shot
      box: 'button:has-text("Create product")',  // optional, one selector or rectangle
    },
  ],
};
```

Every shot saves at 2x. `settle` overrides the 800 ms wait before the shot. Before the shot, the runner
moves the pointer away and clears focus; `hold: true` keeps them, for a menu that closes without them.
A box outside the frame fails the shot. A failed shot leaves `<file>.failed.png` beside the output,
which shows what the page looked like.

In `prepare`, prefer `getByRole` or a test id: `getByText` can match the **Getting started** widget,
which repeats labels such as **Create placement**.

## What to capture

Take a screenshot when the reader has to find something, the screen has several similar controls, or
the result confirms they did the step right.

Skip it when the step is a single obvious click, or the image would only repeat the sentence. Tell the
user which placeholders you skipped, and why.

Use the light theme, and the same app and data throughout an article.

## Framing

Crop to what the sentence is about. The reader needs the control, not the whole window.

| Subject | Crop | `width` in `<ZoomImage>` |
|---|---|---|
| Full page with data | the content area, without the left menu | `700px` |
| Drawer or dialog | that element only | `400px`–`500px` |
| Full-page form | a narrower viewport, then a rectangle around the fields with some padding | `500px`–`700px` |
| Dropdown or small control | the control with some context around it | `300px`–`400px` |
| Builder | the panel or dialog the step names; the full window only for an overview of the builder | `700px` |

A selector clip stops at the element's box, so it cuts off anything that overflows it, such as an open
dropdown menu. Use a rectangle for those.

Dashboard pages scroll in an inner container, so content below the fold needs a taller `viewport`. In a
wide table, a sticky last column cuts off the column under it. Set the shot's `viewport` width so the
sticky column meets a column edge.

## Annotations

The only annotation is a box in the brand purple, `#6720ff`. `box` draws it.

- A box is optional. Add one when the reader has to find a specific control on a busy screen.
- A screenshot has at most one box.
- An overview screenshot, which shows a whole page or panel, has no box.

## Custom data

Before capture, check the sample data even if the page already shows the right state. Never use
a real company or app name. Replace it in the shot setup and check the whole frame, including the
app selector, account menu, and background rows. If a real name remains, do not use the shot.

- **Never edit a dashboard repo.** Change the state from the shot list. Before you reuse a fixture, read
  its names and domains: one can carry a real customer's name.
- **Dashboard:** its mock answers from a service worker, so Playwright's `page.route` never sees those
  requests. Pick a mock scenario or a launch flag, or edit the page's text right before the shot, as
  the lists in the recorder's `shots/dashboard/` do. The mock account's owner and company names read
  like real ones: replace them in the page before a shot that shows them.
- **Legacy Dashboard:** override responses with `page.route`, as below.
- To find the endpoint behind a screen, run the shot with `--network`, then log the suspect response's
  body in `prepare`.
- `route.fetch()` skips the mocks and returns 404. To change one field, capture the mocked JSON, edit
  it, serve it, and reload:

  ```js
  const PRODUCTS = /\/in-apps\/products\/?(\?.*)?$/;
  const [res] = await Promise.all([
    page.waitForResponse(r => PRODUCTS.test(r.url()) && r.request().method() === 'GET'),
    page.reload(),
  ]);
  const body = await res.json();
  body.data[0].title = 'Yearly plus';
  await page.route(PRODUCTS, r => (r.request().method() === 'GET' ? r.fulfill({ json: body }) : r.fallback()));
  await page.reload();
  ```

- An unmocked endpoint needs a full body: `route.fulfill({ json })` with the shape from the frontend
  types.
- For numbers, derive every field from a few inputs, weight totals rather than averaging rates, and
  don't leave a real date beside fake results.

## Check every frame

- **Is this the state the article describes?** The dashboard's seeded app is fully set up, so a setup
  step shows filled cards that a new customer never sees. Create an app in `setup` for those, or pick a
  mock scenario. If neither gives the state, don't use the shot.
- **Does it show what the sentence says?** Compare every label in the prose with the frame. If they
  differ, the UI is the source of truth: fix the prose or ask.
- **Is any data placeholder-looking?** `Test App`, `user-fake-001`, `lorem`, and `placehold.co` covers
  must not reach the docs when they are the subject of the shot. Crop or override them.
- **Does it match the article's other shots?** Light theme, same app, same data.
- **Is any box justified?** One at most, around the control the sentence names, and none on an overview.
- **Is the frame clean?** No promo modals, toasts, spinners, skeleton cells, half-finished animations,
  or dev overlays.
- **Is anything real?** No real app, company, or customer name, and no real store URL, email, or key. That
  includes names that the default fixtures carry. Use an invented name that a web search doesn't find, a
  domain under `example.com`, and store IDs of zeros.
- **Does the crop end on whole elements, and does the file name match the frame?** A crop that cuts
  through a card, a row, or a control reads as a mistake, and a name such as `…-toggle.webp` promises a
  toggle.
- **Do the numbers add up?** Divide the columns the reader can divide.
- **Is it the shipped UI?** For a shot of shipped code (`master` for legacy and builder, a clone that
  isn't behind `origin/main` for the dashboard), a label that disagrees with the article may mean the
  article is out of date.

## Common failures

| Symptom | Fix |
|---|---|
| `Cannot find package 'playwright'` | Run `npm install` in the recorder repo. |
| Timeout on a selector clip | The selector matches nothing. In the Legacy Dashboard, the product drawer, for one, has no `role="dialog"`. Use a rectangle, or find the selector with `explore.mjs`. |
| `Nothing answers on http://localhost:5173` | The dashboard's mock server isn't running. Ask the author to start it. |
| `@vitejs/plugin-react can't detect preamble` on every load (legacy) | Restart the dev server. Reloading the page doesn't help. |
| A promo modal covers the page | Close it in `prepare`, or `remove` it. |
| `style` or `visibility` changes do nothing | The dashboard's CSP blocks inline styles. Use `remove`. |
| A page is empty | The mock is missing, or the page needs a launch flag. Turn the flag on, or add an override. |
| Skeleton cells stay after the page loads | The response is 200 but lacks those fields. Find it with `--network` and add them. |
| Dropdowns won't open | Dashboard: click the `[role=combobox]` trigger, then the `[role=option]`. Legacy: they are react-select: click `.select__control`, then `.select__option`, each filtered by text. |
