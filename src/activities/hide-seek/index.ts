import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { HIDE_SEEK } from './recipe';
import { HIDE_SEEK_VOICE } from './voice';

/** Hide Seek: the Whoosh Squad engine playing Scoot's memory puzzle. */
class HideSeekScene extends HeroScene {
  constructor() {
    super(HIDE_SEEK);
  }
}

registerActivity({
  id: 'hide-seek',
  world: 'scoot',
  title: 'Hide Seek',
  icon: 'ui.tile-hide-seek',
  color: 0xf0407f,
  scenes: [HideSeekScene],
  art: ['hideseek'],
  // (Borrowed: Scoot's street, and what she meets there.)
  pictures: ['gang.bg-street', 'gang.tree', 'gang.lamp', 'gang.scoot', 'gang.shop-1', 'gang.shop-2', 'gang.shop-3', 'gang.mole-body', 'gang.mole-arm', 'gang.mole-head-1', 'gang.mole-head-2', 'gang.mole-head-3', 'gang.mole-laugh-1', 'gang.mole-laugh-2', 'gang.mole-laugh-3', 'eggs.hide-bush'],
  models: ['hideseek', 'gang#(bg-street|tree|lamp|shop-.|mole-.+)$', 'eggs#hide-bush$'],
  entryScene: HIDE_SEEK.sceneKey,
  voiceLines: HIDE_SEEK_VOICE,
  view3d: 'on',
  hero: 'scoot',
  nameVoice: 'hideseek.name',
  stickers: HIDE_SEEK.stickers,
});
