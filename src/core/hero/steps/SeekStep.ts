import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { popIn, stretch, wobble } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { VIEW_EDGE } from '../../layout';
import { PuzzleLevels, type RoundResult } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { addGlow } from '../../winter/Lights';
import type { Mole } from '../Mole';
import { sized } from '../sized';
import type { Point, SeekStepConfig } from '../types';
import { HeroStep } from './HeroStep';

/** The mole with the blue hat (heads are numbered pink, blue, yellow). */
const BLUE = 1;
/** Where the moles line up before they hide, and where the found ones stand (stage). */
const LINE = { y: 1140, xs: [620, 850, 1080] };
const FOUND = { y: 1150, xs: [390, 560, 730] };

interface Place extends Point {
  img: Phaser.GameObjects.Image;
  mole?: Mole;
}

/**
 * HIDE AND SEEK, one round: the moles run and hide while everybody watches, Scoot covers her eyes and counts to three, and
 * then: where are they? Easy = two moles, three places; medium = three and five; tricky = one of them sneaks to another
 * place, and the blue hat has to be found first. `leaf` = the silly one, who hides in the open.
 */
export class SeekStep extends HeroStep<SeekStepConfig> {
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private worst: RoundResult = 'alone';
  private places: Place[] = [];
  private moles: Mole[] = [];
  private found = 0;
  private state: 'watch' | 'seek' | 'busy' = 'watch';
  /** Tricky: the blue hat first. */
  private blueFirst = false;
  private why = '';
  private glow?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg, lane } = this;
    this.levels = new PuzzleLevels(this.ctx.recipe.id, app.save, () => app.settings.get().puzzles);
    const level = cfg.leaf ? 1 : this.levels.level;
    this.blueFirst = level === 3;
    lane.hero.wear('wand', false);
    lane.hero.pose('stand');
    const spots = level === 1 ? cfg.three : cfg.five;
    const looks = Phaser.Utils.Array.Shuffle([...cfg.places]);
    this.places = spots.map((p, i) => {
      const look = looks[i];
      const img = sized(addArt(scene, p.x, p.y, look.key).setOrigin(0.5, 1).setDepth(50 + (p.y - 850) / 10), look.scale);
      popIn(scene, img, 150 + i * 130);
      return { ...p, img };
    });
    this.moles = cfg.leaf ? [Phaser.Utils.Array.GetRandom(lane.moles)] : level === 1 ? Phaser.Utils.Array.Shuffle([...lane.moles]).slice(0, 2) : Phaser.Utils.Array.Shuffle([...lane.moles]);
    this.newHelp();
    this.onCleanup(() => {
      this.dark();
      for (const m of lane.moles) {
        scene.tweens.killTweensOf(m.container);
        m.running = false;
        m.waving = false;
        m.wear();
        m.container.setVisible(false).setScale(cfg.mole);
      }
      for (const p of this.places) {
        scene.tweens.killTweensOf(p.img);
        p.img.destroy();
      }
    });

    app.voice.say(cfg.voice.watch, { interrupt: false });
    // In they come, giggling.
    this.moles.forEach((m, i) => {
      m.wear();
      m.container.setVisible(true).setScale(cfg.mole).setPosition(VIEW_EDGE.right + 150 + i * 160, LINE.y).setDepth(95 + i);
      this.run(m, { x: LINE.xs[i] + (cfg.leaf ? 230 : 0), y: LINE.y }, 1300 + i * 100, () => m.laugh(900));
    });
    scene.time.delayedCall(2500, () => (cfg.leaf ? this.count() : this.hide(0)));

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.ctx.setHint((count) => {
      if (this.state !== 'seek') return;
      if (cfg.leaf || count === 1) {
        app.voice.say(cfg.voice.hint);
        if (cfg.leaf && count > 1) this.point();
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
  }

  private newHelp(): void {
    const { cfg } = this;
    this.help = new PuzzleHelp({
      again: () => app.voice.say(this.why),
      glow: (quiet) => {
        this.shine();
        if (!quiet) app.voice.say(cfg.voice.glow);
      },
      show: () => {
        this.point();
        app.voice.say(cfg.voice.show);
      },
      doIt: () => {
        const p = this.wanted;
        if (!p) return;
        app.voice.say(cfg.voice.auto);
        this.reveal(p, true);
      },
    });
  }

  // --- hiding ---------------------------------------------------------------------------------------------------------------

  private run(m: Mole, to: Point, ms: number, done?: () => void): void {
    m.running = true;
    this.scene.tweens.add({ targets: m.container, ...to, duration: ms, ease: 'Sine.easeInOut', onComplete: () => {
      m.running = false;
      done?.();
    } });
  }
  /** One after the other, so it can be watched. */
  private hide(i: number): void {
    const { scene } = this;
    if (i >= this.moles.length) return void scene.time.delayedCall(500, () => this.count());
    const free = this.places.filter((p) => !p.mole);
    this.goBehind(this.moles[i], Phaser.Utils.Array.GetRandom(free), () => this.hide(i + 1));
  }
  private goBehind(m: Mole, p: Place, done: () => void): void {
    const { scene, cfg } = this;
    p.mole = m;
    const c = m.container;
    app.audio.playSfx('whoosh', { pitch: 1.3, volume: 0.5 });
    this.run(m, { x: p.x, y: p.y - 26 }, 1000, () => {
      // (Behind it now: a last giggle over the top, and down.)
      c.setDepth(p.img.depth - 0.5);
      c.y = p.y - 95;
      m.laugh(700);
      app.audio.playSfx('giggle', { pitch: 1 + Math.random() * 0.3 });
      scene.tweens.add({ targets: c, scaleY: 0, y: p.y - 20, duration: 260, delay: 650, ease: 'Back.easeIn', onComplete: () => {
        c.setVisible(false).setScale(cfg.mole);
        stretch(scene, p.img, 0.08);
        app.audio.playSfx('pop', { pitch: 0.7, volume: 0.6 });
        done();
      } });
    });
  }

  /** No peeking! One, two, three. */
  private count(): void {
    const { scene, cfg, lane } = this;
    lane.hero.pose('cover');
    app.voice.say(cfg.voice.count, { interrupt: false });
    if (cfg.leaf) this.leafOn();
    for (let n = 1; n <= 3; n++) scene.time.delayedCall(1300 + n * 850, () => {
      app.voice.say(`hero.count.${n}`, { interrupt: false });
      app.audio.playSfx('tick', { pitch: 0.9 + n * 0.1 });
    });
    scene.time.delayedCall(5000, () => (this.blueFirst ? this.sneak() : this.seek()));
  }
  /** Tricky: one of them comes out again and runs to an empty place. */
  private sneak(): void {
    const { cfg } = this;
    const from = Phaser.Utils.Array.GetRandom(this.places.filter((p) => p.mole));
    const to = Phaser.Utils.Array.GetRandom(this.places.filter((p) => !p.mole));
    const m = from.mole!;
    from.mole = undefined;
    app.voice.say(cfg.voice.swap);
    m.container.setVisible(true).setPosition(from.x, from.y + 20).setDepth(94);
    m.laugh(900);
    popIn(this.scene, m.container, 0, 300);
    this.scene.time.delayedCall(800, () => this.goBehind(m, to, () => this.seek()));
  }
  private seek(): void {
    const { cfg, lane } = this;
    lane.hero.pose('stand');
    lane.hero.jump();
    app.voice.say(cfg.voice.seek, { interrupt: false });
    if (this.blueFirst) app.voice.say(cfg.voice.first, { interrupt: false });
    this.state = 'seek';
  }

  // --- where are they? --------------------------------------------------------------------------------------------------------

  /** Where the one is that should be found next. */
  private get wanted(): Place | undefined {
    const full = this.places.filter((p) => p.mole);
    return (this.blueFirst && full.find((p) => this.isBlue(p.mole!))) || full[0];
  }
  private isBlue(m: Mole): boolean {
    return m === this.lane.moles[BLUE];
  }

  private press(at: Point): void {
    const { scene, cfg, lane } = this;
    this.ctx.hand.hide();
    if (this.state !== 'seek') return void (this.state === 'watch' && lane.hero.jump());
    if (cfg.leaf) {
      const c = this.moles[0].container;
      if (Math.abs(at.x - c.x) < 170 && at.y > c.y - 360 && at.y < c.y + 80) return this.leafFound();
    }
    const near = (p: Place) => Phaser.Math.Distance.Between(at.x, at.y, p.x, p.y - 110);
    const p = [...this.places].sort((a, b) => near(a) - near(b))[0];
    if (near(p) > 190) return lane.hero.jump();
    if (!p.mole) {
      wobble(scene, p.img, 7);
      app.audio.playSfx('boing', { pitch: 1.2, volume: 0.6 });
      puff(scene, p.x, p.y - 190, 0xffffff, 7);
      this.why = cfg.voice.empty;
      if (cfg.leaf) app.voice.say(cfg.voice.empty);
      else this.help.wrongTry();
      return;
    }
    if (this.blueFirst && !this.isBlue(p.mole)) return this.peek(p);
    this.reveal(p);
  }
  /** Tricky: it isn't the blue one. It shows itself, and ducks again. */
  private peek(p: Place): void {
    const { scene, cfg } = this;
    const m = p.mole!;
    const c = m.container;
    this.state = 'busy';
    c.setDepth(p.img.depth - 0.5).setPosition(p.x, p.y - 95).setVisible(true).setScale(cfg.mole, 0);
    m.laugh(1100);
    app.audio.playSfx('giggle', { pitch: 1.2 });
    scene.tweens.chain({ targets: c, tweens: [{ scaleY: cfg.mole, duration: 260, ease: 'Back.easeOut' }, { scaleY: 0, duration: 220, delay: 900, ease: 'Back.easeIn' }], onComplete: () => {
      c.setVisible(false).setScale(cfg.mole);
      if (this.state === 'busy') this.state = 'seek';
      this.why = cfg.voice.notFirst;
      this.help.wrongTry();
    } });
  }
  /** Peekaboo! */
  private reveal(p: Place, helped = false): void {
    const { scene, cfg, lane } = this;
    const m = p.mole!;
    const n = this.found++;
    p.mole = undefined;
    this.state = 'busy';
    this.dark();
    if (this.help.result === 'lots' || (this.help.result === 'some' && this.worst === 'alone')) this.worst = this.help.result;
    this.newHelp();
    const c = m.container;
    c.setVisible(true).setDepth(94 + n).setPosition(p.x, p.y - 40).setScale(cfg.mole, 0);
    stretch(scene, p.img, 0.15);
    app.audio.playSfx('pop');
    app.audio.playSfx('giggle', { pitch: 1.2 });
    app.haptics.play('success');
    sparkleBurst(scene, p.x, p.y - 160, 18);
    m.laugh(1600);
    if (!helped) app.voice.say(cfg.voice.found);
    app.voice.say(`hero.count.${n + 1}`, { interrupt: false });
    lane.hero.happy(true);
    const first = this.blueFirst && this.isBlue(m);
    scene.tweens.add({ targets: c, scaleY: cfg.mole, duration: 300, ease: 'Back.easeOut', onComplete: () => this.run(m, { x: FOUND.xs[n], y: FOUND.y }, 900, () => {
      m.waving = true;
      lane.hero.happy(false);
      if (this.found === this.moles.length) return this.done();
      if (first) {
        this.blueFirst = false;
        app.voice.say(cfg.voice.rest, { interrupt: false });
      }
      this.state = 'seek';
    }) });
  }

  private shine(): void {
    const { scene } = this;
    const p = this.wanted;
    this.dark();
    if (!p) return;
    this.glow = addGlow(scene, p.x, p.y - 110, 480, 0xffe066).setDepth(49);
    scene.tweens.add({ targets: this.glow, alpha: 0.35, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    wobble(scene, p.img, 4);
    app.audio.playSfx('giggle', { pitch: 1.4, volume: 0.5 });
  }
  private dark(): void {
    if (!this.glow) return;
    this.scene.tweens.killTweensOf(this.glow);
    this.glow.destroy();
    this.glow = undefined;
  }
  private point(): void {
    const c = this.moles[0].container;
    const p = this.cfg.leaf ? { x: c.x, y: c.y - 60 } : this.wanted;
    if (p) this.ctx.hand.showTap(p.x, p.y - 90);
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, lane } = this;
    this.state = 'busy';
    if (!cfg.leaf) this.levels.finished(this.worst);
    lane.hero.pose('cheer');
    lane.hero.happy(true);
    this.moles.forEach((m) => m.laugh(1800));
    app.audio.playSfx('cheer', { volume: 0.7 });
    app.voice.say(cfg.voice.done, { interrupt: false });
    confettiBurst(scene, 800, 520, 45);
    scene.time.delayedCall(2300, () => {
      lane.hero.pose('stand');
      lane.hero.happy(false);
      if (cfg.leaf) return this.finish();
      this.moles.forEach((m, i) => {
        m.waving = false;
        this.run(m, { x: VIEW_EDGE.right + 200 + i * 150, y: LINE.y }, 1100);
      });
      scene.time.delayedCall(1250, () => this.finish());
    });
  }

  // --- the silly one ----------------------------------------------------------------------------------------------------------

  /** He runs around, finds nothing, and... puts a leaf on his head. */
  private leafOn(): void {
    const { scene, cfg } = this;
    const m = this.moles[0];
    const c = m.container;
    this.run(m, { x: 560, y: LINE.y }, 900, () => this.run(m, { x: 1300, y: LINE.y }, 1100, () => this.run(m, { x: (cfg.three[1].x + cfg.three[2].x) / 2 + 10, y: LINE.y - 20 }, 700, () => {
      m.wear(cfg.leaf!.key, cfg.leaf!.scale, 0);
      app.audio.playSfx('pop', { pitch: 1.4 });
      puff(scene, c.x, c.y - 280, 0xb9f0a0, 8);
    })));
  }
  private leafFound(): void {
    const { scene, cfg, lane } = this;
    const m = this.moles[0];
    this.state = 'busy';
    m.jump();
    m.laugh(3200);
    app.audio.playSfx('giggle');
    app.audio.playSfx('boing');
    app.haptics.play('success');
    sparkleBurst(scene, m.container.x, m.container.y - 180, 20);
    app.voice.say(cfg.leaf!.found);
    lane.hero.happy(true);
    // The others come and laugh with him.
    lane.moles.filter((o) => o !== m).forEach((o, i) => {
      const from = i ? VIEW_EDGE.right + 150 : VIEW_EDGE.left - 150;
      o.container.setVisible(true).setScale(cfg.mole).setPosition(from, LINE.y + 10).setDepth(96 + i);
      this.moles.push(o);
      this.run(o, { x: m.container.x + (i ? 230 : -230), y: LINE.y + 10 }, 1300, () => o.laugh(3000));
    });
    scene.time.delayedCall(2300, () => this.done());
  }
}
