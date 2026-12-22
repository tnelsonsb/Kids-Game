import { registerActivity } from '../../app/registry';
import { WinterScene } from '../../core/winter/WinterScene';
import { LIGHTS } from './recipe';
import { LIGHTS_VOICE } from './voice';

/** Lights on the houses: the winter engine playing houses, big tree, light show. */
class LightsScene extends WinterScene {
  constructor() {
    super(LIGHTS);
  }
}

registerActivity({
  id: 'lights',
  world: 'winter',
  title: 'Twinkly lights',
  icon: 'ui.tile-lights',
  color: 0x5b6aa8,
  scenes: [LightsScene],
  art: ['winter', 'lights'],
  view3d: 'test',
  entryScene: LIGHTS.sceneKey,
  voiceLines: LIGHTS_VOICE,
  nameVoice: 'lights.name',
  stickers: LIGHTS.stickers,
});
