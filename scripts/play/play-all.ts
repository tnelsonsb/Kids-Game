/**
 * PLAYS EVERY GAME OF EVERY WORLD WITHOUT INTERNET, like a small child: lots of random taps and slides,
 * now and then doing what the pointing hand shows, until the sticker comes. Run `npm run build` first.
 *
 *   npm run play-all                 all worlds (three browsers at a time)
 *   npm run play-all -- city farm    only these worlds
 *
 * How the "airplane mode" works: the built website is opened once, so the browser saves it for offline use;
 * then the server is switched off for good, the game is opened again, and everything is played from what was saved.
 */
import { readdirSync } from 'node:fs';
import { preview } from 'vite';
import { Browser } from './browser.ts';

// (hero/zip = the menu of Zip, inside the Whoosh Squad's.)
const WORLDS = ['kitchen', 'garage', 'construction', 'farm', 'studio', 'city', 'winter', 'hero/zip', 'hero/scoot', 'hero/kite', 'hero/tug'];
const only = process.argv.slice(2);
const worlds = WORLDS.filter((w) => !only.length || only.some((o) => w.split('/').includes(o)));
/** How long one game may take (real seconds). */
const LONGEST = 100;
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).length;
const server = await preview({ preview: { port: 4179, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' });
const url = server.resolvedUrls!.local[0] ?? 'http://127.0.0.1:4179/';
const players = await Promise.all(Array.from({ length: Math.min(3, worlds.length) }, () => new Browser().start(1024, 768)));

// 1. Everybody opens the game, and it is saved for offline use.
await Promise.all(players.map(async (b) => {
  await b.game(url);
  for (let i = 0; i < 300; i++) {
    if (await b.run<boolean>(`return !!(await navigator.serviceWorker.getRegistration())?.active`)) return;
    await wait(500);
  }
  throw new Error('the game was never saved for offline use');
}));
const kept = await players[0].run<number>(`let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n`);
console.log(`saved for offline use: ${kept} files (the website has ${files})`);

// 2. The server goes away.
(server.httpServer as import('node:http').Server).closeAllConnections();
await new Promise((ok) => server.httpServer.close(ok));
if (await fetch(url).then(() => true, () => false)) throw new Error('the server is still there');
console.log('server off: playing from the saved files only\n');

// 3. Play.
interface Result { game: string; world: string; ok: boolean; seconds: number; note: string }
const results: Result[] = [];
const PLAY = (s: number) => `
  const s = now(), end = performance.now() + ${s * 1000}, R = (a, b) => a + Math.random() * (b - a);
  if (!s.__shown) { s.__shown = {}; for (const k of ['showTap', 'showDrag']) { const f = s.hand[k].bind(s.hand); s.hand[k] = (...a) => { s.__shown.do = [k, a.slice(0, 2)]; return f(...a); }; } }
  while (performance.now() < end) {
    // (Finished = a new sticker in the book. A tap may already have pressed one of the finale's buttons.)
    if (app.save.progress.stickers.length > window.HAD) return 'done';
    if (now() !== s) return 'left for ' + now()?.scene.key;
    for (let i = 0; i < 14 && now() === s && app.save.progress.stickers.length === window.HAD; i++) { Math.random() < 0.5 ? tap(R(40, 1560), R(210, 1180)) : drag(R(40, 1560), R(260, 1180), R(40, 1560), R(260, 1180), 5); adv(R(0, 300)); }
    if (Math.random() < 0.35) { ev('mousedown', 800, 700); adv(1500); ev('mouseup', 800, 700); }
    const check = pictures(s, 'ui.done-button')[0];
    if (check) { const m = check.getWorldTransformMatrix(); tap(m.tx, m.ty); adv(600); }
    // Hands off for a moment: what does the pointing hand say?
    s.__shown.do = undefined;
    for (let i = 0; i < 80 && !s.__shown.do; i++) adv(500); // (puzzles give 12 s to think, and the hand is their third hint)
    const d = s.__shown.do;
    if (d) { const [k, a] = d; const x = a[0]?.x ?? a[0], y = a[0]?.y ?? a[1];
      if (k === 'showTap') { ev('mousedown', x, y); adv(1300); ev('mouseup', x, y); adv(300); tap(x, y); }
      else for (let i = 0; i < 3; i++) { drag(x, y, a[1].x, a[1].y, 14); adv(250); } }
    await new Promise((r) => setTimeout(r, 5));
  }
  return '';`;

const todo = [...worlds];
await Promise.all(players.map(async (b) => {
  for (let path = todo.shift(); path; path = todo.shift()) {
    const [outer, inner] = path.split('/');
    const world = inner ?? outer;
    await b.game(url);
    if (!(await b.run(`return open('Home', 'ui.world-${outer}', 'Hub')`))) throw new Error(`${outer}: its menu never opened`);
    if (inner && !(await b.run(`return openInner('${inner}')`))) throw new Error(`${path}: its menu never opened`);
    const tiles = await b.run<string[]>(`await until(() => S('Hub').children.list.some((o) => o.texture?.key.startsWith('ui.tile-'))); return S('Hub').children.list.map((o) => o.texture?.key).filter((k) => k?.startsWith('ui.tile-')).slice(0, -S('Hub').children.list.filter((o) => o.texture?.key === 'ui.cone').length || undefined)`); // (the ones with a cone aren't built yet)
    for (const tile of tiles) {
      const from = Date.now();
      const errors = b.errors.length;
      let note = '';
      try {
        if (!(await b.run(`window.HAD = app.save.progress.stickers.length; return open('Hub', '${tile}')`))) note = 'never opened';
        while (!note && Date.now() - from < LONGEST * 1000) note = await b.run<string>(PLAY(8));
        // The sticker's screen has a house: back to the menu, like a child would.
        const back = note === 'done' ? `adv(1500); await until(() => { if (!now()) return false; /* (the menu's tiles are loading) */ const h = pictures(now(), 'ui.home-button').sort((a, b) => b.displayWidth - a.displayWidth)[0]; if (h && now().scene.key !== 'Hub') { const m = h.getWorldTransformMatrix(); tap(m.tx, m.ty); } adv(300); return act('Hub'); }, 9000);` : '';
        await b.run(`${back} if (!act('Hub')) { now().goToWorld('${world}'); await until(() => act('Hub')); }`);
      } catch (e) {
        note = `broke: ${(e as Error).message.split('\n')[0]}`;
      }
      const wrong = b.errors.slice(errors);
      const r = { game: tile.replace('ui.tile-', ''), world, ok: note === 'done' && !wrong.length, seconds: Math.round((Date.now() - from) / 1000), note: [note || 'no sticker in time', ...new Set(wrong)].join(' | ') };
      results.push(r);
      console.log(`${r.ok ? 'ok  ' : 'LOOK'} ${world} / ${r.game} (${r.seconds} s) ${r.ok ? '' : r.note.slice(0, 400)}`);
    }
  }
}));
await Promise.all(players.map((b) => b.stop()));
const good = results.filter((r) => r.ok).length;
console.log(`\n${good} of ${results.length} games played to the sticker, offline, without an error`);
process.exit(good === results.length ? 0 : 1);
