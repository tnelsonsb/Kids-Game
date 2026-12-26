import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { SUPER_STRONG } from './recipe';
import { SUPER_STRONG_VOICE } from './voice';

/** Super strong: the Whoosh Squad engine playing Tug's game. */
class SuperStrongScene extends HeroScene {
  constructor() {
    super(SUPER_STRONG);
  }
}

registerActivity({
  id: 'super-strong',
  world: 'hero',
  title: 'Super Strong',
  icon: 'ui.tile-super-strong',
  color: 0x8f6cc8,
  scenes: [SuperStrongScene],
  art: ['squad', 'strong'],
  // (Borrowed: Scoot's street and puddle, Kite's button and a duckling.)
  pictures: ['gang.bg-street', 'gang.puddle', 'sky.duck', 'sky.button'],
  models: ['squad', 'strong', 'gang#(bg-street|puddle)$', 'sky#(duck|button)$'],
  entryScene: SUPER_STRONG.sceneKey,
  voiceLines: SUPER_STRONG_VOICE,
  view3d: 'on',
  hero: 'tug',
  nameVoice: 'strong.name',
  stickers: SUPER_STRONG.stickers,
});
