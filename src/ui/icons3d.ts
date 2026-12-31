import * as THREE from 'three';
import { Humanoid, offhandMesh, weaponMesh, type Appearance, type OffhandModel, type WeaponModel } from '../entities/humanoid';
import type { ArmourSlot } from '../data/armour';
import type { ItemDef } from '../data/items';
import { itemModel } from './iconModels';

// Item icons rendered from the item's own model (ui/icons.ts asks for them): a weapon or an off-hand
// thing from the mesh the hand holds, laid on the diagonal; a piece of armour on a plain mannequin,
// framed on the part it covers. One small offscreen renderer does them all, once each; the picture is
// cached by icons.ts as a data URL. Where there's no WebGL, icons.ts paints its shapes instead.

const SIZE = 96;
let R: THREE.WebGLRenderer | null = null, failed = false;
let scene: THREE.Scene, cam: THREE.OrthographicCamera;

const sheets: CanvasRenderingContext2D[] = [];
const sheet = (): CanvasRenderingContext2D => { const c = document.createElement('canvas'); c.width = c.height = SIZE; return c.getContext('2d', { willReadFrequently: true })!; };

function setup(): boolean {
  if (R) return true;
  if (failed) return false;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    R.setSize(SIZE, SIZE, false);
    R.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#fff6e8', '#4a4038', 1.5));
    const key = new THREE.DirectionalLight('#ffffff', 2.0); key.position.set(-2, 3, 4); scene.add(key);
    const rim = new THREE.DirectionalLight('#a8c8ff', 0.8); rim.position.set(3, 1, -3); scene.add(rim);
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
    return true;
  } catch {
    failed = true;
    return false;
  }
}

/** Frame box b (in the object's world frame) in the camera, from the front-left, a little above. */
function shoot(obj: THREE.Object3D, frame?: THREE.Box3, outline = true, best?: 'fine' | 'prize', close = false): string | null {
  if (!setup()) return null;
  scene.add(obj);
  obj.updateMatrixWorld(true);
  const b = frame ?? new THREE.Box3().setFromObject(obj, close);
  const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
  const half = (close ? Math.max(s.x, s.y) * 0.545 : Math.max(s.x, s.y, s.z) * 0.58);
  cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half;
  cam.position.set(c.x, c.y, c.z + 10);
  cam.lookAt(c);
  cam.updateProjectionMatrix();
  R!.render(scene, cam);
  scene.remove(obj);
  const mine = ++taken;
  // (asked for later: the card's left to get on with it, and nobody waits)
  if (later) { waiting = () => (mine === taken ? develop(outline, best, close) : null); return LATER; }
  return develop(outline, best, close);
}
let taken = 0, later = false, waiting: (() => string | null) | null = null;
const LATER = 'later';
/** Takes a picture without waiting for it: what to call a moment later for the picture itself (null: another was taken over it). */
export function takeLater(f: () => string | null): string | null | (() => string | null) { later = true; waiting = null; let r: string | null; try { r = f(); } finally { later = false; } return r === LATER ? waiting! : r; }

function develop(outline: boolean, best: 'fine' | 'prize' | undefined, close: boolean): string {
  // (copied off the graphics card once, and finished here: every copy waits for it)
  const raw = (sheets[0] ??= sheet()), x = (sheets[1] ??= sheet()), still = raw.canvas;
  raw.clearRect(0, 0, SIZE, SIZE); raw.drawImage(R!.domElement, 0, 0);
  x.clearRect(0, 0, SIZE, SIZE); x.shadowOffsetX = x.shadowOffsetY = 0;
  // (a little light behind it first, so a black glove shows on a dark slot)
  if (close) { x.shadowColor = 'rgba(255, 224, 176, 0.5)'; x.shadowBlur = 7; x.drawImage(still, 0, 0); }
  // A dark edge round the shape, like the painted icons' outline
  x.shadowColor = 'rgba(16, 10, 6, 0.95)';
  x.shadowBlur = 3;
  if (outline) for (const [dx, dy] of [[1, 0.6], [-0.6, -1], [-1, 0.6]]) { x.shadowOffsetX = dx; x.shadowOffsetY = dy; x.drawImage(still, 0, 0); }
  x.shadowColor = 'transparent';
  x.drawImage(still, 0, 0);
  if (best) ribbon(x, best === 'prize' ? '#f0b82c' : '#c8d2dc', best === 'prize' ? '#b0281e' : '#4a6a8a');
  return x.canvas.toDataURL();
}

/** The best of the garden wears a rosette in the corner: silver for fine, gold for a prize one. */
function ribbon(x: CanvasRenderingContext2D, face: string, cloth: string): void {
  const X = SIZE - 17, Y = SIZE - 24;
  x.fillStyle = 'rgba(16, 10, 6, 0.9)'; x.beginPath(); x.arc(X, Y, 15, 0, 7); x.fill();
  x.fillStyle = cloth; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X, Y + 4); x.lineTo(X + s * 11, Y + 20); x.lineTo(X + s * 5, Y + 18); x.lineTo(X + s * 1, Y + 22); x.closePath(); x.fill(); }
  for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; x.beginPath(); x.arc(X + Math.cos(t) * 10, Y + Math.sin(t) * 10, 3.6, 0, 7); x.fill(); }
  x.fillStyle = face; x.beginPath(); x.arc(X, Y, 8.5, 0, 7); x.fill(); x.fillStyle = 'rgba(255, 255, 255, 0.55)'; x.beginPath(); x.arc(X - 2.5, Y - 2.5, 3.4, 0, 7); x.fill();
}

/** Anything else, from the model of it (ui/iconModels.ts): the world's own where there is one, else one built for the picture. */
export function thingIcon(d: ItemDef): string | null {
  if (!setup()) return null;
  try {
    const t = itemModel(d);
    if (!t) return null;
    if ('weapon' in t) return weaponIcon(t.weapon);
    if ('hat' in t) return armourIcon('head', t.hat);
    const url = shoot(t.obj, t.frame, true, /^prize /i.test(d.name) ? 'prize' : /^fine /i.test(d.name) ? 'fine' : undefined, true);
    t.done?.();
    return url;
  } catch (e) {
    console.warn('no picture for', d.id, e);
    return null;
  }
}

const LONG: Partial<Record<WeaponModel['family'], number>> = { staff: 1.7, spear: 1.6, bow: 1.35 };
/** A weapon, on the diagonal: grip at the bottom left, the point or the head at the top right. */
export function weaponIcon(w: WeaponModel): string | null {
  const g = new THREE.Group(), m = weaponMesh(w);
  // (a crossbow lies along +Z: seen from above, the prod across it)
  if (w.family === 'crossbow') m.rotation.x = -Math.PI / 2;
  else m.rotation.y = Math.PI / 2;
  // (a staff or a spear is as long as its bearer and as thick as a thumb: drawn true, it's a scratch across the slot)
  const thin = LONG[w.family] ?? 1; m.scale.set(thin, 1, thin);
  g.add(m);
  g.rotation.z = -Math.PI / 4;
  return shoot(g, undefined, true, undefined, true);
}

/** A shield, lantern, tome, horn or focus, face on and turned a little. */
export function offhandIcon(o: OffhandModel): string | null {
  const g = new THREE.Group(), m = offhandMesh(o);
  m.rotation.set(0.15, -0.5, 0);
  g.add(m);
  return shoot(g, undefined, true, undefined, true);
}

// The mannequin the armour is shown on: plain undyed cloth, so the piece is what you see
const PLAIN: Appearance = { skin: '#c8a688', hair: '#3a2a20', hairStyle: 0, eyes: '#3a3028', tunic: '#6a665e', trim: '#6a665e', trousers: '#4e4a44', boots: '#3a342e', hat: 'none', build: 1, height: 1, age: 0.3 } as Appearance;
/** Which part of the figure to frame for each slot: from this fraction of its height down from the top, to that one, how wide, and how far off the middle (gloves: one hand). */
const FRAME: Record<ArmourSlot, [number, number, number, number?]> = { head: [0, 0.3, 0.5], shoulders: [0.14, 0.42, 0.95], chest: [0.22, 0.6, 0.8], legs: [0.5, 0.92, 0.6], hands: [0.44, 0.64, 0.34, -0.36], feet: [0.8, 1.02, 0.5] };

export function armourIcon(slot: ArmourSlot, look: Partial<Appearance>): string | null {
  const h = new Humanoid({ ...PLAIN, ...look } as Appearance);
  const g = h.root;
  g.rotation.y = -0.45;
  g.updateMatrixWorld(true);
  const all = new THREE.Box3().setFromObject(g), H = all.max.y - all.min.y, W = all.max.x - all.min.x;
  const [t, bot, w, off = 0] = FRAME[slot];
  const cx = (all.min.x + all.max.x) / 2 + W * off;
  const frame = new THREE.Box3(new THREE.Vector3(cx - (W * w) / 2, all.max.y - H * bot, all.min.z), new THREE.Vector3(cx + (W * w) / 2, all.max.y - H * t, all.max.z));
  return shoot(g, frame);
}

/**
 * A portrait from the person's own model (owner 2026-11-12: "the face shown isn't the NPC talking"): head and
 * shoulders, turned a little, with whatever they wear on their head, their hair, beard and glasses, as you see them
 * in the world. Painted once for each look, and kept.
 */
const portraits = new Map<string, string | null>();
/** A part of a figure to picture: the head to the shoulders (or to the belt), the face close and square on, the body above the knee, from the waist down, or all of it. */
export type FigurePart = 'head' | 'bust' | 'face' | 'body' | 'legs' | 'whole';
const figures = new Map<string, string>();
/** A picture of part of a figure, for choosing a look from (ui/Creator.ts). The last couple of hundred are kept. */
export function figureIcon(look: Appearance, part: FigurePart): string | null {
  const key = part + JSON.stringify(look), have = figures.get(key);
  if (have) return have;
  if (!setup()) return null;
  const h = new Humanoid(look);
  h.setHeld('none');
  const g = h.root;
  g.rotation.y = part === 'face' ? 0 : -0.42;
  g.updateMatrixWorld(true);
  const all = new THREE.Box3().setFromObject(g), head = new THREE.Box3().setFromObject(h.head), H = 1.5 * (look.height ?? 1);
  let y: number, half: number;
  if (part === 'head' || part === 'face') {
    const mid = h.head.getWorldPosition(new THREE.Vector3()).y;
    half = part === 'face' ? 0.21 : 0.33; y = mid + (part === 'face' ? 0.17 : 0.13);
    if (part === 'head' && head.max.y > y + half) { const top = head.max.y + 0.02, low = y - half; y = (top + low) / 2; half = (top - low) / 2; }
  } else if (part === 'bust') { half = 0.42; y = h.head.getWorldPosition(new THREE.Vector3()).y - 0.05; } else if (part === 'body') { y = H * 0.47; half = H * 0.33; } else if (part === 'legs') { y = H * 0.25; half = H * 0.27; } else { y = (all.min.y + all.max.y) / 2; half = (all.max.y - all.min.y) / 2 * 1.02; }
  const x = part === 'head' || part === 'bust' || part === 'face' ? h.head.getWorldPosition(new THREE.Vector3()).x : 0;
  const url = shoot(g, new THREE.Box3(new THREE.Vector3(x - half, y - half, -half), new THREE.Vector3(x + half, y + half, half)), false);
  if (url) { figures.set(key, url); if (figures.size > 220) figures.delete(figures.keys().next().value!); }
  return url;
}

export function portraitIcon(look: Appearance): string | null {
  const key = JSON.stringify(look);
  if (portraits.has(key)) return portraits.get(key)!;
  if (!setup()) return null;
  const h = new Humanoid(look);
  h.setHeld('none');
  const g = h.root;
  g.rotation.y = -0.32;
  g.updateMatrixWorld(true);
  const head = new THREE.Box3().setFromObject(h.head), all = new THREE.Box3().setFromObject(g);
  const hs = head.getSize(new THREE.Vector3()), c = head.getCenter(new THREE.Vector3());
  // from just over the top of the hat or hair down to the shoulders, square, on the head's middle (and no lower: hair to the waist would frame the whole figure)
  const top = head.max.y + hs.y * 0.04, bottom = Math.max(all.min.y, head.min.y - hs.y * 0.3, top - hs.x * 1.3), half = Math.max((top - bottom) / 2, hs.x * 0.6);
  const cy = (top + bottom) / 2;
  const frame = new THREE.Box3(new THREE.Vector3(c.x - half, cy - half, c.z - half), new THREE.Vector3(c.x + half, cy + half, c.z + half));
  const url = shoot(g, frame, false);
  portraits.set(key, url);
  return url;
}
