// THE STYLE PASS: gives every flat drawing the chef's soft "3D" look.
//
//   npm run restyle
//
// Reads the flat drawings in art/flat/<group>/<name>.svg (the editable source), and
// writes styled copies to src/assets/images/<group>/<name>.svg (what the game uses).
// Shapes, sizes and positions stay exactly the same, so nothing in the game moves.
//
// For each filled shape: a darker base, a blurred lit copy pushed toward the light
// (top-left) so a soft shadow wraps the bottom-right, a shiny spot, then its outline.
// Small bits, see-through highlights and lines are left as they are.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const SRC = 'art/flat';
const OUT = 'src/assets/images';
/**
 * Drawings that stay flat: the sauce splat is stamped many times to paint the sauce, and
 * shading each stamp made the sauce look spotty.
 */
const KEEP_FLAT = new Set(['pizza/sauce-splat', 'rainbow/sauce-splat', 'cupcake/frosting-blob', 'pancake/syrup-splat', 'sandwich/spread-splat']);
/** Backgrounds get a gentler version (they sit behind everything and should stay calm). */
const GENTLE = (name: string) => name.startsWith('bg/') || /^[a-z]+\/bg-/.test(name) || name === 'ui/book';

// ---------- a tiny SVG reader --------------------------------------------------------
interface Node {
  tag: string;
  attrs: Record<string, string>;
  children: Node[];
}
function parse(svg: string): Node {
  const root: Node = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    const [, close, tag, rest, self] = m;
    if (close) {
      stack.pop();
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of rest.matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
    const node: Node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!self) stack.push(node);
  }
  return root;
}
const attrStr = (a: Record<string, string>) =>
  Object.entries(a)
    .map(([k, v]) => ` ${k}="${v}"`)
    .join('');
function write(n: Node): string {
  if (n.tag === '#root') return n.children.map(write).join('');
  if (!n.children.length) return `<${n.tag}${attrStr(n.attrs)}/>`;
  return `<${n.tag}${attrStr(n.attrs)}>${n.children.map(write).join('')}</${n.tag}>`;
}

// ---------- shapes -> path + size ---------------------------------------------------------
type Box = { x: number; y: number; w: number; h: number };
const num = (v: string | undefined, d = 0) => (v === undefined ? d : parseFloat(v));

function shapeToPath(n: Node): string | undefined {
  const a = n.attrs;
  if (n.tag === 'path') return a.d;
  if (n.tag === 'circle' || n.tag === 'ellipse') {
    const cx = num(a.cx);
    const cy = num(a.cy);
    const rx = n.tag === 'circle' ? num(a.r) : num(a.rx);
    const ry = n.tag === 'circle' ? num(a.r) : num(a.ry);
    return `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
  }
  if (n.tag === 'rect') {
    const x = num(a.x);
    const y = num(a.y);
    const w = num(a.width);
    const h = num(a.height);
    const r = Math.min(num(a.rx, num(a.ry)), w / 2, h / 2);
    if (!r) return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
    return `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;
  }
  return undefined;
}

/** Rough size of a path (control points included; good enough for placing the shading). */
function pathBox(d: string): Box {
  const toks = d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  const xs: number[] = [];
  const ys: number[] = [];
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cmd = 'M';
  let i = 0;
  const N: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  const add = (px: number, py: number) => {
    xs.push(px);
    ys.push(py);
  };
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
    const C = cmd.toUpperCase();
    const rel = cmd !== C;
    if (C === 'Z') {
      x = sx;
      y = sy;
      continue;
    }
    const p = toks.slice(i, i + N[C]).map(Number);
    if (p.length < N[C]) break;
    i += N[C];
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    if (C === 'H') x = p[0] + (rel ? x : 0);
    else if (C === 'V') y = p[0] + (rel ? y : 0);
    else if (C === 'A') {
      const ex = p[5] + ox;
      const ey = p[6] + oy;
      const mx = (x + ex) / 2;
      const my = (y + ey) / 2;
      add(mx - p[0], my - p[1]);
      add(mx + p[0], my + p[1]);
      x = ex;
      y = ey;
    } else {
      for (let k = 0; k < p.length; k += 2) add(p[k] + ox, p[k + 1] + oy);
      x = p[p.length - 2] + ox;
      y = p[p.length - 1] + oy;
    }
    add(x, y);
    if (C === 'M') {
      sx = x;
      sy = y;
      if (cmd === 'M') cmd = 'L';
      else if (cmd === 'm') cmd = 'l';
    }
  }
  if (!xs.length) return { x: 0, y: 0, w: 0, h: 0 };
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  return { x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 };
}

// ---------- colours --------------------------------------------------------------------------
const OUTLINE = [0x4a, 0x2c, 0x1d];
function rgb(c: string): number[] | undefined {
  c = c.trim().toLowerCase();
  const named: Record<string, string> = { white: '#ffffff', black: '#000000' };
  c = named[c] ?? c;
  if (/^#[0-9a-f]{3}$/.test(c)) c = '#' + [...c.slice(1)].map((h) => h + h).join('');
  if (!/^#[0-9a-f]{6}$/.test(c)) return undefined;
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
}
const hex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const lum = (c: number[]) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
/** Light and shadow versions of a colour (shadows go warm and a bit deeper, like the chef). */
function shades(light: number[], dark: number[], gentle = false): [string, string] {
  const l = mix(light, [255, 255, 255], gentle ? 0.05 : 0.12);
  // Very light colours (white coats, plates) get a cool grey-blue shadow; others a warm one.
  const k = gentle ? 0.4 : 1;
  const d = lum(dark) > 215 ? mix(dark, [120, 135, 165], 0.32 * k) : mix(dark, OUTLINE, 0.3 * k);
  return [hex(l), hex(d)];
}

// ---------- the style pass ------------------------------------------------------------------
let uid = 0;
const SKIP_INSIDE = new Set(['defs', 'clipPath', 'pattern', 'filter', 'mask', 'linearGradient', 'radialGradient']);

function styleFile(svg: string, gentle = false): string {
  // Ids only need to be unique inside one picture: restarting them per file means adding a
  // new drawing doesn't renumber (and so "change") every picture after it.
  uid = 0;
  const root = parse(svg);
  const grads: Record<string, number[][]> = {};
  const collect = (n: Node) => {
    if ((n.tag === 'linearGradient' || n.tag === 'radialGradient') && n.attrs.id)
      grads[n.attrs.id] = n.children.filter((s) => s.tag === 'stop').map((s) => rgb(s.attrs['stop-color'] ?? '#000') ?? [0, 0, 0]);
    n.children.forEach(collect);
  };
  collect(root);

  const visit = (n: Node, inh: Record<string, string>): Node[] => {
    if (SKIP_INSIDE.has(n.tag)) return [n];
    const a = n.attrs;
    const here = { ...inh };
    for (const k of ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap']) if (a[k] !== undefined) here[k] = a[k];
    const op = num(a.opacity, 1) * num(inh.opacity, 1);
    here.opacity = String(op);
    if (n.tag === 'g' || n.tag === 'svg' || n.tag === '#root') {
      n.children = n.children.flatMap((c) => visit(c, here));
      return [n];
    }
    const d = shapeToPath(n);
    const fill = here.fill ?? '#000';
    if (!d || fill === 'none' || op < 0.95 || a['fill-opacity'] || a['clip-path']) return [n];
    const box: Box =
      n.tag === 'path'
        ? pathBox(d)
        : n.tag === 'rect'
          ? { x: num(a.x), y: num(a.y), w: num(a.width), h: num(a.height) }
          : { x: num(a.cx) - num(a.r ?? a.rx), y: num(a.cy) - num(a.r ?? a.ry), w: 2 * num(a.r ?? a.rx), h: 2 * num(a.r ?? a.ry) };
    const small = Math.min(box.w, box.h);
    if (small < (gentle ? 40 : 12)) return [n];
    // Walls, floors and counters that fill the whole picture stay flat (shading them looks odd).
    // (So do long strips anywhere, like the road layers: a shine on them looks like a smear.)
    if ((gentle && box.w > 900) || box.w > 1800) return [n];
    let colors: number[][];
    const g = fill.match(/^url\(#([^)]+)\)$/);
    if (g) colors = grads[g[1]] ?? [];
    else colors = [rgb(fill)].filter((c): c is number[] => !!c);
    if (!colors.length) return [n];
    const sorted = [...colors].sort((p, q) => lum(q) - lum(p));
    const [light, dark] = shades(sorted[0], sorted[sorted.length - 1], gentle);

    const id = `rs${uid++}`;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const dx = -box.w * 0.08;
    const dy = -box.h * 0.1;
    const blur = Math.max(1.5, Math.min(18, small * 0.09));
    const spec = small >= 30 && !gentle ? 0.5 : 0;
    const sw = here['stroke-width'];
    const stroke = here.stroke && here.stroke !== 'none' ? here.stroke : undefined;
    const outline = stroke
      ? `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw ?? 1}" stroke-linejoin="${here['stroke-linejoin'] ?? 'round'}"${here['stroke-linecap'] ? ` stroke-linecap="${here['stroke-linecap']}"` : ''}/>`
      : '';
    const parts =
      `<clipPath id="${id}c"><path d="${d}"/></clipPath>` +
      `<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur.toFixed(1)}"/></filter>` +
      `<path d="${d}" fill="${dark}" stroke="none"/>` +
      `<g clip-path="url(#${id}c)">` +
      `<path d="${d}" fill="${light}" stroke="none" filter="url(#${id}b)" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(0.9) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})"/>` +
      (spec
        ? `<ellipse cx="${(box.x + box.w * 0.33).toFixed(1)}" cy="${(box.y + box.h * 0.25).toFixed(1)}" rx="${(box.w * 0.15).toFixed(1)}" ry="${(box.h * 0.09).toFixed(1)}" fill="#fff" opacity="${spec}" filter="url(#${id}b)"/>`
        : '') +
      `</g>` +
      outline;
    const wrap: Node = { tag: 'g', attrs: a.transform ? { transform: a.transform } : {}, children: [] };
    return [{ ...wrap, children: [{ tag: '#raw', attrs: { html: parts }, children: [] }] }];
  };
  root.children = root.children.flatMap((c) => visit(c, {}));
  const out = (n: Node): string => (n.tag === '#raw' ? n.attrs.html : n.tag === '#root' ? n.children.map(out).join('') : !n.children.length ? `<${n.tag}${attrStr(n.attrs)}/>` : `<${n.tag}${attrStr(n.attrs)}>${n.children.map(out).join('')}</${n.tag}>`);
  return out(root) + '\n';
}

// Every picture's on-stage size comes from its drawing's own width/height, so a new
// picture needs no hand-written list entry.
const sizes: Record<string, { width: number; height: number }> = {};
for (const group of readdirSync(SRC).sort()) {
  for (const file of readdirSync(`${SRC}/${group}`).sort()) {
    if (!file.endsWith('.svg')) continue;
    const name = `${group}/${file.replace(/\.svg$/, '')}`;
    const svg = readFileSync(`${SRC}/${name}.svg`, 'utf8');
    mkdirSync(`${OUT}/${group}`, { recursive: true });
    writeFileSync(`${OUT}/${name}.svg`, KEEP_FLAT.has(name) ? svg : styleFile(svg, GENTLE(name)));
    const m = /<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"/.exec(svg);
    if (!m) throw new Error(`${name}.svg needs width and height on its <svg> tag`);
    sizes[`${group}.${name.split('/')[1]}`] = { width: +m[1], height: +m[2] };
  }
}
writeFileSync(
  'src/manifests/artImages.ts',
  `// GENERATED by scripts/restyle.ts (npm run draw-art): every drawing in art/flat and its
// on-stage size (from the drawing's width/height). Plain data, no imports.
export const ART_IMAGES: Record<string, { width: number; height: number }> = ${JSON.stringify(sizes, null, 2)};
`,
);
void write;
console.log(`styled ${Object.keys(sizes).length} drawings (art/flat -> src/assets/images)`);
