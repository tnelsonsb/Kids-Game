# Creates the ROAD job's pictures in art/flat/road/ (group "road"): the road in layers
# (dirt bed → gravel → smooth → painted lines), the gravel the dump truck brings, the
# steamroller and the line-painting cart (in pieces so wheels can turn), little cars for
# the end, things to put by the road, step icons, stickers and the job's tile
# (ui/tile-road). The dump truck is the construction site's own.
#
# The road pictures are 2700 wide (wider than the widest phone) and centered on the stage.
# Vehicles are drawn with (0, 0) = the ground under their middle; each piece's viewBox
# is in those units, so the game puts the piece's middle at the middle of its box.
# Pieces that take paint (the cars) are drawn WHITE: the game tints them.
# Run from the project folder:
#   python scripts/make-road-art.py      (then `npm run draw-art`)
import random

from artlib import INK, read, sparkle, svg, writer
from artlib import sticker as _sticker

R = writer('art/flat/road')
UI = writer('art/flat/ui')

YELLOW = '#ffc93d'
YELLOW_DARK = '#e8a92a'
ORANGE = '#ff9a3d'
DIRT = '#b9773f'
DIRT_DARK = '#7d4b24'
GRAVEL = '#a9a49b'
GRAVEL_DARK = '#7b766e'
GRAVEL_LIGHT = '#cdc8bf'
ASPHALT = '#5b5f69'
ASPHALT_LIGHT = '#737885'
CURB = '#e9e4da'
STEEL = '#5a6472'
GREY = '#d9dee5'
TIRE = '#3b3b44'
RED = '#ff6b5a'
GREEN = '#7ed957'
BLUE = '#6cc4ff'
SKY = '#bfe9ff'
BEAR = '#b07a4f'
BEAR_LIGHT = '#ecc59a'
LINE = '#ffd84d'

ROAD_W, ROAD_H = 2700, 220
TOP, BOTTOM = 34, 196  # the road's top and bottom edges inside its picture


def piece(name, box, body):
    """A vehicle piece: `box` = (x, y, w, h) in the vehicle's units."""
    x, y, w, h = box
    R(name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}">{body}</svg>')


rnd = random.Random(7)

# ---- the road, layer by layer (each 2700 x 220) ----------------------------------------------
def road(fill, extra=''):
    return svg(ROAD_W, ROAD_H, (
        f'<rect x="-10" y="{TOP + 10}" width="{ROAD_W + 20}" height="{BOTTOM - TOP}" fill="{INK}" opacity="0.15"/>'
        f'<rect x="-10" y="{TOP}" width="{ROAD_W + 20}" height="{BOTTOM - TOP}" fill="{fill}" stroke="{INK}" stroke-width="8"/>'
        + extra))


# The dug road bed: packed dirt with tire tracks.
R('road-bed', road(DIRT, (
    ''.join(f'<path d="M-10 {y} L{ROAD_W + 10} {y}" stroke="{DIRT_DARK}" stroke-width="16" stroke-dasharray="26 18" opacity="0.45"/>' for y in (82, 150))
    + ''.join(f'<ellipse cx="{rnd.randint(0, ROAD_W)}" cy="{rnd.randint(TOP + 14, BOTTOM - 14)}" rx="9" ry="6" fill="{DIRT_DARK}" opacity="0.5"/>' for _ in range(70)))))

# Gravel: bumpy grey stones everywhere.
stones = ''.join(
    f'<ellipse cx="{rnd.randint(0, ROAD_W)}" cy="{rnd.randint(TOP + 8, BOTTOM - 8)}" rx="{rnd.randint(7, 13)}" ry="{rnd.randint(5, 9)}" '
    f'fill="{rnd.choice((GRAVEL_DARK, GRAVEL_LIGHT, "#8f8a82"))}" stroke="{INK}" stroke-width="2" opacity="0.9"/>' for _ in range(520))
R('road-gravel', road(GRAVEL, stones))

# Smooth: dark asphalt with light curbs along both edges and a soft shine.
R('road-smooth', road(ASPHALT, (
    f'<rect x="-10" y="{TOP}" width="{ROAD_W + 20}" height="18" fill="{CURB}" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="-10" y="{BOTTOM - 18}" width="{ROAD_W + 20}" height="18" fill="{CURB}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M-10 {TOP + 40} L{ROAD_W + 10} {TOP + 40}" stroke="{ASPHALT_LIGHT}" stroke-width="10" opacity="0.6"/>')))

# The painted lines: only the dashes (the rest is see-through), along the middle.
MID = (TOP + BOTTOM) // 2
R('road-lines', svg(ROAD_W, ROAD_H, ''.join(
    f'<rect x="{x}" y="{MID - 9}" width="110" height="18" rx="6" fill="{LINE}" stroke="{INK}" stroke-width="4"/>' for x in range(20, ROAD_W, 190))))

# ---- gravel the dump truck brings: the construction pile, bed load and clod in grey --------
def to_gravel(text):
    for a, b in (('#b9773f', GRAVEL), ('#7d4b24', GRAVEL_DARK), ('#d9a066', GRAVEL_LIGHT), ('#e2ad74', GRAVEL_LIGHT)):
        text = text.replace(a, b)
    return text


for n in (1, 2, 3):
    R(f'gravel-{n}', to_gravel(read(f'construction/pile-{n}')))
R('bed-gravel', to_gravel(read('construction/bed-dirt-3')))
R('gravel-clod', to_gravel(read('construction/clod')))

# ---- the steamroller (facing right). (0, 0) = the ground under its middle --------------------
# Its big drum (front, center (110, -80), radius 80) and back wheel (the site's wheel) are
# separate so they can roll. Bear sits on the seat under the sunshade, at (-100, -195).
piece('roller-body', (-200, -340, 410, 300), (
    # sunshade on two posts
    f'<path d="M-170 -150 L-170 -318 M-34 -150 L-34 -318" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
    f'<path d="M-170 -150 L-170 -318 M-34 -150 L-34 -318" stroke="{GREY}" stroke-width="7" stroke-linecap="round"/>'
    f'<path d="M-194 -312 Q-102 -350 -10 -312 L-14 -298 Q-102 -326 -190 -298 Z" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    # the frame that holds the drum: an arch over it
    f'<path d="M18 -120 Q22 -178 110 -178 Q196 -178 202 -100" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
    f'<path d="M18 -120 Q22 -178 110 -178 Q196 -178 202 -100" fill="none" stroke="{YELLOW}" stroke-width="20" stroke-linecap="round"/>'
    # the body (engine at the back), the seat, a step and the exhaust
    f'<rect x="-190" y="-150" width="236" height="96" rx="20" fill="{YELLOW}" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="-190" y="-110" width="236" height="22" fill="{TIRE}"/>'
    + ''.join(f'<path d="M{x} -110 L{x + 16} -110 L{x + 2} -88 L{x - 14} -88 Z" fill="{YELLOW}"/>' for x in range(-176, 40, 30))
    + f'<rect x="-190" y="-110" width="236" height="22" fill="none" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="-128" y="-206" width="20" height="60" rx="8" fill="{STEEL}" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="-150" y="-158" width="96" height="16" rx="8" fill="{TIRE}" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="-6" y="-196" width="14" height="50" rx="5" fill="{STEEL}" stroke="{INK}" stroke-width="5"/>'
    f'<circle cx="34" cy="-128" r="10" fill="#fff3a0" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M-170 -132 L-20 -132" stroke="#fff3c4" stroke-width="8" stroke-linecap="round" opacity="0.7"/>'))
piece('roller-drum', (-88, -88, 176, 176), (
    f'<circle cx="0" cy="0" r="80" fill="{GREY}" stroke="{INK}" stroke-width="9"/>'
    f'<circle cx="0" cy="0" r="58" fill="none" stroke="#b9c0ca" stroke-width="8"/>'
    + ''.join(f'<path d="M0 -50 L0 50" stroke="{STEEL}" stroke-width="8" stroke-linecap="round" transform="rotate({a})"/>' for a in (0, 60, 120))
    + f'<circle cx="0" cy="0" r="22" fill="{YELLOW}" stroke="{INK}" stroke-width="7"/><circle cx="0" cy="0" r="7" fill="{INK}"/>'))

# ---- the line painter (a little cart, facing right). Its paint drips out of the nozzle at the
# back (x = -150, near the ground); Bear sits on top at (10, -190) -------------------------------
piece('painter-body', (-180, -290, 360, 260), (
    # the paint tank with a dribble of yellow on it
    f'<rect x="-120" y="-180" width="100" height="120" rx="18" fill="{GREY}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M-120 -150 L-20 -150" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M-104 -180 Q-100 -160 -96 -150 Q-92 -140 -88 -150 Q-84 -160 -80 -180 Z" fill="{LINE}" stroke="{INK}" stroke-width="4"/>'
    # the nozzle pipe down to the road
    f'<path d="M-120 -90 L-150 -90 L-150 -40" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M-120 -90 L-150 -90 L-150 -40" fill="none" stroke="{STEEL}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M-162 -42 L-138 -42 L-144 -30 L-156 -30 Z" fill="{LINE}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
    # the cart, with a handle bar and a seat
    f'<rect x="-140" y="-70" width="290" height="40" rx="14" fill="{YELLOW}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M-20 -70 L10 -150 L80 -150 L120 -70 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<rect x="-14" y="-162" width="70" height="16" rx="8" fill="{TIRE}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M100 -150 L130 -250 L160 -250" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M100 -150 L130 -250 L160 -250" fill="none" stroke="{GREY}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<circle cx="138" cy="-56" r="9" fill="#fff3a0" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M-120 -56 L100 -56" stroke="#fff3c4" stroke-width="7" stroke-linecap="round" opacity="0.7"/>'))

# ---- a little open-top car (facing right, WHITE for paint). Bear sits in it at (-30, -125) -----
piece('car-seat', (-90, -150, 80, 80), f'<rect x="-80" y="-140" width="56" height="64" rx="16" fill="#6b7a8c" stroke="{INK}" stroke-width="6"/>')
piece('car-body', (-160, -170, 330, 150), (
    f'<path d="M-150 -44 Q-158 -104 -104 -106 L-84 -106 Q-66 -72 -10 -78 Q16 -80 30 -104 L70 -108 Q150 -108 160 -60 L160 -44 Q160 -26 142 -26 L-132 -26 Q-150 -26 -150 -44 Z" '
    f'fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M40 -106 L62 -146" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M40 -106 L62 -146" stroke="{SKY}" stroke-width="7" stroke-linecap="round"/>'
    f'<circle cx="148" cy="-70" r="10" fill="#fff3a0" stroke="{INK}" stroke-width="5"/>'
    f'<rect x="-158" y="-60" width="16" height="16" rx="5" fill="{RED}" stroke="{INK}" stroke-width="4"/>'
    f'<path d="M-120 -60 L120 -60" stroke="{INK}" stroke-width="4" opacity="0.25"/>'))

# ---- things to put by the road (each stands on the bottom edge of its picture) ----------------
DECO = {
    'deco-cone': (100, 120, f'<path d="M26 104 L44 12 L56 12 L74 104 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                            f'<path d="M36 56 L64 56 L68 76 L32 76 Z" fill="#fff"/>'
                            f'<rect x="8" y="100" width="84" height="16" rx="6" fill="{ORANGE}" stroke="{INK}" stroke-width="6"/>'),
    'deco-sign': (110, 220, f'<rect x="48" y="90" width="14" height="126" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
                            f'<circle cx="55" cy="56" r="46" fill="{BLUE}" stroke="{INK}" stroke-width="7"/>'
                            f'<path d="M28 62 L64 62 L64 78 L88 54 L64 30 L64 46 L28 46 Z" fill="#fff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'),
    'deco-tree': (170, 240, f'<rect x="72" y="140" width="26" height="96" rx="8" fill="#a8714a" stroke="{INK}" stroke-width="7"/>'
                            f'<path d="M85 10 Q150 14 158 84 Q166 150 100 158 Q85 162 70 158 Q4 150 12 84 Q20 14 85 10 Z" fill="#6cc24a" stroke="{INK}" stroke-width="8"/>'
                            f'<path d="M50 60 Q60 36 86 30" fill="none" stroke="#a6e58a" stroke-width="12" stroke-linecap="round"/>'
                            + ''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="{RED}" stroke="{INK}" stroke-width="4"/>' for x, y in ((60, 100), (112, 70), (118, 124)))),
    'deco-lamp': (130, 300, f'<path d="M40 296 L40 40 Q40 14 70 14 L96 14" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                            f'<path d="M40 296 L40 40 Q40 14 70 14 L96 14" fill="none" stroke="{STEEL}" stroke-width="9" stroke-linecap="round"/>'
                            f'<path d="M78 16 L118 16 L110 44 L86 44 Z" fill="{STEEL}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                            f'<ellipse cx="98" cy="48" rx="14" ry="8" fill="#fff3a0" stroke="{INK}" stroke-width="5"/>'
                            f'<rect x="22" y="282" width="38" height="16" rx="6" fill="{STEEL}" stroke="{INK}" stroke-width="5"/>'),
    'deco-light': (100, 280, f'<rect x="43" y="150" width="14" height="126" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
                             f'<rect x="18" y="8" width="64" height="150" rx="18" fill="{TIRE}" stroke="{INK}" stroke-width="7"/>'
                             + ''.join(f'<circle cx="50" cy="{y}" r="17" fill="{c}" stroke="{INK}" stroke-width="5"/>' for y, c in ((38, RED), (83, LINE), (128, GREEN)))),
    'deco-bench': (180, 120, f'<rect x="14" y="20" width="152" height="22" rx="8" fill="#d9a066" stroke="{INK}" stroke-width="6"/>'
                             f'<rect x="10" y="58" width="160" height="22" rx="8" fill="#d9a066" stroke="{INK}" stroke-width="6"/>'
                             f'<path d="M30 80 L30 116 M150 80 L150 116 M40 42 L40 58 M140 42 L140 58" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'),
}
for name, (w, h, body) in DECO.items():
    R(name, svg(w, h, body))

# ---- step icons (90 x 90) ----------------------------------------------------------------
def icon(name, body, bg='#fff6e8'):
    R(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('roll', (f'<rect x="14" y="36" width="40" height="22" rx="6" fill="{YELLOW}" stroke="{INK}" stroke-width="4"/>'
              f'<circle cx="62" cy="54" r="15" fill="{GREY}" stroke="{INK}" stroke-width="4"/><circle cx="24" cy="62" r="8" fill="{TIRE}" stroke="{INK}" stroke-width="3"/>'
              f'<path d="M10 72 L80 72" stroke="{ASPHALT}" stroke-width="6"/>'))
icon('lines', (f'<rect x="8" y="34" width="74" height="26" rx="4" fill="{ASPHALT}" stroke="{INK}" stroke-width="4"/>'
               + ''.join(f'<rect x="{x}" y="44" width="14" height="6" rx="2" fill="{LINE}"/>' for x in (14, 38, 62))))
icon('drive', (f'<path d="M12 56 L12 46 Q12 40 18 40 L34 40 Q40 34 52 34 L60 34 Q66 40 70 42 Q78 44 78 52 L78 56 Z" fill="{RED}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
               f'<circle cx="28" cy="58" r="8" fill="{TIRE}" stroke="{INK}" stroke-width="3"/><circle cx="64" cy="58" r="8" fill="{TIRE}" stroke="{INK}" stroke-width="3"/>'))


# ---- stickers --------------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(R, name, body, bg)


def bear_head(x, y, s=1.0):
    r = 22 * s
    return (f'<circle cx="{x - 15 * s}" cy="{y - 17 * s}" r="{8 * s}" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
            f'<circle cx="{x + 15 * s}" cy="{y - 17 * s}" r="{8 * s}" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{BEAR}" stroke="{INK}" stroke-width="5"/>'
            f'<ellipse cx="{x}" cy="{y + 8 * s}" rx="{9 * s}" ry="{7 * s}" fill="{BEAR_LIGHT}"/>'
            f'<circle cx="{x - 7 * s}" cy="{y - 3 * s}" r="{3 * s}" fill="{INK}"/><circle cx="{x + 7 * s}" cy="{y - 3 * s}" r="{3 * s}" fill="{INK}"/>'
            f'<circle cx="{x}" cy="{y + 5 * s}" r="{3 * s}" fill="{INK}"/>')


sticker('sticker-steamroller', (
    f'<rect x="40" y="168" width="160" height="24" fill="{ASPHALT}"/>'
    f'<rect x="44" y="110" width="96" height="50" rx="12" fill="{YELLOW}" stroke="{INK}" stroke-width="6"/>'
    + bear_head(92, 96, 0.9)
    + f'<path d="M60 92 L60 56 M124 92 L124 56 M50 56 L134 56" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    f'<circle cx="164" cy="140" r="34" fill="{GREY}" stroke="{INK}" stroke-width="6"/><circle cx="164" cy="140" r="9" fill="{INK}"/>'
    f'<circle cx="66" cy="158" r="16" fill="{TIRE}" stroke="{INK}" stroke-width="5"/>'), '#fff1e0')
sticker('sticker-road', (
    f'<path d="M30 190 L96 60 L144 60 L210 190 Z" fill="{ASPHALT}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M120 {y} L120 {y + 16}" stroke="{LINE}" stroke-width="{4 + (y - 60) / 20:.0f}" stroke-linecap="round"/>' for y in (70, 104, 146))
    + sparkle(60, 60, 12, LINE) + sparkle(190, 84, 9, '#ffffff')), '#e8f6ff')
sticker('sticker-cone', (
    f'<path d="M86 180 L112 50 L128 50 L154 180 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M100 110 L140 110 L146 138 L94 138 Z" fill="#fff"/>'
    f'<rect x="62" y="176" width="116" height="20" rx="8" fill="{ORANGE}" stroke="{INK}" stroke-width="6"/>'
    + sparkle(64, 74, 12, LINE)), '#fff6ea')
sticker('sticker-traffic-light', (
    f'<rect x="88" y="34" width="64" height="150" rx="18" fill="{TIRE}" stroke="{INK}" stroke-width="7"/>'
    + ''.join(f'<circle cx="120" cy="{y}" r="17" fill="{c}" stroke="{INK}" stroke-width="5"/>' for y, c in ((64, RED), (109, LINE), (154, GREEN)))
    + f'<rect x="113" y="184" width="14" height="24" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'), '#f1ecff')

# ---- the job's tile on the construction site's mini-hub (340 x 340) --------------------------
UI('tile-road', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="#9fdcff" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 190 L320 190 L320 270 Q320 310 280 310 L60 310 Q20 310 20 270 Z" fill="#9fdc7c"/>'
    f'<rect x="20" y="206" width="300" height="80" fill="{ASPHALT}" stroke="{INK}" stroke-width="7"/>'
    + ''.join(f'<rect x="{x}" y="241" width="34" height="9" rx="3" fill="{LINE}"/>' for x in (34, 100, 166, 232, 298))
    + f'<path d="M20 190 L320 190" stroke="{INK}" stroke-width="7"/>'
    # the steamroller with Bear
    f'<rect x="60" y="150" width="140" height="62" rx="16" fill="{YELLOW}" stroke="{INK}" stroke-width="7"/>'
    + bear_head(120, 132, 1.1)
    + f'<path d="M78 128 L78 76 M168 128 L168 76" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    f'<path d="M62 80 Q122 56 184 80 L182 90 Q122 68 64 90 Z" fill="{RED}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
    f'<circle cx="236" cy="206" r="46" fill="{GREY}" stroke="{INK}" stroke-width="7"/><circle cx="236" cy="206" r="12" fill="{INK}"/>'
    f'<circle cx="84" cy="222" r="22" fill="{TIRE}" stroke="{INK}" stroke-width="6"/>'
    + sparkle(286, 60, 12, LINE) + sparkle(40, 50, 9, '#ffffff'))))

print('road art written to art/flat/road')
