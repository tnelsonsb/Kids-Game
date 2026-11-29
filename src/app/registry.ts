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
  /** Image key shown on the hub tile. */
  icon: string;
  /** Hub tile color. */
  color: number;
  /** All the scene classes this activity uses. */
  scenes: Array<new () => Phaser.Scene>;
  /** The scene key to start when the tile is tapped. */
  entryScene: string;
  /** Voice lines this activity adds (id -> text). */
  voiceLines?: Record<string, string>;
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
