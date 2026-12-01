# The garage pictures every vehicle shares (group "garage"): the lift, wheels, paint
# cans, accessory stickers and bins, step icons, the road and scenery, and the props
# for each special moment (campfire, ramp and toy cars, finish line, ducks).
from .common import *  # noqa: F401,F403  (shared colors, sizes and helpers)

# --- shared garage pieces -------------------------------------------------------------
G('wheel', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-36 -36 72 72" width="{round(72 * K)}" height="{round(72 * K)}">{wheel_drawing(30)}</svg>')

# The car lift the vehicle is built on: a platform, a post and a base.
G('lift', svg(880, 220, (
    f'<rect x="380" y="30" width="120" height="160" fill="{GREY}" stroke="{INK}" stroke-width="9"/>'
    + ''.join(f'<path d="M386 {y} L494 {y}" stroke="#aab3bf" stroke-width="6"/>' for y in (70, 110, 150))
    + f'<rect x="300" y="182" width="280" height="30" rx="12" fill="{STEEL}" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="8" y="8" width="864" height="34" rx="14" fill="#ffd84d" stroke="{INK}" stroke-width="8"/>'
    + ''.join(f'<path d="M{x} 12 L{x + 26} 38" stroke="{TIRE}" stroke-width="12" opacity="0.8"/>' for x in range(40, 850, 60))
)))

# Paint can: the tin (fixed) and the paint (white, tinted to each color in the game).
G('can-body', svg(160, 180, (
    f'<ellipse cx="80" cy="172" rx="62" ry="7" fill="{INK}" opacity="0.18"/>'
    f'<path d="M22 46 L22 150 Q22 166 40 166 L120 166 Q138 166 138 150 L138 46 Z" fill="{GREY}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<ellipse cx="80" cy="46" rx="58" ry="16" fill="#eef2f6" stroke="{INK}" stroke-width="8"/>'
    f'<path d="M26 46 Q80 -20 134 46" fill="none" stroke="{INK}" stroke-width="7"/>'
    '<path d="M34 70 L34 140" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.6"/>'
)))
G('can-paint', svg(160, 180, (
    '<ellipse cx="80" cy="46" rx="48" ry="11" fill="#ffffff"/>'
    '<path d="M32 46 Q32 70 40 74 Q48 78 48 92 Q48 102 56 102 Q64 102 64 90 L64 60 Q96 60 96 70 Q96 84 104 84 Q112 84 112 70 L128 46 Z" fill="#ffffff"/>'
    f'<rect x="22" y="104" width="116" height="42" fill="#ffffff" stroke="{INK}" stroke-width="6"/>'
)))

# Accessories: stickers and extras to put on the vehicle (about 120 px each).
ACC = {
    'acc-star': f'<path d="{star_path(60, 62, 50, 22)}" fill="#ffd84d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>',
    'acc-heart': f'<path d="M60 104 Q14 74 16 44 Q20 16 46 18 Q58 20 60 34 Q62 20 74 18 Q100 16 104 44 Q106 74 60 104 Z" fill="#ff6fae" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>',
    'acc-flame': (f'<path d="M14 92 Q10 60 34 40 Q30 58 46 62 Q40 30 66 12 Q62 40 84 52 Q86 40 96 34 Q112 60 106 92 Z" fill="#ff8a3d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                  '<path d="M34 92 Q34 74 48 66 Q50 78 60 80 Q60 66 74 58 Q90 76 84 92 Z" fill="#ffd84d"/>'),
    'acc-bolt': f'<path d="M70 8 L24 66 L56 66 L42 112 L96 48 L62 48 L80 8 Z" fill="#ffe14d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>',
    'acc-smiley': (f'<circle cx="60" cy="60" r="48" fill="#ffd84d" stroke="{INK}" stroke-width="7"/>'
                   f'<circle cx="44" cy="50" r="7" fill="{INK}"/><circle cx="76" cy="50" r="7" fill="{INK}"/>'
                   f'<path d="M38 72 Q60 94 82 72" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'),
    'acc-flag': (f'<path d="M24 112 L24 10" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
                 f'<rect x="26" y="12" width="76" height="54" fill="#fff" stroke="{INK}" stroke-width="6"/>'
                 + ''.join(f'<rect x="{26 + c * 19}" y="{12 + r * 18}" width="19" height="18" fill="{TIRE}"/>' for r in range(3) for c in range(4) if (r + c) % 2 == 0)
                 + f'<rect x="26" y="12" width="76" height="54" fill="none" stroke="{INK}" stroke-width="6"/>'),
    'acc-horn': (f'<path d="M14 50 L52 50 L104 18 L104 102 L52 70 L14 70 Z" fill="#ffc23d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                 f'<circle cx="18" cy="60" r="14" fill="#ff6b5a" stroke="{INK}" stroke-width="6"/>'),
    'acc-light': (f'<circle cx="60" cy="60" r="44" fill="{GREY}" stroke="{INK}" stroke-width="7"/>'
                  f'<circle cx="60" cy="60" r="30" fill="#fff3a0" stroke="{INK}" stroke-width="5"/>'
                  + sparkle(70, 50, 12)),
}
for name, body in ACC.items():
    G(name, svg(120, 120, body))

# Bins for the accessories (the pizza bins in garage blue).
G('bin-back', recolor(read('pizza/bin-back'), to(210), 0.25))
G('bin-front', recolor(read('pizza/bin-front'), to(210), 0.25))

# Step icons for the tracker along the top (90 x 90).
def icon(body, bg='#fff6e8'):
    return svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}')


G('step-build', icon(f'<g transform="translate(45 45) rotate(-40)"><rect x="-6" y="-8" width="12" height="40" rx="5" fill="{STEEL}" stroke="{INK}" stroke-width="4"/>'
                     f'<path d="M-16 -28 Q-16 -10 0 -10 Q16 -10 16 -28 L8 -28 L8 -18 L-8 -18 L-8 -28 Z" fill="{STEEL}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/></g>'))
G('step-paint', icon(f'<path d="M22 34 L22 64 Q22 70 30 70 L60 70 Q68 70 68 64 L68 34 Z" fill="{GREY}" stroke="{INK}" stroke-width="4"/>'
                     f'<ellipse cx="45" cy="34" rx="23" ry="7" fill="#ff6b5a" stroke="{INK}" stroke-width="4"/><path d="M30 36 Q30 48 36 48 Q40 48 40 40" fill="#ff6b5a"/>'))
G('step-decorate', icon(f'<path d="{star_path(45, 47, 26, 11)}" fill="#ffd84d" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'))
G('step-drive', icon(f'<circle cx="45" cy="45" r="25" fill="none" stroke="{TIRE}" stroke-width="8"/><circle cx="45" cy="45" r="8" fill="{TIRE}"/>'
                     f'<path d="M45 45 L45 70 M45 45 L22 36 M45 45 L68 36" stroke="{TIRE}" stroke-width="7"/>'))

# The road the vehicle drives along (2000 x 1400; stage = x 200..1800, y 100..1300).
cloud = lambda x, y, s: (f'<g transform="translate({x} {y}) scale({s})" fill="#fff">'
                         '<circle cx="60" cy="60" r="44"/><circle cx="120" cy="44" r="58"/><circle cx="185" cy="64" r="42"/>'
                         '<rect x="20" y="60" width="210" height="46" rx="23"/></g>')
G('bg-road', svg(2000, 1400, (
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#d8f3ff"/></linearGradient></defs>'
    '<rect width="2000" height="1400" fill="url(#sky)"/>'
    + cloud(300, 180, 1.0) + cloud(1300, 140, 0.8)
    + f'<path d="M-20 760 Q400 600 800 720 Q1200 820 1600 660 Q1820 600 2020 680 L2020 1400 L-20 1400 Z" fill="#a8e27a" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="-20" y="880" width="2040" height="230" fill="#7c8794" stroke="{INK}" stroke-width="8"/>'
    '<rect x="-20" y="888" width="2040" height="14" fill="#ffffff" opacity="0.6"/>'
    '<rect x="-20" y="1088" width="2040" height="14" fill="#ffffff" opacity="0.6"/>'
    f'<rect x="-20" y="1110" width="2040" height="310" fill="#7fcc52" stroke="{INK}" stroke-width="8"/>'
)))

# Scenery that rolls past while driving.
G('tree', svg(220, 300, (
    f'<rect x="94" y="170" width="34" height="120" rx="10" fill="#b07a45" stroke="{INK}" stroke-width="8"/>'
    f'<circle cx="110" cy="110" r="90" fill="#6cc04a" stroke="{INK}" stroke-width="8"/>'
    '<circle cx="80" cy="80" r="22" fill="#fff" opacity="0.35"/>'
    f'<circle cx="140" cy="130" r="12" fill="#ff6b5a" stroke="{INK}" stroke-width="5"/><circle cx="76" cy="140" r="12" fill="#ff6b5a" stroke="{INK}" stroke-width="5"/>'
)))
G('house', svg(260, 260, (
    f'<path d="M20 120 L130 24 L240 120 Z" fill="#ff6b5a" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    f'<rect x="40" y="112" width="180" height="140" fill="#fff1d6" stroke="{INK}" stroke-width="8"/>'
    f'<rect x="108" y="170" width="46" height="82" rx="8" fill="#6cc4ff" stroke="{INK}" stroke-width="7"/>'
    f'<rect x="58" y="138" width="40" height="40" rx="6" fill="{SKY}" stroke="{INK}" stroke-width="6"/>'
    f'<rect x="164" y="138" width="40" height="40" rx="6" fill="{SKY}" stroke="{INK}" stroke-width="6"/>'
)))

# The pretend fire: a little pile of logs in a ring of stones, and a flame on top.
G('fire-logs', svg(240, 110, (
    ''.join(f'<ellipse cx="{x}" cy="86" rx="24" ry="16" fill="#aab3bf" stroke="{INK}" stroke-width="6"/>' for x in (30, 80, 130, 180, 214))
    + f'<rect x="40" y="46" width="160" height="30" rx="15" fill="#b07a45" stroke="{INK}" stroke-width="7" transform="rotate(-10 120 60)"/>'
    f'<rect x="40" y="46" width="160" height="30" rx="15" fill="#9a6535" stroke="{INK}" stroke-width="7" transform="rotate(12 120 60)"/>'
)))
G('flame', svg(160, 200, (
    f'<path d="M80 8 Q100 50 128 70 Q156 100 146 140 Q136 190 80 192 Q24 190 14 140 Q4 100 32 70 Q46 92 56 92 Q48 50 80 8 Z" fill="#ff8a3d" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    '<path d="M80 80 Q96 110 108 120 Q118 150 104 170 Q92 186 80 186 Q62 186 54 170 Q42 150 56 126 Q64 140 72 138 Q66 110 80 80 Z" fill="#ffd84d"/>'
)))

# --- shared extras for the other vehicles' special moments -------------------------------
BIG = 52
G('wheel-big', (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-58 -58 116 116" width="{round(116 * K)}" height="{round(116 * K)}">'
                f'<circle cx="0" cy="0" r="{BIG}" fill="{TIRE}" stroke="{INK}" stroke-width="8"/>'
                + ''.join(f'<rect x="-7" y="{-BIG - 4}" width="14" height="12" rx="3" fill="{TIRE}" stroke="{INK}" stroke-width="4" transform="rotate({a})"/>' for a in range(0, 360, 30))
                + f'<circle cx="0" cy="0" r="{BIG - 12}" fill="none" stroke="#565663" stroke-width="6" stroke-dasharray="12 9"/>'
                f'<circle cx="0" cy="0" r="22" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
                + ''.join(f'<circle cx="{11 * c}" cy="{11 * d}" r="3" fill="{INK}"/>' for c, d in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                + '<path d="M-32 -30 Q-12 -46 16 -42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.3"/></svg>'))
G('ramp', svg(280, 150, (
    f'<path d="M12 138 L268 138 L268 22 Z" fill="#e5a35a" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    + ''.join(f'<path d="M{x} 138 L{x} {138 - (x - 12) * 116 / 256:.0f}" stroke="#c9843f" stroke-width="6"/>' for x in (80, 140, 200))
    + '<path d="M24 132 L262 30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.4"/>'
)))
for name, col in (('toy-car-red', '#ff6b5a'), ('toy-car-blue', '#4da3ff'), ('toy-car-yellow', '#ffd84d')):
    G(name, svg(160, 110, (
        f'<path d="M12 84 L12 60 Q14 46 30 44 L44 42 Q58 14 82 14 Q110 14 122 42 L134 44 Q150 48 150 64 L150 84 Z" fill="{col}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
        f'<path d="M56 42 Q66 24 82 24 Q102 24 110 42 Z" fill="{SKY}" stroke="{INK}" stroke-width="5"/>'
        f'<circle cx="74" cy="34" r="4" fill="{INK}"/><circle cx="92" cy="34" r="4" fill="{INK}"/>'
        f'<path d="M76 62 Q84 70 92 62" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
        f'<circle cx="42" cy="86" r="16" fill="{TIRE}" stroke="{INK}" stroke-width="6"/><circle cx="120" cy="86" r="16" fill="{TIRE}" stroke="{INK}" stroke-width="6"/>'
        f'<circle cx="42" cy="86" r="6" fill="{GREY}"/><circle cx="120" cy="86" r="6" fill="{GREY}"/>'
    )))
checks = ''.join(f'<rect x="{6 + c * 32}" y="{6 + r * 32}" width="32" height="32" fill="{"#ffffff" if (r + c) % 2 else TIRE}"/>' for r in range(7) for c in range(2))
G('finish-line', svg(76, 236, checks + f'<rect x="6" y="6" width="64" height="224" fill="none" stroke="{INK}" stroke-width="6"/>'))
flag_checks = ''.join(f'<rect x="{30 + c * 30}" y="{14 + r * 30}" width="30" height="30" fill="{TIRE}"/>' for r in range(4) for c in range(5) if (r + c) % 2 == 0)
G('finish-flag', svg(200, 320, (
    f'<rect x="16" y="10" width="14" height="304" rx="6" fill="{GREY}" stroke="{INK}" stroke-width="7"/>'
    f'<path d="M30 14 L180 14 L180 134 L30 134 Z" fill="#fff" stroke="{INK}" stroke-width="7"/>' + flag_checks
    + f'<path d="M30 14 L180 14 L180 134 L30 134 Z" fill="none" stroke="{INK}" stroke-width="7"/>'
    f'<circle cx="23" cy="12" r="12" fill="#ffd84d" stroke="{INK}" stroke-width="6"/>'
)))
G('duck', svg(160, 150, (
    f'<path d="M140 92 Q150 130 100 138 L56 138 Q16 136 18 104 Q20 82 44 80 L58 80 Q46 60 50 44 Q56 18 84 18 Q112 18 116 46 Q118 62 106 78 Q130 70 140 92 Z" fill="#ffd84d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    f'<path d="M50 46 L24 50 Q20 56 26 60 L52 58 Z" fill="#ff9a3d" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
    f'<circle cx="70" cy="40" r="6" fill="{INK}"/><circle cx="68" cy="38" r="2" fill="#fff"/>'
    '<path d="M78 104 Q100 92 118 108" fill="none" stroke="#e8b830" stroke-width="7" stroke-linecap="round"/>'
    '<path d="M66 138 L62 148 M96 138 L100 148" stroke="#ff9a3d" stroke-width="7" stroke-linecap="round"/>'
)))
