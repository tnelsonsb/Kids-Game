# Creates the BEAR CITY pictures: art/flat/city/ (group "city", shared by every city game: the
# town, the street, houses, tree, lamp, Bear's cap), art/flat/garbage/ (the GARBAGE TRUCK game)
# and the city's tiles in art/flat/ui/ (world-city, tile-garbage-truck and the three games that
# come later).
#
# The truck is drawn in pieces, so its arm, box, press and gate can move. Where each piece sits
# (and where the joints are) is written to src/core/city/rigs.ts.
# Run from the project folder:
#   python scripts/make-city-art.py      (then `npm run draw-art`)
import json
import math
import os

from artlib import FACE, INK, read, sparkle, star_path, svg, writer
from artlib import sticker as _sticker

C = writer('art/flat/city')
G = writer('art/flat/garbage')
UI = writer('art/flat/ui')

GREEN, GREEN_DARK, GREEN_LIGHT = '#5cc46a', '#3fa352', '#a5e5a0'
CREAM, STEEL, GREY, TIRE = '#fff3df', '#5a6472', '#d9dee5', '#3b3b44'
SKY, YELLOW, ORANGE, RED, BLUE = '#bfe9ff', '#ffc93d', '#ff9a3d', '#ff6b5a', '#4da3ff'
BEAR, BEAR_LIGHT = '#b07a4f', '#ecc59a'
S6 = f'stroke="{INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'
S8 = f'stroke="{INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"'

RIG = {}


def piece(name, bbox, body, joint=None):
    """Saves a drawing cropped to bbox (x, y, w, h). Returns where its middle goes, or (with a
    joint) where that joint is inside the picture, as 0..1 (for setOrigin)."""
    x, y, w, h = bbox
    G(name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w}" height="{h}">{body}</svg>')
    if joint:
        return {'x': round((joint[0] - x) / w, 4), 'y': round((joint[1] - y) / h, 4)}
    return {'x': round(x + w / 2), 'y': round(y + h / 2)}


def cloud(x, y, s):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="#fff"><circle cx="60" cy="60" r="44"/><circle cx="120" cy="44" r="58"/>'
            '<circle cx="185" cy="64" r="42"/><rect x="20" y="60" width="210" height="46" rx="23"/></g>')


SKY_BG = ('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#dff5ff"/></linearGradient></defs>'
          '<rect width="2000" height="1400" fill="url(#sky)"/>')


def leaf(x, y, s, color='#ffffff'):
    """The recycling sign of Bear City: a leaf."""
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-26 24 Q-36 -26 30 -30 Q34 34 -26 24 Z" fill="{color}"/>'
            f'<path d="M-32 34 Q-10 6 14 -12" fill="none" stroke="{GREEN_DARK}" stroke-width="6" stroke-linecap="round"/></g>')


# ---- the town (shared) -----------------------------------------------------------------------
def building(x, base, w, h, color, cols, rows, roof='#ffffff'):
    out = f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" rx="10" fill="{color}" {S6}/><rect x="{x - 10}" y="{base - h - 14}" width="{w + 20}" height="28" rx="9" fill="{roof}" {S6}/>'
    gx, gy = w / cols, (h - 110) / rows
    for r in range(rows):
        for c in range(cols):
            out += f'<rect x="{x + gx * (c + 0.5) - 20:.0f}" y="{base - h + 36 + gy * r:.0f}" width="40" height="46" rx="8" fill="{SKY}" stroke="{INK}" stroke-width="5"/>'
    return out + f'<rect x="{x + w / 2 - 30:.0f}" y="{base - 78}" width="60" height="78" rx="10" fill="#8a5a3a" stroke="{INK}" stroke-width="5"/>'


# The mini-hub's place: a town square with friendly buildings.
C('bg-city', svg(2000, 1400, (
    SKY_BG + cloud(420, 150, 1) + cloud(1240, 110, 0.85)
    + f'<path d="M0 760 Q400 600 900 700 Q1400 580 2000 720 L2000 960 L0 960 Z" fill="#9fdc7c" stroke="{INK}" stroke-width="7"/>'
    + ''.join(building(*b) for b in ((40, 900, 230, 430, '#ffb38a', 2, 4), (300, 900, 260, 320, '#ffe08a', 2, 2), (590, 900, 220, 520, '#a9c8ff', 2, 5),
                                     (840, 900, 320, 360, '#ff9d94', 3, 2), (1190, 900, 230, 480, '#c9b2f5', 2, 4), (1450, 900, 250, 330, '#a5e5b0', 2, 2), (1730, 900, 230, 420, '#ffc4dd', 2, 4)))
    + f'<rect x="-20" y="896" width="2040" height="70" fill="#e4e8ee" stroke="{INK}" stroke-width="7"/>'
    f'<rect x="-20" y="966" width="2040" height="210" fill="#7c8794" stroke="{INK}" stroke-width="7"/>'
    + ''.join(f'<rect x="{x}" y="1062" width="110" height="16" rx="6" fill="#fff"/>' for x in range(20, 2000, 220))
    + f'<rect x="-20" y="1176" width="2040" height="260" fill="#7fcc52" stroke="{INK}" stroke-width="7"/>')))

# The street: grass, a sidewalk, the road. Houses, trees and lamps roll past in front of it.
C('bg-street', svg(2000, 1400, (
    SKY_BG + cloud(420, 210, 1) + cloud(1300, 170, 0.8)
    + f'<path d="M-20 760 Q400 620 800 710 Q1200 780 1600 660 Q1820 620 2020 690 L2020 1400 L-20 1400 Z" fill="#a8e27a" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="-20" y="860" width="2040" height="64" fill="#e4e8ee" stroke="{INK}" stroke-width="7"/>'
    f'<rect x="-20" y="920" width="2040" height="260" fill="#7c8794" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="-20" y="1180" width="2040" height="260" fill="#7fcc52" stroke="{INK}" stroke-width="8"/>')))
C('dash', svg(120, 20, '<rect x="3" y="3" width="114" height="14" rx="6" fill="#ffffff"/>'))

HOUSES = (('#fff1d6', RED, '#6cc4ff'), ('#bfe3ff', '#5a7fd6', '#ffcf4a'), ('#ffd9e6', '#a77bf0', '#7bd148'))
for i, (wall, roof, door) in enumerate(HOUSES):
    C(f'house-{i + 1}', svg(360, 420, (
        f'<rect x="262" y="40" width="40" height="90" rx="6" fill="#c98f6a" {S6}/>'
        f'<rect x="44" y="180" width="272" height="232" fill="{wall}" {S8}/>'
        f'<path d="M14 196 L180 42 L346 196 Z" fill="{roof}" {S8}/>'
        f'<circle cx="180" cy="138" r="24" fill="{SKY}" {S6}/>'
        f'<rect x="150" y="284" width="66" height="128" rx="12" fill="{door}" {S6}/><circle cx="202" cy="350" r="5" fill="{INK}"/>'
        + ''.join(f'<rect x="{x}" y="232" width="58" height="66" rx="8" fill="{SKY}" {S6}/>' for x in (68, 238))
        + ''.join(f'<rect x="{x}" y="298" width="74" height="18" rx="6" fill="{ORANGE}" {S6}/>' for x in (60, 230)))))
C('tree', svg(220, 320, (
    f'<rect x="94" y="190" width="34" height="122" rx="10" fill="#b07a45" {S8}/><circle cx="110" cy="112" r="96" fill="#6cc04a" {S8}/>'
    '<circle cx="78" cy="80" r="22" fill="#fff" opacity="0.35"/>')))
C('lamp', svg(120, 340, (
    f'<rect x="52" y="70" width="16" height="262" rx="6" fill="{STEEL}" {S6}/><rect x="34" y="312" width="52" height="22" rx="8" fill="{STEEL}" {S6}/>'
    f'<circle cx="60" cy="48" r="34" fill="#fff0a8" {S6}/>')))
# Bear's city cap (a peaked cap, facing us).
C('cap', svg(190, 110, (
    f'<path d="M24 74 Q20 12 95 10 Q170 12 166 74 Z" fill="{GREEN}" {S8}/><path d="M22 72 Q95 48 168 72 Q176 96 158 98 Q95 78 32 98 Q14 96 22 72 Z" fill="{GREEN_DARK}" {S8}/>'
    f'<circle cx="95" cy="40" r="19" fill="#fff" stroke="{INK}" stroke-width="5"/>' + leaf(95, 40, 0.36, GREEN))))

# ---- the garbage truck (facing right). (0, 0) = its middle, the ground is at y = 148 ------------
# Its cab has the size and window of the construction site's trucks.
G('truck-interior', read('construction/truck-interior'))
G('truck-glass', read('construction/truck-glass'))
G('wheel', read('construction/wheel'))
WINDOW_HOLE = 'M134 -20 L230 -20 L207 -90 L134 -90 Z'  # drawn backwards = a real hole
RIG['interior'] = RIG['glass'] = {'x': 180, 'y': -54}
RIG['driver'] = {'x': 178, 'y': -38}
RIG['wheels'] = [{'x': -170, 'y': 86}, {'x': 180, 'y': 86}]
RIG['wheelRadius'] = 62
RIG['groundOffset'] = 148
RIG['body'] = piece('truck-body', (-296, -122, 600, 214), (
    f'<rect x="-286" y="30" width="556" height="42" rx="8" fill="{STEEL}" {S8}/>'
    f'<path d="M108 74 L108 -112 L216 -112 L240 -84 L268 0 L268 74 Z {WINDOW_HOLE}" fill="{GREEN}" {S8}/>'
    f'<rect x="146" y="4" width="40" height="9" rx="4" fill="{INK}"/><circle cx="256" cy="20" r="11" fill="#fff0a8" stroke="{INK}" stroke-width="5"/>'
    f'<rect x="250" y="46" width="44" height="30" rx="9" fill="{GREY}" {S6}/>'))

# The box behind the cab. (0, 0) = its hinge, at the bottom of its back end.
RIG['hinge'] = {'x': -274, 'y': 28}
BOX_WINDOW = 'M56 -44 L292 -44 L292 -146 L56 -146 Z'
RIG['boxBack'] = piece('box-back', (-6, -190, 340, 186), '<rect x="8" y="-176" width="312" height="164" rx="10" fill="#4d5a54"/>')
RIG['box'] = piece('box', (-14, -216, 356, 222), (
    f'<path d="M0 -4 L-4 -186 L56 -186 L46 -206 L262 -206 L252 -186 L330 -186 L330 -4 Z {BOX_WINDOW}" fill="{CREAM}" {S8}/>'
    f'<path d="M4 -26 L326 -26" stroke="{GREEN}" stroke-width="22"/>'
    f'<path d="M56 -146 L292 -146 L292 -44 L56 -44 Z" fill="none" stroke="{GREEN_DARK}" stroke-width="10" stroke-linejoin="round"/>'
    f'<path d="M80 -60 L112 -130" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.45"/>'))
# The gate at the back: hangs from (0, 0).
RIG['gateAt'] = {'x': -4, 'y': -184}
RIG['gateOrigin'] = piece('gate', (-24, -14, 44, 200), f'<rect x="-16" y="-6" width="26" height="184" rx="9" fill="{GREEN}" {S6}/>', (0, 0))
# The plate that squeezes the load: its left side at (0, 0).
RIG['pressAt'] = {'x': 298, 'y': -92}
RIG['pressOrigin'] = piece('press', (-8, -82, 60, 164), (
    f'<rect x="14" y="-14" width="34" height="28" rx="6" fill="{GREY}" {S6}/><rect x="-2" y="-76" width="24" height="152" rx="8" fill="{ORANGE}" {S6}/>'), (0, 0))
# What is inside: a jumble. (0, 0) = its bottom left corner; it grows with every bin.
RIG['loadAt'] = {'x': 14, 'y': -14}
JUMBLE = [(28, -26, 30, '#c98f55'), (80, -30, 34, BLUE), (134, -26, 30, '#f4f0e6'), (188, -30, 34, RED), (240, -26, 30, YELLOW),
          (52, -72, 30, YELLOW), (106, -78, 32, '#c98f55'), (160, -74, 30, GREEN), (214, -74, 30, '#f4f0e6'), (134, -112, 24, BLUE), (84, -110, 20, RED), (184, -108, 22, ORANGE)]
RIG['loadOrigin'] = piece('load', (-10, -146, 296, 156), (
    ''.join(f'<rect x="{x - r}" y="{y - r}" width="{2 * r}" height="{2 * r}" rx="{r * 0.4:.0f}" fill="{c}" stroke="{INK}" stroke-width="5" transform="rotate({(i * 37) % 60 - 30} {x} {y})"/>' for i, (x, y, r, c) in enumerate(JUMBLE))), (0, 0))

# The arm: its joint at (0, 0), just behind the cab; it holds the bin in front of the truck.
RIG['armAt'] = {'x': 86, 'y': -20}
RIG['binAt'] = {'x': 304, 'y': 83}
RIG['armOrigin'] = piece('arm', (-34, -34, 400, 156), (
    f'<path d="M0 0 L206 34 L216 96 L344 96" fill="none" stroke="{INK}" stroke-width="38" stroke-linejoin="round" stroke-linecap="round"/>'
    f'<path d="M0 0 L206 34 L216 96 L344 96" fill="none" stroke="{ORANGE}" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/>'
    f'<circle cx="0" cy="0" r="21" fill="{GREY}" {S6}/><circle cx="0" cy="0" r="6" fill="{INK}"/>'), (0, 0))
# The street bin (white: it takes a color), standing on the ground 85 below its middle; its lid turns on its right end.
RIG['binHalf'] = 85
piece('bin', (-72, -86, 144, 172), (
    f'<path d="M-62 -72 L62 -72 L50 74 Q49 80 42 80 L-42 80 Q-49 80 -50 74 Z" fill="#ffffff" {S8}/>'
    f'<circle cx="-20" cy="-22" r="7" fill="{INK}"/><circle cx="20" cy="-22" r="7" fill="{INK}"/><path d="M-16 0 Q0 16 16 0" fill="none" {S6}/>'
    '<path d="M-44 -54 L-38 40" stroke="#dfe6ee" stroke-width="10" stroke-linecap="round"/>'))
RIG['lidAt'] = {'x': 66, 'y': -72}
RIG['lidOrigin'] = piece('bin-lid', (-150, -34, 168, 46), (
    f'<path d="M-140 4 Q-138 -22 -100 -24 L-32 -24 Q4 -22 8 4 Z" fill="#ffffff" {S8}/>'), (0, 0))

# ---- things to press and pull ------------------------------------------------------------------
def button(name, ring, inner):
    G(name, svg(260, 260, (f'<circle cx="130" cy="136" r="118" fill="{INK}" opacity="0.18"/><circle cx="130" cy="128" r="116" fill="{ring}" {S8}/>'
                           f'<circle cx="130" cy="128" r="88" fill="#fff" stroke="{INK}" stroke-width="6"/>{inner}')))


UP = f'<path d="M0 -44 L42 0 L18 0 L18 40 L-18 40 L-18 0 L-42 0 Z" fill="{GREEN}" {S6}/>'
button('lift-button', GREEN, f'<g transform="translate(130 128)">{UP}</g>')
button('tip-button', ORANGE, (f'<g transform="translate(130 134) rotate(24)"><rect x="-56" y="-34" width="104" height="54" rx="10" fill="{ORANGE}" {S6}/></g>'
                              f'<path d="M66 176 L194 176" {S8}/><circle cx="92" cy="180" r="12" fill="{TIRE}"/><circle cx="168" cy="180" r="12" fill="{TIRE}"/>'))
G('lever-base', svg(240, 150, (f'<rect x="12" y="62" width="216" height="80" rx="24" fill="{STEEL}" {S8}/><path d="M50 66 Q50 12 120 12 Q190 12 190 66 Z" fill="{GREY}" {S8}/>'
                               f'<path d="M96 40 L144 40" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>')))
RIG['leverOrigin'] = piece('lever', (-60, -330, 120, 350), (f'<rect x="-13" y="-270" width="26" height="280" rx="12" fill="{GREY}" {S8}/><circle cx="0" cy="-272" r="48" fill="{RED}" {S8}/>'
                                                            '<circle cx="-16" cy="-290" r="11" fill="#fff" opacity="0.7"/>'), (0, 0))

# ---- the recycling center ------------------------------------------------------------------------
G('bg-center', svg(2000, 1400, (
    SKY_BG + cloud(160, 130, 0.9) + cloud(1580, 150, 0.9)
    + f'<path d="M0 760 Q300 640 640 720 L1400 720 Q1700 620 2000 730 L2000 960 L0 960 Z" fill="#9fdc7c" stroke="{INK}" stroke-width="7"/>'
    f'<rect x="400" y="380" width="1200" height="520" fill="#ffe9c9" {S8}/><path d="M350 392 L1000 190 L1650 392 Z" fill="{GREEN}" {S8}/>'
    f'<circle cx="1000" cy="310" r="62" fill="#fff" {S6}/>' + leaf(1000, 312, 1.25, GREEN)
    + ''.join(f'<rect x="{x}" y="520" width="{w}" height="380" rx="16" fill="#6b7d8a" {S8}/><path d="M{x + 6} 560 L{x + w - 6} 560 M{x + 6} 600 L{x + w - 6} 600" stroke="{GREY}" stroke-width="22"/>' for x, w in ((470, 300), (830, 340), (1230, 300)))
    + f'<rect x="-20" y="896" width="2040" height="540" fill="#cfd6dd" stroke="{INK}" stroke-width="8"/>'
    '<path d="M0 1010 L2000 1010" stroke="#bcc5ce" stroke-width="8"/>')))
G('heap', svg(520, 240, (f'<ellipse cx="260" cy="222" rx="240" ry="14" fill="{INK}" opacity="0.18"/>' + ''.join(
    f'<rect x="{x - r}" y="{y - r}" width="{2 * r}" height="{2 * r}" rx="{r * 0.35:.0f}" fill="{c}" stroke="{INK}" stroke-width="6" transform="rotate({(i * 47) % 70 - 35} {x} {y})"/>'
    for i, (x, y, r, c) in enumerate([(200, 88, 34, YELLOW), (268, 62, 36, BLUE), (328, 98, 34, RED), (130, 136, 38, '#c98f55'), (210, 144, 40, '#f4f0e6'), (296, 146, 40, GREEN), (384, 142, 38, ORANGE),
                                      (70, 186, 34, BLUE), (146, 192, 36, RED), (226, 194, 36, '#c98f55'), (306, 194, 36, YELLOW), (386, 192, 36, '#f4f0e6'), (450, 190, 32, GREEN)])))))

# The two hungry sorting bins (340 x 380), their picture on the front, and the mouth that opens.
def sort_bin(name, color, dark, sign):
    G(name, svg(340, 380, (
        f'<ellipse cx="170" cy="364" rx="140" ry="12" fill="{INK}" opacity="0.18"/>'
        f'<path d="M34 70 L306 70 L286 346 Q284 362 266 362 L74 362 Q56 362 54 346 Z" fill="{color}" {S8}/>'
        f'<rect x="16" y="24" width="308" height="60" rx="24" fill="{dark}" {S8}/>'
        f'<circle cx="112" cy="112" r="20" fill="#fff" stroke="{INK}" stroke-width="5"/><circle cx="228" cy="112" r="20" fill="#fff" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="114" cy="115" r="9" fill="{INK}"/><circle cx="226" cy="115" r="9" fill="{INK}"/>'
        f'<rect x="92" y="212" width="156" height="126" rx="20" fill="#fff" stroke="{INK}" stroke-width="6"/>{sign}')))


PAPER_SIGN = f'<path d="M134 228 L190 228 L210 248 L210 322 L134 322 Z" fill="#fff8e8" {S6}/><path d="M150 262 L194 262 M150 282 L194 282 M150 302 L180 302" stroke="{BLUE}" stroke-width="7" stroke-linecap="round"/>'
BOTTLE = lambda x, y, s: (f'<g transform="translate({x} {y}) scale({s})"><path d="M-12 -46 L12 -46 L12 -26 Q26 -16 26 2 L26 38 Q26 48 16 48 L-16 48 Q-26 48 -26 38 L-26 2 Q-26 -16 -12 -26 Z" fill="{GREEN_LIGHT}" {S6}/>'
                          f'<rect x="-15" y="-60" width="30" height="17" rx="5" fill="{RED}" {S6}/><rect x="-26" y="4" width="52" height="24" fill="#fff" stroke="{INK}" stroke-width="5"/></g>')
CAN = lambda x, y, s: (f'<g transform="translate({x} {y}) scale({s})"><path d="M-26 -38 L26 -38 L32 -28 L32 34 L26 44 L-26 44 L-32 34 L-32 -28 Z" fill="{RED}" {S6}/><path d="M-32 -26 L32 -26 M-32 32 L32 32" stroke="{GREY}" stroke-width="8"/>'
                       f'<path d="{star_path(0, 4, 17, 8)}" fill="{YELLOW}"/></g>')
sort_bin('sort-paper', BLUE, '#2f7fd6', PAPER_SIGN)
sort_bin('sort-bottles', YELLOW, '#eda21f', BOTTLE(140, 276, 0.85) + CAN(200, 282, 0.8))
G('mouth', svg(150, 80, (f'<path d="M12 12 L138 12 Q144 70 75 70 Q6 70 12 12 Z" fill="#6b2a2a" {S6}/><path d="M44 60 Q75 34 106 60 Q92 69 75 69 Q58 69 44 60 Z" fill="{RED}"/>')))

# The six things to sort (160 x 160).
ITEMS = {
    'item-newspaper': (f'<path d="M22 34 L122 34 L138 52 L138 132 L22 132 Z" fill="#f7f3ea" {S8}/><rect x="36" y="48" width="70" height="16" rx="4" fill="{INK}"/>'
                       f'<rect x="36" y="76" width="38" height="40" rx="5" fill="{BLUE}" stroke="{INK}" stroke-width="4"/><path d="M86 80 L124 80 M86 96 L124 96 M86 112 L124 112" stroke="#8a93a0" stroke-width="6" stroke-linecap="round"/>'),
    'item-box': (f'<path d="M20 60 L140 60 L140 136 L20 136 Z" fill="#d9a066" {S8}/><path d="M20 60 L44 30 L116 30 L140 60 Z" fill="#c98f55" {S8}/><rect x="66" y="32" width="28" height="60" fill="#f2d3a0" stroke="{INK}" stroke-width="5"/>'),
    'item-letter': (f'<rect x="16" y="42" width="128" height="84" rx="8" fill="#ffffff" {S8}/><path d="M18 46 L80 92 L142 46" fill="none" {S8}/><path d="M80 104 C64 90 58 74 70 70 Q78 68 80 78 Q82 68 90 70 C102 74 96 90 80 104 Z" fill="{RED}" stroke="{INK}" stroke-width="4"/>'),
    'item-bottle': BOTTLE(80, 88, 1.28),
    'item-can': CAN(80, 78, 1.35),
    'item-jar': (f'<path d="M36 54 Q30 62 30 76 L30 126 Q30 142 46 142 L114 142 Q130 142 130 126 L130 76 Q130 62 124 54 Z" fill="{SKY}" {S8}/><rect x="34" y="22" width="92" height="32" rx="8" fill="{ORANGE}" {S8}/>'
                 f'<rect x="44" y="78" width="72" height="42" rx="6" fill="#fff" stroke="{INK}" stroke-width="5"/><circle cx="80" cy="99" r="13" fill="{RED}"/>'),
}
for name, body in ITEMS.items():
    G(name, svg(160, 160, body))


# ---- step icons ------------------------------------------------------------------------------------
def icon(name, body, bg='#fff6e8'):
    G(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


S4 = f'stroke="{INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"'
icon('collect', f'<path d="M28 36 L62 36 L58 70 L32 70 Z" fill="{GREEN}" {S4}/><rect x="24" y="25" width="42" height="11" rx="5" fill="{GREEN_DARK}" {S4}/>')
icon('crush', f'<rect x="33" y="30" width="24" height="30" rx="5" fill="{YELLOW}" {S4}/><path d="M12 45 L20 45 L20 34 L30 45 L20 56 L20 45 M78 45 L70 45 L70 34 L60 45 L70 56 L70 45" fill="{RED}" {S4}/>')
icon('tip', f'<g transform="rotate(-24 24 58)"><rect x="22" y="32" width="44" height="24" rx="5" fill="{ORANGE}" {S4}/></g><path d="M16 64 L74 64" {S4}/><circle cx="30" cy="66" r="7" fill="{TIRE}"/><circle cx="62" cy="66" r="7" fill="{TIRE}"/>')
icon('sort', f'<path d="M14 40 L42 40 L39 68 L17 68 Z" fill="{BLUE}" {S4}/><path d="M48 40 L76 40 L73 68 L51 68 Z" fill="{YELLOW}" {S4}/><path d="M28 18 L28 32 M62 18 L62 32" {S4}/>')


# ---- stickers ----------------------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(G, name, body, bg)


def small_truck(x, y, s):
    """The whole truck, small, for stickers and tiles."""
    return (f'<g transform="translate({x} {y}) scale({s})"><rect x="-96" y="16" width="186" height="16" rx="5" fill="{STEEL}" {S6}/>'
            f'<path d="M-96 14 L-98 -50 L-76 -50 L-80 -62 L4 -62 L0 -50 L22 -50 L22 14 Z" fill="{CREAM}" {S6}/><rect x="-78" y="-36" width="84" height="34" rx="6" fill="{GREEN}" {S6}/>'
            f'<path d="M34 24 L34 -40 L68 -40 L88 0 L88 24 Z" fill="{GREEN}" {S6}/><path d="M44 -4 L44 -30 L64 -30 L76 -4 Z" fill="{SKY}" {S6}/>'
            f'<circle cx="-56" cy="34" r="19" fill="{TIRE}" {S6}/><circle cx="58" cy="34" r="19" fill="{TIRE}" {S6}/><circle cx="-56" cy="34" r="7" fill="{GREY}"/><circle cx="58" cy="34" r="7" fill="{GREY}"/></g>')


sticker('sticker-garbage-truck', small_truck(122, 124, 0.86), '#e8f6ff')
sticker('sticker-happy-bin', (f'<path d="M72 88 L168 88 L158 186 L82 186 Z" fill="{GREEN}" {S8}/><rect x="60" y="60" width="120" height="30" rx="13" fill="{GREEN_DARK}" {S8}/>' + FACE(120, 124, 2)), '#fff1e0')
sticker('sticker-leaf', (f'<circle cx="120" cy="120" r="64" fill="{GREEN}" {S8}/>' + leaf(120, 122, 1.35) + sparkle(62, 62, 12, YELLOW) + sparkle(182, 74, 9, YELLOW)), '#efffe6')
sticker('sticker-bottle', (f'<g transform="translate(120 124) scale(1.45)"><path d="M-12 -46 L12 -46 L12 -26 Q26 -16 26 2 L26 38 Q26 48 16 48 L-16 48 Q-26 48 -26 38 L-26 2 Q-26 -16 -12 -26 Z" fill="{GREEN_LIGHT}" {S6}/>'
                           f'<rect x="-15" y="-60" width="30" height="17" rx="5" fill="{RED}" {S6}/></g>' + FACE(120, 138, 1.7)), '#f1ecff')


# ---- tiles ---------------------------------------------------------------------------------------------
def tile(name, w, bg, inner):
    UI(name, svg(w, w, (f'<ellipse cx="{w / 2}" cy="{w - 14}" rx="{w * 0.38:.0f}" ry="10" fill="{INK}" opacity="0.18"/>'
                        f'<rect x="14" y="10" width="{w - 28}" height="{w - 34}" rx="{w * 0.19:.0f}" fill="{bg}" stroke="{INK}" stroke-width="10"/>{inner}')))


tile('world-city', 460, '#8fd3ff', (
    building(70, 330, 100, 200, '#a9c8ff', 1, 2) + building(188, 330, 110, 250, '#ffe08a', 2, 3) + building(316, 330, 92, 180, '#ff9d94', 1, 1)
    + f'<rect x="24" y="328" width="412" height="62" fill="#7c8794" {S8}/>' + small_truck(226, 318, 1.15)))
tile('tile-garbage-truck', 340, '#a5e5a0', small_truck(166, 180, 1.3))
tile('tile-fire-rescue', 340, '#ffcf5c', (
    f'<rect x="50" y="160" width="190" height="80" rx="14" fill="{RED}" {S8}/><path d="M240 240 L240 140 L282 140 L300 190 L300 240 Z" fill="{RED}" {S8}/>'
    f'<path d="M70 150 L250 66 M80 170 L258 88 M110 132 L120 152 M150 114 L160 134 M190 95 L200 115" {S8}/>'
    f'<circle cx="100" cy="244" r="30" fill="{TIRE}" {S8}/><circle cx="250" cy="244" r="30" fill="{TIRE}" {S8}/>'))
tile('tile-train-yard', 340, '#ffc4dd', (
    f'<rect x="40" y="262" width="260" height="14" fill="{STEEL}" {S6}/><rect x="70" y="110" width="90" height="120" rx="10" fill="{BLUE}" {S8}/><rect x="86" y="126" width="56" height="44" rx="8" fill="{SKY}" {S6}/>'
    f'<rect x="150" y="160" width="130" height="70" rx="30" fill="{BLUE}" {S8}/><path d="M232 160 L226 100 L266 100 L260 160 Z" fill="{YELLOW}" {S8}/>'
    + ''.join(f'<circle cx="{x}" cy="240" r="24" fill="{RED}" {S8}/>' for x in (100, 170, 240))))
tile('tile-airport', 340, '#a9d8ff', (
    f'<path d="M50 176 Q60 130 130 134 L250 140 Q300 150 300 180 Q296 208 240 210 L110 212 Q60 212 50 176 Z" fill="#fff" {S8}/><path d="M56 160 L34 90 L74 92 L112 140 Z" fill="{RED}" {S8}/>'
    f'<path d="M140 182 L96 262 L140 262 L212 184 Z" fill="{RED}" {S8}/>' + ''.join(f'<circle cx="{x}" cy="164" r="11" fill="{SKY}" {S6}/>' for x in (140, 176, 212, 248))))

os.makedirs('src/core/city', exist_ok=True)
with open('src/core/city/rigs.ts', 'w', encoding='utf8', newline='\n') as f:
    f.write('// GENERATED by scripts/make-city-art.py: where the garbage truck\'s pieces sit and turn. Do not edit by hand.\n')
    f.write('export const GARBAGE_TRUCK = ' + json.dumps(RIG, indent=2) + ' as const;\n')
print('city art written to art/flat/city, garbage, ui')
