import { bigRam, fistPearl, president } from '../world/corrieProps';
import { saltFlood, saltMan } from '../world/saltworks';
import * as THREE from 'three';
import * as P from '../world/props';
import { CreatureModel, mountModel } from '../entities/creatures';
import type { GameApi } from './api';
import { sleepingMother } from './sleepingMother';
import type { SetPiece } from '../data/content/types';
import type { VoxelWorld } from '../world/VoxelWorld';

// Story set pieces (data/content: RegionContent.pieces): things that stand in the world only while a
// chapter needs them. A Harrowgate wagon stopped on the verge with its barrels, a camp's fire and
// bedrolls the night after the sitting. Each is built when it should be there and you're near enough to
// see it, and taken away again when its chapter has moved on.

const NEAR = 170;

/** A piece standing in the world, and what moves on it. */
interface Live { o: THREE.Object3D; fire?: THREE.Mesh; goose?: CreatureModel; mother?: CreatureModel; pup?: CreatureModel; smoke?: THREE.Sprite[]; flick?: THREE.PointLight; flickAt?: number; /** Moves by itself: given the clock. */ beat?: (t: number) => void }

let smokeTex: THREE.CanvasTexture | null = null;
/** A soft grey puff, dense at the middle and gone at the edge, shared by every fire's smoke. */
function smokeTexture(): THREE.CanvasTexture {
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

/** A painted board on a post, its front along +z: weathered planks, the words in capitals, and (fish) a fish crossed out. */
function paintedSign(words: string[], o: { fish?: boolean; small?: boolean; tint?: string; ink?: string } = {}): THREE.Group {
  const g = new THREE.Group(), k = o.small ? 0.42 : 1, post = P.flat('#5a4630');
  const w = 1.15 * k, h = (o.fish ? 0.8 : 0.62) * k, top = (o.small ? 0.55 : 1.55);
  g.add(new THREE.Mesh(P.box(0.1 * k + 0.02, top, 0.1 * k + 0.02), post).translateY(top / 2));
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = Math.round(256 * h / w);
  const c = cv.getContext('2d')!;
  c.fillStyle = o.tint ?? '#c2aa80'; c.fillRect(0, 0, cv.width, cv.height);
  // the grain, and the planks' joins
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(70,50,30,${0.05 + (i % 5) * 0.02})`; c.fillRect(0, (i * 37) % cv.height, cv.width, 1 + (i % 3)); }
  c.fillStyle = 'rgba(60,40,24,0.35)'; for (let y = cv.height / 3; y < cv.height; y += cv.height / 3) c.fillRect(0, y, cv.width, 2);
  c.fillStyle = o.ink ?? '#8a1c16'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const lines = words.length || 1, room = o.fish ? cv.height * 0.62 : cv.height;
  words.forEach((t, i) => {
    let size = Math.min(40, room / (lines + 0.6));
    c.font = `bold ${size}px Georgia, serif`;
    while (c.measureText(t).width > cv.width - 18 && size > 10) { size -= 2; c.font = `bold ${size}px Georgia, serif`; }
    c.fillText(t, cv.width / 2, (room / (lines + 1)) * (i + 1) + 4);
  });
  if (o.fish) {
    const cx = cv.width / 2, cy = cv.height * 0.8;
    c.strokeStyle = c.fillStyle as string; c.lineWidth = 4;
    c.beginPath(); c.ellipse(cx - 6, cy, 30, 13, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(cx + 22, cy); c.lineTo(cx + 40, cy - 12); c.lineTo(cx + 40, cy + 12); c.closePath(); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(cx - 44, cy + 20); c.lineTo(cx + 48, cy - 20); c.stroke();
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Group(); board.position.y = top - h * 0.35;
  board.add(new THREE.Mesh(P.box(w + 0.06, h + 0.06, 0.06), P.flat('#6a5238')));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex }));
  face.position.z = 0.032; board.add(face);
  const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -0.032; board.add(back);
  g.add(board);
  return g;
}

/** Hargrove's map of the Counties' waters: every one ringed in red and marked MINE. */
function mapTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#e2d4b0'; c.fillRect(0, 0, 256, 160);
  c.strokeStyle = 'rgba(90,70,40,0.5)'; c.lineWidth = 2; c.strokeRect(4, 4, 248, 152);
  // the Wend and the Rill, and the waters on them
  c.strokeStyle = '#5a7aa8'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(40, 10); c.bezierCurveTo(60, 60, 50, 100, 80, 150); c.stroke();
  c.beginPath(); c.moveTo(150, 150); c.bezierCurveTo(180, 110, 220, 100, 250, 80); c.stroke();
  const waters: [number, number, number, string][] = [[70, 118, 16, 'MINE'], [150, 52, 10, 'MINE'], [120, 128, 11, 'MINE'], [205, 30, 8, 'MINE?'], [30, 60, 5, 'MINE'], [180, 90, 4, 'SMALL']];
  for (const [x, y, r, t] of waters) {
    c.fillStyle = '#6a8ab8'; c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c41e1a'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r + 6, r * 0.7 + 6, 0.2, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#a81812'; c.font = 'bold 11px Georgia, serif'; c.fillText(t, x + r + 6, y - r * 0.7 - 2);
  }
  c.fillStyle = '#3a5a8a'; c.fillRect(236, 0, 20, 160); c.fillStyle = '#a81812'; c.font = 'bold 12px Georgia, serif'; c.save(); c.translate(248, 120); c.rotate(-Math.PI / 2); c.fillText('THE SEA ??', 0, 0); c.restore();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SetPieces {
  private live = new Map<string, Live>();
  private t = 0;
  private clock = 0;

  constructor(private scene: THREE.Scene, private voxels: VoxelWorld, private M: P.PropMaterials, private pieces: SetPiece[]) {}

  /** A dragon lying down as a cat does: all four legs folded forward flat under her, her body tipped a little nose-down,
   *  wings drawn in along her sides and drooping. */
  private static lie(m: CreatureModel): void {
    m.legs.forEach((leg, i) => { leg.rotation.set(i < 2 ? -1.5 : -1.35, 0, 0); });
    for (const w of m.segs) { const sd = w.userData.sd as number; w.rotation.set(0, sd * 1.5, sd * -0.7); }
    m.body.rotation.x = 0.12;
  }

  update(dt: number, g: GameApi, at: THREE.Vector3): void {
    this.clock += dt;
    for (const l of this.live.values()) {
      if (l.fire) l.fire.rotation.y += dt * 0.6;
      // a loose goose grazes and turns about where she stands
      if (l.goose) { l.goose.update(dt, 0.4); l.o.rotation.y += Math.sin(this.clock * 0.7 + l.o.position.x) * dt * 0.5; }
      // the Old Mother lying on the dome: wings folded, legs drawn under her, her head down on her forefeet, breathing slow
      if (l.mother) {
        const m = l.mother;
        m.update(dt, 0);
        SetPieces.lie(m);
        if (m.head) m.head.rotation.set(0.55 + Math.sin(this.clock * 0.21) * 0.04, Math.sin(this.clock * 0.13) * 0.12, 0);
        m.root.scale.set(1, 1 + Math.sin(this.clock * 0.55) * 0.018, 1);
      }
      // a hatchling asleep: down on its belly with its head on the floor, breathing quick, and a leg going now and then
      if (l.pup) {
        const m = l.pup, t = this.clock * 1.7 + l.o.position.x;
        m.update(dt, 0);
        m.body.position.y = -0.38; m.body.rotation.set(0.1, 0, 0.1);
        m.legs.forEach((leg, i) => leg.rotation.set((i < 2 ? -1.4 : 1.4) + (i === 3 ? Math.max(0, Math.sin(this.clock * 9) * Math.sin(this.clock * 0.6 + l.o.position.z) - 0.5) * 0.4 : 0), 0, 0));
        if (m.head) m.head.rotation.set(1.0, 0.3, 0.15); // nodded down on its chest
        m.root.scale.set(1, 1 + Math.sin(t) * 0.03, 1);
      }
      l.beat?.(this.clock); // (the ship's heart, coming and going)
      // a town fire: the flames pulling at the light, and the smoke rolling up and thinning out
      if (l.flick) l.flick.intensity = l.flickAt! * (0.8 + Math.sin(this.clock * 11 + l.o.position.x) * 0.12 + Math.sin(this.clock * 23.7) * 0.08);
      if (l.smoke) for (const s of l.smoke) {
        const u = s.userData as { k: number; top: number; w: number; x?: number; z?: number; faint?: number };
        u.k = (u.k + dt / 7) % 1;
        s.position.y = 0.8 + u.k * u.top;
        s.position.x = (u.x ?? 0) + Math.sin(u.k * 3 + u.w) * 0.6 + u.k * (u.faint ? 0.8 : 2.2); // leaning off with the wind off the sea
        if (u.z !== undefined) s.position.z = u.z;
        s.scale.setScalar(1.2 + u.k * u.w * 2.2);
        (s.material as THREE.SpriteMaterial).opacity = (u.faint ?? 0.55) * Math.sin(u.k * Math.PI);
      }
    }
    this.t -= dt;
    if (this.t > 0) return;
    this.t = 0.5;
    for (const p of this.pieces) {
      const want = Math.hypot(p.x - at.x, p.z - at.z) < NEAR && this.voxels.isLoaded(p.x, p.z) && p.when(g);
      const have = this.live.get(p.id);
      if (want && !have) {
        const built = this.build(p);
        const y = p.y ?? this.voxels.groundBelow(p.x, at.y + 40, p.z);
        built.o.position.set(p.x, y, p.z);
        built.o.rotation.y = p.ry ?? 0;
        this.scene.add(built.o);
        this.live.set(p.id, built);
      } else if (!want && have) {
        this.scene.remove(have.o);
        this.live.delete(p.id);
      }
    }
  }

  private build(p: SetPiece): Live {
    const M = this.M;
    switch (p.kind) {
      case 'wagon': {
        // A company wagon under a tilt, its horse still in the shafts
        const m = mountModel({ coat: '#5a3a24', mane: '#1e1610', cloth: p.tint ?? '#7a2a24', seats: 3, wagon: { kind: 'covered', bed: 20, paint: p.tint ?? '#7a2a24', canvas: '#d8c8a8' } } as Parameters<typeof mountModel>[0]);
        return { o: m.root };
      }
      case 'barrels': {
        // Barrels set down off a tailboard, one on its side
        const g = new THREE.Group();
        [[0, 0, 0], [0.75, 0, 0.2], [-0.2, 0, 0.8]].forEach(([x, , z], i) => { const b = P.barrel(M); b.position.set(x, 0, z); b.rotation.y = i * 0.7; g.add(b); });
        const lying = P.barrel(M); lying.rotation.z = Math.PI / 2; lying.position.set(0.9, 0.38, 1.0); g.add(lying);
        return { o: g };
      }
      case 'campfire': {
        const g = P.firepit(M);
        const flame = new THREE.Mesh(P.campFlame(), M.fire);
        g.add(flame);
        const light = new THREE.PointLight('#ff9a40', 1.4, 10, 1.6); light.position.y = 0.9; g.add(light);
        return { o: g, fire: flame };
      }
      case 'bedroll': {
        // A blanket rolled out on a groundsheet, the pack at its head for a pillow
        const g = new THREE.Group();
        g.add(new THREE.Mesh(P.box(0.9, 0.05, 2.0), P.flat('#4a4436')).translateY(0.03));
        g.add(new THREE.Mesh(P.box(0.8, 0.12, 1.5), P.flat(p.tint ?? '#7a3a2e')).translateY(0.1).translateZ(0.2));
        g.add(new THREE.Mesh(P.box(0.6, 0.3, 0.35), P.flat('#6a5a3e')).translateY(0.18).translateZ(-0.8));
        return { o: g };
      }
      case 'ewe': {
        // An old ewe with a bell and a flat bag under her fleece (data/content/kleft.ts): she stands, looks round, and waits for you
        const c = new CreatureModel('sheep', { a: '#efe8d8', b: '#3a322c' }), g = new THREE.Group(); g.add(c.root);
        const bell = new THREE.Mesh(P.box(0.13, 0.15, 0.11), P.flat('#b8863a')); bell.position.set(0, 0.52, 0.62); g.add(bell);
        return { o: g, beat: () => c.update(0.016, 0) };
      }
      case 'saltman': return { o: saltMan() }; // (Salt Holm's seventh vote, content/saltHolm.ts)
      case 'bigram': { const o = bigRam(); let k = 0; return { o, beat: () => { k += 0.016; o.scale.y = 1 + Math.sin(k * 1.4) * 0.012; } }; } // (Corrie's, content/corrie.ts)
      case 'president': { const o = president(); let k = 0; return { o, beat: () => { k += 0.016; o.rotation.z = Math.sin(k * 0.9) * 0.015; } }; } // (and his goat)
      case 'fistpearl': return { o: fistPearl() }; // (Tor Ama's, content/torAma.ts)
      case 'saltflood': return { o: saltFlood(p.len ?? 80) };
      case 'cairn': {
        // A heap of white stones with a hat on it and a bunch of thyme
        const g = new THREE.Group();
        for (let i = 0; i < 26; i++) { const h = Math.abs(Math.sin(i * 47.3 + 2)), a = i * 2.4, ring = Math.floor(i / 10), r = 0.85 - ring * 0.32, m = new THREE.Mesh(P.box(0.3 + h * 0.22, 0.2 + h * 0.1, 0.28 + h * 0.12), P.flat(['#d8d0ba', '#c4bca6', '#e4dcc8'][i % 3])); m.position.set(Math.cos(a) * r, 0.12 + ring * 0.22, Math.sin(a) * r * 1.4); m.rotation.set(h * 0.3, a, h * 0.2); g.add(m); }
        g.add(new THREE.Mesh(P.box(0.46, 0.04, 0.46), P.flat('#6a5638')).translateY(0.78)); g.add(new THREE.Mesh(P.box(0.24, 0.16, 0.24), P.flat('#6a5638')).translateY(0.87));
        for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(P.box(0.03, 0.3, 0.03), P.flat('#6a8a4a')); t.position.set(-0.1 + i * 0.03, 0.5, 1.0); t.rotation.set(1.2, 0, (i - 3) * 0.15); g.add(t); }
        return { o: g };
      }
      case 'isleflags': { // two poles and a line of little flags between them, on an isle's own day
        const g = new THREE.Group(), pole = P.flat('#8a6a44'), cord = P.flat('#d8ccb0'), a = P.flat(p.tint ?? '#c83a2a'), b = P.flat('#f0e8d4'), cloths: THREE.Mesh[] = [];
        for (const x of [-3, 3]) { g.add(new THREE.Mesh(P.cyl(0.05, 0.07, 3.6, 7), pole).translateX(x).translateY(1.8)); const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), a); k.position.set(x, 3.66, 0); g.add(k); }
        const sag = (x: number) => 3.42 - (1 - (x / 3) ** 2) * 0.5;
        for (let i = 0; i < 12; i++) { const x0 = -3 + i * 0.5, x1 = x0 + 0.5, c = new THREE.Mesh(P.box(Math.hypot(0.5, sag(x1) - sag(x0)) + 0.01, 0.02, 0.02), cord); c.position.set(x0 + 0.25, (sag(x0) + sag(x1)) / 2, 0); c.rotation.z = Math.atan2(sag(x1) - sag(x0), 0.5); g.add(c);
          const f = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 3).rotateX(Math.PI).scale(1, 1, 0.08).translate(0, -0.21, 0), i % 2 ? b : a); f.position.set(x0 + 0.25, (sag(x0) + sag(x1)) / 2 - 0.02, 0); g.add(f); cloths.push(f); }
        g.traverse((o) => { o.castShadow = true; }); let t = p.x;
        return { o: g, beat: () => { t += 0.016; cloths.forEach((f, i) => { f.rotation.x = Math.sin(t * 2.6 + i * 0.7) * 0.32 + 0.14; }); } };
      }
      case 'blanketline': { // a grey blanket over a line between two posts, a beater leant on one of them (the Lazaret's Airing Day)
        const g = new THREE.Group(), post = P.flat('#8a7a5a'), wool = P.flat(p.tint ?? '#8a9ab0'), stripe = P.flat('#e8dcc4'), cane = P.flat('#c8a060');
        for (const x of [-1.6, 1.6]) g.add(new THREE.Mesh(P.cyl(0.05, 0.06, 2.1, 6), post).translateX(x).translateY(1.05));
        g.add(new THREE.Mesh(P.box(3.2, 0.03, 0.03), P.flat('#d8ccb0')).translateY(1.98)); const cloth = new THREE.Group(); cloth.position.y = 2; g.add(cloth);
        for (const s of [-1, 1]) { const m = new THREE.Mesh(P.box(2.3, 1.45 + s * 0.12, 0.05), wool); m.position.set(0, -0.72 - s * 0.06, s * 0.06); cloth.add(m); for (const y of [0.2, 1.2]) { const q = new THREE.Mesh(P.box(2.31, 0.09, 0.055), stripe); q.position.set(0, -y, s * 0.062); cloth.add(q); } }
        const h = new THREE.Mesh(P.cyl(0.02, 0.025, 1, 6), cane); h.position.set(1.78, 0.5, 0.16); h.rotation.x = -0.2; g.add(h); const w = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 5, 12), cane); w.position.set(1.78, 1.13, 0.03); g.add(w);
        g.traverse((o) => { o.castShadow = true; }); let t = p.x;
        return { o: g, beat: () => { t += 0.016; cloth.rotation.x = Math.sin(t * 1.3) * 0.05; } };
      }
      case 'sheep': { // one of Corrie's, down for the Friday Count (content/isleDays.ts)
        const n = Math.round(p.x * 7 + p.z * 3), c = new CreatureModel('sheep', { a: ['#efe8d8', '#e4dac4', '#d8ccb4', '#5a4e44'][n % 9 === 0 ? 3 : n % 3], b: n % 4 ? '#3a322c' : '#e0d4bc' }), g = new THREE.Group(); g.add(c.root); c.root.scale.multiplyScalar(0.86 + (n % 5) * 0.04);
        let t = n; return { o: g, beat: () => { t += 0.016; c.update(0.016, 0); c.root.rotation.y = Math.sin(t * 0.3) * 0.5; } };
      }
      case 'willowcoffin': case 'tallystick': case 'oldshoes': { // Silas Withey's own (he cut it green, and it's rooted), Tilda Marl's, and Odalys Quint's (content/serraRoads.ts)
        const g = new THREE.Group(), put = (geo: THREE.BufferGeometry, c: string, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, P.flat(c)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); };
        if (p.kind === 'willowcoffin') {
          for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const w = 0.36 + Math.sin((i + 1) * 0.55) * 0.05; put(P.box(0.05, 0.07, 2), i % 2 ? '#a08a52' : '#8a7844', s * w, 0.08 + i * 0.075, 0); put(P.box(w * 2, 0.07, 0.05), i % 2 ? '#8a7844' : '#a08a52', 0, 0.08 + i * 0.075, s); }
          for (let i = 0; i < 11; i++) for (const s of [-1, 1]) put(P.cyl(0.022, 0.022, 0.62, 5), '#b8a468', s * 0.44, 0.31, -0.95 + i * 0.19); for (let i = 0; i < 12; i++) put(P.box(0.92, 0.05, 0.15), i % 2 ? '#a8925a' : '#94814c', 0, 0.62 + (i % 2) * 0.012, -0.95 + i * 0.173, 0, 0, 0.02);
          for (const [x, z] of [[-0.42, -1], [0.42, -1], [-0.42, 1], [0.42, 1]]) for (let k = 0; k < 4; k++) put(new THREE.TorusGeometry(0.07, 0.014, 5, 9), '#e0d4b0', x, 0.14 + k * 0.13, z, Math.PI / 2, 0.3 * k, 0);
          for (let i = 0; i < 19; i++) { const a = i * 2.4, x = Math.sin(a) * 0.4, z = -0.9 + i * 0.1, h = 0.18 + (i * 7 % 5) * 0.07; put(P.cyl(0.01, 0.016, h, 5), '#8a9a4e', x, 0.64 + h / 2, z, Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); for (let k = 0; k < 3; k++) put(P.box(0.035, 0.012, 0.14), k === 1 ? '#b4c888' : '#8fae5c', x + Math.cos(a + k * 2) * 0.06, 0.7 + h * (0.35 + k * 0.3), z + Math.sin(a + k * 2) * 0.06, 0.35, a + k * 2, 0); }
          for (let i = 0; i < 8; i++) put(P.cyl(0.014, 0.03, 0.34, 5), '#c8b890', i % 2 ? 0.52 : -0.52, 0.06, -0.8 + i * 0.22, 0, 0, i % 2 ? 1.1 : -1.1);
        } else if (p.kind === 'tallystick') {
          put(P.box(0.07, 1.5, 0.035), '#5a3c24', 0, 0.74, 0, -0.14, 0, 0.06); for (let i = 0; i < 26; i++) put(P.box(i % 6 === 0 ? 0.075 : 0.045, 0.012, 0.04), '#d8b888', (i % 6 === 0 ? 0 : 0.014) - 0.045 + i * -0.0002, 0.16 + i * 0.045, 0.082 - i * 0.0063, -0.14, 0, 0.06); put(P.box(0.5, 0.1, 0.3), '#8a8478', 0, 0.05, -0.12);
        } else for (const [x, r] of [[-0.11, 0.25], [0.12, -0.5]]) { put(P.box(0.11, 0.035, 0.28), '#4a3424', x, 0.02, 0, 0, r, 0); put(P.box(0.105, 0.07, 0.13), '#a8483a', x + Math.sin(r) * 0.07, 0.06, Math.cos(r) * 0.07, 0, r, 0); put(P.box(0.105, 0.08, 0.05), '#a8483a', x - Math.sin(r) * 0.11, 0.07, -Math.cos(r) * 0.11, 0, r, 0); put(P.box(0.115, 0.02, 0.03), '#d8b850', x, 0.105, 0, 0, r, 0); put(new THREE.CircleGeometry(0.13, 9).rotateX(-Math.PI / 2), '#d8c49a', x * 1.6, 0.006, 0.06); }
        const o = new THREE.Group(); o.add(g); return { o };
      }
      case 'littlewillow': {
        // The oldest tree in the Sallow Wood: a mossed stump as wide as a cartwheel, a groove worn round it, and knee-high shoots, bitten off flat
        const g = new THREE.Group(), bark = P.flat('#6a6e58'), dark = P.flat('#474a3a'), moss = P.flat('#5e7a3e'), rod = P.flat('#8a8a4e'), leaf = P.flat('#8fae5c'), pale = P.flat('#b4c888');
        const put = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; g.add(o); };
        put(P.cyl(0.62, 0.8, 0.14, 11), bark, 0, 0.07, 0); put(P.cyl(0.55, 0.55, 0.05, 11), dark, 0, 0.165, 0); put(P.cyl(0.58, 0.63, 0.09, 11), bark, 0, 0.22, 0); put(P.cyl(0.36, 0.5, 0.05, 9), moss, -0.08, 0.28, 0.05);
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; put(P.box(0.16, 0.1, 0.62), i % 2 ? bark : moss, Math.cos(a) * 0.86, 0.04, Math.sin(a) * 0.86, 0, Math.PI / 2 - a, 0); }
        for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.34 + (i % 4) * 0.08, h = 0.24 + ((i * 7) % 5) * 0.045, x = Math.cos(a) * r, z = Math.sin(a) * r;
          put(P.cyl(0.013, 0.02, h, 5), rod, x, 0.26 + h / 2, z, Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
          for (let k = 0; k < 3; k++) put(P.box(0.03, 0.012, 0.13), k === 1 ? pale : leaf, x * (1.05 + k * 0.1) + Math.cos(a + k * 2) * 0.05, 0.3 + h * (0.45 + k * 0.27), z * (1.05 + k * 0.1) + Math.sin(a + k * 2) * 0.05, 0.3, a + k * 2, 0); }
        const o = new THREE.Group(); o.add(g); return { o };
      }
      case 'redstake': {
        // The Hill Works' mark: a sawn stake painted red to the shoulder, a number nailed on, a rag tied under its head
        const g = new THREE.Group(), red = P.flat('#a8342a');
        g.add(new THREE.Mesh(P.box(0.13, 0.7, 0.13), P.flat('#8a6a42')).translateY(0.35)); g.add(new THREE.Mesh(P.box(0.15, 0.62, 0.15), red).translateY(1.0));
        g.add(new THREE.Mesh(P.box(0.2, 0.14, 0.03), P.flat('#d8cba8')).translateY(0.95).translateZ(0.09)); g.add(new THREE.Mesh(P.box(0.19, 0.07, 0.19), red).translateY(1.2));
        const rag = new THREE.Mesh(P.box(0.3, 0.13, 0.02), red); rag.position.set(0.2, 1.16, 0.04); rag.rotation.z = -0.35; g.add(rag);
        g.rotation.z = Math.sin(p.x * 5 + p.z) * 0.07; g.traverse((o) => { o.castShadow = true; });
        const o = new THREE.Group(); o.add(g); return { o };
      }
      case 'mothersleep': {
        // Asleep on Cellar Row (Acts VIII and IX), with a little steam at her nose
        const s = sleepingMother(), g = new THREE.Group(), smoke: THREE.Sprite[] = []; g.add(s.root);
        for (let k = 0; k < 3; k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture(), color: '#dcd4cc', transparent: true, opacity: 0, depthWrite: false })); m.userData = { k: k / 3, top: 2.2, w: 0.35 + k * 0.1, x: (k - 1) * 0.3, faint: 0.2 }; s.nose.add(m); smoke.push(m); }
        return { o: g, smoke, beat: s.breathe };
      }
      case 'mother': {
        // The Old Mother of Serra, lying on the Hill (Act VII, actSevenD.ts): the dragon of the sky passes (game/DragonPass.ts),
        // come down, the same scale and colours
        const c = new CreatureModel('dragon', { a: '#3b3030', b: '#8a3a22', c: '#ff8a3a' }, 13);
        SetPieces.lie(c);
        // her belly, legs and wings left out, set down on the piece's floor: lying, not standing
        const skip = new Set<THREE.Object3D>([...c.legs, ...c.segs]), box = new THREE.Box3(), v = new THREE.Vector3();
        c.root.updateMatrixWorld(true);
        c.root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          for (let a: THREE.Object3D | null = o; a; a = a.parent) if (skip.has(a)) return;
          m.geometry.computeBoundingBox();
          const b = m.geometry.boundingBox!;
          for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) box.expandByPoint(m.localToWorld(v.set(x, y, z)));
        });
        c.root.position.y = -box.min.y;
        const g = new THREE.Group(); g.add(c.root);
        return { o: g, mother: c };
      }
      case 'warmglass': {
        // Plates of the ship's hull, no two broken alike, strapped on in rings with the Corvo's iron: seven rings down the shaft, four along the run
        const g = new THREE.Group(), glass = new THREE.MeshStandardMaterial({ color: '#d4ece6', emissive: '#58c8a8', emissiveIntensity: 0.75, roughness: 0.25, transparent: true, opacity: 0.88 }), iron = P.flat('#2e2e34');
        const ring = (at: THREE.Object3D, r: number, seed: number) => {
          for (let i = 0; i < 9; i++) {
            const h = Math.abs(Math.sin(seed * 12.9 + i * 78.2)), a = (i + h * 0.4) / 9 * Math.PI * 2, m = new THREE.Mesh(P.box(0.75 + h * 0.35, 0.7 + h * 0.5, 0.1), glass);
            m.position.set(Math.cos(a) * r, (h - 0.5) * 0.3, Math.sin(a) * r); m.rotation.set((h - 0.5) * 0.3, Math.PI / 2 - a, (h - 0.5) * 0.5); at.add(m);
          }
          for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, m = new THREE.Mesh(P.box(0.82, 0.09, 0.05), iron); m.position.set(Math.cos(a) * (r + 0.1), 0, Math.sin(a) * (r + 0.1)); m.rotation.y = Math.PI / 2 - a; at.add(m); }
        };
        for (let k = 0; k < 7; k++) { const o = new THREE.Group(); o.position.y = 1.4 - k * 1.7; ring(o, 1.75, k + 1); g.add(o); }
        for (let k = 0; k < 4; k++) { const o = new THREE.Group(); o.position.set(4.6 + k * 2.1, 3.5, 0); o.rotation.z = Math.PI / 2; ring(o, 1.72, k + 20); g.add(o); }
        return { o: g };
      }
      case 'leafbench': {
        // A black oak bench, two hundred years a bench, with green shoots out of its legs and along its seat
        const g = new THREE.Group(), oak = P.flat('#3a2a1e'), twig = P.flat('#6a7a3a'), leaf = P.flat('#7ab848'), young = P.flat('#b4dc70');
        const seat = new THREE.Mesh(P.box(1.9, 0.09, 0.42), oak); seat.position.y = 0.48; g.add(seat);
        for (const x of [-0.78, 0.78]) { const l = new THREE.Mesh(P.box(0.12, 0.46, 0.38), oak); l.position.set(x, 0.23, 0); g.add(l); }
        for (let i = 0; i < 11; i++) {
          const h = Math.abs(Math.sin(p.x * 3.1 + p.z * 1.7 + i * 41.3)), x = -0.9 + i * 0.18, len = 0.18 + h * 0.5, z = (h - 0.5) * 0.34;
          const t = new THREE.Mesh(P.box(0.025, len, 0.025), twig); t.position.set(x, 0.52 + len / 2, z); t.rotation.z = (h - 0.5) * 0.7; g.add(t);
          for (let j = 0; j < 3; j++) { const v = new THREE.Mesh(P.box(0.13, 0.02, 0.09), (i + j) % 3 ? leaf : young); v.position.set(x + Math.cos(j * 2.2 + i) * 0.08, 0.52 + len * (0.45 + j * 0.27), z + Math.sin(j * 2.2 + i) * 0.08); v.rotation.set(h * 0.6, j * 2.2 + i, 0.35); g.add(v); }
        }
        return { o: g };
      }
      case 'soup': {
        const g = new THREE.Group(), oak = P.flat('#7a5a3c'), dark = P.flat('#5a4028'), clay = P.flat('#c8a888'), cream = P.flat('#e8dcc4');
        const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const b = new THREE.Mesh(P.box(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); };
        for (const z of [-0.28, 0, 0.28]) box(3.6, 0.07, 0.26, z ? oak : dark, 0, 0.82, z); // three planks on two trestles
        for (const x of [-1.35, 1.35]) for (const s of [-1, 1]) { const l = new THREE.Mesh(P.box(0.09, 0.86, 0.09), dark); l.position.set(x, 0.4, s * 0.26); l.rotation.x = s * -0.22; g.add(l); }
        for (const s of [-1, 1]) { box(3.2, 0.07, 0.3, oak, 0, 0.46, s * 0.95); for (const x of [-1.3, 1.3]) box(0.08, 0.44, 0.26, dark, x, 0.22, s * 0.95); }
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.36, 14), new THREE.MeshStandardMaterial({ color: '#b06a3a', metalness: 0.7, roughness: 0.4 })); pot.position.set(0, 1.03, 0); g.add(pot);
        const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 14), P.flat('#c89a4a')); soup.position.set(0, 1.2, 0); g.add(soup);
        box(0.03, 0.5, 0.03, oak, 0.12, 1.36, 0.06, 0.4); // the ladle
        [[-1.3, 0.2], [-0.8, -0.22], [0.75, 0.24], [1.35, -0.16], [-0.6, 0.26], [1.0, -0.26]].forEach(([x, z], i) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.07, 0.09, 10), i % 2 ? clay : cream); b.position.set(x, 0.9, z); g.add(b); });
        box(0.34, 0.16, 0.18, P.flat('#b8803e'), -1.05, 0.93, 0.02, 0.3); // a loaf
        return { o: g };
      }
      case 'hotbrick': {
        // Three bricks left to warm against something, the top one red at the corners, with the air shaking over it
        const g = new THREE.Group(), clay = P.flat('#9a5238'), pale = P.flat('#b0684a'), hot = new THREE.MeshBasicMaterial({ color: '#ff9a5a' });
        [[-0.17, 0.07, 0.1], [0.17, 0.07, -0.06], [0.02, 0.21, 0.5]].forEach(([x, y, ry], i) => { const b = new THREE.Mesh(P.box(0.3, 0.13, 0.17), i % 2 ? pale : clay); b.position.set(x, y, 0); b.rotation.y = ry; g.add(b); });
        const rim = new THREE.Mesh(P.box(0.305, 0.03, 0.175), hot); rim.position.set(0.02, 0.17, 0); rim.rotation.y = 0.5; g.add(rim);
        return { o: g };
      }
      case 'barrow': {
        // A builder's barrow, set down on its legs: a sloped tray with flannel in it, one wheel, two handles worn pale
        const g = new THREE.Group(), oak = P.flat('#6e5236'), worn = P.flat('#a8865a'), iron = P.flat('#3a3a40'), wool = P.flat('#c8b89a');
        const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, rx = 0, rz = 0) => { const b = new THREE.Mesh(P.box(w, h, d), m); b.position.set(x, y, z); b.rotation.set(rx, 0, rz); g.add(b); };
        box(0.62, 0.05, 0.95, oak, 0, 0.42, 0); for (const s of [-1, 1]) box(0.05, 0.3, 0.98, oak, s * 0.34, 0.55, 0, 0, s * -0.22);
        box(0.66, 0.34, 0.05, oak, 0, 0.58, 0.5, 0.3); box(0.5, 0.12, 0.7, wool, 0, 0.5, -0.04);
        for (const s of [-1, 1]) { box(0.05, 0.05, 1.0, worn, s * 0.27, 0.46, -0.82, 0.12); box(0.05, 0.42, 0.05, oak, s * 0.27, 0.2, -0.36); }
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 16), iron); wheel.rotation.z = Math.PI / 2; wheel.position.set(0, 0.2, 0.62); g.add(wheel);
        for (const s of [-1, 1]) box(0.04, 0.05, 0.5, iron, s * 0.12, 0.3, 0.52, 0.5);
        return { o: g };
      }
      case 'shipheart': {
        // The heart of the Long Quiet, as big as a cottage: a shell of pale plates with a light going slowly up and down inside, held in a cradle of ribs
        const g = new THREE.Group(), pale = new THREE.MeshStandardMaterial({ color: '#d8ece8', emissive: '#5ac8b0', emissiveIntensity: 0.6, roughness: 0.3, transparent: true, opacity: 0.86 }), core = new THREE.MeshBasicMaterial({ color: '#d8fff0' }), rib = P.flat('#8aa09c');
        const mid = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), core); mid.position.y = 2.1; g.add(mid);
        for (let i = 0; i < 26; i++) {
          const k = (i + 0.5) / 26, ph = Math.acos(1 - 2 * k), th = i * 2.39996, r = 1.9, h = Math.abs(Math.sin(i * 12.98) * 0.5);
          const m = new THREE.Mesh(P.box(0.95 + h * 0.4, 0.95 + h * 0.3, 0.12), pale); m.position.set(Math.sin(ph) * Math.cos(th) * r, 2.1 + Math.cos(ph) * r * 0.92, Math.sin(ph) * Math.sin(th) * r); m.lookAt(0, 2.1, 0); m.rotateZ(h * 2); g.add(m);
        }
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(P.box(0.16, 0.72, 0.16), rib), r = 1.5 + Math.sin(j / 3 * 1.5) * 0.85; b.position.set(Math.cos(a) * r, 0.3 + j * 0.52, Math.sin(a) * r); b.rotation.set(Math.sin(a) * (0.7 - j * 0.24), 0, -Math.cos(a) * (0.7 - j * 0.24)); g.add(b); } }
        return { o: g, beat: (t) => { const s = 0.5 + 0.5 * Math.sin(t * 0.9); pale.emissiveIntensity = 0.4 + s * 0.55; mid.scale.setScalar(0.94 + s * 0.1); } };
      }
      case 'lipwinch': {
        // An iron-bound drum on an oak frame, a bar through each end, and the first links of a river-gate chain going off the front of it
        const g = new THREE.Group(), oak = P.flat('#5a4430'), iron = P.flat('#34343a'), worn = P.flat('#8a6e4a');
        const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, rx = 0) => { const b = new THREE.Mesh(P.box(w, h, d), m); b.position.set(x, y, z); b.rotation.x = rx; g.add(b); };
        for (const s of [-1, 1]) { box(0.14, 0.14, 1.5, oak, s * 0.75, 0.07, 0); for (const f of [-1, 1]) box(0.13, 1.15, 0.13, oak, s * 0.75, 0.58, f * 0.26, f * -0.4); for (const r of [0, Math.PI / 2]) box(0.07, 1.25, 0.07, worn, s * 0.95, 1.05, 0, r + 0.5); }
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.7, 12), oak); drum.rotation.z = Math.PI / 2; drum.position.y = 1.05; g.add(drum);
        for (let i = -3; i <= 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 5, 12), iron); t.rotation.y = Math.PI / 2; t.position.set(i * 0.16, 1.05, 0); g.add(t); }
        for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 5, 8), iron); l.position.set(0, 1.0 - i * 0.12, 0.35 + i * 0.17); l.rotation.set(0.6, i % 2 ? Math.PI / 2 : 0, 0); g.add(l); }
        return { o: g };
      }
      case 'cutting': {
        // A cutting off the Moot Oak, thumb-deep and standing up by itself: three twigs, and more leaves on them than there should be
        const g = new THREE.Group(), bark = P.flat('#6a5238'), leaf = P.flat('#5a9a48'), young = P.flat('#8ac860');
        for (let i = 0; i < 3; i++) {
          const a = i * 2.1 + 0.4, tw = new THREE.Mesh(P.box(0.05, 0.75 + i * 0.14, 0.05), bark); tw.position.set(Math.cos(a) * 0.1, 0.36, Math.sin(a) * 0.1); tw.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); g.add(tw);
          for (let j = 0; j < 4; j++) { const l = new THREE.Mesh(P.box(0.2, 0.03, 0.12), j > 1 ? young : leaf); l.position.set(Math.cos(a) * (0.12 + j * 0.06) + Math.cos(a + j * 2) * 0.1, 0.34 + j * 0.14, Math.sin(a) * (0.12 + j * 0.06) + Math.sin(a + j * 2) * 0.1); l.rotation.set(0.3, a + j * 2, 0.25); g.add(l); }
        }
        return { o: g };
      }
      case 'collar': {
        // A split iron ring bolted round a stub of pipe against the wall, a short bar to turn it by, a dial the size of a saucer
        const g = new THREE.Group(), iron = P.flat('#34343a'), rust = P.flat('#6a4430'), brass = P.flat('#b8903e');
        const cyl = (r: number, h: number, m: THREE.Material, y: number) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), m); c.position.y = y; g.add(c); return c; };
        cyl(0.34, 2.6, iron, 1.3); cyl(0.48, 0.34, rust, 1.05); cyl(0.42, 0.1, iron, 0.8); cyl(0.42, 0.1, iron, 1.3);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = new THREE.Mesh(P.box(0.1, 0.1, 0.1), brass); b.position.set(Math.cos(a) * 0.5, 1.05, Math.sin(a) * 0.5); b.rotation.y = -a; g.add(b); }
        const bar = new THREE.Mesh(P.box(1.5, 0.08, 0.08), iron); bar.position.set(0, 1.05, 0.52); bar.rotation.z = 0.35; g.add(bar);
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), P.flat('#e8e0cc')); dial.position.set(0, 1.65, 0.36); dial.rotation.x = Math.PI / 2; g.add(dial);
        return { o: g };
      }
      case 'plumb': {
        // A brass weight on a waxed line, hung on a bolt; it hangs straight
        const g = new THREE.Group(), bolt = new THREE.Mesh(P.box(0.1, 0.1, 0.24), P.flat('#4a4a50')); bolt.position.y = 1.7; g.add(bolt);
        const line = new THREE.Mesh(P.box(0.015, 0.75, 0.015), P.flat('#d8c8a0')); line.position.y = 1.32; g.add(line);
        const brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: 0.7, roughness: 0.35 });
        const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 10), brass); bob.position.y = 0.92; g.add(bob);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 10), brass); tip.position.y = 0.8; tip.rotation.x = Math.PI; g.add(tip);
        return { o: g };
      }
      case 'desk': {
        // A walnut table a yard and a half long, two sheets on it held down by a lump of pale glass, an inkpot and its pen, three candles
        const g = new THREE.Group(), wood = P.flat('#5a3a26'), dark = P.flat('#3e281a'), paper = P.flat('#efe6d0'), brass = P.flat('#b8903e'), wax = P.flat('#f0e8d4');
        const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const b = new THREE.Mesh(P.box(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); };
        box(1.6, 0.07, 0.85, wood, 0, 0.86, 0); box(1.46, 0.1, 0.7, dark, 0, 0.78, 0);
        for (const x of [-0.7, 0.7]) for (const z of [-0.32, 0.32]) box(0.09, 0.75, 0.09, dark, x, 0.375, z);
        box(0.3, 0.012, 0.42, paper, -0.22, 0.902, 0.08, 0.12); box(0.3, 0.012, 0.42, paper, 0.12, 0.906, 0.06, -0.08);
        box(0.14, 0.07, 0.1, new THREE.MeshStandardMaterial({ color: '#cfe8e4', emissive: '#6ab8b0', emissiveIntensity: 0.5, roughness: 0.3 }), -0.2, 0.945, -0.1, 0.5);
        box(0.09, 0.09, 0.09, dark, 0.46, 0.94, 0.2); box(0.02, 0.02, 0.3, paper, 0.4, 0.925, 0.0, 0.5);
        for (const [x, h] of [[0.5, 0.2], [0.62, 0.26], [0.56, 0.15]]) { box(0.09, 0.02, 0.09, brass, x, 0.905, -0.22); box(0.045, h, 0.045, wax, x, 0.91 + h / 2, -0.22); }
        return { o: g };
      }
      case 'windlass': {
        // Two trestles, a drum between them wound with rope, a crank with a handle at each end; the rope runs up over the Lift's beam and down
        const g = new THREE.Group(), oak = P.flat('#5a4634'), dark = P.flat('#3a2e24'), hemp = P.flat('#8a7650'), iron = P.flat('#3a3a40');
        for (const s of [-1, 1]) {
          for (const l of [-1, 1]) { const m = new THREE.Mesh(P.box(0.14, 1.25, 0.14), oak); m.position.set(l * 0.24, 0.6, s * 0.75); m.rotation.z = l * 0.36; g.add(m); }
          const foot = new THREE.Mesh(P.box(1.1, 0.12, 0.2), dark); foot.position.set(0, 0.06, s * 0.75); g.add(foot);
          const crank = new THREE.Mesh(P.box(0.07, 0.5, 0.07), iron); crank.position.set(0, 1.1 + s * 0.22, s * 0.98); g.add(crank);
          const grip = new THREE.Mesh(P.cyl(0.045, 0.045, 0.36, 8), oak); grip.rotation.x = Math.PI / 2; grip.position.set(0, 1.1 + s * 0.45, s * 1.14); g.add(grip);
        }
        const drum = new THREE.Mesh(P.cyl(0.17, 0.17, 1.9, 10), oak); drum.rotation.x = Math.PI / 2; drum.position.y = 1.1; g.add(drum);
        for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(P.cyl(0.23, 0.23, 0.07, 10), hemp); c.rotation.x = Math.PI / 2; c.position.set(0, 1.1, -0.36 + i * 0.09); g.add(c); }
        return { o: g };
      }
      case 'castpipe': {
        // Three metres of cast pipe wide enough to put your head in, a bolted flange at each end, tar all over it and running
        const g = new THREE.Group(), tar = P.flat('#15110f'), blue = P.flat('#4a5a6c'), hole = P.flat('#050506'), pale = P.flat('#8a96a2');
        const tube = new THREE.Mesh(P.cyl(0.38, 0.38, 3, 14), tar); tube.rotation.x = Math.PI / 2; tube.position.y = 0.5; g.add(tube);
        for (const s of [-1, 1]) {
          const wiped = s > 0 && !p.small, f = new THREE.Mesh(P.cyl(0.52, 0.52, 0.14, 16), wiped ? blue : tar); f.rotation.x = Math.PI / 2; f.position.set(0, 0.52, s * 1.5); g.add(f);
          const h = new THREE.Mesh(P.cyl(0.29, 0.29, 0.02, 14), hole); h.rotation.x = Math.PI / 2; h.position.set(0, 0.52, s * 1.58); g.add(h);
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = new THREE.Mesh(P.box(0.08, 0.08, 0.07), wiped ? pale : tar); b.position.set(Math.cos(a) * 0.42, 0.52 + Math.sin(a) * 0.42, s * 1.6); g.add(b); }
        }
        for (const [x, z, w] of [[0.3, -0.9, 1], [-0.35, 0.2, 1.3], [0.2, 0.8, 0.8]]) { const d = new THREE.Mesh(P.cyl(0.42 * w, 0.5 * w, 0.03, 12), tar); d.position.set(x, 0.02, z); g.add(d); }
        return { o: g };
      }
      case 'pup': {
        // One of the Old Mother's hatchlings (Act VII, actSevenH.ts), her colours not come in yet, asleep on its belly
        const c = new CreatureModel('drake', { a: '#4a3a3a', b: '#c07a4a', c: '#ffb060' }, 0.62), g = new THREE.Group();
        g.add(c.root);
        return { o: g, pup: c };
      }
      case 'steam': {
        // Steam standing off a hot pool, `len` across: slow pale puffs, thinning as they go up (the town fires' smoke, wet)
        const g = new THREE.Group(), w = p.len ?? 6, smoke: THREE.Sprite[] = [];
        for (let i = 0; i < 9; i++) {
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture(), color: '#eef4f0', transparent: true, depthWrite: false, opacity: 0 }));
          s.userData = { k: i / 9, top: 5 + (i % 3), w: 0.7 + (i % 3) * 0.3, x: Math.cos(i * 2.4) * w * 0.32, z: Math.sin(i * 2.4) * w * 0.32, faint: 0.5 };
          smoke.push(s); g.add(s);
        }
        return { o: g, smoke };
      }
      case 'shiplight': {
        // The shape cut at the back of the carved oak, lit: the ship from above, a line at a time (world/sallowOak.ts SHAPE)
        const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#c4fff0' }), bar = (x: number, y: number, len: number, a: number) => {
          const b = new THREE.Mesh(P.box(len, 0.16, 0.08), m); b.position.set(x, y, 0.1); b.rotation.z = a; g.add(b);
        };
        bar(0, 5.5, 10.6, 0);
        for (const x of [-3, 0, 3]) { bar(x - 0.5, 6.7, 2.4, -1.1); bar(x - 0.5, 4.3, 2.4, 1.1); }
        for (const y of [0.35, 0.95, 1.55]) bar(0, y, 10.4, 0);
        const light = new THREE.PointLight('#a8ffe8', 9, 14, 1.4); light.position.set(0, 4, 2.5); g.add(light);
        return { o: g };
      }
      case 'chain': {
        // A wardens' chain (Act VII, actSevenD.ts): an iron ring let into the rock, and from it a chain of links as long as
        // a forearm going `len` forward and `rise` up, sagging a little, to where it lies over her
        // (small: a further length, joined on to the one before, with no ring of its own)
        const g = new THREE.Group(), iron = P.flat(p.tint ?? '#3a3a3e'), rust = P.flat('#5a3a2a');
        if (!p.small) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.16, 6, 14), iron); ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; g.add(ring);
          const plate = new THREE.Mesh(P.box(1.8, 0.12, 1.8), rust); plate.position.y = 0.04; g.add(plate);
        }
        const link = new THREE.TorusGeometry(0.34, 0.09, 5, 10); link.scale(1.55, 1, 1);
        const A = new THREE.Vector3(0, 0.3, 0), Bp = new THREE.Vector3(0, p.rise ?? 10, p.len ?? 10);
        const L = A.distanceTo(Bp), n = Math.max(4, Math.round(L / 0.62));
        for (let i = 0; i < n; i++) {
          const k = (i + 0.5) / n, q = A.clone().lerp(Bp, k);
          q.y -= Math.sin(k * Math.PI) * L * 0.04; // the sag
          const nx = A.clone().lerp(Bp, Math.min(1, k + 0.01)); nx.y -= Math.sin(Math.min(1, k + 0.01) * Math.PI) * L * 0.04;
          const holder = new THREE.Object3D(); holder.position.copy(q); holder.lookAt(nx);
          if (i % 2) holder.rotateZ(Math.PI / 2);
          const m = new THREE.Mesh(link, i % 7 === 3 ? rust : iron); m.rotation.y = Math.PI / 2; holder.add(m);
          g.add(holder);
        }
        return { o: g };
      }
      case 'goose': {
        // a goose loose from the fair flock, white with an orange bill, as the Goose Fair's own (game/Seasons.ts)
        const c = new CreatureModel('duck', { a: p.tint ?? '#f2f0ea', b: '#e89030' });
        c.root.scale.setScalar(1.25);
        const g = new THREE.Group(); g.add(c.root);
        return { o: g, goose: c };
      }
      case 'glass': {
        // A tall glass in a carved frame on two posts, tilted back a touch; in front, a stool to sit on; beside it a
        // little table with combs, a pot of rouge and a jar of pins. Its front looks along +z.
        const g = new THREE.Group(), wood = P.flat(p.tint ?? '#5a3420'), gilt = P.flat('#c8a050');
        const glass = new THREE.MeshStandardMaterial({ color: '#cfdde4', metalness: 0.85, roughness: 0.08, emissive: '#2a3a44', emissiveIntensity: 0.35 });
        for (const x of [-0.55, 0.55]) {
          g.add(new THREE.Mesh(P.box(0.1, 1.9, 0.1), wood).translateX(x).translateY(0.95));
          g.add(new THREE.Mesh(P.box(0.12, 0.08, 0.6), wood).translateX(x).translateY(0.04));
          g.add(new THREE.Mesh(P.box(0.13, 0.13, 0.13), gilt).translateX(x).translateY(1.95));
        }
        const frame = new THREE.Group();
        frame.position.set(0, 1.15, 0); frame.rotation.x = -0.08;
        frame.add(new THREE.Mesh(P.box(0.92, 1.5, 0.06), wood));
        frame.add(new THREE.Mesh(P.box(0.78, 1.36, 0.02), glass).translateZ(0.035));
        frame.add(new THREE.Mesh(P.box(0.98, 0.07, 0.08), gilt).translateY(0.78));
        frame.add(new THREE.Mesh(P.box(0.98, 0.07, 0.08), gilt).translateY(-0.78));
        frame.add(new THREE.Mesh(P.box(0.3, 0.14, 0.08), gilt).translateY(0.86));
        g.add(frame);
        g.add(new THREE.Mesh(P.box(1.12, 0.06, 0.06), wood).translateY(0.42));
        const stool = new THREE.Group(); stool.position.set(0, 0, 1.0);
        stool.add(new THREE.Mesh(P.cyl(0.22, 0.22, 0.06, 10), P.flat('#7a2a24')).translateY(0.47));
        for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) stool.add(new THREE.Mesh(P.box(0.05, 0.45, 0.05), wood).translateX(x).translateZ(z).translateY(0.22));
        g.add(stool);
        const table = new THREE.Group(); table.position.set(0.95, 0, 0.35);
        table.add(new THREE.Mesh(P.box(0.5, 0.05, 0.4), wood).translateY(0.72));
        for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) table.add(new THREE.Mesh(P.box(0.05, 0.7, 0.05), wood).translateX(x).translateZ(z).translateY(0.35));
        table.add(new THREE.Mesh(P.cyl(0.05, 0.05, 0.08, 8), P.flat('#a83a3a')).translateX(-0.12).translateY(0.79));
        table.add(new THREE.Mesh(P.cyl(0.04, 0.05, 0.12, 8), P.flat('#c8d8e0')).translateX(0.1).translateY(0.81).translateZ(-0.06));
        table.add(new THREE.Mesh(P.box(0.16, 0.02, 0.05), P.flat('#e8dcc0')).translateX(0.05).translateY(0.76).translateZ(0.1));
        g.add(table);
        return { o: g };
      }
      case 'tent':
        return { o: P.tent(M, p.tint ?? '#c8b890') };
      case 'sign': {
        // A painted board on a post (Old Man Hargrove's): weathered planks, his words in red, a crossed-out fish
        const inner = paintedSign(p.words ?? [], { fish: p.fish, small: p.small, tint: p.tint });
        // (knocked over and lying back on the reeds, tilted up enough to read over them)
        if (p.fallen) { inner.rotation.x = -1.05; inner.rotation.z = 0.18; inner.position.y = 0.1; }
        const g = new THREE.Group(); g.add(inner);
        return { o: g };
      }
      case 'puddle': {
        const r = p.small ? 0.45 : 1.1;
        const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), new THREE.MeshStandardMaterial({ color: '#5a7890', roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.85 }));
        m.rotation.x = -Math.PI / 2; m.position.y = 0.025; m.scale.set(1, 0.72, 1);
        const g = new THREE.Group(); g.add(m);
        return { o: g };
      }
      case 'duck': {
        // a mallard on the water, turning about where it floats
        const c = new CreatureModel('duck', { a: p.tint ?? '#8a7a5e', b: '#e8a030' });
        const g = new THREE.Group(); g.add(c.root);
        return { o: g, goose: c };
      }
      case 'jetty': {
        // Dot Crabb's landing: planks on posts out from the bank (along +z), ten of Hargrove's notices nailed up its posts, a
        // board at the shore end, and her rods for hire in a rack
        const g = new THREE.Group(), deck = P.flat('#8a6e4a'), post = P.flat('#5a4630');
        g.add(new THREE.Mesh(P.box(1.8, 0.12, 7.0), deck).translateY(0.12).translateZ(3.3));
        for (let i = 0; i < 8; i++) g.add(new THREE.Mesh(P.box(1.82, 0.02, 0.04), P.flat('#5e4a32')).translateY(0.19).translateZ(i * 0.9));
        let k = 0;
        for (const z of [0.5, 2.5, 4.5, 6.5]) for (const x of [-0.85, 0.85]) {
          g.add(new THREE.Mesh(P.box(0.18, 5.0, 0.18), post).translateX(x).translateY(-1.9).translateZ(z));
          g.add(new THREE.Mesh(P.box(0.14, 0.7, 0.14), post).translateX(x).translateY(0.55).translateZ(z));
          for (let j = 0; j < (k < 2 ? 2 : 1) && k < 10; j++, k++) {
            const note = new THREE.Mesh(P.box(0.2, 0.26, 0.01), P.flat(k < 3 ? '#a8a888' : '#efe6d0'));
            note.position.set(x + (x < 0 ? -0.08 : 0.08), 0.62 - j * 0.3, z); note.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; note.rotation.z = (k % 3 - 1) * 0.12;
            g.add(note);
          }
        }
        const board = paintedSign(['PUBLIC LANDING', 'RODS FOR HIRE 2d'], { tint: '#b8a47e', ink: '#2a2a3a' });
        board.position.set(-1.4, 0, -0.3); board.rotation.y = Math.PI; g.add(board);
        const rack = new THREE.Group(); rack.position.set(1.4, 0, -0.4);
        rack.add(new THREE.Mesh(P.box(0.9, 0.06, 0.06), post).translateY(1.0));
        for (const x of [-0.4, 0.4]) rack.add(new THREE.Mesh(P.box(0.06, 1.0, 0.06), post).translateX(x).translateY(0.5));
        for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(P.cyl(0.015, 0.025, 2.0, 5), P.flat('#8a6a3a')); r.position.set(-0.25 + i * 0.25, 1.0, 0.12); r.rotation.x = -0.25; rack.add(r); }
        g.add(rack);
        return { o: g };
      }
      case 'hut': {
        // Hargrove's lean-to (open along +z): plank walls, a sloping roof, the maps of every water he's claimed pinned up
        // the back wall, more on the table, a chest of deeds, and a pale shape between two nails where a rod once hung
        const g = new THREE.Group(), plank = P.flat('#6e5236'), dark = P.flat('#4a3624');
        g.add(new THREE.Mesh(P.box(3.2, 2.3, 0.12), plank).translateY(1.15).translateZ(-1.0));
        for (const x of [-1.55, 1.55]) g.add(new THREE.Mesh(P.box(0.12, 2.0, 2.0), plank).translateX(x).translateY(1.0));
        for (const x of [-1.55, 1.55]) g.add(new THREE.Mesh(P.box(0.14, 2.0, 0.14), dark).translateX(x).translateY(1.0).translateZ(1.0));
        const roof = new THREE.Mesh(P.box(3.6, 0.1, 2.7), P.flat('#5a4a3a')); roof.position.set(0, 2.22, 0.05); roof.rotation.x = 0.2; g.add(roof);
        const map = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshLambertMaterial({ map: mapTexture() }));
        map.position.set(0.25, 1.35, -0.935); g.add(map);
        for (const x of [-1.45, -0.25]) g.add(new THREE.Mesh(P.box(0.03, 0.03, 0.05), P.flat('#3a3a3a')).translateX(x).translateY(2.0).translateZ(-0.92));
        g.add(new THREE.Mesh(P.box(1.15, 0.035, 0.005), P.flat('#a88a64')).translateX(-0.85).translateY(1.99).translateZ(-0.935));
        const table = new THREE.Group(); table.position.set(0, 0, -0.3);
        table.add(new THREE.Mesh(P.box(1.3, 0.06, 0.7), plank).translateY(0.76));
        for (const [x, z] of [[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]]) table.add(new THREE.Mesh(P.box(0.06, 0.74, 0.06), dark).translateX(x).translateZ(z).translateY(0.37));
        [[-0.3, 0.05, 0.25], [0.1, -0.1, -0.15], [0.35, 0.12, 0.4]].forEach(([x, z, r]) => { const s = new THREE.Mesh(P.box(0.42, 0.006, 0.3), P.flat('#e6dcc0')); s.position.set(x, 0.795, z); s.rotation.y = r; table.add(s); });
        for (const [x, z] of [[-0.25, 0.02], [0.05, -0.12], [0.4, 0.15], [0.3, 0.05]]) table.add(new THREE.Mesh(P.cyl(0.015, 0.015, 0.05, 6), P.flat('#c41e1a')).translateX(x).translateY(0.82).translateZ(z));
        g.add(table);
        const chest = new THREE.Group(); chest.position.set(1.1, 0, -0.55);
        chest.add(new THREE.Mesh(P.box(0.8, 0.5, 0.5), dark).translateY(0.25));
        chest.add(new THREE.Mesh(P.box(0.82, 0.06, 0.52), P.flat('#c8a050')).translateY(0.42));
        chest.add(new THREE.Mesh(P.box(0.5, 0.02, 0.36), P.flat('#e6dcc0')).translateY(0.51).translateZ(0.02));
        g.add(chest);
        const stool = new THREE.Mesh(P.cyl(0.2, 0.2, 0.45, 8), plank); stool.position.set(-0.9, 0.22, 0.1); g.add(stool);
        return { o: g };
      }
      case 'blaze': {
        // A fire on the ground, len across: flames standing up off burnt timber, the glow of it, and its smoke
        const g = new THREE.Group(), w = p.len ?? 3, char = P.flat('#1e1814'), coal = P.flat('#3a2418');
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
        const light = new THREE.PointLight('#ff8a30', 2.2 + w * 0.4, 8 + w * 3, 1.5); light.position.y = 1.4; g.add(light);
        const smoke: THREE.Sprite[] = [];
        for (let i = 0; i < 7; i++) {
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture(), color: '#4a4440', transparent: true, depthWrite: false, opacity: 0 }));
          s.userData = { k: i / 7, top: 9 + w * 2, w: 0.8 + (i % 3) * 0.4 };
          smoke.push(s); g.add(s);
        }
        return { o: g, smoke, flick: light, flickAt: light.intensity };
      }
      case 'rib': {
        // One of the Long Quiet's ribs, down (world/longQuiet.ts): a long pale bow of it lying across the floor, one end
        // propped on the shards of the shell it broke out of, `len` long. Nacre-pale, ridged, no tool marks on it.
        const g = new THREE.Group(), L = p.len ?? 5, bone = P.flat('#e2dccf'), pale = P.flat('#f0ece4'), groove = P.flat('#b8b0a2');
        // one smooth bow, its segments laid tangent along an arc, thinning toward the tip; one end on the floor, the
        // other propped up on the flakes
        const n = Math.max(8, Math.round(L * 2.4)), span = 0.9, R = L / span;
        for (let i = 0; i < n; i++) {
          const th = -span / 2 + (span * (i + 0.5)) / n, k = i / (n - 1);
          const x = R * Math.sin(th), y = R * Math.cos(th) - R * Math.cos(span / 2) + 0.22 + (x / L + 0.5) * 0.65;
          const tilt = Math.atan(0.65 / L) - th, thick = 0.46 - k * 0.16, wide = 0.56 - k * 0.2;
          const seg = new THREE.Mesh(P.box((L / n) * 1.12, thick, wide), bone);
          seg.position.set(x, y, 0); seg.rotation.z = tilt; g.add(seg);
          const crest = new THREE.Mesh(P.box((L / n) * 1.12, 0.07, wide * 0.4), pale);
          crest.position.set(x - Math.sin(tilt) * thick * 0.5, y + Math.cos(tilt) * thick * 0.5, 0); crest.rotation.z = tilt; g.add(crest);
          for (const side of [-1, 1]) {
            const gr = new THREE.Mesh(P.box((L / n) * 1.12, thick * 0.6, 0.04), groove);
            gr.position.set(x, y, side * (wide / 2 + 0.005)); gr.rotation.z = tilt; g.add(gr);
          }
        }
        // the shell it broke out of, in curved flakes under the high end
        for (let i = 0; i < 7; i++) {
          const s = 0.3 + ((i * 3) % 5) * 0.12, f = new THREE.Mesh(P.box(s * 1.6, 0.08, s), i % 2 ? pale : bone);
          f.position.set(L * 0.42 + Math.cos(i * 2.4) * 0.7, 0.05 + (i % 3) * 0.09, Math.sin(i * 2.4) * 0.7); f.rotation.set(i * 0.5, i * 1.1, 0.3 * (i % 3));
          g.add(f);
        }
        return { o: g };
      }
      case 'rubble': {
        // Fallen stone and burnt timber in a heap, len across: what a wall or a tower is when it's come down
        const g = new THREE.Group(), w = p.len ?? 3, stone = P.flat(p.tint ?? '#d8d2c4'), dark = P.flat('#8a847a'), char = P.flat('#241c16');
        for (let i = 0; i < Math.round(w * 5); i++) {
          const a = i * 2.39996, r = (w / 2) * Math.sqrt(((i * 13) % 17) / 17), s = 0.35 + ((i * 5) % 7) / 10;
          const b = new THREE.Mesh(P.box(s * 1.3, s * 0.8, s), i % 4 ? stone : dark);
          b.position.set(Math.cos(a) * r, s * 0.35 + Math.max(0, (w / 2 - r)) * 0.35, Math.sin(a) * r); b.rotation.set(i * 0.7, i * 1.3, i * 0.4);
          g.add(b);
        }
        for (let i = 0; i < Math.max(2, Math.round(w / 1.5)); i++) {
          const t = new THREE.Mesh(P.box(0.24, 0.24, w * 0.8), char);
          t.position.set((i - 1) * 0.5, 0.4 + i * 0.15, 0); t.rotation.set(0.25 - i * 0.2, i * 1.1, 0.1 * i);
          g.add(t);
        }
        return { o: g };
      }
      case 'beam': {
        // A roof beam down across a doorway (along x), one end on the sill and one in the rubble, burning where it broke
        const g = new THREE.Group(), oak = P.flat('#4a3424'), char = P.flat('#1e1814');
        const b = new THREE.Mesh(P.box(3.6, 0.42, 0.42), oak); b.position.set(0, 0.6, 0); b.rotation.z = 0.28; g.add(b);
        const end = new THREE.Mesh(P.box(0.9, 0.44, 0.44), char); end.position.set(1.55, 1.08, 0); end.rotation.z = 0.28; g.add(end);
        const f = new THREE.Mesh(P.campFlame(), M.fire); f.position.set(1.6, 1.2, 0); f.scale.setScalar(0.9); g.add(f);
        const light = new THREE.PointLight('#ff8a30', 1.2, 7, 1.6); light.position.set(1.6, 1.6, 0); g.add(light);
        for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(P.box(0.3 + (i % 3) * 0.12, 0.22 + (i % 2) * 0.1, 0.3), P.flat(i % 3 ? '#8a847a' : '#5e5a54')); s.position.set(-1.3 + i * 0.42, 0.12, (i % 2 ? 0.35 : -0.3)); s.rotation.set(i * 0.4, i, i * 0.3); g.add(s); }
        return { o: g, fire: f, flick: light, flickAt: 1.2 };
      }
      case 'rope': {
        // A rope hanging straight down from an edge, a knot at the top and a loose coil at the foot
        const g = new THREE.Group(), len = p.len ?? 6, hemp = P.flat('#b8a070');
        g.add(new THREE.Mesh(P.cyl(0.05, 0.05, len, 6), hemp).translateY(-len / 2));
        g.add(new THREE.Mesh(P.box(0.22, 0.22, 0.22), hemp));
        for (let i = 0; i < 3; i++) g.add(new THREE.Mesh(P.cyl(0.3 - i * 0.06, 0.3 - i * 0.06, 0.06, 10), hemp).translateY(-len + 0.04 + i * 0.06));
        return { o: g };
      }
    }
  }

  dispose(): void { for (const l of this.live.values()) this.scene.remove(l.o); this.live.clear(); }
}
