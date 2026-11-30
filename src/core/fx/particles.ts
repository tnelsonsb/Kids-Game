import Phaser from 'phaser';
import { RENDER_SCALE } from '../layout';

/**
 * Particle effects: confetti, sparkles, tap ripples, puffs.
 * The little white shapes they use are drawn in code at startup
 * (makeFxTextures), then tinted any color.
 */

export const PARTY_COLORS = [0xff5a5f, 0xffb400, 0x00b4d8, 0x7bd148, 0xb67df2, 0xff8fc7];

const R = RENDER_SCALE;

/** Call once (BootScene). Draws the white particle shapes. */
export function makeFxTextures(scene: Phaser.Scene): void {
  const g = scene.make.graphics({ x: 0, y: 0 }, false);

  // soft dot
  g.clear();
  g.fillStyle(0xffffff, 1);
  g.fillCircle(32 * R, 32 * R, 30 * R);
  g.generateTexture('fx.dot', 64 * R, 64 * R);

  // confetti strip
  g.clear();
  g.fillStyle(0xffffff, 1);
  g.fillRoundedRect(0, 0, 28 * R, 16 * R, 5 * R);
  g.generateTexture('fx.confetti', 28 * R, 16 * R);

  // star
  g.clear();
  g.fillStyle(0xffffff, 1);
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const r = (i % 2 === 0 ? 30 : 13) * R;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(new Phaser.Math.Vector2(32 * R + Math.cos(a) * r, 32 * R + Math.sin(a) * r));
  }
  g.fillPoints(pts, true);
  g.generateTexture('fx.star', 64 * R, 64 * R);

  // ring (for tap ripples)
  g.clear();
  g.lineStyle(7 * R, 0xffffff, 1);
  g.strokeCircle(48 * R, 48 * R, 42 * R);
  g.generateTexture('fx.ring', 96 * R, 96 * R);

  g.destroy();
}

/** Converts an on-stage size multiplier into the particle's texture scale. */
const s = (v: number) => v / R;

function autoDestroy(scene: Phaser.Scene, emitter: Phaser.GameObjects.Particles.ParticleEmitter, ms: number) {
  scene.time.delayedCall(ms, () => emitter.destroy());
}

/** A celebratory explosion of tumbling confetti. */
export function confettiBurst(scene: Phaser.Scene, x: number, y: number, count = 70): void {
  const e = scene.add.particles(x, y, 'fx.confetti', {
    speed: { min: 380, max: 950 },
    angle: { min: 200, max: 340 },
    gravityY: 900,
    lifespan: { min: 1600, max: 2600 },
    rotate: { start: 0, end: 900 },
    scaleX: { start: s(1), end: s(0.6) },
    scaleY: { min: s(0.5), max: s(1.1) },
    alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' },
    tint: PARTY_COLORS,
    emitting: false,
  });
  e.setDepth(1000);
  e.explode(count);
  autoDestroy(scene, e, 2800);
}

/** Confetti raining down from the top of the screen. */
export function confettiRain(scene: Phaser.Scene, durationMs = 2500): void {
  const view = scene.cameras.main.worldView;
  const e = scene.add.particles(0, view.y - 30, 'fx.confetti', {
    x: { min: view.x, max: view.right },
    speedY: { min: 150, max: 320 },
    speedX: { min: -60, max: 60 },
    gravityY: 120,
    lifespan: 4200,
    rotate: { min: 0, max: 360 },
    scale: { min: s(0.6), max: s(1.1) },
    tint: PARTY_COLORS,
    frequency: 25,
    quantity: 2,
  });
  e.setDepth(1000);
  scene.time.delayedCall(durationMs, () => e.stop());
  autoDestroy(scene, e, durationMs + 4500);
}

/** Twinkly stars: for "you did something good". */
export function sparkleBurst(scene: Phaser.Scene, x: number, y: number, count = 12, colors = [0xffffff, 0xffe066, 0xfff3b0]): void {
  const e = scene.add.particles(x, y, 'fx.star', {
    speed: { min: 120, max: 380 },
    lifespan: { min: 450, max: 800 },
    scale: { start: s(0.7), end: 0 },
    rotate: { min: -180, max: 180 },
    tint: colors,
    emitting: false,
  });
  e.setDepth(900);
  e.explode(count);
  autoDestroy(scene, e, 900);
}

/** Soft puff of dots, e.g. flour, steam, or "poof". */
export function puff(scene: Phaser.Scene, x: number, y: number, color = 0xffffff, count = 10): void {
  const e = scene.add.particles(x, y, 'fx.dot', {
    speed: { min: 40, max: 160 },
    lifespan: { min: 400, max: 700 },
    scale: { start: s(0.5), end: s(1.1) },
    alpha: { start: 0.7, end: 0 },
    tint: color,
    emitting: false,
  });
  e.setDepth(800);
  e.explode(count);
  autoDestroy(scene, e, 800);
}

/** An expanding ring where a finger touched. */
export function tapRipple(scene: Phaser.Scene, x: number, y: number): void {
  const ring = scene.add.image(x, y, 'fx.ring').setDepth(1100).setScale(s(0.3)).setAlpha(0.85);
  scene.tweens.add({
    targets: ring,
    scale: s(1.1),
    alpha: 0,
    duration: 380,
    ease: 'Cubic.easeOut',
    onComplete: () => ring.destroy(),
  });
}

/** One tiny twinkle, used as a trail behind something being dragged. */
export function trailSparkle(scene: Phaser.Scene, x: number, y: number): void {
  const star = scene.add
    .image(x + Phaser.Math.Between(-14, 14), y + Phaser.Math.Between(-14, 14), 'fx.star')
    .setTint(Phaser.Utils.Array.GetRandom([0xffffff, 0xffe066, 0xfff3b0]))
    .setScale(s(0.35))
    .setDepth(480);
  scene.tweens.add({
    targets: star,
    scale: 0,
    angle: 90,
    y: star.y + 20,
    duration: 420,
    onComplete: () => star.destroy(),
  });
}

/** A single star that twinkles in place (grows, spins a little, fades): for sparkly food. */
export function twinkle(scene: Phaser.Scene, x: number, y: number, colors: number[], depth = 470): void {
  const star = scene.add.image(x, y, 'fx.star').setTint(Phaser.Utils.Array.GetRandom(colors)).setScale(0).setDepth(depth);
  const size = s(Phaser.Math.FloatBetween(0.25, 0.5));
  scene.tweens.add({
    targets: star,
    scale: size,
    angle: Phaser.Math.Between(-45, 45),
    duration: 380,
    yoyo: true,
    ease: 'Sine.easeInOut',
    onComplete: () => star.destroy(),
  });
}

/** Little pieces (crumbs, bubbles...) that hop out and fall with gravity. */
export function crumbs(scene: Phaser.Scene, x: number, y: number, key: string, count = 5): void {
  for (let i = 0; i < count; i++) {
    const c = scene.add.image(x, y, key).setScale(1 / R).setDepth(600).setAngle(Phaser.Math.Between(0, 360));
    const dx = Phaser.Math.Between(-70, 70);
    scene.tweens.add({ targets: c, x: x + dx, duration: 600, ease: 'Linear' });
    scene.tweens.add({
      targets: c,
      y: { from: y, to: y + Phaser.Math.Between(60, 130) },
      angle: c.angle + Phaser.Math.Between(-200, 200),
      alpha: { from: 1, to: 0 },
      duration: 600,
      ease: 'Quad.easeIn',
      onComplete: () => c.destroy(),
    });
  }
}
