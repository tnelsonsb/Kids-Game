import Phaser from 'phaser';
import { app } from '../../app/context';
import { baseScale } from '../art';
import { squash } from '../fx/juice';

/**
 * Toddler-proof drag and drop.
 *
 * - Generous grab area (bigger than the picture).
 * - The item lifts up and floats a little ABOVE the finger, so a small hand
 *   doesn't hide it.
 * - Drop zones are magnets: let go anywhere near one and the item glides in.
 * - Let go far away? It floats gently home. Never "wrong".
 */

export interface DropZone {
  id: string;
  x: number;
  y: number;
  /** How close (stage pixels) counts as "on it". Be generous! */
  radius: number;
  /** Optional: only accept some items. */
  accepts?: (item: DraggableItem) => boolean;
  /**
   * Where the item should land. Default: where it was dropped, pulled inside
   * `innerRadius` of the center.
   */
  snapPoint?: (item: DraggableItem, x: number, y: number) => { x: number; y: number };
  /** For the default snap: how far from the center items may rest. */
  innerRadius?: number;
}

export type DraggableItem = Phaser.GameObjects.Image | Phaser.GameObjects.Container;

export interface DragOptions {
  zones: DropZone[] | (() => DropZone[]);
  /** Grab radius in stage pixels. Default: a bit bigger than the item. */
  grabRadius?: number;
  /** How far above the finger the item floats while dragging. */
  lift?: number;
  /** Scale-up while held (1.15 = 15% bigger). */
  holdScale?: number;
  onPickup?: (item: DraggableItem) => void;
  /** Landed in a zone (after the snap animation starts). */
  onDrop?: (item: DraggableItem, zone: DropZone, x: number, y: number) => void;
  /** Let go away from every zone (item floats home). */
  onMiss?: (item: DraggableItem) => void;
}

export interface DragHandle {
  enable(): void;
  disable(): void;
  setHome(x: number, y: number): void;
  readonly dragging: boolean;
}

export function makeDraggable(scene: Phaser.Scene, item: DraggableItem, opts: DragOptions): DragHandle {
  const lift = opts.lift ?? 60;
  const holdScale = opts.holdScale ?? 1.15;
  const home = { x: item.x, y: item.y };
  let dragging = false;
  let enabled = true;
  let homeDepth = item.depth;

  // A generous circular grab area. Hit areas are in the item's own
  // (unscaled) coordinates, so convert from stage pixels.
  const b = baseScale(item);
  const w = item instanceof Phaser.GameObjects.Image ? item.width : item.width || 100;
  const h = item instanceof Phaser.GameObjects.Image ? item.height : item.height || 100;
  const grabStage = opts.grabRadius ?? (Math.max(w * b.x, h * b.y) / 2) * 1.35;
  const grabLocal = grabStage / Math.abs(b.x || 1);
  const cx = item instanceof Phaser.GameObjects.Image ? w / 2 : 0;
  const cy = item instanceof Phaser.GameObjects.Image ? h / 2 : 0;
  item.setInteractive({
    hitArea: new Phaser.Geom.Circle(cx, cy, grabLocal),
    hitAreaCallback: Phaser.Geom.Circle.Contains,
    draggable: true,
  });

  const zones = () => (typeof opts.zones === 'function' ? opts.zones() : opts.zones);

  item.on('dragstart', (pointer: Phaser.Input.Pointer) => {
    if (!enabled) return;
    dragging = true;
    scene.tweens.killTweensOf(item);
    homeDepth = item.depth;
    item.setDepth(500);
    const bs = baseScale(item);
    const p = pointer.positionToCamera(scene.cameras.main) as Phaser.Math.Vector2;
    item.setPosition(p.x, p.y - lift);
    scene.tweens.add({
      targets: item,
      scaleX: bs.x * holdScale,
      scaleY: bs.y * holdScale,
      angle: 0,
      duration: 120,
      ease: 'Back.easeOut',
    });
    app.audio.playSfx('pickup');
    app.haptics.play('light');
    opts.onPickup?.(item);
  });

  item.on('drag', (pointer: Phaser.Input.Pointer) => {
    if (!dragging) return;
    const p = pointer.positionToCamera(scene.cameras.main) as Phaser.Math.Vector2;
    const dx = p.x - item.x;
    item.x = p.x;
    item.y = p.y - lift;
    // Lean into the motion a little, like it's being carried.
    const lean = Phaser.Math.Clamp(dx * 0.6, -14, 14);
    item.angle = Phaser.Math.Linear(item.angle, lean, 0.3);
  });

  item.on('dragend', (pointer: Phaser.Input.Pointer) => {
    if (!dragging) return;
    dragging = false;
    const finger = pointer.positionToCamera(scene.cameras.main) as Phaser.Math.Vector2;
    const zone = bestZone(zones(), item, finger.x, finger.y);
    const bs = baseScale(item);

    if (zone) {
      // Aim between the finger and the floating item: that's where a child "means".
      const aimX = (item.x + finger.x) / 2;
      const aimY = (item.y + finger.y) / 2;
      const target = zone.snapPoint
        ? zone.snapPoint(item, aimX, aimY)
        : pullInside(aimX, aimY, zone.x, zone.y, zone.innerRadius ?? 0);
      scene.tweens.add({
        targets: item,
        x: target.x,
        y: target.y,
        scaleX: bs.x,
        scaleY: bs.y,
        angle: 0,
        duration: 220,
        ease: 'Back.easeOut',
        onComplete: () => squash(scene, item),
      });
      item.setDepth(homeDepth + 1);
      opts.onDrop?.(item, zone, target.x, target.y);
    } else {
      scene.tweens.add({
        targets: item,
        x: home.x,
        y: home.y,
        scaleX: bs.x,
        scaleY: bs.y,
        angle: 0,
        duration: 480,
        ease: 'Sine.easeInOut',
        onComplete: () => item.setDepth(homeDepth),
      });
      app.audio.playSfx('dropBack');
      opts.onMiss?.(item);
    }
  });

  return {
    enable() {
      enabled = true;
      if (!item.input) return;
      // (disable() switched its touch off altogether: without this it would stay locked.)
      item.input.enabled = true;
      scene.input.setDraggable(item, true);
    },
    disable() {
      enabled = false;
      dragging = false;
      // (Leaving the game: its touch parts may be gone already.)
      if (!item.input) return;
      scene.input.setDraggable(item, false);
      item.disableInteractive();
    },
    setHome(x: number, y: number) {
      home.x = x;
      home.y = y;
    },
    get dragging() {
      return dragging;
    },
  };
}

/** Nearest accepting zone, measured from the item OR the finger (whichever is closer). */
function bestZone(zones: DropZone[], item: DraggableItem, fx: number, fy: number): DropZone | undefined {
  let best: DropZone | undefined;
  let bestDist = Infinity;
  for (const z of zones) {
    if (z.accepts && !z.accepts(item)) continue;
    const d = Math.min(
      Phaser.Math.Distance.Between(item.x, item.y, z.x, z.y),
      Phaser.Math.Distance.Between(fx, fy, z.x, z.y),
    );
    if (d <= z.radius && d < bestDist) {
      best = z;
      bestDist = d;
    }
  }
  return best;
}

function pullInside(x: number, y: number, cx: number, cy: number, r: number): { x: number; y: number } {
  const dx = x - cx;
  const dy = y - cy;
  const d = Math.hypot(dx, dy);
  if (d <= r) return { x, y };
  const k = r / d;
  return { x: cx + dx * k, y: cy + dy * k };
}
