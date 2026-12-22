import { registerActivity } from '../../app/registry';
import { CookingScene } from '../../core/cooking/CookingScene';
import { PIZZA } from './recipe';
import { PIZZA_VOICE } from './voice';

/** The pizza game is just the shared CookingScene playing the pizza recipe. */
class PizzaScene extends CookingScene {
  constructor() {
    super(PIZZA);
  }
}

registerActivity({
  id: 'pizza',
  world: 'kitchen',
  title: 'Pizza Kitchen',
  icon: 'ui.tile-pizza',
  color: 0xff6b5a,
  scenes: [PizzaScene],
  art: ['pizza', 'bg', 'stickers'],
  view3d: 'test',
  models: ['bg', 'pizza', 'oven', 'cook', 'chef', 'chars'],
  entryScene: PIZZA.sceneKey,
  voiceLines: PIZZA_VOICE,
  nameVoice: 'pizza.name',
  stickers: PIZZA.stickers,
});
