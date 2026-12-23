import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { COMPANIONS, type CompanionId } from '../companions';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { DROP, dropAt, lipAt } from '../../world/cellarRow';
import { DRIFT, driftAt, MOUTHPIECE, SEAM } from '../../world/greenSeam';
import { DELIA_LOOK } from './actSixB';
import { HILDA } from './actSevenG';
import { SOUP } from './actEightF';

// THE GREEN, the main story's eighth act, its last part (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXXIII  What Joan Left (storyJoanLeft): the plumb line on the bolt by the iron door. You bring it to Ottilie at the tube,
//           and she finds she can stop listening. Hilda, at the edge, has the small black book out, and has got as far as
//           the J. Then Delia, who can sit with one sister or the other: `deliaWith` = 'hilda' if she was told at the table
//           (she had her shout, and there's nothing left to be angry about but the soup), or 'joan' if she wasn't: she
//           takes her chair to the edge, to Joan's side of it, and won't look round.
//   LXXIV   Eighth Camp (storyCamp8): the first cold night in Ambry for forty years. Everyone at the soup table's fire.
//           Hilda has forty forges and two hospitals to tell in the morning. `joanName` = 'said' (tell them who shut it) or
//           'firm' (say the firm did, and let them hate the firm), for the vote in Act IX. In the night the Old Mother comes
//           back. The pipe's shut, and there's one warm place left in the south, and it's where she used to sleep. She
//           lies down in the Drop, on the ruin of Cellar Row, as carefully as a cat, and doesn't touch a single house.
//
// Next: Act IX, The Hill.

const JL = 'storyJoanLeft', CAMP = 'storyCamp8';
const ACT = 'The Green';

const jl = (g: GameApi) => at(g, JL), st = (g: GameApi) => at(g, CAMP);
const inCamp = (g: GameApi) => st(g) === 'camp';
const told = (g: GameApi) => g.flag('doorWord') === 'told';
const alive = (g: GameApi, id: string) => !!g.flag(`comp:${id}:joined`) && !g.flag(`comp:${id}:gone`) && !g.flag(`comp:${id}:dead`);
const once = (flag: string, id: string, n: number) => (g: GameApi) => { if (!g.flag(flag)) { g.setFlag(flag, 1); g.compRapport(id, n); } };

type Pt = { x: number; z: number; y?: number };
const S = (dx: number, dz: number): Pt => ({ x: SOUP.x + dx, z: SOUP.z + dz });
const OTT = COMPANIONS.ottilie.look as Appearance;
const BOLT: Pt = { ...driftAt(DRIFT.len - 2, 0.3) };
const TUBE_SIDE: Pt = { x: MOUTHPIECE.x - 1.4, z: MOUTHPIECE.z + 1.2, y: SEAM.y };
/** Hilda at the edge, and Joan's place a little along from it, where Delia takes her chair if she wasn't told. */
const LIP = dropAt(2.75, lipAt(2.75) + 3), JOANS = dropAt(3.05, lipAt(3.05) + 2.6);
const FIRE = S(0, 6);

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' | 'sit' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(p.y === undefined ? {} : { y: p.y }) }], barks: [] as string[], when });

// ================================================================ LXXIII. What Joan left

const ottTube: DialogueTree = {
  start: (g) => (jl(g) === 'bring' ? 'b1' : jl(g) === 'bob' ? 'a1' : 'z'),
  nodes: {
    a1: { text: 'She said it was on the bolt. I heard her say it. I can\'t go down there. Would you go?' },
    b1: { speaker: 'narrator', text: 'You hold it out by the line. It turns once, and stops, and hangs there. Ottilie looks at it for a while before she takes it.', next: 'b2' },
    b2: { text: 'J.H. She\'s scratched it on the point. If you ever used the point, you\'d rub it off. She must have done it over and over.', next: 'b3' },
    b3: {
      text: 'I was going to say I can\'t have this. I was going to say I\'m only the apprentice.',
      options: [
        { text: 'She gave it to you. She was quite clear.', next: 'b4' },
        { text: 'Who\'s going to check her sums, if you don\'t?', next: 'b5' },
      ],
    },
    b4: { text: 'She was, wasn\'t she? She said it like a delivery.', next: 'b6' },
    b5: { text: 'She carried a two once. I never told anyone. I\'m not going to, either.', next: 'b6' },
    b6: { speaker: 'narrator', text: 'She winds the line round her hand, the way Joan did, three times and a tuck. Then she puts the stopper in the speaking tube, quite gently, and picks up her book.', next: 'b7' },
    b7: { text: 'I\'ll come up. There\'s a dial at the crypt wants reading every hour tonight, and I know how she liked it done.', effect: (g) => { if (jl(g) === 'bring') { g.setFlag('a23Bob', 1); g.compRapport('ottilie', 6); g.setStage(JL, 'hilda'); } } },
    z: { text: 'It hangs straight. I keep looking to see.' },
  },
};

const hilda: DialogueTree = {
  start: (g) => (jl(g) === 'hilda' ? 'h1' : jl(g) === 'bob' || jl(g) === 'bring' ? 'w' : 'z'),
  nodes: {
    w: { text: 'I heard it shut. See to Ottilie first, would you? I\'ll be here. I\'m not very good company.' },
    h1: { speaker: 'narrator', text: 'Hilda is by the edge with the small black book open on her knee. There\'s a letter written in it. Only the one. It\'s a J, and she\'s been over it so many times that it\'s gone through to the next page.', next: 'h2' },
    h2: { text: 'I heard it shut. I was in with the forgemasters. The lamps went down, and all of them stood up and started shouting at me, and I thought, that\'s forty.', next: 'h3' },
    h3: {
      text: 'What did she say?',
      options: [
        { text: 'She said to tell you she liked the bread.', cond: (g) => !told(g), next: 'h4' },
        { text: 'She said to tell you that you read a drawing very well.', cond: told, next: 'h4' },
        { text: 'She said the dial was at four, and she went on till it wasn\'t.', next: 'h5' },
      ],
    },
    h4: { speaker: 'narrator', text: 'Hilda puts the back of her hand against her mouth and keeps it there. It\'s a while before she takes it away.', next: 'h6' },
    h5: { text: 'Yes. She would. Anybody else would have called it shut and had a lifetime\'s good name off it.', next: 'h6' },
    h6: { text: 'There\'s a column in here for what it costs. I always said if you can\'t write it down, you\'ve no business spending it. I\'ve put down a hundred and forty-one people. I spelled them all right. I was proud of that.', next: 'h7' },
    h7: {
      text: 'I can\'t do the O.',
      options: [
        { text: 'Give me the pencil. I\'ll do it.', next: 'h8' },
        { text: 'She isn\'t a cost, Hilda.', next: 'h9' },
      ],
    },
    h8: { speaker: 'narrator', text: 'You write it for her. Joan Harrowgate. She watches every letter. When you\'ve finished she takes the pencil back and rules a line under it, right across both pages, and she shuts the book.', next: 'h10' },
    h9: { speaker: 'narrator', text: 'She looks at the page. Then she tears it out, very neatly, along the stitching, and folds it, and puts it inside her coat. She\'s never torn a page out of anything.', next: 'h10' },
    h10: { text: (g) => (told(g) ? 'Delia\'s at the table. She knew at supper. She\'s been laying three places all the same. Would you go first?' : 'Delia\'s got a chicken. She\'s been asking people if they\'ve seen us. I can\'t, I\'ve tried twice, I got as far as the tent. Would you?'), effect: (g) => { if (jl(g) === 'hilda') g.setStage(JL, 'delia'); } },
    z: { text: (g) => (g.flag('deliaWith') === 'hilda' ? 'She\'s put a shawl on me. I\'ve never been so frightened in my life.' : 'She won\'t look at me. That\'s all right. I can see the back of her head from here. It\'s something.') },
  },
};

const delia: DialogueTree = {
  start: (g) => (jl(g) === 'delia' ? (told(g) ? 'd1' : 'e1') : !g.flag('deliaWith') ? 'w' : g.flag('deliaWith') === 'hilda' ? 'z1' : 'z2'),
  nodes: {
    w: { text: (g) => (told(g) ? 'I\'m all right. I\'m laying the table. Go and see to that girl.' : 'If you see them, say it\'s ready. Say I\'ve had to put a plate on it.') },
    // She was told, at the table
    d1: { text: 'It went cold. All at once. A woman over there dropped her cup.', next: 'd2' },
    d2: { text: 'I\'ve been sat here since, thinking what I\'d have said if I hadn\'t said it. And I had. I\'d said all of it. I told her she was a stubborn, clever, horrible woman, and I threw a bowl at her.', next: 'd3' },
    d3: {
      text: 'She said, "You\'ve got a good arm." I\'m going to have that on something.',
      options: [
        { text: 'Hilda asked me to come first.', next: 'd4' },
        { text: 'She told me it was the best conversation you\'d had in years.', next: 'd3b' },
      ],
    },
    d3b: { text: 'Did she? It was. It was dreadful. I\'d have had one every week, if anybody had said you could.', next: 'd4' },
    d4: { text: 'Hilda\'s up there on her own, isn\'t she? With that book. She\'ll be trying to spell it.', next: 'd5' },
    d5: { text: 'I\'ve one sister who always knew what everything weighed, and I\'ve one who knows what it costs. I never knew anything, I just liked them. Budge up. I\'m taking her a shawl.', effect: (g) => { if (jl(g) === 'delia') { g.setFlag('deliaWith', 'hilda'); g.setStage(JL, 'done'); } } },
    // Nobody said
    e1: { text: 'There you are! Have you seen them? It\'s been ready for an hour, I\'ve had to put a plate on it.', next: 'e2' },
    e2: { speaker: 'narrator', text: 'There\'s a roast chicken on the soup table. She\'s borrowed a cloth from somewhere. There are three places laid, with a knife and fork at each, and a daisy in a cup.', next: 'e3' },
    e3: {
      text: 'What? What is it? You\'ve got a face on.',
      options: [
        { text: 'It\'s Joan. Sit down, Delia.', next: 'e4' },
        { text: 'She shut it. She had to shut the door first.', next: 'e5' },
      ],
    },
    e4: { text: 'No, she\'s only late. She\'s always late. She\'ll have found a number.', next: 'e5' },
    e5: { speaker: 'narrator', text: 'She doesn\'t cry. She moves the third fork so it\'s straight. Then she moves it back.', next: 'e6' },
    e6: { text: 'Hilda had that drawing. She read it to the end, I watched her do it. She came back and she sat there and passed the bread. Did you know?', next: 'e7' },
    e7: {
      text: 'Don\'t look at the ground. Did you know?',
      options: [
        { text: 'Yes. We thought it was Joan\'s to tell you.', next: 'e8' },
        { text: 'Yes. You were happy. We couldn\'t.', next: 'e8' },
      ],
    },
    e8: { text: 'I asked her if she wanted a leg or a wing. That\'s the last thing I said to her. She said, "Surprise me."', next: 'e9' },
    e9: { speaker: 'narrator', text: 'She picks up her chair by the back and carries it past you, past Hilda, all the way to the place on the edge where Joan was lying this morning. She sets it down and sits in it with her back to everyone.', effect: (g) => { if (jl(g) === 'delia') { g.setFlag('deliaWith', 'joan'); g.setStage(JL, 'done'); } } },
    z1: { text: 'We\'re not talking. We\'re sat here not talking. It\'s going very well.' },
    z2: { text: 'I\'m sitting with my sister. You can stop there if you like. You needn\'t say anything.' },
  },
};

// ================================================================ LXXIV. Eighth Camp

const hildaCamp: DialogueTree = {
  start: (g) => (g.flag('a24Hilda') ? 'z' : 'c1'),
  nodes: {
    c1: { text: 'Can you feel that? That\'s cold. There are children in this city who\'ve never been cold. There\'s one over there asking his mother what\'s wrong with the air.', next: 'c2' },
    c2: { text: 'I\'ve forty forges in the morning, and the bakehouses. The hospitals I\'ve done. They\'ve got every stick of coal I could buy, and I bought it dear. I had to buy it from me.', next: 'c3' },
    c3: { text: 'They\'ll want to know who turned it off. I\'ve written it two ways.', next: 'c4' },
    c4: {
      text: 'One says the firm did it. They\'ll break my windows, and then they\'ll have done something, and they\'ll go home. The other one says Joan. And there\'ll be somebody, there\'s always somebody, who\'ll spit when they hear it.',
      options: [
        { text: 'Tell them her name, and tell them why.', effect: (g) => { g.setFlag('joanName', 'said'); g.setFlag('a24Hilda', 1); }, next: 'c5' },
        { text: 'Say it was the firm. Let them hate the firm.', effect: (g) => { g.setFlag('joanName', 'firm'); g.setFlag('a24Hilda', 1); }, next: 'c6' },
      ],
    },
    c5: { text: 'And if somebody spits?', next: 'c5b' },
    c5b: { speaker: 'narrator', text: 'She thinks about it. You see her decide what she\'d do, and be a little surprised, and rather like it.' },
    c6: { text: 'Yes. They can have me. I\'ve had the practice. I\'ll put her name on the hospital, very small, and wait for someone to ask.' },
    z: { text: (g) => (g.flag('joanName') === 'said' ? 'I\'ve spelled it right. I had the page to copy from.' : 'I\'ve signed it "Harrowgate & Daughters." It\'s true, too. It\'s only not all of it.') },
  },
};
const wenna: DialogueTree = {
  start: (g) => (g.flag('a24Wenna') ? 'z' : 'w1'),
  nodes: {
    w1: { text: 'I keep thinking somebody should be on watch. And then I think, against what? It\'s done. She did it.', next: 'w2' },
    w2: {
      text: 'I only met her the few times. She told me my bow was a quarter-inch out. It was, too. I was furious.',
      options: [
        { text: 'Did you fix it?', next: 'w3' },
        { text: 'Get some sleep. I\'ll sit up.', next: 'w4' },
      ],
    },
    w3: { text: 'That night. I never told her. You always think you\'ll tell them later.', effect: once('a24Wenna', 'wenna', 3) },
    w4: { text: 'You won\'t. You\'ll nod off in ten minutes with your mouth open. I\'ll sit up. You sit there and keep me company while you do it.', effect: once('a24Wenna', 'wenna', 3) },
    z: { text: 'There. You dropped off. I didn\'t say anything.' },
  },
};
const ottilie: DialogueTree = {
  start: (g) => (g.flag('a24Ottilie') ? 'z' : 'o1'),
  nodes: {
    o1: { text: 'I\'ve read the crypt dial eight times. Nothing, nothing, nothing. I\'ve written "nothing" eight times, in my best writing.', next: 'o2' },
    o2: {
      text: 'I put the last stroke in. I wasn\'t going to, because she never said it. And then I thought, she\'d be so cross. Forty turns and thirty-nine strokes.',
      options: [
        { text: 'What will you do now?', next: 'o3' },
        { text: 'She\'d have checked it.', next: 'o4' },
      ],
    },
    o3: { text: 'There\'s a blue book with her working in. All of it. Somebody has to go through it with a pencil. It\'ll take about ten years. I thought I\'d start with the easy bits, and I looked, and there aren\'t any.', effect: once('a24Ottilie', 'ottilie', 4) },
    o4: { text: 'She\'d have checked it twice and said "Hm." I\'d give anything for a "Hm."', effect: once('a24Ottilie', 'ottilie', 4) },
    z: { text: 'It hangs straight. I\'ve hung it off the tent pole. The tent pole doesn\'t.' },
  },
};
const tam: DialogueTree = {
  start: (g) => (g.flag('a24Tam') ? 'z' : 't1'),
  nodes: {
    t1: { text: 'I\'ve been passing round a hat. For the ones with no doors. I\'ve told everybody I\'m keeping a tenth. It\'s the only way they\'ll trust me with it.', next: 't2' },
    t2: {
      text: 'I\'m not keeping a tenth. Don\'t you breathe a word.',
      options: [
        { text: 'What\'s got into you?', next: 't3' },
        { text: 'How much have you got?', next: 't4' },
      ],
    },
    t3: { text: 'I\'ve spent my life finding the door before I sat down. And she goes and puts the bar across it herself. I don\'t know. It makes you look at your hands.', effect: once('a24Tam', 'tam', 3) },
    t4: { text: 'Two hundred and six marks, a gold tooth, and a goose. The goose is on loan.', effect: once('a24Tam', 'tam', 3) },
    z: { text: 'The goose has bitten a banker. I\'ve put its share up.' },
  },
};
const wend: DialogueTree = {
  start: (g) => (g.flag('a24Wend') ? 'z' : 'n1'),
  nodes: {
    n1: { text: 'It\'s stopped. In the ground. I\'d had it in my ears so long that I thought it was me.', next: 'n2' },
    n2: {
      text: 'We were told to keep people away from it. My mother, and hers, all the way back. None of us ever thought of turning it off. I don\'t know how to tell them it was forty turns.',
      options: [
        { text: 'You kept it from being worse.', next: 'n3' },
        { text: 'Tell them who turned it.', next: 'n4' },
      ],
    },
    n3: { text: 'Maybe. It\'s what I\'ll say to my mother. She\'ll look at me, and then she\'ll go and hoe something.', effect: once('a24Wend', 'wend', 3) },
    n4: { text: 'I will. I\'ll plant one for her. An oak. She\'d want to know how tall, so I\'ll put a mark on a stick.', effect: once('a24Wend', 'wend', 3) },
    z: { text: 'There\'s something up there. High up. It\'s going round. I don\'t think it\'s angry.' },
  },
};
const TREES: Partial<Record<CompanionId, DialogueTree>> = { wenna, ottilie, tam, wend };
const SEATS: { id: CompanionId; flag: string; at: Pt }[] = [
  { id: 'wenna', flag: 'a24Wenna', at: S(2.6, 7.4) }, { id: 'ottilie', flag: 'a24Ottilie', at: S(-2.6, 7.4) },
  { id: 'tam', flag: 'a24Tam', at: S(2.2, 4.4) }, { id: 'wend', flag: 'a24Wend', at: S(0, 9) },
];
const sat = (g: GameApi) => !!g.flag('a24Hilda') && SEATS.every((s) => !alive(g, s.id) || !!g.flag(s.flag));

// ================================================================ The quests

const FROM = { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', bassaDeal: 'told', strikeEnd: 'day', offerWord: 'lend', corvoFee: 'left', emptyWarn: 'bells', emptyLast: 'school', doorWord: 'kept', lastWord: 'true', 'comp:ottilie:joined': 1, 'comp:wend:joined': 1 };
const DONE = { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', storyStrike: 'done', storyCorvoOffer: 'done', storyWarmGlass: 'done', storyEmptyHill: 'done', storySisters: 'done', storyGreenSeam: 'done', storySpeakingTube: 'done' };

const QUESTS: Record<string, QuestDef> = {
  [JL]: {
    id: JL, name: 'What Joan Left', story: { chapter: 73, title: 'What Joan Left', act: ACT }, next: [CAMP, 'road'],
    notes: (g, s) => {
      if (s === 'bob') return 'Joan left her plumb line on the bolt by the iron door, for Ottilie.';
      if (s === 'bring') return 'I have Joan\'s plumb line. Ottilie is still at the speaking tube.';
      if (s === 'hilda') return 'Ottilie has the plumb line, and she\'s coming up. Somebody has to talk to Hilda.';
      if (s === 'delia') return told(g) ? 'Delia is at the soup table. She has laid three places.' : 'Nobody has told Delia.';
      return g.flag('deliaWith') === 'hilda' ? 'Ottilie has Joan\'s plumb line. Delia is sitting with Hilda.' : 'Ottilie has Joan\'s plumb line. Delia has taken her chair to the place where Joan was, and won\'t look at Hilda.';
    },
    objectives: (_g, s) => {
      if (s === 'bob') return [{ text: 'Fetch the plumb line from the iron door', marker: 'a23Bolt' }];
      if (s === 'bring') return [{ text: 'Take it to Ottilie, at the speaking tube', marker: 'a23_ottilie' }];
      if (s === 'hilda') return [{ text: 'Find Hilda at the edge of the Drop', marker: 'a23_hilda' }];
      if (s === 'delia') return [{ text: 'Go to Delia, at the soup table', marker: 'a23_delia' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'bring' ? { a23_ottilie: '?' } : s === 'hilda' ? { a23_hilda: '?' } : s === 'delia' ? { a23_delia: '?' } : {}),
    walk: { cast: ['a23_ottilie', 'a23_hilda', 'a23_delia'], from: { quests: { ...DONE, [JL]: 'bob' }, flags: FROM } },
  },
  [CAMP]: {
    id: CAMP, name: 'Eighth Camp', story: { chapter: 74, title: 'Eighth Camp', act: ACT }, next: ['storyFourWays', 'ottilie'],
    notes: (_g, s) => (s === 'road' ? 'It\'s the first cold night in Ambry for forty years. There\'s a fire by the soup table, off Founders\' Lane.'
      : s === 'camp' ? 'A fire by the soup table, and everyone who\'s come this far.'
        : 'The green is shut off. The Old Mother came back in the night to the last warm place in the south, and lay down on what\'s left of Cellar Row. She didn\'t touch a house. The whole city is awake, and nobody knows what to do.'),
    objectives: (g, s) => {
      if (s === 'road') return [{ text: 'Go to the fire by the soup table, off Founders\' Lane', marker: 'a24Fire' }];
      if (s !== 'camp') return [];
      return [
        { text: 'Sit with Hilda', done: !!g.flag('a24Hilda'), marker: 'a24_hilda' },
        ...SEATS.filter((c) => alive(g, c.id)).map((c) => ({ text: `Sit with ${COMPANIONS[c.id].name.split(' ')[0]}`, done: !!g.flag(c.flag), marker: 'a24_' + c.id })),
        ...(sat(g) ? [{ text: 'Sleep by the fire', marker: 'a24Fire' }] : []),
      ];
    },
    marks: (g, s): Marks => {
      const m: Marks = {};
      if (s === 'camp') { if (!g.flag('a24Hilda')) m.a24_hilda = '?'; for (const c of SEATS) if (alive(g, c.id) && !g.flag(c.flag)) m['a24_' + c.id] = '?'; }
      return m;
    },
    advance: (g, s) => {
      if (s !== 'road' || !g.compNear(FIRE.x, FIRE.z, 11)) return null;
      if (g.compActive()) g.compDismiss();
      return 'camp';
    },
    walk: { cast: ['a24_hilda', ...SEATS.map((c) => 'a24_' + c.id)], auto: { road: 'camp' }, from: { quests: { ...DONE, [JL]: 'done', [CAMP]: 'road' }, flags: { ...FROM, a23Bob: 1, deliaWith: 'joan' } } },
  },
};

const lit = (g: GameApi) => st(g) === 'road' || inCamp(g);
const evening = (g: GameApi) => !!jl(g);
/** She's come back, and nobody's sitting on that edge any more. */
const back = (g: GameApi) => !!g.flag('a24Mother');

export const ACT_EIGHT_H: RegionContent = {
  id: 'actEightH',
  npcs: [
    npc('a23_ottilie', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, TUBE_SIDE, MOUTHPIECE, (g) => jl(g) === 'bob' || jl(g) === 'bring'),
    npc('a23_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, LIP, DROP, (g) => evening(g) && !lit(g) && !back(g)),
    npc('a23_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA_LOOK as Appearance, S(0, -1.3), S(0, 6), (g) => evening(g) && jl(g) !== 'done'),
    npc('a23_delia_hilda', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA_LOOK as Appearance, dropAt(2.66, lipAt(2.66) + 4.2), LIP, (g) => jl(g) === 'done' && g.flag('deliaWith') === 'hilda' && !lit(g) && !back(g)),
    npc('a23_delia_joan', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA_LOOK as Appearance, JOANS, DROP, (g) => jl(g) === 'done' && g.flag('deliaWith') === 'joan' && !back(g)),
    npc('a24_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA_LOOK as Appearance, S(-4.6, 4.6), FIRE, (g) => lit(g) && g.flag('deliaWith') === 'hilda'),
    npc('a24_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, S(-3.4, 5), FIRE, lit),
    ...SEATS.map((c) => npc('a24_' + c.id, COMPANIONS[c.id].name, COMPANIONS[c.id].title, COMPANIONS[c.id].look as Appearance, c.at, FIRE, (g) => inCamp(g) && alive(g, c.id))),
  ],
  dialogue: {
    a23_ottilie: ottTube, a23_hilda: hilda, a23_delia: delia, a23_delia_hilda: delia, a23_delia_joan: delia, a24_delia: delia, a24_hilda: hildaCamp,
    ...Object.fromEntries(SEATS.map((c) => ['a24_' + c.id, TREES[c.id]!])),
  },
  quests: QUESTS,
  readables: {
    a24Sleep: {
      title: 'The first cold night',
      body: (g) => `You wake because it's got warm.

Nobody's talking. Everyone at the fire is sitting up with their blankets round them, looking the same way. ${g.flag('deliaWith') === 'joan' ? 'Delia has got up out of her chair at last, and Hilda is standing next to her, and one of them has hold of the other\'s sleeve.' : 'Hilda and Delia are under one shawl.'}

She comes down out of the dark without a sound. She's as big as the cathedral. You'd think the wind of it would take the roofs off, and it does take your hat. She goes round once, low, with her neck out, the way you'd look for a dropped ring. Then she puts one foot down on Founders' Lane, and waits, and puts down the next.

She steps over the baker's. She steps over the school. She lowers herself into the hole a bit at a time, on her left side, and moves about until she fits.

She isn't angry. You see it all at once, and you can tell by the quiet that everybody else has too. She's cold. She's been cold since spring. It's the last warm place in the south, and it's where she used to sleep.

She puts her chin down on the end of the lane and breathes out. All along Cellar Row the frost goes off the tiles.`,
      effect: (g) => { if (inCamp(g) && sat(g)) { g.setFlag('a24Mother', 1); g.storyTheme('wonder', 80); g.setStage(CAMP, 'done'); } },
    },
  },
  things: [
    { land: 'serra', id: 'a23Bolt', x: BOLT.x, z: BOLT.z, y: SEAM.y, label: 'Take the plumb line', radius: 2.4, when: (g) => jl(g) === 'bob', use: (g) => { g.setFlag('a23Bob', 1); g.toast('It\'s warm from the door. When you lift it off the bolt it swings twice, and then hangs dead straight.'); g.setStage(JL, 'bring'); } },
    { land: 'serra', id: 'a24Fire', x: FIRE.x, z: FIRE.z, label: 'Sleep by the fire', radius: 2.4, read: 'a24Sleep', when: (g) => inCamp(g) && sat(g) },
  ],
  pieces: [
    { id: 'a24FireP', kind: 'campfire', x: FIRE.x, z: FIRE.z, when: lit },
    { id: 'a24RollA', kind: 'bedroll', x: S(4.6, 8.6).x, z: S(4.6, 8.6).z, ry: 0.8, tint: '#4a5a34', when: lit },
    { id: 'a24RollB', kind: 'bedroll', x: S(-4.8, 8.8).x, z: S(-4.8, 8.8).z, ry: -0.9, tint: '#6a5a3a', when: lit },
    // The Old Mother, back in the place she kept warm: her tail and legs down in the Drop, her chin on the lane between two houses (Act IX sends her to sleep, or doesn't)
    { id: 'a24MotherP', kind: 'mothersleep', x: dropAt(2.9, 3).x, z: dropAt(2.9, 3).z, y: 47, ry: Math.atan2(Math.cos(2.9), Math.sin(2.9)), when: (g) => !!g.flag('a24Mother') && !g.flag('hillEnd') },
  ],
};
