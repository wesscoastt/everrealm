import * as THREE from 'three';

/**
 * The light a blade leaves in the air behind it (owner 2026-12-31, combat overhaul): a ribbon drawn from the last few
 * places the weapon's been, brightest at the edge and gone a sixth of a second later. The places between frames are
 * filled in on a curve, so it's a clean arc at any frame rate.
 */
const KEEP = 0.15, SUB = 5, MAX = 14;
interface Cut { a: THREE.Vector3; b: THREE.Vector3; t: number; w: number }
const A = new THREE.Vector3(), B = new THREE.Vector3();

export class SlashTrail {
  readonly mesh: THREE.Mesh;
  private cuts: Cut[] = [];
  private spare: Cut[] = [];
  private pos: THREE.BufferAttribute;
  private col: THREE.BufferAttribute;
  private color = new THREE.Color('#fff2d8');
  private clock = 0;
  private live = false;

  constructor(scene: THREE.Scene) {
    const n = MAX * SUB * 2, g = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3); this.col = new THREE.BufferAttribute(new Float32Array(n * 4), 4);
    this.pos.setUsage(THREE.DynamicDrawUsage); this.col.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pos); g.setAttribute('color', this.col);
    const ix: number[] = [];
    for (let i = 0; i < MAX * SUB - 1; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    g.setIndex(ix); g.setDrawRange(0, 0);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 5;
    scene.add(this.mesh);
  }

  /** Each frame: where the weapon's edge is (its foot and its point) while a blow is cutting, else null; `heavy` 0 to 1. */
  update(dt: number, edge: { a: THREE.Vector3; b: THREE.Vector3 } | null, color?: string | null, heavy = 0): void {
    this.clock += dt;
    if (edge) {
      if (!this.live) this.drop(0);
      if (color !== undefined) this.color.set(color ?? '#fff2d8');
      const c = this.spare.pop() ?? { a: new THREE.Vector3(), b: new THREE.Vector3(), t: 0, w: 0 };
      c.a.copy(edge.a); c.b.copy(edge.b); c.t = this.clock; c.w = 0.42 + 0.34 * heavy;
      this.cuts.push(c);
      if (this.cuts.length > MAX) this.spare.push(this.cuts.shift()!);
    }
    this.live = !!edge;
    while (this.cuts.length && this.clock - this.cuts[0].t > KEEP) this.spare.push(this.cuts.shift()!);
    const C = this.cuts, n = C.length;
    this.mesh.visible = n > 1;
    if (n < 2) return;
    let v = 0;
    const put = (p: THREE.Vector3, alpha: number) => { this.pos.setXYZ(v, p.x, p.y, p.z); this.col.setXYZW(v, this.color.r, this.color.g, this.color.b, alpha); v++; };
    const spline = (out: THREE.Vector3, k: 'a' | 'b', i: number, u: number) => {
      const p0 = C[Math.max(0, i - 1)][k], p1 = C[i][k], p2 = C[i + 1][k], p3 = C[Math.min(n - 1, i + 2)][k], u2 = u * u, u3 = u2 * u;
      for (const x of ['x', 'y', 'z'] as const) out[x] = 0.5 * (2 * p1[x] + (p2[x] - p0[x]) * u + (2 * p0[x] - 5 * p1[x] + 4 * p2[x] - p3[x]) * u2 + (3 * p1[x] - p0[x] - 3 * p2[x] + p3[x]) * u3);
    };
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < SUB; s++) {
      const u = s / SUB, age = (this.clock - (C[i].t + (C[i + 1].t - C[i].t) * u)) / KEEP, k = Math.max(0, 1 - age) ** 1.6 * C[i].w;
      spline(A, 'a', i, u); spline(B, 'b', i, u); put(A, 0); put(B, k);
    }
    put(C[n - 1].a, 0); put(C[n - 1].b, Math.max(0, 1 - (this.clock - C[n - 1].t) / KEEP) ** 1.6 * C[n - 1].w);
    this.pos.needsUpdate = true; this.col.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, (v / 2 - 1) * 6);
  }
  private drop(keep: number): void { while (this.cuts.length > keep) this.spare.push(this.cuts.shift()!); }
}
