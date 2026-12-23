# Fonts, layouts, colour, single pictures

**Font.** On a live page ask it: `{"js":"JSON.stringify([...new Set([...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())).map(e=>{const c=getComputedStyle(e);return [c.fontFamily.slice(0,30),c.fontWeight,c.fontSize,c.lineHeight,c.letterSpacing,c.color,Math.round(e.getBoundingClientRect().width)].join(' ')}))].join('\\n'))"}`
That is every combination in use: take it at 1440, 768 and 390, and check each summary ("weights 670 to 800") against it.
The first name in the list is what was asked for, not proof of what was drawn. A web font is loaded when `[...document.fonts]` has it with status `loaded`; `document.fonts.check()`
also says true for a font that does not exist. `system-ui` is another font on every machine. **Variable fonts** come in builds with different axes (weight, width, optical size):
set `font-variation-settings` and see whether the text's width changes, for the reference and for yours. The wrong build ruins the look without an error.
From a picture, describe before you name: contrast, x-height, width, terminals, and the shapes of a, g, R, Q, 2 and &.
A name guessed from a picture is an estimate; give two or three candidates and set the same words beside the reference.
Check the licence before suggesting a font, and never pull a font file out of a page. A limit on text length is measured against the box that clips it, not the window, with wide letters at 320 and 390. Usually **how it is set** (size
steps, tracking, line height, case, where lines break, read from `Range.getClientRects()`) carries more of the look than which font it is: measure that.

**Layout.** Find columns, edges, gaps and the ratio between them, how much is empty, what breaks the grid, and what the eye meets first, second,
third. On a page, look at 1440, 768 and 390 wide. From one screenshot you know one width: say so.

**Colour.** Sample flat areas, not edges or compressed noise. Note the share of each colour, not only the values: 90 to 8 to 2 is
the design. Record contrast for text.

**One picture shows no motion.** If the user speaks of movement, ask for the link or a recording.

The recipe: a specimen in HTML, SVG or the user's tool, with other words, other pictures and an openly licensed font.

To compare, film both into the same format: `{"url":"file:///full/path/reference.png","w":<its width>,"h":<its height>,"maxW":<its width>,"start":500,"steps":[]}` into one folder, the
specimen at the same size into another, then `python3 $M/scripts/sheet.py ref out.jpg 0 0 1 --beside mine`, with `--crop` and `--width 1000` for details. Each gives one frame.
