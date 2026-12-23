"""Take a video apart into the same capture format as film.mjs, at its own frame rate. Needs ffmpeg.
python frames.py <video> <capture folder> [from] [to] [width]     from and to: seconds or 0:42.5"""
import json, os, re, subprocess, sys
if len(sys.argv) < 3: sys.exit(__doc__)
def secs(s): return sum(float(x) * 60 ** i for i, x in enumerate(reversed(s.split(":"))))
def run(*c): return subprocess.run(c, capture_output=True, text=True, encoding="utf-8", errors="replace")
src, out = sys.argv[1:3]; a = secs(sys.argv[3]) if len(sys.argv) > 3 else 0; b = secs(sys.argv[4]) if len(sys.argv) > 4 else a + 20; w = int(sys.argv[5]) if len(sys.argv) > 5 else 960
if os.path.isdir(out) and os.listdir(out): sys.exit(f"{out} is not empty: choose a new folder")
p = run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,avg_frame_rate,color_space,color_transfer:format=duration", "-of", "json", src)
info = json.loads(p.stdout or "{}")
if not info.get("streams"): sys.exit("no video in that file: " + p.stderr[-300:])
v = info["streams"][0]; dur = float(info["format"].get("duration", 0)); space = v.get("color_space", "unknown")
# JPEG is read as bt601: convert HD colours, and bring HDR down to an ordinary screen
matrix = "bt709" if space == "bt709" or (space == "unknown" and v["height"] >= 720) else "auto"; hdr = ""
if v.get("color_transfer") in ("smpte2084", "arib-std-b67"):
    matrix = "bt709"; hdr = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"; print("HDR source, tone mapped: mark every colour value E")
os.makedirs(out, exist_ok=True)
r = run("ffmpeg", "-hide_banner", "-ss", str(a), "-to", str(b), "-i", src, "-vf", f"{hdr}scale={w}:-2:in_color_matrix={matrix}:out_color_matrix=bt601:out_range=pc,format=yuvj420p,signalstats,metadata=print:key=lavfi.signalstats.YDIF,scdet=threshold=10,showinfo",
    "-fps_mode", "passthrough", "-q:v", "3", "-start_number", "0", os.path.join(out.replace("%", "%%"), "f%05d.jpg"))
if r.returncode: sys.exit(r.stderr[-1500:])
def ms(pattern): return [round((float(t) + a) * 1000) for t in re.findall(pattern, r.stderr)]
times, cuts = ms(r"showinfo.*? pts_time:\s*([\d.]+)"), ms(r"lavfi\.scd\.time:\s*([\d.]+)")
if not times: sys.exit("no frames in that range: is 'from' past the end of the video?")
change = [float(x) for x in re.findall(r"signalstats\.YDIF=([\d.eE+-]+)", r.stderr)]
with open(os.path.join(out, "frames.json"), "w") as f: json.dump([{"name": f"f{i:05d}.jpg", "t": t, "d": d} for i, (t, d) in enumerate(zip(times, change))], f)
if len(times) <= 300: print("change per frame (ms:amount, 0 = same picture):", " ".join(f"{t}:{d:.1f}" for t, d in zip(times, change)))
else: print("over 300 frames: take a shorter span to see the change per frame")
gaps = [y - x for x, y in zip(times, times[1:])]
if gaps and max(gaps) - min(gaps) > 2: print(f"VARIABLE frame rate, gaps {min(gaps)}-{max(gaps)} ms: count in ms, not frames")
if len(sys.argv) <= 4 and dur > b + 0.05: print(f"ONLY {a:g}-{b:g} s of {dur:.1f} s taken: give from and to for the rest")
from PIL import Image
full = max(v["width"], v["height"]); size = Image.open(os.path.join(out, "f00000.jpg")).size
if max(size) < full: print(f"pictures scaled to {size[0]}x{size[1]}: for sizes in px give the full width, {v['width'] if (size[0] > size[1]) == (v['width'] > v['height']) else v['height']}, as last argument")
print(f"{len(times)} frames, rate {v['avg_frame_rate']}; times are ms from the start of the video"); print("likely hard cuts (ms):", cuts or "none found")
