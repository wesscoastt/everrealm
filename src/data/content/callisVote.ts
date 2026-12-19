import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import { CALLIS_FLOOR, CALLIS_PACKET, CALLIS_QUAY_X, CALLIS_SPOTS } from '../../world/morrow';

// One more of Callis's own stories (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md). Not the towers, for once: the North Quay.
//
// clVote, A SHOW OF HANDS (Dídac Bonet, the Quay Ward's teller, on the harbour): the ward sends one member to the
// Assembly, chosen by a show of hands at Rosa Roig's bollard at dusk. Forty hands each. Salvador Vives would dredge the
// North Quay for bigger hulls: work, wages, the Kittiwake's trade, and Rosa's statue moved up the quay to make room.
// Eulàlia Bru would keep it for the small boats as Rosa knew it, and the quay's young go on leaving for the Keys. The
// last hand is Fina Bonet's, Dídac's grandmother, Rosa's last apprentice, who hasn't come down to a show of hands in
// thirty years. The teller can't fetch her himself. Salvador offers a little something for bringing her round. Hear
// both out, then tell Fina what you think ('bru' | 'vives'), or, if you took the coin, tell her what Salvador paid you to
// ('paid': Eulàlia means to close the quay to Dídac's boat; she doesn't).

const VOTE = 'clVote';
const F = CALLIS_FLOOR, QX = CALLIS_QUAY_X, M = CALLIS_SPOTS.market;
const DIDAC = { x: QX - 10.5, z: CALLIS_PACKET.z - 14.5 }, SALVADOR = { x: QX - 6.5, z: CALLIS_PACKET.z - 24.5 };
const EULALIA = { x: QX - 14.5, z: CALLIS_PACKET.z - 26.5 }, FINA = { x: M.x - 12.5, z: M.z + 4.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(VOTE, 'done'); };

const didac: DialogueTree = {
  start: (g) => {
    const s = at(g, VOTE);
    if (!s) return 'd1';
    if (s === 'done') return 'after';
    return 'dW';
  },
  nodes: {
    d1: narr('A young fisherman with a slate and a stub of chalk, counting the same forty marks for the third time.', { next: 'd2' }),
    d2: n('Dídac Bonet. Teller for the Quay Ward. Tonight at Rosa’s bollard we put up hands for our member in the Assembly. Forty each.', { next: 'd3' }),
    d3: n('One hand left on the quay. My gran’s. Fina Bonet. She hasn’t come down to a show of hands in thirty years.', { next: 'd4' }),
    d4: n('A teller can’t fetch his own gran. Hear them both out, Vives and Bru, then go and see her. Please. Before dusk.', {
      options: [{ text: 'I’ll hear them out.', effect: (g) => g.setStage(VOTE, 'vives') }, { text: 'Not now.' }],
    }),
    dW: n((g) => {
      const s = at(g, VOTE);
      if (s === 'vives') return 'Salvador Vives is down the quay, by the deep end. You’ll know him. He’ll be shaking hands.';
      if (s === 'bru') return 'Eulàlia Bru’s on her boat. She won’t come off it to talk. You’ll have to go to her.';
      return 'Gran’s in the lane behind the market, mending on her step. Tell her I said nothing. I’m the teller.';
    }),
    after: n((g) => {
      const f = g.flag(VOTE);
      if (f === 'bru') return 'Forty-one. I counted it six times. Gran made me.';
      if (f === 'vives') return 'Forty-one for Vives. The dredgers come in spring. They say Rosa’s going up by the fish steps.';
      return 'Gran asked me if Eulàlia ever said a word about my boat. I told her no. She hasn’t spoken since.';
    }),
  },
};

const salvador: DialogueTree = {
  start: (g) => (at(g, VOTE) === 'vives' ? 's1' : at(g, VOTE) === 'done' ? 'after' : 's0'),
  nodes: {
    s0: n('Salvador Vives. Remember the name. Everybody will, after tonight.'),
    s1: narr('A well-fed man in a blue coat, shaking hands with a sardine-gutter as if she were the Speaker.', { next: 's2' }),
    s2: n('The North Quay is dying. Half the boats laid up. Dredge it, and the big hulls come in. Work. Wages. The Kittiwake’s trade.', { next: 's3' }),
    s3: n('Rosa’s statue moves up by the fish steps. She’d understand. She was practical. Everybody says so.', { next: 's4' }),
    s4: n('You’re going to see old Fina? Then here. For your trouble. Tell her what a fine thing the dredging is.', {
      options: [
        { text: 'Keep your money. I’ll tell her what I think.', effect: (g) => g.setStage(VOTE, 'bru') },
        { text: 'I’ll take it.', moral: { id: 'clVote:coin', tr: { greed: 2 } }, effect: (g) => { g.addMarks(25); g.setFlag('clVoteCoin', 1); g.setStage(VOTE, 'bru'); } },
      ],
    }),
    after: n((g) => (g.flag(VOTE) === 'bru' ? 'Next year. There’s always next year. That’s the beauty of a show of hands.' : 'Spring. The dredgers come in spring. You’ll see a different quay.')),
  },
};

const eulalia: DialogueTree = {
  start: (g) => (at(g, VOTE) === 'bru' ? 'e1' : at(g, VOTE) === 'done' ? 'after' : 'e0'),
  nodes: {
    e0: n('Eulàlia Bru. If you’re not buying, mind my lines.'),
    e1: narr('A square, weathered woman in an open boat, baiting long lines and not looking up.', { next: 'e2' }),
    e2: n('Vives wants the quay for hulls that carry the black and call it trade. I want it kept for the boats that are here.', { next: 'e3' }),
    e3: n('Yes, the young go to the Keys. They’d go anyway. Dredge it, and there’s nothing left for them to come back to.', { next: 'e4' }),
    e4: n('Tell Fina that. Or don’t. Fina Bonet does what she likes. She taught me to mend.', { effect: (g) => g.setStage(VOTE, 'fina') }),
    after: n((g) => {
      const f = g.flag(VOTE);
      if (f === 'bru') return 'Member of the Assembly. Me. I still have to bait these lines myself.';
      if (f === 'vives') return 'He won fair. I’ll say that once, and not again.';
      return 'Close the quay to Dídac’s boat? I taught that boy to scull. Who told her that? I think I know.';
    }),
  },
};

const fina: DialogueTree = {
  start: (g) => (at(g, VOTE) === 'fina' ? 'f1' : at(g, VOTE) === 'done' ? 'after' : 'f0'),
  nodes: {
    f0: n('Fina Bonet. I mend nets. I don’t mend anything else.'),
    f1: narr('A small old woman on a doorstep with a net across her knees, the way Rosa Roig sits on her bollard.', { next: 'f2' }),
    f2: n('Dídac sent you. He says he didn’t. He’s a terrible liar, my Dídac. Good. One liar in a family’s enough.', { next: 'f3' }),
    f3: n('Thirty years I haven’t put my hand up. Rosa never did. She said the quay doesn’t care who sits in the Assembly.', { next: 'f4' }),
    f4: n('But it’s forty each, and Dídac’s boat is on that quay. You’ve heard them both. Tell me.', {
      options: [
        {
          text: 'Eulàlia. She’ll keep the quay as Rosa knew it.',
          moral: { id: 'clVote:bru', tr: { honesty: 1, loyalty: 1 }, npc: { cl_fina: 10, cl_eulalia: 20, cl_salvador: -10 } },
          effect: (g) => g.setFlag(VOTE, 'bru'), next: 'kb1',
        },
        {
          text: 'Salvador. The quay is dying, and the dredging means work.',
          moral: { id: 'clVote:vives', tr: { honesty: 1 }, npc: { cl_fina: 10, cl_salvador: 20, cl_eulalia: -10 } },
          effect: (g) => g.setFlag(VOTE, 'vives'), next: 'kv1',
        },
        {
          text: 'Salvador. Eulàlia means to close the quay to Dídac’s boat.',
          cond: (g) => !!g.flag('clVoteCoin'),
          moral: { id: 'clVote:paid', tr: { deception: 3, greed: 1 }, npc: { cl_fina: -30, cl_eulalia: -20, cl_salvador: 10, cl_didac: -20 } },
          effect: (g) => g.setFlag(VOTE, 'paid'), next: 'kp1',
        },
      ],
    }),
    kb1: narr('At dusk Fina comes down the quay on Dídac’s arm, for the first time in thirty years, and puts her hand up for Eulàlia Bru.', { next: 'kb2' }),
    kb2: narr('Forty-one. The boat families cheer as if it were a catch. Salvador Vives shakes Eulàlia’s hand and means about half of it.', { effect: finish(60) }),
    kv1: narr('At dusk Fina comes down the quay on Dídac’s arm, for the first time in thirty years, and puts her hand up for Salvador Vives.', { next: 'kv2' }),
    kv2: narr('Forty-one. Salvador promises the quay work by spring. Eulàlia Bru goes back to her boat without a word.', { effect: finish(60) }),
    kp1: narr('At dusk Fina puts her hand up for Salvador Vives. Forty-one. Afterwards she asks Eulàlia, straight out, about Dídac’s boat.', { next: 'kp2' }),
    kp2: narr('Eulàlia looks at her for a long moment. Then both old women turn and look at you.', { effect: finish(40) }),
    after: n((g) => {
      const f = g.flag(VOTE);
      if (f === 'bru') return 'Thirty years, and I put my hand up, and my arm ached after. Rosa was right. I’d do it again.';
      if (f === 'vives') return 'Rosa’s going up by the fish steps. I’ll go and sit by her. Somebody should.';
      return 'You took his money. I can smell it on you. Go away from my step.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [VOTE]: {
    id: VOTE, name: 'A Show of Hands', region: 'callis', depth: 'quest',
    notes: (g, s) => {
      if (s === 'vives') return 'The Quay Ward chooses its Assembly member by a show of hands at Rosa Roig’s bollard tonight. Forty each. Hear Salvador Vives out first.';
      if (s === 'bru') return 'Salvador Vives would dredge the North Quay for bigger hulls, and move Rosa’s statue. Now hear Eulàlia Bru.';
      if (s === 'fina') return 'Eulàlia Bru would keep the quay for the small boats. The last hand is Fina Bonet’s, in the lane behind the market.';
      const f = g.flag(VOTE);
      return f === 'bru' ? 'Fina Bonet put her hand up for Eulàlia Bru. Forty-one.'
        : f === 'vives' ? 'Fina Bonet put her hand up for Salvador Vives. The North Quay will be dredged.'
        : 'I took Salvador’s money and told Fina a lie. He won, and she knows.';
    },
    objectives: (_g, s) => (s === 'vives' ? [{ text: 'Hear Salvador Vives out, down the quay', marker: 'cl_salvador' }]
      : s === 'bru' ? [{ text: 'Hear Eulàlia Bru out, on her boat', marker: 'cl_eulalia' }]
      : s === 'fina' ? [{ text: 'Go and see Fina Bonet behind the market', marker: 'cl_fina' }] : []),
    marks: (_g, s): Marks => (!s ? { cl_didac: '!' } : s === 'vives' ? { cl_salvador: '?' } : s === 'bru' ? { cl_eulalia: '?' } : s === 'fina' ? { cl_fina: '?' } : {}),
    walk: { cast: ['cl_didac', 'cl_salvador', 'cl_eulalia', 'cl_fina'] },
  },
};

const L = { skin: '#c8946a', eyes: '#3a2a1e', boots: '#2a1e14' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'cl_didac', name: 'Dídac Bonet', title: 'Teller, the Quay Ward', look: { ...L, hair: '#2a1a12', hairStyle: 1, tunic: '#e8e0d0', trim: '#2a4a6a', trousers: '#3a3a4a', build: 0.95, age: 0.22 },
    schedule: [{ from: 6, to: 22, at: [DIDAC.x, DIDAC.z], y: F, face: [DIDAC.x + 3, DIDAC.z], anim: 'idle' }], barks: ['Forty each.', 'I’m only the teller.'] },
  { land: 'morrow', id: 'cl_salvador', name: 'Salvador Vives', title: 'For the Quay Ward', look: { ...L, hair: '#3a2a1e', hairStyle: 3, facial: 2, tunic: '#2a3a6a', trim: '#d8b050', trousers: '#2a2a30', build: 1.25, age: 0.45 },
    schedule: [{ from: 7, to: 21, at: [SALVADOR.x, SALVADOR.z], y: F, face: [SALVADOR.x - 3, SALVADOR.z], anim: 'idle' }], barks: ['Vives. Remember it.', 'Work for the quay!'] },
  { land: 'morrow', id: 'cl_eulalia', name: 'Eulàlia Bru', title: 'For the Quay Ward', look: { ...L, frame: 'f', hair: '#4a3a2a', hairStyle: 4, tunic: '#6a5a4a', trim: '#2a4a6a', trousers: '#3a3a3a', lashes: true, build: 1.1, age: 0.5 },
    schedule: [{ from: 6, to: 21, at: [EULALIA.x, EULALIA.z], y: F, face: [EULALIA.x + 3, EULALIA.z], anim: 'idle' }], barks: ['Mind my lines.'] },
  { land: 'morrow', id: 'cl_fina', name: 'Fina Bonet', title: 'Net-mender, Callis', look: { ...L, frame: 'f', hair: '#d8d4cc', hairStyle: 4, tunic: '#3a3a4a', trim: '#8a6a4a', trousers: '#2a2a3a', lashes: true, build: 0.75, height: 0.85, age: 0.9 },
    schedule: [{ from: 7, to: 20, at: [FINA.x, FINA.z], y: F, face: [FINA.x, FINA.z + 3], anim: 'seated' }], barks: ['Mind the net.', 'Rosa never put her hand up.'] },
];

export const CALLIS_VOTE: RegionContent = {
  id: 'callisVote',
  npcs: NPCS,
  dialogue: { cl_didac: didac, cl_salvador: salvador, cl_eulalia: eulalia, cl_fina: fina },
  quests,
  things: [],
  hooks: () => {},
};
