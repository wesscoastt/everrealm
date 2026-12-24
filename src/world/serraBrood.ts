import { B } from './blocks';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site } from './sites';

// WHERE THE BROOD COME DOWN (data/serraBrood.ts): twelve perches, two to a dragon. All of them have been landed on for years: the
// middle's scorched (or boiled, or gone to thorn) and scored by claws, and round the rim is whatever that dragon does to a place, and
// whatever the people it does it to have put there since. Open in the middle for twenty blocks, so there's room to get out of the way.

interface Setter { set(x: number, y: number, z: number, id: number): void }

export function buildBroodPerch(O: Setter, s: Site, G: number, type: string, n: number, heightAt: (x: number, z: number) => number): void {
  const X = Math.round(s.x), Z = Math.round(s.z), k = type.slice(3) + n, r = (i: number, j = 0) => hash2(X + i * 13, Z + j * 17, 977);
  s.r = 90; s.rects.push([X - 21, Z - 21, X + 21, Z + 21]);
  const put = (x: number, y: number, z: number, b: number) => O.set(X + Math.round(x), y, Z + Math.round(z), b);
  const at = (x: number, z: number) => (Math.hypot(x, z) <= 20 ? G : Math.round(heightAt(X + Math.round(x), Z + Math.round(z))));
  const P = (t: PropType, x: number, y: number, z: number, e: Partial<PropDesc> = {}) => { s.props.push({ t, x: X + x + 0.5, y, z: Z + z + 0.5, ...e } as PropDesc); };
  const furn = (item: string, x: number, z: number, ry = 0) => P('furn', x, at(x, z), z, { item, ry } as Partial<PropDesc>);
  const col = (x: number, z: number, h: number, b: number | ((y: number) => number), w = 0) => { for (let dx = -w; dx <= w; dx++) for (let dz = -w; dz <= w; dz++) { const g = at(x + dx, z + dz); for (let y = -1; y < h; y++) put(x + dx, g + y, z + dz, typeof b === 'function' ? b(y) : b); } };
  const ring = (m: number, R: number, f: (x: number, z: number, i: number, a: number) => void, from = 0.3) => { for (let i = 0; i < m; i++) { const a = from + (i / m) * Math.PI * 2; f(Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R), i, a); } };
  const [burnt, mid, edge] = ({ kettle: [B.Whitestone, B.Gravel, B.Limestone], bracken: [B.MossyCobble, B.Loam, B.Grass], taxman: [B.Ash, B.Blackstone, B.Dirt], lamplighter: [B.Whitestone, B.BandedLime, B.Limestone], sweettooth: [B.Ash, B.Loam, B.TerraBrown], sorrow: [B.Emberstone, B.Basalt, B.Blackstone] } as Record<string, number[]>)[type.slice(3)];
  // The ground: cleared above, scorched in the middle, and four long claw-scores where it always puts its feet
  for (let x = -20; x <= 20; x++) for (let z = -20; z <= 20; z++) {
    const d = Math.hypot(x, z) + r(x, z) * 2.4; if (d > 20) continue;
    for (let y = 0; y < 16; y++) put(x, G + y, z, B.Air);
    if (d < 6.5) put(x, G - 1, z, r(x, z + 90) < 0.55 ? burnt : mid); else if (d < 13) { if (r(x, z + 90) < 0.75) put(x, G - 1, z, r(x + 50, z) < 0.6 ? mid : edge); } else if (r(x, z + 90) < 0.35) put(x, G - 1, z, edge);
  }
  for (const [cx, cz, a] of [[-4, 4, 0.2], [4, 4, -0.2], [-4, -5, 0.1], [4, -5, -0.1]]) for (let t = -3; t <= 3; t++) for (const q of [-1, 1]) put(cx + q + Math.sin(a) * t, G - 1, cz + t, B.DeepStone);

  const DRESS: Record<string, () => void> = {
    // The Whistler, on the down: flat white stones she's boiled clean, and the pans the shepherds leave for the hot water
    kettle0: () => { ring(9, 17, (x, z, i) => { col(x, z, 1 + (i % 3), B.Whitestone); if (i % 3 === 0) furn('crocks', x + 1, z + 2); }); P('smoke', 6, G, 13); P('smoke', -9, G, 11); furn('crocks', -14, 8); },
    // ...and Gallows Field, where the gallows are what's left of the gallows
    kettle1: () => { for (const x of [-15, -10]) col(x, -11, 7, B.Timber); for (let x = -15; x <= -8; x++) put(x, G + 7, -11, B.Timber); ring(5, 18, (x, z, i) => col(x, z, 1 + (i % 2), B.MossyCobble), 1.2); furn('bones', 12, 12, 1); P('smoke', 11, G, -9); },
    // Old Bracken: a floor of ferns grown the way the wood grows everything, too much
    bracken0: () => { ring(26, 17.5, (x, z, i) => { for (let y = 0; y < 1 + Math.round(r(i, 1) * 2); y++) put(x, at(x, z) + y, z, i % 4 ? B.BirchLeaves : B.MossyCobble); }); ring(5, 15, (x, z, i) => furn('mushrooms', x, z, i), 0.9); P('motes', 0, G + 2, 0, { r: 14, h: 6, color: '#d8ff9a' }); },
    // ...and nine willows she's sat on
    bracken1: () => ring(9, 16, (x, z, i) => { col(x, z, 1 + Math.round(r(i) * 3), (y) => (y === 0 && i % 2 ? B.MossyCobble : B.WillowBark), i % 3 === 0 ? 1 : 0); if (i % 2) for (let q = 2; q < 6; q++) put(x + q, at(x + q, z), z, B.WillowBark); }),
    // The Taxman: hurdles, a tally post, and a great many sheep's worth of bones
    taxman0: () => { ring(14, 18, (x, z, i, a) => { if (i % 4 !== 1) furn('hurdle', x, z, -a + Math.PI / 2); }); col(-9, 13, 5, B.Timber); P('sign', -7, G, 13, { text: 'OWED: 2 SHEEP' }); ring(5, 14, (x, z, i) => furn('bones', x, z, i * 1.7), 2.1); },
    taxman1: () => { for (const [x, z] of [[-14, -9], [-11, -13], [13, -11], [15, 8]]) { const h = 2 + Math.round(r(x, z) * 2); for (let y = 0; y < h; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.hypot(dx, dz) < 2.6 - y * 0.5) put(x + dx, at(x + dx, z + dz) + y, z + dz, y === h - 1 || r(x + dx, z + dz + y) < 0.2 ? B.Ash : B.Hay); } P('cart', -13, G, 10, { ry: 2.4 }); furn('bones', 9, 14, 0.4); },
    // The Lamplighter: dead trees round a shelf, lit one at a time
    lamplighter0: () => ring(7, 17, (x, z, i) => { const h = 5 + Math.round(r(i) * 3); col(x, z, h, i % 3 === 1 ? B.Blackstone : B.Timber); put(x + 1, at(x, z) + h - 2, z, B.Timber); put(x - 1, at(x, z) + h - 3, z, B.Timber); if (i % 3 === 1) P('glow', x, at(x, z) + h, z, { r: 5, color: '#ffe070', lit: true }); }),
    // ...and a harbour with no sea in it: a quay, two mooring posts, and a lamp she keeps in
    lamplighter1: () => { for (let x = -15; x <= 15; x++) for (let z = -17; z <= -14; z++) for (let y = 0; y < 2; y++) put(x, G + y, z, r(x, z) < 0.3 ? B.Limestone : B.BandedLime); for (const x of [-10, 0, 10]) for (let y = 2; y < 4; y++) put(x, G + y, -14, B.Timber); for (let y = 2; y < 9; y++) put(14, G + y, -16, B.Whitestone); P('glow', 14, G + 9.4, -16, { r: 7, color: '#ffe070', lit: true }); P('boat', -4, G + 0.3, 14, { ry: 0.5 }); },
    // Sweet Tooth: stubble licked to a shine, and what she missed
    sweettooth0: () => { for (let x = -18; x <= 18; x++) for (const z of [-17, -15, 15, 17]) if (Math.hypot(x, z) > 14 && r(x, z) > 0.45) for (let y = 0; y < 1 + Math.round(r(x, z + 3) * 2); y++) put(x, at(x, z) + y, z, B.SugarCane); P('glow', 0, G + 0.4, 0, { r: 4, color: '#ffb040', lit: true }); furn('bones', -12, 5, 2); },
    // ...and the barrel they leave her, and all the barrels they've left her
    sweettooth1: () => { ring(11, 16, (x, z, i) => { if (i % 3) P('barrel', x, at(x, z), z); else col(x, z, 1, B.Planks); }); P('sign', 3, at(3, 17), 17, { text: 'PLEASE TAKE ONE' }); P('barrel', 0, at(0, 17), 17); ring(4, 18, (x, z) => col(x, z, 6, B.OakLog), 0.75); },
    // Little Sorrow: a plate of lava that set flat, with the edges stood up
    sorrow0: () => ring(22, 18, (x, z, i) => col(x, z, 1 + Math.round(r(i) * 5), (y) => (y > 2 ? B.Basalt : B.Blackstone), i % 5 === 0 ? 1 : 0)),
    // ...and one foot, three toes and a heel, of somebody a good deal bigger
    sorrow1: () => { for (const [cx, cz, a, b] of [[0, 9, 6, 5], [-10, -6, 3, 8], [0, -9, 3, 9], [10, -6, 3, 8]]) for (let x = -7; x <= 7; x++) for (let z = -10; z <= 10; z++) { const d = Math.hypot(x / a, z / b); if (d < 1) put(cx + x, G - 1, cz + z, r(cx + x, cz + z) < 0.12 ? B.Emberstone : B.Blackstone); else if (d < 1.22 && r(x, z + cx) < 0.5 && Math.hypot(cx + x, cz + z) > 13) put(cx + x, at(cx + x, cz + z), cz + z, B.Basalt); } P('glow', 0, G + 0.4, 9, { r: 6, color: '#ff6a28', lit: true }); furn('offering', 15, 13); },
  };
  DRESS[k]();
  // Somebody's put a bell up, a good way off, and run a rope to it
  const bx = 14, bz = 18, g = at(bx, bz); for (const x of [bx - 1, bx + 1]) for (let y = -1; y < 4; y++) put(x, g + y, bz, B.Timber); for (let x = bx - 1; x <= bx + 1; x++) put(x, g + 4, bz, B.Timber); put(bx, g + 3, bz, B.Brass);
}
