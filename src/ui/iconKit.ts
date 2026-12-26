import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// What the item pictures are built with (ui/iconModels.ts): a few plain shapes, set down by hand. One material to a colour, so
// hundreds of pictures share one small program, and the shapes are let go once the picture's taken (ui/icons3d.ts).

export const shade = (hex: string, f: number): string => {
  const n = parseInt(hex.slice(1, 7), 16), k = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
  return '#' + k((n >> 16) & 255) + k((n >> 8) & 255) + k(n & 255);
};
/** Part of the way from one colour to another. */
export const mix = (a: string, b: string, t: number): string => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export const luma = (hex: string): number => { const n = parseInt(hex.slice(1, 7), 16); return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };

const mats = new Map<string, THREE.Material>();
/** kind: m metal, s duller metal, g glass, f facets, e glowing; nothing for a plain one. */
export function K(color: string, kind = ''): THREE.Material {
  const key = color + kind;
  let m = mats.get(key);
  if (!m) {
    m = kind === 's' ? new THREE.MeshPhongMaterial({ color, specular: '#5c564c', shininess: 22 }) : kind === 'm' ? new THREE.MeshPhongMaterial({ color, specular: '#fff4dc', shininess: 60 })
      : kind === 'g' ? new THREE.MeshPhongMaterial({ color, specular: '#ffffff', shininess: 120, transparent: true, opacity: 0.55 })
        : kind === 'f' ? new THREE.MeshPhongMaterial({ color, flatShading: true, specular: '#808080', shininess: 40 })
          : kind === 'e' ? new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 0.7 })
            : new THREE.MeshLambertMaterial({ color });
    m.userData.kind = kind;
    mats.set(key, m);
  }
  return m;
}
/** A colour, or a colour and what it's made of: '#c8a050 m'. */
const mat = (c: string): THREE.Material => { const [h, k = ''] = c.split(' '); return K(h, k); };

type Turn = [number, number, number];
export class Pen {
  constructor(readonly g: THREE.Object3D = new THREE.Group()) {}
  put(geo: THREE.BufferGeometry, c: string | THREE.Material, x = 0, y = 0, z = 0, r: Turn = [0, 0, 0], s: Turn | number = 1): THREE.Mesh {
    const m = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c);
    m.position.set(x, y, z); m.rotation.set(...r);
    if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s);
    this.g.add(m);
    return m;
  }
  box(w: number, h: number, d: number, c: string | THREE.Material, x = 0, y = 0, z = 0, r?: Turn, round = 0.18): THREE.Mesh { return this.put(round ? new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * round) : new THREE.BoxGeometry(w, h, d), c, x, y, z, r); }
  ball(rad: number, c: string, x = 0, y = 0, z = 0, s: Turn | number = 1, r?: Turn): THREE.Mesh { return this.put(new THREE.SphereGeometry(rad, 18, 14), c, x, y, z, r, s); }
  cyl(top: number, bottom: number, h: number, c: string, x = 0, y = 0, z = 0, r?: Turn, seg = 18): THREE.Mesh { return this.put(new THREE.CylinderGeometry(top, bottom, h, seg), c, x, y, z, r); }
  /** Turned on a wheel: [out from the middle, height] from the foot up. */
  turned(p: [number, number][], c: string, x = 0, y = 0, z = 0, r?: Turn, seg = 22): THREE.Mesh { const area = p.reduce((s, [a, b], i) => { const [a2, b2] = p[(i + 1) % p.length]; return s + a * b2 - a2 * b; }, 0), q = area < 0 ? [...p].reverse() : p, m = new THREE.LatheGeometry(q.map(([a, b]) => new THREE.Vector2(Math.max(0.0001, a), b)), seg); return this.put(m, c, x, y, z, r); }
  ring(rad: number, thick: number, c: string, x = 0, y = 0, z = 0, r?: Turn, arc = Math.PI * 2): THREE.Mesh { return this.put(new THREE.TorusGeometry(rad, thick, 10, 28, arc), c, x, y, z, r); }
  rope(p: Turn[], rad: number, c: string, closed = false): THREE.Mesh { return this.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), closed), 28, rad, 7, closed), c); }
  /** Cut out of a sheet: the outline, and how thick. */
  cut(p: [number, number][], deep: number, c: string | THREE.Material, x = 0, y = 0, z = 0, r?: Turn, bevel = 0.02): THREE.Mesh {
    const s = new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 10 });
    g.translate(0, 0, -deep / 2);
    return this.put(g, c, x, y, z, r);
  }
  leaf(len: number, wide: number, c: string, x = 0, y = 0, z = 0, r?: Turn): THREE.Mesh { const g = new THREE.SphereGeometry(0.5, 10, 8); g.scale(wide, len, wide * 0.22); g.translate(0, len / 2, 0); return this.put(g, c, x, y, z, r); }
  /** A few together, moved and turned as one. */
  at(x: number, y: number, z: number, r: Turn, f: (p: Pen) => void, s = 1): THREE.Group { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(...r); g.scale.setScalar(s); this.g.add(g); f(new Pen(g)); return g; }
}
/** Something made with a pen, and how it's turned to be looked at. */
export function made(f: (p: Pen) => void, turn: Turn = [0.38, -0.5, 0]): THREE.Group {
  const inner = new THREE.Group(), out = new THREE.Group();
  f(new Pen(inner)); inner.rotation.set(...turn); out.add(inner);
  return out;
}
/** The same every time for the same thing: a run of numbers from 0 to 1. */
export function luck(seed: string): () => number { let h = 2166136261; for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

/** What a picture's drawn from: the item's own two colours, its name in plain small letters, and its luck. */
export interface Ctx { a: string; b: string; n: string; id: string; r: () => number }
export type Do = (p: Pen, c: Ctx) => Turn | void;
export type Rule = [RegExp, Do];

/** Something made small and set down in a space so big, whatever size it was made at. */
export function mini(p: Pen, x: number, y: number, z: number, size: number, f: (p: Pen) => Turn | void): void {
  const inner = new THREE.Group(), turn = f(new Pen(inner));
  if (turn) inner.rotation.set(...turn);
  const hold = new THREE.Group(); hold.add(inner); hold.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(hold), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = size / Math.max(s.x, s.y, 0.001);
  hold.scale.setScalar(k); hold.position.set(x - c.x * k, y - c.y * k, z - c.z * k);
  p.g.add(hold);
}
/** A round thing with a slice out of it at the front, and what's inside showing. */
export function sliced(p: Pen, top: number, bottom: number, h: number, crust: string, inside: string, y = 0, gap = 0.9, face = 0.45): void {
  p.put(new THREE.CylinderGeometry(top, bottom, h, 28, 1, false, face + gap / 2, Math.PI * 2 - gap), crust, 0, y, 0);
  for (const s of [-1, 1]) { const t = face + (s * gap) / 2, m = (top + bottom) / 4 - 0.01; p.box(m * 2, h - 0.03, 0.02, inside, Math.sin(t) * m, y, Math.cos(t) * m, [0, t - Math.PI / 2, 0], 0); }
}
/** Whether a turn round something falls in the gap `sliced` leaves. */
export const inGap = (t: number, gap = 0.9, face = 0.45): boolean => Math.abs(Math.atan2(Math.sin(t - face), Math.cos(t - face))) < gap / 2;
/** So many places round a ring. */
export const round = (n: number, f: (t: number, i: number) => void, from = 0): void => { for (let i = 0; i < n; i++) f(from + (i / n) * Math.PI * 2, i); };

/** Everything a pen made, run together into one shape for each stuff it's made of, its colours in it: a picture's a handful of
 *  things to draw instead of a hundred. What has a drawing of its own on it stays as it is. */
const FUSED: Record<string, THREE.Material> = {
  '': new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), m: new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#fff4dc', shininess: 60 }), s: new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#5c564c', shininess: 22 }),
  f: new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: '#808080', shininess: 40 }), e: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
export function fuse(root: THREE.Object3D): THREE.Group {
  root.updateMatrixWorld(true);
  const by = new Map<string, THREE.Mesh[]>(), out = new THREE.Group(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  const alone: THREE.Mesh[] = [];
  root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const k = (m.material as THREE.Material).userData?.kind as string | undefined; if (k === undefined || !FUSED[k]) { alone.push(m); return; } const l = by.get(k); if (l) l.push(m); else by.set(k, [m]); });
  for (const [k, list] of by) {
    let n = 0, t = 0; for (const m of list) { n += m.geometry.attributes.position.count; t += m.geometry.index?.count ?? m.geometry.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint32Array(t); let at = 0, i = 0;
    for (const m of list) {
      const g = m.geometry, p = g.attributes.position, q = g.attributes.normal, c = (m.material as THREE.MeshLambertMaterial).color, w = m.matrixWorld; nm.getNormalMatrix(w); const flip = w.determinant() < 0, lit = k === 'e' ? 1.35 : 1;
      if (g.index) for (let j = 0; j < g.index.count; j++) idx[i++] = at + g.index.getX(flip ? g.index.count - 1 - j : j); else for (let j = 0; j < p.count; j++) idx[i++] = at + (flip ? p.count - 1 - j : j);
      for (let j = 0; j < p.count; j++) { const o = (at + j) * 3; v.fromBufferAttribute(p, j).applyMatrix4(w).toArray(pos, o); v.fromBufferAttribute(q, j).applyMatrix3(nm).normalize().toArray(nor, o); col[o] = c.r * lit; col[o + 1] = c.g * lit; col[o + 2] = c.b * lit; }
      at += p.count; g.dispose();
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    out.add(new THREE.Mesh(g, FUSED[k]));
  }
  for (const m of alone) { const w = m.matrixWorld.clone(); m.removeFromParent(); w.decompose(m.position, m.quaternion, m.scale); out.add(m); }
  return out;
}
