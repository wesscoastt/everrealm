import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import { SALT_FLOOR, SALT_HULLS } from '../../world/morrow';

// One more of Saltpenny Key's own stories (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md), in the Leaning Mast. The Constancy was the first ship Ysolde Gale ever took (data/monuments.ts,
// spfigure); Dinah Lowry has copied more of Gale's log than Gale wrote (saltpenny.ts).
//
// spSong, THE NINTH VERSE (Róisín Carrick, a deckhand, outside the Leaning Mast): every Saturday the Mast sings The
// Constancy, nine verses, and the ninth says her great-grandfather Hob Carrick ran below when Gale boarded. She has never
// been inside on a Saturday. Lorcan Haverty, who sings it, had it from the man he had it from: ask the log, not the song.
// Dinah's copy of Gale's log: the Constancy's gunner lit the slow match to the magazine and ran, and Carrick went below
// after it and cut the match a hand from the powder. Both ships would have gone. Lorcan sings the verse right ('verse'),
// ([Brave]) Róisín stands on a bench and sings it herself ('sing'), or she keeps the page and lets the song be ('keep').

const SONG = 'spSong';
const H = SALT_HULLS, F = SALT_FLOOR;
const zc = (h: { z: number }) => h.z + 0.5;
const ROISIN = { x: H.mast.x - 3.5, z: zc(H.mast) + 1.5 }, LORCAN = { x: H.mast.x + 6.5, z: zc(H.mast) + 2.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(SONG, 'done'); };

const roisin: DialogueTree = {
  start: (g) => {
    const s = at(g, SONG);
    if (!s) return 'r1';
    if (s === 'choose') return 'k1';
    if (s === 'done') return 'after';
    return 'rW';
  },
  nodes: {
    r1: narr('A young deckhand with tar to the elbows, sitting on a bollard outside the Leaning Mast and very carefully not looking at the door.', { next: 'r2' }),
    r2: n('Róisín Carrick. Saturdays they sing The Constancy in there. Nine verses. The ninth says my great-grandad Hob ran below when Gale boarded.', { next: 'r3' }),
    r3: n('Ran below. Hid. Everybody on the key knows the verse. I’ve never once been in the Mast on a Saturday.', { next: 'r4' }),
    r4: n('Lorcan Haverty sings it. He says a song’s true or it’s nothing. Will you ask him where the ninth verse came from?', {
      options: [{ text: 'I’ll ask him.', effect: (g) => g.setStage(SONG, 'lorcan') }, { text: 'Not now.' }],
    }),
    rW: n((g) => (at(g, SONG) === 'lorcan' ? 'Lorcan’s inside, by the stove. He’s always by the stove.' : 'Dinah Lowry? In the Mercy’s hold. She won’t talk to you unless you can read a map.')),
    k1: narr('You tell Róisín what Gale wrote. She reads the copy twice, her lips moving, then folds it very small.', { next: 'k2' }),
    k2: n('A hand from the powder. And they’ve sung him a coward for sixty years.', { next: 'k3' }),
    k3: n('So. It’s Saturday tonight.', {
      options: [
        {
          text: 'Give the page to Lorcan. Let him sing the ninth verse right.',
          moral: { id: 'spSong:verse', tr: { honesty: 2 }, npc: { sp_roisin: 15, sp_lorcan: 10 } },
          effect: (g) => g.setFlag(SONG, 'verse'), next: 'kv1',
        },
        {
          text: 'Sing it yourself. Stand on a bench in the Mast and sing it right.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'spSong:sing', a: 3, tr: { courage: 2, honesty: 1 }, npc: { sp_roisin: 25, sp_lorcan: 15 }, note: 'Got a Saltpenny deckhand up on a bench in the Leaning Mast to sing her great-grandfather’s verse the way Gale’s log tells it.' },
          effect: (g) => g.setFlag(SONG, 'sing'), next: 'ks1',
        },
        {
          text: 'Keep the page. You know what he did. Let the song be theirs.',
          moral: { id: 'spSong:keep', tr: { compassion: 1, loyalty: 1 }, npc: { sp_roisin: 10 } },
          effect: (g) => g.setFlag(SONG, 'keep'), next: 'kq1',
        },
      ],
    }),
    kv1: narr('On Saturday Lorcan Haverty stops before the ninth verse and tells the room about the slow match. Then he sings it new.', { next: 'kv2' }),
    kv2: narr('Nobody joins in on the new verse the first Saturday. By the third, the whole Mast does, and Róisín is in there singing with them.', { effect: finish(60) }),
    ks1: narr('On Saturday Róisín Carrick climbs onto a bench in the Leaning Mast, tar still on her hands, and sings the ninth verse as the log tells it.', { next: 'ks2' }),
    ks2: narr('Her voice cracks on the second line. By the fourth, Lorcan is playing for her on a fiddle nobody in the Mast has heard in years.', { effect: finish(80) }),
    kq1: n('You’re right. It’s their song. I know what he did. That’s mine.', { next: 'kq2' }),
    kq2: narr('That Saturday she goes into the Mast for the first time in her life, and sits through the ninth verse with her chin up.', { effect: finish(50) }),
    after: n((g) => {
      const f = g.flag(SONG);
      if (f === 'verse') return 'There’s a new ninth verse. It doesn’t scan. Lorcan says it will, once enough people have sung it wrong.';
      if (f === 'sing') return 'They make me sing the ninth now. Every Saturday. I’ve got tar on every bench in there.';
      return 'They still sing he ran. I sing along. I know where he ran to.';
    }),
  },
};

const lorcan: DialogueTree = {
  start: (g) => (at(g, SONG) === 'lorcan' ? 'l1' : at(g, SONG) === 'done' ? 'after' : 'l0'),
  nodes: {
    l0: n('Lorcan Haverty. I sing Saturdays. The rest of the week I listen.'),
    l1: narr('An old man by the stove with a fiddle across his knees that he doesn’t seem to play, and a voice like a rope being hauled.', { next: 'l2' }),
    l2: n('The ninth verse? I had it off the man I had it off. Uzzell made the first of it, Gale’s mate. Gale’s own crew sang it.', { next: 'l3' }),
    l3: n('A song’s true or it’s nothing. But songs get worn, like steps. If you want what Carrick did, ask the log, not me.', { next: 'l4' }),
    l4: n('Dinah Lowry has copied more of Gale’s log than Gale ever wrote. She’s in the Mercy’s hold.', { effect: (g) => g.setStage(SONG, 'log') }),
    after: n((g) => {
      const f = g.flag(SONG);
      if (f === 'sing') return 'I took the fiddle down for her. My fingers remembered. I didn’t think they would.';
      if (f === 'verse') return 'Sixty years I sang it wrong. Nobody told me. Nobody asked.';
      return 'Somebody’s been sitting through the ninth verse with her chin up. I sing it softer now. I don’t know why.';
    }),
  },
};

const dinahNodes: Record<string, DNode> = {
  ds1: n('The Constancy? First ship Gale ever took. I’ve that page. Sit down and read it with me, and don’t touch it.', { next: 'ds2' }),
  ds2: narr('In Gale’s square hand: Boarded. Their gunner put the slow match to the magazine and ran. Carrick below after it.', { next: 'ds3' }),
  ds3: narr('Carrick cut the match a hand from the powder. Both ships would have gone. Carrick to have a double share.', { next: 'ds4' }),
  ds4: n('He didn’t run below to hide. He ran below to the powder. Somebody got the verse wrong, a long time ago. Here. A copy.', { effect: (g) => g.setStage(SONG, 'choose') }),
};

const quests: Record<string, QuestDef> = {
  [SONG]: {
    id: SONG, name: 'The Ninth Verse', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => {
      if (s === 'lorcan') return 'The Leaning Mast’s Saturday song says Róisín Carrick’s great-grandfather Hob ran below when Ysolde Gale boarded the Constancy. Ask Lorcan Haverty, who sings it.';
      if (s === 'log') return 'Lorcan had the verse from the man he had it from. He says to ask Gale’s log: Dinah Lowry, in the Mercy’s hold.';
      if (s === 'choose') return 'Gale’s log: Carrick went below after a lit slow match and cut it a hand from the powder. Take the copy to Róisín.';
      const f = g.flag(SONG);
      return f === 'verse' ? 'Lorcan Haverty sings the ninth verse new now, the way Gale wrote it.'
        : f === 'sing' ? 'Róisín Carrick sang the ninth verse herself, standing on a bench in the Leaning Mast.'
        : 'Róisín kept the page. The Mast still sings that Hob Carrick ran.';
    },
    objectives: (_g, s) => (s === 'lorcan' ? [{ text: 'Ask Lorcan Haverty in the Leaning Mast', marker: 'sp_lorcan' }]
      : s === 'log' ? [{ text: 'Ask Dinah Lowry for Gale’s log', marker: 'dinah_lowry' }]
      : s === 'choose' ? [{ text: 'Take the copy to Róisín Carrick', marker: 'sp_roisin' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_roisin: '!' } : s === 'lorcan' ? { sp_lorcan: '?' } : s === 'log' ? { dinah_lowry: '?' } : s === 'choose' ? { sp_roisin: '?' } : {}),
    walk: { cast: ['sp_roisin', 'sp_lorcan', 'dinah_lowry'] },
  },
};

const B = { skin: '#b0784a', eyes: '#3a2a1e', boots: '#1e1a16' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'sp_roisin', name: 'Róisín Carrick', title: 'Deckhand, Saltpenny', look: { ...B, skin: '#e0b090', frame: 'f', hair: '#a04a1e', hairStyle: 2, tunic: '#3a4a5a', trim: '#1e1e1e', trousers: '#2a2a30', lashes: true, build: 0.9, age: 0.2 },
    schedule: [{ from: 0, to: 24, at: [ROISIN.x, ROISIN.z], y: F, face: [ROISIN.x - 3, ROISIN.z], anim: 'seated' }], barks: ['Not on a Saturday.', 'Nine verses.'] },
  { land: 'morrow', id: 'sp_lorcan', name: 'Lorcan Haverty', title: 'Sings at the Leaning Mast', look: { ...B, hair: '#c8c4bc', hairStyle: 3, facial: 4, tunic: '#4a3a2a', trim: '#8a6a3a', trousers: '#2a2a2a', hat: 'wide', hatColor: '#2a2a2a', build: 0.95, age: 0.85 },
    schedule: [{ from: 0, to: 24, at: [LORCAN.x, LORCAN.z], y: F, face: [LORCAN.x - 3, LORCAN.z], anim: 'seated' }], barks: ['True, or nothing.', 'Saturdays.'] },
];

export const SALTPENNY_SONG: RegionContent = {
  id: 'saltpennySong',
  npcs: NPCS,
  dialogue: { sp_roisin: roisin, sp_lorcan: lorcan },
  quests,
  things: [],
  hooks: (D) => {
    hook(D, 'dinah_lowry', (g) => (at(g, SONG) === 'log' ? 'ds1' : undefined), dinahNodes);
  },
};
