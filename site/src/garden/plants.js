// The plants of this place: a kitchen garden, with the weeds of a rough lawn (shared/grounds/plants.js).
import { kitchenGarden } from 'shared/grounds/plants.js';

export const { cells: FLORA_CELLS, kinds: KINDS } = kitchenGarden({ weeds: true });
