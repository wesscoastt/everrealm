import * as THREE from 'three';
import * as P from './props';
import { meshPadded, PAD } from './meshCore';
import { GAMMER_BASE, GAMMER_REACH, GX, GY, GZ, PACE, PX, PZ, gammerBlocks, gammerPose, groundLocal, toLocal, type GammerPose } from './gammer';
import { buildGammer, buildParts, type DeckProp } from './gammerBuild';

// Gammer in the scene (world/gammer.ts has how she works, docs/GAMMER.md why): her shell and Scutton meshed from her
// grid by the world's own mesher, so the Back looks like the rest of the world; her head, flippers and tail moving on
// their own; the deck's props; and the three things the game asks of anything you can stand on while it moves: does
// a body run into her, is it aboard, and where has she carried it since the last frame.

/** Grass on her deck: the turf the Back laid, a sea-washed green. */
const TURF: [number, number, number] = [0.56, 0.74, 0.4];

/** Meshes a block grid (sx by sy by sz, x fastest then z then y) into a group, a 32-square tile at a time. */
export function meshGrid(data: Uint8Array, sx: number, sy: number, sz: number, mat: THREE.Material, shp?: Uint8Array): THREE.Group {
  const g = new THREE.Group();
  const at = (x: number, y: number, z: number) => (x < 0 || z < 0 || x >= sx || z >= sz ? 0 : data[x + sx * (z + sz * y)]);
  const tint = new Float32Array(32 * 32 * 6);
  for (let i = 0; i < 32 * 32; i++) { tint[i * 6] = TURF[0]; tint[i * 6 + 1] = TURF[1]; tint[i * 6 + 2] = TURF[2]; tint[i * 6 + 3] = 0.5; tint[i * 6 + 4] = 0.7; tint[i * 6 + 5] = 0.4; }
  for (let tz = 0; tz < sz; tz += 32) for (let tx = 0; tx < sx; tx += 32) {
    const pad = new Uint8Array(PAD * PAD * sy), sp = shp ? new Uint8Array(PAD * PAD * sy) : null;
    let any = false;
    for (let y = 0; y < sy; y++) for (let z = -1; z < 33; z++) for (let x = -1; x < 33; x++) {
      const id = at(tx + x, y, tz + z);
      if (!id) continue;
      const k = (x + 1) + PAD * ((z + 1) + PAD * y);
      pad[k] = id;
      if (sp && shp && tx + x < sx && tz + z < sz && tx + x >= 0 && tz + z >= 0) sp[k] = shp[tx + x + sx * (tz + z + sz * y)];
      if (x >= 0 && z >= 0 && x < 32 && z < 32) any = true;
    }
    if (!any) continue;
    // (the mesher reads below row 0 as stone: her keel's underside isn't drawn, and nobody sees it under the sea)
    const a = meshPadded(pad, sy, tx, tz, tint, 0, sp);
    if (!a.idx.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(a.pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(a.nor, 3, true));
    geo.setAttribute('aUv', new THREE.BufferAttribute(a.uv, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(a.col, 3));
    geo.setAttribute('aMeta', new THREE.BufferAttribute(a.meta, 2));
    geo.setIndex(new THREE.BufferAttribute(a.idx, 1));
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

function deckProp(M: P.PropMaterials, d: DeckProp): THREE.Object3D | null {
  switch (d.t) {
    case 'barrel': return P.barrel(M, d.s === 'water');
    case 'crate': return P.crate(M);
    case 'bench': return P.bench(M, d.n ?? 2);
    case 'lanternPost': return P.lanternPost(M);
    case 'bellFrame': return P.bellFrame(M);
    case 'hangingLamp': return P.hangingLamp(M);
    case 'fireplace': return P.fireplace(M);
    case 'noticeBoard': return P.noticeBoard(M);
    case 'smokeRack': return P.smokeRack(M, d.n ?? 3);
    case 'netRack': return P.netRack(M, d.n ?? 3, 2);
    case 'lobsterPots': return P.lobsterPots(M, 3);
    case 'spyglass': return P.spyglass(M);
    case 'hayRack': return P.hayRack(M);
    case 'trough': return P.trough(M);
    case 'planter': return P.planter(M, d.n ?? 0, d.n ?? 0);
    case 'tent': return P.tent(M, d.s ?? '#e8e2d2');
    case 'table': return P.table(M);
    case 'washLine': return P.washLine(M, d.n ?? 4, 7);
    case 'boat': return P.boat(M);
    case 'ropeCoil': return P.ropeCoil(M);
    case 'fishBox': return P.fishBox(M);
    case 'woodpile': return P.woodpile(M, d.n ?? 2, 3);
    case 'shutter': return P.shutter(M, d.s ?? '#2a4a7a');
    case 'ledger': { const g = new THREE.Group(); const t = P.table(M, 1.2); g.add(t); const c = P.candles(M); c.position.y = 0.8; g.add(c); return g; }
  }
  return null;
}

export class GammerIsle {
  readonly root = new THREE.Group();
  private readonly parts: Record<string, THREE.Group> = {};
  pose: GammerPose = gammerPose();
  private prev: GammerPose | null = null;
  private stroke = 0;

  constructor(M: P.PropMaterials, mat: THREE.Material) {
    const built = buildGammer();
    // Her shell and the village: the grid's x and z are offset so her pivot is the group's origin
    const shell = meshGrid(built.data, GX, GY, GZ, mat, built.shp);
    shell.position.set(-PX, 0, -PZ);
    this.root.add(shell);
    for (const part of buildParts()) {
      const outer = new THREE.Group(), inner = meshGrid(part.data, part.sx, part.sy, part.sz, mat);
      inner.position.set(-part.pivot[0], -part.pivot[1], -part.pivot[2]);
      outer.add(inner);
      outer.position.set(...part.at);
      this.root.add(outer);
      this.parts[part.name] = outer;
    }
    const deck = new THREE.Group();
    for (const d of built.props) {
      const o = deckProp(M, d);
      if (!o) continue;
      o.position.set(d.x, d.y, d.z);
      o.rotation.y = d.ry ?? 0;
      deck.add(o);
    }
    this.root.add(deck);
    this.root.matrixAutoUpdate = true;
    this.place(this.pose);
  }

  private place(p: GammerPose): void {
    this.root.position.set(p.x, GAMMER_BASE, p.z);
    this.root.rotation.y = p.yaw;
  }

  /** Puts her where the realm clock says (seconds of her round, world/gammer.ts roundTime) and moves her limbs. */
  update(dt: number, pose = gammerPose()): void {
    this.prev = this.pose;
    this.pose = pose;
    this.place(pose);
    // Her stroke: slow and deep under way, a lazy paddle lying off a harbour to hold her place
    const k = Math.min(1, Math.abs(pose.speed) / PACE);
    this.stroke += dt * (0.35 + 0.5 * k);
    const s = Math.sin(this.stroke), c = Math.cos(this.stroke), amp = 0.12 + 0.38 * k;
    const F = this.parts;
    if (F.frontR) { F.frontR.rotation.x = s * amp; F.frontR.rotation.y = 0.35 + c * amp * 0.5; }
    if (F.frontL) { F.frontL.rotation.x = -s * amp; F.frontL.rotation.y = -0.35 - c * amp * 0.5; }
    if (F.hindR) { F.hindR.rotation.x = Math.sin(this.stroke + 1.6) * amp * 0.5; F.hindR.rotation.y = 0.5; }
    if (F.hindL) { F.hindL.rotation.x = -Math.sin(this.stroke + 1.6) * amp * 0.5; F.hindL.rotation.y = -0.5; }
    if (F.tail) F.tail.rotation.y = Math.sin(this.stroke * 0.5) * 0.12;
    // Her head: it rises and falls with each stroke, and she looks about slowly, more so lying off a harbour
    if (F.head) {
      const t = performance.now() / 1000;
      F.head.rotation.z = -0.04 + Math.sin(this.stroke) * 0.035;
      F.head.rotation.y = Math.sin(t * 0.05) * (pose.calling !== null ? 0.35 : 0.12);
    }
  }

  /**
   * Looking out of her eye (Game.herEye; data/content/gammer.ts gmEye): just outside one eye, on `side` (+1 or -1 across
   * her), and a point ahead and a little outboard and down, where she looks: both in the world, carried by her head as it
   * rises with each stroke and turns. Her eyes are in the head part's grid at x 23, four blocks up from its pivot, and the
   * head's skin by them is eight and a half out either side: the camera sits just clear of it (world/gammerBuild.ts buildParts).
   */
  eyeView(side: number, pos: THREE.Vector3, look: THREE.Vector3): boolean {
    const h = this.parts.head;
    if (!h) return false;
    h.updateWorldMatrix(true, false);
    h.localToWorld(pos.set(24, 4.6, side * 8.9));
    h.localToWorld(look.set(70, 1.5, side * 28));
    return true;
  }

  /** Whether a body (feet at x, y, z) runs into her. */
  blocks(x: number, y: number, z: number, half: number, height: number): boolean {
    return gammerBlocks(this.pose, x, y, z, half, height);
  }

  /** Whether a point is on her deck or in the air just over it (standing, jumping) at a pose. */
  static over(p: GammerPose, x: number, y: number, z: number, onGround: boolean): boolean {
    if (Math.hypot(x - p.x, z - p.z) > GAMMER_REACH) return false;
    const [lx, ly, lz] = toLocal(p, x, y, z);
    const g = groundLocal(lx, lz, ly + 0.3);
    if (g === null) return false;
    return onGround ? Math.abs(ly - g) < 0.3 : ly > g - 0.3 && ly < g + 6;
  }

  aboard(pos: THREE.Vector3): boolean { return GammerIsle.over(this.pose, pos.x, pos.y, pos.z, true); }

  /**
   * Someone standing on her (or in the air over her) goes where she goes: where they are now, by how far she's moved
   * and turned since the last frame, and the turn to add to their heading; null if they're not aboard.
   */
  carry(pos: THREE.Vector3, onGround: boolean): { pos: THREE.Vector3; turn: number } | null {
    const a = this.prev, b = this.pose;
    if (!a || !GammerIsle.over(a, pos.x, pos.y, pos.z, onGround)) return null;
    const [lx, ly, lz] = toLocal(a, pos.x, pos.y, pos.z);
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
    let turn = b.yaw - a.yaw;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    return { pos: new THREE.Vector3(b.x + lx * c + lz * s, GAMMER_BASE + ly, b.z - lx * s + lz * c), turn };
  }
}

