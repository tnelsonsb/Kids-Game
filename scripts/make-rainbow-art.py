# One-off helper that created the RAINBOW PIZZA flat drawings in art/flat/rainbow/.
# (Kept so the look can be regenerated or tweaked; after running it, `npm run draw-art`
# adds the shading.) Run from the project folder:  python scripts/make-rainbow-art.py
#
# - Tools, oven, bins, board and rooms are RECOLORED copies of the pizza drawings
#   (pastel "magic" colors), so they keep exactly the same shapes and sizes.
# - Dough, sauce, cheese, toppings, stickers are NEW drawings.
import colorsys
import math
import os
import re

SRC = 'art/flat'
OUT = 'art/flat/rainbow'
os.makedirs(OUT, exist_ok=True)
INK = '#4a2c1d'


def hexrgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgbhex(c):
    return '#' + ''.join(f'{max(0, min(255, round(v * 255))):02x}' for v in c)


def recolor(svg, hue_for, pastel=0.25):
    """Moves every coloured (not outline, not grey) colour to a new hue, a bit pastel."""
    def sub(m):
        h = m.group(0)
        if h.lower() in (INK, '#fff', '#ffffff', '#000', '#000000'):
            return h
        r, g, b = hexrgb(h)
        hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
        if ss < 0.18 and ll > 0.85:  # near-white stays
            return h
        new_h = hue_for(hh * 360, ll, ss)
        if new_h is None:
            return h
        ll2 = ll + (1 - ll) * pastel
        ss2 = min(1, ss * 0.95 + 0.05)
        return rgbhex(colorsys.hls_to_rgb((new_h % 360) / 360, ll2, ss2))
    return re.sub(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b', sub, svg)


def read(name):
    return open(f'{SRC}/{name}.svg', encoding='utf8').read()


def write(name, svg):
    open(f'{OUT}/{name}.svg', 'w', encoding='utf8').write(svg)


def to(hue):
    return lambda h, l, s: hue


# ---- recolored tools -----------------------------------------------------------
for name, hue in [
    ('pizza/sauce-pot-back', 285), ('pizza/sauce-pot-front', 285),
    ('pizza/cheese-bowl', 325), ('pizza/bin-back', 265), ('pizza/bin-front', 265),
    ('pizza/oven-door', 300), ('pizza/oven-timer', 330), ('pizza/cutter-handle', 280),
    ('pizza/ladle', 295),
]:
    write(name.split('/')[1], recolor(read(name), to(hue)))
# The oven: mint body with a pink door (above), magic purple chimney.
write('oven-body', recolor(read('pizza/oven-body'), lambda h, l, s: 165 if l > 0.35 else 280))
# The board: a pink candy board.
write('pizza-board', recolor(read('pizza/pizza-board'), to(330), 0.35))
# Step icons: every colour shifted into the rainbow palette, pastel.
for icon in ['dough', 'sauce', 'cheese', 'toppings', 'bake', 'slice', 'serve']:
    write(f'step-{icon}', recolor(read(f'ui/step-{icon}'), lambda h, l, s: (h + 250) % 360, 0.2))

# ---- rooms: lavender walls, pink counters, mint cupboards, plus a rainbow and clouds ----
RAINBOW = ['#ff6b8a', '#ffa64d', '#ffe14d', '#6fdc8c', '#5cb8ff', '#a77bff']


def rainbow_arc(cx, cy, r, w):
    parts = []
    for i, c in enumerate(RAINBOW):
        rr = r - i * w
        parts.append(f'<path d="M {cx - rr} {cy} A {rr} {rr} 0 0 1 {cx + rr} {cy}" fill="none" stroke="{c}" stroke-width="{w + 1}" opacity="0.9"/>')
    return ''.join(parts)


def cloud(x, y, s):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M -90 30 C -120 30 -120 -10 -88 -14 C -84 -50 -30 -60 -14 -32 '
            f'C 0 -70 70 -64 74 -20 C 110 -22 116 30 84 30 Z" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/></g>')


def sparkle(x, y, r, color='#ffffff'):
    return (f'<path d="M {x} {y - r} Q {x + r * 0.18} {y - r * 0.18} {x + r} {y} Q {x + r * 0.18} {y + r * 0.18} {x} {y + r} '
            f'Q {x - r * 0.18} {y + r * 0.18} {x - r} {y} Q {x - r * 0.18} {y - r * 0.18} {x} {y - r} Z" fill="{color}" opacity="0.9"/>')


def room_hue(h, l, s):
    if 15 <= h <= 70:  # creams, oranges, woods
        if l > 0.8:
            return 270  # walls -> lavender
        if l > 0.55:
            return 330  # counters -> pink
        return 165  # cupboards -> mint
    return None


for room in ['kitchen', 'kitchen-oven', 'dining']:
    hue = room_hue
    if room == 'dining':  # the red-and-white tablecloth goes pink-and-white
        hue = lambda h, l, s: 325 if (h < 15 or h > 345) else room_hue(h, l, s)
    svg = recolor(read(f'bg/{room}'), hue, 0.15)
    extra = rainbow_arc(560, 760, 430, 34) + cloud(170, 700, 1.1) + cloud(930, 690, 0.9)
    extra += ''.join(sparkle(x, y, r) for x, y, r in [(300, 260, 26), (760, 180, 20), (1180, 320, 30), (520, 470, 16), (1400, 600, 22), (90, 420, 18)])
    if room == 'dining':
        extra = rainbow_arc(1000, 900, 520, 36) + cloud(500, 820, 1.0) + cloud(1480, 820, 1.0) + ''.join(
            sparkle(x, y, r) for x, y, r in [(250, 520, 22), (820, 300, 26), (1250, 520, 20), (1700, 480, 24)])
    # Cupboard fronts go mint (not pink like the counter).
    svg = re.sub(r'(<linearGradient id="front".*?</linearGradient>)', lambda m: recolor(m.group(1), to(165), 0.1), svg, flags=re.S)
    # Put the decorations after the wall and its tile/dot pattern (the first two full-size
    # rects at the top level), behind everything else.
    i = svg.index('</defs>')
    for _ in range(2):
        i = svg.index('/>', svg.index('<rect', i)) + 2
    write(f'bg-{room}', svg[:i] + extra + svg[i:])

# ---- dough: pink dough with rainbow swirls; flat dough with a candy rainbow crust ----


def swirl_lines(cx, cy, rx, ry, n=3):
    out = []
    for i in range(n):
        c = RAINBOW[(i * 2) % len(RAINBOW)]
        out.append(f'<path d="M {cx - rx * 0.6} {cy - ry * (0.3 - i * 0.25)} Q {cx} {cy - ry * (0.55 - i * 0.25)} {cx + rx * 0.6} {cy - ry * (0.3 - i * 0.25)}" '
                   f'fill="none" stroke="{c}" stroke-width="{max(6, rx * 0.06):.0f}" stroke-linecap="round" opacity="0.85"/>')
    return ''.join(out)


write('dough-ball', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260" width="300" height="260">'
      f'<ellipse cx="150" cy="140" rx="132" ry="108" fill="#ffd3ea" stroke="{INK}" stroke-width="9"/>{swirl_lines(150, 140, 132, 108)}</svg>')
write('dough-medium', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 420" width="480" height="420">'
      f'<ellipse cx="240" cy="215" rx="222" ry="190" fill="#ffd3ea" stroke="{INK}" stroke-width="10"/>{swirl_lines(240, 215, 222, 190)}</svg>')


def annulus(cx, cy, r0, r1, a0, a1):
    p = lambda r, a: (cx + r * math.cos(a), cy + r * math.sin(a))
    x0, y0 = p(r1, a0)
    x1, y1 = p(r1, a1)
    x2, y2 = p(r0, a1)
    x3, y3 = p(r0, a0)
    return (f'M {x0:.1f} {y0:.1f} A {r1} {r1} 0 0 1 {x1:.1f} {y1:.1f} L {x2:.1f} {y2:.1f} '
            f'A {r0} {r0} 0 0 0 {x3:.1f} {y3:.1f} Z')


segs = []
N = 18
for i in range(N):
    a0 = i / N * math.tau - math.pi / 2
    a1 = (i + 1) / N * math.tau - math.pi / 2
    segs.append(f'<path d="{annulus(320, 320, 262, 308, a0, a1)}" fill="{RAINBOW[i % 6]}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')
write('dough-flat', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640">'
      f'<circle cx="324" cy="330" r="306" fill="{INK}" opacity="0.2"/>{"".join(segs)}'
      f'<circle cx="320" cy="320" r="262" fill="#fff0f8" stroke="{INK}" stroke-width="6"/></svg>')

# ---- unicorn sauce (stays flat: it's stamped many times) and stardust cheese ----
write('sauce-splat', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 110" width="110" height="110">'
      '<path d="M55 8 C78 8 100 26 100 52 C100 82 80 102 54 102 C26 102 8 82 10 54 C12 26 32 8 55 8 Z" fill="#ff6fc0"/></svg>')
SHRED = ['#ffb3d9', '#b3f0d0', '#d9c2ff', '#fff3a3']
for i, c in enumerate(SHRED):
    write(f'cheese-shred-{i + 1}', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 18" width="46" height="18">'
          f'<rect x="3" y="3" width="40" height="12" rx="6" fill="{c}" stroke="{INK}" stroke-width="2.5" transform="rotate({(-8, 6, -4, 10)[i]} 23 9)"/></svg>')
blobs = []
for i in range(14):
    a = i * 2.4
    r = 60 + (i * 47) % 170
    x, y = 280 + math.cos(a) * r, 280 + math.sin(a) * r
    blobs.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{46 + i % 3 * 10}" ry="{34 + i % 4 * 6}" fill="{SHRED[i % 4]}" opacity="0.92"/>')
write('cheese-melted', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 560" width="560" height="560">'
      '<circle cx="280" cy="280" r="250" fill="#fff6fb" opacity="0.88"/>' + ''.join(blobs) +
      ''.join(sparkle(280 + math.cos(i) * (40 + i * 17 % 190), 280 + math.sin(i) * (40 + i * 17 % 190), 9) for i in range(12)) + '</svg>')

# ---- magic toppings ----


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'


def star_path(cx, cy, r1, r2, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        a = math.radians(rot + i * 180 / n)
        pts.append(f'{cx + r * math.cos(a):.1f} {cy + r * math.sin(a):.1f}')
    return 'M ' + ' L '.join(pts) + ' Z'


FACE = lambda cx, cy, s=1: (f'<circle cx="{cx - 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/><circle cx="{cx + 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/>'
                            f'<path d="M {cx - 6 * s} {cy + 7 * s} Q {cx} {cy + 12 * s} {cx + 6 * s} {cy + 7 * s}" fill="none" stroke="{INK}" stroke-width="{3 * s}" stroke-linecap="round"/>')
write('topping-star', svg(110, 110, f'<path d="{star_path(55, 58, 50, 22)}" fill="#ffe14d" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>' + FACE(55, 58)))
write('topping-moon', svg(100, 100, f'<path d="M 64 10 A 42 42 0 1 0 92 70 A 34 34 0 1 1 64 10 Z" fill="#fff3a3" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                         f'<circle cx="34" cy="60" r="5" fill="#f2d86b"/><circle cx="48" cy="80" r="4" fill="#f2d86b"/>'))
write('topping-heart', svg(100, 92, f'<path d="M50 86 C14 60 4 36 18 20 C30 6 46 12 50 26 C54 12 70 6 82 20 C96 36 86 60 50 86 Z" fill="#ff5fa2" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'))
drop = 'M 50 6 C 66 34 86 52 86 70 C 86 92 66 104 50 104 C 34 104 14 92 14 70 C 14 52 34 34 50 6 Z'
write('topping-drop', svg(100, 110, f'<clipPath id="dc"><path d="{drop}"/></clipPath><path d="{drop}" fill="{RAINBOW[0]}"/>'
                         f'<g clip-path="url(#dc)">' + ''.join(f'<rect x="0" y="{30 + i * 14}" width="100" height="15" fill="{c}"/>' for i, c in enumerate(RAINBOW[1:])) +
                         f'</g><path d="{drop}" fill="none" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'))
write('topping-cloud', svg(110, 80, f'<path d="M22 64 C6 64 6 40 24 38 C22 18 46 10 58 24 C68 6 98 12 96 36 C110 40 108 64 92 64 Z" fill="#ffffff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>' + FACE(56, 46, 0.8)))
gem = 'M 30 14 L 70 14 L 90 38 L 50 92 L 10 38 Z'
write('topping-gem', svg(100, 100, f'<path d="{gem}" fill="#a77bff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                        f'<path d="M 10 38 L 90 38 M 30 14 L 40 38 L 50 92 L 60 38 L 70 14" fill="none" stroke="{INK}" stroke-width="3" opacity="0.6"/>'))
write('topping-mushroom', svg(110, 100, f'<rect x="40" y="48" width="30" height="44" rx="12" fill="#fff6e6" stroke="{INK}" stroke-width="6"/>'
                             f'<path d="M8 56 C8 24 30 8 55 8 C80 8 102 24 102 56 Z" fill="#ff7ab8" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                             '<circle cx="34" cy="34" r="8" fill="#fff"/><circle cx="62" cy="24" r="7" fill="#fff"/><circle cx="80" cy="42" r="6" fill="#fff"/>'))
write('topping-comet', svg(110, 100, '<path d="M 8 84 Q 40 70 62 46" fill="none" stroke="#5cb8ff" stroke-width="16" stroke-linecap="round" opacity="0.7"/>'
                          '<path d="M 18 92 Q 46 80 64 58" fill="none" stroke="#a77bff" stroke-width="10" stroke-linecap="round" opacity="0.7"/>'
                          f'<circle cx="74" cy="36" r="26" fill="#7cdcff" stroke="{INK}" stroke-width="6"/>' + sparkle(74, 36, 12)))

# ---- stickers ----


def sticker(name, body, bg='#fff0fa'):
    write(name, svg(240, 240, f'<circle cx="122" cy="126" r="110" fill="{INK}" opacity="0.18"/><circle cx="120" cy="120" r="110" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                    f'<circle cx="120" cy="120" r="94" fill="{bg}"/>{body}'))


sticker('sticker-rainbow-pizza', ''.join(f'<path d="M60 70 Q120 44 180 70 L120 196 Z" fill="{c}" transform="translate(0 {i * 3})" />' for i, c in enumerate([])) +
        f'<path d="M60 70 Q120 44 180 70 L120 196 Z" fill="#ffd3ea" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        + ''.join(f'<path d="M {56 + i * 0} {64 + i * 5} Q 120 {38 + i * 5} {184} {64 + i * 5}" fill="none" stroke="{c}" stroke-width="6" stroke-linecap="round"/>' for i, c in enumerate(RAINBOW))
        + f'<path d="{star_path(108, 112, 14, 6)}" fill="#ffe14d" stroke="{INK}" stroke-width="3"/><circle cx="134" cy="134" r="8" fill="#a77bff" stroke="{INK}" stroke-width="3"/>')
sticker('sticker-rainbow', rainbow_arc(120, 150, 80, 12) + cloud(70, 150, 0.45) + cloud(170, 150, 0.45), '#e8f6ff')
sticker('sticker-star', f'<path d="{star_path(120, 124, 70, 30)}" fill="#ffe14d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>' + FACE(120, 124, 1.5), '#f0e8ff')
sticker('sticker-moon', f'<path d="M 138 46 A 70 70 0 1 0 186 150 A 56 56 0 1 1 138 46 Z" fill="#fff3a3" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>' + sparkle(170, 78, 14, '#ffe14d'), '#2e2a6b')
sticker('sticker-heart', f'<path d="M120 190 C60 148 46 108 70 82 C88 64 112 72 120 92 C128 72 152 64 170 82 C194 108 180 148 120 190 Z" fill="#ff5fa2" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>' + FACE(120, 120, 1.4), '#ffe8f2')
sticker('sticker-gem', f'<path d="M 86 64 L 154 64 L 186 104 L 120 188 L 54 104 Z" fill="#a77bff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        f'<path d="M 54 104 L 186 104 M 86 64 L 102 104 L 120 188 L 138 104 L 154 64" fill="none" stroke="{INK}" stroke-width="4" opacity="0.6"/>', '#e8fff4')
print('rainbow art written to', OUT)
