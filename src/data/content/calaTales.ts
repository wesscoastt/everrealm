import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS } from '../../world/morrow';

// Two more of Cala Roja's own stories, on the Bright Coast (owner 2026-10-24, "close to 1000 quests"; to the side-quest
// bar in docs/NARRATIVE_STYLE.md), at the two landmarks no story had used yet (data/monuments.ts): the boat tiles at
// the head of the quay, and La Roja, the rock every child jumps off into the basin on the day they turn ten.
//
// ctTile, THE BLANK TILE (Rafel Sastre, who has painted all hundred and twelve): the Pujols' new boat goes in on the
// morning tide and her tile has no name. Nuria Pujol wants her named for her son Enric, who went down with the Gavina
// six years ago. His widow Txell, who'll skipper her, won't sail his name every morning. On the wall, past the Gavina's
// black corner, a faded old tile: TORNADA, "Come Home". Paint ENRIC ('enric'), let Txell name her MATINADA ('txell'),
// or ([Kind]) take TORNADA to both of them ('tornada').
//
// ctJump, OFF LA ROJA (Martí Ferrà, turning ten): his father won't come and watch him jump. Lluís Ferrà's own father
// drowned the week he turned ten; he hid in the net loft that day, never jumped, and in forty years in boats never
// learned to swim. Nobody knows. ([Brave]) He jumps with his son ('jump'), tells him everything first ('tell'), or
// stands at the iron ring with a rope ('ring').

const TILE = 'ctTile', JUMP = 'ctJump';
const T = TOWNS.cala;
const RAFEL = { x: T.x - 3.5, z: T.z - 4.5 }, TXELL = { x: T.x + 2.5, z: T.z - 11.5 }, WALL = { x: T.x - 4.2, z: T.z - 8.5 };
const MARTI = { x: T.x - 0.5, z: T.z - 21.5 }, LLUIS = { x: T.x + 3.5, z: T.z - 16.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ The Blank Tile

const rafel: DialogueTree = {
  start: (g) => {
    const s = at(g, TILE);
    if (!s) return 'r1';
    if (s === 'choose') return 'k1';
    if (s === 'done') return 'after';
    return 'rW';
  },
  nodes: {
    r1: narr('An old man with blue paint ground into his knuckles, sitting by the tile wall with a brush and a blank tile on his knee.', { next: 'r2' }),
    r2: n('Rafel Sastre. I’ve painted a hundred and twelve of these. Every boat built in Cala Roja. The Pujols’ new one goes in on the morning tide.', { next: 'r3' }),
    r3: n('Her colours are done. Her name isn’t. Nuria wants her named for Enric. Txell, who’ll skipper her, says no.', { next: 'r4' }),
    r4: n('You don’t launch a boat with a blank tile. Not in Cala. Talk to them, would you? They’ve stopped talking to each other.', {
      options: [{ text: 'I’ll talk to them.', effect: (g) => g.setStage(TILE, 'txell') }, { text: 'Not now.' }],
    }),
    rW: n((g) => {
      const s = at(g, TILE);
      if (s === 'txell') return 'Txell’s on the slip with the new boat. Mind the hammer.';
      if (s === 'nuria') return 'Nuria’s at her racks. She’ll talk to you. She won’t stop.';
      return 'The wall’s right there. Read it. Every one of them is named for somebody.';
    }),
    k1: n('Well? I’ve the brush wet and the tide won’t wait.', {
      options: [
        {
          text: 'Paint ENRIC. Let the quay say his name every evening.',
          moral: { id: 'ctTile:enric', tr: { loyalty: 1, compassion: 1 }, npc: { cr_rafel: 5, nuria_pujol: 20, cr_txell: -15 } },
          effect: (g) => g.setFlag(TILE, 'enric'), next: 'ke1',
        },
        {
          text: 'Txell sails her. Txell names her.',
          moral: { id: 'ctTile:txell', tr: { honesty: 1 }, npc: { cr_rafel: 5, nuria_pujol: -15, cr_txell: 20 } },
          effect: (g) => g.setFlag(TILE, 'txell'), next: 'kt1',
        },
        {
          text: 'Paint TORNADA. Come Home. Take it to them both.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'ctTile:tornada', a: 3, tr: { compassion: 2, generosity: 1 }, npc: { cr_rafel: 15, nuria_pujol: 15, cr_txell: 15 }, note: 'Found a name for a Cala Roja boat that a drowned man’s mother and his widow could both stand on the slip for.' },
          effect: (g) => g.setFlag(TILE, 'tornada'), next: 'kn1',
        },
      ],
    }),
    ke1: narr('Rafel paints ENRIC in blue. On the morning tide Txell takes her out without looking at the tile.', { next: 'ke2' }),
    ke2: narr('At dusk the quay hails her by name as she comes in. Nuria is on the quay every evening now, to hear it.', { effect: finish(TILE, 60) }),
    kt1: narr('Txell names her MATINADA, for the hour the boats go out. Rafel paints it. Nuria doesn’t come down to the launch.', { next: 'kt2' }),
    kt2: narr('That night Rafel finds a sprig of rosemary tucked behind the Gavina’s tile, against the black corner.', { effect: finish(TILE, 60) }),
    kn1: narr('Rafel climbs to the Pujols’ door with the tile and the brush. You don’t hear what’s said. It takes an hour.', { next: 'kn2' }),
    kn2: narr('On the morning tide TORNADA goes into the water, blue and yellow, with Nuria and Txell both on the slip, not quite touching.', { effect: finish(TILE, 80) }),
    after: n((g) => {
      const f = g.flag(TILE);
      if (f === 'enric') return 'A hundred and thirteen. That’s the first one I’ve painted with somebody crying over my shoulder. Two somebodies.';
      if (f === 'txell') return 'Matinada. Good name. Nuria will come round. Or she won’t. Tiles last longer than quarrels.';
      return 'Tornada, twice on one wall. The old one was for a man who came home. I’ve told them that. They both pretend not to have heard.';
    }),
  },
};

const txell: DialogueTree = {
  start: (g) => (at(g, TILE) === 'txell' ? 't1' : at(g, TILE) === 'done' ? 'after' : 't0'),
  nodes: {
    t0: n('Txell Pujol. Mind the slip. It’s greased.'),
    t1: narr('A lean woman caulking the seams of a new blue-and-yellow boat on the slip, hammering harder than the work needs.', { next: 't2' }),
    t2: n('Txell Pujol. Enric went down with the Gavina six years ago. I’ll skipper this one. I won’t sail his name every morning.', { next: 't3' }),
    t3: n('Every time the quay hailed her, I’d hear it. Nuria can have his name on her racks. Not on my boat.', { effect: (g) => g.setStage(TILE, 'nuria') }),
    after: n((g) => {
      const f = g.flag(TILE);
      if (f === 'enric') return 'They hail her every evening. Enric, Enric. I answer. You get used to it. You don’t.';
      if (f === 'txell') return 'Matinada sails sweet. Nuria will speak to me again by the feast. Probably.';
      return 'Come Home. Every evening I do. It’s a good thing to be told.';
    }),
  },
};

const nuriaNodes: Record<string, DNode> = {
  nu1: n('Enric’s tile is on that wall with a black corner. Six years, and his name is nowhere else in this town. Nowhere I can touch.', { next: 'nu2' }),
  nu2: n('Txell thinks I want to drown her in him. I want somebody on that quay to say his name out loud once a day.', { next: 'nu3' }),
  nu3: n('Go and read the wall. Every boat on it is named for somebody. Then tell Rafel what you think.', { effect: (g) => g.setStage(TILE, 'wall') }),
};

// ================================================================ Off La Roja

const marti: DialogueTree = {
  start: (g) => {
    const s = at(g, JUMP);
    if (!s) return 'm1';
    if (s === 'done') return 'after';
    return 'mW';
  },
  nodes: {
    m1: narr('A skinny boy sitting at the foot of the red rock, counting the worn foot-hollows up its side under his breath.', { next: 'm2' }),
    m2: n('Martí Ferrà. I’m ten tomorrow. Tomorrow I jump off La Roja into the basin. Everybody does.', { next: 'm3' }),
    m3: n('Da won’t come and watch. He says he’s mending. He’s always mending when it’s anything at the rock.', { next: 'm4' }),
    m4: n('He’s on the quay with the nets. Will you ask him? He won’t tell me. He might tell you.', {
      options: [{ text: 'I’ll ask him.', effect: (g) => g.setStage(JUMP, 'lluis') }, { text: 'Not now.' }],
    }),
    mW: n('Twenty-two hollows to the top. I’ve counted them every day this week.'),
    after: n((g) => {
      const f = g.flag(JUMP);
      if (f === 'jump') return 'Da can’t swim! Did you know? He jumped anyway. He’s learning now. He’s terrible.';
      if (f === 'tell') return 'Da told me a secret. I’m not telling you what it is. I think you already know.';
      return 'Da held the rope at the ring. I didn’t need it. I took it anyway, so he’d have something to do.';
    }),
  },
};

const lluis: DialogueTree = {
  start: (g) => (at(g, JUMP) === 'lluis' ? 'l1' : at(g, JUMP) === 'done' ? 'after' : 'l0'),
  nodes: {
    l0: n('Lluís Ferrà. Nets. If you’ve a net, I’ll mend it.'),
    l1: narr('A big quiet man mending nets on the quay, sitting with his back to the rock.', { next: 'l2' }),
    l2: n('Martí sent you. He’s a good boy. He’s right, too. I won’t watch.', { next: 'l3' }),
    l3: n('My father drowned the week I turned ten. I never jumped. I hid in the net loft all that day, and nobody noticed.', { next: 'l4' }),
    l4: n('Forty years in boats, and I never learned to swim. Nobody knows. Not even his mother.', { next: 'l5' }),
    l5: n('So. What does a man tell his son?', {
      options: [
        {
          text: 'Nothing. Climb up with him tomorrow and jump. I’ll be at the iron ring.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'ctJump:jump', a: 3, tr: { courage: 2 }, npc: { cr_lluis: 20, cr_marti: 25 }, note: 'Talked a Cala Roja fisherman who can’t swim into jumping off La Roja with his son on the boy’s tenth birthday.' },
          effect: (g) => g.setFlag(JUMP, 'jump'), next: 'kj1',
        },
        {
          text: 'Tell him tonight. All of it. Then come and watch.',
          moral: { id: 'ctJump:tell', tr: { honesty: 2 }, npc: { cr_lluis: 10, cr_marti: 15 } },
          effect: (g) => g.setFlag(JUMP, 'tell'), next: 'kt1',
        },
        {
          text: 'Stand at the iron ring with a rope. You’ll be there. That’s enough.',
          moral: { id: 'ctJump:ring', tr: { compassion: 2 }, npc: { cr_lluis: 15, cr_marti: 15 } },
          effect: (g) => g.setFlag(JUMP, 'ring'), next: 'kr1',
        },
      ],
    }),
    kj1: narr('At noon the whole quay watches Lluís Ferrà climb La Roja in his boots, take his son’s hand, and step off.', { next: 'kj2' }),
    kj2: narr('He comes up spluttering. Martí tows him to the iron ring, laughing so hard he swallows half the basin.', { effect: finish(JUMP, 70) }),
    kt1: narr('That night Lluís tells Martí on the step, with the door shut. In the morning he’s at the foot of the rock.', { next: 'kt2' }),
    kt2: narr('Martí jumps clean. When he comes up, he looks for his father first. Lluís is there.', { effect: finish(JUMP, 60) }),
    kr1: narr('At noon Lluís stands at the iron ring with a coil of rope, the only man on the quay with his boots on.', { next: 'kr2' }),
    kr2: narr('Martí jumps, comes up, and swims straight past the ring to his father. He doesn’t need the rope. He takes it anyway.', { effect: finish(JUMP, 60) }),
    after: n((g) => {
      const f = g.flag(JUMP);
      if (f === 'jump') return 'Swallowed half the basin. Martí’s teaching me now, mornings, before the boats. He shouts a lot.';
      if (f === 'tell') return 'He said, is that all? Is that all, Da? Ten years old. Forty years I carried it.';
      return 'I held the rope. He took it. I’ll take that.';
    }),
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [TILE]: {
    id: TILE, name: 'The Blank Tile', region: 'bright', depth: 'quest',
    notes: (g, s) => {
      if (s === 'txell') return 'The Pujols’ new boat goes in on the morning tide, and Rafel Sastre can’t paint her tile until somebody names her. Talk to Txell Pujol, who’ll skipper her.';
      if (s === 'nuria') return 'Txell won’t sail her drowned husband’s name every morning. His mother, Nuria Pujol, wants her named for him. Talk to Nuria at her racks.';
      if (s === 'wall') return 'Nuria wants somebody to say Enric’s name aloud once a day. She says read the tile wall, then tell Rafel.';
      if (s === 'choose') return 'The Gavina’s tile has a black corner. Further along, a faded old one: TORNADA, Come Home. Tell Rafel what to paint.';
      const f = g.flag(TILE);
      return f === 'enric' ? 'The Pujols’ new boat is the Enric. The quay hails her by name every evening.'
        : f === 'txell' ? 'Txell named the Pujols’ new boat Matinada. Nuria didn’t come to the launch.'
        : 'The Pujols’ new boat is the Tornada. Nuria and Txell both stood on the slip.';
    },
    objectives: (_g, s) => (s === 'txell' ? [{ text: 'Talk to Txell Pujol on the slip', marker: 'cr_txell' }]
      : s === 'nuria' ? [{ text: 'Talk to Nuria Pujol at her racks', marker: 'nuria_pujol' }]
      : s === 'wall' ? [{ text: 'Read the boat tiles at the head of the quay', marker: 'ctTileWall' }]
      : s === 'choose' ? [{ text: 'Tell Rafel Sastre what to paint', marker: 'cr_rafel' }] : []),
    marks: (_g, s): Marks => (!s ? { cr_rafel: '!' } : s === 'txell' ? { cr_txell: '?' } : s === 'nuria' ? { nuria_pujol: '?' } : s === 'choose' ? { cr_rafel: '?' } : {}),
    walk: { cast: ['cr_rafel', 'cr_txell', 'nuria_pujol'] },
  },
  [JUMP]: {
    id: JUMP, name: 'Off La Roja', region: 'bright', depth: 'quest',
    notes: (g, s) => {
      if (s === 'lluis') return 'Martí Ferrà turns ten tomorrow and jumps off La Roja into the basin, like every child in Cala. His father won’t come to watch. Lluís mends nets on the quay.';
      const f = g.flag(JUMP);
      return f === 'jump' ? 'Lluís Ferrà can’t swim. He jumped off La Roja with his son anyway, and Martí towed him to the ring.'
        : f === 'tell' ? 'Lluís told Martí the truth the night before, and watched him jump.'
        : 'Lluís stood at the iron ring with a rope while Martí jumped.';
    },
    objectives: (_g, s) => (s === 'lluis' ? [{ text: 'Ask Lluís Ferrà on the quay', marker: 'cr_lluis' }] : []),
    marks: (_g, s): Marks => (!s ? { cr_marti: '!' } : s === 'lluis' ? { cr_lluis: '?' } : {}),
    walk: { cast: ['cr_marti', 'cr_lluis'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'ctTileWall', x: WALL.x, z: WALL.z, label: 'Read the boat tiles', radius: 2.4, look: 'none',
    when: (g) => at(g, TILE) === 'wall',
    use: (g) => { g.setStage(TILE, 'choose'); g.toast('GAVINA, blue and yellow, one corner black. Further along, a faded old tile: TORNADA, “Come Home”. No black corner on that one.'); } },
];

const L = { skin: '#c8885a', eyes: '#3a2a1e', boots: '#3a2a1e' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'cr_rafel', name: 'Rafel Sastre', title: 'Paints the boat tiles, Cala Roja', look: { ...L, hair: '#d8d4cc', hairStyle: 3, facial: 3, tunic: '#e8e0d0', trim: '#2a5a9a', trousers: '#4a4a4a', build: 0.85, age: 0.85 },
    schedule: [{ from: 7, to: 20, at: [RAFEL.x, RAFEL.z], face: [WALL.x, WALL.z], anim: 'seated' }], barks: ['A hundred and twelve.', 'Blue on white.'] },
  { land: 'morrow', id: 'cr_txell', name: 'Txell Pujol', title: 'Skipper, Cala Roja', look: { ...L, frame: 'f', hair: '#1e1610', hairStyle: 2, tunic: '#d8c870', trim: '#2a5a9a', trousers: '#3a3a3a', lashes: true, build: 0.9, age: 0.35 },
    schedule: [{ from: 6, to: 20, at: [TXELL.x, TXELL.z], face: [TXELL.x + 3, TXELL.z], anim: 'idle' }], barks: ['Mind the slip.'] },
  { land: 'morrow', id: 'cr_marti', name: 'Martí Ferrà', title: 'Nearly ten', look: { ...L, hair: '#2a1e16', hairStyle: 1, tunic: '#a8382c', trim: '#e8e0d0', trousers: '#4a4a5a', build: 0.65, height: 0.75, age: 0.08 },
    schedule: [{ from: 8, to: 20, at: [MARTI.x, MARTI.z], face: [MARTI.x - 2, MARTI.z - 3], anim: 'seated' }], barks: ['Twenty-two hollows.', 'Tomorrow.'] },
  { land: 'morrow', id: 'cr_lluis', name: 'Lluís Ferrà', title: 'Mends nets, Cala Roja', look: { ...L, hair: '#3a2a1e', hairStyle: 1, facial: 5, tunic: '#5a6a7a', trim: '#2a2a2a', trousers: '#3a3a3a', build: 1.25, age: 0.45 },
    schedule: [{ from: 6, to: 20, at: [LLUIS.x, LLUIS.z], face: [LLUIS.x + 3, LLUIS.z + 3], anim: 'seated' }], barks: ['Nets.', 'Not the rock.'] },
];

export const CALA_TALES: RegionContent = {
  id: 'calaTales',
  npcs: NPCS,
  dialogue: { cr_rafel: rafel, cr_txell: txell, cr_marti: marti, cr_lluis: lluis },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'nuria_pujol', (g) => (at(g, TILE) === 'nuria' ? 'nu1' : undefined), nuriaNodes);
  },
};
