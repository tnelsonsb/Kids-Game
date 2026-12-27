import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { STACK_SMASH } from './recipe';
import { STACK_SMASH_VOICE } from './voice';

/** Stack and Smash: the Whoosh Squad engine playing Tug's towers. */
class StackSmashScene extends HeroScene {
  constructor() {
    super(STACK_SMASH);
  }
}

registerActivity({
  id: 'stack-smash',
  world: 'tug',
  title: 'Stack and Smash',
  icon: 'ui.tile-stack-smash',
  color: 0x8f6cc8,
  scenes: [StackSmashScene],
  art: ['stack'],
  // (Borrowed from the rest of the squad.)
  pictures: ['strong.tug', 'gang.bg-street', 'gang.mole-body', 'gang.mole-arm', 'gang.mole-head-2', 'gang.mole-laugh-2'],
  models: ['stack', 'gang#(bg-street|mole-body|mole-arm|mole-head-2|mole-laugh-2)$'],
  entryScene: STACK_SMASH.sceneKey,
  voiceLines: STACK_SMASH_VOICE,
  view3d: 'on',
  hero: 'tug',
  nameVoice: 'stack.name',
  stickers: STACK_SMASH.stickers,
});
