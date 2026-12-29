import type { PuzzleSetting } from '../../services/settings/SettingsService';

/** 1 = easy, 2 = medium, 3 = tricky. */
export type Level = 1 | 2 | 3;
/** How a round went: all alone, with a bit of help (the right way glowed), or with a lot (the hand showed it). */
export type RoundResult = 'alone' | 'some' | 'lots';

/** So many rounds in a row without help, and the next one is a level harder. */
const TO_MOVE_UP = 2;

/** What the levels need from the save data (counters) and the parents' settings. */
export interface LevelStore {
  count(key: string): number;
  setCount(key: string, value: number): Promise<void>;
}

export const levelCounter = (puzzle: string): string => `puzzle.${puzzle}.level`;
const streakCounter = (puzzle: string): string => `puzzle.${puzzle}.streak`;

/**
 * HOW HARD A PUZZLE IS. Every puzzle remembers its own level (saved as counters, so "Reset progress" clears them
 * too) and moves by itself: two rounds without help = one level up; a round with a lot of help = one level down.
 * The game never says so. If the parents chose "easy" or "tricky", that is the level, and nothing is remembered.
 */
export class PuzzleLevels {
  // (Written out in full, so scripts/check-mazes.ts can run this file as it is.)
  private puzzle: string;
  private save: LevelStore;
  private setting: () => PuzzleSetting;

  constructor(puzzle: string, save: LevelStore, setting: () => PuzzleSetting) {
    this.puzzle = puzzle;
    this.save = save;
    this.setting = setting;
  }

  get level(): Level {
    const s = this.setting();
    if (s !== 'auto') return s === 'easy' ? 1 : 3;
    // (Never played: the counter is 0.)
    return Math.min(3, Math.max(1, this.save.count(levelCounter(this.puzzle)))) as Level;
  }

  finished(result: RoundResult): void {
    if (this.setting() !== 'auto') return;
    let level = this.level;
    let streak = result === 'alone' ? this.save.count(streakCounter(this.puzzle)) + 1 : 0;
    if (streak >= TO_MOVE_UP && level < 3) {
      level++;
      streak = 0;
    } else if (result === 'lots' && level > 1) level--;
    void this.save.setCount(levelCounter(this.puzzle), level);
    void this.save.setCount(streakCounter(this.puzzle), streak);
  }
}
