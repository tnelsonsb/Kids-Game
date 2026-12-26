import { app } from '../../app/context';
import { allActivities } from '../../app/registry';
import type { PuzzleSetting } from '../../services/settings/SettingsService';
import { levelCounter } from '../puzzle/levels';
import './parent.css';

/**
 * GROWN-UPS ONLY: the parental gate and the settings screen.
 *
 * Built as a normal web page laid over the game (real sliders, a real text
 * box), because only adults see it. Reading is required on purpose. That's
 * what keeps toddlers out (Apple's Kids Category asks for exactly this).
 */
export type PanelResult = 'closed' | 'endBreak';

const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const LIMITS = [0, 10, 15, 20, 30, 45, 60];
const PUZZLES: Array<[PuzzleSetting, string]> = [['easy', 'Easy'], ['auto', 'Automatic'], ['tricky', 'Tricky']];
const LEVEL_NAMES = ['', 'easy', 'medium', 'tricky'];
const IDLE_CLOSE_MS = 45_000;

let openPromise: Promise<PanelResult> | null = null;

/** Shows the gate; if passed, the settings. Resolves when closed. */
export function openParentPanel(): Promise<PanelResult> {
  if (openPromise) return openPromise;
  openPromise = new Promise<PanelResult>((resolve) => {
    const root = el('div', { id: 'parent-root' });
    // Keep every touch/click inside this panel away from the game underneath.
    for (const type of ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointerup', 'click']) {
      root.addEventListener(type, (e) => e.stopPropagation());
    }
    document.body.appendChild(root);

    let idleTimer = 0;
    const resetIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => close('closed'), IDLE_CLOSE_MS);
    };
    root.addEventListener('pointerdown', resetIdle, true);
    root.addEventListener('input', resetIdle, true);
    resetIdle();

    const close = (result: PanelResult) => {
      clearTimeout(idleTimer);
      root.remove();
      openPromise = null;
      resolve(result);
    };

    showGate(root, () => showSettings(root, close), () => close('closed'));
  });
  return openPromise;
}

// ---------------------------------------------------------------------------
// The gate: "tap seven, two, nine", written in words, so it needs reading.

function showGate(root: HTMLElement, onPass: () => void, onCancel: () => void): void {
  root.replaceChildren();
  const panel = el('div', { className: 'pr-panel pr-gate' });
  const closeBtn = el('button', { className: 'pr-close', textContent: '×', ariaLabel: 'Close' });
  closeBtn.addEventListener('click', onCancel);

  const title = el('h2', { textContent: 'For grown-ups' });
  const sub = el('p', { className: 'pr-sub', textContent: 'To open the settings, tap these numbers in order:' });
  const challenge = el('p', { className: 'pr-challenge' });
  const dots = el('div', { className: 'pr-dots' });
  const pad = el('div', { className: 'pr-pad' });

  let target: number[] = [];
  let entered: number[] = [];
  const newChallenge = () => {
    target = [];
    while (target.length < 3) {
      const n = 1 + Math.floor(Math.random() * 9);
      if (!target.includes(n)) target.push(n);
    }
    entered = [];
    challenge.replaceChildren(
      ...target.flatMap((n, i) => [el('b', { textContent: WORDS[n] }), document.createTextNode(i < 2 ? ', ' : '')]),
    );
    renderDots();
  };
  const renderDots = () => {
    dots.replaceChildren(...target.map((_, i) => el('span', { className: i < entered.length ? 'on' : '' })));
  };

  // Keypad in shuffled order, so the position can't be learned by watching.
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  for (const d of digits) {
    const b = el('button', { textContent: String(d) });
    b.addEventListener('click', () => {
      entered.push(d);
      if (entered[entered.length - 1] !== target[entered.length - 1]) {
        panel.classList.remove('shake');
        void panel.offsetWidth;
        panel.classList.add('shake');
        newChallenge();
        return;
      }
      renderDots();
      if (entered.length === target.length) onPass();
    });
    pad.appendChild(b);
  }

  panel.append(closeBtn, title, sub, challenge, dots, pad);
  root.appendChild(panel);
  newChallenge();
}

// ---------------------------------------------------------------------------
// Settings

function showSettings(root: HTMLElement, close: (r: PanelResult) => void): void {
  // Grown-up is in: let the music be heard properly while adjusting it.
  app.audio.duckMusic(false);
  root.replaceChildren();
  const s = app.settings.get();
  const panel = el('div', { className: 'pr-panel' });
  const closeBtn = el('button', { className: 'pr-close', textContent: '×', ariaLabel: 'Close' });
  closeBtn.addEventListener('click', () => close('closed'));
  panel.append(closeBtn, el('h2', { textContent: 'Parent settings' }));
  panel.appendChild(el('p', { className: 'pr-sub', textContent: 'Changes save automatically.' }));

  // Break in progress?
  let result: PanelResult = 'closed';
  if (app.playTimer.onBreak) {
    const box = el('div', { className: 'pr-break' });
    const endBtn = el('button', { className: 'pr-btn', textContent: 'End break now' });
    endBtn.addEventListener('click', () => {
      app.playTimer.endBreak();
      result = 'endBreak';
      box.replaceChildren(el('span', { textContent: 'Break ended. Play starts again when you close this.' }));
    });
    box.append(el('span', { textContent: '😴 The "time for a break" screen is showing.' }), endBtn);
    panel.appendChild(box);
  }

  const grid = el('div', { className: 'pr-grid' });

  // Volumes
  grid.append(
    slider('Music volume', s.musicVolume, (v) => app.settings.update({ musicVolume: v })),
    slider('Sound effects volume', s.sfxVolume, (v) => app.settings.update({ sfxVolume: v }), () => app.audio.playSfx('pop')),
  );

  // Voice on/off
  const voiceRow = el('div', { className: 'pr-row' });
  const voiceLabel = el('label', { className: 'pr-switch' });
  const voiceBox = el('input', { type: 'checkbox', checked: s.voiceEnabled });
  voiceBox.addEventListener('change', () => void app.settings.update({ voiceEnabled: voiceBox.checked }));
  voiceLabel.append(voiceBox, document.createTextNode('Spoken instructions'));
  voiceRow.append(voiceLabel, el('div', { className: 'pr-hint', textContent: 'Turn off to play with music and sounds only.' }));
  grid.appendChild(voiceRow);

  // Child's name
  const nameRow = el('div', { className: 'pr-row' });
  const nameInput = el('input', { type: 'text', value: s.childName, maxLength: 20, placeholder: 'e.g. Sam', autocomplete: 'off' });
  nameInput.setAttribute('autocapitalize', 'words');
  nameInput.setAttribute('spellcheck', 'false');
  const nameHint = el('div', { className: 'pr-hint' });
  const updateNameHint = () => {
    const name = nameInput.value.trim();
    nameHint.textContent = !name
      ? 'Used in cheers like "Great job, ___!". Leave empty to skip the name.'
      : app.voice.hasNameClips(name)
        ? `Cheers will say "Great job, ${name}!"`
        : `Saved. To hear "${name}" in the cheers, voice clips with this name need to be made on the computer.`;
  };
  nameInput.addEventListener('input', () => {
    void app.settings.update({ childName: nameInput.value.trim() });
    updateNameHint();
  });
  updateNameHint();
  nameRow.append(el('label', { textContent: "Child's name" }), nameInput, nameHint);
  grid.appendChild(nameRow);

  // Play-time limit
  const limitRow = el('div', { className: 'pr-row' });
  const seg = el('div', { className: 'pr-seg' });
  const limitHint = el('div', { className: 'pr-hint' });
  const renderLimit = () => {
    const current = app.settings.get().playTimeLimitMinutes;
    seg.replaceChildren(
      ...LIMITS.map((m) => {
        const b = el('button', { textContent: m === 0 ? 'Off' : `${m} min`, className: m === current ? 'on' : '' });
        b.addEventListener('click', async () => {
          await app.settings.update({ playTimeLimitMinutes: m });
          renderLimit();
        });
        return b;
      }),
    );
    limitHint.textContent =
      `When time is up, a calm "time for a break" screen appears. ` +
      `Played this session: ${app.playTimer.sessionMinutes} min · today: ${app.playTimer.todayMinutes} min.`;
  };
  renderLimit();
  limitRow.append(el('div', { className: 'pr-label', textContent: 'Play-time limit' }), seg, limitHint);
  grid.appendChild(limitRow);

  // How hard the puzzles are
  const puzzleRow = el('div', { className: 'pr-row' });
  const puzzleSeg = el('div', { className: 'pr-seg' });
  const puzzleHint = el('div', { className: 'pr-hint' });
  const renderPuzzles = () => {
    const current = app.settings.get().puzzles;
    puzzleSeg.replaceChildren(
      ...PUZZLES.map(([id, name]) => {
        const b = el('button', { textContent: name, className: id === current ? 'on' : '' });
        b.addEventListener('click', async () => {
          await app.settings.update({ puzzles: id });
          renderPuzzles();
        });
        return b;
      }),
    );
    const now = allActivities()
      .filter((a) => app.save.count(levelCounter(a.id)))
      .map((a) => `${a.title}: ${LEVEL_NAMES[app.save.count(levelCounter(a.id))]}`);
    puzzleHint.textContent =
      current === 'auto'
        ? `Puzzles get harder after two rounds without help, and easier when a lot of help was needed.${now.length ? ` Now: ${now.join(' · ')}.` : ''}`
        : `Every puzzle stays ${current}. The automatic levels are kept for later.`;
  };
  renderPuzzles();
  puzzleRow.append(el('div', { className: 'pr-label', textContent: 'Puzzles' }), puzzleSeg, puzzleHint);
  grid.appendChild(puzzleRow);

  panel.appendChild(grid);

  // Footer: progress + reset + done
  const footer = el('div', { className: 'pr-footer' });
  const info = el('div', { className: 'pr-info' });
  const renderInfo = () => {
    const p = app.save.progress;
    const made = Object.entries(p.counters)
      .filter(([k]) => k.endsWith('.made'))
      .reduce((n, [, v]) => n + v, 0);
    info.textContent = `Stickers: ${p.stickers.length} · Dishes made: ${made} · Version ${app.version} · Offline: ${app.status.offline}`;
  };
  renderInfo();

  const resetBtn = el('button', { className: 'pr-btn danger', textContent: 'Reset progress' });
  let armed = false;
  let disarm = 0;
  resetBtn.addEventListener('click', async () => {
    if (!armed) {
      armed = true;
      resetBtn.classList.add('armed');
      resetBtn.textContent = 'Tap again to erase stickers';
      disarm = window.setTimeout(() => {
        armed = false;
        resetBtn.classList.remove('armed');
        resetBtn.textContent = 'Reset progress';
      }, 4000);
      return;
    }
    clearTimeout(disarm);
    await app.save.reset();
    resetBtn.classList.remove('armed');
    resetBtn.textContent = 'Progress erased ✓';
    resetBtn.disabled = true;
    renderInfo();
  });

  const doneBtn = el('button', { className: 'pr-btn', textContent: 'Done' });
  doneBtn.addEventListener('click', () => close(result));
  const buttons = el('div', { className: 'pr-actions' });
  buttons.append(resetBtn, doneBtn);
  footer.append(info, buttons);
  panel.appendChild(footer);

  root.appendChild(panel);
}

function slider(label: string, value: number, onChange: (v: number) => void, onRelease?: () => void): HTMLElement {
  const row = el('div', { className: 'pr-row' });
  const input = el('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(value * 100)) });
  input.addEventListener('input', () => onChange(Number(input.value) / 100));
  if (onRelease) input.addEventListener('change', onRelease);
  row.append(el('label', { textContent: label }), input);
  return row;
}

/** Tiny helper: create an element with properties. */
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & Record<string, unknown> = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  return node;
}
