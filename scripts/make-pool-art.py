# Creates the SWIMMING POOL job's pictures in art/flat/pool/ (group "pool"): the finished
# pool shell (the last picture of the cement pour), the water, the hose that fills it,
# the pieces the crane lifts on (diving board, ladder, umbrella), Bear's swim ring and the
# ripple round his waist, things to put by the pool, step icons, stickers and the job's
# tile (ui/tile-pool). Digging, mixing and pouring use the construction site's pictures.
#
# The pool shell is drawn in the same 600 x 340 frame as the site's pit, so the pour can
# swap it in. Pieces that take paint (diving board, umbrella) are drawn WHITE.
# Run from the project folder:
#   python scripts/make-pool-art.py      (then `npm run draw-art`)

from artlib import INK, sparkle, svg, writer
from artlib import sticker as _sticker

W = writer('art/flat/pool')
UI = writer('art/flat/ui')

STONE = '#f1ede4'
STONE_DARK = '#d8d1c3'
TILE = '#a8e3f5'
TILE_DARK = '#74c6e6'
WATER = '#4fbff5'
WATER_LIGHT = '#9fe0ff'
STEEL = '#9aa6b5'
GREY = '#d9dee5'
RED = '#ff6b5a'
YELLOW = '#ffd84d'
ORANGE = '#ff9a3d'
GREEN = '#7ed957'
HOSE = '#4caf50'
PINK = '#ff8fc8'
BLUE = '#6cc4ff'
BEAR = '#b07a4f'
BEAR_LIGHT = '#ecc59a'

# ---- the pool shell (600 x 340, like the pit: ground at y 300) ---------------------------------
# A stone rim round a tiled basin; the back wall shows as a darker band.
W('pool-shell', svg(600, 340, (
    f'<ellipse cx="300" cy="300" rx="285" ry="24" fill="{INK}" opacity="0.15"/>'
    f'<ellipse cx="300" cy="288" rx="272" ry="58" fill="{STONE}" stroke="{INK}" stroke-width="8"/>'
    + ''.join(f'<path d="M{300 + 254 * c:.0f} {288 + 54 * s:.0f} L{300 + 236 * c:.0f} {292 + 42 * s:.0f}" stroke="{STONE_DARK}" stroke-width="5"/>'
              for c, s in ((-1, 0), (-0.8, -0.6), (-0.4, -0.92), (0, -1), (0.4, -0.92), (0.8, -0.6), (1, 0), (0.8, 0.6), (0.4, 0.92), (0, 1), (-0.4, 0.92), (-0.8, 0.6)))
    + f'<ellipse cx="300" cy="292" rx="236" ry="42" fill="{TILE}" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M66 290 Q70 252 300 250 Q530 252 534 290 Q420 270 300 270 Q180 270 66 290 Z" fill="{TILE_DARK}"/>'
    + ''.join(f'<path d="M{x} 256 L{x} 272" stroke="#5fb3d6" stroke-width="3"/>' for x in range(110, 500, 40))
    + f'<ellipse cx="300" cy="292" rx="236" ry="42" fill="none" stroke="{INK}" stroke-width="7"/>')))

# The water, full (470 x 86): its middle sits on the middle of the basin.
W('pool-water', svg(470, 86, (
    f'<ellipse cx="235" cy="43" rx="228" ry="36" fill="{WATER}" opacity="0.88"/>'
    f'<ellipse cx="235" cy="43" rx="228" ry="36" fill="none" stroke="#2f9bd6" stroke-width="5"/>'
    f'<path d="M70 36 Q110 26 150 36 M300 30 Q340 20 380 30 M190 58 Q230 48 270 58" fill="none" stroke="{WATER_LIGHT}" stroke-width="7" stroke-linecap="round"/>')))

# The ripple round Bear's waist when he's in the water (180 x 50).
W('ripple', svg(180, 50, (
    f'<ellipse cx="90" cy="25" rx="82" ry="18" fill="{WATER}" opacity="0.75"/>'
    f'<ellipse cx="90" cy="25" rx="82" ry="18" fill="none" stroke="{WATER_LIGHT}" stroke-width="6"/>')))

# Bear's swim ring (170 x 70): worn round his waist.
W('float-ring', svg(170, 70, (
    f'<ellipse cx="85" cy="35" rx="78" ry="28" fill="{RED}" stroke="{INK}" stroke-width="7"/>'
    f'<ellipse cx="85" cy="33" rx="44" ry="12" fill="{WATER}" stroke="{INK}" stroke-width="5"/>'
    + ''.join(f'<path d="M{x} {y1} L{x + d} {y2}" stroke="#fff" stroke-width="14"/>' for x, y1, d, y2 in ((22, 22, -6, 48), (148, 22, 6, 48), (85, 7, 0, 21), (85, 49, 0, 63)))
    + f'<ellipse cx="85" cy="35" rx="78" ry="28" fill="none" stroke="{INK}" stroke-width="7"/>')))

# ---- the hose that fills the pool (380 x 200): a tap on a little post on the right, the hose
# curling across the ground, and its nozzle on the left at (16, 118) pointing at the pool -----
W('hose', svg(380, 200, (
    f'<ellipse cx="300" cy="190" rx="60" ry="8" fill="{INK}" opacity="0.15"/>'
    f'<rect x="318" y="60" width="34" height="130" rx="10" fill="{STEEL}" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="335" cy="52" r="24" fill="{RED}" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M335 36 L335 68 M319 52 L351 52" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    f'<path d="M320 120 Q260 120 250 160 Q240 196 180 186 Q110 176 120 140 Q130 110 70 118 L34 118" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
    f'<path d="M320 120 Q260 120 250 160 Q240 196 180 186 Q110 176 120 140 Q130 110 70 118 L34 118" fill="none" stroke="{HOSE}" stroke-width="18" stroke-linecap="round"/>'
    f'<path d="M10 106 L44 110 L44 126 L10 130 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')))

# ---- what the crane lifts on (each stands on the bottom edge of its picture) -----------------
# The diving board (330 x 170): a stand on the right, the springy board reaching left (WHITE).
W('diving-board', svg(330, 170, (
    f'<path d="M236 166 L246 78 L304 78 L314 166 Z" fill="{STONE}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M252 110 L298 110 M250 140 L302 140" stroke="{STONE_DARK}" stroke-width="5"/>'
    f'<rect x="8" y="60" width="316" height="24" rx="12" fill="#ffffff" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M30 68 L200 68" stroke="#e6e6e6" stroke-width="6" stroke-linecap="round"/>')))

# The pool ladder (130 x 180): shiny rails that curl over the rim, steps going down.
W('pool-ladder', svg(130, 180, (
    ''.join(f'<path d="M{x} 176 L{x} 50 Q{x} 12 {x + 40} 12 L{x + 52} 12" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            f'<path d="M{x} 176 L{x} 50 Q{x} 12 {x + 40} 12 L{x + 52} 12" fill="none" stroke="{GREY}" stroke-width="9" stroke-linecap="round"/>' for x in (18, 64))
    + ''.join(f'<rect x="20" y="{y}" width="44" height="12" rx="5" fill="{STEEL}" stroke="{INK}" stroke-width="5"/>' for y in (90, 126, 160)))))

# The beach umbrella (260 x 320): canopy WHITE (it takes the paint), striped with seams.
W('umbrella', svg(260, 320, (
    f'<path d="M130 70 L130 316" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
    f'<path d="M130 70 L130 316" stroke="{STEEL}" stroke-width="7" stroke-linecap="round"/>'
    f'<path d="M10 120 Q20 30 130 22 Q240 30 250 120 Q216 104 190 120 Q160 102 130 120 Q100 102 70 120 Q44 104 10 120 Z" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M130 22 Q96 60 70 120 M130 22 Q164 60 190 120 M130 22 L130 120" fill="none" stroke="#d6d6d6" stroke-width="6"/>'
    f'<circle cx="130" cy="18" r="10" fill="{YELLOW}" stroke="{INK}" stroke-width="5"/>')))

# ---- things to put by the pool --------------------------------------------------------------
DECO = {
    'deco-duck': (120, 100, f'<path d="M14 62 Q14 92 60 92 Q104 92 108 62 Q100 48 80 52 Q70 20 50 20 Q24 22 26 46 Q14 50 14 62 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                            f'<path d="M26 40 L4 46 L26 52 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                            f'<circle cx="44" cy="36" r="5" fill="{INK}"/><path d="M60 66 Q74 74 88 62" fill="none" stroke="#e8b020" stroke-width="6" stroke-linecap="round"/>'),
    'deco-beachball': (110, 110, f'<circle cx="55" cy="55" r="48" fill="#ffffff" stroke="{INK}" stroke-width="7"/>'
                                 f'<path d="M55 7 Q20 40 26 92 L55 55 Z" fill="{BLUE}"/><path d="M55 7 Q90 40 84 92 L55 55 Z" fill="{GREEN}"/>'
                                 f'<path d="M26 92 Q55 108 84 92 L55 55 Z" fill="{PINK}"/>'
                                 f'<circle cx="55" cy="55" r="48" fill="none" stroke="{INK}" stroke-width="7"/><circle cx="55" cy="55" r="9" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'),
    'deco-palm': (180, 260, f'<path d="M50 200 L130 200 L120 256 L60 256 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                            f'<path d="M90 200 Q84 140 92 80" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                            f'<path d="M90 200 Q84 140 92 80" fill="none" stroke="#a8714a" stroke-width="12" stroke-linecap="round"/>'
                            + ''.join(f'<path d="M92 80 Q{92 + dx * 0.5} {80 + dy * 0.2 - 30} {92 + dx} {80 + dy} Q{92 + dx * 0.4} {80 + dy * 0.4} 92 86 Z" fill="#6cc24a" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                                      for dx, dy in ((-80, 30), (80, 30), (-60, -40), (60, -40), (0, -70)))),
    'deco-lifering': (120, 120, f'<circle cx="60" cy="60" r="50" fill="{RED}" stroke="{INK}" stroke-width="7"/>'
                                f'<circle cx="60" cy="60" r="24" fill="#ffffff" stroke="{INK}" stroke-width="6"/>'
                                + ''.join(f'<path d="M60 12 L60 34" stroke="#fff" stroke-width="16" transform="rotate({a} 60 60)"/>' for a in (45, 135, 225, 315))
                                + f'<circle cx="60" cy="60" r="50" fill="none" stroke="{INK}" stroke-width="7"/><circle cx="60" cy="60" r="24" fill="none" stroke="{INK}" stroke-width="6"/>'),
    'deco-starfish': (120, 110, f'<path d="M60 8 L74 42 L112 44 L82 66 L94 102 L60 82 L26 102 L38 66 L8 44 L46 42 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                                + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="#ffd2a0"/>' for x, y in ((60, 30), (60, 56), (40, 52), (80, 52), (48, 76), (72, 76)))),
    'deco-shell': (120, 100, f'<path d="M60 92 Q12 92 10 56 Q12 14 60 10 Q108 14 110 56 Q108 92 60 92 Z" fill="{PINK}" stroke="{INK}" stroke-width="7"/>'
                             + ''.join(f'<path d="M60 90 L{x} 22" stroke="{INK}" stroke-width="4" opacity="0.5"/>' for x in (24, 42, 60, 78, 96))
                             + f'<path d="M44 92 L60 100 L76 92 Z" fill="{PINK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'),
}
for name, (w, h, body) in DECO.items():
    W(name, svg(w, h, body))


# ---- step icons (90 x 90) ------------------------------------------------------------------
def icon(name, body, bg='#fff6e8'):
    W(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('fill', (f'<path d="M45 14 Q66 42 66 56 Q66 76 45 76 Q24 76 24 56 Q24 42 45 14 Z" fill="{WATER}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
              f'<path d="M34 54 Q34 64 42 68" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'))
icon('swim', (f'<ellipse cx="45" cy="60" rx="34" ry="12" fill="{WATER}" stroke="{INK}" stroke-width="4"/>'
              f'<circle cx="45" cy="44" r="14" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
              f'<circle cx="35" cy="32" r="6" fill="{BEAR}" stroke="{INK}" stroke-width="3"/><circle cx="55" cy="32" r="6" fill="{BEAR}" stroke="{INK}" stroke-width="3"/>'
              f'<ellipse cx="45" cy="58" rx="22" ry="8" fill="{RED}" stroke="{INK}" stroke-width="4"/>'))


# ---- stickers ------------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(W, name, body, bg)


def bear_head(x, y, s=1.0):
    r = 22 * s
    return (f'<circle cx="{x - 15 * s}" cy="{y - 17 * s}" r="{8 * s}" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
            f'<circle cx="{x + 15 * s}" cy="{y - 17 * s}" r="{8 * s}" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{BEAR}" stroke="{INK}" stroke-width="5"/>'
            f'<ellipse cx="{x}" cy="{y + 8 * s}" rx="{9 * s}" ry="{7 * s}" fill="{BEAR_LIGHT}"/>'
            f'<circle cx="{x - 7 * s}" cy="{y - 3 * s}" r="{3 * s}" fill="{INK}"/><circle cx="{x + 7 * s}" cy="{y - 3 * s}" r="{3 * s}" fill="{INK}"/>'
            f'<circle cx="{x}" cy="{y + 5 * s}" r="{3 * s}" fill="{INK}"/>')


sticker('sticker-pool', (
    f'<ellipse cx="120" cy="140" rx="92" ry="40" fill="{STONE}" stroke="{INK}" stroke-width="6"/>'
    f'<ellipse cx="120" cy="142" rx="74" ry="28" fill="{WATER}" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M80 138 Q96 130 112 138 M130 150 Q146 142 162 150" fill="none" stroke="{WATER_LIGHT}" stroke-width="5" stroke-linecap="round"/>'
    + sparkle(70, 70, 14, YELLOW) + sparkle(176, 84, 10, '#ffffff')), '#e8f6ff')
sticker('sticker-diving', (
    f'<rect x="120" y="76" width="96" height="16" rx="8" fill="{BLUE}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M190 92 L190 200" stroke="{INK}" stroke-width="12"/>'
    f'<ellipse cx="96" cy="188" rx="74" ry="18" fill="{WATER}" stroke="{INK}" stroke-width="5"/>'
    + bear_head(104, 120, 1.0)
    + f'<path d="M60 170 Q70 150 78 172 M120 170 Q130 146 138 172" fill="none" stroke="{WATER_LIGHT}" stroke-width="7" stroke-linecap="round"/>'), '#fff1e0')
sticker('sticker-duck', (
    f'<ellipse cx="120" cy="168" rx="84" ry="20" fill="{WATER}" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M64 140 Q64 180 116 180 Q170 180 174 140 Q164 122 140 126 Q128 84 104 84 Q72 86 74 116 Q64 122 64 140 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M74 108 L46 116 L74 124 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
    f'<circle cx="96" cy="104" r="6" fill="{INK}"/>'), '#fff6ea')
sticker('sticker-float', (
    f'<ellipse cx="120" cy="170" rx="90" ry="22" fill="{WATER}" stroke="{INK}" stroke-width="5"/>'
    + bear_head(120, 116, 1.3)
    + f'<ellipse cx="120" cy="160" rx="62" ry="22" fill="{RED}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M66 156 L74 172 M174 156 L166 172" stroke="#fff" stroke-width="12"/>'), '#f1ecff')

# ---- the job's tile on the construction site's mini-hub (340 x 340) --------------------------
UI('tile-pool', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="#9fdcff" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 170 L320 170 L320 270 Q320 310 280 310 L60 310 Q20 310 20 270 Z" fill="#9fdc7c"/>'
    f'<path d="M20 170 L320 170" stroke="{INK}" stroke-width="7"/>'
    f'<ellipse cx="170" cy="236" rx="140" ry="54" fill="{STONE}" stroke="{INK}" stroke-width="8"/>'
    f'<ellipse cx="170" cy="240" rx="116" ry="38" fill="{WATER}" stroke="{INK}" stroke-width="6"/>'
    + bear_head(160, 222, 1.4)
    + f'<ellipse cx="160" cy="252" rx="56" ry="18" fill="{RED}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M110 248 L118 262 M210 248 L202 262" stroke="#fff" stroke-width="11"/>'
    f'<path d="M70 234 Q82 224 94 234 M236 240 Q248 230 260 240" fill="none" stroke="{WATER_LIGHT}" stroke-width="6" stroke-linecap="round"/>'
    # the umbrella behind
    f'<path d="M270 170 L270 96" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M216 104 Q226 56 270 52 Q314 56 324 104 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    + sparkle(56, 60, 12, '#ffffff') + sparkle(120, 40, 9, YELLOW))))

print('pool art written to art/flat/pool')
