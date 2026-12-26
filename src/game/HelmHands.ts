import * as THREE from 'three';
import type { Appearance } from '../entities/humanoid';
import { buildArm } from './fpArms';

// Your own hands on the wheel, in first person (owner 2026-12-25: "remove weapon from hand when steering the ship").
// They're out in the world with the ship, not drawn over the view like a weapon's, so they stay on the rim wherever you
// look, and go round with it as far as an arm will before they'd have to change grip.

const RIM = 0.5;

export class HelmHands {
  private root = new THREE.Group();
  private arms: THREE.Group[] = [];
  private key = '';

  /** wheel: the ship's own (world/ships.ts), or null for a tiller, which is behind you; turn -1 to 1. */
  update(show: boolean, wheel: THREE.Object3D | null, turn: number, look: () => Appearance): void {
    if (!show || !wheel?.parent) { this.root.removeFromParent(); return; }
    const L = look(), key = JSON.stringify([L.skin, L.tunic, L.trim, L.shirt, L.top, L.sleeves, L.gloves, L.bracers]);
    if (key !== this.key) { this.key = key; this.build(L); }
    if (this.root.parent !== wheel.parent) wheel.parent.add(this.root);
    this.root.position.copy(wheel.position);
    this.arms.forEach((a, i) => {
      const sd = i ? 1 : -1, g = sd * 1.02 + turn * 0.62; // (round from the top of the wheel, starboard way)
      a.position.set(-0.035, Math.cos(g) * RIM, Math.sin(g) * RIM);
      // the thumb up along the rim, the wrist back toward you and down
      const thumb = new THREE.Vector3(0, Math.sin(g) * sd, -Math.cos(g) * sd), wrist = new THREE.Vector3(-0.74, -0.62, sd * 0.2);
      wrist.addScaledVector(thumb, -wrist.dot(thumb)).normalize();
      a.setRotationFromMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(wrist, thumb), wrist, thumb));
    });
  }

  private build(L: Appearance): void {
    this.root.clear();
    this.arms = ([-1, 1] as const).map((side) => {
      const p = buildArm(L, side), g = new THREE.Group();
      g.add(p.arm, p.closed);
      this.root.add(g);
      return g;
    });
  }
}
