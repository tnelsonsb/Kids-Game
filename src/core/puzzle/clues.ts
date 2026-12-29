import type { Level } from './levels';

/** One door of a clue round: its color, and from medium on its sign. */
export interface Clue {
  color: string;
  sign?: string;
}

const shuffled = <X>(list: X[]): X[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * A ROUND OF THE CLUE PUZZLE: which doors there are, and which ones the parcels go to (`targets` = their numbers).
 *   easy   = three doors, each in a color of its own.
 *   medium = four doors: two colors, two signs, so the color alone isn't enough, nor is the sign.
 *   tricky = six doors: three colors, two signs.
 */
export function clueRound(level: Level, colors: string[], signs: string[], parcels: number): { doors: Clue[]; targets: number[] } {
  const c = shuffled(colors);
  const s = shuffled(signs).slice(0, 2);
  const doors: Clue[] = level === 1 ? c.slice(0, 3).map((color) => ({ color })) : c.slice(0, level === 2 ? 2 : 3).flatMap((color) => s.map((sign) => ({ color, sign })));
  return { doors, targets: shuffled(doors.map((_, i) => i)).slice(0, parcels) };
}
