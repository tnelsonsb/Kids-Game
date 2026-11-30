import type { Point, StepVoice } from '../cooking/types';

/** The inside of a see-through container (blender jar, glass), relative to its center. */
export interface VesselShape {
  back: string;
  front: string;
  /** Inside: top and bottom edge heights, and half their widths (it can taper). */
  top: number;
  bottom: number;
  topHalf: number;
  bottomHalf: number;
}

export interface Fruit {
  id: string;
  key: string;
  /** What it adds to the drink's color when blended. */
  color: number;
  voice: string;
  /** Where its basket sits. */
  bin: Point;
}

export interface Decoration {
  id: string;
  key: string;
  voice: string;
  bin: Point;
  /** straw = stands in the drink; top = sits on the drink; rim = clips on the glass edge. */
  spot: 'straw' | 'top' | 'rim';
}

/**
 * A DRINK RECIPE (smoothies, later milkshakes...): played by DrinkScene in this order:
 *   fruits into the blender → pour milk → blend (hold the button; the color comes from
 *   the fruits chosen) → pour into a glass → decorate → serve (Bear sips it).
 */
export interface DrinkRecipe {
  id: string;
  sceneKey: string;
  music: string;
  finaleMusic?: string;
  backdrop: string;
  chef?: { x: number; y: number; scale: number };
  counter: string;
  stickers: string[];
  voice: { intro: string; sticker: string; again: string };
  icons: { fruit: string; milk: string; blend: string; pour: string; decorate: string; serve: string };

  blender: {
    /** Where the jar sits on its base. */
    x: number;
    y: number;
    jar: VesselShape;
    base: string;
    baseAt: Point;
    button: string;
    buttonAt: Point;
    blade: string;
  };
  fruits: {
    items: Fruit[];
    bin: { back: string; front: string };
    /** How big fruits are inside the jar. */
    scaleInJar: number;
    minPieces: number;
    maxPieces: number;
    doneHint: string;
    voice: StepVoice;
  };
  milk: { key: string; home: Point; color: number; voice: StepVoice };
  blend: {
    /** How long blending takes in total (ms of holding / tapping). */
    needMs: number;
    /** How much milk shows through (0 = pure fruit color, 1 = white). */
    milkiness: number;
    voice: StepVoice;
  };
  glass: VesselShape & { pourAt: Point; decorateAt: Point; decorateScale: number };
  pour: { voice: StepVoice };
  decorate: {
    items: Decoration[];
    bin: { back: string; front: string };
    minPieces: number;
    maxPieces: number;
    doneHint: string;
    voice: StepVoice;
  };
  serve: {
    backdrop: string;
    customer: Point;
    tableY: number;
    coaster: string;
    /** Where the drink waits, and where it goes to be sipped (in front of Bear). */
    waitAt: Point;
    sipAt: Point;
    scale: number;
    sips: number;
    yumVoice: string;
    voice: StepVoice;
  };
}
