import * as THREE from 'three';
import { box, cyl, flat, type PropMaterials } from './props';

// The parts of a lighthouse (the Bell Rocks, world/bellRocks.ts).

/** The lens: rings of thick glass stepped in toward a bull's eye, in a brass cage, `h` high, with the lamp in the middle of it. */
export function seaLens(M: PropMaterials, h: number): THREE.Group {
  const g = new THREE.Group(), glass = flat('#cfeee6', { transparent: true, opacity: 0.5, emissive: '#6a8a7a', emissiveIntensity: 0.35, side: THREE.DoubleSide }), brass = flat('#c89a3a');
  const pts: THREE.Vector2[] = []; const n = 18; for (let i = 0; i <= n; i++) { const t = i / n, bulge = Math.sin(t * Math.PI), saw = Math.abs(t - 0.5) < 0.12 ? 0 : (i % 2) * 0.09; pts.push(new THREE.Vector2(0.55 + bulge * 0.62 - saw, t * h)); }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 16), glass)); for (const y of [0, h]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 6, 16).rotateX(Math.PI / 2), brass); r.position.y = y; g.add(r); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6, r = 0.6 + Math.sin(t * Math.PI) * 0.62, m = new THREE.Mesh(box(0.07, h / 6 + 0.05, 0.07), brass); m.position.set(Math.cos(a) * r, t * h, Math.sin(a) * r); m.rotation.order = 'YXZ'; m.rotation.y = -a; m.rotation.z = -Math.cos(t * Math.PI) * 0.5; g.add(m); } }
  const f = new THREE.Mesh(box(0.26, 0.5, 0.26), flat('#fff2c0', { emissive: '#ffd080', emissiveIntensity: 1 })); f.position.y = h / 2; g.add(f); const s = new THREE.Mesh(cyl(0.16, 0.24, h / 2 - 0.2, 8), M.iron); s.position.y = h / 4 - 0.1; g.add(s);
  return g;
}
/** Two arms of light, going round. They come up with the night (`night` is a material whose opacity follows it). Turn it about z. */
export function lightBeam(len: number, night: THREE.Material): THREE.Group {
  const g = new THREE.Group(), geo = new THREE.CylinderGeometry(6.5, 0.7, len, 14, 6, true).translate(0, len / 2 + 1, 0), col = new Float32Array(geo.attributes.position.count * 3);
  for (let i = 0; i < geo.attributes.position.count; i++) { const k = Math.pow(1 - geo.attributes.position.getY(i) / (len + 1), 1.6); col.set([k, k * 0.9, k * 0.68], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (const a of [0, Math.PI]) { const m = new THREE.Mesh(geo, mat); m.rotation.z = a; m.renderOrder = 5; m.castShadow = false; m.frustumCulled = false; m.onBeforeRender = () => { mat.opacity = Math.max(0, night.opacity - 0.16) * 0.5; }; g.add(m); }
  return g;
}
/** An iron basket on a leg, for a fire of coals. The coals are grey. */
export function cresset(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), leg = new THREE.Mesh(cyl(0.07, 0.1, 0.8, 6), M.iron); leg.position.y = 0.4; g.add(leg);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, b = new THREE.Mesh(box(0.05, 0.7, 0.05), M.iron); b.position.set(Math.cos(a) * 0.46, 1.1, Math.sin(a) * 0.46); b.rotation.order = 'YXZ'; b.rotation.y = -a; b.rotation.z = -0.3; g.add(b); }
  for (const [y, r] of [[0.8, 0.36], [1.1, 0.47], [1.42, 0.57]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 5, 14).rotateX(Math.PI / 2), M.iron); t.position.y = y; g.add(t); }
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.32 * Math.sqrt(i / 12), c = new THREE.Mesh(box(0.2, 0.16, 0.18), flat(['#4a4644', '#7a7672', '#a8a29a'][i % 3])); c.position.set(Math.cos(a) * r, 0.92 + (i % 3) * 0.1, Math.sin(a) * r); c.rotation.set(i, i * 1.7, 0); g.add(c); }
  return g;
}
