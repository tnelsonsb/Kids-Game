// Writes Docs/<WORLD>_WORDS.md: every voice line of a world on one page, for the owner to read
// and approve before the recordings are bought. Run: node scripts/world-words.ts hero   (or city)
// Add --listen for a page that plays every recording (tools/voicegen/samples/<world>-listen.html, stays on this PC).
import { readFileSync, writeFileSync } from 'node:fs';
import { clipLines, voiceGroups } from './voiceSources.ts';

const WORLDS = {
  city: { name: 'Bear City', games: ['Garbage truck', 'Fire rescue', 'Train yard', 'Airport'] },
  hero: { name: 'Whoosh Squad', games: ['Rooftop swing', 'Zip line', 'Special delivery', 'Window wash', 'Giggle gang', 'Skate park', 'Hide seek', 'Bubble pop', 'Sky rescue', 'Starry night', 'Rainbow painter', 'Baby birds', 'Super strong', 'Stack smash', 'Moving day', 'Tug of war'] },
};
const key = process.argv[2] as keyof typeof WORLDS;
if (!WORLDS[key]) throw new Error(`Which world? ${Object.keys(WORLDS).join(' or ')}`);
const { name, games } = WORLDS[key];
const STEP: Record<string, string> = { collect: 'Collect the bins', crush: 'Crush', tip: 'Tip it out', sort: 'Sort', item: 'Things to sort', ready: 'Get ready', drive: 'Drive', ladder: 'Rescue with the ladder', spray: 'Spray', hitch: 'Hook on the cars', car: 'The cars', load: 'Load and count', ride: 'Ride', arrive: 'Arrive', bags: 'Bags', board: 'Board', takeoff: 'Take off', fly: 'Fly', land: 'Land', suit: 'Suit up', go: 'Go', stars: 'Catch stars', teddy: 'Rescue the teddies', lights: 'Light the city', phone: 'Ring, ring', chase: 'Chase', peek: 'Peekaboo', give: 'Give it back', party: 'Party', ducks: 'Catch the ducklings', rain: 'Rain cloud', home: 'Home', bus: 'Lift the bus', road: 'Clear the road', donut: 'Stop the donut', bridge: 'Hold the bridge', jam: 'The jam jar', loop: 'The silly ride', door: 'The clues', frogs: 'The hopping parcel', guest: 'Who is inside', bath: 'The last window', piece: 'The pieces', bounce: 'The trampoline', leaf: 'The silly mole', blow: 'Blow bubbles', lots: 'Bubbles everywhere', giant: 'The giant bubble', find: 'Which star', count: 'Counting on', guess: 'Guess the picture', pic: 'The pictures', moon: 'The sleepy moon', want: 'The stripe', need: 'What to mix', dip: 'A color', mix: 'Mixing', sneeze: 'The sneeze', pick: 'Pick them up', nest: 'Fly them home', big: 'The big bird', feed: 'Bedtime berries', add: 'What goes on the tower', poke: 'One gentle poke', box: 'The snoring box', pack: 'Pack the truck', rooms: 'The new house', sofa: 'The silly sofa', pull: 'Pull the rope', call: 'Call the friends', war: 'All together', mud: 'In the mud' };
const groups = await voiceGroups();
const shared = Object.fromEntries(Object.entries(groups[0].lines).filter(([id]) => id === `world.${key}` || id.startsWith(`${key}.`)));
const parts = [{ title: `${name} (world and hub)`, lines: shared }, ...games.map((t) => groups.find((g) => g.title === t)!)];
let clips = 0;
let letters = 0;
let body = '';
for (const p of parts) {
  const all = Object.values(clipLines(p.lines));
  clips += all.length;
  letters += all.join('').length;
  body += `\n## ${p.title} (${all.length} clips)\n`;
  let step: string | undefined;
  for (const [id, text] of Object.entries(p.lines)) {
    const bits = id.split('.');
    const now = bits.length > 2 ? (STEP[bits[1]] ?? bits[1]) : 'Start and end';
    if (now !== step) body += `\n**${now}**\n\n`;
    step = now;
    body += `- ${[text].flat().map((t) => `“${t}”`).join(' · ')}  \`${id}\`\n`;
  }
}
writeFileSync(`Docs/${key.toUpperCase()}_WORDS.md`, `# ${name}: the words to approve

${clips} clips, about ${letters} letters. Lines side by side are different ways of saying the same thing: the game picks one.
\`{name}\` is the child's name; it is left out neatly when no name is set. The small code is the line's file name.
(Made by scripts/world-words.ts. Change the words in src/activities/<game>/voice.ts, not here.)
${body}`);
console.log(`${clips} clips, ${letters} letters`);

if (process.argv.includes('--listen')) {
  const esc = (t: string) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  let html = '';
  for (const p of parts) {
    html += `<h2>${esc(p.title)}</h2>`;
    for (const [id, text] of Object.entries(clipLines(p.lines))) {
      const mp3 = readFileSync(`src/assets/voice/${id}.mp3`).toString('base64');
      html += `<section><p>${esc(text)}</p><audio controls preload="none" src="data:audio/mpeg;base64,${mp3}"></audio><code>${id}</code></section>`;
    }
  }
  writeFileSync(`tools/voicegen/samples/${key}-listen.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name} voice</title>
<style>body{font:18px system-ui;max-width:760px;margin:24px auto;padding:0 16px;background:#fff8ec;color:#4a2c1d}section{background:#fff;border-radius:12px;padding:12px 16px;margin:10px 0}p{margin:0 0 8px}audio{width:100%}code{font-size:13px;opacity:.6}button{font:inherit;padding:10px 18px;border-radius:12px;border:0;background:#4c9a56;color:#fff;position:sticky;top:8px}.on{outline:4px solid #4c9a56}</style>
<h1>${name} voice: ${clips} clips</h1><p>Tap one, or play them all in a row. Note the small name under any line you want recorded again.</p><button>Play all from here</button>${html}
<script>const a=[...document.querySelectorAll('audio')];let row=false,at=0;a.forEach((x,i)=>{x.onplay=()=>{a.forEach(y=>y!==x&&y.pause());at=i;document.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));x.parentElement.classList.add('on')};x.onended=()=>{if(row&&a[i+1]){a[i+1].play();a[i+1].parentElement.scrollIntoView({block:'center',behavior:'smooth'})}}});const b=document.querySelector('button');b.onclick=()=>{row=!row;b.textContent=row?'Stop':'Play all from here';row?a[at].play():a[at].pause()}</script></html>`);
  console.log(`Listen: tools/voicegen/samples/${key}-listen.html`);
}
