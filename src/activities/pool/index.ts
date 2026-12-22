import { registerActivity } from '../../app/registry';
import { ConstructionScene } from '../../core/construction/ConstructionScene';
import { POOL } from './recipe';
import { POOL_VOICE } from './voice';

/** Build a swimming pool: the construction engine playing the pool job. */
class PoolScene extends ConstructionScene {
  constructor() {
    super(POOL);
  }
}

registerActivity({
  id: 'pool',
  world: 'construction',
  title: 'Pool',
  icon: 'ui.tile-pool',
  color: 0x4fbff5,
  scenes: [PoolScene],
  view3d: 'test',
  art: ['construction', 'pool'],
  entryScene: POOL.sceneKey,
  voiceLines: POOL_VOICE,
  nameVoice: 'pool.name',
  stickers: POOL.stickers,
});
