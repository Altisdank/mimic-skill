# Games

Test one input at a time, from rest, on flat ground, and repeat it three times; if the three differ, find out what varies.
Single-player and offline play only. Do not play online matches with other people by script, and do not touch anti-cheat.

## A game in the browser
Film it as in `web.md`, with `"fps":60`: the game's clock is then stepped, so **one saved frame is one game frame** however slow this
machine is. Without it, times in a heavy game cannot be trusted. Keys can be held and overlapped:

    {"url":"...","fps":60,"start":15000,"limit":300000,"steps":[{"keys":[["ArrowRight",0,1500],["Space",400,33]],"wait":500}]}

Each entry is [key, start ms, held ms] from the start of the step; 33 ms is 2 frames. `Mouse` holds the left button where the last `hover` was.
An input lands in frame round(ms · fps / 1000) of the step and shows in the next at the earliest. During `start` the game runs in real time, so anything that already turns or idles is in another
place every time: begin the input with `until`, or read the first change in each capture and set `--offset` for that pair.
A second of play takes several seconds to film. Tried on Godot, three.js and canvas games. `setTimeout`, `Date.now`, CSS animation, workers and
sound are not stepped, and a game inside a frame must be opened at its own address. So check first that the same input gives the same distance in two films;
if not, leave `fps` out and mark times E. There is no mouse look and no gamepad.

**Reading the game's state** beats tracking pixels, above all with painted art or a camera that turns, tilts or zooms. In a page's script: `js` can wrap a global draw or update function
and push position, speed, camera and counts to a list each frame, and `{"until":"player.onGround&&aim===target","keys":[["Mouse",0,33]]}` presses on a state. When nothing is global, use `init`:
three.js sends every renderer to `window.__THREE_DEVTOOLS__ = new EventTarget()` as an `observe` event, whose `detail.render` can be wrapped to log the camera (one call per pass: keep the main camera).
Public script, and an engine package that the page downloads openly, may be opened to read values (S), unless the
game's terms forbid it; stop at anything encrypted or protected. Film to confirm them.

**From pixels, never measure a player against the screen:** the camera moves too. Measure against something fixed in the level, in the same frame:

    python3 $M/scripts/track.py <capture> 255,60,60 40,220,150 [tolerance] [--crop 0,0.1,1,0.9]

It takes a colour found only on the player and one found only on the fixed thing, and leaves a value empty when the fixed thing is cut at that edge; crop to one
platform when several share a colour. A jump of one frame in the numbers is a tracking error.

## The project itself is at hand
Read the values first (character script, inspector values, physics tick, camera, input map) and mark them S. Then, in a copy, log position, velocity, grounded and
camera on each physics tick with scripted input. Godot: `godot --path <copy> --write-movie out.avi --fixed-fps 60 --quit-after <frames>`, under
`xvfb-run` without a screen, since `--headless` draws nothing. Unity: `Time.captureFramerate`, log in FixedUpdate. Unreal: `-UseFixedTimeStep -FPS=60`, log in Tick.
None of these commands was tried for this skill. If the engine is missing, say so and hand over the script.

**Neither is possible, or you play too badly:** ask for a screen recording at 60 frames per second with sound, and use `video.md`.

## What to measure
In **player heights** or tiles and in seconds, so that the numbers survive another scale.
- **Movement:** time to top speed, stopping distance, turn time, ground against air.
- **Jump:** height, rise and fall time (rarely equal), hang at the top, greatest fall speed, landing. Hold for 2, 6, 12, 18 and 36 frames and compare heights.
  A claim that holding, or anything else, changes nothing must be tested past every time limit in the game.
  *Late jump:* leave a ledge and press n frames later, until it fails. *Early press:* press n frames before landing, until it is ignored.
- **Camera**, seen as the fixed thing's place on screen: how far the player goes before it moves (dead zone), time to close 63 % of the gap after a stop
  (tau), steady lead while running, what it does on a jump, zoom or field of view against speed.
- **Hit:** frames where both stand still, flash frames, shake (peak, frames to half, direction), knock-back, frames from press to first change.
  film.mjs records no sound: use a recording with sound, or write "sound not measured".
- **Vehicle:** speed-up, braking, turn radius at a quarter, half and full speed, steering ramp in and back. Drift: what starts it, angle between heading and travel (E unless seen
  from above or logged), speed kept, how grip returns. With keys only, the analogue steering is unknown: say so.
- **Menus:** as on the web, plus how the controller focus moves.

As a controller: rise gravity = 2h/up², take-off speed = 2h/up, fall gravity = 2h/down² (not with a fall-speed cap or glide).

## Rebuild
Separate the **rule** (what the game does) from the **juice** (what makes it felt). Turn off one part at a time in your
rebuild to learn which one carries the feeling; that list is often the most useful thing in the skill.

The recipe: a small playable scene with every number as a named value at the top, in the engine the user works in; with none known, one HTML canvas file.
Simulate at a fixed step (60 or 120 a second), or the jump height changes with the screen. Drawing between steps is smoother but shows everything up to one step later: do it if the
reference does, never for the frame of the press. Lengths follow from one named figure height, so that the scene can be scaled. Draw your own level. Smooth with `1-exp(-dt/tau)`.

Prove it: same input on both, track both, compare height and x frame by frame. Good enough is landing within 1 frame and height and distance within 5 %, for tap
and for hold. Then give the user the scene, with a key that switches each juice part off, and ask what still feels different. Until somebody has
played it, write "matched by measurement, not played by a person".
