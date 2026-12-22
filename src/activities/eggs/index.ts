import { registerActivity } from '../../app/registry';
import { FarmScene } from '../../core/farm/FarmScene';
import { EGGS } from './recipe';
import { EGGS_VOICE } from './voice';

/** Egg hunt: the farm engine playing the egg game (two hunts, then the eggs hatch). */
class EggsScene extends FarmScene {
  constructor() {
    super(EGGS);
  }
}

registerActivity({
  id: 'eggs',
  world: 'farm',
  title: 'Egg hunt',
  icon: 'ui.tile-eggs',
  color: 0xb48cff,
  scenes: [EggsScene],
  art: ['farm', 'eggs'],
  entryScene: EGGS.sceneKey,
  voiceLines: EGGS_VOICE,
  view3d: 'test',
  nameVoice: 'eggs.name',
  stickers: EGGS.stickers,
});
