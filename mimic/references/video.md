# Video, transitions, edits

    python3 $M/scripts/frames.py <video file> <capture folder> [from] [to] [width]     from and to: seconds or 0:42.5
    python3 $M/scripts/audio.py <video file> [fps]

**Getting the video.** You need the file. A YouTube, TikTok or Instagram link is only an address: their terms restrict downloading and automated viewing, and a
filmed player gives neither the video's own frames nor its sound. If the user has connected a tool made for looking at videos from a link, use it to see what
happens and mark its numbers E. Otherwise ask at once: "Record your screen while that part plays, 60 frames a second with sound, full screen, from 3 seconds before to 3
seconds after, and send me the file. If it is your own video, send the original." Ask for the time in it when it is long. A screen recording repeats and drops
frames: give its durations in ms and mark frame counts E.

**Finding the change.** For up to 300 frames `frames.py` prints how much each frame differs from the last. One spike is a cut, even when the pictures match; a raised stretch is a
transition, from its first to its last raised frame; 0.0 is a repeated frame (freeze, slow motion or a lower frame rate); a lasting step up or down is a change of speed. "Likely hard cuts"
misses match cuts and dissolves and can list one whip as several cuts. Work at the real frame rate and let `sheet.py` show every frame: many transitions last 6 to 14.

- **Transition:** last clean frame of A, first clean frame of B, frames between; what hides the cut (blur, flash, object,
  matching motion, whip); direction and speed on both sides; where in the motion the cut sits.
- **Whole-picture move** (whip, push, shake): fit the last still frame of A, and the first still one of B, onto each frame between: the shift, then scale and turn, with the
  least difference on small copies. Note wind-up, direction, overshoot, and the smear; smear / distance is the shutter. What fills the uncovered edge: more scene, mirror or stretch?
- **Flash or tint:** fit new = old + k·(255 − old) for red, green and blue apart. Unequal k means a coloured light, not white.
- **Match cut:** last A and first B side by side; centre, size and direction of the shape they share, in % of the frame, and the offset.
- **Speed ramp:** speed per frame = how far an object moves / how far it moves at normal speed. Are slow parts repeated, blended or invented frames? Does the sound ramp too?
- **Rhythm:** length of every shot, cuts on, before or after the beat, where the pattern is broken on purpose.
- **Captions, titles:** on a still background `track.py <capture> rest screen` gives place and size per frame, so scale = width / settled width. Capture at full width.
  Words at a time, first frame, highlight, exit, outline; the gap between words from ink to ink, on several phrases. The font itself: `still.md`. To tie them to
  speech you need word times, from a transcript with times; without one, compare with `audio.py` and mark it E.
- **Camera:** pan, push, parallax, handheld; is it real or added in the edit?
- **Colour:** black level, highlights, dominant hues in shadow and light, grain.
- **Sound:** offset = sound start minus cut; positive means the picture comes first. `audio.py` finds sudden rises in level, not the beat: under dense music, check
  that the gaps between them fit one tempo. Say that you measured levels and did not listen.

## Rebuild
The recipe: a script (ffmpeg, Remotion or what the user already works in) that runs on the user's own clips, with times in ms or scaled by the frame rate.
Try it on generated clips of another size, at 30 and at 60 fps (a peak of one frame can fall between two), on one with sound and one without, and on one with a rotation
flag, as phones save them (`ffmpeg -display_rotation 90 -i a.mp4 -c copy b.mp4`). Say how long it takes to render.

Blur a fast move by rendering several moments within each frame and blending them, so that the smear follows the speed; `xfade` with a blur does not do that.

Beat cuts: frame = round(first beat in s · fps + n · 60 / tempo · fps), always counted from zero. Adding rounded shot lengths drifts.

Compare the sheet, the change per frame of both, and the sound offsets of both. Then make a film to play, at the reference's frame rate; it contains the reference, so it stays in the working folder:

    ffmpeg -i ref.mp4 -i mine.mp4 -filter_complex "[0:v]fps=30,scale=-2:720,setpts=PTS-STARTPTS[a];[1:v]fps=30,scale=-2:720,setpts=PTS-STARTPTS[b];[a][b]hstack,format=yuv420p[v]" -map "[v]" -map "1:a?" side.mp4
