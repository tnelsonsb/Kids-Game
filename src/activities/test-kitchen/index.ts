import { registerActivity } from '../../app/registry';
import { TEST_KITCHEN_VOICE } from './config';
import { TestKitchenScene } from './TestKitchenScene';

/** Milestone 1 test activity. Hidden from the hub; it's for checking core systems. */
registerActivity({
  id: 'test-kitchen',
  world: 'kitchen',
  title: 'Test Kitchen (developer check)',
  icon: 'test.tomato',
  color: 0xff6b5a,
  scenes: [TestKitchenScene],
  art: ['test'],
  entryScene: 'TestKitchen',
  voiceLines: TEST_KITCHEN_VOICE,
  hidden: true,
});
