# Shared helpers for the food art scripts (make-rainbow-art.py, make-cupcake-art.py,
# make-smoothie-art.py): writing SVGs, recoloring an existing drawing into new colors,
# and a few shapes every food uses (stars, sparkles, a little smiley face).
import colorsys
import math
import os
import re

SRC = 'art/flat'
INK = '#4a2c1d'  # the brown outline color used everywhere


def svg(w, h, body):
    """A whole SVG picture of size w x h."""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'


def read(name):
    """An existing flat drawing, e.g. read('pizza/oven-body')."""
    return open(f'{SRC}/{name}.svg', encoding='utf8').read()


def writer(out):
    """A write(name, svg) function that saves into the folder `out` (made if needed)."""
    os.makedirs(out, exist_ok=True)

    def write(name, s, folder=out):
        os.makedirs(folder, exist_ok=True)
        open(f'{folder}/{name}.svg', 'w', encoding='utf8').write(s)

    return write


def hexrgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgbhex(c):
    return '#' + ''.join(f'{max(0, min(255, round(v * 255))):02x}' for v in c)


def recolor(text, hue_for, pastel=0.2):
    """Moves every colour (not the outline, not white/near-white) to the hue that
    hue_for(hue, lightness, saturation) returns (None = keep), and makes it a bit pastel."""
    def sub(m):
        h = m.group(0)
        if h.lower() in (INK, '#fff', '#ffffff', '#000', '#000000'):
            return h
        r, g, b = hexrgb(h)
        hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
        if ss < 0.18 and ll > 0.85:
            return h
        nh = hue_for(hh * 360, ll, ss)
        if nh is None:
            return h
        return rgbhex(colorsys.hls_to_rgb((nh % 360) / 360, ll + (1 - ll) * pastel, min(1, ss * 0.95 + 0.05)))
    return re.sub(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b', sub, text)


def to(hue):
    """A hue_for that sends every colour to one hue."""
    return lambda h, l, s: hue


def star_path(cx, cy, r1, r2, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        a = math.radians(rot + i * 180 / n)
        pts.append(f'{cx + r * math.cos(a):.1f} {cy + r * math.sin(a):.1f}')
    return 'M ' + ' L '.join(pts) + ' Z'


def sparkle(x, y, r, color='#ffffff'):
    """A four-pointed twinkle."""
    return (f'<path d="M {x} {y - r} Q {x + r * 0.18} {y - r * 0.18} {x + r} {y} Q {x + r * 0.18} {y + r * 0.18} {x} {y + r} '
            f'Q {x - r * 0.18} {y + r * 0.18} {x - r} {y} Q {x - r * 0.18} {y - r * 0.18} {x} {y - r} Z" fill="{color}" opacity="0.9"/>')


def FACE(cx, cy, s=1):
    """Two dot eyes and a little smile."""
    return (f'<circle cx="{cx - 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/><circle cx="{cx + 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/>'
            f'<path d="M {cx - 6 * s} {cy + 7 * s} Q {cx} {cy + 12 * s} {cx + 6 * s} {cy + 7 * s}" fill="none" stroke="{INK}" stroke-width="{3 * s}" stroke-linecap="round"/>')


def sticker(write, name, body, bg='#fff6ea'):
    """A round reward sticker (white rim, colored middle) with `body` drawn on it."""
    write(name, svg(240, 240, f'<circle cx="122" cy="126" r="110" fill="{INK}" opacity="0.18"/><circle cx="120" cy="120" r="110" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                    f'<circle cx="120" cy="120" r="94" fill="{bg}"/>{body}'))
