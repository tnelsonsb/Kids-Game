import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { SKATE_PARK } from './recipe';
import { SKATE_PARK_VOICE } from './voice';

/** Skate Park: the Whoosh Squad engine playing Scoot's missing-piece puzzle. */
class SkateParkScene extends HeroScene {
  constructor() {
    super(SKATE_PARK);
  }
}

registerActivity({
  id: 'skate-park',
  world: 'scoot',
  title: 'Skate Park',
  icon: 'ui.tile-skate-park',
  color: 0xf0407f,
  scenes: [SkateParkScene],
  art: ['skatepark'],
  // (Borrowed: Scoot's street, and what she meets there.)
  pictures: ['gang.bg-street', 'gang.tree', 'gang.lamp', 'gang.scoot'],
  models: ['skatepark', 'gang#(bg-street|tree|lamp)$'],
  entryScene: SKATE_PARK.sceneKey,
  voiceLines: SKATE_PARK_VOICE,
  view3d: 'on',
  hero: 'scoot',
  nameVoice: 'skatepark.name',
  stickers: SKATE_PARK.stickers,
});
