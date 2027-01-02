import * as THREE from 'three';
import { P, card, picture } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';

// The Chronicle of the Realm on its stand on the Charter Green (data/chronicleStand.ts): an oak desk under its own little roof, with the book open on the
// slope of it, chained, at the day they opened the bridge at Hollin Ford (data/content/alsoPresent.ts). It looks toward +z.

const hand = (x: CanvasRenderingContext2D, x0: number, y: number, w: number, seed: number): void => { x.beginPath(); for (let i = 0; i <= w; i += 3) { const k = Math.sin(i * 0.9 + seed * 7) * 2.2 + Math.sin(i * 0.37 + seed) * 1.6; if (Math.sin(i * 0.17 + seed * 3) > 0.86) x.moveTo(x0 + i, y + k); else x.lineTo(x0 + i, y + k); } x.stroke(); };
const pages = () => picture('chronicle', 512, 320, false, (x) => {
  const g = x.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, '#efe3c4'); g.addColorStop(0.47, '#e6d6b0'); g.addColorStop(0.5, '#b49c70'); g.addColorStop(0.53, '#e6d6b0'); g.addColorStop(1, '#f2e7ca'); x.fillStyle = g; x.fillRect(0, 0, 512, 320);
  // the picture: the bridge, twelve people and a goat. Eleven of them are looking at the scissors
  x.strokeStyle = '#6a5236'; x.lineWidth = 2; x.strokeRect(24, 26, 204, 150); x.fillStyle = '#d6dcc8'; x.fillRect(25, 27, 202, 74); x.fillStyle = '#9fb7b4'; x.fillRect(25, 118, 202, 57);
  x.fillStyle = '#b7a78a'; x.beginPath(); x.moveTo(60, 112); x.quadraticCurveTo(140, 74, 227, 104); x.lineTo(227, 122); x.quadraticCurveTo(190, 104, 168, 128); x.lineTo(150, 128); x.quadraticCurveTo(122, 96, 92, 130); x.lineTo(60, 130); x.fill(); x.stroke();
  const coats = ['#7a3a34', '#3c5570', '#4e6a46', '#6a5a3a', '#54405e', '#8a6a34', '#3a4a4a', '#7a4a5a', '#465a78', '#5a4a34', '#8a3a3a'];
  coats.forEach((c, i) => { const px = 96 + i * 11, py = 100 + (i % 2) * 7 - Math.sin((i / 10) * Math.PI) * 12; x.fillStyle = c; x.fillRect(px - 4, py, 8, 15); x.fillStyle = '#d8ac84'; x.beginPath(); x.arc(px, py - 3, 3.6, 0, 7); x.fill(); x.fillStyle = '#3a2c20'; x.fillRect(px - 4, py - 8, 8, 3); });
  x.strokeStyle = '#a83a2c'; x.lineWidth = 2; x.beginPath(); x.moveTo(146, 84); x.lineTo(174, 84); x.stroke();
  x.fillStyle = '#2f3f5a'; x.fillRect(44, 126, 10, 19); x.fillStyle = '#d8ac84'; x.beginPath(); x.arc(48, 122, 4.4, 0, 7); x.fill(); x.fillStyle = '#e8e2d4'; x.fillRect(43, 117, 10, 4); x.fillStyle = '#d8ac84'; x.fillRect(38, 131, 7, 3); x.fillRect(38, 136, 7, 3);
  x.fillStyle = '#f0ece0'; x.fillRect(196, 128, 15, 8); x.fillRect(208, 121, 6, 7); x.fillRect(197, 136, 2, 6); x.fillRect(207, 136, 2, 6); x.fillStyle = '#a83a2c'; x.fillRect(206, 127, 3, 4);
  x.strokeStyle = '#3a2a1c'; x.lineWidth = 1.6; for (let i = 0; i < 6; i++) hand(x, 30, 200 + i * 16, i === 5 ? 90 : 186, i); hand(x, 30, 302, 128, 20);
  x.lineWidth = 2; for (let i = 0; i < 15; i++) hand(x, 284, 40 + i * 17, i % 5 === 4 ? 96 : 196, 30 + i); x.fillStyle = '#8a2e24'; x.font = 'bold 34px Georgia, serif'; x.fillText('T', 284, 50);
  x.fillStyle = 'rgba(40,28,20,.8)'; x.beginPath(); x.ellipse(462, 288, 9, 7, 0.4, 0, 7); x.fill();
});
export function chronicleStand(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), stone = flat('#a9a79c'), pale = flat('#c2c0b4'), oak = flat('#6e4a2c'), dark = flat('#4a3020'), brass = flat('#c69a44'), tile = flat('#8a4634'), tile2 = flat('#9a5240'), leather = flat('#5a2a24'), iron = flat('#3a3c42'), edge = flat('#e4d8b8');
  g.add(P(box(2.0, 0.14, 1.5), stone, 0, 0.07, 0), P(box(1.76, 0.1, 1.26), pale, 0, 0.19, 0));
  // the desk, panelled, with a slope to it
  g.add(P(box(1.16, 0.72, 0.56), oak, 0, 0.6, -0.04), P(box(1.26, 0.07, 0.66), dark, 0, 0.27, -0.04), P(box(1.26, 0.06, 0.66), dark, 0, 0.97, -0.04));
  for (const x of [-0.37, 0, 0.37]) g.add(P(box(0.3, 0.5, 0.02), dark, x, 0.62, 0.245), P(box(0.24, 0.44, 0.03), oak, x, 0.62, 0.245));
  const top = new THREE.Group(); top.position.set(0, 1.1, 0); top.rotation.x = 0.42; g.add(top);
  top.add(P(box(1.3, 0.05, 0.84), oak, 0, 0, 0), P(box(1.3, 0.07, 0.05), dark, 0, 0.05, 0.42), P(box(1.02, 0.03, 0.68), leather, 0, 0.04, -0.01));
  for (const s of [-1, 1]) top.add(P(box(0.48, 0.055, 0.62), edge, s * 0.245, 0.075, -0.01, 0, 0, s * 0.03));
  const page = P(card(0.97, 0.61), pages(), 0, 0.112, -0.01, 0, -Math.PI / 2); top.add(page);
  top.add(P(box(0.025, 0.006, 0.66), flat('#a83a2c'), 0.02, 0.118, 0.06), P(box(0.025, 0.14, 0.006), flat('#a83a2c'), 0.02, 0.05, 0.45));
  for (let i = 0; i < 9; i++) g.add(P(new THREE.TorusGeometry(0.026, 0.008, 5, 9), brass, -0.66 - Math.sin(i * 0.35) * 0.05, 1.08 - i * 0.05, 0.06 + i * 0.008, i % 2 ? Math.PI / 2 : 0));
  // the ink, and the pens in a jar
  top.add(P(cyl(0.05, 0.055, 0.08, 9), iron, 0.57, 0.07, -0.26), P(cyl(0.04, 0.035, 0.1, 9), flat('#8aa0a8'), -0.58, 0.08, -0.28)); for (const r of [-0.25, 0.1, 0.32]) top.add(P(box(0.012, 0.26, 0.03), flat('#f0ead8'), -0.58 + r * 0.1, 0.22, -0.28, 0, 0, r));
  // four posts, and a roof to keep the rain off
  for (const x of [-0.8, 0.8]) { for (const z of [-0.56, 0.56]) g.add(P(box(0.1, 2.3 - (z > 0 ? 0 : 0), 0.1), dark, x, 1.36, z), P(box(0.16, 0.08, 0.16), pale, x, 0.28, z)); g.add(P(box(0.09, 0.1, 1.3), dark, x, 2.46, 0)); }
  for (const z of [-0.56, 0.56]) g.add(P(box(1.8, 0.1, 0.09), dark, 0, 2.46, z));
  for (const s of [-1, 1]) for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) g.add(P(box(0.228, 0.035, 0.24), (i + r) % 3 ? tile : tile2, -0.93 + i * 0.2325, 2.53 + r * 0.108, s * (0.82 - r * 0.178), 0, s * 0.56));
  g.add(P(cyl(0.05, 0.05, 2.1, 8), tile2, 0, 3.06, 0, 0, 0, Math.PI / 2)); for (const x of [-0.86, 0.86]) { const t = P(new THREE.CylinderGeometry(0.01, 0.74, 0.5, 3), oak, x, 2.72, 0, 0, 0, 0); t.scale.set(0.1, 1, 1); t.rotation.y = 0; g.add(t); }
  g.add(P(box(0.9, 0.2, 0.04), oak, 0, 2.3, 0.6), P(card(0.84, 0.16), picture('chronicleSign', 420, 80, false, (x) => { x.fillStyle = '#5c3d24'; x.fillRect(0, 0, 420, 80); x.fillStyle = '#e8cf8e'; x.font = '600 44px Georgia, serif'; x.textAlign = 'center'; x.fillText('The Chronicle', 210, 54); }), 0, 2.3, 0.622));
  void M; return g;
}
