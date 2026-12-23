"""Contact sheet of a capture, or two captures at the same moments. Needs Pillow.
python sheet.py <capture> <out.jpg> <from ms> <to ms> [count] [--cols 4] [--width px] [--crop x,y,w,h] [--beside <capture 2>] [--offset ms] [--by-y]
With --beside each row of A has the same moments of B under it.
A label is the moment asked for; the picture is what was on screen then.
--offset: how much later the same moment comes in capture 2 (may be negative)
--crop: fractions of the picture, 0,0.7,1,0.2 is a band near the bottom
--by-y: from and to are scroll positions, for motion tied to the scroll"""
import argparse, json, os
from PIL import Image, ImageDraw
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("capture"); p.add_argument("out"); p.add_argument("start", type=int); p.add_argument("end", type=int); p.add_argument("count", type=int, nargs="?", default=16)
p.add_argument("--cols", type=int, default=4); p.add_argument("--width", type=int, help="of one picture; 400, or less from 6 columns"); p.add_argument("--crop"); p.add_argument("--beside"); p.add_argument("--offset", type=int, default=0); p.add_argument("--by-y", action="store_true")
a = p.parse_args()
def load(d, off=0):
    with open(os.path.join(d, "frames.json")) as f: F = [(x["t"], os.path.join(d, x["name"]), x.get("y", 0)) for x in json.load(f)]
    if not F: raise SystemExit(f"{d}: the capture has no frames")
    if not a.by_y and len(F) > 1 and (a.start + off > F[-1][0] or a.end + off < F[0][0]): print(f"NOTE: {d} has frames from {F[0][0]} to {F[-1][0]} ms only, asked for {a.start + off} to {a.end + off}")
    return F
def at(frames, t):  # the last frame painted by then (times are rounded to 1 ms), or the one nearest in scroll
    if a.by_y: return min(frames, key=lambda f: abs(f[2] - t))
    return max((f for f in frames if f[0] <= t + 1), default=frames[0])
A = load(a.capture); times = [round(a.start + i * (a.end - a.start) / max(1, a.count - 1)) for i in range(a.count)]; cols = a.cols
if a.beside:
    B = load(a.beside, 0 if a.by_y else a.offset); cols = min(cols, a.count); cells = []
    for i in range(0, a.count, cols):
        row = times[i:i + cols]; pad = [None] * (cols - len(row))
        cells += [("A", t, at(A, t)) for t in row] + pad + [("B", t + a.offset, at(B, t + a.offset)) for t in row] + pad
else:
    new = [f[0] for f in A if a.start < f[0] <= a.end]
    if not a.by_y and len(new) < a.count: times = [a.start] + new
    elif not a.by_y: print(f"showing {a.count} moments of {len(new)} frames: shorten the span or raise count to see every frame")
    cells = [("", t, at(A, t)) for t in times]
W = a.width or (400 if cols <= 5 else 2000 // cols); ims = [c and Image.open(c[2][1]).convert("RGB") for c in cells]
if a.crop: x, y, w, h = map(float, a.crop.split(",")); ims = [i and i.crop((round(x * i.width), round(y * i.height), round((x + w) * i.width), round((y + h) * i.height))) for i in ims]
ims = [i and i.resize((W, max(1, round(W * i.height / i.width)))) for i in ims]; H = max(i.height for i in ims if i) + 14
S = Image.new("RGB", (cols * (W + 6) - 6, -(-len(ims) // cols) * (H + 6)), "white"); D = ImageDraw.Draw(S)
for i, (c, im) in enumerate(zip(cells, ims)):
    if not c: continue
    (tag, t, f), x, y = c, i % cols * (W + 6), i // cols * (H + 6)
    S.paste(im, (x, y + 14)); D.rectangle([x, y, x + W - 1, y + 13], fill="black"); D.text((x + 3, y + 1), f"{tag} y {f[2]}" if a.by_y else f"{tag} {t} ms", fill="white")
S.save(a.out, quality=85); print(sum(map(bool, ims)), "pictures", S.size)
