import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { PACKET } from '../countyPeople';

// The Dunlin's two jetties, Gullmouth's beach and the end of Verandah's boardwalk. Where everybody stands is PACKET in data/countyPeople.ts; what shows is data/storyProps.ts.
//
// nbBoat, THE NEXT BOAT. Digory Nankivell's been going to live with his daughter in Verandah since the tenth of April. He comes down to the jetty every
//   morning with his bag, and there's always something the matter with the boat. Sheba Sleeman, who takes the lines, wants him off her beach. She says. It's
//   Sheba who tells him every morning that it looks low on the one side: he brings her breakfast. And it's Sheba who ties a red rag on the line, so that Keren
//   at the other end knows he's come down again. Keren meets every boat; it's what she's paid for. She'll not fetch him. Her mother died and nobody wrote.
//   What's in the bag is a knit-frock with one sleeve. Her mother wanted Keren home to measure the other arm, and told Digory to write, and he said he had.
//       dig -> over -> lines -> keren -> bag -> choose -> (carry) -> done      `nbEnd` = 'took' | 'went' | 'quiet'
//   Also kept: nbLook (you'd been in his bag), nbL1 and nbL2 (the lines you coiled).

const Q = 'nbBoat';
const end = (g: GameApi) => String(g.flag('nbEnd') ?? '');
type End = 'took' | 'went' | 'quiet';
const finish = (g: GameApi, e: End) => { g.setFlag('nbEnd', e); g.setStage(Q, 'done'); g.addMarks(170); g.addXp('melee', 3000); };
const gone = (g: GameApi) => end(g) === 'went' || end(g) === 'quiet';
const tide = (g: GameApi) => at(g, Q) === 'bag' || at(g, Q) === 'choose';

// ================================================================ Sheba Sleeman, Gullmouth

const sheba: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 's1' : s === 'done' ? (g.flag('nbRag') ? 'zz' : 'z1') : tide(g) ? (g.flag('nbSheba') ? 'sb9' : 'sb1') : s === 'dig' ? 'sw' : s === 'carry' ? 'sc' : 'so'; },
  nodes: {
    s1: { text: 'Mind the line. It won’t mind you.', options: [{ text: 'Which boat’s this?', next: 's2' }, { text: 'Who’s the man with the bag?', next: 's3' }, { text: 'I’ll mind it.' }] },
    s2: { text: 'The Dunlin, for Verandah. It’s nothing to pay. You walk on, you stand still, and after a bit it’s Verandah.', options: [{ text: 'Who’s the man with the bag?', next: 's3' }, { text: 'Thanks.' }] },
    s3: { text: 'Digory Nankivell. He’s going to Verandah.', next: 's4' },
    s4: { text: 'He’s been going to Verandah since the tenth of April.', next: 's5' },
    s5: { speaker: 'narrator', text: 'He’s at the foot of the jetty in his good hat, with his bag by his boot. He’s stood just where the rope comes down.', next: 's6' },
    s6: { text: 'I’ve hit him with it twice. He says sorry. Get him on a boat, or get him off my beach. I don’t mind which.', options: [
      { text: 'I’ll talk to him.', effect: (g) => g.setStage(Q, 'dig') },
      { text: 'He’s not in my way.' },
    ] },
    sw: { text: 'He’s there. He’s the one in the good hat.' },
    so: { text: 'You’ve missed one, or you’re early for one. It comes to the same. Stand on the boards, and not on the rope.' },
    sb1: { text: 'Did she see the rag?', options: [{ text: 'You never told me about the rag.', next: 'sb2' }, { text: 'She’s seen all of them.', next: 'sb2' }] },
    sb2: { text: 'Somebody’d to tell her he was still alive. He wasn’t going to.', options: [{ text: 'Who tells him the boats are bad?', next: 'sb3' }, { text: 'Where’s he gone?', next: 'sb8' }] },
    sb3: { speaker: 'narrator', text: 'She finds something wrong with a knot. There’s nothing wrong with it. You’ve just watched her tie it.', next: 'sb4' },
    sb4: { text: 'He asked me, the first morning, did it look all right. And he’d a face on him. So I said, it’s low on the one side.', next: 'sb5' },
    sb5: { text: 'I thought he’d want the one day.', options: [{ text: 'That was in April.', next: 'sb6' }] },
    sb6: { text: 'He brings a loaf down. He does me an egg. I’ve been on this beach thirty years, and nobody’s ever done me an egg.', next: 'sb7' },
    sb7: { text: 'So I can’t shift him, can I? That’s why I asked you.', next: 'sb8', effect: (g) => g.setFlag('nbSheba', 1) },
    sb8: { text: 'He’s down along the sand, looking at the tide. He’s left his bag. He never leaves his bag.' },
    sb9: { text: 'He’s along the sand there. Go on. I’ve got a boat coming in.' },
    sc: { text: 'I’ve looked at it, and it’s dead level. Go on. I’ve told them to wait for you.' },

    z1: { text: (g) => (end(g) === 'took' ? 'There’s three for breakfast now, and one of them’s not speaking to one of the others. I’ve never had such a nice time.'
      : 'It’s a good clear beach, isn’t it? I can throw it anywhere I like.'), next: 'z2' },
    z2: { speaker: 'narrator', text: (g) => (end(g) === 'took' ? 'She’s found a third mug from somewhere. It’s got a crack in it. You notice she’s the one who’s drinking out of that.'
      : 'She’s put two mugs out. She looks at the other one, and she goes and ties something up.'), next: 'z3' },
    z3: { text: (g) => (end(g) === 'took' ? 'You have the rag. I’ll not be wanting it. I can shout.' : 'You have the rag. There’s nobody to tell her about.'), effect: (g) => { g.give('nb_rag', 1); g.setFlag('nbRag', 1); } },
    zz: { text: (g) => (end(g) === 'took' ? 'She asked him to pass the salt. She asked him by way of me, but I think it counts.'
      : 'I had a day off. I went over. He did me an egg. He’d got one for her as well, and she pretended she’d not had any breakfast.') },
  },
};

// ================================================================ Digory Nankivell

const LATER = ['I nearly got on that one.', 'That one had a goat on it.', 'It was full.'];
const digory: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'd0' : s === 'dig' ? 'd1' : s === 'bag' ? (g.flag('nbLook') ? 'b1' : 'b4') : s === 'choose' ? 'c1' : s === 'carry' ? 'cw' : s === 'done' ? 'z1' : 'dw'; },
  nodes: {
    d0: { text: 'I’m not stopping. I’m only waiting for the boat.' },
    d1: { text: 'Is that the Verandah one?', options: [{ text: 'It is.', next: 'd2' }] },
    d2: { text: 'I’ll get the next one. I don’t like the look of that one. It’s low on the one side.', options: [{ text: 'Is it?', next: 'd3' }, { text: 'Who’s in Verandah?', next: 'd4' }] },
    d3: { speaker: 'narrator', text: 'You have a look. It isn’t.', next: 'd4' },
    d4: { text: 'My daughter’s over there. Keren. She’s written and said will I come and live. There’s a room with a window in it.', options: [{ text: 'So why are you here?', next: 'd5' }] },
    d5: { text: 'I’m going! I’ve got my bag. I’m waiting for a good one, that’s all. There’s no sense drowning.', next: 'd6' },
    d6: { text: 'If you were going over, you could see if she’s there. She’s got red hair, you’ll not miss it. You needn’t say anything.', next: 'd7' },
    d7: { text: 'Only if she’s stood there, when the boat comes in. I’d like to know that.', effect: (g) => g.setStage(Q, 'over') },
    dw: { text: (g) => LATER[Number(g.flag('nbLater') ?? 0) % 3], effect: (g) => g.setFlag('nbLater', (Number(g.flag('nbLater') ?? 0) + 1) % 3), next: 'dw2' },
    dw2: { speaker: 'narrator', text: (g) => (Number(g.flag('nbLater') ?? 0) === 0 ? 'It wasn’t. There was a man lying down on it.' : 'He’s got half a loaf under his arm, and two eggs in his hat.') },

    b1: { text: 'You’ve been in my bag.', options: [{ text: 'I have.', next: 'b2' }, { text: 'What makes you say that?', next: 'b2' }] },
    b2: { text: 'You’ve put the loaf back upside down. It’s all right. I’d have looked.', options: [{ text: 'She was there.', next: 'b5' }] },
    b4: { text: 'Was she there?', options: [{ text: 'She was there.', next: 'b5' }] },
    b5: { text: 'Was she waiting?', options: [{ text: 'She meets every boat. It’s her job. She takes the lines.', next: 'b6' }] },
    b6: { text: 'Does she? Is she any good?', options: [{ text: 'She nearly had my ear off.', next: 'b7' }, { text: 'She’s very good.', next: 'b7' }] },
    b7: { speaker: 'narrator', text: 'He’s so pleased that he has to look at the sea for a bit.', next: 'b8' },
    b8: { text: 'There’s a knit-frock in that bag. It’s her mother’s work. It’s only got the one sleeve.', next: 'b9' },
    b9: { text: 'She’d got as far as that, and she was in bed by then. She said, write to Keren and have her home. I want to measure her other arm.', next: 'b10' },
    b10: { text: 'And I said I had.', options: [{ text: 'And you hadn’t.', next: 'b11' }] },
    b11: { text: 'It was only a chest. I thought she’d be up by Sunday. It’s a long way to fetch somebody for a chest.', next: 'b12' },
    b12: { text: 'Then she asked me, was there any answer. And I said Keren was busy.', next: 'b13' },
    b13: { speaker: 'narrator', text: 'A wave comes up the sand. He watches it all the way in, and all the way out.', next: 'b14' },
    b14: { text: 'She said never mind. She said she’d guess the arm.', next: 'c1', effect: (g) => g.setStage(Q, 'choose') },

    c1: { text: 'I can get on a boat. There’s nothing to it. It’s what I’m to say when I get off.', options: [
      { text: 'Give it to me. I’ll take it over, and I’ll tell her.', next: 'ta1', moral: { id: 'nbBoat:took', a: 2, tr: { honesty: 2, compassion: 2 }, npc: { nb_keren: 15, nb_dig: 5 }, note: 'Told Keren Nankivell what her father couldn’t, and about the other arm.' } },
      { text: 'You tell her. Come on. There’s a boat in.', next: 'tw1', moral: { id: 'nbBoat:went', a: 2, tr: { courage: 2, honesty: 2 }, npc: { nb_dig: 15, nb_keren: 10 }, note: 'Got Digory Nankivell on the Dunlin, and made him do his own telling.' } },
      { text: 'Say her mother made it for her. Then stop talking.', next: 'tq1', moral: { id: 'nbBoat:quiet', tr: { deception: 2, compassion: 2 }, npc: { nb_dig: 15, nb_sheba: -2 }, note: 'Sent Digory Nankivell over the water with half of what he had to say.' } },
      { text: 'Let me think about it.' },
    ] },
    ta1: { text: 'All of it?', options: [{ text: 'All of it.', next: 'ta2' }] },
    ta2: { text: 'Then do the bit about the arm. I’ve practised it on Sheba, and I can’t get past the arm.', effect: (g) => { g.give('nb_frock', 1); g.setStage(Q, 'carry'); } },
    cw: { text: 'Have you told her? No. You’d look worse than that.' },

    tw1: { text: 'What, that one?', options: [{ text: 'That one.', next: 'tw2' }] },
    tw2: { speaker: 'narrator', text: 'He picks up his bag. Then he puts it down and goes and shakes hands with Sheba Sleeman, and it takes them some time to stop.', next: 'tw3' },
    tw3: { text: 'She says it looks a good one. She’s never said that before.', effect: (g) => finish(g, 'went') },

    tq1: { text: 'That’s true, that is. She did make it.', next: 'tq2' },
    tq2: { text: 'I’d not be telling her anything that wasn’t so.', options: [{ text: 'No, you wouldn’t.', next: 'tq3' }] },
    tq3: { speaker: 'narrator', text: '“Your mother made you this,” he says, to his bag. You can hear him all the way up the sand. By the jetty he’s quite good at it.', effect: (g) => finish(g, 'quiet') },

    z1: { text: (g) => (end(g) === 'took' ? 'She’s not speaking to me. She comes down here at noon, and she doesn’t speak to me till four.'
      : end(g) === 'went' ? 'I told her before I’d got both feet off. I thought, if I get them both off, I’ll stop.'
      : 'I said, your mother made you this. She was ever so pleased. She put it on over her coat.'), next: 'z2' },
    z2: { text: (g) => (end(g) === 'took' ? 'She’s coming tomorrow and all.'
      : end(g) === 'went' ? 'She said, mind the rope. That was the Monday. She’d a bit more to say by the Thursday.'
      : 'And then she asked me why there’s only the one sleeve. I said your mother got tired.') },
  },
};

// ================================================================ Keren, and whoever's got the ropes

const keren: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'over' ? 'k1' : s === 'lines' ? 'kl' : s === 'keren' ? 'k5' : s === 'carry' ? 'c1' : s === 'done' ? 'z1' : tide(g) ? 'kb' : 'k0'; },
  nodes: {
    k0: { text: 'Keep off the edge. They come in quicker than you’d think.' },
    k1: { speaker: 'narrator', text: 'There’s a woman with red hair at the end of the boardwalk. She’s looking straight at you, and she’s got her arm up.', next: 'k2' },
    k2: { text: 'Well, catch it, then!', next: 'k3' },
    k3: { speaker: 'narrator', text: 'It’s a rope. It goes past your ear.', next: 'k4' },
    k4: { text: 'You’re no good, are you? There’s two lines there want coiling. Do that, and then you can tell me what you’re staring at.', effect: (g) => g.setStage(Q, 'lines') },
    kl: { text: 'Both of them. Round and round, and flat. It’s not a cat. You needn’t be nice to it.' },
    k5: { text: 'That’ll do. You’ve left a tail on it. Now, what is it?', options: [{ text: 'Are you Keren Nankivell?', next: 'k6' }] },
    k6: { text: 'I am. I meet every boat there is. Who wants to know?', options: [
      { text: 'Your father. He asked if you’d be here.', next: 'k8' },
      { text: 'Nobody. I only wondered.', next: 'k7' },
    ] },
    k7: { text: 'You’ve come off the Gullmouth boat with sand on your boots. That’s off the bit by Sheba’s jetty.', next: 'k8' },
    k8: { text: 'Had he got his good hat on?', options: [{ text: 'You know he’s there?', next: 'k9' }] },
    k9: { text: 'Have a look at the end of that line. The one you’ve just done.', next: 'k10' },
    k10: { speaker: 'narrator', text: 'There’s a bit of red rag tied to it. You coiled it up yourself, and you didn’t think anything of it.', next: 'k11' },
    k11: { text: 'Sheba Sleeman ties that on, if he’s come down. It’s come over every day since April. I’ve got a drawer full.', options: [{ text: 'Why don’t you go and get him?', next: 'k12' }] },
    k12: { text: 'I’ve done mine. I asked him. I told him about the window, and what he’d have for his dinner.', next: 'k13' },
    k13: { text: 'My mother died, and nobody wrote. I got it off a man with some mackerel. I went home, and Dad said I needn’t have come all that way.', next: 'k14' },
    k14: { text: 'So he can get on a boat. It’s free. You can tell him I’m here. Tell him I’m paid to be.', effect: (g) => g.setStage(Q, 'bag') },
    kb: { text: 'Have you told him? What did his face do?' },

    c1: { speaker: 'narrator', text: 'You’ve not got it all the way out of the bag when she stops what she’s doing. She knows the blue.', next: 'c2' },
    c2: { speaker: 'narrator', text: 'You tell her. You do the bit about the arm.', next: 'c3' },
    c3: { text: 'Busy.', next: 'c4' },
    c4: { speaker: 'narrator', text: 'A rope lands next to her. Somebody on the boat shouts. She lets it lie there.', next: 'c5' },
    c5: { text: 'I was sat on that barrel. It was January, there weren’t any boats. I’d have been home by dinner time.', next: 'c6' },
    c6: { speaker: 'narrator', text: 'She holds it up against her. She puts her arm in the arm there is. It’s the right length.', next: 'c7' },
    c7: { text: 'When does she go back? Never mind. I’m the one who knows that.', options: [{ text: 'What’ll you say to him?', next: 'c8' }] },
    c8: { text: 'I’m going to shout. I’ll have it ready by the time I get there.', effect: (g) => { g.take('nb_frock', 1); finish(g, 'took'); } },

    z1: { text: (g) => (end(g) === 'took' ? 'I shouted. I’d had the whole way over to get it ready, and it only took about a minute. And then I’d missed the boat.'
      : end(g) === 'went' ? 'He told me. He was still on the plank. There were eleven people behind him with their luggage.'
      : 'He’s good company. I’d forgotten. He says sorry when I pass him the salt.'), next: 'z2' },
    z2: { text: (g) => (end(g) === 'took' ? 'I’ve missed a few, since. I’m not speaking to him. You can’t do that from over there. He’d not notice.'
      : end(g) === 'went' ? 'I’ve put him on the stern line. He’s terrible at it. He stands just where it lands.'
      : 'I asked him about the sleeve, and he said she got tired. She never got tired in her life.'), options: [{ text: 'It’s only got the one sleeve.', cond: (g) => end(g) !== 'quiet', next: 'z3' }, { text: 'What will you do?', cond: (g) => end(g) === 'quiet', next: 'z4' }, { text: 'I’ll mind the rope.' }] },
    z3: { text: 'I know. I’m not having it finished. That’s where she’d got up to.' },
    z4: { text: 'Nothing. He’ll say, when he’s ready. I’m here for every boat anyway.' },
  },
};
const lad: DialogueTree = { start: () => 'l1', nodes: {
  l1: { text: 'I’ve got the ropes while Keren’s over there not speaking to her dad.', options: [{ text: 'How’s it going?', next: 'l2' }] },
  l2: { text: 'I’ve only been in twice.' },
} };

// ================================================================ Quest

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Next Boat', region: 'saltwind', depth: 'quest',
    notes: (g, s) => ({
      dig: 'Digory Nankivell has been getting the next boat to Verandah since the tenth of April. He stands where Sheba Sleeman’s rope comes down. She’d like him on a boat, or off her beach.',
      over: 'There’s always something the matter with the boat. His daughter Keren has a room for him in Verandah. He’d like to know if she’s stood there when the boat comes in. The Dunlin goes from the jetty, and it’s nothing to pay.',
      lines: 'She’s there. She threw a rope at me. She wants both her lines coiled before she’ll talk.',
      keren: 'I’ve coiled Keren’s lines. Now she wants to know what I was staring at.',
      bag: 'She meets every boat. It’s her job. She’s known about him all along: Sheba ties a red rag on the line whenever he comes down. She won’t fetch him. Her mother died, and nobody wrote to her.',
      choose: 'Her mother was knitting her a frock, and wanted her home to measure the other arm. Digory said he’d written. Then he said Keren was busy. He can get on a boat. He doesn’t know what to say when he gets off.',
      carry: 'I’ve got the frock, with the one sleeve. I said I’d take it to Keren in Verandah and tell her all of it. I’m to do the bit about the arm.',
      done: end(g) === 'took' ? 'I told Keren. She came over on the next boat to shout at him, and she’s come over every day since, not to speak to him.' : end(g) === 'went' ? 'Digory got on a boat. He told her before he’d got both feet off it.' : 'Digory got on a boat, and he gave Keren the frock. He hasn’t told her why it’s only got one sleeve. She’s noticed.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'dig' ? [{ text: 'Talk to the man with the bag', marker: 'nb_dig' }]
      : s === 'over' ? [{ text: 'Cross to Verandah, and see who’s at the end of the boardwalk', marker: 'nb_keren' }]
      : s === 'lines' ? [{ text: 'Coil the stern line', marker: 'nbLine1', done: !!g.flag('nbL1') }, { text: 'Coil the bow line', marker: 'nbLine2', done: !!g.flag('nbL2') }]
      : s === 'keren' ? [{ text: 'Tell Keren what you were staring at', marker: 'nb_keren' }]
      : s === 'bag' ? [{ text: 'Find Digory, back at Gullmouth. He’s left his bag by the jetty', marker: 'nb_dig_tide' }]
      : s === 'choose' ? [{ text: 'Tell Digory what to do', marker: 'nb_dig_tide' }]
      : s === 'carry' ? [{ text: 'Take the frock to Keren in Verandah', marker: 'nb_keren' }] : []),
    marks: (_g, s): Marks => (!s ? { nb_sheba: '!' } : s === 'dig' ? { nb_dig: '?' } : s === 'over' || s === 'keren' || s === 'carry' ? { nb_keren: '?' } : s === 'bag' || s === 'choose' ? { nb_dig_tide: '?' } : {}),
    walk: { cast: ['nb_sheba', 'nb_dig', 'nb_keren', 'nb_dig_tide'] },
  },
};

const coil = (n: 1 | 2) => (g: GameApi): void => {
  g.setFlag('nbL' + n, 1);
  if (g.flag('nbL1') && g.flag('nbL2')) { g.setStage(Q, 'keren'); g.toast('That’s both of them, round and round and flat. There’s a bit of red rag tied to the end of this one.'); }
  else g.toast('You get it round, and round, and flat, more or less. It’s heavier than it looks.');
};
const things: WorldThing[] = [
  { land: 'counties', id: 'nbLine1', x: PACKET.line1.x, y: PACKET.line1.y, z: PACKET.line1.z, label: 'Coil the stern line', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'lines' && !g.flag('nbL1'), use: coil(1) },
  { land: 'counties', id: 'nbLine2', x: PACKET.line2.x, y: PACKET.line2.y, z: PACKET.line2.z, label: 'Coil the bow line', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'lines' && !g.flag('nbL2'), use: coil(2) },
  { land: 'counties', id: 'nbBag', x: PACKET.bag.x, y: PACKET.bag.y, z: PACKET.bag.z, label: 'Look in Digory’s bag', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'bag' && !g.flag('nbLook'),
    use: (g) => { g.setFlag('nbLook', 1); g.toast('A clean shirt, a razor and a loaf. Under those there’s a fisherman’s knit-frock in blue wool, and it’s beautiful work. It’s got one sleeve. The needles are still in it.'); } },
];

// ================================================================ People

const SHEBA: Appearance = { frame: 'f', skin: '#c88f6c', hair: '#8e8a84', hairStyle: 2, eyes: '#4a5a5a', tunic: '#4a5a4a', trim: '#c8b080', shirt: '#d8d0bc', trousers: '#3a3a34', boots: '#2a241e', hat: 'kerchief', hatColor: '#b8442e', lashes: true, build: 1.14, height: 0.95, age: 0.58 };
const DIG: Appearance = { skin: '#dca688', hair: '#d8d2c6', hairStyle: 1, facial: 2, eyes: '#5a7a8a', tunic: '#3a3a42', trim: '#8a7a5a', shirt: '#ece4d2', trousers: '#4a4238', boots: '#2a221c', hat: 'wide', hatColor: '#2e2a2a', build: 0.94, height: 0.96, age: 0.8 };
const KEREN: Appearance = { frame: 'f', skin: '#f0c6a6', hair: '#b8482a', hairStyle: 3, eyes: '#4a7a6a', tunic: '#5a5248', trim: '#c8a860', shirt: '#e4dcc8', trousers: '#3e3a36', boots: '#2a231c', freckles: true, lashes: true, build: 1.08, age: 0.3 };
/** In what her mother got done of it. */
const FROCK: Appearance = { ...KEREN, tunic: '#2a4a7a', trim: '#22406a', shirt: '#e4dcc8', oddSleeve: '#e4dcc8' };
const LAD: Appearance = { skin: '#c89070', hair: '#3a2a20', hairStyle: 1, eyes: '#4a3a2a', tunic: '#4a6a7a', trim: '#d8c8a0', shirt: '#e4dcc8', trousers: '#4a4038', boots: '#2a221c', hat: 'cap', hatColor: '#4a4a52', build: 0.86, height: 0.88, age: 0.08 };
type Spot = { x: number; y?: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: Spot, face: Spot, when: ((g: GameApi) => boolean) | undefined, barks: string[]): NpcDef =>
  ({ id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle', ...(p.y !== undefined ? { y: p.y } : {}) }], when, barks }) as NpcDef;
const npcs: NpcDef[] = [
  who('nb_sheba', 'Sheba Sleeman', 'Takes the lines, Gullmouth', SHEBA, PACKET.sheba, PACKET.gullSea, undefined, ['Mind the line.', 'On the boards, not on the rope.']),
  who('nb_dig', 'Digory Nankivell', 'Waiting for the boat', DIG, PACKET.dig, PACKET.gullSea, (g) => !tide(g) && !gone(g), ['I’ll get the next one.', 'I’m not stopping.']),
  who('nb_dig_tide', 'Digory Nankivell', 'Looking at the tide', DIG, PACKET.tide, PACKET.tideSea, tide, []),
  who('nb_dig_ver', 'Digory Nankivell', 'Has the stern line', DIG, PACKET.digVer, PACKET.verSea, gone, ['Sorry.', 'Is it this one I hold?']),
  who('nb_keren', 'Keren Nankivell', 'Takes the lines, Verandah', KEREN, PACKET.keren, PACKET.verSea, (g) => !end(g), ['Keep off the edge.', 'Lines! Well, catch it!']),
  who('nb_keren_f', 'Keren Nankivell', 'Takes the lines, Verandah', FROCK, PACKET.keren, PACKET.verSea, gone, ['Dad. Not there, Dad.', 'Lines!']),
  who('nb_keren_g', 'Keren Nankivell', 'Not speaking to her father', FROCK, PACKET.kerenGull, PACKET.dig, (g) => end(g) === 'took', ['Tell him his hat’s crooked.', 'I’m not stopping. I’m only waiting for the boat.']),
  who('nb_lad', 'Jacky Trease', 'Has the ropes for now', LAD, PACKET.keren, PACKET.verSea, (g) => end(g) === 'took', ['Catch it! Oh.', 'I’ve only been in twice.']),
];
const items: ItemDef[] = [
  { id: 'nb_frock', name: 'A knit-frock with one sleeve', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'yarn', a: '#2a4a7a', b: '#4a6a9a' }, desc: 'Blue wool, as fishermen wear. The needles are still in it, at the shoulder, where the other arm would start.' },
  { id: 'nb_rag', name: 'A bit of red rag', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'cloak', a: '#b8342a', b: '#8a2420' }, desc: 'It’s been to Verandah and back more than most people. It meant he’d come down again.' },
];

export const NEXT_BOAT: RegionContent = {
  id: 'nextBoat', items, npcs, quests, things,
  dialogue: { nb_sheba: sheba, nb_dig: digory, nb_dig_tide: digory, nb_dig_ver: digory, nb_keren: keren, nb_keren_f: keren, nb_keren_g: keren, nb_lad: lad },
};
