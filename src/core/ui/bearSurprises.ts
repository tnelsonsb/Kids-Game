import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { bob, popIn } from '../fx/juice';
import { confettiBurst, sparkleBurst } from '../fx/particles';
import type { PuppetBear } from './PuppetBear';

/**
 * BEAR'S SURPRISES: after Bear eats, sometimes (about every other time) something
 * funny happens, so no two meals feel the same. Each surprise is a little show of
 * about 2-3 seconds, then `done` is called. The same surprise never comes twice in a
 * row, and the party hat, once on, stays on.
 *
 * Shared by every food (BearTable.celebrate). Props: chars.party-hat, chars.bubble,
 * chars.note, chars.butterfly, chars.balloon (scripts/make-surprise-art.py).
 * Words: "bear.surprise.*" in manifests/voiceLines.ts.
 */

/** How often a surprise happens after Bear eats (0-1). */
const CHANCE = 0.5;

type Surprise = (scene: Phaser.Scene, bear: PuppetBear, done: () => void) => void;

const SURPRISES: Record<string, Surprise> = { hat, hiccups, dance, butterfly, balloon };
let last = '';
const wearingHat = new WeakSet<PuppetBear>();

/** Maybe a surprise; `done` is called right away if not, or when the surprise is over. */
export function maybeSurprise(scene: Phaser.Scene, bear: PuppetBear, done: () => void): void {
  if (Math.random() > CHANCE) {
    done();
    return;
  }
  const choices = Object.keys(SURPRISES).filter((k) => k !== last && !(k === 'hat' && wearingHat.has(bear)));
  const pick = Phaser.Utils.Array.GetRandom(choices);
  last = pick;
  SURPRISES[pick](scene, bear, done);
}

/** A party hat drops onto his head (and stays there). */
function hat(scene: Phaser.Scene, bear: PuppetBear, done: () => void): void {
  wearingHat.add(bear);
  const h = bear.wear('chars.party-hat');
  h.setScale(h.scaleX * 1.3);
  const y = h.y;
  h.setY(y - 420).setAlpha(0);
  scene.tweens.add({ targets: h, y, alpha: 1, duration: 520, ease: 'Bounce.easeOut' });
  app.audio.playSfx('whoosh');
  scene.time.delayedCall(450, () => {
    app.audio.playSfx('boing');
    bear.hop(18);
    const n = bear.nose();
    confettiBurst(scene, n.x, n.y - 200, 40);
    app.voice.say('bear.surprise.hat', { interrupt: false });
  });
  scene.time.delayedCall(2400, done);
}

/** Hic! Hic! Hic! A bubble floats out of his mouth each time. */
function hiccups(scene: Phaser.Scene, bear: PuppetBear, done: () => void): void {
  app.voice.say('bear.surprise.hiccups', { interrupt: false });
  for (let i = 0; i < 3; i++) {
    scene.time.delayedCall(300 + i * 700, () => {
      bear.hop(30);
      bear.blinkNow();
      app.audio.playSfx('boing', { pitch: 1.6, volume: 0.7 });
      const n = bear.nose();
      const b = addArt(scene, n.x, n.y + 30, 'chars.bubble').setDepth(140).setAlpha(0.75);
      const s = b.scaleX * Phaser.Math.FloatBetween(0.6, 1);
      b.setScale(0.1);
      scene.tweens.add({ targets: b, scale: s, duration: 300, ease: 'Back.easeOut' });
      scene.tweens.add({
        targets: b,
        y: n.y - 300,
        x: n.x + Phaser.Math.Between(-90, 90),
        duration: 1500,
        ease: 'Sine.easeOut',
        onComplete: () => {
          app.audio.playSfx('pop', { pitch: 1.3 });
          sparkleBurst(scene, b.x, b.y, 6);
          b.destroy();
        },
      });
    });
  }
  scene.time.delayedCall(2900, done);
}

/** A happy dance: he sways side to side while music notes float up. */
function dance(scene: Phaser.Scene, bear: PuppetBear, done: () => void): void {
  app.voice.say('bear.surprise.dance', { interrupt: false });
  bear.happy();
  const c = bear.container;
  scene.tweens.add({ targets: c, angle: { from: -9, to: 9 }, duration: 320, yoyo: true, repeat: 3, ease: 'Sine.easeInOut', onComplete: () => c.setAngle(0) });
  for (let i = 0; i < 6; i++) {
    scene.time.delayedCall(i * 380, () => {
      app.audio.playSfx('note', { pitch: [1, 1.25, 1.5, 1.25, 1.12, 1.5][i] });
      const side = i % 2 ? 1 : -1;
      const note = addArt(scene, c.x + side * 170, c.y - 220, 'chars.note').setDepth(140).setAngle(side * 12);
      popIn(scene, note, 0, 250);
      scene.tweens.add({ targets: note, y: note.y - 220, x: note.x + side * 60, alpha: 0, duration: 1300, ease: 'Sine.easeOut', onComplete: () => note.destroy() });
    });
  }
  scene.time.delayedCall(2700, () => {
    bear.normal();
    done();
  });
}

/** A butterfly flutters in, lands on his nose (he looks at it), then flies away. */
function butterfly(scene: Phaser.Scene, bear: PuppetBear, done: () => void): void {
  const n = bear.nose();
  const fly = addArt(scene, n.x - 700, n.y - 320, 'chars.butterfly').setDepth(140);
  const s = fly.scaleX * 0.8;
  fly.setScale(s);
  const flap = scene.tweens.add({ targets: fly, scaleX: s * 0.35, duration: 110, yoyo: true, repeat: -1 });
  bear.watch(fly.x, fly.y);
  app.audio.playSfx('sparkle');
  scene.tweens.add({
    targets: fly,
    x: n.x,
    y: n.y - 30,
    duration: 1100,
    ease: 'Sine.easeInOut',
    onUpdate: () => bear.watch(fly.x, fly.y + 200),
    onComplete: () => {
      flap.timeScale = 0.3;
      bear.watch(n.x, n.y + 220);
      app.voice.say('bear.surprise.butterfly', { interrupt: false });
      app.audio.playSfx('boing', { pitch: 1.4, volume: 0.5 });
      scene.time.delayedCall(1400, () => {
        flap.timeScale = 1;
        bear.blinkNow();
        scene.tweens.add({
          targets: fly,
          x: n.x + 600,
          y: n.y - 500,
          duration: 1100,
          ease: 'Sine.easeIn',
          onUpdate: () => bear.watch(fly.x, fly.y + 200),
          onComplete: () => {
            flap.remove();
            fly.destroy();
            bear.stopWatching();
          },
        });
      });
    },
  });
  scene.time.delayedCall(3000, done);
}

/** A balloon floats up from behind him; he watches it go up, up, up. */
function balloon(scene: Phaser.Scene, bear: PuppetBear, done: () => void): void {
  const c = bear.container;
  const b = addArt(scene, c.x + 200, c.y + 40, 'chars.balloon').setDepth(85).setAngle(-6);
  b.setTint([0x5cb8ff, 0xff7ab8, 0xffd84d, 0x6fdc8c][Phaser.Math.Between(0, 3)]);
  popIn(scene, b, 0, 400);
  app.audio.playSfx('rise');
  app.voice.say('bear.surprise.balloon', { interrupt: false });
  bob(scene, b, 6, 600);
  scene.tweens.add({
    targets: b,
    y: c.y - 900,
    x: c.x + 330,
    angle: 6,
    delay: 500,
    duration: 2600,
    ease: 'Sine.easeIn',
    onUpdate: () => bear.watch(b.x, b.y + 150),
    onComplete: () => {
      b.destroy();
      bear.stopWatching();
    },
  });
  scene.time.delayedCall(2700, done);
}
