import type { PaintColor, PaperSpec, StudioRecipe } from '../core/studio/types';

/**
 * What every ART STUDIO game shares: the room, Bear's spot, the paper on the easel and the
 * paint colors. The color names are the shared lines garage.paint.* (plus brown).
 */
export const STUDIO_BG = 'studio.bg-studio';

/** The paper: big, in the middle, with room for the tools (left) and colors (right). */
export const PAPER: PaperSpec = { x: 770, y: 612, width: 1000, height: 720 };

export const COLORS: PaintColor[] = [
  { color: 0xff4d4d, voice: 'garage.paint.red' },
  { color: 0xff9a2e, voice: 'garage.paint.orange' },
  { color: 0xffd93b, voice: 'garage.paint.yellow' },
  { color: 0x5cc93f, voice: 'garage.paint.green' },
  { color: 0x3aa0ff, voice: 'garage.paint.blue' },
  { color: 0xa063f0, voice: 'garage.paint.purple' },
  { color: 0xff7fc0, voice: 'garage.paint.pink' },
  { color: 0xa86a3d, voice: 'studio.color.brown' },
];

/** The parts of a recipe every studio game has the same. */
export function studioBasics(): Pick<StudioRecipe, 'music' | 'finaleMusic' | 'backdrop' | 'hat' | 'paper' | 'colors' | 'palette' | 'bear'> {
  return {
    music: 'studio',
    finaleMusic: 'party',
    backdrop: STUDIO_BG,
    hat: 'studio.beret',
    paper: PAPER,
    colors: COLORS,
    palette: { x: 1445, top: 250, bottom: 990 },
    bear: { x: 135, y: 1000, scale: 0.42 },
  };
}
