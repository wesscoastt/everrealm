import * as THREE from 'three';
import * as P from './props';
import { addHouseRoof, roofSkin } from './houseRoofs';

// What a cinematic breaks (data/cinematics). Each stands in the world as well, as itself, until the story brings it down.

/** Parts of the towns that come away from them: built by themselves (world/siteProps.ts), so they can be taken off. */
const LOOSE = new Map<string, THREE.Object3D>(), OFF = new Map<string, number>();
const showLoose = (id: string) => { const o = LOOSE.get(id); if (o) o.visible = !OFF.get(id); };
/** A town's put one up. */
export function looseHere(id: string, o: THREE.Object3D): void { LOOSE.set(id, o); showLoose(id); }
/** Somebody wants it gone; the same somebody puts it back. (Counted, as a film and the story may both want it.) */
export function takeOff(id: string): () => void {
  let done = false;
  OFF.set(id, (OFF.get(id) ?? 0) + 1); showLoose(id);
  return () => { if (done) return; done = true; OFF.set(id, Math.max(0, (OFF.get(id) ?? 1) - 1)); showLoose(id); };
}

/** The roof off Stair's fish market, in one piece; its middle's at the top of the posts. */
export function marketRoof(M: P.PropMaterials): THREE.Group {
  const b = new P.Batcher();
  addHouseRoof(b, M, { x: 0, y: 0, z: 0, len: 17, span: 11, ry: 0, mat: 'slate', dormers: 0, open: true });
  return b.build(true);
}

/** The Old Tower's blue cap, at Callis: its own thing, as it comes off in a storm. */
export function towerCap(r = 7.5, h = 9): THREE.Group {
  const o = new THREE.Group(), m = new THREE.Mesh(P.cyl(0.15, r, h, 8), roofSkin('blue')); m.position.y = h / 2; m.castShadow = true; o.add(m);
  // (its underside: boards, and the eight rafters, for when it's seen from there)
  const wood = P.flat('#6a4a32', { emissive: '#1c120a' }), dark = P.flat('#46301f'), disc = new THREE.Mesh(P.cyl(r * 0.97, r * 0.97, 0.12, 8), wood); disc.position.y = -0.04; o.add(disc);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(P.box(r * 1.86, 0.3, 0.34), dark); b.position.y = -0.14; b.rotation.y = (i / 4) * Math.PI; o.add(b); }
  return o;
}

/** Stair's chapel tower: white stone, a belfry, a slate cap and a weathercock. `top` is all of it that falls, hung from the edge it
 *  goes over by (its north side, `cut` blocks up). */
export function chapelTower(): { o: THREE.Group; top: THREE.Group; cut: number; h: number; cock: THREE.Object3D; bell: THREE.Object3D } {
  const W = 4.6, H = 15, cut = 3.2, o = new THREE.Group(), top = new THREE.Group(), stone = P.flat('#e6dfd0'), pale = P.flat('#f3ecdd'), grey = P.flat('#b8b0a2'), dark = P.flat('#2a2622'), slate = P.flat('#4e5560'), slate2 = P.flat('#454b55'), gold = P.flat('#d8a840'), bronze = P.flat('#8a6a34');
  const put = (to: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const q = new THREE.Mesh(P.box(w, h, d), m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = q.receiveShadow = true; to.add(q); return q; };
  // The stump: its plinth, and a door in it
  put(o, W + 0.5, 0.5, W + 0.5, grey, 0, 0.25, 0); put(o, W, cut, W, stone, 0, cut / 2, 0);
  put(o, 1.3, 2.3, 0.12, dark, 0, 1.45, -W / 2 - 0.02); put(o, 1.7, 0.3, 0.2, pale, 0, 2.75, -W / 2 - 0.05);
  const q = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => put(top, w, h, d, m, x, y - cut, z + W / 2, ry);
  q(W, H - cut - 3.4, W, stone, 0, cut + (H - cut - 3.4) / 2, 0);
  // Corner stones, one long and one short, all the way up; bands between the floors
  for (let y = 0; y < H - 0.5; y++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = y % 2 ? 0.9 : 0.6, to = y + 1 <= cut ? o : null; if (to) put(o, l, 0.94, 0.14, pale, sx * (W / 2 - l / 2 + 0.06), y + 0.5, sz * (W / 2 + 0.02)); else if (y >= cut) q(l, 0.94, 0.14, pale, sx * (W / 2 - l / 2 + 0.06), y + 0.5, sz * (W / 2 + 0.02)); }
  for (const y of [5.2, H - 3.5]) q(W + 0.36, 0.34, W + 0.36, pale, 0, y, 0);
  // A slit of a window on each side, and the clock that's always been wrong
  for (const s of [-1, 1]) { q(0.5, 1.8, 0.1, dark, 0, 7.4, s * (W / 2 + 0.01)); q(0.1, 1.8, 0.5, dark, s * (W / 2 + 0.01), 7.4, 0); }
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.16, 20), P.flat('#f6efdc')); face.rotation.x = Math.PI / 2; face.position.set(0, 9.9 - cut, -0.06); top.add(face);
  const hand = (l: number, a: number) => { const h = new THREE.Mesh(P.box(0.1, l, 0.05), dark); h.position.set(Math.sin(a) * l * -0.5, 9.9 - cut + Math.cos(a) * l * 0.5, -0.17); h.rotation.z = a; top.add(h); }; hand(0.5, 1.1); hand(0.78, -2.5);
  // The belfry: four corners, an arch each way, and the bell
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) q(1.15, 3, 1.15, stone, sx * (W / 2 - 0.58), H - 1.9, sz * (W / 2 - 0.58));
  for (const s of [-1, 1]) { q(W, 0.6, 0.7, pale, 0, H - 0.4, s * (W / 2 - 0.35)); q(0.7, 0.6, W, pale, s * (W / 2 - 0.35), H - 0.4, 0); }
  const bell = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.72, 1, 12), bronze); body.position.y = -0.7; bell.add(body); bell.position.set(0, H - 0.7 - cut, W / 2); top.add(bell);
  // The cap, in slate, course on course
  for (let i = 0; i < 9; i++) { const w = (W + 0.9) * (1 - i / 9.3); q(w, 0.52, w, i % 2 ? slate2 : slate, 0, H + 0.1 + i * 0.5, 0); }
  const cock = new THREE.Group(); cock.position.set(0, H + 4.7 - cut, W / 2);
  const c = (w: number, h: number, d: number, x: number, y: number) => { const m = new THREE.Mesh(P.box(w, h, d), gold); m.position.set(x, y, 0); cock.add(m); };
  c(0.08, 1.3, 0.08, 0, 0.5); c(1.2, 0.07, 0.07, 0, 0.7); c(0.62, 0.34, 0.08, 0, 1.3); c(0.2, 0.4, 0.08, 0.34, 1.52); c(0.16, 0.08, 0.06, 0.5, 1.56); c(0.3, 0.55, 0.08, -0.38, 1.5); top.add(cock);
  top.position.set(0, cut, -W / 2); o.add(top);
  o.traverse((m) => { m.castShadow = true; });
  return { o, top, cut, h: H + 6, cock, bell };
}

let smokeTex: THREE.CanvasTexture | null = null;
/** A soft grey puff, dense at the middle and gone at the edge, shared by every fire's smoke. */
export function smokeTexture(): THREE.CanvasTexture {
  if (smokeTex) return smokeTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const c = cv.getContext('2d')!;
  for (let i = 0; i < 5; i++) {
    const x = 32 + Math.cos(i * 2.4) * 8, y = 32 + Math.sin(i * 2.4) * 8;
    const g = c.createRadialGradient(x, y, 0, x, y, 22);
    g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }
  smokeTex = new THREE.CanvasTexture(cv);
  return smokeTex;
}

/** A fire on the ground, `w` across, with its smoke going up (rollSmoke turns that over). No light of its own. */
export function townFire(M: P.PropMaterials, w: number): { o: THREE.Group; smoke: THREE.Sprite[] } {
  // A fire on the ground, len across: flames standing up off burnt timber, the glow of it, and its smoke
  const g = new THREE.Group(), char = P.flat('#1e1814'), coal = P.flat('#3a2418');
  // the ground under it scorched black, wider than the fire
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(w * 0.75, 14), P.flat('#16110e'));
  scorch.rotation.x = -Math.PI / 2; scorch.position.y = 0.03; scorch.scale.set(1, 0.8, 1); g.add(scorch);
  // a ragged sheet of flame, tallest in the middle where the most has fallen, low and broken at the edges
  const n = Math.max(4, Math.round(w * 2.4));
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, k = Math.sqrt(((i * 7) % 11) / 11), r = (w / 2) * k;
    const f = new THREE.Mesh(P.campFlame(), M.fire);
    f.position.set(Math.cos(a) * r, 0.1 + (1 - k) * 0.3, Math.sin(a) * r * 0.8);
    const tall = (1 - k * 0.6) * (2.2 + (i % 4) * 0.6) * Math.min(1.6, 0.7 + w * 0.2);
    f.scale.set(1.3 + (i % 3) * 0.4, tall, 1.3 + (i % 3) * 0.4);
    f.rotation.y = i * 1.7;
    g.add(f);
  }
  // what's burning: rafters and planks down every way, some still leaning up out of it
  for (let i = 0; i < Math.round(w * 2.5); i++) {
    const a = i * 1.9, r = (w / 2) * (((i * 5) % 7) / 7);
    const beam = new THREE.Mesh(P.box(0.24, 0.2, 1.2 + (i % 4) * 0.55), i % 3 ? char : coal);
    beam.position.set(Math.cos(a) * r, 0.14 + (i % 4 === 0 ? 0.5 : 0), Math.sin(a) * r * 0.8);
    beam.rotation.set(i % 4 === 0 ? 0.7 : 0.08 * (i % 3), i * 2.1, i % 5 === 0 ? 0.5 : 0.12);
    g.add(beam);
  }
  const smoke: THREE.Sprite[] = [];
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture(), color: '#4a4440', transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { k: i / 7, top: 9 + w * 2, w: 0.8 + (i % 3) * 0.4 };
    smoke.push(s); g.add(s);
  }
  return { o: g, smoke };
}
/** The smoke rolling up and thinning out, leaning off with the wind off the sea. */
export function rollSmoke(list: THREE.Sprite[], dt: number): void {
  for (const s of list) {
    const u = s.userData as { k: number; top: number; w: number; x?: number; z?: number; faint?: number };
    u.k = (u.k + dt / 7) % 1;
    s.position.y = 0.8 + u.k * u.top;
    s.position.x = (u.x ?? 0) + Math.sin(u.k * 3 + u.w) * 0.6 + u.k * (u.faint ? 0.8 : 2.2); // leaning off with the wind off the sea
    if (u.z !== undefined) s.position.z = u.z;
    s.scale.setScalar(1.2 + u.k * u.w * 2.2);
    (s.material as THREE.SpriteMaterial).opacity = (u.faint ?? 0.55) * Math.sin(u.k * Math.PI);
  }
}

/** (`over`: in front of everything, for what's come down right in front of you, or its own slope cuts it in two.)
 *  Dust going up off something that's just come down: a bank of it along a line, rolling out and thinning. `t` is how long ago. */
export function dustBank(from: THREE.Vector3, to: THREE.Vector3, n: number, size: number, tint = '#cfc4b0', over = false): { o: THREE.Group; at: (t: number) => void } {
  const o = new THREE.Group(), all: { s: THREE.Sprite; d: THREE.Vector3; k: number; p: THREE.Vector3 }[] = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture(), color: tint, transparent: true, opacity: 0, depthWrite: false, depthTest: !over, rotation: i * 1.3 })), a = i * 2.39996, k = ((i * 37) % 17) / 17;
    o.add(s); all.push({ s, k, p: from.clone().lerp(to, (i + 0.5) / n), d: new THREE.Vector3(Math.cos(a), 0.35 + k * 0.7, Math.sin(a)).multiplyScalar(size * (0.5 + k * 0.6)) });
  }
  return { o, at: (t) => { o.visible = t > 0 && t < 9; if (!o.visible) return; const out = 1 - Math.exp(-t * 1.6); for (const q of all) { q.s.position.copy(q.p).addScaledVector(q.d, out).y += t * 0.35; q.s.scale.setScalar(size * (0.5 + out * (1 + q.k))); (q.s.material as THREE.SpriteMaterial).opacity = Math.min(1, t * 9) * 0.8 * Math.max(0, 1 - t / (4.5 + q.k * 4)); } } };
}
/** A town's smoke: a great dark column, leaning. */
export function smokeColumn(size: number, seed: number): { o: THREE.Group; tick: (dt: number) => void } {
  const o = new THREE.Group(), all: THREE.Sprite[] = [];
  for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture(), color: i % 3 ? '#2e2926' : '#453c36', transparent: true, opacity: 0, depthWrite: false, rotation: i * 1.7 + seed })); s.userData.k = i / 22; o.add(s); all.push(s); }
  const tick = (dt: number) => { for (const [i, s] of all.entries()) { const k = (s.userData.k = (s.userData.k + dt / 15) % 1); s.position.set(k * k * size * 5 + Math.sin(k * 7 + i + seed) * size * 0.35, k * size * 8, Math.sin(k * 5 + i * 2) * size * 0.4); s.scale.setScalar(size * (0.9 + k * 3.4)); (s.material as THREE.SpriteMaterial).opacity = Math.min(1, k * 8) * 0.62 * (1 - k); } };
  tick(0); return { o, tick };
}
