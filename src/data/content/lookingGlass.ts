import type { DialogueTree } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { RegionContent, SetPiece } from './types';
import { AX, AZ } from '../../world/ambry';

// THE LOOKING GLASSES (owner 2026-12-04: "cancel apppearance, let players change it in game with a cosmetic person
// like a special mirror thats a little bit much to pay for that", then "do cosmetic stores around the world").
// In each big town someone keeps a tall glass, with a stool in front of it and a table of combs and pots beside it.
// Sit in front of it and change your body, face and hair (ui/LookingGlass.ts), for nothing. Each keeper is their
// own person, in their own town's way.

type Look = NpcDef['look'];
interface Keeper {
  id: string; land?: NpcDef['land']; name: string; title: string; look: Look;
  /** The glass: where it stands, which way it faces, its floor if not the ground, and its wood. */
  glass: [number, number]; ry: number; y?: number; wood?: string;
  /** Where the keeper stands, and what they look at. */
  me: [number, number]; face: [number, number];
  barks: string[];
  hello: string;
  /** Said over your shoulder while you look. */
  words: string;
  ask: string; answer: string;
}

const H = Math.PI / 2;
const GULL_C = 1784; // Gullmouth's coast line at the square (terrain coastX(600))

const KEEPERS: Keeper[] = [
  {
    id: 'lg_loveday', name: 'Loveday Pascoe', title: 'The looking glass', glass: [GULL_C - 98.5, 595.5], ry: H, wood: '#4a2e1c',
    me: [GULL_C - 98.5, 593.2], face: [GULL_C - 94, 595.5],
    look: { frame: 'f', skin: '#e8c0a0', hair: '#8a3a1e', hairStyle: 4, eyes: '#4a6a7a', tunic: '#2e3a5a', trim: '#e8dcc0', shirt: '#e8e0d0', trousers: '#2a2a34', boots: '#1e1a16', apron: true, lashes: true, earring: '#d8b04a', build: 0.95, age: 0.4 },
    barks: ['Sit down, sit down. The glass won’t bite.', 'Salt air’s murder on hair. Let me see.', 'You’d look well with it up.'],
    hello: 'Loveday Pascoe. I dressed the Governor’s wife for eleven years, till she went back to Ansbury and left me the glass. Sit on the stool and have a look at yourself. It costs nothing to look.',
    words: 'Take your time. The fish will keep. Turn your head a little. There.',
    ask: 'Who comes to sit here?', answer: 'Brides, mostly. Sailors before they go and sailors when they’re back. A man last spring who wanted to look like somebody else before his wife’s brothers got off the boat.',
  },
  {
    id: 'lg_hester', name: 'Hester Gale', title: 'Tire-woman, the looking glass', glass: [979.5, 306.5], ry: Math.PI, wood: '#3a2418',
    me: [981.8, 306.8], face: [979.5, 303],
    look: { frame: 'f', skin: '#f0c8a0', hair: '#e2c070', hairStyle: 11, eyes: '#3a5a7a', tunic: '#5a2f6a', trim: '#d8b04a', shirt: '#e8e0d0', trousers: '#2a2a34', boots: '#1e1a16', lashes: true, lips: '#a83a3a', choker: '#d8b04a', build: 0.9, age: 0.5 },
    barks: ['Hair dressed, faces made, nothing else.', 'The Speaker’s ladies sat on that stool.', 'A plait like that wants pinning.'],
    hello: 'Hester Gale, tire-woman. I dress hair and make faces for half the ladies of the Charter Hall, and the other half wish I would. The glass is here for anyone who wants it. Sit.',
    words: 'Chin up. You hold your head like somebody who carries things. Try it this way.',
    ask: 'Why give it away for nothing?', answer: 'Because the ladies pay me ten times over for the same glass. And because a girl from the Turnpike once sat there and saw herself properly for the first time, and cried, and I’ve never charged since.',
  },
  {
    id: 'lg_hedra', name: 'Hedra Nance', title: 'The looking glass', glass: [-2879.5, 2051.5], ry: 0, y: 25, wood: '#5a3420',
    me: [-2881.8, 2051.5], face: [-2879.5, 2055],
    look: { frame: 'f', skin: '#d8a07a', hair: '#1e1612', hairStyle: 5, eyes: '#3a2a1e', tunic: '#7a2a24', trim: '#e0bd64', trousers: '#2a2620', boots: '#1e1a16', hat: 'kerchief', hatColor: '#3f6a3a', lashes: true, earring: '#b87333', build: 1.1, age: 0.6 },
    barks: ['Glass by the fountain! Come and see yourself!', 'The light’s best here at noon.', 'You’ve got your mother’s jaw. I can tell.'],
    hello: 'Hedra Nance. My father carted this glass up from the harbour on a hay wain the year the king came, and it’s stood by this fountain ever since. Sit down in front of it. Change what you like. I’ll tell you if it’s a mistake.',
    words: 'Hm. No. Yes. That one. Don’t listen to me, listen to the glass.',
    ask: 'Is it true the king sat here?', answer: 'Once. He looked at himself for a long time, said “so that’s what they see”, and walked off without a word. My father never let anybody sit on that stool for a week after.',
  },
  {
    id: 'lg_neus', land: 'morrow', name: 'Neus Ferrer', title: 'The looking glass', glass: [8560.5, 1196.5], ry: 0, wood: '#6a3a24',
    me: [8562.5, 1196.5], face: [8560.5, 1201],
    look: { frame: 'f', skin: '#c88a62', hair: '#0e0c0c', hairStyle: 1, eyes: '#2a1e14', tunic: '#141a2e', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#1e1a18', boots: '#1e1a16', lashes: true, kohl: true, lips: '#7a1a2a', earring: '#d8b04a', build: 0.95, age: 0.55 },
    barks: ['Sit, sit. The sun does the rest.', 'Callis was all black once. Now look at us.', 'A face is a face. A good one is work.'],
    hello: 'Neus Ferrer. My husband was a barber, and this was his glass. He shaved the Assembly on this stool. He’s gone, and I kept the glass and not the razors. Sit. Look. It costs you nothing.',
    words: 'In Callis we say the glass is honest and the people are not. Today, let it be both.',
    ask: 'Why not the razors?', answer: 'Because a razor near a man’s throat hears things, and I’ve heard enough. The glass only listens to you.',
  },
  {
    id: 'lg_dagny', land: 'morrow', name: 'Dagny Halvors', title: 'Hair and glass', glass: [10162.5, 1260.5], ry: -H, wood: '#2a2a34',
    me: [10162.5, 1258], face: [10158, 1260.5],
    look: { frame: 'f', skin: '#f0c8a0', hair: '#f0e0b0', hairStyle: 14, eyes: '#5fd0e6', tunic: '#e84ab8', trim: '#3ad8c8', shirt: '#141a2e', trousers: '#141a2e', boots: '#e8e4dc', lashes: true, kohl: true, lips: '#e84ab8', earring: '#c8ccd2', paint: '#2a4a8a', build: 1.0, age: 0.35 },
    barks: ['Bigger. Always bigger.', 'Sit in the chair, hero. Let’s fix the helmet hair.', 'Nobody on the Strand has worse hair than you right now.'],
    hello: 'Dagny Halvors. Hair, faces, beards, and the only real glass on the Strand. Everybody else has a polished shield. Sit down. You came off a longship and it shows.',
    words: 'Oh, now that’s a look. That’s a raid look. That’s a feast-hall-at-two-in-the-morning look.',
    ask: 'Why is your hair like that?', answer: 'Because the higher it goes, the more people look, and the more people look, the more people sit in this chair. Also it holds a dagger.',
  },
  {
    id: 'lg_clara', land: 'serra', name: 'Clara Wouters', title: 'The looking glass', glass: [AX + 31.5, AZ - 135.5], ry: Math.PI, y: 46, wood: '#3a2418',
    me: [AX + 33.5, AZ - 136.2], face: [AX + 33.5, AZ - 140],
    look: { frame: 'f', skin: '#efe6e2', hair: '#c87a3a', hairStyle: 15, eyes: '#4a6a3a', tunic: '#1e4a4a', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', lashes: true, lips: '#b8786a', earring: '#c8ccd2', build: 0.9, age: 0.45 },
    barks: ['Murra glass, the best in the world. Sit.', 'The loggia light is the kindest in Ambry.', 'Bankers’ wives pay. You don’t.'],
    hello: 'Clara Wouters. The glass is Murra’s, the stool is mine, and the loggia is the city’s. Between the three of them you can look at yourself as long as you like. The bankers’ wives pay me to tell them they’re beautiful. You I’ll tell the truth.',
    words: 'Good glass doesn’t flatter and doesn’t lie. That’s why the Corvo women hate it.',
    ask: 'Why under the loggia?', answer: 'Because the laws get read from here, and people stand about waiting for bad news. They may as well look well when it comes.',
  },
];

const npcs: NpcDef[] = KEEPERS.map((k) => ({
  ...(k.land ? { land: k.land } : {}), id: k.id, name: k.name, title: k.title, look: k.look,
  schedule: [{ from: 0, to: 24, at: k.me, face: k.face, anim: 'idle' as const, ...(k.y !== undefined ? { y: k.y } : {}) }],
  barks: k.barks,
}));

const talk = (k: Keeper): DialogueTree => ({
  start: () => 'hi',
  nodes: {
    hi: {
      text: k.hello,
      options: [
        { text: 'Let me look.', effect: (g) => g.openLookingGlass(k.name, k.words) },
        { text: k.ask, next: 'ask' },
        { text: 'Good day.' },
      ],
    },
    ask: { text: k.answer, next: 'hi' },
  },
});

const pieces: SetPiece[] = KEEPERS.map((k) => ({ id: 'glass-' + k.id, kind: 'glass' as const, x: k.glass[0], z: k.glass[1], ry: k.ry, tint: k.wood, ...(k.y !== undefined ? { y: k.y } : {}), when: () => true }));

export const LOOKING_GLASS_CONTENT: RegionContent = {
  id: 'lookingGlass', npcs, pieces,
  dialogue: Object.fromEntries(KEEPERS.map((k) => [k.id, talk(k)])),
};
