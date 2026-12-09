# Screenshot Placeholders (UI Workflow Articles)

Load this file whenever you write or edit an article that describes a UI workflow, or review one for screenshots.

When writing an article that describes a step-by-step UI workflow, add `:::note` callouts as screenshot placeholders at the UI states that need one — typically screen selections, modal dialogs, results views, and confirmation states.

**Format** — the callout contains only the intended filename, nothing else:

```
:::note
feature-name-screen.webp
:::
```

**Naming convention**: `[feature]-[screen].webp`, e.g., `market-intelligence-select-app.webp`.

**Where to place them**: After the prose that describes the UI state, not before it. The reader reads the description, then sees the screenshot that confirms it.

**How many**: Aim for one per distinct UI state where the reader has to find something, has to choose between similar controls, or needs to confirm the result. Skip a state when the step is a single obvious click, or the image would only repeat the sentence.

**Capture them yourself.** A placeholder is a step in your work, not a request to the user. Once the prose is final, invoke the `mock-screenshots` skill for every dashboard and builder placeholder, without asking. It shoots them from mock data and replaces each placeholder with a `<ZoomImage>`. This holds whenever you edit an article — writing, applying review fixes, or addressing PR comments — and also covers a screenshot whose labels no longer match the prose: retake it. In a review-only pass, where you don't edit, report these as findings instead.

- **Shipped UI** is on `master`. For UI that isn't released yet, shoot from the feature branch, and take its feature flag from the branch's E2E test.
- **Leave a placeholder** only for what the skill can't shoot: mobile app screens, the App Store Connect and Google Play consoles, and any shot that failed or that the recorder repos aren't set up for. A step in a vendor console needs a source that shows the control: a live account or a dated screenshot. A vendor help page is a lead, not a source. Without a source, write the step up to the last screen you confirmed, leave a placeholder for the control, and list the step under **Claims without a source** in the writing summary.

List those leftovers in the writing summary as a capture table, with the reason for each:

| File | What to capture | Why it's left |
|---|---|---|
| `feature-name-screen.webp` | What is visible on screen at this point | Mobile app screen |

When nothing is left, skip the table and name the screenshots you added.
