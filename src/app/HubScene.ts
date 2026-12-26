import Phaser from 'phaser';
import { addArt, setBaseScale } from '../core/art';
import { popIn, wobble } from '../core/fx/juice';
import { DESIGN } from '../core/layout';
import { BaseScene } from '../core/scenes/BaseScene';
import { addBackdrop } from '../core/ui/Backdrop';
import { createChef, type Chef } from '../core/ui/Chef';
import { app } from './context';
import { releaseGameImages } from './artLoader';
import { CURRENT_WORLD, gameTiles, getWorld, worldActivities } from './registry';
import { TileGrid } from './tiles';

/**
 * A WORLD'S MINI-HUB (the kitchen, the garage...): one big bouncing tile per game in
 * that world (from the registry, so a new game appears here by itself), plus tiles
 * of games still to come. The little house (top left) goes back to the home screen.
 * Which world: the one remembered by goToWorld().
 */
export class HubScene extends BaseScene {
  constructor() {
    super('Hub');
  }

  create(): void {
    const world = getWorld((this.registry.get(CURRENT_WORLD) as string | undefined) ?? '');
    this.setupScene({ music: world.music, chef: world.companion === 'chef' });
    // Free the last game's pictures (they reload when it's picked again); keep this world's, and the tiles.
    releaseGameImages(this, world.art, gameTiles(world.id));
    addBackdrop(this, world.backdrop);

    let chef: Chef | undefined;
    if (world.companion === 'chef') {
      chef = createChef(this, 200, 860, 0.62).setDepth(20);
      popIn(this, chef.container, 200, 600);
      this.time.delayedCall(700, () => chef?.wave());
      this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
        const p = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        if (chef?.hitTest(p.x, p.y)) chef.tickle();
      });
    }
    this.time.delayedCall(400, () => app.voice.say(world.hello, { interrupt: false }));

    const grid = new TileGrid(this);
    const games = worldActivities(world.id);
    // Games not built yet: their tiles show with a cone, until a game uses that picture.
    const soon = (world.comingSoon ?? []).filter((key) => !games.some((g) => g.icon === key));
    const count = games.length + soon.length;
    // Two rows (more than three games) sit a little lower, away from the top edge.
    const spots = TileGrid.layout(count, DESIGN.cx + (chef ? 120 : 0), count > 3 ? 555 : 520, 380);

    games.forEach((a, i) => {
      grid.add(a.icon, spots[i], i, () => {
        this.goTo('Loading', { target: a.entryScene, groups: a.art, keys: a.pictures }); // (goTo stops any voice, so speak after it)
        if (a.nameVoice) app.voice.say(a.nameVoice);
      }, { onDown: () => chef?.cheer() });
    });
    soon.forEach((key, j) => {
      const i = games.length + j;
      const tile = grid.add(key, spots[i], i, () => {
        wobble(this, tile, 8);
        if (world.comingSoonVoice) app.voice.say(world.comingSoonVoice);
      }, { leaves: false });
      const cone = addArt(this, tile.x + 110 * spots[i].scale, tile.y + 100 * spots[i].scale, 'ui.cone').setDepth(11);
      setBaseScale(cone, cone.scaleX * spots[i].scale);
      popIn(this, cone, 500 + i * 150, 500);
      // The cone rides along with its tile's bobbing.
      const follow = () => cone.setY(tile.y + 100 * spots[i].scale);
      this.events.on(Phaser.Scenes.Events.UPDATE, follow);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.UPDATE, follow));
    });

    // Back to the home screen.
    const home = addArt(this, 110, 110, 'ui.home-button').setDepth(50);
    home.setScale(home.scaleX * 0.55);
    setBaseScale(home, home.scaleX);
    popIn(this, home, 500);
    grid.pressable(home, () => this.goTo('Home'));

    this.useIdleHint({
      firstDelayMs: 5000,
      repeatMs: 8000,
      onHint: (count) => {
        const playable = grid.tiles.slice(0, games.length);
        // Nothing to play here yet: point at the house instead.
        const t = playable.length ? playable[count % playable.length] : home;
        this.hand.showTap(t.x + 60, t.y + 60);
        if (count % 2 === 1) app.voice.say(playable.length ? world.pick : (world.comingSoonVoice ?? world.pick));
      },
    });
  }
}
