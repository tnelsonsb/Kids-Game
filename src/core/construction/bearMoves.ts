import Phaser from 'phaser';
import { app } from '../../app/context';
import { setBaseScale } from '../art';
import { squash } from '../fx/juice';
import { puff } from '../fx/particles';
import type { PuppetBear } from '../ui/PuppetBear';

type P = { x: number; y: number };
/** How far Bear gets with each hop. */
const HOP = 110;

/**
 * BEAR GETTING ABOUT on the building lot (out of the vehicles): a big jump down from
 * a cab, and little hops along the ground. Shared by the move-in and the playground.
 */

/**
 * A jump along an arc, growing or shrinking to `scale`, landing with a puff of dust
 * (`land` changes that: a splash of water, say; `height` = how high the arc goes).
 */
export function jumpBear(
  scene: Phaser.Scene,
  bear: PuppetBear,
  from: P,
  to: P,
  ms: number,
  scale: number,
  done: () => void,
  land: { dust?: number; sfx?: string; height?: number } = {},
): void {
  const c = bear.container;
  const s0 = c.scaleX;
  const t = { v: 0 };
  const height = land.height ?? Math.max(120, (from.y - to.y) * -0.3 + 160);
  scene.tweens.add({
    targets: t,
    v: 1,
    duration: ms,
    ease: 'Sine.easeInOut',
    onUpdate: () => {
      c.setPosition(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - Math.sin(t.v * Math.PI) * height);
      c.setScale(Phaser.Math.Linear(s0, scale, t.v));
    },
    onComplete: () => {
      setBaseScale(c, scale);
      squash(scene, c, 0.15);
      puff(scene, to.x, to.y + 60 * scale, land.dust ?? 0xd9c6a8, 6);
      app.audio.playSfx(land.sfx ?? 'thud', { volume: 0.6 });
      done();
    },
  });
}

/** Little hops along the ground to a spot. */
export function hopBear(scene: Phaser.Scene, bear: PuppetBear, to: P, done: () => void): void {
  const c = bear.container;
  const from = { x: c.x, y: c.y };
  const n = Math.max(1, Math.ceil(Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y) / HOP));
  let i = 0;
  const hop = () => {
    const a = { x: Phaser.Math.Linear(from.x, to.x, i / n), y: Phaser.Math.Linear(from.y, to.y, i / n) };
    const b = { x: Phaser.Math.Linear(from.x, to.x, (i + 1) / n), y: Phaser.Math.Linear(from.y, to.y, (i + 1) / n) };
    const t = { v: 0 };
    app.audio.playSfx('tick', { pitch: 1 + (i % 2) * 0.2 });
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: 260,
      onUpdate: () => c.setPosition(Phaser.Math.Linear(a.x, b.x, t.v), Phaser.Math.Linear(a.y, b.y, t.v) - Math.sin(t.v * Math.PI) * 40),
      onComplete: () => {
        if (++i < n) hop();
        else done();
      },
    });
  };
  hop();
}
