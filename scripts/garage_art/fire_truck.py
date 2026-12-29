# The FIRE TRUCK in pieces (group "firetruck"), its layout and its stickers.
from .common import *  # noqa: F401,F403  (shared colors, sizes and helpers)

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
              '<circle cx="115" cy="86" r="24" fill="#fff1d5"/><circle cx="115" cy="86" r="19" fill="#ffb727"/>'
              '<circle cx="115" cy="86" r="8" fill="#e74c39"/>'
              + ''.join(f'<rect x="{x}" y="74" width="37" height="25" rx="5" fill="{GREY}"/>' for x in (42, 153))
              + ''.join(f'<rect x="{x}" y="29" width="9" height="28" rx="4" fill="{STEEL}"/>' for x in range(42, 190, 28))
              + ''.join(f'<rect x="29" y="{y}" width="166" height="10" rx="5" fill="{GREY}"/>' for y in (23, 48))
              + f'<rect x="226" y="20" width="34" height="20" rx="8" fill="#4da3ff" stroke="{INK}" stroke-width="6"/>'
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

write_layout('fire-truck', 'FIRE_TRUCK_LAYOUT', 'fire truck', layout)
