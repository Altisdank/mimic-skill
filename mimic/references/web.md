# Websites and web apps

    node $M/scripts/film.mjs <capture folder> <film.json>

```json
{"url":"https://example.com/","w":1280,"h":800,"start":4000,"steps":[
  {"js":"[...document.querySelectorAll('a,button')].slice(0,60).map(e=>e.innerText.trim()).join(' | ')"},
  {"wheel":[90,20,70],"wait":900},
  {"text":"Menu","anims":true,"wait":800},
  {"key":["Escape",60],"wait":600}]}
```

Steps run in order: `wheel` [distance, times, ms between], `click` "css" or [x,y], `text` visible words to press, `hover` [x,y],
`drag` [x1,y1,x2,y2,ms], `key` [name, ms held], `js`, `wait` ms, `until` "expression" (the rest of the step
runs when it turns true). `"init":"code or file.js"` runs before the page's own script. `url` may be a file, found from where the film.json lies. `"maxW":1440` keeps full size. `"anims":true` watches for 700 ms and prints CSS and web animations
with element, duration, delay, curve and keyframes. `start` is the wait before filming; `limit` (100000 ms) ends a film that hangs.

- First film: list what can be pressed and look at the page. A step that prints NOT FOUND or COVERED BY pressed nothing useful.
- Cookie box: decline, or choose only what is necessary. With no such choice, hide the box with a `js` step. Never sign in, book, buy or send a form.
- **Loading sequence:** `"start":0` and one step `{"wait":5000}`, three times. What moves between runs waits for the network; the rest is timed.
  For values, put the recorder below in `init`. Compare from the first change in each capture; there is no press to count from.
- **Phone:** `"w":390,"h":844` (touch, no hover). **Reduced motion:** `"reducedMotion":true`. The rebuild needs reduced motion and keyboard even when the reference lacks them.
- **Interrupted:** a step presses 120 ms after it begins and `anims` takes 700 ms, so for a motion of D ms use `{"click":[x,y],"wait":D/3-120}` twice, without
  `anims`. Under 400 ms, use one `js` step: `el.click(); setTimeout(()=>el.click(), D/3)`. Does it turn round from where it is, jump, or wait?
- **Hover and press:** `{"hover":[x,y],"wait":500}`, then `{"key":["Mouse",400]}` holds the button; leave halfway too. Measure each property by itself: one with a delay stays put before it turns back.
- **"Nothing moves by itself"** needs proof: `document.getAnimations().length` and `[...document.querySelectorAll('video')].map(v=>[v.paused,v.loop])`.
- **Reduced motion** may end in another state than the normal one: compare the end states.
- You may read the public HTML, CSS and script to understand values. Write your own code from the understanding.

## What drives it on scroll?
Jump with `js` `scrollTo(0,Y)` to three positions, wait 2000 ms at each and read the value; then reach the middle one from below.
- Same value at the same Y from both sides: **tied to the scroll**. Note where it starts and ends and whether the element is pinned.
  If it kept moving after the jump, that tail is smoothing: time it to 95 % (t95) and rebuild it as damping, below, with tau = t95/3. It is easily mistaken for a timed animation.
- The page **glides to a place** after a press, with `scroll-behavior:smooth`: the browser's own curve. Record scrollY, the time per distance and where it lands
  (target top minus header and margin). Press again with a real `click` step, since `el.click()` twice does not turn it; the wheel in headless Chrome says nothing about a real one.
- It plays to the same end wherever you stop past a point: **started by the scroll**. Scroll back: does it reverse, stay, or play again?

Compare tied motion by position, not time: `sheet.py ref out.jpg <from y> <to y> 8 --by-y --beside rebuild`, filmed in one direction.

## Motion made by script
`anims` does not see GSAP, canvas or hand-written loops. Record the value while the action runs; the recorder goes before it:

```json
{"js":"window.R=[];{const t0=performance.now();(function f(){const e=document.querySelector('.x');if(!e)return requestAnimationFrame(f);const c=getComputedStyle(e),m=new DOMMatrix(c.transform);R.push([Math.round(performance.now()-t0),+m.m41.toFixed(1),+m.m42.toFixed(1),+m.a.toFixed(3),+c.opacity]);if(R.length<600)requestAnimationFrame(f)})()}"},
{"hover":[100,60],"wait":900},
{"js":"R.filter((r,i,a)=>i&&r.slice(1).join()!==a[i-1].slice(1).join()).join(' ')"}
```
Each row is ms, x, y, scale, opacity, changes only. For a delay, time from the mousedown to the first change, several runs, reference and rebuild alike. Progress p = (value-from)/(to-from) at 25, 50 and 75 % of the time gives the curve. Then ask which kind it is:
- **Fixed duration:** the bezier that meets all three points.
- **Spring** (passes the target and returns): overshoot M = peak beyond target / distance, tp = seconds to the first peak; z = -ln M / sqrt(pi² + ln² M),
  w = pi / (tp·sqrt(1-z²)), stiffness w², damping 2zw at mass 1. Keep position and velocity in your loop, so that a new target midway keeps the
  speed. One overshoot that ends at a fixed time may be a "back" curve instead: interrupt it to tell.
- **Damping** (chases pointer or scroll, long tail): `x += (target-x)*(1-Math.exp(-dt/tau))`, never `x += (target-x)*0.1`, which is twice as fast at 120 Hz.

**GSAP** holds the real values. If `window.gsap` exists, before or during the motion: `gsap.globalTimeline.getChildren(true,true,false).map(t=>[t.targets()[0]?.className,t.duration(),t.delay(),t.vars.ease,JSON.stringify(t.vars.stagger)].join(' | '))`
and `ScrollTrigger.getAll().map(s=>[s.trigger?.className,s.start,s.end,s.vars.scrub,!!s.pin].join(' | '))`. Finished tweens are gone. If it is bundled, search the
public script for `ease:`, `stagger`, `scrub`, `lerp`, `damping`, `stiffness`. **Canvas** has no element: find the variable in the script, or track it, see `game.md`.

## Page changes
Press with `anims`. Rows named `::view-transition` mean the browser does it: `group(name)` is the element that travels, `old` and `new` the exit and
entry. Rebuild with `document.startViewTransition` or `@view-transition{navigation:auto}` and an instant change as fallback. No such rows: it is an
overlay or a script; record both the leaving and the arriving part. Test going back, and pressing again midway.

The recipe: one self-contained HTML file (say so if it fetches a font), filmed at 1280 and 390 wide with every press giving something visible on both, transform, opacity and clip-path where possible, usable without script, still
under reduced motion, no hijacked scrolling unless hijacking is the very thing being learned.
