import { registerWorld } from '../app/registry';

/**
 * THE WORLDS on the home screen, in order. Each one opens its own mini-hub with
 * the games (activities) that name it as their `world`.
 *
 * To add a new game mode later (a pet salon, a music room...): add a world here
 * (its tile art goes in art/flat/ui/world-<id>.svg, its words in
 * manifests/voiceLines.ts), then make activities with `world: '<id>'`.
 */

registerWorld({
  id: 'kitchen',
  title: 'Kitchen',
  tile: 'ui.world-kitchen',
  color: 0xff8a6b,
  nameVoice: 'world.kitchen',
  hello: 'hub.hello',
  pick: 'hub.pick',
  backdrop: 'bg.kitchen',
  music: 'title',
  companion: 'chef',
  art: [],
});

registerWorld({
  id: 'garage',
  title: 'Garage',
  tile: 'ui.world-garage',
  color: 0x6cc4ff,
  nameVoice: 'world.garage',
  hello: 'garage.hello',
  pick: 'garage.pick',
  backdrop: 'garage.bg-room',
  music: 'garage',
  companion: 'none',
  art: ['garage'],
  // The four vehicles arrive in milestones 7 and 8; until then their tiles say "soon".
  comingSoon: ['ui.tile-fire-truck', 'ui.tile-monster-truck', 'ui.tile-race-car', 'ui.tile-police-car'],
  comingSoonVoice: 'garage.soon',
});
