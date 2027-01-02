// The interface (engine/src/ui.js), with what it says here.

import { startUI } from 'shared/ui.js';
import { aboutPanel } from './about.js';

startUI({
  about: () => aboutPanel,
  mark: 'lantern', title: "Anna's House", card: 'An Arts-and-Crafts bungalow on a floating island. Come in.',
  shut: 'The house did not open this time. Reload the page to try again.',
  counts: false, linger: 350,      // (index.html's own script fills the lantern and says how far along things are; long enough to see the lamp come up)
  here: 'this house', aboutLine: 'About this house &amp; sources', tap: 'open, sit, light, talk to whatever you face', talk: true,
  also: k => `${k('C')} crouch · ${k('−')} ${k('=')} eye height · ${k('Q')} sip or bite · ${k('R')} turn what you hold · ${k('G')} set it down · ${k('X')} wipe the chalkboard · ${k('N')} new chess game · ${k('T')} television off · the telephone in the hall rings a friend round`,
});
