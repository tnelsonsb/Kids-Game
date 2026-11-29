/**
 * iOS only allows sound and speech to start from inside a real tap.
 * This listens for taps at the page level (outside the game engine, so it
 * always counts as a "real" tap) and unlocks audio + speech.
 *
 * It keeps listening forever, because iOS can re-lock audio after a phone
 * call, Siri, or the app going to the background.
 */
export function installFirstTapUnlock(unlock: () => void): void {
  const handler = () => unlock();
  for (const type of ['touchend', 'pointerup', 'click', 'keydown'] as const) {
    window.addEventListener(type, handler, { capture: true, passive: true });
  }
}
