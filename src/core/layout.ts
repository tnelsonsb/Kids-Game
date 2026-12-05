/**
 * LAYOUT: every scene is designed on a 1600 x 1200 "stage" (the iPad's 4:3 shape).
 *
 * - Everything important sits inside that stage, so it's visible on every iPad.
 * - Wider screens just see a bit more background on the sides (it's drawn
 *   extra-wide for that).
 * - RENDER_SCALE: the game draws at the iPad's real pixel resolution for crisp
 *   art, while scene code keeps using simple 1600 x 1200 numbers. The camera
 *   zoom takes care of the conversion.
 */
export const DESIGN = {
  width: 1600,
  height: 1200,
  cx: 800,
  cy: 600,
} as const;

function computeRenderScale(): number {
  const dpr = window.devicePixelRatio || 1;
  const longSide = Math.max(window.screen.width, window.screen.height) * dpr;
  const raw = longSide / DESIGN.width;
  // Between 1x and 1.6x, rounded so textures stay a tidy size.
  // (iPad 8: 2160 px wide screen -> 1.35)
  return Math.min(1.6, Math.max(1, Math.round(raw * 20) / 20));
}

export const RENDER_SCALE = computeRenderScale();

/**
 * THE WIDEST SCREEN we plan for: an iPhone held sideways is about 2.17 : 1 (an iPad is
 * 4:3 = 1.33). On wider screens the stage stays the same and more of the world shows
 * on the left and right, so anything that enters or leaves "off screen" (a truck
 * driving away, scenery rolling past) has to start or end beyond these edges.
 */
export const WIDEST_ASPECT = 2.2;
const HALF_VIEW = (DESIGN.height * WIDEST_ASPECT) / 2;
/** Stage x of the left and right edges of the widest screen (-520 and 2120). */
export const VIEW_EDGE = { left: DESIGN.cx - HALF_VIEW, right: DESIGN.cx + HALF_VIEW } as const;
