// The drinks menu. The vessels they come in are the engine's (faculty/drinks.js).

import { shuffle } from 'shared/engine/shuffle.js';

export * from 'shared/faculty/drinks.js';

// h: hours when it is offered (24+ wraps past midnight). from: where it is made.
export const MENU = [
  { id: 'espresso', name: 'espresso', from: 'bar', vessel: 'demitasse', liquid: 0x3b2416, h: [6, 18], prep: 4, note: 'a short black, crema like velvet' },
  { id: 'latte', name: 'latte', from: 'bar', vessel: 'latte', liquid: 0xc9a27a, h: [6, 17], prep: 6, note: 'with a little heart on top' },
  { id: 'phin', name: 'Vietnamese iced coffee', from: 'bar', vessel: 'phin', liquid: 0x3a2214, h: [8, 18], prep: 8, note: 'dripped through a phin onto condensed milk, over ice' },
  { id: 'tea', name: 'cup of Earl Grey', from: 'bar', vessel: 'teacup', liquid: 0x9a5a2a, h: [6, 21], prep: 5, note: 'bergamot and a sliver of lemon' },
  { id: 'jasmine', name: 'jasmine tea', from: 'bar', vessel: 'teacup', liquid: 0xc9b25a, h: [10, 22], prep: 5, note: 'pale, fragrant, very calming' },
  { id: 'apple', name: 'apple juice', from: 'kitchen', vessel: 'tumbler', liquid: 0xd99a2b, h: [6, 20], prep: 3, note: 'pressed from the garden trees' },
  { id: 'sparkling', name: 'sparkling water', from: 'kitchen', vessel: 'highball', liquid: 0xcfe3e6, h: [0, 30], prep: 3, note: 'with lemon, very bubbly' },
  { id: 'wine', name: 'glass of red wine', from: 'kitchen', vessel: 'wine', liquid: 0x5a0f1c, h: [17, 26], prep: 4, note: 'something French and opinionated' },
  { id: 'oldfashioned', name: 'old fashioned', from: 'bar', vessel: 'rocks', liquid: 0xb0601e, h: [18, 26], prep: 6, note: 'one big cube, a twist of orange' },
  { id: 'chamomile', name: 'chamomile tea', from: 'bar', vessel: 'teacup', liquid: 0xd9b85a, h: [19, 29], prep: 5, note: 'for sleeping like a cat' },
  { id: 'cocoa', name: 'hot cocoa', from: 'kitchen', vessel: 'mug', liquid: 0x5a3020, h: [18, 30], prep: 5, note: 'with marshmallows, obviously' },
];
// What the gardeners can offer: picked on the spot, or lemonade fetched from the kitchen door
export const GARDEN_GIFTS = [
  { id: 'strawberry', name: 'strawberry', vessel: 'strawberry', gift: true, from: 'here', liquid: 0xc8202a, note: 'sun-warm, from the bed by the glasshouse', done: 'You eat the strawberry. It tastes of July.', last: 25 },
  { id: 'tomato', name: 'cherry tomato', vessel: 'tomato', gift: true, from: 'here', liquid: 0xd8321e, note: 'a Sungold, still warm', done: 'You eat the tomato. It bursts, sweet and green-smelling.', last: 25 },
  { id: 'sweetpea', name: 'sweet pea', vessel: 'flower', gift: true, from: 'here', liquid: 0xc77ab8, note: 'the scented sort', done: 'You tuck the sweet pea into your buttonhole.', last: 90 },
  { id: 'lemonade', name: 'glass of lemonade', vessel: 'highball', from: 'kitchenDoor', liquid: 0xf2e08a, h: [0, 30], prep: 4, note: 'fresh from the kitchen door, lemons from the tree' },
];
export function drinksFor(hour) {
  const h = hour < 6 ? hour + 24 : hour;
  return MENU.filter(d => h >= d.h[0] && h < d.h[1]);
}
// Three things to offer at this hour, the robot's favourites first
export function menuFor(hour, likes, rnd) {
  const ok = shuffle(drinksFor(hour), rnd);
  ok.sort((a, b) => (likes.includes(b.id) ? 1 : 0) - (likes.includes(a.id) ? 1 : 0));
  const out = ok.slice(0, 2);
  const calm = ok.find(d => !out.includes(d) && ['sparkling', 'apple', 'jasmine', 'chamomile', 'tea'].includes(d.id));
  if (calm) out.push(calm); else if (ok[2]) out.push(ok[2]);
  return out;
}
