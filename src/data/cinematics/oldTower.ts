import * as THREE from 'three';
import type { Cine, CineProp } from '../../game/Cinema';
import type { GameApi } from '../../game/api';
import { dustBank } from '../../world/filmSets';
import * as P from '../../world/props';
import { brake, OLD, OLD_BASE, OLD_CUT, pages, towerTop } from '../../world/oldTower';

// THE OLD TOWER (Act VI, storyTowerFalls, content/actSixB.ts), in two films with your choice between them. In the first the brake
// slips, and the top half of the tower gets up off its keys, walks, and leans out over Callis; and there it hangs while you choose.
// The second is what you chose, and the tower coming home. It always holds. What it cost is different every time.

const X = OLD.x + 0.5, Z = OLD.z + 0.5, G = OLD_BASE, DOOR = OLD.z + 6;
const fell = (g: GameApi) => String(g.flag('towerFall') || 'marta');
const is = (...v: string[]) => (g: GameApi) => v.includes(fell(g));
const here = (g: GameApi, id: string) => !!g.flag(`comp:${id}:joined`) && !g.flag(`comp:${id}:gone`);
/** Whoever has the lever (actSixB.ts notes it as you say it): Wenna, or Tam, or the Warden, if you came on your own. */
const has = (who: 'wenna' | 'tam' | 'marta') => (g: GameApi) => who === String(g.flag('towerOne') || (g.flag('towerFall') === 'marta' || (!here(g, 'wenna') && !here(g, 'tam')) ? 'marta' : here(g, 'wenna') ? 'wenna' : 'tam'));
const both = (a: (g: GameApi) => boolean, b: (g: GameApi) => boolean) => (g: GameApi) => a(g) && b(g);

const NAMES = ['storm', 'lever', 'seam', 'clerks', 'lean', 'choice', 'home', 'street', 'dawn', 'last'] as const;
type Name = typeof NAMES[number];
/** Which of them's on. (By name: the shots that aren't yours are left out, so they can't be counted.) */
let now: Name = 'storm';
const on = (n: Name) => [0, () => { now = n; }] as [number, () => void];
const LEAN = 7, HOME = 6.5;
const ease = (k: number) => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); };

/** The tower's top: it lifts, it walks, it leans out over the city; and then it's brought home. */
const head: CineProp = {
  id: 'head', make: (c) => { const q = towerTop(c.V, c.blocks); q.o.userData = { cap: q.cap, x: q.o.position.x, c0: q.cap.position.clone() }; return q; },
  drive: (o, _t, _shot, k) => {
    const u = o.userData as { cap: THREE.Group; x: number; c0: THREE.Vector3 }, late = NAMES.indexOf(now) >= NAMES.indexOf('choice');
    let up = 0, walk = 0, a = 0, jolt = 0;
    if (now === 'seam') { const t = k * 5.2, n = Math.max(0, Math.min(3, Math.floor(t / 1.15))), q = Math.min(1, (t / 1.15 - n) * 5); up = Math.min(1, Math.max(0, t - 0.7) * 0.55); walk = n ? (n - 1 + q) * 0.45 : 0; jolt = 0.0016; }
    else if (now === 'clerks') { up = 1; walk = 1.35; }
    else if (now === 'lean') { const t = k * LEAN; up = 1; walk = 1.35 + ease(t / 5) * 0.8; a = ease((t - 0.6) / 5.4) * 0.2; jolt = 0.0012; }
    else if (now === 'choice') { up = 1; walk = 2.15; a = 0.2; }
    else if (now === 'home') { const t = k * HOME, q = 1 - ease((t - 0.9) / 2.9), d = Math.max(0, 1 - Math.max(0, t - 3.8) ** 2 * 9); up = q > 0.001 ? 1 : d; walk = 2.15 * q; a = 0.2 * q; jolt = t < 4.2 ? 0.0014 : 0; }
    o.position.set(u.x - walk, OLD_CUT + up, OLD.z + 0.5); o.rotation.set(0, 0, a + Math.sin(k * 190) * jolt);
    // The cap: it slides, and then it isn't there
    const t = now === 'lean' ? k * LEAN - 3.6 : late ? 99 : -1;
    u.cap.visible = t < 4;
    u.cap.position.copy(u.c0); u.cap.rotation.set(0, 0, 0);
    if (t > 0) { const f = Math.max(0, t - 0.9); u.cap.position.x -= Math.min(t, 0.9) ** 2 * 9 + f * 13; u.cap.position.y -= f * f * 9; u.cap.rotation.z = f * 1.1; }
  },
};

const B0: [number, number, number] = [X, G, Z - 1.4];
const theBrake: CineProp = {
  id: 'brake', at: B0,
  make: () => { const b = brake(), o = new THREE.Group(); o.add(b.o); o.userData = { b, a: 0 }; return { o }; },
  drive: (o, t, _shot, k, dt) => {
    const u = o.userData as { b: ReturnType<typeof brake>; a: number }, held = now === 'choice' && k > 0.55;
    // (a tooth, and then a tooth)
    const turn = now === 'lever' || (now === 'choice' && !held) ? (Math.sin(t * 2.6) > 0.55 ? 2.4 : 0.1) : 0;
    u.a += turn * dt; u.b.drum.rotation.x = u.a; u.b.lever.rotation.x = held ? -0.07 : -0.14 - (turn > 1 ? 0.05 + Math.sin(t * 40) * 0.012 : 0);
    for (const [i, c] of u.b.chains.entries()) { c.position.y = 2.6 + ((u.a * (i % 2 ? 1.4 : -1.4)) % 0.6); c.rotation.z = Math.sin(t * 5 + i) * 0.006 * (turn > 1 ? 3 : 1); }
  },
};
/** Pryce's last book, on its way into the drum. */
const book: CineProp = {
  id: 'book', make: (c) => {
    const o = new THREE.Group(), cover = P.flat('#3a3a44'), leaf = P.flat('#efe6d0'), brass = P.flat('#c89a4a'); o.userData.mine = is('book')(c.g);
    const put = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(P.box(w, h, d), m); q.position.set(x, y, z); o.add(q); };
    put(0.46, 0.05, 0.6, cover, 0, 0.08, 0); put(0.46, 0.05, 0.6, cover, 0, -0.08, 0); put(0.05, 0.2, 0.6, cover, -0.22, 0, 0); put(0.4, 0.12, 0.54, leaf, 0.01, 0, 0);
    for (const x of [-0.2, 0.2]) for (const z of [-0.27, 0.27]) put(0.09, 0.22, 0.09, brass, x, 0, z);
    return { o };
  },
  drive: (o, _t, _shot, k) => {
    const t = k * 5.4 - 2.3, q = Math.min(1, Math.max(0, t / 0.55)); o.visible = !!o.userData.mine && now === 'choice' && t > 0;
    o.position.set(X + 2.1 - q * 0.95, G + 1.5 + Math.sin(q * Math.PI) * 0.35 + q * 0.2, Z + 0.9 - q * 1.05); o.rotation.set(q * 5, 0.4, 1.57 * q);
  },
};
const paper: CineProp = {
  id: 'paper', make: () => { const a = pages(260, new THREE.Vector3(X, G, Z + 16), 26, 40), b = pages(60, new THREE.Vector3(X, G, Z), 4.6, 7), o = new THREE.Group(); o.add(a.o, b.o); o.userData = { a, b }; return { o, gone: () => { a.gone(); b.gone(); } }; },
  drive: (o, t, _shot, k) => { const { a, b } = o.userData as { a: ReturnType<typeof pages>; b: ReturnType<typeof pages> }; a.at(t, now === 'lean' ? k * 0.5 : now === 'home' ? 0.6 + k * 0.4 : now === 'street' ? 1 : now === 'dawn' || now === 'last' ? 0.12 : 0); b.at(t * 1.6, now === 'choice' || now === 'clerks' ? 0.7 : 0); },
};
const dust: CineProp = {
  id: 'dust', make: () => { const a = dustBank(new THREE.Vector3(X - 7, OLD_CUT, Z - 6), new THREE.Vector3(X + 7, OLD_CUT, Z + 6), 22, 3.4, '#cfcabf'), b = dustBank(new THREE.Vector3(X - 9, G + 1, Z + 8), new THREE.Vector3(X + 9, G + 1, Z + 8), 20, 4, '#bdb7ab'), o = new THREE.Group(); o.add(a.o, b.o); o.userData = { a, b }; return { o }; },
  drive: (o, _t, _shot, k) => { const { a, b } = o.userData as { a: ReturnType<typeof dustBank>; b: ReturnType<typeof dustBank> }; a.at(now === 'seam' ? k * 5.2 - 0.8 : now === 'home' ? k * HOME - 4.15 : 99); b.at(now === 'home' ? k * HOME - 4.5 : now === 'street' ? 2 + k * 5 : 99); },
};

const LEVER_L: [number, number] = [X - 0.55, Z + 2.2], LEVER_R: [number, number] = [X + 0.55, Z + 2.2], DRUM: [number, number] = [X, Z - 1];
const LIT: [number, number, number, number, string] = [X + 2.6, G + 3.2, Z + 3.2, 26, '#ffb868'];
const clerk = (tunic: string, hair: string, skin = '#c8946a', style = 0) => ({ skin, hair, hairStyle: style, eyes: '#3a2a1e', tunic, trim: '#a8a090', trousers: '#2a2a30', boots: '#1a1614', build: 0.95, age: 0.4 });
const lever = (who: 'wenna' | 'tam' | 'marta', line: string) => ({
  s: 5.2, from: [X + 3.4, G + 1.5, Z + 4.6] as [number, number, number], look: [X - 0.5, G + 1.7, Z + 0.9] as [number, number, number], to: [X + 3.0, G + 1.55, Z + 4.3] as [number, number, number], fov: 46, key: LIT, when: has(who), shake: 0.12,
  cast: { [who]: { at: LEVER_L, face: DRUM, anim: 'yank' as const } }, say: [who, line] as [string, string], sayAt: 0.9,
  sound: [[0.3, 'hitHeavy', 0.7], [2.6, 'hitHeavy', 0.8], [4.6, 'hitHeavy', 0.9]] as [number, 'hitHeavy', number][], cue: [on('lever'), [0.3, (c: { shake(n: number): void }) => c.shake(0.4)], [2.6, (c: { shake(n: number): void }) => c.shake(0.5)]] as never,
});

const TOWER: Pick<Cine, 'kicker' | 'quest' | 'at' | 'hour' | 'rain' | 'theme' | 'bed' | 'crowd' | 'noBirds' | 'who' | 'names' | 'props'> = {
  kicker: 'Callis', quest: 'storyTowerFalls',
  at: [X, G, Z + 8], hour: 19.6, rain: 1, theme: 'ruins', bed: 'cliffs', crowd: 0, noBirds: true,
  who: {
    wenna: 'comp:wenna', tam: 'comp:tam', marta: 'marta_vidal', pascall: 'pascall',
    c1: clerk('#2a2a3a', '#1a1410'), c2: clerk('#3a3a46', '#6a5a4a', '#e0b898', 2), c3: clerk('#4a3a2a', '#2a1e16', '#8a5a3a', 1), c4: clerk('#2f3a44', '#8a8478', '#d8b898'),
  },
  names: { wenna: 'Wenna', tam: 'Tam', marta: 'Marta Vidal', pascall: 'Arthur Pascall', c1: 'A clerk', c2: 'A clerk' },
  props: [head, theBrake, book, paper, dust],
};

export const OLD_TOWER: Cine = {
  ...TOWER, id: 'oldTower', title: 'The Old Tower Gets Up',
  shots: [
    {
      // All of it, against the weather
      s: 6.2, from: [X + 27, G + 2.0, Z + 25], look: [X + 2, G + 27, Z], to: [X + 24, G + 2.0, Z + 22], toLook: [X + 1, G + 31, Z], fov: 62, by: 'black',
      caption: 'The wind got up at six. By seven the gauge had moved a finger.', sound: [[1.2, 'thunder', 0.9], [4.4, 'thunder', 1]], cue: [on('storm'), [1.1, (c) => c.flash('rgba(207,220,255,0.55)')], [4.3, (c) => c.flash('rgba(207,220,255,0.55)')]],
    },
    lever('wenna', 'It’s all right! I’ve got it! I think I’ve got it!'),
    lever('tam', 'I’ve held worse hands than this. Go on!'),
    lever('marta', 'It’s my tower. Go and get my people out of it.'),
    {
      // It comes up off its keys, and takes a step
      s: 5.2, from: [X + 12, G + 24, Z + 23], look: [X - 0.5, OLD_CUT + 2, Z], to: [X + 11.4, G + 25, Z + 22], fov: 46, shake: 0.15,
      sound: [[0.7, 'treeFall', 1], [1.2, 'hitHeavy', 1], [2.3, 'hitHeavy', 1], [3.5, 'hitHeavy', 1]], cue: [on('seam'), [1.2, (c) => c.shake(0.9)], [2.3, (c) => c.shake(0.9)], [3.5, (c) => c.shake(1)], [3.4, (c) => c.flash('rgba(207,220,255,0.55)')]],
    },
    {
      // Forty clerks, and every one of them's brought the books
      s: 5.2, from: [X + 4.6, G + 1.4, DOOR + 7.6], look: [X, G + 1.5, DOOR + 1], to: [X + 4.4, G + 1.4, DOOR + 8.4], toLook: [X + 0.4, G + 1.4, DOOR + 2.4], fov: 46, key: [X + 2, G + 3, DOOR + 5, 8, '#cfdcff'],
      cast: {
        c1: { at: [X - 0.4, DOOR - 1], to: [X + 1.6, DOOR + 8], anim: 'run' }, c2: { at: [X + 0.5, DOOR - 2.6], to: [X + 2.4, DOOR + 5.2], anim: 'run' }, c3: { at: [X, DOOR - 4], to: [X - 2.2, DOOR + 6.4], anim: 'run' },
        pascall: { at: [X - 2.6, DOOR + 3.6], face: [X + 0.3, DOOR], anim: 'whistle' }, wenna: { off: true }, tam: { off: true }, marta: { off: true },
      },
      say: ['c2', 'I’m not leaving the K’s! I’ve only just done the K’s!'], sayAt: 1.0, sound: [[2.1, 'thunder', 0.8]], cue: [on('clerks'), [2, (c) => c.flash('rgba(207,220,255,0.55)')]],
    },
    {
      // Twenty storeys of it, out over the roofs
      s: LEAN, from: [X + 25, G + 25, Z + 41], look: [X - 4, G + 47, Z], to: [X + 21, G + 22, Z + 37], toLook: [X - 6, G + 46, Z], fov: 54, move: 'soft', shake: 0.08,
      cast: { c1: { off: true }, c2: { off: true }, c3: { off: true }, pascall: { off: true }, wenna: { off: true }, tam: { off: true }, marta: { off: true }, you: { off: true } },
      sound: [[0.5, 'treeFall', 1], [3.0, 'thunder', 1], [4.3, 'treeFall', 0.9], [6.4, 'hitHeavy', 1]], cue: [on('lean'), [2.9, (c) => c.flash('rgba(207,220,255,0.55)')], [3.7, (c) => c.shake(0.7)], [6.4, (c) => c.shake(1.3)]],
    },
  ],
};

export const TOWER_HOME: Cine = {
  ...TOWER, id: 'towerHome', title: 'The Old Tower Comes Home',
  shots: [
    // Where you said you'd be
    {
      s: 5.4, from: [X + 2.9, G + 2.1, Z + 4.9], look: [X, G + 1.35, Z + 1.9], to: [X + 2.4, G + 1.9, Z + 4.5], fov: 44, key: LIT, shake: 0.2, when: both(is('tam', 'clerks'), has('wenna')),
      cast: { c1: { off: true }, c2: { off: true }, c3: { off: true }, pascall: { off: true }, wenna: { at: LEVER_L, face: DRUM, anim: 'yank' }, you: { at: [X + 2.8, Z + 4.4], to: LEVER_R, face: DRUM, anim: 'yank' } },
      say: ['wenna', 'I said go to them. I said!'], sayAt: 2.0, sound: [[3, 'hitHeavy', 1]], cue: [on('choice'), [3, (c) => c.shake(0.8)]],
    },
    {
      s: 5.4, from: [X + 2.9, G + 2.1, Z + 4.9], look: [X, G + 1.35, Z + 1.9], to: [X + 2.4, G + 1.9, Z + 4.5], fov: 44, key: LIT, shake: 0.2, when: both(is('tam', 'clerks'), has('tam')),
      cast: { c1: { off: true }, c2: { off: true }, c3: { off: true }, pascall: { off: true }, tam: { at: LEVER_L, face: DRUM, anim: 'yank' }, you: { at: [X + 2.8, Z + 4.4], to: LEVER_R, face: DRUM, anim: 'yank' } },
      say: ['tam', 'There’s eleven still up there. You know that?'], sayAt: 2.0, sound: [[3, 'hitHeavy', 1]], cue: [on('choice'), [3, (c) => c.shake(0.8)]],
    },
    {
      // You're on the stair. She comes past you, going the other way
      s: 5.4, from: [X + 2.9, G + 2.1, Z + 4.9], look: [X, G + 1.35, Z + 1.9], to: [X + 2.4, G + 1.9, Z + 4.5], fov: 44, key: LIT, shake: 0.2, when: both(is('wenna', 'companion'), has('wenna')),
      cast: { c1: { off: true }, c2: { off: true }, c3: { off: true }, pascall: { off: true }, wenna: { at: LEVER_L, face: DRUM, anim: 'yank' }, marta: { at: [X + 2.8, Z + 4.4], to: LEVER_R, face: DRUM, anim: 'yank' } },
      say: ['marta', 'Shove up. It wants two. It always wanted two.'], sayAt: 2.0, sound: [[3, 'hitHeavy', 1]], cue: [on('choice'), [3, (c) => c.shake(0.8)]],
    },
    {
      s: 5.4, from: [X + 2.9, G + 2.1, Z + 4.9], look: [X, G + 1.35, Z + 1.9], to: [X + 2.4, G + 1.9, Z + 4.5], fov: 44, key: LIT, shake: 0.2, when: both(is('companion'), has('tam')),
      cast: { c1: { off: true }, c2: { off: true }, c3: { off: true }, pascall: { off: true }, tam: { at: LEVER_L, face: DRUM, anim: 'yank' }, marta: { at: [X + 2.8, Z + 4.4], to: LEVER_R, face: DRUM, anim: 'yank' } },
      say: ['marta', 'Shove up. It wants two. It always wanted two.'], sayAt: 2.0, sound: [[3, 'hitHeavy', 1]], cue: [on('choice'), [3, (c) => c.shake(0.8)]],
    },
    {
      s: 5.4, from: [X + 2.9, G + 2.1, Z + 4.9], look: [X - 0.2, G + 1.6, Z + 1.2], to: [X + 2.4, G + 1.9, Z + 4.5], fov: 46, key: LIT, shake: 0.2, when: is('book'),
      cast: { c1: { off: true }, c2: { off: true }, c3: { off: true }, pascall: { off: true }, wenna: { at: LEVER_L, face: DRUM, anim: 'yank' }, you: { at: [X + 3.2, Z + 3.4], to: [X + 1.9, Z + 0.6], face: DRUM, anim: 'throw' } },
      say: ['wenna', 'Is that Pryce’s book? Is that the only copy?'], sayAt: 1.8, sound: [[3, 'hitHeavy', 1], [3.1, 'oreBreak', 0.8]], cue: [on('choice'), [3, (c) => c.shake(0.9)]],
    },
    {
      s: 5.4, from: [X + 2.9, G + 2.1, Z + 4.9], look: [X - 0.2, G + 1.5, Z + 1.7], to: [X + 1.9, G + 1.8, Z + 4.2], fov: 42, toFov: 34, key: LIT, shake: 0.2, when: is('marta'),
      cast: { c1: { off: true }, c2: { off: true }, c3: { off: true }, pascall: { off: true }, marta: { at: LEVER_L, face: DRUM, anim: 'yank' } },
      say: ['marta', 'Four and a half fingers. Hold still, you old fool.'], sayAt: 1.4, sound: [[3, 'hitHeavy', 1]], cue: [on('choice'), [3, (c) => c.shake(0.8)]],
    },
    {
      // And home. They heard it in the harbour
      s: HOME, from: [X + 13, G + 21, Z + 30], look: [X - 3, G + 46, Z], to: [X + 12, G + 21, Z + 28], toLook: [X - 0.5, G + 45, Z], fov: 52, move: 'soft',
      cast: { wenna: { off: true }, tam: { off: true }, marta: { off: true }, you: { off: true } },
      sound: [[0.9, 'treeFall', 1], [4.1, 'hitHeavy', 1], [4.15, 'thunder', 1]], cue: [on('home'), [4.12, (c) => c.shake(2)]],
    },
    {
      // It's raining the accounts of Callis
      s: 5, from: [X - 9.5, G + 1.5, Z + 20], look: [X - 4, G + 2.8, Z + 8], to: [X - 9, G + 1.5, Z + 19], toLook: [X - 3, G + 5, Z + 6], fov: 48,
      cast: { c1: { at: [X - 6, Z + 14.4], face: [X, Z], anim: 'idle' }, c3: { at: [X - 4.4, Z + 14.9], face: [X, Z], anim: 'idle' }, c4: { at: [X - 2.4, Z + 13.6], face: [X, Z], anim: 'idle' } }, cue: [on('street')], sound: [[1.5, 'page', 0.5], [3, 'page', 0.4]],
    },
    {
      s: 7, from: [X + 27, G + 2.0, Z + 25], look: [X + 2, G + 41, Z], to: [X + 25.5, G + 2.0, Z + 23.5], fov: 64, by: 'black', hour: 7.1, rain: 0,
      cast: { c1: { at: [X + 8, Z + 13], face: [X, Z], anim: 'idle' }, c3: { at: [X + 12, Z + 15], to: [X + 9.8, Z + 13.6], anim: 'gather' }, c4: { off: true } },
      kicker: 'In the morning',
      caption: (g) => (is('tam', 'clerks')(g) ? 'It held. They dug for the eighth landing all night.' : 'It held. All forty of them came down.'),
      cue: [on('dawn')],
    },
    // And who's left to talk about it
    {
      s: 6, from: [X + 4.6, G + 1.15, DOOR + 7.2], look: [X + 3.0, G + 0.95, DOOR + 4.3], to: [X + 4.4, G + 1.15, DOOR + 6.9], fov: 36, key: [X + 5, G + 2.4, DOOR + 5.6, 4, '#ffe2b8'], when: both(is('tam', 'companion'), (g) => fell(g) === 'tam' || has('tam')(g)),
      cast: { c1: { off: true }, c3: { off: true }, tam: { at: [X + 3, DOOR + 4.2], face: [X + 4.6, DOOR + 7.2], anim: 'sit' as never } },
      say: ['tam', 'I can feel my toes. Count them for me anyway.'], sayAt: 1.2, cue: [on('last')],
    },
    {
      s: 6, from: [X + 4.6, G + 1.15, DOOR + 7.2], look: [X + 3.0, G + 0.95, DOOR + 4.3], to: [X + 4.4, G + 1.15, DOOR + 6.9], fov: 36, key: [X + 5, G + 2.4, DOOR + 5.6, 4, '#ffe2b8'], when: both(is('wenna', 'companion'), (g) => fell(g) === 'wenna' || has('wenna')(g)),
      cast: { c1: { off: true }, c3: { off: true }, wenna: { at: [X + 3, DOOR + 4.2], face: [X + 4.6, DOOR + 7.2], anim: 'sit' as never } },
      say: ['wenna', 'She came running. I told her I’d got it. I hadn’t.'], sayAt: 1.2, cue: [on('last')],
    },
    {
      s: 6, from: [X + 4.6, G + 1.6, DOOR + 7.2], look: [X + 3.0, G + 1.45, DOOR + 4.3], to: [X + 4.4, G + 1.6, DOOR + 6.9], fov: 34, key: [X + 5, G + 2.4, DOOR + 5.6, 4, '#ffe2b8'], when: is('clerks'),
      cast: { c1: { off: true }, c3: { off: true }, pascall: { at: [X + 3, DOOR + 4.2], face: [X + 4.6, DOOR + 7.2], anim: 'idle' } },
      say: ['pascall', 'Twenty-nine. I’ll count again. I may have missed some.'], sayAt: 1.2, cue: [on('last')],
    },
    {
      s: 6, from: [X + 4.6, G + 1.6, DOOR + 7.2], look: [X + 3.0, G + 1.45, DOOR + 4.3], to: [X + 4.4, G + 1.6, DOOR + 6.9], fov: 34, key: [X + 5, G + 2.4, DOOR + 5.6, 4, '#ffe2b8'], when: is('book'),
      cast: { c1: { off: true }, c3: { off: true }, tam: { at: [X + 3, DOOR + 4.2], face: [X + 4.6, DOOR + 7.2], anim: 'idle' } },
      say: ['tam', 'So that’s what it was for. Holding up Callis.'], sayAt: 1.2, cue: [on('last')],
    },
    {
      s: 6, from: [X + 4.6, G + 1.6, DOOR + 7.2], look: [X + 3.0, G + 1.45, DOOR + 4.3], to: [X + 4.4, G + 1.6, DOOR + 6.9], fov: 34, key: [X + 5, G + 2.4, DOOR + 5.6, 4, '#ffe2b8'], when: is('marta'),
      cast: { c1: { off: true }, c3: { off: true }, pascall: { at: [X + 3, DOOR + 4.2], face: [X + 4.6, DOOR + 7.2], anim: 'idle' } },
      say: ['pascall', 'It’s gone seven. Somebody ought to read her gauge.'], sayAt: 1.2, cue: [on('last')],
    },
  ],
};
