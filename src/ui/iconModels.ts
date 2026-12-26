import * as THREE from 'three';
import { COSTUMES } from '../data/costumes';
import { BUILD_BLOCKS } from '../data/content/buildyard';
import type { ItemDef } from '../data/items';
import { PETS } from '../data/pets';
import { capeTexture } from '../entities/capes';
import { CreatureModel, type CreatureKind } from '../entities/creatures';
import { Humanoid, type Appearance, type WeaponModel } from '../entities/humanoid';
import { BLOCKS } from '../world/blocks';
import { createPropMaterials, furniture, type PropMaterials } from '../world/props';
import { BIG, FISH, fishGeo, type FishLook } from '../world/seaModels';
import { tileTexture } from '../world/textures';
import { FOOD, GARDEN } from './iconFood';
import { Pen, fuse, luck, luma, made, mix, shade, type Ctx, type Do, type Rule } from './iconKit';
import { BY_SHAPE, MUSIC, THINGS, dyepot, gloves, tablet } from './iconThings';

// What every item's picture is a picture of (owner 2026-12-25: "an icon overhaul, especially items: some lack in style and art").
// Furniture, blocks, pets, cloaks, costumes, gloves, instruments and fish are the ones out in the world, set down in front of the
// camera; the rest are built for it, by name (iconFood.ts, iconThings.ts). ui/icons3d.ts takes the picture.

export type ItemPicture = { obj: THREE.Object3D; frame?: THREE.Box3; done?: () => void } | { hat: Partial<Appearance> } | { weapon: WeaponModel };

let M: PropMaterials | null = null;
/** Lets go of what was made for one picture (the colours are shared, and stay). */
const drop = (o: THREE.Object3D) => (): void => o.traverse((n) => { const k = n as THREE.Mesh; if (!k.isMesh) return; k.geometry.dispose(); for (const mt of Array.isArray(k.material) ? k.material : [k.material]) if (mt.userData.own) { (mt as THREE.MeshLambertMaterial).map?.dispose(); mt.dispose(); } });
const own = <T extends THREE.Material>(m: T): T => { m.userData.own = true; return m; };
const turned = (o: THREE.Object3D, x: number, y: number, z = 0): THREE.Group => { const g = new THREE.Group(), h = new THREE.Group(); h.add(o); h.rotation.set(x, y, z); g.add(h); return g; };
const build = (f: Do, c: Ctx): ItemPicture => { let turn: [number, number, number] = [0.2, -0.35, 0]; const obj = made((p) => { const t = f(p, c); if (t) turn = t; }); obj.children[0].rotation.set(...turn); const one = fuse(obj); return { obj: one, done: drop(one) }; };

// The fish that swim in the sea have their own shapes (world/seaModels.ts); these are the ones only a hook brings up
const bars = (z: number, w: number): boolean => Math.abs((z * w) % 1) < 0.5;
const CAUGHT: Record<string, FishLook> = {
  crappie: { long: 0.42, tall: 0.24, wide: 0.09, fin: '#4a5a4a', dorsal: 0.9, tail: 'fan', paint: (x, u, z) => u < -0.4 ? '#eef2ea' : Math.sin(z * 90 + x * 40) * Math.cos(u * 11 + z * 30) > 0.3 ? '#3a4a3a' : '#a8b8a4' },
  catfish: { long: 0.8, tall: 0.24, wide: 0.22, fin: '#4a4a3e', tail: 'fan', nose: 0.75, paint: (_x, u) => u < -0.3 ? '#d8d4b8' : u > 0.4 ? '#4a4a3c' : '#6e6c56' },
  bass: { long: 0.62, tall: 0.24, wide: 0.14, fin: '#5a6a3a', dorsal: 0.8, nose: 0.45, paint: (_x, u, z) => Math.abs(u) < 0.22 && bars(z, 9) ? '#2e3a22' : u > 0.2 ? '#6a7c3e' : '#dcdcb4' },
  salmon: { long: 0.82, tall: 0.22, wide: 0.14, fin: '#6a7684', paint: (x, u, z) => u > 0.35 ? (Math.sin(z * 60 + x * 50) > 0.7 ? '#26323e' : '#5e7284') : u > -0.2 ? '#e0a498' : '#f6eee8' },
  char: { long: 0.6, tall: 0.18, wide: 0.12, fin: '#e8603a', tail: 'fan', paint: (x, u, z) => u < -0.25 ? '#f07a4a' : Math.sin(z * 74 + x * 40) * Math.cos(u * 9 + z * 31) > 0.5 ? '#f4c8b0' : '#3e6a72' },
  pale: { long: 0.72, tall: 0.22, wide: 0.13, fin: '#c8dcec', tail: 'fan', paint: (x, u, z) => Math.sin(z * 74 + x * 40) * Math.cos(u * 9 + z * 31) > 0.5 ? '#a8c8e0' : u < -0.2 ? '#ffffff' : '#dceaf4' },
  clownfish: { long: 0.34, tall: 0.2, wide: 0.1, fin: '#f08030', tail: 'fan', dorsal: 0.6, paint: (_x, _u, z) => [0.24, -0.02, -0.26].some((k) => Math.abs(z - k) < 0.045) ? '#fbf8f0' : [0.24, -0.02, -0.26].some((k) => Math.abs(z - k) < 0.07) ? '#1c1814' : '#f4802a' },
  mahi: { long: 0.9, tall: 0.3, wide: 0.11, fin: '#2a7ac8', dorsal: 0.9, nose: 0.85, paint: (x, u, z) => u > 0.35 ? '#2a9ab0' : Math.sin(z * 50 + u * 30 + x * 9) > 0.8 ? '#2a7ac8' : u > -0.3 ? '#7ac84a' : '#f4d83a' },
  tuna: { long: 0.86, tall: 0.3, wide: 0.22, fin: '#f0c83a', dorsal: 0.6, paint: (_x, u) => u > 0.3 ? '#1e3458' : u > 0 ? '#5a7ca8' : '#e4ecf2' },
  barracuda: { long: 1.05, tall: 0.16, wide: 0.11, fin: '#4a5a62', nose: 0.6, paint: (_x, u, z) => u > 0.15 ? (bars(z, 15) ? '#3a4c56' : '#7a929c') : '#e8eef0' },
  gar: { long: 1.1, tall: 0.17, wide: 0.15, fin: '#7a6a3e', tail: 'fan', nose: 0.35, dorsal: 0.3, paint: (x, u, z) => u < -0.4 ? '#e4dcb4' : Math.sin(z * 60) * Math.cos(u * 14 + x * 20) > 0.2 ? '#8e8050' : '#6a6038' },
  piranha: { long: 0.42, tall: 0.28, wide: 0.13, fin: '#3a3a40', dorsal: 0.5, nose: 0.9, paint: (x, u, z) => u < -0.2 && z > -0.2 ? '#d83a2a' : Math.sin(z * 80 + x * 60 + u * 20) > 0.6 ? '#c8d4dc' : '#6a7a86' },
  huss: { long: 0.95, tall: 0.15, wide: 0.13, fin: '#8a7050', nose: 0.6, paint: (x, u, z) => u < -0.3 ? '#efe6d0' : Math.sin(z * 70 + x * 40) * Math.cos(u * 12) > 0.45 ? '#4a3826' : '#b0946a' },
  spice: { long: 0.5, tall: 0.28, wide: 0.16, fin: '#ff5aa8', dorsal: 1.0, tail: 'fan', paint: (_x, u, z) => bars(z, 7) ? '#ff8a2a' : u < -0.3 ? '#ffd0a0' : '#ff6a1a' },
};
const SWIMS: [RegExp, FishLook | (() => THREE.BufferGeometry)][] = [
  [/shark|gnasher/, BIG.shark], [/stingray|\bray\b/, BIG.ray], [/turtle|snapper/, BIG.turtle], [/minnow/, FISH.minnow.look], [/pale char/, CAUGHT.pale], [/char/, CAUGHT.char], [/trout/, FISH.trout.look], [/pike/, FISH.pike.look], [/mackerel/, FISH.mackerel.look], [/sea bass/, FISH.bass.look], [/perch/, FISH.perch.look], [/crappie/, CAUGHT.crappie], [/catfish/, CAUGHT.catfish], [/bass/, CAUGHT.bass], [/salmon/, CAUGHT.salmon], [/clownfish/, CAUGHT.clownfish], [/mahi/, CAUGHT.mahi], [/tuna/, CAUGHT.tuna], [/barracuda/, CAUGHT.barracuda], [/\bgar\b/, CAUGHT.gar], [/piranha/, CAUGHT.piranha], [/huss/, CAUGHT.huss], [/spicy fish/, CAUGHT.spice], [/herring/, FISH.herring.look],
];
const scales = new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#5a6468', shininess: 30, side: THREE.DoubleSide });
/** The two that aren't shaped like a fish at all, and the flat one. */
const ODD: Rule[] = [
  [/shrimp/, (p, c) => { for (let i = 0; i < 8; i++) { const t = -0.5 + i * 0.42; p.ball(0.19 - i * 0.014, i % 2 ? c.a : shade(c.a, 1.12), Math.cos(t) * 0.38, Math.sin(t) * 0.38, 0, [0.95, 1, 0.8]); if (i > 1 && i < 7) p.rope([[Math.cos(t) * 0.24, Math.sin(t) * 0.24, 0.05], [Math.cos(t) * 0.06, Math.sin(t) * 0.1, 0.08]], 0.02, shade(c.a, 0.75)); } for (const s of [-1, 0, 1]) p.leaf(0.3, 0.13, shade(c.a, 0.85), Math.cos(2.6) * 0.42, Math.sin(2.6) * 0.42, 0, [0, 0, 2.3 + s * 0.4]); p.ball(0.045, '#14100c', 0.42, -0.14, 0.14); for (const s of [0, 1]) p.rope([[0.4, -0.3, 0.05], [0.75, -0.2 + s * 0.15, 0.1], [0.95, 0.2 + s * 0.2, 0.05]], 0.012, shade(c.a, 0.7)); return [0.1, -0.35, 0]; }],
  [/flounder/, (p) => { p.ball(0.5, '#8a7448', 0, 0, 0, [1.15, 0.72, 0.16]); p.ball(0.5, '#a08a5a', 0, 0, -0.01, [1.32, 0.9, 0.05]); p.cut([[-0.5, 0], [-0.86, 0.26], [-0.8, 0], [-0.86, -0.26]], 0.05, '#8a7448'); for (let i = 0; i < 12; i++) p.ball(0.045, i % 3 ? '#5e4c2c' : '#c8a868', Math.sin(i * 2.4) * 0.4 * Math.sqrt(i / 12), Math.cos(i * 2.4) * 0.26 * Math.sqrt(i / 12), 0.075, [1, 1, 0.3]); for (const y of [0.02, 0.17]) { p.ball(0.065, '#c8b080', 0.38, y, 0.08); p.ball(0.03, '#14100c', 0.4, y, 0.14); } p.box(0.1, 0.02, 0.02, '#4a3a22', 0.53, -0.08, 0.05); return [-0.15, -0.4, 0.15]; }],
  [/\beels?\b|conger/, (p, c) => { const gl = /glass/.test(c.n), a = gl ? '#c8dce0 m' : '#4a5240', q: [number, number, number][] = [[-0.62, -0.3, 0], [-0.3, 0.1, 0.1], [0, -0.12, 0], [0.24, -0.3, -0.05], [0.42, 0, 0], [0.24, 0.32, 0.05], [0.5, 0.5, 0]]; p.rope(q, gl ? 0.07 : 0.11, a); p.ball(gl ? 0.08 : 0.13, a, 0.55, 0.52, 0, [1.4, 0.9, 0.9], [0, 0, 0.3]); p.ball(0.025, '#14100c', 0.58, 0.57, 0.1); if (!gl) for (const t of [0.06, -0.06]) p.rope(q.map(([x, y, z]) => [x, y + 0.1, z + t] as [number, number, number]), 0.02, '#6a7450'); return [0.1, -0.25, 0]; }],
  [/creel/, THINGS.find(([re]) => re.test('creel'))![1]],
];

const BEASTS: [RegExp, CreatureKind, object, number][] = [[/hen coop|duchess/, 'chicken', { a: '#a8683a', b: '#e8dcc0', c: '#c8322a' }, 1], [/ewes/, 'sheep', {}, 1], [/dairy cow/, 'cow', {}, 1]];
const beast = (kind: CreatureKind, pal: object, scale = 1, n = 1): ItemPicture => {
  const g = new THREE.Group(); for (let i = 0; i < n; i++) { const m = new CreatureModel(kind, pal, scale); m.root.position.set(i * -0.55 * (kind === 'sheep' ? 1.7 : 1), 0, i * -0.5); m.root.rotation.y = i * 0.4; g.add(m.root); }
  const obj = turned(g, 0.18, 0.75); return { obj, done: drop(obj) };
};

const find = (list: Rule[], n: string): Do | null => list.find(([re]) => re.test(n))?.[1] ?? null;

export function itemModel(d: ItemDef): ItemPicture | null {
  const n = d.name.toLowerCase().replace(/’/g, "'").replace(/^(fine|prize|giant) /, ''), c: Ctx = { a: d.icon.a, b: d.icon.b ?? d.icon.a, n, id: d.id, r: luck(d.id) };
  // ---- the world's own
  if (d.furn && /spyglass/.test(n)) return build((p, q) => { for (const t of [0.4, 2.5, 4.6]) p.cyl(0.035, 0.045, 1.1, '#6e4426', Math.sin(t) * 0.24, -0.5, Math.cos(t) * 0.24, [-Math.cos(t) * 0.42, 0, Math.sin(t) * 0.42]); p.ball(0.09, '#d8a84a m', 0, 0.02, 0); p.at(0, 0.24, 0, [0, 0, -0.35], (g) => { THINGS.find(([re]) => re.test('spyglass'))![1](g, q); }, 0.8); return [0.12, -0.35, 0]; }, c);
  if (d.furn) {
    M ??= createPropMaterials(); const f = furniture(M, d.furn.model, d.furn.tint);
    if (f) { const b = new THREE.Box3().setFromObject(f), s = b.getSize(new THREE.Vector3()), flat = s.y < Math.max(s.x, s.z) * 0.12; const obj = turned(f, flat ? 0.85 : 0.3, /spyglass/.test(n) ? 0.7 : -0.6); return { obj }; }
  }
  if (d.pet && PETS[d.pet]) { const p = PETS[d.pet]; return beast(p.kind, p.pal, p.scale); }
  if (d.capeDesign) {
    const cloth = ({ flame: '#3a2a28', lantern: '#22304a', star: '#1e2848', waves: '#1e4a5e', gull: '#2a4a6a', oak: '#2e4a2a', reed: '#4a5a2e', mushroom: '#4a2e4a', cog: '#6a3a22', anvil: '#5a2a22', peak: '#3a4a5e', key: '#3a2a4a', tower: '#2a2a32', unlit: '#1e1c22' } as Record<string, string>)[d.capeDesign] ?? ['#7a2a24', '#2a4a6a', '#3e5a2e', '#4a2a4a', '#6a4a24', '#24504e'][Math.floor(luck(d.capeDesign)() * 6)];
    const g = new THREE.PlaneGeometry(1, 1.5, 16, 10), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = 0.5 - q.getY(i) / 1.5, w = 0.62 + y * 0.52, x = q.getX(i); q.setXYZ(i, x * w, q.getY(i) + (y > 0.95 ? Math.cos(x * 19) * 0.03 : 0), Math.sin(x * 19) * 0.055 * y + 0.16 * Math.cos(x * 2.6)); } g.computeVertexNormals();
    const p = new Pen(); p.put(g, own(new THREE.MeshLambertMaterial({ map: capeTexture(cloth, '#e6c46a', d.capeDesign), side: THREE.DoubleSide }))); p.rope([[-0.31, 0.72, 0.05], [-0.16, 0.8, 0.17], [0, 0.78, 0.2], [0.16, 0.8, 0.17], [0.31, 0.72, 0.05]], 0.065, shade(cloth, 1.35)); for (const s of [-1, 1]) p.ball(0.07, '#f2c444 m', s * 0.2, 0.74, 0.2);
    const obj = turned(p.g, 0.02, -0.32, 0.04);
    // (the cloak's cloth is shared with everybody wearing it, so it isn't let go)
    return { obj, done: () => g.dispose() };
  }
  if (d.costume && COSTUMES[d.costume]) {
    const h = new Humanoid({ skin: '#c8a688', hair: '#3a2a20', hairStyle: 0, eyes: '#3a3028', tunic: '#6a665e', trim: '#6a665e', trousers: '#4e4a44', boots: '#3a342e', hat: 'none', build: 1, height: 1, age: 0.3, ...COSTUMES[d.costume].look } as Appearance), g = h.root;
    h.setHeld('none'); g.rotation.y = -0.4; g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), H = b.max.y - b.min.y, x = (b.min.x + b.max.x) / 2, w = H * 0.33;
    return { obj: g, frame: new THREE.Box3(new THREE.Vector3(x - w, b.max.y - H * 0.64, b.min.z), new THREE.Vector3(x + w, b.max.y + H * 0.01, b.max.z)) };
  }
  if (d.hat) return { hat: { hat: d.hat } as Partial<Appearance> };
  if (d.instrument && MUSIC[d.instrument]) return build(find(THINGS.filter(([re]) => /carne|cherry/.test(re.source)), n) ?? MUSIC[d.instrument], c);
  const laid = BUILD_BLOCKS.find((b) => b.item === d.id);
  if (laid && BLOCKS[laid.block]) {
    const b = BLOCKS[laid.block], tint = new THREE.Color(...(b.tint ?? [1, 1, 1])), face = (l: number): THREE.Material => own(new THREE.MeshLambertMaterial({ map: tileTexture(l), color: tint, transparent: !!b.seeThrough, alphaTest: b.seeThrough ? 0.1 : 0 })), side = face(b.side), top = face(b.top);
    const obj = turned(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [side, side, top, top, side, side]), 0.52, -0.72); return { obj, done: drop(obj) };
  }
  if (d.armor?.slot === 'hands') { const g = d.armor.look?.gloves ?? d.icon.a, lit = luma(g) < 0.16 ? mix(g, '#9a948c', 0.25) : g; return build(gloves(lit, d.icon.b && d.icon.b !== d.icon.a ? d.icon.b : shade(lit, 1.4), d.armor.weight === 'heavy' ? 'plate' : d.armor.weight === 'light' ? 'cloth' : 'leather', /mitt/.test(n), /fingerless/.test(n)), c); }
  if (d.armor?.slot === 'head' && !d.armor.look) return { hat: { hat: 'hood', hatColor: d.icon.a, tunic: d.icon.a } as Partial<Appearance> };
  // (a named blade that nobody's drawn a shape for: its own two colours on the plain one)
  if (d.weapon && !/fishing|rod|hook|iron$|axe|pin$|crook|fang|tine|bell/.test(n)) { const staff = /staff|sceptre/.test(n); return { weapon: { family: staff ? 'staff' : 'sword', metal: c.a, hilt: '#c8a050', grip: c.b, accent: c.b, guard: 'bar', pommel: 'wheel' } as WeaponModel }; }
  if (d.glyph) return build(tablet(d.icon.a, d.glyph.tier, d.glyph.id), c);
  if (d.dye) return build(dyepot(d.dye.color), c);
  // ---- fish, whole, as they come off the hook
  if (/^raw_|glass_eel/.test(d.id) || (d.icon.shape === 'fish' && d.kind !== 'food')) {
    const odd = find(ODD, n); if (odd) return build(odd, c);
    const hit = SWIMS.find(([re]) => re.test(n))?.[1];
    if (hit) { const big = typeof hit === 'function', m = new THREE.Mesh(big ? hit() : fishGeo(hit), scales), g = new THREE.Group(); g.add(m);
      if (/catfish/.test(n)) { const p = new Pen(g); for (const s of [-1, 1]) for (const k of [0, 1]) p.rope([[s * 0.07, -0.02, 0.36], [s * (0.16 + k * 0.05), -0.06 - k * 0.05, 0.42], [s * (0.2 + k * 0.08), -0.16 - k * 0.04, 0.34]], 0.008, '#3a3a30'); }
      // (a ray and a turtle from above, the rest from the side)
      const hold = turned(g, big && /ray|turtle|snapper/.test(n) ? 0.95 : 0.2, big && /ray|turtle|snapper/.test(n) ? 0.5 : Math.PI / 2 - 0.4), obj = new THREE.Group(); obj.add(hold); hold.rotation.z = big && /ray|turtle|snapper/.test(n) ? 0 : 0.6; return { obj, done: () => m.geometry.dispose() }; }
  }
  for (const [re, kind, pal, s] of BEASTS) if (re.test(n)) return beast(kind, pal, s, /pair|three/.test(n) ? (/three/.test(n) ? 3 : 2) : 1);
  // ---- and what's built for the picture
  const f = (d.kind === 'food' ? find(FOOD, n) ?? find(GARDEN, n) : null) ?? (d.icon.shape === 'bread' && d.kind === 'quest' && /bread|supper/.test(n) ? find(FOOD, n) : null)
    ?? (/\bseed(?!s?pod)|seedlings|sapling|cutting|corms|sets$|runners|rhizomes|cloves|crown$|plugs|canes/.test(n) && d.kind !== 'food' ? find(THINGS, n) : null) ?? (d.kind === 'material' && !/bag of|pearl|barb$/.test(n) ? find(GARDEN.filter(([re]) => !/reek/.test(re.source)), n) : null) ?? find(THINGS, n) ?? (d.kind !== 'food' ? find(GARDEN, n) ?? find(FOOD, n) : find(THINGS, n)) ?? BY_SHAPE[d.icon.shape];
  return f ? build(f, c) : null;
}
/** Whether something has a picture of its own, and isn't falling back on the shape it was painted as (for the checks). */
export const namedPicture = (n0: string): boolean => { const n = n0.toLowerCase().replace(/’/g, "'").replace(/^(fine|prize|giant) /, ''); return !!(find(FOOD, n) ?? find(GARDEN, n) ?? find(THINGS, n)); };
