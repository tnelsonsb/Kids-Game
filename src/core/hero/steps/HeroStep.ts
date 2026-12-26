import { GameStep, type GameStepContext } from '../../scenes/GameStep';
import type { Hero } from '../Hero';
import type { Gap } from '../Gap';
import type { Ground } from '../Ground';
import type { Lane } from '../Lane';
import type { Rooftops } from '../Rooftops';
import type { Sky } from '../Sky';
import type { HeroRecipe, Look } from '../types';

/** What every place has: the hero, and a way to look closer. */
export interface Place {
  readonly hero: Hero;
  /** undefined = back to how it was. */
  look(to: Look | undefined, ms: number): void;
}

/** What every hero step gets: the game's recipe and its place. */
export interface HeroContext extends GameStepContext {
  recipe: HeroRecipe;
  /** The game's place, one of these. */
  roofs?: Rooftops;
  lane?: Lane;
  sky?: Sky;
  ground?: Ground;
  gap?: Gap;
}

export abstract class HeroStep<Cfg> extends GameStep<HeroContext> {
  constructor(
    ctx: HeroContext,
    protected cfg: Cfg,
  ) {
    super(ctx);
  }
  protected get roofs(): Rooftops {
    return this.ctx.roofs!;
  }
  protected get lane(): Lane {
    return this.ctx.lane!;
  }
  protected get sky(): Sky {
    return this.ctx.sky!;
  }
  protected get ground(): Ground {
    return this.ctx.ground!;
  }
  protected get gap(): Gap {
    return this.ctx.gap!;
  }
  protected get place(): Place {
    return (this.ctx.roofs ?? this.ctx.lane ?? this.ctx.sky ?? this.ctx.ground ?? this.ctx.gap)!;
  }
}
