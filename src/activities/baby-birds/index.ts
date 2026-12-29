import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { BABY_BIRDS } from './recipe';
import { BABY_BIRDS_VOICE } from './voice';

/** Baby Birds: the Whoosh Squad engine playing Kite's easygoing game. */
class BabyBirdsScene extends HeroScene {
  constructor() {
    super(BABY_BIRDS);
  }
}

registerActivity({
  id: 'baby-birds',
  world: 'kite',
  title: 'Baby Birds',
  icon: 'ui.tile-baby-birds',
  color: 0xffcb2e,
  scenes: [BabyBirdsScene],
  art: ['birds'],
  // (Borrowed from Kite's other games.)
  pictures: ['sky.kite', 'sky.bg-sky', 'sky.cloud-2', 'sky.cloud-3', 'sky.hill', 'starry.bg-night'],
  models: ['birds', 'sky#(bg-sky|cloud-2|cloud-3|hill)$', 'starry#bg-night$'],
  entryScene: BABY_BIRDS.sceneKey,
  voiceLines: BABY_BIRDS_VOICE,
  view3d: 'on',
  hero: 'kite',
  nameVoice: 'birds.name',
  stickers: BABY_BIRDS.stickers,
});
