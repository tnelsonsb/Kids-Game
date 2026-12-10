# Creates the WINTER world's pictures (then `npm run draw-art` shades them):
#   art/flat/winter/    shared: Bear's wool hat, a light bulb (white: the game tints it), the
#                       Christmas tree, the star, the sled, the gift-box bins, the snowy yard
#   art/flat/tree/      Bear's Christmas tree: forest + cabin backgrounds, saw, stump, stand,
#                       ornaments, presents, step icons, stickers
#   art/flat/snowman/   build a snowman: the snowball, coal, carrot, hat, scarf, stick arm,
#                       button, step icons, stickers
#   art/flat/sledding/  sledding: day + sunset hills, the snow pile, step icons, stickers
#   art/flat/lights/    lights on the houses: the night street, four houses, the wreath,
#                       step icons, stickers
#   art/flat/ui/        world-winter (Home tile), tile-tree, -snowman, -sledding, -lights
# Backgrounds are 2000 x 1400: the stage is the middle 1600 x 1200, from (200, 100).
# Run from the project folder:
#   python scripts/make-winter-art.py      (then `npm run draw-art`)
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from artlib import INK, sparkle, star_path, svg, writer  # noqa: E402
from artlib import sticker as _sticker  # noqa: E402

W = writer('art/flat/winter')
TR = writer('art/flat/tree')
SN = writer('art/flat/snowman')
SL = writer('art/flat/sledding')
LI = writer('art/flat/lights')
UI = writer('art/flat/ui')

RED = '#ff5a5f'
RED_DARK = '#d93c45'
ORANGE = '#ff9a3d'
YELLOW = '#ffd84d'
GOLD = '#ffc93c'
GREEN = '#4fae4a'
GREEN_DARK = '#2f8a3e'
BLUE = '#4fb3ff'
PURPLE = '#b67df2'
PINK = '#ff8fc7'
WOOD = '#d9a066'
WOOD_DARK = '#a9713f'
SNOW = '#ffffff'
SNOW_SHADE = '#dbe8f6'
BEAR = '#c98a52'
BEAR_LIGHT = '#f0c99a'


def shine(d, w=8):
    return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" opacity="0.55"/>'


def inner(s):
    """The inside of an svg() picture (to reuse it inside another)."""
    return s[s.index('>') + 1:-6]


def place(s, x, y, k=1.0, rot=0):
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({k})">{inner(s)}</g>'


def face(cx, cy, s=1.0):
    return (f'<circle cx="{cx - 14 * s}" cy="{cy}" r="{5 * s}" fill="{INK}"/><circle cx="{cx + 14 * s}" cy="{cy}" r="{5 * s}" fill="{INK}"/>'
            f'<path d="M{cx - 9 * s} {cy + 11 * s} Q{cx} {cy + 18 * s} {cx + 9 * s} {cy + 11 * s}" fill="none" stroke="{INK}" stroke-width="{4 * s}" stroke-linecap="round"/>')


# ---- shared pictures ------------------------------------------------------------------

W('hat', svg(230, 170, (
    f'<path d="M22 132 Q20 40 115 34 Q210 40 208 132 Z" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} 50 L{x} 130" stroke="{RED_DARK}" stroke-width="9" opacity="0.6"/>' for x in (70, 115, 160))
    + f'<rect x="12" y="118" width="206" height="40" rx="18" fill="#fff" stroke="{INK}" stroke-width="8"/>'
    + ''.join(f'<path d="M{x} 124 L{x} 152" stroke="{SNOW_SHADE}" stroke-width="8"/>' for x in range(36, 210, 26))
    + f'<circle cx="115" cy="30" r="26" fill="#fff" stroke="{INK}" stroke-width="8"/>'
    + shine('M50 96 Q62 62 96 52'))))

# A Christmas light: white glass and a grey cap (the game tints the whole thing).
W('bulb', svg(44, 64, (
    f'<path d="M22 60 Q4 52 6 30 Q8 16 22 16 Q36 16 38 30 Q40 52 22 60 Z" fill="#fff" stroke="{INK}" stroke-width="4"/>'
    f'<rect x="13" y="4" width="18" height="15" rx="3" fill="#9a9a9a" stroke="{INK}" stroke-width="4"/>'
    '<ellipse cx="16" cy="34" rx="5" ry="9" fill="#fff" opacity="0.9"/>')))


def fir(w=520, h=640, snow=False):
    """A round, friendly fir tree: three tiers and a trunk. (0, 0) top-left; trunk bottom at h."""
    cx = w / 2
    trunk = f'<rect x="{cx - 36}" y="{h - 110}" width="72" height="104" rx="10" fill="{WOOD_DARK}" stroke="{INK}" stroke-width="9"/>'
    tiers = ''
    spec = ((40, 250, 140), (170, 400, 200), (320, h - 90, 250))
    for i, (top, bottom, half) in enumerate(spec):
        tiers += (f'<path d="M{cx} {top} Q{cx + 30} {top + 20} {cx + half} {bottom - 20} Q{cx + half + 6} {bottom + 6} {cx + half - 30} {bottom + 8} '
                  f'Q{cx} {bottom + 34} {cx - half + 30} {bottom + 8} Q{cx - half - 6} {bottom + 6} {cx - half} {bottom - 20} Q{cx - 30} {top + 20} {cx} {top} Z" '
                  f'fill="{GREEN}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>')
        tiers += f'<path d="M{cx - half + 40} {bottom - 4} Q{cx} {bottom + 22} {cx + half - 40} {bottom - 4}" fill="none" stroke="{GREEN_DARK}" stroke-width="10" stroke-linecap="round" opacity="0.6"/>'
        if snow:
            tiers += f'<path d="M{cx - half + 20} {bottom + 2} Q{cx - half / 2} {bottom + 26} {cx} {bottom + 22} Q{cx + half / 2} {bottom + 26} {cx + half - 20} {bottom + 2}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/>'
    top_snow = f'<path d="M{cx - 40} 90 Q{cx} 30 {cx + 40} 90 Q{cx} 76 {cx - 40} 90 Z" fill="#fff"/>' if snow else ''
    return svg(w, h, trunk + tiers + top_snow + shine(f'M{cx - 60} 150 Q{cx - 40} 110 {cx - 14} 90', 9))


W('tree', fir())

W('star', svg(160, 160, (
    f'<path d="{star_path(80, 84, 74, 34)}" fill="{GOLD}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    + face(80, 86, 1.0) + shine('M54 64 Q64 48 78 44'))))


def sled_svg(w=380, h=140):
    return svg(w, h, (
        f'<path d="M20 112 L330 112 Q372 112 366 74" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
        f'<path d="M20 112 L330 112 Q372 112 366 74" fill="none" stroke="#c9ced6" stroke-width="9" stroke-linecap="round"/>'
        + ''.join(f'<path d="M{x} 70 L{x} 110" stroke="{INK}" stroke-width="12"/>' for x in (70, 170, 270))
        + f'<rect x="24" y="36" width="320" height="40" rx="14" fill="{RED}" stroke="{INK}" stroke-width="8"/>'
        + f'<path d="M40 56 L330 56" stroke="{RED_DARK}" stroke-width="6" opacity="0.6"/>'
        + shine('M50 46 L170 46', 6)))


W('sled', sled_svg())

# The bins: open gift boxes.
W('box-back', svg(260, 170, (
    f'<rect x="8" y="8" width="244" height="154" rx="22" fill="{GREEN_DARK}" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="26" y="24" width="208" height="120" rx="14" fill="#25703a"/>')))
W('box-front', svg(260, 130, (
    f'<rect x="6" y="6" width="248" height="116" rx="20" fill="{RED}" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="112" y="6" width="36" height="116" fill="{GOLD}" stroke="{INK}" stroke-width="6"/>'
    + shine('M30 30 L90 30', 8))))


def snowflakes(n, seed, x0, x1, y0, y1, r=5):
    out = ''
    for i in range(n):
        x = x0 + (x1 - x0) * ((math.sin(i * 12.9898 + seed) * 43758.5453) % 1)
        y = y0 + (y1 - y0) * ((math.sin(i * 78.233 + seed) * 12543.123) % 1)
        out += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#fff" opacity="0.8"/>'
    return out


def snow_ground(y, color=SNOW, shade=SNOW_SHADE):
    return (f'<path d="M0 {y} Q500 {y - 50} 1000 {y} Q1500 {y + 40} 2000 {y - 10} L2000 1400 L0 1400 Z" fill="{color}" stroke="{INK}" stroke-width="8"/>'
            + ''.join(f'<ellipse cx="{x}" cy="{yy}" rx="{rx}" ry="16" fill="{shade}"/>' for x, yy, rx in
                      ((380, y + 200, 160), (1240, y + 150, 200), (820, y + 330, 220), (1680, y + 290, 150), (260, y + 400, 120))))


def bg_snow():
    """A snowy yard by day (the snowman game and the world's hub)."""
    hills = (f'<path d="M0 760 Q300 560 640 700 Q1000 560 1340 690 Q1680 580 2000 700 L2000 900 L0 900 Z" fill="#eef5ff" stroke="{INK}" stroke-width="7"/>')
    pines = ''.join(place(fir(snow=True), x, y, k) for x, y, k in ((60, 420, 0.55), (1740, 440, 0.5), (1600, 560, 0.35)))
    cabin = (f'<rect x="200" y="620" width="300" height="220" fill="{WOOD}" stroke="{INK}" stroke-width="8"/>'
             f'<path d="M170 640 L350 500 L530 640 Z" fill="{RED_DARK}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
             f'<path d="M180 632 L350 506 L520 632" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/>'
             f'<rect x="250" y="680" width="80" height="70" fill="#ffe08a" stroke="{INK}" stroke-width="7"/>'
             f'<rect x="380" y="700" width="70" height="140" fill="{WOOD_DARK}" stroke="{INK}" stroke-width="7"/>')
    return svg(2000, 1400, (
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9dcff"/><stop offset="1" stop-color="#eaf7ff"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>'
        f'<circle cx="1420" cy="250" r="70" fill="#fff4b8" stroke="{INK}" stroke-width="7"/>'
        + hills + pines + cabin + snow_ground(860) + snowflakes(40, 1, 0, 2000, 0, 800, 6)))


W('bg-snow', bg_snow())


# ---- Home tile + hub tiles -----------------------------------------------------------

def tile(w, bg, body):
    return svg(w, w, (
        f'<ellipse cx="{w / 2}" cy="{w - 14}" rx="{w * 0.38:.0f}" ry="10" fill="{INK}" opacity="0.18"/>'
        f'<rect x="14" y="10" width="{w - 28}" height="{w - 34}" rx="{w * 0.19:.0f}" fill="{bg}" stroke="{INK}" stroke-width="10"/>'
        + body
        + f'<path d="M50 {w * 0.2:.0f} Q80 36 {w * 0.38:.0f} 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'))


def snowman_body(x, y, k=1.0, hat=True):
    """A finished snowman, its bottom at (x, y)."""
    def ball(cy, r):
        return (f'<circle cx="0" cy="{cy}" r="{r}" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                f'<path d="M{-r * 0.6:.0f} {cy + r * 0.55:.0f} Q0 {cy + r * 0.9:.0f} {r * 0.6:.0f} {cy + r * 0.55:.0f}" fill="none" stroke="{SNOW_SHADE}" stroke-width="10" stroke-linecap="round"/>')
    body = (ball(-90, 90) + ball(-230, 66) + ball(-340, 50)
            + f'<path d="M-50 -250 L-150 -300 M-130 -290 L-150 -320" stroke="{WOOD_DARK}" stroke-width="10" stroke-linecap="round"/>'
            + f'<path d="M50 -250 L150 -300 M130 -290 L150 -320" stroke="{WOOD_DARK}" stroke-width="10" stroke-linecap="round"/>'
            + f'<circle cx="-16" cy="-352" r="7" fill="{INK}"/><circle cx="16" cy="-352" r="7" fill="{INK}"/>'
            + f'<path d="M0 -336 L46 -328 L0 -322 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            + f'<path d="M-14 -314 Q0 -306 14 -314" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            + f'<path d="M-62 -292 Q0 -270 62 -292 L60 -270 Q0 -250 -60 -270 Z" fill="{RED}" stroke="{INK}" stroke-width="6"/>'
            + f'<path d="M30 -276 L40 -220 L60 -226 L50 -280" fill="{RED}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            + ''.join(f'<circle cx="0" cy="{cy}" r="8" fill="{INK}"/>' for cy in (-250, -210, -130)))
    if hat:
        body += (f'<rect x="-40" y="-440" width="80" height="60" rx="6" fill="#3b3b44" stroke="{INK}" stroke-width="7"/>'
                 f'<rect x="-62" y="-386" width="124" height="16" rx="8" fill="#3b3b44" stroke="{INK}" stroke-width="7"/>'
                 f'<rect x="-40" y="-404" width="80" height="12" fill="{RED}"/>')
    return f'<g transform="translate({x} {y}) scale({k})">{body}</g>'


UI('world-winter', tile(460, '#bfe6ff', (
    f'<path d="M24 340 Q230 290 436 340 L436 420 Q436 426 420 426 L40 426 Q24 426 24 420 Z" fill="#fff"/>'
    + place(fir(snow=True), 40, 100, 0.42) + place(fir(snow=True), 300, 150, 0.3)
    + snowman_body(250, 380, 0.7) + snowflakes(14, 3, 40, 420, 40, 280, 7))))
UI('tile-tree', tile(340, '#2f6b4a', (
    place(fir(), 70, 60, 0.38)
    + f'<path d="{star_path(170, 70, 30, 13)}" fill="{GOLD}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}" stroke="{INK}" stroke-width="4"/>' for x, y, c in
              ((140, 140, RED), (196, 150, BLUE), (120, 200, GOLD), (220, 210, PINK), (170, 190, PURPLE), (150, 250, RED), (200, 255, GOLD))))))
UI('tile-snowman', tile(340, '#a9dcff', (
    f'<path d="M24 250 Q170 220 316 250 L316 300 Q316 306 300 306 L40 306 Q24 306 24 300 Z" fill="#fff"/>'
    + snowman_body(170, 290, 0.6) + snowflakes(10, 7, 40, 300, 40, 200, 6))))
UI('tile-sledding', tile(340, '#ffd1b0', (
    f'<path d="M24 120 Q120 140 200 220 Q260 270 316 270 L316 300 Q316 306 300 306 L40 306 Q24 306 24 300 Z" fill="#fff" stroke="{INK}" stroke-width="6"/>'
    + place(sled_svg(), 110, 160, 0.42, 28)
    + f'<circle cx="160" cy="150" r="30" fill="{BEAR}" stroke="{INK}" stroke-width="6"/>'
    + f'<circle cx="140" cy="124" r="12" fill="{BEAR}" stroke="{INK}" stroke-width="5"/><circle cx="182" cy="128" r="12" fill="{BEAR}" stroke="{INK}" stroke-width="5"/>'
    + f'<circle cx="152" cy="148" r="4" fill="{INK}"/><circle cx="170" cy="150" r="4" fill="{INK}"/>'
    + f'<path d="M136 128 Q160 96 186 132 Z" fill="{RED}" stroke="{INK}" stroke-width="5"/>'
    + snowflakes(8, 11, 200, 300, 40, 140, 6))))
UI('tile-lights', tile(340, '#2f3a6b', (
    f'<rect x="80" y="150" width="180" height="130" fill="#ffd1a8" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M60 160 L170 80 L280 160 Z" fill="{RED_DARK}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<rect x="110" y="190" width="44" height="40" fill="#ffe066" stroke="{INK}" stroke-width="5"/><rect x="190" y="190" width="44" height="40" fill="#ffe066" stroke="{INK}" stroke-width="5"/>'
    + ''.join(f'<circle cx="{60 + i * 22}" cy="{160 - (i if i < 5 else 10 - i) * 16}" r="9" fill="{[RED, GOLD, GREEN, BLUE, PINK][i % 5]}" stroke="{INK}" stroke-width="3"/>' for i in range(11))
    + snowflakes(8, 5, 40, 300, 40, 90, 5))))


def icon(write, name, body, bg='#fff6e8'):
    write(name, svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


def sticker(write, name, body, bg='#fff6ea'):
    _sticker(write, name, body, bg)


# ---- Bear's Christmas tree ---------------------------------------------------------------

def bg_forest():
    back = ''.join(place(fir(snow=True), x, y, k) for x, y, k in
                   ((-40, 360, 0.7), (200, 520, 0.42), (1500, 500, 0.45), (1700, 300, 0.85), (620, 640, 0.22), (1240, 650, 0.2)))
    return svg(2000, 1400, (
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7e0ff"/><stop offset="1" stop-color="#f2faff"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>'
        f'<path d="M0 820 Q400 640 900 760 Q1400 640 2000 780 L2000 1000 L0 1000 Z" fill="#e3effc" stroke="{INK}" stroke-width="7"/>'
        + back + snow_ground(930) + snowflakes(50, 2, 0, 2000, 0, 900, 6)))


def bg_cabin():
    logs = ''.join(f'<path d="M0 {y} L2000 {y}" stroke="#b8804a" stroke-width="8"/>' for y in range(110, 1080, 90))
    window = (f'<rect x="300" y="300" width="340" height="360" rx="16" fill="#cfe9ff" stroke="{INK}" stroke-width="10"/>'
              + snowflakes(16, 9, 320, 620, 320, 600, 7)
              + f'<path d="M300 560 Q400 520 470 560 Q550 520 640 560 L640 660 L300 660 Z" fill="#fff" stroke="{INK}" stroke-width="6"/>'
              f'<path d="M470 300 L470 660 M300 480 L640 480" stroke="{INK}" stroke-width="10"/>'
              f'<rect x="280" y="650" width="380" height="30" rx="10" fill="{WOOD_DARK}" stroke="{INK}" stroke-width="8"/>')
    fire = (f'<rect x="1440" y="640" width="380" height="440" fill="#c98466" stroke="{INK}" stroke-width="10"/>'
            + ''.join(f'<path d="M1440 {y} L1820 {y}" stroke="#a9654b" stroke-width="6"/>' for y in range(700, 1080, 60))
            + f'<path d="M1520 1080 L1520 860 Q1630 760 1740 860 L1740 1080 Z" fill="#3b2a24" stroke="{INK}" stroke-width="9"/>'
            f'<path d="M1570 1060 Q1580 960 1630 920 Q1640 980 1680 960 Q1700 1010 1690 1060 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="6"/>'
            f'<path d="M1600 1060 Q1610 1000 1636 980 Q1650 1020 1664 1060 Z" fill="{YELLOW}"/>'
            f'<rect x="1410" y="610" width="440" height="44" rx="12" fill="{WOOD_DARK}" stroke="{INK}" stroke-width="9"/>'
            + ''.join(f'<path d="M{x} 654 L{x} 720 Q{x + 22} 740 {x + 40} 720 L{x + 40} 690" fill="{c}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>' for x, c in ((1480, RED), (1600, GREEN), (1720, RED))))
    rug = f'<ellipse cx="960" cy="1230" rx="560" ry="110" fill="{RED}" stroke="{INK}" stroke-width="8"/><ellipse cx="960" cy="1230" rx="440" ry="80" fill="none" stroke="{GOLD}" stroke-width="10"/>'
    return svg(2000, 1400, (
        '<rect width="2000" height="1400" fill="#d99a5c"/>' + logs + window + fire
        + f'<rect x="0" y="1080" width="2000" height="320" fill="#a86a3d"/><path d="M0 1080 L2000 1080" stroke="{INK}" stroke-width="9"/>'
        + ''.join(f'<path d="M{x} 1080 L{x - 40 + (x - 1000) * 0.1:.0f} 1400" stroke="#8a5530" stroke-width="6"/>' for x in range(80, 2000, 180))
        + rug))


TR('bg-forest', bg_forest())
TR('bg-cabin', bg_cabin())

TR('saw', svg(320, 120, (
    f'<path d="M110 30 L300 40 L300 86 L110 92 Z" fill="#d7dce4" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} 90 l9 16 l9 -16" fill="#d7dce4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>' for x in range(114, 296, 18))
    + f'<path d="M10 24 Q10 8 30 8 L110 8 Q126 8 126 24 L126 98 Q126 114 110 114 L30 114 Q10 114 10 98 Z" fill="{RED}" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="36" y="38" width="64" height="46" rx="20" fill="#fff6ea" stroke="{INK}" stroke-width="6"/>'
    + shine('M140 46 L280 52', 6))))
TR('stump', svg(140, 70, (
    f'<path d="M20 60 L26 18 L114 18 L120 60 Z" fill="{WOOD_DARK}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<ellipse cx="70" cy="18" rx="44" ry="13" fill="#f0c99a" stroke="{INK}" stroke-width="6"/>'
    f'<ellipse cx="70" cy="18" rx="22" ry="6" fill="none" stroke="{WOOD}" stroke-width="4"/>')))
TR('stand', svg(240, 100, (
    f'<path d="M20 88 L50 22 L190 22 L220 88 Z" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<rect x="40" y="10" width="160" height="26" rx="10" fill="{RED_DARK}" stroke="{INK}" stroke-width="7"/>'
    + shine('M60 60 L90 32', 6))))


def ball_orn(color, stripe):
    return svg(100, 116, (
        f'<rect x="38" y="6" width="24" height="18" rx="4" fill="{GOLD}" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="50" cy="66" r="44" fill="{color}" stroke="{INK}" stroke-width="7"/>'
        f'<path d="M10 66 Q50 84 90 66" fill="none" stroke="{stripe}" stroke-width="10"/>'
        '<ellipse cx="36" cy="50" rx="10" ry="14" fill="#fff" opacity="0.6"/>'))


TR('orn-red', ball_orn(RED, GOLD))
TR('orn-blue', ball_orn(BLUE, '#fff'))
TR('orn-cane', svg(80, 130, (
    f'<path d="M50 120 L50 40 Q50 12 30 12 Q12 12 12 34" fill="none" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
    f'<path d="M50 120 L50 40 Q50 12 30 12 Q12 12 12 34" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>'
    f'<path d="M50 120 L50 40 Q50 12 30 12 Q12 12 12 34" fill="none" stroke="{RED}" stroke-width="14" stroke-dasharray="12 12"/>')))
TR('orn-bell', svg(110, 110, (
    f'<path d="M55 10 Q86 14 88 56 Q90 78 102 88 L8 88 Q20 78 22 56 Q24 14 55 10 Z" fill="{GOLD}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<circle cx="55" cy="94" r="12" fill="{GOLD}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M30 40 Q36 24 50 20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>')))
TR('orn-gingerbread', svg(110, 130, (
    f'<path d="M55 8 Q78 8 78 32 Q78 46 68 52 L98 62 Q108 70 98 80 L74 76 L84 116 Q80 126 68 122 L55 94 L42 122 Q30 126 26 116 L36 76 L12 80 Q2 70 12 62 L42 52 Q32 46 32 32 Q32 8 55 8 Z" '
    f'fill="#c47a3d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<circle cx="46" cy="30" r="4" fill="{INK}"/><circle cx="64" cy="30" r="4" fill="{INK}"/>'
    f'<path d="M47 40 Q55 46 63 40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
    + ''.join(f'<circle cx="55" cy="{y}" r="5" fill="{RED}"/>' for y in (64, 80)))))
TR('orn-snowflake', svg(110, 110, (
    ''.join(f'<path d="M55 55 L{55 + 44 * math.cos(a):.0f} {55 + 44 * math.sin(a):.0f}" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            for a in [i * math.pi / 3 for i in range(6)])
    + ''.join(f'<path d="M55 55 L{55 + 44 * math.cos(a):.0f} {55 + 44 * math.sin(a):.0f}" stroke="#bfe6ff" stroke-width="8" stroke-linecap="round"/>'
              for a in [i * math.pi / 3 for i in range(6)])
    + f'<circle cx="55" cy="55" r="12" fill="#fff" stroke="{INK}" stroke-width="5"/>')))


def present(color, ribbon, w=150, h=130):
    return svg(w, h, (
        f'<rect x="10" y="40" width="{w - 20}" height="{h - 48}" rx="10" fill="{color}" stroke="{INK}" stroke-width="8"/>'
        f'<rect x="4" y="30" width="{w - 8}" height="30" rx="8" fill="{color}" stroke="{INK}" stroke-width="8"/>'
        f'<rect x="{w / 2 - 12}" y="30" width="24" height="{h - 38}" fill="{ribbon}" stroke="{INK}" stroke-width="5"/>'
        f'<path d="M{w / 2} 30 Q{w / 2 - 50} -6 {w / 2 - 36} 30 Z M{w / 2} 30 Q{w / 2 + 50} -6 {w / 2 + 36} 30 Z" fill="{ribbon}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'))


TR('present-1', present(BLUE, GOLD))
TR('present-2', present(PINK, '#fff', 130, 110))
TR('present-3', present(GREEN, RED, 170, 120))

icon(TR, 'step-pick', place(fir(), 20, 10, 0.11) + f'<circle cx="64" cy="64" r="10" fill="none" stroke="{RED}" stroke-width="5"/>', '#eaf6ff')
icon(TR, 'step-saw', f'<path d="M30 40 L78 42 L78 54 L30 56 Z" fill="#d7dce4" stroke="{INK}" stroke-width="4"/>'
     + f'<rect x="12" y="36" width="24" height="24" rx="6" fill="{RED}" stroke="{INK}" stroke-width="4"/>'
     + ''.join(f'<path d="M{x} 56 l3 6 l3 -6" fill="none" stroke="{INK}" stroke-width="2"/>' for x in range(34, 78, 7)))
icon(TR, 'step-haul', place(sled_svg(), 8, 44, 0.2) + f'<path d="M22 42 L70 30 L72 44 Z" fill="{GREEN}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>', '#eaf6ff')
icon(TR, 'step-stand', place(fir(), 26, 8, 0.07) + f'<path d="M28 76 L34 62 L56 62 L62 76 Z" fill="{RED}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>')
icon(TR, 'step-lights', ''.join(f'<path d="M12 {30 + i * 4} Q45 {44 + i * 4} 78 {30 + i * 4}" fill="none" stroke="{INK}" stroke-width="3"/>' for i in (0,))
     + ''.join(f'<circle cx="{x}" cy="{y}" r="8" fill="{c}" stroke="{INK}" stroke-width="3"/>' for x, y, c in ((20, 40, RED), (36, 46, GOLD), (54, 46, GREEN), (70, 40, BLUE)))
     + ''.join(f'<path d="M14 {60} Q45 74 76 60" fill="none" stroke="{INK}" stroke-width="3"/>' for _ in (0,))
     + ''.join(f'<circle cx="{x}" cy="{y}" r="8" fill="{c}" stroke="{INK}" stroke-width="3"/>' for x, y, c in ((24, 68, PINK), (45, 72, RED), (66, 68, GOLD))), '#2f3a6b')
icon(TR, 'step-ornaments', place(ball_orn(RED, GOLD), 14, 14, 0.5) + place(ball_orn(BLUE, '#fff'), 44, 30, 0.42))
icon(TR, 'step-star', f'<path d="{star_path(45, 47, 32, 14)}" fill="{GOLD}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>', '#2f3a6b')

sticker(TR, 'sticker-tree', place(fir(), 50, 30, 0.3)
        + ''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="{c}" stroke="{INK}" stroke-width="4"/>' for x, y, c in ((110, 100, RED), (140, 120, GOLD), (100, 150, BLUE), (150, 160, PINK)))
        + f'<path d="{star_path(128, 36, 22, 10)}" fill="{GOLD}" stroke="{INK}" stroke-width="5"/>', '#eaf6ff')
sticker(TR, 'sticker-star', f'<path d="{star_path(120, 124, 78, 34)}" fill="{GOLD}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>' + face(120, 124, 1.3), '#2f3a6b')
sticker(TR, 'sticker-present', place(present(RED, GOLD), 45, 60, 1.0), '#fff1f6')
sticker(TR, 'sticker-ornament', place(ball_orn(BLUE, '#fff'), 70, 50, 1.0) + sparkle(180, 70, 12, YELLOW), '#fff6d8')


# ---- build a snowman ---------------------------------------------------------------------

def small(w, h, k, body):
    """A picture drawn at w x h, saved k times as big (so it fits its bin)."""
    return svg(round(w * k), round(h * k), f'<g transform="scale({k})">{body}</g>')


SN('ball', svg(240, 240, (
    f'<circle cx="120" cy="120" r="110" fill="#fff" stroke="{INK}" stroke-width="9"/>'
    f'<path d="M40 160 Q120 220 200 160" fill="none" stroke="{SNOW_SHADE}" stroke-width="22" stroke-linecap="round"/>'
    f'<circle cx="80" cy="120" r="6" fill="{SNOW_SHADE}"/><circle cx="150" cy="96" r="5" fill="{SNOW_SHADE}"/><circle cx="130" cy="150" r="7" fill="{SNOW_SHADE}"/>'
    + shine('M60 70 Q80 46 110 40', 12))))
SN('coal', small(60, 60, 0.78, f'<path d="M30 6 Q52 8 54 30 Q52 52 30 54 Q8 52 6 30 Q8 8 30 6 Z" fill="#3b3b44" stroke="{INK}" stroke-width="5"/><circle cx="22" cy="22" r="6" fill="#fff" opacity="0.5"/>'))
SN('carrot', small(130, 60, 0.8, (
    f'<path d="M8 18 Q16 8 30 10 L124 30 L30 50 Q16 52 8 42 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<path d="M50 20 L54 28 M76 26 L80 32 M50 40 L54 34" stroke="#d9762a" stroke-width="4" stroke-linecap="round"/>')))
SN('tophat', small(200, 170, 0.75, (
    f'<rect x="44" y="10" width="112" height="120" rx="10" fill="#3b3b44" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="44" y="98" width="112" height="22" fill="{RED}" stroke="{INK}" stroke-width="5"/>'
    f'<rect x="8" y="124" width="184" height="30" rx="14" fill="#3b3b44" stroke="{INK}" stroke-width="8"/>'
    + shine('M62 30 L62 86', 8))))
SN('scarf', small(260, 170, 0.75, (
    f'<path d="M12 30 Q130 72 248 30 L240 74 Q130 116 20 74 Z" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M170 76 L186 160 L226 150 L206 66" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} 44 L{x} 90" stroke="#fff" stroke-width="10" opacity="0.8"/>' for x in (70, 130, 190))
    + f'<path d="M182 138 L222 128" stroke="#fff" stroke-width="10" opacity="0.8"/>')))
SN('arm', small(250, 120, 0.76, (
    f'<path d="M10 100 L230 20 M170 42 L190 4 M120 60 L150 84" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
    f'<path d="M10 100 L230 20 M170 42 L190 4 M120 60 L150 84" fill="none" stroke="{WOOD_DARK}" stroke-width="10" stroke-linecap="round"/>')))
SN('button', small(60, 60, 0.78, (
    f'<circle cx="30" cy="30" r="24" fill="{RED}" stroke="{INK}" stroke-width="5"/>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="{INK}"/>' for x, y in ((24, 24), (36, 24), (24, 36), (36, 36))))))
SN('earmuffs', svg(240, 110, (
    f'<path d="M40 70 Q40 10 120 10 Q200 10 200 70" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
    f'<path d="M40 70 Q40 10 120 10 Q200 10 200 70" fill="none" stroke="{PURPLE}" stroke-width="10" stroke-linecap="round"/>'
    f'<circle cx="38" cy="74" r="32" fill="{PINK}" stroke="{INK}" stroke-width="7"/><circle cx="202" cy="74" r="32" fill="{PINK}" stroke="{INK}" stroke-width="7"/>')))

icon(SN, 'step-roll', f'<circle cx="45" cy="50" r="26" fill="#fff" stroke="{INK}" stroke-width="5"/><path d="M14 74 L76 74" stroke="{SNOW_SHADE}" stroke-width="8" stroke-linecap="round"/>'
     f'<path d="M24 30 Q34 18 46 20" fill="none" stroke="{BLUE}" stroke-width="4" stroke-linecap="round"/>', '#eaf6ff')
icon(SN, 'step-dress', snowman_body(45, 82, 0.17), '#eaf6ff')
icon(SN, 'step-play', snowman_body(45, 82, 0.17) + sparkle(72, 24, 8, YELLOW) + sparkle(18, 30, 6, PINK), '#fff1f6')

sticker(SN, 'sticker-snowman', snowman_body(120, 214, 0.42), '#eaf6ff')
sticker(SN, 'sticker-snowball', f'<circle cx="120" cy="128" r="70" fill="#fff" stroke="{INK}" stroke-width="8"/><path d="M70 150 Q120 190 170 150" fill="none" stroke="{SNOW_SHADE}" stroke-width="14" stroke-linecap="round"/>'
        + face(120, 120, 1.2), '#bfe6ff')
sticker(SN, 'sticker-carrot', f'<g transform="translate(50 96) scale(1.1)">'
        f'<path d="M8 18 Q16 8 30 10 L124 30 L30 50 Q16 52 8 42 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/></g>'
        + f'<path d="M58 110 Q40 80 50 70 M58 116 Q30 106 26 92" fill="none" stroke="{GREEN}" stroke-width="9" stroke-linecap="round"/>', '#fff6d8')
sticker(SN, 'sticker-hat', f'<g transform="translate(40 46) scale(0.8)">'
        f'<rect x="44" y="10" width="112" height="120" rx="10" fill="#3b3b44" stroke="{INK}" stroke-width="9"/>'
        f'<rect x="44" y="98" width="112" height="22" fill="{RED}" stroke="{INK}" stroke-width="6"/>'
        f'<rect x="8" y="124" width="184" height="30" rx="14" fill="#3b3b44" stroke="{INK}" stroke-width="9"/></g>', '#fff1f6')


# ---- sledding ----------------------------------------------------------------------------

def bg_hill(top, bottom, sun, far, night=False):
    pines = ''.join(place(fir(snow=True), x, y, k) for x, y, k in ((40, 560, 0.5), (1760, 600, 0.45), (1640, 700, 0.3)))
    stars = ''.join(sparkle(x, y, 8, '#fff') for x, y in ((300, 140), (700, 90), (1100, 160), (1500, 110), (1800, 220), (500, 260))) if night else ''
    return svg(2000, 1400, (
        f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>' + stars
        + f'<circle cx="1560" cy="300" r="80" fill="{sun}" stroke="{INK}" stroke-width="7"/>'
        + f'<path d="M0 700 Q500 420 1000 640 Q1500 460 2000 660 L2000 1000 L0 1000 Z" fill="{far}" stroke="{INK}" stroke-width="7"/>'
        + pines + snow_ground(1080) + snowflakes(36, 4, 0, 2000, 0, 900, 6)))


SL('bg-hill', bg_hill('#9fd8ff', '#eaf7ff', '#fff4b8', '#e3effc'))
SL('bg-sunset', bg_hill('#ff9fb6', '#ffe0b8', '#ffd86b', '#f3e2f0', night=True))
SL('pile', svg(320, 160, (
    f'<path d="M10 150 Q20 70 90 60 Q120 10 180 30 Q250 20 270 80 Q314 96 310 150 Z" fill="#fff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M50 140 Q160 120 280 140" fill="none" stroke="{SNOW_SHADE}" stroke-width="14" stroke-linecap="round"/>'
    + shine('M90 80 Q120 50 160 46', 10))))

icon(SL, 'step-sled', f'<path d="M8 30 Q40 34 60 60 Q70 72 84 72" fill="none" stroke="{BLUE}" stroke-width="6" stroke-linecap="round"/>' + place(sled_svg(), 30, 40, 0.15, 25), '#eaf6ff')
icon(SL, 'step-jump', f'<path d="M8 60 Q30 60 44 40" fill="none" stroke="{BLUE}" stroke-width="6" stroke-linecap="round"/>' + place(sled_svg(), 44, 16, 0.13, -15)
     + f'<path d="M50 80 Q60 66 70 68 Q80 64 86 80 Z" fill="#fff" stroke="{INK}" stroke-width="4"/>', '#ffe0b8')

sticker(SL, 'sticker-sled', place(sled_svg(), 40, 90, 0.42) + snowflakes(6, 2, 50, 190, 40, 90, 6), '#eaf6ff')
sticker(SL, 'sticker-hill', f'<path d="M30 180 Q100 60 210 160 Z" fill="#fff" stroke="{INK}" stroke-width="7"/>' + place(sled_svg(), 70, 110, 0.2, 40), '#bfe6ff')
sticker(SL, 'sticker-snowflake', ''.join(f'<path d="M120 120 L{120 + 70 * math.cos(a):.0f} {120 + 70 * math.sin(a):.0f}" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                                         for a in [i * math.pi / 3 for i in range(6)])
        + ''.join(f'<path d="M120 120 L{120 + 70 * math.cos(a):.0f} {120 + 70 * math.sin(a):.0f}" stroke="#bfe6ff" stroke-width="10" stroke-linecap="round"/>'
                  for a in [i * math.pi / 3 for i in range(6)]) + face(120, 116, 0.9), '#2f3a6b')
sticker(SL, 'sticker-mitten', f'<path d="M80 200 L80 110 Q80 60 120 60 Q160 60 160 110 L160 150 Q190 130 196 150 Q200 170 160 196 L160 200 Z" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<rect x="72" y="178" width="96" height="30" rx="10" fill="#fff" stroke="{INK}" stroke-width="7"/>', '#fff6d8')


# ---- lights on the houses ------------------------------------------------------------------

def bg_street():
    stars = ''.join(sparkle(x, y, 9, '#fff3b0') for x, y in ((260, 160), (520, 90), (880, 200), (1180, 110), (1500, 180), (1760, 120), (380, 330), (1300, 300)))
    return svg(2000, 1400, (
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2552"/><stop offset="1" stop-color="#46508a"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>' + stars
        + f'<circle cx="1660" cy="260" r="72" fill="#fff4b8" stroke="{INK}" stroke-width="7"/><circle cx="1690" cy="240" r="64" fill="#2a3266"/>'
        + f'<path d="M0 780 Q500 640 1000 740 Q1500 640 2000 760 L2000 1000 L0 1000 Z" fill="#5b6aa8" stroke="{INK}" stroke-width="7"/>'
        + snow_ground(980, '#e6eefc', '#c3d0ea') + snowflakes(40, 6, 0, 2000, 0, 900, 5)))


LI('bg-street', bg_street())


def house(wall, roof, door):
    """A house, 300 x 340. Roof edge: (14, 150) - (150, 24) - (286, 150). Windows dark (they light up in code)."""
    return svg(300, 340, (
        f'<rect x="34" y="140" width="232" height="192" fill="{wall}" stroke="{INK}" stroke-width="9"/>'
        f'<rect x="196" y="40" width="40" height="80" fill="#9a6a5a" stroke="{INK}" stroke-width="8"/>'
        f'<path d="M14 150 L150 24 L286 150 Z" fill="{roof}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
        f'<path d="M24 146 L150 32 L276 146" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<rect x="56" y="180" width="64" height="60" rx="6" fill="#3a4060" stroke="{INK}" stroke-width="7"/>'
        f'<rect x="180" y="180" width="64" height="60" rx="6" fill="#3a4060" stroke="{INK}" stroke-width="7"/>'
        f'<path d="M88 180 L88 240 M56 210 L120 210 M212 180 L212 240 M180 210 L244 210" stroke="{INK}" stroke-width="5"/>'
        f'<path d="M124 332 L124 270 Q150 248 176 270 L176 332 Z" fill="{door}" stroke="{INK}" stroke-width="7"/>'
        f'<circle cx="166" cy="302" r="5" fill="{GOLD}"/>'))


LI('house-1', house('#ffd1a8', RED_DARK, GREEN_DARK))
LI('house-2', house('#bfe6ff', '#5b6aa8', RED))
LI('house-3', house('#e3d1ff', GREEN_DARK, '#8a5530'))
LI('house-4', house('#fff0b0', '#8a5530', BLUE))
LI('wreath', svg(100, 100, (
    f'<circle cx="50" cy="50" r="38" fill="none" stroke="{INK}" stroke-width="26"/>'
    f'<circle cx="50" cy="50" r="38" fill="none" stroke="{GREEN}" stroke-width="16"/>'
    + ''.join(f'<circle cx="{50 + 38 * math.cos(a):.0f}" cy="{50 + 38 * math.sin(a):.0f}" r="5" fill="{RED}"/>' for a in [i * math.pi / 4 for i in range(8)])
    + f'<path d="M50 84 L34 98 L50 90 L66 98 Z" fill="{RED}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>')))

icon(LI, 'step-houses', place(house('#ffd1a8', RED_DARK, GREEN_DARK), 18, 14, 0.18)
     + ''.join(f'<circle cx="{20 + i * 8}" cy="{41 - (i if i < 4 else 8 - i) * 5}" r="3.5" fill="{[RED, GOLD, GREEN][i % 3]}"/>' for i in range(9)), '#2f3a6b')
icon(LI, 'step-tree', place(fir(), 26, 10, 0.07) + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="{c}"/>' for x, y, c in ((40, 34, RED), (50, 44, GOLD), (36, 54, BLUE), (54, 60, PINK))), '#2f3a6b')
icon(LI, 'step-show', sparkle(30, 34, 12, YELLOW) + sparkle(60, 54, 14, PINK) + sparkle(36, 64, 8, BLUE), '#2f3a6b')

sticker(LI, 'sticker-house', place(house('#ffd1a8', RED_DARK, GREEN_DARK).replace('#3a4060', '#ffe066'), 56, 40, 0.42)
        + ''.join(f'<circle cx="{62 + i * 13}" cy="{104 - (i if i < 5 else 10 - i) * 11}" r="6" fill="{[RED, GOLD, GREEN, BLUE][i % 4]}" stroke="{INK}" stroke-width="2"/>' for i in range(11)), '#2f3a6b')
sticker(LI, 'sticker-wreath', f'<g transform="translate(46 46) scale(1.5)">'
        f'<circle cx="50" cy="50" r="38" fill="none" stroke="{INK}" stroke-width="26"/><circle cx="50" cy="50" r="38" fill="none" stroke="{GREEN}" stroke-width="16"/>'
        + ''.join(f'<circle cx="{50 + 38 * math.cos(a):.0f}" cy="{50 + 38 * math.sin(a):.0f}" r="5" fill="{RED}"/>' for a in [i * math.pi / 4 for i in range(8)]) + '</g>', '#fff1f6')
sticker(LI, 'sticker-lights', ''.join(f'<path d="M30 {y} Q120 {y + 40} 210 {y}" fill="none" stroke="{INK}" stroke-width="4"/>' for y in (90, 150))
        + ''.join(f'<circle cx="{x}" cy="{y}" r="12" fill="{c}" stroke="{INK}" stroke-width="4"/>' for x, y, c in
                  ((50, 102, RED), (90, 114, GOLD), (130, 116, GREEN), (170, 112, BLUE), (60, 166, PINK), (110, 176, RED), (160, 172, GOLD), (200, 156, GREEN))), '#2f3a6b')
sticker(LI, 'sticker-moon', f'<circle cx="120" cy="120" r="70" fill="#fff4b8" stroke="{INK}" stroke-width="8"/><circle cx="150" cy="100" r="62" fill="#2f3a6b"/>'
        + sparkle(170, 170, 12, YELLOW) + sparkle(70, 70, 8, '#fff'), '#2f3a6b')

print('winter art written')
