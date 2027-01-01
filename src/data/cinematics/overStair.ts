import * as THREE from 'three';
import type { Cine, CineProp, Stage, V3 } from '../../game/Cinema';
import { flyingMother } from '../../game/flyingMother';
import { chapelTower, dustBank, marketRoof, rollSmoke, smokeColumn, takeOff, townFire } from '../../world/filmSets';
import { STAIR, STAIR_LANDING } from '../../world/serra';

// SHE COMES OVER (Act VII, storyStair, content/actSeven.ts). The gulls have gone down on the water. Nobody fights her: nobody's asked
// to. She goes over at the height of the weathercock, and everything she breaks, she breaks with the wind of her going by. That's
// what's frightening about her, and the film's for showing it: she never looks down.

const X = STAIR.x, LOW = STAIR_LANDING.y, HIGH = LOW + 8, TOWER: V3 = [X + 14.5, HIGH, 4914.3], MARKET: V3 = [X + 18, LOW + 4, 4860.5];
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;

/** Where she is in each shot: from, to, where her wings are as it opens, how hard they're beating, and where she's looking. */
const WAY: Record<number, { a: V3; b: V3; ph: number; beat: number; look?: number; jaw?: number }> = {
  0: { a: [X + 30, 22, 5330], b: [X + 14, 66, 5130], ph: 0.4, beat: 1 },
  2: { a: [X + 9, 62, 5010], b: [X + 5, 54, 4884], ph: 1.2, beat: 1 },
  3: { a: [X, 54, 4946], b: [X, 53, 4908], ph: 4.2, beat: 0.5, look: 0.12, jaw: 0.12 },
  4: { a: [X + 1, 55, 4962], b: [X + 1, 51, 4822], ph: 2.4, beat: 1 },
  7: { a: [X + 2, 49, 4856], b: [X - 34, 60, 4640], ph: 1.4, beat: 1 },
};
const mother: CineProp = {
  id: 'mother',
  make: () => {
    const m = flyingMother(), sh = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.3, depthWrite: false })), o = new THREE.Group();
    sh.rotation.x = -Math.PI / 2; sh.scale.set(31, 20, 1); o.add(m.root, sh); o.userData = { m, sh };
    return { o, gone: () => { m.dispose(); sh.geometry.dispose(); (sh.material as THREE.Material).dispose(); } };
  },
  drive: (o, _t, shot, k, dt) => {
    const w = WAY[shot], u = o.userData as { m: ReturnType<typeof flyingMother>; sh: THREE.Mesh; ph?: number; on?: number };
    o.visible = !!w; if (!w) return;
    if (u.on !== shot) { u.on = shot; u.ph = w.ph; }
    u.ph! += dt * 2.3;
    const R = u.m.root; R.position.set(lerp(w.a[0], w.b[0], k), lerp(w.a[1], w.b[1], k) - Math.sin(u.ph!) * w.beat * 0.8, lerp(w.a[2], w.b[2], k));
    R.rotation.set(-Math.atan2(w.b[1] - w.a[1], Math.hypot(w.b[0] - w.a[0], w.b[2] - w.a[2])) * 0.7, Math.atan2(w.b[0] - w.a[0], w.b[2] - w.a[2]), 0);
    u.m.pose(u.ph!, w.beat, w.look ?? 0, w.jaw ?? 0);
    u.sh.position.set(R.position.x, (R.position.z > 4891 ? HIGH : LOW) + 0.07, R.position.z);
  },
};

/** The roof of the fish market: it rattles, it lifts, all in one piece, and it comes down across the strand. */
const roof: CineProp = {
  id: 'roof', at: MARKET,
  make: (c) => { const o = marketRoof(c.M), back = takeOff('stairMarket'); return { o, gone: back }; },
  drive: (o, _t, shot, k) => {
    if (shot < 5) return;
    const t = shot > 5 ? 9 : k * 5.6, up = clamp((t - 0.9) / 1.5, 0, 1), down = clamp((t - 2.4) / 1.25, 0, 1), rise = Math.sin(up * Math.PI / 2), fall = down * down;
    const rattle = t < 1 ? Math.sin(t * 46) * 0.06 * t : 0;
    o.position.set(MARKET[0] - rise * 2.4 - fall * 2.4, MARKET[1] + rattle + rise * 6.4 - fall * 9.6, MARKET[2] - rise * 2 - fall * 5.5);
    o.rotation.set(rise * 0.34 - fall * 0.62, rise * 0.12 + fall * 0.24, -rise * 0.16 + fall * 0.34);
  },
};

/** The chapel's tower: it leans, and thinks about it, and goes. */
const tower: CineProp = {
  id: 'tower', at: TOWER,
  make: () => { const t = chapelTower(); t.o.userData = { t }; return { o: t.o }; },
  drive: (o, t, shot, k) => {
    const { top, cock, bell } = (o.userData as { t: ReturnType<typeof chapelTower> }).t;
    cock.rotation.y = shot < 1 ? Math.sin(t * 0.7) * 0.3 : t * (shot === 1 ? 5 : 13);
    const s = shot < 6 ? 0 : shot > 6 ? 9 : k * 7, go = clamp((s - 2.1) / 3.6, 0, 1), lean = (s > 0.4 ? 0.035 * Math.min(1, (s - 0.4) / 1.2) : 0) + go * go * go * 1.5;
    top.rotation.x = -lean; top.visible = shot <= 6; bell.rotation.x = shot === 2 || shot === 6 ? Math.sin(t * 5) * 0.7 : 0;
  },
};

/** What's caught: where, how big, and when (shot, and seconds in). */
const FIRES: [number, number, number, number, number, number?][] = [[X + 17.5, 4860.5, 6, 8, 2.1], [X - 4.2, 4856.5, 2.6, 8, 1.7], [X + 3.6, 4861.5, 2.2, 8, 2.9], [X - 10.5, 4862, 5, 8, 3.5, LOW + 10], [X + 8, 4849.5, 3, 8, 3.9], [X - 28, 4852.6, 3.4, 9, 0.2], [X - 47.5, 4853, 4, 9, 0.2], [X + 14, 4903, 6, 10, 0], [X - 12, 4903, 5, 10, 0, HIGH + 7], [X + 26, 4864, 5, 10, 0, LOW + 7]];
const fires: CineProp = {
  id: 'fires', in: [8, 99],
  make: (c) => {
    const o = new THREE.Group(), all = FIRES.map(([x, z, w, , , y]) => { const f = townFire(c.M, w); f.o.position.set(x, y ?? (z > 4891 ? HIGH : LOW), z); f.o.scale.setScalar(0.01); if (y) f.o.children[0].visible = false; o.add(f.o); return f; });
    // (and, from out on the water, the smoke of the whole of it)
    const smoke = ([[X + 17, LOW + 3, 4860, 5], [X - 11, LOW + 9, 4861, 4.4], [X - 40, LOW + 3, 4854, 3.6], [X + 14, HIGH + 2, 4905, 4.6], [X - 12, HIGH + 6, 4903, 4]] as const).map(([x, y, z, n], i) => { const q = smokeColumn(n, i * 2.1); q.o.position.set(x, y, z); o.add(q.o); return q; });
    o.userData = { all, smoke }; return { o, tick: (dt) => { for (const f of all) rollSmoke(f.smoke, dt); for (const q of smoke) q.tick(dt); } };
  },
  drive: (o, _t, shot, k) => { const T = [5.2, 4.6, 9][shot - 8] ?? 9; for (const q of (o.userData as { smoke: { o: THREE.Object3D }[] }).smoke) q.o.visible = shot > 9; (o.userData as { all: { o: THREE.Object3D }[] }).all.forEach((f, i) => { const [, , , s, at] = FIRES[i]; f.o.scale.setScalar(shot > s ? 1 : shot === s ? clamp((k * T - at) / 0.9, 0.01, 1) : 0.01); }); },
};

/** Hers: smaller, lower and faster, with fire at the mouth. They come over the edge of the town and down on the strand. */
const BROOD: { a: V3; b: V3; w: number }[] = [
  { a: [X + 20, 48, 4906], b: [X + 16, 27, 4846], w: 0.3 }, { a: [X - 12, 50, 4912], b: [X - 18, 28, 4842], w: 0.9 }, { a: [X + 3, 46, 4916], b: [X + 4, 26, 4838], w: 1.4 },
  { a: [X - 24, 52, 4918], b: [X - 30, 29, 4844], w: 1.9 }, { a: [X + 12, 56, 4930], b: [X + 26, 34, 4836], w: 2.1 }, { a: [X - 3, 58, 4936], b: [X - 8, 36, 4830], w: 2.5 },
];
const brood: CineProp = {
  id: 'brood', in: [8, 99],
  make: () => { const o = new THREE.Group(), all = BROOD.map(() => { const m = flyingMother(); m.root.scale.setScalar(0.19); o.add(m.root); return m; }); o.userData = { all }; return { o, gone: () => { for (const m of all) m.dispose(); } }; },
  drive: (o, t, shot, k) => {
    (o.userData as { all: ReturnType<typeof flyingMother>[] }).all.forEach((m, i) => {
      const b = BROOD[i], R = m.root;
      if (shot === 8) { const q = clamp((k * 5.2 - b.w * 0.5) / 3.4, 0, 1.25); R.position.set(lerp(b.a[0], b.b[0], q), lerp(b.a[1], b.b[1], Math.sin(Math.min(1, q) * 1.57)), lerp(b.a[2], b.b[2], q)); R.rotation.set(0.25 * (1 - q), Math.atan2(b.b[0] - b.a[0], b.b[2] - b.a[2]), Math.sin(t * 2 + i) * 0.2); }
      else { const a = t * (0.5 + i * 0.03) + i * 1.05, r = 20 + i * 5; R.position.set(X + Math.cos(a) * r * 1.5, 40 + i * 2.6 + Math.sin(t + i) * 2, 4868 + Math.sin(a) * r); R.rotation.set(0, Math.atan2(-Math.sin(a) * 1.5, Math.cos(a)), 0.35); }
      m.pose(t * 7 + i * 1.3, 0.9, 0, shot === 8 ? 0.8 : 0.1);
    });
  },
};


const banks: CineProp = {
  id: 'dust', in: [5, 8],
  make: () => { const o = new THREE.Group(), a = dustBank(new THREE.Vector3(X + 3, LOW + 0.8, 4849.5), new THREE.Vector3(X + 20, LOW + 0.8, 4852), 26, 3.4, '#cfc4b0', true), b = dustBank(new THREE.Vector3(X + 14, HIGH + 1, 4912), new THREE.Vector3(X + 13, HIGH + 1, 4893), 34, 4.6, '#e0d8c8'); o.add(a.o, b.o); o.userData = { a, b }; return { o }; },
  drive: (o, _t, shot, k) => { const u = o.userData as Record<'a' | 'b', ReturnType<typeof dustBank>>; u.a.at(shot === 5 ? k * 5.6 - 3.55 : shot === 6 ? 2 + k * 7 : 0); u.b.at(shot === 6 ? k * 7 - 5.15 : 0); },
};

const gust = (...at: [number, number, number, number][]): [number, (c: Stage) => void][] => at.map(([t, x, z, n]) => [t, (c) => c.fx.dust(new THREE.Vector3(x, c.ground(x, z, HIGH + 6) + 0.4, z), n)]);

export const OVER_STAIR: Cine = {
  id: 'overStair', title: 'She Comes Over', kicker: 'Stair, on the Shingle Coast', quest: 'storyStair',
  at: [X, LOW, 4880], hour: 11.6, rain: 0, theme: 'ruins', bed: 'shingle', crowd: 0.3, noBirds: true,
  who: { kit: 'a7_kit_top' }, names: { kit: 'Kit' },
  props: [mother, roof, tower, fires, brood, banks],
  shots: [
    {
      // The down behind the town. Nothing on it. And then there is
      s: 7.5, from: [X + 5, HIGH + 1.2, 4952], look: [X + 9, HIGH + 7, 5010], to: [X + 4, HIGH + 2.2, 4948], toLook: [X + 10, HIGH + 15, 5010], fov: 46, by: 'black', move: 'even',
      kicker: 'Stair', caption: 'All the gulls had gone down on the water.', sound: [[2.6, 'thunder', 0.3], [5.2, 'thunder', 0.5]],
    },
    {
      s: 4, from: [X + 4.3, LOW + 1.35, 4872.6], look: [X + 1.5, LOW + 1.3, 4868.9], to: [X + 4.0, LOW + 1.35, 4872.2], fov: 36, key: [X + 4.6, LOW + 3, 4871.6, 4, '#fff0d8'],
      cast: { kit: { at: [X + 2.1, 4869.3], face: [X + 14, 4914], anim: 'idle' }, a7_moll: { at: [X + 0.6, 4868.7], face: 'kit', anim: 'idle' } },
      say: ['kit', 'Gran. Why’s the weathercock going round?'], sayAt: 0.6,
    },
    {
      // The weathercock, and what's behind it
      s: 5.4, from: [X + 9.2, HIGH + 18.6, 4905.5], look: [X + 13.6, HIGH + 20.6, 4914.3], to: [X + 9.6, HIGH + 17.8, 4905], toLook: [X + 11.2, HIGH + 23, 4914.3], fov: 50, move: 'even',
      cast: { kit: { off: true }, a7_moll: { off: true } }, sound: [[0.2, 'bell', 0.25], [1.4, 'bell', 0.3], [2.4, 'thunder', 0.8], [3.6, 'growl', 0.9]], cue: [[3.1, (c) => c.shake(0.5)], [4.2, (c) => c.shake(1)]],
    },
    {
      // Her eye. It isn't on you
      s: 3.6, from: [X - 9.5, 56.2, 4926.5], look: [X - 1, 54.6, 4929.6], to: [X - 9.5, 55.2, 4888.5], toLook: [X - 1, 53.6, 4891.6], fov: 40, move: 'even', sound: [[0.1, 'growl', 0.6]],
    },
    {
      // From the foot of the stair, and the wind of her coming down it
      s: 5.2, from: [X + 0.6, LOW + 1.1, 4861.5], look: [X + 0.6, LOW + 7.5, 4880], to: [X + 0.3, LOW + 0.9, 4860.4], toLook: [X + 0.6, LOW + 11.5, 4876], fov: 66, move: 'even',
      cast: { a7_sennet: { at: [X - 1.8, 4869.6], to: [X - 3.4, 4864], face: [X, 4900] }, a7_gerrit: { at: [X + 1.9, 4870.4], to: [X + 3.0, 4865], face: [X, 4900] }, a7_griet: { at: [X + 0.2, 4873], to: [X - 0.8, 4863] }, a7_jos: { at: [X + 1, 4876.4], to: [X + 1.3, 4866.6] } },
      sound: [[0.6, 'shout', 0.5], [1.7, 'thunder', 1], [2.3, 'growl', 1]],
      cue: [[1.6, (c) => c.shake(1)], [2.6, (c) => c.shake(1)], ...gust([1.9, X - 1, 4889, 16], [2.1, X + 1, 4885, 16], [2.3, X, 4881, 18], [2.5, X - 1, 4877, 20], [2.7, X + 1, 4873, 22], [2.9, X - 1, 4869, 22], [3.1, X + 1, 4866, 22])],
    },
    {
      s: 5.6, from: [X + 0.4, LOW + 1.5, 4848.6], look: [X + 15, LOW + 4.5, 4858], to: [X - 1.4, LOW + 1.7, 4848.4], toLook: [X + 12, LOW + 3.4, 4855], fov: 54, move: 'even',
      cast: { a7_sennet: { off: true }, a7_gerrit: { off: true }, a7_griet: { off: true }, a7_jos: { at: [X + 9.5, 4854.5], to: [X + 1.2, 4850.8] } },
      sound: [[0.1, 'treeFall', 0.5], [0.9, 'treeFall', 0.9], [3.5, 'treeFall', 1], [3.6, 'thunder', 0.8]],
      cue: [[0.5, (c) => c.shake(0.4)], ...gust([0.6, X + 11, 4856, 14], [0.9, X + 18, 4856, 14], [1.1, X + 24, 4857, 14]), [3.6, (c) => { c.shake(1); for (let i = 0; i < 9; i++) { const p = new THREE.Vector3(X + 7 + i * 1.8, LOW + 0.6, 4851 + (i % 3) * 1.6); c.fx.dust(p, 14); c.fx.debris(p.clone().setY(LOW + 1.4), ['#4e5560', '#454b55', '#5a4630'], 9, 6); } }]],
    },
    {
      // And at the top of the town
      s: 7, from: [X - 1.4, HIGH + 1.6, 4909.4], look: [X + 12.5, HIGH + 10.5, 4912.6], to: [X - 2.6, HIGH + 1.5, 4909.2], toLook: [X + 11.5, HIGH + 5.5, 4907.5], fov: 62, move: 'even', cast: { a7_jos: { off: true } },
      sound: [[0.3, 'bell', 0.5], [1.5, 'bell', 0.5], [2.6, 'treeFall', 0.6], [3.5, 'bell', 0.7], [4.4, 'bell', 0.8], [5.2, 'thunder', 1], [5.3, 'treeFall', 1]],
      cue: [[2.4, (c) => c.shake(0.3)], ...gust([0.8, X + 13, 4911, 8], [2.4, X + 14, 4911.5, 12]), [5.25, (c) => { c.shake(1); for (let i = 0; i < 14; i++) { const p = new THREE.Vector3(X + 12 + (i % 3) * 2.6, HIGH + 0.8, 4910 - i * 0.95); c.fx.dust(p, 18); c.fx.debris(p.clone().setY(HIGH + 1.6), ['#e6dfd0', '#f3ecdd', '#b8b0a2', '#4e5560'], 10, 7); } }]],
    },
    {
      // From the quay. She's got somewhere to be
      s: 6.2, from: [X + 0.6, LOW + 1.4, 4838.5], look: [X - 1, LOW + 12, 4812], to: [X + 0.8, LOW + 1.5, 4839.2], toLook: [X - 6, LOW + 9, 4800], fov: 56, move: 'even', key: [X + 2, LOW + 3, 4838, 2, '#fff0d8'],
      cast: { a7_griet: { at: [X - 1.3, 4833.2], face: [X - 8, 4780], anim: 'idle' }, kit: { at: [X - 0.3, 4833.8], face: [X - 8, 4780], anim: 'idle' }, ruys_stair: { at: [X + 2.5, 4831.6], face: [X - 8, 4780], anim: 'idle' } },
      say: ['a7_griet', 'She never even looked at us.'], sayAt: 3, sound: [[0.2, 'growl', 0.8], [1, 'thunder', 0.6]], cue: [[0.2, (c) => c.shake(0.8)]],
    },
    {
      // Hers
      s: 5.2, from: [X + 1.5, LOW + 1.4, 4842.5], look: [X + 1, LOW + 11, 4880], to: [X + 1.1, LOW + 1.5, 4840.8], toLook: [X + 1, LOW + 5, 4870], fov: 58, move: 'even',
      cast: { a7_griet: { off: true }, kit: { off: true }, ruys_stair: { off: true }, a7_jos: { at: [X - 3, 4852], to: [X - 1, 4844] }, a7_moll: { at: [X + 5, 4853], to: [X + 2.8, 4845.5] } },
      sound: [[0.3, 'growl', 0.5], [1.2, 'shout', 0.6], [2.1, 'fwBoom', 0.5], [2.7, 'fwBoom', 0.5], [3.2, 'fwBoom', 0.6], [3.7, 'fwBoom', 0.4]],
      cue: FIRES.filter((f) => f[3] === 8).map(([x, z, , , at]) => [at, (c: Stage) => { c.shake(0.35); c.fx.burst(new THREE.Vector3(x, LOW + 1.2, z), '#ff9a40', 34); c.fx.debris(new THREE.Vector3(x, LOW + 1, z), ['#ff8a30', '#ffc860', '#3a2418'], 12, 6); }] as [number, (c: Stage) => void]),
    },
    {
      s: 4.6, from: [X + 3.9, LOW + 1.62, 4866.4], look: [X + 2, LOW + 1.5, 4869.6], to: [X + 3.6, LOW + 1.6, 4866.8], fov: 36, key: [X + 5, LOW + 2.6, 4866.6, 10],
      cast: { a7_jos: { off: true }, a7_moll: { off: true }, a7_gerrit: { at: [X + 2.1, 4869.4], face: [X + 6, 4862], anim: 'talk' }, a7_sennet: { at: [X + 0.7, 4870.6], face: [X + 6, 4862], anim: 'idle' } },
      say: ['a7_gerrit', 'Crows. Her crows! Off the strand, all of you. Up the stair!'], sayAt: 0.4, sound: [[1.6, 'fwBoom', 0.3], [3, 'fwBoom', 0.25]],
    },
    {
      // All of it, from out on the water
      s: 9, from: [X + 46, 28, 4812], look: [X + 1, LOW + 8, 4876], to: [X + 66, 42, 4784], toLook: [X - 4, LOW + 13, 4876], fov: 46, toFov: 52, move: 'even',
      cast: { a7_gerrit: { off: true }, a7_sennet: { off: true } },
      kicker: 'Stair', caption: 'The Old Mother went over at ten minutes to noon. She didn’t look down.',
    },
  ],
};
