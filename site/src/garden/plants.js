// The plants of this place: where each is painted on the sheet (engine/src/grounds/paint.js has the painters), in
// eighths, [column, row, width, height]; and how it stands, [cell, shape, width, height] (engine/src/grounds/flora.js).
export const FLORA_CELLS = {
  fern: [0, 0, 2, 2], hydrangea: [2, 0, 2, 2], rose: [4, 0, 2, 2], shrub: [6, 0, 2, 2],
  grass: [0, 2, 2, 2], wildflowers: [2, 2, 2, 2], lavender: [4, 2, 2, 2], tomato: [6, 2, 2, 2],
  sunflower: [0, 4, 2, 2], spires: [2, 4, 2, 2], cosmos: [4, 4, 2, 2], bean: [6, 4, 1, 2], wisteria: [7, 4, 1, 2],
  lettuce: [0, 6, 1, 1], lettuceRed: [1, 6, 1, 1], kale: [2, 6, 1, 1], chard: [3, 6, 1, 1], cabbage: [4, 6, 1, 1], squash: [5, 6, 1, 1], lilypad: [6, 6, 1, 1],
  waterlily: [7, 6, 0.5, 0.5], cloverPatch: [7.5, 6, 0.5, 0.5], dandelion: [7, 6.5, 0.5, 0.5], dandelionClock: [7.5, 6.5, 0.5, 0.5],      // four small things in one cell
  carrot: [0, 7, 1, 1], leek: [1, 7, 1, 1], herbs: [2, 7, 1, 1], marigold: [3, 7, 1, 1], catmint: [4, 7, 1, 1], coneflower: [5, 7, 1, 1], strawberry: [6, 7, 1, 1], hosta: [7, 7, 1, 1],
};

export const KINDS = {
  fern: ['fern', 'x', 3.2, 2.4], hydrangea: ['hydrangea', 'x', 4.6, 4.2], rose: ['rose', 'x', 3.6, 4.2], shrub: ['shrub', 'x', 7, 7.5],
  grass: ['grass', 'x', 2.8, 3.4], wildflowers: ['wildflowers', 'x', 3.2, 3.0], lavender: ['lavender', 'x', 2.5, 2.3], tomato: ['tomato', 'x', 2.4, 5.4],
  sunflower: ['sunflower', 'x', 3.4, 8], spires: ['spires', 'x', 3.2, 5.6], cosmos: ['cosmos', 'x', 3.6, 3.8], bean: ['bean', 'x', 1.6, 7.2], wisteria: ['wisteria', 'hang', 2.2, 4.5],
  lettuce: ['lettuce', 'r', 0.75, 0.75], lettuceRed: ['lettuceRed', 'r', 0.75, 0.75], kale: ['kale', 'r', 1.2, 1.9], chard: ['chard', 'r', 1.1, 1.8], cabbage: ['cabbage', 'r', 1.0, 1.0],
  squash: ['squash', 'r', 1.6, 1.8], hosta: ['hosta', 'r', 1.3, 1.3], lilypad: ['lilypad', 'f', 1.6, 1.6], waterlily: ['waterlily', 'f', 0.8, 0.8],
  carrot: ['carrot', 'x', 1.0, 1.1], leek: ['leek', 'x', 0.8, 1.7], herbs: ['herbs', 'x', 1.8, 1.4], marigold: ['marigold', 'x', 1.4, 1.1], catmint: ['catmint', 'x', 2.6, 1.9],
  coneflower: ['coneflower', 'x', 2.4, 3.0], strawberry: ['strawberry', 'x', 1.3, 0.8],
  clover: ['cloverPatch', 'g', 2.0, 2.0], dandelion: ['dandelion', 'w', 1.0, 0.85], dandelionClock: ['dandelionClock', 'w', 1.0, 1.0],      // weeds of the rough lawn
};
