/**
 * THE PIECES OF THE SKATE PARK, as numbers: how high the path is over each piece. The 3D models (scripts/models/skatepark.ts)
 * and the ride (SkateStep.ts) both read this, so the wheels are always exactly on the path. (No imports: Node runs it too.)
 */
export type PieceKind = 'ramp' | 'hill' | 'dip' | 'bridge' | 'tramp';
/** A hole and its piece: how wide, how deep, and how much higher the path goes on after a ramp (stage px). */
export const PIECE = { w: 250, deep: 150, rise: 110 };
/** The pictures of the pieces: their size; the lower edge = the floor of the hole. */
export const PIECE_PIC = { w: 290, h: 280 };

/** The path over a piece, from its left edge (u = 0) to its right edge (1): stage px up. */
export function heightAt(kind: PieceKind, u: number): number {
  const t = Math.min(1, Math.max(0, u));
  const bump = (1 - Math.cos(Math.PI * 2 * t)) / 2;
  if (kind === 'ramp') return PIECE.rise * t * t * (3 - 2 * t);
  if (kind === 'hill') return 105 * bump;
  if (kind === 'dip') return -98 * bump;
  if (kind === 'bridge') return 30 * Math.sin(Math.PI * t);
  return 0;
}
