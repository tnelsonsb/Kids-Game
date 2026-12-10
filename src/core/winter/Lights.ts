import Phaser from 'phaser';
import { addArt, baseScale, setBaseScale } from '../art';
import { RENDER_SCALE } from '../layout';

/** One light: the colored bulb and the soft glow around it. */
export interface Bulb {
  img: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  color: number;
}

/** How big the glow is around a bulb (stage px across) and how bright, normally. */
const GLOW = { size: 96, alpha: 0.5 };

/** The soft glow picture: a white dot that fades out to nothing at its edge. */
export const GLOW_KEY = 'winter.glow';
const GLOW_PX = 64;

/** Draws the soft glow picture (once). */
export function makeGlowTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(GLOW_KEY)) return;
  const size = Math.round(GLOW_PX * RENDER_SCALE);
  const t = scene.textures.createCanvas(GLOW_KEY, size, size)!;
  const c = t.getContext();
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  t.refresh();
}

/** A soft glow on the stage (or in a container: set its scale for that). `size` = stage px across. */
export function addGlow(scene: Phaser.Scene, x: number, y: number, size: number, color: number): Phaser.GameObjects.Image {
  makeGlowTexture(scene);
  const img = scene.add.image(x, y, GLOW_KEY).setBlendMode(Phaser.BlendModes.ADD).setTint(color);
  img.setScale(size / (GLOW_PX * RENDER_SCALE));
  return img;
}

/**
 * STRINGS OF CHRISTMAS LIGHTS: little bulbs (one white picture, tinted) with a soft glow
 * around each, added one at a time. They can live inside something that moves (the tree's
 * container) or straight on the stage. They twinkle now and then by themselves, can all
 * glow brighter at once (the room goes dark at the end) and change color in a wave.
 */
export class Lights {
  readonly bulbs: Bulb[] = [];
  private next = 0;
  private bright = 1;
  private timer: Phaser.Time.TimerEvent;

  constructor(
    private scene: Phaser.Scene,
    private key: string,
    private colors: number[],
    /** Add them into this (they move with it), or straight on the stage at `depth`. */
    private parent?: Phaser.GameObjects.Container,
    private depth = 200,
  ) {
    this.timer = scene.time.addEvent({ delay: 260, loop: true, callback: () => this.twinkle() });
  }

  /** The next color in turn. */
  get nextColor(): number {
    return this.colors[this.next % this.colors.length];
  }

  /** Adds a bulb at (x, y) (in the parent's units), hanging at `angle`. It pops on. */
  add(x: number, y: number, angle = 0, color = this.nextColor, scale = 1): Bulb {
    this.next++;
    const { scene } = this;
    // (In a scaled container, sizes are in its units: undo its scale so bulbs look the same.)
    const k = this.parent ? 1 / Math.abs(this.parent.scaleX) : 1;
    const glow = addGlow(scene, x, y, GLOW.size * scale * k, color);
    const gs = glow.scaleX;
    glow.setAlpha(Math.min(0.9, GLOW.alpha * this.bright));
    setBaseScale(glow, gs);
    const img = addArt(scene, x, y, this.key).setTint(color).setAngle(angle).setOrigin(0.5, 0.15);
    const s = img.scaleX * scale * k;
    img.setScale(s * 0.2);
    setBaseScale(img, s);
    scene.tweens.add({ targets: img, scale: s, duration: 220, ease: 'Back.easeOut' });
    if (this.parent) this.parent.add([glow, img]);
    else {
      glow.setDepth(this.depth);
      img.setDepth(this.depth + 1);
    }
    const bulb = { img, glow, color };
    this.bulbs.push(bulb);
    return bulb;
  }

  /** Changes a bulb's color. */
  recolor(b: Bulb, color: number): void {
    b.color = color;
    b.img.setTint(color);
    b.glow.setTint(color);
  }

  /** All the glows brighter (2 = in the dark) or back to normal (1), smoothly. */
  setBright(level: number, ms = 800): void {
    this.bright = level;
    const alpha = Math.min(0.9, GLOW.alpha * level);
    this.bulbs.forEach((b) =>
      this.scene.tweens.add({ targets: b.glow, alpha, scale: baseScale(b.glow).x * (level > 1 ? 1.3 : 1), duration: ms }),
    );
  }

  /** A random bulb flickers brighter for a moment. */
  private twinkle(): void {
    const b = this.bulbs[Math.floor(Math.random() * this.bulbs.length)];
    if (!b || !b.glow.active) return;
    const a = Math.min(0.9, GLOW.alpha * this.bright);
    this.scene.tweens.add({ targets: b.glow, alpha: Math.min(1, a + 0.35), duration: 180, yoyo: true, onComplete: () => b.glow.setAlpha(a) });
  }

  destroy(): void {
    this.timer.remove();
    this.bulbs.forEach((b) => {
      b.img.destroy();
      b.glow.destroy();
    });
    this.bulbs.length = 0;
  }
}
