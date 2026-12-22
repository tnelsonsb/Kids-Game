import { registerActivity } from '../../app/registry';
import { CookingScene } from '../../core/cooking/CookingScene';
import { RAINBOW_PIZZA } from './recipe';
import { RAINBOW_VOICE } from './voice';

/** The rainbow sparkle pizza: the shared CookingScene playing the rainbow recipe. */
class RainbowPizzaScene extends CookingScene {
  constructor() {
    super(RAINBOW_PIZZA);
  }
}

registerActivity({
  id: 'rainbow-pizza',
  world: 'kitchen',
  title: 'Rainbow Sparkle Pizza',
  icon: 'ui.tile-rainbow-pizza',
  color: 0xb98cff,
  scenes: [RainbowPizzaScene],
  art: ['rainbow', 'pizza'],
  view3d: 'test',
  models: ['rainbow', 'cook', 'chef', 'chars'],
  entryScene: RAINBOW_PIZZA.sceneKey,
  voiceLines: RAINBOW_VOICE,
  nameVoice: 'rainbow.name',
  stickers: RAINBOW_PIZZA.stickers,
});
