import { registerActivity } from '../../app/registry';
import { StudioScene } from '../../core/studio/StudioScene';
import { SCRATCH } from './recipe';
import { SCRATCH_VOICE } from './voice';

/** Scratch pictures: the studio engine, rubbing a cover off hidden pictures. */
class ScratchScene extends StudioScene {
  constructor() {
    super(SCRATCH);
  }
}

registerActivity({
  id: 'scratch',
  world: 'studio',
  title: 'Scratch pictures',
  icon: 'ui.tile-scratch',
  color: 0xff8fc7,
  scenes: [ScratchScene],
  art: ['studio', 'scratch'],
  view3d: 'test',
  entryScene: SCRATCH.sceneKey,
  voiceLines: SCRATCH_VOICE,
  nameVoice: 'scratch.name',
  stickers: SCRATCH.stickers,
});
