// Block shapes: connected, at most 5 x 5. A shape card names one of these; the player may turn it any way.
const S = (id, name, r, ...rows) => { const cells = []; rows.forEach((q, y) => [...q].forEach((c, x) => { if (c === '#') cells.push([x, y]); })); return { id, name, r, cells, n: cells.length }; };
export const SHAPES = Object.fromEntries([
  S('dot', 'Dot', 0, '#'), S('duo', 'Handshake', 0, '##'), S('i3', 'Plank', 0, '###'), S('l3', 'Elbow', 0, '#.', '##'),
  S('i4', 'Long Plank', 0, '####'), S('o4', 'Crate', 0, '##', '##'), S('t4', 'Tee', 0, '###', '.#.'), S('s4', 'Zig', 0, '.##', '##.'), S('z4', 'Zag', 0, '##.', '.##'), S('l4', 'Hook', 0, '#.', '#.', '##'), S('j4', 'Left Hook', 0, '.#', '.#', '##'),
  S('i5', 'Boardwalk', 1, '#####'), S('p5', 'Boot', 1, '##', '##', '#.'), S('q5', 'Left Boot', 1, '##', '##', '.#'), S('u5', 'Cup', 1, '#.#', '###'), S('v5', 'Corner', 1, '#..', '#..', '###'), S('l5', 'Big Hook', 1, '#...', '####'), S('j5', 'Big Left Hook', 1, '...#', '####'), S('y5', 'Branch', 1, '.#..', '####'), S('g5', 'Left Branch', 1, '..#.', '####'),
  S('t5', 'Big Tee', 2, '###', '.#.', '.#.'), S('w5', 'Stairs', 2, '#..', '##.', '.##'), S('x5', 'Plus', 2, '.#.', '###', '.#.'), S('n5', 'Bolt', 2, '##..', '.###'), S('m5', 'Left Bolt', 2, '..##', '###.'), S('f5', 'Frog', 2, '.##', '##.', '.#.'), S('zz5', 'Chair', 2, '##.', '.#.', '.##'), S('ss5', 'Left Chair', 2, '.##', '.#.', '##.'),
  S('o6', 'Pallet', 2, '###', '###'), S('u7', 'Bathtub', 3, '#...#', '#####'), S('h7', 'Goalpost', 3, '#.#', '###', '#.#'), S('ring8', 'Ring', 3, '###', '#.#', '###'), S('l9', 'Boulevard', 3, '#....', '#....', '#....', '#....', '#####'), S('snake8', 'Snake', 3, '##...', '.##..', '..##.', '...##'), S('comb8', 'Comb', 4, '#.#.#', '#####'), S('s9', 'Switchback', 4, '#####', '#....', '###..'), S('arrow7', 'Arrowhead', 3, '..#..', '.###.', '##.##'),
  S('spiral15', 'Spiral', 5, '#####', '....#', '###.#', '#...#', '#####'), S('hand11', 'The Hand', 5, '#.#.#', '#####', '.####', '..##.'),
].map((s) => [s.id, s]));
export const SHAPE_IDS = Object.keys(SHAPES);
const cache = new Map();
/** A shape's cells turned r quarter turns clockwise, pushed back to the corner. */
export function cellsOf(id, r = 0) { r = ((r % 4) + 4) % 4; const k = id + r; let c = cache.get(k); if (c) return c; c = (SHAPES[id] || SHAPES.dot).cells; for (let i = 0; i < r; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map((p) => p[0])), my = Math.min(...c.map((p) => p[1])); c = c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); cache.set(k, c); return c; }
export const sizeOf = (id, r) => { const c = cellsOf(id, r); return [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1]; };
/** The deck everyone starts with: 25 cards, one to four cells. */
export const STARTER = ['dot', 'dot', 'dot', 'duo', 'duo', 'duo', 'duo', 'i3', 'i3', 'i3', 'l3', 'l3', 'l3', 'l3', 'i4', 'i4', 'o4', 'o4', 't4', 't4', 's4', 'z4', 'l4', 'l4', 'j4'];
/** Cards in a deck, and how many of them come up every round. */
export const DECK = 25, HAND = 5;
/** The families a skill node can ban. */
export const FAMILIES = { dots: { n: 'Dots', ids: ['dot'] }, crates: { n: 'Crates', ids: ['o4', 'o6'] }, zigs: { n: 'Zigs and Zags', ids: ['s4', 'z4', 'n5', 'm5', 'w5', 'zz5', 'ss5'] }, planks: { n: 'Planks', ids: ['i3', 'i4', 'i5'] }, tees: { n: 'Tees', ids: ['t4', 't5', 'y5', 'g5'] }, duos: { n: 'Handshakes', ids: ['duo'] } };
