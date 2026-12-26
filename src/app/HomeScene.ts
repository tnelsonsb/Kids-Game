import Phaser from 'phaser';
import { popIn } from '../core/fx/juice';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { createChef } from '../core/ui/Chef';
import { app } from './context';
import { imagesWithKeys } from '../manifests/images';
import { queueImages, releaseGameImages } from './artLoader';
import { homeWorlds, worldTiles } from './registry';
import { stickerBookPictures } from './StickerBookScene';
import { addStickerBook, TileGrid } from './tiles';

/**
 * THE HOME SCREEN: one big tile per WORLD (the kitchen, the garage... from the
 * registry, so a new world appears by itself) and the shared sticker book.
 * Each tile opens that world's mini-hub. The game starts here (no title screen).
 */
export class HomeScene extends BaseScene {
  constructor() {
    super('Home');
  }

  /** Nothing from any world or game is needed here: free it all, then load the worlds' tiles. */
  preload(): void {
    releaseGameImages(this, [], worldTiles());
    queueImages(this, imagesWithKeys(worldTiles()));
  }

  create(): void {
    this.setupScene({ music: 'title', chef: true });
    addBackdrop(this, 'bg.home');

    const worlds = homeWorlds();
    // From eight worlds on, the two full rows need the whole width: Chef and the sticker book stand below them.
    const full = worlds.length > 7;
    const chef = (full ? createChef(this, 215, 1035, 0.45) : createChef(this, 200, 870, 0.6)).setDepth(20);
    popIn(this, chef.container, 200, 600);
    this.time.delayedCall(700, () => chef.wave());
    // The game opens straight onto this screen. In the iPad app the sound starts by itself, so
    // the hello comes right away (or as soon as the sound is ready, within a second). On the
    // website sound needs a touch first, so until then the hello waits: a first tap on empty
    // space says it (a tap on a tile just goes there, and that world says its own name).
    const hello = () => this.time.delayedCall(400, () => app.voice.say('home.hello', { interrupt: false }));
    if (app.audio.unlocked) hello();
    else {
      let waiting = true;
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (waiting = false));
      const greetOnTap = (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
        waiting = false;
        this.input.off(Phaser.Input.Events.POINTER_UP, greetOnTap);
        const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        if (!over.length && !chef.hitTest(p.x, p.y)) app.voice.say('home.hello'); // (the chef giggles instead)
      };
      this.input.on(Phaser.Input.Events.POINTER_UP, greetOnTap);
      void app.audio.whenRunning(1000).then((running) => {
        if (!running || !waiting) return; // no sound yet, or a tap came first
        this.input.off(Phaser.Input.Events.POINTER_UP, greetOnTap);
        hello();
      });
    }
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      if (chef.hitTest(p.x, p.y)) chef.tickle();
    });

    const grid = new TileGrid(this);
    // Two worlds side by side at full size; three or more get a bit smaller so the row
    // still fits between the chef and the right edge.
    const k = full ? 0.78 : worlds.length >= 3 ? 0.8 : 1;
    // (Two rows of four and three: the top row fits over the chef's hat, the lower one steps aside for him.)
    const [cx, cy] = full ? [DESIGN.cx, 445] : worlds.length > 6 ? [DESIGN.cx, 510] : [DESIGN.cx + 90, 540];
    const spots = TileGrid.layout(worlds.length, cx, cy, 500 * k).map((s) => ({ ...s, x: s.x + (worlds.length === 7 && s.y > cy ? 70 : 0), scale: s.scale * k }));
    worlds.forEach((w, i) => {
      grid.add(w.tile, spots[i], i, () => {
        this.goToWorld(w.id); // (goTo stops any voice, so speak after it)
        app.voice.say(w.nameVoice);
      }, { onDown: () => chef.cheer() });
    });

    addStickerBook(this, grid, () => {
      // The sticker book's pictures load first (stickers aren't kept in memory all the time).
      this.goTo('Loading', { target: 'Stickers', groups: [], keys: stickerBookPictures() });
      app.voice.say('hub.stickers');
    });

    this.useIdleHint({
      firstDelayMs: 5000,
      repeatMs: 8000,
      onHint: (count) => {
        const t = grid.tiles[count % Math.max(1, worlds.length)];
        if (t) this.hand.showTap(t.x + 70, t.y + 70);
        if (count % 2 === 1) app.voice.say('home.pick');
      },
    });
  }
}
