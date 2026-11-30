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
import { IMAGES, type ImageEntry } from './imageList';

export { IMAGES, type ImageEntry };

const found = import.meta.glob('../assets/images/**/*.{svg,png,webp,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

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
