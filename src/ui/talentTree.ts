// The talents drawn as trees (owner 2026-12-31: "talents and skills need a overhaul"): each way of playing is a tree
// growing up out of the ground, its first talents on the lowest boughs and its capstone in the crown. A bough comes into
// leaf as its talent's learned, and the sap climbs the trunk as the tiers open. Blocks of three pixels, as everything
// else in the realm is blocks. The buttons are laid over it at the places this file gives (Hud.renderTalents).

/** Where each talent sits, as shares of the picture: x, y. Tier 0 is the lowest bough; the capstone is the crown. */
export const TREE_Y = [0.885, 0.73, 0.575, 0.42, 0.265, 0.09];
export function talentSpot(tier: number, slot: number, of: number): [number, number] {
  const y = TREE_Y[tier];
  if (of === 1) return [0.5, y];
  // (the boughs spread wide in the middle and draw in towards the crown)
  const spread = [0.27, 0.32, 0.335, 0.3, 0.235][tier] ?? 0.27;
  return [slot === 0 ? 0.5 - spread : 0.5 + spread, y - (slot === 0 ? 0 : 0.014)];
}

export interface Bough { tier: number; slot: number; of: number; /** 0 to 1: how much of it is learned. */ k: number }

function rnd(seed: number): () => number { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function mix(a: string, b: string, k: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Paint a tree. open: how many tiers are open (1 to 6). */
export function paintTree(cv: HTMLCanvasElement, w: number, h: number, color: string, seed: number, open: number, boughs: Bough[]): void {
  const S = 3, W = Math.max(20, Math.round(w / S)), H = Math.max(20, Math.round(h / S));
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d')!, R = rnd(seed * 7919 + 13);
  x.clearRect(0, 0, W, H);
  const px = (X: number, Y: number, c: string, s = 1) => { x.fillStyle = c; x.fillRect(Math.round(X), Math.round(Y), s, s); };
  const bark = ['#2a1b10', '#3d2917', '#543a21', '#6d4e2e'], sap = mix(color, '#fff0c0', 0.35);
  // A soft light behind it, as far up as it's grown
  const top = TREE_Y[Math.max(0, open - 1)] * H, glow = x.createRadialGradient(W / 2, top + H * 0.1, 0, W / 2, top + H * 0.1, W * 0.62);
  glow.addColorStop(0, color + '30'); glow.addColorStop(1, color + '00');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  const cx = W / 2, sway = (t: number) => Math.sin(t * 5 + seed) * W * 0.012;
  // The trunk: wide at the foot, drawn in at the crown, its roots in the ground
  const foot = H * 0.975, crown = TREE_Y[5] * H, half = (t: number) => (1 - t) * W * 0.034 + 1.4 + Math.max(0, 0.1 - t) * W * 0.36;
  const limb = (x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, lit: number, bend = 0) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3);
    for (let i = 0; i <= n; i++) {
      const t = i / n, X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * bend, r = r0 + (r1 - r0) * t;
      for (let d = -r; d <= r; d += 1) { const v = d / Math.max(1, r); px(X + d * 0.35, Y + d, v < -0.45 ? bark[3] : v < 0.2 ? bark[2] : v < 0.7 ? bark[1] : bark[0]); }
      if (lit > 0 && t <= lit) px(X, Y, sap);
    }
  };
  for (const [dx, dy] of [[-0.24, 0.02], [0.22, 0.022], [-0.12, 0.024], [0.13, 0.02]]) limb(cx, H * 0.93, cx + dx * W, foot + dy * H * 0.4, 3, 0.8, 0, 2);
  for (let Y = Math.round(foot); Y >= crown; Y--) {
    const t = (foot - Y) / (foot - crown), r = half(t), c = cx + sway(t);
    for (let d = -r; d <= r; d++) { const v = d / r + (R() - 0.5) * 0.35; px(c + d, Y, v < -0.5 ? bark[3] : v < 0.15 ? bark[2] : v < 0.65 ? bark[1] : bark[0]); }
  }
  // The boughs, each out of the trunk a little below where its talent hangs
  for (const b of boughs) {
    if (b.of === 1) continue;
    const [sx, sy] = talentSpot(b.tier, b.slot, b.of), Y = (sy + 0.075) * H, t = (foot - Y) / (foot - crown);
    limb(cx + sway(t), Y, sx * W, sy * H, 2.6 - b.tier * 0.25, 1.1, b.k > 0 ? 1 : 0, 3);
    // (a twig off it, so a bare bough still reads as one)
    const mx = cx + (sx * W - cx) * 0.55, my = Y + (sy * H - Y) * 0.55;
    limb(mx, my, mx + (sx < 0.5 ? -1 : 1) * W * 0.05, my - H * 0.05, 1, 0.4, 0);
  }
  // Sap up the trunk, as far as the tiers are open
  const reach = open >= 6 ? crown : (TREE_Y[Math.max(0, open - 1)] + 0.03) * H;
  for (let Y = Math.round(foot - 4); Y >= reach; Y--) { const t = (foot - Y) / (foot - crown); px(cx + sway(t) + Math.sin(Y * 0.35) * 0.8, Y, mix(color, '#fff8d8', 0.2 + 0.4 * R())); }
  // Leaves: round each talent that's been learned, thicker with every rank
  const leaf = [mix(color, '#16240e', 0.62), mix(color, '#2c4418', 0.4), mix(color, '#5a8a3a', 0.25), mix(color, '#f4ffd0', 0.35)];
  for (const b of boughs) {
    if (b.k <= 0) continue;
    const [sx, sy] = talentSpot(b.tier, b.slot, b.of), n = Math.round((b.of === 1 ? 260 : 190) * b.k), rx = W * (b.of === 1 ? 0.13 : 0.105), ry = Math.min(H * 0.062, rx * 0.9);
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, r = 0.5 + Math.sqrt(R()) * 0.62, X = sx * W + Math.cos(a) * rx * r, Y = sy * H + Math.sin(a) * ry * r - 1;
      px(X, Y, leaf[Math.min(3, Math.floor((1 - (Math.sin(a) * 0.5 + 0.5)) * 2.4 + R() * 1.6))], R() < 0.45 ? 2 : 1);
    }
  }
  // The ground it stands in
  for (let X = 0; X < W; X++) {
    const e = Math.abs(X - cx) / (W * 0.46); if (e > 1) continue;
    const g = foot + 1 + e * e * H * 0.016 - R() * 1.6;
    for (let Y = Math.round(g); Y < H; Y++) px(X, Y, Y < g + 1.5 ? (R() < 0.4 ? '#5c7a34' : '#48642a') : R() < 0.3 ? '#3a2716' : '#2c1d10');
    if (R() < 0.12) { px(X, g - 1, '#6d8c3e'); if (R() < 0.4) px(X, g - 2, '#7a9a46'); }
  }
}
