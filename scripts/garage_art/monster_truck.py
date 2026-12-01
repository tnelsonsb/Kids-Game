# The MONSTER TRUCK in pieces (group "monstertruck"), its layout and its stickers.
from .common import *  # noqa: F401,F403  (shared colors, sizes and helpers)

MCAB = 'M140 98 L140 38 Q140 18 160 18 L218 18 Q234 18 244 38 L258 58 L284 62 Q294 64 294 78 L294 98 Z'
MWIN = 'M160 58 L160 32 L214 32 L236 58 Z'
MWIN_HOLE = 'M160 58 L236 58 L214 32 L160 32 Z'
mparts = {
    'frame': ((34, 88, 236, 62), (f'<rect x="74" y="100" width="12" height="44" rx="4" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'
                                  f'<rect x="226" y="100" width="12" height="44" rx="4" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'
                                  f'<rect x="40" y="94" width="224" height="16" rx="6" fill="{STEEL}" stroke="{INK}" stroke-width="7"/>'), False),
    'interior': ((152, 26, 90, 38), '<path d="M156 60 L156 28 L216 28 L240 60 Z" fill="#6b7a8c"/>', False),
    'body': ((14, 12, 286, 92), (f'<rect x="20" y="46" width="124" height="52" rx="10" fill="#ffffff" stroke="{INK}" stroke-width="8"/>'
                                 f'<path d="{MCAB} {MWIN_HOLE}" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'), True),
    'glass': ((156, 28, 84, 34), f'<path d="{MWIN}" fill="{SKY}" opacity="0.3"/><path d="M170 52 L182 36" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>', False),
    'details': ((24, 58, 282, 44), ('<path d="M30 80 Q60 64 88 80 Q116 64 136 80" fill="none" stroke="#ff8a3d" stroke-width="8" stroke-linecap="round"/>'
                                    f'<rect x="198" y="66" width="18" height="6" rx="3" fill="{INK}"/><circle cx="286" cy="74" r="7" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'
                                    f'<rect x="288" y="82" width="14" height="16" rx="4" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'), False),
    'rollbar': ((26, 2, 124, 50), (f'<path d="M38 46 L38 22 Q38 12 48 12 L118 12 Q128 12 128 22 L128 46" fill="none" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/>'
                                   f'<path d="M38 46 L38 22 Q38 12 48 12 L118 12 Q128 12 128 22 L128 46" fill="none" stroke="{GREY}" stroke-width="8" stroke-linejoin="round"/>'
                                   f'<rect x="134" y="6" width="11" height="40" rx="4" fill="{GREY}" stroke="{INK}" stroke-width="5"/>'), False),
    'lights': ((46, 0, 76, 22), (f'<circle cx="62" cy="11" r="9" fill="#ffe066" stroke="{INK}" stroke-width="5"/>'
                                 f'<circle cx="104" cy="11" r="9" fill="#ffe066" stroke="{INK}" stroke-width="5"/>'), False),
}
mlayout = build_vehicle('monstertruck', mparts)
mlayout['wheel-back'] = spot(80, 146)
mlayout['wheel-front'] = spot(232, 146)
mlayout['driver'] = spot(198, 44)
write_layout('monster-truck', 'MONSTER_TRUCK_LAYOUT', 'monster truck', mlayout)
monster_whole = whole([(b, p) for _, b, p in mparts.values()], '#7bd148', [(80, 146, 52), (232, 146, 52)])

sticker('sticker-monster-truck', fit(monster_whole, 40), '#f0ffe8')
sticker('sticker-big-wheel', f'<g transform="translate(120 120) scale(1.55)">{inner("wheel-big")}</g>', '#eef4fb')
sticker('sticker-jump', (f'<g transform="translate(44 104) scale(0.55)">{inner("ramp")}</g>'
                         f'<path d="{star_path(164, 82, 30, 13)}" fill="#ffd84d" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                         f'<path d="M70 96 Q100 46 138 56" fill="none" stroke="{INK}" stroke-width="6" stroke-dasharray="10 10" stroke-linecap="round"/>'), '#fff1e0')
sticker('sticker-toy-car', f'<g transform="translate(40 66)">{inner("toy-car-blue")}</g>', '#e8f6ff')
