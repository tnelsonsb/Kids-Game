# Creates the "Tractor day" game's pictures in art/flat/tractor/ (group "tractor"): Bear's
# red tractor in pieces (body, seat behind Bear, two wheels that turn), the things it pulls
# (plow, seeder, baler, hay trailer), the field in layers (grass -> plowed -> seeds in ->
# tall wheat -> cut), step icons, stickers and the game's hub tile (ui/tile-tractor).
# The hay bales are the farm's own (farm/haybale).
#
# Field layers are 2700 wide (wider than the widest phone), centered on the stage; the
# field strip is FIELD_TOP..FIELD_BOTTOM inside the picture, the wheat reaches above it.
# Vehicle pieces are drawn with (0, 0) = the ground under the tractor's middle; each piece's
# viewBox is in those units, so the game puts the piece's middle at the middle of its box.
# Run from the project folder:
#   python scripts/make-tractor-art.py      (then `npm run draw-art`)
import random

from artlib import INK, sparkle, svg, writer
from artlib import sticker as _sticker

T = writer('art/flat/tractor')
UI = writer('art/flat/ui')

RED = '#ff5a4f'
RED_DARK = '#d63f36'
TIRE = '#3b3b44'
TIRE_LIGHT = '#5a5a66'
HUB = '#ffd84d'
STEEL = '#5a6472'
GREY = '#d9dee5'
GREEN = '#7ed957'
GREEN_DARK = '#5bb83e'
LEAF = '#4f9a3c'
DIRT = '#a8703f'
DIRT_DARK = '#7a4b27'
DIRT_LIGHT = '#c48a52'
WHEAT = '#f2c94c'
WHEAT_DARK = '#d9a92e'
WOOD = '#d9a066'
WOOD_DARK = '#b07a40'
YELLOW = '#ffc93d'
BLUE = '#6cc4ff'
SKY = '#bfe9ff'

FIELD_W, FIELD_H = 2700, 320
FIELD_TOP, FIELD_BOTTOM = 120, 310

rnd = random.Random(11)


def piece(name, box, body):
    """A vehicle piece: `box` = (x, y, w, h) in the tractor's units."""
    x, y, w, h = box
    T(name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}">{body}</svg>')


# ---- the tractor (facing right). (0, 0) = the ground under its middle -------------------------
# Big back wheel: center (-70, -95), radius 95. Small front wheel: center (130, -52), radius 52.
# Bear sits on the seat at about (-80, -200). The hitch ring at the back is at (-245, -62).
def body():
    return (
        # hitch bar at the back
        f'<path d="M-150 -72 L-240 -62" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
        f'<path d="M-150 -72 L-240 -62" stroke="{STEEL}" stroke-width="10" stroke-linecap="round"/>'
        f'<circle cx="-245" cy="-62" r="12" fill="none" stroke="{INK}" stroke-width="12"/><circle cx="-245" cy="-62" r="12" fill="none" stroke="{GREY}" stroke-width="5"/>'
        # frame under it all
        f'<rect x="-150" y="-118" width="320" height="40" rx="14" fill="{STEEL}" stroke="{INK}" stroke-width="8"/>'
        # exhaust pipe
        f'<rect x="112" y="-262" width="20" height="96" rx="8" fill="{STEEL}" stroke="{INK}" stroke-width="6"/>'
        f'<rect x="106" y="-270" width="32" height="16" rx="6" fill="{TIRE}" stroke="{INK}" stroke-width="5"/>'
        # the hood (engine) in front
        f'<path d="M-20 -178 L170 -170 Q196 -168 196 -142 L196 -104 L-20 -104 Z" fill="{RED}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
        + ''.join(f'<path d="M{x} -160 L{x} -116" stroke="{RED_DARK}" stroke-width="6" stroke-linecap="round"/>' for x in (40, 62, 84))
        + f'<rect x="178" y="-156" width="22" height="46" rx="6" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
        f'<circle cx="168" cy="-148" r="11" fill="#fff3a0" stroke="{INK}" stroke-width="5"/>'
        f'<path d="M0 -164 L150 -158" stroke="#ffb3ad" stroke-width="8" stroke-linecap="round" opacity="0.8"/>'
        # steering wheel on its post
        f'<path d="M-10 -170 L-40 -226" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M-10 -170 L-40 -226" stroke="{STEEL}" stroke-width="6" stroke-linecap="round"/>'
        f'<ellipse cx="-42" cy="-228" rx="26" ry="9" fill="none" stroke="{INK}" stroke-width="12"/><ellipse cx="-42" cy="-228" rx="26" ry="9" fill="none" stroke="{TIRE_LIGHT}" stroke-width="5"/>'
        # the big fender over the back wheel (in front of Bear's legs)
        f'<path d="M-186 -96 Q-184 -214 -70 -214 Q44 -214 46 -96" fill="none" stroke="{INK}" stroke-width="38" stroke-linecap="round"/>'
        f'<path d="M-186 -96 Q-184 -214 -70 -214 Q44 -214 46 -96" fill="none" stroke="{RED}" stroke-width="24" stroke-linecap="round"/>'
        f'<path d="M-150 -170 Q-120 -204 -70 -206" fill="none" stroke="#ffb3ad" stroke-width="7" stroke-linecap="round" opacity="0.8"/>')


piece('tractor-body', (-262, -280, 470, 210), body())
# The seat (behind Bear).
SEAT = (f'<path d="M-140 -262 Q-142 -170 -120 -150" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
        f'<path d="M-140 -262 Q-142 -170 -120 -150" fill="none" stroke="{TIRE_LIGHT}" stroke-width="26" stroke-linecap="round"/>'
        f'<rect x="-140" y="-168" width="110" height="26" rx="12" fill="{TIRE}" stroke="{INK}" stroke-width="7"/>')
piece('tractor-seat', (-166, -286, 150, 150), SEAT)


def wheel(r, tread=12):
    out = f'<circle cx="0" cy="0" r="{r}" fill="{TIRE}" stroke="{INK}" stroke-width="9"/>'
    out += ''.join(f'<rect x="{-9}" y="{-r - 4}" width="18" height="18" rx="4" fill="{TIRE}" stroke="{INK}" stroke-width="5" transform="rotate({i * 360 / tread})"/>' for i in range(tread))
    out += f'<circle cx="0" cy="0" r="{r - 6}" fill="{TIRE}"/><circle cx="0" cy="0" r="{r * 0.55}" fill="{HUB}" stroke="{INK}" stroke-width="8"/>'
    out += ''.join(f'<circle cx="{r * 0.36}" cy="0" r="{max(4, r * 0.07)}" fill="{INK}" transform="rotate({a})"/>' for a in (0, 72, 144, 216, 288))
    out += f'<circle cx="0" cy="0" r="{r * 0.16}" fill="{RED}" stroke="{INK}" stroke-width="5"/>'
    return out


piece('wheel-back', (-110, -110, 220, 220), wheel(95, 14))
piece('wheel-front', (-64, -64, 128, 128), wheel(52, 10))

# ---- what it pulls (each drawn around its own middle; its hitch arm reaches to the right) ------
# Plow: three curved blades cutting into the soil (bottom edge = the ground).
piece('plow', (-130, -130, 260, 140), (
    f'<path d="M-110 -100 L100 -100 L126 -70" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M-110 -100 L100 -100 L126 -70" fill="none" stroke="{RED}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} -100 L{x} -40 Q{x - 4} -6 {x - 40} 0 L{x - 20} -30 Q{x - 14} -50 {x - 14} -100 Z" fill="{GREY}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>' for x in (-60, 0, 60))
    + f'<path d="M-80 -112 L80 -112" stroke="#ffb3ad" stroke-width="5" stroke-linecap="round" opacity="0.8"/>'))
# Seeder: a green box of seeds on little wheels, seed tubes to the ground.
piece('seeder', (-130, -190, 260, 200), (
    f'<path d="M100 -70 L128 -60" stroke="{INK}" stroke-width="22" stroke-linecap="round"/><path d="M100 -70 L128 -60" stroke="{STEEL}" stroke-width="10" stroke-linecap="round"/>'
    + ''.join(f'<path d="M{x} -80 L{x} -8" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M{x} -80 L{x} -8" stroke="{GREY}" stroke-width="7" stroke-linecap="round"/>' for x in (-70, -20, 30))
    + f'<path d="M-110 -180 L110 -180 L92 -78 L-92 -78 Z" fill="{GREEN}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<path d="M-104 -150 L104 -150" stroke="{GREEN_DARK}" stroke-width="7"/>'
    + ''.join(f'<ellipse cx="{x}" cy="-166" rx="7" ry="4" fill="{WHEAT_DARK}"/>' for x in (-70, -40, -10, 20, 50, 80))
    + f'<circle cx="80" cy="-40" r="34" fill="{TIRE}" stroke="{INK}" stroke-width="7"/><circle cx="80" cy="-40" r="14" fill="{HUB}" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M-86 -130 Q-70 -160 -40 -166" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.5"/>'))
# Baler: a yellow machine that scoops up the cut wheat and rolls it into bales.
piece('baler', (-140, -210, 280, 220), (
    f'<path d="M110 -70 L138 -60" stroke="{INK}" stroke-width="22" stroke-linecap="round"/><path d="M110 -70 L138 -60" stroke="{STEEL}" stroke-width="10" stroke-linecap="round"/>'
    f'<path d="M30 -40 L120 -14 L120 -4 L20 -24 Z" fill="{GREY}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} -18 L{x - 6} -2" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>' for x in range(40, 120, 14))
    + f'<rect x="-120" y="-196" width="180" height="150" rx="26" fill="{YELLOW}" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="-104" y="-170" width="70" height="56" rx="10" fill="{WHEAT}" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M-104 -150 L-34 -150 M-104 -132 L-34 -132" stroke="{WHEAT_DARK}" stroke-width="5"/>'
    f'<circle cx="10" cy="-140" r="24" fill="{GREY}" stroke="{INK}" stroke-width="6"/><path d="M-6 -140 L26 -140 M10 -156 L10 -124" stroke="{STEEL}" stroke-width="6"/>'
    f'<circle cx="-40" cy="-38" r="36" fill="{TIRE}" stroke="{INK}" stroke-width="7"/><circle cx="-40" cy="-38" r="15" fill="{HUB}" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M-100 -180 L40 -180" stroke="#fff3c4" stroke-width="7" stroke-linecap="round" opacity="0.8"/>'))
# Hay trailer: a wooden flatbed (bales stack on the deck, top at y = -112), one wheel.
piece('trailer', (-180, -150, 360, 160), (
    f'<path d="M130 -84 L176 -64" stroke="{INK}" stroke-width="22" stroke-linecap="round"/><path d="M130 -84 L176 -64" stroke="{STEEL}" stroke-width="10" stroke-linecap="round"/>'
    f'<rect x="-166" y="-112" width="306" height="38" rx="10" fill="{WOOD}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M-160 -94 L134 -94" stroke="{WOOD_DARK}" stroke-width="5"/>'
    + ''.join(f'<path d="M{x} -112 L{x} -74" stroke="{WOOD_DARK}" stroke-width="5"/>' for x in (-90, -10, 70))
    + f'<rect x="-170" y="-146" width="18" height="74" rx="6" fill="{WOOD}" stroke="{INK}" stroke-width="7"/>'
    f'<rect x="126" y="-146" width="18" height="74" rx="6" fill="{WOOD}" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="-10" cy="-46" r="44" fill="{TIRE}" stroke="{INK}" stroke-width="8"/><circle cx="-10" cy="-46" r="20" fill="{HUB}" stroke="{INK}" stroke-width="6"/>'
    f'<circle cx="-10" cy="-46" r="6" fill="{RED}" stroke="{INK}" stroke-width="3"/>'))


# ---- the field, layer by layer (2700 x 320; the strip is FIELD_TOP..FIELD_BOTTOM) -------------
def strip(fill, extra='', top=FIELD_TOP):
    return (f'<rect x="-10" y="{top + 10}" width="{FIELD_W + 20}" height="{FIELD_BOTTOM - top}" fill="{INK}" opacity="0.15"/>'
            f'<rect x="-10" y="{top}" width="{FIELD_W + 20}" height="{FIELD_BOTTOM - top}" fill="{fill}" stroke="{INK}" stroke-width="8"/>' + extra)


ROWS = [FIELD_TOP + 26 + i * 34 for i in range(5)]

T('field-grass', svg(FIELD_W, FIELD_H, strip('#9be06a', (
    ''.join(f'<path d="M{x} {y} l-6 -16 M{x} {y} l0 -20 M{x} {y} l7 -16" stroke="{GREEN_DARK}" stroke-width="5" stroke-linecap="round"/>'
            for x, y in ((rnd.randint(0, FIELD_W), rnd.randint(FIELD_TOP + 30, FIELD_BOTTOM - 8)) for _ in range(120)))
    + ''.join(f'<circle cx="{rnd.randint(0, FIELD_W)}" cy="{rnd.randint(FIELD_TOP + 20, FIELD_BOTTOM - 14)}" r="6" fill="{c}" stroke="{INK}" stroke-width="3"/>'
              for c in ['#fff', '#ffd84d', '#ff8fb3'] * 14)))))
T('field-plowed', svg(FIELD_W, FIELD_H, strip(DIRT, (
    ''.join(f'<path d="M-10 {y} L{FIELD_W + 10} {y}" stroke="{DIRT_DARK}" stroke-width="14" stroke-linecap="round"/>'
            f'<path d="M-10 {y - 12} L{FIELD_W + 10} {y - 12}" stroke="{DIRT_LIGHT}" stroke-width="8" opacity="0.8"/>' for y in ROWS)
    + ''.join(f'<ellipse cx="{rnd.randint(0, FIELD_W)}" cy="{rnd.choice(ROWS) - 20}" rx="9" ry="6" fill="{DIRT_DARK}" opacity="0.6"/>' for _ in range(60))))))
# Seeds in: only little green sprouts along the rows (the rest is see-through, on top of the plowed field).
T('field-sown', svg(FIELD_W, FIELD_H, ''.join(
    f'<path d="M{x} {y} q-10 -14 -18 -10 M{x} {y} q10 -16 18 -12 M{x} {y} l0 -10" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    f'<path d="M{x} {y} q-10 -14 -18 -10 M{x} {y} q10 -16 18 -12 M{x} {y} l0 -10" fill="none" stroke="{GREEN}" stroke-width="5" stroke-linecap="round"/>'
    for y in ROWS for x in range(24 + (y // 7) % 30, FIELD_W, 70))))


# Tall wheat: golden stalks with heavy heads, packed tight (it reaches above the strip).
def wheat_stalk(x, base, h, lean):
    tx, ty = x + lean, base - h
    head = ''.join(f'<ellipse cx="{tx + (6 if i % 2 else -6)}" cy="{ty + i * 11}" rx="8" ry="11" fill="{WHEAT}" stroke="{INK}" stroke-width="3.5" '
                   f'transform="rotate({25 if i % 2 else -25} {tx + (6 if i % 2 else -6)} {ty + i * 11})"/>' for i in range(5))
    return (f'<path d="M{x} {base} Q{x + lean * 0.3} {base - h * 0.5} {tx} {ty + 10}" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M{x} {base} Q{x + lean * 0.3} {base - h * 0.5} {tx} {ty + 10}" fill="none" stroke="{WHEAT_DARK}" stroke-width="4" stroke-linecap="round"/>' + head)


stalks = ''.join(wheat_stalk(x + rnd.randint(-8, 8), FIELD_BOTTOM - 4 - (row * 30), 150 + rnd.randint(-15, 25) - row * 10, rnd.randint(-14, 14))
                 for row in (2, 1, 0) for x in range(10 + row * 18, FIELD_W, 36))
T('field-wheat', svg(FIELD_W, FIELD_H, strip('#e8c060', '', FIELD_TOP + 40) + stalks))
# Cut: short stubble on the soil (laid over the wheat as it's cut).
T('field-stubble', svg(FIELD_W, FIELD_H, strip('#c9a05a', ''.join(
    f'<path d="M{x} {y} l{rnd.randint(-5, 5)} -18" stroke="{WHEAT_DARK}" stroke-width="5" stroke-linecap="round"/>'
    for y in ROWS for x in range(rnd.randint(0, 20), FIELD_W, 26)))))


# ---- a whole tractor in one drawing (icons, stickers, tile) ------------------------------------
def tractor(x, y, s=1.0, bear=False):
    """The tractor with its ground at (x, y)."""
    b = (f'<circle cx="-82" cy="-238" r="36" fill="#b07a4f" stroke="{INK}" stroke-width="7"/>'
         f'<circle cx="-110" cy="-266" r="13" fill="#b07a4f" stroke="{INK}" stroke-width="6"/><circle cx="-54" cy="-266" r="13" fill="#b07a4f" stroke="{INK}" stroke-width="6"/>'
         f'<ellipse cx="-74" cy="-228" rx="15" ry="11" fill="#ecc59a"/><circle cx="-74" cy="-232" r="5" fill="{INK}"/>'
         f'<circle cx="-94" cy="-246" r="4.5" fill="{INK}"/><circle cx="-62" cy="-246" r="4.5" fill="{INK}"/>') if bear else ''
    return (f'<g transform="translate({x} {y}) scale({s})">{SEAT}{b}{body()}'
            f'<g transform="translate(-70 -95)">{wheel(95, 14)}</g><g transform="translate(130 -52)">{wheel(52, 10)}</g></g>')


def bale(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})"><rect x="8" y="12" width="304" height="150" rx="30" fill="{WHEAT}" stroke="{INK}" stroke-width="10"/>'
            + ''.join(f'<path d="M{xx} 40 q10 30 0 100" fill="none" stroke="{WHEAT_DARK}" stroke-width="6"/>' for xx in (50, 130, 190, 270))
            + f'<path d="M90 14 L90 160 M230 14 L230 160" stroke="#c0392b" stroke-width="12"/></g>')


# ---- step icons --------------------------------------------------------------------------
def icon(name, inner, bg='#fff6e8'):
    T(name, svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{inner}'))


icon('step-plow', f'<rect x="8" y="56" width="74" height="22" fill="{DIRT}"/><path d="M8 62 L82 62 M8 72 L82 72" stroke="{DIRT_DARK}" stroke-width="4"/>' + tractor(48, 66, 0.16))
icon('step-sow', f'<rect x="8" y="56" width="74" height="22" fill="{DIRT}"/>' + ''.join(
    f'<path d="M{x} 62 q-5 -7 -9 -5 M{x} 62 q5 -8 9 -6" fill="none" stroke="{LEAF}" stroke-width="4" stroke-linecap="round"/>' for x in (22, 45, 68))
    + f'<g transform="translate(45 46) scale(0.2)"><path d="M-110 -180 L110 -180 L92 -78 L-92 -78 Z" fill="{GREEN}" stroke="{INK}" stroke-width="12"/></g>')
icon('step-harvest', '<g transform="translate(8 4) scale(0.42)">' + ''.join(wheat_stalk(x, 186, 140, (x - 88) // 4) for x in (40, 72, 104, 136)) + '</g>')
icon('step-load', bale(17, 26, 0.18) + bale(30, 46, 0.18), '#fff6e8')
icon('step-deliver', tractor(52, 72, 0.17) + bale(10, 28, 0.1))


# ---- stickers ----------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(T, name, body, bg)


sticker('sticker-tractor', tractor(128, 176, 0.42, bear=True) + sparkle(190, 66, 14, YELLOW), '#e8f8ff')
sticker('sticker-hay', bale(48, 104, 0.45) + bale(72, 56, 0.33) + sparkle(56, 70, 12, YELLOW), '#fff6d8')
sticker('sticker-wheat', ''.join(wheat_stalk(x, 196, 130, (x - 120) // 3) for x in range(70, 180, 22)) + sparkle(186, 74, 14, '#ffffff'), '#e9f7ff')
sticker('sticker-field', f'<path d="M30 140 L210 140 L210 190 Q120 214 30 190 Z" fill="{DIRT}" stroke="{INK}" stroke-width="7"/>'
        + ''.join(f'<path d="M{x} 160 q-8 -12 -15 -8 M{x} 160 q8 -13 15 -10" fill="none" stroke="{LEAF}" stroke-width="6" stroke-linecap="round"/>' for x in (64, 104, 144, 184))
        + f'<circle cx="170" cy="76" r="28" fill="{YELLOW}" stroke="{INK}" stroke-width="7"/>' + sparkle(66, 84, 14, YELLOW), '#e8f8e0')

# ---- the hub tile (340 x 340) -------------------------------------------------------------
UI('tile-tractor', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="{SKY}" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 236 L320 236 L320 270 Q320 310 280 310 L60 310 Q20 310 20 270 Z" fill="{DIRT}"/>'
    f'<path d="M20 252 L320 252 M20 272 L320 272" stroke="{DIRT_DARK}" stroke-width="7" opacity="0.7"/>'
    f'<path d="M20 236 L320 236" stroke="{INK}" stroke-width="7"/>'
    + bale(26, 150, 0.26) + tractor(196, 262, 0.55) + sparkle(276, 64, 16, YELLOW))))

print('tractor art written to art/flat/tractor (+ ui/tile-tractor)')
