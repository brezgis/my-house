// Who lives here, for the library's showroom (engine/showroom/). Nothing else reads this file.
import { useThree, buildRobot, buildGardener } from './staff/models.js';

const one = (key, name, line, build) => ({ name, line, from: 'staff/models.js', code: `const b = ${build.name}('${key}');\nscene.add(b.root);`, make: THREE => { useThree(THREE); return build(key); } });
export default { people: [
  one('barty', 'Bartholomew', 'Barty is the butler, in plum with a shirt front and a bow tie.', buildRobot),
  one('mort', 'Mortimer', 'Mort does the floors and the scrubbing, and he has catalogued every book in the house.', buildRobot),
  one('fig', 'Fig', 'Fig looks after the upstairs, with its beds, books and towels.', buildRobot),
  one('bramble', 'Bramble', 'Bramble is the gardener with the watering can, and she grows out of a flowerpot.', buildGardener),
  one('thistle', 'Thistle', 'Thistle is the gardener with the wheelbarrow.', buildGardener),
] };
