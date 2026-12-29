import type { ResolvedAudioManifest } from '../../manifests/audio';
import type { AudioService, PlaySfxOptions } from './AudioService';
import { SONGS, SongPlayer } from './synth/music';
import { SFX_RECIPES } from './synth/sfx';
import { makeNoiseBuffer, type SynthContext } from './synth/tools';

interface CurrentMusic {
  id: string;
  gain: GainNode;
  player?: SongPlayer;
  source?: AudioBufferSourceNode;
}

/** Music sits well under effects and voice. */
const MUSIC_LEVEL = 0.55;
const DUCK_LEVEL = 0.3;
/**
 * How many voice clips stay in memory, ready to play again at once. An unpacked clip takes about
 * half a MB, so keeping every line ever said would slowly fill an older iPad. A dropped one is
 * simply read from the device again the next time it's said.
 */
const KEEP_CLIPS = 20;
/** App only: away for longer than this, and the sound is set up fresh on return. */
const LONG_AWAY_MS = 20000;

/**
 * How the iPad treats our sound: "ambient" stays quiet when the iPad is muted,
 * "playback" plays anyway (like a video does).
 */
type SessionType = 'ambient' | 'playback';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Web Audio version of AudioService. Sound flows through three volume
 * "buses" (music, effects, voice) into the speakers, so each can be turned
 * up or down separately from the parent settings.
 */
export class WebAudioService implements AudioService {
  private ctx?: AudioContext;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private voiceBus!: GainNode;
  private noise!: AudioBuffer;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  /** The voice clips said last, the newest at the end (KEEP_CLIPS). `buffer` = it's there. */
  private clips = new Map<string, { loading: Promise<AudioBuffer | null>; buffer?: AudioBuffer }>();
  private music?: CurrentMusic;
  private wantedMusic?: string;
  private clip?: { url: string; source: AudioBufferSourceNode; done: () => void };
  /** Counts up with every clip that is asked for or stopped. */
  private clipRun = 0;
  private musicVolume = 0.5;
  private sfxVolume = 0.9;
  private ducked = false;
  private session: SessionType = 'playback';
  /** True in the iPad app, where sound may start without a tap. */
  private tapFree = false;
  /** App only: the last wake-up didn't bring the sound back, so the next tap tries again. */
  private stuck = false;
  private wakeRun = 0;
  private waking = false;
  private hiddenAt = 0;

  constructor(private manifest: ResolvedAudioManifest) {
    // When the app comes back from the background, wake the audio back up.
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.hiddenAt = Date.now();
        this.wakeRun++; // stop any wake-up that is still going
        this.waking = false;
        void this.ctx.suspend();
      } else if (this.tapFree) this.comeBack();
      else void this.ctx.resume();
    });
  }

  get unlocked(): boolean {
    return this.ctx?.state === 'running';
  }

  startWithoutTap(): void {
    if (this.ctx) return;
    this.tapFree = true;
    // Until the first tap a muted iPad stays quiet (set before any sound exists).
    this.setSession('ambient');
    this.createGraph();
    void this.wakeUp();
  }

  async whenRunning(timeoutMs: number): Promise<boolean> {
    if (this.tapFree) {
      for (let waited = 0; waited < timeoutMs && !this.unlocked; waited += 50) await wait(50);
    }
    return this.unlocked;
  }

  unlock(): void {
    // The child touched the screen: from now on, sound plays on a muted iPad too.
    if (this.session !== 'playback') this.setSession('playback');
    // App only: the sound was lost. (Never while a wake-up is busy: a child who keeps tapping
    // would start it over and over, and it would never get to its last, strongest try.)
    if (this.tapFree && !this.waking && (this.stuck || !this.unlocked)) void this.wakeUp();
    if (!this.ctx) {
      this.createGraph();
    }
    const ctx = this.ctx!;
    if (ctx.state !== 'running') void ctx.resume();
    // Playing one silent sample during a tap fully unlocks older iOS versions.
    const silent = ctx.createBufferSource();
    silent.buffer = ctx.createBuffer(1, 1, 22050);
    silent.connect(ctx.destination);
    silent.start(0);
  }

  playSfx(id: string, options: PlaySfxOptions = {}): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const entry = this.manifest.sfx[id];
    if (!entry) {
      console.warn(`[audio] unknown sfx "${id}"`);
      return;
    }
    const pitch = options.pitch ?? 1;
    const volume = (entry.volume ?? 1) * (options.volume ?? 1);
    const out = this.ctx.createGain();
    out.gain.value = volume;
    out.connect(this.sfxBus);

    if (entry.file) {
      const ctx = this.ctx;
      void this.loadBuffer(entry.file).then((buf) => {
        if (!buf || this.ctx !== ctx) return; // (the sound was set up again meanwhile)
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = pitch;
        src.connect(out);
        src.start();
      });
      return;
    }
    const recipe = entry.synth ? SFX_RECIPES[entry.synth] : undefined;
    recipe?.(this.synth(out), this.ctx.currentTime + 0.005, pitch);
  }

  playMusic(id: string): void {
    this.wantedMusic = id;
    if (!this.ctx) return; // will start on unlock
    if (this.music?.id === id) return;
    this.fadeOutMusic();

    const entry = this.manifest.music[id];
    if (!entry) {
      console.warn(`[audio] unknown music "${id}"`);
      return;
    }
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(entry.volume ?? 1, ctx.currentTime + 0.8);
    gain.connect(this.musicBus);
    const current: CurrentMusic = { id, gain };
    this.music = current;

    if (entry.file) {
      void this.loadBuffer(entry.file).then((buf) => {
        if (!buf || this.music !== current) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start();
        current.source = src;
      });
    } else if (entry.synth && SONGS[entry.synth]) {
      current.player = new SongPlayer(this.synth(gain), SONGS[entry.synth]);
      current.player.start();
    }
  }

  stopMusic(): void {
    this.wantedMusic = undefined;
    this.fadeOutMusic();
  }

  duckMusic(ducked: boolean): void {
    this.ducked = ducked;
    this.applyVolumes();
  }

  async playClip(url: string): Promise<void> {
    if (!this.ctx) return;
    this.stopClip();
    const run = this.clipRun;
    const buf = await this.loadClip(url);
    // (Stopped, or another line was asked for, while this one was still loading? Then stay quiet.)
    if (!buf || !this.ctx || run !== this.clipRun) return;
    return new Promise((resolve) => {
      const src = this.ctx!.createBufferSource();
      src.buffer = buf;
      src.connect(this.voiceBus);
      const done = () => {
        if (this.clip?.source === src) this.clip = undefined;
        resolve();
      };
      src.onended = done;
      this.clip = { url, source: src, done };
      src.start();
    });
  }

  stopClip(): void {
    this.clipRun++;
    if (!this.clip) return;
    const { source, done } = this.clip;
    this.clip = undefined;
    try {
      source.stop();
    } catch {
      /* already stopped */
    }
    done();
  }

  clipMemory(): { count: number; bytes: number } {
    let bytes = 0;
    for (const { buffer } of this.clips.values()) if (buffer) bytes += buffer.length * buffer.numberOfChannels * 4;
    return { count: this.clips.size, bytes };
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = volume;
    this.applyVolumes();
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = volume;
    this.applyVolumes();
  }

  // ---------------------------------------------------------------------------

  private setSession(type: SessionType): void {
    this.session = type;
    // Safari 16.4+
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (!session) return;
    try {
      session.type = type;
    } catch {
      /* ignore */
    }
  }

  /**
   * App only: the app is on screen again. iPads have a bug where the sound says it is running
   * but nothing is heard. After a longer time away we don't trust it and set it up fresh
   * (the music simply starts again); after a short one, wakeUp checks it.
   */
  private comeBack(): void {
    if (Date.now() - this.hiddenAt > LONG_AWAY_MS) this.rebuild();
    void this.wakeUp();
  }

  /** App only: get the sound going, trying a bit harder each time. */
  private async wakeUp(): Promise<void> {
    const run = ++this.wakeRun;
    this.stuck = false;
    this.waking = true;
    for (const attempt of ['resume', 'restart', 'rebuild'] as const) {
      if (attempt === 'restart') void this.ctx!.suspend().catch(() => undefined);
      if (attempt === 'rebuild') this.rebuild();
      // (Not waited for: on a stuck iPad this can stay unanswered forever.)
      void this.ctx!.resume().catch(() => undefined);
      const alive = await this.clockMoves();
      if (run !== this.wakeRun) return; // hidden again, or a newer wake-up took over
      if (alive) {
        this.waking = false;
        return;
      }
    }
    this.waking = false;
    this.stuck = true;
  }

  /**
   * Is the sound really running? Its state can say "running" while it's frozen, so we watch
   * its clock for up to about a second. (Counted in looks, not in time, so a busy moment
   * while pictures load isn't mistaken for broken sound.)
   */
  private async clockMoves(): Promise<boolean> {
    const start = this.ctx!.currentTime;
    for (let look = 0; look < 12; look++) {
      await wait(100);
      if (this.unlocked && this.ctx!.currentTime > start + 0.05) return true;
    }
    return false;
  }

  /** Throws the sound system away and makes a new one; the music starts again by itself. */
  private rebuild(): void {
    const old = this.ctx;
    this.stopClip(); // (so whoever waits for a voice line to end isn't left waiting)
    this.music?.player?.stop();
    this.music = undefined;
    void old?.close().catch(() => undefined);
    this.createGraph();
  }

  private createGraph(): void {
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    this.ctx = ctx;
    // Safari 16.4+: play even when the device's silent switch is on (like a game should).
    // (In the app that starts at the first tap: see startWithoutTap.)
    this.setSession(this.session);
    // A gentle limiter so lots of sounds at once never get harsh.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 6;
    limiter.connect(ctx.destination);

    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.voiceBus = ctx.createGain();
    this.musicBus.connect(limiter);
    this.sfxBus.connect(limiter);
    this.voiceBus.connect(limiter);
    this.noise = makeNoiseBuffer(ctx);
    this.applyVolumes();

    // Preload any dropped-in sound files (they're local and precached).
    for (const e of [...Object.values(this.manifest.sfx), ...Object.values(this.manifest.music)]) {
      if (e.file) void this.loadBuffer(e.file);
    }
    if (this.wantedMusic) {
      const id = this.wantedMusic;
      // Wait one moment for the context to be running.
      // (If another song was asked for in that moment, that one is already playing.)
      setTimeout(() => {
        if (this.wantedMusic === id) this.playMusic(id);
      }, 50);
    }
  }

  private synth(out: AudioNode): SynthContext {
    return { ctx: this.ctx!, out, noise: this.noise };
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Squaring makes the slider feel natural to the ear.
    const music = this.musicVolume ** 2 * MUSIC_LEVEL * (this.ducked ? DUCK_LEVEL : 1);
    this.musicBus.gain.setTargetAtTime(music, t, 0.12);
    this.sfxBus.gain.setTargetAtTime(this.sfxVolume ** 2, t, 0.05);
    this.voiceBus.gain.setTargetAtTime(1, t, 0.05);
  }

  private fadeOutMusic(): void {
    const old = this.music;
    if (!old || !this.ctx) return;
    this.music = undefined;
    const t = this.ctx.currentTime;
    old.gain.gain.cancelScheduledValues(t);
    old.gain.gain.setValueAtTime(Math.max(0.0001, old.gain.gain.value), t);
    old.gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    setTimeout(() => {
      old.player?.stop();
      try {
        old.source?.stop();
      } catch {
        /* ignore */
      }
      old.gain.disconnect();
    }, 700);
  }

  /** A sound effect or a song: stays in memory once it's loaded. */
  private loadBuffer(url: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(url);
    if (!p) this.buffers.set(url, (p = this.fetchBuffer(url)));
    return p;
  }

  /** A voice clip: only the last few stay in memory (KEEP_CLIPS). */
  private loadClip(url: string): Promise<AudioBuffer | null> {
    const clip = this.clips.get(url) ?? { loading: this.fetchBuffer(url) };
    // (Taken out and put back = now the newest.)
    this.clips.delete(url);
    this.clips.set(url, clip);
    void clip.loading.then((buffer) => {
      if (buffer) clip.buffer = buffer;
      else if (this.clips.get(url) === clip) this.clips.delete(url); // (couldn't be read: try again next time)
    });
    for (const old of this.clips.keys()) {
      if (this.clips.size <= KEEP_CLIPS) break;
      if (old !== url && old !== this.clip?.url) this.clips.delete(old); // (never the one being said)
    }
    return clip.loading;
  }

  private fetchBuffer(url: string): Promise<AudioBuffer | null> {
    return fetch(url)
      .then((r) => r.arrayBuffer())
      .then((data) => this.ctx!.decodeAudioData(data))
      .catch((err) => {
        console.warn(`[audio] could not load ${url}`, err);
        return null;
      });
  }
}
