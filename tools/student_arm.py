"""Replace the robot car in the student illustration with a small desktop robot arm.

usage: py tools/student_arm.py assets/img/student.webp assets/img/student-arm.webp [debug.png]

Only the car's silhouette is erased. What was behind it (shirt, tie, table) is refilled:
flat areas by diffusion from nearby light pixels, the tie and the table's back edge redrawn.
The arm is drawn in the illustration's ink style (black outlines, flat yellow/blue, hatch
shading), supersampled 4x. The student's fingertips are lifted from the original and laid
back on top, so he is holding the arm: left hand at the elbow, right hand at the gripper.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
DEBUG = sys.argv[3] if len(sys.argv) > 3 else None

INK = (14, 12, 10, 255)
YEL = (250, 200, 20, 255)
YEL_D = (222, 165, 8, 255)
BLU = (24, 70, 150, 255)
BLU_D = (14, 44, 100, 255)
BLU_L = (70, 116, 196, 255)
TIE_B = (16, 66, 142, 255)
TIE_Y = (240, 196, 40, 255)
STEEL = (200, 202, 204, 255)
WHITE = (250, 246, 238, 255)
RED = (200, 42, 32, 255)
BROWN = (110, 70, 40, 255)

TABLE_EDGE = 474.5          # y of the table's back edge line

im = Image.open(SRC).convert("RGBA")
W, H = im.size
orig = np.array(im).astype(np.float32)
rgb = orig[..., :3]

def poly_mask(pts):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return np.array(m) > 0

# ---- 1. the car's silhouette (with a little margin and its shadow) ---------------
car = Image.new("L", (W, H), 0)
ImageDraw.Draw(car).polygon([
    (376, 452), (390, 438), (420, 430), (440, 418), (452, 404), (460, 380), (524, 380),
    (532, 402), (548, 408), (584, 418), (597, 450), (621, 452), (642, 466), (646, 500),
    (636, 536), (604, 540), (560, 546), (505, 550), (478, 560), (446, 556), (434, 532),
    (404, 528), (380, 516), (372, 482)], fill=255)
car = np.array(car.filter(ImageFilter.MaxFilter(3))) > 0

# ---- 2. fingertips that stay in front ---------------------------------------------
# traced by hand along the outside of each finger's ink outline, so every fingertip
# keeps its full outline and nothing of the car comes with it
LEFT_HAND = [(405, 355), (480, 355), (479, 372), (478, 384), (476, 390), (474, 395), (469, 398),
             (462, 398), (461, 407), (455, 408), (446, 409), (438, 411), (428, 413), (415, 413), (405, 413)]
RIGHT_HAND = [(519, 368), (650, 368), (650, 442), (628, 440), (604, 436), (584, 433), (572, 432),
              (566, 431), (557, 431), (552, 430), (546, 429), (543, 424), (540, 421), (533, 421),
              (527, 420), (522, 417), (518, 410), (518, 395)]
hm = Image.new("L", (W, H), 0)
ImageDraw.Draw(hm).polygon(LEFT_HAND, fill=255)
ImageDraw.Draw(hm).polygon(RIGHT_HAND, fill=255)
# inside the outlines keep only skin and ink: stray shirt / car / tie pixels show the arm instead
skinish = (rgb[..., 0] - rgb[..., 2] > 35) & (rgb.sum(2) > 450)
inkish = (rgb.sum(2) < 360) & (orig[..., 3] > 128)      # transparent pixels are not ink
hk = Image.fromarray(((np.array(hm) > 0) & (skinish | inkish)).astype(np.uint8) * 255)
hk = hk.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))        # close pinholes
hands = (np.array(hk) > 0) & (np.array(hm) > 0)
hands_img = Image.fromarray(hands.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(0.35))

# the cut-out left the shirt see-through in places (under the right hand, between fingers);
# make the whole torso area behind the arm solid shirt colour so no faded patches show
SHIRT = np.array([252, 238, 223], np.float32)
torso = poly_mask([(368, 352), (660, 352), (660, 476), (368, 476)])
a = orig[..., 3:4] / 255.0
solid = rgb * a + SHIRT * (1 - a)
orig[torso, :3] = solid[torso]
orig[torso, 3] = 255
im = Image.fromarray(orig.astype(np.uint8), "RGBA")
rgb = orig[..., :3]

# ---- 3. erase and refill ----------------------------------------------------------
erase = car & ~hands
yy = np.arange(H)[:, None] * np.ones((1, W))
alpha = orig[..., 3]
light = (rgb.sum(2) > 690) & (alpha > 250)          # paper / shirt / table, no ink
work = orig.copy()

def diffuse(region, sources, chans, iters=500):
    """fill `region` in channels `chans` from the average of the nearest `sources`"""
    known = sources & ~region
    v = work[..., chans].copy()
    v[region] = 0
    todo = region.copy()
    for _ in range(iters):
        if not todo.any():
            break
        acc = np.zeros_like(v); cnt = np.zeros((H, W), np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            k = np.roll(known, (dy, dx), (0, 1))
            acc += np.roll(v, (dy, dx), (0, 1)) * k[..., None]; cnt += k
        f = todo & (cnt > 0)
        v[f] = acc[f] / cnt[f][:, None]
        known |= f; todo &= ~f
    v = np.array([np.array(Image.fromarray(np.clip(v[..., i], 0, 255).astype(np.uint8)).filter(
        ImageFilter.GaussianBlur(4))) for i in range(v.shape[2])]).transpose(1, 2, 0).astype(np.float32)
    work[..., chans] = np.where(region[..., None], v, work[..., chans])

above = yy < TABLE_EDGE
for zone in (above, ~above):
    diffuse(erase & zone, light & zone & ~car, [0, 1, 2])
    work[erase & zone, 3] = 255                      # the refill is always solid

# the fill comes only from the lightest pixels; shift it to the table's real average tone
# (which includes its faint grain) so no lighter patch shows
near = np.array(Image.fromarray(car.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(31))) > 0
ref = near & ~car & ~above & (alpha > 250) & (rgb.sum(2) > 600)
got = erase & ~above
work[got, :3] += (orig[ref, :3].mean(0) - work[got, :3].mean(0))
base = Image.fromarray(np.clip(work, 0, 255).astype(np.uint8), "RGBA")
base.paste(im, (0, 0), hands_img)

# ---- 4. drawing helpers (4x supersampled layer) -----------------------------------
S = 4
layer = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
d = ImageDraw.Draw(layer)
P = lambda pts: [(x * S, y * S) for x, y in pts]
LW = int(2.8 * S)

def shape(pts, fill, width=LW):
    d.polygon(P(pts), fill=fill)
    d.line(P(pts + [pts[0], pts[1]]), fill=INK, width=width, joint="curve")

def ellipse(cx, cy, rx, ry, fill, width=LW):
    d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=fill,
              outline=INK if width else None, width=width)

def line(pts, width=LW, fill=INK):
    d.line(P(pts), fill=fill, width=int(width), joint="curve")

def hatch(poly, spacing=4.5, slope=1.4, width=1.1, fill=INK):
    """diagonal hatching clipped to a polygon"""
    global layer, d
    mask = Image.new("L", layer.size, 0)
    ImageDraw.Draw(mask).polygon(P(poly), fill=255)
    hl = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    hd = ImageDraw.Draw(hl)
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    y0, y1 = min(ys), max(ys)
    x = min(xs) - (y1 - y0) / slope
    while x < max(xs):
        hd.line([(x * S, y1 * S), ((x + (y1 - y0) / slope) * S, y0 * S)], fill=fill, width=int(width * S))
        x += spacing
    hl.putalpha(Image.fromarray(np.minimum(np.array(hl.getchannel("A")), np.array(mask))))
    layer.alpha_composite(hl)
    d = ImageDraw.Draw(layer)

def screw(x, y, r=2.2):
    ellipse(x, y, r, r, STEEL, width=int(1.2 * S))
    line([(x - r * .6, y + r * .6), (x + r * .6, y - r * .6)], width=1.0 * S)

def servo(cx, cy, w, h, depth, horn=True):
    """blue hobby servo seen from the side: front face, top and right faces receding up-right"""
    x, y = cx - w / 2, cy - h / 2
    dx, dy = depth * 0.8, -depth * 0.5
    shape([(x + w, y), (x + w + dx, y + dy), (x + w + dx, y + h + dy), (x + w, y + h)], BLU_D)
    shape([(x, y), (x + dx, y + dy), (x + w + dx, y + dy), (x + w, y)], BLU_L)
    shape([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], BLU)
    for ex in (x - 4, x + w):                                   # mounting ears
        shape([(ex, cy - 3), (ex + 4, cy - 3), (ex + 4, cy + 3), (ex, cy + 3)], BLU, width=int(1.6 * S))
    d.rounded_rectangle(P([(x + w * .18, y + h * .62), (x + w * .82, y + h * .84)]), radius=S,
                        fill=WHITE, outline=INK, width=int(1.2 * S))
    if horn:
        ellipse(cx, cy - h * .12, w * .24, w * .24, WHITE, width=int(1.8 * S))
        screw(cx, cy - h * .12, 2.0)

def link(a, b, width, holes=(0.3, 0.7)):
    """flat yellow bracket from a to b, shaded along its lower edge"""
    (ax, ay), (bx, by) = a, b
    vx, vy = bx - ax, by - ay
    n = (vx * vx + vy * vy) ** 0.5
    nx, ny = -vy / n * width / 2, vx / n * width / 2
    shape([(ax + nx, ay + ny), (bx + nx, by + ny), (bx - nx, by - ny), (ax - nx, ay - ny)], YEL)
    k = 0.45                                                    # shaded strip on the +n side
    hatch([(ax + nx, ay + ny), (bx + nx, by + ny), (bx + nx * k, by + ny * k), (ax + nx * k, ay + ny * k)])
    line([(ax + nx, ay + ny), (bx + nx, by + ny)])
    for t in holes:
        ellipse(ax + vx * t, ay + vy * t, width * .14, width * .14, INK, width=0)
    for t in (0.06, 0.94):
        line([(ax + vx * t - nx * .55, ay + vy * t - ny * .55), (ax + vx * t + nx * .1, ay + vy * t + ny * .1)],
             width=1.2 * S, fill=YEL_D)

# ---- 5. tie (its lower end was behind the car) and the table's back edge --------------
tie = [(415, 402), (461, 402), (465, TABLE_EDGE), (409, TABLE_EDGE)]
d.polygon(P(tie), fill=TIE_B)
for x0 in (442, 482, 402, 362):                                 # stripes: x = x0 - 1.2 (y - 420)
    sx = lambda y, o: x0 + o - 1.2 * (y - 420)
    band = [(sx(390, 0), 390), (sx(390, 8), 390), (sx(TABLE_EDGE, 8), TABLE_EDGE), (sx(TABLE_EDGE, 0), TABLE_EDGE)]
    mk = Image.new("L", layer.size, 0); ImageDraw.Draw(mk).polygon(P(tie), fill=255)
    st = Image.new("RGBA", layer.size, (0, 0, 0, 0)); ImageDraw.Draw(st).polygon(P(band), fill=TIE_Y)
    st.putalpha(Image.fromarray(np.minimum(np.array(st.getchannel("A")), np.array(mk))))
    layer.alpha_composite(st)
d = ImageDraw.Draw(layer)
line([(415, 402), (409, TABLE_EDGE)]); line([(461, 402), (465, TABLE_EDGE)])
line([(368, TABLE_EDGE), (650, TABLE_EDGE)], width=2.4 * S)

# ---- 6. the arm ----------------------------------------------------------------------
BASE_C = (506, 506)
SHOULDER = (506, 466)
ELBOW = (462, 407)
WRIST = (546, 404)

# faint wood-grain dashes over the refilled table, so it has the same texture as the rest
rng = np.random.default_rng(7)
for _ in range(26):
    gx, gy = rng.uniform(372, 640), rng.uniform(480, 552)
    if 412 < gx < 600 and 486 < gy < 540:                     # under the base plate anyway
        continue
    ln = rng.uniform(10, 34)
    line([(gx, gy), (gx + ln, gy + rng.uniform(-0.6, 0.6))], width=rng.uniform(0.7, 1.3) * S,
         fill=(150, 125, 100, int(rng.uniform(50, 110))))

# contact shadow, hatched like the rest of the drawing
shadow = [(430, 532), (600, 532), (616, 548), (440, 551)]
hatch(shadow, spacing=3.6, slope=0.9, width=1.0, fill=(60, 45, 30, 170))

# base plate: thin yellow board with corner screws
top = [(446, 494), (570, 494), (590, 526), (426, 526)]
front = [(426, 526), (590, 526), (590, 535), (426, 535)]
shape(front, YEL_D)
hatch(front, spacing=3.5)
shape(top, YEL)
for x, y in ((455, 499), (561, 499), (439, 520), (577, 520)):
    screw(x, y)
for i in range(5):
    ellipse(462 + i * 16, 513, 1.8, 1.2, INK, width=0)

# small blue controller board on the plate, front-right
shape([(536, 505), (568, 505), (576, 521), (530, 521)], BLU)
for i in range(4):
    d.rectangle(P([(540 + i * 7, 508), (543 + i * 7, 512)]), fill=INK)
ellipse(566, 516, 2.4, 1.8, RED, width=int(1.2 * S))

# turntable: blue drum with a yellow top
cx, cy = BASE_C
ellipse(cx, cy, 34, 9, BLU_D)
d.rectangle(P([(cx - 34, cy - 12), (cx + 34, cy)]), fill=BLU_D)
line([(cx - 34, cy - 12), (cx - 34, cy)]); line([(cx + 34, cy - 12), (cx + 34, cy)])
hatch([(cx + 12, cy - 12), (cx + 34, cy - 12), (cx + 34, cy + 2), (cx + 12, cy + 6)], spacing=3.5)
ellipse(cx, cy - 12, 34, 9, YEL)
ellipse(cx, cy - 12, 16, 4.5, YEL_D, width=int(1.6 * S))

# shoulder: U-bracket up from the turntable holding the shoulder servo
shape([(cx - 22, cy - 14), (cx - 16, SHOULDER[1] - 4), (cx + 16, SHOULDER[1] - 4), (cx + 22, cy - 14)], YEL)
hatch([(cx + 6, cy - 14), (cx + 12, SHOULDER[1] - 4), (cx + 16, SHOULDER[1] - 4), (cx + 22, cy - 14)])
servo(SHOULDER[0], SHOULDER[1], 30, 24, 10)

# cable from the board up along the upper arm
line([(548, 507), (540, 500), (520, 484), (503, 462), (488, 440), (476, 424)], width=2.2 * S, fill=RED)
line([(548, 510), (538, 503), (517, 487), (500, 465), (485, 443), (473, 427)], width=2.2 * S, fill=BROWN)

# upper arm, elbow servo, forearm
link((SHOULDER[0], SHOULDER[1] - 3), ELBOW, 18)
servo(ELBOW[0], ELBOW[1], 26, 20, 8)
link((ELBOW[0] + 6, ELBOW[1] - 3), WRIST, 14, holes=(0.35, 0.65))

# wrist servo + gripper (claws pointing down-right, toward the right hand)
servo(WRIST[0], WRIST[1], 20, 16, 6, horn=False)
wx, wy = WRIST
shape([(wx + 8, wy - 4), (wx + 20, wy - 2), (wx + 20, wy + 10), (wx + 8, wy + 8)], YEL_D, width=int(2.2 * S))
claw_u = [(wx + 19, wy - 1), (wx + 34, wy + 2), (wx + 44, wy + 10), (wx + 40, wy + 13), (wx + 31, wy + 8), (wx + 19, wy + 5)]
claw_d = [(wx + 19, wy + 6), (wx + 30, wy + 13), (wx + 37, wy + 24), (wx + 32, wy + 26), (wx + 25, wy + 18), (wx + 17, wy + 11)]
shape(claw_d, YEL); shape(claw_u, YEL)

# highlights
line([(SHOULDER[0] - 12, SHOULDER[1] - 9), (SHOULDER[0] - 12, SHOULDER[1] + 8)], width=1.4 * S, fill=(255, 255, 255, 190))
line([(450, 497), (566, 497)], width=1.2 * S, fill=(255, 246, 200, 220))

layer = layer.resize((W, H), Image.LANCZOS)

# ---- 7. composite: refilled picture -> arm -> fingertips -------------------------------
out = base.copy()
out.alpha_composite(layer)
out.paste(im, (0, 0), hands_img)
out.save(OUT, "WEBP", quality=92, method=6)

if DEBUG:
    bg = Image.new("RGBA", (W, H), (255, 255, 255, 255)); bg.alpha_composite(out)
    bg.crop((340, 340, 680, 580)).resize((1020, 720), Image.LANCZOS).convert("RGB").save(DEBUG)
