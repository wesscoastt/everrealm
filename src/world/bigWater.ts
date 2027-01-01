import * as THREE from 'three';
import type { VoxelWorld } from './VoxelWorld';
import { B } from './blocks';

// (its own two helpers: world/props.ts brings half the game with it, and the story's chapters read this file)
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const flat = (c: string, o: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });

// THE BIG WATER (the main story's last act, data/content/actTen*.ts): the Wend over its banks at Hollin Ford, with everything
// that goes with it. The water itself, which rises and falls with the story; the line of lanterns coming down the east road;
// the spoil that came down the bank and stopped the river; the wall of sacks; and the stone they put up afterwards.

/** How high the flood stands now, and over what: for the sound your feet make in it (game/Game.ts stepSound). */
export const FLOOD = { on: false, level: 0, x0: 112, z0: 150, x1: 250, z1: 266 };
export const floodOver = (x: number, y: number, z: number): boolean => FLOOD.on && y < FLOOD.level - 0.04 && x > FLOOD.x0 && x < FLOOD.x1 && z > FLOOD.z0 && z < FLOOD.z1;

export interface Moving { o: THREE.Group; tick: (dt: number, want: number) => void; gone?: () => void }

const STEP = 1.5;

/** The sheet of it. Every corner of the mesh knows how high the ground is under it, so the edge of the water creeps up
 *  over the grass with a line of foam along it, and the deep part's darker than the shallow. */
export function bigWater(V: VoxelWorld): Moving {
  const { x0, z0, x1, z1 } = FLOOD, w = x1 - x0, d = z1 - z0, nx = Math.round(w / STEP), nz = Math.round(d / STEP);
  const geo = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2);
  const n = geo.attributes.position.count, ground = new Float32Array(n), edge = new Float32Array(n);
  const at = (i: number) => [x0 + (i % (nx + 1)) * (w / nx), z0 + Math.floor(i / (nx + 1)) * (d / nz)] as const;
  for (let i = 0; i < n; i++) {
    const [x, z] = at(i);
    edge[i] = Math.min(1, Math.min(x - x0, x1 - x, z - z0, z1 - z) / 16);
    ground[i] = V.groundBelow(x, 20.4, z);
  }
  geo.setAttribute('aGround', new THREE.BufferAttribute(ground, 1)); geo.setAttribute('aEdge', new THREE.BufferAttribute(edge, 1));
  const u = { uLevel: { value: 16 }, uT: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ color: '#6a5b40', roughness: 0.22, metalness: 0.05, transparent: true, depthWrite: false });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGround; attribute float aEdge; varying float vG; varying float vE; varying vec2 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aGround; vE = aEdge; vW = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uLevel; uniform float uT; varying float vG; varying float vE; varying vec2 vW;
float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh(i), fh(i + vec2(1, 0)), f.x), mix(fh(i + vec2(0, 1)), fh(i + vec2(1, 1)), f.x), f.y); }
float fw(vec2 w){ vec2 q = vec2(dot(w, vec2(0.74, 0.67)), dot(w, vec2(-0.67, 0.74))); return fn(vec2(q.x * 0.16 - uT * 0.55, q.y * 0.5)) * 0.6 + fn(vec2(q.x * 0.5 - uT * 1.1, q.y * 1.3)) * 0.4; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float dp = uLevel - vG; if (dp < 0.0) discard;
float fl = fw(vW);
diffuseColor.rgb = mix(vec3(0.34, 0.27, 0.17), vec3(0.16, 0.14, 0.10), smoothstep(0.2, 2.6, dp));
diffuseColor.rgb += (fl - 0.5) * 0.11;
float foam = smoothstep(0.34, 0.04, dp) * step(0.42, fn(vW * 2.2 + uT * 0.4)) + smoothstep(0.72, 0.8, fl) * 0.5;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.70, 0.60), clamp(foam, 0.0, 1.0) * 0.55);
diffuseColor.a = smoothstep(0.0, 0.5, dp) * 0.5 + 0.38; diffuseColor.a *= vE;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float e0 = fw(vW), ex = fw(vW + vec2(0.18, 0.0)) - e0, ez = fw(vW + vec2(0.0, 0.18)) - e0;
normal = normalize(normal + (viewMatrix * vec4(-ex * 1.5, 0.0, -ez * 1.5, 0.0)).xyz);`);
  };
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 2.6; // (over the river's own water, which is at 2)
  m.position.set((x0 + x1) / 2, 16, (z0 + z1) / 2);
  const o = new THREE.Group(); o.add(m);
  // What it's brought down with it: branches, a hurdle, a bucket, somebody's hat
  const drift: { o: THREE.Object3D; s: number; off: number; side: number }[] = [];
  const bits: [number, number, number, string][] = [[2.2, 0.16, 0.16, '#4a3a26'], [1.6, 0.1, 0.9, '#7a6040'], [0.36, 0.34, 0.36, '#6a5238'], [3.0, 0.2, 0.2, '#3e3222'], [1.2, 0.12, 0.3, '#8a7048'], [0.5, 0.5, 0.7, '#8a6a42'], [0.5, 0.12, 0.5, '#5a3a2a'], [1.9, 0.14, 0.14, '#544026'], [0.9, 0.7, 0.9, '#b89a58']];
  for (let i = 0; i < 18; i++) { const [a, b, c, col] = bits[i % bits.length], p = new THREE.Mesh(box(a, b, c), flat(col)); p.rotation.y = i * 1.7; o.add(p); drift.push({ o: p, s: 1.6 + (i % 5) * 0.35, off: i / 18, side: ((i * 37) % 11) - 5 }); }
  // (down the middle of the river, as the river runs)
  const way: [number, number][] = [[152, 152], [165, 168], [171, 180], [172, 192], [178, 206], [190, 220], [206, 236], [222, 254]];
  const leg = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1])), total = leg.reduce((a, b) => a + b, 0);
  let t = 0, level = 16, row = 0;
  return {
    o,
    tick(dt, want) {
      t += dt; u.uT.value = t;
      level += THREE.MathUtils.clamp(want - level, -0.09 * dt, 0.11 * dt);
      u.uLevel.value = level; m.position.y = level; m.visible = level > 16.05;
      FLOOD.level = level; FLOOD.on = m.visible;
      if (FORD_BOAT.o) FORD_BOAT.o.position.y = Math.max(FORD_BOAT.y, level - 0.55) + Math.sin(t * 1.3) * 0.05;
      // (the ground's read again a row at a time: some of it may not have been loaded when this was built)
      for (let i = row * (nx + 1), k = 0; k <= nx && i < n; i++, k++) { const [x, z] = at(i); ground[i] = V.groundBelow(x, 20.4, z); }
      row = (row + 1) % (nz + 1); if (row === 0 || row % 8 === 0) geo.attributes.aGround.needsUpdate = true;
      for (const b of drift) {
        let s = ((b.off + (t * b.s) / total) % 1) * total, i = 0;
        while (i < leg.length - 1 && s > leg[i]) s -= leg[i++];
        const a = way[i], c = way[i + 1], k = s / leg[i], dx = (c[0] - a[0]) / leg[i], dz = (c[1] - a[1]) / leg[i];
        b.o.position.set(a[0] + (c[0] - a[0]) * k - dz * b.side * 0.7, level + 0.02 + Math.sin(t * 1.3 + b.off * 40) * 0.05, a[1] + (c[1] - a[1]) * k + dx * b.side * 0.7);
        b.o.rotation.set(Math.sin(t * 0.9 + b.off * 20) * 0.14, b.o.rotation.y + dt * 0.12 * Math.sin(b.off * 50), Math.sin(t * 1.1 + b.off * 30) * 0.12);
        // (not through the bridge's deck)
        b.o.visible = level > 16.6 && !(b.o.position.z > 181 && b.o.position.z < 187.5);
      }
    },
    gone() { FLOOD.on = false; geo.dispose(); mat.dispose(); if (FORD_BOAT.o) FORD_BOAT.o.position.y = FORD_BOAT.y; },
  };
}

let haze: THREE.CanvasTexture | null = null;
function hazeTex(): THREE.CanvasTexture {
  if (haze) return haze;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,206,130,0.55)'); g.addColorStop(0.3, 'rgba(255,180,90,0.26)'); g.addColorStop(1, 'rgba(255,160,70,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (haze = new THREE.CanvasTexture(cv));
}

/** People with lanterns, one behind another, coming along a road in the rain. `want` is how many have set out (they come on and
 *  on till the last of them's in). */
export function lanternLine(V: VoxelWorld, pts: [number, number][], count: number): Moving {
  const o = new THREE.Group(), leg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = leg.reduce((a, b) => a + b, 0);
  const coat = new THREE.InstancedMesh(box(0.52, 1.1, 0.36), new THREE.MeshStandardMaterial({ roughness: 1 }), count), head = new THREE.InstancedMesh(box(0.34, 0.34, 0.34), new THREE.MeshStandardMaterial({ color: '#7a6450', roughness: 1 }), count);
  const legs = new THREE.InstancedMesh(box(0.2, 0.62, 0.22), new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 1 }), count * 2);
  const lamp = new THREE.InstancedMesh(box(0.15, 0.22, 0.15), new THREE.MeshBasicMaterial({ color: '#ffcf86' }), count);
  const cols = ['#4a3a2e', '#3a4250', '#50382e', '#3e4a38', '#5a4a34', '#33363e', '#5c3a34', '#47503e'], tint = new THREE.Color();
  for (let i = 0; i < count; i++) coat.setColorAt(i, tint.set(cols[(i * 5) % cols.length]));
  const glow = new THREE.BufferGeometry(), gp = new Float32Array(count * 3); glow.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  const gm = new THREE.PointsMaterial({ map: hazeTex(), size: 5.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  // (a light on a dark hill's seen a long way further than the hand that's holding it)
  gm.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = max(gl_PointSize, 34.0);\n#include <logdepthbuf_vertex>'); };
  const pts3 = new THREE.Points(glow, gm);
  for (const m of [coat, head, legs, lamp, pts3]) { m.frustumCulled = false; o.add(m); }
  // (one real light that goes along with the first of them: sixty-three would stop the clock)
  const light = new THREE.PointLight('#ffb060', 5, 16, 1.6); o.add(light);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P3 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), NIL = new THREE.Matrix4().makeScale(0, 0, 0);
  let t = 0;
  return {
    o,
    tick(dt) {
      t += dt;
      for (let i = 0; i < count; i++) {
        const k0 = Math.sin(i * 91.7) * 0.5 + 0.5; let s = t * 2.5 - (i * 1.05 + k0 * 0.7);
        if (s <= 0 || s >= total) { for (const m of [coat, head, lamp]) m.setMatrixAt(i, NIL); legs.setMatrixAt(i * 2, NIL); legs.setMatrixAt(i * 2 + 1, NIL); gp[i * 3 + 1] = -500; continue; }
        let j = 0; while (j < leg.length - 1 && s > leg[j]) s -= leg[j++];
        const a = pts[j], c = pts[j + 1], k = s / leg[j], dx = (c[0] - a[0]) / leg[j], dz = (c[1] - a[1]) / leg[j], side = (i % 2 ? 0.7 : -0.7) + k0 * 0.5;
        const x = a[0] + (c[0] - a[0]) * k - dz * side, z = a[1] + (c[1] - a[1]) * k + dx * side, y = V.groundBelow(x, 30, z) + Math.abs(Math.sin(t * 5 + i)) * 0.05, h = 0.86 + k0 * 0.2;
        Q.setFromAxisAngle(UP, Math.atan2(dx, dz)); ONE.set(1, h, 1);
        coat.setMatrixAt(i, M.compose(P3.set(x, y + 1.1 * h, z), Q, ONE)); head.setMatrixAt(i, M.compose(P3.set(x, y + 1.84 * h, z), Q, ONE));
        const st = Math.sin(t * 5 + i) * 0.22;
        for (const q of [0, 1]) { const sg = q ? 1 : -1; legs.setMatrixAt(i * 2 + q, M.compose(P3.set(x - dz * 0.13 * sg + dx * st * sg, y + 0.31, z + dx * 0.13 * sg + dz * st * sg), Q, ONE)); }
        const lx = x - dz * 0.44 + dx * 0.24, lz = z + dx * 0.44 + dz * 0.24, ly = y + 0.95 + Math.sin(t * 3 + i * 2) * 0.05;
        lamp.setMatrixAt(i, M.compose(P3.set(lx, ly, lz), Q, ONE)); gp[i * 3] = lx; gp[i * 3 + 1] = ly; gp[i * 3 + 2] = lz;
      }
      const s0 = Math.min(t * 2.5, total - 0.5); let s = s0, j = 0; while (j < leg.length - 1 && s > leg[j]) s -= leg[j++];
      const a = pts[j], c = pts[j + 1], k = Math.max(0, s / leg[j]); light.position.set(a[0] + (c[0] - a[0]) * k, V.groundBelow(a[0] + (c[0] - a[0]) * k, 30, a[1] + (c[1] - a[1]) * k) + 1.6, a[1] + (c[1] - a[1]) * k);
      for (const m of [coat, head, legs, lamp]) m.instanceMatrix.needsUpdate = true;
      glow.attributes.position.needsUpdate = true;
    },
  };
}

const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

/** A bank of the Pit's spoil that's slid across the river, with the props and boards that were meant to hold it: local +x is
 *  across the water, -z is upstream, where it's backed up. The one prop you can get at has a P in the end of it. */
export function slipDam(len: number): THREE.Group {
  const g = new THREE.Group(), add = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(box(w, h, d), flat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const soil = ['#7a5232', '#8a5c36', '#5e4a3a', '#6b6058', '#93683e', '#4e443c'];
  // the heap: high at the bank it came from, and lower as it goes over
  for (let i = 0; i < 90; i++) {
    const k = rnd(i), x = (k - 0.5) * len, top = 2.6 - k * 1.5, r = rnd(i + 200), z = (rnd(i + 400) - 0.5) * 3.6, s = 0.5 + rnd(i + 600) * 1.1, y = top * (1 - Math.abs(z) / 2.6) * (0.4 + r * 0.6);
    add(s, s * 0.8, s * 1.1, soil[i % soil.length], x, y - 0.5, z, rnd(i + 1) * 0.6, rnd(i + 2) * 3, rnd(i + 3) * 0.5);
  }
  for (let i = 0; i < 7; i++) add(len / 7 + 0.5, 2.2, 3.0 - i * 0.12, soil[i % 3], -len / 2 + (i + 0.5) * (len / 7), 0.4 - i * 0.16, 0, 0.1, 0.1 * (i % 2 ? 1 : -1), 0.05);
  // the props, snapped
  const oak = '#a07a48', wet = '#6e5232';
  for (let i = 0; i < 11; i++) add(0.3, 0.3, 2.6 + rnd(i + 70) * 1.8, i % 3 ? oak : wet, (rnd(i + 50) - 0.5) * len * 0.9, 0.9 + rnd(i + 60) * 1.0, 1.0 + rnd(i + 80) * 0.9, 0.5 - rnd(i + 90) * 0.9, rnd(i + 95) * 2.4 - 1.2, 0);
  for (let i = 0; i < 6; i++) add(2.2, 0.08, 0.34, wet, (rnd(i + 20) - 0.5) * len * 0.8, 1.1 + rnd(i + 30) * 0.7, 0.6, 0.6, rnd(i + 40) * 3, 0.3);
  const end = add(0.42, 0.42, 2.4, oak, -len * 0.28, 1.25, 2.1, 0.12, 0.25, 0);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d')!;
  c.fillStyle = '#c69a5e'; c.fillRect(0, 0, 64, 64); c.strokeStyle = 'rgba(90,60,30,0.5)'; for (let r = 5; r < 44; r += 6) { c.beginPath(); c.arc(30, 35, r, 0, 7); c.stroke(); }
  c.fillStyle = '#3a2412'; c.font = 'bold 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 32, 35);
  const cap = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace }), roughness: 1 })); cap.position.z = 1.205; end.add(cap);
  // the river, backed up behind it, and as much as gets through
  const back = new THREE.Mesh(new THREE.PlaneGeometry(len + 1, 13).rotateX(-Math.PI / 2), flat('#6a6248', { transparent: true, opacity: 0.9 })); back.position.set(0, 1.15, -7.2); g.add(back);
  for (const x of [-len * 0.1, len * 0.2, len * 0.32]) add(0.26, 1.5, 0.08, '#b8c8c0', x, 0.45, 2.0, 0.35);
  return g;
}

/** A wall of meal sacks along a bank, `len` long and three high, laid like bricks. */
export function sackWall(len: number): THREE.Group {
  const g = new THREE.Group(), col = ['#b8a478', '#a8946a', '#c4b084', '#9c8a64'], n = Math.round(len / 0.78);
  for (let y = 0; y < 3; y++) for (let i = 0; i < n - y; i++) {
    const m = new THREE.Mesh(box(0.8, 0.34, 0.56), flat(col[(i * 3 + y) % 4])); m.position.set(-len / 2 + (i + 0.5 + y * 0.5) * 0.78, 0.17 + y * 0.31, (rnd(i + y * 40) - 0.5) * 0.1); m.rotation.set(0, (rnd(i * 2 + y) - 0.5) * 0.16, (rnd(i + y * 9) - 0.5) * 0.08); m.castShadow = m.receiveShadow = true; g.add(m);
    const tie = new THREE.Mesh(box(0.1, 0.16, 0.16), flat('#7a6a48')); tie.position.set(m.position.x + 0.42, m.position.y + 0.04, m.position.z); g.add(tie);
  }
  return g;
}

/** The stone by the bell: what happened, in letters cast from the old bell. Its face is +z. */
export function nameStone(lines: string[]): THREE.Group {
  const g = new THREE.Group(), add = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, ry = 0) => { const m = new THREE.Mesh(box(w, h, d), flat(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(2.3, 0.2, 1.0, '#6e7274', 0, 0.1, 0); add(1.9, 0.16, 0.74, '#7c8082', 0, 0.28, 0);
  add(1.6, 1.9, 0.34, '#8a8f90', 0, 1.3, 0); add(1.36, 0.14, 0.34, '#8a8f90', 0, 2.32, 0); add(1.0, 0.1, 0.34, '#8a8f90', 0, 2.44, 0);
  for (let i = 0; i < 9; i++) add(0.1 + rnd(i) * 0.16, 0.05, 0.05 + rnd(i + 9) * 0.06, '#6a7a4a', (rnd(i + 20) - 0.5) * 1.8, 0.37, 0.3 - rnd(i + 30) * 0.1);
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 448; const c = cv.getContext('2d')!;
  c.clearRect(0, 0, 384, 448); c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((s, i) => { let size = i === 0 ? 46 : 34; c.font = `bold ${size}px Georgia, serif`; while (c.measureText(s).width > 352 && size > 14) { size--; c.font = `bold ${size}px Georgia, serif`; } const y = 224 + (i - (lines.length - 1) / 2) * 62; c.fillStyle = 'rgba(30,26,20,0.75)'; c.fillText(s, 194, y + 3); c.fillStyle = '#c8933e'; c.fillText(s, 192, y); c.fillStyle = 'rgba(255,226,150,0.4)'; c.fillText(s, 191, y - 1); });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.73), new THREE.MeshStandardMaterial({ map: Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 }), transparent: true, roughness: 0.45, metalness: 0.25 })); face.position.set(0, 1.32, 0.178); g.add(face);
  return g;
}

/** Pell's boat, on the water by his landing (world/structures.ts puts it there; it goes down with the river). */
export const FORD_BOAT: { o: THREE.Object3D | null; y: number } = { o: null, y: 0 };

/** The Wend with nothing coming down it, from the slip to below the mill: its top two blocks of water taken out, and put back
 *  after. What's left's a trickle down the middle of the bed. */
export function lowRiver(V: VoxelWorld): Moving {
  const way: [number, number][] = [[122, 130], [140, 142], [152, 152], [165, 168], [171, 180], [172, 192], [178, 206], [190, 220], [206, 236], [222, 254]];
  const near = (x: number, z: number) => { let b = 1e9; for (let i = 1; i < way.length; i++) { const [ax, az] = way[i - 1], dx = way[i][0] - ax, dz = way[i][1] - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(x - ax - dx * k, z - az - dz * k)); } return b; };
  const cols: [number, number][] = [];
  for (let z = 126; z < 262; z++) for (let x = 112; x < 236; x++) if ((x - 125) * 0.62 + (z - 134) * 0.78 > 2 && near(x, z) < 13) cols.push([x, z]);
  const gone: [number, number, number][] = [], had = new Set<number>();
  let at = 0;
  const take = (n: number) => {
    for (let c = 0; c < n; c++) {
      const [x, z] = cols[at]; at = (at + 1) % cols.length;
      if (!V.isLoaded(x, z)) continue;
      const deep = z > 242 ? 1 : 2;
      for (let y = 15; y > 15 - deep; y--) if (V.get(x, y, z) === B.Water) { V.set(x, y, z, B.Air); const k = x + z * 4096 + y * 16777216; if (!had.has(k)) { had.add(k); gone.push([x, y, z]); } }
    }
  };
  take(cols.length);
  if (FORD_BOAT.o) FORD_BOAT.o.position.y = FORD_BOAT.y - 1.9;
  return {
    o: new THREE.Group(),
    // (round and round it, a bit at a time: some of it may be fetched again while you're here)
    tick: () => take(24),
    gone: () => { for (const [x, y, z] of gone) if (V.isLoaded(x, z) && V.get(x, y, z) === B.Air) V.set(x, y, z, B.Water); if (FORD_BOAT.o) FORD_BOAT.o.position.y = FORD_BOAT.y; },
  };
}
