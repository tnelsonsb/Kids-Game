import type Phaser from 'phaser';

/**
 * Developer-only info box. Shows when the address ends in ?debug
 * (e.g. http://192.168.1.20:5173/?debug). Kids never see it.
 */
export function installDebugOverlay(game: Phaser.Game, info: () => Record<string, string>, appContext?: unknown): void {
  if (!new URLSearchParams(location.search).has('debug')) return;
  // Handy for automated testing from the browser console.
  Object.assign(window, { game, app: appContext });
  const box = document.createElement('div');
  box.style.cssText =
    'position:fixed;left:calc(env(safe-area-inset-left) + 8px);top:calc(env(safe-area-inset-top) + 8px);z-index:20;' +
    'font:12px/1.4 ui-monospace,Menlo,monospace;background:rgba(0,0,0,.6);color:#fff;padding:6px 8px;border-radius:6px;pointer-events:none;white-space:pre';
  document.body.appendChild(box);
  const showVoices = new URLSearchParams(location.search).has('voices');
  setInterval(() => {
    const lines = { fps: game.loop.actualFps.toFixed(0), ...info() };
    box.textContent =
      Object.entries(lines)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n') + (showVoices ? '\n\n' + listVoices() : '');
  }, 500);
}

/** Every English voice the device offers to web pages (add &voices to the address). */
function listVoices(): string {
  if (!('speechSynthesis' in window)) return 'no speech support';
  const english = speechSynthesis
    .getVoices()
    .filter((v) => v.lang?.toLowerCase().startsWith('en'))
    .map((v) => {
      const id = v.voiceURI.replace(/^com\.apple\.(speech\.synthesis\.)?voice\./, '');
      return `${v.default ? '*' : ' '} ${v.name} (${v.lang})  ${id}`;
    });
  return `English voices (${english.length}):\n` + english.join('\n');
}
