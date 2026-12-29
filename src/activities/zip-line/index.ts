import { registerActivity } from '../../app/registry';
import { HeroScene } from '../../core/hero/HeroScene';
import { ZIP_LINE } from './recipe';
import { ZIP_LINE_VOICE } from './voice';

/** Zip line: the Whoosh Squad engine playing Zip's maze puzzle. */
class ZipLineScene extends HeroScene {
  constructor() {
    super(ZIP_LINE);
  }
}

registerActivity({
  id: 'zip-line',
  world: 'zip',
  title: 'Zip Line',
  icon: 'ui.tile-zip-line',
  color: 0x25a7a5,
  scenes: [ZipLineScene],
  art: ['zipline'],
  // (Borrowed: Zip's town, and Kite's clouds.)
  pictures: ['swing.bg-day', 'swing.far', 'swing.house-2', 'swing.house-3', 'swing.tower', 'swing.teddy', 'swing.star', 'swing.zip', 'sky.cloud-1', 'sky.cloud-2', 'sky.cloud-rain'],
  models: ['zipline', 'swing#(bg-day|far|house-2|house-3|tower|teddy|star)$', 'sky#cloud-(1|2|rain)$'],
  entryScene: ZIP_LINE.sceneKey,
  voiceLines: ZIP_LINE_VOICE,
  view3d: 'on',
  hero: 'zip',
  nameVoice: 'zipline.name',
  stickers: ZIP_LINE.stickers,
});
