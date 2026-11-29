// Turns art/icon.svg into the PNG icons the iPad home screen needs.
// Run with:  npm run icons
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const svg = readFileSync('art/icon.svg', 'utf8');
mkdirSync('public/icons', { recursive: true });

function render(size, file, padding = 0) {
  // "Maskable" icons get extra margin so Android/iOS can crop them into shapes.
  const source = padding
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#ffb46b"/><g transform="translate(${padding} ${padding}) scale(${(1024 - padding * 2) / 1024})">${svg}</g></svg>`
    : svg;
  const png = new Resvg(source, { fitTo: { mode: 'width', value: size } }).render().asPng();
  writeFileSync(`public/icons/${file}`, png);
  console.log('wrote', file);
}

render(180, 'icon-180.png'); // iPad/iPhone home screen
render(192, 'icon-192.png');
render(512, 'icon-512.png');
render(512, 'icon-maskable-512.png', 110);
