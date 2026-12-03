// The market pitches (owner 2026-12-03, on owning a business: "yes do both"): the Charter Market's empty stalls in
// Ansbury, let by the week. Hold one, stock it at your own prices, and anyone passing can buy from it while you're
// away; the takings come to you. It sells through the Exchange's book like a stall at a lot's gate (no cut), so you
// needn't own a lot to keep a shop. The book of who holds which is on the world server (server/pitches.mjs).
//
// Where they stand: world/sites.ts, the Charter Market's two rows of stalls (cx - 12 + i * 8 at cz + 22, facing
// north; cx - 8 + i * 8 at cz + 30, facing south). The stalls at cx - 12 and cx + 12 have keepers already
// (data/npcs.ts), so the pitches are the other five. Ansbury's middle is (820, 300).

export interface Pitch {
  id: string;
  name: string;
  /** The stall's middle. */
  x: number;
  z: number;
}

const CX = 820, CZ = 300;
export const PITCHES: Pitch[] = [
  { id: 'mkt1', name: 'the blue stall, front row', x: CX - 4, z: CZ + 22 },
  { id: 'mkt2', name: 'the green stall, front row', x: CX + 4, z: CZ + 22 },
  { id: 'mkt3', name: 'the green stall, back row', x: CX - 8, z: CZ + 30 },
  { id: 'mkt4', name: 'the yellow stall, back row', x: CX, z: CZ + 30 },
  { id: 'mkt5', name: 'the red stall, back row', x: CX + 8, z: CZ + 30 },
];
export const PITCH_BY_ID = new Map(PITCHES.map((p) => [p.id, p]));

/** A week's rent, in marks. */
export const PITCH_RENT = 60;
/** Paid ahead at most. */
export const PITCH_WEEKS = 4;
