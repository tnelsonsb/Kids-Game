# Creates the CUPCAKE flat drawings in art/flat/cupcake/ (and its hub tile in art/flat/ui/).
# After running it, `npm run draw-art` adds the shading. Run from the project folder:
#   python scripts/make-cupcake-art.py
#
# Mix batter in a bowl (seen from above) with a spoon, pour it into a 4-cup pan, bake,
# then decorate each cupcake separately (frosting color, sprinkles, treats).
import colorsys
import math
import os
import re

SRC = 'art/flat'
OUT = 'art/flat/cupcake'
os.makedirs(OUT, exist_ok=True)
INK = '#4a2c1d'
SPRINKLES = ['#ff5fa2', '#ffa64d', '#ffe14d', '#6fdc8c', '#5cb8ff', '#a77bff']


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'


def write(name, s, folder=OUT):
    open(f'{folder}/{name}.svg', 'w', encoding='utf8').write(s)


def read(name):
    return open(f'{SRC}/{name}.svg', encoding='utf8').read()


def hexrgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgbhex(c):
    return '#' + ''.join(f'{max(0, min(255, round(v * 255))):02x}' for v in c)


def recolor(text, hue_for, pastel=0.2):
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


to = lambda hue: (lambda h, l, s: hue)
FACE = lambda cx, cy, s=1: (f'<circle cx="{cx - 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/><circle cx="{cx + 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/>'
                            f'<path d="M {cx - 6 * s} {cy + 7 * s} Q {cx} {cy + 12 * s} {cx + 6 * s} {cy + 7 * s}" fill="none" stroke="{INK}" stroke-width="{3 * s}" stroke-linecap="round"/>')


def star_path(cx, cy, r1, r2, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        a = math.radians(rot + i * 180 / n)
        pts.append(f'{cx + r * math.cos(a):.1f} {cy + r * math.sin(a):.1f}')
    return 'M ' + ' L '.join(pts) + ' Z'


# ---- mixing bowl (seen from above), spoon, pouring bowl (side), pan and cups -------------
BATTER = '#fff0b8'
write('bowl-top', svg(640, 640, f'<circle cx="326" cy="334" r="306" fill="{INK}" opacity="0.2"/>'
                     f'<circle cx="320" cy="320" r="304" fill="#7cc8ff" stroke="{INK}" stroke-width="9"/>'
                     f'<circle cx="320" cy="320" r="262" fill="#d9eeff" stroke="{INK}" stroke-width="6"/>'
                     f'<path d="M 120 190 Q 170 110 270 80" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.6"/>'))


def batter_disk(extra):
    return svg(500, 500, f'<circle cx="250" cy="250" r="236" fill="{BATTER}" stroke="#e8c870" stroke-width="5"/>{extra}')


def ring_dots(n, base, spread, rmin, rstep, color, op, step=2.1, mod=170):
    return ''.join(
        f'<circle cx="{250 + math.cos(i * step) * (base + i * spread % mod):.0f}" cy="{250 + math.sin(i * step) * (base + i * spread % mod):.0f}" '
        f'r="{rmin + i % 4 * rstep}" fill="{color}" opacity="{op}"/>' for i in range(n))


egg = f'<ellipse cx="300" cy="200" rx="44" ry="36" fill="#ffd23d" stroke="{INK}" stroke-width="4"/><ellipse cx="290" cy="192" rx="14" ry="10" fill="#fff6c8"/>'
chips = ''.join(f'<path d="M {170 + i * 40} {300 + (i % 2) * 30} l 10 -14 l 10 14 Z" fill="#6b3a1e"/>' for i in range(4))
write('mix-1', batter_disk(ring_dots(14, 40, 29, 14, 5, '#ffffff', 0.95) + egg + chips))
swirl = ''.join(f'<path d="M {250 + r} 250 A {r} {r * 0.9} 0 1 1 {250 - r} 250" fill="none" stroke="#f2d488" stroke-width="10" stroke-linecap="round" opacity="0.9"/>' for r in (60, 120, 180))
write('mix-2', batter_disk(swirl + ring_dots(7, 60, 31, 9, 4, '#ffffff', 0.9, 2.4, 150)))
write('mix-3', batter_disk('<path d="M 330 250 A 80 72 0 1 1 170 250 A 50 45 0 1 1 270 250" fill="none" stroke="#f2d488" stroke-width="10" stroke-linecap="round"/>'
                           '<path d="M 110 150 Q 150 100 220 84" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.6"/>'))
# Wooden spoon, seen from above: the round end is at the bottom (that's where the finger is).
write('spoon', svg(140, 460, f'<rect x="58" y="10" width="26" height="320" rx="13" fill="#d9a066" stroke="{INK}" stroke-width="7"/>'
                     f'<ellipse cx="70" cy="380" rx="54" ry="70" fill="#d9a066" stroke="{INK}" stroke-width="8"/>'
                     '<ellipse cx="70" cy="384" rx="34" ry="48" fill="#c7884a"/>'))
# Pouring bowl, seen from the side, spout on the left.
write('bowl-side', svg(380, 260, f'<ellipse cx="196" cy="58" rx="168" ry="34" fill="{BATTER}" stroke="{INK}" stroke-width="8"/>'
                         f'<path d="M 28 58 Q 34 236 196 240 Q 358 236 364 58 Q 196 112 28 58 Z" fill="#7cc8ff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                         f'<path d="M 30 50 Q 6 44 4 62 Q 16 66 34 66 Z" fill="#7cc8ff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                         '<path d="M 70 110 Q 90 190 170 210" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.6"/>'))
# Cupcake pan (top-down) with four wells; the cups sit in the wells.
wells = ''.join(f'<circle cx="{380 + dx}" cy="{330 + dy}" r="128" fill="#8b98a8" stroke="{INK}" stroke-width="6"/>' for dx in (-160, 160) for dy in (-150, 150))
write('pan', svg(760, 660, f'<rect x="14" y="20" width="732" height="632" rx="70" fill="{INK}" opacity="0.18"/>'
                   f'<rect x="10" y="10" width="740" height="630" rx="70" fill="#c3ccd8" stroke="{INK}" stroke-width="9"/>{wells}'))
# One paper cup (top-down) in a well, the batter in it, and its baked top.
n = 28
pts = []
for i in range(n * 2):
    a = i / (n * 2) * math.tau
    r = 118 if i % 2 == 0 else 109
    pts.append(f'{120 + r * math.cos(a):.1f} {120 + r * math.sin(a):.1f}')
pleats = ''.join(f'<path d="M {120 + 92 * math.cos(a):.1f} {120 + 92 * math.sin(a):.1f} L {120 + 110 * math.cos(a):.1f} {120 + 110 * math.sin(a):.1f}" stroke="#ffffff" stroke-width="4" opacity="0.7"/>'
                 for a in (i / n * math.tau for i in range(n)))
write('cup', svg(240, 240, f'<path d="M {" L ".join(pts)} Z" fill="#ff9ad5" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>{pleats}'
                   f'<circle cx="120" cy="120" r="92" fill="#ffe3f2" stroke="{INK}" stroke-width="5"/>'))
write('cup-batter', svg(190, 190, f'<circle cx="95" cy="95" r="88" fill="{BATTER}" stroke="#e8c870" stroke-width="5"/>'
                          '<path d="M 40 70 Q 60 40 100 32" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity="0.6"/>'))
cr = ''.join(f'<circle cx="{95 + math.cos(i * 2.4) * (12 + i * 13 % 66):.0f}" cy="{95 + math.sin(i * 2.4) * (12 + i * 13 % 66):.0f}" r="{2 + i % 3}" fill="#c98a3c" opacity="0.8"/>' for i in range(16))
write('cup-baked', svg(200, 200, f'<circle cx="100" cy="100" r="94" fill="#e9a04e" stroke="{INK}" stroke-width="5"/><circle cx="96" cy="94" r="78" fill="#f5c16f"/>{cr}'
                         '<path d="M 40 66 Q 64 34 104 26" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity="0.45"/>'))
# Frosting: a WHITE blob (stays flat), tinted to the chosen color in the game.
write('frosting-blob', svg(70, 70, '<path d="M35 4 C52 4 66 16 66 34 C66 54 52 66 34 66 C16 66 4 54 5 34 C6 16 18 4 35 4 Z" fill="#ffffff"/>'))
# Piping bag in two parts: the white frosting inside (tinted in the game) and the bag itself.
write('bag-fill', svg(200, 300, '<path d="M 52 60 L 148 60 L 118 200 L 82 200 Z" fill="#ffffff"/><path d="M 92 236 L 108 236 L 104 268 L 100 276 L 96 268 Z" fill="#ffffff"/>'))
write('bag-body', svg(200, 300, f'<path d="M 40 30 L 160 30 L 112 236 L 88 236 Z" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                        f'<path d="M 40 30 L 160 30 L 152 64 L 48 64 Z" fill="#ffffff" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                        f'<rect x="30" y="16" width="140" height="30" rx="14" fill="#5cb8ff" stroke="{INK}" stroke-width="8"/>'
                        f'<path d="M 86 234 L 114 234 L 108 262 L 92 262 Z" fill="#c7d3e0" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                        '<path d="M 62 80 L 74 180" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>'))
write('sprinkle-jar', recolor(read('pizza/cheese-bowl'), to(205), 0.15))
for i, c in enumerate(SPRINKLES[:4]):
    write(f'sprinkle-{i + 1}', svg(30, 12, f'<rect x="2" y="2" width="26" height="8" rx="4" fill="{c}" stroke="{INK}" stroke-width="1.5" transform="rotate({(-20, 35, 70, -55)[i]} 15 6)"/>'))

# ---- toppings ------------------------------------------------------------------------------
write('topping-cherry', svg(100, 110, f'<path d="M 50 50 Q 56 20 78 8" fill="none" stroke="#5a8a2a" stroke-width="6" stroke-linecap="round"/>'
                           f'<circle cx="48" cy="68" r="34" fill="#e8243c" stroke="{INK}" stroke-width="6"/>'))
write('topping-strawberry', svg(100, 100, f'<path d="M 50 92 C 20 74 10 44 22 30 C 34 18 66 18 78 30 C 90 44 80 74 50 92 Z" fill="#ff4d5e" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                               f'<path d="M 30 26 L 40 12 L 50 22 L 60 12 L 70 26 Z" fill="#6fcf5a" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                               + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="2.5" ry="4" fill="#ffe680"/>' for x, y in [(38, 44), (56, 42), (46, 58), (64, 58), (52, 74), (34, 62)])))
write('topping-blueberry', svg(80, 80, f'<circle cx="40" cy="42" r="32" fill="#4d6bd9" stroke="{INK}" stroke-width="6"/><path d="M 32 24 L 40 32 L 48 24" fill="none" stroke="#2c3e8a" stroke-width="5" stroke-linecap="round"/>'))
write('topping-chip', svg(80, 80, f'<path d="M 40 8 C 52 26 70 44 70 56 C 70 70 56 74 40 74 C 24 74 10 70 10 56 C 10 44 28 26 40 8 Z" fill="#6b3a1e" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'))
write('topping-heart', svg(90, 84, f'<path d="M45 78 C12 56 4 34 16 20 C28 6 42 12 45 24 C48 12 62 6 74 20 C86 34 78 56 45 78 Z" fill="#ff9ad5" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'))
write('topping-gummy', svg(90, 110, f'<circle cx="45" cy="34" r="24" fill="#6fdc8c" stroke="{INK}" stroke-width="5"/><circle cx="26" cy="14" r="9" fill="#6fdc8c" stroke="{INK}" stroke-width="5"/>'
                         f'<circle cx="64" cy="14" r="9" fill="#6fdc8c" stroke="{INK}" stroke-width="5"/><ellipse cx="45" cy="76" rx="28" ry="30" fill="#6fdc8c" stroke="{INK}" stroke-width="5"/>' + FACE(45, 34, 0.8)))
write('topping-marshmallow', svg(90, 80, f'<rect x="12" y="14" width="66" height="54" rx="20" fill="#fff6fb" stroke="{INK}" stroke-width="6"/><path d="M 20 30 Q 45 22 70 30" fill="none" stroke="#ffd1e8" stroke-width="5" stroke-linecap="round"/>'))
write('topping-star', svg(100, 100, f'<path d="{star_path(50, 52, 44, 20)}" fill="#ffb347" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'))

# ---- tools and rooms, recolored from the pizza's ----------------------------------------
write('bin-back', recolor(read('pizza/bin-back'), to(205), 0.25))
write('bin-front', recolor(read('pizza/bin-front'), to(205), 0.25))


def room_hue(h, l, s):
    if 15 <= h <= 70:
        if l > 0.8:
            return 150  # walls -> mint
        if l > 0.55:
            return 340  # counters -> strawberry pink
        return 205  # cupboards -> baby blue
    return None


for room in ['kitchen', 'kitchen-oven', 'dining']:
    hue = room_hue
    if room == 'dining':  # red-and-white tablecloth -> blue-and-white
        hue = lambda h, l, s: 205 if (h < 15 or h > 345) else room_hue(h, l, s)
    t = recolor(read(f'bg/{room}'), hue, 0.12)
    t = re.sub(r'(<linearGradient id="front".*?</linearGradient>)', lambda m: recolor(m.group(1), to(205), 0.1), t, flags=re.S)
    write(f'bg-{room}', t)

# ---- step icons -----------------------------------------------------------------------------


def icon(name, body, bg='#fff6ea'):
    write(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('pour', f'<g transform="rotate(-30 42 45)"><path d="M 18 30 Q 20 58 42 60 Q 64 58 66 30 Q 42 42 18 30 Z" fill="#7cc8ff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/></g>'
             f'<path d="M 30 50 Q 34 64 40 72" fill="none" stroke="#fff0b8" stroke-width="7" stroke-linecap="round"/><ellipse cx="44" cy="76" rx="18" ry="6" fill="#ff9ad5" stroke="{INK}" stroke-width="3"/>')
icon('stir', f'<path d="M 20 44 L 70 44 Q 68 70 45 72 Q 22 70 20 44 Z" fill="#7cc8ff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<ellipse cx="45" cy="44" rx="25" ry="6" fill="#fff0b8" stroke="{INK}" stroke-width="3"/><path d="M 50 42 L 66 14" stroke="#c98a3c" stroke-width="6" stroke-linecap="round"/>')
icon('frost', f'<path d="M 28 16 L 62 16 L 50 62 L 40 62 Z" fill="#ff9ccf" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 40 62 L 50 62 L 45 74 Z" fill="#c7d3e0" stroke="{INK}" stroke-width="3"/>')
icon('sprinkle', ''.join(f'<rect x="{x}" y="{y}" width="14" height="5" rx="2.5" fill="{c}" transform="rotate({r} {x + 7} {y + 2})"/>'
                         for (x, y, r), c in zip([(22, 26, -20), (48, 22, 30), (30, 46, 60), (54, 44, -40), (36, 62, 10), (58, 62, 70)], SPRINKLES)))
icon('toppings', f'<path d="M 46 40 Q 50 22 64 14" fill="none" stroke="#5a8a2a" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="52" r="18" fill="#e8243c" stroke="{INK}" stroke-width="4"/>')
icon('serve', f'<ellipse cx="45" cy="66" rx="30" ry="8" fill="#fff" stroke="{INK}" stroke-width="3"/><path d="M 28 46 L 62 46 L 57 66 L 33 66 Z" fill="#7cc8ff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
              f'<path d="M 25 48 C 22 34 34 24 45 24 C 56 24 68 34 65 48 Z" fill="#ff9ccf" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="45" cy="20" r="6" fill="#e8243c" stroke="{INK}" stroke-width="2"/>')

# ---- a cupcake seen from the side (tile + stickers) ----------------------------------------


def side_cupcake(cx, cy, s, frosting='#ff9ccf', cherry=True, candle=False):
    w = 70 * s
    cup = f'<path d="M {cx - w} {cy} L {cx + w} {cy} L {cx + w * 0.75} {cy + 70 * s} L {cx - w * 0.75} {cy + 70 * s} Z" fill="#7cc8ff" stroke="{INK}" stroke-width="{6 * s:.1f}" stroke-linejoin="round"/>'
    cup += ''.join(f'<path d="M {cx + i * w / 3:.1f} {cy + 4 * s:.1f} L {cx + i * w / 3 * 0.78:.1f} {cy + 66 * s:.1f}" stroke="#ffffff" stroke-width="{4 * s:.1f}" opacity="0.7"/>' for i in range(-2, 3))
    top = (f'<path d="M {cx - w * 1.08} {cy + 4 * s} C {cx - w * 1.2} {cy - 40 * s} {cx - w * 0.5} {cy - 60 * s} {cx} {cy - 70 * s} '
           f'C {cx + w * 0.5} {cy - 60 * s} {cx + w * 1.2} {cy - 40 * s} {cx + w * 1.08} {cy + 4 * s} Z" fill="{frosting}" stroke="{INK}" stroke-width="{6 * s:.1f}" stroke-linejoin="round"/>')
    spr = ''.join(f'<rect x="{cx + dx * s:.1f}" y="{cy + dy * s:.1f}" width="{12 * s:.1f}" height="{4 * s:.1f}" rx="{2 * s:.1f}" fill="{c}" transform="rotate({r} {cx + dx * s} {cy + dy * s})"/>'
                  for (dx, dy, r), c in zip([(-50, -20, 30), (-20, -44, -20), (10, -30, 60), (36, -14, -40), (-34, -4, 10), (20, -54, 20)], SPRINKLES))
    top_item = ''
    if cherry:
        top_item = f'<path d="M {cx} {cy - 80 * s} Q {cx + 6 * s} {cy - 104 * s} {cx + 22 * s} {cy - 112 * s}" fill="none" stroke="#5a8a2a" stroke-width="{5 * s:.1f}" stroke-linecap="round"/><circle cx="{cx}" cy="{cy - 76 * s}" r="{17 * s:.1f}" fill="#e8243c" stroke="{INK}" stroke-width="{5 * s:.1f}"/>'
    if candle:
        top_item = (f'<rect x="{cx - 7 * s}" y="{cy - 118 * s}" width="{14 * s}" height="{50 * s}" rx="{4 * s}" fill="#fff" stroke="{INK}" stroke-width="{4 * s:.1f}"/>'
                    f'<path d="M {cx} {cy - 146 * s} C {cx + 12 * s} {cy - 130 * s} {cx + 8 * s} {cy - 118 * s} {cx} {cy - 118 * s} C {cx - 8 * s} {cy - 118 * s} {cx - 12 * s} {cy - 130 * s} {cx} {cy - 146 * s} Z" fill="#ffb347" stroke="{INK}" stroke-width="{3 * s:.1f}"/>')
    return cup + top + spr + top_item


write('tile-cupcake', svg(340, 340, f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/><rect x="14" y="10" width="312" height="306" rx="64" fill="#8fe0b8" stroke="{INK}" stroke-width="10"/>'
                          + side_cupcake(170, 200, 1.35) + '<path d="M50 70 Q80 36 130 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'), folder='art/flat/ui')


def sticker(name, body, bg='#fff6ea'):
    write(name, svg(240, 240, f'<circle cx="122" cy="126" r="110" fill="{INK}" opacity="0.18"/><circle cx="120" cy="120" r="110" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                    f'<circle cx="120" cy="120" r="94" fill="{bg}"/>{body}'))


sticker('sticker-cupcake', side_cupcake(120, 130, 0.95), '#e8fff4')
sticker('sticker-candle', side_cupcake(120, 150, 0.8, '#ffe680', cherry=False, candle=True), '#fff0f6')
sticker('sticker-cherry', f'<path d="M 104 120 Q 112 70 150 52" fill="none" stroke="#5a8a2a" stroke-width="8" stroke-linecap="round"/><path d="M 140 128 Q 140 80 150 52" fill="none" stroke="#5a8a2a" stroke-width="8" stroke-linecap="round"/>'
        f'<circle cx="98" cy="146" r="34" fill="#e8243c" stroke="{INK}" stroke-width="7"/><circle cx="148" cy="152" r="30" fill="#e8243c" stroke="{INK}" stroke-width="7"/>', '#fff0f0')
sticker('sticker-gummy', f'<circle cx="120" cy="96" r="38" fill="#ff7ab8" stroke="{INK}" stroke-width="7"/><circle cx="90" cy="64" r="14" fill="#ff7ab8" stroke="{INK}" stroke-width="6"/><circle cx="150" cy="64" r="14" fill="#ff7ab8" stroke="{INK}" stroke-width="6"/>'
        f'<ellipse cx="120" cy="160" rx="42" ry="40" fill="#ff7ab8" stroke="{INK}" stroke-width="7"/>' + FACE(120, 96, 1.3), '#f0e8ff')
sticker('sticker-strawberry', f'<path d="M 120 196 C 66 166 50 112 70 86 C 90 62 150 62 170 86 C 190 112 174 166 120 196 Z" fill="#ff4d5e" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        f'<path d="M 84 80 L 100 56 L 120 72 L 140 56 L 156 80 Z" fill="#6fcf5a" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>' + FACE(120, 124, 1.3), '#fff6e0')
sticker('sticker-sprinkles', ''.join(f'<rect x="{x}" y="{y}" width="34" height="12" rx="6" fill="{c}" stroke="{INK}" stroke-width="3" transform="rotate({r} {x + 17} {y + 6})"/>'
                                     for (x, y, r), c in zip([(60, 70, -20), (120, 58, 30), (80, 120, 60), (140, 110, -40), (96, 168, 10), (150, 160, 70)], SPRINKLES)), '#e8f6ff')
print('cupcake art written to', OUT)
