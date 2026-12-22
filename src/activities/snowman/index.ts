import { registerActivity } from '../../app/registry';
import { WinterScene } from '../../core/winter/WinterScene';
import { SNOWMAN } from './recipe';
import { SNOWMAN_VOICE } from './voice';

/** Build a snowman: the winter engine playing roll, dress, play. */
class SnowmanScene extends WinterScene {
  constructor() {
    super(SNOWMAN);
  }
}

registerActivity({
  id: 'snowman',
  world: 'winter',
  title: 'Build a snowman',
  icon: 'ui.tile-snowman',
  color: 0x4fb3ff,
  scenes: [SnowmanScene],
  art: ['winter', 'snowman'],
  view3d: 'test',
  entryScene: SNOWMAN.sceneKey,
  voiceLines: SNOWMAN_VOICE,
  nameVoice: 'snowman.name',
  stickers: SNOWMAN.stickers,
});
