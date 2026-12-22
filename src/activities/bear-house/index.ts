import { registerActivity } from '../../app/registry';
import { ConstructionScene } from '../../core/construction/ConstructionScene';
import { BEAR_HOUSE } from './recipe';
import { BEAR_HOUSE_VOICE } from './voice';

/** Build Bear a house: the construction engine playing the house job. */
class BearHouseScene extends ConstructionScene {
  constructor() {
    super(BEAR_HOUSE);
  }
}

registerActivity({
  id: 'bear-house',
  world: 'construction',
  title: "Bear's House",
  icon: 'ui.tile-bear-house',
  color: 0xffc93d,
  scenes: [BearHouseScene],
  view3d: 'test',
  art: ['construction'],
  entryScene: BEAR_HOUSE.sceneKey,
  voiceLines: BEAR_HOUSE_VOICE,
  nameVoice: 'house.name',
  stickers: BEAR_HOUSE.stickers,
});
