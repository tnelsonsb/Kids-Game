# Creates the SMOOTHIE flat drawings in art/flat/smoothie/ (and its hub tile in art/flat/ui/).
# After running it, `npm run draw-art` adds the shading. Run from the project folder:
#   python scripts/make-smoothie-art.py
#
# Seen from the side: a blender (jar back / jar front glass, with the fruit and liquid
# drawn in between by the game), a milk carton, a tall glass, fruits and decorations.
import colorsys
import math
import os
import re

SRC = 'art/flat'
OUT = 'art/flat/smoothie'
os.makedirs(OUT, exist_ok=True)
INK = '#4a2c1d'


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'


def write(name, s, folder=OUT):
    open(f'{folder}/{name}.svg', 'w', encoding='utf8').write(s)


def read(name):
    return open(f'{SRC}/{name}.svg', encoding='utf8').read()


def hexrgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgbhex(c):
    return '#' + ''.join(f'{max(0, min(255, round(v * 255))):02x}' for v in c)


def recolor(text, hue_for, pastel=0.2):
    def sub(m):
        h = m.group(0)
        if h.lower() in (INK, '#fff', '#ffffff', '#000', '#000000'):
            return h
        r, g, b = hexrgb(h)
        hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
        if ss < 0.18 and ll > 0.85:
            return h
        nh = hue_for(hh * 360, ll, ss)
        if nh is None:
            return h
        return rgbhex(colorsys.hls_to_rgb((nh % 360) / 360, ll + (1 - ll) * pastel, min(1, ss * 0.95 + 0.05)))
    return re.sub(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b', sub, text)


to = lambda hue: (lambda h, l, s: hue)
FACE = lambda cx, cy, s=1: (f'<circle cx="{cx - 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/><circle cx="{cx + 9 * s}" cy="{cy}" r="{3.5 * s}" fill="{INK}"/>'
                            f'<path d="M {cx - 6 * s} {cy + 7 * s} Q {cx} {cy + 12 * s} {cx + 6 * s} {cy + 7 * s}" fill="none" stroke="{INK}" stroke-width="{3 * s}" stroke-linecap="round"/>')

# ---- blender ------------------------------------------------------------------------------
# Jar 300 x 440. Inside (where fruit and liquid go): top edge y=60 from x=36..264, bottom y=396
# from x=62..238. The game draws the contents between jar-back and jar-front.
JAR_IN = 'M 36 60 L 264 60 L 238 396 L 62 396 Z'
write('jar-back', svg(300, 440, f'<path d="{JAR_IN}" fill="#e8f6ff" stroke="none"/>'
                     f'<path d="M 50 70 L 250 70 L 230 390 L 70 390 Z" fill="#d4ecfa" stroke="none"/>'))
write('jar-front', svg(300, 440, f'<path d="M 24 40 L 276 40 L 246 410 L 54 410 Z" fill="none" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
                      f'<path d="M 264 90 Q 304 100 300 170 Q 296 250 254 262" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                      f'<path d="M 264 90 Q 304 100 300 170 Q 296 250 254 262" fill="none" stroke="#9fd4f5" stroke-width="10" stroke-linecap="round"/>'
                      f'<rect x="14" y="14" width="272" height="34" rx="14" fill="#5cb8ff" stroke="{INK}" stroke-width="8"/>'
                      f'<path d="M 60 80 L 80 360" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity="0.7"/>'
                      f'<path d="M 96 80 L 104 150" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>'
                      + ''.join(f'<path d="M 236 {y} L 216 {y}" stroke="{INK}" stroke-width="4" opacity="0.4"/>' for y in (140, 220, 300))))
write('blender-base', svg(360, 220, f'<path d="M 50 20 L 310 20 L 340 200 L 20 200 Z" fill="#ff7a6b" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
                         f'<rect x="70" y="4" width="220" height="30" rx="10" fill="#8b98a8" stroke="{INK}" stroke-width="8"/>'
                         f'<path d="M 70 60 Q 80 40 120 36" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.5"/>'))
write('blend-button', svg(120, 120, f'<circle cx="60" cy="60" r="50" fill="#7be08f" stroke="{INK}" stroke-width="9"/>'
                         f'<path d="M 46 38 L 80 60 L 46 82 Z" fill="#ffffff" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'))
write('blade', svg(120, 40, f'<path d="M 6 24 Q 40 4 60 20 Q 80 36 114 16" fill="none" stroke="#8b98a8" stroke-width="10" stroke-linecap="round"/><circle cx="60" cy="20" r="9" fill="#5a6470"/>'))

# ---- milk carton and glass -------------------------------------------------------------------
write('milk', svg(200, 300, f'<path d="M 30 90 L 100 30 L 170 90 L 170 290 L 30 290 Z" fill="#ffffff" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
                  f'<path d="M 30 90 L 170 90" stroke="{INK}" stroke-width="7"/>'
                  f'<path d="M 82 14 L 118 14 L 112 34 L 88 34 Z" fill="#5cb8ff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                  f'<rect x="44" y="130" width="112" height="110" rx="18" fill="#7cc8ff" stroke="{INK}" stroke-width="6"/>'
                  f'<path d="M 76 196 Q 100 224 124 196" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>'
                  f'<circle cx="84" cy="176" r="6" fill="#ffffff"/><circle cx="116" cy="176" r="6" fill="#ffffff"/>'))
# Glass 220 x 340. Inside: top y=40 from x=26..194, bottom y=310 from x=46..174.
GLASS_IN = 'M 26 40 L 194 40 L 174 310 L 46 310 Z'
write('glass-back', svg(220, 340, f'<path d="{GLASS_IN}" fill="#eef8ff"/>'))
write('glass-front', svg(220, 340, f'<path d="M 16 24 L 204 24 L 180 326 L 40 326 Z" fill="none" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
                        f'<path d="M 46 60 L 60 290" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>'))
write('coaster', svg(300, 60, f'<ellipse cx="150" cy="30" rx="140" ry="24" fill="#ffd166" stroke="{INK}" stroke-width="7"/>'))

# ---- fruits (whole, side view) ---------------------------------------------------------------
LEAF = '#6fcf5a'
fruits = {
    'banana': svg(130, 100, f'<path d="M 12 30 Q 30 92 118 70 Q 108 60 98 62 Q 40 70 30 22 Z" fill="#ffe14d" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><path d="M 12 30 L 22 16" stroke="#7a5a2a" stroke-width="7" stroke-linecap="round"/>'),
    'strawberry': svg(100, 100, f'<path d="M 50 94 C 18 76 8 44 22 30 C 34 18 66 18 78 30 C 92 44 82 76 50 94 Z" fill="#ff4d5e" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                      f'<path d="M 30 26 L 40 12 L 50 22 L 60 12 L 70 26 Z" fill="{LEAF}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                      + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="2.5" ry="4" fill="#ffe680"/>' for x, y in [(38, 44), (56, 42), (46, 58), (64, 58), (52, 74), (34, 62)])),
    'blueberry': svg(90, 90, f'<circle cx="34" cy="52" r="26" fill="#4d6bd9" stroke="{INK}" stroke-width="6"/><circle cx="60" cy="40" r="24" fill="#5a78e6" stroke="{INK}" stroke-width="6"/>'
                     f'<path d="M 54 26 L 60 32 L 66 26" fill="none" stroke="#2c3e8a" stroke-width="4" stroke-linecap="round"/>'),
    'mango': svg(110, 100, f'<ellipse cx="55" cy="54" rx="46" ry="38" fill="#ffb347" stroke="{INK}" stroke-width="7"/><ellipse cx="70" cy="44" rx="22" ry="16" fill="#ff7a4d" opacity="0.6"/>'
                 f'<path d="M 54 18 Q 62 4 80 8 Q 70 20 54 18 Z" fill="{LEAF}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'),
    'kiwi': svg(100, 100, f'<circle cx="50" cy="50" r="42" fill="#8a5a2c" stroke="{INK}" stroke-width="7"/><circle cx="50" cy="50" r="32" fill="#8fd14f"/><circle cx="50" cy="50" r="12" fill="#f4f7c8"/>'
                + ''.join(f'<ellipse cx="{50 + 20 * math.cos(a):.1f}" cy="{50 + 20 * math.sin(a):.1f}" rx="2.5" ry="4" fill="{INK}" transform="rotate({math.degrees(a) + 90:.0f} {50 + 20 * math.cos(a):.1f} {50 + 20 * math.sin(a):.1f})"/>' for a in (i * math.tau / 10 for i in range(10)))),
    'peach': svg(100, 100, f'<circle cx="50" cy="56" r="40" fill="#ffb08a" stroke="{INK}" stroke-width="7"/><path d="M 50 18 Q 44 50 50 94" fill="none" stroke="#e8866a" stroke-width="5"/>'
                 f'<path d="M 50 18 Q 62 4 78 10 Q 68 22 50 18 Z" fill="{LEAF}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'),
    'watermelon': svg(120, 90, f'<path d="M 8 20 L 112 20 Q 108 84 60 84 Q 12 84 8 20 Z" fill="#ff5a6e" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
                      f'<path d="M 8 20 L 112 20" stroke="#6fcf5a" stroke-width="10"/>' + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="3" ry="5" fill="{INK}"/>' for x, y in [(36, 40), (60, 50), (84, 40), (48, 64), (72, 64)])),
    'pineapple': svg(100, 120, f'<ellipse cx="50" cy="74" rx="36" ry="42" fill="#ffd23d" stroke="{INK}" stroke-width="7"/>'
                     f'<path d="M 30 52 L 70 96 M 70 52 L 30 96 M 22 74 L 50 46 M 78 74 L 50 46" stroke="#e0a81c" stroke-width="4"/>'
                     f'<path d="M 50 34 L 36 6 L 50 20 L 64 4 L 58 30 Z" fill="{LEAF}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'),
}
for name, s in fruits.items():
    write(f'fruit-{name}', s)

# ---- decorations ---------------------------------------------------------------------------
write('straw', svg(60, 300, f'<path d="M 24 296 L 24 40 Q 24 14 48 10" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                   f'<path d="M 24 296 L 24 40 Q 24 14 48 10" fill="none" stroke="#ff5fa2" stroke-width="11" stroke-linecap="round"/>'
                   + ''.join(f'<path d="M 19 {y} L 29 {y + 10}" stroke="#ffffff" stroke-width="5"/>' for y in range(60, 290, 26))))
write('umbrella', svg(140, 200, f'<path d="M 70 70 L 74 196" stroke="#c98a3c" stroke-width="7" stroke-linecap="round"/>'
                      f'<path d="M 6 72 Q 70 -20 134 72 Q 112 60 92 72 Q 70 58 48 72 Q 28 60 6 72 Z" fill="#5cb8ff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                      f'<path d="M 48 72 Q 60 20 70 10 Q 80 20 92 72" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.8"/>'))
write('cream', svg(180, 120, f'<path d="M 14 106 C 0 80 26 64 40 70 C 34 40 70 34 82 50 C 86 18 130 20 128 52 C 150 44 172 70 160 94 C 176 100 170 112 160 112 L 22 112 C 10 112 6 106 14 106 Z" fill="#fffaf2" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'))
write('cherry', svg(80, 110, f'<path d="M 40 56 Q 46 24 66 8" fill="none" stroke="#5a8a2a" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="74" r="30" fill="#e8243c" stroke="{INK}" stroke-width="6"/>'))
write('orange-slice', svg(120, 70, f'<path d="M 8 62 A 52 52 0 0 1 112 62 Z" fill="#ffa64d" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                         f'<path d="M 18 60 A 42 42 0 0 1 102 60 Z" fill="#ffd28a"/>' + ''.join(f'<path d="M 60 60 L {60 + 40 * math.cos(a):.1f} {60 - 40 * math.sin(a):.1f}" stroke="#ffa64d" stroke-width="3"/>' for a in (math.pi * k / 6 for k in range(1, 6)))))
write('strawberry-slice', svg(90, 90, f'<path d="M 45 84 C 14 66 6 36 18 22 C 30 10 60 10 72 22 C 84 36 76 66 45 84 Z" fill="#ff7a86" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>'
                             f'<path d="M 45 70 C 26 58 22 40 30 32 C 38 26 52 26 60 32 C 68 40 64 58 45 70 Z" fill="#ffc2c8"/>'))
write('mint', svg(90, 70, f'<path d="M 8 52 Q 20 8 62 10 Q 54 50 8 52 Z" fill="{LEAF}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
                  f'<path d="M 40 30 Q 70 20 84 44 Q 60 64 40 30 Z" fill="#8fe070" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'))
write('sprinkle-dots', svg(110, 50, ''.join(f'<rect x="{x}" y="{y}" width="16" height="6" rx="3" fill="{c}" transform="rotate({r} {x + 8} {y + 3})"/>'
                                          for (x, y, r), c in zip([(6, 20, -20), (30, 8, 30), (52, 26, 60), (74, 10, -40), (90, 30, 10), (40, 36, 70)], ['#ff5fa2', '#ffa64d', '#ffe14d', '#6fdc8c', '#5cb8ff', '#a77bff']))))

# ---- bins and rooms ----------------------------------------------------------------------------
write('bin-back', recolor(read('pizza/bin-back'), to(40), 0.2))
write('bin-front', recolor(read('pizza/bin-front'), to(40), 0.2))


def room_hue(h, l, s):
    if 15 <= h <= 70:
        if l > 0.8:
            return 55   # walls -> sunny yellow
        if l > 0.55:
            return 175  # counter -> tropical teal
        return 25       # cupboards -> orange
    return None


for room in ['kitchen', 'dining']:
    hue = room_hue
    if room == 'dining':
        hue = lambda h, l, s: 175 if (h < 15 or h > 345) else room_hue(h, l, s)
    t = recolor(read(f'bg/{room}'), hue, 0.12)
    t = re.sub(r'(<linearGradient id="front".*?</linearGradient>)', lambda m: recolor(m.group(1), to(25), 0.1), t, flags=re.S)
    write(f'bg-{room}', t)

# ---- step icons, stickers, hub tile ----------------------------------------------------------


def icon(name, body, bg='#fff6ea'):
    write(f'step-{name}', svg(90, 90, f'<circle cx="45" cy="45" r="40" fill="{bg}" stroke="{INK}" stroke-width="5"/>{body}'))


icon('fruit', f'<path d="M 45 70 C 22 58 16 36 26 26 C 34 18 56 18 64 26 C 74 36 68 58 45 70 Z" fill="#ff4d5e" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 32 24 L 40 14 L 45 22 L 50 14 L 58 24 Z" fill="{LEAF}" stroke="{INK}" stroke-width="3"/>')
icon('milk', f'<path d="M 30 36 L 45 20 L 60 36 L 60 72 L 30 72 Z" fill="#ffffff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><rect x="35" y="46" width="20" height="16" rx="4" fill="#7cc8ff"/>')
icon('blend', f'<path d="M 28 18 L 62 18 L 56 58 L 34 58 Z" fill="#ff9ad5" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><rect x="26" y="58" width="38" height="16" rx="4" fill="#ff7a6b" stroke="{INK}" stroke-width="4"/>')
icon('pour', f'<path d="M 32 26 L 58 26 L 54 72 L 36 72 Z" fill="#ff9ad5" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 60 12 Q 50 16 48 26" fill="none" stroke="#ff9ad5" stroke-width="6" stroke-linecap="round"/>')
icon('decorate', f'<path d="M 36 32 L 54 32 L 52 72 L 38 72 Z" fill="#ffb347" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 48 32 L 48 14 L 58 10" fill="none" stroke="#ff5fa2" stroke-width="5" stroke-linecap="round"/><path d="M 24 34 Q 36 14 50 30 Z" fill="#5cb8ff" stroke="{INK}" stroke-width="3"/>')
icon('serve', f'<path d="M 36 30 L 56 30 L 53 70 L 39 70 Z" fill="#ff9ad5" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 50 30 L 50 14 L 60 10" fill="none" stroke="#ff5fa2" stroke-width="5" stroke-linecap="round"/><ellipse cx="46" cy="74" rx="20" ry="5" fill="#ffd166" stroke="{INK}" stroke-width="3"/>')


def glass_drawing(cx, cy, s, color='#ff9ad5'):
    w1, w2, h = 70 * s, 55 * s, 150 * s
    return (f'<path d="M {cx - w1} {cy - h / 2} L {cx + w1} {cy - h / 2} L {cx + w2} {cy + h / 2} L {cx - w2} {cy + h / 2} Z" fill="{color}" stroke="{INK}" stroke-width="{7 * s:.1f}" stroke-linejoin="round"/>'
            f'<path d="M {cx - w1 * 0.6} {cy - h * 0.35} L {cx - w2 * 0.55} {cy + h * 0.4}" stroke="#ffffff" stroke-width="{7 * s:.1f}" stroke-linecap="round" opacity="0.6"/>'
            f'<path d="M {cx + 20 * s} {cy - h / 2} L {cx + 20 * s} {cy - h / 2 - 50 * s} L {cx + 44 * s} {cy - h / 2 - 62 * s}" fill="none" stroke="#5cb8ff" stroke-width="{10 * s:.1f}" stroke-linecap="round"/>'
            f'<circle cx="{cx - 30 * s}" cy="{cy - h / 2 - 10 * s}" r="{16 * s:.1f}" fill="#e8243c" stroke="{INK}" stroke-width="{5 * s:.1f}"/>')


write('tile-smoothie', svg(340, 340, f'<ellipse cx="170" cy="326" rx="130" ry="10" fill="{INK}" opacity="0.18"/><rect x="14" y="10" width="312" height="306" rx="64" fill="#ffd166" stroke="{INK}" stroke-width="10"/>'
                          + glass_drawing(170, 190, 1.2) + '<path d="M50 70 Q80 36 130 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>'), folder='art/flat/ui')


def sticker(name, body, bg='#fff6ea'):
    write(name, svg(240, 240, f'<circle cx="122" cy="126" r="110" fill="{INK}" opacity="0.18"/><circle cx="120" cy="120" r="110" fill="#fff" stroke="{INK}" stroke-width="8"/>'
                    f'<circle cx="120" cy="120" r="94" fill="{bg}"/>{body}'))


sticker('sticker-smoothie', glass_drawing(120, 140, 0.85), '#fff3d6')
sticker('sticker-blender', f'<path d="M 80 50 L 160 50 L 150 150 L 90 150 Z" fill="#c8ecff" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><path d="M 92 100 L 148 100 L 150 150 L 90 150 Z" fill="#ff9ad5"/>'
        f'<path d="M 80 50 L 160 50 L 150 150 L 90 150 Z" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><path d="M 74 150 L 166 150 L 176 200 L 64 200 Z" fill="#ff7a6b" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>', '#e8f6ff')
sticker('sticker-banana', f'<g transform="translate(60 70) scale(0.95)">{fruits["banana"][fruits["banana"].index(">") + 1:-6]}</g>', '#fffbe0')
sticker('sticker-watermelon', f'<g transform="translate(58 78)">{fruits["watermelon"][fruits["watermelon"].index(">") + 1:-6]}</g>', '#ffeef0')
sticker('sticker-umbrella', f'<g transform="translate(50 30)">' + open(f'{OUT}/umbrella.svg').read().split('>', 1)[1][:-7] + '</g>', '#e8fff8')
sticker('sticker-kiwi', f'<g transform="translate(70 70)">{fruits["kiwi"][fruits["kiwi"].index(">") + 1:-6]}</g>' + FACE(120, 120, 1.0), '#f0ffe8')
print('smoothie art written to', OUT)
