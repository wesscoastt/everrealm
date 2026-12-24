import { EYRIE } from '../data/flight';
import { SKY_ROUNDS } from '../data/skyRounds';
import { B } from './blocks';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site } from './sites';

// THE EYRIE ABOVE STAIR (its people: data/content/eyrie.ts). A chalk drum on the cliff's edge with a stair wound round the outside
// of it, a sorting room at the bottom, and six nests on the top under half a roof, because griffins want the dry behind them and
// the wind in front. Off the north side goes the ledge: three planks wide, sixteen long, and nothing under it but the sea.
// And the post stands (data/skyRounds.ts): a mast, a wind-sock and a shelf of mailbags, wherever a round starts.

interface Setter { set(x: number, y: number, z: number, id: number): void }
const X = EYRIE.x, Z = EYRIE.z, T = EYRIE.top;
/** Six nests, by who had them (0 Monday to 5 Sunday): the middle of each, on the top. */
export const NESTS = [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI * (0.04 + i * 0.184); return { x: X + Math.round(Math.cos(a) * 6), z: Z + Math.round(Math.sin(a) * 6) }; });
/** Where Truus stands, where the fledgling sits, and the end of the ledge. */
export const TRUUS_AT = { x: X + 0.5, y: T, z: Z - 1.5 }, NEST_AT = { x: NESTS[3].x + 0.5, y: T + 1, z: NESTS[3].z + 0.5 }, LEDGE_END = { x: X + 0.5, y: T, z: Z - 9 - EYRIE.ledge + 1.5 };
export const SORTING = { x: X - 2.5, y: EYRIE.ground, z: Z - 2.5 };

export function buildEyrie(O: Setter, s: Site, heightAt: (x: number, z: number) => number): void {
  const G = EYRIE.ground, r = (x: number, y: number, z: number) => hash2(x * 3 + y, z * 5 - y, 611);
  s.r = 90; s.rects.push([X - 13, Z - 26, X + 13, Z + 14]);
  const put = (x: number, y: number, z: number, b: number) => O.set(X + x, y, Z + z, b);
  const P = (t: PropType, x: number, y: number, z: number, e: Partial<PropDesc> = {}) => { s.props.push({ t, x: X + x + 0.5, y, z: Z + z + 0.5, ...e } as PropDesc); };
  const furn = (item: string, x: number, y: number, z: number, ry = 0) => P('furn', x, y, z, { item, ry } as Partial<PropDesc>);
  const chalk = (x: number, y: number, z: number) => (r(x, y, z) < 0.12 ? B.Limestone : r(x, y, z) > 0.9 ? B.MossyCobble : B.Whitestone);
  // The drum: walls two thick from under the grass to the top, hollow for the sorting room, solid above it to carry the nests
  for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) {
    const d = Math.hypot(x, z); if (d > 9.3) continue;
    const g = Math.round(heightAt(X + x, Z + z));
    for (let y = Math.min(g, G) - 4; y < G; y++) if (d <= 7.4) put(x, y, z, y === G - 1 && d < 5.5 ? B.Planks : B.Limestone);
    if (d > 7.4) continue;
    for (let y = G; y < T - 1; y++) {
      const wall = d > 5.5, room = y < G + 6, loft = y >= G + 7 && y < T - 3;
      if (wall) put(x, y, z, (y - G) % 7 === 6 ? B.BandedLime : chalk(x, y, z)); else put(x, y, z, room || loft ? B.Air : B.Planks);
    }
  }
  // The top: boards out to nine, on a ring of brackets; a kerb of timber everywhere but the ledge and the stair's head
  for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) {
    const d = Math.hypot(x, z); if (d > 9.4) continue;
    put(x, T - 1, z, d > 8.5 ? B.Timber : (x + 40) % 4 === 0 ? B.DarkPlanks : B.Planks);
    if (d > 7.4 && d < 8.6 && (Math.round(Math.atan2(z, x) * 8) & 1)) put(x, T - 2, z, B.Timber);
    for (let y = T; y < T + 9; y++) put(x, y, z, B.Air);
    if (d > 8.6 && !(z < 0 && Math.abs(x) <= 2) && !(x < -6 && z > -4 && z < 3)) put(x, T, z, B.Timber);
  }
  // The stair, once round the outside from the south door to the west side of the top, each tread two wide with its own bracket
  const RISE = T - G, from = Math.PI * 0.62, turn = Math.PI * 2 - Math.PI * 0.62 + Math.PI * 0.97, n = 96;
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = from + turn * k, y = G + Math.min(RISE - 1, Math.floor(k * RISE));
    for (const q of [8.1, 8.9, 9.7, 10.4]) {
      const x = Math.round(Math.cos(a) * q), z = Math.round(Math.sin(a) * q), d = Math.hypot(x, z); if (d <= 7.4 || d > 10.6) continue;
      if (y >= T - 1 && d < 9.4) continue;
      put(x, y, z, B.Planks); put(x, y - 1, z, d < 8.8 ? B.Timber : B.Air);
      for (let h = 1; h < 4; h++) put(x, y + h, z, B.Air);
    }
  }
  // The sorting room: its door and windows, the pigeonholes, and a great many bags that haven't gone anywhere
  for (let z = 5; z <= 8; z++) for (let y = G; y < G + 3; y++) { put(0, y, z, B.Air); put(1, y, z, B.Air); }
  for (const [x, z] of [[-6, 0], [6, 0], [-7, 0], [7, 0]]) for (let y = G + 2; y < G + 4; y++) put(x, y, z, B.Glass);
  furn('shelves', -3, G, -4); furn('shelves', -1, G, -4); furn('shelves', 1, G, -4); furn('table', -2, G, -1); furn('chair', -2, G, 1, Math.PI); furn('bed', 4, G, 2, Math.PI / 2);
  for (const [x, z] of [[3, -3], [4, -2], [3, -1], [-4, 2], [-4, 3], [2, -4]]) P('crate', x, G, z, { ry: x * 0.3 });
  P('glow', 0, G + 4, 0, { r: 8, color: '#ffc878', lit: true });
  P('sign', 3, G, 9, { text: 'THE ISLAND POST' });
  // Six nests. Five of them have been swept.
  NESTS.forEach((N, i) => {
    const nx = N.x - X, nz = N.z - Z, mine = i === 3;
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const d = Math.hypot(x, z); if (d > 2.3 || Math.hypot(nx + x, nz + z) > 8.4) continue; if (mine) put(nx + x, T, nz + z, d < 1.3 ? B.Hay : B.Timber); else if (d > 1.6) put(nx + x, T, nz + z, (x + z) & 1 ? B.Timber : B.Air); }
  });
  // Half a roof, on posts, to the south
  for (let i = 0; i <= 6; i++) { const a = Math.PI * (i / 6), x = Math.round(Math.cos(a) * 8), z = Math.round(Math.sin(a) * 8); for (let y = T; y < T + 5; y++) put(x, y, z, B.Timber); }
  for (let x = -9; x <= 9; x++) for (let z = 0; z <= 9; z++) { const d = Math.hypot(x, z); if (d > 9.4) continue; const y = T + 5 + Math.floor((9.4 - d) * 0.42); put(x, y, z, B.Thatch); put(x, y + 1, z, d > 8.4 || z === 0 ? B.Timber : B.Thatch); }
  // The ledge
  for (let z = -9 - EYRIE.ledge; z <= -8; z++) for (let x = -1; x <= 1; x++) { put(x, T - 1, z, x === 0 && z % 5 === 0 ? B.Timber : B.Planks); for (let y = T; y < T + 5; y++) put(x, y, z, B.Air); }
  for (let i = 0; i < 9; i++) { put(0, T - 2 - i, -9 - (10 - i), B.Timber); put(0, T - 2 - i, -10 - (10 - i), B.Timber); }
  for (const x of [-3, 3]) for (let y = T; y < T + 4; y++) put(x, y, -8, B.Timber);
  P('lantern', -3, T + 4, -8); P('lantern', 3, T + 4, -8); P('crate', 4, T, -3, { ry: 0.7 }); P('barrel', -5, T, -2); P('barrel', -6, T, -3);
}

/** A post stand: where a round starts. */
export function buildPostStand(O: Setter, s: Site, G: number): void {
  const x0 = Math.round(s.x), z0 = Math.round(s.z); s.r = 70; s.rects.push([x0 - 5, z0 - 5, x0 + 5, z0 + 5]);
  for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, z); if (d > 5.3) continue; for (let y = 0; y < 8; y++) O.set(x0 + x, G + y, z0 + z, B.Air); O.set(x0 + x, G - 1, z0 + z, d > 4.3 ? B.Whitestone : d < 1.5 ? B.Limestone : B.Gravel); }
  for (let y = 0; y < 9; y++) O.set(x0 - 3, G + y, z0 - 2, B.Timber);
  for (let x = -5; x <= -1; x++) O.set(x0 + x, G + 6, z0 - 2, B.Timber);
  for (let i = 0; i < 4; i++) O.set(x0 - 2 + i, G + 8 - (i > 2 ? 1 : 0), z0 - 2, i & 1 ? B.Whitestone : B.TerraOrange); // (the wind-sock)
  const P = (t: PropType, x: number, y: number, z: number, e: object) => { s.props.push({ t, x: x0 + x + 0.5, y, z: z0 + z + 0.5, ...e } as PropDesc); };
  P('crate', -4, G, -1, { ry: 0.4 }); P('barrel', -2, G, -3, {}); P('lantern', -5, G + 5, -2, {}); P('sign', 1, G, -3, { text: 'THE ISLAND POST' });
}
export const postStands = () => SKY_ROUNDS.filter((r) => r.id !== 'shoals');
