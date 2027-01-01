import * as THREE from 'three';
import type { Cine, CineProp, V3 } from '../../game/Cinema';
import { glowTexture } from '../../game/SkyLight';
import { longQuietAir } from '../../world/longQuietAir';
import { LONG_QUIET, STAIR_FOLD } from '../../world/serra';
import { smokeTexture } from '../../world/filmSets';

// THE LIGHT GOING SOUTH (Act VII, storyLight, content/actSeven.ts). The night after the dragon, at the fold above the town she flew
// over. Everybody who got out is round one fire, and looks up, and thinks the same thing. It isn't her. It's the other thing that
// happens that winter, and nobody on that hill has a word for it, so nobody in the film uses one.

/** Out past the trees, where they ran to see it. */
const OUT: [number, number] = [786, 5053], OG = 33;
const F = STAIR_FOLD, G = 32, Q = LONG_QUIET, lerp = THREE.MathUtils.lerp;
const easeOut = (k: number) => 1 - (1 - k) * (1 - k);

/** One star too many: where it is in the shots where it's only a light. */
const STAR: Record<number, { a: V3; b: V3; s0: number; s1: number }> = { 2: { a: [510, 262, 4790], b: [650, 180, 4912], s0: 5, s1: 19 }, 3: { a: [650, 180, 4912], b: [670, 170, 4930], s0: 20, s1: 24 } };
const star: CineProp = {
  id: 'star', in: [2, 3],
  make: () => {
    const o = new THREE.Group(), mat = (rim: string, op: number) => new THREE.SpriteMaterial({ map: glowTexture(rim), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op, fog: false });
    const all = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(mat(i ? 'rgba(150,230,240,0.35)' : 'rgba(150,230,240,0.55)', i ? 0.34 * (1 - i / 16) : 1)); o.add(s); return s; }), halo = new THREE.Sprite(mat('rgba(120,170,230,0.25)', 0.55)); o.add(halo);
    o.userData = { all, halo }; return { o };
  },
  drive: (o, t, shot, k) => {
    const w = STAR[shot]; o.visible = !!w; if (!w) return;
    const { all, halo } = o.userData as { all: THREE.Sprite[]; halo: THREE.Sprite }, size = lerp(w.s0, w.s1, k) * (1 + Math.sin(t * 1.7) * 0.04);
    const at = (q: number, s: THREE.Sprite) => s.position.set(lerp(w.a[0], w.b[0], q), lerp(w.a[1], w.b[1], q), lerp(w.a[2], w.b[2], q));
    all.forEach((s, i) => { at(k - i * 0.022, s); s.scale.setScalar(size * (1 - i / 24)); }); at(k, halo); halo.scale.setScalar(size * 4.5);
  },
};

/** And what it is. */
const ship: CineProp = {
  id: 'ship', in: [4, 7],
  make: () => { const s = longQuietAir(), o = new THREE.Group(); o.add(s.o); o.userData = { s }; return { o, gone: s.gone }; },
  drive: (o, t, shot, k) => {
    const s = (o.userData as { s: ReturnType<typeof longQuietAir> }).s; o.visible = shot < 7;
    if (shot === 4) { o.position.set(lerp(596, 930, k), 92 + Math.sin(t * 0.5) * 0.6, lerp(5024, 5014, k)); o.rotation.set(0.03, 0, 0.02); }
    else if (shot === 5) { o.position.set(lerp(905, 938, k), lerp(112, 106, k), 4990); o.rotation.set(Math.sin(t * 0.3) * 0.02, 0, 0.03); }
    else if (shot === 6) { const q = easeOut(Math.min(1, k * 1.18)); o.position.set(Q.x, lerp(118, 33, q), Q.z); o.rotation.set(0, 0, 0.1 * (1 - q)); }
    s.glow(shot === 6 ? 1.1 + Math.sin(t * 2) * 0.05 : 1);
  },
};

/** The mist off the sea that's lying on the down before she gets there. She goes down into it, and then it's lit from inside. (It's
 *  also what keeps anybody from seeing that, in the world they're all in, she's lying there already.) */
const mist: CineProp = {
  id: 'mist', in: [4, 6],
  make: () => {
    const o = new THREE.Group(), all: { s: THREE.Sprite; q: number; x: number; z: number; y: number; w: number }[] = [], dx = Q.x - OUT[0], dz = Q.z - OUT[1], l = Math.hypot(dx, dz), sx = -dz / l, sz = dx / l;
    for (let i = 0; i < 64; i++) {
      const row = i % 2, t = ((i >> 1) / 31 - 0.5) * 2, near = row ? 78 : 92, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture(), color: '#2b3354', transparent: true, opacity: 0.95, depthWrite: false, fog: false, rotation: i * 1.7 })), x = Q.x - (dx / l) * near + sx * t * 120, z = Q.z - (dz / l) * near + sz * t * 120, w = 40 + ((i * 13) % 7) * 2.4;
      o.add(s); all.push({ s, q: i, x, z, y: 38 + row * 3 - Math.abs(t) * 5 + ((i * 5) % 4), w });
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(130,200,230,0.3)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false })); glow.position.set(Q.x - (dx / l) * 70, 44, Q.z - (dz / l) * 70); o.add(glow);
    o.userData = { all, glow, night: new THREE.Color('#2b3354'), day: new THREE.Color('#9fdcea') }; return { o };
  },
  drive: (o, _t, shot, k) => {
    o.visible = shot !== 5; if (shot < 6) k = 0;
    const { all, glow, night, day } = o.userData as { all: { s: THREE.Sprite; q: number; x: number; y: number; z: number; w: number }[]; glow: THREE.Sprite; night: THREE.Color; day: THREE.Color }, t = Math.max(0, k * 9.5 - 5.2), up = 1 - Math.exp(-t * 0.5), lit = Math.min(1, Math.max(0, k * 9.5 - 3) / 4);
    for (const q of all) {
      const mid = 1 - Math.min(1, Math.hypot(q.x - glow.position.x, q.z - glow.position.z) / 95), m = q.s.material as THREE.SpriteMaterial;
      q.s.position.set(q.x, q.y + up * (2 + (q.q % 5) * 2) * (0.4 + mid), q.z); q.s.scale.setScalar(q.w * (1 + up * 0.35)); m.color.copy(night).lerp(day, lit * mid * (0.5 + ((q.q * 7) % 5) * 0.08)); m.rotation = q.q * 1.7 + k * 0.25; m.opacity = 0.95 - lit * mid * 0.5;
    }
    (glow.material as THREE.SpriteMaterial).opacity = lit * 0.5; glow.scale.setScalar(90 + lit * 70);
  },
};

const fire: [number, number] = [F.x, F.z];
export const LIGHT_SOUTH: Cine = {
  id: 'lightSouth', title: 'The Light Going South', kicker: 'The fold above Stair', quest: 'storyLight',
  at: [F.x, G, F.z], hour: 23, rain: 0, theme: 'wonder', bed: 'hill', keep: true,
  who: { sennet: 'a7_sennet_fold', wend: 'a7_wend_fold', gerrit: 'a7_gerrit_fold', griet: 'a7_griet_fold', jos: 'a7_jos_fold', kit: 'a7_kit_fold' },
  names: { sennet: 'Sennet', wend: 'Wend', gerrit: 'Gerrit Daal', kit: 'Kit' },
  props: [star, ship, mist],
  shots: [
    {
      s: 7.5, from: [740.4, 34.6, 5033.4], look: [746.6, 33.2, 5041.2], to: [741.6, 34.2, 5034.6], toLook: [747, 33.3, 5041.2], fov: 44, by: 'black', key: [745, 34.6, 5038.4, 5],
      cast: {
        gerrit: { at: [748.9, 5040.2], face: fire, anim: 'idle' }, griet: { at: [748.0, 5042.6], face: fire, anim: 'idle' }, jos: { at: [745.6, 5043.2], face: fire, anim: 'idle' }, kit: { at: [743.9, 5041.4], face: fire, anim: 'idle' },
        wend: { at: [749.4, 5037.6], face: [752, 5034], anim: 'idle' }, sennet: { at: [752.2, 5034.4], face: [730, 5010], anim: 'idle' },
      },
      kicker: 'The fold above Stair', caption: 'Two hundred and eleven came up the stair. Nobody was asleep.',
    },
    {
      s: 5, from: [750.3, 33.75, 5032.5], look: [752.15, 33.6, 5034.4], to: [750.5, 33.72, 5032.7], fov: 34, key: [749.6, 35, 5032.4, 3.4, '#cfe6ff'],
      say: ['sennet', 'I count those for a living. There’s one too many.'], sayAt: 1.1,
    },
    {
      // It's up there with the rest of them. And then it isn't with them
      s: 7.5, from: [OUT[0], OG + 0.5, OUT[1] + 4.2], look: [750, 64, 5016], to: [OUT[0] - 0.2, OG + 0.5, OUT[1] + 4], toLook: [752, 63, 5018], fov: 50,
      cast: { kit: { at: [OUT[0] - 1.9, OUT[1] + 0.4], face: [700, 4990], anim: 'idle' }, griet: { at: [OUT[0] - 3, OUT[1] + 1], face: [700, 4990], anim: 'idle' }, gerrit: { at: [OUT[0] + 0.5, OUT[1] - 0.6], face: [700, 4990], anim: 'idle' }, jos: { at: [OUT[0] + 2.2, OUT[1] + 0.2], face: [700, 4990], anim: 'idle' }, wend: { off: true }, sennet: { off: true } },
      sound: [[3.4, 'thunder', 0.16]],
    },
    {
      s: 4.6, from: [OUT[0] - 4.1, OG + 1.45, OUT[1] - 2.1], look: [OUT[0] - 1.95, OG + 1.5, OUT[1] + 0.35], to: [OUT[0] - 3.9, OG + 1.45, OUT[1] - 1.9], fov: 34, key: [OUT[0] - 5, OG + 4, OUT[1] - 2, 7, '#cfefff'],
      say: ['kit', 'Is that her? Is she coming back?'], sayAt: 0.6,
    },
    {
      // As long as a street, and no more noise than a river
      s: 9.5, from: [OUT[0] + 0.6, OG + 1.25, OUT[1] + 5.4], look: [748, 62, 5026], to: [OUT[0] + 0.4, OG + 1.25, OUT[1] + 5], toLook: [820, 62, 5022], fov: 68, key: [OUT[0], OG + 7, OUT[1] - 3, 10, '#cfefff'],
      cast: { wend: { at: [OUT[0] + 1.8, OUT[1] + 1], face: [770, 5020], anim: 'idle' }, jos: { off: true } },
      say: ['wend', 'No. That isn’t her. She doesn’t shine.'], sayAt: 1, sound: [[1.6, 'thunder', 0.3], [4, 'thunder', 0.22]], cue: [[2.4, (c) => c.shake(0.3)], [4, (c) => c.shake(0.3)]],
    },
    {
      s: 7.5, from: [984, 121, 5046], look: [956, 113, 4992], to: [848, 127, 5050], toLook: [892, 112, 4992], fov: 50, move: 'even',
      cast: { wend: { off: true }, kit: { off: true }, griet: { off: true }, gerrit: { off: true } },
    },
    {
      s: 9.5, from: [OUT[0] - 4.2, OG + 1.9, OUT[1] + 2.6], look: [880, 74, 5008], to: [OUT[0] - 3.6, OG + 1.8, OUT[1] + 2.2], toLook: [880, 49, 5006], fov: 44,
      cast: { gerrit: { at: [OUT[0] - 0.4, OUT[1] + 0.9], face: [960, 4970], anim: 'idle' }, wend: { at: [OUT[0] + 1.4, OUT[1] + 1.2], face: [960, 4970], anim: 'idle' }, griet: { at: [OUT[0] + 0.6, OUT[1] - 1.8], face: [960, 4970], anim: 'idle' }, kit: { at: [OUT[0] - 0.9, OUT[1] - 0.6], face: [960, 4970], anim: 'idle' } },
      say: ['gerrit', 'It’s slowing. Nothing falling slows like that.'], sayAt: 0.9, sound: [[6, 'thunder', 0.7], [7.2, 'thunder', 0.4]], cue: [[6.1, (c) => c.shake(0.6)]],
    },
    {
      // He doesn't say anything
      s: 6.5, from: [754.6, 33.7, 5033.4], look: [752.2, 33.58, 5034.5], to: [754.3, 33.68, 5033.5], fov: 30, key: [755.2, 34.6, 5033, 5, '#bfe8f4'],
      cast: { gerrit: { off: true }, wend: { off: true }, griet: { off: true }, kit: { off: true }, sennet: { at: [752.2, 5034.4], face: [960, 4990], anim: 'idle' } },
    },
  ],
};
