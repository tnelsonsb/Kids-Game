import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt } from '../art';
import { popIn, squash, stretch } from '../fx/juice';
import { puff, sparkleBurst } from '../fx/particles';
import { GameStep, type GameStepContext } from '../scenes/GameStep';
import type { StirSpec } from './types';

/**
 * STIR: a big bowl of lumpy batter (seen from above) with a wooden spoon. The
 * spoon's round end follows the finger; stirring round and round makes the
 * batter swirl and get smoother (3 pictures), with flour puffs at first.
 */
export class StirStep<C extends GameStepContext = GameStepContext> extends GameStep<C> {
  private bowl!: Phaser.GameObjects.Image;
  private batter!: Phaser.GameObjects.Image;
  private spoon!: Phaser.GameObjects.Image;
  private stirring = false;
  private travelled = 0;
  private stage = 0;
  private last?: { x: number; y: number };
  private lastSound = 0;

  constructor(
    ctx: C,
    protected spec: StirSpec,
  ) {
    super(ctx);
  }

  /** Where the bowl sits. */
  private get bowlAt(): { x: number; y: number } {
    return this.spec.at;
  }

  start(): void {
    const { scene } = this;
    const m = this.spec;
    this.bowl = addArt(scene, this.bowlAt.x, this.bowlAt.y, m.bowl).setDepth(90);
    this.batter = addArt(scene, this.bowlAt.x, this.bowlAt.y, m.stages[0]).setDepth(91);
    this.spoon = addArt(scene, this.bowlAt.x + 150, this.bowlAt.y + 40, m.spoon).setOrigin(m.spoonTip.x, m.spoonTip.y).setDepth(95).setAngle(25);
    // The bowl is already there from adding the ingredients: only the spoon pops in.
    popIn(scene, this.spoon, 150, 500);
    if (m.voice.intro) app.voice.say(m.voice.intro, { interrupt: false });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      if (this.isEnding || Phaser.Math.Distance.Between(pt.x, pt.y, this.bowlAt.x, this.bowlAt.y) > 340) return;
      this.stirring = true;
      this.last = this.clamp(pt);
      this.ctx.hand.hide();
      this.scene.tweens.killTweensOf(this.spoon);
      this.moveSpoon(this.last);
    });
    this.onInput('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.stirring || !p.isDown || this.isEnding) return;
      const pt = this.clamp(this.stagePoint(p));
      const d = this.last ? Phaser.Math.Distance.Between(pt.x, pt.y, this.last.x, this.last.y) : 0;
      this.moveSpoon(pt);
      this.last = pt;
      this.stir(d);
    });
    this.onInput('pointerup', () => {
      this.stirring = false;
      this.last = undefined;
    });
    this.ctx.setHint((count) => {
      this.ctx.hand.showDrag({ x: this.bowlAt.x - 150, y: this.bowlAt.y }, { x: this.bowlAt.x + 150, y: this.bowlAt.y });
      if (m.voice.hint && (count === 1 || count % 2 === 0)) app.voice.say(m.voice.hint);
    });
    this.onCleanup(() => [this.bowl, this.batter, this.spoon].forEach((o) => o.destroy()));
  }

  /** Keep the spoon inside the bowl. */
  private clamp(p: { x: number; y: number }): { x: number; y: number } {
    const dx = p.x - this.bowlAt.x;
    const dy = p.y - this.bowlAt.y;
    const d = Math.hypot(dx, dy);
    const max = 220;
    return d > max ? { x: this.bowlAt.x + (dx * max) / d, y: this.bowlAt.y + (dy * max) / d } : p;
  }

  private moveSpoon(p: { x: number; y: number }): void {
    this.spoon.setPosition(p.x, p.y);
    // The handle leans the way it's moving, like a real spoon being pushed round.
    const lean = Phaser.Math.Clamp((p.x - this.bowlAt.x) * 0.08, -18, 18);
    this.spoon.angle = Phaser.Math.Linear(this.spoon.angle, 20 + lean, 0.25);
  }

  private stir(d: number): void {
    const m = this.spec;
    this.travelled += d;
    // The batter turns with the spoon.
    this.batter.angle += d * 0.08;
    const now = this.scene.time.now;
    if (now - this.lastSound > 240 && d > 2) {
      this.lastSound = now;
      app.audio.playSfx('squish', { pitch: 0.8 + Math.random() * 0.4, volume: 0.5 });
      if (this.stage === 0 && m.puff) puff(this.scene, this.spoon.x, this.spoon.y, 0xffffff, 4);
    }
    const p = this.travelled / m.rubDistance;
    const stage = Math.min(m.stages.length - 1, Math.floor(p * m.stages.length));
    if (stage !== this.stage) {
      this.stage = stage;
      this.batter.setTexture(m.stages[stage]);
      squash(this.scene, this.batter, 0.12);
      sparkleBurst(this.scene, this.bowlAt.x, this.bowlAt.y, 10);
      app.audio.playSfx('pop');
    }
    if (p >= 1) this.done();
  }

  private done(): void {
    if (!this.beginEnding()) return;
    this.stirring = false;
    this.ctx.hand.hide();
    stretch(this.scene, this.batter, 0.15);
    sparkleBurst(this.scene, this.bowlAt.x, this.bowlAt.y, 26);
    app.audio.playSfx('sparkle');
    app.haptics.play('success');
    if (this.spec.voice.done) app.voice.say(this.spec.voice.done);
    this.scene.tweens.add({ targets: this.spoon, x: this.bowlAt.x + 330, y: this.bowlAt.y - 160, angle: 40, duration: 500, ease: 'Back.easeIn' });
    this.scene.time.delayedCall(1500, () => this.finish());
  }
}
