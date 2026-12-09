import type { ColoringPage } from '../../core/studio/types';

/**
 * THE COLORING PAGES, drawn as outlines (SVG path data) on a 1000 x 720 page. Each part is
 * one area the child can fill; they're listed back to front (a part listed later sits on
 * top). `lines` are ink details drawn over everything (eyes, smiles, stripes).
 *
 * To make a new page: list its parts with the little helpers below (circle, ellipse,
 * rounded box) or path data using only M, L, Q, C and Z with absolute numbers.
 */

/** A circle as path data. */
function circle(cx: number, cy: number, r: number): string {
  return ellipse(cx, cy, r, r);
}

/** An ellipse as path data (four curves). */
function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  const k = 0.5523;
  const ox = rx * k;
  const oy = ry * k;
  return (
    `M${cx - rx} ${cy} C${cx - rx} ${cy - oy} ${cx - ox} ${cy - ry} ${cx} ${cy - ry} ` +
    `C${cx + ox} ${cy - ry} ${cx + rx} ${cy - oy} ${cx + rx} ${cy} ` +
    `C${cx + rx} ${cy + oy} ${cx + ox} ${cy + ry} ${cx} ${cy + ry} ` +
    `C${cx - ox} ${cy + ry} ${cx - rx} ${cy + oy} ${cx - rx} ${cy} Z`
  );
}

/** A box with rounded corners as path data. */
function box(x: number, y: number, w: number, h: number, r: number): string {
  return (
    `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} ` +
    `Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} ` +
    `L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`
  );
}

/** A five-pointed star as path data. */
function star(cx: number, cy: number, r1: number, r2: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
}

/** The whole page (behind everything): a tap on the background colors it too. */
const BACKGROUND = box(6, 6, 988, 708, 14);

/** BEAR (with his beret): ears, head, muzzle, nose, cheeks, beret. */
export const PAGE_BEAR: ColoringPage = {
  parts: [
    { d: BACKGROUND, at: { x: 120, y: 620 } },
    { d: circle(270, 240, 84) },
    { d: circle(730, 240, 84) },
    { d: circle(262, 236, 44) },
    { d: circle(738, 236, 44) },
    { d: ellipse(500, 420, 260, 236) },
    { d: 'M346 214 Q366 92 516 84 Q660 82 684 196 Q688 222 656 224 Q520 230 378 236 Q340 238 346 214 Z' },
    { d: circle(520, 70, 22) },
    { d: ellipse(500, 502, 128, 96) },
    { d: ellipse(500, 462, 50, 34) },
    { d: circle(366, 500, 36) },
    { d: circle(634, 500, 36) },
    { d: star(130, 130, 70, 30) },
    { d: star(880, 560, 64, 28) },
  ],
  lines: [
    { d: circle(418, 380, 22), fill: true },
    { d: circle(582, 380, 22), fill: true },
    { d: 'M500 496 L500 528 M456 532 Q500 572 544 532', width: 8 },
  ],
  start: {},
};

/** THE FIRE TRUCK: sky, sun, grass, the body, cab, window, ladder, light, wheels. */
export const PAGE_TRUCK: ColoringPage = {
  parts: [
    { d: BACKGROUND, at: { x: 500, y: 100 } },
    { d: 'M6 600 L994 600 L994 700 Q994 714 980 714 L20 714 Q6 714 6 700 Z' },
    { d: circle(870, 120, 70) },
    { d: box(120, 330, 600, 220, 24) },
    { d: 'M720 550 L720 300 Q720 270 750 270 L840 270 Q880 270 896 306 L944 418 Q952 436 952 456 L952 530 Q952 550 932 550 Z' },
    { d: 'M752 300 L836 300 Q858 300 868 322 L904 410 L752 410 Z' },
    { d: box(160, 262, 520, 44, 12) },
    { d: ellipse(800, 252, 34, 22) },
    { d: box(120, 446, 600, 40, 10) },
    { d: circle(440, 400, 46) },
    { d: circle(280, 560, 80) },
    { d: circle(810, 560, 80) },
    { d: circle(280, 560, 32) },
    { d: circle(810, 560, 32) },
  ],
  lines: [
    { d: 'M216 262 L216 306 M272 262 L272 306 M328 262 L328 306 M384 262 L384 306 M440 262 L440 306 M496 262 L496 306 M552 262 L552 306 M608 262 L608 306', width: 7 },
    { d: 'M190 306 L190 330 M650 306 L650 330', width: 10 },
    { d: 'M760 440 L800 440', width: 9 },
  ],
};

/** THE CUPCAKE: background, two stars, the plate, wrapper, frosting, sprinkles, cherry. */
export const PAGE_CUPCAKE: ColoringPage = {
  parts: [
    { d: BACKGROUND, at: { x: 880, y: 360 } },
    { d: star(150, 170, 80, 34) },
    { d: star(860, 150, 66, 28) },
    { d: ellipse(500, 650, 330, 46) },
    { d: 'M300 410 L700 410 L642 640 L358 640 Z' },
    { d: 'M262 420 Q246 344 326 336 Q334 246 432 248 Q470 172 556 206 Q640 196 662 282 Q752 292 746 380 Q756 432 700 432 L304 432 Q256 432 262 420 Z' },
    { d: ellipse(400, 330, 26, 13) },
    { d: ellipse(520, 290, 26, 13) },
    { d: ellipse(610, 360, 26, 13) },
    { d: ellipse(470, 380, 26, 13) },
    { d: circle(530, 168, 50) },
  ],
  lines: [
    { d: 'M380 410 L412 640 M460 410 L472 640 M540 410 L528 640 M620 410 L588 640', width: 6 },
    { d: 'M536 122 Q552 70 600 60', width: 8 },
    { d: circle(450, 520, 14), fill: true },
    { d: circle(550, 520, 14), fill: true },
    { d: 'M466 560 Q500 590 534 560', width: 8 },
  ],
};
