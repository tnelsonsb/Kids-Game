# Draws the flat pictures for the GARAGE (the car builder), then `npm run draw-art`
# gives them the soft shaded style.
#   python scripts/make-garage-art.py
#
# Shared by every vehicle (group "garage"): the lift, the wheel, paint cans, accessory
# stickers, bins, the road, scenery, the pretend fire, step icons and stickers.
# Each vehicle's own parts go in its own group (e.g. "firetruck"), drawn in pieces that
# snap together. Where each piece sits is written to src/activities/<id>/layout.ts.
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from artlib import INK, read, recolor, sparkle, star_path, svg, to, writer  # noqa: E402
from artlib import sticker as _sticker  # noqa: E402

G = writer('art/flat/garage')
SKY = '#bfe9ff'
GREY = '#d9dee5'
STEEL = '#5a6472'
TIRE = '#3b3b44'
K = 2.4            # vehicle drawings are made in a 300 x 200 box, shown 2.4x bigger in the game
MID = (150, 100)   # the middle of that box = the vehicle's (0, 0) in the game


def piece(write, name, bbox, body):
    """One vehicle piece: drawn in box coordinates, saved cropped to its bounding box
    (x, y, w, h) at game size. Returns where its middle sits relative to the vehicle."""
    x, y, w, h = bbox
    write(name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{round(w * K)}" height="{round(h * K)}">{body}</svg>')
    return (round((x + w / 2 - MID[0]) * K), round((y + h / 2 - MID[1]) * K))


def wheel_drawing(r=30):
    return (f'<circle cx="0" cy="0" r="{r}" fill="{TIRE}" stroke="{INK}" stroke-width="8"/>'
            f'<circle cx="0" cy="0" r="{r - 7}" fill="none" stroke="#565663" stroke-width="5" stroke-dasharray="9 8"/>'
            f'<circle cx="0" cy="0" r="{r * 0.45:.1f}" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
            + ''.join(f'<circle cx="{r * 0.27 * c:.1f}" cy="{r * 0.27 * s:.1f}" r="2.6" fill="{INK}"/>' for c, s in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            + f'<path d="M{-r * 0.6:.1f} {-r * 0.55:.1f} Q{-r * 0.2:.1f} {-r * 0.85:.1f} {r * 0.3:.1f} {-r * 0.78:.1f}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.35"/>')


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

# Stickers (shared: every key with ".sticker-" loads at startup for the sticker book).
def sticker(name, body, bg='#fff6ea'):
    _sticker(G, name, body, bg)


# --- the FIRE TRUCK, in pieces --------------------------------------------------------
F = writer('art/flat/firetruck')
CAB = 'M200 150 L200 50 Q200 36 214 36 L254 36 Q268 36 274 50 L290 100 L290 150 Z'
WINDOW = 'M220 98 L220 54 L252 54 L270 98 Z'
# The same window drawn the other way round: inside the cab outline it cuts a hole
# (the style pass keeps shapes but not fill-rule, so the direction does the cutting).
WINDOW_HOLE = 'M220 98 L270 98 L252 54 L220 54 Z'
layout = {}
layout['frame'] = piece(F, 'frame', (14, 118, 282, 36), (
    f'<rect x="22" y="124" width="266" height="20" rx="8" fill="{STEEL}" stroke="{INK}" stroke-width="7"/>'
    + ''.join(f'<circle cx="{x}" cy="134" r="11" fill="{GREY}" stroke="{INK}" stroke-width="6"/>' for x in (75, 240))))
layout['interior'] = piece(F, 'interior', (214, 48, 62, 56), f'<path d="M216 102 L216 50 L256 50 L274 102 Z" fill="#6b7a8c"/>')
# The body is white, so the game can paint it any color (a tint). The cab window is a
# hole, so Bear can be seen sitting inside.
layout['body'] = piece(F, 'body', (14, 30, 282, 126), (
    f'<rect x="20" y="60" width="190" height="90" rx="14" fill="#ffffff" stroke="{INK}" stroke-width="8"/>'
    f'<path d="{CAB} {WINDOW_HOLE}" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'))
layout['glass'] = piece(F, 'glass', (216, 50, 58, 52), (
    f'<path d="{WINDOW}" fill="{SKY}" opacity="0.3"/>'
    '<path d="M228 90 L242 62" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>'))
layout['details'] = piece(F, 'details', (14, 66, 290, 86), (
    '<rect x="24" y="112" width="262" height="11" fill="#ffffff"/>'
    f'<rect x="34" y="72" width="52" height="34" rx="6" fill="none" stroke="{INK}" stroke-width="5"/>'
    f'<rect x="150" y="72" width="44" height="34" rx="6" fill="none" stroke="{INK}" stroke-width="5"/>'
    f'<circle cx="118" cy="90" r="20" fill="{GREY}" stroke="{INK}" stroke-width="6"/><circle cx="118" cy="90" r="8" fill="{INK}"/>'
    f'<rect x="232" y="104" width="18" height="6" rx="3" fill="{INK}"/>'
    f'<circle cx="282" cy="110" r="8" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'
    f'<rect x="282" y="128" width="18" height="20" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'))
layout['ladder'] = piece(F, 'ladder', (24, 26, 178, 40), (
    f'<rect x="40" y="46" width="10" height="16" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'
    f'<rect x="170" y="46" width="10" height="16" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'
    f'<rect x="30" y="32" width="166" height="14" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
    + ''.join(f'<path d="M{x} 32 L{x} 46" stroke="{INK}" stroke-width="5"/>' for x in range(52, 190, 22))))
layout['siren'] = piece(F, 'siren', (222, 16, 42, 28), f'<rect x="226" y="20" width="34" height="20" rx="8" fill="#ff4d4d" stroke="{INK}" stroke-width="6"/><path d="M234 26 L244 26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>')
layout['wheel-back'] = (round((75 - MID[0]) * K), round((155 - MID[1]) * K))
layout['wheel-front'] = (round((240 - MID[0]) * K), round((155 - MID[1]) * K))
layout['driver'] = (round((243 - MID[0]) * K), round((84 - MID[1]) * K))

# Fire truck stickers.
truck_body = (f'<rect x="20" y="60" width="190" height="90" rx="14" fill="#ff4d4d" stroke="{INK}" stroke-width="8"/>'
              f'<path d="{CAB}" fill="#ff4d4d" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
              f'<path d="{WINDOW}" fill="{SKY}" stroke="{INK}" stroke-width="6"/>'
              '<rect x="24" y="112" width="262" height="11" fill="#fff"/>'
              f'<rect x="30" y="32" width="166" height="14" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
              f'<rect x="226" y="20" width="34" height="20" rx="8" fill="#4da3ff" stroke="{INK}" stroke-width="6"/>'
              + f'<g transform="translate(75 155)">{wheel_drawing(30)}</g><g transform="translate(240 155)">{wheel_drawing(30)}</g>')
sticker('sticker-fire-truck', f'<g transform="translate(36 52) scale(0.56)">{truck_body}</g>', '#fff1e0')
sticker('sticker-helmet', (f'<path d="M50 140 Q50 70 120 66 Q190 70 190 140 Z" fill="#ff4d4d" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                           f'<rect x="36" y="136" width="168" height="22" rx="11" fill="#ff4d4d" stroke="{INK}" stroke-width="8"/>'
                           f'<path d="M120 70 L120 136" stroke="{INK}" stroke-width="6"/>'
                           f'<path d="{star_path(120, 112, 22, 10)}" fill="#ffd84d" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'), '#fff6ea')
sticker('sticker-hose', (f'<path d="M60 170 Q60 100 120 100 Q170 100 170 64" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
                         '<path d="M60 170 Q60 100 120 100 Q170 100 170 64" fill="none" stroke="#ffd84d" stroke-width="14" stroke-linecap="round"/>'
                         + ''.join(f'<path d="M{x} {y} Q{x + 8} {y + 14} {x} {y + 22} Q{x - 8} {y + 14} {x} {y} Z" fill="#6cc4ff" stroke="{INK}" stroke-width="4"/>'
                                   for x, y in ((150, 40), (180, 30), (196, 56)))), '#e8f6ff')
sticker('sticker-wrench', f'<g transform="translate(120 120) rotate(-40) scale(2.2)"><rect x="-6" y="-8" width="12" height="40" rx="5" fill="{STEEL}" stroke="{INK}" stroke-width="3.5"/>'
                          f'<path d="M-16 -28 Q-16 -10 0 -10 Q16 -10 16 -28 L8 -28 L8 -18 L-8 -18 L-8 -28 Z" fill="{STEEL}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/></g>', '#eef4fb')
sticker('sticker-ladder', f'<g transform="translate(120 120) rotate(-30)"><rect x="-26" y="-80" width="12" height="160" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
                          f'<rect x="14" y="-80" width="12" height="160" rx="5" fill="{GREY}" stroke="{INK}" stroke-width="6"/>'
                          + ''.join(f'<rect x="-16" y="{y}" width="32" height="9" fill="{GREY}" stroke="{INK}" stroke-width="4"/>' for y in range(-66, 80, 30)) + '</g>', '#fff1e0')
sticker('sticker-siren', (f'<path d="M70 150 L70 110 Q70 64 120 64 Q170 64 170 110 L170 150 Z" fill="#ff4d4d" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                          f'<rect x="56" y="146" width="128" height="26" rx="10" fill="{GREY}" stroke="{INK}" stroke-width="8"/>'
                          '<path d="M96 84 Q108 74 122 76" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.6"/>'
                          + ''.join(f'<path d="M{a} {b} L{c} {d}" stroke="#ffd84d" stroke-width="9" stroke-linecap="round"/>' for a, b, c, d in ((40, 80, 22, 66), (200, 80, 218, 66), (120, 40, 120, 20)))), '#fff6ea')

# The layout file: where each fire truck piece sits (stage px, from the vehicle's middle).
os.makedirs('src/activities/fire-truck', exist_ok=True)
with open('src/activities/fire-truck/layout.ts', 'w', encoding='utf8') as f:
    f.write('// GENERATED by scripts/make-garage-art.py: where each fire truck piece sits, in stage\n'
            '// pixels from the middle of the truck. Re-run the script after changing the drawing.\n'
            'export const FIRE_TRUCK_LAYOUT = {\n')
    for k, (x, y) in layout.items():
        f.write(f"  '{k}': {{ x: {x}, y: {y} }},\n")
    f.write('} as const;\n')
print('wrote garage art')
