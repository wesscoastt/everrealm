import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { EYRIE, THURSDAY } from '../flight';
import { SKY_ROUNDS } from '../skyRounds';
import { LEDGE_END, NEST_AT, SORTING, TRUUS_AT } from '../../world/eyrie';
import { STAIR_LANDING } from '../../world/serra';
import { at, hook, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// THE EYRIE ABOVE STAIR (world/eyrie.ts), and learning to fly (game/Skyward.ts, data/flight.ts).
//
//   skPost, "Second Post". Truus Bakker kept six griffins and six riders, and they carried the post to the isles. She'd taught them to
//     go up and meet anything that came over the town, so when the Old Mother came over they went. None of them came back. There's
//     a young one left, Thursday, who watched them go from the nest. She's grown, and she's sound, and she won't fly.
//       herring (six of them: she'll take food from somebody new) -> tack (fifteen hundred marks) -> leap (step off the ledge: she
//       won't fly for herself, she'll fly for you) -> rings (the Shoals) -> home (Truus) -> post (the bag to Murdo on Corrie)
//       -> letter (there's one left in the bottom, to Truus) -> choose (`skPostEnd` = 'read' | 'kept' | 'quiet') -> done
//   The letter's from Wim, her son, who rode Sunday. He'd got a place on the packet. He was frightened up there, and had been since
//   the spring, and he was going to tell her at supper. He went up that morning anyway.

const Q = 'skPost';
const f = (g: GameApi, k: string) => g.flag(k);
const landed = (g: GameApi) => at(g, 'storyLight') === 'done' || !!at(g, 'storyShip') || !!f(g, 'skyward');
const TACK = 1500;
const BUCKET = { x: STAIR_LANDING.x - 5, z: STAIR_LANDING.z + 7 };

const look = (o: Partial<Appearance>): Appearance => ({ skin: '#d8a88a', hair: '#8a7a68', eyes: '#4a6a7a', trousers: '#3a3a44', boots: '#241f1c', trim: '#d8cfba', ...o }) as Appearance;
const TRUUS = look({ frame: 'f', skin: '#cf9a7c', hair: '#b8b4ac', hairStyle: 5, tunic: '#4a5a6e', trim: '#c86a3a', cape: '#6a4a36', build: 1.08, age: 0.68 });
const who = (id: string, name: string, title: string, lk: Appearance, p: { x: number; y: number; z: number }, to: [number, number], barks: string[]): NpcDef =>
  ({ land: 'serra', id, name, title, look: lk, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: to, anim: 'idle', y: p.y }], barks }) as NpcDef;

const truus: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return landed(g) ? 'hi' : 'early';
    return s === 'herring' ? (g.count('sk_herring') >= 6 ? 'h5' : 'w1') : s === 'tack' ? 't1' : s === 'leap' ? 'l4' : s === 'rings' ? 'w3' : s === 'home' ? 'm1' : s === 'post' ? 'w4' : s === 'letter' || s === 'choose' ? 'c1' : 'z1';
  },
  nodes: {
    early: { text: 'The post isn\'t running. I\'m sorry about it. Come back when Stair\'s got its roofs on.' },
    hi: { text: 'If you\'ve come about a letter, it\'s downstairs, with all the others. If you\'ve come to look at the view, mind the ledge. There isn\'t a rail. There was never any call for one.', options: [
      { text: 'Six nests, and one bird.', next: 'a1' },
      { text: 'Just the view.' },
    ] },
    a1: { text: 'Monday, Tuesday, Wednesday, Friday, Saturday and Sunday. You name them for the day they hatch, or you\'re there all week. Six griffins and six riders, and they took the post out to the isles and they brought it back. Forty years I\'ve kept them, and my father before that.', next: 'a2' },
    a2: { text: 'And you teach them to go up. That\'s the other half of it. Anything big comes over the town, a griffin goes up to meet it and turns it away. Mostly it\'s eagles. I was very proud of how quick they were.', next: 'a3' },
    a3: { speaker: 'narrator', text: 'She\'s sweeping one of the empty nests while she talks. There\'s nothing in it to sweep.', next: 'a4' },
    a4: { text: 'So when she came over, they went. All six. They didn\'t wait to be told. I stood where you\'re standing.', options: [
      { text: 'I was down on the quay. I saw her.', next: 'a5' },
      { text: 'I\'m sorry.', next: 'a5' },
    ] },
    a5: { text: 'Well. That one\'s Thursday. She was too young to go up. She sat on the edge of that nest and she watched the lot. She\'s full grown now, there\'s nothing the matter with her, and she won\'t put a foot on the ledge. I can\'t say I blame her. She\'s seen what\'s up there.', next: 'a6' },
    a6: { text: 'She\'ll not take food from me, either. I smell of the others. If you\'ve got an hour, Griet puts a bucket of herring out on the quay for her. Six. She counts.', options: [
      { text: 'I\'ll fetch them.', effect: (g) => { g.setStage(Q, 'herring'); } },
      { text: 'I\'ve no head for heights.' },
    ] },
    w1: { text: 'Griet leaves a bucket out for her on the quay, at the bottom of the town. She\'s done it every day since. Don\'t bring five.' },
    h5: { speaker: 'narrator', text: 'You sit down on the edge of the nest and hold one out. Nothing happens for a long time. Then there\'s a beak, very carefully, and no herring. She has the other five a good deal quicker.', effect: (g) => { g.take('sk_herring', 6); }, next: 'h6' },
    h6: { text: 'Look at that. She\'s got her foot on your boot. She does that so you can\'t leave.', next: 't0' },
    t0: { text: 'I\'ve been thinking about it since you went off. She won\'t fly for me and she won\'t fly for herself. But I\'ve known birds that would do a thing for somebody else that they wouldn\'t do on their own account. People, as well.', effect: (g) => { g.setStage(Q, 'tack'); }, next: 't1' },
    t1: { text: `She'll want a harness, and it can't be one of theirs. There's a saddler at Ambry who does them, it's fifteen hundred marks, and I'd pay it if I had it. I've got a roof to put on.`, options: [
      { text: `Here's fifteen hundred.`, next: 'l1', cond: (g) => g.marks >= TACK },
      { text: 'What would I be buying?', next: 't2' },
      { text: 'I\'ll come back when I\'ve got it.' },
    ] },
    t2: { text: 'Her, if she\'ll have you. And everything I know, which is forty years of it. After that you can fly any griffin that\'s got a saddle on. They\'re not particular about who, once you\'ve the knack of sitting still. Only south of the shoals, mind. They won\'t take a rider over open sea.', next: 't1' },
    l1: { speaker: 'narrator', text: 'It comes up from Ambry on the carrier\'s cart, new and stiff and smelling of tallow. Thursday lets you put it on her. She holds up each foot before you ask, because she\'s seen it done.', effect: (g) => { g.addMarks(-TACK); g.setStage(Q, 'leap'); }, next: 'l2' },
    l2: { text: 'Right. Sit back when she goes up, sit forward when she goes down, and don\'t steer with your knees. If you want to go somewhere, look at it. That\'s all there is to it. It took me forty years to get it that short.', next: 'l3' },
    l3: { text: 'The trouble is getting her off the edge. I\'ve tried herring. I\'ve tried shouting. There\'s only one thing I haven\'t tried, and I can\'t do it. I\'m sixty-eight, and if it didn\'t work there\'d be nobody to feed her.', next: 'l4' },
    l4: { text: 'You could step off.', options: [
      { text: 'Off the ledge?', next: 'l5' },
      { text: 'And if she doesn\'t come?', next: 'l6' },
    ] },
    l5: { text: 'Off the end of it. It\'s a hundred foot, near enough, and there\'s water at the bottom. She\'s been watching the end of that ledge since the spring, waiting for somebody to go off it. I think if it was you, she\'d come.', options: [
      { text: 'And if she doesn\'t?', next: 'l6' },
      { text: 'I\'ll do it.' },
    ] },
    l6: { text: 'Then you\'ll be wet, and you\'ll have a word to say to me. Keep your feet together.' },
    w3: { text: 'She\'s out! Look at her! Get back on, she\'ll want to do the rings. Six of them put those rings up. Out over the shoals and back round.' },
    m1: { text: 'Don\'t say anything a minute.', next: 'm2' },
    m2: { speaker: 'narrator', text: 'Truus has got both arms round Thursday\'s neck. Thursday looks at you over her shoulder, as if you might know what this is about.', next: 'm3' },
    m3: { text: 'All right. That\'s that. You went off that ledge as if it was a kerb.', options: [
      { text: 'I was hoping she\'d come.', next: 'm4' },
      { text: 'I had my eyes shut.', next: 'm4' },
    ] },
    m4: { text: 'So did I. Now, then. There\'s a bag downstairs for Corrie. It was going out that morning. It\'s sat there since the spring, and forty-four people on that rock think nobody\'s written to them. Would you? Murdo has it, on the quay. It\'s east, all the way along the coast and then some, and when you think you\'ve missed it you\'re half way.', options: [
      { text: 'I\'ll take it.', effect: (g) => { g.give('corrie_bag'); g.setFlag('skyward', 1); g.setStage(Q, 'post'); g.toast('You can fly: any griffin of yours, and anything else with wings, anywhere in Serra.'); } },
    ] },
    w4: { text: 'Corrie. East, off the end of the Shelves. You\'ll see the mountain first, and then you\'ll smell the sheep.' },
    c1: { text: 'You\'re back. You\'ve got salt all down you. Did he take it? What did he say?', options: [
      { text: 'He said it was about time. He was crying at the time.', next: 'c2' },
    ] },
    c2: { text: 'That\'s Murdo. Well, that\'s the first post since the spring. Is there anything to come back?', effect: (g) => { g.setStage(Q, 'choose'); }, options: [
      { text: 'Give her the letter. "This was in the bottom of the bag. It\'s to you."', next: 'cr1', moral: { id: 'skPost:read', a: 1, tr: { honesty: 3, compassion: 1 }, npc: { sk_truus: 10 } } },
      { text: '"There\'s one for you, in Wim\'s writing. Do you want it now, or shall I hang on to it?"', next: 'ck1', moral: { id: 'skPost:kept', a: 1, tr: { compassion: 3, honesty: 2 }, npc: { sk_truus: 15 } } },
      { text: 'Say nothing about it. "No. Nothing to come back."', next: 'cq1', moral: { id: 'skPost:quiet', a: 0, tr: { deception: 3, compassion: 1 } } },
    ] },
    cr1: { speaker: 'narrator', text: 'She knows the writing. She turns it over twice before she opens it, and she reads it standing up.', effect: (g) => { g.take('wim_letter', 1); }, next: 'cr2' },
    cr2: { text: 'He didn\'t like it. He says he\'s not liked it since the spring. Every morning, he says, going off the end, he counts to ten.', next: 'cr3' },
    cr3: { text: 'I thought he was the easy one. Pieter used to be sick. Joop used to sing. And Wim just got on and went, and I used to say to the others, "Look at Wim."', next: 'cr4' },
    cr4: { speaker: 'narrator', text: 'She folds it along the lines he folded it on.', next: 'cr5' },
    cr5: { text: 'He\'d packed. He had a place on the boat. He\'d every reason in the world to stop in bed that morning, and he heard the bell and he went off the end of that ledge counting to ten. The others were only brave.', effect: (g) => { g.setFlag('skPostEnd', 'read'); }, next: 'e1' },
    ck1: { speaker: 'narrator', text: 'She holds her hand out, and then she takes it back again, and wipes it on her skirt.', next: 'ck2' },
    ck2: { text: 'Is it thick?', options: [{ text: 'One sheet. Both sides.', next: 'ck3' }] },
    ck3: { text: 'That\'s long, for him. You hold on to it. You\'re the post. The post keeps a letter until somebody asks for it, that\'s the rule, my father had one eleven years. I\'ll ask you for it. I just want there to be one more thing he\'s going to say.', effect: (g) => { g.setFlag('skPostEnd', 'kept'); }, next: 'e1' },
    cq1: { text: 'No, there wouldn\'t be. They\'ll want a day or two to find a pen.', next: 'cq2' },
    cq2: { speaker: 'narrator', text: 'It doesn\'t weigh anything. You find you keep checking that it\'s still in your pocket.', effect: (g) => { g.setFlag('skPostEnd', 'quiet'); }, next: 'e1' },
    e1: { text: 'Here. This was Sunday\'s bell. You ring it when you come in over the roofs, so people know it\'s the post. And take these, they\'re feathers off the six of them. If you ever come off, let one go. It won\'t want you to fall. There\'s post stands all over, and bags on every one of them, and I pay for a quick round.', options: [
      { text: 'I\'ll ring it.', effect: (g) => { g.give('sunday_bell'); g.give('feather_token', 5); g.addXp('melee', 8200); g.addMarks(300); g.setStage(Q, 'done'); } },
    ] },
    z1: { text: (g) => (f(g, 'skPostEnd') === 'read' ? 'I\'ve got it up on the wall downstairs, with the tides. I read it in the mornings. I count to ten with him.' : f(g, 'skPostEnd') === 'kept' ? 'Have you still got it? No, don\'t give it me. I only wanted to know you had.' : 'You came in nicely then. You\'re sitting back. Wim used to sit just like that.'), options: [
      { text: 'What have you got for sale?', effect: (g) => { g.openShop('sk_truus'); } },
      { text: 'I\'ll fly the Shoals.', effect: (g) => { g.skyRound?.('shoals'); }, cond: (g) => !!f(g, 'skyThursday') },
      { text: 'What else flies?', next: 'z2' },
      { text: 'Truus. There was a letter in that bag, from Wim. I should have said.', next: 'zq1', cond: (g) => f(g, 'skPostEnd') === 'quiet' },
      { text: 'Do you want to ask me for it?', next: 'zk1', cond: (g) => f(g, 'skPostEnd') === 'kept' },
      { text: 'Something\'s hatched on your ledge.', next: 'zw1', cond: (g) => !!f(g, 'hillWay') && !f(g, 'skyWyvern') },
      { text: 'Take care, Truus.' },
    ] },
    z2: { text: 'Any griffin. The Assembly\'s are very good, they\'re only bored. On Salt Holm they ride gulls, if you don\'t mind the noise. Murra\'s got a man with sea drakes. Those flat lizards from the Glass Flats have wings and all, but I had one here for a month and he only ever used them to sit under.' },
    zq1: { speaker: 'narrator', text: 'You hold it out. She looks at the writing, and she looks at how worn it\'s got at the corners, from being in your pocket.', next: 'zq2' },
    zq2: { text: 'You read it.', options: [
      { text: 'Yes.', next: 'zq3' },
      { text: 'I didn\'t want it to be you that had to.', next: 'zq3' },
    ] },
    zq3: { text: 'You\'d make a good mother and a terrible postman. Give it here.', effect: (g) => { g.take('wim_letter', 1); }, next: 'cr2' },
    zk1: { speaker: 'narrator', text: 'She puts the broom down. She thinks about it for as long as it takes a gull to go from one side of the sky to the other.', next: 'zk2' },
    zk2: { text: 'Go on, then.', effect: (g) => { g.take('wim_letter', 1); }, options: [{ text: 'Give it to her.', next: 'cr2' }, ] },
    zw1: { text: 'It wasn\'t hatched when it got here. I came up on Tuesday, and there was an egg, black, as big as a bucket, and claw marks on the planks as long as my arm. She\'d set it down so carefully. She\'d put hay round it.', next: 'zw2' },
    zw2: { text: 'I had a good long think about the edge, I\'ll tell you that. Then it knocked. You can\'t throw something off a cliff when it\'s knocking.', next: 'zw3' },
    zw3: { text: 'I think it\'s an apology. I don\'t know that I\'ve accepted it. But he\'s two weeks old, and he\'s bigger than Thursday, and he wants to go up. You\'d better have him. I\'ve called him Tuesday. There\'s been two of those before, and they were both good boys.', options: [
      { text: 'I\'ll look after him.', effect: (g) => { g.give('mount_wyvern_tuesday'); g.setFlag('skyWyvern', 1); } },
    ] },
  },
};

const pages: Record<string, Readable> = {
  skWim: { title: 'A letter, one sheet, both sides', body: 'Mam,\n\nDon\'t read this out at supper.\n\nI\'ve got a place on the packet. It\'s only as far as Callis, and it\'s only loading. I\'ve told Anna Ruys I\'ll come on Friday, so I\'ll do the round first and tell you after, only I know I won\'t, so I\'ve put this in the Corrie bag, and Murdo will send it back, and by then I\'ll be gone and you can be as cross as you like.\n\nI don\'t like it up there. I haven\'t since the spring. It\'s nothing that happened. I just looked down one day. I go off the end every morning, and I count to ten, and by ten it\'s mostly all right. I thought it\'d go away. I told Sunday, and she doesn\'t mind.\n\nI know you tell the others to look at me. Please stop doing that.\n\nThere\'s a pie dish of yours under my bed. I\'m sorry about that as well.\n\nWim' } as Readable,
  skRota: { title: 'The rota, chalked on the wall', body: 'MONDAY: Hendrik. Ambry Mouth, the Lazaret.\nTUESDAY: Pieter. Murra. (Take a bucket.)\nWEDNESDAY: Lien. The Bell Rocks. Oil AND wicks.\nFRIDAY: Joop. Salt Holm. No singing over the pans, they\'ve complained.\nSATURDAY: Anke. The Brother\'s Isle. Wait for a reply.\nSUNDAY: Wim. Corrie, Tor Ama. LOOK AT WIM, he\'s never late.\n\nUnder it, in smaller chalk, with the date rubbed out and written in again every day since: no post today.' } as Readable,
};

type FL = { id: string; name: string; breed: 'griffin' | 'gull' | 'seadrake' | 'wyvern'; coat: string; mane: string; cloth: string; rarity: ItemDef['rarity']; desc: string; from: string; glow?: boolean };
const FLOCK: FL[] = [
  { id: THURSDAY, name: 'Thursday', breed: 'griffin', coat: '#8a7a66', mane: '#e8e0cc', cloth: '#c86a3a', rarity: 'legendary', desc: 'The last of the Stair griffins. She came off a ledge after you. She still puts a foot on your boot when you stop, so you can\'t leave.', from: '“Second Post”, at the eyrie above Stair' },
  { id: 'mount_griffin_shingle', name: 'Shingle griffin', breed: 'griffin', coat: '#7a8088', mane: '#c8ccd0', cloth: '#2f4a5a', rarity: 'epic', desc: 'Wild, off the cliffs past the Long Quiet, and grey as they are. Truus got her in with herring and a great deal of patience.', from: 'Truus Bakker, at the eyrie' },
  { id: 'mount_gull_herring', name: 'Great herring gull', breed: 'gull', coat: '#f4f4f0', mane: '#8a929c', cloth: '#c83a2a', rarity: 'epic', desc: 'The Salt Holm people ride them out to the pans. It\'ll carry you all day and take the dinner out of your hand at the end of it.', from: 'Jeltje, on Salt Holm' },
  { id: 'mount_gull_blackback', name: 'Black-backed gull', breed: 'gull', coat: '#f0eee8', mane: '#26282e', cloth: '#e0b040', rarity: 'epic', desc: 'Bigger than the grey sort, and worse tempered. Other gulls get off the wall when it lands.', from: 'Jeltje, on Salt Holm' },
  { id: 'mount_seadrake_lagoon', name: 'Lagoon drake', breed: 'seadrake', coat: '#2a7a80', mane: '#e08a4a', cloth: '#f0e4c8', rarity: 'epic', desc: 'They come up into Murra\'s canals after eels. The glass-blowers feed them, and some of them stay. It would sooner be wet.', from: 'Beppa, on Murra' },
  { id: 'mount_seadrake_deep', name: 'Deepwater drake', breed: 'seadrake', coat: '#1e2a4a', mane: '#6ad8e0', cloth: '#1a1e2a', glow: true, rarity: 'legendary', desc: 'Its sail lights up when it\'s pleased, and when it\'s cold, and when it\'s about to bite somebody.', from: 'Eleven Boats, off the Shelves, now and then' },
  { id: 'mount_wyvern_tuesday', name: 'Tuesday', breed: 'wyvern', coat: '#2a2428', mane: '#a83a24', cloth: '#5a4a3a', rarity: 'legendary', desc: 'Somebody left him on a ledge at Stair, with hay round him. He\'s the third of that name. He\'s being brought up by griffins, and he hasn\'t noticed.', from: 'the eyrie, when the story of the Hill is over' },
];
const items: ItemDef[] = [
  ...FLOCK.map((m) => ({ id: m.id, name: m.name, kind: 'collectible', rarity: m.rarity, stack: false, value: 0, icon: { shape: 'shoe', a: m.coat, b: m.cloth }, mount: { coat: m.coat, mane: m.mane, cloth: m.cloth, breed: m.breed, glow: m.glow }, desc: m.desc, stats: `From: ${m.from}. Use it, or press G, to ride. It flies, in Serra, once you've learned how at the eyrie above Stair.` }) as ItemDef),
  { id: 'feather_token', name: 'Eyrie feather', kind: 'consumable', rarity: 'uncommon', stack: true, value: 12, icon: { shape: 'tail', a: '#e8e0cc', b: '#8a7a66' }, desc: 'Off one of the six. If you come off in mid-air it goes of its own accord, and lets you down gently.', stats: 'Used by itself when you get off a flying mount high up.' } as unknown as ItemDef,
  { id: 'sk_herring', name: 'Thursday\'s herring', kind: 'quest', stack: true, value: 0, icon: { shape: 'fish', a: '#9ab0c0', b: '#5a6a7a' }, desc: 'Out of Griet\'s bucket. Six is the number.' } as unknown as ItemDef,
  { id: 'corrie_bag', name: 'The Corrie bag', kind: 'quest', stack: false, value: 0, icon: { shape: 'bag', a: '#6a5a44', b: '#c86a3a' }, desc: 'Canvas, stamped THE ISLAND POST. It should have gone in the spring.' } as unknown as ItemDef,
  { id: 'wim_letter', name: 'A letter to T. Bakker', kind: 'quest', stack: false, value: 0, icon: { shape: 'book', a: '#ece4d0', b: '#8a7a68' }, desc: 'T. BAKKER, THE EYRIE, STAIR. One sheet, both sides.' } as unknown as ItemDef,
  { id: 'sunday_bell', name: 'Sunday\'s bell', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'bag', a: '#d8a83a', b: '#6a4a36' }, desc: 'A small brass bell on a strap. You ring it when you come in over the roofs, so people know it\'s the post.' } as unknown as ItemDef,
];

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Second Post', region: 'shingle', depth: 'quest',
    notes: (g, s) => (s === 'herring' ? 'Truus Bakker kept the island post at the eyrie above Stair, with six griffins and six riders. They went up to meet the Old Mother, and none of them came back. The one that’s left, Thursday, won’t fly, and she won’t eat for Truus. Griet leaves a bucket of herring out on Stair’s quay. Six of them. She counts.'
      : s === 'tack' ? 'Thursday’s eaten, and she’s put her foot on your boot. She’ll need a harness of her own: fifteen hundred marks.'
        : s === 'leap' ? 'Thursday won’t fly for herself. Truus thinks she might for somebody else. All you have to do is step off the end of the ledge.'
          : s === 'rings' ? 'She came after you. Now fly the Shoals: nine rings, out over the water and back. If you’ve got down, whistle for her, and hold Space off the ground.'
            : s === 'home' ? 'Bring Thursday in to the eyrie. Truus is up on the top.'
              : s === 'post' ? 'You can fly. There’s a bag of post for Corrie that should have gone in the spring: Murdo, on the quay. It’s a long way east.'
                : s === 'letter' ? 'Murdo found one letter left in the bottom of the bag. It’s to Truus, from her son Wim. It isn’t stuck down very well.'
                  : s === 'choose' ? 'Truus wants to know if there was anything to come back.'
                    : f(g, 'skPostEnd') === 'read' ? 'Truus has Wim’s letter up on the wall, with the tides. She counts to ten with him in the mornings.' : f(g, 'skPostEnd') === 'kept' ? 'You’ve a letter for Truus Bakker, to be kept until she asks for it.' : 'The post’s running again. You’ve a letter in your pocket that you never mentioned.'),
    objectives: (g, s) => (s === 'herring' ? [{ text: 'Get six herring from the bucket on Stair’s quay', done: g.count('sk_herring') >= 6, marker: 'skBucket' }, { text: 'Take them to Thursday', marker: 'sk_truus' }]
      : s === 'tack' ? [{ text: 'Pay Truus fifteen hundred marks for the harness', marker: 'sk_truus' }] : s === 'leap' ? [{ text: 'Step off the end of the ledge, on foot', marker: 'skLedge' }]
        : s === 'rings' ? [{ text: 'Fly Thursday through the nine rings', marker: 'skLedge' }] : s === 'home' ? [{ text: 'Land at the eyrie and talk to Truus', marker: 'sk_truus' }]
          : s === 'post' ? [{ text: 'Fly the bag to Murdo, on Corrie', marker: 'kr_murdo' }] : s === 'letter' || s === 'choose' ? [{ text: 'Go back to Truus', marker: 'sk_truus' }] : []),
    marks: (_g, s): Marks => (!s ? { sk_truus: '!' } : s === 'post' ? { kr_murdo: '?' } : s === 'done' || s === 'leap' || s === 'rings' ? {} : { sk_truus: '?' }),
    walk: { cast: ['sk_truus', 'kr_murdo'], from: { quests: { storyLight: 'done' }, marks: 2000 }, auto: { leap: 'rings', rings: 'home' } },
  },
};

export const EYRIE_CONTENT: RegionContent = {
  id: 'eyrie', items, quests, readables: pages,
  npcs: [who('sk_truus', 'Truus Bakker', 'The Eyrie', TRUUS, TRUUS_AT, [NEST_AT.x, NEST_AT.z], ['Mind the ledge.', 'She counts, you know.', 'No post today.', 'The wind\'s gone round.'])],
  dialogue: { sk_truus: truus },
  shops: { sk_truus: { id: 'sk_truus', name: 'The Eyrie', owner: 'sk_truus', stock: [{ item: 'feather_token', price: 60 }, { item: 'mount_griffin_shingle', price: 18000 }], buyRate: () => 0.4, footer: () => 'One feather, one fall.' } as ShopDef },
  things: [
    { land: 'serra', id: 'skLedge', x: LEDGE_END.x, z: LEDGE_END.z, y: LEDGE_END.y, label: 'The end of the ledge', radius: 0.4, look: 'none', when: () => false },
    { land: 'serra', id: 'skBucket', x: BUCKET.x, z: BUCKET.z, label: 'Take six herring for Thursday', radius: 2.6, when: (g: GameApi) => at(g, Q) === 'herring' && g.count('sk_herring') < 6, use: (g: GameApi) => { g.give('sk_herring', 6 - g.count('sk_herring')); g.toast('Six herring. There’s a stone on the lid with FOR THURSDAY chalked on it.'); } },
    { land: 'serra', id: 'skRota', x: SORTING.x, z: SORTING.z, y: SORTING.y, label: 'Read the rota', radius: 2.2, read: 'skRota' },
    ...SKY_ROUNDS.filter((r) => r.id !== 'shoals').map((r) => ({ land: 'serra' as const, id: 'sky:' + r.id, x: r.at[0] + 0.5, z: r.at[1] + 0.5, label: `Fly ${r.name.replace(/^The /, 'the ')}`, radius: 3, look: 'none' as const, use: (g: GameApi) => g.skyRound?.(r.id) })),
  ],
  hooks: (D) => {
    hook(D, 'kr_murdo', (g) => (at(g, Q) === 'post' ? 'sk1' : undefined), {
      sk1: { text: 'Post. For us? We\'d given it up. Peigi said they\'d forgotten where we were. I said how can you forget, we\'re the only thing out here.', next: 'sk2' },
      sk2: { speaker: 'narrator', text: 'He tips it out on the upturned boat. There\'s a seed catalogue, and a birthday card for somebody who\'s had another birthday since. He goes through it slowly, reading out the names. He has to stop for a bit in the middle.', next: 'sk3' },
      sk3: { text: 'About time. You can tell Truus that. About time, and thank you, and is she all right? There\'s one left in the bottom here. It\'s not ours. It\'s to her.', effect: (g: GameApi) => { g.take('corrie_bag', 1); g.give('wim_letter'); g.setStage(Q, 'letter'); g.addMarks(80); }, next: 'sk4' },
      sk4: { text: 'That\'s Wim\'s hand. He did us on Sundays. He\'d never come in for a cup of tea. He\'d sit on the wall there with his feet flat on the ground, both of them, and just breathe. I thought it was the walk up.', options: [
        { text: 'I\'ll see she gets it.' },
        { text: 'It isn\'t stuck down very well.', next: 'sk5' },
      ] },
      sk5: { speaker: 'narrator', text: 'You read it on the wall, where he used to sit. He\'d got a place on the packet, as far as Callis. He didn\'t like it up there. He\'d go off the end every morning and count to ten. He told his griffin, and he couldn\'t tell his mother. It\'s dated the morning the Old Mother came.' },
    });
  },
};
