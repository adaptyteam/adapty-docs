# 06 Instructions

**Applies when:** an instruction: an imperative, a "To X," sentence, a numbered step, a UI path.
**Triggers:** ^\s*\d+\.\s|(^|[.!?:]\s+)To [a-z]+[^,.\n]*,|(^|[.!?]\s+|^\s*([-*]|\d+\.)\s+)(click|select|open|enter|type|add|create|delete|go to|turn on|turn off)\b|\*\*[^*\n]+\*\*\s*>\s*\*\*
**Requires:** every instruction says what to act on and how, with the exact verb, in the reader's
order.
**Evidence:** per instruction, the control, its type noun, the preposition, and each location marked
obvious, chain, or hard to find. For a UI path: where the reader is at that point, and whether the
control is visible from there.

- Order: goal, location, action. Make the location an action too: say how the reader reaches the
  control, then what to do there. "Open the editor. Enter the title in Spanish." "Open the
  **Languages** tab and select Spanish." "Find the **API key** field and paste the key." Prefer these
  forms to "In the X, do Y". Use one sentence or two, whichever reads better, with one location per
  sentence. When the previous step leaves the reader at the control, give only the action: "Enter the
  title in Spanish."
- For a published "In the X, do Y" step, judge whether the reader can follow it. Fix it when:
  - the reader isn't at X yet, and nothing before the step says how to get there
  - X is a bare label, so the reader can't tell whether it's a page, a tab, or a field
  - "in" doesn't match the action: the reader selects from a dropdown, or adds an element to a screen
  - the step names two locations
  If none of these applies, the opener alone is no reason to change the step.
- Don't send the reader to a place they are already in. Take the noun for a place (page, tab, section)
  from the dashboard or the docs; don't guess it.
- A bold UI label comes with a noun for pages, sections, tabs, panels, fields, dropdowns, checkboxes,
  and toggles ("the **Placements** page", "the **Name** field"); a code identifier too. After "click",
  a button needs no noun ("click **Create variable**").
- One action per step; trivially related actions fold. A concept lives in the one step that owns it.
  Steps that run once and steps that run per item form separate procedures, and the second opens with
  "For each <item>:"; never "repeat for each" after the last step.
- Steps start where the reader is. Several similar items: say how to identify the right one.
- Routes to one result: when one route is easier or less error-prone, steer the reader to it. It's the
  steps; the other route comes after them as a fallback, titled by the situation that leads there. Never
  "you can also". When the routes are equally easy, a neutral list, each with when to use it. Either
  way, name a route's drawback only if it causes errors.
- No UI narration: don't say a dialog opens or name it once the reader is in it; don't narrate
  pointing: name the control and where it is, by the region that holds it (the header, the sidebar),
  never by a screen position (a corner).
- A UI path only when the reader would otherwise be lost; never one to a panel with several entry
  points. Skip it when the article already covers the thing; when the previous section left the
  reader on that page AND the two are directly related and read in sequence (readers land from search:
  if one could arrive here alone, give the location); or when the control is right in front of them (a
  section of the screen contains the clickable element: name the section, not the final target).
- A generic UI action the reader can carry out alone (duplicate, delete, rename): no steps. Keep only
  what the UI doesn't show (what the action copies or clears, what to do first, who it affects), and
  link to the article that owns the action.
