# Creates the FARM world's pictures:
#   art/flat/farm/   (group "farm", loaded with the farm's mini-hub and kept while playing):
#                    the farmyard background, the animals in moving pieces (a body and a
#                    head each; eyes and an open mouth are shared pieces on top), Bear's
#                    straw hat, the hay bale he stands behind, a heart.
#   art/flat/feed/   (group "feed", the "Feed the animals" game): foods, baskets, step
#                    icons, stickers.
#   art/flat/ui/     world-farm (the Home tile) and tile-feed (the game's hub tile).
# It also writes src/core/farm/animalRigs.ts: where each animal's head sits on its body,
# and where its eyes and mouth go (so the game can blink, talk and chew).
#
# Animals face the child: a body seen from the side, the head turned to the front.
# A body picture stands on its bottom edge (the ground) with its middle at x = width / 2.
# Run from the project folder:
#   python scripts/make-farm-art.py      (then `npm run draw-art`)

import json

from artlib import INK, read, recolor, sparkle, svg, to, writer
from artlib import sticker as _sticker

F = writer('art/flat/farm')
FEED = writer('art/flat/feed')
UI = writer('art/flat/ui')

WHITE = '#ffffff'
CREAM = '#fff4e0'
PINK = '#ffb3c1'
PINK_DARK = '#f28aa6'
NOSE_PINK = '#ff8fb1'
BLACK = '#3b3340'
HOOF = '#6b4a3a'
ORANGE = '#ff9a3d'
RED = '#ff5a4f'
YELLOW = '#ffd84d'
GREEN = '#7ed957'
LEAF = '#4f9a3c'
BUNNY = '#d9b48c'
BUNNY_LIGHT = '#f6e6cf'
HAY = '#f2c94c'
HAY_DARK = '#d9a62e'
BARN = '#e0523f'
BARN_DARK = '#b83a2c'
WOOD = '#d9a066'
SKY = '#bfe9ff'

RIGS = {}


def rig(name, body_w, body_h, ground, neck, head_w, head_h, head_neck, eyes, mouth, mouth_key='farm.mouth', mouth_scale=1.0, eye_scale=1.0):
    """Records where the pieces go. All numbers are picture pixels:
    neck = the neck point on the body picture, head_neck = the same point on the head picture,
    eyes / mouth = points on the head picture."""
    hx, hy = head_neck
    RIGS[name] = {
        'body': f'farm.{name}-body',
        'head': f'farm.{name}-head',
        # The body's origin: its middle, on the ground.
        'bodyOrigin': {'x': 0.5, 'y': round(ground / body_h, 4)},
        # The neck, measured from that origin.
        'neck': {'x': neck[0] - body_w / 2, 'y': neck[1] - ground},
        'headOrigin': {'x': round(hx / head_w, 4), 'y': round(hy / head_h, 4)},
        'eyes': [{'x': ex - hx, 'y': ey - hy} for ex, ey in eyes],
        'eyeScale': eye_scale,
        'mouth': {'key': mouth_key, 'x': mouth[0] - hx, 'y': mouth[1] - hy, 'scale': mouth_scale},
        # How tall it stands (ground to the top of the head), to point at it and fit it in.
        'height': round(ground - neck[1] + hy),
    }


def smile(cx, cy, w=16, sw=6):
    return f'<path d="M {cx - w} {cy - 4} Q {cx} {cy + w * 0.7} {cx + w} {cy - 4}" fill="none" stroke="{INK}" stroke-width="{sw}" stroke-linecap="round"/>'


def leg(x, top, bottom, w, color, hoof=HOOF, hoof_h=20):
    return (f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{bottom - top}" rx="{w / 2.4:.0f}" fill="{color}" stroke="{INK}" stroke-width="7"/>'
            f'<rect x="{x - w / 2 - 2}" y="{bottom - hoof_h}" width="{w + 4}" height="{hoof_h}" rx="7" fill="{hoof}" stroke="{INK}" stroke-width="7"/>')


# ================================ THE ANIMALS ================================================
# ---- COW: body 440 x 280 (ground at y 272), head 260 x 240 --------------------------------
def cow_body():
    spots = (f'<path d="M150 70 Q190 58 200 92 Q206 124 170 126 Q138 124 142 96 Z" fill="{BLACK}"/>'
             f'<path d="M286 120 Q322 110 336 140 Q340 170 306 174 Q274 170 276 144 Z" fill="{BLACK}"/>'
             f'<path d="M352 64 Q382 66 388 92 Q370 104 352 96 Z" fill="{BLACK}"/>')
    return svg(440, 280, (
        # far legs (a little darker), tail, body, spots, near legs, udder
        leg(118, 160, 266, 34, '#ebe6df') + leg(326, 160, 266, 34, '#ebe6df')
        + f'<path d="M392 96 Q426 130 414 196" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
        f'<path d="M392 96 Q426 130 414 196" fill="none" stroke="{WHITE}" stroke-width="5" stroke-linecap="round"/>'
        f'<path d="M404 192 Q400 220 414 228 Q430 220 424 192 Z" fill="{BLACK}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        + f'<rect x="40" y="48" width="364" height="156" rx="78" fill="{WHITE}" stroke="{INK}" stroke-width="8"/>'
        + spots
        + f'<rect x="40" y="48" width="364" height="156" rx="78" fill="none" stroke="{INK}" stroke-width="8"/>'
        + f'<path d="M282 196 Q300 236 318 196 Z" fill="{PINK}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        + leg(86, 170, 272, 36, WHITE) + leg(358, 170, 272, 36, WHITE)))


def cow_head(x=0, y=0, s=1.0):
    """The cow's face. (x, y) = top-left of its 260 x 240 box; neck at (130, 200)."""
    return (f'<g transform="translate({x} {y}) scale({s})">'
            # horns
            f'<path d="M84 50 Q70 18 92 10 Q96 30 106 46 Z" fill="{CREAM}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M176 50 Q190 18 168 10 Q164 30 154 46 Z" fill="{CREAM}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            # ears
            f'<ellipse cx="34" cy="96" rx="34" ry="18" fill="{WHITE}" stroke="{INK}" stroke-width="7" transform="rotate(18 34 96)"/>'
            f'<ellipse cx="38" cy="96" rx="20" ry="8" fill="{PINK}" transform="rotate(18 38 96)"/>'
            f'<ellipse cx="226" cy="96" rx="34" ry="18" fill="{WHITE}" stroke="{INK}" stroke-width="7" transform="rotate(-18 226 96)"/>'
            f'<ellipse cx="222" cy="96" rx="20" ry="8" fill="{PINK}" transform="rotate(-18 222 96)"/>'
            # head
            f'<rect x="50" y="36" width="160" height="164" rx="74" fill="{WHITE}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M58 92 Q66 46 112 42 Q122 72 104 100 Q84 120 60 112 Z" fill="{BLACK}"/>'
            f'<rect x="50" y="36" width="160" height="164" rx="74" fill="none" stroke="{INK}" stroke-width="8"/>'
            # muzzle
            f'<ellipse cx="130" cy="168" rx="66" ry="42" fill="{PINK}" stroke="{INK}" stroke-width="7"/>'
            f'<ellipse cx="106" cy="160" rx="9" ry="12" fill="{PINK_DARK}" stroke="{INK}" stroke-width="4"/>'
            f'<ellipse cx="154" cy="160" rx="9" ry="12" fill="{PINK_DARK}" stroke="{INK}" stroke-width="4"/>'
            + smile(130, 188, 18)
            + f'<circle cx="74" cy="134" r="11" fill="{NOSE_PINK}" opacity="0.5"/><circle cx="186" cy="134" r="11" fill="{NOSE_PINK}" opacity="0.5"/>'
            '</g>')


F('cow-body', cow_body())
F('cow-head', svg(260, 240, cow_head()))
rig('cow', 440, 280, 272, (92, 104), 260, 240, (130, 200), [(100, 110), (160, 110)], (130, 190), mouth_scale=1.0)


# ---- PIG: body 380 x 240 (ground 234), head 240 x 220 -------------------------------------
def pig_body():
    tail = 'M352 96 Q380 84 376 108 Q372 126 356 116 Q350 104 366 102'
    return svg(380, 240, (
        leg(110, 170, 228, 32, PINK_DARK, '#d9708e', 16) + leg(268, 170, 228, 32, PINK_DARK, '#d9708e', 16)
        + f'<path d="{tail}" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
        f'<path d="{tail}" fill="none" stroke="{PINK}" stroke-width="5" stroke-linecap="round"/>'
        + f'<ellipse cx="190" cy="124" rx="164" ry="86" fill="{PINK}" stroke="{INK}" stroke-width="8"/>'
        f'<path d="M120 70 Q160 54 210 58" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.45"/>'
        + leg(82, 178, 234, 34, PINK, '#d9708e', 16) + leg(300, 178, 234, 34, PINK, '#d9708e', 16)))


def pig_head(x=0, y=0, s=1.0):
    """The pig's face (240 x 220 box, neck at (120, 196))."""
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M44 66 L26 16 L92 40 Z" fill="{PINK_DARK}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            f'<path d="M196 66 L214 16 L148 40 Z" fill="{PINK_DARK}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            f'<circle cx="120" cy="114" r="88" fill="{PINK}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M40 70 L30 30 L80 48 Q60 56 40 70 Z" fill="{PINK_DARK}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M200 70 L210 30 L160 48 Q180 56 200 70 Z" fill="{PINK_DARK}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<ellipse cx="120" cy="138" rx="44" ry="30" fill="{NOSE_PINK}" stroke="{INK}" stroke-width="7"/>'
            f'<ellipse cx="104" cy="138" rx="8" ry="12" fill="{INK}"/><ellipse cx="136" cy="138" rx="8" ry="12" fill="{INK}"/>'
            + smile(120, 184, 20)
            + f'<circle cx="62" cy="140" r="13" fill="{NOSE_PINK}" opacity="0.6"/><circle cx="178" cy="140" r="13" fill="{NOSE_PINK}" opacity="0.6"/>'
            '</g>')


F('pig-body', pig_body())
F('pig-head', svg(240, 220, pig_head()))
rig('pig', 380, 240, 234, (74, 102), 240, 220, (120, 196), [(88, 96), (152, 96)], (120, 186), mouth_scale=0.9)


# ---- CHICKEN: body 260 x 240 (ground 234), head 170 x 190 ---------------------------------
def chicken_body():
    feet = ''.join(f'<path d="M{x} 192 L{x} 226 M{x - 16} 232 L{x} 224 L{x + 16} 232 M{x} 224 L{x} 234" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
                   f'<path d="M{x} 192 L{x} 226 M{x - 16} 232 L{x} 224 L{x + 16} 232 M{x} 224 L{x} 234" fill="none" stroke="{ORANGE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
                   for x in (106, 156))
    return svg(260, 240, (
        feet
        # tail feathers
        + f'<path d="M196 100 Q238 40 246 70 Q256 50 252 96 Q262 90 248 132 Z" fill="{CREAM}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        + f'<ellipse cx="130" cy="130" rx="96" ry="76" fill="{WHITE}" stroke="{INK}" stroke-width="8"/>'
        # the wing
        f'<path d="M110 118 Q150 96 190 116 Q182 160 140 166 Q116 160 110 118 Z" fill="{CREAM}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<path d="M130 136 Q154 128 176 136 M134 150 Q154 144 170 150" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity="0.5"/>'))


def chicken_head(x=0, y=0, s=1.0, beak_open=False):
    """The hen's face (170 x 190 box, neck at (85, 170))."""
    return (f'<g transform="translate({x} {y}) scale({s})">'
            # comb
            f'<path d="M58 54 Q50 22 70 24 Q74 4 90 14 Q104 2 108 24 Q124 26 114 54 Z" fill="{RED}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<circle cx="85" cy="104" r="62" fill="{WHITE}" stroke="{INK}" stroke-width="8"/>'
            # wattle
            f'<path d="M76 136 Q70 164 85 166 Q100 164 94 136 Z" fill="{RED}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            # beak (closed)
            f'<path d="M64 112 L106 112 L85 140 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M70 118 L100 118" stroke="{INK}" stroke-width="3" opacity="0.5"/>'
            + f'<circle cx="44" cy="124" r="10" fill="{NOSE_PINK}" opacity="0.5"/><circle cx="126" cy="124" r="10" fill="{NOSE_PINK}" opacity="0.5"/>'
            '</g>')


F('chicken-body', chicken_body())
F('chicken-head', svg(170, 190, chicken_head()))
# The open beak covers the closed one (60 x 56, its middle on the beak).
F('beak-open', svg(64, 60, (
    f'<path d="M6 10 L58 10 L32 26 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<path d="M14 30 L50 30 L32 54 Z" fill="#e07a24" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<path d="M20 26 L44 26 L32 34 Z" fill="#8a2e3c"/>')))
rig('chicken', 260, 240, 234, (84, 70), 170, 190, (85, 170), [(62, 92), (108, 92)], (85, 124), mouth_key='farm.beak-open', eye_scale=0.85)


# ---- BUNNY: body 260 x 230 (ground 226), head 200 x 300 (tall ears) -----------------------
def bunny_body():
    return svg(260, 230, (
        f'<circle cx="222" cy="150" r="26" fill="{WHITE}" stroke="{INK}" stroke-width="7"/>'
        + f'<ellipse cx="130" cy="146" rx="94" ry="80" fill="{BUNNY}" stroke="{INK}" stroke-width="8"/>'
        f'<ellipse cx="118" cy="160" rx="54" ry="52" fill="{BUNNY_LIGHT}"/>'
        f'<ellipse cx="62" cy="208" rx="46" ry="20" fill="{BUNNY}" stroke="{INK}" stroke-width="7"/>'
        f'<ellipse cx="196" cy="208" rx="46" ry="20" fill="{BUNNY}" stroke="{INK}" stroke-width="7"/>'
        f'<ellipse cx="104" cy="196" rx="18" ry="24" fill="{BUNNY_LIGHT}" stroke="{INK}" stroke-width="6"/>'
        f'<ellipse cx="150" cy="196" rx="18" ry="24" fill="{BUNNY_LIGHT}" stroke="{INK}" stroke-width="6"/>'))


def bunny_head(x=0, y=0, s=1.0):
    """The bunny's face (200 x 300 box, neck at (100, 278))."""
    def ear(cx, rot):
        return (f'<ellipse cx="{cx}" cy="96" rx="26" ry="78" fill="{BUNNY}" stroke="{INK}" stroke-width="7" transform="rotate({rot} {cx} 170)"/>'
                f'<ellipse cx="{cx}" cy="104" rx="12" ry="56" fill="{PINK}" transform="rotate({rot} {cx} 170)"/>')
    return (f'<g transform="translate({x} {y}) scale({s})">'
            + ear(68, -10) + ear(132, 10)
            + f'<ellipse cx="100" cy="212" rx="74" ry="66" fill="{BUNNY}" stroke="{INK}" stroke-width="8"/>'
            f'<ellipse cx="100" cy="238" rx="40" ry="28" fill="{BUNNY_LIGHT}"/>'
            f'<path d="M90 222 L110 222 L100 234 Z" fill="{NOSE_PINK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M100 234 L100 244" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            + smile(100, 248, 16, 5)
            + f'<rect x="92" y="250" width="16" height="16" rx="3" fill="#fff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M100 250 L100 266" stroke="{INK}" stroke-width="3"/>'
            + ''.join(f'<path d="M{a} {b} L{c} {d}" stroke="{INK}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>'
                      for a, b, c, d in ((60, 232, 22, 224), (60, 240, 22, 246), (140, 232, 178, 224), (140, 240, 178, 246)))
            + f'<circle cx="52" cy="224" r="10" fill="{NOSE_PINK}" opacity="0.5"/><circle cx="148" cy="224" r="10" fill="{NOSE_PINK}" opacity="0.5"/>'
            '</g>')


F('bunny-body', bunny_body())
F('bunny-head', svg(200, 300, bunny_head()))
rig('bunny', 260, 230, 226, (110, 96), 200, 300, (100, 278), [(74, 200), (126, 200)], (100, 248), mouth_scale=0.7, eye_scale=0.9)

# ---- shared face pieces ------------------------------------------------------------------
# An eye: a dark oval with a shine (it blinks by squashing flat).
F('eye', svg(30, 36, f'<ellipse cx="15" cy="18" rx="12" ry="15" fill="{INK}"/><circle cx="10" cy="11" r="5" fill="#fff"/>'))
# An open mouth (talking, chewing), drawn over the smile.
F('mouth', svg(56, 44, (
    f'<path d="M4 8 Q28 2 52 8 Q50 40 28 40 Q6 40 4 8 Z" fill="#8a2e3c" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<ellipse cx="28" cy="30" rx="13" ry="7" fill="{NOSE_PINK}"/>')))
# A heart that floats up when an animal is happy.
F('heart', svg(80, 72, (
    f'<path d="M40 66 Q4 40 6 22 Q8 4 26 4 Q36 4 40 16 Q44 4 54 4 Q72 4 74 22 Q76 40 40 66 Z" fill="#ff6b8a" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    '<path d="M20 18 Q22 12 30 12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.7"/>')))

# ---- Bear the farmer: a straw hat (like the hard hat, 320 x 170) and the hay bale he stands behind
F('straw-hat', svg(320, 170, (
    f'<ellipse cx="160" cy="132" rx="150" ry="32" fill="{HAY}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M82 132 Q76 40 160 34 Q244 40 238 132 Z" fill="{HAY}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M84 104 Q160 120 236 104 L238 128 Q160 144 82 128 Z" fill="{RED}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} 50 L{x + 6} 96" stroke="{HAY_DARK}" stroke-width="4" stroke-linecap="round"/>' for x in (120, 150, 180, 206))
    + f'<path d="M40 132 Q100 150 160 150" fill="none" stroke="{HAY_DARK}" stroke-width="4" stroke-linecap="round"/>')))
HAY_STRAWS = ''.join(f'<path d="M{x} {y} l{dx} {dy}" stroke="{HAY_DARK}" stroke-width="5" stroke-linecap="round"/>'
                     for x, y, dx, dy in ((40, 40, 22, 4), (90, 70, 26, -2), (160, 46, 20, 6), (220, 80, 24, 0), (250, 40, 18, 4),
                                          (60, 110, 24, 2), (140, 120, 20, -4), (200, 130, 26, 2), (110, 30, 16, 6)))
F('haybale', svg(320, 170, (
    f'<rect x="8" y="12" width="304" height="150" rx="30" fill="{HAY}" stroke="{INK}" stroke-width="8"/>'
    + HAY_STRAWS
    + f'<path d="M90 14 L90 160 M230 14 L230 160" stroke="{BARN_DARK}" stroke-width="10"/>'
    f'<rect x="8" y="12" width="304" height="150" rx="30" fill="none" stroke="{INK}" stroke-width="8"/>')))


# ---- the farmyard (background, 2000 x 1400; the stage is the middle 1600 x 1200) ----------
def barn(x, y):
    """The red barn, (x, y) = the middle of its floor."""
    return (f'<g transform="translate({x} {y})">'
            f'<path d="M-200 0 L-200 -250 L-120 -360 L120 -360 L200 -250 L200 0 Z" fill="{BARN}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
            f'<path d="M-220 -240 L-130 -378 L130 -378 L220 -240" fill="none" stroke="#fff" stroke-width="16" stroke-linejoin="round"/>'
            f'<path d="M-220 -240 L-130 -378 L130 -378 L220 -240" fill="none" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            + ''.join(f'<path d="M{px} -10 L{px} -236" stroke="{BARN_DARK}" stroke-width="5"/>' for px in (-150, -100, 100, 150))
            # hay loft window
            + f'<rect x="-48" y="-318" width="96" height="74" rx="8" fill="#5a3a2a" stroke="#fff" stroke-width="12"/>'
            f'<rect x="-48" y="-318" width="96" height="74" rx="8" fill="none" stroke="{INK}" stroke-width="5"/>'
            f'<path d="M-40 -252 Q-20 -270 0 -254 Q20 -272 40 -252 Z" fill="{HAY}"/>'
            # big doors
            f'<rect x="-110" y="-200" width="220" height="200" fill="{BARN_DARK}" stroke="#fff" stroke-width="14"/>'
            f'<path d="M-110 -200 L0 0 L110 -200 M-110 0 L0 -200 L110 0 M0 -200 L0 0" stroke="#fff" stroke-width="10"/>'
            f'<rect x="-110" y="-200" width="220" height="200" fill="none" stroke="{INK}" stroke-width="6"/>'
            '</g>')


def silo(x, y):
    return (f'<g transform="translate({x} {y})">'
            f'<rect x="-70" y="-420" width="140" height="420" fill="#cfd8e3" stroke="{INK}" stroke-width="8"/>'
            + ''.join(f'<path d="M-70 {yy} L70 {yy}" stroke="#a9b6c6" stroke-width="5"/>' for yy in range(-380, 0, 50))
            + f'<path d="M-80 -416 Q0 -520 80 -416 Z" fill="#9aa9bb" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
            '</g>')


def tree(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<rect x="-18" y="-120" width="36" height="120" rx="10" fill="#a8714a" stroke="{INK}" stroke-width="7"/>'
            f'<path d="M-90 -120 Q-120 -190 -60 -220 Q-50 -290 10 -280 Q70 -300 90 -230 Q140 -190 100 -130 Q60 -96 0 -110 Q-60 -96 -90 -120 Z" fill="#6cc24a" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
            + ''.join(f'<circle cx="{ax}" cy="{ay}" r="12" fill="{RED}" stroke="{INK}" stroke-width="4"/>' for ax, ay in ((-40, -180), (30, -220), (60, -150), (-10, -140)))
            + '</g>')


def bg_farm():
    clouds = ''.join(f'<g transform="translate({x} {y}) scale({s})"><path d="M-90 30 Q-100 -20 -50 -24 Q-36 -70 10 -60 Q50 -80 74 -36 Q120 -30 110 30 Z" fill="#fff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/></g>'
                     for x, y, s in ((760, 200, 1.1), (1180, 330, 0.8), (480, 380, 0.6)))
    rows = ''.join(f'<path d="M{1060 + i * 60} 690 Q{1250 + i * 50} 640 {1460 + i * 40} 610" fill="none" stroke="#7fae3f" stroke-width="10" stroke-linecap="round" opacity="0.7"/>'
                   for i in range(6))
    fence_posts = ''.join(f'<rect x="{x}" y="726" width="22" height="96" rx="5" fill="{WOOD}" stroke="{INK}" stroke-width="6"/>' for x in range(-20, 2020, 120))
    fence_rails = ''.join(f'<rect x="-10" y="{y}" width="2020" height="18" rx="6" fill="{WOOD}" stroke="{INK}" stroke-width="6"/>' for y in (744, 784))
    tufts = ''.join(f'<path d="M{x - 14} {y} Q{x - 10} {y - 22} {x - 4} {y - 4} Q{x} {y - 30} {x + 5} {y - 4} Q{x + 12} {y - 22} {x + 14} {y}" fill="none" stroke="#4f9a3c" stroke-width="5" stroke-linecap="round"/>'
                    for x, y in ((300, 1200), (520, 1060), (980, 1290), (1500, 1120), (1750, 1260), (700, 1330), (1320, 1010), (420, 930), (1580, 940)))
    stripes = ''.join(f'<path d="M{x} 1400 L{x + 150} 820 L{x + 290} 820 L{x + 160} 1400 Z" fill="#a6e07e" opacity="0.4"/>' for x in range(-200, 2100, 300))
    return svg(2000, 1400, (
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#e4f7ff"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>'
        f'<circle cx="1420" cy="220" r="92" fill="#ffe066" stroke="{INK}" stroke-width="7"/>'
        + clouds
        # far hills with a field
        + f'<path d="M0 700 Q260 560 560 650 Q860 540 1160 640 Q1440 520 1700 630 Q1880 580 2000 640 L2000 830 L0 830 Z" fill="#b5e48c" stroke="{INK}" stroke-width="7"/>'
        f'<path d="M1020 700 Q1240 600 1500 600 Q1580 640 1560 700 Z" fill="#d9c27a" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        + rows
        + tree(1660, 760, 0.9) + silo(780, 800) + barn(560, 812)
        + fence_rails + fence_posts
        + f'<rect x="0" y="812" width="2000" height="588" fill="#8fd16a"/>'
        + stripes
        + f'<path d="M0 812 L2000 812" stroke="{INK}" stroke-width="8"/>'
        # a dirt path from the barn doors
        + f'<path d="M470 812 L650 812 Q700 1000 900 1400 L500 1400 Q460 1000 470 812 Z" fill="#e7c48d" opacity="0.8"/>'
        + tufts))


F('bg-farm', bg_farm())


# ================================ FEED THE ANIMALS ===========================================
FOODS = {
    'hay': (170, 120, (f'<path d="M20 100 Q10 40 40 20 Q86 0 130 20 Q160 40 150 100 Q86 116 20 100 Z" fill="{HAY}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                       + ''.join(f'<path d="M{x} {y} l{dx} {dy}" stroke="{HAY_DARK}" stroke-width="5" stroke-linecap="round"/>'
                                 for x, y, dx, dy in ((40, 50, 24, -10), (70, 34, 30, 4), (100, 60, 26, -8), (50, 84, 30, 2), (110, 88, 24, -4)))
                       + f'<path d="M60 22 Q56 70 64 108 M110 22 Q114 70 106 108" fill="none" stroke="{RED}" stroke-width="8"/>')),
    'carrot': (90, 180, (f'<path d="M45 46 Q30 10 20 18 M45 46 Q44 6 56 4 M45 46 Q62 14 74 22" fill="none" stroke="{LEAF}" stroke-width="12" stroke-linecap="round"/>'
                         f'<path d="M45 46 Q30 10 20 18 M45 46 Q44 6 56 4 M45 46 Q62 14 74 22" fill="none" stroke="{GREEN}" stroke-width="6" stroke-linecap="round"/>'
                         f'<path d="M20 52 Q45 38 70 52 Q66 120 48 172 Q42 174 40 168 Q24 120 20 52 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                         f'<path d="M30 84 L44 86 M34 116 L50 118 M40 146 L50 146" stroke="#d9762a" stroke-width="5" stroke-linecap="round"/>')),
    'corn': (90, 180, (f'<path d="M14 168 Q6 90 30 40 Q24 110 46 172 Z M76 168 Q84 90 60 40 Q66 110 44 172 Z" fill="{GREEN}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                       f'<ellipse cx="45" cy="86" rx="27" ry="72" fill="{YELLOW}" stroke="{INK}" stroke-width="7"/>'
                       + ''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#f2b632"/>' for y in range(34, 150, 18) for x in (35, 55))
                       + f'<path d="M14 168 Q12 130 24 110 Q30 150 46 172 Z M76 168 Q78 130 66 110 Q60 150 44 172 Z" fill="{GREEN}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')),
    'apple': (120, 120, (f'<path d="M60 30 Q66 10 76 6" fill="none" stroke="#8a5a3a" stroke-width="8" stroke-linecap="round"/>'
                         f'<path d="M64 22 Q88 6 100 22 Q84 34 64 22 Z" fill="{GREEN}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                         f'<path d="M60 32 Q30 14 14 44 Q2 80 30 106 Q46 118 60 108 Q74 118 90 106 Q118 80 106 44 Q90 14 60 32 Z" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                         '<path d="M30 52 Q32 38 44 34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>')),
}
for name, (w, h, body) in FOODS.items():
    FEED(f'food-{name}', svg(w, h, body))

# The baskets (the kitchen's bins, made wicker-brown).
FEED('basket-back', recolor(read('pizza/bin-back'), to(36), 0.15))
FEED('basket-front', recolor(read('pizza/bin-front'), to(36), 0.15))


def icon(name, inner, bg='#fff6e8'):
    FEED(name, svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{inner}'))


# Step icons: one per animal (its face), and the barn for the last step.
icon('step-cow', cow_head(7, 6, 0.3))
icon('step-pig', pig_head(9, 8, 0.3))
icon('step-chicken', chicken_head(18, 4, 0.4))
icon('step-bunny', bunny_head(15, 2, 0.28))
icon('step-barn', f'<g transform="translate(45 74) scale(0.13)">{barn(0, 0)}</g>')

# ---- stickers -----------------------------------------------------------------------------


def sticker(name, body, bg='#fff6ea'):
    _sticker(FEED, name, body, bg)


sticker('sticker-cow', cow_head(42, 30, 0.6) + f'<g transform="translate(140 150) scale(0.5) rotate(-12)">{FOODS["hay"][2]}</g>', '#eaf7ff')
sticker('sticker-pig', pig_head(46, 34, 0.62) + f'<g transform="translate(148 138) scale(0.55)">{FOODS["apple"][2]}</g>', '#fff0f4')
sticker('sticker-chicken', chicken_head(56, 30, 0.8) + f'<g transform="translate(150 110) scale(0.5) rotate(20)">{FOODS["corn"][2]}</g>', '#fff8e0')
sticker('sticker-bunny', bunny_head(62, 18, 0.55) + f'<g transform="translate(150 110) scale(0.55) rotate(24)">{FOODS["carrot"][2]}</g>', '#f1ffe8')

# ---- tiles -------------------------------------------------------------------------------
UI('world-farm', svg(460, 460, (
    f'<ellipse cx="230" cy="446" rx="175" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="432" height="426" rx="87" fill="#9fdcff" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 320 L440 320 L440 360 Q440 430 370 430 L90 430 Q20 430 20 360 Z" fill="#8fd16a"/>'
    f'<path d="M20 320 L440 320" stroke="{INK}" stroke-width="7"/>'
    + f'<g transform="translate(150 322) scale(0.5)">{barn(0, 0)}</g>'
    + cow_head(196, 150, 0.95)
    + sparkle(390, 70, 14, '#ffffff') + sparkle(60, 90, 10, YELLOW))))

UI('tile-feed', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="#ffe9a8" stroke="{INK}" stroke-width="10"/>'
    + pig_head(20, 80, 0.75) + bunny_head(160, 26, 0.6)
    + f'<g transform="translate(130 226) scale(0.55) rotate(-20)">{FOODS["carrot"][2]}</g>'
    + f'<g transform="translate(60 220) scale(0.6)">{FOODS["apple"][2]}</g>'
    + sparkle(280, 260, 12, '#ffffff'))))

# ---- the rigs for the game ----------------------------------------------------------------
with open('src/core/farm/animalRigs.ts', 'w', encoding='utf8') as f:
    f.write('// GENERATED by scripts/make-farm-art.py: do not edit by hand (change the script and re-run it).\n')
    f.write('// Where each animal\'s pieces go: picture pixels at their normal size.\n\n')
    f.write('export interface AnimalRig {\n  body: string;\n  head: string;\n  bodyOrigin: { x: number; y: number };\n'
            '  neck: { x: number; y: number };\n  headOrigin: { x: number; y: number };\n  eyes: Array<{ x: number; y: number }>;\n'
            '  eyeScale: number;\n  mouth: { key: string; x: number; y: number; scale: number };\n  height: number;\n}\n\n')
    f.write(f'export type AnimalKind = {" | ".join(repr(k) for k in RIGS).replace(chr(39), chr(39))};\n\n')
    f.write(f'export const ANIMAL_RIGS: Record<AnimalKind, AnimalRig> = {json.dumps(RIGS, indent=2)};\n')

print('farm art written to art/flat/farm, art/flat/feed, art/flat/ui (+ src/core/farm/animalRigs.ts)')
