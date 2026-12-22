import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { popIn } from '../fx/juice';
import { layerFor } from '../three/mode';
import { type Bear, createBear } from '../ui/Bear';
import { Canvas } from './Canvas';
import { Picker } from './Picker';
import type { StudioRecipe } from './types';

/** The paper sits above the room, the tools above the paper. */
export const D = { paper: 100, drawing: 110, page: 120, lines: 130, frame: 140, tools: 500 } as const;

/**
 * THE ART STUDIO: what stays on screen from one step to the next. Bear the artist (in his
 * beret), the sheet of paper on the easel and the drawing on it, and the paint colors.
 * Each is made the first time a step asks for it.
 */
export class Studio {
  readonly bear: Bear;
  private _paper?: Phaser.GameObjects.GameObject;
  private _canvas?: Canvas;
  private _palette?: Picker;
  private bearTimer?: Phaser.Time.TimerEvent;

  constructor(
    private scene: Phaser.Scene,
    readonly recipe: StudioRecipe,
  ) {
    const b = recipe.bear;
    this.bear = createBear(scene, b.x, b.y);
    this.bear.container.setScale(b.scale).setDepth(400);
    setBaseScale(this.bear.container, b.scale);
    this.bear.wear(recipe.hat).setPosition(-6, -200).setAngle(-10);
    popIn(scene, this.bear.container, 200);
    scene.time.delayedCall(700, () => this.bear.wave(1200));
  }

  /** The white sheet of paper (with a soft shadow and an outline). */
  get paper(): Phaser.GameObjects.GameObject {
    // (In 3D it is a picture of a real sheet, with its own shadow.)
    if (!this._paper && layerFor(this.scene)) this._paper = addArt(this.scene, this.recipe.paper.x, this.recipe.paper.y, 'studio.paper').setDepth(D.paper);
    if (!this._paper) {
      const p = this.recipe.paper;
      const g = this.scene.add.graphics().setDepth(D.paper);
      const l = p.x - p.width / 2;
      const t = p.y - p.height / 2;
      g.fillStyle(0x4a2c1d, 0.18);
      g.fillRoundedRect(l + 10, t + 14, p.width, p.height, 18);
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(l, t, p.width, p.height, 18);
      g.lineStyle(8, 0x4a2c1d, 1);
      g.strokeRoundedRect(l, t, p.width, p.height, 18);
      this._paper = g;
    }
    return this._paper;
  }

  /** The drawing on the paper (stays from step to step). */
  get canvas(): Canvas {
    if (!this._canvas) {
      this.paper;
      const p = this.recipe.paper;
      // (A little inside the outline, so the drawing never covers it.)
      this._canvas = new Canvas(this.scene, p.x, p.y, p.width - 12, p.height - 12).setDepth(D.drawing);
    }
    return this._canvas;
  }

  /** The paint colors down the right side. */
  get palette(): Picker {
    if (!this._palette) {
      const r = this.recipe;
      this._palette = new Picker(
        this.scene,
        r.colors.map((c) => ({ key: 'studio.paint', tint: c.color })),
        r.palette.x,
        r.palette.top,
        r.palette.bottom,
        96,
        D.tools,
      );
      this._palette.select(0, false);
    }
    return this._palette;
  }

  /** Puts the colors away (steps that don't use them). */
  hidePalette(): void {
    this._palette?.setVisible(false);
  }

  /** The color picked now. */
  get color(): number {
    return this.recipe.colors[Math.max(0, this.palette.selected)].color;
  }

  /** A tap on the colors: pick that one (and say its name). True if it was a color. */
  pickColor(x: number, y: number): boolean {
    if (!this._palette) return false;
    const i = this._palette.hit(x, y);
    if (i < 0) return false;
    if (i !== this._palette.selected) this._palette.select(i);
    app.voice.say(this.recipe.colors[i].voice);
    app.audio.playSfx('pop', { pitch: 0.9 + i * 0.06 });
    app.haptics.play('light');
    return true;
  }

  /** Bear claps and smiles, then looks normal again. */
  cheerBear(): void {
    this.bear.happy();
    this.bearTimer?.remove();
    this.bearTimer = this.scene.time.delayedCall(2600, () => this.bear.normal());
  }
}
