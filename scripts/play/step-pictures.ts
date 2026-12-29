/**
 * TAKES A PICTURE OF EVERY STEP OF EVERY GAME (1600 x 1200), to compare the graphics before and after a change, and writes down how
 * much memory the photos of the 3D models take per game. Run `npm run build` first: it plays the built website.
 *
 *   npm run step-pictures -- --to art/after                      all games, three browsers at a time (a few minutes)
 *   npm run step-pictures -- --to art/after garage zip-line      only these worlds or games
 *
 * It plays like play-all.ts (random taps, and what the pointing hand shows), but the "random" is the same every time, and each
 * picture is taken 3.5 seconds after its step begins, so two rounds look nearly alike. (Not exactly: blinks and clouds differ.)
 * art/before/ = how the game looked before the graphics work. It is not
 * overwritten (unless with --overwrite). Nothing in art/ is part of the app.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { preview } from 'vite';
import { Browser } from './browser.ts';

const WORLDS = ['kitchen', 'garage', 'construction', 'farm', 'studio', 'city', 'winter', 'hero/zip', 'hero/scoot', 'hero/kite', 'hero/tug'];
/** How long one game may take (real seconds). */
const LONGEST = 150;

const args = process.argv.slice(2);
const again = args.indexOf('--overwrite');
if (again >= 0) args.splice(again, 1);
const at = args.indexOf('--to');
const folder = at >= 0 ? args.splice(at, 2)[1] : undefined;
if (!folder) {
  console.log('Say where to: npm run step-pictures -- --to art/after');
  process.exit(1);
}
if (again < 0 && path.resolve(folder) === path.resolve('art/before') && existsSync(path.join(folder, 'README.md'))) {
  console.log('art/before shows the game before the graphics work: it stays as it is. Use another folder, such as art/after.');
  process.exit(1);
}

/** Before the game starts: the same dice every time, count what is copied from the screen (= photos of models), and
 *  don't save the whole game for offline use (200 MB per browser, which made everything crawl). */
const EARLY = `(() => {
  let a = 1; window.DICE = (n) => { a = n >>> 0; };
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  ServiceWorkerContainer.prototype.register = () => new Promise(() => {});
  window.PHOTOS = 0;
  const P = WebGL2RenderingContext.prototype;
  for (const [name, w] of [['copyTexSubImage2D', 6], ['copyTexImage2D', 5]]) { const f = P[name]; P[name] = function (...x) { window.PHOTOS += x[w] * x[w + 1] * 4; return f.apply(this, x); }; }
})()`;

/** Plays on until the next step begins ('step'), or the sticker comes ('done'). */
const PLAY = (seconds: number) => `
  const s = now(), end = performance.now() + ${seconds * 1000}, R = (a, b) => a + Math.random() * (b - a), from = window.AT;
  if (!s.__shown) { s.__shown = {}; for (const k of ['showTap', 'showDrag']) { const f = s.hand[k].bind(s.hand); s.hand[k] = (...a) => { s.__shown.do = [k, a.slice(0, 2)]; return f(...a); }; } }
  const news = () => app.save.progress.stickers.length > window.HAD ? 'done' : now() !== s ? 'left for ' + now()?.scene.key : s.index !== from ? 'step' : '';
  while (performance.now() < end) {
    for (let i = 0; i < 10 && !news(); i++) { Math.random() < 0.5 ? tap(R(40, 1560), R(210, 1180)) : drag(R(40, 1560), R(260, 1180), R(40, 1560), R(260, 1180), 5); adv(R(0, 300)); }
    if (!news() && Math.random() < 0.35) { ev('mousedown', 800, 700); adv(1500); ev('mouseup', 800, 700); }
    const check = !news() && pictures(s, 'ui.done-button')[0];
    if (check) { const m = check.getWorldTransformMatrix(); tap(m.tx, m.ty); adv(600); }
    s.__shown.do = undefined;
    for (let i = 0; i < 80 && !s.__shown.do && !news(); i++) adv(500);
    const d = !news() && s.__shown.do;
    if (d) { const [k, a] = d; const x = a[0]?.x ?? a[0], y = a[0]?.y ?? a[1];
      if (k === 'showTap') { ev('mousedown', x, y); adv(1300); ev('mouseup', x, y); adv(300); if (!news()) tap(x, y); }
      else for (let i = 0; i < 3 && !news(); i++) { drag(x, y, a[1].x, a[1].y, 14); adv(250); } }
    if (news()) return news();
    await new Promise((r) => setTimeout(r, 5));
  }
  return '';`;

interface Numbers { world: string; steps: number; photosMB: number; all3dMB: number }
const listFile = path.join(folder, 'memory.json');
const numbers: Record<string, Numbers> = existsSync(listFile) ? JSON.parse(readFileSync(listFile, 'utf8')) : {};

const server = await preview({ preview: { port: 4181, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' });
const url = 'http://127.0.0.1:4181/';
const open = async (b: Browser, world: string) => {
  const [outer, inner] = world.split('/');
  await b.game(url, true);
  if (!(await b.run(`return open('Home', 'ui.world-${outer}', 'Hub')`))) throw new Error(`${world}: its menu never opened`);
  if (inner && !(await b.run(`return openInner('${inner}')`))) throw new Error(`${world}: its menu never opened`);
};
const players = await Promise.all(Array.from({ length: 3 }, async () => {
  const b = await new Browser().start(1600, 1200);
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: EARLY });
  return b;
}));

// Which games are there? (Read from the menus, so a new game comes along by itself.)
const todo: Array<{ world: string; game: string }> = [];
const menus = [...WORLDS];
await Promise.all(players.map(async (b) => {
  for (let world = menus.shift(); world; world = menus.shift()) {
    await open(b, world);
    const games = await b.run<string[]>(`await until(() => S('Hub').children.list.some((o) => o.texture?.key.startsWith('ui.tile-'))); return S('Hub').children.list.map((o) => o.texture?.key).filter((k) => k?.startsWith('ui.tile-')).map((k) => k.slice(8))`);
    todo.push(...games.filter((g) => !args.length || args.includes(g) || world!.split('/').some((w) => args.includes(w))).map((game) => ({ world: world!, game })));
  }
}));
todo.sort((a, b) => WORLDS.indexOf(a.world) - WORLDS.indexOf(b.world));
console.log(`${todo.length} games`);

const failed: string[] = [];
await Promise.all(players.map(async (b) => {
  for (let job = todo.shift(); job; job = todo.shift()) {
    const { world, game } = job;
    const began = Date.now();
    const errors = b.errors.length;
    try {
      // (A fresh page per game: only its own photos are counted.)
      await open(b, world);
      await b.run(`window.PHOTOS = 0; DICE(1);`);
      if (!(await b.run(`return open('Hub', 'ui.tile-${game}')`))) throw new Error('never opened');
      const photos = await b.run<number>(`window.HAD = app.save.progress.stickers.length; await until(() => now()?.current && now().index === 0); return window.PHOTOS`);
      const icons = await b.run<string[]>(`return now().steps().map((s) => s.icon)`);
      const dir = path.join(folder, world, game);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      const shot = async (name: string) => {
        const { data } = await b.send('Page.captureScreenshot', { format: 'webp', quality: 72 });
        writeFileSync(path.join(dir, `${name}.webp`), Buffer.from(data as string, 'base64'));
      };
      let most = 0;
      for (let i = 0; ;) {
        await b.run(`DICE(${i + 2}); window.AT = ${i}; adv(3500)`);
        await shot(`${i + 1}-${icons[i].replace(/^.*?\.(step-)?/, '')}`);
        let news = '';
        while (!news && Date.now() - began < LONGEST * 1000) news = await b.run<string>(PLAY(8));
        // (The ?debug box refreshes twice a second in real time.)
        most = Math.max(most, await b.run<number>(`await new Promise((r) => setTimeout(r, 600)); return Number(/3d pictures: ([\\d.]+)/.exec(document.body.textContent)?.[1] ?? 0)`));
        if (news === 'done') break;
        const next = news === 'step' ? await b.run<number>(`return now().index`) : -1;
        if (next !== i + 1) throw new Error(`step ${i + 1} (${icons[i]}): ${news === 'step' ? `jumped to step ${next + 1}` : news || 'never finished in time'}`);
        i = next;
      }
      await b.run(`adv(2500)`);
      await shot(`${icons.length + 1}-sticker`);
      if (b.errors.length > errors) throw new Error(b.errors.slice(errors).join(' | '));
      numbers[game] = { world, steps: icons.length, photosMB: Math.round(photos / 1e5) / 10, all3dMB: most };
      console.log(`ok   ${world} / ${game}: ${icons.length} steps, ${numbers[game].photosMB} MB of photos (${Math.round((Date.now() - began) / 1000)} s)`);
    } catch (e) {
      failed.push(`${world} / ${game}`);
      console.log(`LOOK ${world} / ${game}: ${(e as Error).message.split('\n')[0]}`);
    }
  }
}));
await Promise.all(players.map((b) => b.stop()));
await server.close();

const order = Object.entries(numbers).sort(([a, x], [b, y]) => WORLDS.indexOf(x.world) - WORLDS.indexOf(y.world) || a.localeCompare(b));
mkdirSync(folder, { recursive: true });
writeFileSync(listFile, `${JSON.stringify(Object.fromEntries(order), null, 1)}\n`);
writeFileSync(path.join(folder, 'README.md'), `# Pictures of every step, and photo memory per game

Made by \`npm run step-pictures\` (scripts/play/step-pictures.ts). One picture per step, 3.5 seconds after it begins, and one with the sticker.

- **Photos** = the pictures taken of the 3D models while the game loads (what AGENTS.md limits to 60 MB).
- **All 3D pictures** = the most seen at the end of a step: the photos plus the flat pictures the 3D layer had copied by then ("3d pictures" in the \`?debug\` box).

| World | Game | Steps | Photos (MB) | All 3D pictures (MB) |
|---|---|---:|---:|---:|
${order.map(([g, n]) => `| ${n.world} | ${g} | ${n.steps} | ${n.photosMB.toFixed(1)} | ${n.all3dMB.toFixed(1)} |`).join('\n')}
`);
console.log(failed.length ? `\nNot finished: ${failed.join(', ')}` : '\nAll done');
process.exit(failed.length ? 1 : 0);
