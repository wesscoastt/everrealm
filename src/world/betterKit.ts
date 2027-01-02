import { B } from './blocks';
import { MB } from './betterLand';

// What Much Better and Old Money are built with (muchBetter.ts, oldMoney.ts): boxes, glass fronts, doors that swing and stairs that climb; and the
// modern castle, which is flat white walls and a great deal of glass, with battlements on it, because it's a castle.

const X = MB.x, Z = MB.z, T = MB.y;
export type Side = 'n' | 's' | 'e' | 'w';
export type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; plain?: boolean; open?: boolean; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; role?: string; text?: string };
export interface Shell { u0: number; u1: number; v0: number; v1: number; floors?: number; h?: number; wall: number; trim: number; base?: number; floor?: number; shop?: Side[]; blind?: Side[]; every?: number; parapet?: boolean; y?: number }


export function townKit(set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void) {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const at = (u: number, y: number, v: number, b: number) => set(X + u, y, Z + v, b);
  const box = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) for (let y = y0; y <= y1; y++) at(u, y, v, b); };
  const put = (p: Omit<PropIn, 'x' | 'z'> & { u: number; v: number }) => { const { u, v, ...q } = p; prop({ ...q, x: X + u, z: Z + v } as PropIn); };
  const furn = (item: string, u: number, y: number, v: number, ry = 0, tint?: number) => put({ t: 'furn', item, u, y, v, ry, ...(tint === undefined ? {} : { tint }) });
  const lamp = (u: number, y: number, v: number, r = 7, ry = 0) => { put({ t: 'lantern', u, y, v, ry }); void r; };
  const light = (u: number, y: number, v: number, r = 9, color = '#ffe0b0') => put({ t: 'glow', u, y, v, r: r * 0.34, color, lit: true });
  const roof = (u0: number, u1: number, v0: number, v1: number, y: number, alongV: boolean, rise: number, over = 1.2, mat = 'red') => put({ t: 'roof', u: (u0 + u1 + 1) / 2, y, v: (v0 + v1 + 1) / 2, len: (alongV ? v1 - v0 : u1 - u0) + 1 + over, span: (alongV ? u1 - u0 : v1 - v0) + 1 + over, rise, ry: alongV ? E : 0, mat, plain: true });
  const sign = (u: number, v: number, ry: number, text: string, y = T) => put({ t: 'sign', u, y, v, ry, text });
  /** A doorway cut in a wall, two wide if asked, with a door that swings. */
  const door = (u: number, y: number, v: number, side: Side, color = '#3a4a5a', role?: string, kind = 'glazed') => {
    const [nx, nz] = side === 'n' ? [0, -1] : side === 's' ? [0, 1] : side === 'e' ? [1, 0] : [-1, 0];
    for (let k = 0; k < 2; k++) at(u, y + k, v, B.Air); at(u, y - 1, v, B.Ashlar);
    put({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, role, u: u + 0.5 - nz * 0.42 - nx * 0.5, y, v: v + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  };
  const gap = (u0: number, u1: number, v0: number, v1: number, h: number, y = T) => { box(u0, u1, y, y + h - 1, v0, v1, B.Air); box(u0, u1, y - 1, y - 1, v0, v1, B.Ashlar); };
  /** Walls, floors, windows and a flat roof. `shop`: glass along the street. `blind`: no windows on that side. */
  const shell = (q: Shell) => {
    const n = q.floors ?? 1, h = q.h ?? 5, y0 = q.y ?? T, every = q.every ?? 3;
    for (let f = 0; f < n; f++) for (let v = q.v0; v <= q.v1; v++) for (let u = q.u0; u <= q.u1; u++) {
      const y = y0 + f * h, side: Side | '' = v === q.v1 ? 's' : v === q.v0 ? 'n' : u === q.u1 ? 'e' : u === q.u0 ? 'w' : '', corner = (u === q.u0 || u === q.u1) && (v === q.v0 || v === q.v1);
      if (f === 0) at(u, y - 1, v, side ? B.StoneBrick : q.floor ?? B.Floorboards);
      for (let k = 0; k < h; k++) {
        if (!side) { at(u, y + k, v, k === h - 1 ? (f === n - 1 ? q.trim : q.floor ?? B.Floorboards) : B.Air); continue; }
        const along = side === 'n' || side === 's' ? u - q.u0 : v - q.v0, len = side === 'n' || side === 's' ? q.u1 - q.u0 : q.v1 - q.v0, pier = along === 0 || along === len;
        const glass = !corner && !q.blind?.includes(side) && (f === 0 && q.shop?.includes(side) ? k < h - 2 && along % 4 !== 0 && !pier : (k === 1 || k === 2) && along % every === 1 && along < len);
        at(u, y + k, v, glass ? B.Glass : k === h - 1 || corner ? q.trim : f === 0 && k === 0 ? q.base ?? q.wall : q.wall);
      }
    }
    const top = y0 + n * h;
    if (q.parapet !== false) for (let v = q.v0; v <= q.v1; v++) for (let u = q.u0; u <= q.u1; u++) if (u === q.u0 || u === q.u1 || v === q.v0 || v === q.v1) at(u, top, v, q.trim);
    return top;
  };
  /** A flight of four steps and a landing, up through the floor above. (du, dv) is the way you climb; it's two wide. */
  const flight = (u: number, y: number, v: number, du: number, dv: number, b = B.Planks) => {
    for (let i = 0; i < 4; i++) for (let w = 0; w < 2; w++) {
      const a = u + du * i + (du ? 0 : w), c = v + dv * i + (dv ? 0 : w);
      for (let k = 0; k <= i; k++) at(a, y + k, c, b);
      if (i > 0) at(a, y + 4, c, B.Air);
    }
  };
  const fascia = (n: number, u: number, y: number, v: number, ry: number) => furn('mb_fascia', u, y, v, ry, n);
  const hoarding = (n: number, u: number, v: number, ry: number, y = T) => furn('mb_hoard', u, y, v, ry, n);

  // ---------------------------------------------------------------- The modern castle
  /** One block of it: `glass` sides are glass from the floor up, `slit` sides have arrow slits, and there's battlements all round the top. Returns the roof's height. */
  const keep = (q: { u0: number; u1: number; v0: number; v1: number; floors?: number; h?: number; y?: number; wall?: number; trim?: number; floor?: number; glass?: Side[]; slit?: Side[]; merlons?: boolean; every?: number }) => {
    const n = q.floors ?? 1, h = q.h ?? 5, y0 = q.y ?? T, wall = q.wall ?? B.Lime, trim = q.trim ?? B.Ashlar, every = q.every ?? 4;
    for (let f = 0; f < n; f++) for (let v = q.v0; v <= q.v1; v++) for (let u = q.u0; u <= q.u1; u++) {
      const y = y0 + f * h, side: Side | '' = v === q.v1 ? 's' : v === q.v0 ? 'n' : u === q.u1 ? 'e' : u === q.u0 ? 'w' : '', corner = (u === q.u0 || u === q.u1) && (v === q.v0 || v === q.v1);
      if (f === 0) at(u, y - 1, v, side ? trim : q.floor ?? B.Floorboards);
      for (let k = 0; k < h; k++) {
        const slab = k === h - 1; if (!side) { at(u, y + k, v, slab ? (f === n - 1 ? trim : q.floor ?? B.Floorboards) : B.Air); continue; }
        const along = side === 'n' || side === 's' ? u - q.u0 : v - q.v0, pane = !corner && q.glass?.includes(side) && along % every !== 0, slit = !corner && q.slit?.includes(side) && along % 4 === 2 && (k === 1 || k === 2);
        at(u, y + k, v, slab ? trim : pane || slit ? B.Glass : !corner && q.glass?.includes(side) ? B.PipeIron : wall);
      }
    }
    const top = y0 + n * h; if (q.merlons !== false) crown(q.u0, q.u1, q.v0, q.v1, top, wall); return top;
  };
  /** Battlements round a flat roof. */
  const crown = (u0: number, u1: number, v0: number, v1: number, y: number, b: number = B.Lime) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) if (u === u0 || u === u1 || v === v0 || v === v1) { at(u, y, v, b); const i = (v === v0 || v === v1 ? u - u0 : v - v0), last = v === v0 || v === v1 ? u1 - u0 : v1 - v0; if (i % 2 === 0 || i === last) at(u, y + 1, v, b); } };
  /** A round tower with slits in it, and a pointed hat (or battlements, for the plainer sort of person). Hollow: a room on every floor. */
  const turret = (u: number, v: number, r: number, floors: number, q: { y?: number; wall?: number; hat?: string; glass?: boolean } = {}) => {
    const y0 = q.y ?? T, R = Math.ceil(r), wall = q.wall ?? B.Lime, top = y0 + floors * 5;
    for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
      const d = Math.hypot(a, b); if (d > r + 0.35) continue; const rim = d > r - 0.75; at(u + a, y0 - 1, v + b, B.Ashlar);
      for (let y = y0; y < top; y++) { const k = (y - y0) % 5, open = (a === 0 || b === 0) && (k === 1 || k === 2); at(u + a, y, v + b, rim ? (q.glass && k < 4 && (a + b) % 3 !== 0 ? B.Glass : open ? B.Glass : k === 4 ? B.Ashlar : wall) : k === 4 ? B.Floorboards : B.Air); }
      if (!q.hat) { if (rim) { at(u + a, top, v + b, wall); if ((a + b) % 2 === 0) at(u + a, top + 1, v + b, wall); } else at(u + a, top - 1, v + b, B.Ashlar); }
    }
    if (q.hat) put({ t: 'cone', u: u + 0.5, y: top, v: v + 0.5, r: r + 1.1, h: r * 1.9 + 1, mat: q.hat }); return top;
  };
  /** A way in for a buggy, with a portcullis over it that's only ever half down. `side`: the wall it's in; four wide. */
  const portcullis = (u: number, v: number, side: Side, y = T) => { for (let i = 0; i < 4; i++) { const a = side === 'n' || side === 's' ? u + i : u, b = side === 'e' || side === 'w' ? v + i : v; for (let k = 0; k < 4; k++) at(a, y + k, b, k > 1 ? (k === 2 && i % 2 ? B.Air : B.Bars) : B.Air); at(a, y - 1, b, B.Ashlar); } };
  /** Water to fall in, with a stone edge, and somewhere to lie beside it. */
  const pool = (u0: number, u1: number, v0: number, v1: number, deep = 2, y = T) => { box(u0 - 1, u1 + 1, y - 1, y - 1, v0 - 1, v1 + 1, B.Marble); box(u0, u1, y - 1 - deep, y - 1 - deep, v0, v1, B.Mosaic); box(u0, u1, y - deep, y - 1, v0, v1, B.Water); };
  /** A jetty out over the lake, a step down from the lawn. */
  const jetty = (u0: number, u1: number, v0: number, v1: number) => { box(u0, u1, T - 2, T - 2, v0, v1, B.Planks); box(u0, u1, T - 1, T + 2, v0, v1, B.Air); for (const [a, b] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) { box(a, a, 11, T - 3, b, b, B.OakLog); } };
  return { E, W, S, N, at, box, put, furn, lamp, light, roof, sign, door, gap, shell, flight, fascia, hoarding, keep, crown, turret, portcullis, pool, jetty };
}
