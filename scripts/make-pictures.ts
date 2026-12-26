/**
 * MAKES THE FINISHED 3D PICTURES for everything that never turns: stickers, step icons, buttons,
 * the menu tiles and the menu backdrops -> src/assets/pictures3d/<group>/<name>.webp. The game uses them
 * instead of the flat drawings when it runs in 3D (manifests/images.ts). They cost nothing extra
 * during play: to the iPad they are ordinary pictures.
 *
 *   npm run make-pictures                    all of them (about two minutes)
 *   npm run make-pictures -- pizza ui.tile-  only keys that contain one of these words
 *
 * How: a small local web page (scripts/pictures/) does the drawing in an invisible Edge or Chrome,
 * with the same light as the game. relief.ts = clay from a flat drawing; scenes.ts = little scenes
 * made of the game's 3D models. Run it again after changing a drawing, a model or the light.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer } from 'vite';
import { SCENES } from './pictures/list.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src/assets/pictures3d');
const FLAT = path.join(ROOT, 'art/flat');
const only = process.argv.slice(2);
/** How many browsers work at the same time. */
const HELPERS = only.length ? 2 : 4;
/** Sharper than the stage (the iPad 8 shows 1.35 dots per stage px). */
const SCALE = 1.4;

/** Pictures made as clay from their flat drawing. */
const RELIEF = /^[\w-]+\.(sticker|step)-|^studio\.(beret|paint|stamp-|tool-)|^magic\.(bud|car|cloud|flower-)|^scratch\.(balloon|bird|crab|fish-|planet|rocket|star|sun)|^ui\.(again-button|arrow|book|cone|done-button|hand-pointer|home-button|parent-button|star|sticker-book)$/;

/** Small changes to a drawing before it turns into clay. */
function tidy(key: string, svg: string): string {
  // The blob of paint: plain white all over, so its color comes out bright (its shine is real now).
  if (key === 'studio.paint') return svg.replace('#d6d6d6', '#ffffff').replace(/<(ellipse|circle)[^>]*>/g, '');
  // Lines that look the same and start at the same point (the sun's rays) are one piece, not a heap.
  return svg.replace(/(?:<path d="(M ?[\d.]+[ ,][\d.]+) [^"]*"( (?!fill="#)[^>]*)\/>)(?:<path d="\1 [^"]*"\2\/>)+/g, (all, _start, look) => `<path d="${[...all.matchAll(/ d="([^"]*)"/g)].map((m) => m[1]).join(' ')}"${look}/>`);
}

interface Job { key: string; kind: 'relief' | 'scene'; svg?: string; scale: number }
const jobs: Job[] = [];
for (const group of readdirSync(FLAT)) {
  for (const file of readdirSync(path.join(FLAT, group))) {
    const key = `${group}.${file.replace(/\.svg$/, '')}`;
    if (group === 'test' || !file.endsWith('.svg')) continue;
    if (RELIEF.test(key)) jobs.push({ key, kind: 'relief', svg: tidy(key, readFileSync(path.join(FLAT, group, file), 'utf8')), scale: key === 'ui.book' ? 1 : SCALE });
  }
}
for (const [key, scale] of Object.entries(SCENES)) jobs.push({ key, kind: 'scene', scale: scale ?? SCALE });
// (Drawings of the coming superhero world, Docs/HERO_PLAN.md: only when asked for by name, saved in art/hero/.)
if (only.some((o) => o.startsWith('hero.'))) for (const k of ['lineup', 'zip-options', 'zip-swings', 'scoot-skates', 'kite-flies', 'tug-lifts']) jobs.push({ key: `hero.${k}`, kind: 'scene', scale: 1 });
const todo = jobs.filter((j) => !only.length || only.some((o) => j.key.includes(o)));

const browser = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
if (!browser) throw new Error('Edge or Chrome is needed to make the pictures');

let saved = 0;
let done = 0;
let failed = false;
let finished: () => void;
const allDone = new Promise<void>((ok) => (finished = ok));
const server = await createServer({
  root: ROOT,
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  cacheDir: path.join(tmpdir(), 'kids-kitchen-pictures'),
  server: { port: 5199, host: '127.0.0.1', hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: ['three', 'three/examples/jsm/loaders/GLTFLoader.js', 'three/examples/jsm/utils/SkeletonUtils.js'] },
  plugins: [{
    name: 'pictures',
    configureServer(s) {
      s.middlewares.use((req, res, next) => {
        const url = new URL(req.url!, 'http://x');
        if (!url.pathname.startsWith('/__')) return next();
        const parts: Buffer[] = [];
        req.on('data', (d: Buffer) => parts.push(d));
        req.on('end', () => {
          const body = Buffer.concat(parts);
          if (url.pathname === '/__page') {
            // (Our own bare page: Vite's would start itself over and over without its live connection.)
            res.setHeader('content-type', 'text/html');
            res.end('<!doctype html><meta charset="utf-8"><title>Pictures</title><script type="module" src="/scripts/pictures/main.ts"></script>');
            return;
          }
          if (url.pathname === '/__jobs') {
            const n = Number(url.searchParams.get('n'));
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify(todo.filter((_, i) => i % HELPERS === n)));
            return;
          }
          if (url.pathname === '/__save') {
            const [group, name] = url.searchParams.get('key')!.split('.');
            // (The app icon isn't part of the game: npm run icons takes it from art/icon/.)
            const file = group === 'icon' || group === 'hero' ? path.join(ROOT, 'art', group, `${name}.png`) : path.join(OUT, group, `${name}.webp`);
            mkdirSync(path.dirname(file), { recursive: true });
            writeFileSync(file, body);
            saved++;
          } else if (url.pathname === '/__say') {
            failed = true;
            console.log(body.toString());
          } else if (url.pathname === '/__done' && ++done === HELPERS) finished();
          res.end('ok');
        });
      });
    },
  }],
});
await server.listen();
const homes = Array.from({ length: HELPERS }, () => mkdtempSync(path.join(tmpdir(), 'pictures-')));
const kids = homes.map((home, n) => spawn(browser, ['--headless=new', '--no-first-run', '--ignore-gpu-blocklist', '--remote-debugging-port=0', `--user-data-dir=${home}`, `http://127.0.0.1:5199/__page?n=${n}`], { stdio: 'ignore' }));
const late = setTimeout(() => { console.log('Took too long, stopping.'); failed = true; finished(); }, 540_000);
await allDone;
clearTimeout(late);
kids.forEach((k) => k.kill());
await server.close();
await new Promise((ok) => setTimeout(ok, 800));
for (const home of homes) try { rmSync(home, { recursive: true, force: true }); } catch { /* the browser is still letting go of it */ }
console.log(`${saved} of ${todo.length} pictures made`);
process.exit(failed || saved < todo.length ? 1 : 0);
