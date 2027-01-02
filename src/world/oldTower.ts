import * as THREE from 'three';
import { B } from './blocks';
import { takeOff, towerCap } from './filmSets';
import { liftOut } from './looseBlocks';
import { CALLIS_FLOOR, CALLIS_SPOTS, CALLIS_TOWERS } from './morrow';
import * as P from './props';
import type { VoxelWorld } from './VoxelWorld';

// The Old Tower of Callis (world/sites.ts liftTower builds it; 13 blocks a side, 66 up): the top of it, which lifts off its keys in
// the storm and is brought back (Act VI, content/actSixB.ts; the film's data/cinematics/oldTower.ts), and the brake in its core.

export const OLD = { x: CALLIS_SPOTS.plaza.x + CALLIS_TOWERS.old.dx, z: CALLIS_SPOTS.plaza.z + CALLIS_TOWERS.old.dz };
export const OLD_BASE = CALLIS_FLOOR, OLD_TOP = OLD_BASE + 66, OLD_CUT = OLD_BASE + 46;
const HALF = 6;
/** Where it broke: no two blocks along the same. */
const broke = (x: number, z: number) => OLD_CUT + Math.floor((Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1) * 3.2 + (Math.sin((x + z) * 0.55) + 1) * 1.6);
const top = (): [number, number, number][] => {
  const c: [number, number, number][] = [];
  for (let x = OLD.x - HALF; x <= OLD.x + HALF; x++) for (let z = OLD.z - HALF; z <= OLD.z + HALF; z++) for (let y = broke(x, z); y <= OLD_TOP; y++) c.push([x, y, z]);
  return c;
};

/** The top of it as one thing, to lift and lean and come home again. It's hung from its west side, the edge it leans over by; `cap` comes
 *  off on its own. (It's put back where it was when the film's done: the brake held.) */
export function towerTop(V: VoxelWorld, blocks: THREE.Material): { o: THREE.Group; cap: THREE.Group; gone: () => void } {
  const l = liftOut(V, top(), blocks), o = new THREE.Group(), cap = towerCap(), off = takeOff('oldTowerCap'), px = OLD.x - HALF, pz = OLD.z + 0.5;
  l.o.position.set(-px, -OLD_CUT, -pz); cap.position.set(HALF + 0.5, OLD_TOP + 0.5 - OLD_CUT, 0);
  o.add(l.o, cap); o.position.set(px, OLD_CUT, pz);
  return { o, cap, gone: () => { l.gone(); off(); } };
}

/** The brake, as the builders left it: a drum as tall as a man with iron teeth round it, chains going up off it into the dark, and a
 *  lever that takes two. `drum` turns about its length (x); `lever` comes down about its end. */
export function brake(): { o: THREE.Group; drum: THREE.Group; lever: THREE.Group; chains: THREE.Group[] } {
  const o = new THREE.Group(), drum = new THREE.Group(), lever = new THREE.Group(), wood = P.flat('#5a4230'), wood2 = P.flat('#47331f'), iron = P.flat('#34363c'), worn = P.flat('#7c828c'), stone = P.flat('#b9b6ae');
  const put = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
  // The frame: two great A's of oak on a stone bed, and the shaft across them
  for (const s of [-1, 1]) {
    put(o, P.box(0.9, 0.5, 4.4), stone, s * 1.75, 0.25, 0);
    for (const k of [-1, 1]) put(o, P.box(0.42, 3.1, 0.42), wood, s * 1.75, 1.85, k * 0.85, -k * 0.5);
    put(o, P.box(0.5, 0.36, 1.9), wood2, s * 1.75, 1.3, 0); put(o, P.box(0.62, 0.6, 0.7), iron, s * 1.75, 2.66, 0);
  }
  drum.position.set(0, 2.66, 0); o.add(drum);
  put(drum, P.cyl(0.16, 0.16, 4.3, 10), worn, 0, 0, 0, 0, 0, Math.PI / 2);
  put(drum, P.cyl(1.35, 1.35, 2.5, 20), wood, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; put(drum, P.box(2.52, 0.1, 0.3), i % 2 ? wood2 : wood, 0, Math.cos(a) * 1.36, Math.sin(a) * 1.36, a); }
  for (const x of [-1.15, 1.15]) {
    put(drum, P.cyl(1.46, 1.46, 0.3, 20), iron, x, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; put(drum, P.box(0.28, 0.34, 0.24), worn, x, Math.cos(a) * 1.58, Math.sin(a) * 1.58, a); }
  }
  // The lever: pinned low at the back, the shoe over the drum, and its long end out where you stand
  lever.position.set(0, 0.78, -2.2); o.add(lever);
  put(lever, P.box(0.34, 0.4, 5.6), wood, 0, 0, 2.6); put(lever, P.box(0.42, 0.48, 0.5), iron, 0, 0, 0.1); put(lever, P.box(0.42, 0.5, 0.36), iron, 0, 0, 3.9);
  put(lever, P.cyl(0.07, 0.07, 1.9, 8), worn, 0, 0.02, 5.2, 0, 0, Math.PI / 2);
  put(lever, P.box(1.9, 0.5, 0.9), wood2, 0, 0.1, 1.15, -0.5);
  // The chains, going up
  const chains = [-0.62, 0.05, 0.7].map((x, k) => {
    const c = new THREE.Group(), ring = new THREE.TorusGeometry(0.15, 0.045, 6, 10), n = 46, m = new THREE.InstancedMesh(ring, k === 1 ? worn : iron, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(0.8, 1.35, 1);
    for (let i = 0; i < n; i++) m.setMatrixAt(i, M.compose(new THREE.Vector3(0, i * 0.3, 0), Q.setFromEuler(E.set(0, i % 2 ? Math.PI / 2 : 0, 0)), S));
    m.frustumCulled = false; m.castShadow = true; c.add(m); c.position.set(x, 2.6, k % 2 ? 1.5 : -1.5); o.add(c); return c;
  });
  return { o, drum, lever, chains };
}

/** Ledger pages, hundreds of them, coming down. */
export function pages(n: number, mid: THREE.Vector3, r: number, h: number): { o: THREE.Group; at: (t: number, k?: number) => void; gone: () => void } {
  const o = new THREE.Group(), g = new THREE.PlaneGeometry(0.3, 0.4), m = new THREE.MeshLambertMaterial({ color: '#f4ecd8', side: THREE.DoubleSide, emissive: '#3a362c' }), mesh = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  mesh.frustumCulled = false; o.add(mesh);
  const rnd = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  return {
    o, gone: () => { g.dispose(); m.dispose(); mesh.dispose(); },
    at: (t, share = 1) => {
      for (let i = 0; i < n; i++) {
        const a = rnd(i, 1) * 6.283, d = Math.sqrt(rnd(i, 2)) * r, y = h * (1 - ((t * (0.05 + rnd(i, 3) * 0.035) + rnd(i, 4)) % 1)), sw = t * (1.1 + rnd(i, 5)) + i;
        V.set(mid.x + Math.cos(a) * d + Math.sin(sw) * 0.9, mid.y + y, mid.z + Math.sin(a) * d + Math.cos(sw * 0.8) * 0.7);
        mesh.setMatrixAt(i, M.compose(V, Q.setFromEuler(E.set(Math.sin(sw) * 0.9 + 1.2, i, Math.cos(sw * 1.3) * 0.8)), S.setScalar(i / n < share ? 1 : 0.0001)));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
