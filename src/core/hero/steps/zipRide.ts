/** Riding along a drawn line: where you are, and how you hang. Only sums. */
interface Spot {
  x: number;
  y: number;
}
export interface RidePlace extends Spot {
  /** The line's direction there (radians, 0 = to the right, + = down). */
  angle: number;
  /** How far somebody hanging there is turned (a loop turns them all the way round). */
  turn: number;
}
export interface Ride {
  length: number;
  /** Stage px per ms. */
  speed: number;
  at(s: number): RidePlace;
}

/** Between two spots of the ride (stage px). */
const STEP = 12;
/** A child's line is shaky: the direction is taken over so many spots before and after. */
const CALM = 5;
/** How long a ride should take (ms), and the slowest and quickest speed. */
const RIDE_MS = 3600;
const SPEED = [0.5, 2.5];

/**
 * On a slope you sway only a little; where the line really turns back over itself (a loop), you go all the way
 * around with it.
 */
function sway(a: number): number {
  const rounds = Math.round(a / (Math.PI * 2)) * Math.PI * 2;
  const r = a - rounds;
  const t = Math.min(1, Math.max(0, (Math.abs(r) - 1.05) / 1.55));
  return rounds + r * (0.35 + 0.65 * t * t * (3 - 2 * t));
}

export function rideAlong(line: Spot[]): Ride {
  // Evenly spaced spots, a little smoothed.
  const even: Spot[] = [line[0]];
  let left = STEP;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const long = Math.hypot(b.x - a.x, b.y - a.y);
    let d = left;
    for (; d <= long; d += STEP) even.push({ x: a.x + ((b.x - a.x) * d) / long, y: a.y + ((b.y - a.y) * d) / long });
    left = d - long;
  }
  even.push(line[line.length - 1]);
  const n = even.length;
  const spots = even.map((p, i) => (i < 2 || i > n - 3 ? p : { x: (even[i - 2].x + even[i - 1].x + p.x + even[i + 1].x + even[i + 2].x) / 5, y: (even[i - 2].y + even[i - 1].y + p.y + even[i + 1].y + even[i + 2].y) / 5 }));
  const angles: number[] = [];
  spots.forEach((_, i) => {
    const [a, b] = [spots[Math.max(0, i - CALM)], spots[Math.min(n - 1, i + CALM)]];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const last = angles[i - 1] ?? 0;
    // (Right where the line doubles back there is no direction: keep the last one.)
    if (Math.hypot(dx, dy) < STEP) return void angles.push(last);
    const turn = Math.atan2(Math.sin(Math.atan2(dy, dx) - last), Math.cos(Math.atan2(dy, dx) - last));
    angles.push(last + turn);
  });
  const length = (n - 1) * STEP;
  return {
    length,
    speed: Math.min(SPEED[1], Math.max(SPEED[0], length / RIDE_MS)),
    at(s: number): RidePlace {
      const q = Math.min(n - 1, Math.max(0, s / STEP));
      const i = Math.min(n - 2, Math.floor(q));
      if (n < 2) return { ...spots[0], angle: 0, turn: 0 };
      const k = q - i;
      const mix = (a: number, b: number) => a + (b - a) * k;
      const angle = mix(angles[i], angles[i + 1]);
      return { x: mix(spots[i].x, spots[i + 1].x), y: mix(spots[i].y, spots[i + 1].y), angle, turn: sway(angle) };
    },
  };
}
