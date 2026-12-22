import Phaser from 'phaser';
import { app } from '../../../app/context';
import { addArt } from '../../art';
import { squash } from '../../fx/juice';
import { confettiBurst, puff, sparkleBurst } from '../../fx/particles';
import { doneButton } from '../../ui/DoneButton';
import { bearShadow, hopBear, jumpBear } from '../bearMoves';
import type { PlaySpot, PlayStepConfig } from '../types';
import { ConstructionStep } from './ConstructionStep';

type P = { x: number; y: number };
/** How far the swing swings (degrees each way), and how many times. */
const SWING_ANGLE = 28;
const SWINGS = 3;
/** Sand flying in the sandbox. */
const SAND = 0xf3d38a;
/** Splashing water in the pool. */
const WATER = 0x4fbff5;
const WATER_LIGHT = 0x9fe0ff;

/**
 * PLAY ON THE PLAYGROUND (the happy ending): Bear jumps down from the crane's cab.
 * Tapping the slide, the swing or the sandbox sends him to play on it: up the ladder
 * and whoosh down the slide, swing high, dig in the sand. After his first go the
 * green check appears (one is enough; the owner's choice, Dec 2026): tapping it, or
 * playing on everything, ends with a cheer, then the sticker.
 */
export class PlayStep extends ConstructionStep<PlayStepConfig> {
  private busy = true;
  private played = new Set<number>();
  /** The seats already made to swing from their top edge. */
  private hung = new Set<Phaser.GameObjects.Image>();
  private button?: Phaser.GameObjects.Image;
  /** In the water: the ripple round Bear's waist and his swim ring. */
  private wet: Phaser.GameObjects.Image[] = [];

  start(): void {
    const { scene, cfg } = this;
    const site = this.site;
    const bear = site.bear;
    if (cfg.voice.intro) app.voice.say(cfg.voice.intro, { interrupt: false });

    // Out of the crane's cab, onto the stage (same spot, so nothing jumps).
    const crane = site.getCrane();
    const from = crane.bearSpot(bear);
    crane.container.remove(bear.container);
    scene.add.existing(bear.container);
    bear.container.setPosition(from.x, from.y).setDepth(130);
    bear.pose('stand');
    bearShadow(scene, bear, site.house.container.y - 75, () => this.wet.length > 0);
    scene.time.delayedCall(400, () => {
      app.audio.playSfx('boing');
      jumpBear(scene, bear, from, cfg.land, 900, cfg.walkScale, () => {
        bear.wave(1200);
        this.busy = false;
      });
    });

    this.onInput('pointerdown', (p: Phaser.Input.Pointer) => {
      const pt = this.stagePoint(p);
      const i = cfg.spots.findIndex((s) => this.inArea(s, pt));
      if (i < 0) {
        // A tap on Bear himself: a happy hop.
        const c = bear.container;
        if (!this.busy && Phaser.Math.Distance.Between(pt.x, pt.y, c.x, c.y - 60) < 110) {
          bear.hop();
          app.audio.playSfx('boing', { pitch: 1.2 });
        }
        return;
      }
      if (this.busy) return;
      this.ctx.hand.hide();
      this.play(i);
    });

    // The hand points at something to play on, then (after his first go) at the check.
    this.ctx.setHint(() => {
      if (this.busy) return;
      // After his first go: point at the check (he can still play on the rest).
      if (this.button) {
        this.ctx.hand.showTap(this.button.x, this.button.y);
        app.voice.say('common.doneHint');
        return;
      }
      const left = cfg.spots.findIndex((_, i) => !this.played.has(i));
      const s = cfg.spots[left < 0 ? 0 : left];
      const m = this.site.house.toWorld(s.area.x + s.area.w / 2, s.area.y + s.area.h / 2);
      this.ctx.hand.showTap(m.x, m.y);
      if (cfg.voice.hint) app.voice.say(cfg.voice.hint);
    });
  }

  private inArea(s: PlaySpot, pt: P): boolean {
    const l = this.site.house.toLocal(pt.x, pt.y);
    const a = s.area;
    return l.x > a.x && l.x < a.x + a.w && l.y > a.y && l.y < a.y + a.h;
  }

  private world(p: P): P {
    return this.site.house.toWorld(p.x, p.y);
  }

  private play(i: number): void {
    const s = this.cfg.spots[i];
    this.busy = true;
    if (s.voice) app.voice.say(s.voice);
    const done = () => this.onPlayed(i);
    if (s.kind === 'slide') this.slide(s, done);
    else if (s.kind === 'swing') this.swing(s, done);
    else if (s.kind === 'sandbox') this.dig(s, done);
    else if (s.kind === 'dive') this.dive(s, done);
    else if (s.kind === 'float') this.float(s, done);
    else this.rest(s, done);
  }

  private onPlayed(i: number): void {
    this.played.add(i);
    this.busy = false;
    if (!this.button) this.button = doneButton(this.scene, () => this.end());
    if (this.played.size === this.cfg.spots.length) this.end();
  }

  /** A big cheer, then the sticker. */
  private end(): void {
    if (!this.beginEnding()) return;
    const { scene, cfg } = this;
    this.ctx.hand.hide();
    if (this.button) scene.tweens.add({ targets: this.button, scale: 0, duration: 250, ease: 'Back.easeIn' });
    const bear = this.site.bear;
    bear.happy();
    const m = this.site.house.middle;
    sparkleBurst(scene, m.x, m.y, 30);
    confettiBurst(scene, m.x, m.y - 200);
    app.audio.playSfx('cheer');
    app.haptics.play('success');
    if (cfg.cheer) app.voice.say(cfg.cheer);
    scene.time.delayedCall(3400, () => this.finish());
  }

  /** Up the ladder, then whoosh down the slide. */
  private slide(s: Extract<PlaySpot, { kind: 'slide' }>, done: () => void): void {
    const { scene } = this;
    const bear = this.site.bear;
    const c = bear.container;
    hopBear(scene, bear, this.world(s.ladder), () => {
      const top = this.world(s.top);
      const steps = 4;
      let n = 0;
      const climb = () => {
        app.audio.playSfx('tick', { pitch: 1 + n * 0.12 });
        const from = { x: c.x, y: c.y };
        scene.tweens.add({
          targets: c,
          x: Phaser.Math.Linear(from.x, top.x, 1 / (steps - n)),
          y: Phaser.Math.Linear(from.y, top.y, 1 / (steps - n)),
          duration: 230,
          ease: 'Quad.easeOut',
          onComplete: () => (++n < steps ? climb() : whee()),
        });
      };
      const whee = () => {
        const [a, b, cc, d] = s.chute.map((p) => this.world(p));
        const curve = new Phaser.Curves.CubicBezier(new Phaser.Math.Vector2(a.x, a.y), new Phaser.Math.Vector2(b.x, b.y), new Phaser.Math.Vector2(cc.x, cc.y), new Phaser.Math.Vector2(d.x, d.y));
        const t = { v: 0 };
        app.audio.playSfx('whoosh');
        bear.pose('sit');
        bear.wave(900);
        scene.tweens.add({
          targets: t,
          v: 1,
          duration: 950,
          ease: 'Quad.easeIn',
          onUpdate: () => {
            const p = curve.getPoint(t.v);
            c.setPosition(p.x, p.y).setAngle(Math.sin(t.v * Math.PI) * 18);
          },
          onComplete: () => {
            c.setAngle(0);
            bear.pose('stand');
            squash(scene, c, 0.18);
            puff(scene, d.x + 30, d.y + 40, 0xd9c6a8, 6);
            app.audio.playSfx('boing');
            bear.happy();
            scene.time.delayedCall(900, done);
          },
        });
      };
      climb();
    });
  }

  /** Onto the seat, swing high (the seat swings from its top edge), then hop off. */
  private swing(s: Extract<PlaySpot, { kind: 'swing' }>, done: () => void): void {
    const { scene } = this;
    const bear = this.site.bear;
    const c = bear.container;
    const seat = this.site.house.block(s.seat);
    if (!seat) return done();
    if (!this.hung.has(seat)) {
      // Hang it from its top edge so it swings like a real swing.
      seat.setOrigin(0.5, 0).setY(seat.y - seat.displayHeight / 2);
      this.hung.add(seat);
    }
    const length = seat.displayHeight - 20;
    /** Where Bear sits, for the seat at angle a (degrees). */
    const sitAt = (a: number): P => {
      const pivot = this.world({ x: seat.x, y: seat.y });
      const r = Phaser.Math.DegToRad(a);
      // (Bear's middle is about 150 of his own units above where he sits.)
      return { x: pivot.x - Math.sin(r) * length, y: pivot.y + Math.cos(r) * length - 150 * c.scaleY };
    };
    hopBear(scene, bear, this.world(s.ground), () => {
      jumpBear(scene, bear, { x: c.x, y: c.y }, sitAt(0), 450, c.scaleX, () => {
        const t = { a: 0 };
        let n = 0;
        const follow = () => {
          seat.setAngle(t.a);
          const p = sitAt(t.a);
          c.setPosition(p.x, p.y).setAngle(t.a);
        };
        const swingOnce = () => {
          const to = n % 2 === 0 ? SWING_ANGLE : -SWING_ANGLE;
          if (n % 2 === 0) app.audio.playSfx('whoosh', { volume: 0.5, pitch: 1.3 });
          scene.tweens.add({
            targets: t,
            a: n === SWINGS * 2 ? 0 : to,
            duration: n === 0 || n === SWINGS * 2 ? 450 : 750,
            ease: 'Sine.easeInOut',
            onUpdate: follow,
            onComplete: () => {
              if (n++ < SWINGS * 2) return swingOnce();
              seat.setAngle(0);
              c.setAngle(0);
              bear.pose('stand');
              bear.wave(900);
              jumpBear(scene, bear, { x: c.x, y: c.y }, this.world(s.ground), 500, c.scaleX, () => scene.time.delayedCall(300, done));
            },
          });
        };
        bear.pose('sit');
        bear.happy();
        swingOnce();
      });
    });
  }

  /** Into the sandbox: dig, dig, dig, with sand flying. */
  private dig(s: Extract<PlaySpot, { kind: 'sandbox' }>, done: () => void): void {
    const { scene } = this;
    const bear = this.site.bear;
    const at = this.world(s.sit);
    hopBear(scene, bear, at, () => {
      bear.pose('sit');
      let n = 0;
      const scoop = () => {
        bear.hop(22);
        puff(scene, at.x + (n % 2 ? 70 : -70), at.y + 30, SAND, 8);
        app.audio.playSfx('scrape', { volume: 0.6, pitch: 1.2 + (n % 2) * 0.2 });
        if (++n < 5) scene.time.delayedCall(380, scoop);
        else {
          bear.happy();
          scene.time.delayedCall(1100, () => {
            bear.pose('stand');
            done();
          });
        }
      };
      scoop();
    });
  }

  // ---- the pool -------------------------------------------------------------------------------

  /** Up onto the diving board, out to its end, bounce, bounce... SPLASH! Then swim out. */
  private dive(s: Extract<PlaySpot, { kind: 'dive' }>, done: () => void): void {
    const { scene } = this;
    const bear = this.site.bear;
    const c = bear.container;
    hopBear(scene, bear, this.world(s.foot), () =>
      hopBear(scene, bear, this.world(s.back), () =>
      hopBear(scene, bear, this.world(s.tip), () => {
        let n = 0;
        const bounce = () => {
          app.audio.playSfx('boing', { pitch: 1 + n * 0.2 });
          const y = c.y;
          scene.tweens.add({
            targets: c,
            y: y - 34 - n * 26,
            duration: 200,
            yoyo: true,
            ease: 'Sine.easeOut',
            onComplete: () => {
              c.setY(y);
              if (++n < 2) return bounce();
              app.audio.playSfx('whoosh');
              bear.wave(800);
              const into = this.world(s.water);
              jumpBear(scene, bear, { x: c.x, y: c.y }, into, 800, c.scaleX, () => {
                this.splash(into, true);
                this.intoWater();
                this.swimOut(s.exit, s.ground, done);
              }, { dust: WATER, sfx: 'splash', height: 260 });
            },
          });
        };
        bounce();
      }),
      ),
    );
  }

  /** Jump in with a swim ring and float from side to side, then swim out. */
  private float(s: Extract<PlaySpot, { kind: 'float' }>, done: () => void): void {
    const { scene } = this;
    const bear = this.site.bear;
    const c = bear.container;
    const into = this.world(s.water);
    app.audio.playSfx('boing');
    jumpBear(scene, bear, { x: c.x, y: c.y }, into, 700, c.scaleX, () => {
      this.splash(into, false);
      this.intoWater(s.ring);
      bear.happy();
      const [a, b] = s.swim.map((p) => this.world(p));
      const wobble = scene.tweens.add({ targets: c, angle: { from: -6, to: 6 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      scene.tweens.chain({
        targets: c,
        tweens: [
          { x: a.x, y: a.y, duration: 1200, ease: 'Sine.easeInOut' },
          { x: b.x, y: b.y, duration: 2000, ease: 'Sine.easeInOut' },
          { x: into.x, y: into.y, duration: 1100, ease: 'Sine.easeInOut' },
        ],
        onComplete: () => {
          wobble.stop();
          c.setAngle(0);
          this.swimOut(s.exit, s.ground, done);
        },
      });
    }, { dust: WATER, sfx: 'splash' });
  }

  /** Hop over into the shade and have a happy little rest. */
  private rest(s: Extract<PlaySpot, { kind: 'rest' }>, done: () => void): void {
    const { scene } = this;
    const bear = this.site.bear;
    hopBear(scene, bear, this.world(s.sit), () => {
      bear.pose('sit');
      squash(scene, bear.container, 0.12);
      app.audio.playSfx('pop', { pitch: 0.8 });
      bear.happy();
      sparkleBurst(scene, bear.container.x, bear.container.y - 80, 8);
      scene.time.delayedCall(1800, () => {
        bear.pose('stand');
        done();
      });
    });
  }

  /** A big splash of water where Bear lands. */
  private splash(at: P, big: boolean): void {
    puff(this.scene, at.x, at.y + 20, WATER, big ? 14 : 8);
    puff(this.scene, at.x, at.y + 10, WATER_LIGHT, big ? 10 : 6);
    app.haptics.play(big ? 'medium' : 'light');
  }

  /** Into the water: his legs go under, a ripple round his waist (and his swim ring). */
  private intoWater(ring?: string): void {
    const bear = this.site.bear;
    const c = bear.container;
    bear.swim(true);
    const add = (key: string, dy: number, width: number, at: number) => {
      const img = addArt(this.scene, 0, bear.waistY + dy, key);
      img.setScale(img.scaleX * (width / img.displayWidth));
      c.addAt(img, at);
      this.wet.push(img);
    };
    if (this.cfg.ripple) add(this.cfg.ripple, 0, 420, 1);
    if (ring) add(ring, -10, 380, 2);
  }

  /** Bob a moment, swim to the ladder, climb out onto the ground. */
  private swimOut(exit: P, ground: P, done: () => void): void {
    const { scene } = this;
    const bear = this.site.bear;
    const c = bear.container;
    const to = this.world(exit);
    scene.tweens.add({
      targets: c,
      x: to.x,
      y: to.y,
      delay: 600,
      duration: 1400,
      ease: 'Sine.easeInOut',
      onUpdate: (tw) => c.setAngle(Math.sin(tw.progress * Math.PI * 4) * 5),
      onComplete: () => {
        c.setAngle(0);
        this.wet.forEach((w) => w.destroy());
        this.wet = [];
        bear.swim(false);
        puff(scene, c.x, c.y + 30, WATER_LIGHT, 6);
        jumpBear(scene, bear, { x: c.x, y: c.y }, this.world(ground), 600, c.scaleX, () => {
          bear.happy();
          scene.time.delayedCall(500, done);
        });
      },
    });
  }
}
