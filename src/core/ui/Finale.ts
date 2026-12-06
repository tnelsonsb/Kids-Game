import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../art';
import { bob, breathe, popIn, stretch } from '../fx/juice';
import { confettiRain, sparkleBurst } from '../fx/particles';
import { DESIGN, RENDER_SCALE } from '../layout';
import type { PointingHand } from './PointingHand';

export interface FinaleOptions {
  /** Save-data counter, e.g. "pizza.made" (for the parents' stats). */
  counter: string;
  /** This game's sticker image keys (see pickSticker). */
  stickers: string[];
  music: string;
  voice: { sticker: string; again: string };
  hand: PointingHand;
  /** Replace the scene's idle hint. */
  setHint(fn: ((count: number) => void) | undefined): void;
  /** "Again" starts this scene; "home" goes back to the world's mini-hub. */
  againScene: string;
  goTo(key: string): void;
  goHome(): void;
  /** Called when the big again / home buttons appear. */
  onButtons?(): void;
}

/**
 * The end of every food: a sticker pops up in a sunburst with confetti, flies off
 * toward the sticker book, then big "again" and "home" buttons appear.
 * Shared by the cooking scenes (pizza) and the bakery scenes (cupcakes).
 */
export async function runFinale(scene: Phaser.Scene, o: FinaleOptions): Promise<void> {
  await app.save.increment(o.counter);
  const stickerKey = pickSticker(o.stickers);
  await app.save.addSticker(stickerKey);

  app.audio.playMusic(o.music);
  app.audio.playSfx('rise');
  const glow = scene.add.image(DESIGN.cx, 520, 'fx.dot').setTint(0xfff3b0).setAlpha(0).setScale(0.1).setDepth(800);
  scene.tweens.add({ targets: glow, alpha: 0.9, scale: 9 / RENDER_SCALE, duration: 500, ease: 'Cubic.easeOut' });
  const sticker = addArt(scene, DESIGN.cx, 520, stickerKey).setDepth(801);
  popIn(scene, sticker, 150, 600);
  scene.time.delayedCall(250, () => {
    app.audio.playSfx('sparkle');
    app.audio.playSfx('cheer', { volume: 0.7 });
    sparkleBurst(scene, DESIGN.cx, 520, 30);
    confettiRain(scene, 1500);
  });
  app.voice.say(o.voice.sticker);

  // Then it shrinks into the corner (off to the sticker book).
  scene.time.delayedCall(2600, () => {
    const b = baseScale(sticker);
    scene.tweens.add({ targets: glow, alpha: 0, duration: 400, onComplete: () => glow.destroy() });
    scene.tweens.add({ targets: sticker, x: DESIGN.width - 120, y: 150, scaleX: b.x * 0.4, scaleY: b.y * 0.4, angle: -12, duration: 700, ease: 'Cubic.easeInOut' });
    showEndButtons(scene, o);
  });
}

/**
 * Which sticker this time: one the child doesn't have yet (picked at random), so the
 * collection grows every time. Once they have them all, any of them at random, but
 * never the same one twice in a row.
 */
function pickSticker(stickers: string[]): string {
  const earned = app.save.progress.stickers;
  const have = new Set(earned);
  const missing = stickers.filter((k) => !have.has(k));
  if (missing.length) return Phaser.Utils.Array.GetRandom(missing);
  const last = [...earned].reverse().find((k) => stickers.includes(k));
  const others = stickers.filter((k) => k !== last);
  return Phaser.Utils.Array.GetRandom(others.length ? others : stickers);
}

function showEndButtons(scene: Phaser.Scene, o: FinaleOptions): void {
  const again = addArt(scene, DESIGN.cx - 170, 1040, 'ui.again-button').setDepth(810);
  const home = addArt(scene, DESIGN.cx + 170, 1040, 'ui.home-button').setDepth(810);
  [again, home].forEach((btn, i) => {
    popIn(scene, btn, 200 + i * 150);
    scene.time.delayedCall(800 + i * 150, () => {
      breathe(scene, btn, 0.05, 800 + i * 100);
      bob(scene, btn, 8, 1200);
    });
    btn.setInteractive({
      hitArea: new Phaser.Geom.Circle(btn.width / 2, btn.height / 2, (btn.width / 2) * 1.2),
      hitAreaCallback: Phaser.Geom.Circle.Contains,
    });
  });
  let chosen = false;
  const choose = (btn: Phaser.GameObjects.Image, go: () => void) => {
    if (chosen) return;
    chosen = true;
    stretch(scene, btn, 0.25);
    app.audio.playSfx('pop');
    sparkleBurst(scene, btn.x, btn.y, 14);
    scene.time.delayedCall(350, go);
  };
  again.on('pointerup', () => choose(again, () => o.goTo(o.againScene)));
  home.on('pointerup', () => choose(home, () => o.goHome()));

  o.onButtons?.();
  app.voice.say(o.voice.again, { interrupt: false });
  o.setHint((count) => {
    o.hand.showTap(again.x, again.y);
    if (count % 2 === 1) app.voice.say(o.voice.again);
  });
}
