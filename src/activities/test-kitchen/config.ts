/**
 * Data for the Milestone 1 test kitchen. Everything tweakable lives here,
 * not in the scene code. Real activities (pizza...) follow the same idea.
 */
export const TEST_KITCHEN = {
  ingredient: 'test.tomato',
  /** Where the tomatoes wait (inside the bowl). */
  binSlots: [
    { x: 300, y: 700 },
    { x: 410, y: 676 },
    { x: 515, y: 704 },
  ],
  bin: { key: 'test.bowl', x: 410, y: 800 },
  plate: { key: 'test.plate', x: 1130, y: 730 },
  /** Drop anywhere within this distance of the plate's middle. Generous! */
  plateMagnetRadius: 360,
  /** How far from the middle placed items may rest. */
  plateInnerRadius: 110,
  /** Max reward stars kept on the shelf. */
  maxShelfStars: 8,
} as const;

export const TEST_KITCHEN_VOICE: Record<string, string | string[]> = {
  'test.dragTomato': 'Put the tomatoes on the plate!',
  'test.tomato': 'Tomato!',
  'test.allDone': 'Three tomatoes! You did it, {name}!',
};
