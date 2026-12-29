/** A box full of cells: what fits where, and can the rest still go in? (For the tricky truck.) */
export type Size = readonly [w: number, h: number];
export interface Spot {
  c: number;
  r: number;
}

export class Cells {
  readonly cols: number;
  readonly rows: number;
  private full = new Set<number>();

  constructor(cols: number, rows: number) {
    this.cols = cols;
    this.rows = rows;
  }

  private cells([w, h]: Size, { c, r }: Spot): number[] {
    return Array.from({ length: w * h }, (_, i) => (r + Math.floor(i / w)) * this.cols + c + (i % w));
  }
  fits(size: Size, s: Spot): boolean {
    return s.c >= 0 && s.r >= 0 && s.c + size[0] <= this.cols && s.r + size[1] <= this.rows && this.cells(size, s).every((n) => !this.full.has(n));
  }
  fill(size: Size, s: Spot): void {
    for (const n of this.cells(size, s)) this.full.add(n);
  }
  clear(size: Size, s: Spot): void {
    for (const n of this.cells(size, s)) this.full.delete(n);
  }
  /** Every place where this piece can go right now. */
  spots(size: Size): Spot[] {
    const all: Spot[] = [];
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) if (this.fits(size, { c, r })) all.push({ c, r });
    return all;
  }
  /** A way to get all of these in, in the same order (undefined = there is none). */
  solve(sizes: Size[]): Spot[] | undefined {
    if (!sizes.length) return [];
    // (The first empty cell has to be filled by one of them.)
    let hole = 0;
    while (this.full.has(hole)) hole++;
    const at = { c: hole % this.cols, r: Math.floor(hole / this.cols) };
    for (let i = 0; i < sizes.length; i++) {
      if (!this.fits(sizes[i], at)) continue;
      this.fill(sizes[i], at);
      const rest = this.solve(sizes.filter((_, n) => n !== i));
      this.clear(sizes[i], at);
      if (rest) return [...rest.slice(0, i), at, ...rest.slice(i)];
    }
    return undefined;
  }
}
