import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { WorldThing } from '../places_regional';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import { WHITLOW_BELL, WHITLOW_HOUSE, WHITLOW_OLDMAN } from '../../world/morrow';
import { live, liveY, whitlowPass } from '../../world/gammer';

// THE ROUND (gmRound), Gammer's third story (docs/GAMMER.md). Mercy Holloway teaches the Back's children the Round, four
// harbours in a verse, and there's a fifth line she doesn't teach: "And Whitlow for the bell." Whitlow is an empty
// village on the Held Country's north coast (world/sites.ts buildWhitlow). Its bell rang Gammer round the reef off its
// point, the Teeth, in fog. Sixty-one years ago the Back's boat went ashore there at night and took the three capstones
// of black off the Old Man, Whitlow's barrow, to trim Gammer. The dead got up, the village emptied, and the bell-keeper
// died on the point ringing it. His daughter Annis Rudd has come back, at seventy-three, to ring it again.
//
// Offered by Mercy once Riding High is done. 'hep' (Hep remembers the girl on the point who waved with both arms) ->
// 'book' (Dunstan's landing book, in the crate on the landing: the Back's own record, and it lies) -> 'whitlow' (Annis
// Rudd) -> 'kerb' (the Old Man's west kerbstone: two hands cut palms down) -> 'hollow' (three stones in Gammer's Hollow
// with the same hands, oiled) -> 'mercy' (her grandmother Ada rowed the boat) -> 'agnes' (the stones are the Trimmer's to
// give: the choice) -> home: 'lay' (carry them to Whitlow and lay them) -> 'annis2'; kept: 'tell' (Annis) -> 'end'
// (Mercy) -> done. Flag gmRound = 'home' | 'kept'. While the Old Man is stripped his dead walk at Whitlow (spawns below).

const Q = 'gmRound', HIGH = 'gmHigh';
const OM = WHITLOW_OLDMAN, BELL = WHITLOW_BELL, H = WHITLOW_HOUSE;

// ---------------------------------------------------------------- when she passes, in Annis's words
const span = (sec: number) => (sec < 50 ? `${Math.max(5, Math.round(sec / 5) * 5)} seconds` : `${Math.round(sec / 60)} minute${Math.round(sec / 60) === 1 ? '' : 's'}`);
function passTime(): string {
  const w = whitlowPass();
  if (w.near) return `She's off the point now. ${span(w.left)} and she's past.`;
  return `She'll be off the point in ${span(w.wait)}. Once a round. You can set a clock by her, if you'd a clock.`;
}

// ---------------------------------------------------------------- Annis Rudd
const NORTH = { skin: '#e0b898', eyes: '#4a5a6a' };
const npcs: NpcDef[] = [
  {
    land: 'morrow', id: 'wl_annis', name: 'Annis Rudd', title: 'Whitlow',
    look: { ...NORTH, skin: '#d8ac8c', hair: '#ece8e0', hairStyle: 2, tunic: '#3a4a4a', trim: '#a89878', trousers: '#2e2a28', boots: '#2a2018', cape: '#4a3a2e', hat: 'kerchief', hatColor: '#5a3a3a', lashes: true, build: 0.9, height: 0.94, age: 1 },
    schedule: [{ from: 0, to: 24, at: [H.x + 2.5, H.z + H.d + 1.5], face: [H.x + 2.5, H.z + H.d + 8], anim: 'idle' }],
    barks: ['Mind the Old Man. He\'s up.', 'Fog tonight, I\'d say.', 'You\'re not from the Held.'],
  },
];

const items: ItemDef[] = [
  { id: 'gm_oldman', name: 'The Old Man\'s stones', kind: 'quest', rarity: 'rare', stack: true, value: 0, icon: { shape: 'ore', a: '#1e1e22', b: '#6a6a70' }, desc: 'Black, heavy as their name, oiled till they shine. On each, two hands are cut, palms down, fingers spread.' },
  { id: 'gm_kelp_bread', name: 'Kelp bread', kind: 'food', rarity: 'common', stack: true, value: 18, icon: { shape: 'bread', a: '#5a6a3a', b: '#c8a868' }, desc: 'Mercy Holloway\'s, baked on the Back. Dark and salty, and better than it sounds.', heal: 150, stats: 'Restores 150 health.' },
];

// ---------------------------------------------------------------- Mercy, in the schoolroom
const mercyNodes: Record<string, DNode> = {
  mr0: { text: 'Whitlow. You want to know where it is. So did I, at your age. My grandmother wouldn\'t say.', next: 'mr01' },
  mr01: { text: 'Hep Bligh is the oldest on the Back. If anyone heard that bell with her own ears, it was Hep. She\'ll tell you it\'s nothing. Ask her twice.', options: [{ text: 'I\'ll ask her.', effect: (g) => g.setStage(Q, 'hep') }, { text: 'Another time.' }] },
  mrWait: {
    text: (g) => {
      const s = at(g, Q);
      return s === 'hep' ? 'Hep\'s on the Brow. Ask her twice.'
        : s === 'book' ? 'Dunstan\'s books? I didn\'t know he kept them. I\'m not sure I wanted to.'
          : s === 'agnes' ? 'Agnes is in the Trim House. I said I\'d come if you wanted me. I\'m still here, so you know how that\'s gone.'
            : 'Whitlow. On the Held? There\'s nothing on the Held. That\'s what they told us.';
    },
  },
  mr1: { speaker: 'narrator', text: 'She stops the children mid-verse and sends them out on deck. When the door shuts she stays at the chalkboard, with her back to you.', next: 'mr2' },
  mr2: { text: 'You found it.', options: [{ text: 'The Back\'s boat took the black off Whitlow\'s barrow. A.H. was at the oars.', next: 'mr3' }] },
  mr3: { text: 'Ada Holloway. My grandmother.', next: 'mr4' },
  mr4: { text: 'When she was dying she said the Round over and over. All four, then the fifth. Then she said, "Teach them four. The fifth is ours to carry." I thought she meant a debt. Money owed somewhere.', next: 'mr5' },
  mr5: { text: 'I asked you to find a bell because I didn\'t want to find it myself. That\'s the truth of it. I\'m sorry.', options: [{ text: 'The stones are in the Hollow. Three of them.', next: 'mr6' }, { text: 'You could have told me.', next: 'mr5b' }] },
  mr5b: { text: 'Told you what? That I had a verse and a bad feeling? You\'d have been right to laugh. I needed someone to go and look who wasn\'t afraid of what was there.', next: 'mr6' },
  mr6: { text: 'Then they\'re Agnes\'s to give. Everything in the Hollow is the Trimmer\'s. Go to her. I\'ll come with you if you want me there. I\'d rather not.', options: [{ text: 'I\'ll go.', effect: (g) => g.setStage(Q, 'agnes') }] },
  mrEnd: {
    text: (g) => (g.flag(Q) === 'home'
      ? 'We passed Whitlow at noon. Annis Rudd was on the point, waving with both arms. Every child on the Back was at the rail waving back, singing all five. Hep said it was the wind making her eyes run.'
      : 'I teach all five now, and what the fifth one means. The little ones ask what happened to the girl who waved. I tell them she\'s an old woman now, and she rings a bell.'),
    next: 'mrEnd2',
  },
  mrEnd2: {
    text: (g) => (g.flag(Q) === 'home'
      ? 'I\'ve written Ada\'s name in my own book, under the verse. That\'s where it belongs. Here. It\'s not much, but you were the one who went.'
      : 'When we pass the point, they wave at it. Both arms. Nobody taught them that. Here. It\'s not much, but you were the one who went.'),
    options: [{ text: 'Thank you, Mercy.', effect: (g) => finish(g) }],
  },
  mrAfter: {
    text: (g) => (g.flag(Q) === 'home' ? 'All five, from the top. They sing the fifth loudest. Children always do.' : 'All five, from the top. They go quiet on the fifth. I don\'t make them sing it louder.'),
    options: [{ text: 'How does the Round go?', next: 'me1' }, { text: 'Bye.' }],
  },
};
function finish(g: GameApi): void {
  g.addMarks(380);
  g.give('gm_kelp_bread', 4);
  g.setStage(Q, 'done');
}

// ---------------------------------------------------------------- Hep, on the Brow
const hepNodes: Record<string, DNode> = {
  rh1: { text: 'Whitlow? Mercy\'s been at you. There\'s nothing at Whitlow. Rocks and a cove.', options: [{ text: 'Mercy said to ask you twice.', next: 'rh2' }, { text: 'All right.' }] },
  rh2: { speaker: 'narrator', text: 'She scrubs the same bit of shell for a while. Below you the great eye opens and shuts.', next: 'rh3' },
  rh3: { text: 'There was a bell on the point. In fog you\'d hear it off the Teeth, that\'s the reef there, and she\'d lean out from it. Like a cow from a gate. Nobody steered her. She knew the bell.', next: 'rh4' },
  rh4: { text: 'And a girl. Every round, on the point, waving with both arms like she was trying to stop us. We called her the Waver. I was twenty. I waved back.', next: 'rh4b' },
  rh4b: { text: 'Then one round, no bell. No girl. Never again.', next: 'rh5' },
  rh5: { text: 'That winter she went on the Teeth in fog. She\'s a scar on her left fore-flipper you could lie down in. Nobody on the Back ever asked why the bell stopped. I didn\'t either.', options: [{ text: 'Who would know?', next: 'rh6' }] },
  rh6: { text: 'Dunstan keeps the landing books. His father kept them, and his father. Every time the Back\'s boat went ashore, somebody wrote it down. They\'re in the crate on the landing. He\'ll say you have to ask. You don\'t.', options: [{ text: 'I\'ll look.', effect: (g) => g.setStage(Q, 'book') }] },
  rhWait: { text: 'The crate on the landing. Dunstan sits on it, mostly. Move him.' },
  rhAfter: {
    text: (g) => (g.flag(Q) === 'home'
      ? 'Fog off the Teeth last round. I heard the bell before I saw the cliff. She leaned out from it like she\'d never stopped. Sixty-one years. She never forgot it.'
      : 'I still hear the bell off the Held. Thinner every round. She\'s an old woman, up those steps. So am I. I don\'t climb anything.'),
    options: [{ text: 'And Sal?', cond: (g) => at(g, 'gmLetters') === 'done', next: 'ltAfter' }, { text: 'Bye.' }],
  },
};

// ---------------------------------------------------------------- Dunstan, at the landing
const dunstanNodes: Record<string, DNode> = {
  dr1: { text: 'The old books? In the crate. Sixty years of "boat ashore, boat back". Read them if you want sleep. Mind, they\'re the Back\'s. I don\'t lend them.' },
  drBoat: {
    text: () => `Whitlow? We go by the point, close enough to throw a stone. I don't put in there. Nobody does. ${passTime()}`,
    options: [
      { text: 'Row me ashore at Whitlow.', cond: () => whitlowPass().near, effect: (g) => { if (!g.gammerBoat('ashore', 'whitlow')) g.toast('She\'s past the point. Dunstan won\'t row after it.'); } },
      { text: 'Bye.' },
    ],
  },
};

// ---------------------------------------------------------------- Agnes, in the Trim House
const agnesNodes: Record<string, DNode> = {
  ar1: { speaker: 'narrator', text: 'She\'s at her table with the marks book. When you say Whitlow, she puts the pen down and lines it up with the edge of the page.', next: 'ar2' },
  ar2: { text: 'Gran called those three the Old Man\'s. She oiled them every round till she couldn\'t get down the stair, and then she made me. I thought it was her joke. They\'re heavy as old men.', next: 'ar3' },
  ar3: {
    text: (g) => (g.flag(HIGH) === 'cut'
      ? 'And now Ines has had the white off her, we could spare them. That\'s the worst of it. Gran couldn\'t. We can.'
      : g.flag(HIGH) === 'bought' ? 'You bought seven stones back for this Hollow. Now you\'re here to take three out. I\'m not saying you\'re wrong. I\'m saying I can count.'
        : 'Every hearth on the Back went down into that Hollow. Every one of those is somebody\'s kitchen. Those three are somebody\'s grave.'),
    next: 'ar4',
  },
  ar4: { text: 'Three stones out and she rides a finger higher. A finger\'s nothing in summer. In a hard winter, with ice on her shell, a finger is kelp or no kelp.', next: 'ar4b' },
  ar4b: { text: 'Eighty people live on her. That\'s the sum I do every night.', next: 'ar5' },
  ar5: {
    text: 'So. You\'ve been to Whitlow and back. What do they want, there?',
    options: [
      { text: 'They\'re the Old Man\'s. They go home.', next: 'arHome', moral: { id: 'gmRound:home', a: 1, tr: { honesty: 2, compassion: 1 }, npc: { gm_mercy: 15, gm_hep: 10, gm_agnes: -5, wl_annis: 25 } } },
      { text: 'Keep them. The Back has to come first.', next: 'arKept', moral: { id: 'gmRound:kept', tr: { loyalty: 2 }, npc: { gm_agnes: 15, gm_mercy: -5, wl_annis: -15 } } },
      { text: 'I need to think.' },
    ],
  },
  arHome: { text: 'Then you carry them. Not Dunstan, not Fen. I won\'t have the Back seen rowing black in to Whitlow a second time. Once was enough for the book.', next: 'arHome2' },
  arHome2: { speaker: 'narrator', text: 'She goes down into the Hollow ahead of you, and lifts each stone out herself, and wipes the oil off it with her apron before she hands it over.', next: 'arHome3' },
  arHome3: { text: 'Tell the woman with the bell. Tell her. No. Don\'t tell her anything from me. She\'s no reason to want it.', options: [{ text: 'I\'ll take them home.', effect: (g) => { g.give('gm_oldman', 3); g.setFlag(Q, 'home'); g.setStage(Q, 'lay'); } }] },
  arKept: { text: 'Then they stay, and I oil them, and Gran\'s joke stays a joke.', next: 'arKept2' },
  arKept2: { text: 'Go and tell the woman with the bell. Somebody from the Back ought to. It won\'t be me.', options: [{ text: 'I\'ll tell her.', effect: (g) => { g.setFlag(Q, 'kept'); g.setStage(Q, 'tell'); } }] },
  arWait: { text: (g) => (at(g, Q) === 'lay' ? 'You\'ve three stones in your pack and a face like a funeral. Go on.' : 'Have you told her? Then go and tell her.') },
  arAfter: {
    text: (g) => (g.flag(Q) === 'home'
      ? 'The Hollow\'s three stones light. I do the sum every night. So far it comes out.'
      : 'I oil them still. Gran\'s joke. I don\'t laugh at it.'),
    next: 'agAfter',
  },
};

// ---------------------------------------------------------------- Annis, at Whitlow
const annisNodes: Record<string, DNode> = {
  an0: {
    text: (g) => (at(g, Q) ? 'You\'re back.' : 'You\'re not from the Held. Nobody\'s from the Held any more. Sit down if you\'re stopping. Stand if you\'re not.'),
    options: [
      { text: 'Mercy Holloway sent me. About a bell.', cond: (g) => at(g, Q) === 'whitlow', next: 'an1' },
      { text: 'When does Gammer go by?', next: 'anTime' },
      { text: 'What happened here?', cond: (g) => at(g, Q) !== 'whitlow', next: 'anWhat' },
      { text: 'Bye.' },
    ],
  },
  anTime: {
    text: () => passTime(),
    options: [
      { text: 'Row me out to her.', cond: () => whitlowPass().near, effect: (g) => { if (!g.gammerBoat('out', 'whitlow')) g.toast('She\'s past the point. Annis won\'t row after her.'); } },
      { text: 'Bye.' },
    ],
  },
  anWhat: { text: (g) => (g.flag(Q) === 'home' ? 'They lie still. I sleep with the door open now. Doesn\'t sound much. It\'s everything.' : 'The Old Man\'s up. Leave him be, and he\'ll leave you. Mostly.'), next: 'an0' },
  an1: { text: 'Holloway.', next: 'an2' },
  an2: { speaker: 'narrator', text: 'She puts the rope she\'s mending down in her lap and looks at the sea for a while.', next: 'an3' },
  an3: { text: 'Ada Holloway rowed the boat. I was twelve. I saw it from the point.', next: 'an3b' },
  an3b: { text: 'My dad saw their lamp on the water and didn\'t like it, so he rang. No fog. He rang till his hands bled. They didn\'t stop.', options: [{ text: 'Their book says there was no bell.', next: 'an4' }] },
  an4: { text: 'Then their book\'s a liar. Write that in it.', next: 'an5' },
  an5: { text: 'Every village on the Held grew up round one of the old kingdom\'s barrows. We kept the black on it and the dead kept down. That was the bargain.', next: 'an5b' },
  an5b: { text: 'The Old Man was ours. The Back had a turtle riding high, and there was black on our hill.', next: 'an6' },
  an6: { text: 'Three stones off his crown. You\'d not think three stones would be enough. They got up the second night.', next: 'an7' },
  an7: { text: 'Dad sent Mam and me up the coast to Holm. He stayed. Fog was due, he said, and somebody had to ring the turtle round the Teeth.', next: 'an7a' },
  an7a: { text: 'They found him on the point with the rope round his wrist. He\'s under the cairn up there.', options: [{ text: 'Why come back?', next: 'an8' }, { text: 'I\'m sorry.', next: 'an7b' }] },
  an7b: { text: 'So was everybody. Nobody brought the stones back.', next: 'an8' },
  an8: { text: 'This spring I heard a digger at Cold Harbour put the black back on his mother\'s barrow, and they lay down. So I came to see if I could do the same.', next: 'an8b' },
  an8b: { text: 'I\'m seventy-three. There\'s no black left on the Held. The runners had it all.', next: 'an9' },
  an9: { text: 'So I ring the bell when she goes by. She still hears it. She turns her head. That\'s something.', options: [{ text: 'Where would the stones be now?', next: 'an10' }] },
  an10: { text: 'On the turtle, I should think, holding her down. Go and look at the Old Man first. Look at his kerb, the west stone. Then you\'ll know them if you see them. Mind yourself. He\'s up.', options: [{ text: 'I\'ll look.', effect: (g) => g.setStage(Q, 'kerb') }] },
  anWait: { text: (g) => (at(g, Q) === 'kerb' ? 'The west kerbstone. You\'ll see.' : 'On the turtle, I should think. You\'ll know them.'), next: 'an0' },
  // home: the stones laid
  an11: { text: 'I saw. From the door. They lay down like tired dogs.', next: 'an12' },
  an12: { speaker: 'narrator', text: 'She doesn\'t thank you. She takes your hand and holds it, hard, and lets it go.', next: 'an13' },
  an13: { text: 'Dad\'s bell, then. Next fog I\'ll ring her round the Teeth. Tell Mercy Holloway her children can sing the fifth verse. Tell her I said so.', options: [{ text: 'I\'ll tell her.', effect: (g) => g.setStage(Q, 'end') }] },
  // kept: told
  an14: { text: 'They\'re keeping them.', next: 'an15' },
  an15: { speaker: 'narrator', text: 'She nods, as if you\'ve told her the weather.', next: 'an16' },
  an16: { text: 'Then I\'ll ring till I can\'t get up the steps. After that she\'ll find her own way round the Teeth, or she won\'t. She managed before there was a Whitlow.', options: [{ text: 'I\'m sorry.', next: 'an17' }, { text: 'There are eighty people on her.', next: 'an17' }] },
  an17: { text: 'Tell Mercy Holloway the verse is still true. Where the bell is. That\'s where Whitlow is.', options: [{ text: 'I\'ll tell her.', effect: (g) => g.setStage(Q, 'end') }] },
};

// ---------------------------------------------------------------- the quest
const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Round', region: 'morrow', depth: 'quest',
    notes: (g, s) => {
      if (s === 'hep') return 'The Back\'s children learn the Round: four harbours in a verse. Mercy Holloway doesn\'t teach the fifth line, "And Whitlow for the bell." Her grandmother said Whitlow was "where the bell is". Hep Bligh, on the Brow, is the oldest on the Back.';
      if (s === 'book') return 'Hep remembers a bell on a point that rang Gammer round a reef called the Teeth in fog, and a girl who waved from it with both arms. One round the bell stopped, and that winter Gammer went on the Teeth. Dunstan Rook\'s landing books are in the crate on the landing.';
      if (s === 'whitlow') return 'The Back\'s landing book: "Whitlow. Night. No bell. Boat ashore, A.H. at the oars, H.S. in the stern. 3 wt aboard. Nothing given." Then the boat was never sent again, by order of H.S., and Whitlow is scored out. Whitlow is a cove on the Held Country\'s north coast, west of the bell on the point. Somebody there has smoke.';
      if (s === 'kerb') return 'Annis Rudd, the bell-keeper\'s daughter, says the Back\'s boat took three stones of black off the Old Man, Whitlow\'s barrow. The dead got up and the village emptied. Her father died on the point ringing the bell. She told me to look at the west kerbstone of the Old Man.';
      if (s === 'hollow') return 'The Old Man\'s west kerbstone has two hands cut into it, palms down. His crown is stripped and his dead are walking. If the three stones are still on Gammer, they\'re in the Hollow under the Trim House.';
      if (s === 'mercy') return 'Three stones in Gammer\'s Hollow have the same hands cut on them, and somebody keeps them oiled. A.H. in the landing book is Ada Holloway, Mercy\'s grandmother.';
      if (s === 'agnes') return 'Mercy\'s grandmother Ada told her, dying, "Teach them four. The fifth is ours to carry." The stones are the Trimmer\'s to give. Agnes Scutt is in the Trim House.';
      if (s === 'lay') return 'Agnes gave me the Old Man\'s three stones. They go back on his crown at Whitlow.';
      if (s === 'annis2') return 'The Old Man has his stones back, and his dead lay down in the snow. Annis Rudd should hear it from me.';
      if (s === 'tell') return 'The Old Man\'s stones stay in Gammer\'s Hollow. Eighty people ride on her trim. Somebody from the Back should tell Annis Rudd, and Agnes won\'t.';
      if (s === 'end') return 'Annis Rudd has a message for Mercy Holloway.';
      return g.flag(Q) === 'home'
        ? 'The Old Man\'s stones are back on his crown, and Whitlow\'s dead lie still. Annis Rudd rings Gammer round the Teeth in fog, and the Back\'s children sing all five lines of the Round.'
        : 'The Old Man\'s stones stay in Gammer\'s Hollow and Agnes oils them. Whitlow\'s dead still walk. Annis Rudd rings the bell while she can climb the steps, and the Back\'s children wave at it.';
    },
    objectives: (g, s) => (s === 'hep' ? [{ text: 'Ask Hep Bligh on the Brow about Whitlow', marker: 'gm_hep' }]
      : s === 'book' ? [{ text: 'Read the old landing book in the crate on Gammer\'s landing', marker: 'gmLandingBook' }]
        : s === 'whitlow' ? [{ text: 'Find whoever lives at Whitlow, on the Held Country\'s north coast', marker: 'wl_annis' }]
          : s === 'kerb' ? [{ text: 'Look at the Old Man\'s west kerbstone', marker: 'gmKerb' }]
            : s === 'hollow' ? [{ text: 'Look for the stones in Gammer\'s Hollow', marker: 'gmOldStones' }]
              : s === 'mercy' ? [{ text: 'Tell Mercy Holloway what you found', marker: 'gm_mercy' }]
                : s === 'agnes' ? [{ text: 'Talk to Agnes Scutt in the Trim House', marker: 'gm_agnes' }]
                  : s === 'lay' ? [{ text: 'Lay the stones back on the Old Man at Whitlow', marker: 'gmLay' }]
                    : s === 'annis2' || s === 'tell' ? [{ text: 'Talk to Annis Rudd at Whitlow', marker: 'wl_annis' }]
                      : s === 'end' ? [{ text: 'Go back to Mercy Holloway', marker: 'gm_mercy' }] : []),
    marks: (g, s): Marks => (!s && at(g, HIGH) === 'done' ? { gm_mercy: '!' }
      : s === 'hep' ? { gm_hep: '?' } : s === 'whitlow' || s === 'annis2' || s === 'tell' ? { wl_annis: '?' }
        : s === 'mercy' || s === 'end' ? { gm_mercy: '?' } : s === 'agnes' ? { gm_agnes: '?' } : {}),
    walk: { cast: ['gm_mercy', 'gm_hep', 'gm_dunstan', 'wl_annis', 'gm_agnes'], from: { quests: { [HIGH]: 'done' } } },
  },
};

// ---------------------------------------------------------------- things
const onHer = (o: Omit<WorldThing, 'x' | 'z' | 'y' | 'land'> & { spot: string; dx?: number; dz?: number }): WorldThing => {
  const p = live(o.spot, o.dx ?? 0, o.dz ?? 0);
  const { spot, dx: _x, dz: _z, ...rest } = o;
  return { land: 'morrow', ...rest, get x() { return p[0]; }, get z() { return p[1]; }, get y() { return liveY(spot); } } as WorldThing;
};

const things: WorldThing[] = [
  // the landing book: in the crate on the landing, by Dunstan's post
  onHer({ id: 'gmLandingBook', spot: 'dunstan', dx: -5, dz: -1, label: 'Read the old landing book', radius: 2.4, when: (g) => !!at(g, Q) && at(g, Q) !== 'hep', read: 'gmLandingBook' }),
  // the three stones, at the stair end of the Hollow
  onHer({ id: 'gmOldStones', spot: 'bays', dx: 6, label: 'Look at the stones by the stair', radius: 3.5, when: (g) => at(g, Q) === 'hollow',
    use: (g) => {
      g.toast('Three of the stones nearest the stair shine. Someone oils them, and not long ago: there\'s a rag folded on the boards beside them. On each, two hands are cut, palms down, fingers spread.');
      g.setStage(Q, 'mercy');
    } }),
  { land: 'morrow', id: 'gmKerb', x: OM.x - OM.r - 0.5, z: OM.z + 0.5, label: 'Look at the kerbstone', radius: 2.6, when: (g) => at(g, Q) === 'kerb',
    use: (g) => {
      g.toast('Two hands are cut into the west kerbstone, palms down, fingers spread. The way you\'d tell a dog to stay. Up on the crown, three beds in the gravel where slabs lay, scraped to the rock. The dead about the mound don\'t look at you. They look at the sea.');
      g.setStage(Q, 'hollow');
    } },
  { land: 'morrow', id: 'gmLay', x: OM.x + 0.5, z: OM.z + 0.5, label: 'Lay the stones back on the Old Man', radius: 4, when: (g) => at(g, Q) === 'lay' && g.has('gm_oldman', 3),
    use: (g) => {
      g.take('gm_oldman', 3);
      g.setFlag('gmOldManLaid', 1);
      g.toast('You set the three stones back in their beds on the Old Man\'s crown, the hands on them facing up. The dead about the mound stop where they stand. One by one they kneel, and lie down in the snow, facing the sea.');
      g.setStage(Q, 'annis2');
    } },
  { land: 'morrow', id: 'wlBell', x: BELL.x + 0.5, z: BELL.z + 0.5, y: BELL.y, label: 'Ring the bell', radius: 3,
    use: (g) => g.toast(whitlowPass().near
      ? 'The bell\'s voice goes out over the water. Off the point, Gammer\'s great head comes round toward the sound, holds there a moment, and turns away to open sea.'
      : 'The bell\'s voice goes out over the water and comes back off the cliffs. Nothing out there answers it. Not yet.') },
];

const readables = {
  gmLandingBook: {
    title: 'The Back\'s landing book',
    body: 'Calf-bound, salt-stained, in a dozen hands. Most of it reads the same: the harbour, the boat ashore, what went in it.\n\n"Whitlow. Bell rung, fog. Boat ashore. Fish two creel, fleeces six, for rope. J.R."\n"Whitlow. Bell rung, fog. Boat ashore. Kelp ten bundle for peat. J.R."\n\nThen, in a careful hand:\n\n"Whitlow. Night. No bell. Boat ashore, A.H. at the oars, H.S. in the stern. 3 wt aboard. Nothing given."\n\nAnd two rounds later, the same hand:\n\n"Boat not sent. By order H.S."\n\nAfter that, Whitlow doesn\'t appear again. Somebody has run a line through the name every time it comes up, back to the first page.',
    effect: (g: GameApi) => { if (at(g, Q) === 'book') g.setStage(Q, 'whitlow'); },
  },
};

// ---------------------------------------------------------------- the dialogue
const annisTree: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    return s === 'kerb' || s === 'hollow' ? 'anWait' : s === 'annis2' ? 'an11' : s === 'tell' ? 'an14' : 'an0';
  },
  nodes: annisNodes,
};

export const GAMMER_ROUND_CONTENT: RegionContent = {
  id: 'gammerRound', items, npcs, quests, things, readables,
  dialogue: { wl_annis: annisTree },
  // Whitlow's dead, about the Old Man, while he's stripped
  spawns: [
    { land: 'morrow', tag: 'whitlow', type: 'risen', at: [[OM.x - 10, OM.z + 2], [OM.x - 4, OM.z - 10], [OM.x + 8, OM.z - 8], [OM.x + 10, OM.z + 4], [OM.x - 8, OM.z + 8]], when: (g: GameApi) => !g.flag('gmOldManLaid') },
  ],
  hooks: (D) => {
    hook(D, 'gm_mercy', (g) => { const s = at(g, Q); return s === 'mercy' ? 'mr1' : s === 'end' ? 'mrEnd' : s === 'done' ? 'mrAfter' : s ? 'mrWait' : undefined; }, mercyNodes);
    addOption(D, 'gm_mercy', 'me1', { text: 'Where is Whitlow?', cond: (g) => at(g, HIGH) === 'done' && !at(g, Q), next: 'mr0' });
    // (once Letters on the Round is done Hep always opens on Sal, so then she opens on Whitlow and Sal is an option)
    hook(D, 'gm_hep', (g) => { const s = at(g, Q); return s === 'hep' ? 'rh1' : s === 'book' ? 'rhWait' : s === 'done' && at(g, 'gmLetters') === 'done' ? 'rhAfter' : undefined; }, hepNodes);
    addOption(D, 'gm_hep', 'hpChat', { text: 'About Whitlow.', cond: (g) => at(g, Q) === 'done', next: 'rhAfter' });
    hook(D, 'gm_agnes', (g) => { const s = at(g, Q); return s === 'agnes' ? 'ar1' : s === 'lay' || s === 'tell' ? 'arWait' : s === 'done' || s === 'annis2' || s === 'end' ? 'arAfter' : undefined; }, agnesNodes);
    hook(D, 'gm_dunstan', (g) => (at(g, Q) === 'book' ? 'dr1' : undefined), dunstanNodes);
    addOption(D, 'gm_dunstan', 'du1', { text: 'Do you ever put in at Whitlow?', cond: (g) => !!at(g, Q) && at(g, Q) !== 'hep', next: 'drBoat' });
  },
};
