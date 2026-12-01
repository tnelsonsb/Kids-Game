import type Phaser from 'phaser';

/**
 * ACTIVITY REGISTRY: the list of games the kitchen hub can launch.
 *
 * Each activity (pizza, tacos, sundaes...) lives in its own folder under
 * src/activities/ and describes itself with one of these. Registering it is
 * all it takes for the game to load its scenes, voice lines and art.
 */
export interface ActivityDefinition {
  /** Unique id, e.g. "pizza". Also used as a prefix for its scenes and assets. */
  id: string;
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
  /** Voice line said when its hub tile is tapped (e.g. "Pizza!"). */
  nameVoice?: string;
  /** Every sticker this activity can award (image keys), for the sticker book. */
  stickers?: string[];
  /** Hidden from the hub (e.g. test/dev activities). */
  hidden?: boolean;
}

const activities: ActivityDefinition[] = [];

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

/** The activities shown on the hub, in the order they were registered. */
export function hubActivities(): ActivityDefinition[] {
  return activities.filter((a) => !a.hidden);
}

/** Every sticker any activity can award, in order, without repeats (for the sticker book). */
export function allStickers(): string[] {
  return [...new Set(activities.flatMap((a) => a.stickers ?? []))];
}
