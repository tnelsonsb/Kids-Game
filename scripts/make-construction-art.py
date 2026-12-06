# Creates the CONSTRUCTION SITE pictures in art/flat/construction/ (group "construction"):
# the building lot background, the dirt mound (from big to dug out), the dirt pile,
# the excavator and the dump truck in pieces (so their arm and bed can move), Bear's
# hard hat, step icons, stickers, plus the Home tile (ui/world-construction) and the
# job tile (ui/tile-bear-house).
#
# Moving vehicles are drawn in pieces. Where each piece sits (and where the joints are)
# is written to src/core/construction/rigs.ts, so the game puts them back together.
# Run from the project folder:
#   python scripts/make-construction-art.py      (then `npm run draw-art`)
import json

from artlib import FACE, INK, read, recolor, sparkle, star_path, svg, to, writer
from artlib import sticker as _sticker

C = writer('art/flat/construction')
UI = writer('art/flat/ui')

YELLOW = '#ffc93d'
YELLOW_DARK = '#e8a92a'
ORANGE = '#ff9a3d'
DIRT = '#b9773f'
DIRT_DARK = '#7d4b24'
DIRT_LIGHT = '#d9a066'
STEEL = '#5a6472'
GREY = '#d9dee5'
TIRE = '#3b3b44'
SKY = '#bfe9ff'
BEAR = '#b07a4f'
BEAR_LIGHT = '#ecc59a'

RIGS = {}


def piece(name, bbox, body):
    """Saves a drawing cropped to bbox (x, y, w, h) of its drawing coordinates, at 1:1
    size. Returns the middle of that box (in the same drawing coordinates)."""
    x, y, w, h = bbox
    C(name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}">{body}</svg>')
    return (x + w / 2, y + h / 2)


def rel(p, o):
    return {'x': round(p[0] - o[0]), 'y': round(p[1] - o[1])}


def origin(bbox, at=(0, 0)):
    """Where the point `at` is inside the picture, as 0..1 (for setOrigin)."""
    x, y, w, h = bbox
    return {'x': round((at[0] - x) / w, 4), 'y': round((at[1] - y) / h, 4)}


def pebbles(pts, color=DIRT_DARK):
    return ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.7:.1f}" fill="{color}" opacity="0.55"/>' for x, y, r in pts)


# ---- the building lot (background, 2000 x 1400; the stage is the middle 1600 x 1200) ----
def bg_site():
    fence = ''.join(
        f'<rect x="{x}" y="702" width="66" height="112" rx="6" fill="{"#e9b97a" if i % 2 else "#dca66a"}" stroke="{INK}" stroke-width="6"/>'
        for i, x in enumerate(range(-20, 2020, 72)))
    cones = ''.join(
        f'<g transform="translate({x} 850)"><path d="M-30 30 L-10 -52 L10 -52 L30 30 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<path d="M-20 -10 L20 -10 L24 6 L-24 6 Z" fill="#fff"/><rect x="-42" y="26" width="84" height="14" rx="5" fill="{ORANGE}" stroke="{INK}" stroke-width="6"/></g>'
        for x in (150, 1860))
    tracks = ''.join(f'<path d="M{x} 1400 Q{x + 120} 1100 {x + 320} 960" fill="none" stroke="#d6ad72" stroke-width="40" stroke-dasharray="18 16" opacity="0.55"/>'
                     for x in (380, 1240))
    return svg(2000, 1400, (
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#dff5ff"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>'
        f'<circle cx="1400" cy="230" r="90" fill="#ffe066" stroke="{INK}" stroke-width="7"/>'
        + ''.join(f'<g transform="translate({x} {y}) scale({s})"><path d="M-90 30 Q-100 -20 -50 -24 Q-36 -70 10 -60 Q50 -80 74 -36 Q120 -30 110 30 Z" fill="#fff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/></g>'
                  for x, y, s in ((420, 230, 1.1), (1150, 170, 0.9), (760, 380, 0.7)))
        + f'<path d="M0 720 Q240 560 520 680 Q760 580 1000 690 Q1300 560 1560 680 Q1800 600 2000 700 L2000 820 L0 820 Z" fill="#9fdc7c" stroke="{INK}" stroke-width="7"/>'
        + fence
        + f'<rect x="0" y="790" width="2000" height="610" fill="#ecc890"/>'
        f'<path d="M0 790 L2000 790" stroke="{INK}" stroke-width="8"/>'
        + tracks + cones
        + pebbles([(300, 1200, 10), (520, 1050, 8), (980, 1290, 12), (1500, 1120, 9), (1750, 1260, 11), (700, 1330, 9), (1320, 1010, 7)], '#c89a5e')))


C('bg-site', bg_site())

# ---- the FINISHED lot (same size): after painting the dirt turns into a garden with
#      grass, a white picket fence and flowers (the job swaps to it, see the recipes) ----
def bg_done():
    pickets = ''.join(
        f'<path d="M{x} 812 L{x} 722 L{x + 17} 700 L{x + 34} 722 L{x + 34} 812 Z" fill="#fffaf0" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        for x in range(-20, 2020, 56))
    rails = ''.join(f'<rect x="-10" y="{y}" width="2020" height="16" rx="6" fill="#fffaf0" stroke="{INK}" stroke-width="5"/>' for y in (738, 782))
    stripes = ''.join(f'<path d="M{x} 1400 L{x + 150} 800 L{x + 290} 800 L{x + 160} 1400 Z" fill="#a6e07e" opacity="0.45"/>' for x in range(-200, 2100, 300))
    def flower(x, y, c, r=13):
        petals = ''.join(f'<circle cx="{x + r * dx:.1f}" cy="{y + r * dy:.1f}" r="{r}" fill="{c}" stroke="{INK}" stroke-width="4"/>'
                           for dx, dy in ((0, -1), (0.95, -0.31), (0.59, 0.81), (-0.59, 0.81), (-0.95, -0.31)))
        return (f'<path d="M{x} {y + 8} L{x} {y + 46}" stroke="#4f9a3c" stroke-width="7" stroke-linecap="round"/>'
                + petals + f'<circle cx="{x}" cy="{y}" r="{r * 0.7:.1f}" fill="#ffd23f" stroke="{INK}" stroke-width="4"/>')
    flowers = ''.join(flower(x, y, c) for x, y, c in (
        (90, 840, "#ff7aa8"), (170, 860, "#fff"), (250, 835, "#b48cff"), (1750, 840, "#ff7aa8"), (1840, 862, "#ffb43d"), (1925, 836, "#fff"),
        (140, 1250, "#ff8f6b"), (1860, 1230, "#b48cff"), (340, 1330, "#ffd23f"), (1640, 1330, "#ff7aa8")))
    bushes = ''.join(
        f'<path d="M{x - 90} 812 Q{x - 100} 740 {x - 40} 742 Q{x - 20} 690 {x + 30} 712 Q{x + 90} 700 {x + 96} 760 Q{x + 110} 800 {x + 90} 812 Z" fill="#6cc24a" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        for x in (-40, 2040))
    tufts = ''.join(f'<path d="M{x - 14} {y} Q{x - 10} {y - 22} {x - 4} {y - 4} Q{x} {y - 30} {x + 5} {y - 4} Q{x + 12} {y - 22} {x + 14} {y}" fill="none" stroke="#4f9a3c" stroke-width="5" stroke-linecap="round"/>'
                    for x, y in ((300, 1200), (520, 1050), (980, 1290), (1500, 1120), (1750, 1260), (700, 1330), (1320, 1010), (420, 920), (1580, 930)))
    return svg(2000, 1400, (
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#dff5ff"/></linearGradient></defs>'
        '<rect width="2000" height="1400" fill="url(#sky)"/>'
        f'<circle cx="1400" cy="230" r="90" fill="#ffe066" stroke="{INK}" stroke-width="7"/>'
        + ''.join(f'<g transform="translate({x} {y}) scale({s})"><path d="M-90 30 Q-100 -20 -50 -24 Q-36 -70 10 -60 Q50 -80 74 -36 Q120 -30 110 30 Z" fill="#fff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/></g>'
                  for x, y, s in ((420, 230, 1.1), (1150, 170, 0.9), (760, 380, 0.7)))
        + f'<path d="M0 720 Q240 560 520 680 Q760 580 1000 690 Q1300 560 1560 680 Q1800 600 2000 700 L2000 820 L0 820 Z" fill="#9fdc7c" stroke="{INK}" stroke-width="7"/>'
        + bushes + rails + pickets
        + f'<rect x="0" y="806" width="2000" height="594" fill="#8fd16a"/>'
        + stripes
        + f'<path d="M0 806 L2000 806" stroke="{INK}" stroke-width="8"/>'
        + tufts + flowers))


C('bg-site-done', bg_done())

# ---- the plot: a dirt mound that gets dug out, ending as a pit (600 x 340, ground at y 300) ----
PLOT_W, PLOT_H, PLOT_BASE = 600, 340, 300


def plot(body):
    return svg(PLOT_W, PLOT_H, f'<ellipse cx="300" cy="{PLOT_BASE}" rx="285" ry="24" fill="{INK}" opacity="0.15"/>{body}')


def mound(path, lumps):
    return plot(f'<path d="{path}" fill="{DIRT}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
                + pebbles(lumps)
                + '<path d="M150 200 Q220 140 300 130" fill="none" stroke="#e2ad74" stroke-width="16" stroke-linecap="round" opacity="0.7"/>')


C('mound-1', mound('M30 300 Q50 190 150 120 Q300 20 450 120 Q550 190 570 300 Z', [(200, 220, 14), (330, 160, 12), (420, 240, 16), (280, 270, 10), (480, 280, 9)]))
C('mound-2', mound('M50 300 Q80 220 180 180 Q300 130 420 180 Q520 220 550 300 Z', [(220, 250, 13), (350, 210, 11), (440, 270, 12), (150, 280, 9)]))
C('mound-3', plot(f'<path d="M60 300 Q120 245 220 232 Q300 222 380 232 Q480 245 540 300 Z" fill="{DIRT}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
                  + pebbles([(240, 275, 11), (360, 262, 9), (450, 285, 8)])))
# The pit (the hole for the house), with its rim of loose dirt and two corner stakes.
C('pit', plot(f'<ellipse cx="300" cy="288" rx="272" ry="58" fill="{DIRT}" stroke="{INK}" stroke-width="8"/>'
              f'<ellipse cx="300" cy="292" rx="232" ry="40" fill="{DIRT_DARK}" stroke="{INK}" stroke-width="7"/>'
              f'<path d="M90 296 Q300 250 510 296" fill="none" stroke="#5f3619" stroke-width="12" opacity="0.6"/>'
              + ''.join(f'<rect x="{x}" y="226" width="14" height="70" rx="4" fill="{DIRT_LIGHT}" stroke="{INK}" stroke-width="5"/>'
                        f'<path d="M{x - 4} 232 L{x + 18} 232" stroke="{ORANGE}" stroke-width="10" stroke-linecap="round"/>' for x in (30, 556))))

# The dirt pile beside the pit grows while digging (300 x 200, ground at y 185).
def pile(path, lumps):
    return svg(300, 200, f'<ellipse cx="150" cy="185" rx="140" ry="12" fill="{INK}" opacity="0.15"/>'
                         f'<path d="{path}" fill="{DIRT}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>' + pebbles(lumps))


C('pile-1', pile('M70 185 Q100 140 150 136 Q200 140 230 185 Z', [(140, 165, 8), (185, 172, 7)]))
C('pile-2', pile('M40 185 Q70 110 150 96 Q230 110 260 185 Z', [(120, 150, 10), (190, 160, 9), (150, 120, 7)]))
C('pile-3', pile('M16 185 Q40 80 150 50 Q260 80 284 185 Z', [(110, 140, 11), (200, 130, 10), (150, 90, 8), (80, 170, 8), (230, 172, 7)]))
C('clod', svg(70, 56, f'<path d="M10 40 Q4 18 24 12 Q38 2 52 12 Q68 20 60 40 Q50 52 30 50 Q14 50 10 40 Z" fill="{DIRT}" stroke="{INK}" stroke-width="6"/>'))

# ---- the excavator (facing right). Drawn in stage-sized units; (0, 0) = ground under its middle ----
EX = (245, 880)  # where its drawing's "spot" is (we only use positions relative to it)
EX_WINDOW = 'M135 600 L135 515 L228 515 L240 600 Z'
EX_WINDOW_HOLE = 'M135 600 L240 600 L228 515 L135 515 Z'
EX_PIVOT = (392, 646)
ex = {}
ex['interior'] = piece('exc-interior', (126, 506, 124, 104), f'<path d="M130 604 L130 510 L232 510 L246 604 Z" fill="#6b7a8c"/>')
ex['body'] = piece('exc-body', (50, 470, 410, 420), (
    # Tracks with their wheels.
    f'<rect x="60" y="790" width="370" height="90" rx="45" fill="{TIRE}" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="72" y="800" width="346" height="70" rx="35" fill="none" stroke="#565663" stroke-width="6" stroke-dasharray="14 10"/>'
    + ''.join(f'<circle cx="{x}" cy="835" r="24" fill="{GREY}" stroke="{INK}" stroke-width="6"/><circle cx="{x}" cy="835" r="7" fill="{INK}"/>' for x in (108, 186, 264, 342))
    + f'<circle cx="396" cy="835" r="30" fill="{GREY}" stroke="{INK}" stroke-width="6"/><circle cx="396" cy="835" r="9" fill="{INK}"/>'
    f'<rect x="96" y="764" width="320" height="32" rx="10" fill="{STEEL}" stroke="{INK}" stroke-width="7"/>'
    # Counterweight at the back, the turret, a hazard stripe and the exhaust pipe.
    f'<rect x="64" y="650" width="70" height="116" rx="22" fill="{YELLOW_DARK}" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="100" y="636" width="322" height="134" rx="24" fill="{YELLOW}" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="270" y="716" width="140" height="28" fill="{TIRE}"/>'
    + ''.join(f'<path d="M{x} 716 L{x + 16} 716 L{x + 2} 744 L{x - 14} 744 Z" fill="{YELLOW}"/>' for x in range(284, 410, 30))
    + f'<rect x="270" y="716" width="140" height="28" fill="none" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="296" y="574" width="20" height="66" rx="6" fill="{STEEL}" stroke="{INK}" stroke-width="6"/>'
    # The cab: its window is a HOLE (drawn backwards), so Bear shows through it.
    f'<path d="M110 770 L110 524 Q110 490 144 490 L218 490 Q250 490 256 524 L268 640 L268 770 Z {EX_WINDOW_HOLE}" fill="{YELLOW}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<rect x="150" y="660" width="60" height="12" rx="6" fill="{INK}"/>'
    # Where the arm is fixed on.
    f'<circle cx="{EX_PIVOT[0]}" cy="{EX_PIVOT[1]}" r="34" fill="{YELLOW_DARK}" stroke="{INK}" stroke-width="8"/>'
))
ex['glass'] = piece('exc-glass', (130, 510, 116, 96), f'<path d="{EX_WINDOW}" fill="{SKY}" opacity="0.28"/><path d="M150 590 L172 528" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.7"/>')

# The arm: the boom (pivot at 0,0; elbow at BOOM,0), the stick (elbow at 0,0; bucket pin at STICK,0)
# and the bucket (hanging from its pin at 0,0; its scoop opens up and to the left).
BOOM, STICK = 470, 400
pin = lambda x, y: f'<circle cx="{x}" cy="{y}" r="15" fill="{GREY}" stroke="{INK}" stroke-width="6"/><circle cx="{x}" cy="{y}" r="5" fill="{INK}"/>'
boom_box = (-52, -84, BOOM + 104, 136)
piece('exc-boom', boom_box, (
    f'<path d="M60 32 L250 -10" stroke="{INK}" stroke-width="22" stroke-linecap="round"/><path d="M60 32 L250 -10" stroke="{GREY}" stroke-width="12" stroke-linecap="round"/>'
    f'<path d="M60 32 L150 12" stroke="{INK}" stroke-width="30" stroke-linecap="round"/><path d="M60 32 L150 12" stroke="{STEEL}" stroke-width="20" stroke-linecap="round"/>'
    f'<path d="M-34 -24 Q230 -100 {BOOM + 6} -26 Q{BOOM + 34} 0 {BOOM + 6} 26 Q230 -34 -34 26 Q-52 0 -34 -24 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<path d="M40 -22 Q200 -70 360 -46" fill="none" stroke="#fff3c4" stroke-width="10" stroke-linecap="round" opacity="0.7"/>'
    + pin(0, 0) + pin(BOOM, 0)))
stick_box = (-46, -40, STICK + 92, 80)
piece('exc-stick', stick_box, (
    f'<path d="M-26 -24 L{STICK} -16 Q{STICK + 26} 0 {STICK} 16 L-26 24 Q-46 0 -26 -24 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<path d="M20 -12 L{STICK - 40} -8" stroke="#fff3c4" stroke-width="8" stroke-linecap="round" opacity="0.7"/>'
    + pin(0, 0) + pin(STICK, 0)))
bucket_box = (-96, -32, 196, 196)
BUCKET = f'M-12 -16 L40 -16 Q92 20 80 84 Q68 132 12 132 L-66 132 Q-82 118 -64 104 Q-10 96 6 58 Q14 26 -12 16 Z'
piece('exc-bucket', bucket_box, (
    f'<path d="{BUCKET}" fill="{YELLOW}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} 130 L{x + 8} 154 L{x + 18} 130 Z" fill="{GREY}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>' for x in (-70, -48, -26))
    + '<path d="M50 20 Q72 60 60 100" fill="none" stroke="#fff3c4" stroke-width="9" stroke-linecap="round" opacity="0.7"/>'
    + pin(0, 0)))
piece('exc-bucket-dirt', bucket_box, (
    f'<path d="M-64 106 Q-58 50 -10 40 Q30 34 30 70 Q22 104 -14 116 Z" fill="{DIRT}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    + pebbles([(-34, 80, 8), (0, 64, 7)])))
RIGS['EXCAVATOR'] = {
    'body': rel(ex['body'], EX), 'interior': rel(ex['interior'], EX), 'glass': rel(ex['glass'], EX),
    'pivot': rel(EX_PIVOT, EX), 'boom': BOOM, 'stick': STICK,
    'boomOrigin': origin(boom_box), 'stickOrigin': origin(stick_box), 'bucketOrigin': origin(bucket_box),
    # The bucket's middle (where dirt sits), from its pin.
    'scoop': {'x': -20, 'y': 80},
    'driver': rel((186, 578), EX),
}

# ---- the dump truck (facing right). (0, 0) = its middle ----------------------------------
TR_WINDOW = 'M132 -20 L132 -88 L205 -88 L228 -20 Z'
TR_WINDOW_HOLE = 'M132 -20 L228 -20 L205 -88 L132 -88 Z'
WHEEL_R = 62
tr = {}
tr['interior'] = piece('truck-interior', (124, -96, 112, 84), '<path d="M128 -16 L128 -92 L208 -92 L232 -16 Z" fill="#6b7a8c"/>')
tr['body'] = piece('truck-body', (-296, -122, 590, 214), (
    f'<rect x="-286" y="28" width="548" height="44" rx="14" fill="{STEEL}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M-236 74 Q-150 -6 -64 74" fill="{YELLOW_DARK}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M94 74 Q180 -6 266 74" fill="{YELLOW_DARK}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M108 74 L108 -66 Q108 -112 156 -112 L198 -112 Q230 -112 242 -80 L266 0 L266 74 Z {TR_WINDOW_HOLE}" fill="{YELLOW}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<rect x="250" y="22" width="34" height="40" rx="10" fill="{GREY}" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="254" cy="6" r="11" fill="#fff3a0" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="146" y="6" width="44" height="10" rx="5" fill="{INK}"/>'))
tr['glass'] = piece('truck-glass', (128, -92, 104, 76), f'<path d="{TR_WINDOW}" fill="{SKY}" opacity="0.28"/><path d="M148 -30 L166 -78" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.7"/>')
C('wheel', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -70 140 140" width="140" height="140">'
           f'<circle cx="0" cy="0" r="{WHEEL_R}" fill="{TIRE}" stroke="{INK}" stroke-width="9"/>'
           + ''.join(f'<rect x="-9" y="{-WHEEL_R - 3}" width="18" height="14" rx="4" fill="{TIRE}" stroke="{INK}" stroke-width="5" transform="rotate({a})"/>' for a in range(0, 360, 30))
           + f'<circle cx="0" cy="0" r="30" fill="{YELLOW}" stroke="{INK}" stroke-width="7"/><circle cx="0" cy="0" r="10" fill="{INK}"/></svg>')
# The bed tips up around its hinge at the back (0, 0); it reaches forward (right) and up.
BED_W, BED_H = 372, 150
bed_box = (-30, -166, BED_W + 50, 184)
piece('truck-bed', bed_box, (
    f'<path d="M-8 0 L-22 -{BED_H} L{BED_W} -{BED_H} L{BED_W - 8} 0 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} -{BED_H - 14} L{x} -14" stroke="#e5792a" stroke-width="12" stroke-linecap="round"/>' for x in (60, 150, 240, 320))
    + f'<path d="M-22 -{BED_H} L{BED_W} -{BED_H}" stroke="{INK}" stroke-width="12"/>'
    f'<circle cx="0" cy="-6" r="13" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'))
# Dirt in the bed (behind it, poking out over the top) from a little to full.
dirt_box = (-24, -290, BED_W + 40, 160)
fills = {
    'bed-dirt-1': f'M-12 -136 Q80 -182 180 -178 Q290 -174 {BED_W} -136 Z',
    'bed-dirt-2': f'M-14 -136 Q40 -214 170 -222 Q300 -214 {BED_W + 4} -136 Z',
    'bed-dirt-3': f'M-16 -136 Q10 -250 110 -262 Q170 -286 240 -262 Q340 -250 {BED_W + 6} -136 Z',
}
for name, path in fills.items():
    piece(name, dirt_box, f'<path d="{path}" fill="{DIRT}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>' + pebbles([(90, -170, 9), (220, -175, 8), (160, -150, 7)]))
RIGS['DUMP_TRUCK'] = {
    'body': rel(tr['body'], (0, 0)), 'interior': rel(tr['interior'], (0, 0)), 'glass': rel(tr['glass'], (0, 0)),
    'wheels': [{'x': -150, 'y': 86}, {'x': 180, 'y': 86}], 'wheelRadius': WHEEL_R,
    'hinge': {'x': -272, 'y': 26}, 'bedOrigin': origin(bed_box), 'dirtAt': rel(((dirt_box[0] + dirt_box[2] / 2), (dirt_box[1] + dirt_box[3] / 2)), (0, 0)),
    # The middle of the bed's opening (where scoops are dropped), from the hinge.
    'bedTop': {'x': 180, 'y': -170},
    'groundOffset': 86 + WHEEL_R,
    'driver': {'x': 178, 'y': -38},
}

# ---- the cement mixer (facing right, same size as the dump truck; (0, 0) = its middle) ------
# It uses the dump truck's cab window pieces (truck-interior, truck-glass) and wheels.
CAB_BLUE = '#5bb8f5'
CEMENT = '#b8bec6'
CEMENT_DARK = '#8f969f'
MX_WHEELS = (-200, -66, 180)
mx = {}
mx['body'] = piece('mixer-body', (-310, -122, 604, 214), (
    f'<rect x="-300" y="28" width="562" height="44" rx="14" fill="{STEEL}" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M-280 74 Q-133 -10 14 74" fill="{CAB_BLUE}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M94 74 Q180 -6 266 74" fill="{CAB_BLUE}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    # The drum's two stands.
    f'<path d="M40 30 L58 -40 L92 -40 L104 30 Z" fill="{STEEL}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M-250 30 L-240 -60 L-206 -60 L-200 30 Z" fill="{STEEL}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M108 74 L108 -66 Q108 -112 156 -112 L198 -112 Q230 -112 242 -80 L266 0 L266 74 Z {TR_WINDOW_HOLE}" fill="{CAB_BLUE}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<rect x="250" y="22" width="34" height="40" rx="10" fill="{GREY}" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="254" cy="6" r="11" fill="#fff3a0" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="146" y="6" width="44" height="10" rx="5" fill="{INK}"/>'))
# The drum, tilted up at the back. Four pictures with the stripes a quarter further round
# each time: shown one after another, the drum looks like it's turning.
DRUM_C, DRUM_RX, DRUM_RY, DRUM_TILT = (-92, -64), 200, 96, 10
drum_box = (DRUM_C[0] - 216, DRUM_C[1] - 136, 432, 272)


def drum(phase):
    def edge(x, sign):
        return sign * DRUM_RY * max(0.0, 1 - (x / DRUM_RX) ** 2) ** 0.5
    period, lean, half = 96, 34, 18
    bands = ''
    for k in range(-4, 5):
        x0 = k * period + phase
        xt, xb = x0 + lean, x0 - lean
        if max(abs(xt), abs(xb)) + half > DRUM_RX - 14:
            continue
        pts = [(xt - half, edge(xt - half, -1)), (xt + half, edge(xt + half, -1)), (xb + half, edge(xb + half, 1)), (xb - half, edge(xb - half, 1))]
        bands += '<path d="M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + f' Z" fill="{ORANGE}"/>'
    return (f'<g transform="translate({DRUM_C[0]} {DRUM_C[1]}) rotate({DRUM_TILT})">'
            f'<ellipse cx="0" cy="0" rx="{DRUM_RX}" ry="{DRUM_RY}" fill="#f6f1e6"/>{bands}'
            f'<path d="M-150 -58 Q0 -96 150 -58" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>'
            f'<ellipse cx="0" cy="0" rx="{DRUM_RX}" ry="{DRUM_RY}" fill="none" stroke="{INK}" stroke-width="9"/>'
            f'<ellipse cx="{-DRUM_RX + 8}" cy="0" rx="14" ry="44" fill="{CEMENT_DARK}" stroke="{INK}" stroke-width="6"/></g>')


for f in range(4):
    mx['drum'] = piece(f'drum-{f + 1}', drum_box, drum(f * 96 / 4))
# The chute hangs from the back of the drum and swings to point where the cement goes.
# Drawn pointing right from its pivot (0, 0); the game turns it.
CHUTE_LEN = 205
chute_box = (-30, -34, CHUTE_LEN + 50, 68)
piece('chute', chute_box, (
    f'<path d="M-14 -22 L{CHUTE_LEN} -16 Q{CHUTE_LEN + 22} 0 {CHUTE_LEN} 16 L-14 22 Q-28 0 -14 -22 Z" fill="{GREY}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M10 -6 L{CHUTE_LEN - 6} -4" stroke="{CEMENT_DARK}" stroke-width="10" stroke-linecap="round"/>'
    + pin(0, 0)))
MX_PIVOT = (-292, -82)
RIGS['MIXER'] = {
    'body': rel(mx['body'], (0, 0)), 'interior': rel(tr['interior'], (0, 0)), 'glass': rel(tr['glass'], (0, 0)),
    'drum': rel(mx['drum'], (0, 0)),
    'wheels': [{'x': x, 'y': 86} for x in MX_WHEELS], 'wheelRadius': WHEEL_R,
    'chutePivot': rel(MX_PIVOT, (0, 0)), 'chuteLength': CHUTE_LEN, 'chuteOrigin': origin(chute_box),
    'driver': {'x': 178, 'y': -38},
}

# The big button that lifts the dump truck's bed (hold it down).
C('lift-button', svg(230, 220, (
    f'<rect x="22" y="118" width="186" height="92" rx="18" fill="{STEEL}" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="34" y="168" width="162" height="28" fill="{TIRE}"/>'
    + ''.join(f'<path d="M{x} 168 L{x + 18} 168 L{x + 2} 196 L{x - 16} 196 Z" fill="{YELLOW}"/>' for x in range(44, 200, 34))
    + f'<rect x="34" y="168" width="162" height="28" fill="none" stroke="{INK}" stroke-width="6"/>'
    f'<path d="M40 128 Q40 34 115 30 Q190 34 190 128 Z" fill="#5cd65c" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    '<path d="M74 92 Q78 60 110 50" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.6"/>')))

# Cement in the pit, from a first puddle to the smooth floor of the house.
def pit_with(inside):
    return plot(f'<ellipse cx="300" cy="288" rx="272" ry="58" fill="{DIRT}" stroke="{INK}" stroke-width="8"/>'
                f'<ellipse cx="300" cy="292" rx="232" ry="40" fill="{DIRT_DARK}" stroke="{INK}" stroke-width="7"/>' + inside
                + ''.join(f'<rect x="{x}" y="226" width="14" height="70" rx="4" fill="{DIRT_LIGHT}" stroke="{INK}" stroke-width="5"/>'
                          f'<path d="M{x - 4} 232 L{x + 18} 232" stroke="{ORANGE}" stroke-width="10" stroke-linecap="round"/>' for x in (30, 556)))


C('pour-1', pit_with(f'<path d="M190 296 Q210 276 280 278 Q360 272 400 290 Q380 310 300 312 Q210 312 190 296 Z" fill="{CEMENT}" stroke="{INK}" stroke-width="6"/>'))
C('pour-2', pit_with(f'<path d="M104 294 Q130 262 260 262 Q420 258 492 288 Q470 324 300 328 Q130 326 104 294 Z" fill="{CEMENT}" stroke="{INK}" stroke-width="6"/>'
                     '<path d="M200 282 Q260 270 330 274" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.5"/>'))
C('foundation', pit_with(f'<ellipse cx="300" cy="290" rx="238" ry="44" fill="{CEMENT}" stroke="{INK}" stroke-width="7"/>'
                         '<path d="M150 280 Q250 258 380 266" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.6"/>'
                         '<path d="M420 300 Q450 294 470 286" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.45"/>'))
C('cement-blob', svg(110, 60, f'<path d="M10 34 Q14 14 40 16 Q56 4 74 14 Q100 12 100 34 Q96 52 64 50 Q40 56 22 50 Q6 46 10 34 Z" fill="{CEMENT}" stroke="{INK}" stroke-width="6"/>'
                              '<path d="M30 26 Q44 20 58 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/>'))

# ---- the tower crane (drawn so (0, 0) = the foot of its tower on the ground) ----------------
CR_JIB_Y = -690          # the top of the jib (the long arm)
CR_JIB_H = 40
CR_JIB_FROM, CR_JIB_TO = -280, 1360
cr = {}


def lattice(x0, y0, x1, y1, n, vertical):
    """Two rails with zigzag bracing between them (a crane's see-through steel)."""
    out = ''
    if vertical:
        step = (y1 - y0) / n
        out += ''.join(f'<path d="M{x0} {y0 + i * step:.0f} L{x1} {y0 + (i + 1) * step:.0f}" stroke="{YELLOW_DARK}" stroke-width="7"/>' for i in range(n))
        out += f'<path d="M{x0} {y0} L{x0} {y1} M{x1} {y0} L{x1} {y1}" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
        out += f'<path d="M{x0} {y0} L{x0} {y1} M{x1} {y0} L{x1} {y1}" stroke="{YELLOW}" stroke-width="9" stroke-linecap="round"/>'
    else:
        step = (x1 - x0) / n
        out += ''.join(f'<path d="M{x0 + i * step:.0f} {y1 if i % 2 else y0} L{x0 + (i + 1) * step:.0f} {y0 if i % 2 else y1}" stroke="{YELLOW_DARK}" stroke-width="7"/>' for i in range(n))
        out += f'<path d="M{x0} {y0} L{x1} {y0} M{x0} {y1} L{x1} {y1}" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
        out += f'<path d="M{x0} {y0} L{x1} {y0} M{x0} {y1} L{x1} {y1}" stroke="{YELLOW}" stroke-width="9" stroke-linecap="round"/>'
    return out


cr['tower'] = piece('crane-tower', (-90, -660, 180, 670), (
    lattice(-30, -650, 30, -40, 12, True)
    + f'<rect x="-76" y="-46" width="152" height="50" rx="10" fill="{GREY}" stroke="{INK}" stroke-width="8"/>'))
cr['jib'] = piece('crane-jib', (CR_JIB_FROM - 20, -810, CR_JIB_TO - CR_JIB_FROM + 40, 240), (
    # The peak on top of the tower and the two tie lines holding the arms.
    f'<path d="M0 -790 L{CR_JIB_FROM + 30} {CR_JIB_Y} M0 -790 L{CR_JIB_TO - 60} {CR_JIB_Y}" stroke="{INK}" stroke-width="6"/>'
    + lattice(-22, -790, 22, CR_JIB_Y, 3, True)
    + lattice(CR_JIB_FROM, CR_JIB_Y, CR_JIB_TO, CR_JIB_Y + CR_JIB_H, 34, False)
    # The counterweight at the back.
    + f'<rect x="{CR_JIB_FROM + 4}" y="{CR_JIB_Y + 30}" width="110" height="70" rx="8" fill="{GREY}" stroke="{INK}" stroke-width="8"/>'
    + f'<path d="M{CR_JIB_FROM + 20} {CR_JIB_Y + 66} L{CR_JIB_FROM + 98} {CR_JIB_Y + 66}" stroke="#aab3bf" stroke-width="6"/>'))
CR_WINDOW = 'M70 -628 L150 -628 L150 -572 L70 -572 Z'
CR_WINDOW_HOLE = 'M70 -628 L70 -572 L150 -572 L150 -628 Z'
cr['interior'] = piece('crane-interior', (64, -634, 92, 68), f'<rect x="66" y="-632" width="88" height="64" fill="#6b7a8c"/>')
cr['cab'] = piece('crane-cab', (24, -656, 152, 130), (
    f'<path d="M34 -646 L162 -646 Q170 -646 170 -636 L170 -540 L34 -540 Z {CR_WINDOW_HOLE}" fill="{YELLOW}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<rect x="80" y="-560" width="60" height="10" rx="5" fill="{INK}"/>'))
cr['glass'] = piece('crane-glass', (66, -632, 88, 64), f'<path d="{CR_WINDOW}" fill="{SKY}" opacity="0.28"/><path d="M84 -580 L98 -620" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.7"/>')
C('trolley', svg(100, 50, f'<rect x="8" y="6" width="84" height="30" rx="8" fill="{STEEL}" stroke="{INK}" stroke-width="7"/>'
                          + ''.join(f'<circle cx="{x}" cy="38" r="9" fill="{GREY}" stroke="{INK}" stroke-width="5"/>' for x in (28, 72))))
C('hook', svg(80, 100, (
    f'<rect x="14" y="6" width="52" height="40" rx="10" fill="{YELLOW}" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M14 26 L66 26" stroke="{TIRE}" stroke-width="8" opacity="0.5"/>'
    f'<path d="M40 46 L40 64 Q40 92 60 86 Q72 80 66 68" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
    f'<path d="M40 46 L40 64 Q40 92 60 86 Q72 80 66 68" fill="none" stroke="{GREY}" stroke-width="7" stroke-linecap="round"/>')))
RIGS['CRANE'] = {
    'tower': rel(cr['tower'], (0, 0)), 'jib': rel(cr['jib'], (0, 0)), 'cab': rel(cr['cab'], (0, 0)),
    'interior': rel(cr['interior'], (0, 0)), 'glass': rel(cr['glass'], (0, 0)),
    # The trolley runs along the bottom of the jib, between these (from the tower).
    'trolleyY': CR_JIB_Y + CR_JIB_H + 22, 'trolleyFrom': 200, 'trolleyTo': CR_JIB_TO - 70,
    'driver': {'x': 110, 'y': -578},
}

# ---- the house blocks (the crane lifts them on); walls are white so paint can tint them -----
HOUSE_W, WALL_H = 440, 320
WIN = 104  # the square window hole in each wall


def brick_rows(w, h):
    rows = ''.join(f'<path d="M6 {y} L{w - 6} {y}" stroke="#d9d9d9" stroke-width="5"/>' for y in range(40, h, 40))
    joints = ''.join(f'<path d="M{x + (20 if (y // 40) % 2 else 0)} {y} L{x + (20 if (y // 40) % 2 else 0)} {y + 40}" stroke="#d9d9d9" stroke-width="5"/>'
                     for y in range(0, h, 40) for x in range(50, w - 20, 80))
    return rows + joints


def hole(cx, cy, size):
    h = size / 2
    return f'M{cx - h} {cy - h} L{cx - h} {cy + h} L{cx + h} {cy + h} L{cx + h} {cy - h} Z'


C('wall', svg(220, WALL_H, (
    f'<path d="M4 4 L216 4 L216 {WALL_H - 4} L4 {WALL_H - 4} Z {hole(110, 90, WIN)}" fill="#ffffff"/>'
    + brick_rows(220, WALL_H)
    + f'<path d="M4 4 L216 4 L216 {WALL_H - 4} L4 {WALL_H - 4} Z {hole(110, 90, WIN)}" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>')))
# One big open pane (no bars), so Bear's face shows when he looks out.
C('window', svg(130, 140, (
    f'<path d="M10 10 L120 10 L120 120 L10 120 Z {hole(65, 65, 88)}" fill="#7ec8ff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<rect x="2" y="118" width="126" height="18" rx="6" fill="#ffd36b" stroke="{INK}" stroke-width="6"/>')))
C('roof', svg(540, 230, (
    f'<path d="M8 218 L270 14 L532 218 Z" fill="#ff7a6b" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{270 - (y - 14) * 1.28:.0f} {y} Q{270:.0f} {y + 14} {270 + (y - 14) * 1.28:.0f} {y}" fill="none" stroke="#e2584a" stroke-width="7"/>' for y in (90, 140, 190))
    + '<path d="M120 170 L250 66" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.5"/>')))
# Seen through the windows: the warm inside of the house.
C('house-inside', svg(HOUSE_W, WALL_H, f'<rect width="{HOUSE_W}" height="{WALL_H}" fill="#c48a5c"/><rect y="0" width="{HOUSE_W}" height="40" fill="#a8714a"/>'))
C('pallet', svg(300, 60, (
    f'<rect x="6" y="6" width="288" height="18" rx="4" fill="#d9a066" stroke="{INK}" stroke-width="6"/>'
    + ''.join(f'<rect x="{x}" y="22" width="40" height="30" fill="#b9773f" stroke="{INK}" stroke-width="6"/>' for x in (16, 130, 244)))))

# ---- decorating the house: paint cans (same as the garage's) and things to stick on ------------
C('can-body', svg(160, 180, (
    f'<ellipse cx="80" cy="172" rx="62" ry="7" fill="{INK}" opacity="0.18"/>'
    f'<path d="M22 46 L22 150 Q22 166 40 166 L120 166 Q138 166 138 150 L138 46 Z" fill="{GREY}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<ellipse cx="80" cy="46" rx="58" ry="16" fill="#eef2f6" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M26 46 Q80 -20 134 46" fill="none" stroke="{INK}" stroke-width="7"/>'
    '<path d="M34 70 L34 140" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.6"/>')))
C('can-paint', svg(160, 180, (
    '<ellipse cx="80" cy="46" rx="48" ry="11" fill="#ffffff"/>'
    '<path d="M32 46 Q32 70 40 74 Q48 78 48 92 Q48 102 56 102 Q64 102 64 90 L64 60 Q96 60 96 70 Q96 84 104 84 Q112 84 112 70 L128 46 Z" fill="#ffffff"/>'
    f'<rect x="22" y="104" width="116" height="42" fill="#ffffff" stroke="{INK}" stroke-width="6"/>')))
C('crate-back', recolor(read('pizza/bin-back'), to(28), 0.2))
C('crate-front', recolor(read('pizza/bin-front'), to(28), 0.2))
DECO = {
    'deco-door': (100, 160, f'<path d="M12 156 L12 56 Q12 8 50 8 Q88 8 88 56 L88 156 Z" fill="#ff6b5a" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                            f'<path d="M26 70 Q26 26 50 24 Q74 26 74 70 Z" fill="#e2584a"/><circle cx="72" cy="104" r="8" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'),
    'deco-chimney': (100, 150, f'<path d="M30 40 Q16 28 30 18 Q36 2 54 8 Q72 0 74 18" fill="none" stroke="#c9cfd8" stroke-width="10" stroke-linecap="round"/>'
                               f'<rect x="20" y="54" width="60" height="92" fill="#c8553d" stroke="{INK}" stroke-width="7"/>'
                               f'<rect x="12" y="42" width="76" height="22" rx="4" fill="#c8553d" stroke="{INK}" stroke-width="7"/>'
                               + ''.join(f'<path d="M22 {y} L78 {y}" stroke="#a8432f" stroke-width="5"/>' for y in (84, 114))),
    'deco-tulip': (90, 140, f'<path d="M45 136 L45 60" stroke="#4caf50" stroke-width="9" stroke-linecap="round"/>'
                            f'<path d="M45 110 Q20 96 18 72 Q40 80 45 104" fill="#5cd65c" stroke="{INK}" stroke-width="5"/>'
                            f'<path d="M20 26 L32 44 L45 18 L58 44 L70 26 Q74 64 45 68 Q16 64 20 26 Z" fill="#ff5c8a" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'),
    'deco-sunflower': (120, 150, f'<path d="M60 146 L60 80" stroke="#4caf50" stroke-width="9" stroke-linecap="round"/>'
                                 + ''.join(f'<ellipse cx="60" cy="22" rx="14" ry="24" fill="#ffd84d" stroke="{INK}" stroke-width="5" transform="rotate({a} 60 58)"/>' for a in range(0, 360, 40))
                                 + f'<circle cx="60" cy="58" r="22" fill="#8a5a3c" stroke="{INK}" stroke-width="6"/>'),
    'deco-bush': (150, 110, f'<path d="M14 100 Q4 60 34 54 Q36 18 74 22 Q110 12 118 50 Q148 54 138 100 Z" fill="#5cbf5c" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                            + ''.join(f'<circle cx="{x}" cy="{y}" r="8" fill="#ff6b5a" stroke="{INK}" stroke-width="4"/>' for x, y in ((50, 60), (92, 48), (110, 80), (66, 86)))),
    'deco-heart': (120, 120, f'<path d="M60 104 Q14 74 16 44 Q20 16 46 18 Q58 20 60 34 Q62 20 74 18 Q100 16 104 44 Q106 74 60 104 Z" fill="#ff6fae" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'),
    'deco-star': (120, 120, f'<path d="{star_path(60, 62, 50, 22)}" fill="#ffd84d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'),
    'deco-mailbox': (100, 150, f'<path d="M50 146 L50 80" stroke="#8a5a3c" stroke-width="12"/>'
                               f'<path d="M14 84 L14 44 Q14 18 50 18 Q86 18 86 44 L86 84 Z" fill="#6cc4ff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                               f'<path d="M86 30 L86 6 L104 6 L104 20 L86 20" fill="#ff6b5a" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'),
}
for name, (w, h, body) in DECO.items():
    C(name, svg(w, h, body))

# ---- Bear's hard hat (worn with PuppetBear.wear) --------------------------------------------
C('hard-hat', svg(300, 170, (
    f'<path d="M44 142 Q40 34 150 26 Q260 34 256 142 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<path d="M150 28 L150 140" stroke="{YELLOW_DARK}" stroke-width="22"/>'
    f'<path d="M150 28 L150 140" fill="none" stroke="{INK}" stroke-width="5" opacity="0.4"/>'
    f'<rect x="12" y="130" width="276" height="30" rx="15" fill="{YELLOW}" stroke="{INK}" stroke-width="9"/>'
    '<path d="M80 110 Q84 64 126 50" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.6"/>')))

# ---- step icons (90 x 90) -----------------------------------------------------------------


def icon(name, body, bg='#fff6e8'):
    C(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('dig', f'<path d="M24 22 L46 22 Q70 36 64 58 Q58 72 40 72 L20 72 Q14 66 22 62 Q38 58 40 46 Q42 34 24 30 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M22 64 Q26 50 38 48 Q42 58 34 66 Z" fill="{DIRT}"/>')
icon('load', f'<path d="M14 30 L52 30 L50 56 L16 56 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<path d="M16 32 Q34 14 50 32 Z" fill="{DIRT}" stroke="{INK}" stroke-width="3"/>'
             f'<path d="M54 40 L68 40 L76 54 L76 62 L54 62 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<rect x="12" y="56" width="66" height="8" fill="{STEEL}"/><circle cx="28" cy="68" r="8" fill="{TIRE}" stroke="{INK}" stroke-width="3"/><circle cx="64" cy="68" r="8" fill="{TIRE}" stroke="{INK}" stroke-width="3"/>')
icon('dump', f'<path d="M18 52 L30 20 L64 34 L56 60 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<path d="M14 62 Q10 48 20 44 Q24 58 34 62 Z" fill="{DIRT}" stroke="{INK}" stroke-width="3"/><rect x="12" y="62" width="66" height="7" fill="{STEEL}"/>'
             f'<circle cx="30" cy="72" r="7" fill="{TIRE}"/><circle cx="64" cy="72" r="7" fill="{TIRE}"/>')
icon('mix', f'<ellipse cx="42" cy="44" rx="26" ry="18" fill="{ORANGE}" stroke="{INK}" stroke-width="4" transform="rotate(-20 42 44)"/>'
            f'<path d="M26 48 Q42 30 58 40" fill="none" stroke="{INK}" stroke-width="4"/><rect x="14" y="62" width="64" height="7" fill="{STEEL}"/>'
            f'<circle cx="28" cy="72" r="7" fill="{TIRE}"/><circle cx="64" cy="72" r="7" fill="{TIRE}"/>')
icon('pour', f'<path d="M30 16 L56 16 L50 40 L36 40 Z" fill="{GREY}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<path d="M43 40 L43 58" stroke="#b8bec6" stroke-width="10" stroke-linecap="round"/><rect x="18" y="58" width="54" height="16" rx="4" fill="#b8bec6" stroke="{INK}" stroke-width="4"/>')
icon('crane', f'<path d="M20 74 L20 18 L72 18" fill="none" stroke="{YELLOW_DARK}" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="M58 18 L58 40" stroke="{INK}" stroke-width="3"/><rect x="46" y="40" width="24" height="20" rx="3" fill="#ff7a6b" stroke="{INK}" stroke-width="4"/>')
icon('paint', f'<rect x="38" y="16" width="14" height="34" rx="5" fill="#d9a066" stroke="{INK}" stroke-width="4"/>'
              f'<path d="M30 50 L60 50 L58 66 Q45 76 32 66 Z" fill="#6cc4ff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>')
icon('decorate', ''.join(f'<circle cx="{45 + 12 * dx}" cy="{40 + 12 * dy}" r="10" fill="#ff8fc8" stroke="{INK}" stroke-width="3"/>' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                 + f'<circle cx="45" cy="40" r="9" fill="#ffd84d" stroke="{INK}" stroke-width="3"/><path d="M45 56 L45 76" stroke="#5cbf5c" stroke-width="5"/>')
icon('movein', f'<path d="M18 44 L45 20 L72 44 Z" fill="#ff7a6b" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
               f'<rect x="24" y="42" width="42" height="32" fill="#fff1d6" stroke="{INK}" stroke-width="4"/>'
               f'<circle cx="45" cy="56" r="9" fill="{BEAR}" stroke="{INK}" stroke-width="3"/>')

# ---- stickers -----------------------------------------------------------------------------


def sticker(name, body, bg='#fff6ea'):
    _sticker(C, name, body, bg)


small_truck = (f'<rect x="40" y="132" width="160" height="14" rx="6" fill="{STEEL}" stroke="{INK}" stroke-width="6"/>'
               f'<path d="M44 132 L36 78 L148 78 L144 132 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
               f'<path d="M38 80 Q90 40 146 80 Z" fill="{DIRT}" stroke="{INK}" stroke-width="6"/>'
               f'<path d="M150 132 L150 92 Q150 82 162 82 L180 82 Q192 82 196 96 L204 132 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
               f'<path d="M162 112 L162 92 L180 92 L188 112 Z" fill="{SKY}" stroke="{INK}" stroke-width="5"/>'
               + ''.join(f'<circle cx="{x}" cy="156" r="20" fill="{TIRE}" stroke="{INK}" stroke-width="6"/><circle cx="{x}" cy="156" r="8" fill="{YELLOW}"/>' for x in (80, 176)))
sticker('sticker-dump-truck', small_truck, '#fff1e0')
sticker('sticker-excavator', (f'<rect x="46" y="150" width="120" height="30" rx="15" fill="{TIRE}" stroke="{INK}" stroke-width="7"/>'
                              f'<rect x="54" y="104" width="100" height="48" rx="12" fill="{YELLOW}" stroke="{INK}" stroke-width="7"/>'
                              f'<path d="M60 106 L60 70 Q60 60 72 60 L98 60 Q108 60 110 72 L112 106 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                              f'<path d="M70 94 L70 70 L98 70 L102 94 Z" fill="{SKY}" stroke="{INK}" stroke-width="5"/>'
                              f'<path d="M140 110 L176 58 L206 104" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>'
                              f'<path d="M140 110 L176 58 L206 104" fill="none" stroke="{YELLOW}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
                              f'<path d="M196 100 L222 104 Q226 134 204 140 L184 140 Q180 132 190 128 Q204 122 196 100 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'), '#eef8ff')
sticker('sticker-crane', (f'<path d="M80 190 L80 54 L196 54" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>'
                          f'<path d="M80 190 L80 54 L196 54" fill="none" stroke="{YELLOW}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
                          + ''.join(f'<path d="M74 {y} L86 {y + 18}" stroke="{INK}" stroke-width="4"/>' for y in range(70, 180, 24))
                          + f'<path d="M170 56 L170 110" stroke="{INK}" stroke-width="5"/>'
                          f'<rect x="146" y="110" width="50" height="40" rx="6" fill="#ff7a6b" stroke="{INK}" stroke-width="6"/>'
                          f'<rect x="56" y="186" width="50" height="14" rx="6" fill="{STEEL}" stroke="{INK}" stroke-width="5"/>'), '#e8f6ff')
house_sticker = (f'<path d="M48 120 L120 56 L192 120 Z" fill="#ff7a6b" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                 f'<rect x="62" y="116" width="116" height="82" fill="#fff1d6" stroke="{INK}" stroke-width="8"/>'
                 f'<rect x="104" y="150" width="32" height="48" rx="6" fill="#6cc4ff" stroke="{INK}" stroke-width="6"/>'
                 f'<rect x="74" y="128" width="26" height="24" fill="{SKY}" stroke="{INK}" stroke-width="5"/>'
                 f'<circle cx="160" cy="140" r="16" fill="{BEAR}" stroke="{INK}" stroke-width="5"/>'
                 f'<circle cx="149" cy="127" r="6" fill="{BEAR}" stroke="{INK}" stroke-width="4"/><circle cx="171" cy="127" r="6" fill="{BEAR}" stroke="{INK}" stroke-width="4"/>'
                 f'<circle cx="155" cy="138" r="2.5" fill="{INK}"/><circle cx="165" cy="138" r="2.5" fill="{INK}"/><ellipse cx="160" cy="146" rx="5" ry="4" fill="{BEAR_LIGHT}"/>')
sticker('sticker-house', house_sticker + sparkle(70, 70, 14, '#ffd84d') + sparkle(186, 84, 10, '#ffd84d'), '#fff6ea')

# ---- the Home tile (world) and the job's tile ------------------------------------------------
UI('world-construction', svg(460, 460, (
    f'<ellipse cx="230" cy="446" rx="175" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="432" height="426" rx="87" fill="#ffd36b" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 330 L440 330 L440 360 Q440 430 370 430 L90 430 Q20 430 20 360 Z" fill="{DIRT_LIGHT}"/>'
    f'<path d="M20 330 L440 330" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M120 330 L120 90 L370 90" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M120 330 L120 90 L370 90" fill="none" stroke="{YELLOW}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M110 {y} L130 {y + 26}" stroke="{INK}" stroke-width="5"/>' for y in range(110, 320, 34))
    + f'<path d="M320 92 L320 190" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="272" y="190" width="96" height="70" rx="8" fill="#ff7a6b" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M272 225 L368 225" stroke="{INK}" stroke-width="5" opacity="0.5"/>'
    f'<g transform="translate(330 330)"><path d="M-40 0 L-14 -92 L14 -92 L40 0 Z" fill="{ORANGE}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<path d="M-26 -40 L26 -40 L31 -20 L-31 -20 Z" fill="#fff"/><rect x="-54" y="-8" width="108" height="18" rx="6" fill="{ORANGE}" stroke="{INK}" stroke-width="8"/></g>')))
UI('tile-bear-house', svg(340, 340, (
    f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/>'
    f'<rect x="14" y="10" width="312" height="306" rx="64" fill="#9fdcff" stroke="{INK}" stroke-width="10"/>'
    f'<path d="M20 262 L320 262 L320 270 Q320 310 280 310 L60 310 Q20 310 20 270 Z" fill="#9fdc7c"/>'
    f'<path d="M20 262 L320 262" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M60 150 L170 66 L280 150 Z" fill="#ff7a6b" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<rect x="80" y="146" width="180" height="118" fill="#fff1d6" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="150" y="196" width="44" height="68" rx="8" fill="#6cc4ff" stroke="{INK}" stroke-width="7"/>'
    f'<rect x="96" y="166" width="50" height="46" fill="{SKY}" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="230" cy="190" r="26" fill="{BEAR}" stroke="{INK}" stroke-width="6"/>'
    f'<circle cx="212" cy="168" r="10" fill="{BEAR}" stroke="{INK}" stroke-width="5"/><circle cx="248" cy="168" r="10" fill="{BEAR}" stroke="{INK}" stroke-width="5"/>'
    f'<path d="M204 170 Q206 146 230 144 Q254 146 256 170 Z" fill="{YELLOW}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
    f'<ellipse cx="230" cy="198" rx="9" ry="7" fill="{BEAR_LIGHT}"/>' + FACE(230, 186, 0.7))))

# ---- where the moving pieces go (for the game) ---------------------------------------------
with open('src/core/construction/rigs.ts', 'w', encoding='utf8') as f:
    f.write('// GENERATED by scripts/make-construction-art.py: where each piece of the construction\n'
            '// vehicles sits and where their joints are (stage px). Re-run the script after changing a drawing.\n')
    for name, rig in RIGS.items():
        f.write(f'export const {name} = {json.dumps(rig, indent=2)} as const;\n')
print('construction art written to art/flat/construction')
