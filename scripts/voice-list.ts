// Writes VOICE_LINES.md: every line the game says, with the exact file name to
// record it as. Run with:  npm run voice-list
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { clipLines, voiceGroups } from './voiceSources.ts';

// Lines with several ways of saying them get one row (and one file) per way: id, id~2, id~3.
const groups: Array<[string, Record<string, string>]> = (await voiceGroups()).map((g) => [g.title, clipLines(g.lines)]);

const dir = 'src/assets/voice';
// Clips made by `npm run make-voice` are listed in _generated.json; anything else is yours.
const generated = new Set<string>(
  existsSync(`${dir}/_generated.json`) ? Object.keys(JSON.parse(readFileSync(`${dir}/_generated.json`, 'utf8'))) : [],
);
const recorded = new Set(
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => /\.(m4a|mp3|wav|aac)$/.test(f))
        // .m4a/.wav/.aac are always yours; an .mp3 is yours unless make-voice made it.
        .filter((f) => !f.endsWith('.mp3') || !generated.has(f.slice(0, -4)))
        .map((f) => f.replace(/\.(m4a|mp3|wav|aac)$/, ''))
    : [],
);

let md = `# Voice Lines

Everything the game says out loud. To replace the robot voice with yours:

1. Record the line (the iPhone **Voice Memos** app is perfect). Speak slowly and cheerfully,
   leave a tiny pause at the start and end.
2. Save/share it as **exactly** the file name shown (e.g. \`pizza.intro.m4a\`).
3. Put it in \`src/assets/voice/\`. That's it. The game uses it automatically.

Some lines have a few ways of saying them (\`id.m4a\`, \`id~2.m4a\`, ...): the game picks one at
random each time, so it doesn't sound the same over and over. Record as many as you like.

\`{name}\` = your child's name (set in the parent settings). When you record those lines, just
say the name, or leave it out to keep them usable for any child.

Lines without your own recording use the generated "teacher" voice (\`npm run make-voice\`).
🎙 = your recording, 🤖 = generated voice, blank = device's built-in voice.

Recorded by you so far: **${recorded.size}** of ${groups.reduce((n, [, g]) => n + Object.keys(g).length, 0)}.
(Refresh this list with \`npm run voice-list\`.)
`;

for (const [title, lines] of groups) {
  md += `\n## ${title}\n\n| Voice | File name | Words |\n|---|---|---|\n`;
  for (const [id, text] of Object.entries(lines)) {
    const mark = recorded.has(id) ? '🎙' : generated.has(id) ? '🤖' : '';
    md += `| ${mark} | \`${id}.m4a\` | ${text.replaceAll('|', '\\|')} |\n`;
  }
}

writeFileSync('VOICE_LINES.md', md);
console.log('wrote VOICE_LINES.md');
