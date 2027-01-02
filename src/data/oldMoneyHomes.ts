import type { VerandahHome } from './verandahHomes';
import { MB } from '../world/betterLand';

// Old Money's houses for sale (docs/MUCH_BETTER.md): five modern castles round a private lake, at prices that are a joke, except that Lucius
// Grander will take the money. Bought outright, like Verandah's (game/Game.ts buyVilla). The houses themselves are world/oldMoney.ts.

export interface EstateHome { id: string; name: string; /** The house's walls, in the town's own blocks. */ u0: number; u1: number; v0: number; v1: number; /** Its front door, and which way that faces. */ door: [u: number, v: number]; side: 'n' | 's' | 'e' | 'w'; area: number; price: number; /** What the board says under the price. */ says: string }
export const ESTATE_HOMES: EstateHome[] = [
  { id: 'om1', name: 'Dunearnin', u0: -240, u1: -222, v0: 30, v1: 41, door: [-231, 30], side: 'n', area: 330, price: 1250000, says: 'Moat included. Water extra' },
  { id: 'om2', name: 'The Glass Keep', u0: -207, u1: -194, v0: 30, v1: 41, door: [-201, 30], side: 'n', area: 290, price: 999999, says: 'You could have had a horse' },
  { id: 'om3', name: 'Minimal', u0: -192, u1: -180, v0: 54, v1: 67, door: [-180, 60], side: 'e', area: 130, price: 2400000, says: 'There’s nothing in it. That’s the price' },
  { id: 'om4', name: 'Battlements at Lakeside', u0: -267, u1: -254, v0: 81, v1: 92, door: [-260, 92], side: 's', area: 260, price: 1100000, says: 'Battlements: 214. Bathrooms: 1' },
  { id: 'om5', name: 'The Starter Castle', u0: -205, u1: -198, v0: 83, v1: 91, door: [-202, 91], side: 's', area: 110, price: 640000, says: 'For first-time barons' },
];
/** The same houses as the realm's homes book wants them. */
export const OLD_MONEY_HOMES: (VerandahHome & { says: string })[] = ESTATE_HOMES.map((h) => {
  const out = h.side === 'n' ? [0, -1] : h.side === 's' ? [0, 1] : h.side === 'e' ? [1, 0] : [-1, 0], dx = MB.x + h.door[0] + out[0], dz = MB.z + h.door[1] + out[1];
  return { id: h.id, name: h.name, x0: MB.x + h.u0, z0: MB.z + h.v0, x1: MB.x + h.u1, z1: MB.z + h.v1, base: MB.y, door: [dx, dz], area: h.area, price: h.price, doors: [[dx, dz, Math.atan2(out[0], out[1])]], says: h.says };
});
