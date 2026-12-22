import { registerActivity } from '../../app/registry';
import { WinterScene } from '../../core/winter/WinterScene';
import { TREE } from './recipe';
import { TREE_VOICE } from './voice';

/** Bear's Christmas tree: the winter engine playing pick, saw, take home, stand, lights, ornaments, star. */
class TreeScene extends WinterScene {
  constructor() {
    super(TREE);
  }
}

registerActivity({
  id: 'tree',
  world: 'winter',
  title: "Bear's Christmas tree",
  icon: 'ui.tile-tree',
  color: 0x2f8a3e,
  scenes: [TreeScene],
  art: ['winter', 'tree'],
  view3d: 'test',
  entryScene: TREE.sceneKey,
  voiceLines: TREE_VOICE,
  nameVoice: 'tree.name',
  stickers: TREE.stickers,
});
