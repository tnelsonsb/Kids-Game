import { registerActivity } from '../../app/registry';
import { WinterScene } from '../../core/winter/WinterScene';
import { SLEDDING } from './recipe';
import { SLEDDING_VOICE } from './voice';

/** Sledding: the winter engine, where the hill the child draws is the one Bear slides down. */
class SleddingScene extends WinterScene {
  constructor() {
    super(SLEDDING);
  }
}

registerActivity({
  id: 'sledding',
  world: 'winter',
  title: 'Sledding',
  icon: 'ui.tile-sledding',
  color: 0xff9a3d,
  scenes: [SleddingScene],
  art: ['winter', 'sledding'],
  view3d: 'test',
  entryScene: SLEDDING.sceneKey,
  voiceLines: SLEDDING_VOICE,
  nameVoice: 'sledding.name',
  stickers: SLEDDING.stickers,
});
