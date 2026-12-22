import { registerActivity } from '../../app/registry';
import { ConstructionScene } from '../../core/construction/ConstructionScene';
import { PLAYGROUND } from './recipe';
import { PLAYGROUND_VOICE } from './voice';

/** Build a playground: the construction engine playing the playground job. */
class PlaygroundScene extends ConstructionScene {
  constructor() {
    super(PLAYGROUND);
  }
}

registerActivity({
  id: 'playground',
  world: 'construction',
  title: 'Playground',
  icon: 'ui.tile-playground',
  color: 0x7ed957,
  scenes: [PlaygroundScene],
  view3d: 'test',
  art: ['construction', 'playground'],
  entryScene: PLAYGROUND.sceneKey,
  voiceLines: PLAYGROUND_VOICE,
  nameVoice: 'park.name',
  stickers: PLAYGROUND.stickers,
});
