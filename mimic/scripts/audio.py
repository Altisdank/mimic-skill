"""Where sounds start in a video or sound file, in ms and frames. Needs ffmpeg.
python audio.py <file> [fps]     finds sharp jumps in level, not the beat"""
import array, math, subprocess, sys
if len(sys.argv) < 2: sys.exit(__doc__)
src = sys.argv[1]; fps = float(sys.argv[2]) if len(sys.argv) > 2 else 30; N = 240  # 5 ms at 48 kHz
r = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "48000", "-af", "aresample=async=1:first_pts=0", "-f", "s16le", "-"], capture_output=True)
if b"does not contain any stream" in r.stderr: sys.exit("this file has no sound track")
if r.returncode or not r.stdout: sys.exit("no sound found: " + r.stderr.decode(errors="replace")[-300:])
a = array.array("h", r.stdout); last = -99
level = [20 * math.log10(max(1, math.sqrt(sum(x * x for x in a[i:i + N]) / N)) / 32768) for i in range(0, len(a) - N + 1, N)]
for i, v in enumerate(level):
    before = sorted(level[max(0, i - 20):i]) or [-90]
    if v > -30 and v - before[len(before) // 2] > 9 and i - last > 20: print(f"{i * 5:7d} ms  frame {round(i * 5 * fps / 1000):5d}  {v:5.1f} dB"); last = i
if last < 0: print("no sharp start louder than -30 dB")
