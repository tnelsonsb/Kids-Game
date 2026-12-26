import Phaser from 'phaser';

/** One swing: from where he stands to where he lands, under a hook (stage px, his hips). */
export interface Swing {
  from: { x: number; y: number };
  to: { x: number; y: number };
}

/** How far along the way (0 to 1) he lets go of the rope. */
export const LET_GO = 0.6;

/** The drawn curve: how far across at each fifth of the way, and how high. */
const ACROSS = [0, 0.14, 0.42, 0.7, 0.89, 1];
const DIP = 60;
const RISE = 150;
const TOP = 215;

/**
 * THE SWING IS A DRAWN CURVE, not real physics: a small hop, down under the hook, up again, let go, and a
 * soft arc onto the next roof. So he always gets there. `high` (0 to 1) = how much higher he flies because
 * the child holds on; it may change during the swing, and he still lands in the same place.
 */
export function swingAt(s: Swing, t: number, high: number, extra: number): { x: number; y: number } {
  const { from, to } = s;
  const x = Phaser.Math.Interpolation.CatmullRom(ACROSS, t);
  const y = Phaser.Math.Interpolation.CatmullRom([from.y, from.y - 40, Math.max(from.y, to.y) + DIP, to.y - RISE, to.y - TOP, to.y], t);
  const up = Math.sin(Math.PI * Phaser.Math.Clamp((t - 0.32) / 0.68, 0, 1));
  return { x: from.x + (to.x - from.x) * x, y: y - high * extra * up };
}
