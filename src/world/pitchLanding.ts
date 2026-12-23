import { B } from './blocks';
import { hash2 } from './noise';

// PITCH LANDING (Act VIII, Cane and Pitch: data/content/actEight.ts). The port over the tar, on the west side of the
// Pitch where the Cane Coast road runs out: a town of driftwood and ship's timber on long legs, because the ground under
// it moves. Nothing here is level with anything else. One wide boardwalk, the Plank, goes out from the shore; two lanes
// cross it; the houses hang off them on platforms of their own, each at the height it was when somebody last jacked it up.
// At the far end is the Lift, a windlass and a frame over an open hole in the crust, where the divers go down for what the
// Pitch gives back. The boilers work on the shore side, where a fire can't reach the walks.
//
// The Plank runs east from the shore. `a` is how far out along it (east), `c` across it (south positive).

/** The shore end of the Plank, and the tar's own top: a stand height (the sea's, world/terrain.ts SEA). */
export const LANDING = { x: 1876, z: 9330, tar: 16 };
/** The Plank's floor: a stand height, three over the tar. */
export const DECK = LANDING.tar + 3;
export const pitchAt = (a: number, c: number) => ({ x: LANDING.x + 0.5 + a, z: LANDING.z + 0.5 + c });
export const LANDING_FLAT = { x: LANDING.x - 14, z: LANDING.z, r0: 18, r1: 30, h: LANDING.tar + 2 };

type House = { id: string; a: number; c: number; w: number; d: number; up: number; wall: number; roof: number; door: 'n' | 's' };
/** The houses: middle, half-width along the Plank, half-depth across it, how far over the deck their floor is, and what
 *  each is patched together from. Every one was built by a different person in a different year. */
export const HOUSES: House[] = [
  { id: 'bell', a: 14, c: -12, w: 6, d: 4, up: 1, wall: B.DarkPlanks, roof: B.Thatch, door: 's' }, // the Sunk Bell, the tavern
  { id: 'caulker', a: 28, c: -10, w: 3, d: 3, up: 0, wall: B.Planks, roof: B.DarkPlanks, door: 's' },
  { id: 'widow', a: 39, c: -11, w: 3, d: 4, up: 2, wall: B.Bamboo, roof: B.Thatch, door: 's' },
  { id: 'chandler', a: 10, c: 10, w: 4, d: 3, up: 0, wall: B.Planks, roof: B.Thatch, door: 'n' },
  { id: 'net', a: 22, c: 12, w: 3, d: 3, up: 1, wall: B.DarkPlanks, roof: B.DarkPlanks, door: 'n' },
  { id: 'clinic', a: 34, c: 11, w: 4, d: 3, up: 0, wall: B.Plaster, roof: B.Thatch, door: 'n' },
];
/** Which way the houses' doors open onto their steps, for the people who stand outside them. */
export const doorOf = (id: string) => { const h = HOUSES.find((x) => x.id === id)!, s = h.door === 's' ? 1 : -1; return pitchAt(h.a, h.c + s * (h.d + 1.6)); };
/** The Lift, at the end of the Plank: the frame over the hole. */
export const LIFT = { a: 54, c: 0 };
/** The second bell, past the Lift: the way down to what's at the bottom (data/serraDungeons.ts gd-pitch). */
export const BELL2 = { a: 63, c: 0 };
/** The boilers' yard, on the shore north of the Plank's foot. */
export const YARD = { a: -14, c: -11 };

export function buildPitchLanding(
  ground: (x: number, z: number) => number,
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; color?: string; lit?: boolean }) => void,
): void {
  const { x: X, z: Z } = LANDING, TAR = LANDING.tar;
  const put = (a: number, y: number, c: number, b: number) => set(X + a, y, Z + c, b);
  const clear = (a: number, c: number, from: number, to: number) => { for (let y = from; y <= to; y++) put(a, y, c, B.Air); };
  /** A leg: ship's timber down through the crust as far as it'll go. */
  const leg = (a: number, c: number, top: number) => { for (let y = TAR - 5; y < top; y++) put(a, y, c, B.OakLog); };
  /** One board of a walk at stand height `f`: mostly old planks, a new one here and there, and now and then one gone. */
  const board = (a: number, c: number, f: number, gone = true) => {
    const h = hash2(X + a, Z + c, 7301);
    if (gone && h > 0.985) return;
    put(a, f - 1, c, h < 0.62 ? B.DarkPlanks : h < 0.94 ? B.Planks : B.Timber);
    clear(a, c, f, f + 4);
  };

  // ---- The Plank: five wide, four steps up from the road, legs every six, a rail of rope posts with gaps where the lanes go
  const lanes = [14, 34], onLane = (a: number) => lanes.some((l) => Math.abs(a - l) <= 2);
  for (let a = -10; a <= 58; a++) for (let c = -2; c <= 2; c++) {
    const f = a < -6 ? Math.min(DECK, LANDING_FLAT.h + Math.max(0, a + 10) * 1) : DECK;
    if (Math.abs(a - LIFT.a) <= 1 && Math.abs(c) <= 1) continue; // the hole
    board(a, c, f, Math.abs(c) === 2);
    if (a >= 0 && a % 6 === 0 && Math.abs(c) === 2) { leg(a, c, DECK - 1); if (!onLane(a) && a < 50) put(a, DECK, c, B.Timber); }
  }
  // ---- The two lanes across it, three wide, out to the last house either side
  for (const l of lanes) for (let c = -9; c <= 9; c++) for (let a = l - 1; a <= l + 1; a++) {
    if (Math.abs(c) <= 2) continue;
    board(a, c, DECK, a !== l);
    if (Math.abs(c) % 5 === 0 && a !== l) leg(a, c, DECK - 1);
  }
  // ---- The walks along the backs of them, from house to house, two wide
  for (const [c0, from, to] of [[-6, 8, 42], [6, 6, 38]] as const) for (let a = from; a <= to; a++) for (const c of [c0, c0 + Math.sign(c0)]) {
    board(a, c, DECK);
    if (a % 7 === 0 && c === c0) leg(a, c, DECK - 1);
  }

  // ---- The houses
  for (const H of HOUSES) {
    const f = DECK + H.up, s = H.door === 's' ? 1 : -1, high = H.id === 'bell' ? 4 : 3;
    for (let a = -H.w; a <= H.w; a++) for (let c = -H.d; c <= H.d; c++) {
      const A = H.a + a, C = H.c + c, edge = Math.abs(a) === H.w || Math.abs(c) === H.d, corner = Math.abs(a) === H.w && Math.abs(c) === H.d;
      if (corner) leg(A, C, f - 1);
      put(A, f - 1, C, edge ? B.Timber : B.Planks);
      for (let y = 0; y < high; y++) {
        const door = c === s * H.d && a === 0 && y < 2, window = y === 1 && !corner && edge && !door && ((Math.abs(c) === H.d && Math.abs(a) === Math.max(1, H.w - 2)) || (Math.abs(a) === H.w && c === 0));
        // a patch of something else wherever a board went and there wasn't another like it
        const patch = hash2(X + A, Z + C * 7 + y, 7302) > 0.86 ? (H.wall === B.DarkPlanks ? B.Planks : B.DarkPlanks) : H.wall;
        put(A, f + y, C, door ? B.Air : corner ? B.OakLog : window ? B.Window : edge ? patch : B.Air);
      }
    }
    // the roof: a single slope down away from the door, over a hand's breadth all round
    for (let c = -H.d - 1; c <= H.d + 1; c++) for (let a = -H.w - 1; a <= H.w + 1; a++) {
      const y = f + high + Math.round((c * s + H.d + 1) * 0.34);
      put(H.a + a, y, H.c + c, H.roof);
      if (Math.abs(a) === H.w && Math.abs(c) <= H.d) for (let yy = f + high; yy < y; yy++) put(H.a + a, yy, H.c + c, H.wall);
      if (c === s * H.d && Math.abs(a) <= H.w) for (let yy = f + high; yy < y; yy++) put(H.a + a, yy, H.c + c, H.wall);
    }
    // the porch and its steps, down to the walk behind it
    for (let c = 1; c <= 3 + H.up; c++) for (const a of [-1, 0, 1]) {
      const C = H.c + s * (H.d + c), fl = Math.max(DECK, f - Math.max(0, c - 2));
      if (Math.abs(C) <= 5) continue;
      put(H.a + a, fl - 1, C, B.Planks); clear(H.a + a, C, fl, fl + 3);
      for (let y = DECK - 1; y < fl - 1; y++) put(H.a + a, y, C, B.Timber);
    }
    prop({ t: 'lantern', ...pitchAt(H.a + 1.2, H.c + s * (H.d + 1.2)), y: f });
  }

  // ---- The Sunk Bell, inside: a bar along the back, two tables, and the bell it's called after, that came up in the Lift
  {
    const H = HOUSES[0], f = DECK + H.up;
    for (let a = -3; a <= 3; a++) put(H.a + a, f, H.c - 2, B.DarkPlanks);
    prop({ t: 'table', ...pitchAt(H.a - 3, H.c + 1), y: f }); prop({ t: 'table', ...pitchAt(H.a + 3, H.c + 1), y: f });
    for (const a of [-5, 5]) prop({ t: 'barrel', ...pitchAt(H.a + a, H.c - 3), y: f });
    put(H.a - 5, f, H.c + 2, B.Copper); put(H.a - 5, f + 1, H.c + 2, B.Copper);
  }

  // ---- The Lift: four legs and a cross-beam over the hole, the windlass beside it, and the tar black and shining below
  for (const [a, c] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) for (let y = TAR - 5; y < DECK + 6; y++) put(LIFT.a + a, y, LIFT.c + c, B.OakLog);
  for (let a = -2; a <= 2; a++) for (const c of [-2, 2]) put(LIFT.a + a, DECK + 6, LIFT.c + c, B.Timber);
  for (let c = -2; c <= 2; c++) put(LIFT.a, DECK + 7, LIFT.c + c, B.Timber);
  for (let y = TAR + 1; y <= DECK + 6; y++) put(LIFT.a, y, LIFT.c, B.Air);
  prop({ t: 'crate', ...pitchAt(LIFT.a + 4.2, 4), y: DECK, ry: 0.4 });
  prop({ t: 'barrel', ...pitchAt(LIFT.a + 4.2, -4), y: DECK });
  // what's come up lately, laid out to drain on the last of the Plank: ribs of something, a cartwheel, a ship's knee
  // ---- A way round the Lift on both sides, two boards wide (its legs stand where the Plank's edges were)
  for (let a = 49; a <= 58; a++) for (const c of [-4, -3, 3, 4]) board(a, c, DECK, false);
  for (let a = 57; a <= 58; a++) for (let c = -2; c <= 2; c++) board(a, c, DECK, false);
  for (const a of [49, 58]) for (const c of [-4, 4]) leg(a, c, DECK - 1);
  // ---- The second bell, on a stage of its own past the Lift, for going the whole way down: it hangs in a frame, its door open
  for (let a = 59; a <= 66; a++) for (let c = -3; c <= 3; c++) { if (Math.hypot(a - BELL2.a, c) < 1.6) { for (let y = TAR; y < DECK; y++) put(a, y, c, y === TAR ? B.TarWet : B.Air); continue; } board(a, c, DECK, false); put(a, DECK - 1, c, (a + c) % 3 ? B.Timber : B.Floorboards); } // (its own timber: on plain boards the dock steps would climb the bell, sites.ts dockSteps)
  for (const [a, c] of [[59, -3], [59, 3], [66, -3], [66, 3]]) { leg(a, c, DECK - 1); for (let y = DECK; y < DECK + 8; y++) put(a, y, c, B.OakLog); }
  for (let a = 59; a <= 66; a++) for (const c of [-3, 3]) put(a, DECK + 8, c, B.Timber);
  for (let c = -3; c <= 3; c++) put(BELL2.a, DECK + 8, c, B.Timber);
  for (let da = -2; da <= 2; da++) for (let dc = -2; dc <= 2; dc++) for (let dy = 0; dy < 5; dy++) {
    const r = Math.hypot(da, dc); if (r > (dy === 4 ? 1.5 : 2.3) || (dy < 4 && dy > 0 && r < 1.5)) continue;
    const door = da === -2 && dc === 0 && (dy === 1 || dy === 2);
    put(BELL2.a + da, DECK + dy - 1, dc, door ? B.Air : dy === 0 ? B.Planks : dy === 2 && (da === 0 || dc === 0) ? B.Glass : B.PipeIron);
  }
  for (let y = DECK + 4; y < DECK + 8; y++) put(BELL2.a, y, 0, B.PipeIron);
  prop({ t: 'lantern', ...pitchAt(59.9, -2), y: DECK }); prop({ t: 'crate', ...pitchAt(65, 2.4), y: DECK, ry: 0.7 });

  // ---- The boilers' yard: four iron kettles on brick, the fires under them, barrels to be filled and barrels to go
  for (let k = 0; k < 4; k++) {
    const a = YARD.a + (k % 2) * 6, c = YARD.c - Math.floor(k / 2) * 6, g = ground(X + a, Z + c);
    for (let da = -1; da <= 1; da++) for (let dc = -1; dc <= 1; dc++) { put(a + da, g - 1, c + dc, B.Cobble); put(a + da, g, c + dc, da === 0 && dc === 0 ? B.Emberstone : B.RedBrick); clear(a + da, c + dc, g + 1, g + 4); }
    put(a, g + 1, c, B.PipeIron);
    prop({ t: 'glow', ...pitchAt(a, c + 1.4), y: g, r: 5, color: '#ff9a40', lit: true });
    prop({ t: 'smoke', ...pitchAt(a, c), y: g + 2 });
    for (const [da, dc] of [[2.4, 0.4], [2.6, -0.8]]) prop({ t: 'barrel', ...pitchAt(a + da, c + dc), y: ground(Math.floor(X + a + da), Math.floor(Z + c + dc)) });
  }
}
