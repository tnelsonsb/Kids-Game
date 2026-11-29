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

export function installTouchFilter(): void {
  const ignored = new Set<number>();

  const isPalm = (t: Touch) => Math.max(t.radiusX || 0, t.radiusY || 0) > PALM_RADIUS;

  const filter = (e: TouchEvent) => {
    let allIgnored = e.changedTouches.length > 0;
    for (const t of Array.from(e.changedTouches)) {
      if (e.type === 'touchstart' && isPalm(t)) ignored.add(t.identifier);
      if (!ignored.has(t.identifier)) allIgnored = false;
      if (e.type === 'touchend' || e.type === 'touchcancel') {
        // forget it after this event has been filtered
        queueMicrotask(() => ignored.delete(t.identifier));
      }
    }
    if (allIgnored) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  };

  // "capture: true" on window means this runs before the game's own listeners.
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) {
    window.addEventListener(type, filter, { capture: true, passive: false });
  }
}
