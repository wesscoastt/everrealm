// The Dunlin's jetty at Verandah (data/ferries.ts, world/sites.ts buildPier): a few boards and four piles off the seaward end of the
// boardwalk, a step up from it, so that her deck's a step up again. The island's own columns are laid over whatever the plan builds on
// it (world/mcland.ts), so the same cells are written here. Run from the repository's root. Safe to run again.
const fs = require('fs'), zlib = require('zlib');
const X0 = -2825, X1 = -2818, Z0 = 1899, Z1 = 1901, Y = 16, PLANKS = 10, TIMBER = 31;
const B = fs.readFileSync('src/world/blocks.ts', 'utf8').match(/export enum B \{([\s\S]*?)\}/)[1].replace(/\/\/.*/g, '').split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean);
if (B[PLANKS] !== 'Planks' || B[TIMBER] !== 'Timber') throw new Error(`block numbers: ${B.indexOf('Planks')} ${B.indexOf('Timber')}`);
const edits = new Map(), put = (x, y, z, id) => { const k = `${Math.floor(x / 32)}_${Math.floor(z / 32)}`; (edits.get(k) ?? edits.set(k, []).get(k)).push([x, y, z, id]); };
for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) put(x, Y, z, PLANKS);
for (const x of [-2824, -2820]) for (const z of [Z0, Z1]) for (let y = 1; y < Y; y++) put(x, y, z, TIMBER);
for (const [key, list] of edits) {
  const fn = `public/mcland/${key}.bin`, [cx, cz] = key.split('_').map(Number), f = zlib.inflateRawSync(fs.readFileSync(fn)); let p = 0;
  const cols = [];
  for (let c = 0; c < 1024; c++) { const n = f[p++], a = new Uint8Array(256); a.n = n; for (let i = 0; i < n; i++) { const y = f[p++], l = f[p++], b = f[p++]; for (let j = 0; j < l; j++) a[y + j] = b; } cols.push(a); }
  const rest = f.subarray(p);
  for (const [x, y, z, id] of list) { const a = cols[(z - cz * 32) * 32 + (x - cx * 32)]; if (!a.n) throw new Error(`no column at ${x},${z}`); if (y === Y || a[y] === 33 || a[y] === 0 || a[y] === id) a[y] = id; }
  const parts = cols.map((a) => { if (!a.n) return Buffer.from([0]); const r = []; let y = 0; while (y < 256) { if (!a[y]) { y++; continue; } let l = 1; while (y + l < 256 && l < 255 && a[y + l] === a[y]) l++; r.push(y, l, a[y]); y += l; } return Buffer.from([r.length / 3, ...r]); });
  const out = Buffer.concat([...parts, rest]);
  fs.writeFileSync(fn, zlib.deflateRawSync(out, { level: 9 }));
  console.log(key, list.length, 'blocks', f.length, '->', out.length);
}
