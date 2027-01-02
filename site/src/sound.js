// The house's sounds (engine/src/sound.js): what is on the record player first, and how loud each small noise is where.

import { makeSound as engineSound } from 'shared/sound.js';
import { owns } from './catalogue/owned.js';

export const makeSound = () => engineSound({
  owns,
  // "My House" is always the first record on when a guest comes in; after it the crate is shuffled
  first: { youtube: 'Cw-IjuVAVk0', title: 'My House, piano cover', composer: 'Pianistmiri (YouTube)', seconds: 215 },
  // where: 'in' | 'half' | 'out'; light: 0 night .. 1 day; near: distances in feet to things that make noise
  mix({ ease, loops }, { where, light, near }) {
    ease(loops.birds, (where === 'in' ? 0.04 : where === 'half' ? 0.14 : 0.22) * light);
    ease(loops.night, (where === 'in' ? 0.04 : 0.3) * (1 - light));
    ease(loops.wind, where === 'in' ? 0 : 0.018);      // a breath of air, never a gale
    ease(loops.fire, 0.28 / (1 + Math.pow((near.fire ?? 99) / 9, 2)));
    ease(loops.clock, 0.16 / (1 + Math.pow((near.clock ?? 99) / 8, 2)));
  },
});
