import { registerActivity } from '../../app/registry';
import { CookingScene } from '../../core/cooking/CookingScene';
import { SANDWICH } from './recipe';
import { SANDWICH_VOICE } from './voice';

/** The sandwich: the shared CookingScene playing the sandwich recipe. */
class SandwichScene extends CookingScene {
  constructor() {
    super(SANDWICH);
  }
}

registerActivity({
  id: 'sandwich',
  world: 'kitchen',
  title: 'Sandwich',
  icon: 'ui.tile-sandwich',
  color: 0xb8ecff,
  scenes: [SandwichScene],
  art: ['sandwich'],
  view3d: 'test',
  models: ['sandwich', 'chef', 'chars'],
  entryScene: SANDWICH.sceneKey,
  voiceLines: SANDWICH_VOICE,
  nameVoice: 'sandwich.name',
  stickers: SANDWICH.stickers,
});
