import * as THREE from 'three';
import type { Cine, CineProp } from '../../game/Cinema';
import { DRIFT, driftAt, MOUTHPIECE, SEAM } from '../../world/greenSeam';
import * as P from '../../world/props';

// THIRTY-NINE (Act VIII, storySpeakingTube, content/actEightG.ts). Joan's turned the last valve thirty-nine times, and it wants forty.
// She isn't in this. All anybody ever had of her was a voice down a tube, so it's the door, and what she left hanging on it, and
// the girl at the other end with a pencil. Nobody says a word.

const Y = SEAM.y, M = { x: MOUTHPIECE.x, z: MOUTHPIECE.z };
const POST = { x: Math.floor(M.x) + 0.5, z: Math.floor(M.z) + 0.5 };
const OTT: [number, number] = [M.x - 1.4, M.z + 1.2];
const at = (d: number, side: number, y: number): [number, number, number] => { const p = driftAt(d, side); return [p.x, Y + y, p.z]; };
/** When it goes home: three seconds and a bit into the third shot. */
const SEATS = 3.2;
const since = (shot: number, t: number) => (shot < 2 ? -1 : shot > 2 ? 99 : t - SEATS);

/** The plumb line she hung on the bolt. It shivers with the pipe; then the whole place jumps; then it hangs straight. */
const bob: CineProp = {
  id: 'bob', at: at(DRIFT.len - 1.62, 0.3, 0), ry: -DRIFT.a + Math.PI / 2,
  make: () => {
    const o = new THREE.Group(), iron = P.flat('#4a4a50'), brass = new THREE.MeshStandardMaterial({ color: '#d0a858', metalness: 0.6, roughness: 0.35 }), swing = new THREE.Group();
    const put = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, y: number, rx = 0) => { const q = new THREE.Mesh(g, m); q.position.y = y; q.rotation.x = rx; to.add(q); return q; };
    put(o, P.box(0.09, 0.09, 1.1), iron, 1.75).position.z = 0.48; swing.position.y = 1.72; o.add(swing);
    put(swing, P.box(0.014, 0.78, 0.014), P.flat('#e0d2ac'), -0.39); put(swing, P.box(0.05, 0.07, 0.05), P.flat('#e0d2ac'), -0.02);
    put(swing, P.cyl(0.03, 0.065, 0.06, 12), brass, -0.78); put(swing, P.cyl(0.065, 0.065, 0.1, 12), brass, -0.86); put(swing, P.cyl(0.065, 0.004, 0.16, 12), brass, -0.99);
    o.userData.swing = swing; return { o };
  },
  drive: (o, t, shot, k) => {
    const s = o.userData.swing as THREE.Group;
    if (shot < 4) { s.rotation.set(Math.sin(t * 23) * 0.012, 0, Math.sin(t * 19) * 0.016 + Math.sin(t * 2.1) * 0.03); return; }
    const q = k * 6.5, big = Math.exp(-q * 0.62) * 0.3; s.rotation.set(Math.sin(q * 3.5) * big * 0.3, 0, q > 5.4 ? 0 : Math.cos(q * 3.5) * big * Math.min(1, (5.4 - q) * 1.4));
  },
};

/** The heat off the door, from what's behind it; and it goes out. */
const glow: CineProp = {
  id: 'glow', at: at(DRIFT.len - 2.2, -0.6, 0), ry: -DRIFT.a + Math.PI / 2,
  make: () => {
    const o = new THREE.Group(), lamp = new THREE.PointLight('#ff7a34', 14, 9, 1.6); lamp.position.y = 0.5; o.add(lamp); o.userData = { lamp }; return { o };
  },
  drive: (o, t, shot, k) => { (o.userData.lamp as THREE.PointLight).intensity = 14 * (shot < 4 ? 1 : shot > 4 ? 0 : Math.max(0, 1 - k * 1.8)) * (0.88 + Math.sin(t * 9) * 0.07 + Math.sin(t * 23) * 0.05); },
};

/** The dial on the tube's post: a brass case, a white face, ten strokes and a needle on the first of them. */
const dial: CineProp = {
  id: 'dial', at: [POST.x, Y + 2, POST.z], ry: Math.atan2(OTT[0] - POST.x, OTT[1] - POST.z),
  make: () => {
    const o = new THREE.Group(), face = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: '#c89a4a', metalness: 0.6, roughness: 0.4 }), ink = P.flat('#1c1a18'), needle = new THREE.Group();
    const put = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, rz = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, 0, rz); to.add(q); return q; };
    put(o, P.cyl(0.06, 0.09, 0.2, 10), brass, 0, 0.1, 0); face.position.set(0, 0.42, 0.02); face.rotation.x = -0.18; o.add(face);
    put(face, P.cyl(0.3, 0.3, 0.12, 44), brass, 0, 0, 0, Math.PI / 2); put(face, P.cyl(0.255, 0.255, 0.02, 44), P.flat('#f4ecd6', { emissive: '#4a4638' }), 0, 0, 0.06, Math.PI / 2);
    for (let i = 0; i <= 10; i++) { const a = 2.2 - i * 0.44, big = i % 5 === 0; put(face, P.box(big ? 0.022 : 0.012, big ? 0.07 : 0.045, 0.01), i > 7 ? P.flat('#b03a26') : ink, -Math.sin(a) * 0.205, Math.cos(a) * 0.205, 0.075, 0, a); }
    needle.position.z = 0.085; face.add(needle); put(needle, P.box(0.016, 0.21, 0.008), ink, 0, 0.085, 0); put(face, P.cyl(0.026, 0.026, 0.03, 12), brass, 0, 0, 0.09, Math.PI / 2);
    o.userData.needle = needle; return { o };
  },
  drive: (o, t, shot, k) => {
    const q = since(shot, k * 5.6), n = o.userData.needle as THREE.Group;
    // (one, and trembling; then it jumps, and falls, and lies on nothing)
    const v = q < 0 ? 1 + Math.sin(t * 31) * 0.07 + Math.sin(t * 13) * 0.05 : q < 0.14 ? 1 + q * 6 : Math.max(0, 1.84 - (q - 0.14) * 2.6);
    n.rotation.z = 2.2 - v * 0.44;
  },
};

export const THIRTY_NINE: Cine = {
  id: 'thirtyNine', title: 'Thirty-Nine', kicker: 'The last valve', quest: 'storySpeakingTube',
  at: [SEAM.x, Y, SEAM.z], theme: 'deep', bed: 'works', crowd: 0, noBirds: true,
  who: { ott: 'a22_ottilie' },
  names: { ott: 'Ottilie' },
  props: [bob, glow, dial],
  shots: [
    {
      // Her end
      s: 5, from: [POST.x + 1.0, Y + 1.5, POST.z + 2.6], look: [OTT[0] + 0.1, Y + 1.42, OTT[1]], to: [POST.x + 0.75, Y + 1.5, POST.z + 2.3], fov: 36, by: 'black', key: [POST.x + 1.2, Y + 2.3, POST.z + 2.2, 5, '#f4ffdc'],
      cast: { ott: { at: OTT, face: [M.x, M.z], anim: 'read', held: 'book' }, you: { off: true }, comp: { off: true } },
      sound: [[0.9, 'clink', 0.3], [2.1, 'clink', 0.3], [3.3, 'clink', 0.3]],
    },
    {
      // And hers
      s: 5.5, from: at(DRIFT.len - 7.5, -0.5, 1.5), look: at(DRIFT.len, 0.1, 1.15), to: at(DRIFT.len - 5.2, -0.4, 1.4), fov: 42,
      sound: [[1, 'clink', 0.5], [2.8, 'clink', 0.5], [4.4, 'treeFall', 0.35]],
    },
    {
      // What she's been waiting for, all her life
      s: 5.6, from: [POST.x - 0.95, Y + 2.62, POST.z + 1.0], look: [POST.x, Y + 2.42, POST.z], to: [POST.x - 0.82, Y + 2.58, POST.z + 0.86], fov: 34, key: [POST.x - 1, Y + 3.2, POST.z + 1.4, 4, '#d8ffe0'],
      sound: [[0.6, 'clink', 0.3], [1.8, 'clink', 0.3], [SEATS, 'bell', 0.5], [SEATS, 'hitHeavy', 1], [SEATS + 0.05, 'thunder', 0.5]], cue: [[SEATS, (c) => c.shake(1.5)]],
    },
    {
      // All that green, and it's stopped listening for it
      s: 6, from: [SEAM.x - 8.5, Y + 6.2, SEAM.z + 8], look: [SEAM.x - 1.8, Y + 1.6, SEAM.z - 1.4], to: [SEAM.x - 7.6, Y + 6.9, SEAM.z + 8.4], fov: 60,
      cast: { you: { at: [OTT[0] - 1.5, OTT[1] + 1.2], face: [M.x, M.z], anim: 'idle' } },
      cue: [[0.2, (c) => c.shake(0.5)]],
    },
    {
      s: 6.5, from: at(DRIFT.len - 3.9, -0.55, 1.3), look: at(DRIFT.len - 1.5, 0.22, 1.12), to: at(DRIFT.len - 3.6, -0.5, 1.25), fov: 34, cast: { you: { off: true } },
    },
    {
      // The pencil's on the paper
      s: 7, from: [POST.x + 0.9, Y + 1.55, POST.z + 2.3], look: [OTT[0] + 0.1, Y + 1.5, OTT[1]], to: [POST.x + 0.5, Y + 1.55, POST.z + 2.0], fov: 30, toFov: 24, move: 'even', key: [POST.x + 1.2, Y + 2.3, POST.z + 2.2, 5, '#f4ffdc'],
      cast: { ott: { at: OTT, face: [M.x + 0.3, M.z + 0.3], anim: 'idle', held: 'book' } },
    },
  ],
};
