import * as THREE from 'three';
import { P } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';

// For data/content/nextLoad.ts: the plank at Cotter's End, the wheel with ribbons on it, what's hung on the big scale, and the cot that Jem made out of rope. Asked
// for by name through serraFurniture ('sv_…').

const RIB = ['#c8443a', '#e0b84a', '#4a7a9a', '#f0e8d4', '#6a9a5a'];
const bar = (a: number[], b: number[], r: number, m: THREE.Material): THREE.Mesh => {
  const A = new THREE.Vector3(...a as [number, number, number]), B = new THREE.Vector3(...b as [number, number, number]), d = B.clone().sub(A), c = P(cyl(r, r, d.length(), 7), m, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c;
};
/** A cartwheel, flat to z, standing on the ground. */
function wheel(M: PropMaterials, r: number, ribbons: boolean): THREE.Group {
  const g = new THREE.Group(), iron = flat('#4a4a52'), N = 12;
  for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2, L = (Math.PI * 2 * r) / 24 + 0.02; g.add(P(box(L, 0.1, 0.1), M.wood, Math.cos(a) * (r - 0.06), Math.sin(a) * (r - 0.06), 0, 0, 0, a + Math.PI / 2), P(box(L, 0.025, 0.115), iron, Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a + Math.PI / 2)); }
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; g.add(bar([Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], [Math.cos(a) * (r - 0.1), Math.sin(a) * (r - 0.1), 0], 0.024, M.wood)); }
  g.add(P(cyl(0.13, 0.13, 0.24, 12), M.darkWood, 0, 0, 0, 0, Math.PI / 2), P(cyl(0.05, 0.05, 0.28, 10), iron, 0, 0, 0, 0, Math.PI / 2));
  // (a ribbon wound round each of five spokes, with an end left hanging)
  if (ribbons) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, m = flat(RIB[i]); for (let k = 0; k < 4; k++) { const q = 0.2 + k * (r - 0.34) / 4; g.add(P(box(0.07, 0.05, 0.07), m, Math.cos(a) * q, Math.sin(a) * q, 0, 0, 0, a + 0.5)); } g.add(P(box(0.05, 0.26, 0.012), m, Math.cos(a) * (r - 0.12), Math.sin(a) * (r - 0.12) - 0.15, 0.07, 0, 0, 0.1 - i * 0.05), P(box(0.05, 0.2, 0.012), m, Math.cos(a) * (r - 0.12) + 0.06, Math.sin(a) * (r - 0.12) - 0.12, 0.075, 0, 0, 0.25)); }
  g.position.y = r; const o = new THREE.Group(); o.add(g); return o;
}
export function wedWheel(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), w = wheel(M, 0.62, true); w.rotation.x = -0.14; g.add(w, bar([-0.3, 0, -0.42], [0, 0.85, -0.13], 0.028, M.darkWood), bar([0.3, 0, -0.42], [0, 0.85, -0.13], 0.028, M.darkWood)); return g;
}
/** The plank: a board across a cart's axle, with a wheel at each end of the axle and a folded blanket to sit on. */
export function wedPlank(M: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const z of [-0.62, 0.62]) { const w = wheel(M, 0.5, true); w.position.z = z; g.add(w); }
  g.add(P(cyl(0.055, 0.055, 1.4, 10), M.darkWood, 0, 0.5, 0, 0, Math.PI / 2), P(box(0.3, 0.14, 0.5), M.darkWood, 0, 0.6, 0), P(box(4.1, 0.08, 0.46), M.wood, 0, 0.71, 0), P(box(4.1, 0.012, 0.03), flat('#5a3e22'), 0, 0.755, 0.07), P(box(4.1, 0.012, 0.03), flat('#5a3e22'), 0, 0.755, -0.09));
  for (const s of [-1, 1]) g.add(P(box(0.66, 0.06, 0.56), flat(s > 0 ? '#8a3a4a' : '#3a5a7a'), s * 1.55, 0.78, 0), P(box(0.67, 0.065, 0.09), flat('#e8dcc0'), s * 1.55, 0.78, 0.14));
  return g;
}
/** What's been done to the big scale for the day: green round the posts, flowers on the chains, ribbon along the beam. */
export function wedScale(): THREE.Group {
  const g = new THREE.Group(), leaf = ['#4f7a3a', '#63904a', '#3f6a34'], bloom = ['#f4ead8', '#e8a0a8', '#e0b84a', '#f4ead8'];
  const tuft = (x: number, y: number, z: number, i: number) => { g.add(P(box(0.13, 0.11, 0.12), flat(leaf[i % 3]), x, y, z, i, i * 1.7, i * 0.6)); if (i % 2 === 0) g.add(P(box(0.075, 0.075, 0.05), flat(bloom[(i / 2) % 4]), x + 0.02, y + 0.03, z + 0.07, 0, 0, i), P(box(0.03, 0.03, 0.06), flat('#c8863a'), x + 0.02, y + 0.03, z + 0.08)); };
  for (let i = 0; i < 16; i++) { const y = 0.5 + i * 0.11, a = i * 1.1; tuft(Math.cos(a) * 0.15, y, Math.sin(a) * 0.15, i); }
  for (let i = 0; i <= 22; i++) { const u = i / 11 - 1, x = u * 1.32, sag = 0.12 * (1 - Math.abs(Math.sin(u * Math.PI * 2))); tuft(x, 2.24 - sag, 0.26, i); }
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { const q = i / 5; tuft(s * 1.32 + (k ? 0.3 : -0.3) * (1 - q * 0.9), 0.52 + q * 1.6, 0.16 - 0.24 * (1 - q * 0.9), i * 2 + k); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.add(P(box(0.055, 0.5 - i * 0.08, 0.012), flat(RIB[i + (s > 0 ? 2 : 0)]), s * (1.36 + i * 0.05), 1.98 + i * 0.04, 0.24, 0, 0, s * (0.06 + i * 0.07)));
  return g;
}
/** The cot: slung between two posts, all of it rope. */
export function ropeCot(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), hemp = [flat('#c8ac74'), flat('#b89a62')], N = 9;
  for (const s of [-1, 1]) { g.add(bar([s * 0.68, 0, -0.26], [s * 0.6, 1.16, 0], 0.035, M.wood), bar([s * 0.68, 0, 0.26], [s * 0.6, 1.16, 0], 0.035, M.wood), bar([s * 0.655, 0.3, -0.2], [s * 0.655, 0.3, 0.2], 0.026, M.wood)); }
  g.add(bar([-0.6, 1.14, 0], [0.6, 1.14, 0], 0.03, M.darkWood));
  const at = (i: number, a: number): [number, number, number] => { const u = i / (N - 1) * 2 - 1, d = Math.sqrt(Math.max(0, 1 - u * u * 0.72)); return [u * 0.48, 0.74 - Math.cos(a) * 0.25 * d, Math.sin(a) * 0.24 * d]; };
  for (let i = 0; i < N; i++) for (let k = -5; k < 5; k++) g.add(bar(at(i, k / 5 * 1.5), at(i, (k + 1) / 5 * 1.5), 0.016, hemp[i % 2]));
  for (let k = -5; k <= 5; k++) for (let i = 0; i < N - 1; i++) g.add(bar(at(i, k / 5 * 1.5), at(i + 1, k / 5 * 1.5), 0.014, hemp[(k + 6) % 2]));
  for (const a of [-1.5, 1.5]) for (let i = 0; i < N - 1; i++) g.add(bar(at(i, a), at(i + 1, a), 0.03, hemp[0]));
  for (const s of [-1, 1]) for (const a of [-1.5, 1.5]) g.add(bar(at(s < 0 ? 0 : N - 1, a), [s * 0.5, 1.14, 0], 0.014, hemp[1])); for (const s of [-1, 1]) g.add(P(cyl(0.05, 0.05, 0.1, 9), hemp[0], s * 0.5, 1.14, 0, 0, 0, Math.PI / 2));
  // (a blanket, and not much showing of who's under it)
  g.add(P(box(0.58, 0.08, 0.2), flat('#f0e8d6'), 0.02, 0.585, 0), P(box(0.48, 0.11, 0.22), flat('#8ab0c0'), 0.1, 0.61, 0), P(box(0.1, 0.115, 0.245), flat('#f0e8d6'), -0.1, 0.612, 0), P(new THREE.SphereGeometry(0.085, 12, 9), flat('#f0cfb0'), -0.24, 0.65, 0), P(new THREE.SphereGeometry(0.088, 12, 6, 0, Math.PI * 2, 0, 1.3), flat('#6a4a2a'), -0.255, 0.658, 0, 0, 0, 0.5));
  return g;
}
