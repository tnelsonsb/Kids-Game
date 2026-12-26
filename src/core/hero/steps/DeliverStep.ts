import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { bob, breathe, popIn, squash } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { clueRound } from '../../puzzle/clues';
import { PuzzleLevels, type RoundResult } from '../../puzzle/levels';
import { PuzzleHelp } from '../../puzzle/PuzzleHelp';
import { addGlow } from '../../winter/Lights';
import { type Door, DOOR_MIDDLE } from '../Doors';
import { sized } from '../sized';
import type { DeliverStepConfig, DoorLook, Point } from '../types';
import { HeroStep } from './HeroStep';

/** Where the parcel hangs while Zip carries it, from his hips. */
const CARRY = { x: 66, y: 62 };
const FLY_MS = 950;
/** One look at the picture again (ms). */
const PEEK_MS = 2200;

/**
 * SPECIAL DELIVERY, one round: a card shows a door, and the child taps the door that looks like it. Zip swings over
 * with the parcel, and somebody comes out. Easy = the color; medium = color and sign; tricky = more doors, and the
 * card turns around after a good look (tap it for another one). A wrong door only rattles.
 */
export class DeliverStep extends HeroStep<DeliverStepConfig> {
  private levels!: PuzzleLevels;
  private help!: PuzzleHelp;
  private worst: RoundResult = 'alone';
  private state: 'rest' | 'pick' | 'fly' = 'rest';
  private targets: Door[] = [];
  private card!: Phaser.GameObjects.Image;
  private clue: Phaser.GameObjects.Image[] = [];
  private back!: Phaser.GameObjects.Image;
  private hidden = false;
  private turn = 0;
  private parcels: Phaser.GameObjects.Image[] = [];
  private glow?: Phaser.GameObjects.Image;

  start(): void {
    const { scene, cfg, doors } = this;
    const d = this.ctx.recipe.doors!;
    this.levels = new PuzzleLevels(this.ctx.recipe.id, app.save, () => app.settings.get().puzzles);
    doors.clear();
    const round = clueRound(this.levels.level, Object.keys(d.colors), Object.keys(d.signs), cfg.parcels);
    doors.hang(round.doors);
    this.targets = round.targets.map((i) => doors.doors[i]);

    this.card = addArt(scene, cfg.card.x, cfg.card.y, cfg.card.key).setDepth(110);
    this.back = sized(addArt(scene, cfg.card.x, cfg.card.y, cfg.star).setDepth(112), 1.25);
    const s = baseScale(this.card);
    this.card.setScale(0, s.y);
    this.back.setVisible(false);
    // (The parcels of this round, one on top of the other.)
    const { roofY } = d.home;
    this.targets.forEach((_, i) => {
      const p = addArt(scene, cfg.parcel.x, roofY - 58 - i * 92, cfg.parcel.key).setDepth(98 + i);
      popIn(scene, p, 200 + i * 150);
      this.parcels.push(p);
    });
    this.onCleanup(() => {
      for (const o of [this.card, this.back, this.glow, ...this.clue, ...this.parcels]) {
        if (!o) continue;
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
    });

    app.voice.say(cfg.voice.intro, { interrupt: false });
    scene.time.delayedCall(900, () => this.ask());
    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.press(this.stagePoint(p)));
    this.ctx.setHint((count) => {
      if (this.state !== 'pick') return;
      if (count === 1) {
        this.showCard(true);
        app.voice.say(cfg.voice.hint);
        this.sayClue();
      } else if (count === 2) this.help.glow();
      else this.help.show();
    });
  }

  private get target(): Door {
    return this.targets[0];
  }
  private get clueLine(): string {
    const { color, sign } = this.target.look;
    return `${this.ctx.recipe.doors!.voice}.${color}${sign ? `-${sign}` : ''}`;
  }
  private sayClue(): Promise<void> {
    return app.voice.say(this.clueLine, { interrupt: false });
  }

  // --- the card -------------------------------------------------------------------------------------------------------

  /** The next parcel, and a picture of where it goes. */
  private ask(): void {
    const { cfg } = this;
    this.help = new PuzzleHelp({
      again: () => app.voice.say(cfg.voice.other),
      glow: (quiet) => {
        this.glowDoor();
        if (!quiet) app.voice.say(cfg.voice.glow);
      },
      show: () => {
        this.ctx.hand.showTap(this.target.x, this.target.y - DOOR_MIDDLE);
        app.voice.say(cfg.voice.show);
      },
      doIt: () => {
        app.voice.say(cfg.voice.auto);
        this.fly(false);
      },
    });
    this.drawClue(this.target.look);
    this.showCard(false);
    this.state = 'pick';
    const tricky = this.levels.level === 3;
    if (tricky) app.voice.say(cfg.voice.look, { interrupt: false });
    const said = this.sayClue();
    if (!tricky) return;
    // (A good look first: it only turns around when the words are over.)
    const mine = this.target;
    void said.then(() => this.scene.time.delayedCall(cfg.lookMs, () => this.state === 'pick' && this.target === mine && this.hideCard(true)));
  }
  private drawClue(look: DoorLook): void {
    const { scene, cfg } = this;
    const d = this.ctx.recipe.doors!;
    for (const o of this.clue.splice(0)) o.destroy();
    const { x, y } = cfg.card;
    this.clue.push(sized(addArt(scene, x, y, d.door.leaf).setDepth(111).setTint(d.colors[look.color]), 0.92));
    if (look.sign) this.clue.push(addArt(scene, x, y - 38, d.signs[look.sign]).setDepth(112));
  }
  /** It turns around: `front` = the picture shows. */
  private flip(front: boolean): void {
    const { scene } = this;
    const all = [this.card, this.back, ...this.clue];
    scene.tweens.killTweensOf(all);
    this.hidden = !front;
    const wide = (k: number) => all.forEach((o) => o.setScale(baseScale(o).x * k, baseScale(o).y));
    const show = (now: boolean) => {
      this.card.setTint(now ? 0xffffff : 0x6fd6cf);
      this.back.setVisible(!now);
      this.clue.forEach((o) => o.setVisible(now));
    };
    const mine = ++this.turn;
    app.audio.playSfx('whoosh', { pitch: 1.5, volume: 0.5 });
    scene.tweens.addCounter({ from: 0, to: 1, duration: 340, onUpdate: (tw) => {
      if (mine !== this.turn || !this.card.active) return;
      const t = tw.getValue() ?? 1;
      if (t >= 0.5) show(front);
      wide(Math.max(0.02, Math.abs(1 - 2 * t)));
    }, onComplete: () => mine === this.turn && this.card.active && front && breathe(scene, this.card, 0.03, 900) });
  }
  private showCard(again: boolean): void {
    if (again && !this.hidden) return void squash(this.scene, this.card, 0.12);
    this.flip(true);
    if (!again) return;
    // Another look, and then it hides again.
    const mine = this.turn;
    this.scene.time.delayedCall(PEEK_MS, () => mine === this.turn && this.state === 'pick' && this.hideCard(false));
  }
  private hideCard(talk: boolean): void {
    this.flip(false);
    if (talk) app.voice.say(this.cfg.voice.hidden, { interrupt: false });
  }

  // --- which door? -----------------------------------------------------------------------------------------------------

  private press(p: Point): void {
    const { scene, cfg, doors } = this;
    this.ctx.hand.hide();
    const { hero } = doors;
    const c = hero.container;
    if (Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y - 40) < 115) {
      hero.jump();
      app.audio.playSfx('giggle', { pitch: 1.1, volume: 0.6 });
      return;
    }
    if (this.state !== 'pick') return;
    if (Math.abs(p.x - cfg.card.x) < 150 && Math.abs(p.y - cfg.card.y) < 175) {
      // Another look at the picture (in the tricky rounds that is a little help).
      if (this.hidden) this.help.peeked();
      this.showCard(true);
      app.audio.playSfx('pop');
      this.sayClueNow();
      return;
    }
    const top = this.parcels[this.parcels.length - 1];
    if (top && Phaser.Math.Distance.Between(p.x, p.y, top.x, top.y) < 110) {
      squash(scene, top);
      app.audio.playSfx('pop', { pitch: 0.8 });
      this.sayClueNow();
      return;
    }
    const q = doors.at(p);
    if (!q) return;
    if (q === this.target) return this.fly(true);
    doors.knock(q);
    app.audio.playSfx('stamp', { pitch: 0.8 });
    scene.time.delayedCall(170, () => app.audio.playSfx('stamp', { pitch: 0.8 }));
    if (q.friend) doors.cheer(q);
    this.help.wrongTry();
  }
  private sayClueNow(): void {
    app.voice.say(this.clueLine);
  }
  private glowDoor(): void {
    const { scene, target } = this;
    this.glow?.destroy();
    this.glow = addGlow(scene, target.x, target.y - DOOR_MIDDLE, 470, 0xffe066).setDepth(13);
    scene.tweens.add({ targets: this.glow, alpha: 0.35, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    sparkleBurst(scene, target.x, target.y - DOOR_MIDDLE, 14);
    app.audio.playSfx('sparkle');
  }

  // --- the delivery ------------------------------------------------------------------------------------------------------

  /** Zip swings over with the parcel, and the door opens. */
  private fly(found: boolean): void {
    const { scene, cfg, doors, target } = this;
    const { hero } = doors;
    this.state = 'fly';
    if (this.help.result === 'lots' || (this.help.result === 'some' && this.worst === 'alone')) this.worst = this.help.result;
    if (found) app.voice.say(cfg.voice.fly);
    app.audio.playSfx('ding');
    app.haptics.play('success');
    sparkleBurst(scene, target.x, target.y - DOOR_MIDDLE, 18);
    // (The picture is seen once more: that was it!)
    if (this.hidden) this.flip(true);
    const parcel = this.parcels.pop()!;
    scene.tweens.killTweensOf(parcel);
    parcel.setDepth(103);
    // (Beside the door, on the side he comes from.)
    const to = doors.stand(target.x - 150, target.y);
    this.swing(to, parcel, () => {
      doors.floor = target.y;
      hero.land();
      hero.pose('show');
      puff(scene, to.x, target.y, 0xffffff, 6);
      app.audio.playSfx('thud', { volume: 0.6 });
      doors.open(target);
      scene.time.delayedCall(420, () => this.handOver(parcel));
    });
  }
  private swing(to: Point, parcel: Phaser.GameObjects.Image | undefined, done: () => void): void {
    const { scene, doors } = this;
    const { hero } = doors;
    const c = hero.container;
    const from = { x: c.x, y: c.y };
    const hook = { x: (from.x + to.x) / 2, y: -60 };
    const side = Math.sign(to.x - from.x) || 1;
    doors.floor = undefined;
    hero.jump();
    hero.pose('hang');
    hero.happy(true);
    hero.grab(hook.x, hook.y);
    app.audio.playSfx('rope');
    app.audio.playSfx('whoosh');
    scene.tweens.addCounter({ from: 0, to: 1, duration: FLY_MS, ease: 'Sine.easeInOut', onUpdate: (tw) => {
      const t = tw.getValue() ?? 1;
      if (!c.active) return;
      // Down under the hook and up again, with a little hop at the end.
      c.setPosition(Phaser.Math.Linear(from.x, to.x, t), Phaser.Math.Linear(from.y, to.y, t) + 70 * Math.sin(Math.PI * Math.min(1, t * 1.5)) - 95 * Math.sin(Math.PI * Math.max(0, (t - 0.55) / 0.45)));
      hero.lean(side * 0.5 * Math.cos(Math.PI * t) * Math.sin(Math.PI * t) * 1.6);
      if (t > 0.72) hero.letGo();
      if (parcel?.active) parcel.setPosition(c.x + CARRY.x, c.y + CARRY.y);
    }, onComplete: () => {
      if (!c.active) return;
      hero.letGo();
      hero.lean(0);
      done();
    } });
  }
  private handOver(parcel: Phaser.GameObjects.Image): void {
    const { scene, cfg, doors, target } = this;
    const s = baseScale(parcel);
    this.glow?.destroy();
    this.glow = undefined;
    scene.tweens.add({ targets: parcel, x: target.x + 8, y: target.y - 44, scaleX: s.x * 0.72, scaleY: s.y * 0.72, duration: 300, ease: 'Back.easeOut', onComplete: () => bob(scene, parcel, 5, 900) });
    parcel.setDepth(19);
    this.clue.push(parcel); // (It goes away with the door.)
    doors.hero.pose('cheer');
    doors.cheer(target);
    app.voice.say(cfg.voice.thanks, { interrupt: false });
    app.audio.playSfx('yum');
    confettiBurst(scene, target.x, target.y - 240, 26);
    scene.time.delayedCall(1500, () => this.swing(doors.homeSpot, undefined, () => this.home()));
  }
  private home(): void {
    const { scene, cfg, doors } = this;
    const { hero } = doors;
    doors.floor = this.ctx.recipe.doors!.home.roofY;
    hero.land();
    hero.pose('stand');
    hero.happy(false);
    app.audio.playSfx('thud', { volume: 0.6 });
    this.targets.shift();
    if (this.targets.length) {
      // (The delivered parcel stays with its friend: only the picture is drawn again.)
      const given = this.clue.pop()!;
      this.parcels.unshift(given);
      app.voice.say(cfg.voice.next, { interrupt: false });
      return this.ask();
    }
    if (!this.beginEnding()) return;
    this.state = 'rest';
    this.levels.finished(this.worst);
    hero.pose('cheer');
    hero.happy(true);
    app.audio.playSfx('cheer', { volume: 0.7 });
    app.voice.say(cfg.voice.done, { interrupt: false });
    confettiBurst(scene, 420, 420, 40);
    doors.doors.forEach((q) => doors.cheer(q));
    scene.time.delayedCall(2300, () => {
      hero.pose('stand');
      hero.happy(false);
      doors.clear();
      this.finish();
    });
  }
}
