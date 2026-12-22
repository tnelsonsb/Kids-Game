import { registerActivity } from '../../app/registry';
import { StudioScene } from '../../core/studio/StudioScene';
import { MAGIC } from './recipe';
import { MAGIC_VOICE } from './voice';

/** Magic drawings: the studio engine, where the drawing comes alive. */
class MagicScene extends StudioScene {
  constructor() {
    super(MAGIC);
  }
}

registerActivity({
  id: 'magic',
  world: 'studio',
  title: 'Magic drawings',
  icon: 'ui.tile-magic',
  color: 0x6b5bd6,
  scenes: [MagicScene],
  art: ['studio', 'magic'],
  view3d: 'test',
  entryScene: MAGIC.sceneKey,
  voiceLines: MAGIC_VOICE,
  nameVoice: 'magic.name',
  stickers: MAGIC.stickers,
});
