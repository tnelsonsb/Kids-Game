import Phaser from 'phaser';
import { addArt, setBaseScale } from '../art';
import { popIn } from '../fx/juice';
import { DESIGN, RENDER_SCALE, VIEW_EDGE } from '../layout';
import { bearShadow } from '../construction/bearMoves';
import { layerFor } from '../three/mode';
import { AS_3D, setToy } from '../three/Model3D';
import { type Bear, createBear } from '../ui/Bear';
import { DecoTree } from './DecoTree';
import { Lights } from './Lights';
import { Snowman } from './Snowman';
import type { HouseSpec, Point, WinterRecipe } from './types';

/** Depths: the snowman / tree, things on the street, Bear, the falling snow. */
export const DEPTH = { dark: 90, thing: 100, street: 120, lights: 200, bear: 300, sled: 310, snow: 450 };

/** In 3D: how the sled Bear rides is turned toward us. */
const SLED_3D = { yaw: -0.24, pitch: 0.16, side: 0.5, seat: 0, front: 1.5 };
/** In 3D: Bear stands on the ground when his middle is below this (stage y), so he has a shadow. */
const ON_GROUND = 900;

/** Bear's sled: the sled picture with Bear sitting in it (his legs hidden behind its front). */
export class Sled {
  readonly container: Phaser.GameObjects.Container;
  readonly image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, key: string, at: Point, bear: Bear, bearScale: number) {
    this.image = addArt(scene, 0, 0, key).setOrigin(0.5, 1);
    this.container = scene.add.container(at.x, at.y, [bear.container, this.image]).setDepth(DEPTH.sled);
    setBaseScale(this.container, 1);
    // (His feet are about 215 of his own units below his middle: they rest just inside the seat.)
    bear.container.setPosition(-20, -this.image.displayHeight * 0.5 - 215 * bearScale).setScale(bearScale);
    if (layerFor(scene)) {
      // In 3D it's a real sled: Bear sits on top of its seat, turned the way it slides.
      this.image.setData(AS_3D, 'winter.sled-ride');
      setToy(this.container, SLED_3D);
      bear.pose('drive');
      bear.container.setPosition(-25, -98 - 202 * bearScale);
    }
    setBaseScale(bear.container, bearScale);
  }
}

/** A lit-up house on the street. */
export interface House {
  spec: HouseSpec;
  img: Phaser.GameObjects.Image;
  lit: boolean;
}

/**
 * THE WINTER SCENE'S THINGS that stay from one step to the next: Bear (in his wool hat)
 * standing in the snow or sitting in his sled, the snow that is always falling, the
 * Christmas tree, the snowman, the street of houses and all their lights. Each is made the
 * first time a step needs it.
 */
export class Winter {
  readonly bear: Bear;
  /** Every string of lights in the game (the light show recolors them all). */
  readonly allLights: Lights[] = [];
  private _tree?: DecoTree;
  private _snowman?: Snowman;
  private _sled?: Sled;
  private _street?: { houses: House[]; lights: Lights };
  private dark?: Phaser.GameObjects.Rectangle;
  private bearTimer?: Phaser.Time.TimerEvent;
  private flakes?: Phaser.GameObjects.Particles.ParticleEmitter;
  private snowing = true;

  constructor(
    private scene: Phaser.Scene,
    readonly recipe: WinterRecipe,
  ) {
    const b = recipe.bear;
    this.bear = createBear(scene, b.x, b.y, { small: true, pose: 'stand' });
    bearShadow(scene, this.bear, ON_GROUND);
    this.bear.container.setScale(b.scale).setDepth(DEPTH.bear);
    setBaseScale(this.bear.container, b.scale);
    this.bear.wear(recipe.hat).setPosition(0, -200).setAngle(-6);
    if (recipe.sled) {
      const s = recipe.sled;
      this._sled = new Sled(scene, s.key, s.at, this.bear, s.bearScale);
      popIn(scene, this._sled.container, 200);
    } else popIn(scene, this.bear.container, 200);
    scene.time.delayedCall(700, () => this.bear.wave(1200));
    this.snowfall();
  }

  /** Snow drifts down all the time, everywhere (something always moves). */
  private snowfall(): void {
    const flakes = this.scene.add.particles(0, 0, 'fx.dot', {
      x: { min: VIEW_EDGE.left, max: VIEW_EDGE.right },
      y: -30,
      speedY: { min: 50, max: 110 },
      speedX: { min: -25, max: 25 },
      lifespan: 16000,
      scale: { min: 0.08 / RENDER_SCALE, max: 0.2 / RENDER_SCALE },
      alpha: { min: 0.6, max: 0.95 },
      frequency: 140,
      advance: 12000,
    });
    flakes.setDepth(DEPTH.snow);
    this.flakes = flakes;
  }

  /** Snow outside; none indoors (the flakes already falling fade away). */
  setSnow(on: boolean): void {
    if (!this.flakes || this.snowing === on) return;
    this.snowing = on;
    if (on) {
      this.flakes.setAlpha(1);
      this.flakes.start();
    } else {
      this.flakes.stop();
      this.scene.tweens.add({ targets: this.flakes, alpha: 0, duration: 500, onComplete: () => this.flakes?.killAll() });
    }
  }

  /** Bear claps and smiles, then looks normal again. */
  cheerBear(): void {
    this.bear.happy();
    this.bearTimer?.remove();
    this.bearTimer = this.scene.time.delayedCall(2600, () => this.bear.normal());
  }

  /** Bear goes (back) to his spot (or `at`), standing on his own. */
  bearHome(at?: Point): void {
    const b = this.recipe.bear;
    this.scene.tweens.killTweensOf(this.bear.container);
    this.bear.container.setPosition(at?.x ?? b.x, at?.y ?? b.y).setScale(b.scale).setAngle(0).setVisible(true);
    setBaseScale(this.bear.container, b.scale);
    popIn(this.scene, this.bear.container, 100);
  }

  /** The Christmas tree (made the first time, standing at the recipe's spot). */
  get tree(): DecoTree {
    if (!this._tree) {
      const t = this.recipe.tree;
      if (!t) throw new Error('This winter game has no tree (tree in the recipe)');
      this._tree = new DecoTree(this.scene, t.key, t.at.x, t.at.y, t.scale, this.recipe.bulb, this.recipe.lightColors, DEPTH.thing);
      this.allLights.push(this._tree.lights);
    }
    return this._tree;
  }

  get hasTree(): boolean {
    return !!this._tree;
  }

  /** The snowman (made the first snowball that lands, standing on `base`). */
  snowman(base?: Point): Snowman {
    if (!this._snowman) {
      if (!base) throw new Error('The snowman needs a spot');
      this._snowman = new Snowman(this.scene, base, DEPTH.thing);
    }
    return this._snowman;
  }

  get sled(): Sled {
    if (!this._sled) throw new Error('This winter game has no sled (sled in the recipe)');
    return this._sled;
  }

  /** The street of houses (made the first time) and the lights along their roofs. */
  street(specs: HouseSpec[]): { houses: House[]; lights: Lights } {
    if (!this._street) {
      const lights = new Lights(this.scene, this.recipe.bulb, this.recipe.lightColors, undefined, DEPTH.lights);
      const houses = specs.map((spec, i) => {
        const img = addArt(this.scene, spec.at.x, spec.at.y, spec.key).setDepth(DEPTH.street);
        img.setScale(img.scaleX * spec.scale);
        setBaseScale(img, img.scaleX);
        popIn(this.scene, img, 100 + i * 90);
        return { spec, img, lit: false };
      });
      this._street = { houses, lights };
      this.allLights.push(lights);
    }
    return this._street;
  }

  /** The room goes dark (only the lights shine), or light again. */
  setDark(on: boolean, alpha = 0.55): void {
    if (!this.dark) {
      this.dark = this.scene.add
        .rectangle(DESIGN.cx, DESIGN.cy, VIEW_EDGE.right - VIEW_EDGE.left + 400, DESIGN.height + 400, 0x0b1030, 1)
        .setDepth(DEPTH.dark)
        .setAlpha(0);
    }
    this.scene.tweens.add({ targets: this.dark, alpha: on ? alpha : 0, duration: 900 });
    this.allLights.forEach((l) => l.setBright(on ? 2.4 : 1));
  }
}
