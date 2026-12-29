import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, squash, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { type DragHandle, makeDraggable } from '../../input/dragDrop';
import { PuzzleLevels } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { glowAt } from '../glowAt';
import { sized } from '../sized';
import { Tumble } from '../Tumble';
import type { Point, StackStepConfig, TowerPiece } from '../types';
import { StrongStep } from './StrongStep';

/** Tricky: what is there already, and what goes on top (numbers = which of the three foods). */
const PATTERNS: Array<[number[], number[]]> = [
  [[0, 1, 0], [1, 0]],
  [[0, 1, 2], [0, 1]],
  [[0, 0, 1], [0, 0]],
];

interface Loose {
  piece: TowerPiece;
  img: Phaser.GameObjects.Image;
  home: Point;
  drag: DragHandle;
  used: boolean;
}

/**
 * STACK AND SMASH, one round: give Tug what comes next (drag it over, or just tap it), and he puts it on the tower.
 * Easy = copy three colors from the card, medium = four blocks from big to small, tricky = how does the pattern go on?
 * Then one tap: Tug pokes the tower with one finger. Crash!
 */
export class StackStep extends StrongStep<StackStepConfig> {
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private level = 1;
  private loose: Loose[] = [];
  private tower: Array<{ img: Phaser.GameObjects.Image; high: number }> = [];
  private card: Phaser.GameObjects.Image[] = [];
  private todo: TowerPiece[] = [];
  private top = 0;
  private ghost?: Phaser.GameObjects.Image;
  private dark: Array<() => void> = [];
  private tumble!: Tumble;
  private state: 'rest' | 'stack' | 'poke' = 'rest';
  private calm?: Phaser.Time.TimerEvent;

  start(): void {
    const { scene, cfg, ground } = this;
    const S = Phaser.Utils.Array.Shuffle;
    this.tumble = new Tumble(scene);
    this.levels = new PuzzleLevels(this.ctx.recipe.id, app.save, () => app.settings.get().puzzles);
    this.level = this.levels.level;
    this.top = cfg.tower.y;
    ground.hero.pose('stand');
    ground.look(undefined, 0);
    if (Math.abs(ground.at.x - cfg.heroX) > 5) ground.walk(cfg.heroX, 700);

    let tray: TowerPiece[];
    if (this.level === 3) {
      const foods = S([...cfg.foods]);
      const [before, after] = Phaser.Utils.Array.GetRandom(PATTERNS);
      before.forEach((f, i) => this.land(this.make(foods[f], { x: cfg.tower.x, y: 0 }), foods[f], 250 + i * 260));
      this.todo = after.map((f) => foods[f]);
      tray = S([...foods]);
    } else {
      this.todo = this.level === 1 ? S([...cfg.colors]).slice(0, 3) : [...cfg.sizes];
      tray = S([...this.todo]);
      this.drawCard();
    }
    const { x, from, to } = cfg.tray;
    tray.forEach((p, i) => this.lay(p, { x, y: Phaser.Math.Linear(from, to, tray.length > 1 ? i / (tray.length - 1) : 0.5) }, 350 + i * 140));
    // Where the next one goes.
    this.ghost = addArt(scene, cfg.tower.x, 0, cfg.colors[0].key).setDepth(39).setAlpha(0.4);
    scene.tweens.add({ targets: this.ghost, alpha: 0.12, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.moveGhost();

    app.voice.say([cfg.voice.copy, cfg.voice.size, cfg.voice.pattern][this.level - 1], { interrupt: false });
    scene.time.delayedCall(700, () => (this.state = 'stack'));
    this.help = new PuzzleHelp({
      again: () => app.voice.say(cfg.voice.other),
      glow: (quiet) => {
        this.shine();
        if (!quiet) app.voice.say(cfg.voice.glow);
      },
      show: () => {
        const n = this.next;
        if (n) this.ctx.hand.showTap(n.home.x, n.home.y);
        app.voice.say(cfg.voice.show);
      },
      doIt: () => {
        app.voice.say(cfg.voice.auto);
        if (this.next) this.put(this.next, true);
      },
    });
    this.ctx.setHint((count) => {
      if (this.state === 'poke') {
        app.voice.say(cfg.voice.pokeHint);
        if (count > 3) this.poke();
        else this.ctx.hand.showTap(cfg.tower.x, cfg.tower.y - 150);
      } else if (this.state !== 'stack' || this.loose.some((l) => l.drag.dragging)) return;
      else if (count === 1) {
        app.voice.say([cfg.voice.copyHint, cfg.voice.sizeHint, cfg.voice.patternHint][this.level - 1]);
        // (From the bottom up, like counting along.)
        const row = this.card.length ? this.card.slice(1) : this.tower.map((t) => t.img);
        row.forEach((o, i) => scene.time.delayedCall(i * 380, () => {
          if (!o.active) return;
          squash(scene, o, 0.12);
          app.audio.playSfx('note', { pitch: 2 ** ((i * 2) / 12), volume: 0.4 });
        }));
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
    this.onInput('pointerdown', () => {
      this.ctx.hand.hide();
      if (this.state === 'poke') this.poke();
    });
    this.everyFrame((dt) => this.tumble.tick(dt));
    this.onCleanup(() => {
      this.lightsOut();
      for (const o of [this.ghost, ...this.card, ...this.loose.map((l) => l.img), ...this.tower.map((t) => t.img)]) if (o) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });
  }

  private make(p: TowerPiece, at: Point): Phaser.GameObjects.Image {
    const img = sized(addArt(this.scene, at.x, at.y, p.key), p.scale);
    if (p.tint !== undefined) img.setTint(p.tint);
    return img;
  }
  /** The card: the same tower, small (medium: only its shape). */
  private drawCard(): void {
    const { scene, cfg } = this;
    const { x, y } = cfg.card;
    this.card.push(addArt(scene, x, y, cfg.card.key).setDepth(30));
    const high = this.todo.reduce((n, p) => n + p.height * p.scale, 0);
    const k = Math.min(0.72, 330 / high);
    let foot = y + (high * k) / 2;
    this.todo.forEach((p, i) => {
      const img = sized(addArt(scene, x, foot - (p.height * p.scale * k) / 2, p.key).setDepth(31 + i), p.scale * k).setTint(p.tint ?? 0xffffff);
      foot -= p.height * p.scale * k;
      this.card.push(img);
    });
    this.card.forEach((o, i) => popIn(scene, o, 200 + i * 130));
  }
  private lay(piece: TowerPiece, home: Point, delay: number): void {
    const { scene, cfg } = this;
    const img = this.make(piece, home).setDepth(110);
    popIn(scene, img, delay);
    const l: Loose = { piece, img, home, used: false, drag: undefined! };
    let held = false;
    l.drag = makeDraggable(scene, img, {
      grabRadius: 125,
      // (On the tower, or into Tug's arms.)
      zones: () => {
        const snapPoint = () => ({ x: cfg.tower.x, y: this.top - (piece.height * piece.scale) / 2 });
        return this.state === 'stack' ? [{ id: 'tower', x: cfg.tower.x, y: this.top - 60, radius: 300, snapPoint }, { id: 'tug', x: cfg.heroX, y: cfg.tower.y - 200, radius: 260, snapPoint }] : [];
      },
      onPickup: () => {
        held = true;
        this.ctx.hand.hide();
      },
      onDrop: () => {
        if (piece.name === this.todo[0]?.name) return this.put(l, false, true);
        l.drag.disable();
        scene.time.delayedCall(240, () => this.wrong(l));
        scene.time.delayedCall(850, () => this.back(l));
      },
    });
    img.on('pointerdown', () => (held = false));
    img.on('pointerup', () => {
      if (held || l.used || this.state !== 'stack') return;
      if (piece.name === this.todo[0]?.name) this.put(l);
      else this.wrong(l);
    });
    this.loose.push(l);
  }
  private wrong(l: Loose): void {
    if (l.used || this.state !== 'stack') return;
    app.audio.playSfx('boing', { pitch: 0.8 });
    wobble(this.scene, l.img, 10);
    this.help.wrongTry();
  }
  private back(l: Loose): void {
    const { scene } = this;
    if (l.used || !l.img.active) return;
    scene.tweens.killTweensOf(l.img);
    const s = baseScale(l.img);
    scene.tweens.add({ targets: l.img, ...l.home, scaleX: s.x, scaleY: s.y, angle: 0, duration: 420, ease: 'Sine.easeInOut', onComplete: () => {
      l.img.setDepth(110);
      if (!l.used) l.drag.enable();
    } });
  }
  private get next(): Loose | undefined {
    return this.loose.find((l) => !l.used && l.piece.name === this.todo[0]?.name);
  }
  private shine(): void {
    this.lightsOut();
    const n = this.next;
    if (!n) return;
    this.dark.push(glowAt(this.scene, n.home.x, n.home.y, 440, 37));
    app.audio.playSfx('sparkle');
  }
  private lightsOut(): void {
    for (const f of this.dark.splice(0)) f();
  }
  private moveGhost(): void {
    const p = this.todo[0];
    if (!this.ghost) return;
    if (!p) return void this.ghost.setVisible(false);
    // (Always the same plain block: it doesn't give away what comes next.)
    this.ghost.setPosition(this.cfg.tower.x, this.top - this.cfg.colors[0].height / 2);
  }

  /** The right one: Tug throws it up onto the tower. */
  private put(l: Loose, helped = false, dropped = false): void {
    const { scene, cfg, ground } = this;
    const { hero } = ground;
    l.used = true;
    l.drag.disable();
    this.lightsOut();
    this.todo.shift();
    app.haptics.play('success');
    if (!helped) app.voice.say(`${cfg.voice.add}.${l.piece.name}`);
    hero.pose('lift');
    hero.jump();
    hero.happy(true);
    this.calm?.remove();
    this.calm = scene.time.delayedCall(750, () => this.state === 'stack' && hero.pose('stand'));
    this.land(l.img, l.piece, dropped ? 230 : 0, dropped);
    // Tricky: there's always one of each to choose from.
    if (this.level === 3 && this.todo.length) this.lay(l.piece, l.home, 500);
    if (!this.todo.length) this.full();
  }
  private land(img: Phaser.GameObjects.Image, p: TowerPiece, delay: number, there = false): void {
    const { scene, cfg } = this;
    const high = p.height * p.scale;
    const to = { x: cfg.tower.x, y: this.top - high / 2 };
    this.top -= high;
    const n = this.tower.length;
    this.tower.push({ img, high });
    this.moveGhost();
    const arrive = () => {
      if (!img.active) return;
      img.setPosition(to.x, to.y).setAngle(0).setDepth(40 + n);
      squash(scene, img, 0.16);
      app.audio.playSfx('thud', { volume: 0.6, pitch: 1 + n * 0.08 });
      app.audio.playSfx('note', { pitch: 2 ** ([0, 2, 4, 5, 7, 9][n] / 12), volume: 0.6 });
      for (const s of [-1, 1]) puff(scene, to.x + s * 90, to.y + high / 2, 0xffffff, 4);
    };
    if (there) return void scene.time.delayedCall(delay, arrive);
    scene.tweens.killTweensOf(img);
    const s = baseScale(img);
    img.setScale(s.x, s.y).setDepth(120);
    const from = { x: img.x, y: img.y || -160 };
    if (!img.y) img.y = -160;
    scene.tweens.addCounter({ from: 0, to: 1, duration: 520, delay, onUpdate: (tw) => {
      const k = tw.getValue() ?? 1;
      if (img.active) img.setPosition(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k) - (from.x === to.x ? 0 : 200 * Math.sin(Math.PI * k))).setAngle(-12 * Math.sin(Math.PI * k));
    }, onComplete: arrive });
  }

  // --- the poke ---------------------------------------------------------------------------------------------------------------

  private full(): void {
    const { scene, cfg, ground } = this;
    this.levels.finished(this.help.result);
    this.state = 'rest';
    for (const l of this.loose) if (!l.used) {
      l.used = true;
      l.drag.disable();
      scene.tweens.add({ targets: l.img, scaleX: 0, scaleY: 0, duration: 300, ease: 'Back.easeIn' });
    }
    scene.time.delayedCall(900, () => {
      sparkleBurst(scene, cfg.tower.x, this.top + 60, 24);
      app.audio.playSfx('cheer', { volume: 0.5 });
      app.voice.say(cfg.voice.ready);
      ground.hero.happy(false);
      ground.hero.pose('stand');
      this.state = 'poke';
    });
  }
  private poke(): void {
    if (this.state !== 'poke' || !this.beginEnding()) return;
    const { scene, cfg, ground, tower } = this;
    this.state = 'rest';
    ground.walk(cfg.tower.x - 250, 450, () => {
      ground.hero.pose('shove');
      app.voice.say(cfg.voice.wobble);
      app.audio.playSfx('pop', { pitch: 1.5 });
      app.haptics.play('light');
      // It sways... this way... that way...
      scene.tweens.addCounter({ from: 0, to: 1, duration: 1100, onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        tower.forEach(({ img }, i) => img.active && img.setX(cfg.tower.x + 9 * (i + 1) * Math.sin(k * 13) * (0.4 + k)).setAngle(3 * Math.sin(k * 13)));
      }, onComplete: () => {
        tower.forEach(({ img, high }, i) => this.tumble.add(img, 110 + i * 120 + Math.random() * 90, -260 - i * 90, cfg.tower.y + 20 - high / 2 + (i % 3) * 26));
        app.voice.say(cfg.voice.crash);
        app.audio.playSfx('rumble');
        app.haptics.play('medium');
        ground.hero.pose('cheer');
        ground.hero.happy(true);
        confettiBurst(scene, cfg.tower.x + 150, 600, 40);
      } });
    });
    scene.time.delayedCall(3500, () => app.voice.say(cfg.voice.done, { interrupt: false }));
    scene.time.delayedCall(5900, () => {
      ground.hero.pose('stand');
      ground.hero.happy(false);
      this.finish();
    });
  }
}
