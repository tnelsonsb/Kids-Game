# Creates the "Grow a garden" game's pictures in art/flat/garden/ (group "garden"):
# the garden bed, holes, little dirt mounds, wet soil, the spade, seed packets, the
# watering can, the plants as they grow (sprout -> leaves -> a vegetable's leafy top),
# the whole vegetables pulled out, the smiling sun, the harvest basket, step icons,
# stickers, and the game's hub tile (ui/tile-garden). The harvest basket goes into the
# shared "farm" group (farm/basket-back + front: the egg hunt uses it too).
# Plants stand on the bottom edge of their picture (the soil line).
# Run from the project folder:
#   python scripts/make-garden-art.py      (then `npm run draw-art`)

from artlib import INK, sparkle, svg, writer
from artlib import sticker as _sticker

G = writer('art/flat/garden')
FARM = writer('art/flat/farm')  # the harvest basket is shared by the farm games
UI = writer('art/flat/ui')

SOIL = '#a8703f'
SOIL_DARK = '#7a4b27'
SOIL_LIGHT = '#c48a52'
LEAF = '#4f9a3c'
GREEN = '#7ed957'
ORANGE = '#ff9a3d'
RED = '#ff5a6a'
PURPLE = '#a0457a'
POTATO = '#c99a5b'
YELLOW = '#ffd84d'
BLUE = '#6cc4ff'
WICKER = '#d9a066'
WICKER_DARK = '#b07a40'
PAPER = '#fff4e0'


def leaf(x, y, ang, length=60, width=26, color=GREEN):
    """One leaf from (x, y) pointing at angle `ang` (degrees, 0 = up)."""
    return (f'<g transform="translate({x} {y}) rotate({ang})">'
            f'<path d="M0 0 Q{-width} {-length * 0.5} 0 {-length} Q{width} {-length * 0.5} 0 0 Z" fill="{color}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M0 -6 L0 {-length * 0.8}" stroke="{LEAF}" stroke-width="4" stroke-linecap="round"/></g>')


def fronds(x, y, n=5, length=110, color=GREEN):
    """Feathery carrot-like tops: thin stalks fanning out."""
    out = ''
    for i in range(n):
        a = -50 + i * (100 / (n - 1))
        out += (f'<g transform="translate({x} {y}) rotate({a})">'
                f'<path d="M0 0 L0 {-length}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
                f'<path d="M0 0 L0 {-length}" stroke="{color}" stroke-width="6" stroke-linecap="round"/>'
                + ''.join(f'<ellipse cx="{s * 12}" cy="{-length * f}" rx="11" ry="6" fill="{color}" stroke="{INK}" stroke-width="4" transform="rotate({s * -30} {s * 12} {-length * f})"/>'
                          for f in (0.62, 0.94) for s in (-1, 1))
                + '</g>')
    return out


# ---- the vegetables, whole (pulled out). Each: (w, h, body). The leafy top is at the top. ----
def carrot(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})">' + fronds(60, 74, 4, 74) +
            f'<path d="M24 76 Q60 60 96 76 Q90 160 64 226 Q58 230 54 222 Q30 160 24 76 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
            f'<path d="M38 112 L58 114 M44 150 L64 152 M52 186 L66 186" stroke="#d9762a" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M40 90 Q44 80 56 78" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.55"/></g>')


def radish(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            + leaf(56, 84, -28, 70, 28) + leaf(56, 84, 0, 80, 30) + leaf(56, 84, 28, 70, 28) +
            f'<circle cx="56" cy="124" r="44" fill="{RED}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M56 166 Q58 184 54 200" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M40 160 Q56 172 72 160" fill="#fff" opacity="0.8"/>'
            '<path d="M32 108 Q36 94 50 92" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/></g>')


def beet(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            + leaf(62, 84, -30, 78, 30, '#6cc24a') + leaf(62, 84, 0, 90, 32, '#6cc24a') + leaf(62, 84, 30, 78, 30, '#6cc24a')
            + f'<path d="M62 84 L62 30 M62 84 L36 34 M62 84 L88 34" stroke="{PURPLE}" stroke-width="5" opacity="0.8"/>'
            f'<path d="M62 80 Q16 86 16 128 Q18 166 62 176 Q106 166 108 128 Q108 86 62 80 Z" fill="{PURPLE}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
            f'<path d="M62 176 Q64 196 58 214" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M34 110 Q38 98 52 94" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.5"/></g>')


def potato(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            + leaf(70, 58, -40, 56, 26) + leaf(70, 58, -10, 64, 28) + leaf(70, 58, 22, 60, 26) + leaf(70, 58, 50, 50, 22)
            + f'<path d="M70 58 L70 74" stroke="{LEAF}" stroke-width="8"/>'
            f'<path d="M30 92 Q34 66 72 70 Q118 68 124 100 Q130 140 92 148 Q50 154 32 134 Q20 116 30 92 Z" fill="{POTATO}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
            + ''.join(f'<circle cx="{a}" cy="{b}" r="4" fill="#9a7040"/>' for a, b in ((56, 96), (90, 92), (100, 124), (64, 130)))
            + '<path d="M44 92 Q50 80 64 78" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.5"/></g>')


VEG = {
    'carrot': (120, 236, carrot),
    'radish': (112, 210, radish),
    'beet': (124, 222, beet),
    'potato': (150, 160, potato),
}
# How far down each picture the soil line is, when it's still in the ground (the part
# below is underground): the leafy top shows above it.
SOIL_LINE = {'carrot': 96, 'radish': 112, 'beet': 108, 'potato': 84}

for name, (w, h, draw) in VEG.items():
    G(f'veg-{name}', svg(w, h, draw(0, 0)))


# ---- growing: a sprout, a small plant, and each vegetable's leafy top in the soil -----------
G('sprout', svg(90, 90, (f'<path d="M45 88 L45 50" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
                         f'<path d="M45 88 L45 50" stroke="{LEAF}" stroke-width="6" stroke-linecap="round"/>'
                         + leaf(45, 54, -55, 44, 20) + leaf(45, 54, 55, 44, 20))))
G('leaves', svg(150, 150, (f'<path d="M75 148 L75 70" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
                           f'<path d="M75 148 L75 70" stroke="{LEAF}" stroke-width="6" stroke-linecap="round"/>'
                           + leaf(75, 120, -60, 60, 24) + leaf(75, 120, 60, 60, 24) + leaf(75, 80, -25, 70, 28) + leaf(75, 80, 25, 70, 28) + leaf(75, 74, 0, 66, 26))))
# A top = the whole vegetable cut off at the soil line, with a soil lip in front.
for name, (w, h, draw) in VEG.items():
    line = SOIL_LINE[name]
    G(f'top-{name}', svg(w + 40, line + 26, (
        f'<defs><clipPath id="c"><rect x="0" y="0" width="{w + 40}" height="{line + 6}"/></clipPath></defs>'
        f'<g clip-path="url(#c)">{draw(20, 0)}</g>'
        f'<ellipse cx="{(w + 40) / 2}" cy="{line + 8}" rx="{(w + 40) / 2 - 4}" ry="16" fill="{SOIL}" stroke="{INK}" stroke-width="6"/>')))

# ---- the garden bed (1100 x 230): a long patch of dark soil with a grassy edge -------------
G('bed', svg(1100, 230, (
    f'<path d="M30 120 Q40 40 200 34 L900 34 Q1060 40 1070 120 Q1060 200 900 206 L200 206 Q40 200 30 120 Z" fill="{SOIL}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} {y} q30 -8 60 0" fill="none" stroke="{SOIL_DARK}" stroke-width="7" stroke-linecap="round" opacity="0.7"/>'
              for x, y in ((120, 90), (300, 150), (470, 80), (640, 160), (820, 95), (960, 150), (210, 180), (740, 60)))
    + ''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="{SOIL_LIGHT}"/>' for x, y in ((160, 130), (380, 60), (560, 120), (700, 190), (900, 70), (1000, 120)))
    + ''.join(f'<path d="M{x - 12} {y} Q{x - 8} {y - 20} {x - 2} {y - 4} Q{x} {y - 26} {x + 4} {y - 4} Q{x + 10} {y - 20} {x + 12} {y}" fill="none" stroke="#4f9a3c" stroke-width="5" stroke-linecap="round"/>'
              for x, y in ((40, 128), (1062, 128), (500, 210), (240, 206), (860, 208)))
)))
G('hole', svg(170, 80, (f'<ellipse cx="85" cy="42" rx="78" ry="34" fill="{SOIL_LIGHT}" stroke="{INK}" stroke-width="7"/>'
                        f'<ellipse cx="85" cy="46" rx="58" ry="22" fill="#4a2c1d"/>')))
G('mound', svg(170, 70, (f'<path d="M10 64 Q20 14 85 10 Q150 14 160 64 Z" fill="{SOIL_LIGHT}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                         + ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="{SOIL_DARK}"/>' for x, y in ((50, 46), (90, 30), (120, 50))))))
G('wet', svg(200, 80, f'<ellipse cx="100" cy="40" rx="96" ry="36" fill="#5a3418" opacity="0.55"/>'))
G('seeds', svg(70, 40, ''.join(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="11" fill="#e8d3a0" stroke="{INK}" stroke-width="4" transform="rotate({r} {x} {y})"/>'
                                 for x, y, r in ((16, 20, -20), (36, 14, 10), (54, 24, 30), (30, 30, -40)))))

# ---- tools ------------------------------------------------------------------------------
G('spade', svg(120, 280, (
    f'<path d="M60 10 L60 170" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
    f'<path d="M60 10 L60 170" stroke="#c48a52" stroke-width="12" stroke-linecap="round"/>'
    f'<rect x="30" y="4" width="60" height="22" rx="11" fill="{RED}" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M24 170 L96 170 L92 236 Q60 280 28 236 Z" fill="#c9cfd8" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    '<path d="M40 186 L44 230" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>')))
# The watering can: the spout's tip is at (16, 40) (water pours from there).
G('can', svg(320, 220, (
    f'<path d="M100 96 L22 34" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
    f'<path d="M100 96 L22 34" stroke="{BLUE}" stroke-width="16" stroke-linecap="round"/>'
    f'<ellipse cx="20" cy="36" rx="16" ry="24" fill="{BLUE}" stroke="{INK}" stroke-width="7" transform="rotate(-50 20 36)"/>'
    f'<path d="M190 70 Q200 10 250 16 Q300 24 290 90" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
    f'<path d="M190 70 Q200 10 250 16 Q300 24 290 90" fill="none" stroke="{GREEN}" stroke-width="10" stroke-linecap="round"/>'
    f'<path d="M96 70 L286 70 L272 206 L110 206 Z" fill="{GREEN}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<ellipse cx="191" cy="70" rx="95" ry="16" fill="#9be36b" stroke="{INK}" stroke-width="7"/>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="11" fill="{YELLOW}" stroke="{INK}" stroke-width="4"/>' for x, y in ((150, 130), (200, 156), (240, 120)))
    + '<path d="M122 96 L132 186" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.5"/>')))


def packet(veg, bg):
    w, h, draw = VEG[veg]
    s = min(90 / w, 110 / h)
    return svg(150, 190, (
        f'<path d="M14 24 L136 24 L136 180 L14 180 Z" fill="{PAPER}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<path d="M14 24 L30 8 L46 24 L62 8 L78 24 L94 8 L110 24 L126 8 L136 24" fill="{PAPER}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<rect x="26" y="36" width="98" height="132" rx="10" fill="{bg}"/>'
        f'<g transform="translate({75 - w * s / 2:.1f} {104 - h * s / 2:.1f}) scale({s:.3f})">{draw(0, 0)}</g>'
        + ''.join(f'<ellipse cx="{x}" cy="160" rx="5" ry="7" fill="#e8d3a0" stroke="{INK}" stroke-width="3"/>' for x in (54, 75, 96))))


PACKET_BG = {'carrot': '#ffe1b8', 'radish': '#ffd6de', 'beet': '#efd6f2', 'potato': '#e9f5d0'}
for v, bg in PACKET_BG.items():
    G(f'packet-{v}', packet(v, bg))

# ---- the sun with a smiling face (300 x 300) and the harvest basket ------------------------
rays = ''.join(f'<path d="M150 150 L{150 + 140 * c:.1f} {150 + 140 * s:.1f}" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
               f'<path d="M150 150 L{150 + 140 * c:.1f} {150 + 140 * s:.1f}" stroke="#ffb43d" stroke-width="14" stroke-linecap="round"/>'
               for c, s in ((1, 0), (0.707, 0.707), (0, 1), (-0.707, 0.707), (-1, 0), (-0.707, -0.707), (0, -1), (0.707, -0.707)))
G('sun', svg(300, 300, (
    rays
    + f'<circle cx="150" cy="150" r="92" fill="{YELLOW}" stroke="{INK}" stroke-width="9"/>'
    f'<circle cx="118" cy="138" r="10" fill="{INK}"/><circle cx="182" cy="138" r="10" fill="{INK}"/>'
    f'<path d="M112 176 Q150 210 188 176" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    '<circle cx="100" cy="170" r="14" fill="#ff9a6b" opacity="0.6"/><circle cx="200" cy="170" r="14" fill="#ff9a6b" opacity="0.6"/>')))
weave = ''.join(f'<path d="M{x} 20 L{x} 150" stroke="{WICKER_DARK}" stroke-width="5"/>' for x in range(50, 300, 40))
FARM('basket-back', svg(340, 160, (
    f'<path d="M50 70 Q170 -40 290 70" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
    f'<path d="M50 70 Q170 -40 290 70" fill="none" stroke="{WICKER}" stroke-width="10" stroke-linecap="round"/>'
    f'<ellipse cx="170" cy="100" rx="160" ry="44" fill="{WICKER_DARK}" stroke="{INK}" stroke-width="8"/>')))
FARM('basket-front', svg(340, 150, (
    f'<path d="M10 20 Q170 70 330 20 L300 136 Q170 160 40 136 Z" fill="{WICKER}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{20 + i * 2} {48 + i * 30} Q170 {90 + i * 30} {320 - i * 2} {48 + i * 30}" fill="none" stroke="{WICKER_DARK}" stroke-width="6"/>' for i in range(3))
    + f'<path d="M10 20 Q170 70 330 20" fill="none" stroke="{INK}" stroke-width="9"/>')))


# ---- step icons --------------------------------------------------------------------------
def icon(name, inner, bg='#fff6e8'):
    G(name, svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{inner}'))


icon('step-dig', f'<g transform="translate(30 8) scale(0.27)"><path d="M60 10 L60 170" stroke="{INK}" stroke-width="24" stroke-linecap="round"/><path d="M60 10 L60 170" stroke="#c48a52" stroke-width="12" stroke-linecap="round"/><path d="M24 170 L96 170 L92 236 Q60 280 28 236 Z" fill="#c9cfd8" stroke="{INK}" stroke-width="10"/></g>')
icon('step-plant', f'<g transform="translate(18 10) scale(0.36)">' + packet('carrot', '#ffe1b8').split('>', 1)[1].rsplit('</svg>', 1)[0] + '</g>')
icon('step-water', f'<g transform="translate(6 18) scale(0.25)">' + ''.join([
    f'<path d="M100 96 L22 34" stroke="{INK}" stroke-width="34" stroke-linecap="round"/><path d="M100 96 L22 34" stroke="{BLUE}" stroke-width="18" stroke-linecap="round"/>',
    f'<path d="M96 70 L286 70 L272 206 L110 206 Z" fill="{GREEN}" stroke="{INK}" stroke-width="12"/>']) + '</g>'
    + ''.join(f'<path d="M{x} {y} q-5 9 0 12 q5 -3 0 -12 Z" fill="{BLUE}" stroke="{INK}" stroke-width="2"/>' for x, y in ((14, 50), (22, 62), (10, 70))))
icon('step-grow', f'<g transform="translate(10 10) scale(0.233)">' + rays + f'<circle cx="150" cy="150" r="92" fill="{YELLOW}" stroke="{INK}" stroke-width="12"/></g>')
icon('step-pick', carrot(30, 6, 0.33))


# ---- stickers ----------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(G, name, body, bg)


sticker('sticker-carrot', carrot(60, 24, 0.85) + sparkle(170, 70, 14, YELLOW), '#fff1e0')
sticker('sticker-radish', radish(66, 30, 0.85) + beet(118, 54, 0.6), '#ffeef2')
sticker('sticker-sprout', f'<ellipse cx="120" cy="176" rx="74" ry="20" fill="{SOIL}" stroke="{INK}" stroke-width="7"/>'
        + f'<path d="M120 172 L120 110" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M120 172 L120 110" stroke="{LEAF}" stroke-width="7" stroke-linecap="round"/>'
        + leaf(120, 116, -55, 70, 32) + leaf(120, 116, 55, 70, 32) + sparkle(70, 80, 14, YELLOW) + sparkle(176, 70, 10, '#ffffff'), '#e8f8e0')
sticker('sticker-basket', f'<path d="M48 120 Q120 40 192 120" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
        + carrot(70, 50, 0.45) + potato(110, 80, 0.5) + radish(140, 66, 0.45)
        + f'<path d="M36 126 Q120 150 204 126 L190 196 Q120 210 50 196 Z" fill="{WICKER}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        + f'<path d="M44 152 Q120 176 196 152" fill="none" stroke="{WICKER_DARK}" stroke-width="5"/>', '#fff6d8')

# ---- the hub tile (340 x 340) -------------------------------------------------------------
UI('tile-garden', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="#bfe9ff" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 236 L320 236 L320 270 Q320 310 280 310 L60 310 Q20 310 20 270 Z" fill="{SOIL}"/>'
    f'<path d="M20 236 L320 236" stroke="{INK}" stroke-width="7"/>'
    + f'<g transform="translate(232 40) scale(0.3)">{rays}<circle cx="150" cy="150" r="92" fill="{YELLOW}" stroke="{INK}" stroke-width="12"/></g>'
    + carrot(52, 96, 0.75) + radish(150, 120, 0.6)
    + potato(204, 146, 0.6)
    + f'<path d="M20 252 Q170 270 320 252" fill="none" stroke="{SOIL_DARK}" stroke-width="6" opacity="0.6"/>')))

print('garden art written to art/flat/garden (+ ui/tile-garden)')
