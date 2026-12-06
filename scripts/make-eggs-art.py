# Creates the "Egg hunt" game's pictures in art/flat/eggs/ (group "eggs"): the egg (drawn
# WHITE with a pale pattern: the game tints it any color), its two shell halves and two
# crack drawings (same size as the egg, so they line up on top of it), the places eggs hide
# (bush, hay pile, pumpkin, flower pot, bucket, grass), the hen's nest (back + front, the
# eggs sit between), the baby chick (and with its beak open: peep!), step icons, stickers
# and the game's hub tile (ui/tile-eggs).
# Hiding places stand on the bottom edge of their picture (the ground).
# Run from the project folder:
#   python scripts/make-eggs-art.py      (then `npm run draw-art`)

from artlib import INK, sparkle, svg, writer
from artlib import sticker as _sticker

E = writer('art/flat/eggs')
UI = writer('art/flat/ui')

LEAF = '#4f9a3c'
GREEN = '#7ed957'
GREEN_DARK = '#5bb83e'
HAY = '#f2c94c'
HAY_DARK = '#d9a92e'
ORANGE = '#ff9a3d'
ORANGE_DARK = '#e57a22'
POT = '#e0784a'
POT_DARK = '#b85a32'
BLUE = '#6cc4ff'
BLUE_DARK = '#3f9ad6'
PINK = '#ff8fb3'
YELLOW = '#ffd84d'
CHICK = '#ffe066'
CHICK_DARK = '#f2c230'
BEAK = '#ff9a3d'
STRAW = '#e8b552'
STRAW_DARK = '#b98330'
PATTERN = '#e4e4e4'  # pale grey on the white egg: tinted, it becomes a darker stripe

# ---- the egg (90 x 116), white so the game can tint it -----------------------------------
EGG_PATH = 'M45 6 C76 6 86 58 86 74 C86 98 68 112 45 112 C22 112 4 98 4 74 C4 58 14 6 45 6 Z'
ZIG = 'M4 62 L16 52 L27 64 L38 52 L49 64 L60 52 L71 64 L86 54'  # where the shell breaks


def egg_body(pattern=True):
    out = f'<path d="{EGG_PATH}" fill="#ffffff" stroke="{INK}" stroke-width="7"/>'
    if pattern:
        out += (f'<path d="M9 66 Q27 54 45 66 Q63 78 81 66" fill="none" stroke="{PATTERN}" stroke-width="10" stroke-linecap="round"/>'
                + ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="{PATTERN}"/>' for x, y in ((30, 34), (58, 30), (45, 92), (24, 88), (66, 90))))
    return out + '<path d="M24 30 Q30 18 42 16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/>'


E('egg', svg(90, 116, egg_body()))
# The shell halves: the egg cut along the zigzag (same box, so they line up).
E('shell-top', svg(90, 116, (
    f'<clipPath id="t"><path d="M0 0 L90 0 L90 54 L86 54 L71 64 L60 52 L49 64 L38 52 L27 64 L16 52 L4 62 L0 62 Z"/></clipPath>'
    f'<g clip-path="url(#t)">{egg_body()}</g><path d="{ZIG}" fill="none" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')))
E('shell-bottom', svg(90, 116, (
    f'<clipPath id="b"><path d="M0 116 L90 116 L90 54 L86 54 L71 64 L60 52 L49 64 L38 52 L27 64 L16 52 L4 62 L0 62 Z"/></clipPath>'
    f'<path d="M10 66 Q45 74 80 66 L80 80 Q45 90 10 80 Z" fill="{INK}" opacity="0.35"/>'
    f'<g clip-path="url(#b)">{egg_body()}</g><path d="{ZIG}" fill="none" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')))
# Cracks (drawn on top of the egg): a little one, then a bigger one.
E('crack-1', svg(90, 116, f'<path d="M30 40 L40 52 L34 60 L46 70" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'))
E('crack-2', svg(90, 116, (
    f'<path d="M30 40 L40 52 L34 60 L46 70 L56 58 L66 68" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M40 52 L52 44 M56 58 L62 46 M34 60 L22 64" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')))


# ---- the hiding places (ground = bottom edge) ------------------------------------------------
def bush():
    blobs = ((60, 120, 54), (120, 88, 66), (184, 118, 54), (92, 132, 50), (152, 136, 50))
    out = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{GREEN}" stroke="{INK}" stroke-width="8"/>' for x, y, r in blobs)
    out += ''.join(f'<circle cx="{x}" cy="{y}" r="{r - 9}" fill="{GREEN}"/>' for x, y, r in blobs)
    out += f'<path d="M14 172 L226 172" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    out += ''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="{PINK}" stroke="{INK}" stroke-width="4"/><circle cx="{x}" cy="{y}" r="3" fill="{YELLOW}"/>'
                   for x, y in ((80, 96), (150, 70), (190, 120), (110, 140)))
    out += f'<path d="M96 52 Q110 38 128 36" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.5"/>'
    return svg(240, 180, out)


def haypile():
    out = f'<path d="M10 146 Q30 40 120 28 Q210 40 230 146 Z" fill="{HAY}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    out += ''.join(f'<path d="M{x} {y} q{d} -26 {d * 2} -40" fill="none" stroke="{HAY_DARK}" stroke-width="5" stroke-linecap="round"/>'
                   for x, y, d in ((50, 130, 6), (80, 120, -5), (110, 136, 4), (140, 110, -6), (170, 132, 5), (196, 128, -4), (96, 84, 5), (140, 70, -4)))
    out += ''.join(f'<path d="M{x} {y} l{dx} -26" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M{x} {y} l{dx} -26" stroke="{HAY}" stroke-width="4" stroke-linecap="round"/>'
                   for x, y, dx in ((96, 32, -10), (124, 28, 4), (150, 34, 14)))
    return svg(240, 150, out)


def pumpkin():
    out = (f'<path d="M90 30 Q86 12 98 6" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
           f'<path d="M90 30 Q86 12 98 6" fill="none" stroke="{LEAF}" stroke-width="8" stroke-linecap="round"/>'
           f'<path d="M100 26 Q130 4 150 24 Q128 34 100 26 Z" fill="{GREEN}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')
    out += ''.join(f'<ellipse cx="{x}" cy="88" rx="{rx}" ry="58" fill="{ORANGE}" stroke="{INK}" stroke-width="8"/>' for x, rx in ((52, 44), (128, 44), (90, 46)))
    out += f'<path d="M90 36 L90 140" stroke="{ORANGE_DARK}" stroke-width="5"/><path d="M60 60 Q66 46 80 42" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.5"/>'
    return svg(180, 150, out)


def flowerpot():
    flowers = ((50, 40, PINK), (110, 30, YELLOW), (80, 18, '#b48cff'))
    out = ''.join(f'<path d="M{x} {y} Q{(x + 80) / 2} 80 80 100" fill="none" stroke="{INK}" stroke-width="11"/><path d="M{x} {y} Q{(x + 80) / 2} 80 80 100" fill="none" stroke="{LEAF}" stroke-width="5"/>'
                  for x, y, _ in flowers)
    for x, y, c in flowers:
        out += ''.join(f'<circle cx="{x + 13 * dx}" cy="{y + 13 * dy}" r="11" fill="{c}" stroke="{INK}" stroke-width="4"/>' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        out += f'<circle cx="{x}" cy="{y}" r="8" fill="{YELLOW if c != YELLOW else ORANGE}" stroke="{INK}" stroke-width="4"/>'
    out += (f'<path d="M22 96 L138 96 L120 186 L40 186 Z" fill="{POT}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
            f'<rect x="14" y="88" width="132" height="28" rx="8" fill="{POT}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M30 102 L130 102" stroke="#f3a27a" stroke-width="6" stroke-linecap="round" opacity="0.8"/>'
            f'<path d="M48 130 L56 172" stroke="{POT_DARK}" stroke-width="6" stroke-linecap="round"/>')
    return svg(160, 190, out)


def bucket():
    out = (f'<path d="M24 50 Q75 -20 126 50" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
           f'<path d="M24 50 Q75 -20 126 50" fill="none" stroke="#c9cfd8" stroke-width="5" stroke-linecap="round"/>'
           f'<path d="M14 48 L136 48 L120 154 L30 154 Z" fill="{BLUE}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
           f'<ellipse cx="75" cy="48" rx="61" ry="14" fill="{BLUE_DARK}" stroke="{INK}" stroke-width="8"/>'
           f'<path d="M24 80 L126 80" stroke="{BLUE_DARK}" stroke-width="6"/><path d="M34 96 L44 140" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.5"/>')
    return svg(150, 160, out)


def grass():
    blades = ((30, -18), (52, -8), (74, -22), (96, 4), (116, -12), (138, 10), (160, -6), (182, 16), (196, 6))
    out = ''
    for x, lean in blades:
        h = 100 + (x * 7) % 26
        out += (f'<path d="M{x - 14} 126 Q{x + lean * 0.4} {126 - h * 0.6} {x + lean} {126 - h} Q{x + lean * 0.6 + 4} {126 - h * 0.5} {x + 14} 126 Z" '
                f'fill="{GREEN if x % 3 else GREEN_DARK}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')
    return svg(220, 130, out)


E('hide-bush', bush())
E('hide-hay', haypile())
E('hide-pumpkin', pumpkin())
E('hide-pot', flowerpot())
E('hide-bucket', bucket())
E('hide-grass', grass())

# ---- the hen's nest (280 wide). The eggs sit between the back and the front -----------------
STRAWS = lambda y0, n: ''.join(f'<path d="M{20 + i * 240 / n} {y0 + (i % 3) * 6} q20 {8 + (i % 2) * 6} 40 0" fill="none" stroke="{STRAW_DARK}" stroke-width="5" stroke-linecap="round"/>' for i in range(n))
E('nest-back', svg(280, 110, (
    f'<ellipse cx="140" cy="62" rx="132" ry="44" fill="{STRAW}" stroke="{INK}" stroke-width="8"/>'
    f'<ellipse cx="140" cy="66" rx="104" ry="28" fill="#8a5a2b"/>' + STRAWS(30, 9))))
E('nest-front', svg(280, 100, (
    f'<path d="M8 20 Q140 70 272 20 Q272 84 140 92 Q8 84 8 20 Z" fill="{STRAW}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    + STRAWS(44, 10) + f'<path d="M30 30 Q140 72 250 30" fill="none" stroke="#ffe39a" stroke-width="6" stroke-linecap="round" opacity="0.7"/>')))


# ---- the chick (120 x 120, feet on the bottom edge) -----------------------------------------
def chick(x=0, y=0, s=1.0, peep=False):
    beak = (f'<path d="M82 52 L104 44 L84 62 Z" fill="{BEAK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M84 62 L104 72 L82 66 Z" fill="{BEAK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>' if peep else
            f'<path d="M84 52 L106 58 L84 66 Z" fill="{BEAK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M48 104 L44 116 M44 116 L34 118 M44 116 L50 119 M70 104 L72 116 M72 116 L62 118 M72 116 L80 119" fill="none" stroke="{BEAK}" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M54 18 Q58 4 64 14 Q70 2 72 18" fill="{CHICK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<ellipse cx="60" cy="66" rx="44" ry="42" fill="{CHICK}" stroke="{INK}" stroke-width="7"/>'
            f'<path d="M26 70 Q16 84 30 92 Q44 92 46 78" fill="{CHICK_DARK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<circle cx="74" cy="48" r="6.5" fill="{INK}"/><circle cx="76" cy="46" r="2.4" fill="#fff"/>'
            f'<circle cx="86" cy="70" r="7" fill="#ff9a6b" opacity="0.55"/>'
            + beak +
            f'<path d="M36 40 Q44 30 56 28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/></g>')


E('chick', svg(120, 120, chick()))
E('chick-peep', svg(120, 120, chick(peep=True)))


# ---- step icons --------------------------------------------------------------------------
def icon(name, inner, bg='#fff6e8'):
    E(name, svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{inner}'))


def egg_at(x, y, s, color):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="{EGG_PATH}" fill="{color}" stroke="{INK}" stroke-width="8"/><path d="M9 66 Q27 54 45 66 Q63 78 81 66" fill="none" stroke="#fff" stroke-width="8" opacity="0.5"/></g>'


icon('step-hunt', egg_at(36, 18, 0.36, PINK) + f'<g transform="translate(12 40) scale(0.27)">{bush()[bush().index(">") + 1:-6]}</g>')
icon('step-hunt2', egg_at(40, 16, 0.36, BLUE) + f'<g transform="translate(14 46) scale(0.28)">{grass()[grass().index(">") + 1:-6]}</g>')
icon('step-hatch', chick(22, 8, 0.4) + f'<g transform="translate(24 28) scale(0.46)"><path d="M4 62 L16 52 L27 64 L38 52 L49 64 L60 52 L71 64 L86 54 C86 98 68 112 45 112 C22 112 4 98 4 62 Z" fill="#fff" stroke="{INK}" stroke-width="7"/></g>')


# ---- stickers ----------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(E, name, body, bg)


sticker('sticker-eggs', egg_at(52, 66, 0.9, PINK) + egg_at(110, 54, 0.9, BLUE) + egg_at(84, 98, 0.8, YELLOW) + sparkle(186, 76, 14, YELLOW), '#f2f0ff')
sticker('sticker-chick', chick(48, 44, 1.2) + sparkle(64, 64, 12, '#ffffff'), '#e8f8ff')
sticker('sticker-nest', f'<g transform="translate(22 96) scale(0.7)"><ellipse cx="140" cy="62" rx="132" ry="44" fill="{STRAW}" stroke="{INK}" stroke-width="10"/></g>'
        + egg_at(60, 62, 0.62, '#ffffff') + egg_at(100, 54, 0.62, '#ffe7c2') + egg_at(140, 62, 0.62, '#ffffff')
        + f'<g transform="translate(22 102) scale(0.7)"><path d="M8 20 Q140 70 272 20 Q272 84 140 92 Q8 84 8 20 Z" fill="{STRAW}" stroke="{INK}" stroke-width="10"/></g>', '#fff6d8')
sticker('sticker-hatch', chick(64, 40, 0.95, peep=True) + f'<g transform="translate(66 66) scale(1.2)"><path d="M4 62 L16 52 L27 64 L38 52 L49 64 L60 52 L71 64 L86 54 C86 98 68 112 45 112 C22 112 4 98 4 62 Z" fill="#fff" stroke="{INK}" stroke-width="6"/></g>'
        + sparkle(56, 70, 12, YELLOW) + sparkle(188, 92, 10, YELLOW), '#fff1f6')

# ---- the hub tile (340 x 340) -------------------------------------------------------------
UI('tile-eggs', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="#cdeeff" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 230 L320 230 L320 270 Q320 310 280 310 L60 310 Q20 310 20 270 Z" fill="{GREEN}"/>'
    f'<path d="M20 230 L320 230" stroke="{INK}" stroke-width="7"/>'
    + egg_at(186, 112, 1.05, PINK) + egg_at(58, 130, 0.9, BLUE)
    + f'<g transform="translate(150 150) scale(0.75)">{bush()[bush().index(">") + 1:-6]}</g>'
    + chick(40, 186, 0.95) + sparkle(270, 70, 16, YELLOW) + sparkle(120, 66, 11, '#ffffff'))))

print('egg hunt art written to art/flat/eggs (+ ui/tile-eggs)')
