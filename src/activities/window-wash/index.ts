import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { WINDOW_WASH } from './recipe';
import { WINDOW_WASH_VOICE } from './voice';

/** Window wash: the Whoosh Squad engine playing Zip's easygoing game. */
class WindowWashScene extends HeroScene {
  constructor() {
    super(WINDOW_WASH);
  }
}

registerActivity({
  id: 'window-wash',
  world: 'zip',
  title: 'Window Wash',
  icon: 'ui.tile-window-wash',
  color: 0x25a7a5,
  scenes: [WindowWashScene],
  art: ['wash'],
  // (Borrowed: the kitten, a mole and his bubbles.)
  pictures: ['swing.zip', 'rescue.kitten', 'squad.friend-tug', 'gang.mole-head-2', 'gang.mole-laugh-2', 'gang.bubble', 'sky.drop'],
  models: ['wash', 'rescue#kitten$', 'gang#(mole-head-2|mole-laugh-2|bubble)$', 'sky#drop$'],
  entryScene: WINDOW_WASH.sceneKey,
  voiceLines: WINDOW_WASH_VOICE,
  view3d: 'on',
  hero: 'zip',
  nameVoice: 'wash.name',
  stickers: WINDOW_WASH.stickers,
});
