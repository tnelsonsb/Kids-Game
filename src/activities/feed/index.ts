import { registerActivity } from '../../app/registry';
import { FarmScene } from '../../core/farm/FarmScene';
import { FEED } from './recipe';
import { FEED_VOICE } from './voice';

/** Feed the animals: the farm engine playing the feeding game. */
class FeedScene extends FarmScene {
  constructor() {
    super(FEED);
  }
}

registerActivity({
  id: 'feed',
  world: 'farm',
  title: 'Feed the animals',
  icon: 'ui.tile-feed',
  color: 0xffc93d,
  scenes: [FeedScene],
  art: ['farm', 'feed'],
  entryScene: FEED.sceneKey,
  voiceLines: FEED_VOICE,
  view3d: 'test',
  nameVoice: 'feed.name',
  stickers: FEED.stickers,
});
