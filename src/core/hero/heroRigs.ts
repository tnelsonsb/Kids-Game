/**
 * THE WHOOSH SQUAD'S ONE BODY, as numbers: how each hero differs from the others, and where the joints are.
 * Used to shape them (scripts/models/heroes.ts), to pose them for pictures (scripts/pictures/heroes.ts) and to
 * move them in the game (Hero3D.ts). 1 unit = 100 stage px, y up, z toward us. A hero stands on y = 0.
 */
export type HeroName = 'zip' | 'zip-a' | 'scoot' | 'kite' | 'tug';

export interface HeroBody {
  /** Half the tummy's width, how deep it is compared to that, and from the hips to the neck. */
  wide: number;
  deep: number;
  tall: number;
  /** Upper arm, lower arm, how thick. */
  arm: [upper: number, lower: number, thick: number];
  /** Thigh, shin, how thick. */
  leg: [thigh: number, shin: number, thick: number];
  /** From the ankle down to the ground (skates are higher than boots). */
  sole: number;
  head: number;
}

const KID: HeroBody = { wide: 0.72, deep: 0.8, tall: 1.3, arm: [0.5, 0.46, 0.2], leg: [0.42, 0.4, 0.27], sole: 0.2, head: 1 };
export const HEROES: Record<HeroName, HeroBody> = {
  zip: KID,
  // (The other drawing of Zip, not chosen: only in the pictures.)
  'zip-a': KID,
  // Quick: slim, on wheels.
  scoot: { ...KID, wide: 0.68, tall: 1.2, leg: [0.42, 0.42, 0.25], sole: 0.44, head: 0.98 },
  // Light: the slimmest, long arms and legs.
  kite: { ...KID, wide: 0.63, tall: 1.34, arm: [0.54, 0.5, 0.175], leg: [0.5, 0.48, 0.235], head: 0.97 },
  // Strong: short and round.
  tug: { wide: 1.2, deep: 0.84, tall: 1.42, arm: [0.56, 0.5, 0.31], leg: [0.24, 0.26, 0.37], sole: 0.22, head: 0.9 },
};

/** Where everything hangs (all from the hips, except `hips` itself: from the ground). */
export function joints(b: HeroBody) {
  return {
    hips: b.leg[0] + b.leg[1] + b.sole,
    neck: b.tall - 0.06,
    shoulder: { x: b.wide * 0.76, y: b.tall * 0.79 },
    leg: { x: b.wide * 0.5 },
  };
}

/** The face: every hero has the same one, so every look (happy, blinking...) is made once. From the neck. */
export const FACE = { at: 1.04, size: [1.26, 1.13, 1.1] as [number, number, number], eye: { x: 0.47, y: 0.98 }, brow: { x: 0.47, y: 1.38 }, mouth: { x: 0, y: 0.52 } };
/** How far toward us the face is at a spot. */
export const faceZ = (x: number, y: number) => FACE.size[2] * Math.sqrt(Math.max(0.04, 1 - (x / FACE.size[0]) ** 2 - ((y - FACE.at) / FACE.size[1]) ** 2));

/** The mole's joints: its neck and shoulders (from the ground), its eyes (from the neck). */
export const MOLE = { neck: 1.12, arm: { x: 0.86, y: 0.98 }, eye: { x: 0.37, y: 0.8 } };
