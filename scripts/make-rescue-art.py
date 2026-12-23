# Creates the FIRE RESCUE pictures: art/flat/rescue/ (group "rescue"): Bear's helmet, the hose, the
# ladder that grows, the kitten, the kite, the big tree, the fire station and the park, its step
# icons and stickers. The fire truck itself is the garage's (group "firetruck").
# Things borrowed from the garage (wheel, campfire, toy cars) are copied into this group, so the
# game doesn't have to load the whole garage.
# Run from the project folder:
#   python scripts/make-rescue-art.py      (then `npm run draw-art`)
import re

from artlib import FACE, INK, read, sparkle, star_path, svg, writer
from artlib import sticker as _sticker

R = writer('art/flat/rescue')
STEEL, GREY, TIRE = '#5a6472', '#d9dee5', '#3b3b44'
SKY, YELLOW, ORANGE, RED, RED_DARK, BLUE = '#bfe9ff', '#ffc93d', '#ff9a3d', '#ff5f57', '#d9433f', '#4da3ff'
FUR, FUR_LIGHT, FUR_DARK = '#ffa94f', '#fff0d9', '#e8822e'
S4, S6, S8 = (f'stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' for w in (4, 6, 8))

# ---- borrowed ---------------------------------------------------------------------------------
for name in ('wheel', 'fire-logs', 'flame', 'toy-car-red', 'toy-car-blue', 'toy-car-yellow'):
    R(name, read(f'garage/{name}'))
# The truck's trim, but with an empty reel: the hose is packed by the child.
R('truck-details', re.sub(r'<circle cx="118" cy="90" r="8"[^>]*/>', '<circle cx="118" cy="90" r="5" fill="#a9b3c0"/>', read('firetruck/details')))


def cloud(x, y, s):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="#fff"><circle cx="60" cy="60" r="44"/><circle cx="120" cy="44" r="58"/>'
            '<circle cx="185" cy="64" r="42"/><rect x="20" y="60" width="210" height="46" rx="23"/></g>')


SKY_BG = ('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#dff5ff"/></linearGradient></defs>'
          '<rect width="2000" height="1400" fill="url(#sky)"/>')

# ---- things to put on and pack ------------------------------------------------------------------
HELMET = (f'<path d="M12 104 Q100 76 188 104 Q196 124 176 128 Q100 108 24 128 Q4 124 12 104 Z" fill="{RED_DARK}" {S8}/>'
          f'<path d="M34 100 Q30 26 100 22 Q170 26 166 100 Q100 82 34 100 Z" fill="{RED}" {S8}/><path d="M92 24 Q100 6 108 24 L108 60 L92 60 Z" fill="{RED_DARK}" {S6}/>'
          f'<path d="M100 46 L126 56 Q126 86 100 98 Q74 86 74 56 Z" fill="{YELLOW}" {S6}/><path d="{star_path(100, 70, 13, 6)}" fill="#fff"/>')
R('helmet', svg(200, 140, HELMET))
COIL = (f'<circle cx="80" cy="80" r="68" fill="{YELLOW}" {S8}/><circle cx="80" cy="80" r="50" fill="none" stroke="{ORANGE}" stroke-width="7"/><circle cx="80" cy="80" r="33" fill="none" stroke="{ORANGE}" stroke-width="7"/>'
        f'<circle cx="80" cy="80" r="17" fill="{RED}" {S6}/>')
R('hose', svg(160, 160, COIL))


# ---- the ladder: each piece's joint is at its left end, in the middle ------------------------------
def ladder(name, long, high, rail):
    top, bottom = 8, high - 8
    rungs = ''.join(f'<path d="M{x} {top} L{x} {bottom}" stroke="{INK}" stroke-width="13"/><path d="M{x} {top} L{x} {bottom}" stroke="{GREY}" stroke-width="6"/>' for x in range(28, long - 10, 40))
    rails = ''.join(f'<rect x="4" y="{y - 6}" width="{long - 8}" height="12" rx="6" fill="{rail}" stroke="{INK}" stroke-width="5"/>' for y in (top + 2, bottom - 2))
    R(name, svg(long, high, rungs + rails))


ladder('ladder-base', 350, 64, '#f3f6fa')
ladder('ladder-top', 350, 48, YELLOW)
ladder('ladder-item', 350, 64, YELLOW)  # the one that waits to be packed
# The basket at its tip, seen from the side (its middle on the ladder's tip).
R('ladder-basket', svg(130, 90, (f'<path d="M10 20 L120 20 L108 82 L22 82 Z" fill="{RED}" {S8}/><path d="M44 24 L48 80 M86 24 L82 80" stroke="{RED_DARK}" stroke-width="8"/><rect x="5" y="10" width="120" height="18" rx="9" fill="{GREY}" {S6}/>')))

# ---- who and what needs help ------------------------------------------------------------------------
KITTEN = (f'<path d="M118 134 Q160 130 150 86 Q146 70 134 78" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/><path d="M118 134 Q160 130 150 86 Q146 70 134 78" fill="none" stroke="{FUR}" stroke-width="13" stroke-linecap="round"/>'
          f'<path d="M38 156 Q30 92 80 90 Q130 92 122 156 Z" fill="{FUR}" {S8}/><ellipse cx="80" cy="134" rx="24" ry="22" fill="{FUR_LIGHT}"/>'
          f'<ellipse cx="60" cy="156" rx="17" ry="11" fill="{FUR_LIGHT}" {S6}/><ellipse cx="100" cy="156" rx="17" ry="11" fill="{FUR_LIGHT}" {S6}/>'
          f'<path d="M28 48 L30 8 L62 26 Z M132 48 L130 8 L98 26 Z" fill="{FUR}" {S8}/><ellipse cx="80" cy="62" rx="58" ry="46" fill="{FUR}" {S8}/>'
          f'<path d="M80 20 L80 36 M64 22 L67 36 M96 22 L93 36" stroke="{FUR_DARK}" stroke-width="7" stroke-linecap="round"/>'
          f'<ellipse cx="80" cy="80" rx="26" ry="18" fill="{FUR_LIGHT}"/><circle cx="56" cy="62" r="10" fill="{INK}"/><circle cx="104" cy="62" r="10" fill="{INK}"/><circle cx="53" cy="58" r="3.5" fill="#fff"/><circle cx="101" cy="58" r="3.5" fill="#fff"/>'
          f'<path d="M74 74 L86 74 L80 81 Z" fill="#ff7f90" stroke="{INK}" stroke-width="3"/><path d="M68 86 Q74 92 80 84 Q86 92 92 86" fill="none" {S4}/>')
R('kitten', svg(170, 172, KITTEN))
KITE = (f'<path d="M85 190 Q60 220 88 244 Q112 262 88 288" fill="none" {S6}/>'
        + ''.join(f'<path d="M{x - 18} {y - 10} L{x + 18} {y + 10} L{x + 18} {y - 10} L{x - 18} {y + 10} Z" fill="{c}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>' for x, y, c in ((74, 222, YELLOW), (100, 262, BLUE)))
        + f'<path d="M85 8 L85 78 L12 78 Z" fill="{RED}"/><path d="M85 8 L158 78 L85 78 Z" fill="{YELLOW}"/><path d="M12 78 L85 78 L85 194 Z" fill="{BLUE}"/><path d="M158 78 L85 194 L85 78 Z" fill="#7bd148"/>'
        f'<path d="M85 8 L158 78 L85 194 L12 78 Z M85 8 L85 194 M12 78 L158 78" fill="none" {S8}/>')
R('kite', svg(170, 300, KITE))

# The big tree: a low branch reaching left (the kitten's), round leaves, a bare top twig (the kite's).
LEAF, LEAF2 = '#6cc04a', '#7fd05a'
R('tree', svg(800, 960, (
    f'<ellipse cx="500" cy="944" rx="200" ry="14" fill="{INK}" opacity="0.18"/>'
    f'<path d="M440 944 Q470 760 456 560 L560 560 Q556 760 590 944 Q515 920 440 944 Z" fill="#b07a45" {S8}/>'
    f'<path d="M480 600 Q330 500 60 520 Q36 500 62 484 Q330 460 520 540 Z" fill="#b07a45" {S8}/>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {S8}/>' for x, y, r, c in ((640, 420, 130, LEAF), (380, 330, 130, LEAF), (520, 230, 160, LEAF2), (520, 420, 140, LEAF2), (660, 280, 110, LEAF)))
    + f'<ellipse cx="86" cy="478" rx="34" ry="18" fill="{LEAF}" {S6}/><circle cx="470" cy="180" r="34" fill="#fff" opacity="0.3"/>')))

# ---- the hose in Bear's paws -------------------------------------------------------------------------
# The nozzle points right; it turns around its left third.
R('nozzle', svg(190, 80, (f'<rect x="8" y="22" width="86" height="36" rx="12" fill="{YELLOW}" {S8}/><path d="M88 16 L140 24 L140 56 L88 64 Z" fill="{RED}" {S8}/><rect x="136" y="14" width="40" height="52" rx="10" fill="{GREY}" {S8}/>')))
R('hose-line', svg(560, 220, (
    ''.join(f'<path d="M548 16 Q470 40 480 130 Q486 200 380 196 L8 180" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>' for c, w in ((INK, 32), (YELLOW, 18))))))

# ---- places ------------------------------------------------------------------------------------------
R('bg-station', svg(2000, 1400, (
    SKY_BG + cloud(120, 130, 0.9) + cloud(1640, 170, 0.9)
    + f'<path d="M0 780 Q300 640 640 720 L1400 720 Q1700 620 2000 750 L2000 960 L0 960 Z" fill="#9fdc7c" stroke="{INK}" stroke-width="7"/>'
    f'<rect x="420" y="330" width="1240" height="570" fill="#f0826f" {S8}/><rect x="390" y="296" width="1300" height="52" rx="14" fill="#fff3df" {S8}/>'
    f'<rect x="900" y="176" width="280" height="130" rx="14" fill="#f0826f" {S8}/><path d="M870 184 L1040 90 L1210 184 Z" fill="{BLUE}" {S8}/>'
    f'<path d="M1008 268 Q1006 214 1040 212 Q1074 214 1072 268 Z" fill="{YELLOW}" {S6}/><circle cx="1040" cy="276" r="9" fill="{INK}"/>'
    + ''.join(f'<rect x="{x}" y="430" width="350" height="470" rx="22" fill="#5b6c78" {S8}/><path d="M{x + 8} 462 L{x + 342} 462 M{x + 8} 500 L{x + 342} 500 M{x + 8} 538 L{x + 342} 538" stroke="{GREY}" stroke-width="26"/>' for x in (850, 1250))
    + f'<rect x="520" y="620" width="170" height="280" rx="18" fill="{YELLOW}" {S8}/><circle cx="662" cy="770" r="9" fill="{INK}"/><rect x="500" y="430" width="210" height="120" rx="14" fill="{SKY}" {S8}/>'
    f'<rect x="-20" y="896" width="2040" height="540" fill="#cfd6dd" stroke="{INK}" stroke-width="8"/>')))
R('bg-park', svg(2000, 1400, (
    SKY_BG + cloud(180, 160, 1) + cloud(1500, 120, 0.9)
    + f'<path d="M-20 720 Q300 560 700 660 Q1200 760 1600 600 Q1820 560 2020 640 L2020 1400 L-20 1400 Z" fill="#a8e27a" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M-20 860 Q500 800 1000 850 Q1500 890 2020 830 L2020 1400 L-20 1400 Z" fill="#7fcc52" stroke="{INK}" stroke-width="8"/>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="{c}"/>' for x, y, c in ((160, 1240, '#fff'), (420, 1290, YELLOW), (980, 1270, '#ff9fc6'), (1400, 1300, '#fff'), (1780, 1220, YELLOW), (1700, 930, '#ff9fc6'))))))


# ---- step icons ----------------------------------------------------------------------------------------
def icon(name, body, bg='#fff6e8'):
    R(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('ready', f'<g transform="translate(13 22) scale(0.32)">{HELMET}</g>')
icon('drive', (f'<path d="M14 56 L14 34 L52 34 L52 26 L66 26 L76 44 L76 56 Z" fill="{RED}" {S4}/><path d="M57 42 L57 31 L64 31 L69 42 Z" fill="{SKY}" {S4}/><rect x="53" y="18" width="12" height="8" rx="3" fill="{BLUE}" {S4}/>'
               f'<circle cx="28" cy="60" r="8" fill="{TIRE}" {S4}/><circle cx="62" cy="60" r="8" fill="{TIRE}" {S4}/>'))
icon('ladder', (f'<g transform="rotate(20 45 45)"><path d="M34 14 L34 76 M56 14 L56 76" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M34 24 L56 24 M34 38 L56 38 M34 52 L56 52 M34 66 L56 66" stroke="{INK}" stroke-width="7"/>'
                f'<path d="M34 14 L34 76 M56 14 L56 76" stroke="{YELLOW}" stroke-width="4" stroke-linecap="round"/></g>'))
icon('spray', f'<path d="M45 14 Q68 44 66 56 Q62 74 45 74 Q28 74 24 56 Q22 44 45 14 Z" fill="{BLUE}" {S4}/><path d="M36 54 Q38 64 46 65" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')


# ---- stickers --------------------------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(R, name, body, bg)


sticker('sticker-helmet', f'<g transform="translate(30 60) scale(0.9)">{HELMET}</g>', '#e8f6ff')
sticker('sticker-kitten', f'<g transform="translate(44 36) scale(0.92)">{KITTEN}</g>', '#efffe6')
sticker('sticker-kite', f'<g transform="translate(66 34) rotate(10 60 80) scale(0.6)">{KITE}</g>' + sparkle(62, 78, 12, YELLOW), '#e2f4ff')
sticker('sticker-drop', f'<path d="M120 42 Q182 122 176 152 Q166 198 120 198 Q74 198 64 152 Q58 122 120 42 Z" fill="#5cb8ff" {S8}/>' + FACE(120, 146, 2), '#fff1e0')
print('rescue art written to art/flat/rescue')
