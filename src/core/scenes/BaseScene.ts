import Phaser from 'phaser';
import { app } from '../../app/context';
import { allActivities, CURRENT_WORLD, getWorld, hubPictures } from '../../app/registry';
import { attach3D, MENUS, plays3D } from '../three/mode';
import { DESIGN, RENDER_SCALE } from '../layout';
import { IdleHinter, type IdleHinterOptions } from '../ui/IdleHinter';
import { PointingHand } from '../ui/PointingHand';
import { installTapFeedback } from '../ui/TapFeedback';

/** Warm peach used for fades between scenes. */
const FADE = { r: 255, g: 217, b: 168 };

/**
 * Every scene in the game extends this. It gives you:
 *  - the 1600 x 1200 stage, centered and crisp on any iPad
 *  - a soft fade in/out between scenes (`this.goTo('SceneKey')`)
 *  - a ripple + sound on every touch
 *  - `this.hand` (pointing hand) and `this.useIdleHint(...)`
 *
 * RULE: call `this.setupScene()` first thing in your create().
 */
export abstract class BaseScene extends Phaser.Scene {
  protected hand!: PointingHand;
  protected hinter?: IdleHinter;
  private leaving = false;

  protected setupScene(options: { music?: string; chef?: boolean } = {}): void {
    this.leaving = false;
    this.hinter = undefined;
    // A game that is played in 3D: its pictures and Bear are drawn by the 3D layer.
    // (A menu needs that only for the 3D Chef: `chef`. The other menus are finished pictures.)
    if (plays3D(options.chef ? MENUS : allActivities().find((a) => a.entryScene === this.scene.key)?.view3d)) attach3D(this);
    const cam = this.cameras.main;
    cam.setZoom(RENDER_SCALE);
    cam.centerOn(DESIGN.cx, DESIGN.cy);
    const recenter = () => {
      cam.setZoom(RENDER_SCALE);
      cam.centerOn(DESIGN.cx, DESIGN.cy);
    };
    this.scale.on(Phaser.Scale.Events.RESIZE, recenter);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, recenter));

    // A finger must move a little before a drag starts, so a wobbly tap stays a tap.
    this.input.dragDistanceThreshold = 8;
    cam.fadeIn(320, FADE.r, FADE.g, FADE.b);
    installTapFeedback(this);
    this.hand = new PointingHand(this);
    if (options.music) app.audio.playMusic(options.music);
  }

  /** Show a hint (hand + voice) after a few idle seconds. */
  protected useIdleHint(opts: IdleHinterOptions): IdleHinter {
    this.hinter = new IdleHinter(this, {
      ...opts,
      onCancel: () => {
        this.hand.hide();
        opts.onCancel?.();
      },
    });
    return this.hinter;
  }

  /**
   * Go to a world's mini-hub (the kitchen, the garage...): its pictures and tiles load first
   * (instantly if they're already there). With no id: the world the child is in now.
   */
  protected goToWorld(id?: string): void {
    const world = getWorld(id ?? (this.registry.get(CURRENT_WORLD) as string | undefined) ?? '');
    this.registry.set(CURRENT_WORLD, world.id);
    this.goTo('Loading', { target: 'Hub', groups: world.art, keys: hubPictures(world.id) });
  }

  /** Fade out and switch to another scene. */
  protected goTo(key: string, data?: object): void {
    if (this.leaving) return;
    this.leaving = true;
    this.input.enabled = false;
    this.hinter?.pause();
    app.voice.stop();
    const cam = this.cameras.main;
    cam.fadeOut(300, FADE.r, FADE.g, FADE.b);
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.input.enabled = true;
      this.scene.start(key, data);
    });
  }
}
