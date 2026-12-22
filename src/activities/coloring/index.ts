import { registerActivity } from '../../app/registry';
import { StudioScene } from '../../core/studio/StudioScene';
import { COLORING } from './recipe';
import { COLORING_VOICE } from './voice';

/** Coloring pages: the studio engine with outlined pictures to fill in. */
class ColoringScene extends StudioScene {
  constructor() {
    super(COLORING);
  }
}

registerActivity({
  id: 'coloring',
  world: 'studio',
  title: 'Coloring pages',
  icon: 'ui.tile-coloring',
  color: 0x6cc4ff,
  scenes: [ColoringScene],
  art: ['studio', 'coloring'],
  view3d: 'test',
  entryScene: COLORING.sceneKey,
  voiceLines: COLORING_VOICE,
  nameVoice: 'coloring.name',
  stickers: COLORING.stickers,
});
