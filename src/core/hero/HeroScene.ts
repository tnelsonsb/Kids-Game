import { ActivityScene, type StepInfo } from '../scenes/ActivityScene';
import type { GameStep, GameStepContext } from '../scenes/GameStep';
import { Doors } from './Doors';
import { Gap } from './Gap';
import { Ground } from './Ground';
import { Lane } from './Lane';
import { Rooftops } from './Rooftops';
import { Sky } from './Sky';
import { Wall } from './Wall';
import { BlowStep } from './steps/BlowStep';
import { BridgeStep } from './steps/BridgeStep';
import { ChaseStep } from './steps/ChaseStep';
import { ClearStep } from './steps/ClearStep';
import { DeliverStep } from './steps/DeliverStep';
import { DonutStep } from './steps/DonutStep';
import { DucksStep } from './steps/DucksStep';
import { FlyStep } from './steps/FlyStep';
import { FrogsStep } from './steps/FrogsStep';
import { GiantStep } from './steps/GiantStep';
import { GiveStep } from './steps/GiveStep';
import { HomeStep } from './steps/HomeStep';
import { JamStep } from './steps/JamStep';
import { LiftOffStep } from './steps/LiftOffStep';
import { LiftStep } from './steps/LiftStep';
import { RainStep } from './steps/RainStep';
import type { HeroContext, Place } from './steps/HeroStep';
import { LightsStep } from './steps/LightsStep';
import { LotsStep } from './steps/LotsStep';
import { PartyStep } from './steps/PartyStep';
import { PeekStep } from './steps/PeekStep';
import { PhoneStep } from './steps/PhoneStep';
import { SeekStep } from './steps/SeekStep';
import { SkateStep } from './steps/SkateStep';
import { SuitStep } from './steps/SuitStep';
import { SwingStep } from './steps/SwingStep';
import { WashStep } from './steps/WashStep';
import { ZipLineStep } from './steps/ZipLineStep';
import { StarlineStep } from './steps/StarlineStep';
import { MoonStep } from './steps/MoonStep';
import { ArcsStep } from './steps/ArcsStep';
import { SneezeStep } from './steps/SneezeStep';
import { GatherStep } from './steps/GatherStep';
import { NestsStep } from './steps/NestsStep';
import { SqueezeStep } from './steps/SqueezeStep';
import { BerriesStep } from './steps/BerriesStep';
import { StackStep } from './steps/StackStep';
import { WakeStep } from './steps/WakeStep';
import { PackStep } from './steps/PackStep';
import { RoomsStep } from './steps/RoomsStep';
import { PullStep } from './steps/PullStep';
import { CallStep } from './steps/CallStep';
import { MudStep } from './steps/MudStep';
import type { HeroRecipe, HeroStepConfig } from './types';

/** The hero step library: a game's steps name one of these by `type`. */
const STEP_TYPES: { [T in HeroStepConfig['type']]: (ctx: HeroContext, cfg: Extract<HeroStepConfig, { type: T }>) => GameStep<HeroContext> } = {
  suit: (ctx, cfg) => new SuitStep(ctx, cfg),
  swing: (ctx, cfg) => new SwingStep(ctx, cfg),
  lights: (ctx, cfg) => new LightsStep(ctx, cfg),
  phone: (ctx, cfg) => new PhoneStep(ctx, cfg),
  chase: (ctx, cfg) => new ChaseStep(ctx, cfg),
  peek: (ctx, cfg) => new PeekStep(ctx, cfg),
  give: (ctx, cfg) => new GiveStep(ctx, cfg),
  party: (ctx, cfg) => new PartyStep(ctx, cfg),
  liftoff: (ctx, cfg) => new LiftOffStep(ctx, cfg),
  fly: (ctx, cfg) => new FlyStep(ctx, cfg),
  ducks: (ctx, cfg) => new DucksStep(ctx, cfg),
  rain: (ctx, cfg) => new RainStep(ctx, cfg),
  home: (ctx, cfg) => new HomeStep(ctx, cfg),
  lift: (ctx, cfg) => new LiftStep(ctx, cfg),
  clear: (ctx, cfg) => new ClearStep(ctx, cfg),
  donut: (ctx, cfg) => new DonutStep(ctx, cfg),
  bridge: (ctx, cfg) => new BridgeStep(ctx, cfg),
  jam: (ctx, cfg) => new JamStep(ctx, cfg),
  zipline: (ctx, cfg) => new ZipLineStep(ctx, cfg),
  deliver: (ctx, cfg) => new DeliverStep(ctx, cfg),
  frogs: (ctx, cfg) => new FrogsStep(ctx, cfg),
  wash: (ctx, cfg) => new WashStep(ctx, cfg),
  skate: (ctx, cfg) => new SkateStep(ctx, cfg),
  seek: (ctx, cfg) => new SeekStep(ctx, cfg),
  blow: (ctx, cfg) => new BlowStep(ctx, cfg),
  lots: (ctx, cfg) => new LotsStep(ctx, cfg),
  giant: (ctx, cfg) => new GiantStep(ctx, cfg),
  stack: (ctx, cfg) => new StackStep(ctx, cfg),
  wake: (ctx, cfg) => new WakeStep(ctx, cfg),
  pack: (ctx, cfg) => new PackStep(ctx, cfg),
  rooms: (ctx, cfg) => new RoomsStep(ctx, cfg),
  pull: (ctx, cfg) => new PullStep(ctx, cfg),
  call: (ctx, cfg) => new CallStep(ctx, cfg),
  mud: (ctx, cfg) => new MudStep(ctx, cfg),
  starline: (ctx, cfg) => new StarlineStep(ctx, cfg),
  moon: (ctx, cfg) => new MoonStep(ctx, cfg),
  arcs: (ctx, cfg) => new ArcsStep(ctx, cfg),
  sneeze: (ctx, cfg) => new SneezeStep(ctx, cfg),
  gather: (ctx, cfg) => new GatherStep(ctx, cfg),
  nests: (ctx, cfg) => new NestsStep(ctx, cfg),
  squeeze: (ctx, cfg) => new SqueezeStep(ctx, cfg),
  berries: (ctx, cfg) => new BerriesStep(ctx, cfg),
};

/**
 * THE WHOOSH SQUAD ENGINE: plays any HeroRecipe. The shared ActivityScene does the tracker, hints, hold-to-quit
 * and the sticker; this adds the hero and the place, and runs the recipe's steps. (No Bear in this world.)
 *
 * A game is just: `class RooftopSwingScene extends HeroScene { constructor() { super(ROOFTOP_SWING) } }`
 */
export abstract class HeroScene extends ActivityScene<HeroContext> {
  private roofs?: Rooftops;
  private lane?: Lane;
  private sky?: Sky;
  private ground?: Ground;
  private gap?: Gap;
  private doors?: Doors;
  private wall?: Wall;

  constructor(protected recipe: HeroRecipe) {
    super(recipe);
  }

  protected buildWorld(): void {
    this.roofs = this.recipe.roofs && new Rooftops(this, this.recipe);
    this.lane = this.recipe.lane && new Lane(this, this.recipe);
    this.sky = this.recipe.sky && new Sky(this, this.recipe);
    this.ground = this.recipe.ground && new Ground(this, this.recipe);
    this.gap = this.recipe.gap && new Gap(this, this.recipe);
    this.doors = this.recipe.doors && new Doors(this, this.recipe);
    this.wall = this.recipe.wall && new Wall(this, this.recipe);
    const place: Place = (this.roofs ?? this.lane ?? this.sky ?? this.ground ?? this.gap ?? this.doors ?? this.wall)!;
    // (Close by from the first moment, if the game starts with dressing up.)
    const first = this.recipe.steps[0];
    if (first.type !== 'suit') return;
    place.look(first.view, 0);
    for (const t of first.things) place.hero.wear(t.gear, false);
  }

  protected steps(): StepInfo[] {
    let backdrop: string | undefined;
    return this.recipe.steps.map((s) => {
      backdrop = s.backdrop ?? backdrop;
      return { icon: s.icon, backdrop, music: s.music };
    });
  }

  protected makeStep(i: number, base: GameStepContext): GameStep<HeroContext> {
    const cfg = this.recipe.steps[i];
    const make = STEP_TYPES[cfg.type] as (ctx: HeroContext, cfg: HeroStepConfig) => GameStep<HeroContext>;
    return make({ ...base, recipe: this.recipe, roofs: this.roofs, lane: this.lane, sky: this.sky, ground: this.ground, gap: this.gap, doors: this.doors, wall: this.wall }, cfg);
  }
}
