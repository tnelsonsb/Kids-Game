import { registerActivity } from '../../app/registry';
import { FarmScene } from '../../core/farm/FarmScene';
import { TRACTOR_DAY } from './recipe';
import { TRACTOR_VOICE } from './voice';

/** Tractor day: the farm engine playing the tractor game (plow, sow, bale, load, deliver). */
class TractorScene extends FarmScene {
  constructor() {
    super(TRACTOR_DAY);
  }
}

registerActivity({
  id: 'tractor',
  world: 'farm',
  title: 'Tractor day',
  icon: 'ui.tile-tractor',
  color: 0xff5a4f,
  scenes: [TractorScene],
  art: ['farm', 'tractor'],
  entryScene: TRACTOR_DAY.sceneKey,
  voiceLines: TRACTOR_VOICE,
  view3d: 'test',
  nameVoice: 'tractor.name',
  stickers: TRACTOR_DAY.stickers,
});
