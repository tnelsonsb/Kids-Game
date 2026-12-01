import Phaser from 'phaser';
import { baseScale } from '../art';

/**
 * "Juice": small bouncy animations that make every touch feel alive.
 * All of them animate around an object's base scale (see core/art.ts), so they
 * can be stacked or interrupted without things ending up the wrong size.
 */
type Obj = Phaser.GameObjects.GameObject &
  Phaser.GameObjects.Components.Transform;

/** Grows in from nothing with a bouncy overshoot. */
export function popIn(scene: Phaser.Scene, obj: Obj, delay = 0, duration = 420): Phaser.Tweens.Tween {
  const b = baseScale(obj);
  obj.setScale(0);
  return scene.tweens.add({
    targets: obj,
    scaleX: b.x,
    scaleY: b.y,
    delay,
    duration,
    ease: 'Back.easeOut',
    easeParams: [2.2],
  });
}

/** Squash flat and spring back, like a jelly being poked. */
export function squash(scene: Phaser.Scene, obj: Obj, amount = 0.22, duration = 360): void {
  const b = baseScale(obj);
  scene.tweens.killTweensOf(obj);
  obj.setScale(b.x * (1 + amount), b.y * (1 - amount));
  scene.tweens.add({
    targets: obj,
    scaleX: b.x,
    scaleY: b.y,
    duration,
    ease: 'Elastic.easeOut',
    easeParams: [1.2, 0.4],
  });
}

/** Stretch tall then settle: a happy little hop in place. */
export function stretch(scene: Phaser.Scene, obj: Obj, amount = 0.18, duration = 420): void {
  const b = baseScale(obj);
  scene.tweens.killTweensOf(obj);
  obj.setScale(b.x * (1 - amount), b.y * (1 + amount));
  scene.tweens.add({
    targets: obj,
    scaleX: b.x,
    scaleY: b.y,
    duration,
    ease: 'Elastic.easeOut',
    easeParams: [1.1, 0.45],
  });
}

/** A quick side-to-side shake ("look at me!"). */
export function wobble(scene: Phaser.Scene, obj: Obj, degrees = 10): void {
  scene.tweens.add({
    targets: obj,
    angle: { from: -degrees, to: degrees },
    duration: 90,
    yoyo: true,
    repeat: 2,
    ease: 'Sine.easeInOut',
    onComplete: () => obj.setAngle(0),
  });
}

/** Floats gently up and down forever. */
export function bob(scene: Phaser.Scene, obj: Obj, distance = 12, duration = 1400): Phaser.Tweens.Tween {
  return scene.tweens.add({
    targets: obj,
    y: obj.y - distance,
    duration,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
    delay: Math.random() * 400,
  });
}

/** Gently grows and shrinks forever, like breathing. */
export function breathe(scene: Phaser.Scene, obj: Obj, amount = 0.05, duration = 900): Phaser.Tweens.Tween {
  const b = baseScale(obj);
  // Always breathe around the normal size (even if a pop-in hasn't quite finished,
  // e.g. on a slow frame), so nothing can get stuck pulsing from tiny.
  return scene.tweens.add({
    targets: obj,
    scaleX: { from: b.x, to: b.x * (1 + amount) },
    scaleY: { from: b.y, to: b.y * (1 + amount) },
    duration,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
}

/**
 * Every few seconds, gives a little wiggle, so things waiting in bins look
 * alive and inviting. Returns a function that stops it.
 */
export function idleWiggle(scene: Phaser.Scene, obj: Obj, minGap = 1800, maxGap = 4200): () => void {
  let stopped = false;
  let timer: Phaser.Time.TimerEvent | undefined;
  const next = () => {
    if (stopped) return;
    timer = scene.time.delayedCall(Phaser.Math.Between(minGap, maxGap), () => {
      if (stopped || !obj.active) return;
      scene.tweens.add({
        targets: obj,
        angle: { from: -7, to: 7 },
        duration: 120,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          if (!stopped) obj.setAngle(0);
          next();
        },
      });
    });
  };
  next();
  return () => {
    stopped = true;
    timer?.remove();
  };
}
