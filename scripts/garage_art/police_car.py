# The POLICE CAR in pieces (group "policecar"; two windows, Bear sits behind the front
# one), its layout and its stickers.
from .common import *  # noqa: F401,F403  (shared colors, sizes and helpers)

PBODY = 'M20 150 L20 106 Q22 92 40 90 L96 88 L130 50 Q135 44 146 44 L214 44 Q225 44 232 52 L262 88 L280 92 Q292 96 292 110 L292 150 Z'
PBACK, PBACK_HOLE = 'M110 86 L138 56 L178 56 L178 86 Z', 'M110 86 L178 86 L178 56 L138 56 Z'
PFRONT, PFRONT_HOLE = 'M190 86 L190 56 L224 56 L248 86 Z', 'M190 86 L248 86 L224 56 L190 56 Z'
pparts = {
    'frame': ((18, 120, 278, 30), (f'<rect x="26" y="128" width="262" height="14" rx="6" fill="{STEEL}" stroke="{INK}" stroke-width="6"/>'
                                   + ''.join(f'<circle cx="{x}" cy="135" r="9" fill="{GREY}" stroke="{INK}" stroke-width="5"/>' for x in (80, 240))), False),
    'interior': ((104, 50, 150, 40), '<path d="M106 88 L136 52 L180 52 L180 88 Z M188 88 L188 52 L226 52 L252 88 Z" fill="#6b7a8c"/>', False),
    'body': ((14, 38, 284, 118), f'<path d="{PBODY} {PBACK_HOLE} {PFRONT_HOLE}" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>', True),
    'glass': ((106, 52, 146, 38), (f'<path d="{PBACK} {PFRONT}" fill="{SKY}" opacity="0.3"/>'
                                   '<path d="M200 80 L212 62 M124 80 L138 64" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>'), False),
    'details': ((14, 84, 284, 72), ('<path d="M24 120 L288 120 L288 146 L24 146 Z" fill="#2b59c3"/>'
                                    f'<path d="M184 92 L184 146" stroke="{INK}" stroke-width="5"/>'
                                    f'<path d="{star_path(212, 106, 12, 5.5)}" fill="#ffd84d" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                                    f'<circle cx="284" cy="104" r="7" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'
                                    f'<path d="M20 120 L20 150 L292 150 L292 120" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'), False),
    'lightbar': ((142, 24, 64, 24), f'<rect x="146" y="28" width="56" height="16" rx="6" fill="{GREY}" stroke="{INK}" stroke-width="6"/>', False),
    'light-red': ((146, 12, 30, 22), f'<rect x="150" y="16" width="24" height="16" rx="6" fill="#ff4d4d" stroke="{INK}" stroke-width="5"/>', False),
    'light-blue': ((172, 12, 30, 22), f'<rect x="174" y="16" width="24" height="16" rx="6" fill="#4da3ff" stroke="{INK}" stroke-width="5"/>', False),
}
playout = build_vehicle('policecar', pparts)
playout['wheel-back'] = spot(80, 150)
playout['wheel-front'] = spot(240, 150)
playout['driver'] = spot(214, 72)
write_layout('police-car', 'POLICE_CAR_LAYOUT', 'police car', playout)
police_whole = whole([(b, p) for _, b, p in pparts.values()], '#ffffff', [(80, 150, 28), (240, 150, 28)])

sticker('sticker-police-car', fit(police_whole), '#e8f0ff')
sticker('sticker-badge', (f'<path d="{star_path(120, 120, 72, 36, 6)}" fill="#ffc23d" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                          f'<circle cx="120" cy="120" r="28" fill="#2b59c3" stroke="{INK}" stroke-width="6"/>'
                          f'<path d="{star_path(120, 120, 14, 6)}" fill="#fff"/>'), '#fff6ea')
sticker('sticker-duck', f'<g transform="translate(40 46)">{inner("duck")}</g>', '#e8f8ff')
sticker('sticker-police-lights', (f'<rect x="54" y="120" width="132" height="30" rx="10" fill="{GREY}" stroke="{INK}" stroke-width="7"/>'
                                  f'<rect x="60" y="80" width="56" height="44" rx="12" fill="#ff4d4d" stroke="{INK}" stroke-width="7"/>'
                                  f'<rect x="124" y="80" width="56" height="44" rx="12" fill="#4da3ff" stroke="{INK}" stroke-width="7"/>'
                                  + ''.join(f'<path d="M{a} {b} L{c} {d}" stroke="#ffd84d" stroke-width="8" stroke-linecap="round"/>' for a, b, c, d in ((50, 74, 32, 60), (190, 74, 208, 60), (120, 60, 120, 40)))), '#e8f0ff')
