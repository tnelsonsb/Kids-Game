/**
 * TAKES APP STORE PICTURES of the home screen, Bear City and the Whoosh Squad, in Apple's sizes for iPad and iPhone, into
 * art/store/. Run `npm run build` first, then `npm run store-shots` (`-- 2-swing` = only that one). (The other pictures there were taken by
 * hand while playing; add a shot below to make one of those here too.)
 */
import { writeFileSync } from 'node:fs';
import { preview } from 'vite';
import { Browser } from './browser.ts';

const SCREENS = { ipad: [1376, 1032, 2], iphone: [956, 440, 3] } as const;

/** Into a game, straight to its step `n` (0 = the first). */
const play = (world: string, tile: string, n: number, inner = '') => `
  await open('Home', 'ui.world-${world}', 'Hub'); ${inner && `await openInner('${inner}');`} await open('Hub', 'ui.tile-${tile}'); adv(6000); // (everybody has arrived)
  const s = now(); for (let i = 0; i < ${n}; i++) s.tracker.markDone(i);
  s.current?.destroy(); s.runStep(${n});`;

/** The same for a hero's game: the hero skipped dressing up, so everything goes on at once. */
const hero = (who: string, tile: string, n: number) => `${play('hero', tile, n, who)}
  const place = s.roofs ?? s.lane ?? s.sky ?? s.ground; for (const t of s.recipe.steps[0].things) place.hero.wear(t.gear, true);`;

const SHOTS: Record<string, string> = {
  '1-home': `adv(4200);`,
  // Zip swings through the stars.
  '2-swing': `${hero('zip', 'rooftop-swing', 2)} adv(2600); tap(800, 700); adv(450);`,
  // Over the bridge, everybody on board.
  '5-train': `${play('city', 'train-yard', 2)} adv(2600); ev('mousedown', 1100, 700); for (let i = 0; i < 400 && s.current.city.rails.distance < 2500; i++) adv(150);`,
  // Tug holds the bridge for the ducks.
  '8-super-strong': `${hero('tug', 'super-strong', 4)} adv(3500); const b = pictures(s, 'sky.button')[0].getWorldTransformMatrix(); ev('mousedown', b.tx, b.ty); adv(5000);`,
};

const only = process.argv.slice(2);
const server = await preview({ preview: { port: 4180, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' });
await Promise.all(Object.entries(SCREENS).map(async ([screen, [w, h, sharp]]) => {
  const b = await new Browser().start(w, h, sharp);
  for (const [name, code] of Object.entries(SHOTS).filter(([n]) => !only.length || only.includes(n))) {
    await b.game('http://127.0.0.1:4180/', true);
    await b.run(code);
    writeFileSync(`art/store/${screen}/${name}.jpg`, await b.photo());
    console.log(`${screen} ${name}`);
  }
  if (b.errors.length) console.log(b.errors);
  await b.stop();
}));
await server.close();
process.exit(0);
