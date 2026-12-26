import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt, baseScale } from '../../art';
import { popIn, wobble } from '../../fx/juice';
import { confettiRain, puff, sparkleBurst } from '../../fx/particles';
import type { PartyStepConfig, Point } from '../types';
import { HeroStep } from './HeroStep';

interface Guest extends Point {
  fed: boolean;
  jump(): void;
}

/**
 * THE PARTY: the bubbles pop, and the moles say sorry. There is a slice of cake for everybody: tap somebody, and it
 * flies over. Nom, nom! Another tap on someone who has eaten makes them giggle.
 */
export class PartyStep extends HeroStep<PartyStepConfig> {
  private guests: Guest[] = [];
  private slices: Phaser.GameObjects.Image[] = [];
  private fed = 0;
  private open = false;

  start(): void {
    const { scene, cfg, lane } = this;
    const { x, y } = cfg.table;
    app.voice.say(cfg.voice.intro, { interrupt: false });
    lane.look(cfg.hero, 900);
    const table = addArt(scene, x, y, cfg.table.key).setOrigin(0.5, 1).setDepth(84);
    const top = y - table.displayHeight;
    popIn(scene, table, 300);
    this.onCleanup(() => [table, ...this.slices].forEach((o) => o.destroy()));

    lane.friends.forEach((f, i) => {
      const to = cfg.friends[i];
      scene.tweens.killTweensOf(f);
      scene.tweens.add({ targets: f, x: to.x, y: to.y, angle: 0, duration: 800, ease: 'Sine.easeInOut' });
      const jump = () => scene.tweens.add({ targets: f, y: to.y - 70, duration: 200, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
      this.guests.push({ x: to.x, y: to.y - 190, fed: false, jump });
    });
    lane.moles.forEach((m, i) => {
      const to = cfg.moles[i];
      const c = m.container;
      scene.tweens.killTweensOf(c);
      scene.tweens.add({
        targets: c, x: to.x, y: to.y, duration: 1100, delay: i * 200, ease: 'Sine.easeInOut',
        onComplete: () => {
          m.bubble();
          m.sorry = true;
          c.setDepth(86 + i);
          app.audio.playSfx('pop', { pitch: 1.2 + i * 0.1 });
          sparkleBurst(scene, to.x, to.y - 130, 14, [0xbdf0ff, 0xffffff]);
        },
      });
      this.guests.push({ x: to.x, y: to.y - 130, fed: false, jump: () => {
        m.sorry = false;
        m.laugh(1800);
        m.jump();
      } });
    });
    this.guests.push({ x: cfg.hero.x, y: cfg.hero.roofY - 190, fed: false, jump: () => {
      lane.hero.jump();
      lane.hero.happy(true);
      lane.hero.pose('cheer');
    } });

    // One slice for each, in a row on the table.
    const n = this.guests.length;
    this.slices = this.guests.map((_, i) => addArt(scene, x + (i - (n - 1) / 2) * 92, top - 22, cfg.slice).setDepth(85));
    this.slices.forEach((s, i) => popIn(scene, s, 900 + i * 110));
    scene.time.delayedCall(1900, () => (this.open = true));

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => this.tap(this.stagePoint(p)));
    this.ctx.setHint((count) => {
      const g = this.guests.find((q) => !q.fed);
      if (!g || !this.open || this.isEnding) return;
      this.ctx.hand.showTap(g.x + 20, g.y + 10);
      if (count === 1 || count % 2 === 0) app.voice.say(cfg.voice.hint);
    });
  }

  private tap(at: Point): void {
    if (!this.open) return;
    const { scene, cfg } = this;
    const far = (g: Guest) => Phaser.Math.Distance.Between(at.x, at.y, g.x, g.y);
    const close = (list: Guest[]) => list.filter((g) => far(g) < 230).sort((a, b) => far(a) - far(b))[0];
    // (A tap on the cake counts for whoever is still hungry.)
    const onTable = Math.abs(at.x - cfg.table.x) < 360 && Math.abs(at.y - this.slices[0].y) < 90;
    const hungry = this.guests.filter((g) => !g.fed);
    const guest = onTable ? hungry[0] : (close(this.guests)?.fed ? close(hungry.filter((g) => far(g) < 120)) : undefined) ?? close(this.guests);
    if (!guest) return;
    this.ctx.hand.hide();
    if (guest.fed) {
      guest.jump();
      app.audio.playSfx('giggle', { volume: 0.6, pitch: 0.95 + Math.random() * 0.3 });
      return;
    }
    guest.fed = true;
    const s = this.slices.filter((q) => !q.getData('gone')).sort((a, b) => Math.abs(a.x - guest.x) - Math.abs(b.x - guest.x))[0];
    s.setData('gone', true).setDepth(180);
    scene.tweens.killTweensOf(s);
    const b = baseScale(s);
    app.audio.playSfx('whoosh', { pitch: 1.2, volume: 0.6 });
    const from = { x: s.x, y: s.y };
    scene.tweens.addCounter({
      from: 0, to: 1, duration: 460, ease: 'Sine.easeInOut',
      onUpdate: (tw) => {
        const t = tw.getValue() ?? 1;
        if (s.active) s.setPosition(Phaser.Math.Linear(from.x, guest.x, t), Phaser.Math.Linear(from.y, guest.y, t) - 130 * Math.sin(t * Math.PI)).setScale(b.x * (1 - 0.15 * t), b.y * (1 - 0.15 * t));
      },
      onComplete: () => this.eat(guest, s),
    });
  }

  private eat(guest: Guest, s: Phaser.GameObjects.Image): void {
    const { scene, cfg } = this;
    const b = baseScale(s);
    for (const [i, k] of [0.6, 0.32, 0].entries()) {
      scene.time.delayedCall(140 + i * 260, () => {
        if (!s.active) return;
        app.audio.playSfx('chomp', { pitch: 1 + i * 0.08 });
        puff(scene, guest.x, guest.y, 0xffe3a8, 4);
        s.setScale(b.x * k, b.y * k);
      });
    }
    this.fed++;
    const last = this.fed === this.guests.length;
    scene.time.delayedCall(720, () => {
      guest.jump();
      app.audio.playSfx('yum');
      app.haptics.play('success');
      sparkleBurst(scene, guest.x, guest.y, 12);
      if (last) this.done();
      else if (this.fed % 2) app.voice.say(cfg.voice.yum, { interrupt: false });
    });
  }

  private done(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg, lane } = this;
    app.audio.playSfx('cheer');
    app.voice.say(cfg.voice.done);
    confettiRain(scene, 2600);
    lane.hero.pose('cheer');
    lane.hero.happy(true);
    lane.friends.forEach((f, i) => scene.time.delayedCall(i * 200, () => wobble(scene, f, 8)));
    lane.moles.forEach((m, i) => {
      m.laugh(6000);
      m.waving = true;
      scene.time.addEvent({ delay: 800 + i * 130, repeat: 5, callback: () => m.jump() });
    });
    scene.time.delayedCall(3200, () => this.finish());
  }
}
