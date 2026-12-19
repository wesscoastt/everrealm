import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { NORTHGATE_TOWN, TOWNS } from '../../world/morrow';

// A story of Fellside, the emptied village on the Greywaste (owner 2026-10-24, "close to 1000 quests"; to the side-quest
// bar in docs/NARRATIVE_STYLE.md). Until now Fellside had only the letter on its last door (morrowTowns.ts fellLetter):
// the Dunns went up the fell to see what the diggers had done, came down, and were not the Dunns. Do not answer them,
// however they call. R. Alden.
//
// gwDunn, HOWEVER THEY CALL (Rhoda Alden, in Northgate, after Lie Still): the carters say there's smoke from a chimney
// in Fellside. Rhoda wrote the letter; she wants to know if it's safe to go home. Knock at the smoking house: Lyddy
// Dunn, alive. They went up the fell and saw the dead get up. Tom's hair went white in a night; their boy Jamie hasn't
// spoken since. They came down shaking and couldn't say what they'd seen, and Fellside barred its doors against them.
// They called. Nobody answered: the letter said not to. Rhoda goes home herself ('home'), stays and sends bread with you
// ('bread'), or ([Brave]) you walk all of Fellside home from Northgate together ('all').

const DUNN = 'gwDunn';
const NG = NORTHGATE_TOWN, NY = 28, F = TOWNS.fellside;
const RHODA = { x: NG.x - 30.5, z: NG.z + 4.5 }, LYDDY = { x: F.x + 13, z: F.z + 0.5 }, HOME = { x: F.x + 16, z: F.z + 0.5 };
const SMOKE = { x: F.x + 12, z: F.z - 0.5 };

const afterHeld = (g: GameApi) => at(g, 'tdHeld') === 'done';
const wentHome = (g: GameApi) => at(g, DUNN) === 'done' && g.flag(DUNN) !== 'bread';
const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(DUNN, 'done'); };

const rhodaAfter = (g: GameApi) => {
  const f = g.flag(DUNN);
  if (f === 'home') return 'I knocked. She opened it before my hand came down. We didn’t say anything for a long while. Then she put the kettle on.';
  if (f === 'all') return 'Five chimneys going in Fellside. Old Sim says it’s the warmest the lane has been in his life. He’s lying. It’s close.';
  return 'Did she take the bread? Did she say anything? You don’t have to tell me what.';
};

const rhoda: DialogueTree = {
  start: (g) => {
    const s = at(g, DUNN);
    if (!s) return 'r1';
    if (s === 'rhoda') return 'c1';
    if (s === 'done') return 'after';
    return 'rW';
  },
  nodes: {
    r1: narr('A thin, upright woman sitting on a bundle of bedding by the wall, as if she’s been waiting to be told to move on.', { next: 'r2' }),
    r2: n('Rhoda Alden. From Fellside. We came here when the fell woke. The Aldens, the Harrow girls, old Sim. What was left.', { next: 'r3' }),
    r3: n('The carters say there’s smoke from a chimney in Fellside. I wrote the letter on our door. I told the world not to answer.', { next: 'r4' }),
    r4: n('If it’s safe, I want to go home. If it isn’t, I need to know what’s burning our wood. Will you go?', {
      options: [{ text: 'I’ll go to Fellside.', effect: (g) => g.setStage(DUNN, 'fellside') }, { text: 'Not now.' }],
    }),
    rW: n((g) => {
      const s = at(g, DUNN);
      if (s === 'fellside') return 'Fellside’s down the moor road, under the fell. Don’t go up the fell. Whatever you hear.';
      return 'You took it to her? Good. Thank you. I can’t. Not yet.';
    }),
    c1: n('You’re back. Your face says somebody’s there. Who is it?', { next: 'c2' }),
    c2: narr('You tell her. Rhoda listens without moving. When you get to the part about calling, she shuts her eyes.', { next: 'c3' }),
    c3: n('I heard them. All night, the last night. Lyddy calling my name at my own door. I sat on the floor with my hands over my ears.', {
      options: [
        {
          text: 'Go home, Rhoda. Knock on her door yourself.',
          moral: { id: 'gwDunn:home', tr: { compassion: 1, honesty: 1 }, npc: { gw_rhoda: 15, gw_lyddy: 15 } },
          effect: (g) => g.setFlag(DUNN, 'home'), next: 'ch1',
        },
        {
          text: 'Then send something. I’ll carry it.',
          moral: { id: 'gwDunn:bread', tr: { generosity: 1 }, npc: { gw_rhoda: 5, gw_lyddy: 5 } },
          effect: (g) => { g.setFlag(DUNN, 'bread'); g.setStage(DUNN, 'bread'); }, next: 'cb1',
        },
        {
          text: 'Get up. All of you. Fellside’s going home tonight, and I’m walking with you.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'gwDunn:all', a: 3, tr: { courage: 2, compassion: 1 }, npc: { gw_rhoda: 20, gw_lyddy: 25 }, note: 'Walked Fellside’s last families home across the Greywaste to the neighbours they had barred out.' },
          effect: (g) => g.setFlag(DUNN, 'all'), next: 'ca1',
        },
      ],
    }),
    ch1: narr('Rhoda ties her bedding with a strap and goes out of the north gate at first light, on her own, without looking back.', { next: 'ch2' }),
    ch2: narr('By evening there are two chimneys smoking in Fellside.', { effect: finish(60) }),
    cb1: n('A loaf. And this, tell her. That I’m sorry. Those words exactly. I can’t make them come out any better.'),
    ca1: narr('You walk them down the moor road at dusk: the Aldens, the Harrow girls, old Sim on a borrowed cart. Nobody speaks.', { next: 'ca2' }),
    ca2: narr('At Fellside Rhoda tears the letter off her own door. Then she knocks on Lyddy’s, and says her name, and keeps saying it until the bolt comes back.', { effect: finish(80) }),
    after: n(rhodaAfter),
  },
};

const lyddy: DialogueTree = {
  start: (g) => {
    const s = at(g, DUNN);
    if (s === 'lyddy') return 'd1';
    if (s === 'bread') return 'b1';
    if (s === 'done') return 'after';
    return 'dW';
  },
  nodes: {
    d1: narr('A woman in a shawl in the doorway, holding the frame with both hands, staring at your face as if she’s forgotten what one looks like.', { next: 'd2' }),
    d2: n('Lyddy Dunn. You answered. Nobody answers. We went up the fell to see what the diggers had done, and we saw them get up.', { next: 'd3' }),
    d3: n('Tom’s hair went white in a night. Jamie hasn’t said a word since. We came down shaking, and we couldn’t say it. Not properly.', { next: 'd4' }),
    d4: n('They barred their doors. We called. All night. In the morning they were gone, and there was a letter telling the world not to answer us.', { next: 'd5' }),
    d5: n('We’re not dead. Tell Rhoda Alden. Tell her we’re the Dunns.', { effect: (g) => g.setStage(DUNN, 'rhoda') }),
    dW: n('Tell her. Please. Tell her we’re the Dunns.'),
    b1: narr('You give Lyddy the loaf and Rhoda’s words. She holds the bread against her like something living.', { next: 'b2' }),
    b2: n('Sorry. She said sorry. Tell her the goats are fine. Tell her that. She’ll know what it means.', { effect: finish(60) }),
    after: n((g) => {
      const f = g.flag(DUNN);
      if (f === 'all') return 'Jamie said a word yesterday. Sim. He said Sim. The whole lane came out to hear him say it again.';
      if (f === 'home') return 'Rhoda comes over every evening. We don’t talk about it. We talk about goats.';
      return 'The goats are fine. She’ll know what that means. One day she’ll come and see them.';
    }),
  },
};

const rhodaHome: DialogueTree = { start: () => 'after', nodes: { after: n(rhodaAfter) } };

const quests: Record<string, QuestDef> = {
  [DUNN]: {
    id: DUNN, name: 'However They Call', region: 'greywaste', depth: 'quest',
    notes: (g, s) => {
      if (s === 'fellside') return 'Rhoda Alden left Fellside for Northgate when the fell woke, and nailed a letter to her door: do not answer the Dunns. The carters have seen smoke from a Fellside chimney. Go and look.';
      if (s === 'lyddy') return 'Somebody drew the bolt of the house with smoke at its chimney. Talk to them.';
      if (s === 'rhoda') return 'Lyddy Dunn is alive. Her family saw the dead get up on the fell and came down too shaken to say so, and Fellside barred them out. Go back to Rhoda in Northgate.';
      if (s === 'bread') return 'Rhoda can’t go back yet. Take her loaf, and her sorry, to Lyddy Dunn in Fellside.';
      const f = g.flag(DUNN);
      return f === 'home' ? 'Rhoda went home to Fellside on her own and knocked on Lyddy Dunn’s door.'
        : f === 'bread' ? 'You took Rhoda’s bread and her sorry to Lyddy. The goats are fine.'
        : 'You walked Fellside’s last families home from Northgate. Rhoda tore down her own letter.';
    },
    objectives: (_g, s) => (s === 'fellside' ? [{ text: 'Knock at the house with smoke at its chimney in Fellside', marker: 'gwDunnSmoke' }]
      : s === 'lyddy' || s === 'bread' ? [{ text: s === 'bread' ? 'Take the loaf to Lyddy Dunn' : 'Talk to whoever opened the door', marker: 'gw_lyddy' }]
      : s === 'rhoda' ? [{ text: 'Go back to Rhoda Alden in Northgate', marker: 'gw_rhoda' }] : []),
    marks: (_g, s): Marks => (!s ? { gw_rhoda: '!' } : s === 'lyddy' || s === 'bread' ? { gw_lyddy: '?' } : s === 'rhoda' ? { gw_rhoda: '?' } : {}),
    walk: { cast: ['gw_rhoda', 'gw_lyddy'], from: { quests: { tdHeld: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'gwDunnSmoke', x: SMOKE.x, z: SMOKE.z, label: 'Knock at the door', radius: 2.4, look: 'none',
    when: (g) => at(g, DUNN) === 'fellside',
    use: (g) => { g.setStage(DUNN, 'lyddy'); g.toast('Nothing. Then a bolt drawn back, slowly, and a woman’s voice through the gap: “Say something. Anything. Please.”'); } },
];

const L = { skin: '#d8b098', eyes: '#3a3a3a', boots: '#2a2420' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'gw_rhoda', name: 'Rhoda Alden', title: 'Of Fellside', look: { ...L, frame: 'f', hair: '#6a5a4a', hairStyle: 4, tunic: '#5a5a5a', trim: '#8a7a5a', trousers: '#3a3a3a', lashes: true, build: 0.8, age: 0.55 },
    when: (g) => afterHeld(g) && !wentHome(g),
    schedule: [{ from: 0, to: 24, at: [RHODA.x, RHODA.z], y: NY, face: [RHODA.x + 3, RHODA.z], anim: 'seated' }], barks: ['Fellside.', 'Don’t answer them.'] },
  { land: 'morrow', id: 'gw_rhoda_home', name: 'Rhoda Alden', title: 'Of Fellside', look: { ...L, frame: 'f', hair: '#6a5a4a', hairStyle: 4, tunic: '#5a5a5a', trim: '#8a7a5a', trousers: '#3a3a3a', lashes: true, build: 0.8, age: 0.55 },
    when: wentHome,
    schedule: [{ from: 7, to: 21, at: [HOME.x, HOME.z], face: [LYDDY.x, LYDDY.z], anim: 'idle' }], barks: ['Home.'] },
  { land: 'morrow', id: 'gw_lyddy', name: 'Lyddy Dunn', title: 'Of Fellside', look: { ...L, frame: 'f', hair: '#4a3a2a', hairStyle: 2, tunic: '#6a5a4a', trim: '#4a4a3a', trousers: '#3a3a3a', lashes: true, build: 0.75, age: 0.45 },
    when: (g) => { const s = at(g, DUNN); return !!s && s !== 'fellside'; },
    schedule: [{ from: 0, to: 24, at: [LYDDY.x, LYDDY.z], face: [LYDDY.x, LYDDY.z + 3], anim: 'idle' }], barks: ['Say something.', 'We’re the Dunns.'] },
];

export const FELLSIDE_DUNNS: RegionContent = {
  id: 'fellsideDunns',
  npcs: NPCS,
  dialogue: { gw_rhoda: rhoda, gw_rhoda_home: rhodaHome, gw_lyddy: lyddy },
  quests,
  things,
  hooks: () => {},
};
