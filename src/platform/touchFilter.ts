import type Phaser from 'phaser';

/**
 * Ignores palms and other big blobby touches before the game ever sees them.
 *
 * iPadOS reports roughly how big each touch is (radiusX/radiusY, in screen
 * points). A fingertip is usually under ~25; a resting palm or the side of a
 * hand is much bigger. Those touches are swallowed here.
 *
 * Extra *fingers* are handled by the game itself: it only tracks one touch at a
 * time (see `input.activePointers` in src/main.ts), so a second finger is ignored.
 */
const PALM_RADIUS = 42;

/** Every finger on the screen right now (palms left out), in page pixels. */
const fingers = new Map<number, { x: number; y: number }>();

/**
 * The fingers touching the screen right now, wherever they are. The game itself only
 * follows ONE touch, so a thumb resting on the screen can make it ignore a second
 * finger; the hold-to-go-home button reads this instead, so it always works.
 */
export function screenTouches(): { x: number; y: number }[] {
  return Array.from(fingers.values());
}

export function installTouchFilter(): void {
  const ignored = new Set<number>();

  const isPalm = (t: Touch) => Math.max(t.radiusX || 0, t.radiusY || 0) > PALM_RADIUS;

  const filter = (e: TouchEvent) => {
    const ending = e.type === 'touchend' || e.type === 'touchcancel';
    let allIgnored = e.changedTouches.length > 0;
    for (const t of Array.from(e.changedTouches)) {
      if (e.type === 'touchstart' && isPalm(t)) ignored.add(t.identifier);
      if (!ignored.has(t.identifier)) allIgnored = false;
      if (ending || ignored.has(t.identifier)) fingers.delete(t.identifier);
      else fingers.set(t.identifier, { x: t.pageX, y: t.pageY });
      if (ending) {
        // forget it after this event has been filtered
        queueMicrotask(() => ignored.delete(t.identifier));
      }
    }
    // A lifted finger or palm is ALWAYS passed on, never swallowed. If a palm and a
    // finger land at the same instant they arrive together and the game may already
    // be tracking the palm; swallowing its "lift" would leave the game waiting for it
    // forever, deaf to every later touch (the "frozen buttons" bug, Dec 2026).
    if (allIgnored && !ending) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  };

  // "capture: true" on window means this runs before the game's own listeners.
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) {
    window.addEventListener(type, filter, { capture: true, passive: false });
  }
}

/**
 * Safety net for the same problem: the game follows one touch at a time, and if it
 * ever misses that touch's "lift" (iPadOS sometimes drops one, e.g. during a system
 * swipe), it would ignore the screen from then on. So whenever a new touch starts,
 * any touch the game still thinks is down but that is no longer on the screen is
 * let go first.
 */
export function installStuckTouchGuard(game: Phaser.Game): void {
  window.addEventListener(
    'touchstart',
    (e) => {
      const input = game.input;
      if (!input) return;
      const onScreen = new Set(Array.from(e.touches).map((t) => t.identifier));
      for (const p of input.pointers) {
        if (p.id === 0 || !p.active || onScreen.has(p.identifier)) continue;
        const ghost = { identifier: p.identifier, pageX: e.changedTouches[0]?.pageX ?? 0, pageY: e.changedTouches[0]?.pageY ?? 0, target: game.canvas };
        // (onTouchCancel is Phaser's own handler for a cancelled touch; its type file omits it.)
        (input as unknown as { onTouchCancel(ev: TouchEvent): void }).onTouchCancel({ changedTouches: [ghost], timeStamp: e.timeStamp } as unknown as TouchEvent);
      }
    },
    { capture: true, passive: true },
  );
}
