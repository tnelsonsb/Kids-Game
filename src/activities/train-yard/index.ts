import { registerActivity } from '../../app/registry';
import { CityScene } from '../../core/city/CityScene';
import { TRAIN_YARD } from './recipe';
import { TRAIN_YARD_VOICE } from './voice';

/** The train yard: the city engine playing its third game (hitch, board, ride, arrive). */
class TrainYardScene extends CityScene {
  constructor() {
    super(TRAIN_YARD);
  }
}

const RIDERS = ['cow', 'pig', 'chicken', 'bunny'];

registerActivity({
  id: 'train-yard',
  world: 'city',
  title: 'Train yard',
  icon: 'ui.tile-train-yard',
  color: 0xff9fc6,
  scenes: [TrainYardScene],
  art: ['train'],
  // (The passengers are the farm's animals, borrowed without the farmyard.)
  pictures: [...RIDERS.flatMap((a) => [`farm.${a}-body`, `farm.${a}-head`]), 'farm.eye', 'farm.mouth', 'farm.beak-open'],
  models: ['train', `farm#${RIDERS.join('|')}`],
  entryScene: TRAIN_YARD.sceneKey,
  voiceLines: TRAIN_YARD_VOICE,
  view3d: 'on',
  nameVoice: 'train.name',
  stickers: TRAIN_YARD.stickers,
});
