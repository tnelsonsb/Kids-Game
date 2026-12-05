# Draws the flat pictures for the home screen and the garage world:
#   ui/world-kitchen, ui/world-garage   home-screen tiles (one per world)
#   ui/tile-fire-truck, -police-car, -race-car, -monster-truck   garage hub tiles
#   ui/cone                             "coming soon" cone on a tile
#   bg/home                             the home screen scenery
#   garage/bg-room                      the garage room
# Then `npm run draw-art` gives them the soft shaded style.
#   python scripts/make-world-art.py
# The vehicle drawings (side views, facing right, in a 300 x 200 box) are reused by
# the car builder in milestone 7.
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from artlib import INK, svg, writer, star_path  # noqa: E402

write = writer('art/flat/ui')
SKY = '#bfe9ff'
GREY = '#d9dee5'
TIRE = '#3b3b44'


def wheel(cx, cy, r, tread=False):
    t = f'<circle cx="{cx}" cy="{cy}" r="{r - 7}" fill="none" stroke="#565663" stroke-width="7" stroke-dasharray="10 9"/>' if tread else ''
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{TIRE}" stroke="{INK}" stroke-width="8"/>{t}'
            f'<circle cx="{cx}" cy="{cy}" r="{r * 0.45:.0f}" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{max(4, r * 0.12):.0f}" fill="{INK}"/>')


def shine(d):
    return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.5"/>'


def fire_truck(body='#ff4d4d'):
    return (
        # ladder on top
        f'<rect x="30" y="34" width="165" height="12" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
        + ''.join(f'<path d="M{x} 34 L{x} 46" stroke="{INK}" stroke-width="5"/>' for x in range(52, 190, 24))
        + f'<rect x="40" y="46" width="10" height="16" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'
        f'<rect x="170" y="46" width="10" height="16" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'
        # body + cab
        f'<rect x="20" y="60" width="190" height="90" rx="14" fill="{body}" stroke="{INK}" stroke-width="8"/>'
        f'<path d="M200 150 L200 54 Q200 40 214 40 L252 40 Q266 40 272 54 L288 100 L288 150 Z" fill="{body}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<path d="M222 96 L222 56 L254 56 L268 96 Z" fill="{SKY}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<rect x="20" y="112" width="268" height="12" fill="#fff" opacity="0.9"/>'
        # hose reel + siren + headlight + bumper
        f'<circle cx="110" cy="92" r="20" fill="{GREY}" stroke="{INK}" stroke-width="6"/><circle cx="110" cy="92" r="8" fill="{INK}"/>'
        f'<rect x="232" y="24" width="28" height="18" rx="7" fill="#4da3ff" stroke="{INK}" stroke-width="6"/>'
        f'<circle cx="281" cy="104" r="8" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'
        f'<rect x="280" y="128" width="18" height="20" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
        + shine('M34 74 L120 74')
        + wheel(75, 155, 30) + wheel(240, 155, 30)
    )


def police_car(body='#ffffff', trim='#2b59c3'):
    return (
        f'<rect x="146" y="28" width="56" height="16" rx="7" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
        f'<rect x="150" y="18" width="24" height="16" rx="6" fill="#ff4d4d" stroke="{INK}" stroke-width="5"/>'
        f'<rect x="174" y="18" width="24" height="16" rx="6" fill="#4da3ff" stroke="{INK}" stroke-width="5"/>'
        f'<path d="M20 150 L20 106 Q22 92 40 90 L96 88 L130 50 Q135 44 146 44 L214 44 Q225 44 232 52 L262 88 L280 92 Q292 96 292 110 L292 150 Z" fill="{body}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<path d="M24 118 L288 118 L288 146 L24 146 Z" fill="{trim}"/>'
        f'<path d="M20 150 L20 106 Q22 92 40 90 L96 88 L130 50 Q135 44 146 44 L214 44 Q225 44 232 52 L262 88 L280 92 Q292 96 292 110 L292 150 Z" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<path d="M110 86 L138 56 L178 56 L178 86 Z" fill="{SKY}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<path d="M190 86 L190 56 L224 56 L248 86 Z" fill="{SKY}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<path d="{star_path(185, 104, 13, 6)}" fill="#ffd84d" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
        f'<circle cx="284" cy="104" r="7" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'
        + shine('M44 100 L96 98')
        + wheel(80, 150, 28) + wheel(240, 150, 28)
    )


def race_car(body='#ffb400', stripe='#ff4d4d'):
    return (
        f'<rect x="12" y="66" width="50" height="12" rx="5" fill="{stripe}" stroke="{INK}" stroke-width="6"/>'
        f'<rect x="28" y="76" width="12" height="26" fill="{stripe}" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="168" cy="80" r="22" fill="{stripe}" stroke="{INK}" stroke-width="6"/>'
        f'<path d="M170 72 Q188 70 190 84 L172 86 Z" fill="{SKY}" stroke="{INK}" stroke-width="4"/>'
        f'<path d="M15 140 L15 114 Q20 100 45 98 L124 94 Q140 76 168 76 Q196 76 210 94 L270 100 Q296 106 296 126 L296 140 Z" fill="{body}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<rect x="17" y="116" width="277" height="9" fill="{stripe}"/>'
        f'<circle cx="104" cy="114" r="17" fill="#fff" stroke="{INK}" stroke-width="5"/>'
        f'<path d="{star_path(104, 114, 11, 5)}" fill="{stripe}"/>'
        + shine('M40 106 L118 102')
        + wheel(72, 142, 28) + wheel(242, 142, 28)
    )


def monster_truck(body='#7bd148'):
    return (
        f'<rect x="96" y="92" width="112" height="16" rx="6" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
        f'<rect x="120" y="14" width="11" height="34" rx="4" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'
        f'<rect x="20" y="46" width="124" height="52" rx="10" fill="{body}" stroke="{INK}" stroke-width="8"/>'
        f'<path d="M140 98 L140 38 Q140 18 160 18 L218 18 Q234 18 244 38 L258 58 L284 62 Q294 64 294 78 L294 98 Z" fill="{body}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
        f'<path d="M160 58 L160 32 L214 32 L236 58 Z" fill="{SKY}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
        f'<path d="M30 80 Q60 64 88 80 Q116 64 140 80" fill="none" stroke="#ff8a3d" stroke-width="8" stroke-linecap="round"/>'
        f'<circle cx="286" cy="74" r="7" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'
        + shine('M34 60 L120 60')
        + wheel(80, 146, 52, tread=True) + wheel(232, 146, 52, tread=True)
    )


VEHICLES = {
    'fire-truck': (fire_truck, '#ffcf5c'),
    'police-car': (police_car, '#8fd3ff'),
    'race-car': (race_car, '#9be36b'),
    'monster-truck': (monster_truck, '#c792ff'),
}


def tile(w, bg, inner):
    return svg(w, w, (
        f'<ellipse cx="{w / 2}" cy="{w - 14}" rx="{w * 0.38:.0f}" ry="10" fill="{INK}" opacity="0.18"/>'
        f'<rect x="14" y="10" width="{w - 28}" height="{w - 34}" rx="{w * 0.19:.0f}" fill="{bg}" stroke="{INK}" stroke-width="10"/>'
        + inner
        + f'<path d="M50 {w * 0.2:.0f} Q80 36 {w * 0.38:.0f} 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'
    ))


for name, (draw, bg) in VEHICLES.items():
    write(f'tile-{name}', tile(340, bg, f'<g transform="translate(18 62)">{draw()}</g>'))

# World tiles (460 x 460).
pot = (
    '<g fill="#fff" opacity="0.85">'
    '<path d="M180 110 Q160 80 184 58 Q206 38 188 14" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>'
    '<path d="M270 104 Q250 74 274 52 Q296 32 278 8" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>'
    '</g>'
    f'<ellipse cx="96" cy="260" rx="26" ry="18" fill="#c92a20" stroke="{INK}" stroke-width="8"/>'
    f'<ellipse cx="364" cy="260" rx="26" ry="18" fill="#c92a20" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M106 214 L354 214 L340 350 Q336 380 304 380 L156 380 Q124 380 120 350 Z" fill="#e8392c" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<rect x="92" y="196" width="276" height="34" rx="17" fill="#ff6b5a" stroke="{INK}" stroke-width="9"/>'
    f'<path d="M118 198 Q230 112 342 198 Z" fill="#ff8f6b" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<circle cx="230" cy="138" r="20" fill="#ffd54a" stroke="{INK}" stroke-width="8"/>'
    '<path d="M146 250 L150 340" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'
    f'<circle cx="200" cy="300" r="10" fill="{INK}"/><circle cx="260" cy="300" r="10" fill="{INK}"/>'
    f'<path d="M206 326 Q230 346 254 326" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
)
write('world-kitchen', tile(460, '#ff8a6b', pot))

garage = (
    f'<path d="M58 206 L230 94 L402 206 Z" fill="#ff6b5a" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    f'<rect x="86" y="196" width="288" height="206" fill="#fff1d6" stroke="{INK}" stroke-width="9"/>'
    f'<rect x="126" y="236" width="208" height="166" fill="#3b3b44" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="126" y="236" width="208" height="62" fill="{GREY}" stroke="{INK}" stroke-width="8"/>'
    + ''.join(f'<path d="M130 {y} L330 {y}" stroke="#aab3bf" stroke-width="5"/>' for y in (256, 276))
    + f'<g transform="translate(122 300) scale(0.72)">{fire_truck()}</g>'
    f'<circle cx="230" cy="160" r="20" fill="#ffd54a" stroke="{INK}" stroke-width="7"/>'
)
write('world-garage', tile(460, '#6cc4ff', garage))

# The "coming soon" traffic cone.
write('cone', svg(120, 140, (
    f'<ellipse cx="60" cy="132" rx="50" ry="7" fill="{INK}" opacity="0.18"/>'
    f'<rect x="10" y="112" width="100" height="18" rx="7" fill="#ff8a3d" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M48 16 Q60 6 72 16 L96 114 L24 114 Z" fill="#ff8a3d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    '<path d="M40 48 L80 48 L85 66 L35 66 Z" fill="#fff"/>'
    '<path d="M31 82 L89 82 L93 98 L27 98 Z" fill="#fff"/>'
    f'<path d="M48 16 Q60 6 72 16 L96 114 L24 114 Z" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
)))

# Home screen scenery (2000 x 1400; the stage is x 200..1800, y 100..1300).
cloud = lambda x, y, s: (f'<g transform="translate({x} {y}) scale({s})" fill="#fff">'
                         '<circle cx="60" cy="60" r="44"/><circle cx="120" cy="44" r="58"/><circle cx="185" cy="64" r="42"/>'
                         '<rect x="20" y="60" width="210" height="46" rx="23"/></g>')
flowers = ''.join(
    f'<g transform="translate({x} {y})"><circle r="16" fill="{c}"/><circle r="7" fill="#ffd84d"/></g>'
    for x, y, c in [(330, 1150, '#ff8fc8'), (520, 1240, '#ffffff'), (1460, 1180, '#c792ff'), (1700, 1260, '#ff8fc8'),
                    (900, 1300, '#ffffff'), (1220, 1320, '#ff8fc8'), (160, 1290, '#c792ff')]
)
home = svg(2000, 1400, (
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#d8f3ff"/></linearGradient></defs>'
    '<rect width="2000" height="1400" fill="url(#sky)"/>'
    '<circle cx="1360" cy="250" r="150" fill="#ffe680" opacity="0.5"/>'
    f'<circle cx="1360" cy="250" r="105" fill="#ffd84d" stroke="{INK}" stroke-width="9"/>'
    + cloud(240, 170, 1.1) + cloud(820, 110, 0.9) + cloud(1540, 300, 0.7)
    + f'<path d="M-20 820 Q300 640 700 790 Q1100 900 1450 740 Q1750 620 2020 760 L2020 1400 L-20 1400 Z" fill="#a8e27a" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M-20 980 Q420 860 900 960 Q1400 1060 2020 920 L2020 1400 L-20 1400 Z" fill="#7fcc52" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M760 1400 Q860 1200 1000 1110 Q1110 1030 1100 975 Q1125 950 1150 975 Q1190 1050 1090 1150 Q970 1240 900 1400 Z" fill="#ffe2a8" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    + flowers
))
write('home', home, folder='art/flat/bg')

# The garage room (2000 x 1400).
tools = (
    # wrench
    '<path d="M0 0 L120 0" stroke="#5a6472" stroke-width="22" stroke-linecap="round"/>'
    '<circle cx="0" cy="0" r="26" fill="#5a6472"/><circle cx="-6" cy="0" r="12" fill="#e5c49a"/>'
)
pegs = ''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#b48e62"/>' for x in range(340, 1000, 60) for y in range(220, 560, 60))
room = svg(2000, 1400, (
    '<defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6e9fa"/><stop offset="1" stop-color="#b3d0ec"/></linearGradient></defs>'
    '<rect width="2000" height="1400" fill="url(#wall)"/>'
    + ''.join(f'<rect x="0" y="{y}" width="2000" height="6" fill="#fff" opacity="0.35"/>' for y in range(90, 900, 110))
    # pegboard with tools
    + f'<rect x="300" y="180" width="720" height="400" rx="20" fill="#e5c49a" stroke="{INK}" stroke-width="9"/>'
    + pegs
    + f'<g transform="translate(400 280) rotate(30)">{tools}</g>'
    + f'<g transform="translate(860 470) rotate(-150)">{tools}</g>'
    '<path d="M620 250 L620 400" stroke="#5a6472" stroke-width="16" stroke-linecap="round"/>'
    f'<rect x="580" y="228" width="80" height="34" rx="10" fill="#ff6b5a" stroke="{INK}" stroke-width="6"/>'
    '<path d="M760 240 L760 380" stroke="#5a6472" stroke-width="10" stroke-linecap="round"/>'
    f'<rect x="742" y="372" width="36" height="70" rx="12" fill="#ffd84d" stroke="{INK}" stroke-width="6"/>'
    # big garage door / window (right)
    + f'<rect x="1300" y="150" width="480" height="420" rx="24" fill="#fff6ea" stroke="{INK}" stroke-width="10"/>'
    f'<rect x="1328" y="178" width="424" height="364" rx="14" fill="#9fdcff" stroke="{INK}" stroke-width="7"/>'
    + cloud(1380, 240, 0.7)
    + ''.join(f'<rect x="1328" y="{y}" width="424" height="16" fill="#e8eef5" stroke="{INK}" stroke-width="5"/>' for y in (178, 214, 250))
    # bunting
    + '<path d="M-20 70 Q500 160 1000 90 T2020 80" fill="none" stroke="#4a2c1d" stroke-width="6"/>'
    + ''.join(f'<path d="M{x} {y} L{x + 80} {y + 6} L{x + 36} {y + 76} Z" fill="{c}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
              for x, y, c in [(120, 92, '#ff6b5a'), (330, 122, '#ffd84d'), (540, 132, '#4da3ff'), (750, 126, '#7bd148'),
                              (1050, 92, '#ff6b5a'), (1260, 80, '#ffd84d'), (1470, 76, '#4da3ff'), (1680, 80, '#7bd148')])
    # floor with a yellow line
    + f'<rect x="-20" y="860" width="2040" height="560" fill="#9fb0c2" stroke="{INK}" stroke-width="8"/>'
    '<rect x="-20" y="1050" width="2040" height="22" fill="#ffd84d" opacity="0.9"/>'
    + ''.join(f'<rect x="{x}" y="1050" width="60" height="22" fill="#3b3b44" opacity="0.8"/>' for x in range(0, 2000, 120))
    # stack of tires (left edge)
    + ''.join(f'<ellipse cx="140" cy="{y}" rx="110" ry="34" fill="{TIRE}" stroke="{INK}" stroke-width="8"/><ellipse cx="140" cy="{y}" rx="46" ry="14" fill="#5a6472"/>'
              for y in (840, 790, 740))
))
write('bg-room', room, folder='art/flat/garage')
print('wrote world art')
