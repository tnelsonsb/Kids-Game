/**
 * THE GEMINI PROMPT PACK, as data. `npm run art-prompts` turns it into PROMPTS.md,
 * and `npm run art-import` uses it to know how to cut up each downloaded image.
 *
 * (Plain data with no imports, so Node scripts can read it.)
 */
export interface ArtBatch {
  /** Save the image Gemini makes with exactly this file name, into art-inbox/. */
  saveAs: string;
  title: string;
  /** What to upload to Gemini first (reference / image to edit). */
  upload?: string;
  /** The text to paste (the style prompt is added automatically). */
  prompt: string;
  /** For sheets: grid size and which asset is in each cell, left-to-right, top-to-bottom. */
  sheet?: { cols: number; rows: number; items: string[] };
  /** For single images: which asset it is. */
  asset?: string;
  /** Backgrounds keep their own background (no cut-out). */
  background?: boolean;
  /** Edits of an existing picture: no style text added (it's already in the picture). */
  edit?: boolean;
}

export const STYLE =
  "Cute cartoon children's game art, chibi proportions, thick smooth dark-brown outlines, soft cel shading " +
  'with gentle highlights, light from the top-left, warm bright friendly colors, simple shapes, no text, ' +
  'no letters, no logos, no drop shadow.';

export const CUTOUT_BG =
  'Place everything on a solid, flat, pure magenta background (#FF00FF) with nothing else on it, ' +
  'no shadow and no gradient on the background.';

export const SHEET =
  'Arrange the items in a neat grid with {cols} columns and {rows} rows: each item centered in its own ' +
  'equal-sized cell, with lots of empty magenta space between items. Items must not touch, overlap or be cut off.';

export const BATCHES: ArtBatch[] = [
  // (The chef is drawn in code now: scripts/draw-art.ts. No prompts needed for him.)

  // --- Bear customer ---
  {
    saveAs: 'bear-idle.png',
    title: 'Bear: sitting (idle)',
    asset: 'chars.bear-idle',
    upload: 'your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference',
    prompt:
      'A cute brown bear cub in exactly the same art style as the uploaded image, wearing a white bib with red polka dots. ' +
      'Sitting facing us, upper body only from the tummy up, paws resting at his sides, hungry happy expression, ' +
      'mouth closed, eyes open. Portrait picture, centered, the bottom edge cuts across his tummy.',
  },
  {
    saveAs: 'bear-blink.png',
    title: 'Bear: blink (edit of idle)',
    asset: 'chars.bear-blink',
    upload: 'the bear-idle picture',
    edit: true,
    prompt: 'Edit this image: keep absolutely everything identical, only close his eyes into happy curved lines.',
  },
  {
    saveAs: 'bear-chomp.png',
    title: 'Bear: chomp (edit of idle)',
    asset: 'chars.bear-chomp',
    upload: 'the bear-idle picture',
    edit: true,
    prompt: 'Edit this image: keep absolutely everything identical, only open his mouth very wide, about to take a big bite.',
  },
  {
    saveAs: 'bear-happy.png',
    title: 'Bear: yummy (edit of idle)',
    asset: 'chars.bear-happy',
    upload: 'the bear-idle picture',
    edit: true,
    prompt:
      'Edit this image: keep everything identical, only change his face to pure bliss: eyes closed in happy curves, ' +
      'big wide grin, rosy pink cheeks.',
  },

  // --- Food sheets ---
  {
    saveAs: 'sheet-toppings.png',
    title: '8 pizza toppings (one sheet)',
    upload: 'your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference',
    prompt:
      'Eight pizza toppings seen from directly above, each one a single piece, in this order: ' +
      'row 1: a red pepperoni slice; a mushroom slice (beige with a brown cap edge); a black olive ring; a green bell pepper ring. ' +
      'row 2: a yellow pineapple chunk; a red tomato slice with seeds; a purple onion ring; a green basil leaf.',
    sheet: {
      cols: 4,
      rows: 2,
      items: [
        'pizza.topping-pepperoni', 'pizza.topping-mushroom', 'pizza.topping-olive', 'pizza.topping-pepper-green',
        'pizza.topping-pineapple', 'pizza.topping-tomato', 'pizza.topping-onion', 'pizza.topping-basil',
      ],
    },
  },
  {
    saveAs: 'sheet-dough.png',
    title: 'Dough: ball, half-stretched, flat base',
    upload: 'the toppings sheet (as a style reference)',
    prompt:
      'Three stages of pizza dough seen from above, left to right: a plump soft round dough ball with a floury highlight; ' +
      'a half-stretched lumpy oval of dough; a perfectly round flat pizza base with a puffy golden crust rim and a pale flat middle.',
    sheet: { cols: 3, rows: 1, items: ['pizza.dough-ball', 'pizza.dough-medium', 'pizza.dough-flat'] },
  },
  {
    saveAs: 'sheet-sauce-cheese.png',
    title: 'Sauce and cheese pieces',
    upload: 'the toppings sheet (as a style reference)',
    prompt:
      'Six items. Row 1: a wooden ladle seen from the front with its scoop full of red tomato sauce, handle pointing up; ' +
      'a round blobby splat of red tomato sauce seen from above (no outline); a blue ceramic bowl heaped with shredded yellow cheese, front view. ' +
      'Row 2: one single straight shred of yellow cheese; one single curled shred of yellow cheese; ' +
      'a round layer of golden melted bubbly pizza cheese with a few browned spots, seen from above.',
    sheet: {
      cols: 3,
      rows: 2,
      items: ['pizza.ladle', 'pizza.sauce-splat', 'pizza.cheese-bowl', 'pizza.cheese-shred-1', 'pizza.cheese-shred-2', 'pizza.cheese-melted'],
    },
  },
  {
    saveAs: 'sheet-tools.png',
    title: 'Board, plate and pizza cutter',
    upload: 'the toppings sheet (as a style reference)',
    prompt:
      'Four items. Row 1: a round wooden pizza board seen from above; a round white serving plate seen at a slight angle from the front. ' +
      'Row 2: the red handle and metal fork of a pizza cutter WITHOUT its wheel, handle pointing up; ' +
      'the round shiny steel cutting wheel of a pizza cutter on its own, seen flat from the side, with spokes.',
    sheet: { cols: 2, rows: 2, items: ['pizza.pizza-board', 'pizza.serving-plate', 'pizza.cutter-handle', 'pizza.cutter-wheel'] },
  },
  {
    saveAs: 'oven-body.png',
    title: 'Pizza oven',
    asset: 'pizza.oven-body',
    upload: 'your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference',
    prompt:
      'A big friendly brick pizza oven with a cute smiling face above the opening, front view, with a little chimney on top ' +
      'and a wide rounded oven opening that is dark and empty inside. Wider than tall.',
  },

  // --- Buttons, icons, stickers ---
  {
    saveAs: 'sheet-buttons.png',
    title: 'Big round buttons + star',
    upload: 'your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference',
    prompt:
      'Five glossy round cartoon buttons and a star, no text. Row 1: a red round button with a white play triangle; ' +
      'a green round button with a white circular arrow around a tiny pizza slice; a blue round button with a white little house. ' +
      'Row 2: a green round button with a big white check mark; a smiling golden star with a cute face; leave the last cell empty.',
    sheet: {
      cols: 3,
      rows: 2,
      items: ['ui.play-button', 'ui.again-button', 'ui.home-button', 'ui.done-button', 'ui.star', ''],
    },
  },
  {
    saveAs: 'sheet-step-icons.png',
    title: 'Step tracker icons',
    upload: 'the toppings sheet (as a style reference)',
    prompt:
      'Eight small round badge icons with a cream circle background and dark outline, no text. ' +
      'Row 1: a dough ball; a ladle with red sauce; a wedge of yellow cheese; a pepperoni and a mushroom. ' +
      'Row 2: a little brick oven; a pizza cutter; a pizza slice on a plate; a green circle with a white check mark.',
    sheet: {
      cols: 4,
      rows: 2,
      items: ['ui.step-dough', 'ui.step-sauce', 'ui.step-cheese', 'ui.step-toppings', 'ui.step-bake', 'ui.step-slice', 'ui.step-serve', 'ui.step-check'],
    },
  },
  {
    saveAs: 'sheet-stickers.png',
    title: 'Reward stickers',
    upload: 'your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference',
    prompt:
      'Six round die-cut stickers with a thick white sticker border, each with a cute smiling character, no text. ' +
      'Row 1: a happy pizza slice; a happy bear cub face; a smiling brick oven. Row 2: a chef hat with a face; a pepperoni with a face; a mushroom with a face.',
    sheet: {
      cols: 3,
      rows: 2,
      items: [
        'stickers.sticker-pizza', 'stickers.sticker-bear', 'stickers.sticker-oven',
        'stickers.sticker-chef-hat', 'stickers.sticker-pepperoni', 'stickers.sticker-mushroom',
      ],
    },
  },
  {
    saveAs: 'title-logo.png',
    title: 'Title picture',
    asset: 'ui.title-logo',
    upload: 'your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference',
    prompt:
      'A big happy round pepperoni pizza with a cute smiling face, wearing a tall white chef hat, sparkles around it. No text. Wider than tall.',
  },

  // --- Backgrounds (no cut-out) ---
  {
    saveAs: 'bg-kitchen.png',
    title: 'Background: kitchen',
    asset: 'bg.kitchen',
    background: true,
    upload: 'your Gemini chef picture (art-inbox/gemini-chef/chef-idle.png), as a style reference',
    prompt:
      'A cozy bright cartoon kitchen background, wide landscape. Cream tiled wall with colorful bunting at the top and a sunny window on the right, ' +
      'a wooden countertop running across the lower third with orange cabinets below. The middle of the counter is completely empty and plain. No people, no text.',
  },
  {
    saveAs: 'bg-kitchen-oven.png',
    title: 'Background: oven corner',
    asset: 'bg.kitchen-oven',
    background: true,
    upload: 'the kitchen background you made',
    prompt:
      'The same kitchen style, wide landscape: a warm orange brick wall with pots and pans hanging on a rail at the top left, ' +
      'the same wooden countertop across the lower third. The right half of the picture is plain wall (an oven will be placed there). No people, no oven, no text.',
  },
  {
    saveAs: 'bg-dining.png',
    title: 'Background: dining corner',
    asset: 'bg.dining',
    background: true,
    upload: 'the kitchen background you made',
    prompt:
      'A cozy cartoon dining corner, wide landscape, same style: pale blue polka-dot wallpaper, a framed heart picture on the left, ' +
      'a sunny window on the right, a table with a red-and-white checkered tablecloth across the bottom third. The table top is empty. No people, no text.',
  },
];
