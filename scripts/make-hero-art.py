# Creates the WHOOSH SQUAD pictures: art/flat/squad/ (group "squad", shared by every hero game: the hub's
# rooftops, the friends who come to cheer), art/flat/swing/ (Zip's ROOFTOP SWING) and the world's tiles in
# art/flat/ui/. The game shows 3D models of these at the same place and size (scripts/models/swing.ts); the
# flat ones are for a device without 3D, and the stickers and step icons are made from them.
# Run from the project folder:
#   python scripts/make-hero-art.py      (then `npm run draw-art`)
from artlib import INK, sparkle, star_path, svg, writer
from artlib import sticker as _sticker

Q = writer('art/flat/squad')
S = writer('art/flat/swing')
G = writer('art/flat/gang')  # Scoot's CATCH THE GIGGLE GANG
K = writer('art/flat/sky')  # Kite's SKY RESCUE
B = writer('art/flat/strong')  # Tug's SUPER STRONG
Z = writer('art/flat/zipline')  # Zip's ZIP LINE
D = writer('art/flat/delivery')  # Zip's SPECIAL DELIVERY
M = writer('art/flat/wash')  # Zip's WINDOW WASH
P = writer('art/flat/skatepark')  # Scoot's SKATE PARK
H = writer('art/flat/hideseek')  # Scoot's HIDE AND SEEK
O = writer('art/flat/bubblepop')  # Scoot's BUBBLE POP
N = writer('art/flat/starry')  # Kite's STARRY NIGHT
R = writer('art/flat/painter')  # Kite's RAINBOW PAINTER
Y = writer('art/flat/birds')  # Kite's BABY BIRDS
A = writer('art/flat/stack')  # Tug's STACK AND SMASH
V = writer('art/flat/moving')  # Tug's MOVING DAY
T = writer('art/flat/rope')  # Tug's TUG OF WAR
UI = writer('art/flat/ui')

TEAL, TEAL_DARK, CORAL, GOLD, CREAM, LEATHER = '#25a7a5', '#14807f', '#ff7f6b', '#ffc23c', '#fff3df', '#a8602f'
SKY, PANE, LIT, ORANGE = '#8fd3fa', '#a9e2fb', '#ffe27a', '#ff8a4c'
S5 = f'stroke="{INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
S6 = f'stroke="{INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'
S8 = f'stroke="{INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"'
YELLOW = '#ffdf66'


# ---- the heroes, small and flat -------------------------------------------------------------------------
def hero(x, y, k, who='zip', up=True, cape=None):
    """One of the squad, standing with the feet at (x, y); about 210 high."""
    suit, dark, skin, boots, cp = {
        'zip': (TEAL, TEAL_DARK, '#e9ac7c', LEATHER, CORAL), 'scoot': ('#f0407f', '#b8245c', '#a3653f', CREAM, '#5fe0c0'),
        'kite': ('#ffcb2e', '#f29a1f', '#ffd3ae', CREAM, '#4db7ea'), 'tug': ('#ff8a2a', '#c95a14', '#ffcfa8', '#6a4a8c', '#8f6cc8')}[who]
    cp = cape or cp
    w = 46 if who == 'tug' else 30
    arm = (f'<path d="M{-w + 6} -88 L{-w - 26} -124" stroke="{INK}" stroke-width="24" stroke-linecap="round"/><path d="M{-w + 6} -88 L{-w - 26} -124" stroke="{suit}" stroke-width="14" stroke-linecap="round"/>'
           f'<path d="M{w - 6} -88 L{w + 26} -124" stroke="{INK}" stroke-width="24" stroke-linecap="round"/><path d="M{w - 6} -88 L{w + 26} -124" stroke="{suit}" stroke-width="14" stroke-linecap="round"/>') if up else ''
    top = {
        'zip': f'<path d="M-50 -146 Q-50 -204 0 -204 Q50 -204 50 -146 Q30 -166 0 -166 Q-30 -166 -50 -146 Z" fill="{TEAL}" {S6}/><circle cx="-18" cy="-178" r="15" fill="#8fe6f2" stroke="{GOLD}" stroke-width="7"/><circle cx="18" cy="-178" r="15" fill="#8fe6f2" stroke="{GOLD}" stroke-width="7"/>',
        'scoot': f'<path d="M-50 -148 Q-50 -206 0 -206 Q50 -206 50 -148 Q30 -166 0 -166 Q-30 -166 -50 -148 Z" fill="#f0407f" {S6}/><path d="M0 -204 L0 -168" stroke="{CREAM}" stroke-width="12"/>',
        'kite': f'<circle cx="0" cy="-206" r="17" fill="#43364f" {S6}/><path d="M-50 -136 Q-54 -200 0 -200 Q54 -200 50 -136 Q34 -166 0 -164 Q-34 -166 -50 -136 Z" fill="#43364f" {S6}/>',
        'tug': ''.join(f'<circle cx="{a}" cy="{b}" r="16" fill="#c4562a" {S5}/>' for a, b in ((-40, -168), (-22, -188), (2, -194), (24, -188), (41, -168))),
    }[who]
    return (f'<g transform="translate({x} {y}) scale({k})">'
            f'<path d="M{-w + 4} -100 Q{-w - 26} -40 {-w - 18} -22 Q0 -8 {w + 18} -22 Q{w + 26} -40 {w - 4} -100 Z" fill="{cp}" {S6}/>'
            f'<rect x="-22" y="-34" width="18" height="32" rx="8" fill="{boots}" {S5}/><rect x="4" y="-34" width="18" height="32" rx="8" fill="{boots}" {S5}/>{arm}'
            f'<path d="M{-w + 6} -104 Q{-w - 4} -40 {-w + 10} -28 L{w - 10} -28 Q{w + 4} -40 {w - 6} -104 Z" fill="{suit}" {S6}/><path d="M{-w + 1} -52 L{w - 1} -52" stroke="{dark}" stroke-width="9"/>'
            f'<ellipse cx="0" cy="-146" rx="50" ry="45" fill="{skin}" {S6}/>{top}'
            f'<circle cx="-18" cy="-146" r="6" fill="{INK}"/><circle cx="18" cy="-146" r="6" fill="{INK}"/><path d="M-11 -130 Q0 -114 11 -130 Z" fill="#8f2a22" {S5}/></g>')


def teddy(x, y, k, bow=CORAL):
    """A teddy, sitting with its middle at (x, y); about 150 high."""
    t, light = '#c98d58', '#f3d3a6'
    return (f'<g transform="translate({x} {y}) scale({k})"><circle cx="-34" cy="-58" r="16" fill="{t}" {S6}/><circle cx="34" cy="-58" r="16" fill="{t}" {S6}/>'
            f'<ellipse cx="-46" cy="22" rx="15" ry="22" fill="{t}" {S6} transform="rotate(35 -46 22)"/><ellipse cx="46" cy="22" rx="15" ry="22" fill="{t}" {S6} transform="rotate(-35 46 22)"/>'
            f'<ellipse cx="0" cy="34" rx="42" ry="40" fill="{t}" {S6}/><ellipse cx="0" cy="38" rx="24" ry="25" fill="{light}"/><circle cx="-30" cy="64" r="16" fill="{light}" {S6}/><circle cx="30" cy="64" r="16" fill="{light}" {S6}/>'
            f'<circle cx="0" cy="-32" r="42" fill="{t}" {S6}/><ellipse cx="0" cy="-20" rx="19" ry="15" fill="{light}"/><circle cx="-16" cy="-38" r="5.5" fill="{INK}"/><circle cx="16" cy="-38" r="5.5" fill="{INK}"/><ellipse cx="0" cy="-26" rx="7" ry="5" fill="{INK}"/>'
            f'<path d="M0 10 L-22 0 L-22 20 Z M0 10 L22 0 L22 20 Z" fill="{bow}" {S5}/></g>')


def balloon(x, y, k, color='#fff', string=90):
    return (f'<g transform="translate({x} {y}) scale({k})"><path d="M0 60 Q8 {60 + string / 2} 0 {60 + string}" fill="none" stroke="{INK}" stroke-width="4"/><path d="M0 -58 Q50 -58 50 -6 Q46 40 0 56 Q-46 40 -50 -6 Q-50 -58 0 -58 Z" fill="{color}" {S6}/>'
            f'<path d="M-8 64 L8 64 L0 52 Z" fill="{color}" {S5}/><ellipse cx="-20" cy="-26" rx="9" ry="15" fill="#fff" opacity="0.55" transform="rotate(25 -20 -26)"/></g>')


def star(x, y, r):
    return f'<path d="{star_path(x, y, r, r * 0.54)}" fill="{YELLOW}" {S8}/>'


# ---- the town ----------------------------------------------------------------------------------------------
W = [(x, y) for y in range(4) for x in range(3)]
COLORS = ['#ff9d8a', '#8fb4f4', '#ffd26b', '#8fd6a5']


def house(color, extra=''):
    """A tall house, its roof at the top edge of the picture (420 x 760)."""
    return svg(420, 760, (extra + f'<rect x="20" y="40" width="380" height="716" fill="{color}" {S8}/>'
                          + ''.join(f'<rect x="{62 + x * 108}" y="{104 + y * 160}" width="80" height="104" rx="12" fill="{CREAM}" {S6}/><rect x="{74 + x * 108}" y="{116 + y * 160}" width="56" height="80" rx="6" fill="{PANE}"/>' for x, y in W)
                          + f'<rect x="4" y="8" width="412" height="42" rx="16" fill="{CREAM}" {S8}/>'))


for i, c in enumerate(COLORS):
    S(f'house-{i + 1}', house(c))
S('house-lit', svg(420, 760, ''.join(f'<rect x="{74 + x * 108}" y="{116 + y * 160}" width="56" height="80" rx="6" fill="{LIT}"/>' for x, y in W)))

TW = [(x, y) for y in range(6) for x in range(3)]
S('tower', svg(480, 1060, (f'<path d="M40 60 L440 60 L440 1054 L40 1054 Z" fill="#c4a4f0" {S8}/>'
                           + ''.join(f'<rect x="{92 + x * 110}" y="{130 + y * 150}" width="76" height="100" rx="38" fill="{CREAM}" {S6}/><rect x="{104 + x * 110}" y="{142 + y * 150}" width="52" height="76" rx="26" fill="{PANE}"/>' for x, y in TW)
                           + f'<rect x="8" y="10" width="464" height="54" rx="20" fill="{GOLD}" {S8}/>')))
S('tower-lit', svg(480, 1060, ''.join(f'<rect x="{104 + x * 110}" y="{142 + y * 150}" width="52" height="76" rx="26" fill="{LIT}"/>' for x, y in TW)))

S('hook', svg(130, 480, f'<path d="M65 4 L65 366" stroke="#5b6b8c" stroke-width="10"/><circle cx="65" cy="410" r="42" fill="none" stroke="{INK}" stroke-width="32"/><circle cx="65" cy="410" r="42" fill="none" stroke="{YELLOW}" stroke-width="20"/>'))
S('awning', svg(230, 120, ''.join(f'<path d="M{20 + i * 42} 12 L{62 + i * 42} 12 L{46 + i * 46} 78 Q{46 + i * 46} 104 {23 + i * 46} 104 Q{i * 46} 104 {i * 46 + 1} 78 Z" fill="{CREAM if i % 2 else "#ff6f61"}" {S5}/>' for i in range(5)) + f'<rect x="14" y="4" width="212" height="18" rx="9" fill="#d9534a" {S5}/>'))
S('star', svg(110, 110, star(55, 58, 46)))
S('balloon', svg(120, 230, balloon(60, 66, 1, '#ffffff', 100)))
S('teddy', svg(150, 170, teddy(75, 86, 0.98)))

# ---- Zip's things ------------------------------------------------------------------------------------------
S('goggles', svg(220, 140, (f'<path d="M20 70 Q110 10 200 70" fill="none" stroke="#2b6d73" stroke-width="22"/>'
                            + ''.join(f'<circle cx="{x}" cy="76" r="42" fill="{GOLD}" {S8}/><circle cx="{x}" cy="76" r="26" fill="#8fe6f2" {S5}/>' for x in (66, 154)))))
S('cape', svg(220, 250, f'<path d="M66 26 Q110 48 154 26 Q176 130 206 212 Q180 236 158 214 Q134 240 110 216 Q86 240 62 214 Q40 236 14 212 Q44 130 66 26 Z" fill="#ffffff" {S8}/><circle cx="66" cy="28" r="14" fill="{GOLD}" {S6}/><circle cx="154" cy="28" r="14" fill="{GOLD}" {S6}/>'))
S('reel', svg(170, 180, f'<path d="M118 120 Q160 140 138 172" fill="none" stroke="{INK}" stroke-width="16"/><path d="M118 120 Q160 140 138 172" fill="none" stroke="{ORANGE}" stroke-width="8"/><circle cx="80" cy="84" r="68" fill="{GOLD}" {S8}/><circle cx="80" cy="84" r="46" fill="{ORANGE}" {S6}/><circle cx="80" cy="84" r="20" fill="{GOLD}" {S6}/>'))
# (Only for a device without 3D: Zip as one picture, his hips in the middle.)
S('zip', svg(300, 520, hero(150, 362, 1.5)))

# ---- places ------------------------------------------------------------------------------------------------


def cloud(x, y, k):
    return f'<g transform="translate({x} {y}) scale({k})"><path d="M-110 40 Q-150 0 -96 -20 Q-80 -70 -20 -52 Q30 -92 70 -40 Q130 -40 116 10 Q120 40 80 40 Z" fill="#fff"/></g>'


def blocks(color, base, step, seed, hi, lo):
    return ''.join(f'<rect x="{x}" y="{base - lo - (i * seed) % hi}" width="{step - 8}" height="{lo + (i * seed) % hi}" rx="8" fill="{color}"/>' for i, x in enumerate(range(0, 2000, step)))


S('bg-day', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#a5dcfb"/>{cloud(420, 260, 1)}{cloud(1500, 180, 0.9)}{cloud(1010, 420, 0.6)}'))
S('far', svg(1400, 560, ''.join(f'<rect x="{i * 100 + 4}" y="{560 - 220 - (i * 67) % 280}" width="92" height="{220 + (i * 67) % 280}" rx="8" fill="{"#a9d2ee" if i % 2 else "#b9dcf3"}"/>' for i in range(14))))
S('bg-sunset', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#8d6cc0"/><rect y="420" width="2000" height="980" fill="#ff9d7a"/><circle cx="1000" cy="620" r="230" fill="#ffe9a8"/>{blocks("#7a5aa8", 1160, 125, 71, 260, 160)}<rect y="1150" width="2000" height="250" fill="#5a7a5c" {S8}/>'))
Q('bg-city', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#a5dcfb"/>{cloud(420, 220, 1)}{cloud(1480, 170, 0.9)}{blocks("#b9dcf3", 1010, 125, 71, 330, 200)}{blocks("#8fb4f4", 1010, 250, 97, 200, 120)}<rect y="1000" width="2000" height="400" fill="#ffcf9a" {S8}/><rect y="960" width="2000" height="60" fill="{CREAM}" {S8}/>'))
for who in ('zip', 'scoot', 'kite', 'tug'):
    Q(f'friend-{who}', svg(300, 340, hero(150, 326, 1.42, who)))


# ---- step icons, stickers, tiles -----------------------------------------------------------------------------
def step(name, body):
    S(f'step-{name}', svg(120, 120, body))


step('suit', f'<path d="M12 60 Q60 22 108 60" fill="none" stroke="#2b6d73" stroke-width="13"/>' + ''.join(f'<circle cx="{x}" cy="64" r="25" fill="{GOLD}" {S6}/><circle cx="{x}" cy="64" r="14" fill="#8fe6f2" {S5}/>' for x in (34, 86)))
step('swing', f'<path d="M60 46 Q66 80 30 108" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round"/><path d="M60 46 Q66 80 30 108" fill="none" stroke="{ORANGE}" stroke-width="8" stroke-linecap="round"/><circle cx="62" cy="34" r="19" fill="none" stroke="{INK}" stroke-width="19"/><circle cx="62" cy="34" r="19" fill="none" stroke="{YELLOW}" stroke-width="9"/>')
step('star', star(60, 64, 48))
step('teddy', teddy(60, 60, 0.68))
step('lights', f'<rect x="28" y="24" width="64" height="88" rx="6" fill="#8fb4f4" {S6}/><rect x="20" y="12" width="80" height="18" rx="8" fill="{CREAM}" {S6}/>' + ''.join(f'<rect x="{x}" y="{y}" width="17" height="21" rx="4" fill="{LIT}" {S5}/>' for x in (39, 64) for y in (42, 76)))


def sticker(name, body, bg):
    _sticker(S, f'sticker-{name}', body, bg)


sticker('zip', hero(120, 206, 0.9), '#d8f3ff')
sticker('teddy', teddy(120, 128, 1.0) + sparkle(56, 62, 12, GOLD), '#ffe9f0')
sticker('star', star(120, 122, 66) + f'<circle cx="104" cy="118" r="7" fill="{INK}"/><circle cx="136" cy="118" r="7" fill="{INK}"/><path d="M106 136 Q120 150 134 136" fill="none" {S6}/>', '#dfe6ff')
sticker('tower', (f'<rect x="88" y="66" width="64" height="124" fill="#c4a4f0" {S8}/><rect x="78" y="48" width="84" height="24" rx="9" fill="{GOLD}" {S8}/>'
                  + ''.join(f'<rect x="{x}" y="{y}" width="17" height="22" rx="7" fill="{LIT}" {S5}/>' for x in (97, 126) for y in (84, 118, 152))
                  + star(56, 84, 15).replace('stroke-width="8"', 'stroke-width="5"') + star(186, 70, 13).replace('stroke-width="8"', 'stroke-width="5"')), '#6b62b8')


def tile(name, w, bg, inner):
    UI(name, svg(w, w, (f'<ellipse cx="{w / 2}" cy="{w - 14}" rx="{w * 0.38:.0f}" ry="10" fill="{INK}" opacity="0.18"/>'
                        f'<rect x="14" y="10" width="{w - 28}" height="{w - 34}" rx="{w * 0.19:.0f}" fill="{bg}" stroke="{INK}" stroke-width="10"/>{inner}')))


# ---- Scoot and the Giggle Gang ---------------------------------------------------------------------------
FUR, FUR_DARK, PAW, FACE = '#8d6a80', '#6b4a63', '#ff9fa8', '#f3d9cc'
CAPS = ['#ff6f86', '#4db7ea', '#ffc23c']
# A mole is a puppet: its feet stand at (0, 0) of the container (core/hero/Mole.ts); these are its pieces.
MOLE_BODY = (f'<ellipse cx="68" cy="192" rx="36" ry="18" fill="{PAW}" {S6}/><ellipse cx="172" cy="192" rx="36" ry="18" fill="{PAW}" {S6}/>'
             f'<path d="M20 130 Q24 14 120 14 Q216 14 220 130 Q214 194 120 194 Q26 194 20 130 Z" fill="{FUR}" {S8}/><ellipse cx="120" cy="122" rx="62" ry="60" fill="{FACE}"/>')
G('mole-body', svg(240, 220, MOLE_BODY))
MOLE_ARM = f'<rect x="20" y="8" width="40" height="86" rx="20" fill="{FUR}" {S6}/><ellipse cx="40" cy="104" rx="30" ry="28" fill="{PAW}" {S6}/>'
G('mole-arm', svg(80, 140, MOLE_ARM))


def mole_head(cap, laugh):
    eyes = (''.join(f'<path d="M{x - 14} 168 Q{x} 148 {x + 14} 168" fill="none" {S6}/>' for x in (118, 192)) if laugh else
            ''.join(f'<ellipse cx="{x}" cy="162" rx="14" ry="18" fill="{INK}"/><circle cx="{x - 5}" cy="155" r="5" fill="#fff"/>' for x in (118, 192)))
    mouth = (f'<path d="M122 210 Q155 220 188 210 Q184 250 155 250 Q126 250 122 210 Z" fill="#8f2a22" {S6}/><rect x="142" y="211" width="26" height="14" fill="#fff"/>' if laugh else
             f'<path d="M120 214 Q155 240 190 214" fill="none" {S6}/><rect x="142" y="226" width="26" height="16" rx="4" fill="#fff" {S5}/>')
    return (f'<ellipse cx="155" cy="184" rx="100" ry="80" fill="{FUR}" {S8}/><ellipse cx="155" cy="208" rx="50" ry="36" fill="{FACE}"/>{eyes}{mouth}<ellipse cx="155" cy="192" rx="20" ry="15" fill="#ff6f86" {S6}/>'
            f'<path d="M70 132 Q110 20 200 18 Q286 20 292 92 L262 100 Q250 66 226 70 L240 132 Z" fill="{cap}" {S8}/><path d="M118 52 L150 128 M166 28 L196 128 M222 22 L226 68" stroke="{CREAM}" stroke-width="18"/>'
            f'<rect x="58" y="116" width="194" height="32" rx="16" fill="{CREAM}" {S8}/><circle cx="280" cy="108" r="25" fill="{CREAM}" {S8}/>')


for i, c in enumerate(CAPS):
    G(f'mole-head-{i + 1}', svg(340, 300, mole_head(c, False)))
    G(f'mole-laugh-{i + 1}', svg(340, 300, mole_head(c, True)))

# (The hole and its rim behind the mole; the rim in front of its feet.)
G('hole', svg(330, 130, f'<ellipse cx="165" cy="66" rx="152" ry="54" fill="#8b95a8" {S8}/><ellipse cx="165" cy="60" rx="118" ry="36" fill="#3a3346" {S6}/>'))
G('hole-front', svg(330, 130, f'<path d="M13 66 Q18 120 165 120 Q312 120 317 66 L283 60 Q275 96 165 96 Q55 96 47 60 Z" fill="#a4aec0" {S8}/>'))
G('bubble', svg(400, 400, '<circle cx="200" cy="200" r="184" fill="#d4f4ff" opacity="0.28"/><circle cx="200" cy="200" r="184" fill="none" stroke="#8fe9ff" stroke-width="9" opacity="0.8"/><circle cx="200" cy="200" r="174" fill="none" stroke="#ff9ad0" stroke-width="6" opacity="0.6"/><ellipse cx="112" cy="102" rx="38" ry="19" fill="#fff" opacity="0.9" transform="rotate(-42 112 102)"/>'))
G('puddle', svg(260, 80, f'<path d="M20 42 Q22 12 90 16 Q150 2 190 18 Q246 18 242 44 Q236 70 160 66 Q90 78 56 64 Q20 64 20 42 Z" fill="#6cc4f0" {S6}/><ellipse cx="100" cy="32" rx="30" ry="7" fill="#fff" opacity="0.6"/>'))
G('cone', svg(130, 150, f'<rect x="10" y="122" width="110" height="20" rx="9" fill="#ff7a35" {S6}/><path d="M34 122 L56 16 Q65 6 74 16 L96 122 Z" fill="#ff7a35" {S6}/><path d="M46 72 L84 72 L90 98 L40 98 Z" fill="{CREAM}"/>'))

CAKE = (f'<ellipse cx="130" cy="212" rx="118" ry="20" fill="#dfe9f5" {S6}/><rect x="36" y="126" width="188" height="82" rx="20" fill="#ff9fc6" {S8}/><path d="M36 146 Q50 170 68 148 Q84 172 102 148 Q118 172 136 148 Q152 172 170 148 Q186 172 204 148 Q216 160 224 146 L224 140 Q224 122 204 122 L56 122 Q36 122 36 140 Z" fill="{CREAM}" {S5}/>'
        f'<rect x="72" y="70" width="116" height="58" rx="16" fill="#ffe08a" {S8}/>' + ''.join(f'<circle cx="{x}" cy="68" r="12" fill="#e8334f" {S5}/>' for x in (92, 168)) + f'<rect x="122" y="30" width="16" height="42" rx="5" fill="#5fc9f0" {S5}/><path d="M130 4 Q142 20 130 30 Q118 20 130 4 Z" fill="#ffb52e" {S5}/>')
BALL = f'<circle cx="75" cy="75" r="62" fill="#fff" {S8}/><path d="M75 13 Q30 75 75 137 Q8 128 13 75 Q18 20 75 13 Z" fill="#ff6f61"/><path d="M75 13 Q120 75 75 137 Q142 128 137 75 Q132 20 75 13 Z" fill="#4da3ff"/><circle cx="75" cy="75" r="62" fill="none" {S8}/>'
SOCK = f'<path d="M50 12 L104 12 L104 84 Q104 134 58 138 L34 138 Q10 134 14 110 Q18 92 50 84 Z" fill="#7ed67a" {S8}/><path d="M50 36 L104 36 M50 60 L104 60 M58 90 Q84 96 88 122" stroke="{CREAM}" stroke-width="11" fill="none"/><rect x="44" y="8" width="66" height="20" rx="9" fill="{CREAM}" {S6}/>'
G('cake', svg(260, 240, CAKE))
G('ball', svg(150, 150, BALL))
G('sock', svg(120, 150, SOCK))
G('slice', svg(110, 140, f'<path d="M12 60 L98 60 L92 128 L18 128 Z" fill="#ffd98a" {S6}/><path d="M16 88 L94 88" stroke="#ff9fc6" stroke-width="12"/><path d="M8 62 Q8 42 30 42 L80 42 Q102 42 102 62 Q92 78 80 64 Q68 80 55 64 Q42 80 30 64 Q18 78 8 62 Z" fill="{CREAM}" {S6}/><circle cx="55" cy="32" r="16" fill="#e8334f" {S6}/>'))
G('table', svg(760, 260, f'<rect x="80" y="70" width="600" height="186" rx="12" fill="#ff9d7a" {S8}/><path d="M20 30 L740 30 L740 80 ' + ' '.join(f'Q{740 - 45 - i * 90} 150 {740 - 90 - i * 90} 80' for i in range(8)) + f' Z" fill="{CREAM}" {S8}/>'))
G('thought', svg(250, 240, f'<circle cx="86" cy="222" r="9" fill="#fff" {S5}/><circle cx="104" cy="198" r="14" fill="#fff" {S6}/><path d="M50 160 Q8 150 20 106 Q8 58 62 52 Q90 8 142 26 Q196 8 212 58 Q250 76 236 118 Q236 168 180 164 Q120 194 50 160 Z" fill="#fff" {S6}/>'))

PHONE = f'<path d="M30 180 Q36 84 76 76 L164 76 Q204 84 210 180 Z" fill="#ff6f61" {S8}/><circle cx="120" cy="132" r="36" fill="{CREAM}" {S6}/><circle cx="120" cy="132" r="13" fill="{GOLD}" {S5}/>'
EAR = f'<path d="M14 52 Q12 14 60 14 L180 14 Q228 14 226 52 Q226 72 200 72 L178 72 Q164 72 162 50 L78 50 Q76 72 62 72 L40 72 Q14 72 14 52 Z" fill="#ff6f61" {S8}/>'
G('phone', svg(240, 200, PHONE))
G('phone-ear', svg(240, 90, EAR))
G('post', svg(220, 260, f'<rect x="84" y="50" width="52" height="190" rx="10" fill="#c98455" {S8}/><ellipse cx="110" cy="240" rx="76" ry="16" fill="#a8602f" {S6}/><rect x="10" y="14" width="200" height="44" rx="18" fill="{GOLD}" {S8}/>'))
G('helmet', svg(270, 200, f'<path d="M16 176 Q8 18 135 18 Q262 18 254 176 Q226 118 135 118 Q44 118 16 176 Z" fill="#f0407f" {S8}/><path d="M135 20 L135 116" stroke="{CREAM}" stroke-width="24"/>'))
G('cape', open('art/flat/swing/cape.svg', encoding='utf8').read())
G('wand', svg(110, 200, f'<circle cx="55" cy="54" r="38" fill="none" stroke="{INK}" stroke-width="28"/><circle cx="55" cy="54" r="38" fill="none" stroke="#5fe0c0" stroke-width="16"/><rect x="45" y="98" width="20" height="92" rx="10" fill="{GOLD}" {S6}/>'))
G('scoot', svg(300, 520, hero(150, 388, 1.5, 'scoot')))


def shop(color, sign, stripe):
    return svg(520, 620, (f'<rect x="24" y="60" width="472" height="552" fill="{color}" {S8}/><rect x="8" y="24" width="504" height="48" rx="16" fill="{CREAM}" {S8}/>'
                          + ''.join(f'<rect x="{x}" y="116" width="92" height="112" rx="14" fill="{PANE}" stroke="{CREAM}" stroke-width="14"/>' for x in (76, 214, 352))
                          + f'<rect x="56" y="380" width="250" height="190" rx="14" fill="{PANE}" stroke="{CREAM}" stroke-width="14"/><rect x="354" y="372" width="102" height="238" rx="16" fill="{sign}" {S6}/>'
                          + ''.join(f'<path d="M{40 + i * 55} 280 L{95 + i * 55} 280 L{95 + i * 55} 340 Q{68 + i * 55} 374 {40 + i * 55} 340 Z" fill="{CREAM if i % 2 else stripe}" {S5}/>' for i in range(8))))


for i, (c, s, st) in enumerate((('#8fb4f4', '#ff8a4c', '#ff6f61'), ('#ffd26b', '#25a7a5', '#4db7ea'), ('#8fd6a5', '#c4a4f0', '#ff9fc6'))):
    G(f'shop-{i + 1}', shop(c, s, st))
G('tree', svg(280, 460, f'<rect x="118" y="260" width="44" height="194" rx="14" fill="#a9744a" {S8}/><circle cx="140" cy="150" r="126" fill="#6cc25a" {S8}/><circle cx="104" cy="112" r="34" fill="#fff" opacity="0.2"/>'))
G('lamp', svg(130, 480, f'<rect x="56" y="110" width="18" height="350" fill="#5b6b8c" {S6}/><rect x="34" y="446" width="62" height="28" rx="10" fill="#5b6b8c" {S6}/><circle cx="65" cy="70" r="50" fill="#fff0b8" {S8}/>'))
G('bg-street', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#a5dcfb"/>{cloud(420, 260, 1)}{cloud(1500, 180, 0.9)}{blocks("#b9dcf3", 800, 125, 71, 260, 140)}<rect y="790" width="2000" height="70" fill="#8fd672"/><rect y="850" width="2000" height="150" fill="#efd9bf" {S6}/><rect y="1000" width="2000" height="300" fill="#a3adc0"/><rect y="985" width="2000" height="22" fill="{CREAM}" {S5}/><rect y="1290" width="2000" height="110" fill="#8fd672" {S6}/>'))


def gstep(name, body):
    G(f'step-{name}', svg(120, 120, body))


def small(body, x, y, k):
    return f'<g transform="translate({x} {y}) scale({k})">{body}</g>'


gstep('suit', '<path d="M10 100 Q4 14 60 14 Q116 14 110 100 Q96 70 60 70 Q24 70 10 100 Z" fill="#f0407f" ' + S6 + f'/><path d="M60 16 L60 68" stroke="{CREAM}" stroke-width="13"/>')
gstep('phone', small(PHONE, 4, 14, 0.47) + small(EAR, 4, 10, 0.47))
gstep('chase', f'<path d="M34 14 L74 14 L74 52 Q104 54 104 80 L26 80 Z" fill="{CREAM}" {S6}/><path d="M34 26 L74 26" stroke="#f0407f" stroke-width="10"/>' + ''.join(f'<circle cx="{x}" cy="94" r="14" fill="#5fe0c0" {S5}/>' for x in (42, 88)))
gstep('peek', small(mole_head(CAPS[0], False), -4, 2, 0.38))
gstep('give', small(BALL, 14, 14, 0.62))
gstep('party', small(CAKE, 5, 6, 0.42))


def gsticker(name, body, bg):
    _sticker(G, f'sticker-{name}', body, bg)


gsticker('scoot', hero(120, 206, 0.9, 'scoot'), '#ffe0ec')
gsticker('mole', small(MOLE_BODY, 48, 122, 0.45) + small(mole_head(CAPS[1], True), 44, 22, 0.49), '#e6dcff')
gsticker('cake', small(CAKE, 42, 44, 0.6) + sparkle(56, 66, 12, GOLD), '#dff4ff')
gsticker('sock', small(SOCK, 58, 32, 1.05), '#fff0c8')


# ---- Kite's sky rescue -------------------------------------------------------------------------------------
YDUCK, YDUCK2, BEAK, WATER = '#ffd84a', '#f9bf30', '#ff9a35', '#5cc0f0'


def smile(x, y, k):
    return (f'<g transform="translate({x} {y}) scale({k})"><circle cx="-30" cy="0" r="8" fill="{INK}"/><circle cx="30" cy="0" r="8" fill="{INK}"/><path d="M-15 12 Q0 26 15 12" fill="none" {S6}/>'
            '<ellipse cx="-54" cy="16" rx="12" ry="8" fill="#ffa9b4"/><ellipse cx="54" cy="16" rx="12" ry="8" fill="#ffa9b4"/></g>')


def puffy(w, h, list_, face=''):
    return svg(w, h, ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>' for x, y, r in list_) + ''.join(f'<circle cx="{x}" cy="{y}" r="{r - 7}" fill="#ffffff"/>' for x, y, r in list_) + face)


RAINCLOUD = [(100, 226, 84), (200, 150, 116), (348, 140, 112), (458, 220, 88), (280, 226, 104)]
K('cloud-1', puffy(440, 260, [(84, 170, 66), (165, 122, 88), (275, 116, 84), (358, 172, 64), (220, 172, 78)], smile(218, 140, 1)))
K('cloud-2', puffy(340, 200, [(66, 134, 50), (140, 90, 66), (225, 98, 60), (278, 138, 46), (170, 134, 56)], smile(178, 108, 0.8)))
K('cloud-3', puffy(300, 150, [(56, 98, 42), (126, 66, 54), (196, 76, 48), (244, 104, 38), (150, 102, 42)]))
K('cloud-rain', puffy(560, 340, RAINCLOUD, smile(278, 180, 1.3)))


def duck(mask=False):
    """A duckling, sitting (130 x 150), looking to the right."""
    return (f'<ellipse cx="62" cy="108" rx="50" ry="36" fill="{YDUCK}" {S6}/><ellipse cx="42" cy="104" rx="22" ry="16" fill="{YDUCK2}" {S5}/><path d="M64 14 Q68 0 78 8" fill="none" {S6}/><circle cx="74" cy="54" r="40" fill="{YDUCK}" {S6}/>'
            + (f'<path d="M36 34 Q74 24 112 38 L114 60 Q74 72 34 58 Z" fill="#f2811f" {S5}/><circle cx="70" cy="48" r="12" fill="{CREAM}"/><circle cx="98" cy="48" r="11" fill="{CREAM}"/>' if mask else '')
            + f'<circle cx="70" cy="48" r="7" fill="{INK}"/><circle cx="98" cy="48" r="7" fill="{INK}"/><ellipse cx="96" cy="68" rx="19" ry="8" fill="{BEAK}" {S5}/>')


def brolly(color):
    return (f'<path d="M95 100 L95 200 Q96 222 112 218" fill="none" stroke="#a8602f" stroke-width="9" stroke-linecap="round"/><path d="M6 92 Q10 12 95 12 Q180 12 184 92 Q150 76 125 92 Q95 74 65 92 Q40 76 6 92 Z" fill="{color}" {S8}/><path d="M95 14 Q66 50 65 90 Q95 74 125 90 Q124 50 95 14 Z" fill="{CREAM}"/>')


K('duck', svg(130, 150, duck()))
K('duck-mask', svg(130, 150, duck(True)))
for i, c in enumerate(('#ff6f86', '#4db7ea', '#7ed67a', '#b48ff0')):
    K(f'umbrella-{i + 1}', svg(190, 230, brolly(c)))
MAMA = (f'<path d="M36 150 Q60 100 130 130 L214 108 Q250 130 226 176 Q200 214 120 212 Q40 210 36 150 Z" fill="#fffaf0" {S8}/><ellipse cx="146" cy="158" rx="50" ry="28" fill="#f3e6d2" {S6}/><path d="M50 150 L54 70 L104 70 L106 140 Z" fill="#fffaf0"/>'
        f'<circle cx="80" cy="66" r="46" fill="#fffaf0" {S8}/><path d="M86 22 L60 8 L62 34 Z M86 22 L114 10 L110 36 Z" fill="#ff7fae" {S5}/><circle cx="62" cy="58" r="8" fill="{INK}"/><circle cx="94" cy="58" r="8" fill="{INK}"/><ellipse cx="52" cy="82" rx="24" ry="10" fill="{BEAK}" {S5}/>')
K('mama', svg(260, 240, MAMA))

STEM = f'<path d="M75 256 L75 90" stroke="{INK}" stroke-width="18"/><path d="M75 256 L75 90" stroke="#5fbb52" stroke-width="9"/><ellipse cx="46" cy="206" rx="28" ry="12" fill="#5fbb52" {S5} transform="rotate(25 46 206)"/><ellipse cx="104" cy="206" rx="28" ry="12" fill="#5fbb52" {S5} transform="rotate(-25 104 206)"/>'
K('flower-sad', svg(150, 260, f'<path d="M75 256 Q66 160 78 138 Q100 116 118 142" fill="none" stroke="{INK}" stroke-width="16"/><path d="M75 256 Q66 160 78 138 Q100 116 118 142" fill="none" stroke="#a9b86a" stroke-width="8"/>' + ''.join(f'<ellipse cx="{118 + dx}" cy="{178 + dy}" rx="13" ry="18" fill="#d9b9a6" {S5}/>' for dx, dy in ((-18, 8), (0, 18), (16, 8))) + f'<circle cx="118" cy="168" r="24" fill="#e3cf98" {S5}/><path d="M104 170 L114 170 M122 170 L132 170" {S5}/>'))


def bloom(color):
    import math
    return ''.join(f'<ellipse cx="{75 + 40 * math.cos(a * math.pi / 4):.0f}" cy="{72 + 40 * math.sin(a * math.pi / 4):.0f}" rx="22" ry="22" fill="{color}" {S5}/>' for a in range(8)) + f'<circle cx="75" cy="72" r="32" fill="#ffcf3f" {S6}/>' + smile(75, 68, 0.42)


for i, c in enumerate(('#ff6f86', '#ffffff', '#b48ff0')):
    K(f'flower-{i + 1}', svg(150, 260, STEM + bloom(c)))
K('star', svg(110, 110, star(55, 58, 46)))
DROP = f'<path d="M20 4 Q38 28 36 40 Q32 54 20 54 Q8 54 4 40 Q2 28 20 4 Z" fill="#4fb4f2" {S5}/>'
K('drop', svg(40, 58, DROP))
BOW = ''.join(f'<path d="M{40 + i * 29} 560 A {560 - i * 29} {560 - i * 29} 0 0 1 {1160 - i * 29} 560" fill="none" stroke="{c}" stroke-width="30"/>' for i, c in enumerate(('#ff6f6b', '#ffa04a', '#ffd84a', '#7ed67a', '#5bbcf5', '#8a8df0', '#c48ff0')))
K('rainbow', svg(1200, 620, BOW))
ARROW = 'M150 82 L212 146 L176 146 L176 204 L124 204 L124 146 L88 146 Z'
K('button', svg(300, 300, f'<circle cx="150" cy="154" r="128" fill="#f08a2c" {S8}/><circle cx="150" cy="144" r="110" fill="#ffcb2e" {S6}/><path d="{ARROW}" fill="{CREAM}" {S8}/>'))
MASK = f'<path d="M14 62 Q14 18 66 20 Q96 22 115 38 Q134 22 164 20 Q216 18 216 62 Q214 106 160 106 Q130 104 115 88 Q100 104 70 106 Q16 106 14 62 Z" fill="#f29a1f" {S8}/><circle cx="66" cy="62" r="25" fill="{CREAM}" {S5}/><circle cx="164" cy="62" r="25" fill="{CREAM}" {S5}/>'
K('mask', svg(230, 130, MASK))
WINGS = ''.join(f'<path d="M150 70 L{150 + s * 104} 22 L{150 + s * 140} 104 Q{150 + s * 112} 116 {150 + s * 100} 138 Q{150 + s * 70} 136 {150 + s * 58} 158 Q{150 + s * 30} 152 150 170 Z" fill="#ffffff" {S8}/><path d="M{150 + s * 34} 56 L{150 + s * 30} 158 M{150 + s * 72} 38 L{150 + s * 80} 140" stroke="#cfd6e6" stroke-width="16"/>' for s in (-1, 1))
K('wings', svg(300, 200, WINGS))
TAIL = 'M50 20 Q130 50 70 86 Q14 120 90 146 Q130 170 60 210'
K('ribbon', svg(150, 230, f'<path d="{TAIL}" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/><path d="{TAIL}" fill="none" stroke="#ff7f6b" stroke-width="19" stroke-linecap="round"/><circle cx="70" cy="86" r="14" fill="#4db7ea" {S5}/><circle cx="90" cy="146" r="14" fill="#ffcb2e" {S5}/>'))
K('kite', svg(300, 520, f'<g transform="translate(0 150)">{WINGS.replace("#ffffff", "#4da3ff")}</g>' + hero(150, 380, 1.5, 'kite')))


def land(h, body):
    return svg(2720, h, body)


def tufts(y, seed=0):
    return ''.join(f'<circle cx="{120 + i * 210}" cy="{y + (i * 53 + seed) % 90}" r="15" fill="{("#ff8fb0", "#fff8ea", "#b48ff0", "#ffb04a")[i % 4]}" {S5}/>' for i in range(12))


K('hill', land(560, f'<path d="M0 230 Q1210 0 2720 260 L2720 560 L0 560 Z" fill="#8ed165" {S8}/>{tufts(300)}'))
K('garden', land(420, ''.join(f'<path d="M{i * 62} 130 L{i * 62} 60 L{i * 62 + 20} 36 L{i * 62 + 40} 60 L{i * 62 + 40} 130 Z" fill="{CREAM}" {S5}/>' for i in range(44)) + f'<rect x="-10" y="124" width="2740" height="310" fill="#8ed165" {S8}/><ellipse cx="1720" cy="200" rx="530" ry="60" fill="#b98354" {S8}/>'))
K('pond', land(520, f'<rect x="-10" y="110" width="2740" height="430" fill="#8ed165" {S8}/><ellipse cx="1780" cy="260" rx="740" ry="136" fill="#f1ddb2"/><ellipse cx="1780" cy="256" rx="690" ry="118" fill="{WATER}" {S6}/>'))
K('bg-sky', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#a5dcfb"/><circle cx="1470" cy="280" r="120" fill="#fff0a8"/>' + ''.join(cloud(x, y, k) for x, y, k in ((160, 1250, 1.6), (600, 1300, 1.7), (1060, 1260, 1.6), (1500, 1300, 1.7), (1900, 1250, 1.6), (420, 1000, 0.7), (1300, 1040, 0.7)))))


def kstep(name, body):
    K(f'step-{name}', svg(120, 120, body))


kstep('suit', small(MASK, 4, 30, 0.49))
kstep('takeoff', small(f'<path d="{ARROW}" fill="{GOLD}" {S8}/>', -36, -32, 0.64))
BLUE_WINGS = WINGS.replace('#ffffff', '#4da3ff').replace('#cfd6e6', '#ffffff')
kstep('fly', small(BLUE_WINGS, 0, 20, 0.4))
kstep('ducks', small(duck(), 12, 6, 0.74))
kstep('rain', small(''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>' for x, y, r in RAINCLOUD) + ''.join(f'<circle cx="{x}" cy="{y}" r="{r - 24}" fill="#ffffff"/>' for x, y, r in RAINCLOUD), 4, 4, 0.2) + ''.join(small(DROP, x, 76, 0.68) for x in (18, 48, 78)))
kstep('home', small(MAMA, 6, 2, 0.42) + f'<path d="M6 104 Q20 92 34 104 Q48 116 62 104 Q76 92 90 104 Q104 116 114 104" fill="none" stroke="{WATER}" stroke-width="11" stroke-linecap="round"/>')


def ksticker(name, body, bg):
    _sticker(K, f'sticker-{name}', body, bg)


ksticker('kite', small(BLUE_WINGS, 30, 70, 0.6) + hero(120, 206, 0.9, 'kite'), '#d8f3ff')
ksticker('duck', small(brolly('#ff6f86'), 66, 26, 0.58) + small(duck(True), 62, 92, 0.86), '#dff4ff')
ksticker('cloud', small(''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>' for x, y, r in RAINCLOUD) + ''.join(f'<circle cx="{x}" cy="{y}" r="{r - 16}" fill="#ffffff"/>' for x, y, r in RAINCLOUD) + smile(278, 180, 1.5), 40, 54, 0.29) + ''.join(small(DROP, x, y, 0.85) for x, y in ((72, 156), (104, 168), (136, 156))), '#a9d8ff')
ksticker('rainbow', small(BOW, 36, 78, 0.14) + ''.join(f'<circle cx="{x}" cy="{y}" r="17" fill="#fff" {S5}/>' for x, y in ((52, 158), (74, 160), (166, 160), (188, 158))), '#dff4ff')


# ---- Tug's super strong day --------------------------------------------------------------------------------
PURPLE, GREEN, ROAD = '#6a4a8c', '#6fc24a', '#efd9bf'
MITT = f'<path d="M18 52 Q8 16 52 14 Q100 12 104 52 L104 96 Q100 120 60 120 Q22 120 18 88 Z" fill="{CREAM}" {S8}/><ellipse cx="106" cy="70" rx="17" ry="28" fill="{CREAM}" {S6} transform="rotate(-24 106 70)"/><rect x="24" y="106" width="74" height="34" rx="14" fill="{PURPLE}" {S6}/>'
BOOT = f'<path d="M22 14 L88 14 L88 72 Q124 78 122 118 L122 130 L20 130 Z" fill="{PURPLE}" {S8}/><rect x="14" y="8" width="82" height="28" rx="13" fill="#8f6cc8" {S6}/>'
B('mitts', svg(280, 160, f'<g transform="translate(4 6)">{MITT}</g><g transform="translate(276 6) scale(-1 1)">{MITT}</g>'))
B('boots', svg(280, 160, f'<g transform="translate(140 10) scale(-1 1)">{BOOT}</g><g transform="translate(140 10)">{BOOT}</g>'))
B('cape', open('art/flat/swing/cape.svg', encoding='utf8').read())
B('tug', svg(340, 680, hero(170, 412, 1.9, 'tug')))


def bus():
    wheel = lambda x: f'<circle cx="{x}" cy="272" r="50" fill="#454653" {S8}/><circle cx="{x}" cy="272" r="24" fill="{CREAM}" {S5}/>'
    peek = lambda x: f'<rect x="{x}" y="76" width="92" height="76" rx="12" fill="{PANE}" stroke="{CREAM}" stroke-width="10"/><circle cx="{x + 46}" cy="122" r="25" fill="{YDUCK}" {S5}/><circle cx="{x + 40}" cy="116" r="4" fill="{INK}"/><circle cx="{x + 58}" cy="116" r="4" fill="{INK}"/><ellipse cx="{x + 52}" cy="128" rx="11" ry="5" fill="{BEAK}"/>'
    return (f'<rect x="18" y="44" width="604" height="214" rx="42" fill="{GREEN}" {S8}/><rect x="22" y="176" width="596" height="20" fill="{CREAM}"/>' + ''.join(peek(52 + i * 112) for i in range(4))
            + f'<rect x="506" y="76" width="92" height="76" rx="12" fill="{PANE}" stroke="{CREAM}" stroke-width="10"/><circle cx="608" cy="212" r="14" fill="{YELLOW}" {S5}/>' + wheel(110) + wheel(530))


BUS = bus()
B('bus', svg(640, 330, BUS))
LOG = f'<circle cx="372" cy="104" r="86" fill="#6cc25a" {S8}/><circle cx="312" cy="66" r="50" fill="#6cc25a" {S6}/><circle cx="312" cy="146" r="52" fill="#6cc25a" {S6}/><path d="M34 92 L300 84 L300 142 L34 150 Z" fill="#a9744a" {S8}/><ellipse cx="36" cy="121" rx="20" ry="30" fill="#e3b887" {S6}/><ellipse cx="36" cy="121" rx="9" ry="14" fill="none" {S5}/>'
B('log', svg(480, 220, LOG))
ROCK = f'<path d="M20 196 Q6 120 60 60 Q104 10 160 34 Q226 66 236 140 Q240 186 224 198 Q120 214 20 196 Z" fill="#9aa5b8" {S8}/><path d="M66 92 Q90 60 124 62" fill="none" stroke="#c9d0dc" stroke-width="14" stroke-linecap="round"/><ellipse cx="176" cy="150" rx="20" ry="13" fill="#828da1"/>'
B('rock', svg(250, 210, ROCK))
PUMPKIN = f'<path d="M146 46 Q140 18 164 10" fill="none" stroke="{INK}" stroke-width="28" stroke-linecap="round"/><path d="M146 46 Q140 18 164 10" fill="none" stroke="#5fae4a" stroke-width="16" stroke-linecap="round"/>' + ''.join(f'<ellipse cx="{x}" cy="150" rx="{r}" ry="100" fill="#ff9230" {S6}/>' for x, r in ((74, 62), (226, 62), (110, 62), (190, 62), (150, 52)))
B('pumpkin', svg(300, 260, PUMPKIN))
FEATHER = f'<path d="M10 98 Q40 30 110 14 Q160 8 160 26 Q150 82 82 92 Q50 96 10 98 Z" fill="#8fd3fa" {S6}/><path d="M10 100 Q70 80 132 34" fill="none" {S5}/>'
B('feather', svg(170, 110, FEATHER))
BITS = [(0, -100), (62, -82), (104, -26), (92, 48), (40, 100), (-30, 104), (-88, 60), (-106, -10), (-64, -84), (20, -62), (66, 12), (-12, 66), (-66, 0)]
DONUT = f'<circle cx="160" cy="160" r="150" fill="#e0a25c" {S8}/><circle cx="160" cy="160" r="128" fill="#ff8fbc" {S6}/><circle cx="160" cy="160" r="42" fill="#fff" {S8}/>' + ''.join(f'<rect x="{160 + x - 13}" y="{160 + y - 5}" width="26" height="10" rx="5" fill="{("#fff", "#ffe27a", "#5fc9f0", "#7ed67a")[i % 4]}" transform="rotate({i * 47} {160 + x} {160 + y})"/>' for i, (x, y) in enumerate(BITS))
B('donut', svg(320, 320, DONUT))
B('bakery', svg(480, 440, f'<rect x="30" y="60" width="420" height="372" rx="14" fill="#ffd9c2" {S8}/><rect x="10" y="20" width="460" height="56" rx="18" fill="#ff8a7a" {S8}/><rect x="74" y="220" width="180" height="140" rx="14" fill="{PANE}" stroke="{CREAM}" stroke-width="14"/><rect x="306" y="206" width="104" height="226" rx="18" fill="#25a7a5" {S6}/>'
                          + ''.join(f'<path d="M{30 + i * 60} 120 L{90 + i * 60} 120 L{90 + i * 60} 176 Q{60 + i * 60} 208 {30 + i * 60} 176 Z" fill="{CREAM if i % 2 else "#ff8fbc"}" {S5}/>' for i in range(7)) + f'<circle cx="164" cy="312" r="30" fill="#e0a25c" {S5}/><circle cx="164" cy="312" r="10" fill="{PANE}" {S5}/>'))
B('bridge', svg(540, 150, f'<path d="M20 26 Q270 60 524 26" fill="none" stroke="#c98455" stroke-width="9"/>' + ''.join(f'<rect x="{x}" y="16" width="16" height="78" rx="7" fill="#b9763c" {S5}/>' for x in (18, 180, 344, 506)) + f'<rect x="10" y="84" width="520" height="34" rx="12" fill="#d99a5c" {S8}/>' + ''.join(f'<path d="M{x} 88 L{x} 114" {S5}/>' for x in range(62, 520, 52))))
JAR = f'<path d="M34 52 Q14 66 14 100 L14 190 Q14 220 46 220 L154 220 Q186 220 186 190 L186 100 Q186 66 166 52 Z" fill="#e0344f" {S8}/><rect x="40" y="22" width="120" height="36" rx="10" fill="#dff4ff" {S6}/><rect x="42" y="104" width="116" height="78" rx="16" fill="{CREAM}" {S6}/><path d="M100 168 Q62 142 78 122 Q92 112 100 128 Q108 112 122 122 Q138 142 100 168 Z" fill="#e0344f"/><path d="M34 98 L34 176" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.6"/>'
LID = f'<rect x="10" y="12" width="160" height="46" rx="16" fill="{GOLD}" {S8}/><path d="M36 20 L36 50 M62 20 L62 50 M90 20 L90 50 M118 20 L118 50 M144 20 L144 50" stroke="#d99a1f" stroke-width="6"/>'
B('jar', svg(200, 230, JAR))
B('lid', svg(180, 70, LID))
B('stump', svg(360, 170, f'<path d="M50 50 L42 130 Q10 150 26 160 L334 160 Q350 150 318 130 L310 50 Z" fill="#a9744a" {S8}/><ellipse cx="180" cy="50" rx="132" ry="36" fill="#e3b887" {S8}/><ellipse cx="180" cy="50" rx="78" ry="20" fill="none" stroke="#c4945f" stroke-width="7"/>'))
B('toast', svg(150, 140, f'<path d="M24 130 L24 66 Q4 54 14 32 Q26 10 75 10 Q124 10 136 32 Q146 54 126 66 L126 130 Z" fill="#f0c283" {S8}/><path d="M42 114 L42 60 Q28 48 38 38 Q50 28 75 28 Q100 28 112 38 Q122 48 108 60 L108 104 Q92 92 80 108 Q60 122 42 114 Z" fill="#e0344f"/>'))
B('bg-hill', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#a5dcfb"/>{cloud(420, 300, 1.2)}{cloud(980, 220, 0.9)}<ellipse cx="500" cy="1150" rx="800" ry="330" fill="#b5e39a"/><path d="M0 1070 L590 1070 Q660 1070 720 1030 L1290 748 Q1350 716 1420 716 L2000 716 L2000 1400 L0 1400 Z" fill="#8ed165" {S8}/><path d="M0 1110 L620 1110 Q680 1108 730 1080 L1330 784 Q1380 760 1440 760 L2000 760" fill="none" stroke="{ROAD}" stroke-width="44"/>'))
B('bg-river', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#a5dcfb"/>{cloud(460, 300, 1.2)}{cloud(1480, 240, 1)}<ellipse cx="1000" cy="960" rx="1300" ry="200" fill="#b5e39a"/><rect y="960" width="2000" height="440" fill="#5cbcf0"/><path d="M0 800 L470 800 Q500 800 500 840 L470 1400 L0 1400 Z" fill="#8ed165" {S8}/><path d="M2000 800 L1530 800 Q1500 800 1500 840 L1530 1400 L2000 1400 Z" fill="#8ed165" {S8}/>'))


def bstep(name, body):
    B(f'step-{name}', svg(120, 120, body))


bstep('suit', small(MITT, 2, 2, 0.8))
bstep('bus', small(BUS, 3, 26, 0.178))
bstep('road', small(PUMPKIN, 8, 12, 0.35))
bstep('donut', small(DONUT, 6, 6, 0.34))
bstep('bridge', f'<path d="M6 92 Q60 18 114 92 L94 92 Q60 52 26 92 Z" fill="#d99a5c" {S6}/>' + small(duck(), 38, 6, 0.36))
bstep('jam', small(JAR, 16, 16, 0.44) + small(LID, 14, 6, 0.51))


def bsticker(name, body, bg):
    _sticker(B, f'sticker-{name}', body, bg)


bsticker('tug', hero(120, 206, 0.92, 'tug'), '#e4d8ff')
bsticker('bus', small(BUS, 34, 62, 0.268), '#dff4ff')
bsticker('donut', small(DONUT, 56, 54, 0.4), '#fff0c8')
bsticker('jam', small(JAR, 66, 66, 0.55) + small(LID, 64, 50, 0.63), '#dcf7e4')


tile('world-hero', 460, SKY, hero(140, 400, 1.15, 'scoot') + hero(330, 400, 1.15, 'kite') + hero(232, 410, 1.55))
tile('tile-rooftop-swing', 340, SKY, f'<path d="M218 118 L262 34" stroke="{ORANGE}" stroke-width="10"/>' + hero(170, 296, 1.15))
tile('tile-giggle-gang', 340, '#ffc4dd', hero(170, 296, 1.15, 'scoot'))
tile('tile-sky-rescue', 340, '#ffe9a8', hero(170, 296, 1.15, 'kite'))
tile('tile-super-strong', 340, '#cbb2ff', hero(170, 296, 1.15, 'tug'))
# The four heroes' own tiles, and their games that are still to come (the 3D ones: scripts/pictures/list.ts).
for who, bg in (('zip', SKY), ('scoot', '#ffc4dd'), ('kite', '#ffe9a8'), ('tug', '#cbb2ff')):
    tile(f'world-{who}', 460, bg, hero(230, 410, 1.75, who))
for who, bg, games in (('zip', SKY, ('zip-line', 'special-delivery', 'window-wash')), ('scoot', '#ffc4dd', ('skate-park', 'hide-seek', 'bubble-pop')),
                       ('kite', '#ffe9a8', ('starry-night', 'rainbow-painter', 'baby-birds')), ('tug', '#cbb2ff', ('stack-smash', 'moving-day', 'tug-of-war'))):
    for g in games:
        tile(f'tile-{g}', 340, bg, hero(170, 296, 1.15, who))
# ---- Zip's zip line ------------------------------------------------------------------------------------------
RING = f'<circle cx="65" cy="50" r="36" fill="none" stroke="{INK}" stroke-width="30"/><circle cx="65" cy="50" r="36" fill="none" stroke="{GOLD}" stroke-width="18"/>'
Z('post', svg(130, 490, f'<rect x="53" y="92" width="24" height="380" fill="{CREAM}" {S6}/>' + ''.join(f'<rect x="56" y="{110 + i * 84}" width="18" height="42" fill="#ff6f61"/>' for i in range(4)) + f'<rect x="32" y="466" width="66" height="20" rx="8" fill="{TEAL}" {S6}/>' + RING))


def wheel(x, y, k):
    return small(f'<circle cx="40" cy="40" r="32" fill="{GOLD}" {S6}/><circle cx="40" cy="40" r="20" fill="{TEAL}" {S5}/><circle cx="40" cy="40" r="7" fill="#ff6f61"/><circle cx="40" cy="28" r="3" fill="#fff"/>', x, y, k)


Z('pulley', svg(80, 80, wheel(0, 0, 1)))


def rope(d, w=9):
    return f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 9}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{ORANGE}" stroke-width="{w}" stroke-linecap="round"/>'


BANDS = ('#ff6f61', CREAM, '#4db7ea', CREAM, '#ffc23c')
Z('balloon', svg(270, 410, (f'<path d="M96 268 L112 336 M174 268 L158 336" stroke="{INK}" stroke-width="7"/><path d="M135 14 C-34 14 -8 200 94 280 L176 280 C278 200 304 14 135 14 Z" fill="#ff6f61" {S8}/>'
                            f'<path d="M135 14 C60 40 56 200 114 280 L156 280 C214 200 210 40 135 14 Z" fill="{CREAM}" {S6}/><path d="M135 14 C108 60 108 200 126 280 L144 280 C162 200 162 60 135 14 Z" fill="#4db7ea" {S6}/>'
                            f'<rect x="96" y="332" width="78" height="62" rx="16" fill="#c98455" {S8}/><rect x="90" y="326" width="90" height="18" rx="9" fill="{GOLD}" {S6}/>')))
Z('lighthouse', svg(230, 900, (''.join(f'<rect x="36" y="{170 + i * 146}" width="158" height="150" fill="{"#ff6f61" if i % 2 == 0 else CREAM}" {S8}/>' for i in range(5))
                               + f'<rect x="60" y="72" width="110" height="80" rx="10" fill="{LIT}" {S8}/><path d="M44 76 Q115 -30 186 76 Z" fill="{TEAL}" {S8}/><rect x="14" y="146" width="202" height="34" rx="14" fill="{TEAL}" {S8}/>'
                               + ''.join(f'<rect x="92" y="{y}" width="46" height="62" rx="23" fill="{PANE}" {S6}/>' for y in (362, 654)))))


def zstep(name, body):
    Z(f'step-{name}', svg(120, 120, body))


def zcloud(x, y, k):
    dots = [(84, 170, 66), (165, 122, 88), (275, 116, 84), (358, 172, 64), (220, 172, 78)]
    return small(''.join(f'<circle cx="{a}" cy="{b}" r="{r + 8}" fill="{INK}"/>' for a, b, r in dots) + ''.join(f'<circle cx="{a}" cy="{b}" r="{r - 8}" fill="#ffffff"/>' for a, b, r in dots) + smile(218, 140, 1.3), x, y, k)


LOOP = 'M14 92 Q58 100 82 70 Q98 40 72 26 Q42 18 38 48 Q40 88 106 88'
zstep('line', rope('M14 34 Q34 104 62 62 Q84 26 106 84') + wheel(38, 40, 0.6))
zstep('cloud', zcloud(5, 26, 0.25) + rope('M12 100 Q60 116 108 100', 7))
zstep('teddy', rope('M8 22 L112 22', 7) + teddy(60, 68, 0.5))
zstep('loop', rope(LOOP))


def zsticker(name, body, bg):
    _sticker(Z, f'sticker-{name}', body, bg)


zsticker('ride', rope('M40 74 Q120 46 200 74', 8) + wheel(102, 44, 0.45) + hero(120, 212, 0.76), '#d8f3ff')
zsticker('loop', small(rope(LOOP, 7), 24, 22, 1.6) + small(teddy(0, 0, 0.62), 122, 122, 1).replace('scale(1)', 'scale(1) rotate(180)'), '#ffe9b8')
zsticker('pals', rope('M36 66 Q120 88 204 66', 8) + teddy(82, 132, 0.66, '#4db7ea') + teddy(158, 132, 0.66), '#e6dcff')
zsticker('cloud', zcloud(42, 66, 0.36) + rope('M52 186 Q120 210 188 186', 8), '#a9d8ff')


# ---- Zip's SPECIAL DELIVERY ------------------------------------------------------------------------------------------
LILAC, LILAC_DARK = '#cbb8f0', '#b39ce0'
D('block', svg(1040, 1080, (f'<rect x="30" y="50" width="980" height="1040" fill="{LILAC}" {S8}/>'
                            + ''.join(f'<rect x="8" y="{y}" width="1024" height="30" rx="10" fill="{CREAM}" {S8}/>' for y in (480, 960)) + f'<rect x="6" y="8" width="1028" height="56" rx="20" fill="{TEAL}" {S8}/>')))


def arch(w, h, x=0, y=0):
    """A door's shape: straight sides, round on top."""
    r = w * 0.42
    return f'M{x} {y + h} L{x} {y + r} Q{x} {y} {x + r} {y} L{x + w - r} {y} Q{x + w} {y} {x + w} {y + r} L{x + w} {y + h} Z'


def heart(x, y, r, color='#ff5c7a'):
    return f'<path d="M{x} {y + r} C{x - r * 1.9} {y - r * 0.2} {x - r * 0.9} {y - r * 1.4} {x} {y - r * 0.45} C{x + r * 0.9} {y - r * 1.4} {x + r * 1.9} {y - r * 0.2} {x} {y + r} Z" fill="{color}" {S6}/>'


def moon(x, y, r):
    return f'<path d="M{x + r * 0.35} {y - r} A{r} {r} 0 1 0 {x + r * 0.95} {y + r * 0.45} A{r * 0.85} {r * 0.85} 0 0 1 {x + r * 0.35} {y - r} Z" fill="#fff1a8" {S6}/>'


def flower(x, y, r):
    petals = ''.join(f'<circle cx="{x + r * 0.62 * a:.1f}" cy="{y + r * 0.62 * b:.1f}" r="{r * 0.42}" fill="#ffffff" {S6}/>' for a, b in ((0, -1), (0.95, -0.31), (0.59, 0.81), (-0.59, 0.81), (-0.95, -0.31)))
    return petals + f'<circle cx="{x}" cy="{y}" r="{r * 0.36}" fill="{GOLD}" {S6}/>'


D('door-frame', svg(220, 300, f'<path d="{arch(212, 292, 4, 4)}" fill="{CREAM}" {S8}/><path d="{arch(172, 268, 24, 28)}" fill="#8a5a4a"/>'))
D('door-leaf', svg(172, 262, f'<path d="{arch(164, 254, 4, 4)}" fill="#ffffff" {S8}/><rect x="30" y="160" width="112" height="76" rx="12" fill="#e6e6ee"/><circle cx="142" cy="142" r="10" fill="{GOLD}" {S5}/>'))
# (On a dark plate, so every sign can be seen on every color.)
for sign, body in (('star', star(60, 63, 38)), ('heart', heart(60, 63, 32)), ('moon', moon(57, 60, 33)), ('flower', flower(60, 61, 33))):
    D(f'sign-{sign}', svg(120, 120, f'<circle cx="60" cy="60" r="54" fill="#35406e" {S8}/>' + body))
D('shutter', svg(180, 210, f'<rect x="6" y="6" width="168" height="180" rx="14" fill="{CREAM}" {S8}/><rect x="24" y="24" width="132" height="144" rx="8" fill="{PANE}"/><path d="M90 24 L90 168 M24 92 L156 92" stroke="{CREAM}" stroke-width="10"/><rect x="2" y="180" width="176" height="24" rx="8" fill="{CREAM}" {S6}/>'))
D('card', svg(250, 310, f'<rect x="8" y="8" width="234" height="294" rx="34" fill="#ffffff" {S8}/>'))


def parcel(x, y, k, ribbon=CORAL):
    return (f'<g transform="translate({x} {y}) scale({k})"><rect x="-60" y="-34" width="120" height="100" rx="12" fill="#e0a56c" {S8}/><rect x="-12" y="-34" width="24" height="100" fill="{ribbon}"/><rect x="-60" y="4" width="120" height="22" fill="{ribbon}"/>'
            f'<path d="M0 -34 Q-52 -74 -40 -30 Z M0 -34 Q52 -74 40 -30 Z" fill="{ribbon}" {S6}/></g>')


def frog(x, y, k):
    g = '#6fcf5a'
    return (f'<g transform="translate({x} {y}) scale({k})"><ellipse cx="-38" cy="26" rx="20" ry="14" fill="{g}" {S6}/><ellipse cx="38" cy="26" rx="20" ry="14" fill="{g}" {S6}/><ellipse cx="0" cy="8" rx="46" ry="32" fill="{g}" {S6}/><ellipse cx="0" cy="20" rx="26" ry="16" fill="#e4f7b8"/>'
            f'<circle cx="-22" cy="-24" r="17" fill="{g}" {S6}/><circle cx="22" cy="-24" r="17" fill="{g}" {S6}/><circle cx="-22" cy="-25" r="8" fill="{INK}"/><circle cx="22" cy="-25" r="8" fill="{INK}"/><path d="M-22 2 Q0 18 22 2" fill="none" {S5}/></g>')


D('parcel', svg(150, 150, parcel(75, 74, 1)))
D('frog', svg(120, 100, frog(60, 54, 0.98)))


def mini_door(x, y, k, color):
    return f'<g transform="translate({x} {y}) scale({k})"><path d="{arch(84, 124, -42, -62)}" fill="{color}" stroke="{INK}" stroke-width="{6 / k:.1f}"/></g>'


D('step-parcel', svg(120, 120, parcel(60, 54, 0.82)))
D('step-door', svg(120, 120, mini_door(60, 60, 0.82, '#5b9cf0') + star(60, 50, 20)))
D('step-look', svg(120, 120, f'<path d="M8 62 Q60 10 112 62 Q60 112 8 62 Z" fill="#ffffff" {S6}/><circle cx="60" cy="61" r="24" fill="{TEAL}" {S6}/><circle cx="60" cy="61" r="10" fill="{INK}"/>'))
D('step-frog', svg(120, 120, frog(60, 62, 1.05)))
_sticker(D, 'sticker-parcel', parcel(120, 122, 1.15), '#d8f3ff')
_sticker(D, 'sticker-door', mini_door(120, 122, 1.15, '#ff6b5e') + heart(120, 106, 26, '#ffd1dc'), '#ffe9b8')
_sticker(D, 'sticker-frog', frog(120, 124, 1.4), '#ffd9ec')
_sticker(D, 'sticker-zip', hero(100, 204, 0.8) + parcel(172, 168, 0.52), '#e6dcff')

# ---- Zip's WINDOW WASH -------------------------------------------------------------------------------------------------
MUD, MUD_DARK = '#8f6040', '#74492e'
M('bg-wall', svg(2000, 1400, f'<rect width="2000" height="1400" fill="#bd9bf0"/>' + ''.join(f'<rect x="{x * 250 - (125 if y % 2 else 0) + 6}" y="{y * 140 + 6}" width="238" height="128" rx="14" fill="{"#c6a7f4" if (x + y) % 3 else "#b490ea"}"/>' for y in range(10) for x in range(9))))
M('window', svg(600, 640, f'<path d="M14 14 L586 14 L586 580 L14 580 Z M70 40 L70 540 L530 540 L530 40 Z" fill="{CREAM}" {S8}/><rect x="4" y="560" width="592" height="56" rx="16" fill="{GOLD}" {S8}/>'))
M('room', svg(480, 520, f'<rect width="480" height="520" fill="#ffe2b0"/><path d="M0 0 L110 0 Q90 170 0 250 Z" fill="{CORAL}"/><path d="M480 0 L370 0 Q390 170 480 250 Z" fill="{CORAL}"/><rect y="440" width="480" height="80" fill="#e0a56c"/>'))
for i, d in enumerate(('M30 96 Q14 40 70 34 Q96 -2 140 26 Q196 22 188 80 Q206 130 158 146 Q130 184 92 160 Q36 172 30 96 Z', 'M22 84 Q26 30 84 40 Q124 6 158 44 Q204 60 184 108 Q188 158 136 152 Q98 186 66 152 Q16 146 22 84 Z')):
    M(f'mud-{i + 1}', svg(210, 190, f'<path d="{d}" fill="{MUD if i == 0 else MUD_DARK}"/>'))


def sponge(x, y, k):
    return f'<g transform="translate({x} {y}) scale({k})"><rect x="-78" y="-46" width="156" height="92" rx="26" fill="#ffd64a" {S8}/><rect x="-78" y="20" width="156" height="28" rx="14" fill="#6fd0a0" {S6}/>' + ''.join(f'<ellipse cx="{a}" cy="{b}" rx="{r}" ry="{r * 0.7}" fill="#e6b02e"/>' for a, b, r in ((-46, -18, 11), (-10, 0, 8), (24, -22, 12), (52, 2, 7))) + '</g>'


def grandma(x, y, k):
    hair = '#e9e6f2'
    return (f'<g transform="translate({x} {y}) scale({k})"><circle cx="0" cy="-150" r="44" fill="{hair}" {S8}/><path d="M-110 180 Q-120 40 0 40 Q120 40 110 180 Z" fill="#8f6cc8" {S8}/><circle cx="0" cy="-46" r="100" fill="{hair}" {S8}/><ellipse cx="0" cy="-26" rx="80" ry="76" fill="#ffd3ae"/>'
            f'<circle cx="-32" cy="-34" r="25" fill="#ffffff" stroke="{GOLD}" stroke-width="9"/><circle cx="32" cy="-34" r="25" fill="#ffffff" stroke="{GOLD}" stroke-width="9"/><circle cx="-32" cy="-32" r="9" fill="{INK}"/><circle cx="32" cy="-32" r="9" fill="{INK}"/><path d="M-28 12 Q0 40 28 12" fill="none" {S8}/><circle cx="-56" cy="2" r="13" fill="#ffab9a"/><circle cx="56" cy="2" r="13" fill="#ffab9a"/></g>')


def bowl(x, y, k):
    return (f'<g transform="translate({x} {y}) scale({k})"><path d="M-74 -96 Q-126 -40 -116 24 Q-100 104 0 104 Q100 104 116 24 Q126 -40 74 -96 Z" fill="#e2f7ff" {S8}/><path d="M-112 -28 L112 -28 Q124 98 0 98 Q-124 98 -112 -28 Z" fill="#7fd3f7"/>'
            f'<path d="M34 28 L74 -2 L74 58 Z" fill="{ORANGE}" {S6}/><ellipse cx="-4" cy="28" rx="50" ry="34" fill="{ORANGE}" {S6}/><circle cx="-26" cy="20" r="8" fill="{INK}"/><path d="M-44 38 Q-32 46 -24 38" fill="none" {S5}/></g>')


def tub(x, y, k):
    return (f'<g transform="translate({x} {y}) scale({k})"><path d="M-230 -60 L230 -60 Q220 100 130 100 L-130 100 Q-220 100 -230 -60 Z" fill="#ffffff" {S8}/><rect x="-246" y="-84" width="492" height="38" rx="19" fill="{TEAL}" {S8}/>'
            + ''.join(f'<circle cx="{a}" cy="{-92 - (i % 2) * 14}" r="{30 + (i * 7) % 12}" fill="#ffffff" stroke="#bfe4f5" stroke-width="5"/>' for i, a in enumerate(range(-190, 200, 62))) + '</g>')


M('sponge', svg(180, 130, sponge(90, 64, 1)))
M('suds', svg(110, 110, ''.join(f'<circle cx="{a}" cy="{b}" r="{r}" fill="#ffffff" stroke="#bfe4f5" stroke-width="4"/>' for a, b, r in ((36, 62, 26), (72, 66, 28), (54, 36, 24)))))
M('grandma', svg(330, 390, grandma(165, 206, 1)))
M('fish', svg(280, 240, bowl(140, 122, 1)))
M('tub', svg(520, 260, tub(260, 140, 1)))


def wstep(name, body):
    M(f'step-{name}', svg(120, 120, body))


def pane(x, y, k, inside):
    return f'<g transform="translate({x} {y}) scale({k})"><rect x="-50" y="-52" width="100" height="98" rx="10" fill="{PANE}" stroke="{CREAM}" stroke-width="12"/><rect x="-50" y="-52" width="100" height="98" rx="10" fill="none" {S5}/>{inside}</g>'


wstep('sponge', sponge(60, 60, 0.66))
wstep('fish', bowl(60, 60, 0.46))
wstep('bath', tub(60, 70, 0.22) + f'<circle cx="60" cy="34" r="13" fill="#fff" {S5}/><circle cx="88" cy="20" r="8" fill="#fff" {S5}/>')
_sticker(M, 'sticker-sponge', sponge(120, 128, 0.95) + ''.join(f'<circle cx="{a}" cy="{b}" r="{r}" fill="#ffffff" {S5}/>' for a, b, r in ((74, 66, 14), (164, 58, 18), (122, 46, 10))), '#d8f3ff')
_sticker(M, 'sticker-grandma', grandma(120, 128, 0.46), '#ffd9ec')
_sticker(M, 'sticker-fish', bowl(120, 122, 0.78), '#ffe9b8')
_sticker(M, 'sticker-bath', hero(120, 176, 0.62) + tub(120, 164, 0.36), '#e6dcff')


# ---- Scoot's SKATE PARK ---------------------------------------------------------------------------------------------
import math

PIECES = {'ramp': '#ff7f6b', 'hill': '#6fcf5a', 'dip': '#4da3ff', 'bridge': GOLD, 'tramp': '#b48ff0'}


def height(kind, u):
    """The same as heightAt in src/core/hero/parkShapes.ts."""
    bump = (1 - math.cos(math.pi * 2 * u)) / 2
    return {'ramp': 110 * u * u * (3 - 2 * u), 'hill': 105 * bump, 'dip': -98 * bump, 'bridge': 30 * math.sin(math.pi * u), 'tramp': 0}[kind]


def piece(kind):
    """A piece of path in a 290 x 280 picture: 250 wide, its lower edge at the bottom."""
    if kind == 'tramp':
        return (f'<path d="M50 150 L40 274 M240 150 L250 274 M145 160 L145 274" stroke="{INK}" stroke-width="22" stroke-linecap="round"/><path d="M50 150 L40 274 M240 150 L250 274 M145 160 L145 274" stroke="#b9c4d8" stroke-width="10" stroke-linecap="round"/>'
                f'<rect x="20" y="130" width="250" height="36" rx="18" fill="{PIECES[kind]}" {S8}/>')
    top = ' '.join(f'L{20 + 250 * i / 24:.1f} {130 - height(kind, i / 24):.1f}' for i in range(25))
    under = 'L222 276 Q222 176 145 176 Q68 176 68 276 L20 276' if kind == 'bridge' else 'L20 276'
    line = 'M' + top[1:]
    return f'<path d="M20 276 {top} L270 276 {under} Z" fill="{PIECES[kind]}" {S8}/><path d="{line}" fill="none" stroke="{CREAM}" stroke-width="12"/>'


for k in PIECES:
    P(f'piece-{k}', svg(290, 280, piece(k)))
P('slab', svg(400, 150, f'<rect x="4" y="4" width="392" height="142" rx="6" fill="#8fa0c4" {S8}/><rect x="6" y="4" width="388" height="22" fill="{CREAM}"/>'))


def mini(kind, x, y, k):
    return f'<g transform="translate({x - 145 * k} {y - 150 * k}) scale({k})">{piece(kind)}</g>'


P('step-ramp', svg(120, 120, mini('ramp', 60, 46, 0.42)))
P('step-hill', svg(120, 120, mini('hill', 60, 46, 0.42)))
P('step-bridge', svg(120, 120, mini('bridge', 60, 46, 0.42)))
P('step-tramp', svg(120, 120, mini('tramp', 60, 50, 0.42)))
_sticker(P, 'sticker-scoot', hero(112, 178, 0.72, 'scoot') + f'<path d="M50 196 L196 196" {S8}/>', '#d8f3ff')
_sticker(P, 'sticker-ramp', mini('ramp', 120, 100, 0.62), '#ffe9b8')
_sticker(P, 'sticker-bridge', mini('bridge', 120, 100, 0.62), '#ffd9ec')
_sticker(P, 'sticker-tramp', hero(120, 126, 0.46, 'scoot') + mini('tramp', 120, 142, 0.5), '#e6dcff')

# ---- Scoot's HIDE AND SEEK --------------------------------------------------------------------------------------------
BOX = f'<path d="M20 60 L240 60 L232 226 L28 226 Z" fill="#dda566" {S8}/><path d="M20 60 L2 22 L112 34 L130 60 Z M240 60 L258 22 L148 34 L130 60 Z" fill="#eebd84" {S8}/>' + star(130, 146, 40)
BARREL = f'<path d="M40 20 L200 20 Q236 122 200 226 L40 226 Q4 122 40 20 Z" fill="#b9763f" {S8}/><path d="M26 72 L214 72 M26 176 L214 176" stroke="#8fa0c4" stroke-width="18"/><path d="M92 24 Q78 122 92 222 M148 24 Q162 122 148 222" fill="none" {S5}/>'
POT = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#58b34c" {S6}/>' for x, y, r in ((60, 76, 40), (180, 76, 40), (120, 60, 52))) + f'<path d="M30 112 L210 112 L188 226 L52 226 Z" fill="{CORAL}" {S8}/><rect x="16" y="94" width="208" height="38" rx="14" fill="#ff9d8a" {S8}/>'
TENT = f'<path d="M130 14 L250 226 L10 226 Z" fill="#4db7ea" {S8}/><path d="M130 14 L176 226 L84 226 Z" fill="{CREAM}" {S6}/><path d="M130 60 L156 226 L104 226 Z" fill="#35406e"/>'
H('box', svg(260, 232, BOX))
H('barrel', svg(240, 232, BARREL))
H('pot', svg(240, 232, POT))
H('tent', svg(260, 232, TENT))
LEAF = f'<path d="M60 150 L60 60" {S8}/><path d="M60 92 Q6 84 14 26 Q62 30 60 92 Z M60 92 Q114 84 106 26 Q58 30 60 92 Z" fill="#6fcf5a" {S6}/><path d="M60 66 Q34 30 60 4 Q86 30 60 66 Z" fill="#8fe07a" {S6}/>'
H('leaf', svg(120, 156, LEAF))


def small_mole(x, y, k, cap=0, laugh=False):
    return f'<g transform="translate({x - 170 * k} {y - 150 * k}) scale({k})">{mole_head(CAPS[cap], laugh)}</g>'


H('step-box', svg(120, 120, small_mole(60, 40, 0.24) + f'<g transform="translate(18 54) scale(0.32 0.28)">{BOX}</g>'))
H('step-barrel', svg(120, 120, small_mole(60, 38, 0.24, 2) + f'<g transform="translate(20 52) scale(0.33 0.29)">{BARREL}</g>'))
H('step-blue', svg(120, 120, small_mole(60, 62, 0.34, 1)))
H('step-leaf', svg(120, 120, small_mole(60, 76, 0.28, 0, True) + f'<g transform="translate(40 2) scale(0.32)">{LEAF}</g>'))
_sticker(H, 'sticker-peek', small_mole(120, 96, 0.44) + f'<g transform="translate(64 118) scale(0.43 0.36)">{BOX}</g>', '#ffe9b8')
_sticker(H, 'sticker-blue', small_mole(120, 124, 0.56, 1, True), '#d8f3ff')
_sticker(H, 'sticker-leaf', small_mole(120, 142, 0.5, 2, True) + f'<g transform="translate(88 24) scale(0.52)">{LEAF}</g>', '#dff5d0')
_sticker(H, 'sticker-tent', f'<g transform="translate(46 58) scale(0.57)">{TENT}</g>', '#ffd9ec')

# ---- Scoot's BUBBLE POP -------------------------------------------------------------------------------------------------


def bub(x, y, r):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c9f0ff" {S6}/><ellipse cx="{x - r * 0.42:.1f}" cy="{y - r * 0.46:.1f}" rx="{r * 0.22:.1f}" ry="{r * 0.13:.1f}" fill="#fff" transform="rotate(-40 {x - r * 0.42:.1f} {y - r * 0.46:.1f})"/>'


O('step-blow', svg(120, 120, bub(68, 48, 38) + f'<path d="M40 82 L18 108" stroke="{GOLD}" stroke-width="13" stroke-linecap="round"/>'))
O('step-lots', svg(120, 120, bub(40, 44, 30) + bub(86, 74, 26) + bub(38, 94, 15) + bub(90, 24, 13)))
O('step-giant', svg(120, 120, bub(60, 60, 54) + hero(60, 96, 0.38, 'scoot')))
_sticker(O, 'sticker-ball', bub(120, 122, 76) + f'<g transform="translate(66 68) scale(0.72)">{BALL}</g>', '#ffd9ec')
_sticker(O, 'sticker-sock', bub(120, 122, 76) + f'<g transform="translate(76 66) scale(0.74)">{SOCK}</g>', '#ffe9b8')
_sticker(O, 'sticker-duck', bub(120, 122, 76) + f'<g transform="translate(120 122) scale(0.6)"><g transform="translate(-75 -75)">{duck()}</g></g>', '#dfe6ff')
_sticker(O, 'sticker-giant', bub(120, 122, 82) + hero(120, 176, 0.56, 'scoot'), '#e6dcff')


# ---- Kite's STARRY NIGHT ------------------------------------------------------------------------------------------------
import json

SHAPES = json.load(open('src/core/hero/starShapes.json', encoding='utf-8'))
DOTS = {1: [1], 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 1, 2], 6: [2, 2, 2], 7: [2, 3, 2], 8: [3, 2, 3]}


def star_dots(n, x=115, y=115, k=1.0):
    pts = ' L'.join(f'{x + (104 if i % 2 == 0 else 72) * k * math.sin(i * math.pi / 5):.1f},{y - (104 if i % 2 == 0 else 72) * k * math.cos(i * math.pi / 5):.1f}' for i in range(10))
    out = f'<path d="M{pts} Z" fill="#ffd64a" {S6} stroke-linejoin="round"/>'
    rows = DOTS[n]
    for r, m in enumerate(rows):
        for c in range(m):
            out += f'<circle cx="{x + (c - (m - 1) / 2) * 34 * k:.1f}" cy="{y + (r - (len(rows) - 1) / 2) * 32 * k:.1f}" r="{12 * k:.1f}" fill="{INK}"/>'
    return out


def shape(name, x, y, k):
    s = SHAPES[name]
    pts = ' L'.join(f'{x + a * k:.1f},{y + b * k:.1f}' for a, b in s['stars'])
    return f'<path d="M{pts} Z" fill="{s["color"]}" {S8} stroke-linejoin="round"/>' + smile(x, y + 30 * k, max(0.5, k))


def nightmoon(x, y, r, awake=False):
    eyes = f'<circle cx="{x - r * 0.34}" cy="{y}" r="{r * 0.1}" fill="{INK}"/><circle cx="{x + r * 0.34}" cy="{y}" r="{r * 0.1}" fill="{INK}"/>' if awake else f'<path d="M{x - r * 0.5} {y} Q{x - r * 0.34} {y + r * 0.16} {x - r * 0.18} {y} M{x + r * 0.18} {y} Q{x + r * 0.34} {y + r * 0.16} {x + r * 0.5} {y}" fill="none" {S5}/>'
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff0b0" {S8}/>{eyes}<ellipse cx="{x}" cy="{y + r * 0.42}" rx="{r * 0.13}" ry="{r * 0.15}" fill="{INK}"/>'
            f'<path d="M{x - r * 0.86} {y - r * 0.5} Q{x - r * 0.2} {y - r * 1.7} {x + r * 1.05} {y - r * 0.9} Q{x + r * 0.7} {y - r * 0.8} {x + r * 0.86} {y - r * 0.5} Q{x} {y - r * 0.8} {x - r * 0.86} {y - r * 0.5} Z" fill="#6f7fe0" {S6}/><circle cx="{x + r * 1.05}" cy="{y - r * 0.86}" r="{r * 0.16}" fill="{CREAM}" {S5}/>')


for i in DOTS:
    N(f'star-{i}', svg(230, 230, star_dots(i)))
for k, s in SHAPES.items():
    N(f'pic-{k}', svg(s['w'], s['h'], shape(k, s['w'] / 2, s['h'] / 2, 1)))
N('line', svg(200, 24, '<rect x="0" y="2" width="200" height="20" fill="#fff3a8"/>'))
N('card', svg(260, 260, f'<circle cx="130" cy="130" r="122" fill="#dfe8ff" {S8}/>'))
N('moon', svg(560, 560, nightmoon(270, 320, 215)))
N('moon-awake', svg(560, 560, nightmoon(270, 320, 215, True)))
N('bg-night', svg(2000, 1400, '<rect width="2000" height="1400" fill="#2f3f86"/>' + ''.join(f'<circle cx="{(i * 397) % 2000}" cy="{(i * 233) % 1000}" r="{4 + i % 4}" fill="#fff3c4"/>' for i in range(60)) + ''.join(f'<ellipse cx="{x}" cy="1330" rx="260" ry="120" fill="#5c6fc0"/>' for x in range(0, 2100, 330))))
N('step-hat', svg(120, 120, star_dots(3, 60, 62, 0.52)))
N('step-house', svg(120, 120, star_dots(5, 60, 62, 0.52)))
N('step-fish', svg(120, 120, star_dots(8, 60, 62, 0.52)))
N('step-moon', svg(120, 120, nightmoon(56, 70, 42)))
_sticker(N, 'sticker-star', star_dots(5, 120, 124, 0.76), '#c9d4ff')
_sticker(N, 'sticker-moon', nightmoon(114, 134, 62), '#a9b8f5')
_sticker(N, 'sticker-rocket', shape('rocket', 120, 122, 0.24), '#dfe6ff')
_sticker(N, 'sticker-fish', shape('fish', 120, 122, 0.22), '#c9f0ff')

# ---- Kite's RAINBOW PAINTER ---------------------------------------------------------------------------------------------
PAINTS = ['#ff5d55', '#ff9a3c', '#ffd93b', '#62cf5c', '#4aa8f5', '#a47cf0']


def blob(x, y, k, color='#fff'):
    return f'<path d="M{x - 84 * k} {y + 6 * k} Q{x - 96 * k} {y - 50 * k} {x - 46 * k} {y - 56 * k} Q{x - 20 * k} {y - 100 * k} {x + 24 * k} {y - 74 * k} Q{x + 80 * k} {y - 78 * k} {x + 80 * k} {y - 22 * k} Q{x + 104 * k} {y + 30 * k} {x + 54 * k} {y + 48 * k} Q{x + 30 * k} {y + 98 * k} {x - 16 * k} {y + 70 * k} Q{x - 74 * k} {y + 78 * k} {x - 84 * k} {y + 6 * k} Z" fill="{color}" {S6}/>'


def tint_cloud(color):
    return puffy(340, 220, [(66, 146, 54), (138, 96, 74), (226, 104, 68), (278, 152, 50), (172, 150, 62)], smile(176, 120, 0.9)).replace('#ffffff', color)


R('cloud', tint_cloud('#ffffff'))
R('blob', svg(210, 200, blob(104, 100, 1)))
R('arc', svg(1000, 510, f'<path d="M30 510 A 470 470 0 0 1 970 510" fill="none" stroke="#fff" stroke-width="47"/>'))
R('card', svg(400, 330, f'<rect x="10" y="10" width="380" height="310" rx="60" fill="{CREAM}" {S8}/>'))
R('duck', svg(130, 150, duck().replace(YDUCK, '#b48ff0').replace(YDUCK2, '#cdb4f8')))


def mini_bow(cx, cy, r, colors):
    return ''.join(f'<path d="M{cx - r * 0.86 ** i:.1f} {cy} A {r * 0.86 ** i:.1f} {r * 0.86 ** i:.1f} 0 0 1 {cx + r * 0.86 ** i:.1f} {cy}" fill="none" stroke="{c}" stroke-width="{r * 0.15:.1f}"/>' for i, c in enumerate(colors))


GREY = '#dfe6f2'
for n in (1, 2, 3):
    R(f'step-{n}', svg(120, 120, mini_bow(60, 92, 50, PAINTS[:n * 2] + [GREY] * (6 - n * 2))))
R('step-sneeze', svg(120, 120, small(duck().replace(YDUCK, '#b48ff0').replace(YDUCK2, '#cdb4f8'), 14, 8, 0.7)))
_sticker(R, 'sticker-rainbow', mini_bow(120, 172, 78, PAINTS), '#e4f5ff')
_sticker(R, 'sticker-duck', small(duck().replace(YDUCK, '#b48ff0').replace(YDUCK2, '#cdb4f8'), 60, 56, 0.96), '#fff0c4')
_sticker(R, 'sticker-paint', blob(96, 100, 0.5, PAINTS[0]) + blob(152, 108, 0.5, PAINTS[2]) + blob(122, 158, 0.5, PAINTS[1]), '#dff5d0')
_sticker(R, 'sticker-kite', small(BLUE_WINGS, 30, 70, 0.6) + hero(120, 206, 0.9, 'kite'), '#ffdff0')

# ---- Kite's BABY BIRDS --------------------------------------------------------------------------------------------------
BIRDS = ['#6ec3f7', '#ff8fbd', '#8fdc7a', '#b48ff0']


def birdie(color, look='sit'):
    """A round baby bird (170 x 170), looking at us."""
    eyes = f'<path d="M48 76 Q58 86 68 76 M102 76 Q112 86 122 76" fill="none" {S5}/>' if look == 'sleep' else f'<circle cx="58" cy="76" r="9" fill="{INK}"/><circle cx="112" cy="76" r="9" fill="{INK}"/>'
    beak = f'<ellipse cx="85" cy="106" rx="24" ry="22" fill="{BEAK}" {S5}/><ellipse cx="85" cy="108" rx="13" ry="12" fill="#d8455a"/>' if look == 'open' else f'<path d="M66 94 Q85 84 104 94 Q85 122 66 94 Z" fill="{BEAK}" {S5}/>'
    return f'<path d="M84 22 Q74 2 90 4 M88 22 Q100 2 104 10" fill="none" {S6}/><circle cx="85" cy="92" r="70" fill="{color}" {S6}/><ellipse cx="85" cy="128" rx="40" ry="28" fill="#fff" opacity=".45"/>{eyes}{beak}'


for i, c in enumerate(BIRDS):
    for look in ('sit', 'open', 'sleep'):
        Y(f'bird-{i + 1}-{look}', svg(170, 170, birdie(c, look)))
NEST = f'<path d="M10 40 Q150 84 290 40 Q276 144 150 146 Q24 144 10 40 Z" fill="#c08a52" {S8}/><path d="M30 76 Q150 118 270 76 M48 106 Q150 138 252 106" fill="none" stroke="#8a5a34" stroke-width="7"/>'
BOWTIE = f'<path d="M60 40 Q20 4 10 24 L10 62 Q20 78 60 46 Q100 78 110 62 L110 24 Q100 4 60 40 Z" fill="#fff" {S6}/><circle cx="60" cy="43" r="13" fill="#fff" {S5}/>'
Y('nest', svg(300, 160, NEST))
Y('bow', svg(120, 86, BOWTIE))
Y('tree', svg(860, 1160, f'<path d="M390 1150 Q440 700 410 300 L500 300 Q500 700 540 1150 Z M420 560 L700 470 L700 510 L440 640 Z M420 280 L200 180 L190 220 L420 350 Z M430 860 L170 780 L170 820 L440 930 Z" fill="#a8703f" {S8}/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#6fc65a"/>' for x, y, r in ((450, 170, 150), (290, 230, 120), (610, 230, 130), (720, 470, 110), (160, 780, 110)))))
BERRY = f'<path d="M50 34 Q50 14 66 8" fill="none" {S6}/><circle cx="50" cy="62" r="36" fill="#e8435a" {S6}/><ellipse cx="38" cy="50" rx="9" ry="6" fill="#fff" opacity=".7"/><path d="M50 32 Q24 8 18 28 Q30 42 50 32 Z" fill="#6fc65a" {S5}/>'
Y('berry', svg(100, 104, BERRY))
Y('tray', svg(620, 170, f'<ellipse cx="310" cy="96" rx="300" ry="62" fill="#94632f" {S8}/><ellipse cx="310" cy="80" rx="286" ry="50" fill="#d9a566" {S6}/>'))
Y('step-pick', svg(120, 120, small(birdie(BIRDS[0]), 12, 10, 0.57)))
Y('step-nest', svg(120, 120, small(birdie(BIRDS[1]), 26, 0, 0.4) + small(NEST, 9, 56, 0.34)))
Y('step-big', svg(120, 120, small(birdie(BIRDS[3]), 14, 0, 0.54) + small(NEST, 27, 74, 0.22)))
Y('step-feed', svg(120, 120, small(BERRY, 14, 8, 0.94)))
_sticker(Y, 'sticker-blue', small(birdie(BIRDS[0]), 50, 48, 0.82), '#fff0c4')
_sticker(Y, 'sticker-nest', small(birdie(BIRDS[1], 'open'), 76, 48, 0.54) + small(NEST, 48, 122, 0.48), '#dff5d0')
_sticker(Y, 'sticker-big', small(birdie(BIRDS[3]), 58, 38, 0.74) + small(NEST, 66, 142, 0.36), '#d8f3ff')
_sticker(Y, 'sticker-sleep', small(birdie(BIRDS[2], 'sleep'), 50, 52, 0.82), '#c9d4ff')


# ---- Tug's STACK AND SMASH ----------------------------------------------------------------------------------------------
TOYS = {'red': '#ff6a5e', 'yellow': '#ffd13f', 'blue': '#4db2f2', 'green': '#6fc95e'}


def toy_block(x, y, k, color='#fff'):
    return f'<g transform="translate({x} {y}) scale({k})"><rect x="-116" y="-62" width="232" height="124" rx="24" fill="{color}" {S6}/><path d="M0 -40 L11 -13 L40 -11 L18 7 L25 36 L0 20 L-25 36 L-18 7 L-40 -11 L-11 -13 Z" fill="#fff" opacity="0.75"/></g>'


FOOD = {
    'pumpkin': (150, f'<ellipse cx="50" cy="84" rx="44" ry="60" fill="#ff9230" {S5}/><ellipse cx="190" cy="84" rx="44" ry="60" fill="#ff9230" {S5}/><ellipse cx="85" cy="82" rx="48" ry="64" fill="#ff9f45" {S5}/><ellipse cx="155" cy="82" rx="48" ry="64" fill="#ff9f45" {S5}/><ellipse cx="120" cy="82" rx="44" ry="66" fill="#ffab58" {S5}/><rect x="106" y="2" width="28" height="22" rx="8" fill="#5fae4a" {S5}/>'),
    'donut': (110, f'<rect x="6" y="20" width="228" height="86" rx="43" fill="#e0a25c" {S6}/><path d="M8 58 Q8 6 60 6 L180 6 Q232 6 232 58 Q214 78 196 60 Q176 82 154 62 Q134 84 112 62 Q90 82 70 60 Q46 82 8 58 Z" fill="#ff8fc0" {S5}/>' + ''.join(f'<rect x="{x}" y="{y}" width="16" height="7" rx="3" fill="{c}" transform="rotate({r} {x} {y})"/>' for x, y, c, r in ((50, 26, '#fff', 20), (90, 40, '#ffe066', -30), (130, 24, '#7fd8ff', 10), (170, 42, '#fff', 40), (196, 28, '#ffe066', 0)))),
    'cheese': (110, f'<rect x="6" y="8" width="228" height="96" rx="20" fill="#ffd34a" {S6}/><circle cx="60" cy="50" r="15" fill="#eab02c"/><circle cx="118" cy="72" r="11" fill="#eab02c"/><circle cx="172" cy="42" r="18" fill="#eab02c"/><circle cx="206" cy="80" r="9" fill="#eab02c"/>'),
}
BIGBOX = f'<rect x="6" y="6" width="328" height="238" rx="14" fill="#d9a566" {S8}/><rect x="146" y="6" width="48" height="238" fill="#f0d3a0"/><path d="M86 160 L112 128 L138 160 M206 160 L232 128 L258 160" fill="none" stroke="{INK}" stroke-width="7"/>'
NIGHTCAP = f'<path d="M20 110 Q30 14 130 18 Q196 26 190 96 Q168 58 140 62 Q168 84 164 110 Z" fill="#6f7fe0" {S6}/><rect x="10" y="98" width="164" height="30" rx="15" fill="{CREAM}" {S5}/><circle cx="190" cy="104" r="18" fill="{CREAM}" {S5}/>'
A('block', svg(240, 130, toy_block(120, 65, 1)))
for n, (h, body) in FOOD.items():
    A(n, svg(240, h, body))
A('card', svg(320, 420, f'<rect x="8" y="8" width="304" height="404" rx="40" fill="{CREAM}" {S8}/>'))
A('box', svg(340, 250, BIGBOX))
A('lid', svg(370, 76, f'<rect x="6" y="6" width="358" height="64" rx="12" fill="#c98f4e" {S8}/><rect x="160" y="6" width="50" height="64" fill="#f0d3a0"/>'))
A('nightcap', svg(220, 140, NIGHTCAP))


def food(n, x, y, k):
    return small(FOOD[n][1], x, y, k)


A('step-1', svg(120, 120, toy_block(60, 94, 0.34, TOYS['blue']) + toy_block(60, 58, 0.34, TOYS['yellow']) + toy_block(60, 22, 0.34, TOYS['red'])))
A('step-2', svg(120, 120, toy_block(60, 92, 0.42, TOYS['green']) + toy_block(60, 54, 0.3, TOYS['yellow']) + toy_block(60, 26, 0.2, TOYS['red'])))
A('step-3', svg(120, 120, food('pumpkin', 14, 62, 0.38) + food('donut', 14, 24, 0.38)))
A('step-box', svg(120, 120, small_mole(60, 44, 0.24, 1) + small(BIGBOX, 14, 56, 0.27)))
_sticker(A, 'sticker-tower', toy_block(120, 176, 0.52, TOYS['blue']) + toy_block(120, 122, 0.4, TOYS['yellow']) + toy_block(120, 80, 0.28, TOYS['red']), '#dff3ff')
_sticker(A, 'sticker-food', food('pumpkin', 60, 118, 0.5) + food('donut', 60, 70, 0.5), '#fff0c4')
_sticker(A, 'sticker-mole', small_mole(120, 100, 0.42, 1, True) + small(BIGBOX, 54, 128, 0.39), '#e6dcff')
_sticker(A, 'sticker-tug', hero(120, 206, 1.0, 'tug') + toy_block(66, 62, 0.24, TOYS['red']) + toy_block(176, 58, 0.24, TOYS['blue']), '#dff5d0')

# ---- Tug's MOVING DAY ---------------------------------------------------------------------------------------------------
# Every piece fills its cells of 150 px: that is how they fit together in the truck.
LEG = '#b9763c'
PIECES = {
    'fridge': (150, 300, f'<rect x="10" y="6" width="130" height="288" rx="26" fill="#bfeaf2" {S6}/><path d="M12 108 L138 108" {S5}/><rect x="28" y="40" width="12" height="44" rx="6" fill="{CREAM}" {S5}/><rect x="28" y="134" width="12" height="66" rx="6" fill="{CREAM}" {S5}/>'),
    'lamp': (150, 300, f'<rect x="66" y="110" width="18" height="160" fill="{LEG}" {S5}/><ellipse cx="75" cy="276" rx="54" ry="18" fill="{LEG}" {S5}/><path d="M42 10 L108 10 L142 124 L8 124 Z" fill="#ffcf4a" {S6}/>'),
    'sofa': (300, 150, f'<rect x="30" y="8" width="240" height="96" rx="34" fill="#ff8a7a" {S6}/><rect x="8" y="50" width="62" height="84" rx="28" fill="#ff7564" {S6}/><rect x="230" y="50" width="62" height="84" rx="28" fill="#ff7564" {S6}/><rect x="66" y="74" width="168" height="54" rx="18" fill="#ffa396" {S5}/><path d="M36 134 L36 146 M264 134 L264 146" stroke="{INK}" stroke-width="12"/>'),
    'bed': (300, 150, f'<rect x="8" y="6" width="28" height="140" rx="12" fill="{LEG}" {S5}/><rect x="264" y="56" width="28" height="90" rx="12" fill="{LEG}" {S5}/><rect x="30" y="72" width="240" height="56" rx="16" fill="{CREAM}" {S5}/><rect x="110" y="64" width="164" height="66" rx="18" fill="#8fa8f2" {S5}/><rect x="42" y="44" width="70" height="40" rx="18" fill="#fff" {S5}/>'),
    'tub': (300, 150, f'<path d="M10 52 L290 52 Q286 134 214 134 L86 134 Q14 134 10 52 Z" fill="#fff" {S6}/><path d="M84 134 L74 148 M216 134 L226 148" stroke="{GOLD}" stroke-width="16"/><circle cx="110" cy="40" r="24" fill="#d9f3ff" {S5}/><circle cx="154" cy="30" r="28" fill="#e9f9ff" {S5}/><circle cx="196" cy="42" r="22" fill="#d9f3ff" {S5}/>'),
    'table': (300, 150, f'<rect x="8" y="40" width="284" height="30" rx="14" fill="#e6ad70" {S6}/><path d="M42 72 L42 144 M258 72 L258 144" stroke="{LEG}" stroke-width="22"/><path d="M108 40 Q108 8 150 8 Q192 8 192 40 Z" fill="#7fd6c8" {S5}/>'),
    'plant': (150, 150, f'<circle cx="75" cy="48" r="42" fill="#6fc65a" {S5}/><circle cx="42" cy="66" r="26" fill="#83d46c" {S5}/><circle cx="108" cy="66" r="26" fill="#83d46c" {S5}/><path d="M34 88 L116 88 L104 146 L46 146 Z" fill="#ff8a5c" {S6}/>'),
    'drum': (150, 150, f'<rect x="12" y="34" width="126" height="104" rx="16" fill="#ff6a5e" {S6}/><path d="M16 52 L46 126 L75 52 L104 126 L134 52" fill="none" stroke="{CREAM}" stroke-width="7"/><ellipse cx="75" cy="34" rx="63" ry="20" fill="{CREAM}" {S6}/>'),
}
for n, (w, h, body) in PIECES.items():
    V(n, svg(w, h, body))


def wheels(xs, y, r):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#454653" {S6}/><circle cx="{x}" cy="{y}" r="{r * 0.45}" fill="{CREAM}" {S5}/>' for x in xs)


TRUCK = f'<rect x="10" y="10" width="650" height="510" rx="24" fill="#ffc23c" {S8}/><rect x="35" y="35" width="600" height="450" rx="8" fill="#8a6a4c"/><path d="M664 180 L790 180 Q850 190 880 320 L900 340 L900 520 L664 520 Z" fill="#4db2f2" {S8}/><path d="M700 214 L780 214 Q820 220 840 320 L700 320 Z" fill="{PANE}" {S6}/><rect x="10" y="516" width="890" height="40" rx="12" fill="#5a5f70" {S6}/>' + wheels((150, 500, 780), 560, 62)
V('truck', svg(920, 640, TRUCK))


def room(x, y, wall, floor, extra):
    return f'<rect x="{x}" y="{y}" width="450" height="300" fill="{wall}" {S6}/><rect x="{x}" y="{y + 262}" width="450" height="38" fill="{floor}" {S5}/>' + small(extra, x, y, 1)


HOME = (f'<path d="M20 214 L500 12 L980 214 Z" fill="#ff7f6b" {S8}/><rect x="36" y="208" width="928" height="642" fill="{CREAM}" {S8}/>'
        + room(46, 220, '#aebcf5', '#8f9be0', f'<rect x="250" y="40" width="110" height="110" rx="12" fill="#33438c" {S5}/>' + moon(305, 95, 30))
        + room(504, 220, '#c4eef5', '#8fd0dd', f'<rect x="60" y="40" width="80" height="100" rx="40" fill="#fff" {S5}/><path d="M330 40 L330 100 M290 100 L370 100" {S5}/>')
        + room(46, 540, '#ffd9b8', '#c98f5a', f'<rect x="150" y="40" width="150" height="96" rx="8" fill="#fff" {S5}/>' + heart(225, 90, 28))
        + room(504, 540, '#d9f0b8', '#b7cf86', f'<rect x="60" y="40" width="150" height="70" rx="10" fill="{ORANGE}" {S5}/><circle cx="330" cy="80" r="34" fill="{CREAM}" {S5}/>'))
V('house', svg(1000, 860, HOME))
V('step-1', svg(120, 120, small(TRUCK, 6, 24, 0.118)))
V('step-2', svg(120, 120, small(PIECES['sofa'][2], 10, 36, 0.33)))
V('step-3', svg(120, 120, small(PIECES['fridge'][2], 34, 8, 0.35)))
V('step-rooms', svg(120, 120, small(HOME, 4, 12, 0.112)))
_sticker(V, 'sticker-truck', small(TRUCK, 40, 66, 0.175), '#dff3ff')
_sticker(V, 'sticker-sofa', small(PIECES['sofa'][2], 48, 90, 0.48) + small(duck(), 92, 50, 0.44), '#fff0c4')
_sticker(V, 'sticker-tub', small(PIECES['tub'][2], 45, 82, 0.5), '#d8f3ff')
_sticker(V, 'sticker-house', small(HOME, 48, 56, 0.145), '#dff5d0')

# ---- Tug's TUG OF WAR ---------------------------------------------------------------------------------------------------
PUDDLE = f'<path d="M14 74 Q10 24 110 28 Q220 4 320 26 Q440 20 446 72 Q440 122 320 116 Q200 138 110 116 Q20 122 14 74 Z" fill="{MUD}" {S8}/><ellipse cx="170" cy="56" rx="60" ry="12" fill="#fff" opacity="0.35"/>'
SPLAT = f'<path d="M60 14 Q74 34 98 28 Q92 50 110 64 Q88 72 88 96 Q68 84 48 104 Q46 80 18 76 Q34 60 22 36 Q48 40 60 14 Z" fill="{MUD}" {S5}/>'
FLAG = f'<path d="M20 6 L20 40" stroke="{INK}" stroke-width="7"/><path d="M10 34 L90 34 L50 110 Z" fill="#ff5d55" {S6}/>'
T('mud', svg(460, 140, PUDDLE))
T('mud-front', svg(460, 80, f'<path d="M14 14 Q60 34 130 24 Q230 40 330 24 Q400 34 446 12 Q440 64 320 58 Q200 80 110 58 Q20 64 14 14 Z" fill="{MUD}" {S6}/>'))
T('splat', svg(120, 120, SPLAT))
T('flag', svg(100, 120, FLAG))
T('rope', svg(400, 36, f'<rect x="0" y="4" width="400" height="28" fill="#d9a566"/>' + ''.join(f'<path d="M{x} 32 L{x + 22} 4" stroke="#a8743c" stroke-width="6"/>' for x in range(-10, 400, 26))))
T('step-pull', svg(120, 120, f'<rect x="6" y="38" width="108" height="16" rx="8" fill="#d9a566" {S5}/>' + small(FLAG, 32, 34, 0.56)))
T('step-call', svg(120, 120, hero(60, 114, 0.56, 'zip')))
T('step-war', svg(120, 120, hero(60, 114, 0.5, 'tug')))
T('step-mud', svg(120, 120, small(SPLAT, 4, 4, 0.92)))
_sticker(T, 'sticker-tug', hero(120, 206, 1.0, 'tug') + small(SPLAT, 60, 130, 0.4), '#dff5d0')
_sticker(T, 'sticker-moles', small_mole(82, 116, 0.4, 0, True) + small_mole(160, 128, 0.4, 2, True), '#e6dcff')
_sticker(T, 'sticker-flag', f'<rect x="40" y="82" width="160" height="22" rx="11" fill="#d9a566" {S5}/>' + small(FLAG, 74, 78, 0.92), '#fff0c4')
_sticker(T, 'sticker-splash', small(PUDDLE, 46, 142, 0.32) + small(SPLAT, 70, 44, 0.84), '#ffe3d0')

print('hero art written to art/flat/squad, swing, gang, sky, strong, zipline, delivery, wash, skatepark, hideseek, bubblepop, ui')
