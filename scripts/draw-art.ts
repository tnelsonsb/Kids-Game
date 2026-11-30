// Draws art in code: the CHEF (puppet pieces with soft 3D-style shading, animated by
// core/ui/PuppetChef.ts), the BEAR (PuppetBear.ts) and a few foods. Run: npm run draw-art
//
// Writes:
//   src/assets/images/chef/*.svg    the chef's pieces (keys chef.<piece>)
//   src/assets/images/bear/*.svg    the bear's pieces (keys bear.<piece>)
//   src/assets/images/pizza/        topping-pepperoni + dough-flat (drawn here, not in art/flat)
//   src/manifests/drawnImages.ts    the puppet pieces' sizes (added to the image list)
//   src/core/ui/puppetRigs.ts       where each piece sits and turns (its "joint")
//
// Every piece is drawn in one shared coordinate space (origin = the chef's tummy,
// feet at y = 170), so the pieces line up exactly when the game puts them together.
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = '#4a2c1d'; // outline colour used across the game
const LINE = 6;

type Box = [number, number, number, number]; // x, y, w, h
let uid = 0;

// ---------- shape helpers ---------------------------------------------------------
const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;

interface FormOpts {
  d: string;
  box: Box;
  light: string;
  dark: string;
  /** strength of the shiny spot (0 = none) */
  spec?: number;
  outline?: number;
  /** how far the lit area is pushed toward the light (top-left) */
  shift?: number;
  extra?: string; // drawn inside the shape (clipped), on top of the shading
}

/**
 * A shape with soft "3D" shading: a dark base, a blurred lit copy pushed toward
 * the light (top-left) so a soft shadow wraps the bottom-right, a shiny spot, and
 * an outline. This is what makes flat shapes look rounded.
 */
function form(o: FormOpts): string {
  const id = `f${uid++}`;
  const [x, y, w, h] = o.box;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const k = o.shift ?? 1;
  const dx = -w * 0.09 * k;
  const dy = -h * 0.11 * k;
  const blur = Math.max(3, Math.min(w, h) * 0.09);
  const spec = o.spec ?? 0.55;
  return `
<clipPath id="${id}c"><path d="${o.d}"/></clipPath>
<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur.toFixed(1)}"/></filter>
<path d="${o.d}" fill="${o.dark}"/>
<g clip-path="url(#${id}c)">
  <path d="${o.d}" fill="${o.light}" filter="url(#${id}b)" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) translate(${cx} ${cy}) scale(0.9) translate(${-cx} ${-cy})"/>
  ${spec > 0 ? `<ellipse cx="${x + w * 0.33}" cy="${y + h * 0.25}" rx="${w * 0.15}" ry="${h * 0.09}" fill="#fff" opacity="${spec}" filter="url(#${id}b)"/>` : ''}
  ${o.extra ?? ''}
</g>
${o.outline === 0 ? '' : `<path d="${o.d}" fill="none" stroke="${OUT}" stroke-width="${o.outline ?? LINE}" stroke-linejoin="round"/>`}`;
}

/** A soft blurred blob (shadows where parts meet, blush, glow). */
function soft(d: string, fill: string, opacity: number, blur: number, clip?: string): string {
  const id = `s${uid++}`;
  const clipDef = clip ? `<clipPath id="${id}c"><path d="${clip}"/></clipPath>` : '';
  return `${clipDef}<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}"/></filter>
<g ${clip ? `clip-path="url(#${id}c)"` : ''}><path d="${d}" fill="${fill}" opacity="${opacity}" filter="url(#${id}b)"/></g>`;
}

// ---------- parts -------------------------------------------------------------------
interface Part {
  name: string;
  /** min/max of the drawing (with room for the outline) */
  box: Box;
  /** the joint it turns/scales around, in the same coordinates */
  pivot: [number, number];
  svg: string;
}
const parts: Part[] = [];
const add = (name: string, box: Box, pivot: [number, number], svg: string) => parts.push({ name, box, pivot, svg });

// Colours
const SKIN = { light: '#ffe4cc', dark: '#d8855e' };
const COAT = { light: '#ffffff', dark: '#a7b4cb' };
const RED = { light: '#ff6a58', dark: '#9e1d16' };
const HAIR = { light: '#8a4f30', dark: '#3e2012' };
const PANTS = { light: '#6e4836', dark: '#352016' };
const SHOE = { light: '#a5653d', dark: '#55301b' };

// Ground shadow (stays on the floor when he jumps).
add('chef-shadow', [-140, 140, 280, 60], [0, 170], soft(ell(0, 170, 118, 20), '#2b1a10', 0.35, 7));

// Legs + shoes.
{
  const legL = rrect(-80, 76, 62, 86, 22);
  const legR = rrect(18, 76, 62, 86, 22);
  const shoeL = ell(-56, 160, 46, 22);
  const shoeR = ell(56, 160, 46, 22);
  add(
    'chef-legs',
    [-112, 60, 224, 130],
    [0, 170],
    form({ d: legL, box: [-80, 76, 62, 86], ...PANTS, spec: 0.15 }) +
      form({ d: legR, box: [18, 76, 62, 86], ...PANTS, spec: 0.15 }) +
      // shadow under the apron
      soft(rrect(-90, 66, 180, 40, 10), '#1a0d07', 0.5, 8, legL + ' ' + legR) +
      form({ d: shoeL, box: [-102, 138, 92, 44], ...SHOE, spec: 0.6 }) +
      form({ d: shoeR, box: [10, 138, 92, 44], ...SHOE, spec: 0.6 }),
  );
}

// Coat (torso) with buttons and the red neckerchief.
{
  const coat =
    'M -76 -152 Q 0 -168 76 -152 Q 122 -138 128 -84 Q 142 -10 132 58 Q 128 88 98 90 L -98 90 Q -128 88 -132 58 Q -142 -10 -128 -84 Q -122 -138 -76 -152 Z';
  const buttons = [
    [-34, -78],
    [34, -78],
    [-34, -30],
    [34, -30],
  ]
    .map(([x, y]) => form({ d: ell(x, y, 10, 10), box: [x - 10, y - 10, 20, 20], light: '#f0a060', dark: '#a8572a', spec: 0.8, outline: 4 }))
    .join('');
  const band = 'M -66 -154 Q 0 -128 66 -154 Q 70 -138 60 -128 Q 0 -104 -60 -128 Q -70 -138 -66 -154 Z';
  const tailL = 'M -8 -122 Q -40 -100 -46 -70 Q -26 -66 -6 -96 Z';
  const tailR = 'M 8 -122 Q 40 -100 46 -70 Q 26 -66 6 -96 Z';
  add(
    'chef-torso',
    [-148, -176, 296, 276],
    [0, 90],
    form({ d: coat, box: [-140, -168, 280, 258], ...COAT, spec: 0.35, shift: 0.8 }) +
      // the coat's front fold
      `<path d="M 0 -120 L 0 80" stroke="#c9d3e2" stroke-width="5" stroke-linecap="round"/>` +
      buttons +
      // soft shadow under the chin
      soft(ell(0, -146, 90, 22), '#5a6b85', 0.45, 9, coat) +
      form({ d: tailL, box: [-46, -122, 40, 56], ...RED, spec: 0.3, outline: 5 }) +
      form({ d: tailR, box: [6, -122, 40, 56], ...RED, spec: 0.3, outline: 5 }) +
      form({ d: band, box: [-70, -156, 140, 52], ...RED, spec: 0.4, outline: 5 }) +
      form({ d: ell(0, -122, 17, 15), box: [-17, -137, 34, 30], ...RED, spec: 0.6, outline: 5 }),
  );
}

// Apron (sways a little from its waistband).
{
  const apron = 'M -112 -4 L 112 -4 L 120 96 Q 120 112 104 112 L -104 112 Q -120 112 -120 96 Z';
  add(
    'chef-apron',
    [-130, -16, 260, 138],
    [0, -4],
    soft(rrect(-118, -10, 236, 20, 8), '#2b1a10', 0.35, 6) +
      form({ d: apron, box: [-120, -4, 240, 116], ...RED, spec: 0.35, shift: 0.7 }) +
      // waistband and pocket
      form({ d: rrect(-116, -10, 232, 22, 10), box: [-116, -10, 232, 22], light: '#e04a3c', dark: '#9c1f18', spec: 0.3, outline: 5 }) +
      `<path d="${rrect(-34, 40, 68, 42, 12)}" fill="none" stroke="#9c1f18" stroke-width="5" opacity="0.8"/>` +
      `<path d="M -30 44 Q 0 52 30 44" fill="none" stroke="#ff8a7a" stroke-width="4" opacity="0.6"/>`,
  );
}

// Arms: upper arm turns at the shoulder (0,0); lower arm (with cuff and hand)
// turns at the elbow, which is 60 below the shoulder.
for (const side of ['l', 'r'] as const) {
  const s = side === 'l' ? -1 : 1; // which way the thumb points (toward the body)
  add(
    `chef-arm-upper-${side}`,
    [-38, -38, 76, 136],
    [0, 0],
    form({ d: rrect(-30, -30, 60, 120, 30), box: [-30, -30, 60, 120], ...COAT, spec: 0.4 }),
  );
  const hand = ell(0, 84, 28, 28);
  const thumb = ell(-s * 22, 72, 11, 15);
  add(
    `chef-arm-lower-${side}`,
    [-44, -34, 88, 152],
    [0, 0],
    form({ d: rrect(-27, -27, 54, 80, 27), box: [-27, -27, 54, 80], ...COAT, spec: 0.35 }) +
      form({ d: thumb, box: [-s * 22 - 11, 57, 22, 30], ...SKIN, spec: 0.3, outline: 5 }) +
      form({ d: hand, box: [-28, 56, 56, 56], ...SKIN, spec: 0.5 }) +
      form({ d: rrect(-33, 32, 66, 26, 12), box: [-33, 32, 66, 26], ...COAT, spec: 0.5, outline: 5 }),
  );
}

// Head: face, ears, hair, cheeks, nose (eyes, brows and mouth are separate so they move).
{
  const face = ell(0, -265, 122, 112);
  const hair =
    'M -124 -238 Q -136 -352 -60 -374 Q 0 -390 60 -374 Q 136 -352 124 -238 Q 116 -292 92 -312 Q 70 -300 52 -326 Q 24 -308 0 -330 Q -26 -306 -54 -326 Q -72 -300 -94 -312 Q -116 -292 -124 -238 Z';
  const ear = (x: number) =>
    form({ d: ell(x, -258, 22, 28), box: [x - 22, -286, 44, 56], ...SKIN, spec: 0.3 }) +
    `<path d="M ${x + (x < 0 ? 6 : -6)} -270 q ${x < 0 ? -10 : 10} 12 0 26" fill="none" stroke="#d98b66" stroke-width="5" stroke-linecap="round"/>`;
  add(
    'chef-head',
    [-152, -398, 304, 254],
    [0, -155],
    ear(-120) +
      ear(120) +
      form({ d: face, box: [-122, -377, 244, 224], ...SKIN, spec: 0.35, shift: 0.7 }) +
      soft(ell(-78, -214, 26, 16), '#ff7f78', 0.55, 5) +
      soft(ell(78, -214, 26, 16), '#ff7f78', 0.55, 5) +
      // shadow the hair casts on the forehead
      soft(hair, '#a0563a', 0.45, 6, face) +
      form({ d: hair, box: [-136, -390, 272, 152], ...HAIR, spec: 0.45, shift: 0.6 }) +
      form({ d: ell(0, -232, 13, 11), box: [-13, -243, 26, 22], light: '#ffcfae', dark: '#e0906a', spec: 0.7, outline: 4 }),
  );
}

// Eyes (one picture used for both; the game moves them to look around and squashes them to blink).
{
  const id = `e${uid++}`;
  add(
    'chef-eye',
    [-30, -36, 60, 72],
    [0, 0],
    `<defs><radialGradient id="${id}" cx="0.5" cy="0.62" r="0.6"><stop offset="0" stop-color="#9a5a32"/><stop offset="0.7" stop-color="#4a2516"/><stop offset="1" stop-color="#2a140b"/></radialGradient></defs>
<ellipse cx="0" cy="0" rx="24" ry="30" fill="url(#${id})" stroke="#2a140b" stroke-width="3"/>
<ellipse cx="0" cy="4" rx="12" ry="15" fill="#1c0d06"/>
<circle cx="-8" cy="-11" r="9" fill="#fff"/>
<circle cx="9" cy="11" r="4" fill="#fff" opacity="0.9"/>`,
  );
  // Closed eyes: a happy "^" (cheering, giggling) and a sleepy "u".
  add('chef-eye-happy', [-28, -20, 56, 36], [0, 0], `<path d="M -20 8 Q 0 -16 20 8" fill="none" stroke="#2a140b" stroke-width="7" stroke-linecap="round"/>`);
  add('chef-eye-shut', [-28, -16, 56, 34], [0, 0], `<path d="M -20 -4 Q 0 14 20 -4" fill="none" stroke="#2a140b" stroke-width="7" stroke-linecap="round"/>`);
  add('chef-brow', [-26, -12, 52, 24], [0, 0], `<path d="M -18 4 Q 0 -8 18 4" fill="none" stroke="#5a2e18" stroke-width="7" stroke-linecap="round"/>`);
}

// Mouths: a smile line, and an open mouth that the game stretches smoothly while talking.
{
  add('chef-mouth-smile', [-36, -16, 72, 32], [0, 0], `<path d="M -24 -5 Q 0 14 24 -5" fill="none" stroke="#6b2a1a" stroke-width="6" stroke-linecap="round"/>`);
  const m = 'M -28 0 Q 0 -6 28 0 Q 26 36 0 40 Q -26 36 -28 0 Z';
  const id = `m${uid++}`;
  add(
    'chef-mouth-open',
    [-34, -10, 68, 56],
    [0, 0],
    `<clipPath id="${id}"><path d="${m}"/></clipPath>
<path d="${m}" fill="#7a1f1a"/>
<g clip-path="url(#${id})"><ellipse cx="0" cy="40" rx="20" ry="13" fill="#ff7d7a"/><rect x="-28" y="-8" width="56" height="12" rx="4" fill="#fff"/></g>
<path d="${m}" fill="none" stroke="#4a1a10" stroke-width="5" stroke-linejoin="round"/>`,
  );
}

// Hat (turns at its band, a beat behind the head).
{
  const puff =
    'M -112 -392 C -178 -404 -180 -500 -116 -508 C -116 -574 -38 -592 -6 -548 C 26 -596 118 -578 112 -506 C 178 -500 178 -404 112 -392 Z';
  add(
    'chef-hat',
    [-190, -604, 380, 256],
    [0, -360],
    form({
      d: puff,
      box: [-178, -592, 356, 200],
      ...COAT,
      spec: 0.5,
      shift: 0.6,
      extra: `<path d="M -60 -400 Q -70 -470 -40 -520 M 50 -400 Q 62 -470 40 -520" fill="none" stroke="#c4cfdf" stroke-width="7" stroke-linecap="round"/>`,
    }) +
      soft(rrect(-110, -400, 220, 16, 8), '#5a6b85', 0.5, 6, puff) +
      form({ d: rrect(-116, -406, 232, 54, 20), box: [-116, -406, 232, 54], ...COAT, spec: 0.5, shift: 0.6 }),
  );
}


// ---------- the bear (the customer) ----------------------------------------------------------
// Bear coordinates: (0,0) = his middle; the table hides him from about y 150 down.
{
  const FUR = { light: '#d8995e', dark: '#7a4220' };
  const MUZ = { light: '#fff0d8', dark: '#d9a271' };
  const PINK = { light: '#ffc2b0', dark: '#d9776a' };
  const body = ell(0, 60, 150, 140);
  const bib = 'M -98 -66 Q 0 -36 98 -66 Q 104 20 0 52 Q -104 20 -98 -66 Z';
  const dots = [
    [-52, -30],
    [0, -16],
    [52, -30],
    [-26, 12],
    [26, 12],
  ]
    .map(([x, y]) => form({ d: ell(x, y, 9, 9), box: [x - 9, y - 9, 18, 18], ...RED, spec: 0.6, outline: 0 }))
    .join('');
  add(
    'bear-body',
    [-158, -88, 316, 300],
    [0, 200],
    form({ d: body, box: [-150, -80, 300, 280], ...FUR, spec: 0.35, shift: 0.7 }) +
      form({ d: ell(0, 96, 92, 88), box: [-92, 8, 184, 176], ...MUZ, spec: 0.3, outline: 0 }) +
      soft(ell(0, -70, 100, 24), '#3a1c0c', 0.45, 9, body) +
      form({ d: bib, box: [-104, -66, 208, 118], ...COAT, spec: 0.4, outline: 5, extra: dots }),
  );
  for (const side of ['l', 'r'] as const) {
    const s = side === 'l' ? -1 : 1;
    add(
      `bear-arm-${side}`,
      [-44, -42, 88, 196],
      [0, 0],
      form({ d: rrect(-34, -34, 68, 140, 34), box: [-34, -34, 68, 140], ...FUR, spec: 0.35 }) +
        form({ d: ell(0, 108, 40, 36), box: [-40, 72, 80, 72], ...FUR, spec: 0.4 }) +
        form({ d: ell(0, 116, 20, 16), box: [-20, 100, 40, 32], ...PINK, spec: 0.5, outline: 0 }) +
        [-18, 0, 18].map((x) => form({ d: ell(x, 92 - Math.abs(x) * 0.2, 7, 6), box: [x - 7, 86, 14, 12], ...PINK, spec: 0, outline: 0 })).join(''),
    );
    const ex = s * 104;
    add(
      `bear-ear-${side}`,
      [ex - 50, -330, 100, 96],
      [s * 92, -248],
      form({ d: ell(ex, -284, 44, 42), box: [ex - 44, -326, 88, 84], ...FUR, spec: 0.4 }) +
        form({ d: ell(ex, -280, 24, 22), box: [ex - 24, -302, 48, 44], ...PINK, spec: 0.3, outline: 0 }),
    );
  }
  const head = ell(0, -178, 140, 122);
  add(
    'bear-head',
    [-150, -310, 300, 270],
    [0, -70],
    form({ d: head, box: [-140, -300, 280, 244], ...FUR, spec: 0.4, shift: 0.7 }) +
      soft(ell(-88, -150, 26, 16), '#ff7f78', 0.5, 6) +
      soft(ell(88, -150, 26, 16), '#ff7f78', 0.5, 6) +
      form({ d: ell(0, -140, 68, 52), box: [-68, -192, 136, 104], ...MUZ, spec: 0.4, outline: 5 }) +
      form({ d: ell(0, -166, 24, 17), box: [-24, -183, 48, 34], light: '#6b3a24', dark: '#1e0d06', spec: 0.9, outline: 4 }) +
      `<path d="M 0 -150 L 0 -132" stroke="#3a1c0c" stroke-width="5" stroke-linecap="round"/>`,
  );
  const eid = `be${uid++}`;
  add(
    'bear-eye',
    [-22, -26, 44, 52],
    [0, 0],
    `<defs><radialGradient id="${eid}" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stop-color="#5a3220"/><stop offset="1" stop-color="#140904"/></radialGradient></defs>
<ellipse cx="0" cy="0" rx="17" ry="21" fill="url(#${eid})"/>
<circle cx="-6" cy="-8" r="6.5" fill="#fff"/><circle cx="6" cy="8" r="3" fill="#fff" opacity="0.9"/>`,
  );
  add('bear-eye-happy', [-24, -16, 48, 30], [0, 0], `<path d="M -16 6 Q 0 -14 16 6" fill="none" stroke="#1e0d06" stroke-width="7" stroke-linecap="round"/>`);
  add(
    'bear-mouth-smile',
    [-34, -12, 68, 30],
    [0, 0],
    `<path d="M -26 -2 Q -13 14 0 -2 Q 13 14 26 -2" fill="none" stroke="#3a1c0c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  );
  const m = 'M -30 0 Q 0 -6 30 0 Q 28 40 0 44 Q -28 40 -30 0 Z';
  const mid = `bm${uid++}`;
  add(
    'bear-mouth-open',
    [-36, -10, 72, 60],
    [0, 0],
    `<clipPath id="${mid}"><path d="${m}"/></clipPath><path d="${m}" fill="#6b1a14"/>
<g clip-path="url(#${mid})"><ellipse cx="0" cy="44" rx="22" ry="15" fill="#ff7d7a"/></g>
<path d="${m}" fill="none" stroke="#3a1c0c" stroke-width="5" stroke-linejoin="round"/>`,
  );
  add(
    'bear-tongue',
    [-20, -4, 40, 40],
    [0, 0],
    form({ d: 'M -15 0 L 15 0 Q 17 30 0 32 Q -17 30 -15 0 Z', box: [-17, 0, 34, 32], light: '#ff9a94', dark: '#d2504c', spec: 0.6, outline: 4 }) +
      `<path d="M 0 6 L 0 20" stroke="#c0423f" stroke-width="3" stroke-linecap="round"/>`,
  );
}

// ---------- food (these replace the game's pepperoni and flat dough) -------------------------
const food: Part[] = [];
{
  // Pepperoni: a thick slice (you can see its edge), shiny top, fat speckles.
  const d = ell(55, 52, 44, 42);
  const dots = [
    [38, 60, 6],
    [66, 38, 5],
    [70, 68, 7],
    [46, 34, 3.5],
    [58, 56, 3],
  ]
    .map(
      ([x, y, r]) =>
        `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.85}" fill="#8e1c15" opacity="0.75"/><ellipse cx="${x - r * 0.25}" cy="${y + r * 0.3}" rx="${r * 0.6}" ry="${r * 0.4}" fill="#ff9e8c" opacity="0.45"/>`,
    )
    .join('');
  food.push({
    name: 'topping-pepperoni',
    box: [0, 0, 110, 110],
    pivot: [55, 55],
    svg:
      soft(ell(56, 62, 44, 40), '#2b1a10', 0.35, 4) +
      `<path d="${ell(55, 58, 45, 42)}" fill="#7d1a13" stroke="${OUT}" stroke-width="5"/>` +
      form({ d, box: [11, 10, 88, 84], light: '#f86452', dark: '#b2271d', spec: 0.6, outline: 5, extra: dots }) +
      `<path d="M 24 42 Q 30 22 52 15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.55"/>`,
  });

  // Flat dough: puffy crust ring, smooth middle with soft bumps and flour.
  const crust = ell(320, 318, 300, 296);
  const inner = ell(320, 318, 262, 258);
  const bumps = [
    [230, 250, 9],
    [400, 210, 7],
    [360, 420, 10],
    [220, 410, 6],
    [300, 320, 5],
    [450, 340, 8],
  ]
    .map(
      ([x, y, r]) =>
        `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r * 1.3}" fill="#e2b072" opacity="0.5"/><ellipse cx="${x - r * 0.4}" cy="${y - r * 0.4}" rx="${r}" ry="${r * 0.8}" fill="#fff6e4" opacity="0.8"/>`,
    )
    .join('');
  const flour = Array.from({ length: 40 }, (_, i) => {
    const a = i * 2.399;
    const rr = 40 + ((i * 53) % 200);
    return `<circle cx="${(320 + Math.cos(a) * rr).toFixed(1)}" cy="${(318 + Math.sin(a) * rr).toFixed(1)}" r="${(1.5 + (i % 3)).toFixed(1)}" fill="#fffaf0" opacity="0.7"/>`;
  }).join('');
  food.push({
    name: 'dough-flat',
    box: [0, 0, 640, 640],
    pivot: [320, 320],
    svg:
      soft(ell(326, 332, 300, 292), '#2b1a10', 0.3, 10) +
      form({ d: crust, box: [20, 22, 600, 592], light: '#ffd795', dark: '#c27f3c', spec: 0.5, shift: 0.5 }) +
      // where the crust rises up from the flat middle
      soft(ell(320, 318, 270, 266), '#9c5f26', 0.55, 8) +
      `<defs><radialGradient id="dm" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="#fff3dc"/><stop offset="1" stop-color="#f6d7a4"/></radialGradient></defs>` +
      `<path d="${inner}" fill="url(#dm)"/>` +
      soft(ell(330, 334, 262, 258), '#d6a161', 0.35, 14, inner) +
      `<clipPath id="dmc"><path d="${inner}"/></clipPath><g clip-path="url(#dmc)">${bumps}${flour}</g>` +
      `<path d="M 110 230 Q 150 120 280 72" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.5"/>`,
  });
}

// ---------- write files -----------------------------------------------------------------
const PAD = 4;
const sizes: Record<string, { width: number; height: number }> = {};
const rigs: Record<string, Record<string, { ox: number; oy: number; px: number; py: number }>> = {};
// Puppet pieces go to images/<character>/ (chef-hat -> chef/hat). Food replaces pizza pictures
// at exactly the size the game already uses for them (no padding, not in drawnImages).
const all = [
  ...parts.map((p) => {
    const [group, ...rest] = p.name.split('-');
    return { ...p, group, name: rest.join('-'), exact: false };
  }),
  ...food.map((p) => ({ ...p, group: 'pizza', exact: true })),
];
for (const p of all) {
  const [x, y, w, h] = p.box;
  const vb = p.exact ? [x, y, w, h] : [x - PAD, y - PAD, w + 2 * PAD, h + 2 * PAD];
  mkdirSync(`src/assets/images/${p.group}`, { recursive: true });
  writeFileSync(
    `src/assets/images/${p.group}/${p.name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}">${p.svg}</svg>\n`,
  );
  sizes[`${p.group}.${p.name}`] = { width: vb[2], height: vb[3] };
  if (p.exact) continue;
  (rigs[p.group] ??= {})[p.name] = {
    ox: +((p.pivot[0] - vb[0]) / vb[2]).toFixed(4),
    oy: +((p.pivot[1] - vb[1]) / vb[3]).toFixed(4),
    px: p.pivot[0],
    py: p.pivot[1],
  };
}
writeFileSync(
  'src/manifests/drawnImages.ts',
  `// GENERATED by scripts/draw-art.ts: sizes of the pictures drawn in code. Plain data, no imports.\nexport const DRAWN_IMAGES: Record<string, { width: number; height: number }> = ${JSON.stringify(sizes, null, 2)};\n`,
);
writeFileSync(
  'src/core/ui/puppetRigs.ts',
  `// GENERATED by scripts/draw-art.ts. For each puppet piece: its joint (px, py) in the\n// character's coordinates (chef: tummy = 0,0, feet at y 170; bear: middle = 0,0) and where\n// that joint is inside the picture (ox, oy).\nexport const RIGS = ${JSON.stringify(rigs, null, 2)} as const;\nexport type ChefPart = keyof typeof RIGS.chef;\nexport type BearPart = keyof typeof RIGS.bear;\n`,
);
console.log(`drew ${all.length} pictures`);
