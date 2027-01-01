import * as THREE from 'three';
import { ARENA, ARENA_PODIUM_T, arenaT, VERRUM_Y } from '../world/verrum';

/**
 * The people in the seats at Verrum's Arena (world/sites.ts buildVerrumArena): a thousand or so of them, sitting along the
 * rows, when there's something on to look at (a bout of the week's card, or the Hare between two of them). They fidget; and
 * they're up with their arms in the air when something happens worth it. Three things are drawn for the lot of them: what
 * they've got on, their faces and hands, and their hair.
 */

const SEAT1 = 0.95;
/** The top block of the seat at t (as buildVerrumArena lays them). */
const seatTop = (t: number) => VERRUM_Y + 4 + Math.floor((t - ARENA_PODIUM_T) / (SEAT1 - ARENA_PODIUM_T) * 11);
const TUNICS = ['#c8b48a', '#e4dcc8', '#a8603c', '#7a4a3a', '#5a7a8a', '#8a9a5a', '#c89a3a', '#9a3a34', '#6a5a7a', '#d8a878', '#4a6a5a', '#b8b0a4'];
const SKINS = ['#e0b08a', '#c8906a', '#a8744e', '#8a5a3c', '#6a4430', '#d8a47c'];
const HAIRS = ['#2a1e18', '#4a3020', '#6a4a2e', '#1c1614', '#8a8078', '#a87a44', '#d0c8bc', '#7a3a22'];

/** Boxes run together into one shape: [w, h, d, x, y, z]. They look along +z, sitting on y 0. */
function shape(boxes: [number, number, number, number, number, number][]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (const [w, h, d, x, y, z] of boxes) {
    const b = new THREE.BoxGeometry(w, h, d).translate(x, y, z), p = b.getAttribute('position').array, n = b.getAttribute('normal').array, at = pos.length / 3;
    pos.push(...p); nor.push(...n); idx.push(...[...b.getIndex()!.array].map((i) => i + at)); b.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}

export class ArenaCrowd {
  private group: THREE.Group | null = null;
  private readonly uT = { value: 0 }; private readonly uUp = { value: 0 };
  private wait = 0; private told = -1;
  constructor(private readonly scene: THREE.Scene, private readonly on: () => boolean, private readonly sfx: (v: number) => void,
    /** Something that goes up when there's been something to cheer: foes down, laughs got. */
    private readonly score: () => number) {}

  /** They're on their feet. */
  cheer(v = 0.5): void { if (!this.group) return; this.uUp.value = Math.min(1.25, this.uUp.value + 1); this.sfx(v); }

  update(dt: number, p: THREE.Vector3): void {
    this.uT.value = (this.uT.value + dt) % 1000;
    this.uUp.value = Math.max(0, this.uUp.value - dt * 0.34);
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.25;
    const want = Math.hypot(p.x - ARENA.x, p.z - ARENA.z) < 130 && this.on();
    if (want && !this.group) { this.group = this.seat(); this.scene.add(this.group); this.told = this.score(); }
    else if (!want && this.group) { this.scene.remove(this.group); this.group.traverse((o) => { const m = o as THREE.InstancedMesh; if (m.isInstancedMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); } }); this.group = null; }
    if (!this.group) return;
    const now = this.score();
    if (now > this.told) this.cheer();
    this.told = now;
  }

  private cloth(): THREE.MeshLambertMaterial {
    const m = new THREE.MeshLambertMaterial(), T = this.uT, U = this.uUp;
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = T; s.uniforms.uUp = U;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform float uUp;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float who = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
          float up = clamp(uUp * 1.4 - who * 0.7, 0.0, 1.0);
          if (abs(position.x) > 0.228 && position.y > 0.1) { // the arms, from the shoulder
            float a = up * (2.5 + 0.35 * sin(uT * 9.0 + who * 40.0)), dy = position.y - 0.6;
            transformed.y = 0.6 + dy * cos(a) - position.z * sin(a) * 0.3; transformed.z = -dy * sin(a) + position.z * cos(a);
          }
          transformed.y += up * (0.3 + 0.1 * abs(sin(uT * 6.0 + who * 30.0)));
          transformed.x += 0.018 * sin(uT * (0.6 + who) + who * 50.0) * smoothstep(0.2, 1.0, position.y);`);
    };
    m.customProgramCacheKey = () => 'arenaCrowd';
    return m;
  }

  private seat(): THREE.Group {
    const at: THREE.Matrix4[] = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), { x: cx, z: cz, a, b } = ARENA;
    const rnd = (x: number, z: number, k: number) => { const v = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    for (let z = cz - b; z <= cz + b; z++) for (let x = cx - a; x <= cx + a; x++) {
      const t = arenaT(x, z);
      if (t <= ARENA_PODIUM_T + 0.03 || t > SEAT1 || Math.abs(z - cz) <= 3 || Math.abs(x - cx) <= 2) continue;
      // on the front edge of a row: the block in toward the sand is a step lower
      const len = Math.hypot(x - cx, z - cz), ix = Math.round(x - (x - cx) / len), iz = Math.round(z - (z - cz) / len), top = seatTop(t);
      if (seatTop(arenaT(ix, iz)) >= top || rnd(x, z, 1) > 0.74) continue;
      const s = 0.9 + rnd(x, z, 2) * 0.2;
      q.setFromAxisAngle(up, Math.atan2(cx - x, cz - z) + (rnd(x, z, 3) - 0.5) * 0.5);
      at.push(new THREE.Matrix4().compose(new THREE.Vector3(x + 0.5 + (rnd(x, z, 4) - 0.5) * 0.2, top + 1, z + 0.5), q, new THREE.Vector3(s, s, s)));
    }
    const g = new THREE.Group(), c = new THREE.Color();
    const draw = (geo: THREE.BufferGeometry, cols: string[], k: number) => {
      const m = new THREE.InstancedMesh(geo, this.cloth(), at.length);
      at.forEach((M, i) => { m.setMatrixAt(i, M); const r = rnd(M.elements[12], M.elements[14], k); m.setColorAt(i, c.set(cols[Math.floor(r * cols.length)]).multiplyScalar(0.88 + rnd(i, k, 5) * 0.2)); });
      m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    };
    draw(shape([[0.44, 0.6, 0.26, 0, 0.32, 0], [0.19, 0.18, 0.46, -0.12, 0.1, 0.26], [0.19, 0.18, 0.46, 0.12, 0.1, 0.26], [0.17, 0.4, 0.17, -0.12, -0.18, 0.44], [0.17, 0.4, 0.17, 0.12, -0.18, 0.44], [0.13, 0.42, 0.16, -0.3, 0.4, 0.03], [0.13, 0.42, 0.16, 0.3, 0.4, 0.03]]), TUNICS, 6);
    draw(shape([[0.36, 0.38, 0.34, 0, 0.83, 0.01], [0.12, 0.12, 0.14, -0.3, 0.15, 0.04], [0.12, 0.12, 0.14, 0.3, 0.15, 0.04]]), SKINS, 7);
    draw(shape([[0.4, 0.14, 0.4, 0, 1.0, -0.01], [0.4, 0.26, 0.12, 0, 0.86, -0.15]]), HAIRS, 8);
    return g;
  }
}
