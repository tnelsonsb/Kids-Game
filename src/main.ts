/**
 * STARTUP. Runs once when the app opens:
 *  1. lock the page down for little fingers
 *  2. create the services (storage, audio, speech, haptics, settings)
 *  3. load saved settings + progress
 *  4. register activities and start the game engine
 *  5. register the service worker (offline support)
 */
import Phaser from 'phaser';
import { registerSW } from 'virtual:pwa-register';
import pkg from '../package.json';
import './worlds';
import './activities';
import { Bear3DScene } from './app/Bear3DScene';
import { BootScene } from './app/BootScene';
import { GalleryScene } from './app/GalleryScene';
import { LabScene } from './app/LabScene';
import { HomeScene } from './app/HomeScene';
import { HubScene } from './app/HubScene';
import { LoadingScene } from './app/LoadingScene';
import { StickerBookScene } from './app/StickerBookScene';
import { pictureMemory } from './app/artLoader';
import { app } from './app/context';
import { allActivities } from './app/registry';
import { DESIGN, RENDER_SCALE } from './core/layout';
import { MENUS, pictureBytes3D, plays3D } from './core/three/mode';
import { BreakScene } from './core/parental/BreakScene';
import { ParentLayer } from './core/parental/ParentLayer';
import { PlayTimer } from './core/parental/PlayTimer';
import { SaveData } from './core/save/SaveData';
import { VoicePlayer } from './core/voice/VoicePlayer';
import { COMMON_VOICE_LINES, VOICE_FILES } from './manifests/voice';
import { keepSaving } from './offline/keepSaving';
import { installDebugOverlay } from './platform/debugOverlay';
import { installFirstTapUnlock } from './platform/firstTapUnlock';
import { startSoundAtLaunch } from './platform/launchSound';
import { installPageGuards } from './platform/pageGuards';
import { readSafeArea } from './platform/safeArea';
import { installStuckTouchGuard, installTouchFilter } from './platform/touchFilter';
import { createServices } from './services';

const status = { offline: 'checking…' };

async function start(): Promise<void> {
  installPageGuards();
  installTouchFilter();

  const services = createServices();
  const save = new SaveData(services.storage);
  const voice = new VoicePlayer(services.audio, services.speech, services.settings, VOICE_FILES);
  const playTimer = new PlayTimer(services.storage, services.settings);
  Object.assign(app, services, { voice, save, playTimer, status, safeArea: readSafeArea(), version: pkg.version });

  const settings = await services.settings.load();
  services.audio.setMusicVolume(settings.musicVolume);
  services.audio.setSfxVolume(settings.sfxVolume);
  services.speech.setPreferredVoice(settings.voiceName);
  services.settings.onChange((s) => {
    services.speech.setPreferredVoice(s.voiceName);
    services.audio.setMusicVolume(s.musicVolume);
    services.audio.setSfxVolume(s.sfxVolume);
    if (!s.voiceEnabled) voice.stop();
  });
  await save.load();
  await playTimer.load();
  // Ask the browser to keep our saved data even when storage gets tight.
  void navigator.storage?.persist?.().catch(() => undefined);

  installFirstTapUnlock(() => {
    services.audio.unlock();
    services.speech.unlock();
  });
  // (iPad app only; on the website the first tap above starts the sound.)
  startSoundAtLaunch(services.audio);

  // The developer's test kitchen exists only on the dev server, never in the real game.
  if (import.meta.env.DEV) await import('./activities/test-kitchen');

  voice.register(COMMON_VOICE_LINES);
  const activityScenes: Array<new () => Phaser.Scene> = [];
  for (const a of allActivities()) {
    if (a.voiceLines) voice.register(a.voiceLines);
    activityScenes.push(...a.scenes);
  }

  // Only when a game can be played in 3D: see-through, so the 3D layer behind it shows.
  const any3D = plays3D(MENUS) || allActivities().some((a) => plays3D(a.view3d));

  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent: 'game',
    backgroundColor: '#ffd9a8',
    transparent: any3D,
    width: DESIGN.width * RENDER_SCALE,
    height: DESIGN.height * RENDER_SCALE,
    scale: {
      // EXPAND: always shows the whole 4:3 stage; wider screens see extra background.
      mode: Phaser.Scale.EXPAND,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: {
      // Only ONE finger is tracked. A second finger or a palm is ignored.
      activePointers: 1,
    },
    // We use our own AudioService instead of Phaser's sound system.
    audio: { noAudio: true },
    // (antialiasGL smooths the edges of drawn shapes. With a 3D layer behind, this canvas has
    // almost none, and leaving it out saves the iPad a lot of work.)
    render: { antialias: true, antialiasGL: !any3D, powerPreference: 'high-performance' },
    fps: { target: 60 },
    banner: false,
    // ParentLayer is last so it is always drawn on top of everything.
    scene: [BootScene, HomeScene, HubScene, LoadingScene, StickerBookScene, ...activityScenes, BreakScene, GalleryScene, LabScene, Bear3DScene, ParentLayer],
  });

  installStuckTouchGuard(game);
  const mb = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;
  const memory = () => {
    const pictures = pictureMemory(game.textures);
    const clips = app.audio.clipMemory();
    return {
      pictures: `${mb(pictures.bytes)} (${pictures.count})`,
      '3d pictures': mb(pictureBytes3D()),
      'voice clips': `${mb(clips.bytes)} (${clips.count})`,
    };
  };
  installDebugOverlay(game, () => ({
    ...memory(),
    version: app.version,
    scale: String(RENDER_SCALE),
    size: `${game.scale.width}x${game.scale.height}`,
    audio: app.audio.unlocked ? 'on' : 'locked (tap)',
    voice: app.speech.describe(),
    offline: status.offline,
  }), app);

  if (import.meta.env.MODE === 'app') {
    // The App Store app: every file is inside the app already, so it's always offline-ready.
    status.offline = 'ready ✓ (app)';
  } else if (import.meta.env.PROD) {
    registerSW({
      immediate: true,
      onOfflineReady: () => (status.offline = 'ready ✓'),
      onRegisteredSW: (address, reg) => {
        if (reg?.active) status.offline = 'ready ✓';
        if (reg) keepSaving(address, reg, () => (status.offline = 'ready ✓'));
      },
      // A newer version was downloaded. It switches over the next time the app is
      // fully closed and reopened, never in the middle of play.
      onNeedRefresh: () => (status.offline = 'update waiting (reopen app)'),
      onRegisterError: () => (status.offline = 'not available here (needs https)'),
    });
  } else {
    status.offline = 'off in dev mode';
  }
}

void start();
