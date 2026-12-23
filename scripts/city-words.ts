// Writes Docs/CITY_WORDS.md: every Bear City voice line on one page, for the owner to read
// and approve before the recordings are bought. Run: node scripts/city-words.ts
import { writeFileSync } from 'node:fs';
import { clipLines, voiceGroups } from './voiceSources.ts';

const GAMES = ['Garbage truck', 'Fire rescue', 'Train yard', 'Airport'];
const STEP: Record<string, string> = { collect: 'Collect the bins', crush: 'Crush', tip: 'Tip it out', sort: 'Sort', item: 'Things to sort', ready: 'Get ready', drive: 'Drive', ladder: 'Rescue with the ladder', spray: 'Spray', hitch: 'Hook on the cars', car: 'The cars', load: 'Load and count', ride: 'Ride', arrive: 'Arrive', bags: 'Bags', board: 'Board', takeoff: 'Take off', fly: 'Fly', land: 'Land' };
const groups = await voiceGroups();
const shared = Object.fromEntries(Object.entries(groups[0].lines).filter(([id]) => id === 'world.city' || id.startsWith('city.')));
const parts = [{ title: 'Bear City (world and hub)', lines: shared }, ...GAMES.map((t) => groups.find((g) => g.title === t)!)];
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
writeFileSync('Docs/CITY_WORDS.md', `# Bear City: the words to approve

${clips} clips, about ${letters} letters. Lines side by side are different ways of saying the same thing: the game picks one.
\`{name}\` is the child's name; it is left out neatly when no name is set. The small code is the line's file name.
(Made by scripts/city-words.ts. Change the words in src/activities/<game>/voice.ts, not here.)
${body}`);
console.log(`${clips} clips, ${letters} letters`);
