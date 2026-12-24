// THE NIGHT WASHING (docs/CONTINENT3.md "Side activities": Cane Coast smuggling). Ambry's duty on sugar is more than the sugar costs, and salt
// holms, lighthouses and fever islands can't pay it. So at night the wash-house on the Cane Coast's east shore puts three white sheets on the
// line, and somebody rows a laundry basket out to a ship lying with no lamps lit, past the customs galleys and their lights.
//
// All of it runs off the realm's clock, so everybody in a group sees the same galleys in the same places (game/NightWash.ts). A light that has
// seen somebody stays on them, which is worth knowing if there are two of you and only one basket.

export const WASH = { x: 2870, z: 9384, y: 19 };
/** The jetty's shore end and how far out it goes (east), and the skiff's berth off the end of it, pointing out. */
export const WASH_JETTY = { x: 2896, z: 9388, len: 20 };
export const SKIFF = { x: WASH_JETTY.x + WASH_JETTY.len + 2.5, z: WASH_JETTY.z + 0.5, yaw: Math.PI / 2 };
/** The three posts' worth of line where the white sheets go. */
export const SHEET_LINE = { x: 2884, z: 9374 };

/** A galley's beat: up and down between two places, the seconds there and back, where in that she starts, and how far round her light swings. */
export interface Galley { a: [number, number]; b: [number, number]; period: number; phase: number; swing: number; sweep: number }
/** The customs' seven, the same seven for everybody, whatever they've got in the boat. */
export const GALLEYS: Galley[] = [
  { a: [2982, 9322], b: [2982, 9462], period: 84, phase: 0, swing: 1.5, sweep: 13 },
  { a: [3034, 9560], b: [3052, 9424], period: 80, phase: 0.6, swing: 1.4, sweep: 10 },
  { a: [3100, 9548], b: [3094, 9420], period: 72, phase: 0.2, swing: 1.6, sweep: 11 },
  { a: [3040, 9366], b: [3050, 9226], period: 78, phase: 0.45, swing: 1.5, sweep: 9 },
  { a: [3092, 9330], b: [3170, 9352], period: 58, phase: 0.7, swing: 1.8, sweep: 12 },
  { a: [3112, 9196], b: [3104, 9318], period: 66, phase: 0.3, swing: 1.5, sweep: 8 },
  { a: [3152, 9216], b: [3158, 9312], period: 60, phase: 0.85, swing: 1.4, sweep: 10 },
];
export interface WashRun { id: string; name: string; what: string; ship: { x: number; z: number; yaw: number; name: string }; pay: number; after: number }
/** What goes out, to which ship, for how much, and how many runs you've to have done before Dorcas will give you it. */
export const RUNS: WashRun[] = [
  { id: 'near', name: 'The Pillowcases', what: 'salt, for the Lazaret', after: 0, pay: 90, ship: { x: 3040, z: 9398, yaw: 1.2, name: 'the Quiet Sunday' } },
  { id: 'sheets', name: 'The Double Sheets', what: 'sugar, for Salt Holm', after: 1, pay: 160, ship: { x: 3146, z: 9500, yaw: 0.4, name: 'the Bread and Butter' } },
  { id: 'best', name: 'The Best Tablecloth', what: 'sugar and good lace, for all seven isles', after: 4, pay: 250, ship: { x: 3196, z: 9258, yaw: 2.4, name: 'the Nobody’s Business' } },
];
/** How far ahead of a galley her light falls on the water, how wide it is, and how long you can sit in it before they've counted your oars. */
export const LIGHT = { ahead: 18, r: 9, near: 6, seen: 1.1 };
/** What the customs take off you, and how many runs a day are paid in full (after that it's a third: there's only so much washing). */
export const FINE = 40, FULL_RUNS = 3;
/** Dark enough: the sheets are out from lighting-up time till near dawn. */
export const sheetsOut = (hour: number): boolean => hour >= 19.5 || hour < 5.2;
/** Where a galley is, which way she's heading, and which way her light's pointing when nobody's in it. `t` in seconds. */
export function galleyAt(g: Galley, t: number): { x: number; z: number; yaw: number; light: number } {
  const u = ((t / g.period + g.phase) % 1 + 1) % 1, k = (1 - Math.cos(u * Math.PI * 2)) / 2, out = u < 0.5 ? 1 : -1;
  const x = g.a[0] + (g.b[0] - g.a[0]) * k, z = g.a[1] + (g.b[1] - g.a[1]) * k, base = Math.atan2((g.b[0] - g.a[0]) * out, (g.b[1] - g.a[1]) * out);
  // (she turns end for end, a quarter of the way in from each end of her beat being the turn)
  const edge = Math.min(u, 1 - u, Math.abs(u - 0.5)) / 0.06, turn = edge < 1 ? (1 - edge) * Math.PI / 2 * (u < 0.06 || u > 0.94 ? (u < 0.5 ? -1 : 1) : (u < 0.5 ? 1 : -1)) : 0;
  const yaw = base + turn;
  return { x, z, yaw, light: yaw + Math.sin((t / g.sweep) * Math.PI * 2) * g.swing };
}
