import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale, setBaseScale } from '../../art';
import { popIn, squash, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { PuzzleLevels } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { glowAt } from '../glowAt';
import { Cells, type Size, type Spot } from '../packing';
import { sized } from '../sized';
import type { PackStepConfig, Point } from '../types';
import { StrongStep } from './StrongStep';

/** The pictures have so many px a cell. */
const CELL = 150;
/** The waiting things: how big, how far apart, how wide the row may be. */
const WAIT = { k: 0.66, gap: 42, wide: 1440 };
/** Tug walks along under what is carried, but stays left of the truck. */
const WALK = { from: 200, to: 440 };

interface Piece {
  name: string;
  size: Size;
  img: Phaser.GameObjects.Image;
  home: Point;
  drag: DragHandle;
  /** Easy and medium: its own place. */
  own?: Spot;
  used: boolean;
}

/**
 * MOVING DAY, one round: fit everything into the truck. Easy = three things and their shadows, medium = four or five,
 * tricky = six and no shadows: any place will do, as long as the rest still fits (Cells.solve looks ahead). Nothing
 * ever has to be turned.
 */
export class PackStep extends StrongStep<PackStepConfig> {
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private cells!: Cells;
  private cell = CELL;
  private truck!: Phaser.GameObjects.Image;
  private shadows = new Map<string, Phaser.GameObjects.Image>();
  private pieces: Piece[] = [];
  private free = false;
  private ready = false;
  private carried?: Piece;
  private missed = 0;
  private dark: Array<() => void> = [];

  start(): void {
    const { scene, cfg, ground } = this;
    this.levels = new PuzzleLevels(this.ctx.recipe.id, app.save, () => app.settings.get().puzzles);
    const { level } = this.levels;
    this.free = level === 3;
    const plan = Phaser.Utils.Array.GetRandom(cfg.layouts[level]);
    this.cells = new Cells(plan.cols, plan.rows);
    this.cell = Math.min(cfg.inside.w / plan.cols, cfg.inside.h / plan.rows);
    ground.look(undefined, 0);
    ground.hero.pose('stand');

    // The truck comes backing up.
    this.truck = addArt(scene, cfg.truck.x, cfg.truck.y, cfg.truck.key).setDepth(40);
    if (!this.free) for (const [name, c, r] of plan.at) {
      const p = this.middle(cfg.pieces[name], { c, r });
      this.shadows.set(name, sized(addArt(scene, p.x, p.y, cfg.picture + name).setDepth(42), this.cell / CELL).setTint(0x2b1c12).setAlpha(0.5));
    }
    const all = [this.truck, ...this.shadows.values()];
    for (const o of all) {
      o.x += 1300;
      scene.tweens.add({ targets: o, x: o.x - 1300, duration: 1200, ease: 'Quad.easeOut' });
    }
    app.audio.playSfx('beep');
    scene.time.delayedCall(450, () => app.audio.playSfx('beep'));
    scene.time.delayedCall(1250, () => (this.ready = true));

    this.layOut(Phaser.Utils.Array.Shuffle([...plan.at]));
    app.voice.say(cfg.voice.intro, { interrupt: false });
    if (this.free) app.voice.say(cfg.voice.free, { interrupt: false });
    this.help = new PuzzleHelp({
      again: () => app.voice.say(cfg.voice.other),
      glow: (quiet) => {
        this.shine();
        if (!quiet) app.voice.say(cfg.voice.glow);
      },
      show: () => {
        const n = this.next;
        if (n) this.ctx.hand.showDrag(n.piece.home, this.middle(n.piece.size, n.spot));
        app.voice.say(cfg.voice.show);
      },
      doIt: () => {
        const n = this.next;
        if (!n) return;
        app.voice.say(cfg.voice.auto);
        n.piece.drag.disable();
        const s = baseScale(n.piece.img);
        scene.tweens.killTweensOf(n.piece.img);
        n.piece.img.setScale(s.x, s.y);
        scene.tweens.add({ targets: n.piece.img, ...this.middle(n.piece.size, n.spot), duration: 650, ease: 'Sine.easeInOut', onComplete: () => this.fit(n.piece, n.spot, true) });
        n.piece.used = true;
      },
    });
    this.ctx.setHint((count) => {
      if (!this.ready || this.isEnding || this.carried) return;
      if (count === 1) {
        app.voice.say(cfg.voice.hint);
        this.pieces.filter((p) => !p.used).forEach((p) => wobble(scene, p.img, 5));
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
    this.onInput('pointerdown', () => this.ctx.hand.hide());
    this.everyFrame((dt) => {
      if (!this.carried) return;
      const to = Phaser.Math.Clamp(this.carried.img.x, WALK.from, WALK.to);
      ground.at.x += (to - ground.at.x) * (1 - Math.exp(-dt * 6));
    });
    this.onCleanup(() => {
      this.lightsOut();
      for (const o of [this.truck, ...this.shadows.values(), ...this.pieces.map((p) => p.img)]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  /** The middle of a piece that has its upper left cell there. */
  private middle([w, h]: Size, { c, r }: Spot): Point {
    const { inside } = this.cfg;
    const { cell, cells } = this;
    return { x: inside.x + (c + w / 2 - cells.cols / 2) * cell, y: inside.bottom - (cells.rows - r - h / 2) * cell };
  }
  private layOut(list: Array<[string, number, number]>): void {
    const { scene, cfg } = this;
    const wide = (k: number) => list.reduce((n, [name]) => n + cfg.pieces[name][0] * CELL * k + WAIT.gap, -WAIT.gap);
    const k = Math.min(WAIT.k, (WAIT.k * WAIT.wide) / wide(WAIT.k));
    let x = 800 - wide(k) / 2;
    list.forEach(([name, c, r], i) => {
      const size = cfg.pieces[name] as Size;
      const home = { x: x + (size[0] * CELL * k) / 2, y: cfg.trayY + ((2 - size[1]) * CELL * k) / 2 };
      x += size[0] * CELL * k + WAIT.gap;
      const img = sized(addArt(scene, home.x, home.y, cfg.picture + name).setDepth(110), k);
      popIn(scene, img, 300 + i * 130);
      const p: Piece = { name, size, img, home, own: this.free ? undefined : { c, r }, used: false, drag: undefined! };
      let held = false;
      p.drag = makeDraggable(scene, img, {
        grabRadius: Math.max(...size) * CELL * k * 0.62,
        // (In the hand it's as big as it will be in the truck.)
        holdScale: this.cell / CELL / k,
        zones: () => this.ready ? [{ id: 'truck', x: cfg.inside.x, y: cfg.inside.bottom - cfg.inside.h / 2, radius: 430, snapPoint: (_o, dx, dy) => this.middle(size, this.nearest(p, { x: dx, y: dy }) ?? { c: 0, r: 0 }) }] : [],
        onPickup: () => {
          held = true;
          this.ctx.hand.hide();
          this.carried = p;
          app.voice.say(`${cfg.voice.item}.${name}`);
          this.ctx.ground!.hero.pose('lift');
        },
        onMiss: () => {
          this.putDown();
          this.miss();
        },
        onDrop: (_o, _z, dx, dy) => {
          this.putDown();
          p.drag.disable();
          const spot = this.nearest(p, { x: dx, y: dy });
          if (spot && this.good(p, spot)) {
            p.used = true;
            return void scene.time.delayedCall(230, () => this.fit(p, spot));
          }
          scene.time.delayedCall(240, () => {
            app.audio.playSfx('boing', { pitch: 0.8 });
            wobble(scene, img, 9);
          });
          scene.time.delayedCall(750, () => this.back(p));
          this.help.wrongTry();
        },
      });
      img.on('pointerdown', () => (held = false));
      img.on('pointerup', () => {
        if (held || p.used || !this.ready) return;
        app.voice.say(`${cfg.voice.item}.${name}`);
        app.audio.playSfx('pop');
        wobble(scene, img, 6);
        this.miss();
      });
      this.pieces.push(p);
    });
  }
  private putDown(): void {
    this.carried = undefined;
    this.ground.hero.pose('stand');
  }
  /** Only tapping, or letting go too early: after a few times the hand shows how. */
  private miss(): void {
    const n = this.next;
    if (!this.ready || !n || ++this.missed % 4) return;
    this.help.glow();
    this.ctx.hand.showDrag(n.piece.home, this.middle(n.piece.size, n.spot));
  }
  private back(p: Piece): void {
    if (p.used || !p.img.active) return;
    const { scene } = this;
    scene.tweens.killTweensOf(p.img);
    const s = baseScale(p.img);
    scene.tweens.add({ targets: p.img, ...p.home, scaleX: s.x, scaleY: s.y, angle: 0, duration: 420, ease: 'Sine.easeInOut', onComplete: () => {
      p.img.setDepth(110);
      if (!p.used) p.drag.enable();
    } });
  }

  // --- what fits where ----------------------------------------------------------------------------------------------------------

  /** Which spot does the child mean? Easy and medium: the nearest shadow (their own one from further away). */
  private nearest(p: Piece, at: Point): Spot | undefined {
    const far = (size: Size, s: Spot) => Phaser.Math.Distance.BetweenPoints(this.middle(size, s), at);
    if (p.own) {
      const others = this.pieces.filter((q) => q !== p && !q.used).map((q) => ({ s: q.own!, d: far(q.size, q.own!) }));
      return [{ s: p.own, d: far(p.size, p.own) - this.cell * 0.6 }, ...others].sort((a, b) => a.d - b.d)[0].s;
    }
    const all = this.cells.spots(p.size).map((s) => ({ s, d: far(p.size, s) })).sort((a, b) => a.d - b.d);
    // (Right next to it is a spot that leaves room for the rest? Then they mean that one.)
    return (all.find(({ s, d }) => d < all[0].d + this.cell * 0.75 && this.good(p, s)) ?? all[0])?.s;
  }
  private good(p: Piece, s: Spot): boolean {
    if (p.own) return s === p.own;
    if (!this.cells.fits(p.size, s)) return false;
    this.cells.fill(p.size, s);
    const ok = !!this.cells.solve(this.pieces.filter((q) => q !== p && !q.used).map((q) => q.size));
    this.cells.clear(p.size, s);
    return ok;
  }
  private get next(): { piece: Piece; spot: Spot } | undefined {
    const rest = this.pieces.filter((p) => !p.used);
    if (!rest.length) return undefined;
    const spot = rest[0].own ?? this.cells.solve(rest.map((p) => p.size))?.[0];
    return spot && { piece: rest[0], spot };
  }
  private shine(): void {
    this.lightsOut();
    const n = this.next;
    if (!n) return;
    const to = this.middle(n.piece.size, n.spot);
    this.dark = [glowAt(this.scene, n.piece.home.x, n.piece.home.y, 420, 105), glowAt(this.scene, to.x, to.y, this.cell * 2.2, 43)];
    app.audio.playSfx('sparkle');
  }
  private lightsOut(): void {
    for (const f of this.dark.splice(0)) f();
  }

  private fit(p: Piece, s: Spot, helped = false): void {
    const { scene, cfg, ground, cell } = this;
    if (!p.img.active) return;
    this.cells.fill(p.size, s);
    this.lightsOut();
    this.shadows.get(p.name)?.setVisible(false);
    const { x, y } = this.middle(p.size, s);
    scene.tweens.killTweensOf(p.img);
    // (From now on this is its size.)
    const b = baseScale(p.img);
    const k = cell / (p.img.displayWidth / p.img.scaleX * b.x / p.size[0]);
    p.img.setPosition(x, y).setAngle(0).setDepth(45 + s.r).setScale(b.x * k, b.y * k);
    setBaseScale(p.img, b.x * k, b.y * k);
    squash(scene, p.img, 0.12);
    squash(scene, this.truck, 0.015);
    app.audio.playSfx('clunk');
    app.audio.playSfx('note', { pitch: 2 ** (this.pieces.filter((q) => q.used).length / 6), volume: 0.6 });
    app.haptics.play('success');
    sparkleBurst(scene, x, y, 12);
    ground.hero.jump();
    if (this.pieces.some((q) => !q.used)) return void (helped || app.voice.say(cfg.voice.in));
    this.away();
  }
  /** Full: honk, and off it goes with everything in it. */
  private away(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, ground } = this;
    this.levels.finished(this.help.result);
    ground.hero.pose('cheer');
    ground.hero.happy(true);
    app.voice.say(cfg.voice.done);
    app.audio.playSfx('cheer', { volume: 0.6 });
    confettiBurst(scene, cfg.truck.x, 420, 45);
    scene.time.delayedCall(1500, () => app.audio.playSfx('honk'));
    scene.time.delayedCall(2000, () => {
      app.audio.playSfx('vroom', { volume: 0.7 });
      for (const o of [this.truck, ...this.pieces.map((p) => p.img)]) scene.tweens.add({ targets: o, x: o.x + 1700, duration: 1900, ease: 'Quad.easeIn' });
      for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 160, () => puff(scene, cfg.truck.x - 470 + i * 60, cfg.truck.y + 280, 0xffffff, 5));
    });
    scene.time.delayedCall(4000, () => {
      ground.hero.pose('stand');
      ground.hero.happy(false);
      this.finish();
    });
  }
}
