# The brief: Mimic

Build a skill named **mimic**. It lets a person teach Claude by pointing at an example. The person says "learn this", and
Claude observes the example, works out how it is made, proves it by rebuilding it, and saves the result as a new, highly
specific skill that can be used in any later project.

## What the person can point at
Anything that can be seen, heard, pressed or played. For example:
- a website, or one behaviour in it: scrolling, a menu, a page change, a hover, a loading sequence
- a game that runs in a browser, or a recording of any game: how a jump, a camera, a hit, a drift or a menu feels
- a video from YouTube or a file: a transition, a cut rhythm, a caption style, a camera move, a colour grade
- a typeface, a layout, a poster, a colour combination, one screenshot
- one function or piece of code, and what makes it good
- a sound cue and how it is timed to the picture

The request may be one vague sentence: "I like this, learn it."

## What Claude does
1. **Pin down the target.** Name the one thing that is worth learning. Take it from the person's words; if they gave none,
   look first, then choose and say what was chosen. Ask only when two readings would lead to different skills.
2. **Capture it.** Record the page, play and record the game, or take the video apart frame by frame.
   When a video can only be reached by a link, ask for a screen recording or the file. Cover the start, the
   middle, the end, the interruption and the return, not only the pretty moment.
3. **Measure it.** Durations, distances, curves, order, overlaps, sizes, colours, frame counts. Say which numbers were
   measured, which were read from the source, and which are estimates.
4. **Explain it.** What triggers it, what moves, what stays still, and why it feels good.
5. **Rebuild it** in original code or as an original edit, with neutral content. Record the rebuild the same way and put
   it beside the reference. Correct it until the difference cannot be seen or is named.
6. **Write the skill.** One narrow skill per mechanism: when to use it, the numbers, the working recipe, how to adapt it,
   what ruins it, how to check it. A Claude that never saw the reference must be able to use it. Save it where
   later projects find it, and say so if it will disappear with the session.
7. **Test it.** A fresh agent uses the skill on a different subject. Fix what it stumbled on.
8. **Report** in a few plain lines, with a side-by-side picture or film.

## Quality bar
- Specific beats general. "Ease out nicely" is a failure; "420 ms, cubic-bezier(.16,1,.3,1), second line 80 ms later" is a skill.
- Evidence beats memory. Every claim points to a frame, a time range or a line of source.
- The mechanism is learned, never the property of others: no copied code, text, logos, pictures, music or font files.
- Honest limits. What could not be captured, played or measured is said openly and never invented.
