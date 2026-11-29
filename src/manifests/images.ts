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
export interface ImageEntry {
  width: number;
  height: number;
}

export const IMAGES: Record<string, ImageEntry> = {
  // shared UI
  'ui.playButton': { width: 360, height: 360 },
  'ui.hand': { width: 150, height: 190 },
  'ui.star': { width: 90, height: 86 },
  'bg.kitchen': { width: 2000, height: 1400 },

  // M1 test kitchen
  'test.tomato': { width: 150, height: 150 },
  'test.plate': { width: 440, height: 330 },
  'test.bowl': { width: 420, height: 260 },
};

const found = import.meta.glob('../assets/images/**/*.{svg,png,webp}', {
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
    const key = rel.replace(/\.[^.]+$/, '').replaceAll('/', '.');
    const isRaster = !rel.endsWith('.svg');
    if (!byKey[key] || isRaster) byKey[key] = url;
  }
  const out: ResolvedImage[] = [];
  for (const [key, entry] of Object.entries(IMAGES)) {
    const url = byKey[key];
    if (!url) {
      console.warn(`[images] no file for "${key}"`);
      continue;
    }
    out.push({ key, url, isSvg: url.split('?')[0].endsWith('.svg'), ...entry });
  }
  return out;
}

export function imageSize(key: string): ImageEntry {
  return IMAGES[key] ?? { width: 100, height: 100 };
}
