import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { MOVING_DAY } from './recipe';
import { MOVING_DAY_VOICE } from './voice';

/** Moving Day: the Whoosh Squad engine playing Tug's packing game. */
class MovingDayScene extends HeroScene {
  constructor() {
    super(MOVING_DAY);
  }
}

registerActivity({
  id: 'moving-day',
  world: 'tug',
  title: 'Moving Day',
  icon: 'ui.tile-moving-day',
  color: 0x8f6cc8,
  scenes: [MovingDayScene],
  art: ['moving'],
  // (Borrowed from the rest of the squad.)
  pictures: ['strong.tug', 'gang.bg-street'],
  models: ['moving', 'gang#bg-street$'],
  entryScene: MOVING_DAY.sceneKey,
  voiceLines: MOVING_DAY_VOICE,
  view3d: 'on',
  hero: 'tug',
  nameVoice: 'moving.name',
  stickers: MOVING_DAY.stickers,
});
