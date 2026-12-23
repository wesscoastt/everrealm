import { B } from './blocks';
import { caveKit, type CaveTheme } from './caves';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site, SiteActivity } from './sites';

// THE BONE GALLERY (gd-bones: data/serraDungeons.ts): lava tubes under the Burnt Reach, a morning's walk from Cullet, and in
// them the oldest bones in Serra: a dragon older than the Old Mother by more years than the Old Mother is older than you.
// The people who lived here before anybody wrote anything down walled the tubes with the bones of everything she'd eaten.
//
// In its own frame x runs east from the mouth, z south. East through the Hand to the Smithy, where the fire beetles are;
// south to the cutting room, where Casper Thole's men have been sawing; through the skull; and into the Ribs.

export const BONE_HALLS = { x: 1046, z: 10838, f: -14 };
/** The mouth of the tube, out on the lava north-east of Cullet, and how high it stands. */
export const BONE_DOOR = { x: 1104.5, y: 30, z: 10862.5 };
/** What there is to get behind in the Ribs when she breathes: the four thickest (local x, z, radius). */
export const RIB_STUBS: [number, number, number][] = [[102, 28, 2.2], [126, 28, 2.2], [102, 52, 2.2], [126, 52, 2.2]];

interface Setter { set(x: number, y: number, z: number, id: number): void }

/** Out on the Reach: a hump of black rock with a way in, and the jawbone somebody's set up either side of it. */
export function buildBoneDoor(O: Setter, s: Site, base: number): void {
  const X = Math.floor(BONE_DOOR.x), Z = Math.floor(BONE_DOOR.z) - 2;
  for (let dx = -8; dx <= 8; dx++) for (let dz = -9; dz <= 0; dz++) {
    const d = Math.hypot(dx / 8, (dz + 4.5) / 5), top = Math.round((1 - d * d) * 7.5 + hash2(X + dx, Z + dz, 9401) * 1.4);
    if (top < 1 || d > 1) continue;
    for (let y = -1; y < top; y++) { const inside = Math.abs(dx) <= 2 - (y > 2 ? 1 : 0) && y >= 0 && y < 4 && dz > -5; O.set(X + dx, base + y, Z + dz, inside ? B.Air : dz === -5 && Math.abs(dx) < 3 && y < 4 ? B.Blackstone : hash2(X + dx, y * 7 + dz, 9402) > 0.93 ? B.Emberstone : B.Basalt); }
  }
  for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) { const t = i / 7, x = X + Math.round(sd * (5 - t * t * 4.2)), y = base + i; O.set(x, y, Z + 1, B.WhaleBone); if (i < 5) O.set(x + sd, y, Z + 1, B.WhaleBone); }
  s.props.push({ t: 'crate', x: X + 6.5, y: base, z: Z + 3.5, ry: 0.4 }, { t: 'crate', x: X + 7.6, y: base, z: Z + 2.2, ry: 1.1 }, { t: 'cart', x: X - 6.5, y: base, z: Z + 3.5, ry: 0.4 }, { t: 'lantern', x: X + 3.5, y: base, z: Z + 2.5 },
    { t: 'sign', x: X - 3.4, y: base, z: Z + 3, ry: 0, text: 'C. THOLE\nBone, horn & ivory\nBy the pound' }, { t: 'glow', x: X + 0.5, y: base + 2, z: Z - 3, r: 5, color: '#ff8a40', lit: true });
}

export function buildBoneHalls(O: Setter, s: Site): void {
  const { x: OX, z: OZ, f: F } = BONE_HALLS;
  const TUBE: CaveTheme = { wall: B.Basalt, wall2: B.ColumnBasalt, band: B.Emberstone, floor: B.Basalt, floor2: B.Ash, spike: B.Basalt, rubble: B.Basalt, light: '#ff9a50' };
  const FIRE: CaveTheme = { wall: B.Basalt, wall2: B.Basalt, band: B.Emberstone, floor: B.Ash, floor2: B.Emberstone, spike: B.Basalt, rubble: B.Emberstone, light: '#ff7a30' };
  const BONE: CaveTheme = { wall: B.BoneWall, wall2: B.BoneWall, band: B.Basalt, floor: B.Ash, floor2: B.Basalt, spike: B.WhaleBone, rubble: B.WhaleBone, light: '#ffd8a0' };
  const RIBS: CaveTheme = { wall: B.Basalt, wall2: B.ColumnBasalt, band: B.BoneWall, floor: B.Ash, floor2: B.Ash, spike: B.Basalt, rubble: B.WhaleBone, light: '#ffe0b8' };
  const k = caveKit(O, s.props, OX, OZ, F);
  const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
  const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
  const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });
  const put = (x: number, y: number, z: number, b: number) => O.set(OX + x, y, OZ + z, b);
  /** A bone from a to b, thick in blocks, with a knuckle at each end, only where there's air or a floor to lie on. */
  const bone = (a: [number, number, number], b: [number, number, number], r: number, knob = 0.8) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.ceil(L * 2);
    for (let i = 0; i <= n; i++) { const t = i / n, R = r + (t < 0.12 || t > 0.88 ? knob : 0), c = a.map((v, q) => v + (b[q] - v) * t); for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) { const x = Math.round(c[0] + dx), y = Math.round(c[1] + dy), z = Math.round(c[2] + dz); if (Math.hypot(x - c[0], y - c[1], z - c[2]) <= R && y >= 0) put(x, F + y, z, B.WhaleBone); } }
  };

  // ---- The halls
  k.chamber(5, 0, 6, 6, 8, TUBE, { name: 'The mouth' });
  k.tunnel([[10, 0], [22, 0]], 7, 7, TUBE);
  k.chamber(35, 0, 15, 12, 12, BONE, { round: true, name: 'The Hand' });
  k.tunnel([[49, 0], [60, 0]], 5, 6, BONE, { mine: true, frame: B.WhaleBone });
  k.chamber(74, 0, 16, 13, 15, FIRE, { name: 'The Smithy' });
  k.tunnel([[74, 12], [74, 24]], 6, 6, TUBE);
  k.chamber(74, 36, 15, 12, 11, BONE, { round: true, name: 'The cutting room' });
  k.tunnel([[60, 36], [52, 36]], 5, 6, TUBE); k.chamber(47, 36, 6, 6, 7, BONE, { round: true, name: 'The tooth fairy' });
  k.tunnel([[87, 38], [98, 40]], 7, 7, BONE, { mine: true, frame: B.WhaleBone });
  k.chamber(114, 40, 23, 21, 21, RIBS, { round: true, pillars: RIB_STUBS, name: 'The Ribs' });
  for (const [x, z] of [[2, -5], [8, 5], [16, 4], [24, -7], [45, -7], [24, 7], [45, 7], [54, 0], [64, -8], [84, -8], [64, 8], [84, 8], [74, 18], [64, 28], [84, 28], [64, 44], [84, 44], [47, 31], [92, 36], [96, 28], [96, 52], [131, 28], [131, 52]] as const) k.lamp(x, z);
  k.finish({ spikes: 0.03, rubble: 0.09 });

  // ---- The Hand: four fingers and a thumb, lying where they fell, each joint as long as a cart; an iron plate let in at three
  for (const [x0, z0, dx, dz, n] of [[27, -8, 6.2, 0.9, 3], [26, -4, 6.4, 0.3, 3], [27, 5, 6.3, -0.2, 3], [28, 9, 5.6, -0.6, 3]] as const) for (let i = 0; i < n; i++) bone([x0 + dx * i, 0.6, z0 + dz * i], [x0 + dx * i + dx * 0.72, 0.6, z0 + dz * i + dz * 0.72], 0.8, 0.5);

  // ---- The Smithy: cracks with fire in them, and the beetles' heaps of shell and slag
  for (let i = 0; i < 5; i++) { let x = 64 + i * 5, z = -9 + (i % 3) * 3; for (let q = 0; q < 15; q++) { if (k.isOpen(OX + x, F, OZ + z)) put(x, F - 1, z, B.Emberstone); hash2(q, i, 9403) > 0.5 ? z++ : (x += hash2(q, i, 9404) > 0.5 ? 1 : -1); } }
  for (const [x, z] of [[64, -6], [85, 5], [82, -8]] as const) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { const h = Math.round(2.6 - Math.hypot(dx, dz) + hash2(x + dx, z + dz, 9405)); for (let y = 0; y < h; y++) if (k.isOpen(OX + x + dx, F + y, OZ + z + dz)) put(x + dx, F + y, z + dz, y === h - 1 ? B.Emberstone : B.Ash); }
  P('glow', 74, F + 2, 0, { r: 14, color: '#ff7a30', lit: true }); P('motes', 74, F + 3, 0, { r: 12, h: 9, color: '#ffa050' });

  // ---- The cutting room: Thole's benches, a rib across two trestles half sawn, crates with labels on
  bone([69, 1.6, 40], [79, 1.6, 40], 0.9, 0.4); for (const x of [70, 78]) put(x, F, 40, B.Timber);
  for (const [x, z, r] of [[64, 31, 0.2], [65.4, 30.4, 0.9], [83, 41, 0.3], [84.2, 39.8, 1.2], [82.6, 43, 0]] as const) P('crate', x, F, z, { ry: r });
  P('bench', 74, F, 45, { ry: Math.PI, len: 3 }); P('desk', 66, F, 42, { ry: 0.8 }); P('furn', 81, F, 30, { item: 'f_weaponrack', ry: -0.6 }); P('cart', 70, F, 30, { ry: 0.3 });
  P('sign', 66, F, 28.6, { ry: 0.4, text: 'TEETH: 9 marks lb\nRIBS: ask\nDust is swept up & SOLD' });
  // ---- The side chamber: her teeth, in a ring, as somebody very long ago set them, with one gap
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.5; if (i === 8) continue; const x = 47 + Math.cos(a) * 4.4, z = 36 + Math.sin(a) * 4.4; if (x > 50 && Math.abs(z - 36) < 2.6) continue; for (let y = 0; y < 2 + (i % 2); y++) put(Math.round(x), F + y, Math.round(z), B.WhaleBone); }
  P('glow', 47, F + 2, 36, { r: 6, color: '#ffe8c0', lit: true });

  // ---- The skull, across the way in to the Ribs: you go in at the mouth, under the teeth
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 88 + i * 2, z = Math.round(38 + (x - 87) * 0.18 + sd * 3.4); for (let y = 6; y > 6 - 2 - (i % 2); y--) if (k.isOpen(OX + x, F + y, OZ + z)) put(x, F + y, z, B.WhaleBone); }

  // ---- The Ribs: eleven pairs, springing off a spine that runs along the roof, and the floor of ash under them
  for (let x = 96; x <= 132; x++) { const y = 19 - Math.round(Math.abs(x - 114) * 0.16); for (let dz = -1; dz <= 1; dz++) for (let q = 0; q < 2; q++) if (k.isOpen(OX + x, F + y + q - 1, OZ + 40 + dz)) put(x, F + y + q - 1, 40 + dz, (x % 3 === 0 && q === 0) || dz === 0 ? B.WhaleBone : B.BoneWall); }
  for (let i = 0; i < 9; i++) { const x = 98 + i * 4, w = 17.5 * Math.sqrt(Math.max(0.1, 1 - ((x - 114) / 24) ** 2)); for (const sd of [-1, 1]) for (let q = 0; q <= 60; q++) { const a = (q / 60) * Math.PI * 0.5, z = 40 + sd * Math.sin(a) * w, y = 18 - Math.abs(x - 114) * 0.16 - (1 - Math.cos(a)) * 17.6; if (y < 0 || (x < 101 && Math.abs(z - 40) < 5)) continue; for (let e = 0; e < 2; e++) { const Y = Math.round(y + e * 0.5), Z = Math.round(z + sd * e * 0.6); if (k.isOpen(OX + x, F + Y, OZ + Z) || Y > 1) put(x, F + Y, Z, B.WhaleBone); } } }
  P('glow', 114, F + 8, 40, { r: 20, color: '#ffe0b8', lit: true }); P('shaft', 118, F + 18, 40, { h: 18, r: 3.4, color: '#ffe8c8' }); P('motes', 114, F + 5, 40, { r: 18, h: 13, color: '#f4e4c4' });

  const act: SiteActivity = {
    kind: 'group', arrive: at(3, 0), exit: at(1, 0),
    packs: [
      [mob(16, -1, 'bg_cutter'), mob(18, 1, 'bg_packer'), mob(19, -1, 'bg_cutter')],
      [mob(55, 0, 'bg_beetle'), mob(58, 1, 'bg_beetle')],
      [mob(74, 16, 'bg_lizard'), mob(73, 20, 'bg_lizard'), mob(75, 21, 'bg_beetle')],
      [mob(48, 34, 'bg_lizard'), mob(48, 39, 'bg_lizard')],
      [mob(101, 40, 'bg_lizard'), mob(103, 37, 'bg_beetle'), mob(103, 43, 'bg_beetle')],
    ],
    bosses: [
      { at: at(76, 0), type: 'bg_queen', crew: [mob(70, -5, 'bg_beetle'), mob(70, 5, 'bg_beetle')] },
      { at: at(74, 35), type: 'bg_thole', crew: [mob(69, 33, 'bg_cutter'), mob(79, 33, 'bg_packer')] },
      { at: at(120, 40), type: 'bg_pale' },
    ],
    chest: at(131, 40), covered: k.covered(),
  };
  s.act = act; s.zones ??= k.zones;
  s.props.push({ t: 'furn', item: 'chest', x: act.chest![0], y: act.chest![1], z: act.chest![2], ry: -Math.PI / 2 });
}
