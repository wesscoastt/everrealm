import * as THREE from 'three';
import { CreatureModel } from '../../entities/creatures';
import type { Cine, CineProp } from '../../game/Cinema';
import { glowTexture } from '../../game/SkyLight';
import { B } from '../../world/blocks';
import { dustBank } from '../../world/filmSets';
import { liftOut } from '../../world/looseBlocks';

// THE LIFT (Act I, storyLift, content/liftScenes.ts). Harrowgate's crew were told to wait, and didn't. It's the first time anybody in
// the story sees what's under the Shelf, and it's the first film most people will see: so it's short, it's four men and a floor, and
// the floor's the one that moves. It goes up two feet in four seconds, exactly as Ottilie writes down that it did.

const X = 1201, Z = 1800, G = 89, R = 6, LOW = 85;
/** What comes up (game/Game.ts raiseTemple has the same round of it). */
const inside = (x: number, z: number) => (x - X) ** 2 / (R * R) + (z - Z) ** 2 / ((R - 1) * (R - 1)) <= 1;
/** How far up it's got: a jolt, a wait, and then all of it. */
const rise = (shot: number, t: number) => {
  if (shot < 3) return 0;
  if (shot === 3) { const k = Math.max(0, t - 1.5); return Math.min(1.15, k < 0.25 ? k * 1.2 : 0.3 + Math.max(0, k - 1) * 0.34) + (k > 0 ? Math.sin(t * 43) * 0.015 : 0); }
  if (shot === 4) return Math.min(2, 0.5 + t * 0.45) + (t < 3.3 ? Math.sin(t * 43) * 0.02 : 0);
  return 2;
};

/** The floor itself. (Watched again, it's gone up already: it's put back down for it.) */
const floor: CineProp = {
  id: 'floor',
  make: (c) => {
    const cells: [number, number, number][] = [], under: [number, number, number, B][] = [];
    for (let x = X - R; x <= X + R; x++) for (let z = Z - R; z <= Z + R; z++) if (inside(x, z)) { for (let y = LOW; y < G + 8; y++) cells.push([x, y, z]); for (let y = LOW - 2; y < LOW; y++) under.push([x, y, z, B.Crystal]); }
    const up = c.V.get(X, LOW, Z) === B.Crystal ? 2 : 0, l = liftOut(c.V, cells, c.blocks, up ? [] : under);
    l.o.userData.up = up; return l;
  },
  drive: (o, _t, shot, k) => { o.position.y = rise(shot, k * LENGTH[shot]) - (o.userData.up as number); },
};

/** What's in the crack: light, standing up out of it all the way round like a fence. */
const light: CineProp = {
  id: 'light', in: [2, 7],
  make: () => {
    const o = new THREE.Group(), pos: number[] = [], col: number[] = [], n = 64, c0 = new THREE.Color('#9ff0ff'), at = (i: number, out: number) => { const a = (i / n) * Math.PI * 2; return [X + 0.5 + Math.cos(a) * (R + 0.45 + out), Z + 0.5 + Math.sin(a) * (R - 0.55 + out)]; };
    for (let i = 0; i < n; i++) {
      const h0 = 0.55 + Math.abs(Math.sin(i * 12.9898) * 0.45), h1 = 0.55 + Math.abs(Math.sin(((i + 1) % n) * 12.9898) * 0.45), [ax, az] = at(i, 0), [bx, bz] = at(i + 1, 0), [cx, cz] = at(i, 0.5), [dx, dz] = at(i + 1, 0.5);
      const v = (x: number, y: number, z: number, k: number) => { pos.push(x, y, z); col.push(c0.r * k, c0.g * k, c0.b * k); };
      v(ax, 0, az, 1); v(bx, 0, bz, 1); v(cx, h0, cz, 0); v(cx, h0, cz, 0); v(bx, 0, bz, 1); v(dx, h1, dz, 0);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), sheet = new THREE.Mesh(g, m); sheet.position.y = G - 0.25; sheet.frustumCulled = false; o.add(sheet);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(130,220,240,0.35)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false })); halo.position.set(X + 0.5, G + 0.5, Z + 0.5); o.add(halo);
    const lamp = new THREE.PointLight('#8fe8ff', 0, 26, 1.4); lamp.position.set(X + 7.4, G + 0.7, Z + 0.5); o.add(lamp);
    o.userData = { sheet, m, halo, lamp }; return { o, gone: () => { g.dispose(); m.dispose(); } };
  },
  drive: (o, t, shot, k) => {
    const { sheet, m, halo, lamp } = o.userData as { sheet: THREE.Mesh; m: THREE.MeshBasicMaterial; halo: THREE.Sprite; lamp: THREE.PointLight }, u = rise(shot, k * LENGTH[shot]), on = shot === 2 ? Math.max(0, k - 0.45) * 0.5 : Math.min(1, 0.25 + u * 0.55), beat = 0.9 + Math.sin(t * 2.1) * 0.1;
    sheet.scale.y = 0.8 + on * (shot === 3 ? 6.5 : 2.2); m.opacity = on * (shot === 3 ? 0.62 : 0.4) * beat; halo.scale.setScalar(16 + u * 8); (halo.material as THREE.SpriteMaterial).opacity = on * 0.3 * beat; lamp.intensity = on * (shot > 5 ? 9 : 18) * beat;
  },
};

/** The crumbs on the paving, dancing. */
const crumbs: CineProp = {
  id: 'crumbs', in: [1, 1],
  make: () => {
    const o = new THREE.Group(), g = new THREE.BoxGeometry(1, 1, 1), m = new THREE.MeshLambertMaterial({ color: '#b4ada2' }), n = 70, mesh = new THREE.InstancedMesh(g, m, n); mesh.frustumCulled = false; mesh.castShadow = true; o.add(mesh); o.userData = { mesh, n };
    return { o, gone: () => { g.dispose(); m.dispose(); mesh.dispose(); } };
  },
  drive: (o, t, _shot, k) => {
    const { mesh, n } = o.userData as { mesh: THREE.InstancedMesh; n: number }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), amp = Math.max(0, k - 0.16) * 0.34;
    for (let i = 0; i < n; i++) {
      const h = Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1, h2 = Math.abs(Math.sin(i * 12.9898) * 24634.6345) % 1, s = 0.03 + h * 0.07, hop = Math.abs(Math.sin(t * (9 + h * 6) + i)) * amp * (0.4 + h2);
      M.compose(new THREE.Vector3(X - 5.2 + h * 4.6 + Math.sin(t * 7 + i) * amp * 0.2, G + s * 0.5 + hop, Z + 2.4 + h2 * 4.4), Q.setFromEuler(E.set(hop * 9, i, hop * 7)), new THREE.Vector3(s, s, s * 1.3)); mesh.setMatrixAt(i, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
  },
};

/** The dust that goes out from under it when it lets go. */
const dust: CineProp = {
  id: 'dust', in: [3, 7],
  make: () => { const a = dustBank(new THREE.Vector3(X + 7, G + 0.3, Z - 5), new THREE.Vector3(X + 7, G + 0.3, Z + 6), 18, 2.6, '#cdd6d4'), b = dustBank(new THREE.Vector3(X - 6, G + 0.2, Z - 6), new THREE.Vector3(X + 5, G + 0.2, Z - 6), 14, 1.8, '#cdd6d4'), o = new THREE.Group(); o.add(a.o, b.o); o.userData = { a, b }; return { o }; },
  drive: (o, _t, shot, k) => { const { a, b } = o.userData as { a: ReturnType<typeof dustBank>; b: ReturnType<typeof dustBank> }, t = shot === 3 ? k * LENGTH[3] - 1.5 : shot === 4 ? k * LENGTH[4] + 0.6 : 99; a.at(t); b.at(t); },
};

/** And what was under it. */
const jellies: CineProp = {
  id: 'jellies', in: [7, 7],
  make: () => { const o = new THREE.Group(), all = [0, 1, 2].map((i) => { const c = new CreatureModel('jelly', { a: '#7fe0f4', b: '#2a8ab0', glow: true } as never, 1.3 - i * 0.22); o.add(c.root); return c; }); o.userData = { all }; return { o }; },
  drive: (o, t, _shot, k, dt) => { const { all } = o.userData as { all: CreatureModel[] }; all.forEach((c, i) => { const q = Math.max(0, k * LENGTH[7] - 1 - i * 0.9); c.root.visible = q > 0; c.root.position.set(X + 7.4 + Math.min(1.6, q * 0.5) + i * 0.3, G - 1.3 + Math.min(1.9 - i * 0.3, q * 0.9) + Math.sin(t * 2 + i) * 0.1, Z - 2.7 + i * 2.1); c.root.rotation.y = Math.PI / 2 + Math.sin(t + i) * 0.3; c.update(dt, 0.6); }); },
};

const EAST: [number, number] = [X + 10.2, Z - 4];
export const LIFT_FLOOR: Cine = {
  id: 'liftFloor', title: 'Two Feet in Four Seconds', kicker: 'The Glass Kirk', quest: 'storyLift',
  at: [X, G, Z], hour: 10.4, rain: 0, theme: 'ruins', bed: 'glass', noBirds: false,
  who: { abel: 'n7_foreman', tom: 'n7_digA', rob: 'n7_digB' },
  names: { abel: 'Abel Crane', tom: 'Tom Ennor', rob: 'Rob Ennor' },
  props: [crumbs, light, floor, dust, jellies],
  shots: [
    {
      // Two men and a pick, in the oldest floor there is
      s: 6.2, from: [X + 8.2, G + 2.5, Z + 6.2], look: [X - 1, G + 0.9, Z - 0.5], to: [X + 6.8, G + 1.8, Z + 5.0], toLook: [X + 0.4, G + 0.5, Z + 0.2], fov: 46, by: 'black',
      cast: { tom: { at: [X + 1.3, G - 1, Z + 0.9], face: [X - 1, Z + 2], anim: 'dig', held: 'pickaxe' }, rob: { at: [X - 0.3, G - 1, Z - 0.9], face: [X + 2, Z - 2], anim: 'dig', held: 'pickaxe' }, abel: { at: [X - 3.6, G, Z - 2.6], face: [X, Z], anim: 'idle' } },
      say: ['tom', 'It’s not warm now, Abel. It’s hot.'], sayAt: 2.4, sound: [[0.9, 'clink', 0.7], [1.9, 'clink', 0.6], [2.9, 'clink', 0.7]],
    },
    {
      s: 3.6, from: [X - 2.2, G + 0.34, Z + 7.6], look: [X - 3.1, G + 0.18, Z + 4.4], to: [X - 2.3, G + 0.32, Z + 7.3], fov: 34, move: 'even',
      sound: [[0.5, 'hitHeavy', 0.25], [1.7, 'hitHeavy', 0.4], [2.7, 'hitHeavy', 0.6]], cue: [[1.7, (c) => c.shake(0.12)], [2.7, (c) => c.shake(0.3)]],
    },
    {
      s: 3.8, from: [X - 1.3, G + 1.55, Z - 1.3], look: [X - 3.5, G + 1.55, Z - 2.7], to: [X - 1.6, G + 1.55, Z - 1.5], fov: 34, key: [X - 1, G + 2.6, Z - 3.4, 4, '#dff4ff'],
      cast: { abel: { at: [X - 3.6, G, Z - 2.6], face: [X - 1.2, Z - 1.2], anim: 'idle' } }, say: ['abel', 'Put the picks down. Put them down and walk.'], sayAt: 0.7, sound: [[2.6, 'hitHeavy', 0.8]], cue: [[2.6, (c) => c.shake(0.4)]],
    },
    {
      // All of it, at once
      s: 5.4, from: [X + 15, G + 11, Z + 15], look: [X - 1, G, Z - 1], to: [X + 13, G + 9.4, Z + 13], fov: 50,
      cast: {
        abel: { at: [X - 5, G, Z - 4.9], to: [X - 9.5, G, Z - 5.5], anim: 'run' }, tom: { at: [X + 6.9, Z + 5.4], to: [X + 13, Z + 7], anim: 'run' }, rob: { at: [X + 7.4, Z - 4.4], to: [X + 14, Z - 5], anim: 'run' },
        you: { at: [X - 9, G, Z + 4], face: [X, Z], anim: 'idle' }, comp: { at: [X - 10.2, G, Z + 2.2], face: [X, Z], anim: 'idle' },
      },
      sound: [[1.5, 'treeFall', 1], [1.6, 'thunder', 1], [2.9, 'hitHeavy', 1]], cue: [[1.5, (c) => c.shake(1.3)], [2.8, (c) => c.shake(1.1)], [4, (c) => c.shake(0.9)]],
    },
    {
      // The edge of it, going up past you
      s: 4.6, from: [X + 10.8, G + 0.75, Z + 5.4], look: [X + 5.5, G + 0.5, Z + 0.6], to: [X + 10.6, G + 0.8, Z + 5.1], toLook: [X + 5.5, G + 1.5, Z + 0.4], fov: 52, shake: 0.35,
      cast: { tom: { off: true }, rob: { off: true }, abel: { off: true }, you: { off: true }, comp: { off: true } },
      sound: [[0.1, 'thunder', 0.9], [3.4, 'hitHeavy', 1]], cue: [[3.4, (c) => c.shake(1.4)]],
    },
    {
      s: 5.4, from: [EAST[0] - 2.7, G + 0.85, EAST[1] + 1.3], look: [EAST[0] + 0.3, G + 0.5, EAST[1] + 0.3], to: [EAST[0] - 2.5, G + 0.85, EAST[1] + 1.2], fov: 42, key: [EAST[0] - 2.4, G + 1.2, EAST[1], 2.5, '#fff0e2'],
      cast: { tom: { at: [EAST[0] + 0.4, EAST[1] + 1.1], face: [X, Z], anim: 'idle' }, rob: { at: [EAST[0] + 0.5, EAST[1] - 0.5], face: [X, Z], anim: 'idle' } },
      say: ['rob', 'Well. That’s the good stuff, is it?'], sayAt: 1.3,
    },
    {
      // You, and how small you are beside it
      s: 5, from: [X - 11.5, G + 2.1, Z + 5.6], look: [X - 2, G + 2.0, Z + 0.5], to: [X - 11.1, G + 2.1, Z + 5.3], toLook: [X - 2, G + 2.4, Z + 0.4], fov: 48,
      cast: { tom: { off: true }, rob: { off: true }, you: { at: [X - 8.2, G, Z + 2.8], face: [X, Z], anim: 'idle' }, comp: { at: [X - 8.6, G, Z + 1.0], face: [X, Z], anim: 'idle' } },
      caption: 'Two feet, in four seconds. They heard it in Ansbury.', kicker: 'From Ottilie Fenn’s level book',
    },
    {
      // And then it breathes out
      s: 5.6, from: [X + 12.8, G + 0.7, Z + 0.9], look: [X + 7, G + 0.8, Z - 0.6], to: [X + 12, G + 0.65, Z + 0.7], toLook: [X + 7.2, G + 1.1, Z - 0.6], fov: 50, cast: { you: { off: true }, comp: { off: true } },
      sound: [[0.8, 'cast', 0.5], [2, 'cast', 0.4], [3.2, 'cast', 0.5]],
    },
  ],
};
const LENGTH = LIFT_FLOOR.shots.map((s) => s.s);
