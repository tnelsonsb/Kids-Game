/**
 * MAKES scripts/pictures/hero.glb: the Whoosh Squad (Zip, Scoot, Kite, Tug) and a Giggle Gang mole. Drawings
 * to look at (Docs/HERO_PLAN.md), so that file stays out of src/. squad.glb there = the hub's rooftops (only its
 * finished picture is in the game). And for the game: src/assets/models/hero-<name>.glb (each hero whose game is built), swing.glb (Zip's rooftop swing)
 * zipline.glb (Zip's zip line), delivery.glb (his special delivery), wash.glb (his window wash), skatepark.glb and hideseek.glb (Scoot's), starry.glb, painter.glb and birds.glb (Kite's), stack.glb, moving.glb and rope.glb (Tug's)
 * gang.glb (Scoot and the Giggle Gang)
 * sky.glb (Kite's sky rescue) and strong.glb (Tug's super strong day).
 * `node scripts/make-hero-models.ts sky` = only sky.glb (quicker while trying things out).
 *   node scripts/make-hero-models.ts && npm run make-pictures -- hero.      -> art/hero/*.png
 */
import type { Group } from 'three';
import { giggle } from './models/giggle.ts';
import { forGame, heroes } from './models/heroes.ts';
import { gang } from './models/gang.ts';
import { sky } from './models/skyrescue.ts';
import { strong } from './models/strong.ts';
import { zipline } from './models/zipline.ts';
import { delivery } from './models/delivery.ts';
import { wash } from './models/wash.ts';
import { skatepark } from './models/skatepark.ts';
import { hideseek } from './models/hideseek.ts';
import { starry } from './models/starry.ts';
import { painter } from './models/painter.ts';
import { birds } from './models/birds.ts';
import { stack } from './models/stack.ts';
import { moving } from './models/moving.ts';
import { rope } from './models/rope.ts';
import { squad, swing } from './models/swing.ts';
import { save } from './models/tools.ts';

const only = process.argv.slice(2);
const make = async (name: string, models: () => Group[], folder?: string) => { if (!only.length || only.includes(name)) await save(name, models(), folder); };
const all = !only.length || only.includes('hero') ? [...heroes(), ...giggle()] : [];
const heavy = (g: Group) => { let n = 0; g.traverse((o) => { const m = o as unknown as { geometry?: { index: { count: number } } }; if (m.geometry) n += m.geometry.index.count / 3; }); return n; };
if (all.length) for (const who of ['zip', 'scoot', 'kite', 'tug', 'mole']) {
  const mine = all.filter((g) => g.name.startsWith(`hero.${who}-`) && !g.name.endsWith('-fly') && !g.name.startsWith('hero.zip-a'));
  // (Arms, legs and wings are there twice.)
  console.log(who, Math.round(mine.reduce((n, g) => n + heavy(g) * (/arm|thigh|shin|wing|eye/.test(g.name) ? 2 : 1), 0)), 'triangles');
}
if (all.length) await save('hero', all, 'scripts/pictures');
for (const name of ['zip', 'scoot', 'kite', 'tug'] as const) await make(`hero-${name}`, () => forGame(name));
await make('squad', squad, 'scripts/pictures');
await make('swing', swing);
await make('zipline', zipline);
await make('delivery', delivery);
await make('wash', wash);
await make('skatepark', skatepark);
await make('hideseek', hideseek);
await make('starry', starry);
await make('painter', painter);
await make('birds', birds);
await make('stack', stack);
await make('moving', moving);
await make('rope', rope);
await make('gang', gang);
await make('sky', sky);
await make('strong', strong);
