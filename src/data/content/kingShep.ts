import type { DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { QuestSpawn } from '../places_regional';
import type { ItemDef } from '../items';
import { at, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { heightAt } from '../../world/terrain';

// King Shep (owner 2026-11-04: "a giant sheep statue in open land with a lunatic inside dressed as a sheep,
// King Shep: someone killed him as a sheep and he was reincarnated; make the story from there").
//
// In the Crownroad's meadows south of Ansbury, a giant wool ram lies in the grass
// (world/sites.ts buildKingShep). In its belly lives a man in a sheepskin and a tin crown who will tell you,
// calmly and at length, that he was a ram called Shep, that he was struck down, and that he came back as a
// man, which he considers a demotion. Nobody knows his other name. He built the statue himself, from wool he
// begged, over two summers, so the flock would know where their king was.
//
// ksRam, THE RAM THAT WAS: he remembers dying at the old fold to the north-west. Go and look. There's a bell
// in the nettles with SHEP scratched on it, and a farm tally gone soft in the rain: "Michaelmas. One ram,
// Shep, past tupping. To the pot. J. Varley." He wasn't murdered. He was dinner. Tell him the truth, or tell
// him he died fighting wolves to save the ewes. ksRam = 'truth' | 'legend'. 'fold' -> 'king' -> done.
//
// ksFlock, THE FLOCK SHALL RISE: whichever story he's living in, the road wolves that work the Crownroad's
// edges are the enemies of sheep, and a king avenges his people. Four of them; then he crowns you.
// Rewritten 2026-12-12 (the audit's fold: ksFlock is ksRam's ending). The ewes the wolves took are Jem Varley's,
// and Jem Varley is the J. Varley of the tally, old now. He comes up the meadow to thank you, and he had a ram called
// Shep once. Bring him to the king, or keep him away (ksVarley = 'met' | 'away'). The crowning reads both choices.

const RAM = 'ksRam', FLOCK = 'ksFlock';
/** The statue's middle (world/sites.ts: the 'kingshep' site), King Shep's place in its belly, and the old fold. */
const FOLD_SITE: [number, number] = [610, 680];
const THRONE: [number, number] = [FOLD_SITE[0] + 1.5, FOLD_SITE[1] + 0.5];
const OLD_FOLD: [number, number] = [FOLD_SITE[0] - 19.5, FOLD_SITE[1] - 13.5];
const VARLEY: [number, number] = [FOLD_SITE[0] + 22.5, FOLD_SITE[1] + 30.5];
const WOLVES: [number, number][] = [[FOLD_SITE[0] + 30, FOLD_SITE[1] + 32], [FOLD_SITE[0] + 36, FOLD_SITE[1] + 26], [FOLD_SITE[0] + 42, FOLD_SITE[1] + 38], [FOLD_SITE[0] + 26, FOLD_SITE[1] + 42]];

const items: ItemDef[] = [
  { id: 'shep_bell', name: 'Shep\'s bell', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'coin', a: '#c8a050', b: '#5a4a2a' },
    desc: 'A little bronze sheep bell, green with years in the nettles. SHEP is scratched into it in a shepherd\'s capitals. It still rings, a bit flat.', stats: 'Keepsake: from King Shep\'s Fold' },
];

const npcs: NpcDef[] = [
  {
    id: 'king_shep', name: 'King Shep', title: 'Once a ram',
    look: { frame: 'm', skin: '#e0b090', hair: '#e8e2d6', hairStyle: 12, eyes: '#6a5a3a', tunic: '#ece6da', trim: '#c8a050', shirt: '#ece6da', trousers: '#e0dace', boots: '#2a2420', top: 2, cape: '#f0eade', hat: 'circlet', hatColor: '#d8b04a', facial: 6, brows: 1, age: 0.75, build: 1.05, freckles: true },
    // (on the statue's floor, its base: looking down from the sky finds the roof)
    schedule: [{ from: 0, to: 24, at: THRONE, y: heightAt(FOLD_SITE[0], FOLD_SITE[1]), face: [THRONE[0] + 3, THRONE[1]], anim: 'idle' }],
    barks: ['Baa. I mean: welcome.', 'Kneel, or at least slouch respectfully.', 'The grass was better when I could eat it.', 'Mind the fleece. It\'s load-bearing.'],
  },
  {
    id: 'ks_varley', name: 'Jem Varley', title: 'Shepherd',
    look: { frame: 'm', skin: '#d8a880', hair: '#d0ccc4', hairStyle: 1, eyes: '#4a4a3a', tunic: '#6a5a3a', trim: '#3a2e20', trousers: '#4a4030', boots: '#2a2018', hat: 'wide', hatColor: '#4a3a2a', facial: 2, age: 0.85, build: 0.95 },
    schedule: [{ from: 0, to: 24, at: VARLEY, face: [VARLEY[0] - 3, VARLEY[1] - 3], anim: 'idle' }],
    barks: ['Three ewes. Good ones.'],
    when: (g) => at(g, FLOCK) === 'varley',
  },
];

const varley: DialogueTree = {
  start: (g) => (at(g, FLOCK) === 'varley' ? 'v1' : 'v0'),
  nodes: {
    v0: { text: 'Three ewes. Good ones. Thank you.' },
    v1: { speaker: 'narrator', text: 'An old man with a crook comes up the meadow, slowly, the way old shepherds walk, as if the ground might change its mind.', next: 'v2' },
    v2: { text: 'Jem Varley. Those were my ewes they took. I saw you from the lane. Thank you. You\'ve come from the big wool sheep. Is he still in it?', next: 'v3' },
    v3: { text: 'I had a ram once called Shep. Best ram I ever had. Couldn\'t winter him, the year the hay failed.', next: 'v3b' },
    v3b: { text: 'I sent him to the pot at Michaelmas and cried like a child.', next: 'v4' },
    v4: {
      text: (g) => (g.flag(RAM) === 'truth' ? 'That poor soul up there rings a bell that sounds like Shep\'s. I hear it on the wind. Should I go up?' : 'That poor soul up there says wolves killed him. Should I go up and tell him different?'),
      options: [
        { text: 'Come and meet the king. Gently.', moral: { id: 'ksVarley:met', tr: { courage: 1, compassion: 1 }, npc: { king_shep: 5 } }, effect: (g) => { g.setFlag('ksVarley', 'met'); g.setStage(FLOCK, 'crown'); }, next: 'vM' },
        { text: 'Best stay away from the statue. Let him have his kingdom.', moral: { id: 'ksVarley:away', tr: { compassion: 1 } }, effect: (g) => { g.setFlag('ksVarley', 'away'); g.setStage(FLOCK, 'crown'); }, next: 'vA' },
      ],
    },
    vM: { text: (g) => (g.flag(RAM) === 'legend' ? 'Gently. I\'ll not say pot. If he wants wolves, he can have wolves. I\'ll follow you up.' : 'Gently. I\'ll follow you up. I\'ve owed him an apology nine years.') },
    vA: { text: 'Aye. Tell him nothing. I\'ll go home the long way, past the fold. I always do.' },
  },
};

const sheep: DialogueTree = {
  start: (g) => {
    const s = at(g, RAM), f = at(g, FLOCK);
    if (!s) return 'meet';
    if (s === 'fold') return 'foldWait';
    if (s === 'king') return 'back';
    if (!f) return 'flock';
    if (f === 'wolves' || f === 'varley') return 'flockWait';
    if (f === 'crown') return 'crown';
    return 'after';
  },
  nodes: {
    meet: {
      text: 'A visitor. Kneel, if you like. Most people just stare at the fleece. I am King Shep. I was a ram, and now I am this. A man. It\'s a demotion, but I\'m making the best of it.',
      options: [
        { text: 'You were a sheep.', next: 'was' },
        { text: 'Did you build this statue?', next: 'statue' },
        { text: '(Back away slowly)' },
      ],
    },
    statue: {
      text: 'Two summers. Every fleece I could beg off every farm on the Crownroad. A flock needs to know where its king is, and a flock can see a very big sheep from a very long way. Mostly they ignore it. Sheep are like that. I was like that.',
      next: 'was',
    },
    was: {
      text: 'A ram. A good one. Big shoulders, bad temper, excellent wool. Then one morning at the fold, someone struck me down. I remember the cold, and the bell, and then nothing, and then I woke up in a ditch with hands. I\'ve never got used to the hands.',
      options: [
        { text: 'Who struck you down?', next: 'who' },
        { text: 'You know how that sounds.', next: 'sounds' },
      ],
    },
    sounds: { text: 'Like a man who has been a sheep. Yes. I know exactly how it sounds. I have been saying it for nine years. You get used to the faces people make. I made faces at people too, once. Mostly while chewing.', next: 'who' },
    who: {
      text: 'That\'s just it. I don\'t know. The old fold\'s still there, north-west of here, twenty strides. Tumbledown now. I can\'t go back. Every time I try I get as far as the gate and my knees go. Would you look? There might be something. My bell. I had a bell.',
      options: [{ text: 'I\'ll look at the old fold.', effect: (g) => g.setStage(RAM, 'fold') }, { text: 'Not now, your majesty.' }],
    },
    foldWait: { text: 'North-west, twenty strides, the ring of old walling. If you hear a bell, that\'s me. Was me.' },
    back: {
      text: 'You went. Was there anything?',
      options: [{ text: '(Give him the bell) This was in the nettles. It says SHEP.', next: 'bell' }],
    },
    bell: { speaker: 'narrator', text: 'He takes the bell in both hands and rings it once, very softly, against his ear. It is a little flat. His eyes fill.', next: 'bell2' },
    bell2: {
      text: 'That\'s mine. That\'s my voice. Well, it was. And the one who struck me down? Was there anything to say who?',
      options: [
        { text: '(The truth) A farm tally. "One ram, Shep, past tupping. To the pot." You weren\'t murdered. You were mutton.', next: 'truth' },
        { text: '(A kinder story) Wolf tracks, and the ewes untouched. You died holding the gate against wolves.', next: 'legend' },
      ],
    },
    truth: {
      text: 'Mutton. Past tupping. To the pot. All these years I thought there was a villain. There\'s just a man called Varley who was hungry at Michaelmas. That\'s worse, somehow. And better. I suppose I fed somebody. That\'s more than most kings manage.',
      options: [{ text: 'Keep the bell. It\'s yours.', effect: (g) => { g.setFlag(RAM, 'truth'); g.addMarks(120); g.setStage(RAM, 'done'); } }],
    },
    legend: {
      text: 'Wolves. I held the gate against wolves. I knew it. I KNEW it. Nobody believed me in the ditch. Hah. Let them come back now. Let them come back and see what the ewes\' champion has become. Mostly a man in a hat. But a man who held the gate.',
      options: [{ text: 'Keep the bell. It\'s yours.', effect: (g) => { g.setFlag(RAM, 'legend'); g.addMarks(120); g.setStage(RAM, 'done'); } }],
    },
    flock: {
      text: (g) => (g.flag(RAM) === 'truth'
        ? 'I\'ve been thinking about Varley\'s pot. I can\'t be angry at a pot. But the road wolves along the Crownroad\'s edge took three ewes this spring, and ewes are my people still, whatever I am now. A king avenges his people.'
        : 'The wolves. Some of them must still be about. Their sons. Their grandsons. They took three ewes along the Crownroad\'s edge this spring. A king avenges his people.'),
      options: [{ text: 'I\'ll deal with the wolves.', effect: (g) => g.setStage(FLOCK, 'wolves') }, { text: 'Another time.' }],
    },
    flockWait: { text: (g) => at(g, FLOCK) === 'varley' ? 'Someone\'s coming up the meadow toward you. An old man with a crook. Talk to him. I can\'t. My knees.' : `East of the fold, on the meadow's edge. ${Math.min(4, killed(g, 'ksWolves'))} of four. The flock is counting. I am counting. Sheep are bad at counting, so it's mostly me.` },
    crown: {
      text: (g) => (g.flag('ksVarley') === 'met' ? (g.flag(RAM) === 'truth'
        ? 'Varley. J. Varley. To the pot. You smell of the fold. No, don\'t, don\'t apologise. You were hungry and I was dinner, and you cried. I can hear that you cried. Stand at the back. You\'ll see this. '
        : 'Who is this? A shepherd. You smell of the fold. You saw it, did you, the night I held the gate? You did. I can tell. Stand at the back. You\'ll see this. ')
        : '') + 'Kneel. No, properly this time. By the power vested in me by the flock, the meadow, and the very big sheep I built: I name you Shepherd of the Realm. The title comes with no lands and no money. It does come with my respect, which used to be worth a whole field.',
      options: [{ text: '(Kneel) I accept, your majesty.', effect: (g) => { g.setFlag('ksShepherd', 1); g.addMarks(160); g.setStage(FLOCK, 'done'); } }],
    },
    after: {
      text: (g) => (g.flag('ksVarley') === 'met' ? 'Shepherd. Varley comes up on Sundays now and sits with me in the fleece. We don\'t talk much. We\'re sheep people.' : g.flag(RAM) === 'truth'
        ? 'Shepherd. I rang the bell this morning and three ewes looked up. Three. They\'ve never looked up before. I think it\'s the bell. I hope it\'s me.'
        : 'Shepherd. I tell the story at the inn now: the night I held the gate. It gets better every time. Last night there were nine wolves. Next week, a bear.'),
    },
  },
};

const quests: Record<string, QuestDef> = {
  [RAM]: {
    id: RAM, name: 'The Ram That Was', region: 'crownroad', depth: 'quest',
    notes: (g, s) => {
      if (s === 'fold') return 'In the Crownroad\'s meadows, a man who calls himself King Shep lives in the belly of a giant wool ram he built himself. He says he was once a ram, struck down at the old fold to the north-west, and came back as a man. He can\'t bring himself to go back there. I said I would.';
      if (s === 'king') return 'In the nettles of the old fold: a bronze bell with SHEP scratched into it, and a farm tally gone soft in the rain. "Michaelmas. One ram, Shep, past tupping. To the pot. J. Varley." I should take the bell to King Shep. What I tell him is up to me.';
      return g.flag(RAM) === 'truth' ? 'I told King Shep the truth: he was mutton, not murdered. He took it better than I thought. He has his bell back.' : 'I told King Shep he died holding the fold\'s gate against wolves. He has his bell back, and a better story.';
    },
    objectives: (_g, s) => (s === 'fold' ? [{ text: 'Search the old fold north-west of the statue', marker: 'ksFold' }] : s === 'king' ? [{ text: 'Take the bell to King Shep', marker: 'king_shep' }] : []),
    marks: (_g, s): Marks => (!s ? { king_shep: '!' } : s === 'king' ? { king_shep: '?' } : {}),
    walk: { cast: ['king_shep'] },
  },
  [FLOCK]: {
    id: FLOCK, name: 'The Flock Shall Rise', region: 'crownroad', depth: 'short',
    notes: (g, s) => (s === 'wolves' ? 'King Shep wants the road wolves along the Crownroad\'s edge east of his fold dealt with: they took three ewes this spring, and the ewes are his people still.'
      : s === 'varley' ? 'The wolves are gone. An old shepherd is coming up the meadow toward me.'
      : s === 'crown' ? (g.flag('ksVarley') === 'met' ? 'The ewes were Jem Varley\'s, the J. Varley of the tally. He is coming up to the statue behind me. King Shep will want to see me.' : 'The ewes were Jem Varley\'s, the J. Varley of the tally. He went home the long way. King Shep will want to see me.')
      : g.flag('ksVarley') === 'met' ? 'King Shep named me Shepherd of the Realm, with Jem Varley standing at the back of the fleece. No lands, no money, all his respect.' : 'King Shep named me Shepherd of the Realm. No lands, no money, all his respect. Jem Varley went home the long way, past the fold.'),
    objectives: (g, s) => (s === 'wolves' ? [{ text: `Drive off the road wolves east of the fold (${Math.min(4, killed(g, 'ksWolves'))}/4)`, done: killed(g, 'ksWolves') >= 4 }]
      : s === 'varley' ? [{ text: 'Talk to the old shepherd on the meadow', marker: 'ks_varley' }]
      : s === 'crown' ? [{ text: 'Return to King Shep', marker: 'king_shep' }] : []),
    advance: (g, s) => (s === 'wolves' && killed(g, 'ksWolves') >= 4 ? 'varley' : null),
    marks: (g, s): Marks => (!s && g.stage(RAM) === 'done' ? { king_shep: '!' } : s === 'varley' ? { ks_varley: '?' } : s === 'crown' ? { king_shep: '?' } : {}),
    walk: { cast: ['king_shep', 'ks_varley'], kill: { wolves: [['roadwolf', 4]] }, from: { quests: { [RAM]: 'done' } } },
  },
};

const spawns: QuestSpawn[] = [
  { tag: 'ksWolves', type: 'roadwolf', at: WOLVES, when: (g) => at(g, FLOCK) === 'wolves' },
];

export const KING_SHEP_CONTENT: RegionContent = {
  id: 'kingShep', items, npcs, quests, spawns,
  dialogue: { king_shep: sheep, ks_varley: varley },
  things: [
    {
      id: 'ksFold', x: OLD_FOLD[0], z: OLD_FOLD[1], label: 'Search the old fold', radius: 4,
      when: (g: GameApi) => at(g, RAM) === 'fold',
      use: (g: GameApi) => {
        g.give('shep_bell');
        g.setStage(RAM, 'king');
        g.toast('In the nettles by the fallen gate, a little bronze sheep bell, SHEP scratched in it. Under a stone, a farm tally gone soft in the rain: "Michaelmas. One ram, Shep, past tupping. To the pot. J. Varley."');
      },
    },
  ],
};
