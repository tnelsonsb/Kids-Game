/**
 * Spots every game shares, the kitchen foods and the garage vehicles alike (stage
 * coordinates on the 1600 x 1200 stage), so recipes don't borrow from each other.
 * Plain data.
 */

/** Eight bins: four down the left side, four down the right (toppings, treats, fruit...). */
export const SIDE_BINS = [
  { x: 190, y: 380 },
  { x: 190, y: 580 },
  { x: 190, y: 780 },
  { x: 190, y: 980 },
  { x: 1410, y: 380 },
  { x: 1410, y: 580 },
  { x: 1410, y: 780 },
  { x: 1410, y: 980 },
];

/** Where the chef stands while cooking (top left, out of the way). */
export const CHEF_SPOT = { x: 150, y: 340, scale: 0.42 };
