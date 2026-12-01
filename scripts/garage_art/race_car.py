# The RACE CAR in pieces (group "racecar"; open cockpit: Bear's head shows above the
# body), its layout and its stickers.
from .common import *  # noqa: F401,F403  (shared colors, sizes and helpers)

rparts = {
    'frame': ((16, 120, 276, 26), (f'<rect x="24" y="128" width="260" height="12" rx="5" fill="{STEEL}" stroke="{INK}" stroke-width="6"/>'
                                   + ''.join(f'<circle cx="{x}" cy="134" r="9" fill="{GREY}" stroke="{INK}" stroke-width="5"/>' for x in (72, 242))), False),
    'seat': ((128, 84, 84, 28), '<ellipse cx="170" cy="100" rx="38" ry="12" fill="#3b3b44"/>', False),
    'body': ((8, 90, 296, 58), f'<path d="M15 140 L15 114 Q20 100 45 98 L134 98 Q150 106 170 106 Q190 106 206 98 L270 100 Q296 106 296 126 L296 140 Z" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>', True),
    'glass': ((198, 72, 38, 34), f'<path d="M206 100 Q212 78 228 88 L222 100 Z" fill="{SKY}" opacity="0.6" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>', False),
    'details': ((12, 94, 286, 42), ('<rect x="18" y="118" width="276" height="9" fill="#ffffff"/>'
                                    f'<circle cx="104" cy="116" r="17" fill="#fff" stroke="{INK}" stroke-width="5"/><path d="{star_path(104, 116, 11, 5)}" fill="#ff4d4d"/>'
                                    f'<rect x="250" y="108" width="30" height="8" rx="4" fill="{INK}" opacity="0.7"/>'), False),
    'spoiler': ((6, 56, 66, 50), (f'<rect x="30" y="72" width="12" height="30" fill="#ffffff" stroke="{INK}" stroke-width="5"/>'
                                  f'<rect x="12" y="62" width="54" height="14" rx="5" fill="#ffffff" stroke="{INK}" stroke-width="6"/>'), True),
}
rlayout = build_vehicle('racecar', rparts)
rlayout['wheel-back'] = spot(72, 140)
rlayout['wheel-front'] = spot(242, 140)
rlayout['driver'] = spot(170, 78)
write_layout('race-car', 'RACE_CAR_LAYOUT', 'race car', rlayout)
race_whole = whole([(b, p) for _, b, p in rparts.values()], '#ffb400', [(72, 140, 30), (242, 140, 30)])

sticker('sticker-race-car', fit(race_whole), '#fffbe0')
sticker('sticker-checkered-flag', f'<g transform="translate(66 42) scale(0.5)">{inner("finish-flag")}</g>', '#eef4fb')
sticker('sticker-trophy', (f'<path d="M80 60 L160 60 L156 110 Q150 140 120 142 Q90 140 84 110 Z" fill="#ffc23d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                           f'<path d="M82 72 Q52 72 58 96 Q64 112 86 112 M158 72 Q188 72 182 96 Q176 112 154 112" fill="none" stroke="{INK}" stroke-width="7"/>'
                           f'<rect x="110" y="140" width="20" height="24" fill="#ffc23d" stroke="{INK}" stroke-width="6"/>'
                           f'<rect x="86" y="162" width="68" height="18" rx="6" fill="#b07a45" stroke="{INK}" stroke-width="6"/>'
                           f'<path d="{star_path(120, 96, 18, 8)}" fill="#fff3a0"/>'), '#fffbe0')
sticker('sticker-stopwatch', (f'<circle cx="120" cy="130" r="58" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                              f'<rect x="108" y="54" width="24" height="20" rx="5" fill="#ff6b5a" stroke="{INK}" stroke-width="6"/>'
                              f'<path d="M120 130 L120 92 M120 130 L146 142" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                              + ''.join(f'<circle cx="{120 + 44 * c}" cy="{130 + 44 * d}" r="4" fill="{INK}"/>' for c, d in ((1, 0), (-1, 0), (0, 1), (0, -1)))), '#eef4fb')
