import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { STARRY_NIGHT } from './recipe';
import { STARRY_NIGHT_VOICE } from './voice';

/** Starry Night: the Whoosh Squad engine playing Kite's connect-the-stars. */
class StarryNightScene extends HeroScene {
  constructor() {
    super(STARRY_NIGHT);
  }
}

registerActivity({
  id: 'starry-night',
  world: 'kite',
  title: 'Starry Night',
  icon: 'ui.tile-starry-night',
  color: 0xffcb2e,
  scenes: [StarryNightScene],
  art: ['starry'],
  // (Borrowed from Kite's other games.)
  pictures: ['sky.kite', 'sky.cloud-3'],
  models: ['starry', 'sky#cloud-3$'],
  entryScene: STARRY_NIGHT.sceneKey,
  voiceLines: STARRY_NIGHT_VOICE,
  view3d: 'on',
  hero: 'kite',
  nameVoice: 'starry.name',
  stickers: STARRY_NIGHT.stickers,
});
