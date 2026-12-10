import type { WinterRecipe } from '../core/winter/types';

/**
 * What every WINTER game shares: the music, Bear's wool hat, the Christmas light bulb and
 * the light colors.
 */
export const LIGHT_COLORS = [0xff4d4d, 0xffd93b, 0x5cc93f, 0x3aa0ff, 0xff7fc0, 0xff9a2e, 0xa063f0];

export function winterBasics(): Pick<WinterRecipe, 'music' | 'finaleMusic' | 'hat' | 'bulb' | 'lightColors'> {
  return {
    music: 'winter',
    finaleMusic: 'party',
    hat: 'winter.hat',
    bulb: 'winter.bulb',
    lightColors: LIGHT_COLORS,
  };
}
