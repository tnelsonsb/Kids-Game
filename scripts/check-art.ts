/**
 * CHECKS THE 3D MODEL FILES the game loads (src/assets/models/*.glb) against a saved list, scripts/art-list.json.
 * The game finds models, their parts and some materials BY NAME, and a wrong name gives no error: a thing
 * just turns flat, stops moving or vanishes. This finds that in a second. Nothing is changed by checking.
 *
 *   npm run check-art              check (it ends with an error if something is wrong)
 *   npm run check-art -- --prove   break copies of the models on purpose, and see that every mistake is caught
 *   npm run check-art -- --save    make today's models the new saved list. Only after an INTENDED change that the owner OK'd.
 *
 * It stops at: a model missing or renamed; changed facts (`photo`, `whole`, `turns`, `lick`...); changed part names or
 * special material names; bones in anything but Bear; image textures, compression, animation clips; anything kept in another
 * file; a file over 8 MB. New models are fine (they are only mentioned). Shapes, colors and sizes are not checked: look at those.
 */
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const MODELS = 'src/assets/models';
const LIST = 'scripts/art-list.json';
const MOST_BYTES = 8_000_000;

interface Node { name?: string; mesh?: number; children?: number[]; extras?: Record<string, unknown> }
interface Gltf {
  nodes: Node[];
  meshes?: Array<{ primitives: Array<{ material?: number; extensions?: object }> }>;
  materials?: Array<{ name?: string }>;
  skins?: unknown[]; images?: unknown[]; textures?: unknown[]; animations?: unknown[];
  buffers?: Array<{ uri?: string }>;
  extensionsUsed?: string[];
}
/** What the game counts on, for one model. */
interface Known { facts: Record<string, unknown>; parts: string[]; materials: string[] }
/** File -> model key -> what the game counts on. */
type List = Record<string, Record<string, Known>>;

const isBear = (file: string) => /^bear(-small)?\.glb$/.test(file);

/** A .glb = 12 bytes, then a part with a description (JSON), then the shapes. */
function read(file: string): Gltf {
  const b = readFileSync(file);
  if (b.length < 20 || b.toString('latin1', 0, 4) !== 'glTF') throw new Error('not a .glb file');
  return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))) as Gltf;
}

/** The names the game reads. (Ordinary materials are called after their color: those may change. So may the color or number
 *  at the end of a special name: "no-shadow-hill#bfd7f2" counts as "no-shadow-hill".) Bear's are all looked up by name. */
function special(name: string, bear: boolean): string | undefined {
  if (bear) return name;
  if (name === 'paint' || name === 'flash') return name;
  return name.startsWith('no-shadow') ? name.replace(/-?(#[0-9a-f]{3,8}|\d+(\.\d+)?)$/i, '') : undefined;
}

/** Every model in a file, by its key, with its facts, its parts (as "arm > hand") and its special materials. */
function describe(gltf: Gltf, bear: boolean): Record<string, Known> {
  const out: Record<string, Known> = {};
  const walk = (i: number, known: Known | undefined, trail: string): void => {
    const n = gltf.nodes[i];
    const { key, ...facts } = n.extras ?? {};
    const name = (key as string | undefined) ?? n.name;
    if (!known && (key || (bear && n.name === 'bear'))) {
      if (out[name!]) throw new Error(`two models are called ${name}`);
      known = out[name!] = { facts, parts: [], materials: [] };
    } else if (known && name) {
      trail += (trail && ' > ') + name;
      known.parts.push(trail + (Object.keys(facts).length ? ` ${JSON.stringify(facts)}` : ''));
    }
    if (known && n.mesh !== undefined) for (const p of gltf.meshes![n.mesh].primitives) {
      const m = p.material === undefined ? undefined : special(gltf.materials![p.material].name ?? '', bear);
      if (m && !known.materials.includes(m)) known.materials.push(m);
    }
    for (const c of n.children ?? []) walk(c, known, trail);
  };
  const inside = new Set(gltf.nodes.flatMap((n) => n.children ?? []));
  gltf.nodes.forEach((_, i) => inside.has(i) || walk(i, undefined, ''));
  for (const k of Object.values(out)) { k.parts.sort(); k.materials.sort(); }
  return out;
}

/** What must never be in a model file, whatever the saved list says. */
function forbidden(gltf: Gltf, file: string, bytes: number): string[] {
  const bad: string[] = [];
  if (bytes > MOST_BYTES) bad.push(`is ${(bytes / 1e6).toFixed(2)} MB (at most 8 MB)`);
  if (gltf.images?.length || gltf.textures?.length) bad.push('has image textures (they fail in the finished app)');
  if (gltf.animations?.length) bad.push('has animation clips');
  if (gltf.skins?.length && !isBear(file)) bad.push('has bones (only Bear may)');
  const packed = (gltf.extensionsUsed ?? []).filter((e) => /draco|meshopt|quantization|basisu|texture_(webp|avif)/i.test(e));
  if (packed.length) bad.push(`is compressed or has packed textures (${packed.join(', ')})`);
  if (gltf.buffers?.some((b) => b.uri)) bad.push('keeps some of its shapes in another file');
  return bad;
}

const files = (folder: string) => readdirSync(folder).filter((f) => /\.(glb|gltf)$/.test(f)).sort();

function check(folder: string, list: List): { wrong: string[]; fresh: string[] } {
  const wrong: string[] = [];
  const fresh: string[] = [];
  const there = files(folder);
  for (const f of Object.keys(list)) if (!there.includes(f)) wrong.push(`${f}: the whole file is missing`);
  for (const f of there) {
    try {
      const full = path.join(folder, f);
      const gltf = read(full);
      wrong.push(...forbidden(gltf, f, statSync(full).size).map((w) => `${f}: ${w}`));
      const now = describe(gltf, isBear(f));
      const saved = list[f] ?? {};
      for (const [key, was] of Object.entries(saved)) {
        const is = now[key];
        if (!is) { wrong.push(`${f}: ${key} is missing or renamed`); continue; }
        for (const fact of new Set([...Object.keys(was.facts), ...Object.keys(is.facts)])) {
          if (!isDeepStrictEqual(was.facts[fact], is.facts[fact])) wrong.push(`${f}: ${key}: the fact "${fact}" changed from ${JSON.stringify(was.facts[fact])} to ${JSON.stringify(is.facts[fact])}`);
        }
        for (const [what, a, b] of [['part', was.parts, is.parts], ['special material', was.materials, is.materials]] as const) {
          if (isDeepStrictEqual(a, b)) continue;
          const gone = a.filter((x) => !b.includes(x));
          const extra = b.filter((x) => !a.includes(x));
          wrong.push(`${f}: ${key}: ${what} names changed (gone: ${gone.join(', ') || 'none'}; new: ${extra.join(', ') || 'none'})`);
        }
      }
      fresh.push(...Object.keys(now).filter((k) => !saved[k]).map((k) => `${f}: ${k}`));
    } catch (e) {
      wrong.push(`${f}: can't be read (${(e as Error).message})`);
    }
  }
  return { wrong, fresh };
}

/** Breaks a copy in every way that matters, one at a time, and sees whether the check notices. The real models are only read. */
function prove(list: List): boolean {
  const copy = mkdtempSync(path.join(tmpdir(), 'check-art-'));
  const at = (f: string) => path.join(copy, f);
  const node = (g: Gltf, key: string) => g.nodes.find((n) => n.extras?.key === key || n.name === key)!;
  /** Writes the changed description back into the copy. */
  const change = (f: string, how: (g: Gltf) => void) => () => {
    const b = readFileSync(at(f));
    const gltf = read(at(f));
    how(gltf);
    let json = Buffer.from(JSON.stringify(gltf));
    json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, ' ')]);
    const head = Buffer.from(b.subarray(0, 20));
    const rest = b.subarray(20 + b.readUInt32LE(12));
    head.writeUInt32LE(20 + json.length + rest.length, 8);
    head.writeUInt32LE(json.length, 12);
    writeFileSync(at(f), Buffer.concat([head, json, rest]));
  };
  const material = (from: string, to: string) => (g: Gltf) => { g.materials!.find((m) => m.name === from)!.name = to; };
  /** What is broken, in which file, how, and what the check has to say about it. */
  const breaks: Array<[string, string, () => void, RegExp]> = [
    ['a model renamed', 'garage.glb', change('garage.glb', (g) => { node(g, 'garage.wheel').extras!.key = 'garage.tyre'; }), /garage\.wheel is missing or renamed/],
    ['a model taken out', 'garage.glb', change('garage.glb', (g) => { const i = g.nodes.indexOf(node(g, 'garage.wheel')); for (const n of g.nodes) n.children = n.children?.filter((c) => c !== i); g.nodes[i] = {}; }), /garage\.wheel is missing or renamed/],
    ['a whole file gone', 'pool.glb', () => rmSync(at('pool.glb')), /pool\.glb: the whole file is missing/],
    ['a photo fact changed', 'garage.glb', change('garage.glb', (g) => { (node(g, 'garage.bg-room').extras!.photo as { margin: number }).margin += 5; }), /garage\.bg-room: the fact "photo" changed/],
    ['the photo facts taken away', 'garage.glb', change('garage.glb', (g) => { delete node(g, 'garage.bg-room').extras!.photo; }), /garage\.bg-room: the fact "photo" changed/],
    ["Bear's head renamed", 'bear.glb', change('bear.glb', (g) => { node(g, 'head').name = 'top'; }), /bear: part names changed/],
    ["the mixer drum's part that turns", 'construction.glb', change('construction.glb', (g) => { delete g.nodes.find((n) => n.extras?.turns)!.extras!.turns; }), /part names changed/],
    ['"paint" renamed', 'firetruck.glb', change('firetruck.glb', material('paint', 'red')), /special material names changed \(gone: paint/],
    ['"no-shadow-hole" renamed', 'construction.glb', change('construction.glb', material('no-shadow-hole', 'no-shadow-pit')), /special material names changed \(gone: no-shadow-hole/],
    ["Bear's fur renamed", 'bear.glb', change('bear.glb', material('fur', 'coat')), /special material names changed \(gone: fur/],
    ['an image texture', 'garage.glb', change('garage.glb', (g) => { g.images = [{ uri: 'x.png' }]; g.textures = [{ source: 0 }]; }), /image textures/],
    ['Draco compression', 'garage.glb', change('garage.glb', (g) => { (g.extensionsUsed ??= []).push('KHR_draco_mesh_compression'); }), /compressed/],
    ['Meshopt compression', 'garage.glb', change('garage.glb', (g) => { (g.extensionsUsed ??= []).push('EXT_meshopt_compression'); }), /compressed/],
    ['KTX2 textures', 'garage.glb', change('garage.glb', (g) => { (g.extensionsUsed ??= []).push('KHR_texture_basisu'); }), /packed textures/],
    ['an animation clip', 'garage.glb', change('garage.glb', (g) => { g.animations = [{ channels: [], samplers: [] }]; }), /animation clips/],
    ['bones in a truck', 'firetruck.glb', change('firetruck.glb', (g) => { g.skins = [{ joints: [0] }]; }), /has bones/],
    ['a file over 8 MB', 'garage.glb', () => writeFileSync(at('garage.glb'), Buffer.concat([readFileSync(at('garage.glb')), Buffer.alloc(MOST_BYTES)])), /at most 8 MB/],
    ['a damaged file', 'garage.glb', () => writeFileSync(at('garage.glb'), 'oops'), /can't be read/],
  ];
  let good = true;
  const say = (ok: boolean, what: string, more: string) => { good &&= ok; console.log(`${ok ? 'caught ' : 'MISSED '} ${what}${more}`); };
  try {
    cpSync(MODELS, copy, { recursive: true });
    const clean = check(copy, list).wrong;
    good = !clean.length;
    console.log(good ? 'An untouched copy passes. Now one mistake at a time:\n' : `An untouched copy already fails:\n${clean.join('\n')}`);
    for (const [what, file, doIt, expected] of breaks) {
      doIt();
      const found = check(copy, list).wrong;
      const hit = found.find((w) => expected.test(w));
      say(!!hit, what, `  ->  ${hit ?? `it only said: ${found.join(' | ') || 'nothing'}`}`.slice(0, 190));
      cpSync(path.join(MODELS, file), at(file));
    }
    // Things that are allowed must pass.
    change('firetruck.glb', (g) => { const m = g.materials!.find((x) => x.name?.startsWith('#'))!; m.name = '#123456{}'; })();
    const allowed = check(copy, list).wrong;
    good &&= !allowed.length;
    console.log(`\n${allowed.length ? 'WRONGLY STOPPED' : 'passes '} an ordinary color change (allowed)`);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
  console.log(good ? `\nThe check works: all ${breaks.length} mistakes were caught.` : '\nTHE CHECK DOES NOT WORK PROPERLY.');
  return good;
}

const args = process.argv.slice(2);
const strange = args.filter((a) => !['--save', '--prove'].includes(a));
if (strange.length) {
  console.log(`I don't know "${strange.join(' ')}". Use --save, --prove or nothing.`);
  process.exit(1);
}
if (args.includes('--save')) {
  const bad = files(MODELS).flatMap((f) => forbidden(read(path.join(MODELS, f)), f, statSync(path.join(MODELS, f)).size).map((w) => `${f}: ${w}`));
  if (bad.length) {
    console.log(`Not saved. This is never allowed:\n${bad.join('\n')}`);
    process.exit(1);
  }
  const list: List = Object.fromEntries(files(MODELS).map((f) => [f, describe(read(path.join(MODELS, f)), isBear(f))]));
  // (One line per model, so a change is easy to see in git.)
  writeFileSync(LIST, `{\n${Object.entries(list).map(([f, m]) => ` ${JSON.stringify(f)}: {\n${Object.entries(m).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n }`).join(',\n')}\n}\n`);
  console.log(`Saved ${Object.values(list).reduce((n, m) => n + Object.keys(m).length, 0)} models from ${Object.keys(list).length} files in ${LIST}`);
  process.exit(0);
}
if (!existsSync(LIST)) {
  console.log(`${LIST} is missing: get it back from git.`);
  process.exit(1);
}
const list = JSON.parse(readFileSync(LIST, 'utf8')) as List;
if (args.includes('--prove')) process.exit(prove(list) ? 0 : 1);
const { wrong, fresh } = check(MODELS, list);
if (fresh.length) console.log(`New, not in the saved list yet (fine if you meant it):\n${fresh.join('\n')}\n`);
if (wrong.length) console.log(`${wrong.length} ${wrong.length === 1 ? 'problem' : 'problems'}:\n${wrong.join('\n')}`);
else console.log(`All good: ${Object.values(list).reduce((n, m) => n + Object.keys(m).length, 0)} models in ${Object.keys(list).length} files match the saved list.`);
process.exit(wrong.length ? 1 : 0);
