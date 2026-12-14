"""Cut innovation-arm.webp into articulated layers for the intro animation.

Image coordinates (1200 x 1224). Each part is saved cropped to its bounding box;
the manifest (offsets + pivots) is printed as JSON for main.js.
"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

SRC = sys.argv[1]
OUT = sys.argv[2]          # folder for part files
DEBUG = sys.argv[3]        # debug overlay png
os.makedirs(OUT, exist_ok=True)

im = Image.open(SRC).convert("RGBA")
W, H = im.size

def blank():
    return Image.new("L", (W, H), 0)

def poly(points, fill=255):
    m = blank(); ImageDraw.Draw(m).polygon(points, fill=fill); return m

def circle(c, r):
    m = blank(); ImageDraw.Draw(m).ellipse([c[0]-r, c[1]-r, c[0]+r, c[1]+r], fill=255); return m

def halfplane(a, b):
    """Pixels on the right-hand side (screen, y-down) of the directed line a->b."""
    big = 5000
    dx, dy = b[0]-a[0], b[1]-a[1]
    n = math.hypot(dx, dy); dx, dy = dx/n, dy/n
    nx, ny = -dy, dx  # right-hand normal in y-down coords
    p1 = (a[0]-dx*big, a[1]-dy*big); p2 = (a[0]+dx*big, a[1]+dy*big)
    return poly([p1, p2, (p2[0]+nx*big, p2[1]+ny*big), (p1[0]+nx*big, p1[1]+ny*big)])

def thick_line(points, width):
    m = blank(); d = ImageDraw.Draw(m)
    d.line(points, fill=255, width=width, joint="curve")
    for p in points: d.ellipse([p[0]-width/2, p[1]-width/2, p[0]+width/2, p[1]+width/2], fill=255)
    return m

add = ImageChops.lighter
def sub(a, b): return ImageChops.subtract(a, b)
def mul(a, b): return ImageChops.multiply(a, b)

# ---- joints -------------------------------------------------------------------
P_SHOULDER = (247, 671)
P_ELBOW = (615, 111)
P_WRIST = (930, 335)
P_LFING = (1020, 488)
P_RFING = (1121, 447)

# ---- region masks -------------------------------------------------------------
# Pillar + pedestal: everything below this curve (hidden behind the shoulder disk in the middle).
base_m = poly([(0, 802), (118, 800), (165, 792), (210, 772), (300, 716), (372, 706),
               (1200, 706), (1200, 1224), (0, 1224)])

hose_path = [(500, 52), (440, 46), (380, 48), (330, 74), (295, 110), (268, 170), (235, 240),
             (205, 300), (188, 332), (158, 372), (118, 424), (80, 482), (46, 552), (26, 622),
             (22, 692), (36, 762), (70, 830), (115, 878), (150, 915), (160, 935)]
hose_m = thick_line(hose_path, 64)
# keep the hose clear of the link/housing it runs beside
hose_m = sub(hose_m, poly([(250, 540), (560, 120), (640, 300), (400, 780)]))
hose_m = sub(hose_m, circle((240, 668), 150))
hose_m = sub(hose_m, circle(P_ELBOW, 112))
hose_m = sub(hose_m, poly([(120, 940), (210, 940), (210, 1224), (120, 1224)]))  # floor connector stays

shoulder_disk = circle((243, 672), 103)
elbow_disk = circle((613, 112), 112)

wrist_side = mul(halfplane((880, 400), (990, 250)), poly([(840, 200), (1200, 200), (1200, 720), (840, 720)]))
left_finger = poly([(980, 462), (1000, 450), (1021, 446), (1052, 497), (1040, 502), (1037, 560),
                    (1070, 588), (1120, 640), (1106, 654), (1084, 657), (1040, 612), (996, 582), (977, 576)])
right_finger = poly([(1099, 416), (1112, 413), (1186, 474), (1200, 520), (1200, 622), (1170, 620),
                     (1150, 616), (1148, 522), (1140, 502), (1108, 484), (1100, 470)])

forearm_zone = add(poly([(640, 0), (1200, 0), (1200, 720), (640, 720)]),
                   poly([(598, 205), (640, 205), (640, 250), (598, 250)]))

alpha = im.getchannel("A")
everything = Image.new("L", (W, H), 255)

grip_m = sub(wrist_side, add(left_finger, right_finger))
fore_m = sub(sub(forearm_zone, wrist_side), elbow_disk)
fore_m = sub(fore_m, hose_m)
upper_m = sub(sub(sub(sub(everything, base_m), hose_m), forearm_zone), add(shoulder_disk, elbow_disk))
upper_m = sub(upper_m, wrist_side)
base_only = sub(sub(base_m, hose_m), shoulder_disk)

# ---- underlays: original pixels kept beneath a moving part, around its joint, so the
# small gaps a rotation opens show plausible surface instead of background.
under_base = mul(poly([(70, 690), (400, 690), (400, 830), (70, 830)]), sub(everything, base_m))
under_base = mul(under_base, sub(everything, hose_m))
under_fore = mul(halfplane((880, 400), (990, 250)), sub(everything, halfplane((905, 418), (1015, 268))))
under_fore = mul(under_fore, poly([(840, 200), (1200, 200), (1200, 720), (840, 720)]))
under_grip = add(mul(left_finger, circle(P_LFING, 48)), mul(right_finger, circle(P_RFING, 44)))

parts = [
    # name, mask, parent, pivot
    ("base", add(base_only, under_base), None, None),
    ("hose", hose_m, "skin", P_SHOULDER),
    ("upper", add(upper_m, shoulder_disk), "shoulder", P_SHOULDER),
    ("fore", add(fore_m, under_fore), "elbow", P_ELBOW),
    ("grip", add(grip_m, under_grip), "wrist", P_WRIST),
    ("fingerL", left_finger, "fingerL", P_LFING),
    ("fingerR", right_finger, "fingerR", P_RFING),
    ("elbowdisk", elbow_disk, "elbow", P_ELBOW),
]

manifest = {"w": W, "h": H, "pivots": {
    "shoulder": P_SHOULDER, "elbow": P_ELBOW, "wrist": P_WRIST,
    "fingerL": P_LFING, "fingerR": P_RFING}, "parts": []}

debug = Image.new("RGBA", (W, H), (255, 255, 255, 255))
colors = {"base": (90, 90, 90), "hose": (255, 0, 255), "upper": (0, 160, 255), "fore": (0, 200, 80),
          "grip": (255, 140, 0), "fingerL": (255, 0, 0), "fingerR": (160, 0, 255), "elbowdisk": (255, 230, 0)}
for name, m, joint, pivot in parts:
    # Layers that have something drawn over them reach 2px under it, so cut lines never
    # show a half-transparent seam; the topmost pieces keep exact cut edges.
    if name not in ("fingerL", "fingerR", "elbowdisk"):
        m = m.filter(ImageFilter.MaxFilter(5))
    a = mul(alpha, m)
    part = im.copy(); part.putalpha(a)
    bbox = a.point(lambda v: 255 if v > 2 else 0).getbbox()
    crop = part.crop(bbox)
    crop.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=88, alpha_quality=95, method=6)
    manifest["parts"].append({"name": name, "x": bbox[0], "y": bbox[1]})
    tint = Image.new("RGBA", (W, H), colors[name] + (0,)); tint.putalpha(a.point(lambda v: v * 0.55))
    debug.alpha_composite(im.copy().convert("RGBA")) if name == "base" else None
    debug.alpha_composite(tint)

d = ImageDraw.Draw(debug)
for p in manifest["pivots"].values():
    d.ellipse([p[0]-6, p[1]-6, p[0]+6, p[1]+6], outline=(0, 0, 0), width=3)
debug.convert("RGB").save(DEBUG)
print(json.dumps(manifest))
