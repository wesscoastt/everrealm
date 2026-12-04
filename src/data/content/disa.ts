import type { DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, deed, killed, type Marks } from './kit';
import type { RegionContent } from './types';

// ON HER WORD (owner 2026-12-03, docs/briefs/viking-companion.md: "add a new companion in viking city thats a parody of a
// gta6 character"). A parody of the type, in our own names: a woman just out of the cells on a short sentence, quick and
// funny and done being anybody's mark, with a partner who wants one last run.
//
// Disa Brandt ran the fast boat for Bjarke Ness's crew: the best hands on a tiller between Callis and the Keys. Eighteen
// months ago the Watch caught her alone in the boat off the counting-house steps with the Charter's tax chest in the bilge,
// and she never said who else had been in it. The Strand Crier printed a woodcut of her every week she was inside, and
// half the Strand had it pinned up. She comes out today on her word and on a bond that Mads Teig signed.
//
// dmQuest stages: bond (Mads Teig, bondsman, at the counting-house) -> box (her things, in the Watch's sea chest on the
// quay) -> note (Bjarke's note in her tin: "Wreck Bar, any night. One more run.") -> bar (the fire on the Wreck Bar after
// dark) -> meet (Bjarke, with Disa beside you) -> fight (his crew, when she says no) -> last (Bjarke in the sand: the
// Watch, let him go with her share paid, or take his money yourself) -> done. Disa joins every way (dm:end).

const Q = 'dmQuest';
const stage = (g: GameApi) => at(g, Q);
const night = (g: GameApi) => { const h = g.compHour(); return h >= 20 || h < 5; };

/** The quay where the Watch's boat lets people off; the Watch's sea chest; Mads Teig at the counting-house door; the Wreck Bar's fire. */
const QUAY: [number, number] = [9697.5, 1210.5];
const CHEST: [number, number] = [9696.5, 1201.5];
const MADS: [number, number] = [9852.5, 1188.5];
const FIRE: [number, number] = [10454.5, 1306.5];
const BJARKE: [number, number] = [10450.5, 1304.5];
const BESIDE: [number, number] = [10458.5, 1308.5];

export const DISA_LOOK: NonNullable<NpcDef['look']> = { frame: 'f', skin: '#c08a62', hair: '#24160f', hairStyle: 15, eyes: '#4a3020', tunic: '#2a2a36', trim: '#ff5fa8', shirt: '#f4f0e8', trousers: '#3a5a8a', boots: '#f4f0e8', top: 4, belt: '#c8a050', earring: '#ffc040', lashes: true, brows: 1, build: 1.0, age: 0.3 };
const BJARKE_LOOK: NonNullable<NpcDef['look']> = { skin: '#e2b894', hair: '#c89a5a', hairStyle: 0, facial: 1, eyes: '#5a7a8a', tunic: '#f4f0e8', trim: '#3fe0d0', shirt: '#ff8fc0', trousers: '#f4f0e8', boots: '#c8a878', top: 7, earring: '#ffc040', build: 1.1, age: 0.35 };

const items: ItemDef[] = [
  { id: 'dm_chit', name: 'Mads Teig’s chit', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'book', a: '#f0e8d0', b: '#7a5a3a' },
    desc: 'A square of paper with the Watch’s stamp on it: one sea chest, the property of D. Brandt, released to her bondsman’s order. Signed M. Teig, in a hand like a row of fence posts.', stats: 'For the Watch’s chest on the quay' },
  { id: 'dm_tin', name: 'Disa’s tin', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bag', a: '#a8a8a0', b: '#ff5fa8' },
    desc: 'A biscuit tin with a flamingo on the lid. In it: a pair of gold hoops, a woodcut cut out of the Strand Crier of a woman at a tiller with her hair flying, and a folded note. “Wreck Bar, any night. One more run. B.”', stats: 'Disa Brandt’s' },
];

const npcs: NpcDef[] = [
  { land: 'morrow', id: 'dm_disa', name: 'Disa Brandt', title: 'Out on her word', look: DISA_LOOK,
    schedule: [{ from: 0, to: 24, at: QUAY, face: [QUAY[0] - 5, QUAY[1]], anim: 'idle' }],
    when: (g) => [undefined, 'bond', 'box', 'note'].includes(stage(g)),
    barks: ['Eighteen months. The sea’s the same colour. I thought it might have changed.', 'If you’ve got the Crier with my face in it, I don’t sign them.'] },
  { land: 'morrow', id: 'dm_mads', name: 'Mads Teig', title: 'Bonds and sureties',
    look: { skin: '#d8a888', hair: '#8a8a86', hairStyle: 1, facial: 3, eyes: '#4a4a3a', tunic: '#4a3a2a', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#3a3430', boots: '#2a1e14', hat: 'wide', hatColor: '#3a2e22', top: 7, build: 1.25, age: 0.6 },
    schedule: [{ from: 7, to: 21, at: MADS, face: [MADS[0], MADS[1] + 5], anim: 'idle' }],
    barks: ['Bonds, sureties, bail. Nobody comes to me happy.', 'I’ve put my name to worse people than you. Not many.'] },
  { land: 'morrow', id: 'dm_disa_bar', name: 'Disa Brandt', title: 'Out on her word', look: DISA_LOOK,
    schedule: [{ from: 0, to: 24, at: BESIDE, face: FIRE, anim: 'idle' }],
    when: (g) => ['bar', 'meet', 'fight', 'last'].includes(stage(g) ?? ''),
    barks: ['He always liked a fire he didn’t have to build.'] },
  { land: 'morrow', id: 'dm_bjarke', name: 'Bjarke Ness', title: 'Owner of a fast boat', look: BJARKE_LOOK,
    schedule: [{ from: 0, to: 24, at: BJARKE, face: FIRE, anim: 'idle' }],
    when: (g) => stage(g) === 'meet' || stage(g) === 'last',
    barks: ['Sit down. The sand’s warm.'] },
];

// ---------------------------------------------------------------- the conversations

const disa: DialogueTree = {
  start: (g) => (stage(g) === undefined ? 'hello' : stage(g) === 'note' ? 'note' : 'again'),
  nodes: {
    hello: {
      text: 'You’re staring. It’s fine, everybody stares. I’ve been on the front of the Strand Crier every week for a year and a half, and the woodcut makes my nose look like a ship’s figurehead. It’s Disa. Disa Brandt. They let me out an hour ago.',
      options: [
        { text: 'Out of where?', next: 'where' },
        { text: 'What were you in for?', next: 'what' },
        { text: 'Good luck to you.' },
      ],
    },
    where: { text: 'The Watch keeps six cells under the Strand. Mine had a window the size of a book, and if you stood on the bench you could see one mast. I named it. I’m not telling you what.', next: 'what' },
    what: {
      text: 'The Charter’s tax chest, eighteen months ago. Somebody lifted it off the counting-house steps at four in the morning and threw it in a fast boat. I was steering the boat. The Watch found me alone in it with the chest in the bilge, and they asked me very politely who else had been there, every day for a year and a half. I said I couldn’t remember. I have a terrible memory.',
      options: [{ text: 'And now?', next: 'now' }],
    },
    now: {
      text: 'Now I’m out on my word, and on a bond. Mads Teig put up the money, at the counting-house on the Thing-stead, and the first thing the bond says is I go and sign his book before noon or I go back in. The second thing it says is I don’t go anywhere alone till he’s satisfied. Which is a problem, because everyone I used to go places with is the reason I was inside.',
      options: [
        { text: 'I’ll walk over with you.', effect: (g) => g.setStage(Q, 'bond'), next: 'walk' },
        { text: 'I’ve somewhere to be.' },
      ],
    },
    walk: { text: 'You’re a soft touch, you know that? Good. Go ahead and tell Mads I’m coming. I want to stand here one more minute and look at the water without anyone counting me.' },
    again: { text: (g) => (stage(g) === 'bond' ? 'Mads Teig. Counting-house door, on the Thing-stead. Big man, small hat. He’ll want to see your face before he wants to see mine.' : stage(g) === 'box' ? 'The Watch kept my things in their chest on the quay, there, with the lid that sticks. They never sent them up. Of course they didn’t.' : 'Go on, then.') },
    note: {
      text: 'You found the tin. Flamingo on the lid, I bought it for the flamingo. Let me see. The hoops. My hoops, I thought they’d sold those. And that’s me in the Crier, with the nose. And that’s. Hm.',
      options: [{ text: 'There’s a note under the woodcut.', next: 'note2' }],
    },
    note2: {
      text: '“Wreck Bar, any night. One more run. B.” That’s Bjarke Ness. He owns the fastest boat on the isles, and I steered it for him for six years, and he was in the boat that morning. He got out at the steps with the others. I stayed in it, because somebody had to hold the tiller while they ran.',
      options: [
        { text: 'Are you going?', next: 'going' },
        { text: 'Your bond says you keep away from him.', next: 'going' },
      ],
    },
    going: {
      text: 'I’m going to go and tell him no, to his face, at his fire, once. Otherwise he comes to me, and he’ll do it on the quay in the middle of the day with Mads watching. The Wreck Bar’s the sandbar off the Strand, east, with the dead longship on it. After dark. Will you come? Not to fight. So that I come back.',
      options: [
        { text: 'I’ll be there after dark.', effect: (g) => { g.take('dm_tin'); g.setStage(Q, 'bar'); }, next: 'there' },
      ],
    },
    there: { text: 'I’ll swim out ahead of you. I’ve been wanting to swim for a year and a half, and I don’t want him to see me arrive with somebody holding my hand.' },
  },
};

const mads: DialogueTree = {
  start: (g) => (stage(g) === 'bond' ? 'bond' : stage(g) === 'done' ? 'after' : 'hello'),
  nodes: {
    hello: { text: (g) => (stage(g) === 'box' ? 'The Watch’s chest is on the quay. Show them the chit. Or don’t, and just open it; nobody locks anything on the quay that matters.' : 'Mads Teig. Bonds and sureties. If you’ve come to ask me to stand bail for a cousin, the answer is I’ve met your cousin.') },
    bond: {
      text: 'You’ve come from Disa Brandt. I know, because nobody else in Viking City would walk up to me smiling. Good. She’s coming, is she? Then here’s what I told the Watch, and what she signed. She keeps a fixed address. She signs my book once a week. And she keeps away from Bjarke Ness, because if Bjarke Ness gets her in a boat again I lose four hundred marks and she loses the rest of her life.',
      options: [{ text: 'Why did you stand her bond?', next: 'why' }],
    },
    why: {
      text: 'Because she didn’t name anyone. I’ve stood bail for forty years, and the ones who name names come out and get themselves killed inside a month. The ones who don’t are either stupid or honest, and Disa isn’t stupid. Here. The Watch kept her things in their sea chest on the quay and never sent them on. That’s my chit for them. Get them for her; a fixed address wants at least a shirt in it.',
      options: [{ text: 'I’ll fetch them.', effect: (g) => { g.give('dm_chit'); g.setStage(Q, 'box'); } }],
    },
    after: { text: (g) => (g.flag('dm:end') === 'watch' ? 'She signs my book every week. She signs it with a flourish, as if she’s on the Crier. Bjarke Ness is in her old cell, and she sent him a woodcut of himself. I’d call that settled.' : 'She signs my book every week, with a flourish, as if she’s on the Crier. I don’t ask her about the Wreck Bar. I find I don’t want to know.') },
  },
};

const bjarke: DialogueTree = {
  start: (g) => (stage(g) === 'last' ? 'last' : 'hello'),
  nodes: {
    hello: {
      text: 'Disa. You came. And you brought somebody, which you never did before, and I think I’m hurt. Sit down, both of you. The sand’s warm. Eighteen months, and you look better than I do. That’s the cells for you. Regular meals.',
      options: [{ text: 'She’s here to tell you something.', next: 'pitch' }],
    },
    pitch: {
      text: 'She can tell me after she’s heard me. Regatta night, the stewards carry the purse from the counting-house over to the Strand in their own boat, with two men and a lantern. A thousand marks in silver, and every eye on the isles looking at the race. There’s one pair of hands I’d trust to catch the stewards’ boat in the dark and lose it in the Mangroves. You know whose. One more run, Dee. Then I’m done. I swear it on the boat.',
      options: [{ text: 'Disa?', next: 'no' }],
    },
    no: {
      as: 'dm_disa_bar',
      text: 'No. That’s what I came to say, and I’m saying it here so I don’t have to say it on the quay. I did eighteen months without your name in my mouth, Bjarke. I’m not doing eighteen years with it.',
      options: [
        { text: 'Who told the Watch where to find her that morning?', next: 'who' },
        { text: 'You heard her. We’re leaving.', next: 'whistle' },
      ],
    },
    who: {
      text: 'Now that’s an ugly question, from somebody I’ve only just met. The Watch were on the steps. Anyone could have seen the boat.',
      options: [{ text: 'At four in the morning, in the dark, with the lantern out?', next: 'who2' }],
    },
    who2: {
      as: 'dm_disa_bar',
      text: 'They were waiting on the steps. I’ve thought about it every night for a year and a half, and I kept telling myself it was luck. You got out at the steps with the others, and you didn’t run. You walked. You knew they were there. You gave them the boat and me in it, so nobody would look for the rest of you.',
      options: [{ text: 'Well, Bjarke?', next: 'whistle' }],
    },
    whistle: {
      text: 'Somebody had to be in the boat, Dee. It was always going to be you; you never would leave a tiller. I kept your share. I was going to give it to you after the Regatta. Now I think I’ll keep it, and you can go back to Mads Teig and tell him you saw me. Lads.',
      options: [{ text: 'Get behind me, Disa.', effect: (g) => g.setStage(Q, 'fight') }],
    },
    last: {
      text: 'All right. All right! I’m sitting down. Look, I’m sitting. There’s a purse in my coat with her share in it, two hundred and forty marks, I never spent a copper of it, I swear. What happens now?',
      options: [
        { text: 'You’re going to the Strand Watch.', next: 'watch' },
        { text: 'Give her the purse, then row away and don’t come back.', next: 'share' },
        { text: 'Give me the purse. Then go.', next: 'take' },
      ],
    },
    watch: {
      text: 'You’re handing me to Sigrun Tolle? Dee. Dee, tell them. You never named me. Eighteen months, you never named me.',
      options: [{ text: 'Disa?', next: 'watchD' }],
    },
    watchD: {
      as: 'dm_disa_bar',
      text: 'I didn’t. And I’m still not going to. But I’m not going to stop them, either. Get in the boat, Bjarke. Not the fast one. Somebody else is steering this time.',
      effect: (g) => {
        g.setFlag('dm:end', 'watch');
        deed(g, { id: 'dmQuest:watch', a: 3, tr: { honesty: 4, courage: 2 }, npc: { dm_disa_bar: 10, vs_sigrun: 10 }, note: 'Took Bjarke Ness to the Strand Watch for the tax chest, and for leaving Disa Brandt in the boat.' });
      },
      next: 'join',
    },
    share: {
      text: 'Yes. Yes, that’s fair. Here, Dee. All of it. You were always the best of us. I was always going to give it to you.',
      options: [{ text: 'Go, Bjarke.', next: 'shareD' }],
    },
    shareD: {
      as: 'dm_disa_bar',
      text: 'Two hundred and forty marks. That’s the cells at about half a mark a day. I’ll tell you something, it’s more than I’d have got for steering. Go on, then, row, and if I see that boat inside the Bar again I’ll sink it with you in it. He won’t come back. He’s many things, and one of them is frightened of me.',
      effect: (g) => {
        g.setFlag('dm:end', 'share');
        deed(g, { id: 'dmQuest:share', a: 2, tr: { compassion: 3, generosity: 2 }, npc: { dm_disa_bar: 20 }, note: 'Let Bjarke Ness row away from the isles once he had paid Disa Brandt the share he kept from her.' });
      },
      next: 'join',
    },
    take: {
      text: 'You? It’s hers. It was always hers. Fine. Fine! Take it. Can I go?',
      options: [{ text: 'Go.', next: 'takeD' }],
    },
    takeD: {
      as: 'dm_disa_bar',
      text: 'That was mine. I did eighteen months for it. I want you to know that I know exactly what you just did, because he used to do it, and I used to let him. I’ll still come with you. You stood on this sand for me tonight and I don’t forget that either. But I’ll be counting, from now on. I’m good at counting. I had eighteen months of practice.',
      effect: (g) => {
        g.setFlag('dm:end', 'take');
        g.addMarks(240);
        deed(g, { id: 'dmQuest:take', a: -3, tr: { greed: 4, cruelty: 1 }, npc: { dm_disa_bar: -20 }, note: 'Took the share Bjarke Ness had kept for Disa Brandt, and kept it.' });
      },
      next: 'join',
    },
    join: {
      speaker: 'narrator', text: 'Disa Brandt puts her gold hoops in, one and then the other, by the light of Bjarke’s fire. Then she kicks sand over it.',
      effect: (g) => {
        const end = g.flag('dm:end');
        g.addMarks(700);
        g.setFlag('comp:disa:met', 1); g.setFlag('comp:disa:joined', 1); g.setFlag('comp:disa:part', 1);
        g.compRapport('disa', end === 'share' ? 25 : end === 'watch' ? 15 : -20);
        g.setStage(Q, 'done');
        g.compJoin('disa');
      },
    },
  },
};

// ---------------------------------------------------------------- the quest

const NAMES: Record<string, string> = { bond: 'I', box: 'II', note: 'III', bar: 'IV', meet: 'V', fight: 'VI', last: 'VII' };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'On Her Word', region: 'vikings', depth: 'storyline',
    notes: (g, s) => {
      const t = NAMES[s] ? NAMES[s] + '. ' : '';
      if (s === 'bond') return t + 'Disa Brandt came out of the Strand Watch’s cells this morning, after eighteen months for a robbery she wouldn’t name anyone else in. Her bond says she signs Mads Teig’s book at the counting-house before noon. I said I’d tell him she’s coming.';
      if (s === 'box') return t + 'Mads Teig stood Disa’s bond because she named nobody. Her things are in the Watch’s sea chest on the quay, and he gave me his chit for them.';
      if (s === 'note') return t + 'In Disa’s tin, under a woodcut of her from the Strand Crier: “Wreck Bar, any night. One more run. B.” She should see it.';
      if (s === 'bar') return t + 'B is Bjarke Ness, who owns the fastest boat on the isles and was in it the morning Disa was caught. She means to tell him no at his fire on the Wreck Bar, the sandbar east of the Strand, and she asked me to be there after dark.';
      if (s === 'meet') return t + 'Bjarke Ness is at his fire on the Wreck Bar, and Disa is beside me.';
      if (s === 'fight') return t + 'Disa said no, and Bjarke whistled up his crew.';
      if (s === 'last') return t + 'Bjarke’s crew are down in the sand. So is Bjarke.';
      if (s === 'done') {
        const e = g.flag('dm:end');
        return e === 'watch' ? 'Bjarke Ness is in the Strand Watch’s cells, in the one with the window the size of a book. Disa Brandt didn’t name him. She didn’t stop me, either. She walks with me now.'
          : e === 'take' ? 'I took the two hundred and forty marks Bjarke Ness had kept for Disa Brandt, and I kept them. She walks with me anyway, and she’s counting.'
          : 'Bjarke Ness paid Disa Brandt her share and rowed away from the isles. She walks with me now.';
      }
      return '';
    },
    objectives: (g, s) => (s === 'bond' ? [{ text: 'Tell Mads Teig at the counting-house that Disa is coming', marker: 'dm_mads' }]
      : s === 'box' ? [{ text: 'Open the Watch’s sea chest on the quay', marker: 'dmChest' }]
      : s === 'note' ? [{ text: 'Bring Disa her tin', marker: 'dm_disa' }]
      : s === 'bar' ? [{ text: night(g) ? 'Go to the fire on the Wreck Bar, east of the Strand' : 'Be at the fire on the Wreck Bar, east of the Strand, after dark (from eight)', marker: 'dmFire' }]
      : s === 'meet' ? [{ text: 'Talk to Bjarke Ness', marker: 'dm_bjarke' }]
      : s === 'fight' ? [{ text: `Deal with Bjarke’s crew (${Math.min(3, killed(g, 'dmCrew'))}/3)`, done: killed(g, 'dmCrew') >= 3 }]
      : s === 'last' ? [{ text: 'Decide what happens to Bjarke Ness', marker: 'dm_bjarke' }] : []),
    advance: (g, s) => (s === 'fight' && killed(g, 'dmCrew') >= 3 ? 'last' : null),
    marks: (_g, s): Marks => (!s ? { dm_disa: '!' } : s === 'bond' ? { dm_mads: '?' } : s === 'note' ? { dm_disa: '?' } : s === 'meet' || s === 'last' ? { dm_bjarke: '?' } : {}),
    walk: { cast: ['dm_disa', 'dm_mads', 'dm_bjarke'] },
  },
};

export const DISA_CONTENT: RegionContent = {
  id: 'disa', items, npcs, quests,
  dialogue: { dm_disa: disa, dm_mads: mads, dm_bjarke: bjarke },
  spawns: [
    { land: 'morrow', tag: 'dmCrew', type: 'strandheavy', at: [[FIRE[0] - 9, FIRE[1] - 5], [FIRE[0] + 8, FIRE[1] - 9], [FIRE[0] - 4, FIRE[1] + 7]], when: (g) => stage(g) === 'fight' },
  ],
  things: [
    { land: 'morrow', id: 'dmChest', x: CHEST[0], z: CHEST[1], label: 'Open the Watch’s sea chest', radius: 2.6, when: (g: GameApi) => stage(g) === 'box',
      use: (g: GameApi) => { g.take('dm_chit'); g.give('dm_tin'); g.toast('Under a coat that smells of the cells and a pair of white boots, a biscuit tin with a flamingo on the lid.'); g.setStage(Q, 'note'); } },
    { land: 'morrow', id: 'dmFire', x: FIRE[0] + 2, z: FIRE[1] - 2, label: 'Sit by the fire', radius: 4, when: (g: GameApi) => stage(g) === 'bar',
      use: (g: GameApi) => { if (!night(g)) { g.toast('The fire’s cold, and there’s nobody here. He said any night: come back after dark.'); return; } g.toast('Somebody comes up out of the dead longship’s hull with an armful of driftwood, whistling.'); g.setStage(Q, 'meet'); } },
  ],
  pieces: [{ id: 'dmChestPiece', kind: 'barrels', x: CHEST[0] + 1.5, z: CHEST[1] + 1, when: () => true }],
};
