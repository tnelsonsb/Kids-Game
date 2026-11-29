import Phaser from 'phaser';
import { app } from '../../app/context';
import { addArt, setBaseScale } from '../art';
import { stretch } from '../fx/juice';
import { sparkleBurst } from '../fx/particles';

/**
 * The friendly chef who keeps the child company.
 *
 * He's built from separate pictures (body, head, hat, eyes, mouth, arms) so
 * each part can move: he blinks, bobs, his hat bounces a moment late, his
 * mouth moves whenever the game is talking, he cheers when a step is done,
 * and he giggles if tapped.
 */
const KEYS = {
  body: 'chars.chef-body',
  head: 'chars.chef-head',
  hat: 'chars.chef-hat',
  eyesOpen: 'chars.chef-eyes-open',
  eyesClosed: 'chars.chef-eyes-closed',
  mustache: 'chars.chef-mustache',
  smile: 'chars.chef-mouth-smile',
  open: 'chars.chef-mouth-open',
  oh: 'chars.chef-mouth-oh',
  armLeft: 'chars.chef-arm-left',
  armRight: 'chars.chef-arm-right',
};

/** Resting arm angles (degrees): arms hang slightly outwards. */
const REST_L = 18;
const REST_R = -18;

export class Chef {
  readonly container: Phaser.GameObjects.Container;
  private head: Phaser.GameObjects.Container;
  private hat: Phaser.GameObjects.Image;
  private eyes: Phaser.GameObjects.Image;
  private mouth: Phaser.GameObjects.Image;
  private armL: Phaser.GameObjects.Image;
  private armR: Phaser.GameObjects.Image;
  private talking = false;
  private busy = false; // cheering / waving
  private talkTimer?: Phaser.Time.TimerEvent;
  private unsubscribe: () => void;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    scale: number,
  ) {
    const s = scene;
    this.armL = addArt(s, -120, -115, KEYS.armLeft).setOrigin(0.5, 0.1).setAngle(REST_L);
    this.armR = addArt(s, 120, -115, KEYS.armRight).setOrigin(0.5, 0.1).setAngle(REST_R);
    const body = addArt(s, 0, 0, KEYS.body);
    const headImg = addArt(s, 0, 0, KEYS.head);
    this.hat = addArt(s, 0, -59, KEYS.hat).setOrigin(0.5, 0.9);
    this.eyes = addArt(s, 0, -10, KEYS.eyesOpen);
    const mustache = addArt(s, 0, 42, KEYS.mustache);
    this.mouth = addArt(s, 0, 76, KEYS.smile);
    this.head = s.add.container(0, -215, [headImg, this.eyes, this.mouth, mustache, this.hat]);
    this.container = s.add.container(x, y, [this.armL, this.armR, body, this.head]).setScale(scale);
    setBaseScale(this.container, scale);

    this.startIdle();
    this.unsubscribe = app.voice.onSpeaking((on) => this.setTalking(on));
    s.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  setDepth(d: number): this {
    this.container.setDepth(d);
    return this;
  }

  /** Is a stage point on the chef (for "tap the chef")? */
  hitTest(x: number, y: number): boolean {
    const c = this.container;
    const s = c.scaleX;
    return Math.abs(x - c.x) < 150 * s && y > c.y - 440 * s && y < c.y + 170 * s;
  }

  // --- moods ---------------------------------------------------------------------

  /** Arms up, a hop, happy eyes. */
  cheer(): void {
    if (this.busy) return;
    this.busy = true;
    const s = this.scene;
    this.eyes.setTexture(KEYS.eyesClosed);
    this.mouth.setTexture(KEYS.open);
    s.tweens.add({ targets: this.armL, angle: 160, duration: 220, ease: 'Back.easeOut', yoyo: true, hold: 700 });
    s.tweens.add({ targets: this.armR, angle: -160, duration: 220, ease: 'Back.easeOut', yoyo: true, hold: 700 });
    s.tweens.add({ targets: this.container, y: this.container.y - 40, duration: 200, ease: 'Quad.easeOut', yoyo: true, repeat: 1 });
    s.tweens.add({ targets: this.hat, angle: { from: -12, to: 12 }, duration: 150, yoyo: true, repeat: 2 });
    sparkleBurst(s, this.container.x, this.container.y - 200 * this.container.scaleX, 10);
    s.time.delayedCall(1150, () => {
      this.eyes.setTexture(KEYS.eyesOpen);
      if (!this.talking) this.mouth.setTexture(KEYS.smile);
      this.armL.setAngle(REST_L);
      this.armR.setAngle(REST_R);
      this.busy = false;
    });
  }

  /** A friendly wave with the right arm. */
  wave(): void {
    if (this.busy) return;
    this.busy = true;
    const s = this.scene;
    s.tweens.chain({
      targets: this.armR,
      tweens: [
        { angle: -150, duration: 250, ease: 'Back.easeOut' },
        { angle: -125, duration: 160, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' },
        { angle: REST_R, duration: 300, ease: 'Sine.easeInOut' },
      ],
      onComplete: () => (this.busy = false),
    });
  }

  /** "Ooh!": a surprised little mouth for a moment. */
  surprised(): void {
    this.mouth.setTexture(KEYS.oh);
    this.scene.time.delayedCall(700, () => {
      if (!this.talking) this.mouth.setTexture(KEYS.smile);
    });
  }

  /** Fast asleep: eyes closed, slow breathing, no waving (the break screen). */
  sleep(): void {
    this.busy = true; // stops blinks, waves and cheers
    this.eyes.setTexture(KEYS.eyesClosed);
    this.mouth.setTexture(KEYS.oh);
    this.unsubscribe(); // no talking in his sleep
    const s = this.scene;
    s.tweens.killTweensOf([this.container, this.head, this.hat]);
    this.head.setAngle(10);
    s.tweens.add({ targets: this.container, scaleY: this.container.scaleY * 1.03, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    s.tweens.add({ targets: this.hat, angle: 14, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** Tapped: giggle and wiggle. */
  tickle(): void {
    stretch(this.scene, this.container, 0.12);
    this.eyes.setTexture(KEYS.eyesClosed);
    this.scene.time.delayedCall(600, () => this.eyes.setTexture(KEYS.eyesOpen));
    app.audio.playSfx('boing', { pitch: 1.4, volume: 0.6 });
    app.voice.say('chef.giggle');
  }

  // --- always-on life ---------------------------------------------------------------

  private startIdle(): void {
    const s = this.scene;
    // Gentle breathing bob, with the head and hat following a beat later.
    s.tweens.add({ targets: this.container, y: this.container.y - 8, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    s.tweens.add({ targets: this.head, angle: { from: -3, to: 3 }, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    s.tweens.add({ targets: this.hat, angle: { from: 3, to: -3 }, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 250 });
    // Blink every few seconds.
    const blink = () => {
      s.time.delayedCall(Phaser.Math.Between(2200, 4800), () => {
        if (!this.container.active) return;
        if (!this.busy) {
          this.eyes.setTexture(KEYS.eyesClosed);
          s.time.delayedCall(130, () => !this.busy && this.eyes.setTexture(KEYS.eyesOpen));
        }
        blink();
      });
    };
    blink();
    // Now and then, a little wave.
    s.time.addEvent({ delay: 14000, loop: true, callback: () => !this.talking && this.wave() });
  }

  private setTalking(on: boolean): void {
    if (!this.container.active) return;
    this.talking = on;
    this.talkTimer?.remove();
    this.talkTimer = undefined;
    if (!on) {
      if (!this.busy) this.mouth.setTexture(KEYS.smile);
      return;
    }
    let open = false;
    const flap = () => {
      open = !open;
      this.mouth.setTexture(open ? KEYS.open : KEYS.smile);
      this.talkTimer = this.scene.time.delayedCall(Phaser.Math.Between(90, 170), flap);
    };
    flap();
  }

  destroy(): void {
    this.unsubscribe();
    this.talkTimer?.remove();
  }
}
