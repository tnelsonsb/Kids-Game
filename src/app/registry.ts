import type Phaser from 'phaser';
import type { PlayableHero } from '../core/hero/Hero';
import type { View3D } from '../core/three/mode';

/**
 * THE REGISTRY: the WORLDS on the home screen (the kitchen, the garage...) and the
 * ACTIVITIES (games) inside each world.
 *
 * Each world is described once in src/worlds/index.ts. Each activity (pizza, fire
 * truck...) lives in its own folder under src/activities/ and says which world it
 * belongs to. Registering is all it takes: the home screen, the world's mini-hub,
 * the loader and the sticker book pick them up by themselves.
 */

/** A world: one big tile on the home screen that opens its own mini-hub of games. */
export interface WorldDefinition {
  /** Unique id, e.g. "kitchen". Activities name it in their `world`. */
  id: string;
  /**
   * It lives INSIDE another world (Zip's games inside the Whoosh Squad): its tile shows in that
   * world's mini-hub, not on the home screen, and its house button goes back there.
   */
  parent?: string;
  /** For parents / developers only. Kids never see text. */
  title: string;
  /** Image key of its tile (on the home screen, or in its parent's mini-hub). */
  tile: string;
  /** Accent color (sparkles when its tile is tapped). */
  color: number;
  /** Voice line said when its tile is tapped ("The garage!"). */
  nameVoice: string;
  /** Said when its mini-hub opens, and as the idle hint there. */
  hello: string;
  pick: string;
  /** The mini-hub's room and music. */
  backdrop: string;
  music: string;
  /** Who keeps the child company in the mini-hub: the chef, nobody, or a picture of a friend (its image key). */
  companion: 'chef' | 'none' | { picture: string };
  /** Picture groups the mini-hub needs (loaded when it opens; kept while playing there). */
  art: string[];
  /** Single pictures it needs from other groups (a game's backdrop), so the whole group needn't load. */
  pictures?: string[];
  /**
   * Tiles of games that aren't built yet (shown with a little cone; a tap says "soon").
   * One disappears by itself once an activity uses the same tile picture.
   */
  comingSoon?: string[];
  comingSoonVoice?: string;
}

export interface ActivityDefinition {
  /** Unique id, e.g. "pizza". Also used as a prefix for its scenes and assets. */
  id: string;
  /** The world it belongs to, e.g. "kitchen" (its tile shows in that world's mini-hub). */
  world: string;
  /** For parents / developers only. Kids never see text. */
  title: string;
  /** Image key of its hub tile (the whole tile picture). */
  icon: string;
  /** Accent color (sparkles when its tile is tapped). */
  color: number;
  /** All the scene classes this activity uses. */
  scenes: Array<new () => Phaser.Scene>;
  /** The scene key to start when the tile is tapped. */
  entryScene: string;
  /** Voice lines this activity adds (id -> text). */
  voiceLines?: Record<string, string | string[]>;
  /**
   * The picture groups this activity uses (folders in src/assets/images), loaded when
   * it starts and released back at the hub, e.g. ["cupcake", "pizza"] (it borrows the
   * pizza's oven and plate). Shared pictures (ui, chef, bear, stickers) are always there.
   */
  art: string[];
  /** Single pictures it borrows from other groups ("farm.cow-head"), so the whole group needn't load. */
  pictures?: string[];
  /** Voice line said when its hub tile is tapped (e.g. "Pizza!"). */
  nameVoice?: string;
  /** Every sticker this activity can award (image keys), for the sticker book. */
  stickers?: string[];
  /** Played in 3D? Left out = always 2D; 'test' = only with ?3d in the address; 'on' = always. */
  view3d?: View3D;
  /** Which 3D model files it needs (src/assets/models), if not simply its `art` groups ("farm#cow|pig" = only those of the farm). */
  models?: string[];
  /** The Whoosh Squad hero it's about (their 3D model loads with it). */
  hero?: PlayableHero;
  /** Hidden from the hub (e.g. test/dev activities). */
  hidden?: boolean;
}

/** Where the world the child is in is remembered (Phaser's shared registry). */
export const CURRENT_WORLD = 'currentWorld';

const worlds: WorldDefinition[] = [];
const activities: ActivityDefinition[] = [];

export function registerWorld(def: WorldDefinition): void {
  if (worlds.some((w) => w.id === def.id)) throw new Error(`World "${def.id}" registered twice`);
  worlds.push(def);
}

/** The worlds on the home screen, in the order they were registered. */
export function homeWorlds(): WorldDefinition[] {
  return worlds.filter((w) => !w.parent);
}

/** The worlds inside this one (the four heroes), in the order they were registered. */
export function innerWorlds(id: string): WorldDefinition[] {
  return worlds.filter((w) => w.parent === id);
}

export function getWorld(id: string): WorldDefinition {
  const w = worlds.find((x) => x.id === id) ?? worlds[0];
  if (!w) throw new Error('No worlds registered');
  return w;
}

export function registerActivity(def: ActivityDefinition): void {
  if (activities.some((a) => a.id === def.id)) throw new Error(`Activity "${def.id}" registered twice`);
  activities.push(def);
}

export function allActivities(): readonly ActivityDefinition[] {
  return activities;
}

export function getActivity(id: string): ActivityDefinition | undefined {
  return activities.find((a) => a.id === id);
}

/** The activities shown in one world's mini-hub, in the order they were registered. */
export function worldActivities(worldId: string): ActivityDefinition[] {
  return activities.filter((a) => !a.hidden && a.world === worldId);
}

/** The same, with the games of the worlds inside it, one inner world after the other (the sticker book's pages). */
export function allWorldActivities(worldId: string): ActivityDefinition[] {
  return [...worldActivities(worldId), ...innerWorlds(worldId).flatMap((w) => allWorldActivities(w.id))];
}

/** The tiles on the home screen: one per world. */
export function worldTiles(): string[] {
  return homeWorlds().map((w) => w.tile);
}

/** The single pictures one world's mini-hub shows: its tiles (inner worlds, games, games still to come) and what it borrows. */
export function hubPictures(worldId: string): string[] {
  const world = getWorld(worldId);
  return [...new Set([...innerWorlds(worldId).map((w) => w.tile), ...worldActivities(worldId).map((a) => a.icon), ...(world.comingSoon ?? []), ...(world.pictures ?? [])])];
}
