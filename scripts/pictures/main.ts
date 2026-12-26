import { ReliefMaker } from './relief';

/**
 * Runs in an invisible browser, started by scripts/make-pictures.ts: makes the finished 3D
 * pictures one by one and hands each to that script to save.
 */
interface Job { key: string; kind: 'relief' | 'scene'; svg?: string; scale: number }

const say = (text: string) => fetch('/__say', { method: 'POST', body: text });

async function save(key: string, canvas: HTMLCanvasElement): Promise<void> {
  const blob = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), /^(icon|hero)\./.test(key) ? 'image/png' : 'image/webp', 0.9));
  await fetch(`/__save?key=${key}`, { method: 'POST', body: blob });
}

async function run(): Promise<void> {
  const jobs = (await (await fetch(`/__jobs${location.search}`)).json()) as Job[];
  let relief: ReliefMaker | undefined;
  for (const j of jobs) {
    try {
      if (j.kind === 'relief') await save(j.key, (relief ??= new ReliefMaker()).make(j.svg!, j.scale));
      else if (j.key.startsWith('hero.')) await save(j.key, await (await import('./heroes')).makeHeroPicture(j.key));
      else await save(j.key, await (await import('./scenes')).makeScene(j.key, j.scale));
    } catch (err) {
      await say(`FAILED ${j.key}: ${(err as Error).stack}`);
    }
  }
}
run().catch((e) => say(`FAILED: ${(e as Error).stack}`)).finally(() => fetch('/__done', { method: 'POST' }));
