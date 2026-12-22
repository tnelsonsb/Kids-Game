import { registerActivity } from '../../app/registry';
import { StudioScene } from '../../core/studio/StudioScene';
import { DOODLE } from './recipe';
import { DOODLE_VOICE } from './voice';

/** Free drawing: the studio engine with crayons, magic brushes and stamps. */
class DoodleScene extends StudioScene {
  constructor() {
    super(DOODLE);
  }
}

registerActivity({
  id: 'doodle',
  world: 'studio',
  title: 'Free drawing',
  icon: 'ui.tile-doodle',
  color: 0xffd84d,
  scenes: [DoodleScene],
  art: ['studio', 'doodle'],
  view3d: 'test',
  entryScene: DOODLE.sceneKey,
  voiceLines: DOODLE_VOICE,
  nameVoice: 'doodle.name',
  stickers: DOODLE.stickers,
});
