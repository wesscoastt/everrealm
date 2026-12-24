// Interiors for the voxel houses: what stands where inside, the stairs to an upper floor, and which
// cells furniture fills so nobody walks through a table. Pure data (no three.js), shared by the
// streamed sites (sites.ts) and the authored valley (structures.ts), which each turn the result into
// blocks and props in their own way.

export type Role = 'home' | 'inn' | 'shop' | 'office' | 'workshop' | 'store' | 'vacant' | 'chapel' | 'bank';
export type FurnItem = 'bed' | 'table' | 'stool' | 'dresser' | 'hearth' | 'rug' | 'chest' | 'barrel' | 'crate' | 'counter' | 'shelves' | 'lamp' | 'bench' | 'desk' | 'chair' | 'candles' | 'turnip' | 'pumpkin' | 'gourds' | 'scarecrow' | 'vault' | 'strongbox' | 'anvil' | 'forge' | 'lounger' | 'easel' | 'spyglass' | 'tank_s' | 'tank_m' | 'tank_l'
  /** The household furniture (world/furnishings.ts, data/furnishings.ts). */
  | 'f_wardrobe' | 'f_bookcase' | 'f_armchair' | 'f_settle' | 'f_roundtable' | 'f_washstand' | 'f_cradle' | 'f_coatrack' | 'f_plant' | 'f_candelabra'
  | 'f_bathtub' | 'f_spinning' | 'f_weaponrack' | 'f_armourstand' | 'f_cupboard' | 'f_sideboard' | 'f_bunk' | 'f_bureau' | 'f_logbasket' | 'f_globe'
  | 'f_hanging' | 'f_giltglass' | 'f_paneslamp' | 'f_stoneseat' | 'f_press' | 'f_washing' | 'f_tarshelf' | 'f_dometile' | 'f_yourtree' | 'f_ribbons' | 'f_warban_c' | 'f_warban_a' | 'f_warban_l' | 'f_thebill' | 'f_threeboard';

export interface HouseShape {
  x0: number; z0: number; w: number; d: number; floors: number; base: number;
  door: 'n' | 's' | 'e' | 'w'; doorX: number; doorZ: number;
  /** The chimney's column, when the house has one (it rises from the top floor's ceiling). */
  chimney?: [number, number];
  role?: Role;
  /** Rug colour: 0..2 picks red, blue, green. */
  tint?: number;
}

/**
 * Each piece's footprint, width (local x) by depth (local z), in blocks, measured from the props.
 * A piece claims every floor cell its footprint reaches into, so nothing is set down over it.
 */
export const FURN_SIZE: Record<FurnItem, [number, number]> = {
  bed: [1, 2], table: [1.6, 0.86], stool: [0.4, 0.4], dresser: [1.5, 0.56], hearth: [1.9, 0.9], rug: [1.8, 1.2], chest: [0.8, 0.54],
  barrel: [0.72, 0.72], crate: [0.72, 0.72], counter: [2.5, 0.7], shelves: [1.42, 0.43], lamp: [0.28, 0.28], bench: [1.8, 0.42], desk: [1.6, 0.8],
  chair: [1, 0.83], candles: [0.4, 0.4], turnip: [0.4, 0.4], pumpkin: [0.62, 0.62], gourds: [1, 0.8], scarecrow: [0.9, 0.5], vault: [1.9, 0.5], strongbox: [0.8, 0.6], anvil: [0.9, 0.45], forge: [1.6, 1.0], lounger: [0.7, 1.7], easel: [0.8, 0.6], spyglass: [0.6, 0.6], tank_s: [0.6, 0.6], tank_m: [1.4, 0.7], tank_l: [2.4, 0.9],
  f_wardrobe: [1.26, 0.64], f_bookcase: [1.28, 0.44], f_armchair: [0.86, 0.8], f_settle: [1.84, 0.56], f_roundtable: [1.16, 1.16], f_washstand: [0.8, 0.56], f_cradle: [0.66, 1.0],
  f_coatrack: [0.4, 0.4], f_plant: [0.36, 0.36], f_candelabra: [0.4, 0.4], f_bathtub: [1.5, 0.78], f_spinning: [1.0, 0.4], f_weaponrack: [1.4, 0.34], f_armourstand: [0.6, 0.5],
  f_cupboard: [1.0, 0.52], f_sideboard: [1.84, 0.56], f_bunk: [1.0, 2.0], f_bureau: [0.96, 0.62], f_logbasket: [0.6, 0.6], f_globe: [0.6, 0.6], f_hanging: [1.7, 0.4], f_giltglass: [0.9, 0.5], f_paneslamp: [0.6, 0.6], f_dometile: [0.5, 0.4], f_yourtree: [0.6, 0.6], f_ribbons: [0.8, 0.8], f_warban_c: [0.8, 0.8], f_warban_a: [0.8, 0.8], f_warban_l: [0.8, 0.8], f_thebill: [0.7, 0.4], f_threeboard: [0.9, 0.9], f_washing: [3.4, 0.6], f_tarshelf: [1.3, 0.42], f_stoneseat: [1.5, 0.8], f_press: [1.1, 0.9],
};

/** World cells a piece covers: those its footprint overlaps by more than a sliver. */
export function furnCells(item: FurnItem, x: number, z: number, ry: number): [number, number][] {
  const [w, l] = FURN_SIZE[item];
  const c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry));
  const hx = (w * c + l * sn) / 2, hz = (w * sn + l * c) / 2;
  const out: [number, number][] = [];
  for (let cx = Math.floor(x - hx); cx <= Math.floor(x + hx); cx++) for (let cz = Math.floor(z - hz); cz <= Math.floor(z + hz); cz++) {
    const ox = Math.min(x + hx, cx + 1) - Math.max(x - hx, cx), oz = Math.min(z + hz, cz + 1) - Math.max(z - hz, cz);
    if (ox > 0.1 && oz > 0.1) out.push([cx, cz]);
  }
  return out;
}

export interface Furn { item: FurnItem; x: number; y: number; z: number; ry: number; tint?: number; /** A chapel's altar candles: where to kneel and pray (game/Game.ts temples). */ altar?: boolean }
export interface FitOut {
  furn: Furn[];
  /** Block edits: upper floors, stair steps, and invisible barriers under solid furniture. */
  blocks: [number, number, number, 'floor' | 'step' | 'barrier' | 'air'][];
  lights: [number, number, number][];
}

/** Interior frame: u runs along the door wall, v runs from the door wall towards the back. */
interface Frame { W: number; D: number; du: number; cell: (u: number, v: number) => [number, number]; out: [number, number] }

function frame(h: HouseShape): Frame {
  const { x0, z0, w, d } = h;
  switch (h.door) {
    case 's': return { W: w - 2, D: d - 2, du: h.doorX - (x0 + 1), cell: (u, v) => [x0 + 1 + u, z0 + d - 2 - v], out: [0, 1] };
    case 'n': return { W: w - 2, D: d - 2, du: h.doorX - (x0 + 1), cell: (u, v) => [x0 + 1 + u, z0 + 1 + v], out: [0, -1] };
    case 'e': return { W: d - 2, D: w - 2, du: h.doorZ - (z0 + 1), cell: (u, v) => [x0 + w - 2 - v, z0 + 1 + u], out: [1, 0] };
    default: return { W: d - 2, D: w - 2, du: h.doorZ - (z0 + 1), cell: (u, v) => [x0 + 1 + v, z0 + 1 + u], out: [-1, 0] };
  }
}

const hashi = (a: number, b: number) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function fitOut(h: HouseShape): FitOut {
  const F = frame(h);
  const { W, D, du } = F;
  const out: FitOut = { furn: [], blocks: [], lights: [] };
  if (W < 2 || D < 2) return out;
  const role = h.role ?? 'home';
  const seed = hashi(h.x0, h.z0);
  // World direction for a facing given in the room frame: "front" faces the door wall, "back" the back wall.
  const fwd: [number, number] = F.out; // towards the door wall
  const side = (sign: number): [number, number] => { const [a, b] = F.cell(1, 0), [c, e] = F.cell(0, 0); return [(a - c) * sign, (b - e) * sign]; };
  const ryOf = (dir: [number, number]) => Math.atan2(dir[0], dir[1]);
  const facing = { front: ryOf(fwd), back: ryOf([-fwd[0], -fwd[1]]), right: ryOf(side(-1)), left: ryOf(side(1)) };

  for (let f = 0; f < h.floors; f++) {
    const y = h.base + f * 4;
    // Cells are tracked in world coordinates, so a piece's real footprint can claim them
    const used = new Set<string>();
    const room = new Set<string>();
    for (let u = 0; u < W; u++) for (let v = 0; v < D; v++) room.add(F.cell(u, v).join(','));
    const k = (u: number, v: number) => F.cell(u, v).join(',');
    const free = (u: number, v: number) => u >= 0 && v >= 0 && u < W && v < D && !used.has(k(u, v));
    // Keep the way in clear: the door column on the ground floor, two cells deep.
    if (f === 0) for (let v = 0; v < Math.min(2, D); v++) used.add(k(du, v));
    // ...and the cell the open door leaf swings into
    if (f === 0) { const leaf = openDoorPlace(h); used.add([Math.floor(leaf.x), Math.floor(leaf.z)].join(',')); }
    // Stairs up, along the back wall, on the side away from the door: four steps, the last at floor height.
    const stairsHere = f < h.floors - 1 && W >= 5 && D >= 3;
    if (stairsHere) {
      const right = du < W / 2;
      for (let s = 0; s < 4; s++) {
        const u = right ? W - 1 - (3 - s) : 3 - s; // ascending away from the door side
        const [x, z] = F.cell(u, D - 1);
        for (let yy = y; yy <= y + s; yy++) out.blocks.push([x, yy, z, 'step']);
        // The climb and the row beside it stay clear of furniture
        used.add(k(u, D - 1)); used.add(k(u, D - 2));
        // Headroom through the floor above: over the first three steps and the row beside them, as
        // a body is wider than its feet and overlaps the step it's leaving (see the stairwell below)
        if (s <= 2) for (const v of [D - 1, D - 2]) { const [hx, hz] = F.cell(u, v); out.blocks.push([hx, y + 3, hz, 'air']); }
      }
      used.add(k(right ? W - 5 : 4, D - 1)); // landing at the foot of the stairs stays clear
      used.add(k(right ? W - 4 : 3, D - 2));
    }
    // The floor of the storey above (the ground floor's is the foundation)
    if (f > 0) {
      for (let u = 0; u < W; u++) for (let v = 0; v < D; v++) {
        const [x, z] = F.cell(u, v);
        out.blocks.push([x, y - 1, z, 'floor']);
      }
      // The stairwell from below stays open, three steps long and two rows wide, with a rail round
      // it (invisible, a block high) so nobody walks off the edge upstairs
      if (W >= 5 && D >= 3) {
        const right = du < W / 2;
        const uOf = (s: number) => (right ? W - 1 - (3 - s) : 3 - s);
        for (const st of [0, 1, 2]) for (const v of [D - 1, D - 2]) { const [x, z] = F.cell(uOf(st), v); out.blocks.push([x, y - 1, z, 'air']); used.add(k(uOf(st), v)); }
        for (const st of [0, 1, 2]) if (D - 3 >= 0) { const [x, z] = F.cell(uOf(st), D - 3); out.blocks.push([x, y, z, 'barrier']); used.add(k(uOf(st), D - 3)); }
        const outer = uOf(-1);
        if (outer >= 0 && outer < W) for (const v of [D - 1, D - 2]) { const [x, z] = F.cell(outer, v); out.blocks.push([x, y, z, 'barrier']); used.add(k(outer, v)); }
        // The top step and the floor beside it: the way off the stairs
        used.add(k(uOf(3), D - 1)); used.add(k(uOf(3), D - 2));
      }
    }
    const put = (item: FurnItem, u: number, v: number, ry: number, cells: [number, number][] = [[u, v]], du2 = 0.5, dv2 = 0.5, solid = true, tint?: number) => {
      if (!cells.every(([a, b]) => free(a, b))) return false;
      // Centre between the cells it fills
      const cs = cells.map(([a, b]) => F.cell(a, b));
      const cx = cs.reduce((s, c) => s + c[0], 0) / cs.length + 0.5, cz = cs.reduce((s, c) => s + c[1], 0) / cs.length + 0.5;
      const [ox, oz] = F.cell(u, v);
      const fx = cs.length > 1 ? cx : ox + du2, fz = cs.length > 1 ? cz : oz + dv2;
      // Rugs lie under things; everything else needs all the floor it reaches, inside the walls
      if (item !== 'rug') {
        const reach = furnCells(item, fx, fz, ry).map((c) => c.join(','));
        if (!reach.every((c) => room.has(c) && !used.has(c))) return false;
        for (const c of reach) used.add(c);
      }
      for (const [a, b] of cells) used.add(k(a, b));
      out.furn.push({ item, x: fx, y, z: fz, ry, tint });
      if (solid) for (const [x, z] of cs) { out.blocks.push([x, y, z, 'barrier']); out.blocks.push([x, y + 1, z, 'barrier']); }
      return true;
    };
    // Back wall pieces sit against the back wall, side pieces against a side wall.
    const backV = D - 1, leftU = 0, rightU = W - 1;
    const awayU = du < W / 2 ? rightU : leftU, nearU = du < W / 2 ? leftU : rightU;
    const towardsAway = du < W / 2 ? facing.right : facing.left; // faces into the room from the near side
    const awayFacing = du < W / 2 ? facing.left : facing.right;
    // A lamp hung in the middle of each storey: from the boards of the floor above, or under the top
    // storey's roof from its beam
    const lc = F.cell(Math.floor(W / 2), Math.floor(D / 2)), hang = f === h.floors - 1 ? 3.9 : 3;
    out.lights.push([lc[0] + 0.5, y + hang - 0.8, lc[1] + 0.5]);
    out.furn.push({ item: 'lamp', x: lc[0] + 0.5, y: y + hang, z: lc[1] + 0.5, ry: 0 });

    const ground = f === 0;
    const topFloor = f === h.floors - 1;
    /** The hearth goes in front of the chimney when it stands in an outside wall. */
    const hearthAtChimney = () => {
      if (!h.chimney) return false;
      const [chx, chz] = h.chimney;
      for (let u = 0; u < W; u++) for (let v = 0; v < D; v++) {
        const [x, z] = F.cell(u, v);
        if (Math.abs(x - chx) + Math.abs(z - chz) !== 1) continue;
        return put('hearth', u, v, ryOf([x - chx, z - chz]), [[u, v]]);
      }
      return false;
    };
    // A house for sale: swept out, the lamp and the hearth left for whoever moves in
    if (role === 'vacant') { if (ground) hearthAtChimney(); continue; }
    if (role === 'inn' && ground) {
      // Bar along the back wall with barrels behind it, tables with benches out front, a hearth on the side
      hearthAtChimney() || put('hearth', awayU, Math.floor(D / 2), awayFacing, [[awayU, Math.floor(D / 2)]]);
      if (W >= 4) for (let u = 0; u + 2 < W; u += 3) if (put('counter', u + 1, backV - (D > 4 ? 1 : 0), facing.front, [[u, backV - (D > 4 ? 1 : 0)], [u + 1, backV - (D > 4 ? 1 : 0)], [u + 2, backV - (D > 4 ? 1 : 0)]])) break;
      if (D > 4) for (let u = 0; u < W; u += 2) put('barrel', u, backV, 0, [[u, backV]], 0.5, 0.5);
      // (a row of tables every fourth cell: a bench either side of each, and an aisle to walk down between one row's
      // back bench and the next row's front one; owner 2026-11-14, "need to be able to walk between these seats")
      for (let v = 1; v + 1 < D - 1; v += 4) for (let u = 0; u + 1 < W; u += 3) {
        if (u <= du && du <= u + 1) continue;
        // (the table lies along its two cells, so the benches fit either side of it)
        if (put('table', u, v, facing.front, [[u, v], [u + 1, v]])) {
          put('bench', u, v + 1, facing.front, [[u, v + 1], [u + 1, v + 1]], 0.5, 0.5, false);
          if (v - 1 >= 0) put('bench', u, v - 1, facing.back, [[u, v - 1], [u + 1, v - 1]], 0.5, 0.5, false);
        }
      }
    } else if (role === 'shop' && ground) {
      const cv = Math.min(D - 2, Math.max(1, Math.floor(D / 2)));
      const cells: [number, number][] = [];
      for (let u = 0; u < W; u++) if (Math.abs(u - du) > 0) cells.push([u, cv]);
      // Counter in two runs either side of the walkway
      const leftRun = cells.filter(([u]) => u < du), rightRun = cells.filter(([u]) => u > du);
      if (leftRun.length >= 2) put('counter', leftRun[0][0], cv, facing.front, leftRun.slice(-3));
      if (rightRun.length >= 2) put('counter', rightRun[0][0], cv, facing.front, rightRun.slice(0, 3));
      for (let u = 0; u < W; u += 2) put('shelves', u, backV, facing.front, [[u, backV]]);
      put('crate', nearU, 0, 0, [[nearU, 0]]);
      put('barrel', awayU, 0, 0, [[awayU, 0]]);
      put('rug', du, cv, facing.front, [[du, cv]], 0.5, 0.5, false, h.tint);
    } else if (role === 'chapel' && ground) {
      // An altar against the back wall with candles on it, and benches in rows either side of the aisle, facing it
      const au = Math.max(0, Math.min(W - 2, du));
      if (put('table', au, backV, facing.front, [[au, backV], [au + 1, backV]])) {
        const [a0, a1] = [F.cell(au, backV), F.cell(au + 1, backV)];
        out.furn.push({ item: 'candles', x: (a0[0] + a1[0]) / 2 + 0.5, y: y + 0.8, z: (a0[1] + a1[1]) / 2 + 0.5, ry: 0, altar: true });
      }
      for (let v = backV - 2; v >= 1; v -= 2) {
        if (du >= 2) put('bench', 0, v, facing.back, [[du - 2, v], [du - 1, v]], 0.5, 0.5, false);
        if (du + 2 < W) put('bench', du + 1, v, facing.back, [[du + 1, v], [du + 2, v]], 0.5, 0.5, false);
      }
    } else if (role === 'bank' && ground) {
      // A bank: the public side by the door, a counter across the room with a gap at the far end for
      // the clerks, and behind it the strongboxes, the ledgers, the clerk's desk and the vault door in
      // the back wall. Whoever comes in does their business at the counter, straight ahead of the door.
      const cv = Math.min(2, D - 2);
      for (let u = awayU === 0 ? 1 : 0; u + 2 < W; u += 3) {
        if ([u, u + 1, u + 2].includes(awayU)) continue;
        put('counter', u + 1, cv, facing.front, [[u, cv], [u + 1, cv], [u + 2, cv]]);
      }
      // The vault as near the middle of the back wall as the stairs allow, the strongboxes either side of it
      let vu = -1;
      for (let o = 0; o < W && vu < 0; o++) for (const u of [du - o, du + o]) if (vu < 0 && u >= 0 && u + 1 < W && put('vault', u, backV, facing.front, [[u, backV], [u + 1, backV]])) vu = u;
      let boxes = 0;
      for (let o = 1; o < W && boxes < 4; o++) for (const u of [vu - o, vu + 1 + o]) if (boxes < 4 && u >= 0 && u < W && put('strongbox', u, backV, facing.front, [[u, backV]])) boxes++;
      if (backV - 1 > cv) {
        put('desk', awayU === rightU ? W - 3 : 1, backV - 1, facing.front, [[awayU === rightU ? W - 3 : 1, backV - 1], [awayU === rightU ? W - 2 : 2, backV - 1]]);
        put('shelves', nearU, backV - 1, towardsAway, [[nearU, backV - 1]]);
      }
      put('shelves', awayU, backV, facing.front, [[awayU, backV]]);
      // The public side: a bench along the wall to wait on, a rug at the door
      if (cv >= 2) put('bench', nearU, 0, towardsAway, [[nearU, 0], [nearU, 1]], 0.5, 0.5, false);
      put('rug', du, 0, facing.front, [[du, 0]], 0.5, 0.5, false, h.tint);
    } else if (role === 'office' && ground) {
      put('desk', Math.max(0, du - 1), backV - (D > 3 ? 1 : 0), facing.front, [[Math.max(0, du - 1), backV - (D > 3 ? 1 : 0)], [Math.max(0, du - 1) + 1, backV - (D > 3 ? 1 : 0)]]);
      put('shelves', awayU, backV, facing.front, [[awayU, backV]]);
      put('shelves', nearU, backV, facing.front, [[nearU, backV]]);
      put('chest', awayU, 1, towardsAway, [[awayU, 1]]);
      put('stool', du, backV - (D > 3 ? 2 : 1), facing.back, [[du, backV - (D > 3 ? 2 : 1)]], 0.5, 0.5, false);
      put('rug', du, Math.floor(D / 2), facing.front, [[du, Math.floor(D / 2)]], 0.5, 0.5, false, h.tint);
    } else if ((role === 'workshop' || role === 'store') && ground) {
      if (role === 'workshop') put('desk', awayU === rightU ? W - 2 : 0, backV, facing.front, [[awayU === rightU ? W - 2 : 0, backV], [awayU === rightU ? W - 1 : 1, backV]]);
      for (let u = 0; u < W; u++) for (let v = 0; v < D; v++) {
        if (Math.abs(u - du) <= 0 || (u > 0 && u < W - 1 && v > 0 && v < D - 1)) continue;
        put(hashi(u + h.x0, v + h.z0) < 0.5 ? 'crate' : 'barrel', u, v, hashi(u, v) * 3, [[u, v]]);
      }
      put('shelves', du === 0 ? 1 : 0, backV, facing.front, [[du === 0 ? 1 : 0, backV]]);
    } else {
      // A home, in one of four ways, so no two neighbours' kitchens are the same: a table room
      // (table, stools and dresser), a parlour (a writing desk and chair, shelves, a rug), a kitchen
      // (a worktop by the hearth, a table with benches, barrels) or a reading room (shelves along
      // the back, and a chair). Beds go upstairs if there is one.
      if (ground) {
        if (!hearthAtChimney()) if (!put('hearth', awayU, backV, awayFacing, [[awayU, backV]])) put('hearth', awayU, Math.max(0, backV - 1), awayFacing, [[awayU, Math.max(0, backV - 1)]]);
        const plan = seed < 0.34 ? 'table' : seed < 0.56 ? 'parlour' : seed < 0.8 ? 'kitchen' : 'reading';
        const tv = Math.max(1, Math.min(D - 2, Math.floor(D / 2)));
        let tu = du + 1 < W - 1 ? du + 1 : du - 2;
        if (tu < 0) tu = 0;
        const inward = nearU === leftU ? 1 : -1;
        if (plan === 'table') {
          if (W >= 3 && D >= 3 && put('table', tu, tv, facing.front, tu + 1 < W ? [[tu, tv], [tu + 1, tv]] : [[tu, tv]])) {
            put('rug', tu, tv, facing.front, [[tu, tv]], 1, 0.5, false, h.tint);
            put('stool', tu, tv + 1, facing.front, [[tu, tv + 1]], 0.5, 0.35, false);
            put('stool', tu + 1, tv - 1, facing.back, [[tu + 1, tv - 1]], 0.5, 0.65, false);
          }
        } else if (plan === 'parlour') {
          // The desk against the back wall on the near side, a chair at it, candles on it, shelves by it
          const a = nearU, b = nearU + inward;
          if (b >= 0 && b < W && put('desk', a, backV, facing.front, [[a, backV], [b, backV]])) {
            put('chair', Math.min(a, b), backV - 1, facing.back, [[Math.min(a, b), backV - 1]], 1, 0.5, false);
            out.furn.push({ item: 'candles', x: (F.cell(a, backV)[0] + F.cell(b, backV)[0]) / 2 + 0.5, y: y + 0.82, z: (F.cell(a, backV)[1] + F.cell(b, backV)[1]) / 2 + 0.5, ry: 0 });
          }
          put('shelves', nearU + inward * 2, backV, facing.front, [[nearU + inward * 2, backV]]);
          put('rug', Math.floor(W / 2), tv, facing.front, [[Math.floor(W / 2), tv]], 0.5, 0.5, false, h.tint);
          put('chest', nearU, Math.max(1, tv - 1), towardsAway, [[nearU, Math.max(1, tv - 1)]]);
        } else if (plan === 'kitchen') {
          // A worktop along the back by the hearth, the table out in the room with a bench each side
          const cu = awayU === rightU ? Math.max(0, W - 4) : 1;
          put('counter', cu + 1, backV, facing.front, [[cu, backV], [cu + 1, backV], [cu + 2, backV]].filter(([u]) => u >= 0 && u < W) as [number, number][]);
          if (W >= 3 && D >= 4 && put('table', tu, tv, facing.front, tu + 1 < W ? [[tu, tv], [tu + 1, tv]] : [[tu, tv]])) {
            put('bench', tu, tv + 1, facing.front, [[tu, tv + 1], [tu + 1, tv + 1]].filter(([u]) => u < W) as [number, number][], 0.5, 0.5, false);
            put('bench', tu, tv - 1, facing.back, [[tu, tv - 1], [tu + 1, tv - 1]].filter(([u]) => u < W) as [number, number][], 0.5, 0.5, false);
          }
          put('barrel', awayU, 0, 0, [[awayU, 0]]);
          put('crate', awayU, 1, 0, [[awayU, 1]]);
        } else {
          // Books: shelves along the back wall, a chair turned to the hearth
          // (some houses with a proper bookcase and a wing chair: data/furnishings.ts)
          for (let u = 0; u < W; u++) if (u !== awayU) put(seed > 0.55 && u % 2 === 0 ? 'f_bookcase' : 'shelves', u, backV, facing.front, [[u, backV]]);
          put(seed > 0.3 ? 'f_armchair' : 'chair', Math.floor(W / 2), tv, towardsAway, [[Math.floor(W / 2), tv]], 0.5, 0.5, false, h.tint);
          put('rug', Math.floor(W / 2), tv, facing.front, [[Math.floor(W / 2), tv]], 0.5, 0.5, false, h.tint);
        }
        if (plan !== 'reading') put('dresser', nearU, backV, facing.front, [[nearU, backV]]) || put('dresser', nearU, Math.max(0, backV - 1), towardsAway, [[nearU, Math.max(0, backV - 1)]]);
        put('barrel', nearU, 0, 0, [[nearU, 0]]);
        if (seed < 0.5 && plan !== 'kitchen') put('crate', awayU, 0, 0, [[awayU, 0]]);
      }
      if (topFloor || (ground && h.floors === 1)) {
        // Beds along the side walls, heads to the back wall, a chest at the foot
        const bedCells = (u: number): [number, number][] => [[u, backV], [u, backV - 1]];
        if (D >= 3) {
          if (put('bed', awayU, backV - 1, facing.front, bedCells(awayU))) put('chest', awayU, backV - 2, facing.front, [[awayU, backV - 2]]);
          if (!ground && W >= 4) put('bed', nearU, backV - 1, facing.front, bedCells(nearU));
        } else put('chest', awayU, backV, facing.front, [[awayU, backV]]);
        if (!ground) {
          put(seed > 0.6 ? 'f_wardrobe' : 'dresser', Math.floor(W / 2), backV, facing.front, [[Math.floor(W / 2), backV]]);
          put('rug', Math.floor(W / 2), Math.floor(D / 2), facing.front, [[Math.floor(W / 2), Math.floor(D / 2)]], 0.5, 0.5, false, h.tint);
        }
      }
    }
    if (!ground && role !== 'home') {
      // Upper floors of inns and shops: beds for guests or the family above the shop
      for (let u = 0; u < W; u += 2) if (D >= 3) put('bed', u, backV - 1, facing.front, [[u, backV], [u, backV - 1]]);
      put('chest', du, 0, facing.back, [[du, 0]]);
    }
  }
  // An invisible ceiling over the top floor, where the roof (a model, not blocks) is all there is:
  // it's what tells the game you're indoors up there (windows you can see out of, the camera kept
  // under the beams). Four blocks over the floor, out of reach of a jump.
  for (let z = h.z0 + 1; z < h.z0 + h.d - 1; z++) for (let x = h.x0 + 1; x < h.x0 + h.w - 1; x++) out.blocks.push([x, h.base + h.floors * 4, z, 'barrier']);
  return out;
}

/**
 * The chimney's wall cell: the middle of a gable end (the walls across the ridge), on the end
 * without the door, so the stack rises past the gable and the hearth stands inside against it.
 */
export function chimneyCell(h: Pick<HouseShape, 'x0' | 'z0' | 'w' | 'd' | 'door'>): [number, number] {
  const { x0, z0, w, d } = h;
  const alongX = w >= d; // the ridge runs along the longer side
  if (alongX) return h.door === 'w' ? [x0 + w - 1, z0 + Math.floor(d / 2)] : [x0, z0 + Math.floor(d / 2)];
  return h.door === 'n' ? [x0 + Math.floor(w / 2), z0 + d - 1] : [x0 + Math.floor(w / 2), z0];
}

/** Where the open door leaf stands: against the jamb, swung into the room. */
export function openDoorPlace(h: HouseShape): { x: number; z: number; ry: number } {
  const F = frame(h);
  const [nx, nz] = F.out;
  // Tangent along the wall, and the hinge side: the jamb nearer the house's corner
  const tx = -nz, tz = nx;
  const cx = h.doorX + 0.5, cz = h.doorZ + 0.5;
  return { x: cx + tx * 0.42 - nx * 0.5, z: cz + tz * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) };
}
