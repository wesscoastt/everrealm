// The maps' own pictures (owner 2026-12-31: "overhaul map icons"). One family, painted once each and kept: the shape says
// what sort of thing it is, the picture says which. Copper-rimmed rounds are a town's services; a gold diamond is yours to
// do; an orange shield is an event; a horned skull is a world boss; a blue stone is a waymark; an arch is a way down; and
// everywhere you've found has a small drawing of the thing itself, a mill for a mill and a wreck for a wreck, where it
// used to be a yellow star. All drawn on 64 by 64.

type X = CanvasRenderingContext2D;
const INK = '#1a100a', CREAM = '#fff1d2';

/** A solid shape: inked round, light at the top and dark at the foot, and a bright edge where the light catches it. */
function solid(x: X, d: string, hi: string, lo: string, line = 6, rule: CanvasFillRule = 'evenodd'): void {
  const p = new Path2D(d);
  x.lineJoin = x.lineCap = 'round';
  if (line) { x.strokeStyle = INK; x.lineWidth = line; x.stroke(p); }
  const g = x.createLinearGradient(0, 8, 0, 56); g.addColorStop(0, hi); g.addColorStop(1, lo);
  x.fillStyle = g; x.fill(p, rule);
  x.save(); x.clip(p, rule); x.translate(0, 1.6); x.strokeStyle = 'rgba(255, 250, 230, 0.5)'; x.lineWidth = 2.4; x.globalCompositeOperation = 'source-atop';
  x.beginPath(); x.rect(0, 0, 64, 30); x.clip(); x.stroke(p); x.restore();
}
/** A picture laid on a token: cream, with its own shadow. */
function pic(x: X, d: string, col = CREAM, rule: CanvasFillRule = 'evenodd'): void {
  const p = new Path2D(d);
  x.save(); x.translate(0, 2); x.fillStyle = 'rgba(20, 10, 4, 0.55)'; x.fill(p, rule); x.restore();
  x.fillStyle = col; x.fill(p, rule);
}
const about = (x: X, s: number, r: number, f: () => void) => { x.save(); x.translate(32, 32); x.rotate(r); x.scale(s, s); x.translate(-32, -32); f(); x.restore(); };
/** A shape with a copper (or gold) rim and a coloured face inside it. */
function token(x: X, d: string, hi: string, lo: string, rim: [string, string] = ['#ffd3a0', '#9a5226'], inset = 0.8): void {
  solid(x, d, rim[0], rim[1], 5);
  about(x, inset, 0, () => { const p = new Path2D(d); x.strokeStyle = 'rgba(26, 14, 6, 0.75)'; x.lineWidth = 3; x.stroke(p); const g = x.createLinearGradient(0, 6, 0, 58); g.addColorStop(0, hi); g.addColorStop(1, lo); x.fillStyle = g; x.fill(p); });
}

const ROUND = 'M32 5a27 27 0 1 1 0 54 27 27 0 0 1 0-54z';
const SHIELD = 'M32 4l24 7v19c0 14-9 23-24 30C17 53 8 44 8 30V11z';
const DIAMOND = 'M32 3l27 29-27 29L5 32z';
const ARCH = 'M8 59V31C8 15 18 5 32 5s24 10 24 26v28z';
const BANG = 'M27 15h10l-2.500 21h-5zM27.500 41h9v8h-9z';
const SWORD = 'M29.500 13l2.500-5 2.500 5v23h6v4.500h-6V49h-5v-8.500h-6V36h6z';
const HEART = 'M32 58C12 44 6 33 8 22c2-11 16-14 24-3 8-11 22-8 24 3 2 11-4 22-24 36z';
const SKULL = 'M32 15c11 0 16 7 16 15 0 5-2 8-5 10v7H21v-7c-3-2-5-5-5-10 0-8 5-15 16-15zM24.500 27a4.600 4.600 0 1 0 .01 0zM39.500 27a4.600 4.600 0 1 0 .01 0zM32 36l-2.600 5h5.200z';
const GOLD: [string, string] = ['#fff0b0', '#b87a18'];

const svc = (hi: string, lo: string, d: string, rule: CanvasFillRule = 'evenodd') => (x: X) => { token(x, ROUND, hi, lo); pic(x, d, CREAM, rule); };
/** A place's own drawing: no token, so the map's busier things stand over it. */
const mark = (d: string, hi = '#fbe9c4', lo = '#c79a62', rule: CanvasFillRule = 'evenodd') => (x: X) => solid(x, d, hi, lo, 7, rule);
const both = (...f: ((x: X) => void)[]) => (x: X) => { for (const g of f) g(x); };
const house = (x: X, dx: number, dy: number, s: number, roof: [string, string] = ['#e07a52', '#8e3420']) => {
  x.save(); x.translate(dx, dy); x.scale(s, s);
  solid(x, 'M14 30h36v26H14z', '#fff3d6', '#cfae7c', 6);
  solid(x, 'M32 7l27 25H5z', roof[0], roof[1], 6);
  x.fillStyle = '#4a2a14'; x.fillRect(27, 42, 10, 14); x.restore();
};

const ART: Record<string, (x: X) => void> = {
  // ---- a town's services
  bank: svc('#f0c858', '#a06c14', 'M32 17a15 15 0 1 1 0 30 15 15 0 0 1 0-30zM27.500 27.500v9h9v-9z'),
  craft: svc('#8c9cb0', '#465468', 'M17 20h20c4 0 8 3 10 7l-4.500 3.500C41 28 39.500 28 38 28v4h-4.500L35 48h-8l1.500-16H24v-4h-7z'),
  shop: svc('#6cc47a', '#2c6e3c', 'M26 15h12l-2.500 6C43 24 48 32 48 39c0 6-6 9-16 9s-16-3-16-9c0-7 5-15 12.500-18z'),
  stable: svc('#c08a54', '#6c4220', 'M20 17h8c-2.500 6-3.500 10-3.500 14.500 0 5.500 3.200 9 7.500 9s7.500-3.500 7.500-9C39.500 27 38.500 23 36 17h8c3.500 5.500 5 10 5 15.500C49 42 42 48 32 48s-17-6-17-15.500C15 27 16.500 22.500 20 17z'),
  temple: svc('#a898e0', '#5444a0', 'M32 13c6 7 9 11 9 15.500a9 9 0 0 1-18 0C23 24 26 20 32 13zM24 40h16v4h3v5H21v-5h3z'),
  tavern: svc('#e0824a', '#8c3a18', 'M17 25h22v4h4.500c3.500 0 5.500 2 5.500 5.500V40c0 3.500-2 5.500-5.500 5.500H39V49H17zM39 33.500V41h3c1.300 0 2-.7 2-2v-3.500c0-1.300-.7-2-2-2zM18 23.500c-3-4 1-8.500 5-6.500 2-4 8-4 10 0 4-2 8 2.500 5 6.500z'),
  post: svc('#5a9cd0', '#22527c', 'M29.500 12h5v4H46l5.500 5-5.500 5H34.500v3H18l-5.500-5 5.500-5h11.500zM29.500 31h5v20h-5z', 'nonzero'),
  // ---- yours to do
  quest: (x) => { token(x, DIAMOND, '#ffe27a', '#e09a18', GOLD, 0.78); pic(x, BANG, '#3a2000'); },
  questfocus: (x) => { x.save(); x.shadowColor = '#fff0a0'; x.shadowBlur = 8; x.fillStyle = '#ffe89a'; x.fill(new Path2D(DIAMOND)); x.restore(); token(x, DIAMOND, '#fff6b8', '#ffb420', ['#ffffff', '#ffd45a'], 0.78); pic(x, BANG, '#3a2000'); },
  giver: (x) => { token(x, 'M10 6h44v36H40l-8 15-8-15H10z', '#ffe27a', '#e09a18', GOLD, 0.82); about(x, 0.78, 0, () => { x.translate(0, -9); pic(x, BANG, '#3a2000'); }); },
  // ---- events and what they're about
  event: (x) => { token(x, SHIELD, '#ffa838', '#c4500c', ['#ffe6b8', '#a85a20'], 0.8); for (const r of [-0.72, 0.72]) about(x, 0.86, r, () => pic(x, SWORD)); },
  escort: (x) => { token(x, SHIELD, '#7cc060', '#356e24', ['#ffe6b8', '#a85a20'], 0.8); about(x, 0.86, 0, () => pic(x, 'M32 11a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM24 27h16l3 13h-5l-1.500 13h-9L26 40h-5z')); },
  boss: (x) => { solid(x, 'M16 26C5 22 2 12 6 2c4 8 11 11 20 13zM48 26C59 22 62 12 58 2c-4 8-11 11-20 13z', '#fbe9c4', '#b08a5a', 6); about(x, 0.86, 0, () => { x.translate(0, 5); token(x, ROUND, '#f0523a', '#8a1610', ['#ffd3a0', '#8a3a1a'], 0.82); pic(x, SKULL); }); },
  bossSoon: (x) => { solid(x, 'M16 26C5 22 2 12 6 2c4 8 11 11 20 13zM48 26C59 22 62 12 58 2c-4 8-11 11-20 13z', '#d8ccb8', '#8a7c68', 6); about(x, 0.86, 0, () => { x.translate(0, 5); token(x, ROUND, '#9c8a80', '#4c3e38', ['#d8ccb8', '#6a5c50'], 0.82); pic(x, SKULL, '#e8dcc8'); }); },
  shard: (x) => { solid(x, 'M32 3l14 18-5 31-9 9-9-9-5-31z', '#d8faff', '#2c90c8'); x.fillStyle = 'rgba(255, 255, 255, 0.55)'; x.fill(new Path2D('M32 5l-13 16 9 3zM28 24l4 34-9-7z')); x.fillStyle = 'rgba(10, 60, 110, 0.35)'; x.fill(new Path2D('M36 24l9-3-5 30-8 8z')); },
  task: (x) => { solid(x, HEART, '#ffe68a', '#d08a14'); about(x, 0.52, 0, () => { x.translate(0, -2); x.fillStyle = '#4a2a08'; x.fill(new Path2D(HEART)); }); },
  taskDone: (x) => { solid(x, HEART, '#d8c8a0', '#8e7a54'); x.strokeStyle = '#3a5a22'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(new Path2D('M21 30l8 8 15-16')); },
  treasure: (x) => { solid(x, 'M11 10c7-4 14 3 21 0s14-3 21 0v44c-7-3-14-3-21 0s-14 4-21 0z', '#fff0c8', '#c89a58'); x.strokeStyle = '#c42a1a'; x.lineWidth = 8; x.lineCap = 'round'; x.stroke(new Path2D('M22 23l20 19M42 23L22 42')); },
  hunt: (x) => { token(x, ROUND, '#d8a868', '#7c5024'); about(x, 1, 0.35, () => pic(x, 'M31 14c-8 5-12 13-11 21 1 5 5 7 11 6zM35 14c8 5 12 13 11 21-1 5-5 7-11 6zM25 45h4v5h-4zM37 45h4v5h-4z')); },
  project: (x) => { token(x, ROUND, '#c4824a', '#6a3a18'); pic(x, 'M32 13l20 17h-5v18H17V30h-5zM24 33v4h16v-4zM24 41v7h4v-7zM36 41v7h4v-7z'); },
  // ---- ways about
  waymark: (x) => { x.save(); x.shadowColor = '#7ad8ff'; x.shadowBlur = 7; x.fillStyle = '#5cc8ff'; x.fill(new Path2D('M18 58l4-42L32 5l10 11 4 42z')); x.restore(); solid(x, 'M18 58l4-42L32 5l10 11 4 42z', '#a8ecff', '#1868b8'); pic(x, 'M29.500 17h5v9l7 6-3.300 4-3.700-3v17h-5V33l-3.700 3-3.300-4 7-6z', '#f4fdff', 'nonzero'); },
  waymarkDim: (x) => { solid(x, 'M18 58l4-42L32 5l10 11 4 42z', '#c8ced0', '#68747a'); pic(x, 'M29.500 17h5v9l7 6-3.300 4-3.700-3v17h-5V33l-3.700 3-3.300-4 7-6z', '#4c565c', 'nonzero'); },
  fair: (x) => { solid(x, 'M12 4h6v56h-6z', '#c08a54', '#5a3418'); solid(x, 'M18 8l40 6-11 10 11 10-40 6z', '#f05a40', '#a01c18'); x.fillStyle = '#ffd86a'; x.fill(new Path2D('M18 20l31 2v4l-31 2z')); },
  pin: (x) => { solid(x, 'M32 61C20 45 12 36 12 24a20 20 0 0 1 40 0c0 12-8 21-20 37z', '#8adcff', '#1f7ac0'); x.fillStyle = CREAM; x.beginPath(); x.arc(32, 24, 8, 0, 7); x.fill(); },
  // ---- where people live
  village: (x) => house(x, 0, 0, 1),
  town: (x) => { house(x, 25, 3, 0.62, ['#7a94b8', '#3a4e70']); house(x, 0, 13, 0.76); },
  city: (x) => {
    solid(x, 'M24 60V20h16v40z', '#fff3d6', '#c9a878'); solid(x, 'M32 2l12 19H20z', '#e07a52', '#8e3420');
    solid(x, 'M3 60V34h6v5h5v-5h6v5h24v-5h6v5h5v-5h6v26z', '#f4e2bc', '#a88658');
    x.fillStyle = '#4a2a14'; x.fill(new Path2D('M26 60V51a6 6 0 0 1 12 0v9zM30 26h4v7h-4z'));
  },
  // ---- ways down
  group: (x) => { token(x, ARCH, '#a878f0', '#4a2490', ['#ffe0b0', '#8e4a22'], 0.8); pic(x, 'M20 24h5v29h-5zM29.500 17h5v36h-5zM39 24h5v29h-5zM17 31h30v4H17zM17 42h30v4H17z', CREAM, 'nonzero'); },
  dungeon: (x) => { token(x, ARCH, '#d85a48', '#701c1c', ['#ffe0b0', '#8e4a22'], 0.8); about(x, 0.86, 0, () => pic(x, SKULL)); },
  delve: (x) => { solid(x, 'M3 59c0-10 4-14 7-21 4-9 7-28 21-32 15-3 21 15 24 27 2 8 6 14 6 26z', '#c8a47a', '#6e4a2a'); x.fillStyle = '#170e0a'; x.fill(new Path2D('M20 59c-2-14 2-30 12-30s14 16 12 30z')); x.fillStyle = '#ffb84a'; x.fill(new Path2D('M32 40c4 5 6 8 6 12a6 6 0 0 1-12 0c0-4 2-7 6-12z')); },
  // ---- places, each drawn as what it is
  land: (x) => { token(x, ROUND, '#9cdcf4', '#5ea8c8'); x.save(); about(x, 0.8, 0, () => { x.clip(new Path2D(ROUND)); x.fillStyle = '#fff0a8'; x.beginPath(); x.arc(44, 22, 8, 0, 7); x.fill(); x.fillStyle = '#6a8a9c'; x.fill(new Path2D('M0 46L18 20l12 16 10-10 24 24v14H0z')); x.fillStyle = '#7cb850'; x.fill(new Path2D('M0 44c14-8 26-6 36 0s18 4 28-2v24H0z')); x.fillStyle = '#4c8434'; x.fill(new Path2D('M0 54c18-6 36 2 64-3v13H0z')); x.fillStyle = '#f0dca8'; x.fill(new Path2D('M30 64c2-6-5-9 0-14 3-3 8-3 8-6 4 4-2 6-3 9-1 4 6 6 5 11z')); }); x.restore(); },
  vista: both(mark('M2 57l18-33 8 12L42 11l20 46z', '#d8a8ec', '#7a3f98'), (x) => { x.fillStyle = CREAM; x.fill(new Path2D('M42 14l9 17-5-2-4 5-4-5-5 2z')); }),
  dive: mark('M28.500 16.800a7 7 0 1 1 7 0V22H45v6h-9.500v20c6-1 10-5 11-10l-5 1 7-12 8 11-4-1c-2 12-11 20-20.500 21C22 57 13 49 11 37l-4 1 8-11 7 12-5-1c1 5 5 9 11.500 10V28H19v-6h9.500zM32 8a3 3 0 1 0 .01 0z', '#a8f0ec', '#1f8a90'),
  outlaw: both(mark('M4 57L30 16h4l26 41z', '#d86a50', '#7a2018'), (x) => { x.fillStyle = '#240c08'; x.fill(new Path2D('M23 57l9-24 9 24z')); solid(x, 'M30 3h4v16h-4zM34 3l14 5-14 6z', '#4a4240', '#1c1614', 4, 'nonzero'); }),
  fort: mark('M10 59V24H6V10h9v6h7v-6h7v6h6v-6h7v6h7v-6h9v14h-4v35H39V46a7 7 0 0 0-14 0v13z', '#e8dcc8', '#8c7a64'),
  tower: mark('M18 59l3-33h-5V11h8v5h5v-5h6v5h5v-5h8v15h-5l3 33zM29 31v10h6V31z', '#eee2d0', '#94826a'),
  light: both(mark('M21 59l4-34h14l4 34z', '#ffffff', '#c8b8a0'), (x) => { x.fillStyle = '#d04a30'; x.fill(new Path2D('M24 34h16l.8 8H23.200zM22.400 50h19.200l.8 9H21.600z')); solid(x, 'M22 13h20v12H22z', '#ffe88a', '#f0a020', 5); solid(x, 'M32 3l12 10H20z', '#e07a52', '#8e3420', 5); }),
  mill: both(mark('M22 59l4-33h12l4 33z', '#fff0d0', '#c09a68'), (x) => { solid(x, 'M30 27L10 11l5-6 17 19L49 5l6 6-20 16 20 15-6 6-17-18-17 18-5-6z', '#e8a06a', '#8e4a22', 5, 'nonzero'); }),
  barrow: both(mark('M2 57c4-22 16-37 30-37s26 15 30 37z', '#a8cc78', '#4c7a34'), (x) => { solid(x, 'M22 57V39h20v18z', '#e8dcc8', '#8c7a64', 4); x.fillStyle = '#170e0a'; x.fillRect(27, 44, 10, 13); }),
  stones: mark('M4 57l3-34 9-5 4 39zM24 57l2-48 12-4 4 52zM46 57l2-31 8-4 5 35z', '#e4e4e0', '#84867e'),
  tree: both((x) => solid(x, 'M27 38h10l3 22H24z', '#b07a48', '#5a3418'), mark('M32 3c9 0 14 6 14 12 8 1 12 7 11 14-1 8-8 12-15 11-3 4-17 4-20 0C15 41 8 37 7 29 6 22 10 16 18 15 18 9 23 3 32 3z', '#9cd070', '#3a7a30')),
  chapel: mark('M29 3h6v6h6v6h-6v7l19 14v23H39V46a7 7 0 0 0-14 0v13H10V36l19-14v-7h-6V9h6z', '#fff0d8', '#a89068'),
  reek: mark('M14 58c-6-8 6-14 0-22-5-7-2-13 5-18-3 8 8 12 5 21-2 7-6 11-1 19zM31 58c-7-10 7-18 0-28-6-9-2-18 7-25-3 11 9 17 6 29-2 9-7 14-2 24zM49 58c-5-7 5-12 0-19-4-6-1-11 5-15-2 7 7 10 4 18-2 6-5 9-1 16z', '#ffffff', '#a8b4b8'),
  mine: mark('M8 21C20 7 44 7 56 21l-5 6C46 22 41 19 36 18v41h-8V18c-5 1-10 4-15 9z', '#e0d4c4', '#6e6258'),
  arches: mark('M2 12h60v12h-4v35h-9V38a7 7 0 0 0-12 0v21H27V38a7 7 0 0 0-12 0v21H6V24H2z', '#f0e0c0', '#a08058'),
  rock: both(mark('M8 46L18 20l9 6L36 7l12 17 9 22z', '#d8d8d4', '#74787a'), (x) => solid(x, 'M2 47c5-4 10-4 15 0s10 4 15 0 10-4 15 0 10 4 15 0v11H2z', '#9ce0f4', '#2f84b0', 5)),
  sheaf: mark('M32 4c5 6 5 12 1 18 4-7 10-9 16-7-1 7-6 11-12 12 6-2 12 0 15 5-5 5-11 5-16 2l4 25H24l4-25c-5 3-11 3-16-2 3-5 9-7 15-5-6-1-11-5-12-12 6-2 12 0 16 7-4-6-4-12 1-18z', '#ffe490', '#c08420'),
  wreck: both(mark('M3 38h11l4 6h28l8-13 7 2c-1 12-7 20-15 25H15C8 53 4 47 3 38z', '#c89058', '#5e3416'), (x) => { solid(x, 'M22 42L30 6l5 1-7 36z', '#c89058', '#6a3e1c', 5); solid(x, 'M33 11c9 3 14 10 13 19-6-3-11-3-17 0z', '#fff0d0', '#b8a07a', 5); }),
  boat: both(mark('M4 42h56c-2 9-7 15-13 16H17C11 57 6 51 4 42z', '#d89a5c', '#6e3e1a'), (x) => { solid(x, 'M30 5h4v36h-4z', '#c89058', '#6a3e1c', 4); solid(x, 'M35 8c11 6 17 16 18 29H35zM28 14c-7 6-12 14-13 23h13z', '#ffffff', '#c8b894', 5); }),
  camp: both(mark('M4 57L30 13h4l26 44z', '#ffe8c0', '#b88448'), (x) => { x.fillStyle = '#3a200e'; x.fill(new Path2D('M23 57l9-25 9 25z')); }),
  arena: both(mark('M3 27c0-9 13-15 29-15s29 6 29 15v14c0 9-13 16-29 16S3 50 3 41z', '#f0dcb4', '#a07a48'), (x) => { x.fillStyle = '#5a3416'; x.fill(new Path2D('M10 27c0-5 10-9 22-9s22 4 22 9-10 9-22 9-22-4-22-9z')); x.fillStyle = '#ffd890'; x.fill(new Path2D('M16 28c0-3 7-5 16-5s16 2 16 5-7 5-16 5-16-2-16-5z')); }),
  steps: mark('M4 58V46h13V34h13V22h13V10h17v48z', '#f4e0b8', '#a07c4a'),
  inn: both(mark('M10 5h6v5h40v5H16v44h-6z', '#c08a54', '#5a3418'), (x) => { solid(x, 'M21 19h34v30H21z', '#ffd98a', '#c07a28', 5); x.save(); x.translate(17, 13); x.scale(0.66, 0.66); x.fillStyle = '#4a2408'; x.fill(new Path2D('M17 25h22v4h4.500c3.500 0 5.500 2 5.500 5.500V40c0 3.500-2 5.500-5.500 5.500H39V49H17z')); x.restore(); }),
  works: (x) => { solid(x, 'M42 6h10v26H42z', '#c0a48c', '#6e5442'); house(x, 0, 4, 0.92, ['#c8a060', '#7a5224']); },
  villa: mark('M32 5l28 17v7H4v-7zM9 32h8v20H9zM22 32h8v20h-8zM34 32h8v20h-8zM47 32h8v20h-8zM4 53h56v6H4z', '#fff4e0', '#b8987a', 'nonzero'),
  key: both(mark('M32 7l27 24h-7v27H12V31H5z', '#fff0d0', '#b88c58'), (x) => { x.fillStyle = '#6a3a14'; x.fill(new Path2D('M32 26a7 7 0 0 1 3 13.300V54h-6v-4h-4v-4h4v-6.700A7 7 0 0 1 32 26zM32 30.500a2.500 2.500 0 1 0 .01 0z'), 'evenodd'); }),
  star: mark('M32 3l6 21 23 8-23 8-6 21-6-21-23-8 23-8z', '#ffeaa8', '#c08420'),
  // ---- how well you did, for an event's end
  Gold: (x) => medal(x, '#fff0a0', '#c88410'), Silver: (x) => medal(x, '#ffffff', '#8494a4'), Bronze: (x) => medal(x, '#f8c090', '#8e4a20'),
  lost: (x) => { token(x, SHIELD, '#8a8480', '#3c3836', ['#c8c0b4', '#5c5450'], 0.8); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(new Path2D('M35 4l-7 17 9 9-8 11 4 18')); },
};
function medal(x: X, hi: string, lo: string): void {
  solid(x, 'M14 2h13l8 22-11 6zM50 2H37l-8 22 11 6z', '#e8604a', '#8e1e18', 5);
  about(x, 0.74, 0, () => { x.translate(0, 13); token(x, ROUND, hi, lo, ['#fffbe8', lo], 0.78); about(x, 0.56, 0, () => pic(x, 'M32 6l7.500 17 18.500 2-14 12.500 4 18.500L32 46.500 16 56l4-18.500L6 25l18.500-2z', '#fffdf0')); });
}
/** What's been cleared has a green tick at its corner. */
const tick = (x: X) => { x.save(); x.translate(38, 0); x.scale(0.42, 0.42); token(x, ROUND, '#7cd070', '#2c7a30', ['#f0ffe0', '#2c6a28'], 0.84); x.strokeStyle = '#fffdf0'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D('M19 33l10 10 17-21')); x.restore(); };

const kept = new Map<string, HTMLCanvasElement>();
/** One of the pictures as a canvas of its own, `size` pixels across. */
export function mapSprite(id: string, size: number, cleared = false): HTMLCanvasElement {
  const px = Math.max(8, Math.round(size)), key = `${id}|${px}|${cleared ? 1 : 0}`;
  let cv = kept.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = px;
  const x = cv.getContext('2d')!;
  // (a little room round the edge for the ink, and a shadow under it all)
  const k = px / 72;
  x.setTransform(k, 0, 0, k, 4 * k, 4 * k);
  (ART[id] ?? ART.star)(x);
  if (cleared) tick(x);
  if (px >= 16) {
    const s = document.createElement('canvas'); s.width = s.height = px;
    const y = s.getContext('2d')!; y.shadowColor = 'rgba(20, 10, 4, 0.55)'; y.shadowBlur = px * 0.05; y.shadowOffsetY = px * 0.045; y.drawImage(cv, 0, 0); cv = s;
  }
  if (kept.size > 600) kept.clear(); // (a map wheeled through every size there is)
  kept.set(key, cv);
  return cv;
}
/** Draw one with its middle at (x, y). */
export function mapIcon(c: X, id: string, x: number, y: number, size: number, cleared = false): void {
  const s = mapSprite(id, size, cleared);
  c.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2));
}
const urls = new Map<string, string>();
/** The same picture for the page itself (a filter, an event's panel). */
export function mapIconUrl(id: string, size = 64): string {
  const k = id + size; let u = urls.get(k);
  if (!u) { u = mapSprite(id, size).toDataURL(); urls.set(k, u); }
  return u;
}

const CITIES = new Set(['aldermere', 'callis', 'awschitz', 'gullmouth', 'harrowgate', 'verrum', 'ambry', 'better']);
const VILLAGES = new Set(['hollin', 'cotters', 'waystation', 'woodcamp', 'fellside', 'conch', 'coldhearth', 'liftwick', 'perch', 'long-row', 'kleft', 'saltholm', 'murra']);
export const townIcon = (id: string): string => (CITIES.has(id) ? 'city' : VILLAGES.has(id) ? 'village' : 'town');

/** By what the place is for, then by what it's called. */
const KIND: Record<string, string> = {
  group: 'group', wh: 'group', dungeon: 'dungeon', delve: 'delve', vista: 'vista', dive: 'dive', outlaw: 'outlaw', fort: 'fort', war: 'fort', st: 'stable', bz: 'works',
  lg: 'key', inn: 'inn', jp: 'steps', ink: 'boat', lid: 'barrow', ring: 'stones', arena: 'arena',
};
const NAMED: [RegExp, string][] = [
  [/arena/i, 'arena'], [/villa/i, 'villa'], [/wreck|margery|long quiet/i, 'wreck'], [/light\b|lamp shelf|lantern/i, 'light'], [/mill\b/i, 'mill'], [/barrow/i, 'barrow'], [/reek|vent|steam|bellows|bellmouth/i, 'reek'],
  [/jetty|staithe|harbour|careen|landing|\bquay/i, 'boat'], [/kirk|cross|chapel|temple|priory|abbey/i, 'chapel'], [/oak|ash|tree|stumps|bramble|fern|mangrove|clearing|wood/i, 'tree'], [/tower|watch|old stack|chair/i, 'tower'],
  [/castle|fort|keep/i, 'fort'], [/arches|aqueduct|bridges/i, 'arches'], [/rock|holm|isle|mewstones|key\b|stacks|bar\b/i, 'rock'], [/post stand|charter post/i, 'post'], [/camp|clamp/i, 'camp'],
  [/field|fold|croft|down\b|downs|threshers/i, 'sheaf'], [/wash-house|works|ropewalk|cellar|gaol|tolbooth/i, 'works'], [/cottage|lots|row\b|lane|close|garth|end\b|rise|terrace|gardens|view|cabins|henwife/i, 'key'], [/pit|bottom|slabs|quarry|adit/i, 'mine'], [/stones|court/i, 'stones'],
];
const which = new Map<string, string>();
export function placeIcon(p: { id: string; name: string; what?: string }): string {
  let k = which.get(p.id);
  if (!k) { k = KIND[p.what ?? ''] ?? NAMED.find(([re]) => re.test(p.name))?.[1] ?? 'star'; which.set(p.id, k); }
  return k;
}
/** Everything there is a picture of (for the check in the lab). */
export const MAP_ICONS = Object.keys(ART);

/** Off the edge of the small map: a dart on the rim, pointing the way, in the colour of what's out there. */
export function rimDart(c: X, ux: number, uy: number, at: number, hi: string, lo: string, s = 1): void {
  c.save(); c.translate(ux * at, uy * at); c.rotate(Math.atan2(uy, ux) + Math.PI / 2); c.scale(s, s);
  const p = new Path2D('M0-13L10 7 0 2-10 7z');
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5; c.stroke(p); c.fillStyle = lo; c.fill(p);
  c.fillStyle = hi; c.fill(new Path2D('M0-13V2L-10 7z')); c.restore();
}
/** You, on either map: a two-sided dart, light on one side as if folded. */
export function youDart(c: X, s = 1): void {
  c.save(); c.scale(s, s); c.lineJoin = 'round';
  const p = new Path2D('M0-17L12 12 0 5-12 12z');
  c.strokeStyle = INK; c.lineWidth = 6; c.stroke(p); c.fillStyle = '#e8b878'; c.fill(p); c.fillStyle = '#fffaf0'; c.fill(new Path2D('M0-17V5L-12 12z')); c.restore();
}
/** A person or a creature: a bead, rimmed, lit from above. */
export function bead(c: X, x: number, y: number, r: number, hi: string, lo: string): void {
  c.beginPath(); c.arc(x, y, r + 1.6, 0, 7); c.fillStyle = INK; c.fill();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = lo; c.fill();
  c.beginPath(); c.arc(x - r * 0.15, y - r * 0.22, r * 0.68, 0, 7); c.fillStyle = hi; c.fill();
}
