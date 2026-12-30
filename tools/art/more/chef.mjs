// THE NIGHT CHEF: everything the class brings. Towers and their ranks, the parts talents bolt on, guns, bricks, shots.
import towers from './chef_towers.mjs';
import parts from './chef_parts.mjs';
import guns from './chef_guns.mjs';
import bits from './chef_bits.mjs';
export default { ...towers, ...parts, ...guns, ...bits };
