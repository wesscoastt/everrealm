import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { SALTPENNY } from '../../world/morrow';

// Two more of Saltpenny Key's own stories (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md). Both sit on the Long Walk by the key's landmarks (data/monuments.ts): the captains' oars,
// where a captain who brought every crew home gets a ring burnt under her name, and the Constancy, the figurehead whose
// tin cup the Brethren fill for the families of crews that don't come back.
//
// spOar, A RING UNDER THE NAME (Bridie Drury, at the oar rack): forty-one years master of the Dervla, every crew home,
// and tomorrow she hands the ship to her mate. Tonight the Table burns her ring. Fetch the iron from Ned Vey, who asks
// you to look in on Ina Marten at the net loft: her brother Senan sailed with Bridie, and the book says he paid off at
// Callis. Ina has written to Callis every year for twenty-two years. Bridie, asked, tells it: Senan went over the side
// in the long squall off the Teeth, seventeen, and she wrote him paid off because she wanted the ring. Burn the ring and
// keep it quiet ('burn'), have her climb to the net loft and tell Ina ('tell'), or ([Honest]) cut his name on her own
// blade under hers, no ring, and let the Table read it ('blade').
//
// spCup, THE CONSTANCY'S CUP (Breda Hennessy, by the figurehead): widows watch the cup, and it has come up short three
// months running, a few coppers a night; the key says it's Breda. Sit up with her: the thief is Shona Garvey, ten, whose
// father went out with the Key wreckers on Pryce's black money and never came back. Wreckers aren't Brethren, so the cup
// isn't for them. Breda makes the coppers up herself and looks away ('breda'), tells Ned and the Garveys go out on the
// next packet ('ned'), or ([Honest]) they take the girl to Ned together and ask for the Garveys on the list ('list').

const OAR = 'spOar', CUP = 'spCup';
const cx = SALTPENNY.x, cz = SALTPENNY.z;
const BRIDIE = { x: cx + 104.5, z: cz + 1.5 }, INA = { x: cx + 60.5, z: cz - 70.5 };
const BREDA = { x: cx + 90.5, z: cz - 1.5 }, CUPSPOT = { x: cx + 93, z: cz - 1 }, SHONA = { x: cx + 70.5, z: cz + 53.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ A Ring Under the Name

const bridie: DialogueTree = {
  start: (g) => {
    const s = at(g, OAR);
    if (!s) return 'b1';
    if (s === 'iron' || s === 'ina') return 'bW';
    if (s === 'choose') return 'k1';
    return 'after';
  },
  nodes: {
    b1: narr('A small grey woman in a captain’s coat gone green at the seams, standing at the oar rack with her hand flat on one blade.', { next: 'b2' }),
    b2: n('Bridie Drury. Forty-one years master of the Dervla. Tomorrow she’s my mate’s. Tonight the Table burns my ring, if I bring them the iron.', { next: 'b3' }),
    b3: n('Every crew home, forty-one years. Not many rings in this rack. Ned Vey keeps the iron at the Captains’ Table. My knees won’t take the walk.', {
      options: [{ text: 'I’ll fetch it.', effect: (g) => g.setStage(OAR, 'iron') }, { text: 'Not now.' }],
    }),
    bW: n('The iron. Ned Vey, at the Captains’ Table. Before the tide turns, if you can.'),
    k1: narr('Bridie takes the iron and turns it over in her hands. When you say Senan Marten’s name, she stops turning it.', { next: 'k2' }),
    k2: n('The long squall, off the Teeth. A sea came over the waist. He was there, and then he wasn’t. Seventeen.', { next: 'k3' }),
    k3: n('I wrote him paid off at Callis. I wanted the ring more than I’ve wanted anything. Then it was a year on, and too late.', { next: 'k4' }),
    k4: n('Twenty-two years she’s written to Callis. So. You brought the iron. What do I do with it?', {
      options: [
        {
          text: 'Burn the ring. He’s gone either way. Ina can keep her hope.',
          moral: { id: 'spOar:burn', tr: { deception: 2 }, npc: { sp_bridie: 15 } },
          effect: (g) => g.setFlag(OAR, 'burn'), next: 'kb1',
        },
        {
          text: 'Put the iron down. Go up to the net loft and tell Ina yourself.',
          moral: { id: 'spOar:tell', a: 3, tr: { honesty: 2, courage: 1 }, npc: { sp_bridie: -5, sp_ina: 20 }, note: 'Made a Saltpenny captain tell a woman how her brother drowned, twenty-two years after she wrote him paid off.' },
          effect: (g) => g.setFlag(OAR, 'tell'), next: 'kt1',
        },
        {
          text: 'Cut his name on your blade, under yours. No ring. Let the Table read it.',
          need: { trait: { honesty: [57, 100] } },
          moral: { id: 'spOar:blade', a: 3, tr: { honesty: 3 }, rep: { brethren: 2 }, npc: { sp_bridie: 10, sp_ina: 15 }, note: 'Had a Saltpenny captain cut a drowned boy’s name on her oar where her ring would have gone.' },
          effect: (g) => g.setFlag(OAR, 'blade'), next: 'kd1',
        },
      ],
    }),
    kb1: narr('At dusk the Table gathers at the rack. Ned burns the ring under BRIDIE DRURY, and the captains bang their cups on the rail.', { next: 'kb2' }),
    kb2: narr('Bridie doesn’t look up at the net loft once. Up on the lane, Ina’s lamp burns late, the way it always does.', { effect: finish(OAR, 60) }),
    kt1: narr('Bridie leaves the iron on the rack and climbs to the net loft. The door shuts behind her. It stays shut a long time.', { next: 'kt2' }),
    kt2: narr('In the morning Ina comes down to the rack with a knife. She scratches SENAN on Bridie’s blade, small, and goes back up.', { effect: finish(OAR, 80) }),
    kd1: narr('Bridie takes a knife to her own blade, under her name: SENAN MARTEN, 17, THE LONG SQUALL. Then she sends for the Table.', { next: 'kd2' }),
    kd2: narr('No ring. Ned reads the blade aloud. Nobody bangs a cup. Up on the lane, Ina Marten stands in her doorway and listens.', { effect: finish(OAR, 80) }),
    after: n((g) => {
      const f = g.flag(OAR);
      if (f === 'burn') return 'The ring’s there. I touch it going past, every morning. It’s always cold.';
      if (f === 'tell') return 'Ina doesn’t speak to me. She left her scratch on my blade, though. That’s more than anybody’s said to me in years.';
      return 'Young captains stop at my blade and read it. Then they go and count their crews. That’s worth more than a ring.';
    }),
  },
};

const ina: DialogueTree = {
  start: (g) => {
    const s = at(g, OAR);
    if (s === 'ina') return 'i1';
    if (s === 'choose') return 'iW';
    if (s === 'done') return 'after';
    return 'i0';
  },
  nodes: {
    i0: n('Nets mended, a penny a fathom. Ask anybody on the key.'),
    i1: narr('A woman of fifty with a netting needle going in and out faster than you can follow. She doesn’t look up.', { next: 'i2' }),
    i2: n('You’re taking the iron to Bridie Drury. Ask her something for me. She won’t answer me. She looks at the sea.', { next: 'i3' }),
    i3: n('My brother Senan paid off the Dervla at Callis, twenty-two years back. Her book says so. He never wrote. Senan wrote to everybody.', { next: 'i4' }),
    i4: n('Ask her where he went after. That’s all. Where he went.', { effect: (g) => g.setStage(OAR, 'choose') }),
    iW: n('Ask her where Senan went. She’ll know. She knows every man she ever paid.'),
    after: n((g) => {
      const f = g.flag(OAR);
      if (f === 'burn') return 'She told you she didn’t know? Up the coast, maybe. I’ll write up the coast, then.';
      if (f === 'tell') return 'Seventeen. Off the Teeth. I think I knew. You write to Callis twenty-two years, you know. You just want somebody to say it.';
      return 'His name’s on her blade, where the captains see it. That’s more than the sea gave him. It’ll do.';
    }),
  },
};

const nedOar: Record<string, DNode> = {
  oi1: n('Bridie’s ring? Forty-one years, every crew home. Her book says so. Here.', { next: 'oi2' }),
  oi2: narr('He hands you a short iron with a ring cast on the end, black with old burning.', { next: 'oi3' }),
  oi3: n('Ina Marten at the net loft. Her brother sailed with Bridie, and the book says he paid off at Callis. Ina’s written there every year since.', { next: 'oi4' }),
  oi4: n('Never an answer. Go by the net loft on your way. She’ll want to know the ring’s being burnt.', { effect: (g) => g.setStage(OAR, 'ina') }),
};

// ================================================================ The Constancy's Cup

const breda: DialogueTree = {
  start: (g) => {
    const s = at(g, CUP);
    if (!s) return 'm1';
    if (s === 'watch' || s === 'den') return 'mW';
    if (s === 'choose') return 'k1';
    return 'after';
  },
  nodes: {
    m1: narr('A broad woman with a cudgel across her knees and a shawl over her head, sitting on a crate by the figurehead.', { next: 'm2' }),
    m2: n('Breda Hennessy. My man’s crew went down off the Teeth, so I watch the cup. Widows watch it. That’s the custom.', { next: 'm3' }),
    m3: n('Ned counts it out once a month for the families. Three months now it’s come up short. Not much. A few coppers a night.', { next: 'm4' }),
    m4: n('They’re saying it’s me. I’ll sit up tonight, but my eyes aren’t what they were. Will you watch with me?', {
      options: [{ text: 'I’ll watch.', effect: (g) => g.setStage(CUP, 'watch') }, { text: 'Not now.' }],
    }),
    mW: n((g) => (at(g, CUP) === 'watch' ? 'Sit where you can see the cup. Keep still. Whoever it is, they’re quick.' : 'South, you said? Go after them. I’ll keep the cup.')),
    k1: narr('Breda hears you out without a word. Then she looks south towards the lane, and back at the cup.', { next: 'k2' }),
    k2: n('Garvey. He went out with the wreckers. Took Pryce’s money to run black past our own captains. And now his girl’s at our cup.', { next: 'k3' }),
    k3: n('Well. You saw her, not me. What do I tell Ned?', {
      options: [
        {
          text: 'Tell Ned nothing. Make the coppers up yourself, and let her keep coming.',
          moral: { id: 'spCup:breda', tr: { compassion: 2, generosity: 1 }, npc: { sp_breda: 10, sp_shona: 20 } },
          effect: (g) => g.setFlag(CUP, 'breda'), next: 'km1',
        },
        {
          text: 'Tell Ned. The cup’s for Brethren families. That’s the Table’s law.',
          moral: { id: 'spCup:ned', tr: { loyalty: 2, cruelty: 1 }, rep: { brethren: 2 }, npc: { sp_breda: 5, sp_shona: -25 } },
          effect: (g) => g.setFlag(CUP, 'ned'), next: 'kn1',
        },
        {
          text: 'Take her to Ned together, and ask him to put the Garveys on the list.',
          need: { trait: { honesty: [57, 100] } },
          moral: { id: 'spCup:list', a: 3, tr: { honesty: 2, courage: 1 }, npc: { sp_breda: 15, sp_shona: 20 }, note: 'Stood with a Saltpenny widow and asked the Brethren to put a drowned wrecker’s family on the Constancy’s cup.' },
          effect: (g) => g.setFlag(CUP, 'list'), next: 'kl1',
        },
      ],
    }),
    km1: narr('After that, Breda drops three coppers of her own in the cup at dusk, and looks the other way at midnight.', { next: 'km2' }),
    km2: n('My man would have done the same. He was soft. Everybody said so. I married him for it.', { effect: finish(CUP, 60) }),
    kn1: narr('Ned hears it and sends for the girl’s mother. The Garveys go out on the next packet to Callis, with what they can carry.', { next: 'kn2' }),
    kn2: n('The cup comes up right now. I count it twice a night. It doesn’t help me sleep.', { effect: finish(CUP, 60) }),
    kl1: narr('Ned Vey listens to all of it, then to the girl, then sits a long time with his hand over his mouth.', { next: 'kl2' }),
    kl2: narr('At the next Table he puts it to the captains. It carries by two cups. GARVEY goes on the list, last, in Ned’s own hand.', { effect: finish(CUP, 80) }),
    after: n((g) => {
      const f = g.flag(CUP);
      if (f === 'breda') return 'Three coppers at dusk, three gone by morning. The cup’s never been so honest.';
      if (f === 'ned') return 'They went on the Tuesday packet. The girl looked back the whole way out. I watched her do it.';
      return 'She brings her mam’s share up to the Table herself now, and counts it in front of Ned. Every copper. Twice.';
    }),
  },
};

const shona: DialogueTree = {
  start: (g) => (at(g, CUP) === 'den' ? 's1' : 'after'),
  nodes: {
    s1: narr('A girl of about ten in a man’s jersey down to her knees, sitting on the edge of the lane with three coppers in her fist.', { next: 's2' }),
    s2: n('Don’t tell Breda. Mam needs them. Da went out with the Key wreckers in the spring, for the black money. The boat never came back.', { next: 's3' }),
    s3: n('The Table says wreckers aren’t Brethren, so the cup’s not for us. But Da’s drowned the same as her man.', { effect: (g) => g.setStage(CUP, 'choose') }),
    after: n((g) => {
      if (at(g, CUP) === 'choose') return 'Are you telling Breda? You are. Everybody tells.';
      return g.flag(CUP) === 'breda' ? 'Breda leaves them on top now. She pretends she doesn’t. I pretend I don’t know.'
        : 'We’re on the list. Last. Ned wrote it himself. Mam cried, and then she hit me, and then she cried again.';
    }),
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [OAR]: {
    id: OAR, name: 'A Ring Under the Name', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => {
      if (s === 'iron') return 'Bridie Drury hands her ship to her mate tomorrow. Forty-one years, every crew home: the Table will burn a ring under her name on her oar. Ned Vey keeps the iron.';
      if (s === 'ina') return 'Ned gave me the iron, and asked me to look in on Ina Marten at the net loft. Her brother sailed with Bridie.';
      if (s === 'choose') return 'Ina’s brother Senan paid off Bridie’s ship at Callis, the book says, and never wrote again. Ina wants to know where he went.';
      const f = g.flag(OAR);
      return f === 'burn' ? 'Senan Marten drowned in the long squall. Bridie wrote him paid off for the ring. The ring is burnt, and Ina doesn’t know.'
        : f === 'tell' ? 'Bridie climbed to the net loft and told Ina how her brother drowned. No ring.'
        : 'Bridie cut Senan Marten’s name on her blade where her ring would have gone, and the Table read it.';
    },
    objectives: (_g, s) => (s === 'iron' ? [{ text: 'Fetch the ring-iron from Ned Vey', marker: 'ned_vey' }]
      : s === 'ina' ? [{ text: 'Look in on Ina Marten at the net loft', marker: 'sp_ina' }]
      : s === 'choose' ? [{ text: 'Take the iron back to Bridie Drury', marker: 'sp_bridie' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_bridie: '!' } : s === 'iron' ? { ned_vey: '?' } : s === 'ina' ? { sp_ina: '?' } : s === 'choose' ? { sp_bridie: '?' } : {}),
    walk: { cast: ['sp_bridie', 'sp_ina', 'ned_vey'] },
  },
  [CUP]: {
    id: CUP, name: 'The Constancy’s Cup', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => {
      if (s === 'watch') return 'The Brethren’s cup for drowned crews’ families has come up short for three months. The key says Breda Hennessy, who watches it. Sit up with her.';
      if (s === 'den') return 'Past midnight a small figure took three coppers and ran off along the Long Walk towards the south lane.';
      if (s === 'choose') return 'It’s Shona Garvey, ten. Her father went out with the Key wreckers and drowned, and the cup isn’t for wreckers. Go back to Breda.';
      const f = g.flag(CUP);
      return f === 'breda' ? 'Breda makes up the coppers herself and looks the other way.'
        : f === 'ned' ? 'Ned Vey put the Garveys on the next packet to Callis.'
        : 'The Table voted the Garveys onto the Constancy’s list, last, in Ned’s hand.';
    },
    objectives: (_g, s) => (s === 'watch' ? [{ text: 'Watch the cup by the figurehead', marker: 'spCupWatch' }]
      : s === 'den' ? [{ text: 'Find who took the coppers, on the south lane', marker: 'sp_shona' }]
      : s === 'choose' ? [{ text: 'Go back to Breda Hennessy', marker: 'sp_breda' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_breda: '!' } : s === 'den' ? { sp_shona: '?' } : s === 'choose' ? { sp_breda: '?' } : {}),
    walk: { cast: ['sp_breda', 'sp_shona'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'spCupWatch', x: CUPSPOT.x, z: CUPSPOT.z, label: 'Sit up and watch the cup', radius: 2.4, look: 'none',
    when: (g) => at(g, CUP) === 'watch',
    use: (g) => { g.setStage(CUP, 'den'); g.toast('Past midnight a small shape comes up the Long Walk, takes three coppers from the cup, and runs off south.'); } },
];

const B = { skin: '#b0784a', eyes: '#3a2a1e', boots: '#1e1a16' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'sp_bridie', name: 'Bridie Drury', title: 'Captain of the Dervla', look: { ...B, frame: 'f', hair: '#a8a49c', hairStyle: 4, tunic: '#2a3a3a', trim: '#8aa070', trousers: '#2a2a30', cape: '#1e2a3a', hat: 'wide', hatColor: '#1a1a1e', lashes: true, build: 0.85, height: 0.9, age: 0.8 },
    schedule: [{ from: 0, to: 24, at: [BRIDIE.x, BRIDIE.z], face: [BRIDIE.x, BRIDIE.z + 4], anim: 'idle' }], barks: ['Every crew home.', 'Mind the tide.'] },
  { land: 'morrow', id: 'sp_ina', name: 'Ina Marten', title: 'Net loft, Saltpenny', look: { ...B, frame: 'f', hair: '#4a3020', hairStyle: 2, tunic: '#5a5a4a', trim: '#8a3a2a', trousers: '#3a3a30', lashes: true, build: 0.9, age: 0.5 },
    schedule: [{ from: 0, to: 24, at: [INA.x, INA.z], face: [INA.x, INA.z + 3], anim: 'idle' }], barks: ['A penny a fathom.'] },
  { land: 'morrow', id: 'sp_breda', name: 'Breda Hennessy', title: 'Keeper of the cup', look: { ...B, frame: 'f', hair: '#6a5040', hairStyle: 4, tunic: '#3a2a2a', trim: '#6a6a5a', trousers: '#2a2a2a', hat: 'hood', hatColor: '#4a4a5a', lashes: true, build: 1.2, age: 0.6 },
    schedule: [{ from: 0, to: 24, at: [BREDA.x, BREDA.z], face: [CUPSPOT.x, CUPSPOT.z - 3], anim: 'seated' }], barks: ['Hands off the cup.', 'Widows watch it.'] },
  { land: 'morrow', id: 'sp_shona', name: 'Shona Garvey', title: 'A wrecker’s girl', look: { ...B, frame: 'f', hair: '#8a3a1e', hairStyle: 1, tunic: '#4a4a5a', trim: '#3a3a4a', trousers: '#3a3a30', lashes: true, build: 0.7, height: 0.75, age: 0.08 },
    when: (g) => { const s = at(g, CUP); return s === 'den' || s === 'choose' || (s === 'done' && g.flag(CUP) !== 'ned'); },
    schedule: [{ from: 0, to: 24, at: [SHONA.x, SHONA.z], face: [SHONA.x, SHONA.z - 3], anim: 'seated' }], barks: ['I never.'] },
];

export const SALTPENNY_TALES: RegionContent = {
  id: 'saltpennyTales',
  npcs: NPCS,
  dialogue: { sp_bridie: bridie, sp_ina: ina, sp_breda: breda, sp_shona: shona },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'ned_vey', (g) => (at(g, OAR) === 'iron' ? 'oi1' : undefined), nedOar);
  },
};
