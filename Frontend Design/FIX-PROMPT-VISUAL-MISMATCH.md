---
# Fix Prompt - Visual Mismatch
---
Attach: the reference image AND a screenshot of the current app at exactly
1672x941 (?demo=completed). Replace the bracketed parts, then paste.

```text
You are fixing visual differences between the current PolyGen UI and the
reference image (attached, canvas 1672x941). Work only on appearance in the
region(s) named below. Do not change data flow, API code, routes or unrelated
components. Do not commit.

REGIONS TO FIX: [for example: "prompt panel tabs and textarea", "info card rows",
"recent assets cards", "top nav pill"]
WHAT LOOKS WRONG: [for example: "chips are too tall", "panel not translucent
enough", "Generate button gradient ends too blue", "sidebar too narrow"]

PROCEDURE
1. Open both images. For each named region list the measurable differences
   (position, size, spacing, radius, font size/weight, colour, gradient
   direction, shadow, border, icon style). Use getBoundingClientRect() and
   computed styles to get the current numbers; take targets from the reference.
2. Show me the list BEFORE changing anything (short table: property | current |
   target).
3. Apply the smallest CSS/markup changes that fix the table. Prefer design
   tokens over one-off values; if a token is wrong, fix the token.
4. Re-screenshot at 1672x941, compare again, repeat up to 3 rounds.
5. Run the build (and lint/tests if present). Confirm nothing else moved:
   check the neighbouring regions still match.
6. Report: table of fixes, final match level per region (MATCHED / CLOSE /
   DIFFERENT), files changed, commands run with real results, anything you
   could not fix and why. Do not claim "pixel-perfect".
7. STOP.
```
