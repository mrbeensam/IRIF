"""Build the theme-adaptive browser-tab favicon from the existing IRIF mark artwork.

usage: py tools/make_favicon.py

Sources (unchanged brand artwork, same shape, two colours):
  assets/img/irif-mark-ink.png   black mark  -> light system theme
  assets/img/irif-mark.png       white mark  -> dark system theme
Output (assets/img/favicon/):
  favicon.svg        both marks; a prefers-color-scheme rule inside picks one (Chrome, Edge, Firefox)
  favicon-light.png  32x32 black mark, fallback for browsers without SVG favicons (Safari)
  favicon-dark.png   32x32 white mark, same, for dark mode
  favicon.ico        16/32/48 black mark, for very old browsers
The mark is centred on a transparent square canvas, keeping its proportions.
"""
import base64
import io
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
OUT = IMG / "favicon"
OUT.mkdir(exist_ok=True)

ink = Image.open(IMG / "irif-mark-ink.png").convert("RGBA")
white = Image.open(IMG / "irif-mark.png").convert("RGBA")
assert ink.size == white.size
W, H = ink.size


def square(mark, size, pad=0.04):
    """the mark scaled to fit a size x size transparent square, centred"""
    inner = size * (1 - 2 * pad)
    k = inner / max(W, H)
    w, h = max(1, round(W * k)), max(1, round(H * k))
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.alpha_composite(mark.resize((w, h), Image.LANCZOS), ((size - w) // 2, (size - h) // 2))
    return canvas


def png_b64(im):
    buf = io.BytesIO()
    im.convert("LA").save(buf, "PNG", optimize=True)        # one colour + alpha: grey+alpha is enough
    return base64.b64encode(buf.getvalue()).decode()


# SVG: embed each mark at 256 px wide (plenty for any tab / bookmark size), centred in a square viewBox
EMB_W = 192
EMB_H = round(H * EMB_W / W)
emb = lambda m: png_b64(m.resize((EMB_W, EMB_H), Image.LANCZOS))
S = EMB_W
y = (S - EMB_H) / 2
svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}" width="{S}" height="{S}">
  <style>
    .on-dark {{ display: none; }}
    @media (prefers-color-scheme: dark) {{
      .on-light {{ display: none; }}
      .on-dark {{ display: inline; }}
    }}
  </style>
  <image class="on-light" x="0" y="{y:g}" width="{EMB_W}" height="{EMB_H}" href="data:image/png;base64,{emb(ink)}"/>
  <image class="on-dark" x="0" y="{y:g}" width="{EMB_W}" height="{EMB_H}" href="data:image/png;base64,{emb(white)}"/>
</svg>
"""
(OUT / "favicon.svg").write_text(svg, encoding="utf-8")

square(ink, 32).save(OUT / "favicon-light.png", optimize=True)
square(white, 32).save(OUT / "favicon-dark.png", optimize=True)
square(ink, 48).save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

for f in sorted(OUT.iterdir()):
    print(f.name, f.stat().st_size, "bytes")
