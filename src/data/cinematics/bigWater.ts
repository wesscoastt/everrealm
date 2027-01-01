import type { Cine } from '../../game/Cinema';
import { bigWater, lanternLine } from '../../world/bigWater';

// THE BELL RANG ALL NIGHT (Act X, chapter 87, content/actTenB.ts). You've rung the bell you carried the metal for in your first
// hour. There are nine people in Hollin Ford. Nobody else is coming: it's a long way off, for most of them. And then a child on
// the wall sees a light.

/** The road they come down, off the hill to the east. */
export const LANTERN_ROAD: [number, number][] = [[356, 201], [330, 200], [296, 197], [262, 194], [226, 188], [206, 185], [190, 184], [163, 184.2]];

const ROPE: [number, number] = [171.5, 182.3];
const rings = (...t: number[]): [number, (c: { ring(): void }) => void][] => t.map((x) => [x, (c) => c.ring()]);

export const BELL_RANG: Cine = {
  id: 'bellRang', title: 'The Bell Rang All Night', kicker: 'Hollin Ford', quest: 'storyBigWater',
  at: [176, 19, 186], hour: 22.6, rain: 0.95, theme: 'ruins', bed: 'vale', river: 1,
  who: { gethin: 'gethin', wat: 'wat_aske', ebba: 'ebba_thorne' },
  props: [
    { id: 'water', ahead: 21, make: (c) => bigWater(c.V), want: (_t, n) => [18.6, 19.0, 19.05, 19.14, 18.95, 18.95, 18.95, 18.95, 18.95, 19.0, 19.0, 19.15][n] ?? 19.15 },
    { id: 'line', make: (c) => { const l = lanternLine(c.V, LANTERN_ROAD, 63); let t = 0; return { ...l, tick: (dt, fast) => { if (fast) { l.tick(t ? dt * fast : 0.1, 0); t += dt; } else l.tick(0, 0); } }; }, want: (_t, n) => (n < 7 ? 0 : n === 7 ? 0.6 : n < 9 ? 1.5 : n === 9 ? 1 : n === 10 ? 3 : 1.8) },
  ],
  shots: [
    {
      // The mouth of the bell, and you under it
      s: 5.5, from: [173.4, 20.1, 183.4], look: [171.5, 22.0, 180.4], to: [173.9, 20.0, 184.2], toLook: [171.5, 21.2, 181.2], fov: 50, by: 'black',
      cast: { you: { at: ROPE, face: [171.5, 180], anim: 'attack' } }, cue: rings(0.3, 1.9, 3.5, 5.1), sound: [[2.4, 'thunder', 0.5]],
    },
    {
      // The village from over the river, and the river where it shouldn't be
      s: 6, from: [172, 31, 144], look: [171, 19, 184], to: [171.5, 27, 154], toLook: [171, 19, 186], fov: 46, move: 'even',
      cue: rings(0.7, 2.3, 3.9, 5.5), sound: [[1.1, 'treeFall', 0.35], [4.6, 'thunder', 0.7]],
    },
    {
      s: 5.2, from: [169.3, 20.7, 184.7], look: [167.2, 20.5, 183.9], to: [169.0, 20.66, 184.6], fov: 32, key: [169.4, 21.4, 183.2, 5],
      cast: { maud: { at: [167.2, 183.9], face: 'you', anim: 'talk', held: 'torch' } }, say: ['maud', 'Once for a fire. Twice for a wedding. For water, you don’t stop.'],
      cue: rings(0.6, 2.2, 3.8),
    },
    {
      // It comes over the bank, very quietly, and finds the cobbles
      s: 4.6, from: [162.1, 20.5, 187.3], look: [164.8, 18.7, 192], to: [161.6, 20.6, 187], toLook: [163.9, 18.8, 191.8], fov: 52, move: 'even',
      cast: { pell: { at: [164.2, 191], to: [161.9, 190.2], face: [168, 192] } }, cue: rings(0.9, 2.6, 4.2), sound: [[1.5, 'splash', 0.4], [3, 'splash', 0.3]],
    },
    {
      // All of them there are
      s: 6.4, from: [165.9, 20.75, 185.2], look: [170.4, 20.1, 184.4], to: [166.3, 20.7, 185.0], fov: 42, key: [168.6, 21.8, 185.2, 7],
      cast: {
        maud: { at: [168.2, 183.7], face: 'bram', anim: 'idle', held: 'torch' }, bram: { at: [170.2, 184.5], face: 'maud', anim: 'talk', held: 'pickaxe' }, wren: { at: [171.3, 185.2], face: 'maud', held: 'hammer' },
        joss: { at: [172.4, 184.2], face: 'maud', held: 'torch' }, tamsin: { at: [169.3, 185.4], face: 'maud' }, pell: { at: [173.3, 185.2], face: [178, 190] },
      },
      say: ['bram', 'There’s nine of us, Maud. One of them’s seven, and one of them’s Pell.'], cue: rings(1.2, 2.9, 4.6),
    },
    {
      s: 4.4, from: [169.7, 20.66, 185.35], look: [168.25, 20.5, 183.8], to: [169.5, 20.64, 185.1], fov: 32, key: [170, 21.3, 184.2, 3.5],
      cast: { maud: { face: 'bram', anim: 'talk', held: 'torch' } }, say: ['maud', 'Then there’s nine of us. Get the sacks.'], cue: rings(0.8, 2.6),
    },
    {
      // You've been at it an hour. The rope goes through your hands
      s: 7, from: [169.3, 20.3, 184.9], look: [172.1, 20.2, 182.8], to: [168.9, 20.35, 185.2], fov: 36, key: [170.4, 21.6, 184.2, 3.5], by: 'black',
      cast: { you: { at: ROPE, face: [169, 185], anim: 'idle' }, maud: { off: true }, bram: { off: true }, wren: { off: true }, joss: { off: true }, tamsin: { off: true }, pell: { off: true }, dilly: { at: [173.1, 183.5], face: 'you', anim: 'idle' } },
      say: ['dilly', 'Nobody’s coming, are they?'], sayAt: 3, cue: rings(0.8), sound: [[2.2, 'grunt', 0.35]],
    },
    {
      s: 5.6, from: [176.9, 20.5, 183.2], look: [175, 20.05, 184.3], to: [176.6, 20.4, 183.4], toLook: [175, 20.1, 184.3], fov: 30, key: [177, 21.4, 185, 4],
      cast: { dilly: { at: [175, 184.3], face: [200, 184], anim: 'idle' } }, say: ['dilly', 'Maud? There’s a star come down on the hill.'], sayAt: 2, theme: 'wonder',
    },
    {
      // The hill's black. And then it isn't
      s: 13, from: [290, 22.3, 196.4], look: [335, 32.4, 200.5], to: [280, 24.2, 195.2], toLook: [324, 27.5, 200], fov: 40, toFov: 46,
      cast: { dilly: { off: true } }, sound: [[9, 'shout', 0.22]],
    },
    {
      // Who they are
      s: 8, from: [-5.2, 1.5, -0.6], look: [0, 1.35, 0.5], to: [-4.6, 1.3, 0.4], with: 'prowse', fov: 42, move: 'even', key: [-4.2, 2.9, 1.6, 6],
      cast: {
        dilly: { off: true },
        prowse: { at: [226, 188], to: [211, 186], held: 'torch' }, gethin: { at: [228.4, 187.2], to: [213.4, 185.2], held: 'torch' }, wat: { at: [228, 189.6], to: [213, 187.4], held: 'pickaxe' }, ebba: { at: [230.2, 188.6], to: [215.2, 186.6], held: 'pickaxe' },
        tamar: { at: [231, 190.2], to: [216, 188.2], held: 'torch' }, delyth: { at: [227, 190.8], to: [212, 188.8], held: 'torch' }, nessa: { at: [232.6, 187.6], to: [217.6, 185.6], held: 'torch' },
      },
      say: ['prowse', 'Hollin Ford! How many of you are there?'], sayAt: 2.4, sound: [[0.4, 'stepMud', 0.6], [1.0, 'stepMud', 0.6], [1.6, 'stepMud', 0.6], [2.2, 'stepMud', 0.5]],
    },
    {
      s: 7.5, from: [178.9, 20.7, 185.5], look: [177, 20.55, 184], to: [178.5, 20.65, 185.2], fov: 29,
      cast: { maud: { at: [177, 183.8], face: [200, 184.5], anim: 'idle', held: 'torch' }, you: { at: [175.4, 183.2], face: [200, 184.5], anim: 'idle' }, prowse: { off: true }, gethin: { off: true }, wat: { off: true }, ebba: { off: true }, tamar: { off: true }, delyth: { off: true }, nessa: { off: true } },
      say: ['maud', 'Sixty-one. Sixty-two. Well, don’t just stand there! Keep RINGING it!'], sayAt: 1.6,
    },
    {
      // The whole of it, from as high as the rain
      s: 10, from: [158, 31, 200], look: [182, 19, 185], to: [140, 54, 212], toLook: [196, 18, 188], fov: 42, toFov: 50,
      cast: { maud: { off: true }, you: { at: ROPE, face: [171.5, 180], anim: 'attack' } },
      kicker: 'On the flood stone', caption: 'THE BIG WATER. THE BELL RANG ALL NIGHT.', cue: rings(0.5, 2.1, 3.7, 5.3, 6.9, 8.5),
    },
  ],
};
