import * as THREE from 'three';

// What a built mesh costs to keep. The world's furniture is merged once and never touched again, so the copy the page
// holds goes as soon as the graphics card has its own (a phone kills a page that holds on to hundreds of megabytes),
// and its facings and colours go up in bytes and half-words where they were whole floats.

/** Let go of the page's own copy once it's on the card. Nothing may read the arrays after that. */
export function freeOnUpload(g: THREE.BufferGeometry): void {
  const free = function (this: THREE.BufferAttribute) { (this as unknown as { array: null }).array = null; };
  for (const a of Object.values(g.attributes)) (a as THREE.BufferAttribute).onUpload(free);
  g.index?.onUpload(free);
}

/** Facings in a byte each and colours in 16 bits each (8 would band in the dark), then let go on upload. Colours past white stay floats. */
export function slim(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const n = g.attributes.normal as THREE.BufferAttribute | undefined, c = g.attributes.color as THREE.BufferAttribute | undefined;
  if (n?.array instanceof Float32Array && n.itemSize === 3) {
    // (four to a facing: the card wants each one to start on a whole word)
    const s = n.array, to = new Int8Array(n.count * 4);
    for (let i = 0, j = 0; j < to.length; i += 3, j += 4) { to[j] = Math.round(s[i] * 127); to[j + 1] = Math.round(s[i + 1] * 127); to[j + 2] = Math.round(s[i + 2] * 127); }
    g.setAttribute('normal', new THREE.BufferAttribute(to, 4, true));
  }
  if (c?.array instanceof Float32Array && c.itemSize === 3) {
    const s = c.array; let over = false;
    for (let i = 0; i < s.length; i++) if (s[i] > 1 || s[i] < 0) { over = true; break; }
    if (!over) {
      // (three, never four: a fourth would be read as see-through, and compile every material again)
      const to = new Uint16Array(s.length);
      for (let i = 0; i < to.length; i++) to[i] = Math.round(s[i] * 65535);
      g.setAttribute('color', new THREE.BufferAttribute(to, 3, true));
    }
  }
  freeOnUpload(g);
  return g;
}

/** Back to three plain floats, for merging with something new. */
export function widen(g: THREE.BufferGeometry, name: 'normal' | 'color'): void {
  const a = g.attributes[name] as THREE.BufferAttribute | undefined;
  if (!a || (a.array instanceof Float32Array && a.itemSize === 3)) return;
  const to = new Float32Array(a.count * 3);
  for (let i = 0; i < a.count; i++) { to[i * 3] = a.getX(i); to[i * 3 + 1] = a.getY(i); to[i * 3 + 2] = a.getZ(i); }
  g.setAttribute(name, new THREE.BufferAttribute(to, 3));
}
