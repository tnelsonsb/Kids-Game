// Art helpers (see ASSETS.md and PROMPTS.md):
//
//   npm run art-import    clean up every image in art-inbox/ and put it in the game
//   npm run art-prompts   rewrite PROMPTS.md (the Gemini prompt pack) from scripts/art-prompts.ts
//
// art-import needs the private toolbox in tools/voicegen (Python + Pillow); it's not on GitHub.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { IMAGES } from '../src/manifests/imageList.ts';
import { BATCHES, CUTOUT_BG, SHEET, STYLE } from './art-prompts.ts';

const command = process.argv[2];

if (command === 'prompts') writePrompts();
else if (command === 'import') runImport();
else {
  console.error('Use: node scripts/art.ts import | prompts');
  process.exit(1);
}

function fullPrompt(b: (typeof BATCHES)[number]): string {
  if (b.edit) return b.prompt;
  const parts = [b.prompt];
  if (b.sheet) parts.push(SHEET.replace('{cols}', String(b.sheet.cols)).replace('{rows}', String(b.sheet.rows)));
  parts.push(STYLE);
  if (!b.background) parts.push(CUTOUT_BG);
  return parts.join(' ');
}

function writePrompts(): void {
  let md = `# Gemini Prompt Pack

Copy-paste prompts for making all the game's art in **Gemini** (or any image tool that accepts
reference images). Work top to bottom: later prompts use earlier results as style references.

## For every prompt
1. In Gemini, **upload** the picture named under *Upload*, then **paste** the prompt.
2. If the result isn't right, say what to change ("arms lower", "less shiny", "same size as before")
   or regenerate. Only keep pictures you're happy with.
3. **Download** it and save it into the \`art-inbox/\` folder (inside the project) with **exactly** the
   name under *Save as*. (Any image type is fine: PNG, JPG, WebP.)
4. When you've saved one or several, run \`npm run art-import\`. It removes the magenta background,
   cleans stray specks, cuts sheets into single pictures, sizes everything and puts it in the game.
5. Check the results at \`?gallery\` (see ASSETS.md), then play.

Tips:
- The magenta background is on purpose: it's a color that appears nowhere in the art, so the
  import can cut everything out perfectly (even white things like the chef's coat).
- For a **sheet** (several items in one picture), the items must not touch. If Gemini squeezes
  them together, ask for "more space between the items".
- Edits ("keep everything identical, only…") should stay the same size and framing; if Gemini
  zooms or moves things, say "same framing as the uploaded image".

`;
  BATCHES.forEach((b, i) => {
    md += `\n---\n\n## ${i + 1}. ${b.title}\n\n**Save as:** \`${b.saveAs}\`\n\n`;
    if (b.upload) md += `**Upload first:** ${b.upload}\n\n`;
    md += `**Prompt:**\n\n\`\`\`text\n${fullPrompt(b)}\n\`\`\`\n`;
    if (b.sheet) {
      const names = b.sheet.items.map((k) => (k ? `\`${k.split('.')[1]}\`` : '(empty)'));
      md += `\n*Becomes:* ${names.join(', ')}\n`;
    }
  });
  md += `\n---\n\nNot in this pack yet (they stay as the built-in drawings for now): oven door and timer,
sauce pot and topping bins (two-piece items), the pointing hand, small effects (flour puff,
steam, cheese bubble, crumbs), and the parent gear.\n`;
  writeFileSync('PROMPTS.md', md);
  console.log(`wrote PROMPTS.md (${BATCHES.length} prompts)`);
}

function runImport(): void {
  const PYTHON = 'tools/voicegen/.venv/Scripts/python.exe';
  if (!existsSync(PYTHON)) {
    console.error('The art toolbox is missing (tools/voicegen with Pillow). Ask Claude to set it up again.');
    process.exit(1);
  }
  mkdirSync('art-inbox', { recursive: true });
  mkdirSync('tools/voicegen', { recursive: true });
  writeFileSync('tools/voicegen/art-specs.json', JSON.stringify({ images: IMAGES, batches: BATCHES }, null, 1));
  const result = spawnSync(PYTHON, ['scripts/art_import.py', 'tools/voicegen/art-specs.json', ...process.argv.slice(3)], {
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    stdio: 'inherit',
  });
  process.exit(result.status ?? 1);
}
