# Creates the PLAYGROUND job's pictures in art/flat/playground/ (group "playground"):
# the pieces the crane lifts on (swing set, its seat, slide, sandbox), things to stick
# on, the "play" step icon, stickers, and the job's tile (ui/tile-playground).
# The vehicles, the dirt, the cement and the other step icons are the construction
# site's own (group "construction", scripts/make-construction-art.py).
#
# Pieces that take paint (swing set, slide) are drawn WHITE: the game tints them.
# Each piece stands on the bottom edge of its picture (the ground).
# Run from the project folder:
#   python scripts/make-playground-art.py      (then `npm run draw-art`)

from artlib import FACE, INK, sparkle, star_path, svg, writer
from artlib import sticker as _sticker

P = writer('art/flat/playground')
UI = writer('art/flat/ui')

SAND = '#f3d38a'
SAND_DARK = '#d9b264'
WOOD = '#d9a066'
WOOD_DARK = '#b9773f'
ROPE = '#a8714a'
RED = '#ff6b5a'
BLUE = '#6cc4ff'
YELLOW = '#ffd84d'
GREEN = '#7ed957'
PINK = '#ff8fc8'
BEAR = '#b07a4f'
BEAR_LIGHT = '#ecc59a'
SKY = '#bfe9ff'


def tube(d, width=20, fill='#ffffff'):
    """A thick round pipe along a path: dark outline, then the color inside."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 14}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


# ---- the swing set (360 x 330): two A-frames and a top bar, all white for paint ----------------
SWING_W, SWING_H = 360, 330
P('swing-frame', svg(SWING_W, SWING_H, (
    tube('M16 318 L56 36 L96 318')
    + tube('M264 318 L304 36 L344 318')
    + tube('M40 36 L320 36', 24)
    # little hooks for the seat's ropes
    + ''.join(f'<circle cx="{x}" cy="50" r="7" fill="none" stroke="{INK}" stroke-width="5"/>' for x in (155, 205)))))

# The seat hangs from the top bar: ropes from the top edge (its pivot) down to a red seat.
P('swing-seat', svg(90, 230, (
    f'<path d="M20 0 L20 204 M70 0 L70 204" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
    f'<path d="M20 0 L20 204 M70 0 L70 204" stroke="{ROPE}" stroke-width="5" stroke-linecap="round"/>'
    f'<rect x="4" y="196" width="82" height="26" rx="10" fill="{RED}" stroke="{INK}" stroke-width="7"/>')))

# ---- the slide (380 x 320): a ladder up to a little platform, then the slide down to the right ----
SLIDE_W, SLIDE_H = 380, 320
CHUTE = 'M128 74 C 222 80, 262 192, 344 288'
P('slide', svg(SLIDE_W, SLIDE_H, (
    # the post holding up the middle of the slide
    f'<rect x="236" y="176" width="22" height="140" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="7"/>'
    # ladder: two rails and rungs
    + ''.join(f'<path d="M44 {y} L104 {y}" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              f'<path d="M44 {y} L104 {y}" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>' for y in range(110, 300, 46))
    + tube('M40 316 L40 52') + tube('M108 316 L108 52')
    # the platform at the top
    + f'<rect x="30" y="64" width="112" height="22" rx="8" fill="#ffffff" stroke="{INK}" stroke-width="7"/>'
    # the slide itself: a wide band with a raised edge, ending in a little lip
    + f'<path d="{CHUTE}" fill="none" stroke="{INK}" stroke-width="58" stroke-linecap="round"/>'
    f'<path d="{CHUTE}" fill="none" stroke="#ffffff" stroke-width="44" stroke-linecap="round"/>'
    f'<path d="M140 64 C 228 70, 272 178, 350 274" fill="none" stroke="#e6e6e6" stroke-width="10" stroke-linecap="round"/>')))

# ---- the sandbox (280 x 120): a wooden box full of sand, a little spade stuck in ----------------
P('sandbox', svg(280, 120, (
    f'<ellipse cx="140" cy="46" rx="124" ry="30" fill="{SAND}" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M70 44 Q110 22 150 40 Q190 28 214 50" fill="none" stroke="{SAND_DARK}" stroke-width="6" stroke-linecap="round"/>'
    # spade
    f'<path d="M196 8 L208 36" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M196 8 L208 36" stroke="{RED}" stroke-width="5" stroke-linecap="round"/>'
    f'<path d="M200 34 L220 30 L226 52 Q214 62 204 54 Z" fill="{BLUE}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
    # the box's front planks
    f'<path d="M10 52 L270 52 L262 114 L18 114 Z" fill="{WOOD}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M16 84 L264 84" stroke="{WOOD_DARK}" stroke-width="6"/>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="{INK}" opacity="0.6"/>' for x in (34, 246) for y in (68, 100)))))

# ---- things to stick on (the flowers, heart and star are the house's) --------------------------
DECO = {
    'deco-flag': (90, 160, f'<path d="M20 156 L20 14" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M20 156 L20 14" stroke="{WOOD}" stroke-width="5" stroke-linecap="round"/>'
                           f'<path d="M24 16 L84 36 L24 60 Z" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                           f'<circle cx="20" cy="12" r="9" fill="{YELLOW}" stroke="{INK}" stroke-width="5"/>'),
    'deco-balloon': (100, 190, f'<path d="M50 112 Q36 140 54 160 Q68 176 52 188" fill="none" stroke="{INK}" stroke-width="4"/>'
                               f'<ellipse cx="50" cy="58" rx="42" ry="50" fill="{BLUE}" stroke="{INK}" stroke-width="7"/>'
                               f'<path d="M42 106 L58 106 L54 116 L46 116 Z" fill="{BLUE}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                               '<path d="M28 40 Q32 22 48 18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>'),
    'deco-ball': (110, 110, f'<circle cx="55" cy="55" r="48" fill="#ffffff" stroke="{INK}" stroke-width="7"/>'
                            f'<path d="M55 7 Q20 40 26 92 L55 55 Z" fill="{RED}"/><path d="M55 7 Q90 40 84 92 L55 55 Z" fill="{YELLOW}"/>'
                            f'<path d="M26 92 Q55 108 84 92 L55 55 Z" fill="{BLUE}"/>'
                            f'<circle cx="55" cy="55" r="48" fill="none" stroke="{INK}" stroke-width="7"/><circle cx="55" cy="55" r="9" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'),
    'deco-bucket': (110, 120, f'<path d="M26 22 Q55 -6 84 22" fill="none" stroke="{INK}" stroke-width="6"/>'
                              f'<path d="M14 30 L96 30 L84 112 L26 112 Z" fill="{PINK}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                              f'<ellipse cx="55" cy="30" rx="41" ry="10" fill="{SAND}" stroke="{INK}" stroke-width="6"/>'
                              '<path d="M28 48 L34 98" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.55"/>'),
}
for name, (w, h, body) in DECO.items():
    P(name, svg(w, h, body))

# ---- the "play" step icon (90 x 90): a little slide --------------------------------------------
P('step-play', svg(90, 90, (
    f'<circle cx="45" cy="45" r="40" fill="#fff6e8" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M22 72 L22 28 M34 72 L34 28" stroke="{INK}" stroke-width="4"/>'
    + ''.join(f'<path d="M22 {y} L34 {y}" stroke="{INK}" stroke-width="3"/>' for y in (40, 52, 64))
    + f'<path d="M30 28 C 48 30, 56 56, 74 70" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
    f'<path d="M30 28 C 48 30, 56 56, 74 70" fill="none" stroke="{RED}" stroke-width="7" stroke-linecap="round"/>')))

# ---- stickers -----------------------------------------------------------------------------


def sticker(name, body, bg='#fff6ea'):
    _sticker(P, name, body, bg)


def bear_head(x, y, s=1.0):
    r = 22 * s
    return (f'<circle cx="{x - 15 * s}" cy="{y - 17 * s}" r="{8 * s}" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
            f'<circle cx="{x + 15 * s}" cy="{y - 17 * s}" r="{8 * s}" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{BEAR}" stroke="{INK}" stroke-width="5"/>'
            f'<ellipse cx="{x}" cy="{y + 8 * s}" rx="{9 * s}" ry="{7 * s}" fill="{BEAR_LIGHT}"/>'
            f'<circle cx="{x - 7 * s}" cy="{y - 3 * s}" r="{3 * s}" fill="{INK}"/><circle cx="{x + 7 * s}" cy="{y - 3 * s}" r="{3 * s}" fill="{INK}"/>'
            f'<circle cx="{x}" cy="{y + 5 * s}" r="{3 * s}" fill="{INK}"/>')


sticker('sticker-slide', (
    f'<path d="M62 192 L62 70 M92 192 L92 70" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
    + ''.join(f'<path d="M62 {y} L92 {y}" stroke="{INK}" stroke-width="7"/>' for y in (100, 130, 160))
    + f'<path d="M84 72 C 130 76, 150 150, 196 186" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
    f'<path d="M84 72 C 130 76, 150 150, 196 186" fill="none" stroke="{RED}" stroke-width="18" stroke-linecap="round"/>'
    + bear_head(150, 118, 1.1)), '#e8f6ff')
sticker('sticker-swing', (
    f'<path d="M50 196 L80 56 L110 196 M130 196 L160 56 L190 196 M70 56 L170 56" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M50 196 L80 56 L110 196 M130 196 L160 56 L190 196 M70 56 L170 56" fill="none" stroke="{BLUE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M108 58 L132 140 M132 58 L156 140" stroke="{ROPE}" stroke-width="4" transform="rotate(-14 120 58)"/>'
    + bear_head(146, 122, 1.0)
    + f'<rect x="118" y="140" width="56" height="14" rx="6" fill="{RED}" stroke="{INK}" stroke-width="5" transform="rotate(-14 120 58)"/>'), '#fff1e0')
sticker('sticker-sandbox', (
    f'<ellipse cx="120" cy="134" rx="80" ry="22" fill="{SAND}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M86 132 Q112 96 150 132 Z" fill="{SAND}" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M150 94 L156 128" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    f'<path d="M36 138 L204 138 L196 186 L44 186 Z" fill="{WOOD}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M40 162 L200 162" stroke="{WOOD_DARK}" stroke-width="5"/>'
    + f'<path d="M66 98 L120 98 L112 134 L74 134 Z" fill="{PINK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round" transform="rotate(-12 92 116)"/>'), '#fff6ea')
sticker('sticker-balloon', (
    f'<path d="M96 150 Q80 176 100 200 M150 140 Q164 172 146 200" fill="none" stroke="{INK}" stroke-width="4"/>'
    f'<ellipse cx="96" cy="96" rx="40" ry="48" fill="{RED}" stroke="{INK}" stroke-width="6"/>'
    f'<ellipse cx="150" cy="88" rx="36" ry="44" fill="{YELLOW}" stroke="{INK}" stroke-width="6"/>'
    f'<ellipse cx="124" cy="126" rx="34" ry="40" fill="{BLUE}" stroke="{INK}" stroke-width="6"/>'
    + sparkle(64, 62, 10, '#ffffff') + sparkle(180, 150, 12, YELLOW)), '#f1ecff')

# ---- the job's tile on the construction site's mini-hub (340 x 340) ----------------------------
UI('tile-playground', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="#9fdcff" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 252 L320 252 L320 270 Q320 310 280 310 L60 310 Q20 310 20 270 Z" fill="#9fdc7c"/>'
    f'<path d="M20 252 L320 252" stroke="{INK}" stroke-width="7"/>'
    # swing set on the left
    f'<path d="M36 252 L66 92 L96 252 M120 252 L150 92 L180 252 M54 92 L162 92" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M36 252 L66 92 L96 252 M120 252 L150 92 L180 252 M54 92 L162 92" fill="none" stroke="{YELLOW}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M96 96 L96 196 M126 96 L126 196" stroke="{ROPE}" stroke-width="5"/>'
    f'<rect x="88" y="192" width="46" height="14" rx="6" fill="{RED}" stroke="{INK}" stroke-width="5"/>'
    # slide on the right, with Bear sliding down
    f'<path d="M206 252 L206 120 M232 252 L232 120" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    + ''.join(f'<path d="M206 {y} L232 {y}" stroke="{INK}" stroke-width="6"/>' for y in (150, 180, 210, 240))
    + f'<path d="M226 122 C 262 126, 276 200, 312 236" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
    f'<path d="M226 122 C 262 126, 276 200, 312 236" fill="none" stroke="{BLUE}" stroke-width="15" stroke-linecap="round"/>'
    + bear_head(266, 154, 1.0)
    + f'<path d="M248 152 Q252 126 266 124 Q280 126 284 152 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    + sparkle(60, 44, 10, '#ffffff') + sparkle(290, 60, 12, YELLOW))))

print('playground art written to art/flat/playground')
