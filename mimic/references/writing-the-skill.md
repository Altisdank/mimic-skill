# Writing the new skill

```
<name>/
  SKILL.md
  recipes/<mechanism>.<ext>   the tested rebuild
  check/                      whatever the check needs: film.json with the steps that filmed the rebuild, and copies of the
                              mimic scripts it runs (film.mjs, track.py, frames.py, sheet.py), so that it works without mimic
```
Add `references/` only when SKILL.md grows past about 150 lines.

SKILL.md must open with this block; without it the skill is never listed:

```
---
name: split-headline-reveal
description: Headline lines rise one after another from behind a mask. Use when the user asks for a text reveal, an animated headline, a staggered intro or "text that slides up". Not for letter-by-letter typing effects.
---
```
**Name:** the same as the folder. What it does, not where it came from: `split-headline-reveal`, not `cool-site`. Lowercase with hyphens.

**Description:** what it produces, then when to use it, in the words the user would type, then the nearest thing it is not for.
If it contains a colon followed by a space, write `description: >-` and put the text indented on the next line.

**Body:**

1. **What it is** in two or three sentences: the trigger, what moves, what stays still, and why it feels good. The reason is what the reader keeps when the numbers must change.
2. **Use it when / not when.** Include how many times one page, level or film can stand it.
3. **The numbers.** The table from step 3 of mimic with M, S or E and the evidence. Give a safe range where you tried other values.
4. **The recipe.** Path, how to run it (and how long it takes, if more than a few seconds), what it loads from the net, which values to tune and what each does to the feeling.
5. **Adapt it.** What must stay for the mechanism to survive, and what should change with the subject. Say which changes are a value and which mean rewriting
   (direction of travel, aspect ratio, another size of figure), and the limits: longest text, narrowest width, slowest frame rate.
6. **What ruins it.** The mistakes you made while rebuilding, with symptom and cause. This is the part nobody can guess.
7. **Check it.** The command, the expected values with a tolerance, and three or four things that must be true, each covered by a step that really tests it. In film.json
   write the page as `"url":"../recipes/x.html"`; it is found from where film.json lies. Name the script paths from the skill's own folder. Let the last `js` step
   compare and return PASS or FAIL with the values. Give times in ms, or say how frame counts scale, when the recipe runs at other rates. Trigger on a
   state (`until`), not on a spot that only the demo has, and name the lines to change for a page or subject of one's own.
8. **Source.** The reference, the date, what was read in its source and what was taken over from it, what could not be observed, any difference that remains.

For a still look, reusable rules go in the recipe's stylesheet, not in the demo page; the check compares sizes and line breaks at each width.

Reasons work better than capital letters: say why a number matters and the reader can decide well when the subject changes.
Delete every sentence that would be equally true of any skill.

**Weak:** "Animate the headline smoothly as it enters, with a nice easing."
**Strong:** "Each line rises 100 % of its own height behind a mask, 700 ms, cubic-bezier(.16,1,.3,1), 90 ms apart. Under 60 ms
the lines read as one block; over 140 ms the reader waits."
