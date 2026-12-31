import { landAt, LAND_NAMES, type LandId } from '../world/land';
import { PACKET_COURSE } from '../data/travel';
import { CALLIS_PACKET, MORROW_OX } from '../world/morrow';
import { WMAX, WMIN, WSIZE } from '../world/VoxelWorld';
import { places } from '../data/places';
import { STAIR_PACKET } from '../world/serra';
import { bead, mapIcon, townIcon } from './mapIcons';
import { MAP_TOWNS } from '../data/mapTowns';
import { gammerPose, homecoming, type GammerPose } from '../world/gammer';
import { GAMMER_CALLS, GAMMER_COURSE } from '../data/gammerCourse';

// The world map's World view: the whole known world on one sea, as WoW's map shows both its
// continents. Each land's chart is painted from its terrain at build time (npm run charts:
// public/maps/<land>.png, with its towns in <land>.json); here they're laid side by side, the
// Charter Counties to the west and Morrow over the sea to the east, with the lanes the ships keep:
// the Constant's course from Gullmouth to Callis (the one she really sails: data/travel.ts), and the
// island boat out to the isles.

interface LandChart { img: HTMLImageElement; ready: boolean; meta: { wmin: number; zmin?: number; wsize: number; towns: { name: string; x: number; z: number }[] } | null }
const charts: Partial<Record<LandId, LandChart>> = {};
function chartOf(land: LandId, redraw: () => void): LandChart {
  let c = charts[land];
  if (c) return c;
  const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  const img = new Image();
  c = { img, ready: false, meta: null };
  charts[land] = c;
  img.onload = () => { c!.ready = true; redraw(); };
  img.src = `${base}maps/${land}.png`;
  fetch(`${base}maps/${land}.json`).then((r) => r.json()).then((m) => { c!.meta = m; redraw(); }).catch(() => {});
  return c;
}

/**
 * How each land's chart is cut and placed: the share of its square kept (left to right), and where it
 * goes in the world. Only open sea is cut. The charts are painted from the world's west edge (WMIN), so the
 * Counties' takes in Verandah in the far west (owner 2026-11-26: "when clicking world you can't see Verandah");
 * their last land east is the Sickle, inside the cut at 0.93. Morrow's chart starts in the Counties' eastern
 * isles, so it's cut at 0.12, short of the Keys' west end, and the isles aren't shown twice.
 */
const CUT: Record<LandId, { u0: number; u1: number; at: number }> = {
  counties: { u0: 0, u1: 0.93, at: 0 },
  morrow: { u0: 0.12, u1: 1, at: 0.93 },
  // (Serra lies south of the Counties, a whole square of sea and land further down: drawn true, all three lands would be
  // half the size. So it has a framed inset of its own at the right, as an atlas does it: INSET)
  serra: { u0: 0.035, u1: 1, at: 0 },
};
/** Serra's inset: where it starts across the sheet and how wide it is (in squares), and which rows of its chart it shows. */
const INSET = { at: 0.93 + 0.88 + 0.03, w: 0.54, v0: 0.045, v1: 0.93 };
const WIDTH = INSET.at + INSET.w;

/** The sea lanes' ends (world coordinates). */
const GULL: [number, number] = [1784, 600];
const CALLIS: [number, number] = [CALLIS_PACKET.x - 6, CALLIS_PACKET.z];
const ISLES: [string, number, number][] = [['The Mewstones', 2345, 728], ['Inkholm', 2486, 1647], ['Kell', 2363, -552], ['The Sickle', 3268, -1603]];

export interface WorldMapState { hover: { x: number; y: number } | null }

/** Draws the World view into the map's canvas; returns the names under the pointer for the tooltip. */
export function drawWorldMap(c: HTMLCanvasElement, dpr: number, me: { x: number; z: number } | null, hover: { x: number; y: number } | null, redraw: () => void): { x: number; y: number; name: string; sub: string }[] {
  const x = c.getContext('2d')!, cw = c.width, ch = c.height;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#587c94';
  x.fillRect(0, 0, cw, ch);
  const S = Math.min((cw * 0.96) / WIDTH, ch * 0.96), ox = (cw - S * WIDTH) / 2, oy = (ch - S) / 2;
  const cutS = CUT.serra, IS = (INSET.w * S) / (cutS.u1 - cutS.u0), ih0 = (INSET.v1 - INSET.v0) * IS, ix = ox + INSET.at * S, iy = oy + (S - ih0) / 2;
  const hits: { x: number; y: number; name: string; sub: string }[] = [];
  const px = (n: number) => Math.round(n * dpr);
  /** A point in a land's own coordinates, on the World view. */
  const at = (land: LandId, wx: number, wz: number): [number, number] => {
    const m = charts[land]?.meta, cut = CUT[land];
    const wmin = m?.wmin ?? WMIN, wsize = m?.wsize ?? WSIZE;
    const u = (wx - wmin) / wsize, v = (wz - (land === 'serra' ? WMAX : wmin)) / wsize;
    if (land === 'serra') return [ix + (u - cut.u0) * IS, iy + (v - INSET.v0) * IS];
    return [ox + (cut.at + (u - cut.u0)) * S, oy + v * S];
  };
  /** A point in the one world, on whichever land's chart it falls (the empty sea between them is cut out). */
  const atWorld = (wx: number, wz: number): [number, number] => (wz >= WMAX ? at('serra', wx, wz) : wx < WMAX - 320 ? at('counties', wx, wz) : at('morrow', wx - MORROW_OX, wz));
  const label = (text: string, lx: number, ly: number, font: string, fill: string, halo = 'rgba(250, 242, 220, 0.85)', width = 4) => {
    x.font = font; x.lineJoin = 'round'; x.lineWidth = width * dpr; x.strokeStyle = halo; x.fillStyle = fill;
    x.strokeText(text, lx, ly); x.fillText(text, lx, ly);
  };
  for (const land of ['counties', 'morrow'] as LandId[]) {
    const ch_ = chartOf(land, redraw), cut = CUT[land];
    if (!ch_.ready) continue;
    const iw = ch_.img.naturalWidth, ih = ch_.img.naturalHeight;
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(ch_.img, cut.u0 * iw, 0, (cut.u1 - cut.u0) * iw, ih, ox + cut.at * S, oy, (cut.u1 - cut.u0) * S, S);
  }
  const serra = chartOf('serra', redraw);
  if (serra.ready) {
    const iw = serra.img.naturalWidth, ih = serra.img.naturalHeight;
    x.drawImage(serra.img, cutS.u0 * iw, INSET.v0 * ih, (cutS.u1 - cutS.u0) * iw, (INSET.v1 - INSET.v0) * ih, ix, iy, INSET.w * S, ih0);
  }
  // Paper over it, and a vignette, like the survey map
  x.fillStyle = 'rgba(236, 222, 186, 0.22)';
  x.fillRect(0, 0, cw, ch);
  const vg = x.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.4, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
  vg.addColorStop(0, 'rgba(20, 14, 6, 0)'); vg.addColorStop(1, 'rgba(20, 14, 6, 0.4)');
  x.fillStyle = vg; x.fillRect(0, 0, cw, ch);
  x.textAlign = 'center'; x.textBaseline = 'middle';

  // The sea lanes: dashed, rounding each corner of the course
  const lane = (pts: [number, number][], color: string) => {
    x.save(); x.strokeStyle = color; x.lineWidth = px(2.5); x.setLineDash([px(8), px(6)]);
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) x.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    x.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    x.stroke(); x.restore();
  };
  if (serra.ready) {
    // the inset's frame, copper on ink, and what it is
    const W = INSET.w * S, fr = (g: number, w: number, col: string) => { x.strokeStyle = col; x.lineWidth = px(w); x.strokeRect(ix - px(g), iy - px(g), W + px(g) * 2, ih0 + px(g) * 2); };
    fr(0, 8, '#120d0a'); fr(0, 4, '#c4743a'); fr(-1, 1.5, '#ffd0a0');
    const quay = at('serra', STAIR_PACKET.x, STAIR_PACKET.z);
    x.save(); x.beginPath(); x.rect(ix, iy, W, ih0); x.clip();
    lane([[ix + W, iy + px(26)], [ix + W * 0.8, iy + px(14)], [quay[0] + px(26), iy + px(10)], quay], 'rgba(243, 213, 138, 0.95)');
    x.restore();
    label('from Callis', ix + W * 0.84, iy + px(34), `italic 600 ${px(12.5)}px "Alegreya", serif`, '#3a2408');
    hits.push({ x: quay[0], y: quay[1], name: 'The Fair Return', sub: 'The packet from Callis ties up at Stair' });
    label('Serra lies south of the Counties, over the open sea', ix + W / 2, iy + ih0 + px(20), `italic 600 ${px(13)}px "Alegreya", serif`, '#3a2408');
  }
  const g = atWorld(GULL[0], GULL[1]);
  if (charts.morrow?.ready && charts.counties?.ready) {
    // The Constant: south inside the Mewstones, across the open sea, up Morrow's east coast into Callis; her ship halfway
    const course = [g, ...PACKET_COURSE.map(([cx, cz]) => atWorld(cx, cz)), atWorld(CALLIS[0], CALLIS[1])];
    lane(course, 'rgba(243, 213, 138, 0.95)');
    const legs = course.slice(1).map((q, i) => Math.hypot(q[0] - course[i][0], q[1] - course[i][1]));
    let half = legs.reduce((a, b) => a + b, 0) / 2, k = 0;
    while (k < legs.length - 1 && half > legs[k]) half -= legs[k++];
    const f = half / Math.max(1e-6, legs[k]);
    const mid: [number, number] = [course[k][0] + (course[k + 1][0] - course[k][0]) * f, course[k][1] + (course[k + 1][1] - course[k][1]) * f];
    shipGlyph(x, mid[0], mid[1], dpr * 1.4);
    label('The Constant · a day and a night', mid[0], mid[1] + px(22), `700 ${px(14)}px "Alegreya", serif`, '#3a2408');
    hits.push({ x: mid[0], y: mid[1], name: 'The Constant', sub: 'Gullmouth to Callis: Hal Sennen, at either quay' });
    for (const [name, ix, iz] of ISLES) { const p = atWorld(ix, iz); lane([g, p], 'rgba(250, 242, 220, 0.75)'); hits.push({ x: p[0], y: p[1], name, sub: 'The island boat: Davey Penrose, Gullmouth' }); }
    // Gammer: her round of Morrow, and where she is on it now
    // (drawn land by land: the crossing between Morrow and Serra runs over sea the map leaves out)
    let leg: [number, number][] = [], south = GAMMER_ROUTE[0][1] >= WMAX;
    const draw = () => {
      if (leg.length < 3) return;
      x.save(); x.beginPath();
      if (south) x.rect(ix, iy, INSET.w * S, ih0); else x.rect(0, 0, cw, ch);
      x.clip(); lane(leg, 'rgba(96, 150, 92, 0.85)'); x.restore();
    };
    for (const [rx, rz] of [...GAMMER_ROUTE, GAMMER_ROUTE[0]]) {
      if (rz >= WMAX !== south) { draw(); leg = []; south = rz >= WMAX; }
      leg.push(atWorld(rx, rz));
    }
    draw();
    const gp = gammerPose(), [gx, gy] = atWorld(gp.x, gp.z);
    turtleGlyph(x, gx, gy, dpr * 1.3, -gp.yaw);
    label('Gammer', gx, gy + px(22), `700 ${px(13)}px "Alegreya", serif`, '#22380e');
    hits.push({ x: gx, y: gy, name: 'Gammer', sub: gammerNote(gp) });
  }
  // The lands' names, and their towns
  for (const land of ['counties', 'morrow'] as LandId[]) {
    const m = charts[land]?.meta;
    const name = LAND_NAMES[land].toUpperCase();
    const c0 = at(land, land === 'counties' ? 1000 : 1100, land === 'counties' ? -300 : -1600);
    x.letterSpacing = px(6) + 'px';
    label(name, c0[0], c0[1], `700 ${px(Math.max(16, S / 26))}px "Alegreya Sans SC", "Alegreya", serif`, 'rgb(58, 36, 14)', 'rgba(250, 242, 220, 0.7)', 5);
    x.letterSpacing = '0px';
    // (Verandah, the island kingdom out west, named on its own)
    if (land === 'counties') {
      const v = at('counties', -2990, 1880);
      x.letterSpacing = px(4) + 'px';
      label('VERANDAH', v[0], v[1], `700 ${px(Math.max(12, S / 40))}px "Alegreya Sans SC", "Alegreya", serif`, 'rgb(58, 36, 14)', 'rgba(250, 242, 220, 0.7)', 4);
      x.letterSpacing = '0px';
      const vt = at('counties', -3040, 2130);
      hits.push({ x: vt[0], y: vt[1], name: 'Verandah', sub: 'The island kingdom: the packet from Gullmouth' });
    }
  }
  if (serra.ready) {
    x.letterSpacing = px(6) + 'px';
    label('SERRA', ix + INSET.w * S / 2, iy - px(20), `700 ${px(Math.max(16, S / 26))}px "Alegreya Sans SC", "Alegreya", serif`, 'rgb(58, 36, 14)', 'rgba(250, 242, 220, 0.7)', 5);
    x.letterSpacing = '0px';
  }
  // The towns, cities first: each with its drawing, its name under it, or beside or over it where another's in the way; a
  // village's name waits for the pointer if there's no room at all
  const RANK: Record<string, number> = { city: 0, town: 1, village: 2 };
  const towns = places().filter((p) => p.kind === 'place' && MAP_TOWNS.has(p.id)).map((p) => ({ p, icon: townIcon(p.id), at: atWorld(p.x, p.z) })).sort((a, b) => RANK[a.icon] - RANK[b.icon]);
  const taken: [number, number, number, number][] = [], hit = (r: [number, number, number, number]) => taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
  const size = (icon: string) => px(icon === 'city' ? 30 : icon === 'town' ? 23 : 17);
  if (me) { const [mx, my] = atWorld(me.x, me.z); taken.push([mx - px(38), my - px(28), mx + px(38), my + px(8)]); }
  for (const t of [...towns].reverse()) { const z = size(t.icon); mapIcon(x, t.icon, t.at[0], t.at[1], z); hits.push({ x: t.at[0], y: t.at[1], name: t.p.name, sub: t.p.sub }); }
  for (const t of towns.filter((q) => q.icon !== 'village')) { const z = size(t.icon) * 0.4; taken.push([t.at[0] - z, t.at[1] - z, t.at[0] + z, t.at[1] + z]); }
  for (const { p, icon, at: [tx, ty] } of towns) {
    if (S < 400 * dpr && icon !== 'city') continue;
    const font = `${icon === 'city' ? 800 : 600} ${px(icon === 'city' ? 14.5 : icon === 'town' ? 12.5 : 11.5)}px "Alegreya", serif`, z = size(icon) / 2;
    x.font = font;
    const w = x.measureText(p.name).width / 2 + px(3), h = px(7);
    for (const [lx, ly] of [[tx, ty + z + px(6)], [tx + z + w, ty], [tx - z - w, ty], [tx, ty - z - px(6)]]) {
      const r: [number, number, number, number] = [lx - w, ly - h, lx + w, ly + h];
      if (hit(r) || r[0] < px(4) || r[2] > cw - px(4)) continue;
      taken.push(r); label(p.name, lx, ly, font, '#2a1a0a'); break;
    }
  }
  // You
  if (me) {
    // (each land's chart is in its own frame: Morrow's as it was drawn, before it was set down east)
    const [mx, my] = atWorld(me.x, me.z);
    bead(x, mx, my, px(7), '#fff6dc', '#e09a18');
    label('You are here', mx, my - px(18), `700 ${px(13)}px "Alegreya Sans", sans-serif`, '#0b1122');
  }
  // The name under the pointer
  if (hover) {
    let best: (typeof hits)[number] | null = null, bd = px(16);
    for (const h of hits) { const d = Math.hypot(h.x - hover.x * dpr, h.y - hover.y * dpr); if (d < bd) { bd = d; best = h; } }
    if (best) {
      x.font = `700 ${px(15)}px "Alegreya", serif`;
      const w1 = x.measureText(best.name).width;
      x.font = `500 ${px(12)}px "Alegreya Sans", sans-serif`;
      const w = Math.max(w1, x.measureText(best.sub).width) + px(20);
      const bx = Math.min(cw - w - px(6), best.x + px(14)), by = Math.max(px(6), best.y - px(48));
      x.fillStyle = 'rgba(12, 18, 36, 0.95)'; x.strokeStyle = 'rgba(243, 213, 138, 0.6)'; x.lineWidth = px(1);
      x.beginPath(); x.roundRect(bx, by, w, px(42), px(6)); x.fill(); x.stroke();
      x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      x.fillStyle = '#f3d58a'; x.font = `700 ${px(15)}px "Alegreya", serif`; x.fillText(best.name, bx + px(10), by + px(18));
      x.fillStyle = '#c8c2d4'; x.font = `500 ${px(12)}px "Alegreya Sans", sans-serif`; x.fillText(best.sub, bx + px(10), by + px(34));
    }
  }
  return hits;
}

function shipGlyph(x: CanvasRenderingContext2D, X: number, Y: number, k: number): void {
  x.save(); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = '#4a3020'; x.strokeStyle = '#1e1208'; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(-11, 2); x.lineTo(11, 2); x.lineTo(7, 7); x.lineTo(-7, 7); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f4ecd8';
  x.beginPath(); x.moveTo(-1, 1); x.lineTo(-1, -12); x.lineTo(8, 0); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-3, 1); x.lineTo(-3, -9); x.lineTo(-10, 0); x.closePath(); x.fill(); x.stroke();
  x.restore();
}

/**
 * Gammer on the charts (world/gammer.ts): she swims, so she isn't on the painted charts; she's drawn where the
 * realm clock has her, on the land map, the minimap and the World view, with a word on where she's bound.
 */
export function gammerNote(p: GammerPose = gammerPose()): string {
  const mins = (s: number) => (s < 60 ? 'under a minute' : `${Math.round(s / 60)} min`);
  const call = GAMMER_CALLS[p.next]?.name ?? 'the next harbour';
  const hc = homecoming();
  const home = hc.on ? `. The Homecoming is on in her Long Room: ${mins(hc.left)} left` : '';
  return (p.calling !== null ? `Lying off ${call}: the rower takes you out. She leaves in ${mins(p.secs)}` : `The island that swims: off ${call} in ${mins(p.secs)}`) + home;
}

/** Her course, every so often along it (world coordinates), for drawing her route. */
export const GAMMER_ROUTE: [number, number][] = GAMMER_COURSE.filter((_, i) => i % 8 === 0);

/** A turtle from above, bow along `ang` (canvas radians, 0 = east): shell, head and four flippers. */
export function turtleGlyph(x: CanvasRenderingContext2D, X: number, Y: number, k: number, ang: number): void {
  x.save(); x.translate(X, Y); x.rotate(ang); x.scale(k, k);
  x.lineJoin = 'round';
  x.fillStyle = '#6f8a52'; x.strokeStyle = '#1e1208'; x.lineWidth = 1.4;
  // flippers: the fore pair long and swept back, the hind pair short
  for (const s of [-1, 1]) {
    x.beginPath(); x.moveTo(4, 4 * s); x.quadraticCurveTo(8, 13 * s, 0, 14 * s); x.quadraticCurveTo(2, 8 * s, -1, 5 * s); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-6, 4 * s); x.quadraticCurveTo(-10, 9 * s, -12, 7 * s); x.lineTo(-8, 3 * s); x.closePath(); x.fill(); x.stroke();
  }
  // head
  x.beginPath(); x.ellipse(11, 0, 3.6, 3, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  // shell, and the village's roofs on it
  x.fillStyle = '#8a6a3c';
  x.beginPath(); x.ellipse(0, 0, 9.5, 7.5, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(30, 18, 8, 0.55)'; x.lineWidth = 0.9;
  x.beginPath(); x.ellipse(0, 0, 4.5, 3.4, 0, 0, Math.PI * 2); x.stroke();
  for (const a of [0.6, 2.5, -0.6, -2.5]) { x.beginPath(); x.moveTo(Math.cos(a) * 4.5, Math.sin(a) * 3.4); x.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 7.5); x.stroke(); }
  x.fillStyle = '#e8dcc0'; x.fillRect(-2.2, -1.4, 2.4, 2); x.fillRect(1, 0.4, 2, 1.8);
  x.fillStyle = '#8a4a32'; x.fillRect(-2.2, -2.2, 2.4, 1); x.fillRect(1, -0.3, 2, 0.9);
  x.restore();
}

/** A storm at sea on the map: a dark round of cloud as wide as it is, its arms winding in to the middle. */
export function stormGlyph(x: CanvasRenderingContext2D, X: number, Y: number, R: number): void {
  x.save(); x.translate(X, Y);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, 'rgba(38, 48, 66, 0.72)'); g.addColorStop(0.65, 'rgba(46, 58, 78, 0.55)'); g.addColorStop(1, 'rgba(46, 58, 78, 0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(228, 236, 244, 0.85)'; x.lineCap = 'round'; x.lineWidth = Math.max(1.5, R * 0.07);
  for (let a = 0; a < 3; a++) {
    x.beginPath();
    for (let i = 0; i <= 18; i++) { const t = i / 18, th = (a / 3) * Math.PI * 2 + t * 3.1, r = R * (0.12 + 0.6 * t); if (i) x.lineTo(Math.cos(th) * r, Math.sin(th) * r); else x.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
    x.stroke();
  }
  x.restore();
}
