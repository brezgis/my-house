// Measuring. A fixed set of test viewpoints covering every room on both floors,
// the porch, terrace, street, pond, kitchen garden, island rim and the air, and
// a stats dump that visits each of them in turn and writes what one frame there
// costs (draw calls, triangles, textures and geometry in memory, lights, the CPU
// time of the visibility code) as JSON into <pre id="statsdump">.
//
//   ?at=kitchen                 stand at a named viewpoint (for engine/tools/shot.py)
//   ?statsdump                  visit every viewpoint by day and at night
//   ?statsdump=hall,kitchen     only these
//   ?statsdump&hours=13         only this hour
// engine/tools/stats.py runs it in headless Chrome and prints the JSON.

import { statsDump as measure } from 'shared/measure.js';

const F1 = 1.6, F2 = 10.8, PI = Math.PI;

// walk: [x, feetY, z, yaw, pitch]   (yaw 0 looks toward -z, the back of the house; PI/2 looks -x, south)
// orbit: [camX, camY, camZ, targetX, targetY, targetZ]
export const VIEWS = {
  // ---- ground floor
  hall: { walk: [0.13, F1, -3.2, 0, -0.05] },
  hall_to_door: { walk: [-0.6, F1, -15, PI, -0.05] },
  living: { walk: [-4.5, F1, -4.5, PI / 4, -0.1] },
  living_fire: { walk: [-15, F1, -6, 0.1, -0.05] },
  dining: { walk: [19.5, F1, -14.8, 2.4, -0.12] },      // from the corner by the sideboard, back over the table to the windows and lanterns (by the hall door a robot came through the lens)
  coffee_bar: { walk: [7.5, F1, -19.5, -PI / 2, -0.1] },
  kitchen: { walk: [18.3, F1, -24.2, 0.48, -0.1] },      // over the mixer on the island to the range, the clock and the window (by the pantry door it was nose to the fridge)
  back_hall: { walk: [0, F1, -19, -0.3, -0.05] },
  office: { walk: [0, F1, -25, -0.4, -0.1] },
  screened_porch: { walk: [15, 1.5, -37, 0.3, -0.05] },
  // ---- doorways, both ways (popping checks)
  door_hall_living: { walk: [-1.2, F1, -10, PI / 2, -0.05] },
  door_living_hall: { walk: [-5.5, F1, -10, -PI / 2, -0.05] },
  door_hall_dining: { walk: [3.5, F1, -3.0, -PI / 2, -0.05] },
  door_dining_hall: { walk: [9, F1, -3.0, PI / 2, -0.05] },
  door_kitchen_porch: { walk: [15, F1, -32, 0, -0.05] },
  // ---- upstairs
  stair_top: { walk: [4, F2, -18.5, PI, -0.15] },
  upstairs_hall: { walk: [6, F2, -9, PI / 2, -0.05] },
  our_bedroom: { walk: [-5, F2, -3, PI / 4, -0.1] },
  library: { walk: [-5, F2, -20, PI / 4, -0.1] },
  guest_room: { walk: [8, F2, -2, -PI / 4, -0.1] },
  little_bedroom: { walk: [8, F2, -22.5, -PI / 4, -0.1] },
  bath: { walk: [0, F2, -22, -0.3, -0.1] },
  dressing_room: { walk: [20.5, F2, -34.8, 2.3, -0.1] },
  sleeping_porch: { walk: [0, F2, -31.5, -0.6, -0.05] },
  // ---- outdoors
  porch_out: { walk: [2, 1.45, 9, PI, 0] },
  porch_in: { walk: [2, 1.45, 10, 0, -0.03] },
  terrace: { walk: [-34.5, 1.2, 2, 1.5, -0.1] },
  terrace_house: { walk: [-32.5, 1.2, -4, -1.2, -0.03] },
  street: { walk: [2, 0, 75, 0, 0.02] },
  pond: { walk: [-55, 0, 22, 0.62, -0.08] },
  potager: { walk: [46, 0, -52, 0, -0.08] },
  back_lawn: { walk: [10, 0, -75, PI, 0.02] },
  meadow: { walk: [-62, 0, -95, PI * 0.8, 0] },
  rim: { walk: [180, 0, 40, 1.2, 0] },
  aerial: { orbit: [-34, 12, 58, 0, 11, -14] },
  aerial_high: { orbit: [-20, 175, 140, 0, 0, -20] },      // steep enough to see the roof between the oaks (from low in the east the trees hid it)
};

// For ?at=name: [x, feetY, z, yaw, pitch] or null
export function namedView(name) { return VIEWS[name] ?? null; }

export const statsDump = (H, which, hours) => measure(VIEWS, H, which, hours);
