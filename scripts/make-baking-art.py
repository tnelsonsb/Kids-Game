# Creates the shared BAKING pictures in art/flat/baking/ (group "baking"): the big mixing
# bowl (seen from above), the wooden spoon, the batter from lumpy to smooth, and the
# ingredients that go in (each as it waits at the side, and what it leaves in the bowl).
# Used by every batter: pancakes, cupcakes (and later cookies). Run from the project folder:
#   python scripts/make-baking-art.py      (then `npm run draw-art`)
import math

from artlib import INK, svg, writer

write = writer('art/flat/baking')
BATTER = '#fff0b8'

# ---- the bowl, the batter, the spoon ---------------------------------------------------------
write('bowl-top', svg(640, 640, f'<circle cx="326" cy="334" r="306" fill="{INK}" opacity="0.2"/>'
                     f'<circle cx="320" cy="320" r="304" fill="#7cc8ff" stroke="{INK}" stroke-width="9"/>'
                     f'<circle cx="320" cy="320" r="262" fill="#d9eeff" stroke="{INK}" stroke-width="6"/>'
                     f'<path d="M 120 190 Q 170 110 270 80" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.6"/>'))


def batter_disk(extra):
    return svg(500, 500, f'<circle cx="250" cy="250" r="236" fill="{BATTER}" stroke="#e8c870" stroke-width="5"/>{extra}')


def ring_dots(n, base, spread, rmin, rstep, color, op, step=2.1, mod=170):
    return ''.join(
        f'<circle cx="{250 + math.cos(i * step) * (base + i * spread % mod):.0f}" cy="{250 + math.sin(i * step) * (base + i * spread % mod):.0f}" '
        f'r="{rmin + i % 4 * rstep}" fill="{color}" opacity="{op}"/>' for i in range(n))


egg = f'<ellipse cx="300" cy="200" rx="44" ry="36" fill="#ffd23d" stroke="{INK}" stroke-width="4"/><ellipse cx="290" cy="192" rx="14" ry="10" fill="#fff6c8"/>'
write('mix-1', batter_disk(ring_dots(14, 40, 29, 14, 5, '#ffffff', 0.95) + egg))
swirl = ''.join(f'<path d="M {250 + r} 250 A {r} {r * 0.9} 0 1 1 {250 - r} 250" fill="none" stroke="#f2d488" stroke-width="10" stroke-linecap="round" opacity="0.9"/>' for r in (60, 120, 180))
write('mix-2', batter_disk(swirl + ring_dots(7, 60, 31, 9, 4, '#ffffff', 0.9, 2.4, 150)))
write('mix-3', batter_disk('<path d="M 330 250 A 80 72 0 1 1 170 250 A 50 45 0 1 1 270 250" fill="none" stroke="#f2d488" stroke-width="10" stroke-linecap="round"/>'
                           '<path d="M 110 150 Q 150 100 220 84" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.6"/>'))
# Wooden spoon, seen from above: the round end is at the bottom (that's where the finger is).
write('spoon', svg(140, 460, f'<rect x="58" y="10" width="26" height="320" rx="13" fill="#d9a066" stroke="{INK}" stroke-width="7"/>'
                     f'<ellipse cx="70" cy="380" rx="54" ry="70" fill="#d9a066" stroke="{INK}" stroke-width="8"/>'
                     '<ellipse cx="70" cy="384" rx="34" ry="48" fill="#c7884a"/>'))

# ---- ingredients, waiting at the side --------------------------------------------------------
write('flour', svg(200, 240, f'<path d="M 40 50 L 160 50 L 172 220 Q 100 236 28 220 Z" fill="#f4ead8" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                   f'<path d="M 40 50 L 60 18 L 80 40 L 100 14 L 120 40 L 140 18 L 160 50 Z" fill="#f4ead8" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                   f'<circle cx="100" cy="132" r="42" fill="#ff9a3d" stroke="{INK}" stroke-width="5"/>'
                   '<path d="M 82 146 Q 100 104 118 146 M 90 130 L 110 130" fill="none" stroke="#fff6ea" stroke-width="7" stroke-linecap="round"/>'
                   '<path d="M 50 70 L 46 200" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.6"/>'))
write('egg', svg(140, 170, f'<path d="M 70 10 C 112 10 130 76 130 106 C 130 142 104 162 70 162 C 36 162 10 142 10 106 C 10 76 28 10 70 10 Z" fill="#fff8ec" stroke="{INK}" stroke-width="8"/>'
                 '<path d="M 42 50 Q 50 30 66 24" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>'))
write('milk', svg(170, 260, f'<path d="M 30 80 L 85 30 L 140 80 L 140 246 L 30 246 Z" fill="#ffffff" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                  f'<path d="M 30 80 L 140 80" stroke="{INK}" stroke-width="6"/><rect x="66" y="10" width="38" height="28" rx="6" fill="#5cb8ff" stroke="{INK}" stroke-width="6"/>'
                  f'<rect x="30" y="130" width="110" height="70" fill="#5cb8ff" stroke="{INK}" stroke-width="5"/>'
                  '<path d="M 62 166 C 70 150 100 150 108 166 C 100 182 70 182 62 166 Z" fill="#ffffff"/>'))
write('sugar', svg(200, 190, f'<path d="M 30 80 Q 40 30 100 26 Q 160 30 170 80 Z" fill="#ffffff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                   + ''.join(f'<rect x="{50 + (i * 23) % 100}" y="{44 + (i * 13) % 30}" width="9" height="9" fill="#e3ecf7" transform="rotate({i * 25} {54 + (i * 23) % 100} {48 + (i * 13) % 30})"/>' for i in range(10))
                   + f'<path d="M 18 82 L 182 82 Q 176 170 100 172 Q 24 170 18 82 Z" fill="#ff8fc8" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                   '<path d="M 46 104 Q 60 146 96 154" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.6"/>'))
write('butter', svg(200, 130, f'<path d="M 20 50 L 150 22 L 182 52 L 182 100 L 52 120 L 20 96 Z" fill="#ffe066" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
                    f'<path d="M 20 50 L 52 76 L 182 52 M 52 76 L 52 120" fill="none" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                    '<path d="M 36 54 L 140 32" stroke="#fff4b0" stroke-width="10" stroke-linecap="round"/>'))

# ---- ...and what each one leaves in the bowl ----------------------------------------------------
write('in-flour', svg(220, 200, '<path d="M 20 150 C 30 90 70 40 110 36 C 150 40 190 90 200 150 C 170 176 50 176 20 150 Z" fill="#fbf6ee" stroke="#d9c7a8" stroke-width="6"/>'
                      '<path d="M 70 90 Q 96 60 124 56" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>'))
write('in-egg', svg(180, 160, '<path d="M 20 80 C 18 30 70 16 96 22 C 140 20 170 50 160 92 C 154 132 110 146 80 142 C 40 140 22 118 20 80 Z" fill="#ffffff" stroke="#e3ecf7" stroke-width="6"/>'
                    f'<circle cx="90" cy="80" r="36" fill="#ffc933" stroke="{INK}" stroke-width="5"/><ellipse cx="80" cy="68" rx="12" ry="8" fill="#fff6c8"/>'))
write('in-milk', svg(240, 180, '<path d="M 20 90 C 20 40 70 20 120 26 C 180 18 226 50 218 96 C 214 140 160 162 110 156 C 50 160 20 130 20 90 Z" fill="#ffffff" stroke="#cfe6ff" stroke-width="6"/>'
                     '<ellipse cx="90" cy="70" rx="30" ry="12" fill="#eaf4ff"/>'))
write('in-sugar', svg(200, 170, '<path d="M 20 130 C 34 80 70 44 100 42 C 130 44 166 80 180 130 C 150 150 50 150 20 130 Z" fill="#ffffff" stroke="#e3ecf7" stroke-width="6"/>'
                      + ''.join(f'<rect x="{50 + (i * 29) % 100}" y="{80 + (i * 17) % 50}" width="8" height="8" fill="#dbe6f5"/>' for i in range(12))))
write('in-butter', svg(140, 110, f'<path d="M 14 40 L 104 18 L 128 40 L 128 80 L 38 98 L 14 78 Z" fill="#ffe066" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                       f'<path d="M 14 40 L 38 60 L 128 40 M 38 60 L 38 98" fill="none" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'))

# ---- step icons --------------------------------------------------------------------------------


def icon(name, body, bg='#fff6ea'):
    write(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('stir', f'<path d="M 20 44 L 70 44 Q 68 70 45 72 Q 22 70 20 44 Z" fill="#7cc8ff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<ellipse cx="45" cy="44" rx="25" ry="6" fill="#fff0b8" stroke="{INK}" stroke-width="3"/><path d="M 50 42 L 66 14" stroke="#c98a3c" stroke-width="6" stroke-linecap="round"/>')
icon('ingredients', f'<path d="M 18 34 L 46 34 L 49 72 Q 32 76 15 72 Z" fill="#f4ead8" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                    f'<circle cx="32" cy="54" r="8" fill="#ff9a3d"/>'
                    f'<path d="M 62 30 C 72 30 76 48 76 56 C 76 66 70 72 62 72 C 54 72 48 66 48 56 C 48 48 52 30 62 30 Z" fill="#fff8ec" stroke="{INK}" stroke-width="4"/>')
print('baking art written to art/flat/baking')
