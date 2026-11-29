/**
 * Stops the browser from doing "web page things" that would confuse a toddler:
 * pinch-zoom, double-tap zoom, text selection, long-press menus, scrolling,
 * rubber-band bouncing and pull-to-refresh.
 *
 * (CSS in index.html does most of this. These listeners catch the cases
 * iOS Safari still lets through.)
 */
export function installPageGuards(): void {
  // The grown-ups' panel (#parent-root) is a normal web page: sliders, text box.
  const inParentPanel = (e: Event) => (e.target as Element | null)?.closest?.('#parent-root') != null;
  const prevent = (e: Event) => {
    if (!inParentPanel(e)) e.preventDefault();
  };
  const preventAlways = (e: Event) => e.preventDefault();
  const opts: AddEventListenerOptions = { passive: false };

  // iOS pinch gestures (Safari-specific events).
  document.addEventListener('gesturestart', preventAlways, opts);
  document.addEventListener('gesturechange', preventAlways, opts);
  document.addEventListener('gestureend', preventAlways, opts);

  // Scrolling / bouncing / pull-to-refresh, and multi-finger zoom.
  document.addEventListener('touchmove', prevent, opts);

  // Double-tap zoom.
  document.addEventListener('dblclick', prevent, opts);
  let lastTouchEnd = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      if (inParentPanel(e)) return;
      const now = performance.now();
      if (now - lastTouchEnd < 350) e.preventDefault();
      lastTouchEnd = now;
    },
    opts,
  );

  // Long-press menus, selection, dragging page images.
  document.addEventListener('contextmenu', prevent, opts);
  document.addEventListener('selectstart', prevent, opts);
  document.addEventListener('dragstart', prevent, opts);
}
