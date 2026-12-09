# Creates the ART STUDIO world's pictures (then `npm run draw-art` shades them):
#   art/flat/studio/    shared: the studio room, the paint blob (white: the game tints it),
#                       Bear's beret, the tool buttons, the stamp shapes (white, tinted)
#   art/flat/doodle/    free drawing: step icons, stickers
#   art/flat/coloring/  coloring pages: step icons, stickers (the pages are drawn in code)
#   art/flat/magic/     magic drawings: meadow + night backgrounds, Bear's car, rain cloud,
#                       flower bud + flowers, step icons, stickers
#   art/flat/scratch/   scratch pictures: space, sea and sky pictures + what moves in them
#   art/flat/ui/        world-studio (Home tile), tile-doodle, -coloring, -magic, -scratch
# Run from the project folder:
#   python scripts/make-studio-art.py      (then `npm run draw-art`)
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from artlib import INK, sparkle, star_path, svg, writer  # noqa: E402
from artlib import sticker as _sticker  # noqa: E402

S = writer('art/flat/studio')
DO = writer('art/flat/doodle')
CO = writer('art/flat/coloring')
MA = writer('art/flat/magic')
SC = writer('art/flat/scratch')
UI = writer('art/flat/ui')

RED = '#ff5a5f'
ORANGE = '#ff9a3d'
YELLOW = '#ffd84d'
GREEN = '#7bd148'
BLUE = '#4fb3ff'
PURPLE = '#b67df2'
PINK = '#ff8fc7'
BROWN = '#b07a4f'
WOOD = '#d9a066'
WOOD_DARK = '#a9713f'
BEAR = '#c98a52'
BEAR_LIGHT = '#f0c99a'
RAINBOW = [RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE]


def shine(d, w=8):
    return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" opacity="0.55"/>'


def inner(s):
    """The inside of an svg() picture (to reuse it inside another)."""
    return s[s.index('>') + 1:-6]


def place(s, x, y, k=1.0, rot=0):
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({k})">{inner(s)}</g>'


# ---- shared pictures ------------------------------------------------------------------

# A splat of paint (pale grey body + white shine: tinted, the body is the color and the
# shine a lighter version of it).
BLOB = ('M60 10 Q84 8 96 26 Q114 30 110 54 Q122 72 106 88 Q104 110 80 108 Q66 122 48 110 '
        'Q24 116 18 94 Q2 80 12 60 Q4 36 26 28 Q38 8 60 10 Z')


def paint():
    return svg(120, 124, (
        f'<path d="{BLOB}" transform="translate(3 5)" fill="{INK}" opacity="0.2"/>'
        f'<path d="{BLOB}" fill="#d6d6d6" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        '<ellipse cx="48" cy="44" rx="22" ry="15" fill="#ffffff"/>'
        '<circle cx="80" cy="36" r="7" fill="#ffffff"/>'))


S('paint', paint())

S('beret', svg(220, 120, (
    f'<path d="M14 82 Q20 30 104 22 Q196 18 208 70 Q210 92 180 96 Q110 104 40 100 Q12 98 14 82 Z" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M30 92 Q110 108 196 88" fill="none" stroke="#c9363b" stroke-width="10" stroke-linecap="round"/>'
    f'<path d="M100 24 Q98 6 112 4" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    + shine('M44 54 Q70 34 110 32'))))


def crayon(color, x=0, y=0, k=1.0, rot=0):
    """A fat crayon pointing up-right (in a 140 x 140 box)."""
    body = (f'<path d="M30 122 L18 110 L86 42 L98 54 Z" fill="{color}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            f'<path d="M86 42 L110 26 L114 30 L98 54 Z" fill="{color}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            f'<path d="M40 100 L74 66 M52 112 L86 78" stroke="#fff" stroke-width="6" opacity="0.6"/>'
            f'<path d="M18 110 L30 122 L22 128 L12 118 Z" fill="{INK}" opacity="0.3"/>')
    return f'<g transform="translate({x} {y}) rotate({rot} 70 70) scale({k})">{body}</g>'


def brush(tip_colors, x=0, y=0, k=1.0):
    """A paintbrush (handle down-left, tip up-right) with a striped tip."""
    tip = ''.join(f'<path d="M{88 + i * 4} {50 - i * 4} L{96 + i * 4} {58 - i * 4}" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
                  for i, c in enumerate(tip_colors))
    return (f'<g transform="translate({x} {y}) scale({k})">'
            f'<path d="M14 126 L80 60 L94 74 L28 140 Q16 146 10 138 Q6 132 14 126 Z" fill="{WOOD}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            f'<path d="M74 66 L88 52 L102 66 L88 80 Z" fill="#c9ced6" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M88 52 Q104 22 132 10 Q122 40 102 66 Z" fill="{tip_colors[0]}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            + tip + '</g>')


def badge(content, bg='#fff6e8'):
    """A round tool button (140 x 140)."""
    return svg(140, 140, (
        f'<circle cx="72" cy="74" r="64" fill="{INK}" opacity="0.18"/>'
        f'<circle cx="70" cy="70" r="64" fill="{bg}" stroke="{INK}" stroke-width="7"/>{content}'
        + shine('M28 50 Q40 22 70 16', 7)))


S('tool-crayon', badge(crayon(RED, 4, 4, 0.85)))
rb = ''.join(f'<path d="M30 {108 - i * 9} Q70 {40 - i * 9} 110 {108 - i * 9}" fill="none" stroke="{c}" stroke-width="10" stroke-linecap="round"/>'
             for i, c in enumerate(RAINBOW[::-1]))
S('tool-rainbow', badge(rb + brush([RED, YELLOW, BLUE], 34, 38, 0.6), '#f3f0ff'))
wand = (f'<path d="M30 116 L82 64" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
        f'<path d="M30 116 L82 64" stroke="{PURPLE}" stroke-width="8" stroke-linecap="round"/>'
        f'<path d="{star_path(92, 52, 32, 14)}" fill="{YELLOW}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        + sparkle(40, 44, 12, YELLOW) + sparkle(112, 102, 10, PINK) + sparkle(64, 30, 7, '#ffffff'))
S('tool-sparkle', badge(wand, '#2f3a6b'))

# The stamp shapes (white with an outline: the game tints them the chosen color).
HEART = 'M80 140 Q22 98 18 62 Q16 26 48 22 Q70 20 80 44 Q90 20 112 22 Q144 26 142 62 Q138 98 80 140 Z'
PAW = (f'<ellipse cx="80" cy="104" rx="40" ry="34" fill="#ffffff" stroke="{INK}" stroke-width="8"/>'
       + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="17" ry="21" fill="#ffffff" stroke="{INK}" stroke-width="8"/>'
                 for x, y in ((36, 64), (62, 40), (98, 40), (124, 64))))


def flower_shape(cx, cy, r, petal='#ffffff', mid='#e6e6e6'):
    petals = ''.join(f'<circle cx="{cx + math.cos(math.radians(a)) * r * 0.62:.1f}" cy="{cy + math.sin(math.radians(a)) * r * 0.62:.1f}" r="{r * 0.42:.1f}" fill="{petal}" stroke="{INK}" stroke-width="8"/>'
                     for a in range(-90, 270, 60))
    return petals + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.4:.1f}" fill="{mid}" stroke="{INK}" stroke-width="8"/>'


S('stamp-star', svg(160, 160, f'<path d="{star_path(80, 84, 74, 32)}" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'))
S('stamp-heart', svg(160, 160, f'<path d="{HEART}" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'))
S('stamp-flower', svg(160, 160, flower_shape(80, 80, 70)))
S('stamp-paw', svg(160, 160, PAW))
S('tool-stamp-star', badge(f'<path d="{star_path(70, 74, 46, 20)}" fill="{YELLOW}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'))
S('tool-stamp-heart', badge(f'<g transform="translate(22 24) scale(0.6)"><path d="{HEART}" fill="{RED}" stroke="{INK}" stroke-width="11" stroke-linejoin="round"/></g>'))
S('tool-stamp-flower', badge(flower_shape(70, 70, 50, PINK, YELLOW)))
S('tool-stamp-paw', badge(f'<g transform="translate(20 20) scale(0.62)">{PAW.replace("#ffffff", BROWN)}</g>'))


def bg_studio():
    """The studio room, 2000 x 1400 (the stage is the middle 1600 x 1200, from (200, 100))."""
    boards = ''.join(f'<path d="M{x} 1140 L{x - 60 + (x - 1000) * 0.12:.0f} 1400" stroke="{WOOD_DARK}" stroke-width="6"/>' for x in range(100, 2000, 190))
    flags = ''
    for i, x in enumerate(range(60, 1980, 110)):
        y = 170 + 40 * math.sin((x - 60) / 1920 * math.pi)
        flags += f'<path d="M{x} {y - 26} L{x + 80} {y - 22} L{x + 40} {y + 50} Z" fill="{RAINBOW[i % 6]}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    splats = ''.join(f'<path d="{BLOB}" transform="translate({x} {y}) scale({k} {k * 0.45})" fill="{c}" stroke="{INK}" stroke-width="10"/>'
                     for x, y, k, c in ((260, 1230, 1.1, BLUE), (1560, 1250, 1.2, PINK), (1720, 1170, 0.8, YELLOW), (420, 1320, 0.7, GREEN)))
    window = (f'<rect x="230" y="300" width="260" height="300" rx="20" fill="#bfe9ff" stroke="{INK}" stroke-width="10"/>'
              f'<circle cx="420" cy="380" r="40" fill="#ffe066" stroke="{INK}" stroke-width="6"/>'
              f'<path d="M230 520 Q300 470 360 510 Q420 470 490 520 L490 600 L230 600 Z" fill="#8fd16a" stroke="{INK}" stroke-width="6"/>'
              f'<path d="M360 300 L360 600 M230 450 L490 450" stroke="{INK}" stroke-width="10"/>'
              f'<rect x="210" y="590" width="300" height="26" rx="10" fill="{WOOD}" stroke="{INK}" stroke-width="8"/>')
    easel = (f'<path d="M640 1040 L560 1330" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
             f'<path d="M640 1040 L560 1330" stroke="{WOOD}" stroke-width="26" stroke-linecap="round"/>'
             f'<path d="M1360 1040 L1440 1330" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
             f'<path d="M1360 1040 L1440 1330" stroke="{WOOD}" stroke-width="26" stroke-linecap="round"/>'
             f'<rect x="560" y="1056" width="880" height="40" rx="14" fill="{WOOD}" stroke="{INK}" stroke-width="9"/>')
    return svg(2000, 1400, (
        '<defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4dc"/><stop offset="1" stop-color="#ffe2c2"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#wall)"/>'
        + ''.join(f'<path d="M{x} 0 L{x} 1140" stroke="#ffd9b0" stroke-width="34" opacity="0.6"/>' for x in range(120, 2000, 160))
        + f'<path d="M0 {170} Q1000 250 2000 170" fill="none" stroke="{INK}" stroke-width="6"/>' + flags
        + window
        + f'<rect x="0" y="1140" width="2000" height="260" fill="#e0a86c"/><path d="M0 1140 L2000 1140" stroke="{INK}" stroke-width="9"/>'
        + boards + splats + easel))


S('bg-studio', bg_studio())


# ---- Home tile + hub tiles -----------------------------------------------------------

def tile(w, bg, body):
    return svg(w, w, (
        f'<ellipse cx="{w / 2}" cy="{w - 14}" rx="{w * 0.38:.0f}" ry="10" fill="{INK}" opacity="0.18"/>'
        f'<rect x="14" y="10" width="{w - 28}" height="{w - 34}" rx="{w * 0.19:.0f}" fill="{bg}" stroke="{INK}" stroke-width="10"/>'
        + body
        + f'<path d="M50 {w * 0.2:.0f} Q80 36 {w * 0.38:.0f} 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'))


def easel_with_picture(x, y, k):
    pic = (f'<rect x="60" y="20" width="220" height="170" rx="10" fill="#ffffff" stroke="{INK}" stroke-width="8"/>'
           f'<circle cx="230" cy="62" r="24" fill="{YELLOW}" stroke="{INK}" stroke-width="6"/>'
           f'<path d="M64 150 Q120 100 170 140 Q220 110 276 150 L276 186 L64 186 Z" fill="{GREEN}" stroke="{INK}" stroke-width="6"/>'
           f'<path d="M92 80 Q120 50 150 80" fill="none" stroke="{BLUE}" stroke-width="10" stroke-linecap="round"/>'
           f'<path d="M130 120 Q160 92 190 120" fill="none" stroke="{RED}" stroke-width="10" stroke-linecap="round"/>')
    legs = (f'<path d="M120 190 L84 330 M220 190 L256 330 M170 190 L170 300" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M120 190 L84 330 M220 190 L256 330 M170 190 L170 300" stroke="{WOOD}" stroke-width="12" stroke-linecap="round"/>'
            f'<rect x="48" y="184" width="244" height="20" rx="8" fill="{WOOD}" stroke="{INK}" stroke-width="7"/>')
    return f'<g transform="translate({x} {y}) scale({k})">{legs}{pic}</g>'


def palette_board(x, y, k):
    board = (f'<path d="M20 70 Q20 10 100 10 Q190 10 190 70 Q190 120 130 120 Q110 120 112 104 Q114 88 96 90 Q70 92 74 112 Q60 130 36 116 Q20 104 20 70 Z" '
             f'fill="{WOOD}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
             + ''.join(f'<circle cx="{cx}" cy="{cy}" r="14" fill="{c}" stroke="{INK}" stroke-width="5"/>'
                       for cx, cy, c in ((56, 54, RED), (92, 36, YELLOW), (134, 38, BLUE), (164, 66, GREEN), (148, 96, PURPLE))))
    return f'<g transform="translate({x} {y}) scale({k})">{board}</g>'


UI('world-studio', tile(460, '#c9a8ff', easel_with_picture(56, 50, 1.0) + palette_board(250, 290, 0.9) + brush([PINK, PINK], 300, 196, 0.9)))
UI('tile-doodle', tile(340, '#ffe08a', (
    '<rect x="50" y="50" width="240" height="200" rx="14" fill="#fff" stroke="' + INK + '" stroke-width="8"/>'
    + f'<path d="M80 200 Q110 90 150 160 Q190 230 220 120 Q240 70 262 110" fill="none" stroke="{BLUE}" stroke-width="14" stroke-linecap="round"/>'
    + f'<path d="M84 110 Q120 70 160 100" fill="none" stroke="{RED}" stroke-width="12" stroke-linecap="round"/>'
    + crayon(GREEN, 170, 150, 1.0) + crayon(ORANGE, 120, 170, 0.9, 20))))
UI('tile-coloring', tile(340, '#a8e6ff', (
    '<rect x="44" y="44" width="250" height="230" rx="14" fill="#fff" stroke="' + INK + '" stroke-width="8"/>'
    + f'<circle cx="170" cy="150" r="70" fill="{YELLOW}" stroke="{INK}" stroke-width="8"/>'
    + f'<circle cx="120" cy="96" r="26" fill="{YELLOW}" stroke="{INK}" stroke-width="8"/><circle cx="220" cy="96" r="26" fill="#fff" stroke="{INK}" stroke-width="8"/>'
    + f'<circle cx="146" cy="140" r="8" fill="{INK}"/><circle cx="194" cy="140" r="8" fill="{INK}"/>'
    + f'<path d="M150 178 Q170 194 190 178" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    + place(paint(), 200, 190, 0.9).replace('#d6d6d6', PINK).replace('#ffffff', '#ffd1e8'))))
UI('tile-magic', tile(340, '#2f3a6b', (
    f'<path d="M40 260 Q120 170 200 210 Q260 240 300 180" fill="none" stroke="#6e7380" stroke-width="40" stroke-linecap="round"/>'
    + f'<path d="M40 260 Q120 170 200 210 Q260 240 300 180" fill="none" stroke="{YELLOW}" stroke-width="6" stroke-dasharray="18 22"/>'
    + ''.join(f'<circle cx="{110 + 34 * math.cos(math.radians(a)):.0f}" cy="{100 + 34 * math.sin(math.radians(a)):.0f}" r="9" fill="{c}"/>'
              for a, c in zip(range(0, 360, 30), RAINBOW * 2))
    + ''.join(f'<circle cx="{240 + 26 * math.cos(math.radians(a)):.0f}" cy="{90 + 26 * math.sin(math.radians(a)):.0f}" r="7" fill="{c}"/>'
              for a, c in zip(range(15, 375, 30), [YELLOW, PINK] * 6))
    + sparkle(110, 100, 18, '#ffffff') + sparkle(240, 90, 14, '#ffffff'))))
UI('tile-scratch', tile(340, '#ffd1e8', (
    f'<rect x="50" y="50" width="240" height="210" rx="14" fill="#bfe9ff" stroke="{INK}" stroke-width="8"/>'
    + f'<path d="M58 210 Q130 170 200 200 Q250 180 282 200 L282 252 L58 252 Z" fill="{GREEN}"/>'
    + f'<path d="M150 58 L282 58 L282 252 L210 252 Q190 200 220 160 Q170 150 180 110 Q150 100 150 58 Z" fill="#3b2a6b" stroke="{INK}" stroke-width="6"/>'
    + sparkle(240, 100, 14, YELLOW) + sparkle(250, 200, 10, '#ffffff') + sparkle(200, 76, 8, '#ffffff')
    + f'<g transform="translate(70 70) scale(0.5)"><path d="M100 20 Q160 60 140 160 L60 160 Q40 60 100 20 Z" fill="#fff" stroke="{INK}" stroke-width="14"/><circle cx="100" cy="90" r="22" fill="{BLUE}" stroke="{INK}" stroke-width="10"/></g>'
    + f'<g transform="translate(196 196) rotate(-30)"><rect x="0" y="0" width="26" height="90" rx="12" fill="{WOOD}" stroke="{INK}" stroke-width="7"/></g>')))


# ---- free drawing (doodle) -------------------------------------------------------------
def icon(write, name, body, bg='#fff6e8'):
    write(name, svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon(DO, 'step-crayon', crayon(RED, 3, 3, 0.6))
icon(DO, 'step-magic', f'<g transform="translate(-4 -4) scale(0.7)">{rb}</g>' + sparkle(64, 26, 9, YELLOW), '#f3f0ff')
icon(DO, 'step-stamp', f'<path d="{star_path(45, 47, 30, 13)}" fill="{YELLOW}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
icon(DO, 'step-frame', f'<rect x="18" y="20" width="54" height="50" fill="#fff" stroke="{WOOD}" stroke-width="10"/><rect x="13" y="15" width="64" height="60" fill="none" stroke="{INK}" stroke-width="4"/>'
     f'<path d="M26 58 Q40 36 54 52 Q60 44 66 56" fill="none" stroke="{BLUE}" stroke-width="5" stroke-linecap="round"/>')


def sticker(write, name, body, bg='#fff6ea'):
    _sticker(write, name, body, bg)


sticker(DO, 'sticker-crayons', crayon(RED, 20, 30, 1.0) + crayon(BLUE, 60, 40, 1.0, 15) + crayon(YELLOW, 40, 70, 0.9, -20), '#fff6d8')
sticker(DO, 'sticker-palette', palette_board(28, 56, 0.95), '#e8f8ff')
sticker(DO, 'sticker-easel', easel_with_picture(50, 40, 0.42), '#f3f0ff')
sticker(DO, 'sticker-artist', (
    f'<circle cx="80" cy="96" r="26" fill="{BEAR}" stroke="{INK}" stroke-width="7"/><circle cx="160" cy="96" r="26" fill="{BEAR}" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="120" cy="134" r="66" fill="{BEAR}" stroke="{INK}" stroke-width="8"/>'
    f'<ellipse cx="120" cy="156" rx="32" ry="24" fill="{BEAR_LIGHT}" stroke="{INK}" stroke-width="6"/>'
    f'<ellipse cx="120" cy="146" rx="12" ry="9" fill="{INK}"/>'
    f'<circle cx="98" cy="122" r="7" fill="{INK}"/><circle cx="142" cy="122" r="7" fill="{INK}"/>'
    f'<path d="M108 164 Q120 174 132 164" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    + '<g transform="translate(56 40) scale(0.62)">'
    f'<path d="M14 82 Q20 30 104 22 Q196 18 208 70 Q210 92 180 96 Q110 104 40 100 Q12 98 14 82 Z" fill="{RED}" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M100 24 Q98 6 112 4" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/></g>'), '#fff1f6')


# ---- coloring pages (the pages themselves are drawn in code) -----------------------------
icon(CO, 'step-page-bear', f'<circle cx="28" cy="30" r="11" fill="{BEAR}" stroke="{INK}" stroke-width="4"/><circle cx="62" cy="30" r="11" fill="#fff" stroke="{INK}" stroke-width="4"/>'
     f'<circle cx="45" cy="50" r="25" fill="{BEAR}" stroke="{INK}" stroke-width="4"/><circle cx="37" cy="46" r="3.5" fill="{INK}"/><circle cx="53" cy="46" r="3.5" fill="{INK}"/>'
     f'<path d="M38 58 Q45 64 52 58" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
icon(CO, 'step-page-truck', f'<rect x="14" y="34" width="44" height="26" rx="5" fill="{RED}" stroke="{INK}" stroke-width="4"/>'
     f'<path d="M58 60 L58 28 L70 28 L78 44 L78 60 Z" fill="#fff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
     f'<circle cx="28" cy="62" r="9" fill="#3b3b44" stroke="{INK}" stroke-width="4"/><circle cx="66" cy="62" r="9" fill="#fff" stroke="{INK}" stroke-width="4"/>')
icon(CO, 'step-page-cupcake', f'<path d="M28 50 L62 50 L58 74 L32 74 Z" fill="#fff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
     f'<path d="M22 52 Q20 34 36 32 Q42 18 56 24 Q70 28 68 52 Z" fill="{PINK}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
     f'<circle cx="48" cy="20" r="7" fill="{RED}" stroke="{INK}" stroke-width="4"/>')
sticker(CO, 'sticker-paint', place(paint(), 30, 40, 0.9).replace('#d6d6d6', BLUE).replace('#ffffff', '#bfe6ff')
        + place(paint(), 100, 70, 0.9).replace('#d6d6d6', PINK).replace('#ffffff', '#ffd6ea')
        + place(paint(), 60, 120, 0.8).replace('#d6d6d6', YELLOW).replace('#ffffff', '#fff3b0'), '#f3f0ff')
sticker(CO, 'sticker-brush', brush([PURPLE, PINK, BLUE], 50, 40, 1.05) + sparkle(170, 80, 14, YELLOW), '#e8f8ff')
sticker(CO, 'sticker-rainbow', ''.join(f'<path d="M{44 + i * 12} 170 A{76 - i * 12} {76 - i * 12} 0 0 1 {196 - i * 12} 170" fill="none" stroke="{c}" stroke-width="13"/>'
                for i, c in enumerate(RAINBOW)) + sparkle(190, 70, 12, YELLOW), '#fff6ea')
sticker(CO, 'sticker-star', f'<path d="{star_path(120, 124, 78, 34)}" fill="{YELLOW}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<circle cx="104" cy="118" r="7" fill="{INK}"/><circle cx="136" cy="118" r="7" fill="{INK}"/>'
        f'<path d="M108 138 Q120 148 132 138" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>', '#fff1f6')


# ---- magic drawings -----------------------------------------------------------------------
def bg_meadow():
    trees = ''.join(f'<rect x="{x - 14}" y="{y}" width="28" height="90" fill="{WOOD_DARK}" stroke="{INK}" stroke-width="6"/>'
                    f'<circle cx="{x}" cy="{y - 20}" r="62" fill="#5fbf4a" stroke="{INK}" stroke-width="7"/>'
                    for x, y in ((150, 640), (1860, 660)))
    tufts = ''.join(f'<path d="M{x} {y} q8 -26 16 0 q8 -22 16 0" fill="none" stroke="#5bb83e" stroke-width="6" stroke-linecap="round"/>'
                    for x, y in ((320, 1000), (760, 1180), (1240, 1050), (1600, 1220), (520, 1300), (1420, 1330), (980, 960)))
    return svg(2000, 1400, (
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd6ff"/><stop offset="1" stop-color="#e6f8ff"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>'
        f'<path d="M0 760 Q300 600 640 700 Q980 600 1300 690 Q1640 600 2000 700 L2000 900 L0 900 Z" fill="#b5e48c" stroke="{INK}" stroke-width="7"/>'
        + trees +
        f'<rect x="0" y="820" width="2000" height="580" fill="#8fd16a"/><path d="M0 820 Q1000 780 2000 820" fill="#8fd16a" stroke="{INK}" stroke-width="8"/>'
        + tufts))


def bg_night():
    stars = ''.join(sparkle(x, y, r, '#fff6c8') for x, y, r in (
        (260, 180, 10), (480, 300, 7), (700, 160, 12), (930, 260, 8), (1180, 140, 10), (1420, 280, 7), (1700, 200, 11),
        (380, 520, 6), (820, 460, 7), (1300, 480, 6), (1600, 420, 8), (1860, 330, 6)))
    houses = ''
    for x, w, h in ((180, 150, 170), (420, 120, 220), (650, 170, 150), (1260, 140, 200), (1480, 180, 160), (1720, 130, 230)):
        y = 1040 - h
        houses += (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#2c2a55" stroke="{INK}" stroke-width="7"/>'
                   f'<path d="M{x - 14} {y} L{x + w / 2} {y - 60} L{x + w + 14} {y} Z" fill="#3a3670" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                   f'<rect x="{x + w / 2 - 22}" y="{y + 40}" width="44" height="44" rx="6" fill="#ffd96b" stroke="{INK}" stroke-width="5"/>')
    return svg(2000, 1400, (
        '<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a3d"/><stop offset="1" stop-color="#3a3f7a"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#night)"/>' + stars
        + f'<circle cx="1600" cy="180" r="70" fill="#fff3b0" stroke="{INK}" stroke-width="7"/><circle cx="1630" cy="160" r="60" fill="#151a3d"/>'
        + houses
        + f'<path d="M0 1030 Q500 980 1000 1030 Q1500 980 2000 1030 L2000 1400 L0 1400 Z" fill="#26304f" stroke="{INK}" stroke-width="8"/>'))


MA('bg-meadow', bg_meadow())
MA('bg-night', bg_night())


def car_body(color=RED):
    """A little car, side view facing right (260 x 170)."""
    return (f'<path d="M14 118 Q10 78 52 74 L82 72 L104 30 Q110 20 124 20 L176 20 Q190 20 198 32 L222 72 Q252 76 252 110 L252 124 Q252 132 244 132 L22 132 Q14 132 14 118 Z" fill="{color}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
            f'<path d="M112 70 L124 36 Q128 30 136 30 L150 30 L150 70 Z" fill="#cfeaff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M160 70 L160 30 L178 30 Q186 30 190 38 L206 70 Z" fill="#cfeaff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M160 70 L160 30" stroke="{INK}" stroke-width="6"/>'
            f'<circle cx="240" cy="96" r="9" fill="{YELLOW}" stroke="{INK}" stroke-width="5"/>'
            + shine('M30 96 Q40 84 64 84')
            + ''.join(f'<circle cx="{x}" cy="132" r="30" fill="#3b3b44" stroke="{INK}" stroke-width="8"/><circle cx="{x}" cy="132" r="13" fill="#d9dee5" stroke="{INK}" stroke-width="5"/>'
                      for x in (66, 200)))


MA('car', svg(260, 170, car_body()))
MA('cloud', svg(400, 240, (
    f'<path d="M70 200 Q14 200 18 150 Q22 104 76 108 Q76 46 146 44 Q190 6 240 40 Q300 20 318 84 Q386 86 384 148 Q380 202 320 200 Z" fill="#ffffff" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<path d="M60 186 Q200 214 340 186" fill="none" stroke="#dfe8f5" stroke-width="16" stroke-linecap="round"/>'
    f'<circle cx="160" cy="130" r="9" fill="{INK}"/><circle cx="230" cy="130" r="9" fill="{INK}"/>'
    f'<path d="M180 150 Q195 164 210 150" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    f'<circle cx="138" cy="152" r="12" fill="#ffb3c6" opacity="0.7"/><circle cx="252" cy="152" r="12" fill="#ffb3c6" opacity="0.7"/>'
    + shine('M70 120 Q90 96 120 98') + shine('M160 64 Q190 44 220 54'))))

STEM = '#5bb83e'


def plant(head, h=210):
    """A stem with leaves and something on top, standing on the bottom of a 140 x 240 box."""
    return svg(140, 240, (
        f'<path d="M70 236 L70 {236 - h + 30}" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
        f'<path d="M70 236 L70 {236 - h + 30}" stroke="{STEM}" stroke-width="8" stroke-linecap="round"/>'
        f'<path d="M70 200 Q30 190 24 160 Q56 156 70 190 Z" fill="{GREEN}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<path d="M70 180 Q110 170 118 142 Q84 140 70 172 Z" fill="{GREEN}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        + head))


MA('bud', svg(140, 240, (
    f'<path d="M70 236 L70 150" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M70 236 L70 150" stroke="{STEM}" stroke-width="8" stroke-linecap="round"/>'
    f'<path d="M70 216 Q36 208 32 186 Q58 182 70 210 Z" fill="{GREEN}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<path d="M70 146 Q48 126 58 102 Q70 88 82 102 Q92 126 70 146 Z" fill="#9be07a" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<circle cx="60" cy="226" r="6" fill="#8a5a33"/><circle cx="84" cy="228" r="5" fill="#8a5a33"/>')))
for i, (petal, mid) in enumerate(((PINK, YELLOW), (YELLOW, ORANGE), (PURPLE, YELLOW)), 1):
    MA(f'flower-{i}', plant(flower_shape(70, 60, 56, petal, mid)
                           + f'<circle cx="62" cy="58" r="4" fill="{INK}"/><circle cx="78" cy="58" r="4" fill="{INK}"/>'
                           f'<path d="M63 68 Q70 74 77 68" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'))

icon(MA, 'step-road', f'<path d="M14 64 Q40 30 76 46" fill="none" stroke="#6e7380" stroke-width="16" stroke-linecap="round"/>'
     f'<path d="M14 64 Q40 30 76 46" fill="none" stroke="{YELLOW}" stroke-width="3" stroke-dasharray="6 7"/>'
     f'<g transform="translate(34 18) scale(0.17)">{car_body()}</g>', '#e8f8ff')
icon(MA, 'step-rain', f'<g transform="translate(12 14) scale(0.165)"><path d="M70 200 Q14 200 18 150 Q22 104 76 108 Q76 46 146 44 Q190 6 240 40 Q300 20 318 84 Q386 86 384 148 Q380 202 320 200 Z" fill="#fff" stroke="{INK}" stroke-width="22"/></g>'
     + ''.join(f'<path d="M{x} 60 L{x - 3} 72" stroke="{BLUE}" stroke-width="4" stroke-linecap="round"/>' for x in (30, 44, 58)), '#e8f8ff')
icon(MA, 'step-fireworks', ''.join(f'<path d="M45 45 L{45 + 28 * math.cos(math.radians(a)):.1f} {45 + 28 * math.sin(math.radians(a)):.1f}" stroke="{c}" stroke-width="5" stroke-linecap="round"/>'
                                   for a, c in zip(range(0, 360, 45), RAINBOW + RAINBOW[:2])) + sparkle(45, 45, 9, '#ffffff'), '#2f3a6b')
sticker(MA, 'sticker-car', f'<g transform="translate(20 60) scale(0.78)">{car_body(BLUE)}</g>', '#e8f8ff')
sticker(MA, 'sticker-cloud', f'<g transform="translate(24 50) scale(0.48)">'
        f'<path d="M70 200 Q14 200 18 150 Q22 104 76 108 Q76 46 146 44 Q190 6 240 40 Q300 20 318 84 Q386 86 384 148 Q380 202 320 200 Z" fill="#fff" stroke="{INK}" stroke-width="14"/>'
        f'<circle cx="160" cy="130" r="12" fill="{INK}"/><circle cx="230" cy="130" r="12" fill="{INK}"/></g>'
        + ''.join(f'<path d="M{x} 168 L{x - 6} 190" stroke="{BLUE}" stroke-width="8" stroke-linecap="round"/>' for x in (80, 110, 140, 170)), '#f3f0ff')
sticker(MA, 'sticker-fireworks', ''.join(f'<path d="M{cx} {cy} L{cx + r * math.cos(math.radians(a)):.1f} {cy + r * math.sin(math.radians(a)):.1f}" stroke="{c}" stroke-width="8" stroke-linecap="round"/>'
                                         for cx, cy, r, c0 in ((100, 100, 56, 0), (160, 150, 40, 3)) for a, c in zip(range(0, 360, 30), (RAINBOW * 2)[c0:c0 + 12]))
        + sparkle(100, 100, 14, '#fff') + sparkle(160, 150, 10, '#fff'), '#2f3a6b')
sticker(MA, 'sticker-flower', f'<g transform="translate(50 16) scale(0.95)">{inner(plant(flower_shape(70, 60, 56, PINK, YELLOW)))}</g>', '#fff6d8')


# ---- scratch pictures (1000 x 720 each; what moves is drawn separately) --------------------
def bg_space():
    stars = ''.join(sparkle(x, y, r, '#fff6c8') for x, y, r in (
        (80, 90, 10), (220, 200, 7), (380, 70, 9), (560, 160, 6), (720, 60, 8), (900, 260, 9), (140, 420, 7), (300, 560, 6), (870, 480, 8), (620, 640, 6)))
    return svg(1000, 720, (
        '<defs><linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f4a"/><stop offset="1" stop-color="#3d2f72"/></linearGradient></defs>'
        '<rect width="1000" height="720" fill="url(#sp)"/>' + stars
        + f'<circle cx="160" cy="600" r="90" fill="#ff9a6b" stroke="{INK}" stroke-width="7"/><circle cx="130" cy="580" r="18" fill="#e57a50"/><circle cx="190" cy="630" r="12" fill="#e57a50"/>'
        + f'<path d="M0 700 Q500 640 1000 700 L1000 720 L0 720 Z" fill="#9aa3c7" stroke="{INK}" stroke-width="7"/>'))


def bg_sea():
    weeds = ''.join(f'<path d="M{x} 720 Q{x - 30} {640 - h / 2} {x} {700 - h} Q{x + 30} {640 - h} {x + 6} {720 - h * 1.4}" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
                    f'<path d="M{x} 720 Q{x - 30} {640 - h / 2} {x} {700 - h} Q{x + 30} {640 - h} {x + 6} {720 - h * 1.4}" fill="none" stroke="#3fb36b" stroke-width="10" stroke-linecap="round"/>'
                    for x, h in ((90, 120), (170, 80), (880, 140), (940, 90)))
    bubbles = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity="0.5" stroke="#ffffff" stroke-width="3"/>' for x, y, r in ((200, 160, 12), (220, 120, 8), (760, 200, 14), (780, 150, 9), (520, 90, 10)))
    return svg(1000, 720, (
        '<defs><linearGradient id="se" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd6ff"/><stop offset="1" stop-color="#2f8fd6"/></linearGradient></defs>'
        '<rect width="1000" height="720" fill="url(#se)"/>'
        + ''.join(f'<path d="M{x} 0 L{x + 120} 0 L{x + 40} 500 Z" fill="#ffffff" opacity="0.12"/>' for x in (100, 420, 720))
        + bubbles
        + f'<path d="M0 640 Q250 600 500 640 Q750 600 1000 640 L1000 720 L0 720 Z" fill="#ffe2a8" stroke="{INK}" stroke-width="7"/>' + weeds))


def bg_sky():
    return svg(1000, 720, (
        '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd6ff"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs>'
        '<rect width="1000" height="720" fill="url(#sk)"/>'
        f'<path d="M60 160 Q60 120 110 124 Q130 90 170 110 Q210 100 214 140 Q240 150 226 170 L70 172 Q56 170 60 160 Z" fill="#fff" stroke="{INK}" stroke-width="6"/>'
        f'<path d="M640 250 Q640 214 684 218 Q704 190 740 206 Q774 198 778 232 Q800 240 788 258 L650 260 Q636 258 640 250 Z" fill="#fff" stroke="{INK}" stroke-width="6"/>'
        f'<path d="M0 580 Q200 480 420 560 Q640 470 1000 560 L1000 720 L0 720 Z" fill="#8fd16a" stroke="{INK}" stroke-width="7"/>'
        f'<path d="M0 650 Q300 600 600 650 Q800 620 1000 650 L1000 720 L0 720 Z" fill="#6cbf4a" stroke="{INK}" stroke-width="6"/>'))


SC('bg-space', bg_space())
SC('bg-sea', bg_sea())
SC('bg-sky', bg_sky())

SC('rocket', svg(170, 300, (
    f'<path d="M40 210 Q6 230 10 284 Q40 262 56 250 Z" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M130 210 Q164 230 160 284 Q130 262 114 250 Z" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M60 250 Q70 290 85 296 Q100 290 110 250 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<path d="M72 250 Q78 276 85 280 Q92 276 98 250 Z" fill="{YELLOW}"/>'
    f'<path d="M85 8 Q150 70 140 200 Q138 252 85 256 Q32 252 30 200 Q20 70 85 8 Z" fill="#f2f4f8" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M85 8 Q118 38 130 70 L40 70 Q52 38 85 8 Z" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<circle cx="85" cy="126" r="32" fill="#9fdcff" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M70 112 Q80 102 94 106" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>'
    + shine('M48 180 Q46 120 66 80'))))
SC('planet', svg(240, 160, (
    f'<path d="M8 88 A112 26 0 0 1 232 88" fill="none" stroke="{INK}" stroke-width="18"/>'
    f'<path d="M8 88 A112 26 0 0 1 232 88" fill="none" stroke="{YELLOW}" stroke-width="9"/>'
    f'<circle cx="120" cy="80" r="58" fill="{PURPLE}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M80 60 Q110 50 130 70" fill="none" stroke="#d6b3ff" stroke-width="10" stroke-linecap="round"/>'
    f'<path d="M8 88 A112 26 0 0 0 232 88" fill="none" stroke="{INK}" stroke-width="18"/>'
    f'<path d="M8 88 A112 26 0 0 0 232 88" fill="none" stroke="{YELLOW}" stroke-width="9"/>')))
SC('star', svg(90, 90, f'<path d="{star_path(45, 47, 40, 17)}" fill="{YELLOW}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'))


def fish(body, fin):
    return svg(180, 120, (
        f'<path d="M142 60 L176 24 Q182 60 176 96 Z" fill="{fin}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        f'<path d="M10 60 Q40 8 100 12 Q150 20 152 60 Q150 100 100 108 Q40 112 10 60 Z" fill="{body}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<path d="M80 40 Q96 60 80 80" fill="none" stroke="{fin}" stroke-width="8" stroke-linecap="round"/>'
        f'<circle cx="44" cy="50" r="9" fill="{INK}"/><circle cx="41" cy="47" r="3" fill="#fff"/>'
        f'<path d="M22 72 Q30 80 40 74" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
        + shine('M50 26 Q74 18 100 22')))


SC('fish-1', fish(ORANGE, YELLOW))
SC('fish-2', fish(PINK, PURPLE))
SC('crab', svg(200, 140, (
    f'<path d="M30 90 L4 110 M44 100 L22 130 M170 90 L196 110 M156 100 L178 130" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    f'<circle cx="30" cy="40" r="22" fill="{RED}" stroke="{INK}" stroke-width="7"/><path d="M30 40 L52 26" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="170" cy="40" r="22" fill="{RED}" stroke="{INK}" stroke-width="7"/><path d="M170 40 L148 26" stroke="{INK}" stroke-width="7"/>'
    f'<ellipse cx="100" cy="90" rx="68" ry="42" fill="{RED}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M84 50 L80 30 M116 50 L120 30" stroke="{INK}" stroke-width="6"/>'
    f'<circle cx="80" cy="28" r="10" fill="#fff" stroke="{INK}" stroke-width="5"/><circle cx="120" cy="28" r="10" fill="#fff" stroke="{INK}" stroke-width="5"/>'
    f'<circle cx="80" cy="29" r="4" fill="{INK}"/><circle cx="120" cy="29" r="4" fill="{INK}"/>'
    f'<path d="M84 100 Q100 114 116 100" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    + shine('M58 74 Q74 60 96 58'))))
SC('balloon', svg(240, 330, (
    f'<path d="M120 10 Q220 10 222 110 Q222 180 150 230 L90 230 Q18 180 18 110 Q20 10 120 10 Z" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M120 10 Q170 60 160 230 M120 10 Q70 60 80 230" fill="none" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M120 10 Q150 60 150 230 L90 230 Q90 60 120 10 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M24 120 Q120 140 216 120" fill="none" stroke="{BLUE}" stroke-width="14"/>'
    f'<path d="M92 230 L96 268 M148 230 L144 268" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M86 266 L154 266 L148 318 Q146 324 140 324 L100 324 Q94 324 92 318 Z" fill="{WOOD}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M140 266 L140 236 L162 244 L140 252" fill="{GREEN}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    + shine('M50 80 Q60 40 96 30', 10))))
SC('sun', svg(200, 200, (
    ''.join(f'<path d="M100 100 L{100 + 92 * math.cos(math.radians(a)):.1f} {100 + 92 * math.sin(math.radians(a)):.1f}" stroke="{ORANGE}" stroke-width="14" stroke-linecap="round"/>' for a in range(0, 360, 30))
    + f'<circle cx="100" cy="100" r="58" fill="{YELLOW}" stroke="{INK}" stroke-width="8"/>'
    f'<circle cx="82" cy="94" r="6" fill="{INK}"/><circle cx="118" cy="94" r="6" fill="{INK}"/>'
    f'<path d="M84 116 Q100 128 116 116" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')))
SC('bird', svg(140, 100, (
    f'<path d="M20 60 Q50 20 70 50 Q90 20 120 60 Q90 44 70 64 Q50 44 20 60 Z" fill="{BLUE}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<circle cx="70" cy="58" r="14" fill="{BLUE}" stroke="{INK}" stroke-width="6"/><path d="M82 58 L94 62 L82 66 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="3"/>'
    f'<circle cx="74" cy="54" r="3" fill="{INK}"/>')))

icon(SC, 'step-space', f'<path d="M45 12 Q66 32 62 62 L28 62 Q24 32 45 12 Z" fill="#f2f4f8" stroke="{INK}" stroke-width="4"/><circle cx="45" cy="40" r="8" fill="#9fdcff" stroke="{INK}" stroke-width="3"/>'
     f'<path d="M36 64 L45 80 L54 64 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="3"/>', '#2f3a6b')
icon(SC, 'step-sea', f'<g transform="translate(14 22) scale(0.34)">{inner(fish(ORANGE, YELLOW))}</g>', '#bfe9ff')
icon(SC, 'step-sky', f'<path d="M45 12 Q70 12 70 38 Q70 54 52 64 L38 64 Q20 54 20 38 Q20 12 45 12 Z" fill="{RED}" stroke="{INK}" stroke-width="4"/>'
     f'<rect x="37" y="68" width="16" height="12" fill="{WOOD}" stroke="{INK}" stroke-width="3"/>', '#e8f8ff')
sticker(SC, 'sticker-rocket', f'<g transform="translate(70 24) scale(0.62)">'
        f'<path d="M85 8 Q150 70 140 200 Q138 252 85 256 Q32 252 30 200 Q20 70 85 8 Z" fill="#f2f4f8" stroke="{INK}" stroke-width="10"/>'
        f'<path d="M85 8 Q118 38 130 70 L40 70 Q52 38 85 8 Z" fill="{RED}" stroke="{INK}" stroke-width="9"/>'
        f'<circle cx="85" cy="126" r="32" fill="#9fdcff" stroke="{INK}" stroke-width="10"/>'
        f'<path d="M60 250 Q70 290 85 296 Q100 290 110 250 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="8"/></g>'
        + sparkle(60, 80, 12, YELLOW) + sparkle(186, 150, 10, '#fff'), '#2f3a6b')
sticker(SC, 'sticker-fish', f'<g transform="translate(36 66) scale(0.95)">{inner(fish(ORANGE, YELLOW))}</g>', '#bfe9ff')
sticker(SC, 'sticker-balloon', f'<g transform="translate(66 26) scale(0.6)">'
        f'<path d="M120 10 Q220 10 222 110 Q222 180 150 230 L90 230 Q18 180 18 110 Q20 10 120 10 Z" fill="{RED}" stroke="{INK}" stroke-width="12"/>'
        f'<path d="M120 10 Q150 60 150 230 L90 230 Q90 60 120 10 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="9"/>'
        f'<path d="M86 266 L154 266 L148 318 L92 318 Z" fill="{WOOD}" stroke="{INK}" stroke-width="10"/>'
        f'<path d="M92 230 L96 268 M148 230 L144 268" stroke="{INK}" stroke-width="7"/></g>', '#e8f8ff')
sticker(SC, 'sticker-planet', f'<g transform="translate(10 50) scale(0.92)">'
        f'<circle cx="120" cy="80" r="58" fill="{PURPLE}" stroke="{INK}" stroke-width="9"/>'
        f'<ellipse cx="120" cy="88" rx="112" ry="26" fill="none" stroke="{INK}" stroke-width="18"/><ellipse cx="120" cy="88" rx="112" ry="26" fill="none" stroke="{YELLOW}" stroke-width="9"/></g>'
        + sparkle(50, 60, 10, '#fff') + sparkle(196, 190, 12, YELLOW), '#2f3a6b')

print('studio art written to art/flat/studio, doodle, coloring, magic, scratch (+ ui tiles)')
