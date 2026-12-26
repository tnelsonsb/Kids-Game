import type { HeroBody } from './heroRigs';

type N3 = [number, number, number];
/** How the wind has the cape: `lift` = how far back it's carried (0 hanging, 1.4 straight out), `wave` = how much it ripples, `phase` = where the ripple is. */
export interface Wind {
  lift: number;
  wave: number;
  phase: number;
}

/**
 * THE CAPE as a rule: where each spot of the cloth is (u across, v down, both 0 to 1), from the hips.
 * The drawings use it once; in the game it is asked again every frame, so the cape really flutters.
 */
export function capeShape(b: HeroBody, long: number, { lift, wave, phase }: Wind): (u: number, v: number) => N3 {
  const n = 24;
  // Its middle line, from the neck down (or back).
  const ys = [b.tall * 0.9];
  const zs = [-b.wide * b.deep * 0.62];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const a = 0.3 + (lift - 0.18) * Math.min(1, t * 3) + wave * Math.sin(t * 6 - phase) * Math.min(1, t * 4);
    ys.push(ys[i - 1] - (Math.cos(a) * long) / n);
    zs.push(zs[i - 1] - (Math.sin(a) * long) / n);
  }
  return (u, v) => {
    const s = u * 2 - 1;
    const k = Math.min(n - 1, Math.floor(v * n));
    const f = v * n - k;
    const y = ys[k] + (ys[k + 1] - ys[k]) * f;
    const z = zs[k] + (zs[k + 1] - zs[k]) * f;
    const w = b.wide * (0.72 + 0.62 * v ** 0.7);
    // At the top it lies around the neck and over the shoulders, further down it falls in soft folds.
    const hug = (1 - v) ** 2.2;
    const fold = Math.cos(s * 8.5);
    return [Math.sin(s * 1.45) * w, y - hug * 0.1 * s * s - 0.05 * v * fold * Math.sin(lift), z + hug * b.wide * b.deep * 1.15 * Math.abs(s) ** 2.4 + (1 - hug) * 0.22 * s * s + 0.085 * Math.min(1, v * 1.6) * fold];
  };
}
