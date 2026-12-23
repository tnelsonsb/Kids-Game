/**
 * TAKES APP STORE PICTURES of the home screen and Bear City, in Apple's sizes for iPad and iPhone, into
 * art/store/. Run `npm run build` first, then `npm run store-shots`. (The other pictures there were taken by
 * hand while playing; add a shot below to make one of those here too.)
 */
import { writeFileSync } from 'node:fs';
import { preview } from 'vite';
import { Browser } from './browser.ts';

const SCREENS = { ipad: [1376, 1032, 2], iphone: [956, 440, 3] } as const;

/** Into a game, straight to its step `n` (0 = the first). */
const play = (world: string, tile: string, n: number) => `
  await open('Home', 'ui.world-${world}', 'Hub'); await open('Hub', 'ui.tile-${tile}'); adv(6000); // (everybody has arrived)
  const s = now(); for (let i = 0; i < ${n}; i++) s.tracker.markDone(i);
  s.current?.destroy(); s.runStep(${n});`;

const SHOTS: Record<string, string> = {
  '1-home': `adv(4200);`,
  // Over the bridge, everybody on board.
  '5-train': `${play('city', 'train-yard', 2)} adv(2600); ev('mousedown', 1100, 700); for (let i = 0; i < 400 && s.current.city.rails.distance < 2500; i++) adv(150);`,
  '8-airplane': `${play('city', 'airport', 3)} adv(2600); ev('mousedown', 1000, 520); adv(3300);`,
};

const server = await preview({ preview: { port: 4180, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' });
await Promise.all(Object.entries(SCREENS).map(async ([screen, [w, h, sharp]]) => {
  const b = await new Browser().start(w, h, sharp);
  for (const [name, code] of Object.entries(SHOTS)) {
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
