import Phaser from 'phaser';
import { attach3D, layerFor, prepare3D } from '../core/three/mode';
import { hopBear } from '../core/construction/bearMoves';
import { addArt, setBaseScale } from '../core/art';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { type Bear, createBear } from '../core/ui/Bear';
import { imagesWithKeys } from '../manifests/images';
import { queueImages } from './artLoader';

const TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '-apple-system, Segoe UI, sans-serif',
  fontSize: '27px',
  color: '#3b2417',
};
const BACKDROP = 'construction.bg-site';
const HARD_HAT = 'construction.hard-hat';
const PARTY_HAT = 'chars.party-hat';
const FRONT = 700; // buttons stay on the front canvas

/**
 * 3D BEAR TEST SCREEN (grown-ups only): open the game with ?bear3d.
 * The full Bear and the small one for vehicle cabs, a button for every pose and move,
 * and the speed in frames per second. Drag a finger around: Bear watches it.
 */
export class Bear3DScene extends BaseScene {
  private bears: Bear[] = [];
  private hats: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('Bear3D');
  }

  preload(): void {
    queueImages(this, imagesWithKeys([BACKDROP, HARD_HAT]));
  }

  create(): void {
    this.setupScene();
    const wait = this.add.text(DESIGN.cx, DESIGN.cy, 'Bear is getting ready...', TEXT).setOrigin(0.5).setDepth(FRONT);
    void prepare3D(this.game).then((layer) => {
      if (!layer) {
        wait.setText('3D is not available on this device.');
        return;
      }
      wait.destroy();
      attach3D(this);
      this.build();
    });
  }

  private build(): void {
    addArt(this, DESIGN.cx, DESIGN.cy, BACKDROP).setDepth(-100);
    this.hats = [];
    const big = createBear(this, 620, 700, { pose: 'stand' });
    const little = createBear(this, 1270, 800, { small: true, pose: 'drive' });
    little.container.setScale(0.4);
    setBaseScale(little.container, 0.4);
    this.bears = [big, little];
    this.data.set('bears', this.bears); // for testing from the browser console

    const all = (fn: (b: Bear) => void) => () => this.bears.forEach(fn);
    let reaching = false;
    let swimming = false;
    let hopping = false;
    this.row(150, [
      ['Stand', all((b) => b.pose('stand'))],
      ['Sit', all((b) => b.pose('sit'))],
      ['Drive', all((b) => b.pose('drive'))],
      ['Hop on spot', all((b) => b.hop(60))],
      ['Hop along', () => {
        if (hopping) return;
        hopping = true;
        const home = { x: big.container.x, y: big.container.y };
        hopBear(this, big, { x: home.x + 380, y: home.y }, () => hopBear(this, big, home, () => (hopping = false)));
      }],
      ['Wave', all((b) => b.wave())],
      ['Hard hat', () => this.wear(HARD_HAT)],
      ['Party hat', () => this.wear(PARTY_HAT)],
    ]);
    this.row(230, [
      ['Happy', all((b) => b.happy())],
      ['Normal', all((b) => b.normal())],
      ['Reach', () => ((reaching = !reaching), this.bears.forEach((b) => b.reach(reaching)))],
      ['Mouth open', all((b) => b.mouthOpen())],
      ['Bite + chew', all((b) => (b.mouthClosed(), b.nod()))],
      ['Nod', all((b) => b.nod())],
      ['Blink', all((b) => b.blinkNow())],
      ['Swim', () => ((swimming = !swimming), this.bears.forEach((b) => b.swim(swimming)))],
    ]);

    // Speed, bottom left.
    const stats = this.add.text(60, 1110, '', { ...TEXT, fontSize: '34px', backgroundColor: '#fffaf0', padding: { x: 16, y: 10 } }).setDepth(FRONT);
    let frames = 0;
    let since = this.time.now;
    let lowest = Infinity;
    const count = () => {
      frames++;
      const gap = this.game.loop.time - since;
      if (gap < 1000) return;
      const fps = Math.round((frames * 1000) / gap);
      if (gap < 1500 && this.time.now > 4000) lowest = Math.min(lowest, fps);
      frames = 0;
      since = this.game.loop.time;
      const s = layerFor(this)?.stats();
      if (s) stats.setText(`${fps} frames a second   (lowest ${lowest === Infinity ? '...' : lowest})   sharpness ${s.sharpness.toFixed(2)}x   ${Math.round(s.triangles / 1000)}k triangles`);
    };
    since = this.game.loop.time;
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, count);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, count));

    const look = (p: Phaser.Input.Pointer) => {
      const at = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      if (p.isDown && at.y > 280) this.bears.forEach((b) => b.watch(at.x, at.y));
    };
    this.input.on(Phaser.Input.Events.POINTER_DOWN, look);
    this.input.on(Phaser.Input.Events.POINTER_MOVE, look);
    this.input.on(Phaser.Input.Events.POINTER_UP, () => this.bears.forEach((b) => b.stopWatching()));
  }

  /** Put a hat on both Bears; the same button again takes it off. */
  private wear(key: string): void {
    const had = this.hats.some((h) => h.texture.key === key);
    this.hats.forEach((h) => h.destroy());
    this.hats = had ? [] : this.bears.map((b) => (key === HARD_HAT ? b.wear(key).setPosition(0, -196).setAngle(-4) : b.wear(key)));
  }

  private row(y: number, actions: Array<[string, () => void]>): void {
    actions.forEach(([label, fn], i) => {
      const x = 107 + i * 198;
      const bg = this.add.rectangle(x, y, 184, 66, 0xfffaf0).setStrokeStyle(4, 0x4a2c1d).setDepth(FRONT).setInteractive();
      this.add.text(x, y, label, TEXT).setOrigin(0.5).setDepth(FRONT + 1);
      bg.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, fn);
    });
  }
}
