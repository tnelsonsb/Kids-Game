/**
 * Measures "how much of a circle has been covered" (sauce, cheese, frosting).
 * The circle is split into a grid of small cells; painting marks cells.
 */
export class CoverageGrid {
  private cells: Array<{ x: number; y: number; covered: boolean }> = [];
  private coveredCount = 0;

  constructor(
    readonly radius: number,
    cellSize = 26,
  ) {
    for (let y = -radius; y <= radius; y += cellSize) {
      for (let x = -radius; x <= radius; x += cellSize) {
        if (x * x + y * y <= radius * radius) this.cells.push({ x, y, covered: false });
      }
    }
  }

  /** Mark everything within `r` of (x, y) (dish-local coordinates). Returns the new fraction. */
  mark(x: number, y: number, r: number): number {
    const r2 = r * r;
    for (const c of this.cells) {
      if (c.covered) continue;
      const dx = c.x - x;
      const dy = c.y - y;
      if (dx * dx + dy * dy <= r2) {
        c.covered = true;
        this.coveredCount++;
      }
    }
    return this.fraction;
  }

  get fraction(): number {
    return this.cells.length ? this.coveredCount / this.cells.length : 1;
  }

  /** Cells not yet covered (used to tidy up the last bits automatically). */
  uncovered(): Array<{ x: number; y: number }> {
    return this.cells.filter((c) => !c.covered);
  }
}
