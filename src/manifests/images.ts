/**
 * IMAGE MANIFEST: every picture the game uses, by key.
 *
 * Files live in src/assets/images/<group>/<name>.svg and get the key
 * "<group>.<name>". For example: src/assets/images/test/tomato.svg -> "test.tomato".
 *
 * `width`/`height` = how big it appears on the 1600 x 1200 stage.
 *
 * TO SWAP IN PROFESSIONAL ART: save a .png or .webp with the same name next to
 * the .svg (e.g. test/tomato.png). It's used instead, at the same on-screen size.
 * Make it 2x the size listed here for crisp results.
 */
import { MENUS, plays3D } from '../core/three/mode';
import { IMAGES, type ImageEntry } from './imageList';

export { IMAGES, type ImageEntry };

const found = import.meta.glob('../assets/images/**/*.{svg,png,webp,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/**
 * Finished 3D pictures (stickers, buttons, menu tiles, backdrops) by `npm run make-pictures`: used
 * instead of the flat ones when the game runs in 3D (see MENUS in core/three/mode.ts).
 */
const found3D = import.meta.glob('../assets/pictures3d/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export interface ResolvedImage extends ImageEntry {
  key: string;
  url: string;
  isSvg: boolean;
}

/** Match each manifest key with its file. Raster art (png/webp) wins over svg. */
export function resolveImages(): ResolvedImage[] {
  const byKey: Record<string, string> = {};
  for (const [path, url] of Object.entries(found)) {
    const rel = path.replace(/^.*\/assets\/images\//, '');
    if (/\.jpe?g$/i.test(rel)) continue; // JPGs can't be transparent: see ignoredImageFiles()
    const key = rel.replace(/\.[^.]+$/, '').replaceAll('/', '.');
    const isRaster = !rel.endsWith('.svg');
    if (!byKey[key] || isRaster) byKey[key] = url;
  }
  if (plays3D(MENUS)) for (const [path, url] of Object.entries(found3D)) byKey[path.replace(/^.*\/pictures3d\/|\.webp$/g, '').replaceAll('/', '.')] = url;
  const out: ResolvedImage[] = [];
  for (const [key, entry] of Object.entries(IMAGES)) {
    const url = byKey[key];
    if (!url) {
      if (!entry.optional) console.warn(`[images] no file for "${key}"`);
      continue;
    }
    out.push({ key, url, isSvg: url.split('?')[0].endsWith('.svg'), ...entry });
  }
  return out;
}

/** Picture files the game skips (JPGs can't have a transparent background). */
export function ignoredImageFiles(): string[] {
  return Object.keys(found)
    .filter((p) => /\.jpe?g$/i.test(p))
    .map((p) => p.replace(/^.*\/assets\/images\//, ''));
}

/** Is this picture a painted PNG/WebP (rather than our SVG)? */
export function isRasterArt(key: string): boolean {
  return resolveImages().some((i) => i.key === key && !i.isSvg);
}

export function imageSize(key: string): ImageEntry {
  return IMAGES[key] ?? { width: 100, height: 100 };
}

// --- Which pictures load when (memory matters on older iPads) ---------------------------

/**
 * Picture groups every screen may need: loaded at startup and never released
 * (except the menu tiles in "ui", see isMenuTile).
 * Each food's own groups (its `art` in the activity registry) load when it starts
 * and are released back at the hub.
 */
const SHARED_GROUPS = new Set(['ui', 'chef', 'bear', 'chars']);
const SHARED_KEYS = new Set(['bg.kitchen', 'bg.home']);

/** "pizza.oven-body" -> "pizza" */
export function imageGroup(key: string): string {
  return key.split('.')[0];
}

/**
 * A tile of the home screen or a mini-hub ("ui.world-farm", "ui.tile-pizza")? There are dozens, so
 * only the ones of the menu on screen are in memory (the sticker book's tabs are the world tiles).
 */
export function isMenuTile(key: string): boolean {
  return /^ui\.(world|tile)-/.test(key);
}

/** Needed everywhere? (the shared groups, the kitchen and home rooms) */
export function isSharedImage(key: string): boolean {
  if (isMenuTile(key)) return false;
  return SHARED_GROUPS.has(imageGroup(key)) || SHARED_KEYS.has(key);
}

/**
 * The pictures with these keys (e.g. one world's stickers, for the sticker book). Stickers
 * aren't loaded at startup: each game's stickers come with its own picture groups, and
 * the sticker book loads them one world at a time.
 */
export function imagesWithKeys(keys: readonly string[]): ResolvedImage[] {
  const want = new Set(keys);
  return resolveImages().filter((i) => want.has(i.key));
}

/** Backgrounds sit behind everything and are soft, so they're drawn at normal (not extra-sharp) size. */
export function isBackground(key: string): boolean {
  const [group, name] = key.split('.');
  return group === 'bg' || name.startsWith('bg-');
}

/** The pictures in some groups (e.g. a food's ["cupcake", "pizza"]). */
export function imagesInGroups(groups: string[]): ResolvedImage[] {
  const want = new Set(groups);
  return resolveImages().filter((i) => want.has(imageGroup(i.key)));
}
