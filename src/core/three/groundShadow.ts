import Phaser from 'phaser';
import { layerFor } from './mode';

/** How big the shadow is and where, for a thing at its normal size (stage px from its middle). */
export interface ShadowSpot {
  width: number;
  height: number;
  /** How far below the middle its feet or wheels are. */
  feet: number;
  dx?: number;
}

/**
 * In 3D: a soft shadow on the ground under a vehicle (or Bear). `groundY` = where the
 * ground is (stage y); then the shadow stays there, fading, when the thing hops. Without
 * it the shadow simply follows; null = no shadow just now. Does nothing in 2D.
 */
export function groundShadow(scene: Phaser.Scene, of: Phaser.GameObjects.Container | Phaser.GameObjects.Image, spot: ShadowSpot, groundY?: () => number | undefined | null): void {
  if (!layerFor(scene)) return;
  if (!scene.textures.exists('fx.shadow')) {
    const tex = scene.textures.createCanvas('fx.shadow', 128, 128)!;
    const g = tex.context.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(40,30,45,1)');
    g.addColorStop(0.55, 'rgba(40,30,45,0.75)');
    g.addColorStop(1, 'rgba(40,30,45,0)');
    tex.context.fillStyle = g;
    tex.context.fillRect(0, 0, 128, 128);
    tex.refresh();
  }
  const shadow = scene.add.image(0, 0, 'fx.shadow').setAngle(3);
  const follow = () => {
    const s = Math.abs(of.scaleX);
    const feet = of.y + spot.feet * s;
    const g = groundY?.();
    const ground = g ?? feet;
    const high = Math.max(0, ground - feet);
    // (On its own on the stage: not while it sits in something else.)
    shadow.setVisible(g !== null && of.visible && s > 0.01 && !of.parentContainer);
    shadow.setPosition(of.x + (spot.dx ?? 0) * of.scaleX, ground - spot.height * 0.24 * s).setDepth(of.depth - 1);
    shadow.setDisplaySize(spot.width * s, spot.height * s).setAlpha((0.5 * of.alpha) / (1 + high / 120));
  };
  follow();
  const stop = () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow);
    shadow.destroy();
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
  of.once(Phaser.GameObjects.Events.DESTROY, stop);
}
