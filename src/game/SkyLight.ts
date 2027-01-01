import * as THREE from 'three';
import type { Sfx } from '../systems/Audio';

// The Long Quiet coming down (docs/CONTINENT3.md, Act VII's "The Light Going South", data/content/actSeven.ts): a
// second light in the night sky over Serra, the night after Stair. Not a falling star. It comes in high out of the
// north-west far slower than any star falls, steadies, turns, and lets itself down onto the downs a long way east of
// where you stand, lighting the cloud under it as it goes. Then it's on the ground, a glow behind the down, and gone.
// Played for one character by a story scene; the launch event (the Coming of the Long Quiet) is its public twin.

/** Seconds: across the sky, the slow letting-down, and the glow on the ground fading. */
const CROSS = 22, SETTLE = 12, FADE = 8;

export interface SkyLightHost {
  scene: THREE.Scene;
  player(): THREE.Vector3;
  sound(n: Sfx, v?: number): void;
  system(t: string): void;
}

/** A soft round glow, white at the heart going to a colour at the rim. */
export function glowTexture(rim: string): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(236,250,255,0.95)');
  g.addColorStop(0.45, rim);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class SkyLight {
  private root: THREE.Group | null = null;
  private head: THREE.Sprite | null = null;
  private halo: THREE.Sprite | null = null;
  private trail: THREE.Sprite[] = [];
  private light: THREE.PointLight | null = null;
  private t = -1;
  private from = new THREE.Vector3();
  private to = new THREE.Vector3();
  private past: THREE.Vector3[] = [];

  constructor(private host: SkyLightHost) {}

  /** Bring it down onto the ground at (x, y, z), from high in the north-west of where you stand. */
  begin(x: number, y: number, z: number): void {
    const P = this.host.player();
    this.to.set(x, y + 6, z);
    // High and far, off to the north-west and behind you, so it crosses most of the sky
    this.from.set(P.x - 700, P.y + 380, P.z - 520);
    if (!this.root) {
      const R = new THREE.Group();
      const heart = new THREE.SpriteMaterial({ map: glowTexture('rgba(150,230,240,0.55)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
      const wide = new THREE.SpriteMaterial({ map: glowTexture('rgba(120,170,230,0.25)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6, fog: false });
      this.head = new THREE.Sprite(heart); this.head.scale.setScalar(16); R.add(this.head);
      this.halo = new THREE.Sprite(wide); this.halo.scale.setScalar(70); R.add(this.halo);
      // the wake: a run of fading glows behind it, the way a lamp seen through rain leaves one
      for (let i = 0; i < 14; i++) {
        const s = new THREE.Sprite(heart.clone()); s.material.opacity = 0.5 * (1 - i / 14); s.scale.setScalar(12 * (1 - i / 20));
        this.trail.push(s); R.add(s);
      }
      this.light = new THREE.PointLight('#bfefff', 0, 260, 1.4); R.add(this.light);
      this.root = R;
    }
    this.host.scene.add(this.root);
    this.root.visible = true;
    this.past = [];
    this.t = 0;
    this.host.sound('thunder', 0.2);
  }

  get active(): boolean { return this.t >= 0; }

  update(dt: number): void {
    if (this.t < 0 || !this.root || !this.head) return;
    this.t += dt;
    const t = this.t;
    let pos: THREE.Vector3, size = 16, glow = 1;
    if (t < CROSS) {
      // Across: a long shallow arc, easing as it comes; ends a little above and short of where it'll set down
      const k = t / CROSS, e = 1 - (1 - k) * (1 - k);
      const over = this.to.clone().add(new THREE.Vector3(-60, 120, -40));
      pos = this.from.clone().lerp(over, e);
      pos.y += Math.sin(k * Math.PI) * 60;
    } else if (t < CROSS + SETTLE) {
      // Down: slow, steady, straight; the light spreading under it as it nears the ground
      const k = (t - CROSS) / SETTLE, e = k * k * (3 - 2 * k);
      const over = this.to.clone().add(new THREE.Vector3(-60, 120, -40));
      pos = over.lerp(this.to, e);
      size = 16 + e * 30; glow = 1 + e * 1.5;
      if (t - dt < CROSS + SETTLE * 0.85 && t >= CROSS + SETTLE * 0.85) this.host.sound('thunder', 0.5);
    } else if (t < CROSS + SETTLE + FADE) {
      // On the ground: a glow behind the down, going out
      const k = (t - CROSS - SETTLE) / FADE;
      pos = this.to.clone();
      size = 46 * (1 - k * 0.6); glow = 2.5 * (1 - k);
    } else {
      this.root.visible = false; this.host.scene.remove(this.root);
      if (this.light) this.light.intensity = 0;
      this.t = -1;
      return;
    }
    this.head.position.copy(pos);
    this.head.scale.setScalar(size);
    this.halo!.position.copy(pos);
    this.halo!.scale.setScalar(size * 4);
    (this.halo!.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.4 * glow);
    // a slow breathing in the light, not a flicker: whatever is inside it is steady
    (this.head.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.85 + Math.sin(t * 1.7) * 0.1) * Math.min(1, glow);
    this.light!.position.copy(pos);
    this.light!.intensity = 2.2 * glow;
    // the wake follows where it has been
    this.past.unshift(pos.clone());
    if (this.past.length > 60) this.past.length = 60;
    this.trail.forEach((s, i) => {
      const p = this.past[Math.min(this.past.length - 1, (i + 1) * 4)];
      s.position.copy(p);
      s.visible = t < CROSS + SETTLE;
    });
  }
}
