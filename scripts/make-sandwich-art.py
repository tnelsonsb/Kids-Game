# Creates the SANDWICH flat drawings in art/flat/sandwich/ (and its hub tile in art/flat/ui/).
# After running it, `npm run draw-art` adds the shading. Run from the project folder:
#   python scripts/make-sandwich-art.py
#
# A slice of bread on a cutting board (seen from above): spread the butter, add the
# fillings, put the top slice on (squish!), cut it into four, and Bear eats a piece.
# The bread sits in the middle of a bigger see-through picture, so fillings near the
# edge can peek out from under the top slice.
import math
import re

from artlib import FACE, INK, read, recolor, sparkle, svg, to, writer
from artlib import sticker as _sticker

OUT = 'art/flat/sandwich'
write = writer(OUT)

CRUST = '#c98a4a'
CRUMB = '#fff1d0'
TOAST = '#f6d79a'
BUTTER = '#ffd75e'


def bread_path(cx, cy, w, h):
    """A slice of bread: square-ish with the round bumpy top every kid knows."""
    x0, x1 = cx - w / 2, cx + w / 2
    y1 = cy + h / 2
    top = cy - h / 2 + h * 0.22
    c, b, n, m = w * 0.056, w * 0.074, w * 0.015, w * 0.019  # corner, bump, notch, curve (scale with size)
    return (f'M {x0 + c:.1f} {y1} Q {x0} {y1} {x0} {y1 - c:.1f} L {x0 + n:.1f} {top} '
            f'C {x0 - b:.1f} {top - h * 0.12:.1f} {x0 + m:.1f} {cy - h / 2} {cx - w * 0.2:.1f} {cy - h / 2} '
            f'Q {cx} {cy - h / 2 - h * 0.04:.1f} {cx + w * 0.2:.1f} {cy - h / 2} '
            f'C {x1 - m:.1f} {cy - h / 2} {x1 + b:.1f} {top - h * 0.12:.1f} {x1 - n:.1f} {top} '
            f'L {x1} {y1 - c:.1f} Q {x1} {y1} {x1 - c:.1f} {y1} Z')


def slice_svg(inner, extra=''):
    return svg(640, 640, f'<path d="{bread_path(326, 332, 540, 540)}" fill="{INK}" opacity="0.18"/>'
                         f'<path d="{bread_path(320, 320, 540, 540)}" fill="{CRUST}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
                         f'<path d="{bread_path(320, 326, 480, 478)}" fill="{inner}"/>{extra}')


holes = ''.join(f'<ellipse cx="{320 + math.cos(i * 2.39) * (40 + i * 41 % 170):.0f}" cy="{330 + math.sin(i * 2.39) * (40 + i * 41 % 170):.0f}" rx="{4 + i % 3 * 2}" ry="{3 + i % 2 * 2}" fill="#ecd3a2" opacity="0.8"/>' for i in range(22))
write('bread', slice_svg(CRUMB, holes))
write('bread-top', slice_svg(TOAST, holes.replace('#ecd3a2', '#e0b56e')
                             + '<path d="M 150 200 Q 190 130 290 110" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.5"/>'))

# ---- the cutting board ------------------------------------------------------------------------
grain = ''.join(f'<path d="M {60 + i * 70} 80 Q {80 + i * 70} 380 {50 + i * 70} 680" fill="none" stroke="#c98a4a" stroke-width="5" opacity="0.45"/>' for i in range(10))
write('board', svg(760, 760, f'<rect x="22" y="26" width="728" height="724" rx="60" fill="{INK}" opacity="0.18"/>'
                   f'<rect x="12" y="12" width="728" height="724" rx="60" fill="#e8b878" stroke="{INK}" stroke-width="10"/>{grain}'
                   f'<circle cx="376" cy="70" r="22" fill="#c98a4a" stroke="{INK}" stroke-width="6"/>'))
write('serving-plate', recolor(read('pizza/serving-plate'), to(110), 0.2))

# ---- tools: a butter knife (spreads AND cuts), the butter dish --------------------------------
write('knife', svg(140, 420, f'<rect x="50" y="10" width="40" height="170" rx="20" fill="#ff9a3d" stroke="{INK}" stroke-width="7"/>'
                   f'<rect x="58" y="174" width="24" height="26" fill="#b8c2cf" stroke="{INK}" stroke-width="5"/>'
                   f'<path d="M 42 198 L 98 198 L 98 380 Q 98 410 70 410 Q 42 410 42 380 Z" fill="#d7dee8" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                   '<path d="M 56 214 L 56 380" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>'))
write('dish-back', recolor(read('pizza/sauce-pot-back'), to(48), 0.3))
write('dish-front', recolor(read('pizza/sauce-pot-front'), to(48), 0.3))
# Spread brush: a flat butter-yellow blob (stamped many times; stays flat, no shading).
write('spread-splat', svg(100, 100, f'<path d="M 50 6 C 76 6 94 24 94 50 C 94 76 76 94 50 94 C 24 94 6 76 6 50 C 6 24 24 6 50 6 Z" fill="{BUTTER}" opacity="0.95"/>'))

# ---- fillings -------------------------------------------------------------------------------
cheese_holes = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffc933"/>' for x, y, r in [(40, 46, 10), (88, 40, 7), (66, 78, 12), (104, 92, 8), (36, 100, 7)])
write('fill-cheese', svg(140, 140, f'<rect x="12" y="12" width="116" height="116" rx="12" fill="#ffe066" stroke="{INK}" stroke-width="6" transform="rotate(6 70 70)"/>{cheese_holes}'))
write('fill-ham', svg(140, 140, f'<path d="M 70 10 C 108 10 132 36 130 70 C 128 108 100 130 66 130 C 30 130 8 104 10 70 C 12 34 34 10 70 10 Z" fill="#ff9aa6" stroke="{INK}" stroke-width="6"/>'
                       '<path d="M 70 26 C 98 26 116 46 114 70 C 112 98 92 114 66 114 C 40 114 24 96 26 70 C 28 44 44 26 70 26 Z" fill="#ffb8c0"/>'
                       '<path d="M 40 60 Q 60 50 84 58" fill="none" stroke="#ff7f8e" stroke-width="5" stroke-linecap="round"/>'))
leaf = 'M 70 8 Q 92 14 100 30 Q 126 30 128 54 Q 140 72 126 90 Q 130 116 104 122 Q 92 138 70 130 Q 48 138 36 122 Q 10 116 14 90 Q 0 72 12 54 Q 14 30 40 30 Q 48 14 70 8 Z'
write('fill-lettuce', svg(140, 140, f'<path d="{leaf}" fill="#7bd65a" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                           '<path d="M 70 22 L 70 120 M 70 60 L 40 44 M 70 60 L 100 44 M 70 90 L 38 80 M 70 90 L 102 80" fill="none" stroke="#c4f0a8" stroke-width="5" stroke-linecap="round"/>'))
seeds = ''.join(f'<ellipse cx="{55 + 24 * math.cos(a):.1f}" cy="{55 + 24 * math.sin(a):.1f}" rx="4" ry="6" fill="#fff6c8" transform="rotate({math.degrees(a):.0f} {55 + 24 * math.cos(a):.1f} {55 + 24 * math.sin(a):.1f})"/>' for a in (i / 6 * math.tau for i in range(6)))
write('fill-tomato', svg(110, 110, f'<circle cx="55" cy="55" r="48" fill="#ff4d4d" stroke="{INK}" stroke-width="6"/><circle cx="55" cy="55" r="36" fill="#ff8080"/>{seeds}'))
write('fill-cucumber', svg(96, 96, f'<circle cx="48" cy="48" r="42" fill="#3e9a3a" stroke="{INK}" stroke-width="6"/><circle cx="48" cy="48" r="32" fill="#c8f0a0"/>'
                            + ''.join(f'<ellipse cx="{48 + 14 * math.cos(a):.1f}" cy="{48 + 14 * math.sin(a):.1f}" rx="3" ry="5" fill="#f4ffe0"/>' for a in (i / 5 * math.tau for i in range(5)))))
write('fill-egg', svg(110, 110, f'<ellipse cx="55" cy="55" rx="48" ry="44" fill="#ffffff" stroke="{INK}" stroke-width="6"/><circle cx="55" cy="57" r="24" fill="#ffc933" stroke="#f0a820" stroke-width="3"/>'))
write('fill-pickle', svg(110, 80, f'<ellipse cx="55" cy="40" rx="48" ry="32" fill="#6aa84f" stroke="{INK}" stroke-width="6"/><ellipse cx="55" cy="40" rx="36" ry="22" fill="#a8d878"/>'
                          + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#f4ffe0"/>' for x, y in [(38, 34), (54, 46), (70, 34), (48, 30), (64, 48)])))
write('fill-avocado', svg(110, 130, f'<path d="M 55 10 C 80 10 88 40 94 64 C 102 100 84 122 55 122 C 26 122 8 100 16 64 C 22 40 30 10 55 10 Z" fill="#3e7a2e" stroke="{INK}" stroke-width="6"/>'
                           '<path d="M 55 22 C 74 22 80 46 84 66 C 90 96 76 110 55 110 C 34 110 20 96 26 66 C 30 46 36 22 55 22 Z" fill="#c8e88a"/>'
                           f'<circle cx="55" cy="78" r="18" fill="#a8683a" stroke="{INK}" stroke-width="4"/>'))

# ---- bins and rooms, recolored from the pizza's ---------------------------------------------
write('bin-back', recolor(read('pizza/bin-back'), to(100), 0.25))
write('bin-front', recolor(read('pizza/bin-front'), to(100), 0.25))


def room_hue(h, l, s):
    if 15 <= h <= 70:
        if l > 0.8:
            return 95  # walls -> fresh lettuce green
        if l > 0.55:
            return 40  # counters -> butter yellow
        return 15  # cupboards -> tomato red
    return None


for room in ['kitchen', 'dining']:
    t = recolor(read(f'bg/{room}'), room_hue, 0.12)  # the dining room keeps its red-and-white picnic tablecloth
    t = re.sub(r'(<linearGradient id="front".*?</linearGradient>)', lambda m: recolor(m.group(1), to(100), 0.1), t, flags=re.S)
    write(f'bg-{room}', t)

# ---- step icons -----------------------------------------------------------------------------


def icon(name, body, bg='#fff6ea'):
    write(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


def mini_bread(cx, cy, s, fill=CRUMB):
    return f'<path d="{bread_path(cx, cy, 50 * s, 50 * s)}" fill="{CRUST}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="{bread_path(cx, cy + 1, 40 * s, 40 * s)}" fill="{fill}"/>'


icon('spread', mini_bread(42, 48, 1) + f'<ellipse cx="42" cy="50" rx="12" ry="9" fill="{BUTTER}"/><path d="M 56 54 L 72 22" stroke="#b8c2cf" stroke-width="7" stroke-linecap="round"/><path d="M 56 54 L 72 22" stroke="{INK}" stroke-width="2" stroke-linecap="round" opacity="0.4"/>')
icon('fillings', f'<path d="M 22 30 L 66 30 L 64 66 L 24 66 Z" fill="#ffe066" stroke="{INK}" stroke-width="4" stroke-linejoin="round" transform="rotate(8 45 48)"/><circle cx="54" cy="56" r="14" fill="#ff4d4d" stroke="{INK}" stroke-width="3"/>')
icon('lid', mini_bread(45, 52, 1, TOAST) + f'<path d="M 45 10 L 45 24 M 38 18 L 45 25 L 52 18" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
icon('cut', mini_bread(45, 48, 1, TOAST) + f'<path d="M 26 26 L 64 70" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><path d="M 26 26 L 64 70" stroke="{INK}" stroke-width="2" stroke-dasharray="4 4"/>')
icon('serve', f'<ellipse cx="45" cy="66" rx="32" ry="9" fill="#fff" stroke="{INK}" stroke-width="3"/>'
              f'<path d="M 22 60 L 68 60 L 22 24 Z" fill="{TOAST}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 24 56 L 62 56" stroke="#7bd65a" stroke-width="5"/>')

# ---- a sandwich half seen from the side (tile + stickers) ------------------------------------


def side_sandwich(cx, cy, s):
    """A triangle sandwich half standing up, its fillings showing. (cx, cy) = bottom middle."""
    w, h = 120 * s, 150 * s

    def tri(dy, fill, stroke=True):
        return (f'<path d="M {cx - w} {cy + dy} L {cx + w} {cy + dy} L {cx - w} {cy + dy - h} Z" fill="{fill}" '
                + (f'stroke="{INK}" stroke-width="{6 * s:.1f}" stroke-linejoin="round"' if stroke else '') + '/>')
    out = tri(0, CRUST) + tri(-6 * s, TOAST, False)
    # Fillings along the cut edge (the long slanted side).
    layers = [('#7bd65a', 15), ('#ff4d4d', 13), ('#ffe066', 12), ('#ff9aa6', 14)]
    off = 0
    for color, th in layers:
        off += th
        out += (f'<path d="M {cx - w + off * s * 0.4} {cy - h + off * s * 1.6} L {cx + w - off * s * 1.4} {cy - off * s * 0.3} '
                f'L {cx + w - (off + th) * s * 1.4} {cy - (off + th) * s * 0.3} L {cx - w + (off + th) * s * 0.4} {cy - h + (off + th) * s * 1.6} Z" fill="{color}"/>')
    out += f'<path d="M {cx - w} {cy} L {cx + w} {cy} L {cx - w} {cy - h} Z" fill="none" stroke="{INK}" stroke-width="{7 * s:.1f}" stroke-linejoin="round"/>'
    return out


write('tile-sandwich', svg(340, 340, f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/><rect x="14" y="10" width="312" height="306" rx="64" fill="#b8ecff" stroke="{INK}" stroke-width="10"/>'
                           f'<ellipse cx="170" cy="262" rx="130" ry="24" fill="#ffffff" stroke="{INK}" stroke-width="7"/>'
                           + side_sandwich(170, 252, 1.0) + '<path d="M50 70 Q80 36 130 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'), folder='art/flat/ui')


def sticker(name, body, bg='#fff6ea'):
    _sticker(write, name, body, bg)


def inner(name):
    """An existing drawing's insides, to place on a sticker."""
    return read(f'sandwich/{name}').split('>', 1)[1].rsplit('</svg>', 1)[0]


sticker('sticker-sandwich', side_sandwich(122, 172, 0.68) + sparkle(178, 70, 14, '#ffd84d'), '#e8f6ff')
sticker('sticker-cheese', f'<g transform="translate(40 40) scale(1.15)">{inner("fill-cheese")}</g>' + FACE(120, 116, 1.3), '#fff6e0')
sticker('sticker-lettuce', f'<g transform="translate(36 36) scale(1.2)">{inner("fill-lettuce")}</g>', '#eaffea')
sticker('sticker-tomato', f'<g transform="translate(40 40) scale(1.45)">{inner("fill-tomato")}</g>' + FACE(120, 122, 1.2), '#fff0f0')
lunchbox = (f'<path d="M 92 84 Q 92 60 120 60 Q 148 60 148 84" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            f'<rect x="56" y="84" width="128" height="96" rx="18" fill="#ff7a5c" stroke="{INK}" stroke-width="7"/>'
            f'<rect x="56" y="112" width="128" height="14" fill="#ffb3a1"/><rect x="108" y="104" width="24" height="26" rx="6" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>')
sticker('sticker-lunchbox', lunchbox, '#e8f6ff')
basket = (f'<path d="M 72 108 Q 120 30 168 108" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M 72 108 Q 120 30 168 108" fill="none" stroke="#e8b878" stroke-width="8" stroke-linecap="round"/>'
          f'<path d="M 50 104 L 190 104 L 172 184 L 68 184 Z" fill="#d9a066" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
          + ''.join(f'<path d="M {60 + i * 20} 112 L {74 + i * 16} 178" stroke="#b97f45" stroke-width="5"/>' for i in range(7))
          + f'<path d="M 54 104 L 186 104 L 182 124 L 58 124 Z" fill="#ff4d4d" stroke="{INK}" stroke-width="5"/>'
          + ''.join(f'<rect x="{62 + i * 30}" y="106" width="14" height="16" fill="#ffffff"/>' for i in range(4)))
sticker('sticker-picnic', basket, '#eaffea')
print('sandwich art written to', OUT)
