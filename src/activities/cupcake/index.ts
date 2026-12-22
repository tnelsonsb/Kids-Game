import { registerActivity } from '../../app/registry';
import { BakeryScene } from '../../core/bakery/BakeryScene';
import { CUPCAKE } from './recipe';
import { CUPCAKE_VOICE } from './voice';

/** Cupcakes: the bakery engine (several in a pan) playing the cupcake recipe. */
class CupcakeScene extends BakeryScene {
  constructor() {
    super(CUPCAKE);
  }
}

registerActivity({
  id: 'cupcake',
  world: 'kitchen',
  title: 'Cupcakes',
  icon: 'ui.tile-cupcake',
  color: 0x8fe0b8,
  scenes: [CupcakeScene],
  art: ['cupcake', 'baking', 'pizza'],
  view3d: 'test',
  models: ['cupcake', 'baking', 'oven', 'cook', 'chef', 'chars'],
  entryScene: CUPCAKE.sceneKey,
  voiceLines: CUPCAKE_VOICE,
  nameVoice: 'cupcake.name',
  stickers: CUPCAKE.stickers,
});
