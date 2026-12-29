import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { SPECIAL_DELIVERY } from './recipe';
import { SPECIAL_DELIVERY_VOICE } from './voice';

/** Special delivery: the Whoosh Squad engine playing Zip's clue puzzle. */
class SpecialDeliveryScene extends HeroScene {
  constructor() {
    super(SPECIAL_DELIVERY);
  }
}

registerActivity({
  id: 'special-delivery',
  world: 'zip',
  title: 'Special Delivery',
  icon: 'ui.tile-special-delivery',
  color: 0x25a7a5,
  scenes: [SpecialDeliveryScene],
  art: ['delivery'],
  // (Borrowed: Zip's town, and friends from the other games.)
  pictures: ['swing.bg-day', 'swing.far', 'swing.house-2', 'swing.teddy', 'swing.star', 'swing.zip', 'rescue.kitten', 'sky.duck', 'squad.friend-scoot', 'squad.friend-kite', 'squad.friend-tug'],
  models: ['delivery', 'swing#(bg-day|far|house-2|teddy|star)$', 'rescue#kitten$', 'sky#duck$'],
  entryScene: SPECIAL_DELIVERY.sceneKey,
  voiceLines: SPECIAL_DELIVERY_VOICE,
  view3d: 'on',
  hero: 'zip',
  nameVoice: 'delivery.name',
  stickers: SPECIAL_DELIVERY.stickers,
});
