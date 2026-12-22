import { registerActivity } from '../../app/registry';
import { CookingScene } from '../../core/cooking/CookingScene';
import { PANCAKE } from './recipe';
import { PANCAKE_VOICE } from './voice';

/** Pancakes: the shared CookingScene playing the pancake recipe. */
class PancakeScene extends CookingScene {
  constructor() {
    super(PANCAKE);
  }
}

registerActivity({
  id: 'pancake',
  world: 'kitchen',
  title: 'Pancakes',
  icon: 'ui.tile-pancake',
  color: 0xffd27a,
  scenes: [PancakeScene],
  art: ['pancake', 'baking'],
  view3d: 'test',
  models: ['pancake', 'baking', 'chef', 'chars'],
  entryScene: PANCAKE.sceneKey,
  voiceLines: PANCAKE_VOICE,
  nameVoice: 'pancake.name',
  stickers: PANCAKE.stickers,
});
