import type { DialogueTree, GameApi } from '../../game/api';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { QuestSpawn, WorldThing } from '../places_regional';

// THE FIGHTERS GUILD (owner 2026-11-14: "add mages and fighters guilds around the world, verandah has both";
// "questlines for them too"). Its hall is the owner\'s own Fighters Guild in Verandah, by the Vanguard Hospital, kept
// by Ancrum Treneer, who held the gate in the second raid with a fishing gaff at nine years old (data/content/
// verandahHalls.ts has him and Hob Tresidder, the trainer). It trains the King\'s Guard and the caravan guards and hires
// out to anyone with honest trouble. Its one rule is the Guild\'s word: a Guild sword is never hired to collect a debt
// or break a strike. It has a chapter house on the quay at Gullmouth, over the water in the Counties.
//
// Chapters (each a rank):
//   fgFeet     FEET FIRST (Initiate): Hob\'s floor, then a first contract: run the footpads off the Port Sands.
//              Rewritten 2026-12-11: their lookout is Wyn, twelve, left behind under the upturned boat. Hand him to
//              the dock, let him go, or bring him to Hob (Ancrum held the gate at nine). fgLad = 'dock' | 'go' | 'hob'.
//   fgChapter  THE GULLMOUTH CHAPTER (Sword): the chapter house has gone quiet. Its master, Hamon Kessell, has taken
//              Harrowgate\'s money to clear striking porters off the quay. Talk him round (he tears up the contract)
//              or bring his letter to Ancrum (he\'s struck off and the chapter is yours to hold). fgJory = 'round' | 'off'.
//              Rewritten 2026-12-11: Ancrum only knows Hamon has stopped writing. Hamon says nothing is wrong; a crane
//              porter tells you about Tuesday on the crane steps, and gives you the grey sword-knot Hamon's own son
//              left on his coat. 'jory' -> 'quay' -> 'knot' -> 'back' -> done. (Jory Kessell renamed Hamon: four Jorys.)
//   fgLights   WRECKERS' LIGHTS (Shieldbearer): the King\'s Dock hires the Guild against the wreckers on Awschitz Head.
//              On their leader, a note of the tides, in a Verandah clerk\'s hand. Ancrum sends it to the king.
//              Rewritten 2026-12-11: Ancrum wants the hand named first. Hugh Carne at the Customs house knows it:
//              Treweek, his under-clerk, gone on Tuesday's packet with a quarter's wages in advance. Hugh asks to
//              take it to the king himself; or Ancrum sends it sealed. fgTides = 'hugh' | 'ancrum'.
//   fgWord     THE GUILD\'S WORD (Captain): Commander Joan Ellery of the King\'s Guard comes with the king\'s offer: the
//              Guild under the Guard\'s colours, the king\'s pay and the king\'s orders. Ancrum is retiring and leaves it
//              to you. Take the commission, or keep the Guild free. fgEnd = 'king' | 'free'.

const FEET = 'fgFeet', CHAPTER = 'fgChapter', LIGHTS = 'fgLights', WORD = 'fgWord';

/** The hall\'s door side, where people stand to be met (the sign is on its east wall). */
const HALL = { x: -2957.5, z: 2000.5 };
/** Gullmouth\'s chapter house is on the quay street, by Bet Polglase. */
const JORY = { x: 1749.5, z: 601.5 };
const SANDS: [number, number][] = [[-2934, 1902], [-2941, 1907], [-2930, 1909], [-2945, 1901]];
const HEAD: [number, number][] = [[-3455, 1907], [-3461, 1915], [-3452, 1918], [-3464, 1909]];
const NOTE = { x: -3458.5, z: 1912.5 };

const done = (g: GameApi, q: string) => at(g, q) === 'done';
const kills = (g: GameApi, tag: string) => Number(g.flag('kills:' + tag) ?? 0);
const rank = (g: GameApi, r: number) => { const cur = g.flag('fac:fighters'); if (typeof cur !== 'number' || cur < r) g.setFlag('fac:fighters', r); };
const jory = (g: GameApi) => g.flag('fgJory') as 'round' | 'off' | undefined;

// ================================================================ Ancrum Treneer, Master of the Guild (hooked onto his talk)

const ancrumNodes: DialogueTree['nodes'] = {
  // I. Feet First
  fj1: { text: 'You want to join. Everybody wants to join on a Monday. By Friday they want their mothers.', next: 'fj2' },
  fj2: { text: 'Hob takes the new ones on the floor. If he says you\'ll do, you get a contract. If the contract doesn\'t kill you, you get a badge. That\'s the whole of it.', next: 'fj3' },
  fj3: { text: 'One more thing, and it\'s the only thing. The Guild\'s word: a Guild sword is never hired to collect a debt or to break a strike. Not for money, not for a king. Say it back.', next: 'fj4' },
  fj4: {
    text: 'Well?',
    options: [
      { text: 'Never to collect a debt, never to break a strike.', effect: (g) => g.setStage(FEET, 'floor'), next: 'fj5' },
      { text: 'Why those two?', next: 'fjWhy' },
    ],
  },
  fjWhy: { text: 'Because those are the two jobs that pay best and leave the worst marks. The old kingdom\'s guild took both. The second raid came through a gate nobody would hold for them.', next: 'fj4' },
  fj5: { text: 'Good. Go and let Hob knock you down.' },
  fjBack: {
    text: (g) => (g.flag('fgLad') === 'hob' ? 'Four footpads off the Port Sands, and you came back with a fifth, twelve years old, who\'s eaten two of Hob\'s dinners already. Hob says he falls over properly. So do you.'
      : g.flag('fgLad') === 'dock' ? 'Four footpads off the Port Sands, and their lookout in the dock lock-up. The dock pays for that too. Hob says you fall over properly, which is rarer than you\'d think.'
      : 'Four footpads off the Port Sands, and the cargo landed. Hob says you fall over properly, which is rarer than you\'d think.'),
    next: 'fjBack1b',
  },
  fjBack1b: {
    text: (g) => (g.flag('fgLad') === 'hob' ? 'I was nine when I held the gate. Somebody gave me a gaff and didn\'t ask whose I was. We\'ll feed him.'
      : g.flag('fgLad') === 'go' ? 'And the lookout ran. Good. A boy who runs from the Guild remembers that the Guild let him.'
      : 'He\'s twelve. The dock will keep him a week and let him out hungrier. That\'s the dock\'s business. It was your contract.'),
    next: 'fjBack2',
  },
  fjBack2: {
    text: 'Initiate of the Fighters Guild. Wear it like you mean it.',
    effect: (g) => { g.setStage(FEET, 'done'); rank(g, 0); g.addMarks(40); g.give('fg_badge', 1); },
  },
  // II. The Gullmouth Chapter
  fc1: { text: 'The Guild has a chapter house in Gullmouth, over the water. Hamon Kessell keeps it. Good man. Was a good man. He hasn\'t written in two months.', next: 'fc2' },
  fc2: { text: 'Twenty years he\'s written on the first of the month. Complaints about the roof, mostly, and his boy\'s sword arm. Two months, nothing.', next: 'fc3' },
  fc3: { text: 'Go over and see him. If something\'s wrong, I want to know why before I want to know anything else.', effect: (g) => g.setStage(CHAPTER, 'jory') },
  fcRound: { text: 'He tore it up? Hm. Then the chapter\'s poorer and the Guild\'s word is still the Guild\'s word. I\'ll send him a barrel and a letter. The letter will be shorter than the barrel.', next: 'fcDone' },
  fcOff: { speaker: 'narrator', text: 'Ancrum reads the factor\'s letter twice, then folds it very small and puts it in his pocket, as if it might get out.', next: 'fcOff2' },
  fcOff2: { text: 'Twenty years I\'ve known Hamon. He held the north stair at the second raid when he was fourteen. Struck off. I\'ll write it myself. And the Gullmouth chapter wants a sword in it who keeps the word: that\'s you, when you\'re over there.', next: 'fcDone' },
  fcDone: {
    text: 'You\'re a Sword of the Guild. The badge doesn\'t change. The trouble does.',
    effect: (g) => { g.setStage(CHAPTER, 'done'); rank(g, 1); g.addMarks(80); },
  },
  // III. Wreckers' Lights
  fl1: { text: 'Work. Honest work, for once paid well. The King\'s Dock lost a grain ship off Awschitz Head last month, and a wine boat the month before. Somebody\'s lighting lamps on the headland on dark nights.', next: 'fl2' },
  fl2: { text: 'The harbour wants them gone. Go up the Head, clear them off, and bring me anything they had on them. Wreckers don\'t think of themselves. Someone tells them when a ship\'s due.', effect: (g) => g.setStage(LIGHTS, 'head') },
  flBack: { speaker: 'narrator', text: 'Ancrum reads the slip of tides, then holds it up to the window, then reads it again.', next: 'flBack2' },
  flBack2: { text: 'That\'s a harbour clerk\'s hand. The ships, the days, the tides they\'d come in on. Somebody in the king\'s own harbour office has been selling his ships to the rocks.', next: 'flBack3' },
  flBack3: { text: 'Before I send the king a slip of paper, I want a name on it. Hugh Carne at the Customs house knows every clerk\'s hand on that quay. Show him.', effect: (g) => g.setStage(LIGHTS, 'hand') },
  flHand: { text: 'Hugh Carne, at the Customs house on the quay. He knows every clerk\'s hand.' },
  flEnd1: {
    text: (g) => (g.flag('fgTides') === 'hugh'
      ? 'Carne\'s taking it to the king himself? His own office, his own clerk. That\'s either the bravest thing I\'ve heard this year or the cleverest. I\'ll find out which.'
      : 'Treweek. Gone on the packet, with a quarter\'s wages in advance from somebody. Give me the slip. This goes to the king, sealed, by me. Not to the harbour office.'),
    next: 'flEnd2',
  },
  flEnd2: { text: 'You did well. Shieldbearer: it means when the Guild goes out, you\'re the one at the front.', effect: (g) => { g.take('fg_tides', 1); g.setStage(LIGHTS, 'done'); rank(g, 2); g.addMarks(120); } },
  // IV. The Guild\'s Word
  fw1: { text: 'The king read the slip. The clerk\'s gone, and the king is grateful, and when a king is grateful he wants something.', next: 'fw2' },
  fw2: { text: 'Commander Ellery of the Guard is coming with an offer. And I\'m sixty-one, and my knee has an opinion about every stair in this building. I\'m done after this.', next: 'fw3' },
  fw3: { text: 'So you\'ll hear her, not me. It\'ll be your Guild to answer for.', effect: (g) => g.setStage(WORD, 'ellery') },
  fwEnd: {
    text: (g) => (g.flag('fgEnd') === 'king'
      ? 'The king\'s colours, then. Better pay, better steel, and the king\'s orders. I hope he\'s a good king for a long time. Captain of the Fighters Guild: the badge is yours.'
      : 'Free. Poor, and free. They\'ll put the Guard\'s rates up to take our caravans, and we\'ll be leaner for a winter. The word holds. Captain of the Fighters Guild: the badge is yours.'),
    next: 'fwEnd2',
  },
  fwEnd2: { speaker: 'narrator', text: 'He reaches up over the door and takes down the fishing gaff that has hung there for fifty years, its hook gone brown. He weighs it in his hand, the way he must have at nine.', next: 'fwEnd3' },
  fwEnd3: {
    text: (g) => {
      const bits = [g.flag('fgLad') === 'hob' ? 'Wyn swept this floor this morning without being asked. Keep him.' : '',
        g.flag('fgJory') === 'round' ? 'Write to Hamon Kessell on the first of the month. He\'ll write back about the roof.' : g.flag('fgJory') === 'off' ? 'Hamon Kessell still sweeps the Gullmouth house. Go and see him once. Struck off isn\'t dead.' : ''].filter(Boolean);
      return (bits.length ? bits.join(' ') + ' ' : '') + 'I\'m taking this home. The sword stays. The gaff was always mine.';
    },
    next: 'fwEnd4',
  },
  fwEnd4: { text: 'Don\'t walk me to the door. I know where it is. I held it.', effect: (g) => { g.setStage(WORD, 'done'); rank(g, 3); g.addMarks(200); g.give('fg_captain_blade', 1); } },
};

const ancrumStart = (g: GameApi): string | null => {
  const f = at(g, FEET), c = at(g, CHAPTER), l = at(g, LIGHTS), w = at(g, WORD);
  if (f === 'back') return 'fjBack';
  if (f === 'done' && !c) return 'fc1';
  if (c === 'back') return jory(g) === 'off' ? 'fcOff' : 'fcRound';
  if (c === 'done' && !l) return 'fl1';
  if (l === 'back') return 'flBack';
  if (l === 'hand') return 'flHand';
  if (l === 'back2') return 'flEnd1';
  if (l === 'done' && !w) return 'fw1';
  if (w === 'back') return 'fwEnd';
  return null;
};

// ================================================================ Hob Tresidder, the floor

const hobNodes: DialogueTree['nodes'] = {
  fh1: { text: 'New one. Stand there. No, there. Feet apart, weight forward. You\'re standing like you\'re waiting for a cart.', next: 'fh2' },
  fh2: { speaker: 'narrator', text: 'He comes at you three times with a blunt practice sword, slow, then not slow. The third time you\'re on the floor and he\'s offering you a hand.', next: 'fh3' },
  fh3: { text: 'You got up. Most don\'t, the first time: they lie there wondering what happened. That\'s the lesson. Get up.', next: 'fh4' },
  fh4: { text: 'Contract for you. The footpads on the Port Sands have been robbing the cargo as it comes ashore. Four of them, last count. Run them off and the dock pays the Guild, and the Guild pays you.', effect: (g) => g.setStage(FEET, 'sands') },
};

// ================================================================ Hamon Kessell, the Gullmouth chapter house

const joryTree: DialogueTree = {
  start: (g) => (at(g, CHAPTER) === 'jory' ? 'j1' : at(g, CHAPTER) === 'quay' ? 'jq' : at(g, CHAPTER) === 'knot' ? 'jk1' : at(g, CHAPTER) === 'done' && jory(g) === 'round' ? 'after' : at(g, CHAPTER) === 'done' && jory(g) === 'off' ? 'afterOff' : 'idle'),
  nodes: {
    idle: { text: 'Chapter house. If you\'ve trouble, sit down. If you are trouble, stand up.' },
    afterOff: { text: 'Struck off. Treneer wrote it himself, in a good hand. My boy\'s gone to sea.', next: 'afterOff2' },
    afterOff2: { text: 'I keep the house till the new sword comes, and I sweep it. It\'s never been so clean.' },
    after: { text: 'The porters got their rate in the end. One of them bought me a drink. I didn\'t deserve it, and I drank it.' },
    j1: { speaker: 'narrator', text: 'A heavy man with a beard going grey, at a table with a ledger open in front of him and his sword hung on the back of the door, the way you hang a coat.', next: 'j2' },
    j2: { text: 'Treneer sent you. Two months I haven\'t written, so he sends someone. He always did hate a silence.', next: 'j3' },
    j3: {
      text: 'Nothing\'s wrong. The roof leaks, there\'s no work, and I\'d nothing to say. Tell him I\'ll write.',
      options: [{ text: 'All right.', effect: (g) => g.setStage(CHAPTER, 'quay') }],
    },
    jq: { text: 'Still here? I said I\'ll write.' },
    jk1: { text: 'Back again. What now?', options: [{ text: 'This came off one of your swords. On the crane steps, last Tuesday.', next: 'jk2', cond: (g) => g.has('fg_knot') }] },
    jk2: { speaker: 'narrator', text: 'He looks at the grey knot in your hand and doesn\'t take it. He knows whose it is. You can see him know.', next: 'jk3' },
    jk3: { text: 'That\'s my boy\'s. I tied it on his hilt myself, the day he swore the word. He wanted to go out with us. I let him.', next: 'j4' },
    j4: { text: 'Same answer. Harrowgate\'s factor came in with a purse and a letter. The chapter\'s roof leaks, I\'ve four swords and no contracts, and the porters were blocking a quay the whole town eats from.', next: 'j5' },
    j5: { speaker: 'narrator', text: 'He pushes the letter across the table. Harrowgate & Daughters\' seal; "for the keeping of the quay clear of obstruction", forty marks a week.', next: 'j6' },
    j6: { text: 'I told myself it wasn\'t breaking a strike. It was keeping a quay. You can tell yourself most things on forty marks a week.', next: 'j7' },
    j7: {
      text: 'So. What are you going to tell Treneer?',
      options: [
        { text: 'Nothing yet. Tear it up, Hamon. Give it back to them in pieces.', effect: (g) => { g.take('fg_knot'); g.setFlag('fgJory', 'round'); g.setStage(CHAPTER, 'back'); }, next: 'r1' },
        { text: 'The truth. He\'ll want this letter.', effect: (g) => { g.take('fg_knot'); g.setFlag('fgJory', 'off'); g.give('fg_factor_letter', 1); g.setStage(CHAPTER, 'back'); }, next: 'o1' },
      ],
    },
    r1: { speaker: 'narrator', text: 'He looks at you a long while. Then he tears the letter across, and across again, and puts the pieces in an envelope addressed to the factor.', next: 'r2' },
    r2: { text: 'The roof can leak. Tell Treneer I\'ll write. Tell him I\'m sorry. No. I\'ll tell him that myself.' },
    o1: { text: 'He will. Take it. I\'d rather he heard it from somebody who keeps the word than from me.', next: 'o2' },
    o2: { speaker: 'narrator', text: 'He takes his sword off the back of the door, looks at it, and hangs it back up.' },
  },
};

// ================================================================ Wyn, the footpads' lookout

const lad: DialogueTree = {
  start: (g) => (at(g, FEET) === 'lad' ? 'w1' : 'w0'),
  nodes: {
    w0: { text: (g) => (g.flag('fgLad') === 'hob' ? 'Hob says I fall over properly. I fall over a lot.' : 'Go away.') },
    w1: { speaker: 'narrator', text: 'Under the upturned boat, knees to his chin, a boy of about twelve with a whistle on a string round his neck. The lookout\'s whistle. He didn\'t blow it.', next: 'w2' },
    w2: { text: 'I didn\'t blow it. I saw you coming and I didn\'t blow it. They\'d have hit you with the oar.', next: 'w3' },
    w3: { text: 'I\'m Wyn. They give me a share for watching. My mam\'s in the Vanguard Hospital with her chest, and the share is soup.', next: 'w4' },
    w4: {
      text: 'Are you taking me to the dock? They lock you in with the drunk sailors.',
      options: [
        { text: 'The dock. You were their lookout.', next: 'wD',
          moral: { id: 'fgFeet:dock', tr: { loyalty: 1 }, npc: { fg_lad: -15 }, note: 'Handed a twelve-year-old lookout to the dock lock-up.' } },
        { text: 'Go on. Run. Don\'t let me see you on the Sands again.', next: 'wG',
          moral: { id: 'fgFeet:go', tr: { compassion: 1 }, npc: { fg_lad: 10 } } },
        { text: 'Come up to the Guild. Hob will feed you, and you\'ll earn it.', next: 'wH',
          moral: { id: 'fgFeet:hob', tr: { compassion: 2, generosity: 1 }, npc: { fg_lad: 20, ver_tresidder: 5 }, note: 'Brought the footpads\' twelve-year-old lookout to the Fighters Guild instead of the lock-up.' } },
      ],
    },
    wD: { text: 'Course. Course you are.', effect: (g) => { g.setFlag('fgLad', 'dock'); g.setStage(FEET, 'back'); } },
    wG: { speaker: 'narrator', text: 'He\'s gone before you finish the sentence, up the dunes, the whistle bouncing on his chest.', effect: (g) => { g.setFlag('fgLad', 'go'); g.setStage(FEET, 'back'); } },
    wH: { text: 'Feed me? What do I have to do? I don\'t mind. I\'ll do it.', effect: (g) => { g.setFlag('fgLad', 'hob'); g.setStage(FEET, 'back'); } },
  },
};

// ================================================================ A crane porter on the Gullmouth quay

const porter: DialogueTree = {
  start: (g) => (at(g, CHAPTER) === 'quay' ? 'q1' : 'idle'),
  nodes: {
    idle: {
      text: (g) => (jory(g) === 'round' ? 'We got the Counting House rate in the end. Kessell bought the first round. Didn\'t drink his own.'
        : jory(g) === 'off' ? 'The Guild sent somebody over to strike Kessell off. Nobody asked us. We got our rate anyway.'
        : 'Lift with your legs, they said. My legs have opinions.'),
    },
    q1: { text: 'The Guild? Ask him about Tuesday.', next: 'q2' },
    q2: { text: 'We sat down on the crane steps for the Counting House rate. Four men in Guild grey came down at first light and stood us up again.', next: 'q3' },
    q3: { text: 'Didn\'t draw. Didn\'t need to. Kessell wasn\'t with them. His lad was. Nineteen, and frightened of us, which I didn\'t expect.', next: 'q4' },
    q4: {
      text: 'This came off his hilt in the shoving. Caught on my coat. Give it back to his father. Tell him I said so.',
      options: [{ text: 'I will.', effect: (g) => { g.give('fg_knot'); g.setStage(CHAPTER, 'knot'); } }],
    },
  },
};

// ================================================================ Commander Joan Ellery, the King\'s Guard

const ellery: DialogueTree = {
  start: () => 'e1',
  nodes: {
    e1: { text: 'Commander Ellery, the King\'s Guard. You\'re the one who found the tide slip. The king remembers a favour. It\'s one of his better qualities.', next: 'e2' },
    e2: { text: 'Here is his offer. The Fighters Guild under the Guard\'s colours. The king\'s pay, which is twice what the farms pay you. The king\'s steel from the castle forge. And the king\'s orders.', next: 'e3' },
    e3: {
      text: 'You\'d still train the caravans. You\'d still hire to the boats. And when the king needs a quay cleared, or a debt collected, you\'d be the swords he sends. That\'s what a guard is.',
      options: [
        { text: 'Then we\'ll take the king\'s colours.', effect: (g) => { g.setFlag('fgEnd', 'king'); g.setStage(WORD, 'back'); }, next: 'k1' },
        { text: 'The Guild keeps its word, and keeps it free. Thank the king.', effect: (g) => { g.setFlag('fgEnd', 'free'); g.setStage(WORD, 'back'); }, next: 'f1' },
        { text: 'Would he ever send us to break a strike?', next: 'q1' },
      ],
    },
    q1: { text: 'I won\'t lie to you. He hasn\'t yet. He\'s a king. One day he\'ll need to, and on that day he won\'t ask.', next: 'e3' },
    k1: { text: 'Good. The forge will send blades by the end of the month. Tell Treneer he can rest his knee.' },
    f1: { speaker: 'narrator', text: 'She nods, as if she\'d expected it, and maybe hoped it.', next: 'f2' },
    f2: { text: 'He\'ll be sorry. I won\'t. Somebody in this town should be able to say no to him.' },
  },
};

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [FEET]: {
    id: FEET, name: 'Feet First', region: 'verandah', depth: 'storyline',
    notes: (g, s) => ({
      floor: 'Ancrum Treneer will take me into the Fighters Guild if Hob Tresidder, the trainer, says I\'ll do.',
      sands: 'Hob gave me a first contract: run the footpads off the Port Sands, where Verandah\'s cargo comes ashore.',
      lad: 'The footpads are gone from the Port Sands. Somebody is still under the upturned boat by the tideline.',
      back: 'The Port Sands are clear. Back to Ancrum Treneer.',
      done: 'I\'m an Initiate of the Fighters Guild, and I gave my word: never to collect a debt, never to break a strike.'
        + (g.flag('fgLad') === 'hob' ? ' The footpads\' lookout, Wyn, is on Hob\'s floor now.' : g.flag('fgLad') === 'dock' ? ' The footpads\' lookout, Wyn, went to the dock lock-up.' : g.flag('fgLad') === 'go' ? ' I let the footpads\' lookout, Wyn, run.' : ''),
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'floor' ? [{ text: 'Let Hob Tresidder try you on the floor', marker: 'ver_tresidder' }]
      : s === 'sands' ? [{ text: `Run the footpads off the Port Sands (${Math.min(4, kills(g, 'fgSands'))}/4)`, marker: 'fgSandsSpot' }]
      : s === 'lad' ? [{ text: 'Look under the upturned boat on the Port Sands', marker: 'fg_lad' }]
      : s === 'back' ? [{ text: 'Go back to Ancrum Treneer', marker: 'ver_treneer' }] : []),
    advance: (g, s) => (s === 'sands' && kills(g, 'fgSands') >= SANDS.length ? 'lad' : null),
    marks: (g, s): Marks => (!s ? { ver_treneer: '!' } : s === 'floor' ? { ver_tresidder: '?' } : s === 'lad' ? { fg_lad: '?' } : s === 'back' ? { ver_treneer: '?' } : {}),
    walk: { cast: ['ver_treneer', 'ver_tresidder', 'fg_lad'], auto: { sands: 'lad' } },
  },
  [CHAPTER]: {
    id: CHAPTER, name: 'The Gullmouth Chapter', region: 'saltwind', depth: 'storyline',
    notes: (g, s) => (s === 'jory' ? 'Hamon Kessell, master of the Guild\'s chapter house at Gullmouth, has written to Ancrum every month for twenty years, and hasn\'t for two. Ancrum wants to know why.'
      : s === 'quay' ? 'Hamon Kessell says nothing is wrong, and won\'t look at me while he says it. The chapter house is on the quay. Somebody on the quay will know what the chapter has been doing.'
      : s === 'knot' ? 'The crane porters stopped work for the Counting House\'s rate. Last Tuesday four men in Guild grey stood them up off the crane steps at first light. One left his sword-knot on a porter\'s coat: Hamon\'s son. I\'m taking it back to Hamon.'
      : s === 'back' ? (jory(g) === 'off' ? 'Hamon took Harrowgate\'s money to keep the quay clear. I\'m taking the factor\'s letter to Ancrum.' : 'Hamon took Harrowgate\'s money, and tore up their contract when I asked him to. I should tell Ancrum.')
      : s === 'done' ? (jory(g) === 'off'
        ? 'Hamon Kessell took Harrowgate\'s money to clear striking porters off the Gullmouth quay, and sent his own son out with the swords. Ancrum struck him off. I\'m a Sword of the Guild, and the Gullmouth chapter is mine to hold when I\'m there.'
        : 'Hamon Kessell took Harrowgate\'s money to clear striking porters off the Gullmouth quay, and sent his own son out with the swords. He tore the contract up. The chapter keeps the Guild\'s word again, and I\'m a Sword of the Guild.') : ''),
    objectives: (g, s) => (s === 'jory' ? [{ text: 'Find Hamon Kessell at the chapter house, on the Gullmouth quay', marker: 'fg_jory' }]
      : s === 'quay' ? [{ text: 'Ask the crane porters on the quay about the chapter', marker: 'gq_porter1' }]
      : s === 'knot' ? [{ text: 'Show Hamon Kessell the sword-knot', marker: 'fg_jory' }] : s === 'back' ? [{ text: 'Go back to Ancrum Treneer in Verandah', marker: 'ver_treneer' }] : []),
    marks: (g, s): Marks => (!s ? (done(g, FEET) ? { ver_treneer: '!' } : {}) : s === 'jory' || s === 'knot' ? { fg_jory: '?' } : s === 'quay' ? { gq_porter1: '?' } : s === 'back' ? { ver_treneer: '?' } : {}),
    walk: { from: { quests: { [FEET]: 'done' }, flags: { 'fac:fighters': 0 } }, cast: ['ver_treneer', 'fg_jory', 'gq_porter1'] },
  },
  [LIGHTS]: {
    id: LIGHTS, name: 'Wreckers\' Lights', region: 'verandah', depth: 'storyline',
    notes: (g, s) => (s === 'head' ? 'The King\'s Dock has hired the Guild against the wreckers lighting false lamps on Awschitz Head. Clear them off, and bring Ancrum whatever they carried.'
      : s === 'search' ? 'The wreckers on the Head are gone. Their leader dropped something by the lamp.'
      : s === 'back' ? 'On the wreckers\' leader, a slip of ships and tides, in a clerk\'s hand. For Ancrum.'
      : s === 'hand' ? 'Ancrum wants a name on the tide slip before it goes to the king. Hugh Carne at the Customs house knows every clerk\'s hand on the quay.'
      : s === 'back2' ? 'The hand is Treweek\'s, Hugh Carne\'s under-clerk, who left on Tuesday\'s packet with a quarter\'s wages in advance. Back to Ancrum.'
      : s === 'done' ? (g.flag('fgTides') === 'hugh'
        ? 'The tide slip was in Treweek\'s hand, Hugh Carne\'s under-clerk, gone on the packet. Hugh took it to the king himself. I\'m a Shieldbearer of the Guild.'
        : 'The tide slip was in Treweek\'s hand, Hugh Carne\'s under-clerk, gone on the packet. Ancrum sent it to the king, sealed. I\'m a Shieldbearer of the Guild.') : ''),
    objectives: (g, s) => (s === 'head' ? [{ text: `Clear the wreckers off Awschitz Head (${Math.min(4, kills(g, 'fgWreck'))}/4)`, marker: 'fgHeadSpot' }]
      : s === 'search' ? [{ text: 'Search by the wreckers\' lamp', marker: 'fgNote' }]
      : s === 'hand' ? [{ text: 'Show the slip to Hugh Carne at the Customs house', marker: 'vh_hugh' }]
      : s === 'back2' ? [{ text: 'Go back to Ancrum Treneer', marker: 'ver_treneer' }]
      : s === 'back' ? [{ text: 'Bring the slip to Ancrum Treneer', marker: 'ver_treneer' }] : []),
    advance: (g, s) => (s === 'head' && kills(g, 'fgWreck') >= HEAD.length ? 'search' : null),
    marks: (g, s): Marks => (!s ? (done(g, CHAPTER) ? { ver_treneer: '!' } : {}) : s === 'back' || s === 'back2' ? { ver_treneer: '?' } : s === 'hand' ? { vh_hugh: '?' } : {}),
    walk: { from: { quests: { [FEET]: 'done', [CHAPTER]: 'done' }, flags: { 'fac:fighters': 1 } }, auto: { head: 'search' }, cast: ['ver_treneer', 'vh_hugh'] },
  },
  [WORD]: {
    id: WORD, name: 'The Guild\'s Word', region: 'verandah', depth: 'storyline',
    notes: (g, s) => (s === 'ellery' ? 'Commander Joan Ellery of the King\'s Guard has come to the Guild with the king\'s offer, and Ancrum, retiring, has left the answer to me.'
      : s === 'back' ? 'I\'ve given Ellery the Guild\'s answer. Ancrum is waiting.'
      : s === 'done' ? (g.flag('fgEnd') === 'king' ? 'The Fighters Guild wears the king\'s colours now, and I\'m its Captain.' : 'The Fighters Guild stays free, and keeps its word. I\'m its Captain.') : ''),
    objectives: (g, s) => (s === 'ellery' ? [{ text: 'Hear Commander Ellery out, at the Guild', marker: 'fg_ellery' }] : s === 'back' ? [{ text: 'Talk to Ancrum Treneer', marker: 'ver_treneer' }] : []),
    marks: (g, s): Marks => (!s ? (done(g, LIGHTS) ? { ver_treneer: '!' } : {}) : s === 'ellery' ? { fg_ellery: '?' } : s === 'back' ? { ver_treneer: '?' } : {}),
    walk: { from: { quests: { [FEET]: 'done', [CHAPTER]: 'done', [LIGHTS]: 'done' }, flags: { 'fac:fighters': 2 } }, cast: ['ver_treneer', 'fg_ellery'] },
  },
};

// ================================================================ The world

const spawns: QuestSpawn[] = [
  { tag: 'fgSands', type: 'footpad', at: SANDS, when: (g) => at(g, FEET) === 'sands' },
  { tag: 'fgWreck', type: 'wrecker', at: HEAD, when: (g) => at(g, LIGHTS) === 'head' },
];

const things: WorldThing[] = [
  { id: 'fgSandsSpot', x: SANDS[0][0], z: SANDS[0][1], label: 'The Port Sands', radius: 0, look: 'none', when: () => false },
  { id: 'fgHeadSpot', x: HEAD[0][0], z: HEAD[0][1], label: 'Awschitz Head', radius: 0, look: 'none', when: () => false },
  {
    id: 'fgNote', x: NOTE.x, z: NOTE.z, label: 'Search by the wreckers\' lamp', radius: 2.4, look: 'letter',
    when: (g) => at(g, LIGHTS) === 'search',
    use: (g) => {
      if (!g.give('fg_tides', 1)) { g.toast('Your pack is full.'); return; }
      g.setStage(LIGHTS, 'back');
      g.toast('Under the shuttered lamp, folded small and kept dry in oilcloth: a slip of ships and dates and tides, in a neat clerk\'s hand.');
    },
  },
];

const LOOK_JORY = { skin: '#d8a07a', hair: '#7a7268', hairStyle: 0, beard: true, eyes: '#3a4a5a', tunic: '#5a2a24', trim: '#8a8a7a', trousers: '#2a2620', boots: '#1e1a16', build: 1.3, age: 0.6 };
const LOOK_ELLERY = { frame: 'f' as const, skin: '#c88a62', hair: '#2a1e16', hairStyle: 4, eyes: '#3a2a1e', tunic: '#7a2a24', trim: '#d8b04a', trousers: '#2a2620', boots: '#1e1a16', cape: '#7a2a24', lashes: true, build: 1.05, age: 0.45, scar: true };

const NPCS_F: NpcDef[] = [
  { id: 'fg_jory', name: 'Hamon Kessell', title: 'Master of the Gullmouth chapter, the Fighters Guild', look: LOOK_JORY, schedule: [{ from: 0, to: 24, at: [JORY.x, JORY.z], face: [JORY.x, JORY.z - 3], anim: 'idle' }], barks: ['The roof leaks.', 'Sit, if you\'ve trouble.'] },
  { id: 'fg_lad', name: 'Wyn', title: 'The footpads\' lookout', look: { skin: '#e0b090', hair: '#8a5a2a', hairStyle: 2, eyes: '#4a5a6a', tunic: '#5a4a3a', trim: '#3a2a1c', trousers: '#3a3430', boots: '#2a1e14', build: 0.7, age: 0.1 },
    schedule: [{ from: 0, to: 24, at: [SANDS[0][0] + 3, SANDS[0][1] - 2], face: [SANDS[0][0], SANDS[0][1]], anim: 'crouch' }], when: (g) => at(g, FEET) === 'lad' },
  { id: 'fg_ellery', name: 'Commander Joan Ellery', title: 'The King\'s Guard', look: LOOK_ELLERY, schedule: [{ from: 0, to: 24, at: [HALL.x + 2, HALL.z + 1.5], face: [HALL.x, HALL.z], anim: 'idle' }], when: (g) => at(g, WORD) === 'ellery' },
];

const ITEMS_F: ItemDef[] = [
  { id: 'fg_badge', name: 'Fighters Guild badge', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'coin', a: '#8a8a7a', b: '#5a2a24' }, desc: 'Pewter, a crossed sword and gaff, worn smooth on the back where it sits against the coat. Every Initiate is given one, and the word that goes with it.' },
  { id: 'fg_factor_letter', name: 'Harrowgate\'s letter to Hamon Kessell', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0' }, desc: 'Harrowgate & Daughters\' seal: "for the keeping of the quay clear of obstruction", forty marks a week, to the Gullmouth chapter.' },
  { id: 'fg_knot', name: 'A grey sword-knot', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bag', a: '#8a8a7a', b: '#5a2a24' }, desc: 'Grey cord, Guild-tied, torn off a sword hilt. A crane porter on the Gullmouth quay found it caught on his coat.' },
  { id: 'fg_tides', name: 'A slip of tides', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0' }, desc: 'Ships, dates and the tides they would come in on, in a neat clerk\'s hand, from a wrecker on Awschitz Head.' },
  {
    id: 'fg_captain_blade', name: 'The Guild captain\'s sword', kind: 'weapon', rarity: 'epic', stack: false, value: 400, icon: { shape: 'sword', a: '#c8ccd0', b: '#5a2a24' },
    desc: 'Plain, heavy and very well kept: the sword every captain of the Fighters Guild has carried since the second raid. There is a nick in the blade nobody has ever ground out.',
    weapon: { damage: 7, speed: 1, held: 'sword', crit: 0.03 }, stats: 'Damage +7, critical hits +3%.',
  },
];

export const FIGHTERS_GUILD: RegionContent = {
  id: 'fightersGuild',
  items: ITEMS_F,
  npcs: NPCS_F,
  dialogue: { fg_jory: joryTree, fg_ellery: ellery, gq_porter1: porter, fg_lad: lad },
  quests,
  spawns,
  things,
  hooks: (D) => {
    // Hugh Carne names the hand on the wreckers' tide slip
    hook(D, 'vh_hugh', (g) => (at(g, LIGHTS) === 'hand' ? 'fgH1' : undefined), {
      fgH1: { speaker: 'narrator', text: 'Hugh Carne reads the slip once, and sits down on a cask, which you suspect he has never done in front of anybody.', next: 'fgH2' },
      fgH2: { text: 'Treweek. My under-clerk. He makes his sevens with a bar through them, like an Ansbury man. He left on Tuesday\'s packet. He asked for a quarter\'s wages in advance, for his mother.', next: 'fgH3' },
      fgH3: { text: 'He wrote every clearance on this quay for three years, and I signed them. If this goes to the king in the Guild\'s seal, it\'s my office the Guild caught.', next: 'fgH4' },
      fgH4: {
        text: 'Let me take it to the king myself. Or take it back to Treneer, and let him seal it. I won\'t blame you for that.',
        options: [
          { text: 'Take it yourself. It\'s your office.', next: 'fgHH',
            moral: { id: 'fgLights:hugh', tr: { compassion: 1, loyalty: 1 }, npc: { vh_hugh: 15 } } },
          { text: 'Treneer seals it.', next: 'fgHA',
            moral: { id: 'fgLights:ancrum', tr: { honesty: 1 }, npc: { vh_hugh: -5, ver_treneer: 5 } } },
        ],
      },
      fgHH: { text: 'Thank you. I\'ll copy it fair, and give the king the original, and the copy to Treneer. I keep two of everything now. I should have started sooner.', effect: (g) => { g.setFlag('fgTides', 'hugh'); g.setStage(LIGHTS, 'back2'); } },
      fgHA: { text: 'Fair. If I were Treneer, I wouldn\'t trust me either, this week.', effect: (g) => { g.setFlag('fgTides', 'ancrum'); g.setStage(LIGHTS, 'back2'); } },
    });
    // (Hob has had only his barks till now: he gets a word of his own)
    D.ver_tresidder ??= { start: () => 'idle', nodes: { idle: { text: 'Feet first. The sword follows the feet. Come back when you\'ve joined, and I\'ll show you.' } } };
    const a = D.ver_treneer, h = D.ver_tresidder;
    if (a) {
      const s0 = a.start;
      a.start = (g) => ancrumStart(g) ?? (typeof s0 === 'function' ? s0(g) : s0);
      Object.assign(a.nodes, ancrumNodes);
      addOption(D, 'ver_treneer', 'hello', { text: 'I want to join the Guild.', cond: (g) => !at(g, FEET), next: 'fj1' });
    }
    if (h) {
      const s0 = h.start;
      h.start = (g) => (at(g, FEET) === 'floor' ? 'fh1' : typeof s0 === 'function' ? s0(g) : s0);
      Object.assign(h.nodes, hobNodes);
    }
  },
};
