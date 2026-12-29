import type { ActivityBasics } from '../scenes/ActivityScene';
import type { HeroGear, PlayableHero } from './Hero';

/**
 * THE WHOOSH SQUAD ENGINE's data. A hero GAME is a HeroRecipe: who it's about, the place, and a list of steps
 * picked from the step library (HeroScene's STEP_TYPES), like the city's and the farm's games.
 */
export interface Point {
  x: number;
  y: number;
}

export interface HeroRecipe extends ActivityBasics {
  hero: PlayableHero;
  /** How big the hero is (while swinging). */
  scale: number;
  /** The cape colors to pick from; the first one is what a new hero wears. */
  capes: Array<{ color: number; voice: string }>;
  /** The place: the roofs of the town (Rooftops.ts)... */
  roofs?: RoofsSpec;
  /** ...or a street that rolls past (Lane.ts). */
  lane?: LaneSpec;
  /** ...or the open sky (Sky.ts). */
  sky?: SkySpec;
  /** ...or he stands and walks on the ground, and the background changes (Ground.ts). */
  ground?: Point;
  /** ...or two roofs with the wide sky between them (Gap.ts). */
  gap?: GapSpec;
  /** ...or a house full of doors, across from the hero's roof (Doors.ts). */
  doors?: DoorsSpec;
  /** ...or the wall of the tower, with muddy windows (Wall.ts). */
  wall?: WallSpec;
  steps: HeroStepConfig[];
}

/** The row of roofs. Six houses are enough: the ones left behind come in again in front. */
export interface RoofsSpec {
  houses: string[];
  /** How high the roofs are, in turn (stage px, down), and how far apart. */
  tops: number[];
  apart: number;
  /** Where the hero stands on the screen. */
  heroX: number;
  /** The next hook, from the roof he stands on. */
  hook: { key: string; dx: number; y: number };
  /** Every third house has a bouncy awning: he lands on that first, and boings up onto the roof. */
  awning: { key: string; dx: number; dy: number; high: number; ms: number };
  star: string;
  balloon: string;
  teddy: string;
  /** The city far away; it slides by slowly. */
  far: { key: string; bottom: number };
  /** The tallest house, right after the last swing. */
  tower: { key: string; lit: string; top: number };
  /** How long a swing takes (ms), and how much longer and higher when the child holds. */
  swingMs: number;
  highMs: number;
  higher: number;
}

/** THE STREET: houses, trees and lamps that slide past while the hero stays on the screen. */
export interface LaneSpec {
  /** What stands along it, over and over: how far apart, and where their feet are (stage y). */
  along: string[];
  gap: number;
  houseY: number;
  /** Where the hero skates: her place on the screen, and the ground under her. */
  hero: Point;
  /** The Giggle Gang: how big, and what each of them took. */
  mole: { scale: number; colors: number };
  took: Array<{ key: string; scale: number }>;
}

/** THE SKY: clouds that drift past while Kite flies wherever the finger goes; pieces of ground slide in under her. */
export interface SkySpec {
  /** Where she stands at the start: her place, and the ground under her. */
  hero: Point;
  /** (Left out = she is flying already.) */
  hill?: GroundSpec;
  /** Clouds far away: their pictures, in turn, and how many. */
  far: { keys: string[]; count: number };
  /** The ducklings: how big. */
  duck?: { scale: number };
}
/** A piece of ground: its picture, and where its lower edge is when it's in view (stage y). */
export interface GroundSpec {
  key: string;
  bottom: number;
}

/** TWO ROOFS, and mazes to draw a zip line through. */
export interface GapSpec {
  /** Zip's house on the left and the teddies' on the right: their pictures, the middle of each (stage x). */
  houses: { keys: [string, string]; left: number; right: number };
  roofY: number;
  heroX: number;
  /** The posts the line begins and ends at (stage x); `ring` = how high their ring is. */
  start: number;
  goal: number;
  post: { key: string; ring: number };
  pulley: string;
  teddy: string;
  /** Little ones of these show the way when help is needed. */
  star: string;
  far: { key: string; bottom: number };
  /** Where the line may go. */
  area: { left: number; right: number; top: number; bottom: number };
  /** What a line bumps into, by picture. */
  shapes: Record<string, MazeShape>;
  /** The mazes: easy, medium, tricky. */
  mazes: Record<1 | 2 | 3, MazeSpec[]>;
}
/** An oval (clouds) around the picture's middle, or a box (buildings) from `h` below the picture's top: half sizes at size 1. */
export interface MazeShape {
  kind: 'oval' | 'box';
  w: number;
  h: number;
}
export interface MazeSpec {
  /** What is in the way (clouds: their middle; buildings: the middle of their roof). */
  things: Array<{ key: string; x: number; y: number; scale: number }>;
  /** Teddies to collect on the way. */
  teddies?: Point[];
  /** One way is closed. */
  deadEnd?: boolean;
}

/** A HOUSE FULL OF DOORS, and Zip's roof across from it. */
export interface DoorsSpec {
  home: { key: string; x: number; roofY: number };
  heroX: number;
  far: { key: string; bottom: number };
  block: { key: string; x: number; top: number };
  /** Where a door can be (its middle, and the floor under it), and what is there when no door is. */
  spots: Point[];
  shutter: string;
  door: { frame: string; leaf: string };
  /** The doors' colors and signs, by name (the voice line of a clue is `voice` + ".red" or ".red-star"). */
  colors: Record<string, number>;
  signs: Record<string, string>;
  voice: string;
  /** Who lives there, in turn. */
  friends: Array<{ key: string; scale: number }>;
}
/** One door: its color and (in the harder rounds) its sign. */
export interface DoorLook {
  color: string;
  sign?: string;
}

/** THE TOWER'S WALL from close by: Zip hangs on his rope beside the windows. */
export interface WallSpec {
  /** A window: the frame (its opening is `w` x `h`, `up` above the picture's middle), and the room behind it. */
  window: { frame: string; room: string; w: number; h: number; up: number };
  mud: string[];
  sponge: string;
  suds: string;
}

/** How close we look: how big, and where the hero stands (her x, the ground under her). */
export interface Look {
  zoom: number;
  x: number;
  roofY: number;
}

interface HeroStepBase {
  icon: string;
  backdrop?: string;
  music?: string;
}

/** SUIT UP: put the hero's things on, one at a time, then pick a cape color. */
export interface SuitStepConfig extends HeroStepBase {
  type: 'suit';
  /** How close we look: the hero's roof, and where it is on the screen. */
  view: Look;
  /** `on` = where it goes, from the hero's hips (stage px at size 1). */
  things: Array<{ gear: HeroGear; key: string; at: Point; on: Point; scale: number; voice: string; sfx: string }>;
  /** The six little capes to choose from: their columns and rows. */
  colors: { key: string; xs: number[]; ys: number[]; scale: number; voice: string };
  doneHint: string;
  voice: { intro: string; hint: string; done: string };
}

/** SWING: tap = over to the next roof. */
export interface SwingStepConfig extends HeroStepBase {
  type: 'swing';
  swings: number;
  /** What hangs along the way: stars (some only when the child holds), or teddies on balloons. */
  along?: 'stars' | 'teddies';
  voice: { intro: string; hint: string; done: string; wheee?: string; land?: string; boing?: string; high?: string; got?: string };
}

/** LIGHTS: one last swing to the tower at sunset, then tap the houses and their windows light up. */
export interface LightsStepConfig extends HeroStepBase {
  type: 'lights';
  /** The whole town: how far away, and where the tower's roof is on the screen. */
  view: Look;
  /** The houses around the tower: the middle of their ground, and their size. */
  houses: Array<{ key: string; x: number; y: number; scale: number }>;
  lit: string;
  /** Who pops up on each roof when its lights go on, in turn. */
  guests: Array<{ key: string; scale: number }>;
  swingHint: string;
  voice: { intro: string; hint: string; on: string; done: string; friends: string };
}

/** PHONE: the hero phone rings and hops. Tap it: the news! Then the moles run by with what they took. */
export interface PhoneStepConfig extends HeroStepBase {
  type: 'phone';
  phone: { base: string; ear: string; post: string; x: number; y: number };
  voice: { intro: string; hint: string; news: string; moles: string };
}

/** CHASE: she skates by herself after the moles; tap = hop. Splashing through is fun too. */
export interface ChaseStepConfig extends HeroStepBase {
  type: 'chase';
  /** What lies in the way, in this order; `soft` = it splashes, otherwise it tumbles. */
  things: Array<{ key: string; soft: boolean }>;
  speed: number;
  /** How far apart (stage px). */
  gap: number;
  voice: { intro: string; hint: string; hop: string; splash: string; moles: string; done: string };
}

/** PEEKABOO: moles pop up out of the holes; tap one and she blows a bubble around it. */
export interface PeekStepConfig extends HeroStepBase {
  type: 'peek';
  hole: { back: string; front: string };
  holes: Point[];
  bubble: string;
  /** How long a mole stays up (ms). One that got away stays longer every time. */
  stayMs: number;
  sock: { key: string; scale: number };
  voice: { intro: string; hint: string; catch: string; away: string; sock: string; done: string };
}

/** GIVE BACK: every friend thinks of what is missing; drag it over. */
export interface GiveStepConfig extends HeroStepBase {
  type: 'give';
  thought: string;
  /** Who is missing what (in the order of `lane.took`), and where they stand. */
  friends: Array<{ key: string; x: number; scale: number }>;
  things: Array<{ x: number; voice: string }>;
  y: number;
  voice: { intro: string; hint: string; thanks: string; other: string; done: string };
}

/** PARTY: the moles are sorry, and there's cake for everybody: tap whoever is hungry. */
export interface PartyStepConfig extends HeroStepBase {
  type: 'party';
  table: { key: string; x: number; y: number };
  slice: string;
  /** Where the friends (behind the table), the moles and the hero stand. */
  friends: Point[];
  moles: Point[];
  hero: Look;
  voice: { intro: string; hint: string; yum: string; done: string };
}

/** LIFT OFF: hold the button and she goes down, let go and whoosh. A tap is enough. */
export interface LiftOffStepConfig extends HeroStepBase {
  type: 'liftoff';
  button: { key: string; x: number; y: number };
  /** Where she waits in the sky. */
  up: Point;
  voice: { intro: string; hint: string; hold: string; done: string };
}

/** FLY: she follows the finger; stars come in little rows, and clouds with faces. */
export interface SkyFlyStepConfig extends HeroStepBase {
  type: 'fly';
  star: string;
  stars: number;
  clouds: string[];
  voice: { intro: string; hint: string; star: string; cloud: string; done: string };
}

/** DUCKS: ducklings float down under umbrellas; fly close and they hop onto her. */
export interface DucksStepConfig extends HeroStepBase {
  type: 'ducks';
  duck: string;
  /** The last one, with her mask on. */
  masked: string;
  umbrellas: string[];
  /** Where each one floats down (stage x). */
  xs: number[];
  /** How fast they sink (stage px a second). */
  sink: number;
  voice: { intro: string; hint: string; got: string; mask: string; done: string };
}

/** RAIN: push the cloud over the thirsty flowers, then tap: every tap rains, and a flower wakes up. */
export interface RainStepConfig extends HeroStepBase {
  type: 'rain';
  garden: GroundSpec;
  cloud: { key: string; from: Point; to: number };
  drop: string;
  sad: string;
  flowers: Array<{ key: string; x: number; y: number }>;
  rainbow: { key: string; x: number; y: number };
  voice: { intro: string; hint: string; tap: string; tapHint: string; drops: string; done: string };
}

/** HOME: down to the pond, softly; the ducklings hop off to their mama. */
export interface HomeStepConfig extends HeroStepBase {
  type: 'home';
  pond: GroundSpec;
  land: Point;
  mama: { key: string; x: number; y: number };
  /** Where each duckling swims. */
  spots: Point[];
  friends: Array<{ key: string; x: number; y: number; scale: number }>;
  voice: { intro: string; hint: string; hop: string; done: string };
}

/** LIFT: hold the button, and he lifts something very heavy over his head and carries it out of the puddle. */
export interface LiftStepConfig extends HeroStepBase {
  type: 'lift';
  button: { key: string; x: number; y: number };
  heavy: { key: string; y: number };
  puddle: { key: string; scale: number };
  /** How long it must be held, all in all (ms), and where he carries it. */
  holdMs: number;
  carryTo: number;
  voice: { intro: string; hint: string; lift: string; done: string };
}

/** CLEAR THE ROAD: drag a thing and he carries it under the finger: the heavier, the slower. Let go, and he throws it aside. */
export interface ClearStepConfig extends HeroStepBase {
  type: 'clear';
  /** `quick` = how fast it follows the finger (small = heavy); `to` = where it ends up beside the road. */
  things: Array<{ key: string; x: number; y: number; scale: number; quick: number; to: Point; voice: string }>;
  /** The last one, light as nothing. */
  light: { key: string; x: number; y: number; scale: number; quick: number; to: Point; voice: string };
  bus: { key: string; x: number; y: number; scale: number };
  voice: { intro: string; hint: string; done: string };
}

/** THE DONUT: it rolls down the hill; every tap pushes it back up a bit. */
export interface DonutStepConfig extends HeroStepBase {
  type: 'donut';
  donut: { key: string; scale: number; radius: number };
  bakery: { key: string; x: number; y: number; scale: number; roof: number };
  /** The hill's line, from left to right. */
  hill: Point[];
  from: number;
  to: number;
  pushes: number;
  voice: { intro: string; hint: string; push: string; done: string };
}

/** THE BRIDGE: while the button is held he holds the bridge up, and the ducks waddle over. Let go, and they wait. */
export interface BridgeStepConfig extends HeroStepBase {
  type: 'bridge';
  button: { key: string; x: number; y: number };
  half: string;
  /** Where each half starts, and how high the banks are (stage px). */
  banks: { left: number; right: number; y: number };
  /** Where he stands in the river. */
  stand: Point;
  duck: { key: string; scale: number };
  ducks: number;
  speed: number;
  voice: { intro: string; hint: string; wait: string; done: string; count: string };
}

/** THE JAM JAR: he can't open it. A tiny duck can. Then there's toast for everybody. */
export interface JamStepConfig extends HeroStepBase {
  type: 'jam';
  stump: { key: string; x: number; y: number };
  jar: string;
  lid: string;
  toast: string;
  duck: { key: string; scale: number };
  hero: Point;
  friends: Array<{ key: string; x: number; y: number; scale: number }>;
  voice: { intro: string; hint: string; stuck: string; duck: string; pop: string; done: string };
}

/** ZIP LINE: one round of the maze puzzle (its level comes from PuzzleLevels), or the silly last ride. */
export interface ZipLineStepConfig extends HeroStepBase {
  type: 'zipline';
  silly?: boolean;
  voice: { intro: string; tricky: string; hint: string; bump: string; back: string; glow: string; show: string; auto: string; ride: string; loop: string; teddy: string; done: string };
}

/** DELIVER: one round of the clue puzzle: a picture of a door, and which one is it? (Its level comes from PuzzleLevels.) */
export interface DeliverStepConfig extends HeroStepBase {
  type: 'deliver';
  parcels: number;
  parcel: { key: string; x: number };
  /** The picture with the clue. */
  card: { key: string; x: number; y: number };
  /** How long it can be seen in the tricky rounds, after the words (ms). */
  lookMs: number;
  star: string;
  voice: { intro: string; next: string; look: string; hidden: string; hint: string; other: string; glow: string; show: string; auto: string; fly: string; thanks: string; done: string };
}

/** FROGS: the last parcel hops around by itself. Tap it, and... */
export interface FrogsStepConfig extends HeroStepBase {
  type: 'frogs';
  parcel: { key: string; x: number };
  frog: string;
  frogs: number;
  /** So many times it hops away first. */
  hops: number;
  voice: { intro: string; hint: string; hop: string; pop: string; done: string };
}

/** WASH: rub the mud off the windows and see who lives there. */
export interface WashStepConfig extends HeroStepBase {
  type: 'wash';
  /** The middle of each window, its size, and who is inside (`y` = the feet, from the window's middle). */
  windows: Array<Point & { scale: number; guest: { key: string; scale: number; y: number }; voice: string }>;
  /** Where Zip hangs (stage x). */
  heroX: number;
  /** The last window: somebody is taking a bath, and splashes Zip. */
  bath?: { tub: string; laugh: string; bubble: string; drop: string };
  voice: { intro: string; hint: string; rub: string; done: string };
}

/** SKATE: one round of the missing-piece puzzle: holes in the path, and pieces to drag in. (Its level comes from PuzzleLevels.) */
export interface SkateStepConfig extends HeroStepBase {
  type: 'skate';
  /** The path: how high it is (stage y), and her size on it. */
  path: { key: string; y: number; zoom: number };
  /** The pieces: their picture is `piece` + the kind ("skatepark.piece-" + "ramp"). */
  piece: string;
  /** Where the pieces wait (the middle of their pictures). */
  trayY: number;
  /** How fast she rides (stage px a second). */
  speed: number;
  /** The last, silly one: only a trampoline, and up she goes. */
  silly?: { up: string; down: string };
  voice: { intro: string; extra: string; hint: string; other: string; glow: string; show: string; auto: string; fits: string; ride: string; trick: string; done: string; piece: string };
}

/** SEEK: one round of hide and seek: watch where the moles run, then find them. */
export interface SeekStepConfig extends HeroStepBase {
  type: 'seek';
  /** What they can hide behind, and where these stand: for three and for five of them. */
  places: Array<{ key: string; scale: number }>;
  three: Point[];
  five: Point[];
  /** How big the moles are here. */
  mole: number;
  /** The last, silly one: a mole in the open, with a leaf on his head. */
  leaf?: { key: string; scale: number; found: string };
  voice: { watch: string; count: string; swap: string; seek: string; first: string; rest: string; notFirst: string; hint: string; empty: string; glow: string; show: string; auto: string; found: string; done: string };
}

/** BUBBLES: hold the button to blow them (`blow`), a whole sky full of them (`lots`), and one with Scoot inside (`giant`). */
interface BubbleBase extends HeroStepBase {
  bubble: string;
  button: { key: string; x: number; y: number; scale: number };
}
export interface BlowStepConfig extends BubbleBase {
  type: 'blow';
  /** What is inside, one in each bubble. */
  toys: Array<{ key: string; scale: number; sfx: string }>;
  /** Holding so long (ms) = the biggest bubble. */
  fullMs: number;
  voice: { intro: string; hint: string; small: string; middle: string; big: string; pop: string; tap: string; free: string; done: string };
}
export interface LotsStepConfig extends HeroStepBase {
  type: 'lots';
  bubble: string;
  count: number;
  /** One of them has this inside. */
  inside: { key: string; scale: number; sfx: string };
  voice: { intro: string; hint: string; more: string; done: string };
}
export interface GiantStepConfig extends BubbleBase {
  type: 'giant';
  /** So long the button is held, in total (ms). */
  holdMs: number;
  voice: { intro: string; hint: string; up: string; tap: string; done: string };
}

/** STARLINE: one round of connect-the-stars: tap the stars in counting order, and they draw a picture (starShapes.json). */
export interface StarlineStepConfig extends HeroStepBase {
  type: 'starline';
  /** The pictures: easy (3 stars), medium (5), tricky (8). */
  shapes: Record<1 | 2 | 3, string[]>;
  /** Pictures by name: `star` + the number of dots, `pic` + the shape. */
  star: string;
  pic: string;
  line: string;
  at: Point;
  /** Tricky: after so many stars, guess what it will be. */
  guess: { after: number; card: string; spots: Point[] };
  voice: { intro: string; find: string; count: string; pic: string; glow: string; show: string; auto: string; done: string; guess: string; guessHint: string; guessOther: string; guessYes: string };
}
/** MOON: tap the sleeping moon: he snores, and Kite is blown away. */
export interface MoonStepConfig extends HeroStepBase {
  type: 'moon';
  asleep: string;
  awake: string;
  at: Point;
  snores: number;
  /** The pictures the child made, small, around him. */
  pic: string;
  voice: { intro: string; hint: string; snore: string; awake: string; done: string };
}

/** The rainbow's stripes from the outside in, and its place. */
export interface ArchSpec {
  key: string;
  x: number;
  y: number;
  radius: number;
  foot: string;
}
/** ARCS: one round of Rainbow Painter: color the ribbon in the clouds, then paint these stripes. */
export interface ArcsStepConfig extends HeroStepBase {
  type: 'arcs';
  arch: ArchSpec;
  /** All the paints by name, from the outside of the rainbow in; `mixes` = which two make it. */
  paints: Record<string, number>;
  mixes: Record<string, [string, string]>;
  arcs: string[];
  cloud: string;
  clouds: Point[];
  blob: string;
  card: { key: string; x: number; y: number };
  voice: { intro: string; hint: string; more: string; same: string; other: string; glow: string; show: string; auto: string; ready: string; paint: string; stripe: string; done: string; want: string; need: string; dip: string; mix: string };
}
/** SNEEZE: tickle the cloud: ah... ah... choo, and out comes a purple duckling. */
export interface SneezeStepConfig extends HeroStepBase {
  type: 'sneeze';
  cloud: string;
  duck: string;
  umbrella: string;
  at: Point;
  paints: number[];
  voice: { intro: string; hint: string; ah: string; choo: string; duck: string; done: string };
}

/** GATHER: fly to the baby birds, and they hop on. */
export interface GatherStepConfig extends HeroStepBase {
  type: 'gather';
  cloud: string;
  birds: Array<Point & { key: string; scale: number }>;
  voice: { intro: string; hint: string; got: string; done: string };
}
export interface NestTreeSpec {
  key: string;
  nest: string;
  bow: string;
  x: number;
  bottom: number;
  /** In the order of the birds: where its nest is, how big, and the color of its bow. */
  nests: Array<Point & { scale: number; color: number; voice: string }>;
}
/** NESTS: fly each bird to its own nest: high, middle or low. */
export interface NestsStepConfig extends HeroStepBase {
  type: 'nests';
  ground: GroundSpec;
  tree: NestTreeSpec;
  voice: { intro: string; hint: string; other: string; home: string; done: string };
}
/** SQUEEZE: the biggest bird wants the littlest nest. */
export interface SqueezeStepConfig extends HeroStepBase {
  type: 'squeeze';
  bird: { key: string; scale: number };
  /** Which nest, and so many pushes. */
  nest: number;
  pushes: number;
  voice: { intro: string; want: string; hint: string; push: string; done: string };
}
/** BERRIES: feed the birds until they sleep. */
export interface BerriesStepConfig extends HeroStepBase {
  type: 'berries';
  berry: string;
  tray: { key: string; x: number; y: number };
  /** So many berries for the little birds, and for the big one. */
  each: number;
  big: number;
  voice: { intro: string; hint: string; yum: string; sleep: string; done: string };
}

/** One thing on a tower: a picture, how big, how high (stage px at size 1), and what it is called (voice line `add` + name). */
export interface TowerPiece {
  name: string;
  key: string;
  tint?: number;
  scale: number;
  height: number;
}
/** STACK: one round: hand Tug what comes next, and then he gives the tower one gentle poke. */
export interface StackStepConfig extends HeroStepBase {
  type: 'stack';
  /** The middle of the tower's foot. */
  tower: Point;
  /** Where Tug stands. */
  heroX: number;
  /** Easy: copy the colors on the card. Medium: big to small. Tricky: how does the pattern go on? */
  colors: TowerPiece[];
  sizes: TowerPiece[];
  foods: TowerPiece[];
  card: { key: string; x: number; y: number };
  /** The things to choose from stand in a column. */
  tray: { x: number; from: number; to: number };
  voice: { copy: string; size: string; pattern: string; copyHint: string; sizeHint: string; patternHint: string; other: string; glow: string; show: string; auto: string; add: string; ready: string; pokeHint: string; wobble: string; crash: string; done: string };
}
/** WAKE: the last tower has somebody asleep in the bottom box. */
export interface WakeStepConfig extends HeroStepBase {
  type: 'wake';
  tower: Point;
  heroX: number;
  box: string;
  lid: string;
  top: TowerPiece[];
  mole: { color: number; scale: number; cap: string };
  voice: { intro: string; hint: string; snore: string; knock: string; awake: string; done: string };
}

/** A layout for the truck: how many cells, and each piece with its column and row (from the upper left). */
export interface PackLayout {
  cols: number;
  rows: number;
  at: Array<[string, number, number]>;
}
/** PACK: one round of Moving Day. Easy and medium: every piece has its shadow in the truck; tricky: none. */
export interface PackStepConfig extends HeroStepBase {
  type: 'pack';
  truck: { key: string; x: number; y: number };
  /** The inside of the truck: its middle and floor, and how big (stage px). */
  inside: { x: number; bottom: number; w: number; h: number };
  /** How many cells each piece fills; the pictures have 150 px a cell. */
  pieces: Record<string, [number, number]>;
  picture: string;
  layouts: Record<1 | 2 | 3, PackLayout[]>;
  trayY: number;
  voice: { intro: string; free: string; hint: string; other: string; glow: string; show: string; auto: string; in: string; done: string; item: string };
}
/** ROOMS: everything into its room of the new house, and then Tug sits down on the sofa. */
export interface RoomsStepConfig extends HeroStepBase {
  type: 'rooms';
  house: { key: string; x: number; y: number };
  picture: string;
  /** Where each thing stands in its room (the middle of its foot). */
  rooms: Record<string, Point>;
  sofa: string;
  trayY: number;
  voice: { intro: string; hint: string; other: string; in: string; sit: string; quack: string; sofaHint: string; done: string };
}

/** The rope, the mud in the middle, and who stands where (stage x when nobody pulls). */
export interface TeamRopeSpec {
  key: string;
  flag: string;
  mud: string;
  front: string;
  y: number;
  hero: number;
  middle: number;
  moles: number[];
  /** Where the friends hold on, one behind the other. */
  friends: number[];
  /** How high the rope is above the ground. */
  high: number;
}
/** PULL: pull the rope. Alone, the moles win; with friends, they fly into the mud. */
export interface PullStepConfig extends HeroStepBase {
  type: 'pull';
  rope: TeamRopeSpec;
  /** So far to the left (stage px): then it's won, or (alone) then the moles pull back. */
  goal: number;
  alone: boolean;
  /** Here Tug has to sneeze. */
  sneezeAt?: number;
  voice: { intro: string; hint: string; heave: string; end: string; ah?: string; choo?: string; again?: string };
}
/** CALL: tap the friends, and they come and hold on, counted. */
export interface CallStepConfig extends HeroStepBase {
  type: 'call';
  friends: Array<Point & { key: string; scale: number; voice: string }>;
  count: string;
  voice: { intro: string; hint: string; done: string };
}
/** MUD: everybody jumps in; every tap is a splat. */
export interface MudStepConfig extends HeroStepBase {
  type: 'mud';
  splat: string;
  splats: number;
  voice: { intro: string; hint: string; splat: string; done: string };
}

export type HeroStepConfig =
  | StackStepConfig
  | WakeStepConfig
  | PackStepConfig
  | RoomsStepConfig
  | PullStepConfig
  | CallStepConfig
  | MudStepConfig
  | StarlineStepConfig
  | MoonStepConfig
  | ArcsStepConfig
  | SneezeStepConfig
  | GatherStepConfig
  | NestsStepConfig
  | SqueezeStepConfig
  | BerriesStepConfig
  | SkateStepConfig
  | SeekStepConfig
  | BlowStepConfig
  | LotsStepConfig
  | GiantStepConfig
  | DeliverStepConfig
  | FrogsStepConfig
  | WashStepConfig
  | ZipLineStepConfig
  | LiftStepConfig
  | ClearStepConfig
  | DonutStepConfig
  | BridgeStepConfig
  | JamStepConfig
  | LiftOffStepConfig
  | SkyFlyStepConfig
  | DucksStepConfig
  | RainStepConfig
  | HomeStepConfig
  | SuitStepConfig | SwingStepConfig | LightsStepConfig | PhoneStepConfig | ChaseStepConfig | PeekStepConfig | GiveStepConfig | PartyStepConfig;
