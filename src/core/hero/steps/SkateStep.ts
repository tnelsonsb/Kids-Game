import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { VIEW_EDGE } from '../../layout';
import { PuzzleLevels } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { addGlow } from '../../winter/Lights';
import { heroFeet } from '../Hero';
import { heightAt, PIECE, PIECE_PIC, type PieceKind } from '../parkShapes';
import type { SkateStepConfig, Point } from '../types';
import { HeroStep } from './HeroStep';

/** The holes' middles (stage x), for one, two and three holes. */
const HOLES = [[860], [620, 1130], [490, 850, 1210]];
/** The pieces wait side by side, this far apart. */
const APART = 325;
const KINDS: PieceKind[] = ['ramp', 'hill', 'dip', 'bridge'];
/** Where she waits on the path. */
const START_X = 165;

interface Hole extends Point {
  kind: PieceKind;
  /** The path here (stage y), before the piece. */
  top: number;
  ghost: Phaser.GameObjects.Image;
  piece?: Piece;
}
interface Piece {
  kind: PieceKind;
  img: Phaser.GameObjects.Image;
  home: Point;
  drag: DragHandle;
  used: boolean;
}

/**
 * SKATE PARK, one round: the path has holes, each with the shape of its piece in the shadow. Drag the pieces in; a wrong
 * one wiggles and slides back. Then she rides the whole path, and every tap is a trick. Easy = one hole, two pieces;
 * medium = two and three; tricky = three and four (one is left over). `silly` = a trampoline.
 */
export class SkateStep extends HeroStep<SkateStepConfig> {
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private holes: Hole[] = [];
  private pieces: Piece[] = [];
  private slabs: Phaser.GameObjects.Image[] = [];
  private glow: Phaser.GameObjects.Image[] = [];
  private state: 'rest' | 'pick' | 'ride' | 'air' = 'rest';
  private x = 0;
  private spun = 0;
  /** How often a piece was let go nowhere near a hole. */
  private missed = 0;
  private rolled = 0;
  private bounced = false;

  start(): void {
    const { scene, cfg, lane } = this;
    this.levels = new PuzzleLevels(this.ctx.recipe.id, app.save, () => app.settings.get().puzzles);
    const level = cfg.silly ? 1 : this.levels.level;
    const kinds: PieceKind[] = cfg.silly ? ['tramp'] : Phaser.Utils.Array.Shuffle([...KINDS]).slice(0, level + 1);
    this.build(cfg.silly ? kinds : kinds.slice(0, level));
    this.layOut(Phaser.Utils.Array.Shuffle([...kinds]));

    lane.hero.wear('wand', false);
    lane.rolling = true;
    this.x = VIEW_EDGE.left - 200;
    this.onPath(this.x);
    lane.hero.pose('skate');
    scene.tweens.add({ targets: this, x: START_X, duration: 1500, ease: 'Sine.easeOut', onUpdate: () => this.onPath(this.x), onComplete: () => {
      lane.hero.pose('stand');
      this.state = 'pick';
    } });

    app.voice.say(cfg.voice.intro, { interrupt: false });
    if (level === 3) app.voice.say(cfg.voice.extra, { interrupt: false });
    this.help = new PuzzleHelp({
      again: () => app.voice.say(cfg.voice.other),
      glow: (quiet) => {
        this.shine();
        if (!quiet) app.voice.say(cfg.voice.glow);
      },
      show: () => {
        const n = this.next;
        if (n) this.ctx.hand.showDrag(n.piece.img, { x: n.hole.x, y: n.hole.y });
        app.voice.say(cfg.voice.show);
      },
      doIt: () => {
        const n = this.next;
        if (!n) return;
        app.voice.say(cfg.voice.auto);
        n.piece.drag.disable();
        scene.tweens.add({ targets: n.piece.img, x: n.hole.x, y: n.hole.y, duration: 650, ease: 'Sine.easeInOut', onComplete: () => this.fits(n.piece, n.hole, true) });
      },
    });
    this.ctx.setHint((count) => {
      if (this.state === 'ride') return void this.ctx.hand.showTap(lane.hero.container.x + 60, cfg.path.y - 120);
      if (this.state !== 'pick' || this.pieces.some((p) => p.drag.dragging)) return;
      if (count === 1) {
        app.voice.say(cfg.voice.hint);
        this.pieces.filter((p) => !p.used).forEach((p) => wobble(scene, p.img, 5));
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
    this.onInput('pointerdown', () => {
      this.ctx.hand.hide();
      if (this.state === 'ride') this.trick();
    });
    const tick = (_t: number, ms: number) => this.ride(Math.min(ms, 50) / 1000);
    scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.onCleanup(() => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      scene.tweens.killTweensOf(this);
      lane.rolling = false;
      for (const o of [...this.slabs, ...this.glow, ...this.holes.map((h) => h.ghost), ...this.pieces.map((p) => p.img)]) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  // --- the path ------------------------------------------------------------------------------------------------------------

  /** Path, hole, path, hole... After a ramp the path goes on higher up. */
  private build(kinds: PieceKind[]): void {
    const { scene, cfg } = this;
    const floor = cfg.path.y + PIECE.deep;
    let top = cfg.path.y;
    let from = VIEW_EDGE.left - 60;
    const slab = (a: number, b: number) => {
      const img = addArt(scene, a, floor, cfg.path.key).setOrigin(0, 1).setDepth(40);
      img.setScale((img.scaleX * (b - a)) / 400, (img.scaleY * (floor - top)) / PIECE.deep);
      this.slabs.push(img);
    };
    HOLES[kinds.length - 1].forEach((x, i) => {
      slab(from, x - PIECE.w / 2);
      const y = floor - (cfg.path.y - top) - PIECE_PIC.h / 2;
      // (A hole higher up has more path under it.)
      if (top < cfg.path.y) {
        const under = addArt(scene, x - PIECE.w / 2, floor, cfg.path.key).setOrigin(0, 1).setDepth(38);
        under.setScale((under.scaleX * PIECE.w) / 400, (under.scaleY * PIECE.rise) / PIECE.deep);
        this.slabs.push(under);
      }
      const ghost = addArt(scene, x, y, cfg.piece + kinds[i]).setDepth(39).setTint(0x2b3566).setAlpha(0.42);
      this.holes.push({ x, y, top, kind: kinds[i], ghost });
      if (kinds[i] === 'ramp') top -= PIECE.rise;
      from = x + PIECE.w / 2;
    });
    slab(from, VIEW_EDGE.right + 60);
  }
  private layOut(kinds: PieceKind[]): void {
    const { scene, cfg } = this;
    kinds.forEach((kind, i) => {
      const home = { x: 800 + (i - (kinds.length - 1) / 2) * APART, y: cfg.trayY };
      const img = addArt(scene, home.x, home.y, cfg.piece + kind).setDepth(110);
      popIn(scene, img, 300 + i * 140);
      const piece: Piece = { kind, img, home, used: false, drag: undefined! };
      let held = false;
      piece.drag = makeDraggable(scene, img, {
        grabRadius: 170,
        zones: () => (this.state === 'ride' ? [] : this.holes.filter((h) => !h.piece).map((h, n) => ({ id: String(n), x: h.x, y: h.y, radius: 210, snapPoint: () => ({ x: h.x, y: h.y }) }))),
        onPickup: () => {
          held = true;
          this.ctx.hand.hide();
          app.voice.say(`${cfg.voice.piece}.${kind}`);
        },
        onMiss: () => this.miss(),
        onDrop: (_o, _z, x) => {
          const hole = this.holes.find((h) => !h.piece && Math.abs(h.x - x) < 5);
          if (!hole) return this.back(piece);
          if (hole.kind === kind) return this.fits(piece, hole);
          piece.drag.disable();
          scene.time.delayedCall(240, () => {
            app.audio.playSfx('boing', { pitch: 0.8 });
            wobble(scene, img, 9);
          });
          scene.time.delayedCall(700, () => this.back(piece));
          this.help.wrongTry();
        },
      });
      // A tap without dragging: it says what it is, and wiggles.
      img.on('pointerdown', () => (held = false));
      img.on('pointerup', () => {
        if (held || piece.used || this.state !== 'pick') return;
        app.voice.say(`${cfg.voice.piece}.${kind}`);
        app.audio.playSfx('pop');
        wobble(scene, img, 6);
        this.miss();
      });
      this.pieces.push(piece);
    });
  }
  /** Only tapping the pieces, or letting go too early: after a few times the hand shows how. */
  private miss(): void {
    const n = this.next;
    if (this.state !== 'pick' || !n || ++this.missed % 4) return;
    this.help.glow();
    this.ctx.hand.showDrag(n.piece.home, { x: n.hole.x, y: n.hole.y });
  }
  private back(p: Piece): void {
    if (p.used) return;
    const { scene } = this;
    scene.tweens.killTweensOf(p.img);
    const s = baseScale(p.img);
    scene.tweens.add({ targets: p.img, ...p.home, scaleX: s.x, scaleY: s.y, angle: 0, duration: 420, ease: 'Sine.easeInOut', onComplete: () => {
      p.img.setDepth(110);
      if (!p.used) p.drag.enable();
    } });
  }

  /** The next hole that's open, and the piece it needs. */
  private get next(): { hole: Hole; piece: Piece } | undefined {
    const hole = this.holes.find((h) => !h.piece);
    const piece = hole && this.pieces.find((p) => p.kind === hole.kind && !p.used);
    return hole && piece && { hole, piece };
  }
  private shine(): void {
    const { scene, next } = this;
    this.dark();
    if (!next) return;
    for (const o of [next.piece.home, next.hole]) {
      const g = addGlow(scene, o.x, o.y + 40, 460, 0xffe066).setDepth(37);
      scene.tweens.add({ targets: g, alpha: 0.35, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.glow.push(g);
    }
    sparkleBurst(scene, next.piece.img.x, next.piece.img.y, 14);
    app.audio.playSfx('sparkle');
  }
  private dark(): void {
    for (const g of this.glow.splice(0)) {
      this.scene.tweens.killTweensOf(g);
      g.destroy();
    }
  }

  /** Click! */
  private fits(p: Piece, h: Hole, helped = false): void {
    if (p.used || h.piece) return;
    const { scene, cfg, lane } = this;
    p.used = true;
    h.piece = p;
    p.drag.disable();
    this.dark();
    p.img.setDepth(41);
    h.ghost.setVisible(false);
    app.audio.playSfx('clunk');
    app.audio.playSfx('ding');
    app.haptics.play('success');
    puff(scene, h.x, h.y + 100, 0xffffff, 8);
    if (!helped) app.voice.say(cfg.voice.fits);
    lane.hero.jump();
    if (this.next || this.state !== 'pick') return;
    // The path is whole again.
    this.state = 'rest';
    for (const q of this.pieces) if (!q.used) {
      q.drag.disable();
      scene.tweens.add({ targets: q.img, y: 1400, duration: 500, delay: 200, ease: 'Back.easeIn' });
    }
    lane.hero.happy(true);
    if (!cfg.silly) this.levels.finished(this.help.result);
    app.voice.say(cfg.voice.ride, { interrupt: false });
    scene.time.delayedCall(1100, () => {
      lane.hero.pose('skate');
      app.audio.playSfx('whoosh');
      this.state = 'ride';
    });
  }

  // --- and off she goes ------------------------------------------------------------------------------------------------------

  /** The path at this spot (stage y). */
  private pathY(x: number): number {
    let y = this.cfg.path.y;
    for (const h of this.holes) {
      const u = (x - h.x) / PIECE.w + 0.5;
      if (u <= 0) break;
      y = h.top - heightAt(h.kind, u);
    }
    return y;
  }
  /** Her wheels on the path at x, leaning with it. */
  private onPath(x: number): void {
    const { lane, cfg } = this;
    const slope = Math.atan2(this.pathY(x - 22) - this.pathY(x + 22), 44);
    const lean = lane.up ? 0 : Phaser.Math.Clamp(slope, -0.5, 0.5);
    lane.hero.lean(lean);
    const long = heroFeet(this.ctx.recipe.hero) * this.ctx.recipe.scale * cfg.path.zoom;
    lane.look({ zoom: cfg.path.zoom, x: x - Math.sin(lean) * long, roofY: this.pathY(x) + (1 - Math.cos(lean)) * long + 4 }, 0);
  }
  private ride(dt: number): void {
    if (this.state !== 'ride') return;
    const { cfg, scene, lane } = this;
    this.x += cfg.speed * dt;
    this.rolled += cfg.speed * dt;
    if (this.rolled > 230) {
      this.rolled = 0;
      if (!lane.up) app.audio.playSfx('skate', { pitch: 0.9 + Math.random() * 0.2 });
    }
    this.onPath(this.x);
    if (cfg.silly && !this.bounced && this.x >= this.holes[0].x) return this.bounce();
    if (this.x < VIEW_EDGE.right + 220) return;
    if (!this.beginEnding()) return;
    this.state = 'rest';
    app.voice.say(cfg.voice.done, { interrupt: false });
    app.audio.playSfx('cheer', { volume: 0.7 });
    confettiBurst(scene, 800, 480, 50);
    scene.time.delayedCall(2100, () => {
      lane.hero.happy(false);
      this.finish();
    });
  }
  private trick(): void {
    const { lane, cfg } = this;
    if (!lane.hop(760, 190)) return;
    if (this.spun++ % 2 === 0) lane.hero.loop();
    app.audio.playSfx('boing', { pitch: 1.1 + 0.1 * (this.spun % 4) });
    sparkleBurst(this.scene, lane.hero.container.x, lane.hero.container.y, 10);
    if (this.spun % 2) app.voice.say(cfg.voice.trick, { interrupt: false });
  }

  /** Boing! Off the top of the screen, and down again like a feather. */
  private bounce(): void {
    const { scene, lane, cfg } = this;
    const { hero } = lane;
    const s = cfg.silly!;
    this.bounced = true;
    this.state = 'air';
    const pad = this.holes[0].piece!.img;
    squash(scene, pad, 0.25);
    app.audio.playSfx('boing', { pitch: 0.6 });
    app.haptics.play('medium');
    app.voice.say(s.up);
    hero.pose('fly');
    hero.loop();
    lane.up = 1;
    const view = { ...lane.at };
    scene.tweens.add({ targets: lane, up: 1500, duration: 900, ease: 'Quad.easeOut', onComplete: () => {
      scene.time.delayedCall(1500, () => {
        app.voice.say(s.down);
        app.audio.playSfx('whistle', { volume: 0.5 });
        hero.pose('cheer');
        scene.tweens.addCounter({ from: 1, to: 0, duration: 3400, ease: 'Sine.easeOut', onUpdate: (tw) => {
          const t = tw.getValue() ?? 0;
          lane.up = Math.max(1, 1150 * t);
          lane.look({ ...view, x: view.x + 150 * Math.sin(t * 9.42) }, 0);
        }, onComplete: () => {
          lane.up = 0;
          squash(scene, pad, 0.12);
          hero.land();
          app.audio.playSfx('boing', { pitch: 1.2 });
          this.x = view.x;
          scene.time.delayedCall(900, () => {
            hero.pose('skate');
            this.state = 'ride';
          });
        } });
      });
    } });
  }
}
