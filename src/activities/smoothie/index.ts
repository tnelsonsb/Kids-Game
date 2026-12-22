import { registerActivity } from '../../app/registry';
import { DrinkScene } from '../../core/drinks/DrinkScene';
import { SMOOTHIE } from './recipe';
import { SMOOTHIE_VOICE } from './voice';

/** Smoothies: the drink engine (blender + glass) playing the smoothie recipe. */
class SmoothieScene extends DrinkScene {
  constructor() {
    super(SMOOTHIE);
  }
}

registerActivity({
  id: 'smoothie',
  world: 'kitchen',
  title: 'Smoothies',
  icon: 'ui.tile-smoothie',
  color: 0xffd166,
  scenes: [SmoothieScene],
  art: ['smoothie'],
  view3d: 'test',
  models: ['smoothie', 'chef', 'chars'],
  entryScene: SMOOTHIE.sceneKey,
  voiceLines: SMOOTHIE_VOICE,
  nameVoice: 'smoothie.name',
  stickers: SMOOTHIE.stickers,
});
