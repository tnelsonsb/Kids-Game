import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { TUG_OF_WAR } from './recipe';
import { TUG_OF_WAR_VOICE } from './voice';

/** Tug of War: the Whoosh Squad engine playing Tug's easygoing game. */
class TugOfWarScene extends HeroScene {
  constructor() {
    super(TUG_OF_WAR);
  }
}

registerActivity({
  id: 'tug-of-war',
  world: 'tug',
  title: 'Tug of War',
  icon: 'ui.tile-tug-of-war',
  color: 0x8f6cc8,
  scenes: [TugOfWarScene],
  art: ['rope'],
  // (Borrowed from the rest of the squad.)
  pictures: ['strong.tug', 'farm.bg-farm', 'squad.friend-zip', 'squad.friend-scoot', 'squad.friend-kite', 'gang.mole-body', 'gang.mole-arm', 'gang.mole-head-1', 'gang.mole-head-2', 'gang.mole-head-3', 'gang.mole-laugh-1', 'gang.mole-laugh-2', 'gang.mole-laugh-3'],
  models: ['rope', 'farm#bg-farm$', 'gang#mole-.+$', 'squad#friend-(zip|scoot|kite)$'],
  entryScene: TUG_OF_WAR.sceneKey,
  voiceLines: TUG_OF_WAR_VOICE,
  view3d: 'on',
  hero: 'tug',
  nameVoice: 'rope.name',
  stickers: TUG_OF_WAR.stickers,
});
