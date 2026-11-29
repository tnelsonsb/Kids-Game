import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, baseScale } from '../../core/art';
import { idleWiggle, popIn, squash, stretch, wobble } from '../../core/fx/juice';
import { confettiBurst, confettiRain, sparkleBurst } from '../../core/fx/particles';
import { makeDraggable, type DragHandle, type DropZone } from '../../core/input/dragDrop';
import { DESIGN } from '../../core/layout';
import { BaseScene } from '../../core/scenes/BaseScene';
import { addBackdrop } from '../../core/ui/Backdrop';
import { TEST_KITCHEN as CFG } from './config';

interface Tomato {
  img: Phaser.GameObjects.Image;
  drag: DragHandle;
  stopWiggle: () => void;
  placed: boolean;
  slot: { x: number; y: number };
}

const ROUNDS_KEY = 'test.rounds';

/**
 * MILESTONE 1 TEST SCENE: checks every core system on the real iPad.
 * Drag three tomatoes onto the plate -> counting voice, pops, sparkles,
 * stars, confetti. Stars on the shelf are saved (they survive closing the app).
 */
export class TestKitchenScene extends BaseScene {
  private tomatoes: Tomato[] = [];
  private placedCount = 0;
  private plate!: Phaser.GameObjects.Image;
  private shelfStars: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('TestKitchen');
  }

  create(): void {
    this.setupScene({ music: 'kitchen' });
    addBackdrop(this);
    this.tomatoes = [];
    this.placedCount = 0;
    this.shelfStars = [];

    this.plate = addArt(this, CFG.plate.x, CFG.plate.y, CFG.plate.key);
    popIn(this, this.plate, 100);
    // The bowl is drawn IN FRONT of the tomatoes so they look like they're sitting in it.
    addArt(this, CFG.bin.x, CFG.bin.y, CFG.bin.key).setDepth(30);

    this.drawShelf();
    this.spawnTomatoes();

    this.useIdleHint({
      firstDelayMs: 5000,
      onHint: (count) => {
        const next = this.tomatoes.find((t) => !t.placed);
        if (!next) return;
        this.hand.showDrag(next.img, { x: CFG.plate.x, y: CFG.plate.y }, CFG.ingredient);
        if (count === 1 || count % 2 === 0) app.voice.say('test.dragTomato');
        wobble(this, next.img);
      },
    });

    // Welcome: say what to do after the "Let's cook!" line finishes.
    this.time.delayedCall(1400, () => app.voice.say('test.dragTomato', { interrupt: false }));
  }

  private plateZone(): DropZone {
    return {
      id: 'plate',
      x: CFG.plate.x,
      y: CFG.plate.y,
      radius: CFG.plateMagnetRadius,
      innerRadius: CFG.plateInnerRadius,
    };
  }

  private spawnTomatoes(): void {
    CFG.binSlots.forEach((slot, i) => {
      const img = addArt(this, slot.x, slot.y, CFG.ingredient).setDepth(20 + i);
      popIn(this, img, 250 + i * 140);
      const tomato: Tomato = {
        img,
        slot,
        placed: false,
        stopWiggle: idleWiggle(this, img),
        drag: undefined as unknown as DragHandle,
      };
      tomato.drag = makeDraggable(this, img, {
        zones: () => [this.plateZone()],
        onPickup: () => {
          tomato.stopWiggle();
          this.hand.hide();
        },
        onDrop: (_item, _zone, x, y) => this.onPlaced(tomato, x, y),
        onMiss: () => {
          tomato.stopWiggle = idleWiggle(this, img);
        },
      });
      // A tap (without dragging) gets a happy boing.
      img.on('pointerup', () => {
        if (tomato.placed || tomato.drag.dragging) return;
        stretch(this, img);
        app.audio.playSfx('boing');
      });
      this.tomatoes.push(tomato);
    });
  }

  private onPlaced(tomato: Tomato, x: number, y: number): void {
    tomato.placed = true;
    tomato.drag.disable();
    this.placedCount++;
    const n = this.placedCount;

    app.audio.playSfx('pop');
    // Rising musical note per number: counting you can hear.
    app.audio.playSfx('note', { pitch: [1, 1.25, 1.5, 2][n - 1] ?? 2 });
    app.haptics.play('medium');
    sparkleBurst(this, x, y);
    squash(this, this.plate, 0.06);
    app.voice.sayNumber(n);
    this.hinter?.poke();

    if (n === this.tomatoes.length) this.time.delayedCall(700, () => this.celebrate());
  }

  private async celebrate(): Promise<void> {
    this.hinter?.pause();
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    confettiBurst(this, CFG.plate.x, CFG.plate.y - 60);
    confettiRain(this, 1800);
    for (const t of this.tomatoes) {
      this.tweens.add({ targets: t.img, y: t.img.y - 40, duration: 200, yoyo: true, repeat: 2, ease: 'Sine.easeOut' });
    }
    app.voice.say('test.allDone');
    const rounds = await app.save.increment(ROUNDS_KEY);
    this.addShelfStar(rounds - 1, true);
    this.time.delayedCall(4200, () => this.resetRound());
  }

  /** Tomatoes hop back into the bowl for another go. */
  private resetRound(): void {
    this.placedCount = 0;
    for (const t of this.tomatoes) {
      t.img.destroy();
    }
    this.tomatoes = [];
    app.audio.playSfx('whoosh');
    this.spawnTomatoes();
    this.hinter?.resume();
  }

  // --- reward shelf (saved progress) -----------------------------------------

  private drawShelf(): void {
    const g = this.add.graphics().setDepth(5);
    g.fillStyle(0xb9773e, 1);
    g.fillRoundedRect(DESIGN.cx - 420, 196, 840, 26, 13);
    g.fillStyle(0x8a5226, 1);
    g.fillRoundedRect(DESIGN.cx - 420, 214, 840, 10, 5);
    const saved = Math.min(app.save.count(ROUNDS_KEY), CFG.maxShelfStars);
    for (let i = 0; i < saved; i++) this.addShelfStar(i, false);
  }

  private shelfSpot(i: number): { x: number; y: number } {
    const slot = i % CFG.maxShelfStars;
    return { x: DESIGN.cx - 350 + slot * 100, y: 152 };
  }

  private addShelfStar(index: number, animate: boolean): void {
    if (index >= CFG.maxShelfStars) {
      // Shelf is full: give the existing stars a happy dance instead.
      this.shelfStars.forEach((s, i) => this.time.delayedCall(i * 60, () => stretch(this, s)));
      return;
    }
    const spot = this.shelfSpot(index);
    const star = addArt(this, spot.x, spot.y, 'ui.star').setDepth(6);
    this.shelfStars.push(star);
    if (!animate) return;
    const b = baseScale(star);
    star.setPosition(CFG.plate.x, CFG.plate.y).setScale(b.x * 2.2, b.y * 2.2);
    this.tweens.add({
      targets: star,
      x: spot.x,
      y: spot.y,
      scaleX: b.x,
      scaleY: b.y,
      angle: 360,
      duration: 900,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        star.setAngle(0);
        squash(this, star, 0.3);
        sparkleBurst(this, spot.x, spot.y, 10);
        app.audio.playSfx('sparkle');
      },
    });
  }
}
