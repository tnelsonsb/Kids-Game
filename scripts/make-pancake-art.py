# Creates the PANCAKE flat drawings in art/flat/pancake/ (and its hub tile in art/flat/ui/).
# After running it, `npm run draw-art` adds the shading. Run from the project folder:
#   python scripts/make-pancake-art.py
#
# Swirl the batter on a round griddle (seen from above), wait for the bubbles, flip it,
# then it lands on a plate: syrup, toppings, and Bear eats it.
import math
import re

from artlib import FACE, INK, read, recolor, sparkle, star_path, svg, to, writer
from artlib import sticker as _sticker

OUT = 'art/flat/pancake'
write = writer(OUT)

BATTER = '#fff0b8'
BATTER_EDGE = '#e8c870'
GOLD = '#f2b45c'
GOLD_DARK = '#d98c3a'
GOLD_LIGHT = '#ffd58a'
SYRUP = '#c8761c'


def wobbly_circle(cx, cy, r, n=14, amp=0.06, seed=0):
    """A soft, slightly lumpy circle (batter is never perfectly round)."""
    pts = []
    for i in range(n):
        a = i / n * math.tau
        rr = r * (1 + amp * math.sin(i * 2.7 + seed))
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d = f'M {(pts[0][0] + pts[-1][0]) / 2:.1f} {(pts[0][1] + pts[-1][1]) / 2:.1f} '
    for i, p in enumerate(pts):
        q = pts[(i + 1) % n]
        d += f'Q {p[0]:.1f} {p[1]:.1f} {(p[0] + q[0]) / 2:.1f} {(p[1] + q[1]) / 2:.1f} '
    return d + 'Z'


# ---- the griddle (a big round pan, seen from above) and the plate -------------------------
write('griddle', svg(760, 760, f'<circle cx="388" cy="392" r="360" fill="{INK}" opacity="0.2"/>'
                     f'<circle cx="380" cy="380" r="360" fill="#ff7a5c" stroke="{INK}" stroke-width="10"/>'
                     f'<circle cx="380" cy="380" r="318" fill="#4f5566" stroke="{INK}" stroke-width="7"/>'
                     '<circle cx="380" cy="380" r="300" fill="#5d6477"/>'
                     '<path d="M 150 230 Q 210 120 340 88" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.35"/>'
                     '<path d="M 70 300 Q 90 200 160 130" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.5"/>'))
write('plate', svg(760, 760, f'<circle cx="388" cy="392" r="360" fill="{INK}" opacity="0.18"/>'
                   f'<circle cx="380" cy="380" r="360" fill="#ffffff" stroke="{INK}" stroke-width="10"/>'
                   '<circle cx="380" cy="380" r="300" fill="#f3f8ff" stroke="#9fd0ff" stroke-width="10"/>'
                   + ''.join(f'<circle cx="{380 + 330 * math.cos(i / 12 * math.tau):.1f}" cy="{380 + 330 * math.sin(i / 12 * math.tau):.1f}" r="9" fill="#7cc8ff"/>' for i in range(12))
                   + '<path d="M 110 260 Q 160 140 290 80" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.8"/>'))
write('serving-plate', read('pizza/serving-plate'))

# ---- batter, from a little puddle to a big round pancake ------------------------------------


def batter(size, r, extra=''):
    c = size / 2
    return svg(size, size, f'<path d="{wobbly_circle(c, c, r, 16, 0.05, size)}" fill="{BATTER}" stroke="{BATTER_EDGE}" stroke-width="6"/>'
                           f'<path d="M {c - r * 0.6:.0f} {c - r * 0.45:.0f} Q {c - r * 0.35:.0f} {c - r * 0.75:.0f} {c + r * 0.05:.0f} {c - r * 0.8:.0f}" fill="none" stroke="#ffffff" stroke-width="{max(8, r * 0.06):.0f}" stroke-linecap="round" opacity="0.7"/>{extra}')


write('batter-1', batter(260, 116))
write('batter-2', batter(440, 204))
write('batter-3', batter(600, 286))
# The cooked side: golden brown with a darker edge and little toasty spots.
spots = ''.join(f'<circle cx="{300 + math.cos(i * 2.39) * (30 + i * 37 % 220):.0f}" cy="{300 + math.sin(i * 2.39) * (30 + i * 37 % 220):.0f}" r="{4 + i % 4 * 2}" fill="#c9782e" opacity="0.55"/>' for i in range(26))
write('pancake', svg(600, 600, f'<path d="{wobbly_circle(300, 300, 286, 16, 0.04, 3)}" fill="{GOLD_DARK}" stroke="{INK}" stroke-width="8"/>'
                     f'<path d="{wobbly_circle(300, 300, 250, 16, 0.04, 5)}" fill="{GOLD}"/>'
                     f'<circle cx="290" cy="286" r="170" fill="{GOLD_LIGHT}" opacity="0.55"/>{spots}'
                     '<path d="M 120 190 Q 170 110 270 84" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.5"/>'))
# A bubble rising in the batter (they pop when it's ready to flip).
write('bubble', svg(44, 44, f'<circle cx="22" cy="22" r="16" fill="#fff8dc" stroke="{BATTER_EDGE}" stroke-width="4"/><circle cx="17" cy="17" r="5" fill="#ffffff"/>'))

# ---- tools ----------------------------------------------------------------------------------
# The spatula, blade at the bottom (that's what slides under the pancake).
write('spatula', svg(200, 420, f'<rect x="86" y="10" width="28" height="210" rx="14" fill="#ff7a5c" stroke="{INK}" stroke-width="7"/>'
                     f'<rect x="92" y="214" width="16" height="50" fill="#b8c2cf" stroke="{INK}" stroke-width="5"/>'
                     f'<path d="M 30 270 L 170 270 L 180 400 Q 100 414 20 400 Z" fill="#d7dee8" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                     + ''.join(f'<rect x="{58 + i * 30}" y="296" width="12" height="80" rx="6" fill="#8b98a8"/>' for i in range(3))
                     + '<path d="M 40 290 L 44 380" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>'))
# A squeeze bottle of syrup, nozzle pointing down (that's where syrup comes out).
write('syrup-bottle', svg(200, 320, f'<path d="M 40 30 Q 40 10 60 10 L 140 10 Q 160 10 160 30 L 160 220 Q 160 246 134 246 L 66 246 Q 40 246 40 220 Z" fill="{SYRUP}" stroke="{INK}" stroke-width="8"/>'
                          f'<rect x="56" y="70" width="88" height="110" rx="20" fill="#fff6ea" stroke="{INK}" stroke-width="5"/>'
                          f'<path d="M 100 92 C 120 112 124 132 124 142 C 124 156 114 164 100 164 C 86 164 76 156 76 142 C 76 132 80 112 100 92 Z" fill="{SYRUP}" stroke="{INK}" stroke-width="4"/>'
                          f'<path d="M 72 244 L 128 244 L 112 290 L 88 290 Z" fill="#ff7a5c" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                          f'<path d="M 92 288 L 108 288 L 104 310 L 96 310 Z" fill="#ff7a5c" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                          '<path d="M 56 40 L 56 200" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.45"/>'))
# Syrup brush: a flat amber blob (stamped many times; stays flat, no shading).
write('syrup-splat', svg(100, 100, f'<path d="{wobbly_circle(50, 50, 44, 10, 0.08, 1)}" fill="#d98a2b" opacity="0.78"/>'
                         '<ellipse cx="40" cy="38" rx="12" ry="7" fill="#f0a84a" opacity="0.8"/>'))

# ---- toppings -------------------------------------------------------------------------------
write('topping-strawberry', svg(110, 100, f'<path d="M 55 92 C 20 78 6 46 18 28 C 30 12 80 12 92 28 C 104 46 90 78 55 92 Z" fill="#ff4d5e" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                                f'<path d="M 55 82 C 34 72 26 50 32 38 C 40 28 70 28 78 38 C 84 50 76 72 55 82 Z" fill="#ff9aa6"/>'
                                + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="2.5" ry="4" fill="#fff1a8"/>' for x, y in [(44, 44), (66, 44), (55, 58), (46, 68), (64, 68)])))
write('topping-blueberry', svg(80, 80, f'<circle cx="40" cy="42" r="32" fill="#4d6bd9" stroke="{INK}" stroke-width="6"/><path d="M 32 24 L 40 32 L 48 24" fill="none" stroke="#2c3e8a" stroke-width="5" stroke-linecap="round"/>'
                               '<circle cx="28" cy="36" r="6" fill="#ffffff" opacity="0.5"/>'))
write('topping-banana', svg(100, 100, f'<circle cx="50" cy="50" r="42" fill="#fff3b0" stroke="{INK}" stroke-width="6"/><circle cx="50" cy="50" r="30" fill="#fff8d6"/>'
                            + ''.join(f'<circle cx="{50 + 12 * math.cos(i / 5 * math.tau):.1f}" cy="{50 + 12 * math.sin(i / 5 * math.tau):.1f}" r="3.5" fill="#b08a3c"/>' for i in range(5))))
write('topping-cream', svg(110, 110, f'<path d="M 55 8 C 66 30 96 36 96 62 C 96 86 76 100 55 100 C 34 100 14 86 14 62 C 14 36 44 30 55 8 Z" fill="#ffffff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                           '<path d="M 30 62 Q 55 46 80 62" fill="none" stroke="#e3ecf7" stroke-width="6" stroke-linecap="round"/><path d="M 34 80 Q 55 66 76 80" fill="none" stroke="#e3ecf7" stroke-width="6" stroke-linecap="round"/>'))
write('topping-butter', svg(110, 90, f'<rect x="12" y="14" width="86" height="64" rx="14" fill="#ffe066" stroke="{INK}" stroke-width="6"/>'
                            '<rect x="20" y="20" width="70" height="18" rx="9" fill="#fff4b0"/>'))
write('topping-raspberry', svg(90, 90, f'<circle cx="45" cy="47" r="36" fill="#e83a6e" stroke="{INK}" stroke-width="6"/>'
                               + ''.join(f'<circle cx="{45 + dx}" cy="{47 + dy}" r="9" fill="#ff6b95"/>' for dx, dy in [(-14, -12), (8, -16), (-18, 8), (4, 4), (16, 14), (-4, 22), (20, -2)])))
write('topping-chip', svg(80, 80, f'<path d="M 40 8 C 52 26 70 44 70 56 C 70 70 56 74 40 74 C 24 74 10 70 10 56 C 10 44 28 26 40 8 Z" fill="#6b3a1e" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                          '<path d="M 26 50 Q 30 36 38 28" fill="none" stroke="#a8683a" stroke-width="5" stroke-linecap="round"/>'))
write('topping-peach', svg(110, 100, f'<path d="M 12 70 Q 20 16 98 18 Q 78 52 88 88 Q 46 92 12 70 Z" fill="#ffb26b" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                           '<path d="M 26 66 Q 34 34 82 30" fill="none" stroke="#ffd7a8" stroke-width="10" stroke-linecap="round"/>'))

# ---- bins and rooms, recolored from the pizza's ---------------------------------------------
write('bin-back', recolor(read('pizza/bin-back'), to(28), 0.25))
write('bin-front', recolor(read('pizza/bin-front'), to(28), 0.25))


def room_hue(h, l, s):
    if 15 <= h <= 70:
        if l > 0.8:
            return 48  # walls -> sunny morning yellow
        if l > 0.55:
            return 20  # counters -> peach
        return 195  # cupboards -> sky blue
    return None


for room in ['kitchen', 'dining']:
    hue = room_hue
    if room == 'dining':  # red-and-white tablecloth -> sky-blue-and-white
        hue = lambda h, l, s: 195 if (h < 15 or h > 345) else room_hue(h, l, s)
    t = recolor(read(f'bg/{room}'), hue, 0.12)
    t = re.sub(r'(<linearGradient id="front".*?</linearGradient>)', lambda m: recolor(m.group(1), to(28), 0.1), t, flags=re.S)
    write(f'bg-{room}', t)

# ---- step icons -----------------------------------------------------------------------------


def icon(name, body, bg='#fff6ea'):
    write(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('batter', f'<circle cx="45" cy="48" r="28" fill="#5d6477" stroke="{INK}" stroke-width="4"/><path d="{wobbly_circle(45, 48, 18, 10, 0.08)}" fill="{BATTER}" stroke="{BATTER_EDGE}" stroke-width="3"/>')
icon('flip', f'<path d="M 22 60 Q 45 74 68 60 Q 45 48 22 60 Z" fill="{GOLD}" stroke="{INK}" stroke-width="4"/>'
             f'<path d="M 30 40 Q 32 18 52 18" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/><path d="M 48 10 L 58 18 L 48 26" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
icon('syrup', f'<path d="M 45 14 C 58 32 64 44 64 54 C 64 66 56 74 45 74 C 34 74 26 66 26 54 C 26 44 32 32 45 14 Z" fill="{SYRUP}" stroke="{INK}" stroke-width="4"/><circle cx="38" cy="50" r="5" fill="#f0a84a"/>')
icon('toppings', f'<path d="M 45 76 C 22 66 16 44 24 34 C 32 24 58 24 66 34 C 74 44 68 66 45 76 Z" fill="#ff4d5e" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                 f'<path d="M 30 32 L 38 20 L 45 28 L 52 20 L 60 32 Z" fill="#6fcf5a" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
icon('serve', f'<ellipse cx="45" cy="66" rx="32" ry="9" fill="#fff" stroke="{INK}" stroke-width="3"/>'
              + ''.join(f'<ellipse cx="45" cy="{58 - i * 9}" rx="{26 - i}" ry="8" fill="{GOLD}" stroke="{INK}" stroke-width="3"/>' for i in range(3))
              + f'<rect x="38" y="30" width="14" height="9" rx="3" fill="#ffe066" stroke="{INK}" stroke-width="2"/>')

# ---- a stack of pancakes seen from the side (tile + stickers) --------------------------------


def stack(cx, cy, s, n=4, butter=True, syrup=True, berry=False):
    """A stack of n pancakes, bottom one sitting at (cx, cy), scale s."""
    out = f'<ellipse cx="{cx}" cy="{cy + 22 * s}" rx="{120 * s}" ry="{24 * s}" fill="#ffffff" stroke="{INK}" stroke-width="{6 * s:.1f}"/>'
    for i in range(n):
        y = cy - i * 30 * s
        out += (f'<path d="M {cx - 96 * s} {y} Q {cx - 100 * s} {y - 28 * s} {cx} {y - 30 * s} Q {cx + 100 * s} {y - 28 * s} {cx + 96 * s} {y} '
                f'Q {cx} {y + 22 * s} {cx - 96 * s} {y} Z" fill="{GOLD}" stroke="{INK}" stroke-width="{6 * s:.1f}" stroke-linejoin="round"/>'
                f'<path d="M {cx - 80 * s} {y - 14 * s} Q {cx} {y - 6 * s} {cx + 80 * s} {y - 14 * s}" fill="none" stroke="{GOLD_LIGHT}" stroke-width="{6 * s:.1f}" stroke-linecap="round"/>')
    top = cy - (n - 1) * 30 * s - 24 * s
    if syrup:
        out += (f'<path d="M {cx - 76 * s} {top} Q {cx} {top - 22 * s} {cx + 76 * s} {top} L {cx + 70 * s} {top + 26 * s} Q {cx + 62 * s} {top + 40 * s} {cx + 54 * s} {top + 26 * s} '
                f'L {cx + 10 * s} {top + 16 * s} L {cx - 6 * s} {top + 44 * s} Q {cx - 16 * s} {top + 56 * s} {cx - 24 * s} {top + 40 * s} L {cx - 40 * s} {top + 14 * s} L {cx - 70 * s} {top + 22 * s} Z" '
                f'fill="{SYRUP}" stroke="{INK}" stroke-width="{5 * s:.1f}" stroke-linejoin="round"/>')
    if butter:
        out += f'<rect x="{cx - 24 * s}" y="{top - 30 * s}" width="{48 * s}" height="{30 * s}" rx="{7 * s}" fill="#ffe066" stroke="{INK}" stroke-width="{5 * s:.1f}"/>'
    if berry:
        out += f'<circle cx="{cx + 40 * s}" cy="{top - 10 * s}" r="{14 * s}" fill="#4d6bd9" stroke="{INK}" stroke-width="{4 * s:.1f}"/>'
    return out


write('tile-pancake', svg(340, 340, f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/><rect x="14" y="10" width="312" height="306" rx="64" fill="#ffd27a" stroke="{INK}" stroke-width="10"/>'
                          + stack(170, 248, 1.15, 4, berry=True) + '<path d="M50 70 Q80 36 130 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'), folder='art/flat/ui')


def sticker(name, body, bg='#fff6ea'):
    _sticker(write, name, body, bg)


sticker('sticker-pancakes', stack(120, 160, 0.82, 4, berry=True), '#fff1d6')
sticker('sticker-syrup', '<g transform="translate(60 40) scale(0.6)">' + read('pancake/syrup-bottle').split('>', 1)[1].rsplit('</svg>', 1)[0] + '</g>', '#ffe8d0')
sticker('sticker-spatula', '<g transform="rotate(30 120 120) translate(70 30) scale(0.46)">' + read('pancake/spatula').split('>', 1)[1].rsplit('</svg>', 1)[0] + '</g>', '#e8f6ff')
sticker('sticker-butter', f'<rect x="58" y="88" width="124" height="80" rx="18" fill="#ffe066" stroke="{INK}" stroke-width="7"/><rect x="70" y="98" width="100" height="22" rx="11" fill="#fff4b0"/>' + FACE(120, 134, 1.2), '#fffbe0')
sticker('sticker-berries', f'<circle cx="92" cy="140" r="36" fill="#4d6bd9" stroke="{INK}" stroke-width="7"/><circle cx="150" cy="132" r="36" fill="#e83a6e" stroke="{INK}" stroke-width="7"/>'
        f'<circle cx="122" cy="86" r="30" fill="#4d6bd9" stroke="{INK}" stroke-width="7"/>' + FACE(92, 140, 1) + FACE(150, 132, 1), '#f0e8ff')
sun_rays = ''.join(f'<path d="M {120 + 62 * math.cos(a):.1f} {120 + 62 * math.sin(a):.1f} L {120 + 88 * math.cos(a):.1f} {120 + 88 * math.sin(a):.1f}" stroke="#ffb347" stroke-width="12" stroke-linecap="round"/>'
                   for a in (i / 10 * math.tau for i in range(10)))
sticker('sticker-sunny', sun_rays + f'<circle cx="120" cy="120" r="52" fill="#ffd84d" stroke="{INK}" stroke-width="7"/>' + FACE(120, 116, 1.5) + sparkle(186, 60, 14, '#ffd84d'), '#e8f6ff')
print('pancake art written to', OUT)
