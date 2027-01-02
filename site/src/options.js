// What this place tells the engine about itself (engine/src/here.js). Every page here imports it before anything else.
import { describe } from 'shared/here.js';
import { CLEAR } from 'shared/sky.js';
import { FLORA_CELLS, KINDS } from './garden/plants.js';

export const W = 43.33;      // the width of the house's plan (house.js): X runs from its south wall
describe({
  guestbook: { place: 'house', title: 'The mailbox', from: { recursite: 'from the recursite, by way of 1996', town: 'from the town' },
    say: { opening: 'Looking in the mailbox…', notYet: 'The guest book is not open yet. Anna is still putting up the mailbox; do come back and leave a note when it is.',
      away: 'The mailbox cannot be reached just now. Perhaps the post is late, or the connection is. Do try again in a while.', thanks: 'Thank you. It is in the mailbox, and Anna will read it soon.',
      toast: 'Your note is in the mailbox. Thank you.', jammed: 'The mailbox has jammed for a moment. Your words are still here; please try posting again.',
      refused: 'The mailbox would not take it just now. Try again in a little while.', stuck: 'The mailbox is stuck. Try again in a moment.' } },
 plants: { cells: FLORA_CELLS, kinds: KINDS }, planWidth: W, workingTaps: true,
  // a small house: what is drawn whole, and what is drawn at all, need not reach as far as on a street
  tiers: { high: { reachFull: 55, reachBig: 110 }, medium: { reachFull: 45, reachBig: 90 }, low: { reachFull: 35, reachBig: 70 } },
  });

// the sky over it: Pasadena's sun on today's date, in clear air
export const SKY = { lat: 34.15, air: CLEAR, below: 'sky', shadow: { half: 270, far: 700, bias: -0.0006, normalBias: 0.09 }, lowest: 0.1 };
