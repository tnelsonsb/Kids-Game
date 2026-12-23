# Creates the AIRPORT pictures: art/flat/airport/ (group "airport"): Bear's plane, its door and landing
# wheels, the bag cart, three bags (and who is in one of them), the stairs, clouds, stars, a balloon, what
# stands along the runway, the three places, Bear's pilot cap, step icons, stickers.
# The passengers are the farm's animals (group "farm").
# Run from the project folder:
#   python scripts/make-airport-art.py      (then `npm run draw-art`)
from artlib import INK, read, sparkle, svg, writer
from artlib import sticker as _sticker

R = writer('art/flat/airport')
STEEL, GREY, DARK = '#5a6472', '#d9dee5', '#3b3b44'
SKY, YELLOW, ORANGE, RED, RED_DARK, BLUE, BLUE_DARK = '#bfe9ff', '#ffc93d', '#ff9a3d', '#ff5f57', '#d9433f', '#4da3ff', '#2f7fd6'
LEAF, LEAF2, TAR = '#6cc04a', '#7fd05a', '#8b95a3'
S4, S6, S8 = (f'stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' for w in (4, 6, 8))

R('tree', read('city/tree'))

# ---- the plane (900 x 430, its wheels on the bottom edge; x 450 = its middle; the body's middle line at y 235) ----
R('plane-back', svg(900, 430, f'<path d="M170 150 L720 150 L740 320 L170 320 Z" fill="#4c6f9c" {S6}/>'))
oval = lambda x, y, a, b: f'M{x + a} {y} A{a} {b} 0 0 0 {x - a} {y} A{a} {b} 0 0 0 {x + a} {y} Z'
HOLES = ' '.join([oval(260, 213, 43, 45), oval(355, 213, 43, 45), oval(450, 213, 43, 45), oval(665, 205, 52, 44), 'M583 173 L583 315 L513 315 L513 173 Z'])
R('plane', svg(900, 430, (
    f'<path d="M60 205 L10 25 L90 25 L180 168 Z" fill="{RED}" {S8}/>'
    f'<path d="M20 215 Q190 120 450 120 L610 120 Q800 125 850 235 Q800 345 610 350 L450 350 Q190 345 20 215 Z {HOLES}" fill="#ffffff" {S8}/>'
    f'<path d="M96 268 Q220 344 450 350 L610 350 Q760 344 826 280 Z" fill="{BLUE}" {S6}/>'
    + ''.join(f'<path d="{oval(x, y, a, b)}" fill="none" stroke="{INK}" stroke-width="16"/><path d="{oval(x, y, a, b)}" fill="none" stroke="{YELLOW}" stroke-width="9"/>' for x, y, a, b in ((260, 213, 43, 45), (355, 213, 43, 45), (450, 213, 43, 45), (665, 205, 52, 44)))
    + f'<path d="M70 200 L150 200 L110 238 L40 238 Z" fill="{RED}" {S6}/>'
    f'<rect x="300" y="336" width="130" height="58" rx="28" fill="{YELLOW}" {S6}/><path d="M480 300 L320 300 L230 366 L330 366 Z" fill="{RED}" {S8}/>')))
R('door', svg(76, 148, f'<rect x="4" y="4" width="68" height="140" rx="16" fill="#ffffff" {S6}/><circle cx="56" cy="82" r="6" fill="{YELLOW}" {S4}/>'))
R('gear', svg(80, 100, f'<rect x="33" y="4" width="14" height="60" fill="{GREY}" {S4}/><circle cx="40" cy="70" r="27" fill="{DARK}" {S6}/><circle cx="40" cy="70" r="11" fill="#fff" {S4}/>'))
R('cap', svg(190, 116, (
    f'<path d="M10 52 Q12 14 95 12 Q178 14 180 52 Q160 74 95 74 Q30 74 10 52 Z" fill="{BLUE_DARK}" {S8}/><path d="M30 60 L160 60 L158 90 L32 90 Z" fill="#26476f" {S6}/>'
    f'<path d="M34 88 Q95 80 156 88 Q150 108 95 108 Q40 108 34 88 Z" fill="{DARK}" {S6}/><circle cx="95" cy="56" r="16" fill="{YELLOW}" {S4}/>')))

# ---- the bags and their cart (900 x 200: its deck's top at y 78) ---------------------------------------------------
def bag(name, w, h, color, dark, extra=''):
    R(name, svg(w, h, (
        f'<path d="M{w * .36} {h * .2} L{w * .36} {h * .06} L{w * .64} {h * .06} L{w * .64} {h * .2}" fill="none" stroke="{INK}" stroke-width="{h * .075 + 8}" stroke-linejoin="round"/><path d="M{w * .36} {h * .2} L{w * .36} {h * .06} L{w * .64} {h * .06} L{w * .64} {h * .2}" fill="none" stroke="{dark}" stroke-width="{h * .075}" stroke-linejoin="round"/>'
        f'<rect x="6" y="{h * .18}" width="{w - 12}" height="{h * .82 - 6}" rx="{h * .13}" fill="{color}" {S8}/>'
        + ''.join(f'<rect x="{w * x}" y="{h * .18}" width="{w * .09}" height="{h * .82 - 6}" fill="{dark}" {S4}/>' for x in (.18, .73)) + extra)))


bag('bag-big', 290, 300, BLUE, BLUE_DARK, f'<circle cx="145" cy="180" r="34" fill="#fff" {S6}/><circle cx="145" cy="180" r="16" fill="{RED}"/>')
bag('bag-middle', 216, 216, YELLOW, ORANGE, f'<circle cx="108" cy="132" r="22" fill="#fff" {S6}/>')
bag('bag-small', 144, 140, '#ff8fc0', '#d95f98')
R('cart', svg(900, 200, f'<path d="M868 118 L896 118" stroke="{INK}" stroke-width="22"/><rect x="24" y="78" width="840" height="56" rx="16" fill="{ORANGE}" {S8}/><path d="M44 106 L844 106" stroke="#fff" stroke-width="10" stroke-dasharray="40 26"/>'))
R('cart-wheel', svg(110, 110, f'<circle cx="55" cy="55" r="49" fill="{DARK}" {S6}/><circle cx="55" cy="55" r="26" fill="{YELLOW}" {S6}/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="{INK}"/>' for x, y in ((55, 40), (70, 55), (55, 70), (40, 55)))))
R('duck', svg(120, 150, (
    f'<ellipse cx="42" cy="142" rx="15" ry="6" fill="{ORANGE}" {S4}/><ellipse cx="80" cy="142" rx="15" ry="6" fill="{ORANGE}" {S4}/>'
    f'<path d="M36 90 Q8 74 22 42 Q34 12 62 12 Q96 14 102 48 Q104 74 88 90 Q108 106 102 124 Q92 140 61 140 Q30 140 20 124 Q14 106 36 90 Z" fill="#ffd84d" {S8}/><path d="M52 14 Q50 2 62 4" fill="none" {S6}/><path d="M24 104 Q36 108 34 126 M98 104 Q86 108 88 126" fill="none" {S4}/>'
    f'<circle cx="44" cy="50" r="7" fill="{INK}"/><circle cx="80" cy="50" r="7" fill="{INK}"/><path d="M40 68 Q62 56 84 68 Q78 86 62 86 Q46 86 40 68 Z" fill="{ORANGE}" {S6}/>')))
# The stairs, seen from the front: they go up away from us, to the door.
R('stairs', svg(200, 230, (
    ''.join(f'<rect x="{30 - i * 4}" y="{40 + i * 36}" width="{140 + i * 8}" height="40" rx="6" fill="{"#ffffff" if i % 2 else GREY}" {S6}/>' for i in range(5))
    + f'<path d="M26 30 L8 218" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M26 30 L8 218" stroke="{RED}" stroke-width="11" stroke-linecap="round"/><path d="M174 30 L192 218" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M174 30 L192 218" stroke="{RED}" stroke-width="11" stroke-linecap="round"/>')))

# ---- along the runway, and up in the sky ------------------------------------------------------------------------------
R('dash', svg(150, 26, '<path d="M14 2 L148 2 L136 24 L2 24 Z" fill="#ffffff"/>'))
R('lamp', svg(60, 80, f'<rect x="22" y="36" width="16" height="42" fill="{STEEL}" {S4}/><circle cx="30" cy="24" r="19" fill="{YELLOW}" {S4}/>'))
R('palm', svg(280, 360, (
    f'<path d="M130 356 Q150 230 128 110 L156 106 Q182 230 170 356 Z" fill="#b98a55" {S6}/>'
    + ''.join(f'<path d="{d}" fill="{c}" {S6}/>' for d, c in (('M142 108 Q70 40 10 110 Q80 84 142 112 Z', LEAF), ('M142 108 Q210 40 270 110 Q200 84 142 112 Z', LEAF), ('M142 108 Q90 110 50 190 Q110 150 146 114 Z', LEAF2), ('M142 108 Q200 110 236 190 Q180 150 138 114 Z', LEAF2), ('M142 108 Q110 40 142 8 Q180 40 146 108 Z', LEAF2)))
    + f'<circle cx="128" cy="122" r="13" fill="#8a5a34" {S4}/><circle cx="156" cy="124" r="13" fill="#8a5a34" {S4}/>')))
R('umbrella', svg(280, 250, (
    f'<rect x="133" y="70" width="14" height="172" fill="#fff" {S4}/><path d="M12 116 Q30 18 140 14 Q250 18 268 116 Z" fill="{RED}" {S8}/><path d="M92 116 Q96 40 140 14 Q184 40 188 116 Z" fill="#fff" {S6}/><path d="M160 240 L250 240 L262 204" fill="none" stroke="{INK}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>')))
R('windsock', svg(190, 270, f'<rect x="20" y="20" width="14" height="246" fill="{STEEL}" {S4}/><path d="M34 26 L180 44 L180 78 L34 96 Z" fill="{ORANGE}" {S6}/><path d="M76 32 L76 90 M126 38 L126 84" stroke="#fff" stroke-width="20"/>'))


def cloud(w, h, balls):
    c = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff"/>' for x, y, r in balls)
    return svg(w, h, c)


R('cloud-1', cloud(440, 230, ((84, 150, 62), (170, 104, 84), (270, 96, 78), (352, 150, 66), (220, 160, 66))))
R('cloud-2', cloud(320, 180, ((66, 118, 48), (140, 80, 64), (220, 88, 56), (258, 124, 44), (160, 126, 48))))
STAR = 'M75 10 L94 52 L140 57 L106 88 L116 134 L75 110 L34 134 L44 88 L10 57 L56 52 Z'
R('star', svg(150, 146, f'<path d="{STAR}" fill="{YELLOW}" {S8}/>'))
R('balloon', svg(260, 370, (
    f'<path d="M92 262 L104 306 M168 262 L156 306" {S6}/><path d="M130 10 Q246 14 246 126 Q240 210 172 266 L88 266 Q20 210 14 126 Q14 14 130 10 Z" fill="{RED}" {S8}/>'
    f'<path d="M130 10 Q190 60 184 140 Q180 220 152 266 L108 266 Q80 220 76 140 Q70 60 130 10 Z" fill="{YELLOW}" {S6}/><rect x="96" y="304" width="68" height="54" rx="10" fill="#c98f55" {S6}/>')))


# ---- places (stage = 100 less) -------------------------------------------------------------------------------------------
def puffy(x, y, s):
    return f'<g transform="translate({x} {y}) scale({s})" fill="#fff"><circle cx="60" cy="60" r="44"/><circle cx="120" cy="44" r="58"/><circle cx="185" cy="64" r="42"/><rect x="20" y="60" width="210" height="46" rx="23"/></g>'


SKY_BG = ('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#dff5ff"/></linearGradient></defs>'
          '<rect width="2000" height="1400" fill="url(#sky)"/>')
HILL = f'<path d="M-20 740 Q400 600 800 690 Q1200 760 1600 640 Q1820 600 2020 670 L2020 1400 L-20 1400 Z" fill="#a8e27a" stroke="{INK}" stroke-width="8"/>'
TOWER = lambda x, y: (f'<path d="M{x - 40} {y} L{x - 28} {y - 330} L{x + 28} {y - 330} L{x + 40} {y} Z" fill="#fff" {S8}/><path d="M{x - 80} {y - 330} L{x - 100} {y - 430} L{x + 100} {y - 430} L{x + 80} {y - 330} Z" fill="{SKY}" {S8}/>'
                      f'<rect x="{x - 112}" y="{y - 458}" width="224" height="34" rx="14" fill="{RED}" {S8}/><path d="M{x} {y - 458} L{x} {y - 510}" {S6}/><circle cx="{x}" cy="{y - 514}" r="10" fill="{RED}" {S4}/>')
R('bg-apron', svg(2000, 1400, (
    SKY_BG + puffy(700, 170, 0.9) + puffy(1500, 230, 0.8) + HILL + TOWER(420, 860)
    + f'<rect x="560" y="640" width="900" height="220" rx="16" fill="#fff0d6" {S8}/><path d="M520 650 Q1010 500 1500 650 Z" fill="{BLUE}" {S8}/>'
    + ''.join(f'<rect x="{x}" y="690" width="120" height="90" rx="12" fill="{SKY}" {S6}/>' for x in (610, 770, 1130, 1290)) + f'<rect x="940" y="690" width="140" height="170" rx="12" fill="{RED}" {S6}/>'
    + f'<rect x="-20" y="856" width="2040" height="580" fill="#cfd5de" stroke="{INK}" stroke-width="8"/><path d="M-20 1080 L2020 1080" stroke="{YELLOW}" stroke-width="16"/>')))
R('bg-runway', svg(2000, 1400, (
    SKY_BG + puffy(420, 190, 1) + puffy(1300, 150, 0.8) + HILL + f'<rect x="-20" y="840" width="2040" height="600" fill="#7fcc52" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="-20" y="920" width="2040" height="260" fill="{TAR}" stroke="{INK}" stroke-width="8"/><path d="M-20 938 L2020 938 M-20 1162 L2020 1162" stroke="#fff" stroke-width="10"/>')))
R('bg-sky', svg(2000, 1400, (
    SKY_BG + f'<rect x="-20" y="1130" width="2040" height="300" fill="#6cc3f5"/><path d="M200 1220 Q420 1130 700 1210 Q880 1260 640 1330 Q300 1370 200 1220 Z M1200 1250 Q1420 1160 1700 1230 Q1840 1300 1560 1340 Q1240 1350 1200 1250 Z" fill="{LEAF2}" {S6}/>')))


# ---- step icons --------------------------------------------------------------------------------------------------------
def icon(name, body, bg='#fff6e8'):
    R(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


def mini(x, y, s, turn=0):
    return (f'<g transform="translate({x} {y}) rotate({turn}) scale({s})"><path d="M-30 -4 L-36 -26 L-24 -26 L-14 -8 Z" fill="{RED}" {S4}/><path d="M-34 0 Q-10 -14 18 -12 Q34 -8 36 2 Q32 12 16 12 L-10 12 Q-28 8 -34 0 Z" fill="#fff" {S4}/>'
            f'<path d="M10 4 L-8 4 L-20 22 L-8 22 Z" fill="{RED}" {S4}/><circle cx="20" cy="-2" r="4" fill="{BLUE}"/><circle cx="6" cy="-3" r="3.4" fill="{BLUE}"/><circle cx="-6" cy="-3" r="3.4" fill="{BLUE}"/></g>')


icon('bags', (f'<rect x="14" y="48" width="14" height="14" rx="3" fill="#ff8fc0" {S4}/><rect x="31" y="38" width="19" height="24" rx="4" fill="{YELLOW}" {S4}/><rect x="53" y="26" width="24" height="36" rx="5" fill="{BLUE}" {S4}/><path d="M12 65 L78 65" {S6}/>'))
icon('board', (f'<path d="M20 70 L20 58 L34 58 L34 46 L48 46 L48 34 L66 34 L66 70 Z" fill="{GREY}" {S4}/><path d="M24 40 Q32 16 50 20" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M24 40 Q32 16 50 20" fill="none" stroke="#4fc05a" stroke-width="5" stroke-linecap="round"/><path d="M46 12 L60 22 L46 30 Z" fill="#4fc05a" {S4}/>'))
icon('takeoff', mini(46, 38, 0.86, -22) + f'<path d="M16 68 L74 68" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>', '#e8f6ff')
icon('fly', f'<g transform="translate(12 10) scale(0.44)"><path d="{STAR}" fill="{YELLOW}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/></g><circle cx="38" cy="62" r="9" fill="#fff" {S4}/><circle cx="62" cy="62" r="9" fill="#fff" {S4}/><circle cx="50" cy="56" r="12" fill="#fff" {S4}/>', '#d4efff')
icon('land', mini(46, 38, 0.86, 14) + f'<path d="M16 70 L74 70" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>', '#eaffdf')


# ---- stickers -------------------------------------------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(R, name, body, bg)


sticker('sticker-plane', mini(120, 122, 2.4, -14), '#d8f0ff')
sticker('sticker-duck', (f'<g transform="translate(76 26) scale(0.76)"><path d="M34 148 L34 96 Q8 74 22 42 Q34 12 62 12 Q96 14 102 48 Q104 78 88 96 L90 148 Z" fill="#ffd84d" {S8}/><circle cx="44" cy="50" r="7" fill="{INK}"/><circle cx="80" cy="50" r="7" fill="{INK}"/><path d="M40 68 Q62 56 84 68 Q78 86 62 86 Q46 86 40 68 Z" fill="{ORANGE}" {S6}/></g>'
                         f'<rect x="56" y="116" width="130" height="76" rx="14" fill="{RED}" {S8}/><rect x="78" y="116" width="14" height="76" fill="{RED_DARK}"/><rect x="150" y="116" width="14" height="76" fill="{RED_DARK}"/>'), '#fff1c9')
sticker('sticker-cap', (f'<g transform="translate(26 62)"><path d="M10 52 Q12 14 95 12 Q178 14 180 52 Q160 74 95 74 Q30 74 10 52 Z" fill="{BLUE_DARK}" {S8}/><path d="M30 60 L160 60 L158 90 L32 90 Z" fill="#26476f" {S6}/><path d="M34 88 Q95 80 156 88 Q150 108 95 108 Q40 108 34 88 Z" fill="{DARK}" {S6}/><circle cx="95" cy="56" r="16" fill="{YELLOW}" {S4}/></g>'), '#ffe9e0')
sticker('sticker-star', (f'<g transform="translate(52 28) scale(0.92)"><path d="{STAR}" fill="{YELLOW}" {S8}/></g>' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" {S6}/>' for x, y, r in ((82, 168, 22), (158, 168, 22), (120, 160, 30)))) + sparkle(62, 62, 12, '#fff'), '#cfeaff')
print('airport art written to art/flat/airport')
