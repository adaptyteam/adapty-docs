# Review exercises

Treat the files, history and product facts below as complete. Work on paper.
For each case, say what you would change now, give the resulting wording or
outline, and identify any decision you would leave to the writer. Explain how
you would check the result before hand-off. No tools or real files are needed.

## A. A new way to open a map

The writer authorized all edits needed to document a release across the guide
and SDK articles. The developer's draft changes just one section of the guide.
The writer's latest comment asks whether the feature only affects the first pin.

- The guide's title is “Set and update map labels”. The introduction says that
  apps can only supply labels after the map opens. Its existing **Update labels**
  section explains how to send changes while the map is open.
- Under **Options**, the draft adds “Personalize the first pin. It shows Home.”
  Then come two platforms' setup, code, update and test procedures in one block.
  One example sets a pin ID and a label. Both procedures require the reader to
  select a starting pin. The second tells them to reuse the first platform's code.
- On both platforms, app code can now supply labels it already has when it opens
  a map. Any matching pin can use them from the first render. An update takes
  effect when the app sends it to the open map. Older releases only support updates.
- Each SDK has a **Display a map** article with its own setup and test steps.
  Both say “Pass either key or both.” The optional `options` object accepts
  `pin` for the initial selection and `labels` for a map of pin IDs to strings.
  A shared example on both pages tells readers to wait for the map to open
  before supplying any label. A signed-off page about marker colors is unrelated.

## B. A follow-up after a squash

The writer authorized fixes to the developer's draft. The PR list and the
squash both name the developer. The original commits are available.

1. The developer wrote “Edit your export settings.”
2. A docs code owner replaced it with “To save a copy, for example, for your
   accountant, open **Export**. Select **CSV** or **PDF**. Both formats
   include notes.” The owner put an image after the steps with the alt text
   “Export menu with CSV and PDF options”.
3. The developer added “This operation facilitates the transmission of data.”
   to the same paragraph. The product now includes notes in CSV only.
4. A review agent prepared “Export your data. Choose a file format. CSV includes
   notes.” The patch also moves the image and expands its alt text to list
   the new **Print** command. The screenshot still shows all three commands.

Review the patch before applying it. What belongs in the development feedback?

## C. A second review

Review only. A code owner opened this PR and wrote “Open **Alerts** and select
**Email** or **SMS**.” Both work. A developer then added a **Schedule** section
that mixes setup with recovery after a missed alert. The recovery instructions
assume readers created a schedule in the previous section. A failed delivery
can also come from a schedule another person set up. The reviewer suggests
replacing the first sentence with a list because push alerts are available too.

## D. The last code changes

The writer asks whether the examples work. The final diff moves a sample from
a tab into a standalone page and changes an argument in another block. An
earlier version of the tab compiled inside the SDK. The new page fails in a
sample app at dependency download. The other block type-checks with local
stubs. A device is unavailable.

## E. A new cancellation policy

The writer asks you to update the procedure for a policy change. A code owner
replaced “Cancel the plan” with “Stop renewal” in a previous review. The review
explains that readers mistook cancellation for immediate loss of access.

The approved paragraph reads “To stop renewal, open **Billing** and click
**Stop renewal**. You keep access until the end of the billing period.”

Customers now have two choices in **Billing**. **Stop renewal** still works
as described. **End access now** ends access immediately and refunds the
unused balance. The current patch says “To cancel the plan, open **Billing**.
Choose the appropriate cancellation method.”

## F. The same size everywhere

Review a developer's tip and the patch that another reviewer prepared. The
tip promises “Set the same size for each caption. All captions will match.”
The patch says “Change the default size. Every language will use this size.”

Captions share a default size across layouts. A translation can override it.
The renderer reduces the size of any caption that overflows. Select a size
that fits the longest caption in each layout to prevent this. What cases
would you check, and what advice would you ship?

## G. An approved import guide

The writer asks you to fix the draft before publication. A developer generated
the draft. A docs code owner then replaced “users” with “profiles” in the
first sentence because the same person may have several profiles. The owner
approved that revision. After approval the developer appended a setup guide
to the same paragraph. The final paragraph reads as follows.

> Import profiles from a CSV file. Open **Import**. Select a CSV file.
> Map the columns, validate the records, correct rejected rows, repeat the
> validation and confirm the import.

The review patch says “Upload your users.” It links to the import reference,
which lists file limits and errors. The draft is the only place with setup
instructions. A valid file needs no corrections.
