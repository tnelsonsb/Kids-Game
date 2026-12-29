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
  // (A world can show tiles of games still being built: comingSoon: ['ui.tile-...'] plus
  // comingSoonVoice. The garage's four vehicles are all built now.)
});

registerWorld({
  id: 'construction',
  title: 'Construction Site',
  tile: 'ui.world-construction',
  color: 0xffc93d,
  nameVoice: 'world.construction',
  hello: 'construction.hello',
  pick: 'construction.pick',
  backdrop: 'construction.bg-site',
  music: 'construction',
  companion: 'none',
  art: ['construction'],
});

registerWorld({
  id: 'farm',
  title: 'Farm',
  tile: 'ui.world-farm',
  color: 0x8fd16a,
  nameVoice: 'world.farm',
  hello: 'farm.hello',
  pick: 'farm.pick',
  backdrop: 'farm.bg-farm',
  music: 'farm',
  companion: 'none',
  art: ['farm'],
});

registerWorld({
  id: 'studio',
  title: 'Art Studio',
  tile: 'ui.world-studio',
  color: 0xc9a8ff,
  nameVoice: 'world.studio',
  hello: 'studio.hello',
  pick: 'studio.pick',
  backdrop: 'studio.bg-studio',
  music: 'studio',
  companion: 'none',
  art: ['studio'],
});

registerWorld({
  id: 'city',
  title: 'Bear City',
  tile: 'ui.world-city',
  color: 0x8fc4ff,
  nameVoice: 'world.city',
  hello: 'city.hello',
  pick: 'city.pick',
  backdrop: 'city.bg-city',
  music: 'city',
  companion: 'none',
  art: ['city'],
});

registerWorld({
  id: 'winter',
  title: 'Winter',
  tile: 'ui.world-winter',
  color: 0xbfe6ff,
  nameVoice: 'world.winter',
  hello: 'winter.hello',
  pick: 'winter.pick',
  backdrop: 'winter.bg-snow',
  music: 'winter',
  companion: 'none',
  art: ['winter'],
});

registerWorld({
  id: 'hero',
  title: 'Whoosh Squad',
  tile: 'ui.world-hero',
  color: 0x25a7a5,
  nameVoice: 'world.hero',
  hello: 'hero.hello',
  pick: 'hero.pick',
  backdrop: 'squad.bg-city',
  music: 'hero',
  companion: 'none',
  art: ['squad'],
});

// Inside the Whoosh Squad: a place of their own for each hero, with that hero's games.
// (The backdrop is a place their first game already has.)
const HEROES = [
  { id: 'zip', title: 'Zip', color: 0x25a7a5, backdrop: 'squad.bg-city', soon: ['zip-line', 'special-delivery', 'window-wash'] },
  { id: 'scoot', title: 'Scoot', color: 0xf0407f, backdrop: 'gang.bg-street', soon: ['skate-park', 'hide-seek', 'bubble-pop'] },
  { id: 'kite', title: 'Kite', color: 0xffcb2e, backdrop: 'sky.bg-sky', soon: ['starry-night', 'rainbow-painter', 'baby-birds'] },
  { id: 'tug', title: 'Tug', color: 0x8f6cc8, backdrop: 'strong.bg-hill', soon: ['stack-smash', 'moving-day', 'tug-of-war'] },
];
for (const h of HEROES) {
  const friend = `squad.friend-${h.id}`;
  registerWorld({
    id: h.id,
    parent: 'hero',
    title: h.title,
    tile: `ui.world-${h.id}`,
    color: h.color,
    nameVoice: `hero.${h.id}.name`,
    hello: `hero.${h.id}.hello`,
    pick: 'hero.pickGame',
    backdrop: h.backdrop,
    music: 'hero',
    companion: { picture: friend },
    art: [],
    pictures: [h.backdrop, friend],
    comingSoon: h.soon.map((s) => `ui.tile-${s}`),
    comingSoonVoice: 'hero.soon',
  });
}
