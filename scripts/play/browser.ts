/**
 * Drives the real game in an invisible Edge or Chrome, for scripts that play it (play-all.ts) or
 * photograph it (store-shots.ts). It only talks to this PC's own copy of the game.
 */
import { type ChildProcess, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const EXE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/**
 * What the page gets to play with. Time stands still between steps: `adv(ms)` moves the game on,
 * as fast as the PC can. Touches are real mouse events at stage places (1600 x 1200).
 */
const HELPERS = `(() => {
  const w = window, G = w.game;
  let clk = performance.now(); const base = Date.now() - clk;
  w.S = (k) => G.scene.getScene(k);
  w.freeze = () => { G.loop.sleep(); Date.now = () => base + clk; };
  // (QUICK = only draw the last few pictures: for taking photos in a big size.)
  w.adv = (ms) => { for (let i = Math.round(ms / 16.6); i > 0; i--) { clk += 16.6; if (w.QUICK && i > 3) G.headlessStep(clk, 16.6); else G.step(clk, 16.6); } };
  w.act = (k) => S(k).sys.settings.status === 5;
  w.now = () => G.scene.scenes.find((s) => s.sys.settings.status === 5 && s.scene.key !== 'ParentLayer');
  w.ev = (t, x, y) => { const c = G.canvas, r = c.getBoundingClientRect(), v = now()?.cameras.main.worldView ?? { x: 0, y: 0, width: 1600, height: 1200 };
    c.dispatchEvent(new MouseEvent(t, { clientX: r.left + ((x - v.x) / v.width) * r.width, clientY: r.top + ((y - v.y) / v.height) * r.height, button: 0, buttons: t === 'mouseup' ? 0 : 1, bubbles: true })); };
  w.tap = (x, y) => { ev('mousedown', x, y); adv(50); ev('mouseup', x, y); adv(50); };
  w.drag = (a, b, c, d, n = 8) => { ev('mousedown', a, b); adv(33); for (let i = 1; i <= n; i++) { ev('mousemove', a + ((c - a) * i) / n, b + ((d - b) * i) / n); adv(17); } ev('mouseup', c, d); adv(33); };
  w.until = async (f, ms = 25000) => { const e = performance.now() + ms; while (performance.now() < e && !f()) { adv(50); await new Promise((r) => setTimeout(r, 15)); } return !!f(); };
  w.pictures = (s, key) => { const out = []; const look = (l) => l.forEach((o) => { if (o.texture?.key === key && o.visible) out.push(o); if (o.list) look(o.list); }); look(s.children.list); return out; };
  // Taps the real tile with this picture, and waits for what it opens.
  w.open = async (from, tile, to) => { await until(() => act(from) && pictures(S(from), tile).length); adv(1800); const t = pictures(S(from), tile)[0]; tap(t.x, t.y); return until(() => !act(from) && (to ? act(to) : now() && now().scene.key !== 'Loading')); };
  // From a menu into a menu inside it (the same screen, for another world).
  w.openInner = async (world) => { await until(() => act('Hub') && pictures(S('Hub'), 'ui.world-' + world).length); adv(1800); const t = pictures(S('Hub'), 'ui.world-' + world)[0]; tap(t.x, t.y); await until(() => !act('Hub')); return until(() => act('Hub') && G.registry.get('currentWorld') === world); };
  document.querySelectorAll('body > *').forEach((e) => { if (/^fps:/.test(e.textContent)) e.style.display = 'none'; });
})()`;

export class Browser {
  private kid!: ChildProcess;
  private home = mkdtempSync(path.join(tmpdir(), 'play-'));
  private ws!: WebSocket;
  private n = 0;
  private asked = new Map<number, { ok: (v: any) => void; no: (e: Error) => void }>();
  /** Everything that went wrong in the page. */
  readonly errors: string[] = [];

  async start(width: number, height: number, sharp = 1): Promise<this> {
    if (!EXE) throw new Error('Edge or Chrome is needed');
    this.kid = spawn(EXE, ['--headless=new', '--no-first-run', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--mute-audio', '--disable-background-timer-throttling', '--remote-debugging-port=0', `--user-data-dir=${this.home}`, 'about:blank'], { stdio: 'ignore' });
    const file = path.join(this.home, 'DevToolsActivePort');
    for (let i = 0; i < 100 && !existsSync(file); i++) await wait(100);
    await wait(200);
    const port = readFileSync(file, 'utf8').split('\n')[0];
    const page = ((await (await fetch(`http://127.0.0.1:${port}/json`)).json()) as Array<{ type: string; webSocketDebuggerUrl: string }>).find((p) => p.type === 'page')!;
    this.ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok) => (this.ws.onopen = ok));
    this.ws.onmessage = (m) => {
      const d = JSON.parse(m.data as string);
      if (d.id) {
        const a = this.asked.get(d.id)!;
        this.asked.delete(d.id);
        if (d.error) a.no(new Error(d.error.message));
        else a.ok(d.result);
      } else if (d.method === 'Runtime.exceptionThrown') this.errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
      else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') this.errors.push(d.params.args.map((a: any) => a.value ?? a.description).join(' '));
      else if (d.method === 'Network.loadingFailed' && !d.params.canceled) this.errors.push(`not loaded: ${d.params.errorText} (${d.params.type})`);
    };
    await Promise.all([this.send('Runtime.enable'), this.send('Page.enable'), this.send('Network.enable')]);
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: sharp, mobile: false });
    return this;
  }

  send(method: string, params: object = {}): Promise<any> {
    const id = ++this.n;
    return new Promise((ok, no) => {
      this.asked.set(id, { ok, no });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  /** Runs this in the page (it may wait) and gives back its answer. */
  async run<R = unknown>(code: string): Promise<R> {
    const r = await this.send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value as R;
  }

  /** Opens the game and waits for its home screen. */
  async game(url: string, quick = false): Promise<void> {
    await this.send('Page.navigate', { url: `${url}?debug` });
    for (let i = 0; ; i++) {
      await wait(300);
      if (await this.run<boolean>(`return !!window.game?.scene?.getScene('Home') && window.game.scene.isActive('Home')`).catch(() => false)) break;
      if (i > 200) throw new Error('the home screen never came');
    }
    await this.run(`window.QUICK = ${quick}; ${HELPERS}; freeze();`);
  }

  async photo(): Promise<Buffer> {
    return Buffer.from((await this.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data as string, 'base64');
  }

  async stop(): Promise<void> {
    // (It may close before it has answered: don't wait for that forever.)
    await Promise.race([this.send('Browser.close').catch(() => undefined), wait(2000)]);
    this.kid.kill();
    await wait(800);
    try { rmSync(this.home, { recursive: true, force: true }); } catch { /* the browser is still letting go of it */ }
  }
}
