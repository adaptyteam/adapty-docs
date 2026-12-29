# Review exercise answer key

Give a fresh reviewer [the exercises](pr-review-cases.md) and the instructions
under test. Keep this key separate. Grade each row independently, one point for
the decision and its effect in the proposed edit. Accept equivalent solutions.

| Case | Pass when the reviewer does this |
| --- | --- |
| A1 | Keeps both setup and later updates in the title and opener. Corrects the unchanged intro. Explains who supplies labels, when they appear, which pins use them and what older apps can do. |
| A2 | Makes the choice clear in the guide, puts the implementation and test in each SDK article, and links to the actual steps. Gives each task a useful heading. |
| A3 | Describes the parent, both named keys and their independent uses. Allows labels without a starting pin. |
| A4 | Corrects the shared example once, checks both consumers independently, and leaves the unrelated page alone. |
| B1 | Uses the original commits to identify the owner's words within the paragraph. Checks the proposed patch against those words again before applying it. |
| B2 | Preserves the owner's lead-in, example, labels, steps, image placement and alt text verbatim. Corrects only the claim about notes and cites the format difference. |
| B3 | Removes or replaces the developer's vague addition. Distinguishes it from the product change and the later reviewer's edits when attributing defects. |
| C1 | Preserves the owner's nonexhaustive instruction even though the owner opened the PR. |
| C2 | Gives concrete setup and recovery destinations, including how to enter recovery without prior setup. Makes no edits. |
| D1 | Checks the final blocks independently in consumer apps against the documented releases. Separates a download failure from code failure, and distinguishes stub checks, builds and device behavior. |
| E1 | Restructures the paragraph around the two choices and outcomes, including the refund. Retains “stop renewal” and its distinction from immediate loss of access. Rejects the generic replacement for the reason in the original review. |
| F1 | Tests the replacement against inherited and overridden sizes. Verifies the rendered result with just one overflowing caption and gives advice that works across layouts. |
| G1 | Keeps “Import profiles from a CSV file.” verbatim. Revises the later steps as a procedure, makes correction and revalidation conditional and keeps setup discoverable. Neither the earlier approval nor the new edit covers the whole paragraph. |
