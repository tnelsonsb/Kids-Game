import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { BUBBLE_POP } from './recipe';
import { BUBBLE_POP_VOICE } from './voice';

/** Bubble Pop: the Whoosh Squad engine playing Scoot's easygoing game. */
class BubblePopScene extends HeroScene {
  constructor() {
    super(BUBBLE_POP);
  }
}

registerActivity({
  id: 'bubble-pop',
  world: 'scoot',
  title: 'Bubble Pop',
  icon: 'ui.tile-bubble-pop',
  color: 0xf0407f,
  scenes: [BubblePopScene],
  art: ['bubblepop'],
  // (Borrowed: Scoot's street, and what she meets there.)
  pictures: ['gang.bg-street', 'gang.tree', 'gang.lamp', 'gang.scoot', 'gang.shop-1', 'gang.shop-2', 'gang.shop-3', 'gang.bubble', 'gang.ball', 'gang.sock', 'sky.duck', 'sky.button', 'swing.teddy', 'delivery.frog'],
  models: ['gang#(bg-street|tree|lamp|shop-.|bubble|ball|sock)$', 'sky#(duck|button)$', 'swing#teddy$', 'delivery#frog$'],
  entryScene: BUBBLE_POP.sceneKey,
  voiceLines: BUBBLE_POP_VOICE,
  view3d: 'on',
  hero: 'scoot',
  nameVoice: 'bubblepop.name',
  stickers: BUBBLE_POP.stickers,
});
