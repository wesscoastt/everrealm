import * as THREE from 'three';
import * as P from '../world/props';
import { CreatureModel, mountModel } from '../entities/creatures';
import type { GameApi } from './api';
import type { SetPiece } from '../data/content/types';
import type { VoxelWorld } from '../world/VoxelWorld';

// Story set pieces (data/content: RegionContent.pieces): things that stand in the world only while a
// chapter needs them. A Harrowgate wagon stopped on the verge with its barrels, a camp's fire and
// bedrolls the night after the sitting. Each is built when it should be there and you're near enough to
// see it, and taken away again when its chapter has moved on.

const NEAR = 170;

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
  private live = new Map<string, { o: THREE.Object3D; fire?: THREE.Mesh; goose?: CreatureModel }>();
  private t = 0;
  private clock = 0;

  constructor(private scene: THREE.Scene, private voxels: VoxelWorld, private M: P.PropMaterials, private pieces: SetPiece[]) {}

  update(dt: number, g: GameApi, at: THREE.Vector3): void {
    this.clock += dt;
    for (const l of this.live.values()) {
      if (l.fire) l.fire.rotation.y += dt * 0.6;
      // a loose goose grazes and turns about where she stands
      if (l.goose) { l.goose.update(dt, 0.4); l.o.rotation.y += Math.sin(this.clock * 0.7 + l.o.position.x) * dt * 0.5; }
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

  private build(p: SetPiece): { o: THREE.Object3D; fire?: THREE.Mesh; goose?: CreatureModel } {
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
