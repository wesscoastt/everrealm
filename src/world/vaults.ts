import { B } from './blocks';

// Stone vaulting for the rooms people built underground (world/drownedAbbey.ts and the like): columns standing against the
// walls of a round room, and from each a rib that follows the roof up to a boss at the crown.

export interface Vault { x: number; z: number; rx: number; rz: number; h: number; n: number; rib?: number; col?: number; boss?: number; cap?: number; /** Turns the first rib off due east, in ribs. */ turn?: number; /** A painted band round the wall: [block, from, to] above the floor. */ band?: [number, number, number]; /** Leaves these sides alone: [x, z, r], for doorways. */ clear?: [number, number, number][] }

export function vault(O: { set(x: number, y: number, z: number, id: number): void }, open: (x: number, y: number, z: number) => boolean, OX: number, OZ: number, F: number, v: Vault): void {
  const col = v.col ?? B.Fluted, rib = v.rib ?? B.Whitestone, clear = (x: number, z: number) => (v.clear ?? []).some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
  const roof = (x: number, z: number) => { let y = F + v.h + 2; while (y > F && !open(OX + x, y, OZ + z)) y--; return y; };
  if (v.band) for (let a = 0; a < 720; a++) {
    const t = (a / 720) * Math.PI * 2;
    for (let d = 0.8; d < 1.12; d += 0.02) {
      const x = Math.round(v.x + Math.cos(t) * v.rx * d), z = Math.round(v.z + Math.sin(t) * v.rz * d);
      if (open(OX + x, F, OZ + z)) continue;
      if (!clear(x, z)) for (let y = F + v.band[1]; y <= F + v.band[2]; y++) if (!open(OX + x, y, OZ + z)) O.set(OX + x, y, OZ + z, v.band[0]);
      break;
    }
  }
  for (let i = 0; i < v.n; i++) {
    const a = ((i + (v.turn ?? 0)) / v.n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let foot: [number, number] | null = null;
    for (let d = 1; d > 0.7; d -= 0.02) { const x = Math.round(v.x + c * v.rx * d), z = Math.round(v.z + s * v.rz * d); if (open(OX + x, F, OZ + z) && open(OX + x, F + 3, OZ + z)) { foot = [x, z]; break; } }
    if (!foot || clear(...foot)) continue;
    const top = roof(...foot);
    for (let y = F; y <= top; y++) O.set(OX + foot[0], y, OZ + foot[1], y === F ? B.Whitestone : y === top ? (v.cap ?? B.CarvedStone) : col);
    for (let d = 0.98; d > 0.04; d -= 0.015) { const x = Math.round(v.x + c * v.rx * d), z = Math.round(v.z + s * v.rz * d); if (x === foot[0] && z === foot[1]) continue; const y = roof(x, z); if (y > F + 3) O.set(OX + x, y, OZ + z, rib); }
  }
  const y = roof(v.x, v.z);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (Math.abs(dx) + Math.abs(dz) < 2) O.set(OX + v.x + dx, y, OZ + v.z + dz, v.boss ?? B.CarvedStone);
  O.set(OX + v.x, y - 1, OZ + v.z, v.boss ?? B.CarvedStone);
}
