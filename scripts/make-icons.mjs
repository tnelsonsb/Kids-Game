// Turns one 3D picture (art/icon/<name>.png, made by `npm run make-pictures -- icon.`) into every icon:
// the app's, the website's, and the launch screen.
// Run with:  npm run icons
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

/** The chosen picture. The others in art/icon/ are 'hard-hat' and 'train': change the name and run this again. */
const ICON = 'fire-truck';
const photo = readFileSync(`art/icon/${ICON}.png`).toString('base64');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><image width="1024" height="1024" href="data:image/png;base64,${photo}"/></svg>`;
mkdirSync('public/icons', { recursive: true });

/** The picture made smaller: every new dot is the average of all the old dots it covers (stays smooth). */
function smaller(size) {
  const from = new Resvg(svg, { fitTo: { mode: 'width', value: 1024 } }).render();
  const old = from.pixels;
  const k = 1024 / size;
  const pixels = Buffer.alloc(size * size * 4, 255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0];
      let all = 0;
      for (let v = Math.floor(y * k); v < (y + 1) * k; v++) {
        const high = Math.min(v + 1, (y + 1) * k) - Math.max(v, y * k);
        for (let u = Math.floor(x * k); u < (x + 1) * k; u++) {
          const part = high * (Math.min(u + 1, (x + 1) * k) - Math.max(u, x * k));
          for (let c = 0; c < 3; c++) sum[c] += old[(v * 1024 + u) * 4 + c] * part;
          all += part;
        }
      }
      for (let c = 0; c < 3; c++) pixels[(y * size + x) * 4 + c] = Math.round(sum[c] / all);
    }
  }
  return { width: size, height: size, pixels };
}

function render(size, file) {
  writeFileSync(`public/icons/${file}`, rgbPng(smaller(size)));
  console.log('wrote', file);
}

render(180, 'icon-180.png'); // iPad/iPhone home screen
render(192, 'icon-192.png');
render(512, 'icon-512.png');
render(512, 'icon-maskable-512.png'); // (the one Android cuts into shapes: the sky and truck reach the edges, Bear's face stays inside)

// ---------------------------------------------------------------------------
// The App Store app's pictures (Capacitor project in ios/). Apple refuses an app
// icon that has a see-through layer, so these are saved as plain RGB PNGs.
// ---------------------------------------------------------------------------
import { deflateSync } from 'node:zlib';
import { existsSync } from 'node:fs';

/** A PNG with no transparency layer at all (colour type 2 = RGB). */
function rgbPng(rendered) {
  const { width, height, pixels } = rendered;
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0; // no filter on this row
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const o = y * (width * 3 + 1) + 1 + x * 3;
      raw[o] = pixels[i];
      raw[o + 1] = pixels[i + 1];
      raw[o + 2] = pixels[i + 2];
    }
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // 8 bits per colour
  header[9] = 2; // RGB, no alpha
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const IOS = 'ios/App/App/Assets.xcassets';
if (existsSync(IOS)) {
  // App icon: one 1024 x 1024 picture; iPadOS makes every smaller size from it.
  writeFileSync(`${IOS}/AppIcon.appiconset/AppIcon-512@2x.png`, rgbPng(new Resvg(svg, { fitTo: { mode: 'width', value: 1024 } }).render()));
  console.log('wrote app icon (1024, no transparency)');

  // Launch screen: shown for a moment while the app opens. The game's warm background
  // with the icon picture in the middle (it's cropped to fit, so the middle is what counts).
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const splash = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732">
    <rect width="2732" height="2732" fill="#ffd9a8"/>
    <clipPath id="round"><rect x="966" y="966" width="800" height="800" rx="180"/></clipPath>
    <g clip-path="url(#round)"><g transform="translate(966 966) scale(${800 / 1024})">${inner}</g></g>
  </svg>`;
  const png = rgbPng(new Resvg(splash, { fitTo: { mode: 'width', value: 2732 } }).render());
  for (const f of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
    writeFileSync(`${IOS}/Splash.imageset/${f}`, png);
  }
  console.log('wrote launch screen');
}
