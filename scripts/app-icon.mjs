// The picture on a phone's home screen: a lit cottage under the moon, drawn a pixel at a time on a 32 by 32 grid and
// written out at the sizes phones ask for. Run it again after changing the drawing: node scripts/app-icon.mjs
import fs from 'node:fs'; import zlib from 'node:zlib';
const N = 32, px = Array.from({ length: N * N }, () => [0, 0, 0]);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) px[y * N + x] = typeof c === 'string' ? hex(c) : c; };
const box = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, typeof c === 'function' ? c(x, y) : c); };
// dusk, banded from deep blue to a warm edge behind the hill
const SKY = ['#101a38', '#14234a', '#1b2f5c', '#27406e', '#3d5580', '#63698a', '#9a7c86', '#cf9877', '#eab877'];
box(0, 0, 31, 31, (x, y) => hex(SKY[Math.min(SKY.length - 1, Math.floor((y + ((x + y) % 2) * 0.6) / 2.7))]));
for (const [x, y] of [[4, 3], [10, 6], [15, 2], [20, 5], [6, 10], [29, 12], [2, 8]]) put(x, y, '#dfe8ff');
// the moon
for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y); if (d <= 3.4) put(25 + x, 6 + y, d > 2.7 ? '#e8d9a8' : (x + 2) * (x + 2) + y * y < 2 ? '#e2d09a' : '#fff4cf'); }
// far hills, then the near one
for (let x = 0; x < N; x++) { const a = 20 + Math.round(1.6 * Math.sin(x / 4.2 + 1)); box(x, a, x, 31, (_x, y) => hex(y === a ? '#4a6a58' : '#345046')); const b = 25 - Math.round(1.4 * Math.sin(x / 9.9)); box(x, b, x, 31, (q, y) => hex(y === b ? '#7fae4a' : y === b + 1 ? '#5d8f3a' : (q * 7 + y * 3) % 5 === 0 ? '#3f6e2e' : '#4a7d33')); }
// the cottage: stone foot, plaster and timber, a thatched roof, a chimney with smoke
box(9, 17, 22, 25, '#e9d6ae'); box(9, 24, 22, 25, (x, y) => hex((x + y) % 3 ? '#8b8f96' : '#6d7178'));
for (const x of [9, 22]) box(x, 17, x, 23, '#5a3a22'); box(9, 17, 22, 17, '#5a3a22'); box(9, 20, 22, 20, '#6b472a');
box(18, 6, 20, 12, (x, y) => hex((x + y) % 2 ? '#8b8f96' : '#747880')); box(17, 6, 21, 6, '#a4a8ae');
for (const [x, y] of [[19, 4], [20, 3], [20, 2], [21, 1]]) put(x, y, '#c9cfe0');
for (let y = 8; y <= 16; y++) { const w = y - 7; box(15 - w, y, 16 + w, y, (x) => hex(x === 15 - w || x === 16 + w ? '#7a4f22' : y === 16 ? '#8a5c28' : (x * 3 + y * 5) % 4 === 0 ? '#c98f3e' : (x + y) % 3 === 0 ? '#e0ac58' : '#d39c49')); }
box(14, 12, 17, 14, '#5a3a22'); box(15, 12, 16, 13, '#ffd877');
// the door, and two windows with somebody in
box(14, 20, 17, 25, '#5a3a22'); box(15, 21, 16, 25, '#8a4a2a'); put(16, 23, '#ffd877');
for (const x of [11, 19]) { box(x - 1, 18, x + 2, 22, '#5a3a22'); box(x, 19, x + 1, 21, '#ffd877'); put(x, 19, '#fff0b8'); put(x + 1, 21, '#f0a840'); }
// light on the step, and the path down
box(14, 26, 17, 26, '#f0c070'); box(14, 27, 18, 27, '#b89a62'); box(15, 28, 19, 28, '#a68a58'); box(15, 29, 20, 31, '#98804f');
const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + d.length + 4); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), 8 + d.length); return o; };
fs.mkdirSync('public/icons', { recursive: true });
for (const s of [32, 180, 192, 512]) {
  const raw = Buffer.alloc(s * (s * 3 + 1)); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const c = px[Math.floor(y * N / s) * N + Math.floor(x * N / s)]; c.forEach((v, i) => (raw[y * (s * 3 + 1) + 1 + x * 3 + i] = v)); }
  const h = Buffer.alloc(13); h.writeUInt32BE(s, 0); h.writeUInt32BE(s, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(`public/icons/${s}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
