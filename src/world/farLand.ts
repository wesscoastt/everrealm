import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { B } from './blocks';
import type { TreeNode } from './generate';
import { roofApex, roofOverhang, roofRise } from './roofShape';
import type { ImpostorBox, Site } from './sites';
import { MAP_COLORS, sumUp, TREE_NUMS, WOOD } from './chunkgen';
import { chunkKey, CHUNK, localIdx, MINY, SPAN, SY } from './VoxelWorld';

// The country beyond the loaded chunks (owner 2026-12-26: "it looks to bad far off lets fix the distance look of
// things"): the woods, each tree where the real one will stand when you get there and as tall and as wide, and every
// house as walls and a roof of its own colour. It all wears the far terrain's shader, which leaves off where the
// chunks begin and lays the Frostfair's snow.

// ---------------------------------------------------------------- Woods
/** One tree's worth of boxes: a trunk and a crown in three tiers. part says which (0 the trunk), and y runs 0 to 1 up it. */
function treeGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 4; k++) {
    const g = new THREE.BoxGeometry(2, 1, 2).translate(0, 0.5, 0).toNonIndexed();
    g.deleteAttribute('uv');
    // (no undersides, and the trunk needs no top)
    const pos: number[] = [], nor: number[] = [], part: number[] = [], P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      if (N.getY(i) < -0.5 || (k === 0 && N.getY(i) > 0.5)) continue;
      pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); part.push(k);
    }
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    o.setAttribute('part', new THREE.Float32BufferAttribute(part, 1));
    parts.push(o);
  }
  return mergeGeometries(parts, false)!;
}

/** A trunk's corners, which come first. */
const TRUNK = 24;
/** What the far terrain's shader gives anything that wears it (GameWorld.buildLod). */
type Wear = (s: THREE.WebGLProgramParametersWithUniforms) => void;

export class FarWoods {
  readonly group = new THREE.Group();
  /** How far the woods are drawn, in blocks (0: not at all). */
  reach = 850;
  private squares = new Map<string, THREE.Mesh | null>();
  private asked = 0;
  private wait = 0;
  private geo = treeGeo();
  private mat: THREE.MeshLambertMaterial;

  constructor(private ask: (x: number, z: number) => Promise<Float32Array>, wear: Wear, private open: (x: number, z: number) => boolean) {
    this.mat = new THREE.MeshLambertMaterial();
    this.mat.onBeforeCompile = (s) => {
      wear(s);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float part;\nattribute vec4 tA, tB;\nattribute vec4 tC;\nvarying vec4 vTree;\nuniform vec2 uCenter;\nuniform float uRadius;')
        .replace('#include <begin_vertex>', `
float tier = part - 1.0;
vec3 transformed = part < 0.5
  ? vec3(position.x * tA.w, position.y * (tB.x + 0.8), position.z * tA.w)
  : vec3(position.x, (tier + position.y * (tier < 1.5 ? 1.02 : 1.0)) / 3.0 * tB.y + tB.x, position.z) * vec3(tier < 0.5 ? tB.z : tier < 1.5 ? tB.w : tC.w, 1.0, tier < 0.5 ? tB.z : tier < 1.5 ? tB.w : tC.w);
// (a pine comes to a point, tier by tier; anything else only rounds a little)
if (part > 0.5) transformed.xz *= mix(1.0, tC.w < tB.z * 0.55 ? 0.5 : 0.86, position.y) * (tC.w < tB.z * 0.55 ? 1.12 : 1.04);
transformed += tA.xyz;
// (a tree standing in the chunks is drawn there, all of it; and at the edge of what's drawn they come up out of the ground)
float away = distance(tA.xz, uCenter);
if (away < uRadius) transformed = tA.xyz;
transformed.y = mix(tA.y - 1.0, transformed.y, 1.0 - smoothstep(uReach * 0.9, uReach, away));
vLodXZ = transformed.xz; vLodY = transformed.y; vLodUp = normal.y;
vTree = vec4(part < 0.5 ? vec3(0.085, 0.06, 0.042) : tC.rgb * (0.80 + 0.45 * (tier + position.y) / 3.0), part < 0.5 ? 0.0 : 1.0 + position.y * 0.98);`)
        .replace('void main() {', 'uniform float uReach;\nvoid main() {');
      s.uniforms.uReach = { get value() { return self.reach; } } as THREE.IUniform;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec4 vTree;')
        // Clumps of leaf, a block at a time, so a crown isn't a plain box
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4(vTree.rgb * (vTree.a > 0.5 ? 0.80 + 0.40 * snH(floor(vLodXZ + 0.01) + floor(vLodY + 0.01) * 7.0) : 1.0), 1.0);')
        // The Frostfair's snow lies in its leaves as it does close by: thick along the top of each tier, thinning down its sides
        .replace('#include <alphatest_fragment>', `if (uSnow > 0.01 && vTree.a > 0.5) { float fall = snowLies(vLodXZ), k = max(step(0.5, vLodUp), step(1.25 - (vTree.a - 1.0) * 0.95, snH(floor(vLodXZ * 2.0 + 0.01) + floor(vLodY * 2.0 + 0.01) * 5.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.92, 0.98), k * smoothstep(0.15, 0.6, fall) * 0.92); }
#include <alphatest_fragment>`)
        // (whole trees: the ring that clips the ground would cut one in half)
        .replace('if (distance(vLodXZ, uCenter) < uRadius) discard;', '');
    };
    const self = this;
    this.mat.customProgramCacheKey = () => 'everrealm-farwoods';
  }

  /** A square of trees, as numbers (TREE_NUMS each). */
  private plant(key: string, a: Float32Array): void {
    const n = a.length / TREE_NUMS;
    if (!n) { this.squares.set(key, null); return; }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', this.geo.attributes.position); g.setAttribute('normal', this.geo.attributes.normal); g.setAttribute('part', this.geo.attributes.part);
    const A = new Float32Array(n * 4), Bt = new Float32Array(n * 4), C = new Float32Array(n * 4), box = new THREE.Box3(), p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const t = a.subarray(i * TREE_NUMS, (i + 1) * TREE_NUMS);
      A.set([t[0], t[1], t[2], t[3]], i * 4); Bt.set([t[4], t[5], t[6], t[7]], i * 4); C.set([t[9], t[10], t[11], t[8]], i * 4);
      box.expandByPoint(p.set(t[0], t[1], t[2])); box.expandByPoint(p.set(t[0], t[1] + t[4] + t[5], t[2]));
    }
    g.setAttribute('tA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('tB', new THREE.InstancedBufferAttribute(Bt, 4)); g.setAttribute('tC', new THREE.InstancedBufferAttribute(C, 4));
    g.instanceCount = n;
    g.boundingBox = box.expandByScalar(8); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, this.mat);
    m.matrixAutoUpdate = false;
    this.group.add(m);
    this.squares.set(key, m);
  }

  /** The hand-planted vale's trees, which no worker knows. */
  vale(trees: TreeNode[], tint: (x: number, z: number) => [number, number, number]): void {
    const out: number[] = [];
    for (const t of trees) { const s = sumUp({ x: t.x, y: t.y, z: t.z, leaves: t.leaves.flat() }, tint(t.x, t.z)); if (s) out.push(...s); }
    this.plant('vale', Float32Array.from(out));
  }

  /** Asked every frame: fetches the nearest square that's missing, two at a time and only when the ground underfoot is in, and lets go of those left behind. */
  update(dt: number, x: number, z: number, covered: number): void {
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.12;
    const R = this.reach, tx = Math.floor(x / WOOD), tz = Math.floor(z / WOOD), k = Math.ceil(R / WOOD);
    for (const [key, m] of this.squares) {
      if (key === 'vale') { if (m) m.visible = R > 0; continue; }
      const [ax, az] = key.split(',').map(Number), d = Math.hypot((ax + 0.5) * WOOD - x, (az + 0.5) * WOOD - z);
      if (d > R + WOOD * 1.6) { if (m) { this.group.remove(m); m.geometry.dispose(); } this.squares.delete(key); continue; }
      // (all of it inside the chunks, or all of it past the reach: nothing to draw)
      if (m) { m.visible = d + WOOD * 0.71 > covered && d - WOOD * 0.71 < R; m.geometry.setDrawRange(d > 560 ? TRUNK : 0, Infinity); } // (no trunks a long way off)
    }
    if (covered < 60 || this.asked >= 2) return;
    let best: [number, number] | null = null, near = R + WOOD * 0.7;
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
      const ax = tx + i, az = tz + j, d = Math.hypot((ax + 0.5) * WOOD - x, (az + 0.5) * WOOD - z);
      if (d >= near || this.squares.has(ax + ',' + az) || !this.open(ax * WOOD, az * WOOD)) continue;
      near = d; best = [ax, az];
    }
    if (!best) return;
    const key = best.join(',');
    this.squares.set(key, null);
    this.asked++;
    void this.ask(best[0] * WOOD, best[1] * WOOD).then((a) => { this.asked--; if (this.squares.has(key)) this.plant(key, a); }, () => { this.asked--; });
  }
}

// ---------------------------------------------------------------- Towns
const ROOF: Record<string, string> = {
  red: '#9a4630', blue: '#35507a', thatch: '#a88a50', slate: '#4e5866', copper: '#4f8272', russet: '#8a4a2c', stonetile: '#7e7866',
  shingle: '#6e6256', reed: '#a08c5a', oldthatch: '#7e7048', turf: '#5c7a3a', snow: '#e8eef6',
};

/**
 * A place seen from outside its chunks: walls for every house, its roof apart (the real roofs come in with the place's
 * props, a good way before you're there), and the plain stand-in boxes for whatever else is there. A box round a
 * roof was that same building, drawn as a box: it goes.
 */
export function farTown(s: Site, blocks: (x: number, y: number, z: number) => number, ground: (x: number, z: number) => number): { walls: THREE.BufferGeometry | null; roofs: THREE.BufferGeometry | null; reach: number; boxes: ImpostorBox[] } {
  const W = new Boxes(), R = new Boxes(), c = new THREE.Color();
  let reach = 0;
  const roofs = s.props.filter((d) => d.t === 'roof' && (d.span ?? 0) >= 5 && (d.len ?? 0) >= 5)
    .sort((a, b) => Math.floor(a.z / CHUNK) - Math.floor(b.z / CHUNK) || a.x - b.x); // (a street at a time, so the same few chunks are looked in)
  for (const d of roofs) {
    const len = d.len!, span = d.span!, ry = d.ry ?? 0, hw = Math.max(1.5, len / 2 - 0.8), hd = Math.max(1.5, span / 2 - 0.8);
    const cos = Math.cos(ry), sin = Math.sin(ry);
    const at = (u: number, y: number, v: number): [number, number, number] => [d.x + u * cos + v * sin, y, d.z - u * sin + v * cos];
    reach = Math.max(reach, Math.hypot(d.x - s.x, d.z - s.z) + Math.max(len, span));
    // The wall's own stuff, from the plan: the block that's most of the front a little under the eaves
    const seen = new Map<number, number>();
    for (const v of [-1, 1]) for (let u = -0.8; u <= 0.81; u += 0.2) for (const dy of [2, 3]) for (const off of [0.8, 1.3, 1.8]) {
      const [x, y, z] = at(u * hw, d.y - dy, v * (span / 2 - off)), id = blocks(Math.floor(x), Math.floor(y), Math.floor(z));
      if (id > 0 && id !== B.Glass) { seen.set(id, (seen.get(id) ?? 0) + 1); break; }
    }
    const id = [...seen].sort((a, b) => b[1] - a[1])[0]?.[0], m = id ? MAP_COLORS[id] : null;
    let foot = Infinity;
    for (const u of [-hw, 0, hw]) for (const v of [-hd, hd]) { const [x, , z] = at(u, 0, v); foot = Math.min(foot, ground(Math.floor(x), Math.floor(z))); }
    foot = Math.max(foot - 1, d.y - 40);
    if (!d.open && d.y > foot) {
      const k = 0.92 + ((Math.abs(Math.round(d.x * 7 + d.z * 13)) % 17) / 17) * 0.16;
      if (m) c.setRGB((m[0] / 255) ** 2.2 * k, (m[1] / 255) ** 2.2 * k, (m[2] / 255) ** 2.2 * k); else c.set('#b8a888');
      W.box(at, hw, hd, foot, d.y, c);
    }
    const thatch = d.mat === 'thatch' || d.mat === 'reed' || d.mat === 'oldthatch', rise = roofRise(span) * (d.roof?.pitch ?? 1), ov = roofOverhang(thatch);
    c.set(ROOF[d.mat ?? 'red'] ?? '#8a5a40');
    R.roof(at, len / 2 + 0.3, span / 2 + ov, d.y, d.y + roofApex(span, rise, ov), d.roof?.shape === 'hip' ? span / 2 : 0, c, m ? new THREE.Color().setRGB((m[0] / 255) ** 2.2, (m[1] / 255) ** 2.2, (m[2] / 255) ** 2.2) : new THREE.Color('#b8a888'));
  }
  const left = s.impostor.filter((b) => !roofs.some((d) => Math.abs(d.x - b.x) < b.w / 2 && Math.abs(d.z - b.z) < b.d / 2 && d.y < b.y + b.h / 2 + 5));
  // Towers, keeps and halls with no roof of that sort: their own outline, off the plan
  const boxes = left.filter((b) => b.cone || !solidOf(W, b, blocks));
  for (const b of left) reach = Math.max(reach, Math.hypot(b.x - s.x, b.z - s.z) + Math.max(b.w, b.d) / 2);
  return { walls: W.done(), roofs: R.done(), reach, boxes };
}

/**
 * What stands inside a stand-in's box, cut from the plan's own blocks two at a time: its battlements, its set-backs and
 * the colours of its walls. False if there's not enough there to go by (something made of props), and the box stands.
 */
function solidOf(W: Boxes, b: ImpostorBox, blocks: (x: number, y: number, z: number) => number): boolean {
  const Q = Math.max(b.w, b.d) > 48 ? 3 : 2, x0 = Math.floor(b.x - b.w / 2) - Q, z0 = Math.floor(b.z - b.d / 2) - Q, y0 = Math.floor(b.y - b.h / 2);
  const nx = Math.ceil(b.w / Q) + 3, nz = Math.ceil(b.d / Q) + 3, ny = Math.ceil(b.h / Q) + 4;
  const cell = new Uint16Array(nx * ny * nz), I = (i: number, j: number, k: number) => i + nx * (k + nz * j);
  let full = 0;
  for (let j = 0; j < ny; j++) for (let k = 1; k < nz - 1; k++) for (let i = 1; i < nx - 1; i++) {
    let id = 0;
    for (let n = 0; n < 4 && !id; n++) id = blocks(x0 + i * Q + (n & 1), y0 + j * Q + (n === 1 || n === 2 ? 1 : 0), z0 + k * Q + (n >> 1));
    if (id && MAP_COLORS[id]) { cell[I(i, j, k)] = id; full++; }
  }
  if (full < (nx * nz + ny * (nx + nz)) * 0.35) return false;
  const c = new THREE.Color(), at: At = (u, y, v) => [u, y, v];
  const paint = (id: number) => { const m = MAP_COLORS[id]!; c.setRGB((m[0] / 255) ** 2.2, (m[1] / 255) ** 2.2, (m[2] / 255) ** 2.2); return c; };
  for (let k = 1; k < nz - 1; k++) for (let i = 1; i < nx - 1; i++) {
    const X = x0 + i * Q, Z = z0 + k * Q;
    for (let j = 0; j < ny; j++) if (cell[I(i, j, k)] && !(j + 1 < ny && cell[I(i, j + 1, k)])) W.flat(at, X, Z, Q, y0 + (j + 1) * Q, paint(cell[I(i, j, k)]));
    // Each side in upright runs of one stuff
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const shows = (j: number) => (j < ny && cell[I(i, j, k)] && !cell[I(i + dx, j, k + dz)] ? cell[I(i, j, k)] : 0);
      for (let j = 0; j < ny;) { const id = shows(j); let e = j + 1; if (id) { while (shows(e) === id) e++; W.side(X, Z, Q, dx, dz, y0 + j * Q, y0 + e * Q, paint(id)); } j = e; }
    }
  }
  return true;
}

type At = (u: number, y: number, v: number) => [number, number, number];
class Boxes {
  private p: number[] = []; private n: number[] = []; private c: number[] = [];
  private quad(a: number[], b: number[], c: number[], d: number[], col: THREE.Color, k = 1): void {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
    for (const q of d === c ? [a, b, c] : [a, b, c, a, c, d]) { this.p.push(...q); this.n.push(nx / l, ny / l, nz / l); this.c.push(col.r * k, col.g * k, col.b * k); }
  }
  box(at: At, w: number, d: number, y0: number, y1: number, col: THREE.Color): void {
    this.quad(at(-w, y0, d), at(w, y0, d), at(w, y1, d), at(-w, y1, d), col); this.quad(at(w, y0, -d), at(-w, y0, -d), at(-w, y1, -d), at(w, y1, -d), col);
    this.quad(at(w, y0, d), at(w, y0, -d), at(w, y1, -d), at(w, y1, d), col); this.quad(at(-w, y0, -d), at(-w, y0, d), at(-w, y1, d), at(-w, y1, -d), col);
  }
  roof(at: At, w: number, d: number, y0: number, y1: number, hip: number, col: THREE.Color, gable: THREE.Color): void {
    const r = Math.max(0, w - hip), end = hip ? col : gable;
    this.quad(at(-w, y0, d), at(w, y0, d), at(r, y1, 0), at(-r, y1, 0), col); this.quad(at(w, y0, -d), at(-w, y0, -d), at(-r, y1, 0), at(r, y1, 0), col);
    const e1 = at(r, y1, 0), e2 = at(-r, y1, 0);
    this.quad(at(w, y0, d), at(w, y0, -d), e1, e1, end); this.quad(at(-w, y0, -d), at(-w, y0, d), e2, e2, end);
  }
  flat(at: At, x: number, z: number, q: number, y: number, col: THREE.Color): void { this.quad(at(x, y, z + q), at(x + q, y, z + q), at(x + q, y, z), at(x, y, z), col); }
  side(x: number, z: number, q: number, dx: number, dz: number, y0: number, y1: number, col: THREE.Color): void {
    const cx = x + q / 2 + (dx * q) / 2, cz = z + q / 2 + (dz * q) / 2, tx = (dz * q) / 2, tz = (-dx * q) / 2;
    this.quad([cx - tx, y0, cz - tz], [cx + tx, y0, cz + tz], [cx + tx, y1, cz + tz], [cx - tx, y1, cz - tz], col);
  }
  done(): THREE.BufferGeometry | null {
    if (!this.p.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    // (small numbers: there's a lot of this)
    g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.n, (v) => Math.round(v * 127)), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(Uint16Array.from(this.c, (v) => Math.round(Math.min(1, v) * 65535)), 3, true));
    g.computeBoundingSphere();
    return g;
  }
}

/** The plan's built blocks by place, each chunk's sorted out once and let go of when the towns are done. */
export function planBlocks(over: { get(k: number): ArrayLike<number> | undefined }): (x: number, y: number, z: number) => number {
  const by = new Map<number, Uint16Array | null>();
  return (x, y, z) => {
    const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK), key = chunkKey(cx, cz);
    let m = by.get(key);
    if (m === undefined) {
      const o = over.get(key);
      m = o ? new Uint16Array(CHUNK * CHUNK * SPAN) : null;
      if (o) for (let i = 0; i < o.length; i += 2) m![o[i]] = o[i + 1];
      if (by.size > 24) by.delete(by.keys().next().value!);
      by.set(key, m);
    }
    if (!m || y < MINY || y >= SY) return 0;
    return m[localIdx(x - cx * CHUNK, y, z - cz * CHUNK)];
  };
}
