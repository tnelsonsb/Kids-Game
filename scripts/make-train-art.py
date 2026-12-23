# Creates the TRAIN YARD pictures: art/flat/train/ (group "train"): the engine, the train cars, the
# rails, Bear's cap, the box of apples, the bridge, the tunnel, the three places, step icons, stickers.
# The passengers are the farm's animals (group "farm"), a house is borrowed from the city.
# Run from the project folder:
#   python scripts/make-train-art.py      (then `npm run draw-art`)
from artlib import FACE, INK, read, sparkle, svg, writer
from artlib import sticker as _sticker

R = writer('art/flat/train')
STEEL, GREY, DARK = '#5a6472', '#d9dee5', '#3b3b44'
SKY, YELLOW, ORANGE, RED, RED_DARK, BLUE, BLUE_DARK = '#bfe9ff', '#ffc93d', '#ff9a3d', '#ff5f57', '#d9433f', '#4da3ff', '#2f7fd6'
LEAF, LEAF2, STONE, STONE_DARK = '#6cc04a', '#7fd05a', '#cfc6bb', '#a89c90'
S4, S6, S8 = (f'stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' for w in (4, 6, 8))

R('house', read('city/house-1'))
R('tree', read('city/tree'))

# ---- the engine (460 x 310, its wheels on the bottom edge; x 230 = its middle) ---------------------
# (Its wheels are separate, so they can turn.)
R('engine-back', svg(460, 310, f'<rect x="36" y="60" width="136" height="180" rx="8" fill="#355f96" {S6}/><rect x="60" y="140" width="24" height="70" rx="8" fill="#2a4a78"/>'))
R('engine', svg(460, 310, (
    f'<path d="M398 288 L452 288 L398 226 Z" fill="{RED}" {S6}/><rect x="30" y="232" width="380" height="34" rx="8" fill="{DARK}" {S6}/>'
    f'<path d="M340 118 L334 64 L320 40 L320 26 L386 26 L386 40 L372 64 L366 118 Z" fill="{RED}" {S8}/>'
    f'<path d="M240 118 Q240 82 268 82 Q296 82 296 118 Z" fill="{YELLOW}" {S6}/>'
    f'<rect x="170" y="108" width="232" height="128" rx="34" fill="{BLUE}" {S8}/><rect x="210" y="108" width="16" height="128" fill="{YELLOW}"/><rect x="306" y="108" width="16" height="128" fill="{YELLOW}"/>'
    f'<rect x="384" y="118" width="28" height="108" rx="12" fill="{STEEL}" {S6}/><circle cx="410" cy="148" r="15" fill="#fff3b0" {S6}/>'
    f'<path d="M28 58 L176 58 L176 240 L28 240 Z M56 82 L56 158 L150 158 L150 82 Z" fill="{BLUE}" {S8}/>'
    f'<rect x="12" y="36" width="180" height="26" rx="12" fill="{RED}" {S8}/><path d="M50 200 L154 200" stroke="{YELLOW}" stroke-width="10" stroke-linecap="round"/>')))
spokes = ''.join(f'<path d="M50 50 L{x} {y}" stroke="{INK}" stroke-width="9"/><path d="M50 50 L{x} {y}" stroke="{RED}" stroke-width="5"/>' for x, y in ((50, 14), (84, 39), (71, 79), (29, 79), (16, 39)))
R('wheel', svg(100, 100, f'<circle cx="50" cy="50" r="45" fill="#ffd9d2" {S6}/><circle cx="50" cy="50" r="38" fill="none" stroke="{RED}" stroke-width="11"/>{spokes}<circle cx="50" cy="50" r="10" fill="{YELLOW}" {S4}/>'))

# ---- a train car (380 x 180; white = it takes the color): the far side, and the near side in front of the riders ----
R('car-back', svg(380, 180, f'<rect x="46" y="30" width="288" height="100" rx="8" fill="#b98a5c" {S6}/>'))
R('car', svg(380, 180, (
    f'<rect x="326" y="118" width="50" height="16" rx="8" fill="{STEEL}" {S4}/><rect x="52" y="112" width="276" height="30" rx="8" fill="{DARK}" {S6}/>'
    f'<rect x="42" y="38" width="296" height="88" rx="12" fill="#ffffff" {S8}/><path d="M116 42 L116 122 M190 42 L190 122 M264 42 L264 122" stroke="#d5dae2" stroke-width="7"/><rect x="34" y="28" width="312" height="22" rx="10" fill="#fff3d6" {S6}/>')))

APPLES = (''.join(f'<circle cx="{x}" cy="{y}" r="24" fill="{RED}" {S6}/><circle cx="{x - 8}" cy="{y - 8}" r="6" fill="#fff" opacity="0.6"/><path d="M{x} {y - 22} q3 -10 10 -14" fill="none" {S4}/>' for x, y in ((46, 50), (118, 50), (82, 36), (62, 62), (104, 62)))
          + f'<rect x="12" y="66" width="140" height="82" rx="10" fill="#dfa262" {S8}/><path d="M16 94 L148 94 M16 122 L148 122" stroke="#b77b41" stroke-width="6"/>')
R('apples', svg(164, 156, APPLES))
CAP = (f'<path d="M22 84 Q14 22 95 18 Q176 22 168 84 Z" fill="{BLUE}" {S8}/><path d="M60 26 L52 80 M95 20 L95 80 M130 26 L138 80" stroke="#fff" stroke-width="8"/>'
       f'<path d="M18 78 L172 78 L172 96 L18 96 Z" fill="{BLUE_DARK}" {S6}/><path d="M90 92 Q160 88 186 108 Q150 118 92 106 Z" fill="{BLUE_DARK}" {S6}/>')
R('cap', svg(190, 124, CAP))

# ---- the rails: 240 repeats; a little wider, so two pieces never show a gap. The near rail's top is at y 62 ------
R('track', svg(248, 90, (
    ''.join(f'<path d="M{x} 28 L{x + 34} 28 L{x + 30} 78 L{x - 8} 78 Z" fill="#a87447" stroke="{INK}" stroke-width="4"/>' for x in (-56, 24, 104, 184))
    + ''.join(f'<rect x="-10" y="{y}" width="270" height="{h}" fill="{GREY}" stroke="{INK}" stroke-width="4"/>' for y, h in ((30, 7), (58, 10))))))

# ---- along the way -------------------------------------------------------------------------------------------------
R('bush', svg(240, 140, ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {S6}/>' for x, y, r, c in ((56, 92, 42, LEAF), (184, 92, 42, LEAF), (120, 76, 60, LEAF2)))))
# The river that crosses the meadow, under the rails (y 150 in the picture = the near rail).
R('river', svg(1500, 560, (
    f'<path d="M330 6 Q250 160 120 300 Q40 420 30 556 L1470 556 Q1460 420 1380 300 Q1250 160 1170 6 Z" fill="#d9bd86" {S8}/>'
    f'<path d="M370 6 Q300 160 180 300 Q96 420 90 556 L1410 556 Q1404 420 1320 300 Q1200 160 1130 6 Z" fill="#5cb8ff" {S6}/>'
    + ''.join(f'<path d="M{x} {y} q30 -18 60 0 q30 18 60 0" fill="none" stroke="#d8f1ff" stroke-width="9" stroke-linecap="round"/>' for x, y in ((420, 330), (760, 400), (1040, 320), (300, 480), (980, 500), (640, 260))))))
R('bridge', svg(1400, 250, (
    ''.join(f'<rect x="{x}" y="70" width="70" height="172" rx="8" fill="{STONE}" {S8}/><path d="M{x + 8} 110 L{x + 62} 110 M{x + 8} 154 L{x + 62} 154 M{x + 8} 198 L{x + 62} 198" stroke="{STONE_DARK}" stroke-width="6"/>' for x in (250, 665, 1080))
    + f'<path d="M20 62 Q220 -46 460 62 M460 62 Q700 -46 940 62 M940 62 Q1180 -46 1380 62" fill="none" stroke="{INK}" stroke-width="28"/><path d="M20 62 Q220 -46 460 62 M460 62 Q700 -46 940 62 M940 62 Q1180 -46 1380 62" fill="none" stroke="{RED}" stroke-width="15"/>'
    f'<rect x="6" y="52" width="1388" height="36" rx="10" fill="{RED}" {S8}/>')))
# The tunnel: a hill in front of the train with three openings (real holes) to see it go by, and the dark behind it.
HOLES = (430, 850, 1270)  # their middles
# (Drawn the other way round than the hill: that makes them holes.)
hole = lambda x: f'M{x + 125} 560 L{x + 125} 440 Q{x + 125} 330 {x} 330 Q{x - 125} 330 {x - 125} 440 L{x - 125} 560 Z'
R('tunnel', svg(1700, 700, (
    f'<path d="M24 676 L30 420 Q60 150 420 120 Q640 -30 960 60 Q1300 40 1440 180 Q1660 220 1676 676 Z {" ".join(hole(x) for x in HOLES)}" fill="{LEAF2}" {S8}/>'
    + ''.join(f'<path d="{hole(x)}" fill="none" stroke="{INK}" stroke-width="44" stroke-linejoin="round"/><path d="{hole(x)}" fill="none" stroke="{STONE}" stroke-width="30" stroke-linejoin="round"/>' for x in HOLES)
    + ''.join(f'<rect x="{x}" y="300" width="74" height="380" rx="26" fill="{STONE}" {S8}/>' for x in (8, 1618))
    + ''.join(f'<circle cx="{x}" cy="{y}" r="12" fill="{c}"/>' for x, y, c in ((300, 250, '#fff'), (640, 180, YELLOW), (1060, 200, '#ff9fc6'), (1420, 300, '#fff'))))))
R('tunnel-dark', svg(1260, 290, '<rect width="1260" height="290" fill="#3b2f52"/>'))


# ---- places (the near rail at y 960 = stage 860) ---------------------------------------------------------------------
def cloud(x, y, s):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="#fff"><circle cx="60" cy="60" r="44"/><circle cx="120" cy="44" r="58"/>'
            '<circle cx="185" cy="64" r="42"/><rect x="20" y="60" width="210" height="46" rx="23"/></g>')


SKY_BG = ('<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#dff5ff"/></linearGradient></defs>'
          '<rect width="2000" height="1400" fill="url(#sky)"/>')
HILLS = (f'<path d="M-20 720 Q400 560 800 660 Q1200 740 1600 610 Q1820 570 2020 640 L2020 1400 L-20 1400 Z" fill="#a8e27a" stroke="{INK}" stroke-width="8"/>'
         f'<rect x="-20" y="860" width="2040" height="560" fill="#7fcc52" stroke="{INK}" stroke-width="8"/>')
BED = f'<rect x="-20" y="912" width="2040" height="78" fill="#d9c6a0" stroke="{INK}" stroke-width="6"/>'
R('bg-ride', svg(2000, 1400, SKY_BG + cloud(420, 190, 1) + cloud(1300, 150, 0.8) + HILLS + BED))
R('bg-yard', svg(2000, 1400, (
    SKY_BG + cloud(330, 150, 0.9) + cloud(1500, 170, 0.9) + HILLS
    + f'<path d="M300 860 L300 520 Q640 330 980 520 L980 860 Z" fill="#e7a06a" {S8}/><path d="M270 540 Q640 320 1010 540" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/><path d="M270 540 Q640 320 1010 540" fill="none" stroke="{RED}" stroke-width="26" stroke-linecap="round"/>'
    + ''.join(f'<path d="M{x} 860 L{x} 660 Q{x} 580 {x + 125} 580 Q{x + 250} 580 {x + 250} 660 L{x + 250} 860 Z" fill="#5b6c78" {S8}/>' for x in (350, 680))
    + f'<rect x="1430" y="640" width="26" height="220" fill="{STEEL}" {S6}/><rect x="1470" y="640" width="26" height="220" fill="{STEEL}" {S6}/><rect x="1370" y="470" width="190" height="180" rx="24" fill="{BLUE}" {S8}/><path d="M1355 480 L1465 400 L1575 480 Z" fill="{RED}" {S8}/>'
    + BED + f'<rect x="-20" y="990" width="2040" height="440" fill="#d8c7a6" stroke="{INK}" stroke-width="8"/>')))
R('bg-station', svg(2000, 1400, (
    SKY_BG + cloud(300, 130, 0.9) + cloud(1560, 150, 0.9) + HILLS
    + f'<rect x="560" y="520" width="880" height="350" fill="#fff0d6" {S8}/><path d="M500 530 L640 380 L1360 380 L1500 530 Z" fill="{RED}" {S8}/>'
    f'<rect x="900" y="300" width="200" height="150" fill="#fff0d6" {S8}/><path d="M870 310 L1000 210 L1130 310 Z" fill="{RED}" {S8}/><circle cx="1000" cy="372" r="46" fill="#fff" {S8}/><path d="M1000 372 L1000 342 M1000 372 L1022 384" {S6}/>'
    f'<rect x="920" y="640" width="160" height="230" rx="16" fill="{BLUE}" {S8}/>'
    + ''.join(f'<rect x="{x}" y="620" width="150" height="130" rx="12" fill="{SKY}" {S8}/>' for x in (640, 1210))
    + BED + f'<rect x="-20" y="990" width="2040" height="440" fill="#dfe3ea" stroke="{INK}" stroke-width="8"/><rect x="-20" y="1000" width="2040" height="26" fill="{YELLOW}"/>')))


# ---- step icons --------------------------------------------------------------------------------------------------------
def icon(name, body, bg='#fff6e8'):
    R(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('hitch', (f'<rect x="12" y="34" width="28" height="22" rx="4" fill="{RED}" {S4}/><rect x="50" y="34" width="28" height="22" rx="4" fill="{YELLOW}" {S4}/><path d="M40 48 L50 48" stroke="{INK}" stroke-width="7"/>'
               + ''.join(f'<circle cx="{x}" cy="60" r="6" fill="{DARK}" {S4}/>' for x in (20, 33, 57, 70))))
icon('load', (f'<rect x="16" y="50" width="58" height="18" rx="5" fill="{BLUE}" {S4}/><circle cx="28" cy="71" r="6" fill="{DARK}" {S4}/><circle cx="62" cy="71" r="6" fill="{DARK}" {S4}/>'
              f'<path d="M45 14 L45 38 M34 29 L45 41 L56 29" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M45 14 L45 38 M34 29 L45 41 L56 29" fill="none" stroke="#4fc05a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'))
MINI = (f'<path d="M14 54 L14 26 L38 26 L38 36 L70 36 L74 54 Z" fill="{BLUE}" {S4}/><rect x="10" y="20" width="32" height="8" rx="4" fill="{RED}" {S4}/><path d="M56 36 L54 22 L68 22 L66 36 Z" fill="{RED}" {S4}/><rect x="19" y="32" width="13" height="11" fill="{SKY}" {S4}/>'
        f'<circle cx="26" cy="60" r="9" fill="{YELLOW}" {S4}/><circle cx="46" cy="62" r="7" fill="{YELLOW}" {S4}/><circle cx="64" cy="62" r="7" fill="{YELLOW}" {S4}/>')
icon('ride', MINI)
icon('arrive', (f'<path d="M12 42 L45 18 L78 42 Z" fill="{RED}" {S4}/><rect x="19" y="42" width="52" height="28" fill="#fff" {S4}/><circle cx="45" cy="33" r="6" fill="#fff" {S4}/><path d="M38 70 L38 52 L52 52 L52 70 Z" fill="{BLUE}" {S4}/>'))


# ---- stickers -------------------------------------------------------------------------------------------------------------
def sticker(name, body, bg='#fff6ea'):
    _sticker(R, name, body, bg)


HEN = (f'<path d="M96 46 Q92 24 106 32 Q112 14 122 30 Q136 18 136 40 Z" fill="{RED}" {S6}/><path d="M58 130 Q40 96 70 104 Q82 40 118 40 Q156 44 154 104 Q152 142 110 142 Q74 144 58 130 Z" fill="#fff" {S8}/>'
       f'<circle cx="104" cy="72" r="6" fill="{INK}"/><circle cx="132" cy="72" r="6" fill="{INK}"/><path d="M110 82 L128 82 L119 96 Z" fill="{ORANGE}" {S4}/>')
sticker('sticker-engine', f'<g transform="translate(26 24) scale(2.1)">{MINI}</g>', '#e8f6ff')
sticker('sticker-hen', f'<g transform="translate(12 14)">{HEN}</g><rect x="54" y="156" width="134" height="24" rx="12" fill="{BLUE}" {S8}/>', '#fff1c9')
sticker('sticker-apples', f'<g transform="translate(38 42)">{APPLES}</g>', '#efffe6')
sticker('sticker-tunnel', (f'<path d="M36 176 Q40 60 120 56 Q200 60 204 176 Z" fill="{LEAF2}" {S8}/><path d="M74 176 L74 136 Q76 92 120 92 Q164 92 166 136 L166 176 Z" fill="#3b2f52" stroke="{INK}" stroke-width="26"/><path d="M74 176 L74 136 Q76 92 120 92 Q164 92 166 136 L166 176" fill="none" stroke="{STONE}" stroke-width="14"/>'
                           f'<circle cx="120" cy="146" r="24" fill="{BLUE}" {S6}/><circle cx="120" cy="146" r="11" fill="#fff3b0" {S4}/>') + sparkle(62, 62, 12, YELLOW), '#e2f4ff')
print('train art written to art/flat/train')
