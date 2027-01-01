import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { ACRES as H } from '../serraSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE CANE COAST: "Of Sound Mind" (Twenty Acres, world/serraSteads.ts).
//
// Isidore Tolliver left everything to Mrs. Tolliver. She's a pig. A nephew and a niece have come, and they've brought an apple. The
// pig in the portrait's got her spot on the left. This one's comes off in the wash. She's the third. And the first was dead
// before the will was signed, so he knew: a cutter under bond can't own land here, and nobody had thought to say so about a pig.
//
//   pzWill (Evariste Crumb, the notary, with a letter for a pig):
//   'catch'   She's out. Three places she goes (pzRun 0 to 3).
//   'serve'   Crumb reads her the letter. She eats it.
//   'count'   The portrait, in the front room.
//   'wash'    Eulalie Batt, who feeds her, and a bucket.
//   'grave'   Behind the sty, under the lime tree: MRS. T., and the day.
//   'choose'  Crumb. pzEnd = 'same' (that's her) | 'bond' (the pig buys Eulalie out) | 'kin' (tell him, and let the family have it).

const Q = 'pzWill';
type End = 'same' | 'bond' | 'kin';
const how = (g: GameApi) => String(g.flag('pzHow') ?? '') as End | '';
const pzEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const finish = (g: GameApi, e: End): void => { g.setFlag('pzHow', e); g.setStage(Q, 'done'); g.addMarks(330); g.addXp('farming', 5600); };
const runs = (g: GameApi) => Number(g.flag('pzRun') ?? 0);

const crumb: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'catch' ? 'aw' : s === 'serve' ? 'a9' : s === 'choose' ? 'd1' : s === 'done' ? 'z1' : 'ay'; },
  nodes: {
    a1: { text: 'I’m looking for Mrs. Tolliver. I’ve got a letter for her. I’ve got to put it into her hand.', options: [{ text: 'I haven’t seen her.', next: 'a2' }, { text: 'Who is she?', next: 'a2' }] },
    a2: { text: 'She’s the owner. It’s twenty acres, a house and a boiler. Old Mr. Tolliver died in the spring, and it’s all hers.', next: 'a3' },
    a3: { speaker: 'narrator', text: 'He shows you the will. It says: “To Mrs. Tolliver, the only one who ever came when I called.”', next: 'a4' },
    a4: { text: 'I asked that lady in the yard where I’d find her. She said, “She’s in the cane, and mind, she bites.”', options: [{ text: 'She bites?', next: 'a5' }] },
    a5: { text: 'I thought it was an odd thing to say about a widow.', next: 'a6' },
    a6: { speaker: 'narrator', text: 'Something goes past the end of the house, quite fast. It’s pink, and it weighs about as much as the two of you.', next: 'a7' },
    a7: { text: 'I’ve been a notary for twenty-six years. I don’t suppose you’d fetch her for me?', effect: (g) => g.setStage(Q, 'catch') },
    aw: { text: 'I’ve looked it up. There’s nothing to say that she can’t. I’ve looked it up twice.' },
    ay: { text: 'I’ve put the letter in her trough. I read it to her first. She was very attentive.' },
    a9: { speaker: 'narrator', text: 'Mrs. Tolliver sits down on his foot. He reads her the letter. She eats it.', next: 'a10' },
    a10: { text: 'Well. That’s served. I’ve only got to say who she is, and sign. There’s a portrait in the front room. Would you go and see that it’s her?', options: [{ text: 'It’s a pig, Mr. Crumb.', next: 'a11' }] },
    a11: { text: 'I’ve got the nephew and the niece over there. They’ve come a long way, and they’ve brought an apple. I want it done right.', effect: (g) => g.setStage(Q, 'count') },

    d1: { speaker: 'narrator', text: 'He’s sitting on the edge of the trough. He’s got the seal out, and he’s holding it as if it was an egg.', next: 'd2' },
    d2: { text: 'You’ve seen the portrait, and you’ve seen her. I’ll only ask the once, and I’ll write down what you say. Is that Mrs. Tolliver?', options: [{ text: 'What happens if it isn’t?', next: 'd3' }, { text: 'What did he want?', next: 'd5' }, { text: 'I’ve got an answer.', next: 'd7' }] },
    d3: { text: 'Then she’s dead, and it goes to the family. They’ve asked me twice what land fetches. I don’t think they’re bad. Their coats are pawned. They’ve got the tickets pinned in.', options: [{ text: 'What did Mr. Tolliver want?', next: 'd5' }, { text: 'I’ve got an answer.', next: 'd7' }] },
    d5: { text: 'I drew that will up. He said, “Can I leave it to my cutter?” I said no, she’s bonded. It’s the law on this coast. He said, “Who can I leave it to?”', next: 'd6' },
    d6: { text: 'I said anybody who isn’t bonded. He looked out of the window for a bit. Then he asked me how you spell Mrs.', options: [{ text: 'How much is her bond?', next: 'd8' }, { text: 'I’ve got an answer.', next: 'd7' }] },
    d8: { text: 'Forty marks. She’ll never clear it. They put the boots on, and the cane knife, and the water.', next: 'd7' },
    d7: { text: 'So. Is it her?', options: [
      { text: 'That’s her. I’d know her anywhere.', next: 'e1', moral: { id: 'pzWill:same', tr: { deception: 2, loyalty: 2 }, npc: { pz_eulalie: 15, pz_crumb: 5, pz_fabrice: -5, pz_zeph: -5 }, note: 'Swore before a notary that a pig was Mrs. Tolliver.' } },
      { text: 'She’s got money now. Couldn’t a pig pay off a bond?', next: 'f1', moral: { id: 'pzWill:bond', a: 2, tr: { compassion: 2, generosity: 1 }, npc: { pz_eulalie: 20, pz_crumb: 15, pz_fabrice: -5, pz_zeph: -5 }, note: 'Had a pig buy Eulalie Batt out of her bond.' } },
      { text: 'She’s the third. The first one died before he signed.', next: 'k1', moral: { id: 'pzWill:kin', tr: { honesty: 3 }, npc: { pz_eulalie: -5, pz_crumb: 5, pz_fabrice: 15, pz_zeph: 15 }, note: 'Told the truth about Mrs. Tolliver, and the family had the twenty acres.' } },
      { text: 'Let me think.' },
    ] },
    e1: { text: 'You’re sure? It’s only that the spot’s on the other side.', options: [{ text: 'She’s turned round.', next: 'e2' }] },
    e2: { speaker: 'narrator', text: 'He looks at you for a long time. He’s got a very straight face. It’s costing him something.', next: 'e3' },
    e3: { text: 'So she has. I’ll put “turned round”. Nineteen years old, and in very good health. I expect she’ll see us all out.', effect: (g) => finish(g, 'same') },
    f1: { speaker: 'narrator', text: 'He puts the seal down. He opens the book, and turns over a page, and another. His lips are moving.', next: 'f2' },
    f2: { text: 'It says “any person or estate”. She’s an estate. She could pay it this afternoon.', next: 'f3' },
    f3: { text: 'And then that lady isn’t bonded. And if Mrs. Tolliver were to make a will of her own, I’d have to ask if she was of sound mind.', options: [{ text: 'She’s the soundest person here.', next: 'f4' }] },
    f4: { speaker: 'narrator', text: 'You hold the pig. Crumb holds the ink. It takes four goes, and she gets one on his trousers. But it’s a very good trotter.', effect: (g) => finish(g, 'bond') },
    k1: { text: 'Before he signed? So he was leaving it to a pig that was dead.', options: [{ text: 'He knew. He was leaving it to Eulalie.', next: 'k2' }] },
    k2: { text: 'I know that he was. I’ve got to write down what’s so. I can’t seal what he wanted.', next: 'k3' },
    k3: { speaker: 'narrator', text: 'He goes and tells them. The niece sits down on the step. The nephew takes the apple out of his pocket. He looks at it, and he gives it to the pig.', effect: (g) => finish(g, 'kin') },
    z1: { text: (g) => (pzEnd(g) === 'same' ? 'I’m only passing. I come by every year to see how she’s keeping. She’s smaller than I remember. I’ve put “slimmer”.'
      : pzEnd(g) === 'bond' ? 'I’ve hung the trotter in my office. I tell people it’s a client. I’ve had eleven cutters in since, and they’ve all brought pigs.'
      : 'I’ve asked the Exchange to look at that law. I wrote, “A pig may own land here, and a woman may not.” I underlined “pig”.') },
  },
};

const eulalie: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'wash' ? 'b1' : s === 'grave' ? 'bg' : s === 'choose' ? 'by' : s === 'done' ? 'z1' : s === 'catch' ? 'bc' : 'b0'; },
  nodes: {
    b0: { text: 'I only feed her. I don’t know anything about any letter.' },
    bc: { text: 'She likes the ditch, and the back of the house, and anywhere you’ve just been. Don’t run. She thinks that it’s a game.' },
    bg: { text: 'It’s under the lime tree. I do the weeds on Sundays.' },
    by: { text: 'I’ve packed. It didn’t take long.' },
    b1: { text: 'You’ve been in looking at the picture.', options: [{ text: 'The spot’s on the left.', next: 'b2' }, { text: 'It’s a good likeness.', next: 'b2' }] },
    b2: { speaker: 'narrator', text: 'Mrs. Tolliver’s standing in the yard. Her spot’s on the right. It’s rained a bit since this morning, and it’s run.', next: 'b3' },
    b3: { text: 'I do it with walnuts. I did it in a hurry, and I had her facing the other way.', options: [{ text: 'This isn’t Mrs. Tolliver.', next: 'b4' }] },
    b4: { text: 'She’s the third. You can’t keep a pig for nineteen years. I thought that somebody would’ve said, by now.', next: 'b5' },
    b5: { text: 'As long as she’s alive, it’s hers, and somebody’s got to feed her. So I’ve got the sty, and the room over it. That’s all I’ve done. I’ve not taken a thing.', options: [{ text: 'When did the first one die?', next: 'b6' }] },
    b6: { text: 'Nine years back, in February. Mr. Tolliver dug it himself. He’d not let me help, and he was seventy. You can go and look. It’s got the day on.', effect: (g) => g.setStage(Q, 'grave') },
    z1: { text: (g) => (pzEnd(g) === 'same' ? 'I’ve got the fourth one in the shed. She’s five weeks. I’m doing her spot on the left.'
      : pzEnd(g) === 'bond' ? 'I’ve got twenty acres. I walked round it this morning, and I touched all the corners. She came with me. I didn’t call her. She just came.'
      : 'I thought they’d have me out. Zephyrine asked me how you hold the knife. I said, “By the other end.”'), next: 'z2' },
    z2: { text: (g) => (pzEnd(g) === 'same' ? 'I asked him once what’d happen when I’m gone. He said, “I should think that somebody’ll start painting you.”'
      : pzEnd(g) === 'bond' ? 'I’ve taken on two cutters. They were on forty marks each. Mrs. Tolliver saw to it.'
      : 'They’ve put my name on the gate, under theirs. It’s not the same as it being mine. It’s on the gate, though.') },
  },
};

const fabrice: DialogueTree = { start: (g) => (pzEnd(g) ? 'z1' : at(g, Q) === 'choose' ? 'k2' : 'k0'), nodes: {
  k0: { text: 'He was our uncle. We were very close. He was a tall man. Or he wasn’t. Zeph, was he tall?', next: 'k1' },
  k1: { as: 'pz_zeph', text: 'He’s bringing up that apple again. I told him to leave it at the inn.', next: 'k3' },
  k3: { text: 'It’s for the pig! It’s a present. I don’t know why everybody looks at me.' },
  k2: { text: 'I sold my coat to get here. I don’t want the land. I want to sit down somewhere, and nobody come and ask me for the rent.' },
  z1: { text: (g) => (pzEnd(g) === 'same' ? 'We’ve been to see the pig. I said, “Hello, Auntie.” I think she’s got his eyes.'
    : pzEnd(g) === 'bond' ? 'Miss Batt’s given us the two rows by the ditch. She said, “He’d have called you as well, if he’d had your address.” I’ve cut my thumb nine times.'
    : 'I’ve cut eleven stalks. Eulalie’s done the rest of the field. She says I’ve a gift for carrying.') },
} };
const zeph: DialogueTree = { start: (g) => (pzEnd(g) ? 'z1' : 'k0'), nodes: {
  k0: { text: 'We had one letter from him in thirty years. It said, “Come and see the pig.” We thought that he’d gone funny.', next: 'k1' },
  k1: { text: 'I wish we’d come and seen the pig.' },
  z1: { text: (g) => (pzEnd(g) === 'same' ? 'I can count, you know. Pigs don’t do nineteen. I looked at that woman, and I looked at her boots, and I thought, no. Let her have it.'
    : pzEnd(g) === 'bond' ? 'I keep her books. It’s the first time I’ve had numbers that went up.'
    : 'I go and sit in the front room. There’s him, in the picture, holding the pig. He’s got my brother’s ears. He looks so happy.') },
} };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Of Sound Mind', region: 'cane', depth: 'quest',
    notes: (g, s) => (({
      catch: 'Isidore Tolliver left twenty acres to Mrs. Tolliver. She’s a pig. Evariste Crumb’s got to put a letter into her hand, and she’s loose.',
      serve: 'You don’t chase her. You sit down and say her name. She’s with Evariste Crumb now, and he’s got his letter out.',
      count: 'She’s served. She ate it. Crumb’s got to be sure she’s the right pig, and there’s a portrait in the front room.',
      wash: 'In the portrait her spot’s on the left. This one’s is on the right. I’d better talk to whoever feeds her.',
      grave: 'This is the third Mrs. Tolliver. Eulalie Batt paints the spot on with walnuts. The first one’s under the lime tree, with the day on.',
      choose: 'The first pig died in February, and he signed the will in the March after. He knew. He’d wanted it to be Eulalie’s, and she’s bonded, so it can’t be. Crumb wants to know if that’s her.',
      done: how(g) === 'same' ? 'I swore it was her. Mrs. Tolliver’s nineteen, and in very good health.' : how(g) === 'bond' ? 'The pig’s bought Eulalie out of her bond, and left her twenty acres. It’s signed with a trotter.' : 'The family’s got the twenty acres. They’re no good at it. Eulalie’s name’s on the gate.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (g, s) => (s === 'catch' ? [{ text: runs(g) ? 'Catch Mrs. Tolliver. She’s gone again' : 'Catch Mrs. Tolliver', marker: 'pzRun' + Math.min(2, runs(g)) }]
      : s === 'serve' ? [{ text: 'See the letter served. Talk to Evariste Crumb', marker: 'pz_crumb' }]
      : s === 'count' ? [{ text: 'Look at the portrait, in the house', marker: 'pzPortrait' }]
      : s === 'wash' ? [{ text: 'Talk to Eulalie Batt, by the sty', marker: 'pz_eulalie' }]
      : s === 'grave' ? [{ text: 'Look under the lime tree', marker: 'pzGrave' }]
      : s === 'choose' ? [{ text: 'Talk to Evariste Crumb', marker: 'pz_crumb' }] : []),
    marks: (_g, s): Marks => (!s ? { pz_crumb: '!' } : s === 'wash' ? { pz_eulalie: '?' } : s === 'choose' || s === 'serve' ? { pz_crumb: '?' } : {}),
    walk: { cast: ['pz_crumb', 'pz_eulalie'] },
  },
};

const MISSED = ['You nearly had her. She’s gone round you, and through Crumb’s legs, and off to the ditch.', 'She lets you put a hand on her. Then she takes you eleven yards on your stomach.'];
const things: WorldThing[] = [
  ...H.runs.map((p, i): WorldThing => ({ land: 'serra', id: 'pzRun' + i, x: p.x, z: p.z, label: 'Catch the pig', radius: 3, look: 'none', when: (g: GameApi) => at(g, Q) === 'catch' && runs(g) === i,
    use: (g: GameApi) => { if (i < 2) { g.setFlag('pzRun', i + 1); g.toast(MISSED[i]); } else { g.setFlag('pzRun', 3); g.toast('You sit down. You say, “Mrs. Tolliver.” And she comes.'); g.setStage(Q, 'serve'); } } }) as WorldThing),
  { land: 'serra', id: 'pzPortrait', x: H.portrait.x, z: H.portrait.z + 1.4, label: 'Look at the portrait', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'count', use: (g) => { g.toast('It’s an old man in his best coat. He’s got a pig on his knee, and she’s got a spot over her eye. It’s over the left one.'); g.setStage(Q, 'wash'); } },
  { land: 'serra', id: 'pzGrave', x: H.grave.x, z: H.grave.z, label: 'Read the stone', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'grave', use: (g) => { g.toast('MRS. T. She Came When She Was Called. It’s dated the ninth of February. He signed the will that same year, on the third of March.'); g.setStage(Q, 'choose'); } },
];

const CRUMB: Appearance = { skin: '#c89070', hair: '#6a5a48', hairStyle: 4, facial: 1, eyes: '#5a4a3a', tunic: '#3a3a44', trim: '#a88a4a', shirt: '#f0e8d4', trousers: '#4a4446', boots: '#2a2420', hat: 'straw', hatColor: '#d8c088', build: 1.05, height: 0.98, age: 0.5 } as Appearance;
const EULALIE: Appearance = { frame: 'f', skin: '#7a4e34', hair: '#1e1612', hairStyle: 2, eyes: '#3a2418', tunic: '#b8863a', trim: '#e0d0a0', shirt: '#e8dcc0', trousers: '#5a4a38', boots: '#3a2a1e', apron: true, build: 1.05, height: 1, age: 0.45 } as Appearance;
const FABRICE: Appearance = { skin: '#d0a080', hair: '#8a5a34', hairStyle: 3, eyes: '#4a6a5a', tunic: '#8a7a9a', trim: '#c8b888', shirt: '#e8dcc4', trousers: '#5a4e44', boots: '#2e241a', build: 0.88, height: 1.04, age: 0.3 } as Appearance;
const ZEPH: Appearance = { frame: 'f', skin: '#d0a080', hair: '#8a5a34', hairStyle: 9, eyes: '#4a6a5a', tunic: '#5a7a6a', trim: '#d8c898', shirt: '#ece0c8', trousers: '#4a4438', boots: '#2e241a', build: 0.9, height: 1, age: 0.35 } as Appearance;
type At = { x: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: At, face: At, barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle' }], barks }) as NpcDef;
const npcs: NpcDef[] = [
  who('pz_crumb', 'Evariste Crumb', 'Notary, of Pitch Landing', CRUMB, H.crumb, { x: H.crumb.x + 6, z: H.crumb.z + 4 }, ['Mrs. Tolliver? Madam?', 'I’ve looked it up twice.']),
  who('pz_eulalie', 'Eulalie Batt', 'Feeds the pig', EULALIE, H.eulalie, { x: H.sty.x, z: H.sty.z + 2 }, ['She likes the ditch.', 'I only feed her.']),
  who('pz_fabrice', 'Fabrice Tolliver', 'The nephew', FABRICE, H.fabrice, H.zeph, ['It’s a present!', 'Was he tall, Zeph?']),
  who('pz_zeph', 'Zephyrine Tolliver', 'The niece', ZEPH, H.zeph, H.fabrice, ['I told you to leave it at the inn.']),
];

export const SOUND_MIND: RegionContent = {
  id: 'soundMind', npcs, quests, things, dialogue: { pz_crumb: crumb, pz_eulalie: eulalie, pz_fabrice: fabrice, pz_zeph: zeph },
};
