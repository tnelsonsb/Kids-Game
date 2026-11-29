/**
 * The iPad's "safe area": the part of the screen not covered by rounded
 * corners or the home-indicator bar. Values are in CSS pixels.
 * Interactive things (like the parent button) are kept inside it.
 */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function readSafeArea(): Insets {
  const probe = document.getElementById('safe-area-probe');
  if (!probe) return { top: 0, right: 0, bottom: 0, left: 0 };
  const s = getComputedStyle(probe);
  return {
    top: parseFloat(s.paddingTop) || 0,
    right: parseFloat(s.paddingRight) || 0,
    bottom: parseFloat(s.paddingBottom) || 0,
    left: parseFloat(s.paddingLeft) || 0,
  };
}
