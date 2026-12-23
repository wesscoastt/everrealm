import * as THREE from 'three';

// Distance detail for character and creature models. A townsperson is built from about forty small meshes, each a draw
// call and another for its shadow, so a busy street of them cost more than the town around them. Close by they're drawn
// piece by piece as ever, and their shadow as one. Further off the whole figure is one skinned mesh, every piece still
// moving with its joint, so a person is a draw or two however much they're wearing; and past ROUND_RANGE, where a
// rounded edge is less than a pixel or two, its boxes are plain ones.

/** Pieces are joined past this for foes and beasts (they flash when they're hit, piece by piece), and nearer for people in the street. */
const JOIN_RANGE = 16;
export const STREET_JOIN = 9;
const ROUND_RANGE = 22, DETAIL_RANGE = 30, SHADOW_RANGE = 34, SMALL = 0.1;
const BODY_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

/** One piece that goes into the joined figure: drawn with it, or only in its shadow (a painted face, a cape); and whether it swings by itself, or only with the joint it hangs from. */
interface Piece { mesh: THREE.Mesh; bone: number; drawn: boolean; own: boolean }

interface Parts {
  root: THREE.Object3D;
  /** The pieces the joined figure stands in for. */
  joined: THREE.Mesh[];
  /** Small pieces left as they are (textured, unlit or see-through), hidden far off. */
  small: THREE.Mesh[];
  pieces: Piece[];
  bones: THREE.Object3D[];
  sphere: THREE.Sphere;
  box: THREE.Box3;
  round: THREE.SkinnedMesh | null;
  square: THREE.SkinnedMesh | null;
  level: number;
}
const cache = new WeakMap<THREE.Object3D, Parts>();

const IDENTITY = new THREE.Matrix4(), M = new THREE.Matrix4(), INV = new THREE.Matrix4(), N3 = new THREE.Matrix3();
const V = new THREE.Vector3();

/** The joints as a skeleton, worked out from where the figure stands, so it's as exact at the far end of the world as at the near. */
class Joints extends THREE.Skeleton {
  constructor(private readonly root: THREE.Object3D, private readonly joints: THREE.Object3D[], private readonly standsIn: Set<THREE.Object3D>) {
    super(joints as THREE.Bone[], joints.map(() => IDENTITY));
  }
  override update(): void {
    const out = this.boneMatrices;
    if (!out) return;
    INV.copy(this.root.matrixWorld).invert();
    for (let i = 0; i < this.joints.length; i++) {
      const j = this.joints[i], stood = this.standsIn.has(j);
      // (a piece this figure stands in for is hidden itself, so nothing else is placing it)
      if (stood && j.parent) { j.updateMatrix(); j.matrixWorld.multiplyMatrices(j.parent.matrixWorld, j.matrix); }
      // Something put away since (a tool back on the belt), or hidden with the joint it hangs from: folded to nothing
      let o: THREE.Object3D | null = stood ? j.parent : j;
      while (o && o !== this.root && o.visible) o = o.parent;
      if (o === this.root) M.multiplyMatrices(INV, j.matrixWorld).toArray(out, i * 16);
      else (out as Float32Array).fill(0, i * 16, i * 16 + 16);
    }
    if (this.boneTexture) this.boneTexture.needsUpdate = true;
  }
}

interface Shape { pos: Float32Array; nor: Float32Array; col: Float32Array | null; index: ArrayLike<number> }
const shapes = new WeakMap<THREE.BufferGeometry, Shape>(), squares = new WeakMap<THREE.BufferGeometry, Shape>();

/** A geometry with its shared corners shared (a rounded box comes as nine hundred loose ones). Geometries are shared between people, so each is done once. */
function shapeOf(g: THREE.BufferGeometry): Shape {
  let s = shapes.get(g);
  if (s) return s;
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
  const seen = new Map<string, number>(), pos: number[] = [], nor: number[] = [], col: number[] = [];
  const total = g.index ? g.index.count : p.count, index = new Uint32Array(total);
  for (let i = 0; i < total; i++) {
    const v = g.index ? g.index.getX(i) : i;
    const k = `${Math.round(p.getX(v) * 1e4)},${Math.round(p.getY(v) * 1e4)},${Math.round(p.getZ(v) * 1e4)},${Math.round(n.getX(v) * 100)},${Math.round(n.getY(v) * 100)},${Math.round(n.getZ(v) * 100)}`
      + (c ? `,${Math.round(c.getX(v) * 500)},${Math.round(c.getY(v) * 500)},${Math.round(c.getZ(v) * 500)}` : '');
    let at = seen.get(k);
    if (at === undefined) {
      seen.set(k, (at = pos.length / 3));
      pos.push(p.getX(v), p.getY(v), p.getZ(v)); nor.push(n.getX(v), n.getY(v), n.getZ(v));
      if (c) col.push(c.getX(v), c.getY(v), c.getZ(v));
    }
    index[i] = at;
  }
  s = { pos: new Float32Array(pos), nor: new Float32Array(nor), col: c ? new Float32Array(col) : null, index };
  shapes.set(g, s);
  return s;
}

/** The same with a rounded box made a plain one. */
function squareOf(g: THREE.BufferGeometry): Shape {
  let s = squares.get(g);
  if (s) return s;
  const p = (g as THREE.BoxGeometry).parameters as { width?: number; height?: number; depth?: number } | undefined;
  if (g.type === 'RoundedBoxGeometry' && p?.width && p.height && p.depth && !g.attributes.color) {
    // (a hair smaller than the box it stands for, whose corners were cut)
    const b = new THREE.BoxGeometry(p.width * 0.985, p.height * 0.99, p.depth * 0.985);
    s = { pos: b.attributes.position.array as Float32Array, nor: b.attributes.normal.array as Float32Array, col: null, index: b.index!.array };
  } else s = shapeOf(g);
  squares.set(g, s);
  return s;
}

/** A piece that can be drawn as part of the joined figure and look the same: solid, plain-lit, one-sided, not glowing. */
function plainLit(m: THREE.Mesh): boolean {
  const mat = m.material as THREE.MeshLambertMaterial;
  return !Array.isArray(mat) && mat.type === 'MeshLambertMaterial' && !mat.map && !mat.transparent && mat.emissive.getHex() === 0 && mat.side === THREE.FrontSide
    && mat.onBeforeCompile === THREE.Material.prototype.onBeforeCompile && !m.children.length && !!m.geometry.attributes.normal;
}

function prepare(root: THREE.Object3D): Parts {
  const p: Parts = { root, joined: [], small: [], pieces: [], bones: [], sphere: new THREE.Sphere(), box: new THREE.Box3(), round: null, square: null, level: -1 };
  const at = new Map<THREE.Object3D, number>();
  const bone = (o: THREE.Object3D) => { let i = at.get(o); if (i === undefined) { at.set(o, (i = p.bones.length)); p.bones.push(o); } return i; };
  const shadowOnly: Piece[] = [];
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const single = !(m as THREE.InstancedMesh).isInstancedMesh && !(m as THREE.SkinnedMesh).isSkinnedMesh && !Array.isArray(m.material);
    // Pieces hidden when they're made (a blink's eyelids) and those with others hanging from them stay as they are
    if (single && m.visible && m.parent && plainLit(m)) {
      p.joined.push(m);
      // (cubes and hair come one to a joint, and some, a beast's leg, are the joint: each keeps its own swing)
      const own = (m.material as THREE.MeshLambertMaterial).vertexColors;
      p.pieces.push({ mesh: m, bone: bone(own ? m : m.parent), drawn: true, own });
      return;
    }
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    if (m.geometry.boundingSphere!.radius * Math.max(m.scale.x, m.scale.y, m.scale.z) < SMALL) p.small.push(m);
    // The rest are drawn on their own, but their shadow goes with the figure's (a net's holes it can't have: that keeps its own)
    const mat = m.material as THREE.Material;
    if (single && m.castShadow && m.visible && m.geometry.attributes.normal && !mat.alphaTest) shadowOnly.push({ mesh: m, bone: bone(m), drawn: false, own: true });
  });
  p.pieces.push(...shadowOnly);
  // How much room the figure takes, with an arm's swing over
  INV.copy(root.matrixWorld).invert();
  const b = new THREE.Box3();
  for (const { mesh } of p.pieces) {
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    p.box.union(b.copy(mesh.geometry.boundingBox!).applyMatrix4(M.multiplyMatrices(INV, mesh.matrixWorld)));
  }
  if (!p.box.isEmpty()) { p.box.getBoundingSphere(p.sphere); p.sphere.radius = p.sphere.radius * 1.3 + 0.2; }
  return p;
}

/** The figure as one mesh: the drawn pieces first, then those that only join its shadow. */
function join(p: Parts, square: boolean): THREE.SkinnedMesh {
  const list = p.pieces.map((q) => ({ ...q, s: square ? squareOf(q.mesh.geometry) : shapeOf(q.mesh.geometry) }));
  let verts = 0, total = 0;
  for (const { s } of list) { verts += s.pos.length / 3; total += s.index.length; }
  const pos = new Float32Array(verts * 3), nor = new Int8Array(verts * 4), col = new Uint16Array(verts * 4), si = new Uint8Array(verts * 4), sw = new Uint8Array(verts * 4);
  const index = verts > 65535 ? new Uint32Array(total) : new Uint16Array(total);
  let v = 0, t = 0, drawn = 0;
  for (const { mesh, bone, drawn: shown, own, s } of list) {
    const c = (mesh.material as THREE.MeshLambertMaterial).color, base = v;
    if (own) M.identity(); else { mesh.updateMatrix(); M.copy(mesh.matrix); }
    N3.getNormalMatrix(M);
    for (let i = 0; i < s.pos.length; i += 3, v++) {
      V.set(s.pos[i], s.pos[i + 1], s.pos[i + 2]).applyMatrix4(M).toArray(pos, v * 3);
      V.set(s.nor[i], s.nor[i + 1], s.nor[i + 2]).applyMatrix3(N3).normalize();
      nor[v * 4] = Math.round(V.x * 127); nor[v * 4 + 1] = Math.round(V.y * 127); nor[v * 4 + 2] = Math.round(V.z * 127);
      if (shown) {
        const k = s.col;
        col[v * 4] = Math.min(65535, Math.round(c.r * (k ? k[i] : 1) * 65535)); col[v * 4 + 1] = Math.min(65535, Math.round(c.g * (k ? k[i + 1] : 1) * 65535)); col[v * 4 + 2] = Math.min(65535, Math.round(c.b * (k ? k[i + 2] : 1) * 65535));
      }
      col[v * 4 + 3] = 65535;
      si[v * 4] = bone; sw[v * 4] = 255;
    }
    // A piece turned inside out by its place (a left hand made from a right one) is wound the other way
    const flip = mesh.matrixWorld.determinant() * p.root.matrixWorld.determinant() < 0;
    for (let i = 0; i < s.index.length; i += 3) {
      index[t++] = base + s.index[i]; index[t++] = base + s.index[i + (flip ? 2 : 1)]; index[t++] = base + s.index[i + (flip ? 1 : 2)];
    }
    if (shown) drawn = t;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.boundingBox = p.box; g.boundingSphere = p.sphere;
  const m = new THREE.SkinnedMesh(g, BODY_MAT);
  m.bindMode = THREE.DetachedBindMode;
  m.boundingBox = p.box; m.boundingSphere = p.sphere;
  m.bind(new Joints(p.root, p.bones, new Set(p.pieces.filter((q) => q.drawn && q.own).map((q) => q.mesh))), IDENTITY);
  // (people take shadows on themselves and beasts don't: as the pieces do, so nothing darkens as you walk away)
  m.receiveShadow = p.joined.filter((q) => q.receiveShadow).length * 2 > p.joined.length;
  m.raycast = () => {};
  // Its shadow is the whole figure; what's drawn is only the joined pieces, and close by none of them (they're drawn themselves)
  m.onBeforeShadow = () => g.setDrawRange(0, Infinity);
  m.onBeforeRender = () => g.setDrawRange(0, p.level === 0 ? 0 : drawn);
  m.userData.plain = true;
  p.root.add(m);
  return m;
}

/** Joining a figure takes a few milliseconds: a town coming into view does its people a few at a time, not all in one frame. */
let nextJoin = 0;

export function characterDetail(root: THREE.Object3D, distance: number, joinAt = JOIN_RANGE): void {
  let p = cache.get(root);
  const level = distance < joinAt ? 0 : distance < ROUND_RANGE ? 1 : distance < DETAIL_RANGE ? 2 : distance < SHADOW_RANGE ? 3 : 4;
  if (p && level === p.level) return;
  const now = performance.now(), square = level >= 2;
  if (!p || !(square ? p.square : p.round)) {
    if (now < nextJoin) return;
    if (!p) cache.set(root, (p = prepare(root)));
    if (p.pieces.length) {
      if (square) p.square ??= join(p, true); else p.round ??= join(p, false);
      // Its shadow is the joined figure's from here on
      for (const q of p.pieces) q.mesh.castShadow = false;
    }
    const end = performance.now();
    nextJoin = end + (end - now) * 3;
  }
  p.level = level;
  for (const m of p.joined) m.visible = level === 0;
  if (p.round) { p.round.visible = !square; p.round.castShadow = true; }
  if (p.square) { p.square.visible = square; p.square.castShadow = level < 4; }
  for (const m of p.small) m.visible = level < 3;
}
