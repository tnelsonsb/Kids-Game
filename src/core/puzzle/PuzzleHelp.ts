import type { RoundResult } from './levels';

export interface HelpSteps {
  /** After every wrong try: a friendly "try another way". Not said when help comes. */
  again(): void;
  /** The right spot (or way) glows. */
  glow(quiet?: boolean): void;
  /** The pointing hand shows it. */
  show(): void;
  /** Still stuck: the hero does the next bit himself, so nobody can be stuck forever. */
  doIt(): void;
}

/**
 * HELP THAT COMES IN STEPS, the same in every puzzle, for one round: the first wrong try only gets a friendly
 * word, after the second the right spot glows, after the third the hand shows it, and from the fifth on the hero
 * does the next bit. It also remembers how much help there was (for PuzzleLevels).
 */
export class PuzzleHelp {
  private wrong = 0;
  private most: RoundResult = 'alone';

  constructor(private steps: HelpSteps) {}

  wrongTry(): void {
    this.wrong++;
    if (this.wrong === 1) this.steps.again();
    else if (this.wrong === 2) this.glow();
    else if (this.wrong < 5) this.show();
    else this.doIt();
  }

  /** (Also for a child who hasn't touched anything for a long time.) */
  glow(): void {
    if (this.most === 'alone') this.most = 'some';
    this.steps.glow();
  }
  /** They asked for a bit of help themselves (another look at the picture). */
  peeked(): void {
    if (this.most === 'alone') this.most = 'some';
  }
  show(): void {
    this.most = 'lots';
    this.steps.glow(true);
    this.steps.show();
  }

  doIt(): void {
    this.most = 'lots';
    this.steps.doIt();
  }

  get result(): RoundResult {
    return this.most;
  }
}
