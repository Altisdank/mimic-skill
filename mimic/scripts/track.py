"""Where one thing is in every frame, and how large, measured from a fixed thing in the scene so that camera motion cancels out. Needs Pillow.
python track.py <capture> <thing> <fixed thing> [tolerance 30] [--crop x,y,w,h as fractions]
thing: its colour r,g,b, or "rest" = all that differs from the first frame (text or an overlay on a still background)
fixed thing: its colour r,g,b, or "screen" = the picture's lower left corner (only when the camera stands still)
Prints: ms, x and height above the fixed thing's top left corner (the thing's feet), the thing's own screen x and y (feet), its width and height.
A place is left empty when it cannot be known: nothing found, or the fixed thing is cut by the left or upper edge, so that its corner is out of sight.
Every pixel of a colour counts: a second thing in that colour, or an effect near it, moves the numbers. Lower the tolerance or crop."""
import json, os, sys
from PIL import Image, ImageChops
args = sys.argv[1:]; crop = None
if "--crop" in args: i = args.index("--crop"); crop = [float(v) for v in args[i + 1].split(",")]; del args[i:i + 2]
if len(args) < 3: sys.exit(__doc__)
thing, fixed = (c if c in ("rest", "screen") else tuple(map(int, c.split(","))) for c in args[1:3]); tol = int(args[3]) if len(args) > 3 else 30
def box(im, what):
    if what == "screen": return (0, im.height, im.width, im.height)
    r, g, b = ImageChops.difference(im, rest if what == "rest" else Image.new("RGB", im.size, what)).split(); most = ImageChops.lighter(ImageChops.lighter(r, g), b)
    return most.point(lambda v: 255 if (v > tol if what == "rest" else v <= tol) else 0).getbbox()
print("ms,x,height,screen_x,screen_y,w,h"); rest = None
with open(os.path.join(args[0], "frames.json")) as f: frames = json.load(f)
for f in frames:
    im = Image.open(os.path.join(args[0], f["name"])).convert("RGB")
    if crop: x, y, w, h = crop; im = im.crop((round(x * im.width), round(y * im.height), round((x + w) * im.width), round((y + h) * im.height)))
    rest = rest or im; p, q = box(im, thing), box(im, fixed); see = fixed == "screen"
    print(f["t"], p[0] - q[0] if p and q and (see or q[0]) else "", q[1] - p[3] if p and q and (see or q[1]) else "", *((p[0], p[3], p[2] - p[0], p[3] - p[1]) if p else ("",) * 4), sep=",")
