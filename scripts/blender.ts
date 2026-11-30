// 3D test art (see scripts/blender/chef3d.py):
//
//   npm run blender-lab            render the 3D chef + food and pack them for the game (?lab)
//   npm run blender-lab -- quick   a fast, rough preview (few frames, fewer samples)
//
// Needs the private Blender copy in tools/blender (not on GitHub).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';

const dir = existsSync('tools/blender') ? readdirSync('tools/blender').find((d) => d.startsWith('blender-')) : undefined;
const BLENDER = dir && `tools/blender/${dir}/blender.exe`;
if (!BLENDER || !existsSync(BLENDER)) {
  console.error('Blender is missing (tools/blender). Ask Claude to set it up again.');
  process.exit(1);
}
const PYTHON = 'tools/voicegen/.venv/Scripts/python.exe';
const extra = process.argv.slice(2);
const renders = extra.includes('quick') ? 'tools/blender/renders-quick' : 'tools/blender/renders';

const run = (cmd: string, args: string[]) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run(BLENDER, ['-b', '--factory-startup', '-P', 'scripts/blender/chef3d.py', '--', renders, ...extra]);
run(PYTHON, ['scripts/blender/pack.py', renders, 'tools/blender/sheets']); // not used by the game
