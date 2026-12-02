# Creates the little props for BEAR'S SURPRISES (art/flat/chars/, loaded with Bear):
# a party hat, a butterfly, a music note and a bubble.
#   python scripts/make-surprise-art.py   (then `npm run draw-art`)
from artlib import INK, star_path, svg, writer

write = writer('art/flat/chars')

dots = ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="{c}"/>' for x, y, c in [(70, 64, '#ffd84d'), (56, 110, '#5cb8ff'), (86, 104, '#6fdc8c'), (72, 140, '#ffd84d')])
write('party-hat', svg(140, 180, f'<path d="M 70 14 L 120 160 Q 70 176 20 160 Z" fill="#ff6fae" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>{dots}'
                       f'<path d="M 20 160 Q 70 176 120 160" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>'
                       f'<circle cx="70" cy="14" r="13" fill="#ffd84d" stroke="{INK}" stroke-width="5"/>'))
wing = lambda sx: (f'<path d="M 60 50 C {60 + sx * 10} 10 {60 + sx * 52} 4 {60 + sx * 50} 34 C {60 + sx * 48} 52 {60 + sx * 24} 54 60 50 Z" fill="#ffb347" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                   f'<path d="M 60 52 C {60 + sx * 34} 58 {60 + sx * 44} 84 {60 + sx * 26} 88 C {60 + sx * 12} 90 {60 + sx * 4} 70 60 52 Z" fill="#ff7ab8" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                   f'<circle cx="{60 + sx * 30}" cy="30" r="7" fill="#ffffff" opacity="0.8"/>')
write('butterfly', svg(120, 100, wing(-1) + wing(1) + f'<ellipse cx="60" cy="54" rx="7" ry="26" fill="#6b3a1e" stroke="{INK}" stroke-width="4"/>'
                       f'<path d="M 56 30 Q 48 12 40 10 M 64 30 Q 72 12 80 10" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'))
write('note', svg(70, 90, f'<path d="M 26 70 L 26 14 L 60 6 L 60 58" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>'
                  f'<ellipse cx="18" cy="72" rx="14" ry="11" fill="#b084ff" stroke="{INK}" stroke-width="5"/><ellipse cx="52" cy="62" rx="14" ry="11" fill="#b084ff" stroke="{INK}" stroke-width="5"/>'))
write('bubble', svg(70, 70, '<circle cx="35" cy="35" r="30" fill="#bfe6ff" fill-opacity="0.35" stroke="#7cc8ff" stroke-width="5"/>'
                    '<path d="M 18 28 Q 22 16 34 12" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'))
# White, so the game can tint it any color.
write('balloon', svg(120, 220, f'<path d="M 60 150 Q 50 180 66 200 Q 78 214 62 218" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                     f'<path d="M 60 8 C 100 8 112 44 112 70 C 112 108 84 140 60 146 C 36 140 8 108 8 70 C 8 44 20 8 60 8 Z" fill="#ffffff" stroke="{INK}" stroke-width="7"/>'
                     f'<path d="M 54 146 L 66 146 L 70 158 L 50 158 Z" fill="#ffffff" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                     '<path d="M 30 50 Q 36 26 58 20" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.6"/>'))
write('gold-star', svg(120, 120, f'<path d="{star_path(60, 63, 54, 24)}" fill="#ffd23d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                       f'<path d="{star_path(60, 63, 30, 13)}" fill="#fff3a8" opacity="0.7"/>'))
print('surprise art written to art/flat/chars')
