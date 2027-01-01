import type { DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { KELL_MOUNT_STOCK } from './mounts';
import { REED_DECK, SLAB_MARKS, TOWNS } from '../../world/morrow';

// Morrow's towns and villages (world/sites.ts buildReedwater and the rest): the people in each, a job
// that wants doing, and somewhere to eat. Each job is the town's own trouble with the country round it.

type Town = keyof typeof TOWNS;
const P = (t: Town, dx: number, dz: number): [number, number] => (t === 'reedwater' ? [TOWNS[t].x + 0.5 + dx, TOWNS[t].z + 0.5 + dz] : [TOWNS[t].post[0] + dx, TOWNS[t].post[1] + dz]);

/**
 * A job of so many of one creature: asked for, done, brought back. The giver's lines: [offer, accept],
 * the reminder, the thanks; the journal's: while hunting, when done.
 */
function cull(o: {
  id: string; name: string; region: string; giver: string; type: string; n: number; what: string; marks: number; item?: string;
  offer: string[]; accept: string; wait: string; thanks: string[]; notes: [string, string];
}): { quest: QuestDef; nodes: DialogueTree['nodes'] } {
  const got = (g: GameApi) => Math.min(o.n, killed(g, 'type:' + o.type) - Number(g.flag(o.id + ':base') ?? 0));
  const nodes: DialogueTree['nodes'] = {};
  o.offer.forEach((t, i) => { nodes[`${o.id}_o${i}`] = { text: t, next: i < o.offer.length - 1 ? `${o.id}_o${i + 1}` : `${o.id}_ask` }; });
  nodes[`${o.id}_ask`] = {
    text: o.accept,
    options: [
      { text: 'I\'ll see to it.', next: `${o.id}_yes`, effect: (g) => { g.setFlag(o.id + ':base', killed(g, 'type:' + o.type)); g.setStage(o.id, 'hunt'); } },
      { text: 'Not now.' },
    ],
  };
  nodes[`${o.id}_yes`] = { text: 'Good. I\'ll be here.' };
  nodes[`${o.id}_wait`] = { text: o.wait };
  o.thanks.forEach((t, i) => {
    nodes[`${o.id}_t${i}`] = { text: t, next: i < o.thanks.length - 1 ? `${o.id}_t${i + 1}` : undefined, effect: i === o.thanks.length - 1 ? (g) => { g.addMarks(o.marks); if (o.item) g.give(o.item); g.setStage(o.id, 'done'); } : undefined };
  });
  const quest: QuestDef = {
    id: o.id, name: o.name, region: o.region, depth: 'quest',
    notes: (g, s) => (s === 'hunt' ? `${o.notes[0]} (${got(g)}/${o.n})` : s === 'back' ? o.notes[0] : o.notes[1]),
    objectives: (g, s) => (s === 'hunt' ? [{ text: `${o.what} (${got(g)}/${o.n})` }] : s === 'back' ? [{ text: 'Go back to ' + o.giver.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), marker: o.giver }] : []),
    advance: (g, s) => (s === 'hunt' && got(g) >= o.n ? 'back' : null),
    marks: (_g, s): Marks => (!s ? { [o.giver]: '!' } : s === 'back' ? { [o.giver]: '?' } : {}),
    walk: { kill: { hunt: [[o.type, o.n]] } },
  };
  return { quest, nodes };
}

// ================================================================ The jobs

const reed = cull({
  id: 'reedLizards', name: 'Sawgrass', region: 'glades', giver: 'orla_pike', type: 'gladelizard', n: 6, what: 'Sawgrass lizards killed in the Glades', marks: 160,
  offer: ['Orla Pike. I\'m reeve here, which in Reedwater means I\'m the one who gets woken.', 'The sawgrass lizards have learned the stilts. They wait under the walks at night and take whatever leans over. Two dogs this month. A boy\'s arm, nearly.'],
  accept: 'Thin them out for me. Six, out in the sawgrass. They\'ll learn again, but slower.',
  wait: 'Out in the sawgrass, round the village. Big as a boat, some of them. Mind your feet.',
  thanks: ['Six. You can see the difference already: the boys are fishing off the walks again.', 'Here. And there\'s a bed at Lorne\'s whenever you\'re through.'],
  notes: ['The sawgrass lizards have learned to wait under Reedwater\'s walks. Orla Pike, the reeve, wants six of them killed.', 'I thinned the sawgrass lizards round Reedwater. The boys are fishing off the walks again.'],
});

const wold = (() => {
  const id = 'woldLamps', n = 6;
  const quest: QuestDef = {
    id, name: 'Lampwick', region: 'amberwold', depth: 'quest',
    notes: (g, s) => (s === 'dust' ? `Ivo Larch keeps Branchley's lamps. The Wold folk paint their doorposts with lamp-moth dust before the long nights, and he's short. (${Math.min(n, g.count('moth_dust'))}/${n})` : s === 'back' ? 'I have the moth dust for Ivo Larch.' : 'Branchley\'s doorposts are painted. They glow amber all night, every one.'),
    objectives: (g, s) => (s === 'dust' ? [{ text: `Moth dust from the lamp-moths of the Amberwold (${Math.min(n, g.count('moth_dust'))}/${n})` }] : s === 'back' ? [{ text: 'Take the moth dust to Ivo Larch in Branchley', marker: 'ivo_larch' }] : []),
    advance: (g, s) => (s === 'dust' && g.count('moth_dust') >= n ? 'back' : null),
    marks: (_g, s): Marks => (!s ? { ivo_larch: '!' } : s === 'back' ? { ivo_larch: '?' } : {}),
    walk: { obtain: { dust: [['moth_dust', n]] } },
  };
  const nodes: DialogueTree['nodes'] = {
    woldLamps_o0: { text: 'Ivo Larch. I keep the lamps, up the trees and down. Mostly up.', next: 'woldLamps_o1' },
    woldLamps_o1: { text: 'Before the long nights we paint every doorpost in Branchley with lamp-moth dust. It glows for a week. Nothing that hunts at night likes it.', next: 'woldLamps_ask' },
    woldLamps_ask: {
      text: 'I\'m six twists short, and my knees don\'t climb like they did. The moths come out at dusk, in the trees round the village.',
      options: [{ text: 'I\'ll bring you six.', next: 'woldLamps_yes', effect: (g) => g.setStage(id, 'dust') }, { text: 'Not now.' }],
    },
    woldLamps_yes: { text: 'Scrape it off the wings into a twist of paper. Don\'t lick your fingers after. You\'ll glow.' },
    woldLamps_wait: { text: 'Six twists of moth dust. At dusk, in the trees. Don\'t lick your fingers.' },
    woldLamps_t0: { text: 'That\'s the lot. Every doorpost by tomorrow. You\'ll see the village from the old road, after dark, like a lantern somebody dropped.', next: 'woldLamps_t0b', effect: (g) => { g.take('moth_dust', n); } },
    woldLamps_t0b: { speaker: 'narrator', text: 'He holds one twist right up to his eye to see the dust in it, the way a man threads a needle.', next: 'woldLamps_t0c' },
    woldLamps_t0c: { text: 'I wasn\'t short. I couldn\'t find them. I can\'t see at dusk any more. Forty years lighting lamps, and the dusk is the part I can\'t see.', next: 'woldLamps_t0d' },
    woldLamps_t0d: { text: 'Nobody knows. If Mags knows, the whole Wold knows by supper, and they\'ll take the lamps off me.', options: [
      { text: 'Tell her. Somebody should be learning the round with you.', moral: { id: 'woldLamps:told', tr: { honesty: 2 }, npc: { ivo_larch: -5, mags_briar: 10 } }, effect: (g) => g.setFlag('woldLampsEyes', 'told'), next: 'woldLamps_tT' },
      { text: 'It\'s yours to tell. I won\'t.', moral: { id: 'woldLamps:kept', tr: { loyalty: 2 }, npc: { ivo_larch: 15 } }, effect: (g) => g.setFlag('woldLampsEyes', 'kept'), next: 'woldLamps_tK' },
    ] },
    woldLamps_tT: { text: 'Somebody learning the round. I suppose. Mags has a girl who climbs like a squirrel. Here. And the east platform\'s yours to sleep on.', effect: (g) => { g.addMarks(150); g.setStage(id, 'done'); } },
    woldLamps_tK: { text: 'Thank you. Here. And the platform on the east tree is yours to sleep on, any night. Best view in the Wold.', effect: (g) => { g.addMarks(150); g.setStage(id, 'done'); } },
  };
  return { quest, nodes };
})();

const cala = cull({
  id: 'calaJackals', name: 'The Racks', region: 'bright', giver: 'nuria_pujol', type: 'terracejackal', n: 6, what: 'Terrace jackals killed on the Bright Coast', marks: 170,
  offer: ['Nuria Pujol. I dry the fish for half of Cala Roja, which is to say I dry the fish.', 'The jackals come down off the vine terraces at night and have the racks bare by morning. A week\'s catch, three nights running.'],
  accept: 'Go up the terraces and kill six of them. They\'re cowards one at a time. They\'re not one at a time.',
  wait: 'Up the terraces, behind the town. They lie up in the vines in the day.',
  thanks: ['Six. The racks were full this morning, every one. I counted them twice.', 'Take this. And eat at Toni\'s: tell him I said you don\'t pay for the sardines.'],
  notes: ['Terrace jackals are stripping Cala Roja\'s fish racks at night. Nuria Pujol wants six of them killed up on the vine terraces.', 'The racks in Cala Roja are full again. Nuria Pujol counted them twice.'],
});

const ten = cull({
  id: 'tenReavers', name: 'Salt and Glass', region: 'glassflats', giver: 'cass_moran', type: 'saltreaver', n: 6, what: 'Salt reavers driven off on the Glass Flats', marks: 200,
  offer: ['Cass Moran. I run the Tenwells caravans: north to Northgate, south to the Sunder, and back if we\'re lucky.', 'We\'re not lucky. The salt reavers have had two trains this month. They wait for the lightning to pass and come out of the glare.'],
  accept: 'Six of them, out on the Flats. I can\'t pay what a caravan\'s worth, but I can pay.',
  wait: 'Out on the Flats. They wear white to the eyes. You\'ll see them when they want you to.',
  thanks: ['Six. The next train goes out tomorrow, and I\'ve drivers for it again.', 'Here. Tenwells doesn\'t forget a favour. It\'s a fort full of people with nothing to do but remember.'],
  notes: ['Salt reavers are raiding the caravans out of Tenwells. Cass Moran, the caravan master, wants six of them dealt with.', 'The caravans run out of Tenwells again. Cass Moran found drivers.'],
});

// Conch Key (rewritten 2026-12-12, side quest bar): the crabs are real, but they take hatchlings, not eggs. Somebody
// is digging the nests with a spade. Watch the beach after dark: Pip Rudd, Gil Fenner's tally-boy, with a sack. Fenner
// pays him by the egg. Tell Sal it was Pip, pay Pip what Fenner pays to stop, or say it was more crabs.
// conchEggs = 'told' | 'paid' | 'kept'. Pip's own lines (blackFlag.ts) read it.
const conch = (() => {
  const id = 'conchCrabs', n = 6;
  const got = (g: GameApi) => Math.min(n, killed(g, 'type:mangrovecrab') - Number(g.flag(id + ':base') ?? 0));
  const quest: QuestDef = {
    id, name: 'Hatchlings', region: 'keys', depth: 'quest',
    notes: (g, s) => {
      if (s === 'hunt') return `Mangrove crabs are taking the turtle hatchlings on Conch Key's beach. Sal Mudge wants six of them killed. (${got(g)}/${n})`;
      if (s === 'back') return 'Six of the crabs are dead. Back to Sal Mudge.';
      if (s === 'nest') return 'Sal Mudge says crabs take hatchlings, not eggs, and somebody is opening the nests. Look at the dug nest on the turtle beach.';
      if (s === 'night') return 'The nest was dug with a spade, not claws. Watch the turtle beach after dark.';
      if (s === 'sal') return 'Pip Rudd, Gil Fenner\'s tally-boy, digs the eggs at night with a spade too big for him. Fenner pays him by the egg. Back to Sal.';
      const f = g.flag('conchEggs');
      return f === 'told' ? 'Sal Mudge knows it was Pip Rudd digging her nests for Gil Fenner. She went to Low Tide with a shovel. Not for Pip.'
        : f === 'paid' ? 'I paid Pip Rudd what Gil Fenner pays him, so he\'ll stop digging Sal\'s nests. Sal thinks it was luck.'
        : 'I told Sal Mudge it was more crabs. Pip Rudd won\'t dig her nests again. He knows I saw him.';
    },
    objectives: (g, s) => (s === 'hunt' ? [{ text: `Mangrove crabs killed on the Keys (${got(g)}/${n})` }]
      : s === 'nest' ? [{ text: 'Look at the dug nest on the turtle beach', marker: 'conchNest' }]
      : s === 'night' ? [{ text: 'Watch the turtle beach after dark', marker: 'conchNight' }]
      : s === 'back' || s === 'sal' ? [{ text: 'Go back to Sal Mudge', marker: 'sal_mudge' }] : []),
    advance: (g, s) => (s === 'hunt' && got(g) >= n ? 'back' : null),
    marks: (_g, s): Marks => (!s ? { sal_mudge: '!' } : s === 'back' || s === 'sal' ? { sal_mudge: '?' } : {}),
    walk: { kill: { hunt: [['mangrovecrab', n]] } },
  };
  const nodes: DialogueTree['nodes'] = {
    conchCrabs_o0: { text: 'Sal Mudge. I watch the turtle beach. It\'s a job. Somebody made it one, and that was me.', next: 'conchCrabs_o1' },
    conchCrabs_o1: { text: 'The hatchlings come up out of the sand and run for the sea, and the mangrove crabs come out of the roots and meet them halfway.', next: 'conchCrabs_ask' },
    conchCrabs_ask: {
      text: 'Kill six of the crabs, on the Keys round here. I can\'t save all of them. I\'d like to save more.',
      options: [{ text: 'I\'ll see to it.', next: 'conchCrabs_yes', effect: (g) => { g.setFlag(id + ':base', killed(g, 'type:mangrovecrab')); g.setStage(id, 'hunt'); } }, { text: 'Not now.' }],
    },
    conchCrabs_yes: { text: 'Good. I\'ll be here.' },
    conchCrabs_wait: { text: (g) => (at(g, id) === 'nest' ? 'The nest by the driftwood, up the beach. Look at the sides of the hole.' : at(g, id) === 'night' ? 'After dark. Lie still in the dune grass. If it\'s a fox, I\'ll eat my hat.' : 'The mangroves, round the Key. The crabs are the size of a cart wheel and twice as stupid.') },
    conchCrabs_t0: { text: 'Six. Thank you. Last night I counted thirty hatchlings into the sea. And two more nests open in the morning, empty.', next: 'conchCrabs_t1' },
    conchCrabs_t1: { text: 'Crabs take hatchlings. They don\'t dig. Nothing on this Key digs a nest open and takes every egg. Will you look?', options: [{ text: 'Show me the nest.', effect: (g) => g.setStage(id, 'nest') }] },
    conchCrabs_sal: { text: 'You watched? Well? Who\'s been at my nests?', next: 'conchCrabs_sal2' },
    conchCrabs_sal2: {
      text: 'Say it. I can take it.',
      options: [
        { text: 'Pip Rudd, Gil Fenner\'s tally-boy. Fenner pays him by the egg.', moral: { id: 'conchEggs:told', tr: { honesty: 2 }, npc: { sal_mudge: 15, gil_fenner: -10 } }, effect: (g) => g.setFlag('conchEggs', 'told'), next: 'conchCrabs_sT' },
        { text: '[30 marks] A boy, for Fenner\'s kitchen. I paid him what Fenner pays, to stop.', cond: (g) => g.marks >= 30, moral: { id: 'conchEggs:paid', tr: { generosity: 2, compassion: 1 }, npc: { sal_mudge: 5 } }, effect: (g) => { g.addMarks(-30); g.setFlag('conchEggs', 'paid'); }, next: 'conchCrabs_sP' },
        { text: 'More crabs. Big ones. I\'ve seen to them.', moral: { id: 'conchEggs:kept', tr: { deception: 1, compassion: 1 }, npc: { sal_mudge: 5 } }, effect: (g) => g.setFlag('conchEggs', 'kept'), next: 'conchCrabs_sK' },
      ],
    },
    conchCrabs_sT: { text: 'Fenner. Of course it\'s Fenner. I\'ll be at Low Tide in the morning with a shovel. Not for Pip. Here, and thank you.', effect: (g) => { g.addMarks(140); g.setStage(id, 'done'); } },
    conchCrabs_sP: { text: 'Paid him? Out of your own purse, for my turtles? Then they\'re partly your turtles now. Here. Don\'t argue.', effect: (g) => { g.addMarks(140); g.setStage(id, 'done'); } },
    conchCrabs_sK: { text: 'Crabs that dig. Well. I\'ve seen stranger on this Key. Here, and thank you. I\'ll sleep tonight.', effect: (g) => { g.addMarks(140); g.setStage(id, 'done'); } },
  };
  return { quest, nodes };
})();

// Rewritten 2026-12-12 (side quest bar): each cull ends on a turn and a choice.
//   reedLizards: the biggest lizard wears a brass ring scratched LORNE: Lorne Rush raised it from an egg under the
//     inn and fed it off the walk, and it brought the rest. reedLorne = 'let' | 'fined'.
//     Regraded 2026-12-18: after the six, the big one lies up under the walk by the inn ('grub', tag reedGrub); you
//     cut the ring off it yourself ('ring'), Orla reads it ('back'), and Lorne answers for it to your face ('lorne'):
//     you decide there what Orla hears. His shop lines read reedLorne after.
//   calaJackals: the den holds fish in a vintner's cloth. Vicent Sorell up the terraces has been feeding Nuria's
//     fish to the jackals to keep them off his grapes.
//     Regraded 2026-12-18: after the six you find the den in his vines yourself ('den'), Nuria reads the press mark
//     ('back') and sends you up, and you settle it with Vicent at his press ('vicent'): he pays for the racks out of
//     his vintage and his vines go unguarded, or one fence goes round vines and racks both and Nuria pays half
//     out of her winter. calaVicent = 'paid' | 'fence'. Nuria closes it ('nuria').
//   tenReavers: a reaver's hood is stitched the Tenwells way. Cass cut the drivers' share at midsummer, and some
//     went to the reavers. tenDrivers = 'fair' | 'thief'.
//   woldLamps: Ivo couldn't find the moths because he can't see at dusk any more. woldLampsEyes = 'told' | 'kept'.
//   liftSlabs: the big slab's plumb line was cut and hung again a hand higher, and the old scratch is still there.
//     Ada Moss's hives are on that slab. liftAda = 'both' | 'true' | 'line'.
const lizardsEnd = (f: string) => (g: GameApi) => { g.setFlag('reedLorne', f); g.setStage('reedLizards', 'orla'); };
const [GX, GZ] = P('reedwater', 9, -5); // the big one, under the walk by the inn
Object.assign(reed.nodes, {
  reedLizards_t0: { text: 'Six, and the big one. You can see the difference already: the boys are fishing off the walks again. What\'s that in your hand?', next: 'reedLizards_t0b' },
  reedLizards_t0b: { speaker: 'narrator', text: 'You hold out the brass ring you cut off the big one\'s foreleg. Orla turns it to the light and reads the scratching on the inside: LORNE.', effect: (g: GameApi) => g.take('lorne_ring', 1), next: 'reedLizards_t0c' },
  reedLizards_t0c: { text: 'Lorne Rush. He kept a lizard egg under the inn, three springs back. Said it was a joke. I never saw it hatch.', next: 'reedLizards_t0d' },
  reedLizards_t0d: { text: 'Two dogs and a boy\'s arm, nearly. I\'m the reeve. If I go over there I\'ll say things I can\'t take back.', next: 'reedLizards_t0e' },
  reedLizards_t0e: { text: 'You go. Hear him out. Then tell me what I\'m to do.', effect: (g: GameApi) => g.setStage('reedLizards', 'lorne') },
  reedLizards_grub: { text: 'Six, and still something under the walk by the inn bigger than any of them. The boys say that\'s the one that took the dogs.' },
  reedLizards_ring: { text: 'Dead? Then what are you doing up here? Something on it caught your eye. Go and look.' },
  reedLizards_lorne: { text: 'Lorne\'s at the inn, the far side of the platform. Hear him out first.' },
  reedLizards_orla: { text: (g: GameApi) => (g.flag('reedLorne') === 'fined' ? 'He\'ll pay for the dogs and the mending? Then he\'ll hate me for a month, and then he\'ll pour me a beer. That\'s Reedwater. Here, for the six.' : 'Let it be enough? He\'ll know I know. That\'ll have to do. The Fenns can mend the boy\'s arm on their own coin, I suppose. Here, for the six.'),
    effect: (g: GameApi) => { g.addMarks(160); g.setStage('reedLizards', 'done'); } },
});
delete reed.nodes.reedLizards_t1;
{
  const q = reed.quest, base = { notes: q.notes, objectives: q.objectives };
  q.notes = (g, s) => (s === 'grub' ? 'Six sawgrass lizards dead round Reedwater, and still something big under the walk by the inn. The boys say it\'s the one that took the dogs.'
    : s === 'ring' ? 'The big lizard under the walk is dead. It was wearing something round its foreleg.'
      : s === 'back' ? 'A brass ring off the biggest lizard, scratched on the inside. Orla Pike, the reeve, will want to see it.'
        : s === 'lorne' ? 'The ring off the big lizard says LORNE. Lorne Rush kept a lizard egg under his inn three springs back. Orla Pike wants me to hear him out before she decides anything.'
          : s === 'orla' ? 'Lorne Rush raised the big lizard from an egg and fed it off the walk, and it brought the rest. He knew it by the second dog. Orla Pike is waiting to hear what I decided.'
            : s === 'done' ? (g.flag('reedLorne') === 'fined' ? 'Lorne Rush raised the lizard that brought the rest to Reedwater\'s walks. He\'s paying for both dogs and the Fenn boy\'s mending. The boys are fishing off the walks again.' : 'Lorne Rush raised the lizard that brought the rest to Reedwater\'s walks. He\'s lost it, and I let that be enough. The boys are fishing off the walks again.')
              : base.notes(g, s));
  q.objectives = (g, s) => (s === 'grub' ? [{ text: 'Kill the big lizard under the walk by the inn', marker: `at:${GX},${GZ}` }]
    : s === 'ring' ? [{ text: 'Look at the big lizard', marker: 'reedGrubRing' }]
      : s === 'lorne' ? [{ text: 'Hear Lorne Rush out, at his inn', marker: 'tam_rush' }]
        : s === 'orla' ? [{ text: 'Tell Orla Pike what you decided', marker: 'orla_pike' }]
          : base.objectives(g, s));
  q.advance = (g, s) => (s === 'hunt' && Math.min(6, killed(g, 'type:gladelizard') - Number(g.flag('reedLizards:base') ?? 0)) >= 6 ? 'grub'
    : s === 'grub' && killed(g, 'reedGrub') >= 1 ? 'ring' : null);
  q.marks = (_g, s): Marks => (!s ? { orla_pike: '!' } : s === 'back' || s === 'orla' ? { orla_pike: '?' } : s === 'lorne' ? { tam_rush: '?' } : {});
}
// Lorne Rush: his inn, and his side of Sawgrass (reedLorne after)
const lorneMore: [string, string] = ['Why stilts?', 'Because the Glades come up every spring and go down every autumn, and we got tired of moving.'];
const lorne: DialogueTree = {
  start: (g) => (at(g, 'reedLizards') === 'lorne' ? 'l1' : 'a'),
  nodes: {
    a: {
      text: (g) => (g.flag('reedLorne') === 'fined' ? 'Lorne Rush. Reed beer, smoked eel. The dogs are paid for, and the Fenn boy\'s arm. Ask Orla. She keeps the tally.'
        : g.flag('reedLorne') === 'let' ? 'Lorne Rush. Reed beer, smoked eel, and a bed over the water. I don\'t throw anything off the walk now. Not a crust.'
          : 'Lorne Rush. Reed beer, smoked eel, and a bed over the water. The bed doesn\'t move. The water does.'),
      options: [{ text: 'What have you got?', effect: (g) => g.openShop('tam_rush') }, { text: lorneMore[0], next: 'b' }, { text: 'Bye.' }],
    },
    b: { text: lorneMore[1], next: 'a' },
    l1: { speaker: 'narrator', text: 'Lorne Rush is wiping a glass that is already dry. When you set the ring on his counter he stops, and doesn\'t pick it up.', next: 'l2' },
    l2: { text: 'Grub. You found Grub.', next: 'l3' },
    l3: { text: 'I wanted to see what came out of the egg. It came out the size of my thumb and it came back every night for scraps. Three springs.', next: 'l4' },
    l4: { text: 'When the first dog went I told myself it was the others. It was the others. But they came because he did. I knew that by the second dog.', next: 'l5' },
    l5: {
      text: 'Orla sent you, didn\'t she? She\'d have come herself if she trusted her hands. What\'s she to hear?',
      options: [
        { text: 'That you knew, and said nothing. You pay for the dogs and the Fenn boy\'s mending.', moral: { id: 'reedLizards:fined', tr: { honesty: 1, courage: 1 }, npc: { orla_pike: 10, tam_rush: -10 } }, next: 'lF', effect: lizardsEnd('fined') },
        { text: 'That you\'ve lost him. That\'s enough.', moral: { id: 'reedLizards:let', tr: { compassion: 2 }, npc: { orla_pike: -5, tam_rush: 15 } }, next: 'lL', effect: lizardsEnd('let') },
      ],
    },
    lF: { text: 'Both dogs and the Fenn boy. That\'s the season\'s eel money. It\'s fair. Tell her I\'ll bring it over myself.' },
    lL: { text: 'It\'s not enough. But thank you. You\'ll have a bed here when you want one, and I won\'t charge you. I may not look at you, mind.' },
  },
};
const [VX, VZ] = [TOWNS.cala.x, TOWNS.cala.z + 54]; // Vicent Sorell's vines (world/sites.ts buildCala)
const [DX, DZ] = [VX - 17.5, VZ + 14.5]; // the den, up at the top of the vines
const calaEnd = (f: string) => (g: GameApi) => { g.setFlag('calaVicent', f); g.setStage('calaJackals', 'nuria'); };
Object.assign(cala.nodes, {
  calaJackals_den: { text: 'Six? Good. But they lie up somewhere in those vines by day, and something keeps them coming back. Go and look.' },
  calaJackals_t0: { text: 'Six, and you\'ve been in the den. What\'s that you\'ve brought me?', next: 'calaJackals_t0b' },
  calaJackals_t0b: { speaker: 'narrator', text: 'You unfold the cloth from the den. Nuria knows her own split sardines before she sees the stamp on the cloth: a grape press, in red.', effect: (g: GameApi) => g.take('sorell_cloth', 1), next: 'calaJackals_t0c' },
  calaJackals_t0c: { text: 'That\'s Vicent Sorell\'s press. He\'s been feeding them my fish, down the hill, to keep them off his grapes. My fish. My winter.', next: 'calaJackals_t0d' },
  calaJackals_t0d: { text: 'If I go up there I\'ll scream at him and he\'ll scream back and nothing will change. You go. Settle it. I\'ll live with what you settle.', effect: (g: GameApi) => g.setStage('calaJackals', 'vicent') },
  calaJackals_vicent: { text: 'Vicent\'s at his press, at the top of the vines. Settle it. I\'ll live with it.' },
  calaJackals_nuria: {
    text: (g: GameApi) => (g.flag('calaVicent') === 'paid' ? 'He paid? Every rack? Then his winter\'s thin, and his vines have jackals in them. I thought I\'d feel better. Here, for the six.'
      : 'Half a fence out of my winter money. Fine. One fence, and the jackals can go and bother the goats. Here, for the six. Don\'t tell Toni I paid for Vicent\'s grapes.'),
    effect: (g: GameApi) => { g.addMarks(170); g.setStage('calaJackals', 'done'); },
  },
});
delete cala.nodes.calaJackals_t1;
{
  const q = cala.quest, base = { notes: q.notes, objectives: q.objectives };
  q.notes = (g, s) => (s === 'den' ? 'Six terrace jackals dead on the slope north of Cala Roja. They lie up somewhere in Vicent Sorell\'s vines by day, and something keeps bringing them back to Nuria Pujol\'s racks.'
    : s === 'back' ? 'The jackals\' den in the vines was full of Nuria Pujol\'s split sardines, wrapped in a cloth stamped with a grape press.'
      : s === 'vicent' ? 'Vicent Sorell has been feeding Nuria Pujol\'s fish to the jackals to keep them off his grapes. Nuria wants me to go up to his press and settle it.'
        : s === 'nuria' ? 'I settled it with Vicent Sorell at his press. Nuria Pujol is waiting to hear how.'
          : s === 'done' ? (g.flag('calaVicent') === 'paid' ? 'Vicent Sorell paid Nuria Pujol for every rack of fish he fed to the jackals, out of his vintage money. His vines have no fence.' : 'One fence round Vicent Sorell\'s vines and Nuria Pujol\'s racks both, paid half and half. Nuria paid her half out of her winter.')
            : base.notes(g, s));
  q.objectives = (g, s) => (s === 'den' ? [{ text: 'Find where the jackals lie up in the vines', marker: 'calaDen' }]
    : s === 'back' ? [{ text: 'Show Nuria Pujol what was in the den', marker: 'nuria_pujol' }]
      : s === 'vicent' ? [{ text: 'Settle it with Vicent Sorell at his press', marker: 'vicent_sorell' }]
        : s === 'nuria' ? [{ text: 'Tell Nuria Pujol how it was settled', marker: 'nuria_pujol' }]
          : base.objectives(g, s));
  q.advance = (g, s) => (s === 'hunt' && killed(g, 'type:terracejackal') - Number(g.flag('calaJackals:base') ?? 0) >= 6 ? 'den' : null);
  q.marks = (_g, s): Marks => (!s ? { nuria_pujol: '!' } : s === 'back' || s === 'nuria' ? { nuria_pujol: '?' } : s === 'vicent' ? { vicent_sorell: '?' } : {});
}
// Vicent Sorell, at his press above Cala Roja (The Racks)
const vicent: DialogueTree = {
  start: (g) => { const s = at(g, 'calaJackals'); return s === 'vicent' ? 'v1' : s === 'nuria' || s === 'done' ? 'vAfter' : 'v0'; },
  nodes: {
    v0: { text: 'Vicent Sorell. These are my vines. The jackals think they\'re theirs. Mind where you walk.' },
    v1: { speaker: 'narrator', text: 'A thin man in a purple-stained apron, scrubbing his press with a worn brush. He sees the cloth in your hand and stops.', next: 'v2' },
    v2: { text: 'Nuria sent you. Of course she did. She\'d have come herself, and then we\'d both be shouting.', next: 'v3' },
    v3: { text: 'Two summers ago the jackals had half my grapes a week before the vintage. Half. The vintage is my whole year.', next: 'v4' },
    v4: { text: 'So I took fish off the racks and laid it down the hill, away from the vines. They followed the fish. I thought she\'d never miss a few.', next: 'v5' },
    v5: { text: 'Then there were more jackals, and more fish. I knew. I didn\'t stop. What do you want from me?', next: 'v6' },
    v6: {
      text: 'I haven\'t money for both. A fence or her fish. Not both.',
      options: [
        { text: 'You pay her for every rack. The fence can wait.', moral: { id: 'calaJackals:paid', tr: { honesty: 1, courage: 1 }, npc: { nuria_pujol: 15, vicent_sorell: -10 } }, next: 'vPaid', effect: calaEnd('paid') },
        { text: 'One fence round your vines and her racks both. She pays half.', moral: { id: 'calaJackals:fence', tr: { compassion: 1, generosity: 1 }, npc: { nuria_pujol: -5, vicent_sorell: 15 } }, next: 'vFence', effect: calaEnd('fence') },
      ],
    },
    vPaid: { text: 'Every rack. That\'s the vintage money, near enough. And the jackals will come back to the grapes now. Well. I fed them. Tell her I\'ll bring it down tonight.' },
    vFence: { text: 'One fence. She\'ll hate paying for my grapes. She\'ll hate it less than losing her fish. I\'ll start on the posts in the morning.' },
    vAfter: { text: (g: GameApi) => (g.flag('calaVicent') === 'paid' ? 'I took the vintage in early, what the jackals left me. Sour. I\'ll drink it myself. I\'ve earned it.' : 'The fence is up. Nuria came up to look at it. She said the posts were crooked. They\'re not. We had a glass.') },
  },
};
const tenEnd = (f: string, m: number) => (g: GameApi) => { g.setFlag('tenDrivers', f); g.addMarks(m); g.setStage('tenReavers', 'done'); };
Object.assign(ten.nodes, {
  tenReavers_t0: { text: 'Six. The next train goes out tomorrow, and I\'ve drivers for it again. What\'s that?', next: 'tenReavers_t0b' },
  tenReavers_t0b: { speaker: 'narrator', text: 'A reaver\'s white hood. Cass turns the hem over. It is sewn in the Tenwells double stitch, the one the caravan wives use on the tilts.', next: 'tenReavers_t0c' },
  tenReavers_t0c: { text: 'That\'s Orpah Avery\'s stitch. Her boy drove for me till midsummer. I cut the drivers\' share that month. A mark a run. Some of them walked.', next: 'tenReavers_t1' },
  tenReavers_t1: { text: 'Walked out onto the Flats and came back in white. What would you have me do?', options: [
    { text: 'Put the share back. Pay me less if you have to.', moral: { id: 'tenReavers:fair', a: 2, tr: { generosity: 2, compassion: 1 }, npc: { cass_moran: 10 } }, next: 'tenReavers_tF', effect: tenEnd('fair', 100) },
    { text: 'A share\'s a share. A reaver\'s a reaver.', moral: { id: 'tenReavers:thief', tr: { loyalty: 1, cruelty: 1 }, npc: { cass_moran: 5 } }, next: 'tenReavers_tT', effect: tenEnd('thief', 200) },
  ] },
  tenReavers_tF: { text: 'The share goes back. I\'ll tell Orpah myself. The boy can come home if he walks in the gate without his hood. Here. It\'s half. You knew it would be.' },
  tenReavers_tT: { text: 'A reaver\'s a reaver. I\'ll keep telling myself that. Here. Tenwells doesn\'t forget a favour.' },
});
const JOBS = [reed, wold, cala, ten, conch];

// Liftwick: Pol Vidal, Marta's son, reads the slabs' plumb marks for his mother
const SLABQ = 'liftSlabs';
const READS = ['a hand and a half', 'a hand and a half, near enough', 'two hands'];
const marked = (g: GameApi) => SLAB_MARKS.filter((_m, i) => g.flag('slabMark:' + i)).length;
const slabQuest: QuestDef = {
  id: SLABQ, name: 'Higher This Summer', region: 'sunder', depth: 'quest',
  notes: (g, s) => (s === 'read' ? `Pol Vidal farms the hanging slabs over the Sunder. His mother, the Warden of the Towers in Callis, wants numbers. There are plumb marks on three of the slabs. (${marked(g)}/3)` : s === 'back' ? 'I\'ve read the plumb marks on the slabs. Pol Vidal will want the numbers.' : 'The slabs over the Sunder have lifted a hand and a half since spring: the same as the towers in Callis, near enough.'),
  objectives: (g, s) => (s === 'read' ? SLAB_MARKS.map((_m, i) => ({ text: `Read the plumb mark on the ${['first', 'big', 'falls'][i]} slab`, done: !!g.flag('slabMark:' + i), marker: 'slabMark-' + i })) : s === 'back' ? [{ text: 'Tell Pol Vidal in Liftwick', marker: 'pol_vidal' }] : []),
  advance: (g, s) => (s === 'read' && marked(g) >= 3 ? 'back' : null),
  marks: (_g, s): Marks => (!s ? { pol_vidal: '!' } : s === 'back' ? { pol_vidal: '?' } : {}),
};
const pol: DialogueTree = {
  start: (g) => { const s = at(g, SLABQ); return !s ? 'p1' : s === 'read' ? 'pWait' : s === 'back' ? 'r1' : 'pDone'; },
  nodes: {
    p1: { text: 'Pol Vidal. I farm the slabs. My mother\'s the Warden of the Towers in Callis. She wants numbers, so I measure.', next: 'p2' },
    p2: { text: (g) => (g.flag('letter:marta_vidal') ? 'You carried her my letter, didn\'t you. I said the slabs were higher like it was good news. It isn\'t.' : 'The slabs are higher this summer. Everyone up here says it like it\'s good news. It isn\'t.'), next: 'p3' },
    p3: {
      text: 'There are plumb marks on three of them, from the spring. I\'ve a field to get in. Will you read them for me?',
      options: [{ text: 'I\'ll read them.', next: 'p4', effect: (g) => g.setStage(SLABQ, 'read') }, { text: 'Not now.' }],
    },
    p4: { text: 'Over the bridge from the rim by the tower. Don\'t look down until you\'re used to it. Nobody gets used to it.' },
    pWait: { text: 'Three marks: the first slab, the big one with the hives, and the one with the falls. Over the bridge by the tower.' },
    r1: { text: 'Well? A hand and a half, two? Tell me it\'s two at most.', next: 'r1b' },
    r1b: { speaker: 'narrator', text: 'The big slab is the one with the hives on it. Its cord was cut and hung again, and the old scratch under it reads three hands, not one and a half. Ada Moss keeps those hives.', options: [
      { text: 'Tell him all of it: three hands, and the cord moved.', moral: { id: 'liftSlabs:both', tr: { honesty: 2 }, npc: { pol_vidal: 10, ada_moss: -20 } }, effect: (g) => g.setFlag('liftAda', 'both'), next: 'rB' },
      { text: 'Tell him three hands. Leave out who moved the cord.', moral: { id: 'liftSlabs:true', tr: { honesty: 1, compassion: 1 }, npc: { pol_vidal: 5 } }, effect: (g) => g.setFlag('liftAda', 'true'), next: 'rT' },
      { text: 'Tell him a hand and a half, as the cord reads.', moral: { id: 'liftSlabs:line', tr: { deception: 2 }, npc: { ada_moss: 10 } }, effect: (g) => g.setFlag('liftAda', 'line'), next: 'rL' },
    ] },
    rB: { text: 'Ada moved it? She\'s got eleven hives on that slab and nowhere else to put them. Three hands. If I write that, they clear the big slab. She knows that.', next: 'r2' },
    rT: { text: 'Three hands. On the big slab. They\'ll clear it when Mother reads that. Somebody\'s going to lose a lot of bees.', next: 'r2' },
    rL: { text: 'A hand and a half. Same as the first. Steady, then, near enough. Good. I\'d have hated to tell Ada.', next: 'r2' },
    r2: { text: 'Same as the towers in Callis, near enough. The white in the old walls and the white under these: it\'s all waking up at once.', next: 'r3' },
    r3: { text: 'I\'ll write to her. Here. Honey off the big slab. The bees don\'t know anything\'s wrong.', effect: (g) => { g.addMarks(170); g.give('sky_honey', 3); g.setStage(SLABQ, 'done'); } },
    pDone: { text: (g) => {
      const a = g.flag('liftAda');
      const rope = g.flag('lfRopes') === 'assembly' ? ' The stone bridge is going up. They fined me. It was worth it. Josep won\'t look at me.' : g.flag('lfRopes') === 'quiet' ? ' Josep walked me home and said nothing. I\'m buying him tar till one of us dies.' : '';
      const m = g.flag('callisLetters') === 'told' ? 'Mother wrote back: "Measure again, and come home if it moves." Pau showed her my note. I could kill him. I won\'t.' : 'Mother wrote back. Two words: "measure again." So I measure again.';
      return rope + (a === 'both' ? `${m} Ada\'s hives are coming off the big slab. She won\'t sell to me now.` : a === 'true' ? `${m} They\'re clearing the big slab. Ada doesn\'t know why. I do.` : a === 'line' ? `${m} The big slab groaned last night. I\'m sure it\'s nothing.` : m);
    }, options: [{ text: 'What have you got?', effect: (g) => g.openShop('pol_vidal') }, { text: 'Bye.' }] },
  },
};
/** A quest-giver's tree: the job on offer, waiting, thanks, and what they say after. */
function giver(after: string | ((g: GameApi) => string), qid: string, shop?: string): DialogueTree {
  const job = JOBS.find((j) => j.quest.id === qid)!;
  return {
    // a node named for the stage (qid_stage) is that stage's scene; otherwise the reminder
    start: (g) => { const s = at(g, qid); return !s ? `${qid}_o0` : s === 'back' ? `${qid}_t0` : s === 'done' ? 'after' : job.nodes[`${qid}_${s}`] ? `${qid}_${s}` : `${qid}_wait`; },
    nodes: { ...job.nodes, after: { text: after, options: shop ? [{ text: 'What have you got?', effect: (g) => g.openShop(shop) }, { text: 'Bye.' }] : undefined } },
  };
}

// ================================================================ Shops and plain talk

const shopkeep = (id: string, line: string, more?: [string, string]): DialogueTree => ({
  start: () => 'a',
  nodes: { a: { text: line, options: [{ text: 'What have you got?', effect: (g) => g.openShop(id) }, ...(more ? [{ text: more[0], next: 'b' }] : []), { text: 'Bye.' }] }, ...(more ? { b: { text: more[1], next: 'a' } } : {}) },
});

const items: ItemDef[] = [
  { id: 'sorell_cloth', name: 'Stamped cloth', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'rug', a: '#e8e2d4', b: '#7a2a3a' }, desc: 'From the jackals\' den in the vines above Cala Roja: a vintner\'s straining cloth stamped with a red grape press, wrapped round split, salted sardines.' },
  { id: 'lorne_ring', name: 'Brass ring', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'ring', a: '#c8a050', b: '#6a5020' }, desc: 'Cut off the foreleg of the biggest sawgrass lizard at Reedwater, where it had grown into the scales. Scratched on the inside: LORNE.' },
  { id: 'reed_beer', name: 'Reed beer', kind: 'food', rarity: 'common', stack: true, value: 22, icon: { shape: 'gel', a: '#c8a050', b: '#6a5020' }, desc: 'Brewed from marsh barley in a tub under Lorne Rush\'s house. Green-gold, and better than it has any right to be.', heal: 150, stats: 'Restores 150 health.' },
  { id: 'wold_bread', name: 'Acorn bread', kind: 'food', rarity: 'common', stack: true, value: 24, icon: { shape: 'bread', a: '#8a5a2a', b: '#c8a060' }, desc: 'The Wold folk grind acorns for it, and soak them for a week first. Dense, sweet and brown.', heal: 170, stats: 'Restores 170 health.' },
  { id: 'sky_honey', name: 'Skyfarm honey', kind: 'food', rarity: 'uncommon', stack: true, value: 40, icon: { shape: 'gel', a: '#f0c040', b: '#9fe8ff' }, desc: 'From hives on the hanging slabs over the Sunder. The bees fly a long way down for it.', heal: 280, stats: 'Restores 280 health.' },
  { id: 'caravan_dates', name: 'Caravan dates', kind: 'food', rarity: 'common', stack: true, value: 30, icon: { shape: 'bread', a: '#6a3a1e', b: '#c8a050' }, desc: 'Pressed into a cake for the long walk north. A handful will carry you a day.', heal: 230, stats: 'Restores 230 health.' },
];

const npc = (o: Omit<NpcDef, 'schedule' | 'land'> & { at: [number, number]; face: [number, number]; y?: number }): NpcDef => ({ land: 'morrow', ...o, schedule: [{ from: 0, to: 24, at: o.at, face: o.face, y: o.y, anim: 'idle' }] });
const L = { skin: '#c8946a', eyes: '#3a2a1e' };

export const MORROW_TOWNS: RegionContent = {
  id: 'morrowTowns',
  items,
  npcs: [
    npc({ id: 'orla_pike', name: 'Orla Pike', title: 'Reeve of Reedwater', look: { ...L, skin: '#b88a60', hair: '#5a3a1e', hairStyle: 4, tunic: '#4a5a3a', trim: '#c8b070', trousers: '#3a3a2a', boots: '#2a2018', lashes: true, build: 1.05, age: 0.55 }, at: P('reedwater', -3, -3), face: P('reedwater', -3, 3), y: REED_DECK + 1, barks: ['Mind your feet.'] }),
    npc({ id: 'tam_rush', name: 'Lorne Rush', title: 'Reed beer and smoked eel', look: { ...L, skin: '#b88a60', hair: '#3a2a1e', hairStyle: 3, facial: 4, tunic: '#5a4a2a', trim: '#8a7a4a', trousers: '#3a3a2a', boots: '#2a2018', apron: true, build: 1.2, age: 0.5 }, at: P('reedwater', 4, -3), face: P('reedwater', 4, 3), y: REED_DECK + 1, barks: ['Beer\'s cold. Ish.'] }),
    npc({ id: 'ivo_larch', name: 'Ivo Larch', title: 'Lamplighter, Branchley', look: { ...L, skin: '#d8a880', hair: '#c8c4bc', hairStyle: 0, facial: 6, tunic: '#5a3a1e', trim: '#ffb040', trousers: '#3a2e20', boots: '#2a1e14', hat: 'wide', hatColor: '#3a2a1e', age: 0.8 }, at: P('branchley', -3, 3), face: P('branchley', 2, 3), barks: ['Every doorpost.'] }),
    npc({ id: 'mags_briar', name: 'Mags Briar', title: 'Acorn bread and cider', look: { ...L, skin: '#e0b090', hair: '#8a3a1e', hairStyle: 2, tunic: '#6a4a2a', trim: '#c8a040', trousers: '#3a2e26', boots: '#2a2018', apron: true, lashes: true, freckles: true, age: 0.45 }, at: P('branchley', 3.9, -3), face: P('branchley', 3.9, 2), barks: ['Fresh this morning.'] }),
    npc({ id: 'nuria_pujol', name: 'Nuria Pujol', title: 'Fish-drier, Cala Roja', look: { ...L, hair: '#1a1410', hairStyle: 2, tunic: '#2f4a7a', trim: '#e8e2d4', trousers: '#2a2a30', boots: '#1e1a16', apron: true, lashes: true, age: 0.6 }, at: P('cala', -3, 3), face: P('cala', 1, 3), barks: ['Twice. I counted twice.'] }),
    npc({ id: 'vicent_sorell', name: 'Vicent Sorell', title: 'Vines and press, Cala Roja', look: { ...L, skin: '#c89870', hair: '#3a2a1e', hairStyle: 0, facial: 1, tunic: '#e8e2d4', trim: '#7a2a3a', trousers: '#3a2e26', boots: '#2a2018', apron: true, build: 0.85, age: 0.5 }, at: [VX + 11.5, VZ + 5.5], face: [VX + 10.5, VZ + 3.5] }),
    npc({ id: 'toni_rius', name: 'Toni Rius', title: 'Fish market, Cala Roja', look: { ...L, hair: '#2a1e16', hairStyle: 1, facial: 2, tunic: '#e8e2d4', trim: '#2f4a7a', trousers: '#2a2a30', boots: '#1e1a16', apron: true, build: 1.2, age: 0.45 }, at: P('cala', 4, 3), face: P('cala', 0, 3), barks: ['Sardines!', 'Off the boat this hour.'] }),
    npc({ id: 'pol_vidal', name: 'Pol Vidal', title: 'Skyfarmer, Liftwick', look: { ...L, hair: '#4a3a2a', hairStyle: 3, tunic: '#5a6a3a', trim: '#c8b070', trousers: '#3a3430', boots: '#2a2018', hat: 'straw', age: 0.3 }, at: P('liftwick', -3, 4), face: P('liftwick', 2, 4), barks: ['Higher this summer.'] }),
    npc({ id: 'ada_moss', name: 'Ada Moss', title: 'Skyfarm honey, Liftwick', look: { ...L, skin: '#e0b898', hair: '#b8a888', hairStyle: 4, tunic: '#6a6a4a', trim: '#f0c040', trousers: '#3a3430', boots: '#2a2018', apron: true, lashes: true, age: 0.65 }, at: P('liftwick', 5, -3), face: P('liftwick', 5, 2), barks: ['The bees fly a long way down.'] }),
    npc({ id: 'cass_moran', name: 'Cass Moran', title: 'Caravan master, Tenwells', look: { ...L, skin: '#a8704a', hair: '#2a1e16', hairStyle: 4, tunic: '#d8c8a0', trim: '#a8382c', trousers: '#8a7a5a', boots: '#3a2a1e', hat: 'kerchief', hatColor: '#e8e0d0', lashes: true, scar: true, age: 0.5 }, at: P('tenwells', -3, 3), face: P('tenwells', 2, 3), barks: ['North at dawn.'] }),
    npc({ id: 'ennis_wade', name: 'Ennis Wade', title: 'Provisions, Tenwells', look: { ...L, skin: '#a8704a', hair: '#d8d4cc', hairStyle: 0, facial: 8, tunic: '#c8b890', trim: '#5a4a3a', trousers: '#6a5a4a', boots: '#3a2a1e', hat: 'wide', hatColor: '#d8c8a0', age: 0.85 }, at: P('tenwells', 5, -3), face: P('tenwells', 5, 2), barks: ['Water first. Then talk.'] }),
    npc({ id: 'sal_mudge', name: 'Sal Mudge', title: 'Turtle-watcher, Conch Key', look: { ...L, skin: '#b07a50', hair: '#d8c8a0', hairStyle: 4, tunic: '#2a6a7a', trim: '#e0d4b0', trousers: '#3a5a6a', boots: '#2a2018', hat: 'straw', lashes: true, freckles: true, age: 0.55 }, at: P('conch', -3, 3), face: P('conch', 1, 3), barks: ['Forty. I counted.'] }),
  ],
  dialogue: {
    orla_pike: giver((g) => (g.flag('reedLorne') === 'fined' ? 'The walks are quiet at night. Lorne paid for both dogs. He poured me a beer last night. It was warm. On purpose.' : 'The walks are quiet at night. Lorne doesn\'t throw anything off the walk now. He just sits there of an evening.'), 'reedLizards'),
    ivo_larch: giver((g) => (g.flag('woldLampsEyes') === 'told' ? 'Every doorpost glowing. Mags\'s girl does the high ones. I do the low ones, and tell her she\'s doing it wrong.' : 'Every doorpost in Branchley, glowing. You can see us from the old road. I can\'t, but you can.'), 'woldLamps', 'ivo_larch'),
    nuria_pujol: giver((g) => (g.flag('calaVicent') === 'paid' ? 'Full racks, and Vicent\'s money in a jar. He brought it down himself. He didn\'t look at me. I didn\'t make him.' : 'Full racks, and a fence up the hill with crooked posts. Vicent swears they\'re straight. I let him.'), 'calaJackals'),
    vicent_sorell: vicent,
    cass_moran: giver((g) => (g.flag('tenDrivers') === 'fair' ? 'Two trains out and both came back. Orpah Avery\'s boy drove the second. No hood.' : 'Two trains out this week and both came back. Tenwells remembers. So do the drivers.'), 'tenReavers', 'cass_moran'),
    sal_mudge: giver((g) => (g.flag('conchEggs') === 'told' ? 'Another clutch hatched last night. Thirty-one. Gil Fenner took turtle eggs off his menu. I took my shovel home.' : 'Another clutch hatched last night. Thirty-one. I counted. Not one nest dug since.'), 'conchCrabs', 'sal_mudge'),
    tam_rush: lorne,
    mags_briar: shopkeep('mags_briar', 'Mags Briar. Acorn bread, cider, and the gossip of the whole Wold, which is mostly about acorns.', ['Who lives up the trees?', 'Whoever got there first. Ivo, the Larches, the Thornes before them. Nobody\'s fallen off in my lifetime. Nearly, once.']),
    toni_rius: shopkeep('toni_rius', 'Toni Rius. Whatever the boats brought in this morning, and nothing older. If it\'s older, it\'s Callis\'s.'),
    ada_moss: shopkeep('ada_moss', 'Ada Moss. Honey off the slabs. The hives are up on the hanging stone. The bees don\'t mind the drop. I do.', ['How do you get up there?', 'Over the bridge from the tower, and then carefully. Pol will show you. Pol shows everybody.']),
    pol_vidal: pol,
    ennis_wade: shopkeep('ennis_wade', 'Ennis Wade. Water, dates, and rope. Everything else on the Flats you can do without.'),
  },
  quests: { ...Object.fromEntries(JOBS.map((j) => [j.quest.id, j.quest])), [SLABQ]: slabQuest },
  shops: {
    tam_rush: { id: 'tam_rush', name: 'Lorne Rush\'s', owner: 'tam_rush', stock: [{ item: 'reed_beer', price: 34 }, { item: 'smoked_eel', price: 32 }, { item: 'bread', price: 5 }], buyRate: () => 0.5, footer: () => 'Lorne pays half of an item\'s worth' } as ShopDef,
    mags_briar: { id: 'mags_briar', name: 'Mags Briar\'s', owner: 'mags_briar', stock: [{ item: 'wold_bread', price: 36 }, { item: 'bramble_pie', price: 34 }, { item: 'mushroom_stew', price: 52 }], buyRate: () => 0.5, footer: () => 'Mags pays half of an item\'s worth' } as ShopDef,
    toni_rius: { id: 'toni_rius', name: 'Cala Roja fish market', owner: 'toni_rius', stock: [{ item: 'callis_sardines', price: 44 }, { item: 'cooked_seabass', price: 40 }, { item: 'olive_bread', price: 27 }], buyRate: (_g, item) => (/raw_|cooked_/.test(item) ? 0.7 : 0.5), footer: () => 'Toni pays well for fish' } as ShopDef,
    ada_moss: { id: 'ada_moss', name: 'Skyfarm honey', owner: 'ada_moss', stock: [{ item: 'sky_honey', price: 60 }, { item: 'bread', price: 5 }], buyRate: () => 0.5, footer: () => 'Ada pays half of an item\'s worth' } as ShopDef,
    ennis_wade: { id: 'ennis_wade', name: 'Tenwells provisions', owner: 'ennis_wade', stock: [{ item: 'caravan_dates', price: 46 }, { item: 'brethren_rum', price: 44 }, { item: 'lockpick', price: 6 }, { item: 'loupe', price: 25 }], buyRate: () => 0.5, footer: () => 'Ennis pays half of an item\'s worth' } as ShopDef,
    sal_mudge: { id: 'sal_mudge', name: 'Sal Mudge\'s pot', owner: 'sal_mudge', stock: [{ item: 'conch_chowder', price: 60 }, ...KELL_MOUNT_STOCK.sal], buyRate: () => 0.5, footer: () => 'Sal pays half of an item\'s worth' } as ShopDef,
  },
  readables: {
    fellLetter: {
      title: 'A letter nailed to a door in Fellside',
      body: 'To whoever comes.\n\nWe have gone to Northgate, all that are left: the Aldens, the two Harrow girls, old Sim and me.\n\nThe Dunns went up the fell to see what the diggers had done and did not come down, and then they did, and they were not the Dunns.\n\nDo not open the doors. Do not go up the fell. If you see the Dunns, do not answer them, however they call.\n\nR. Alden',
    },
  },
  spawns: [{ land: 'morrow', tag: 'reedGrub', type: 'gladelizard', at: [[GX, GZ]], when: (g) => at(g, 'reedLizards') === 'grub' }],
  things: [
    {
      land: 'morrow', id: 'calaDen', x: DX, z: DZ, label: 'Look into the den under the vines', radius: 3, look: 'trampled',
      when: (g: GameApi) => at(g, 'calaJackals') === 'den',
      use: (g: GameApi) => { g.give('sorell_cloth', 1); g.setStage('calaJackals', 'back'); g.toast('A hollow scraped under the top row of vines, stinking of jackal. Fish bones everywhere, and on top of them, not yet touched, a dozen split sardines, salted the Cala way, wrapped in a straining cloth stamped with a red grape press.'); },
    },
    {
      land: 'morrow', id: 'reedGrubRing', x: GX, z: GZ, label: 'Look at the big lizard', radius: 3, look: 'trampled',
      when: (g: GameApi) => at(g, 'reedLizards') === 'ring',
      use: (g: GameApi) => { g.give('lorne_ring', 1); g.setStage('reedLizards', 'back'); g.toast('Half again the size of the others, old, with a pale scar across the snout. Round its foreleg, sunk into the scales where it has grown, is a brass ring. You cut it free. There is scratching on the inside.'); },
    },
    {
      land: 'morrow', id: 'conchNest', x: P('conch', 7, 9)[0], z: P('conch', 7, 9)[1], label: 'Look at the dug nest', radius: 2.6, look: 'trampled',
      when: (g: GameApi) => at(g, 'conchCrabs') === 'nest',
      use: (g: GameApi) => { g.setStage('conchCrabs', 'night'); g.toast('The hole goes down an arm\'s length, square-sided. No claw marks. A spade, a small one, and small bare footprints going up the beach toward the jetty.'); },
    },
    {
      land: 'morrow', id: 'conchNight', x: P('conch', 4, 12)[0], z: P('conch', 4, 12)[1], label: 'Lie still in the dune grass and watch', radius: 3, look: 'none',
      when: (g: GameApi) => at(g, 'conchCrabs') === 'night',
      use: (g: GameApi) => { g.setStage('conchCrabs', 'sal'); g.toast('After dark, a small shape with a sack and a spade too big for it. Pip Rudd, Gil Fenner\'s tally-boy, digging fast. When you stand up he drops the spade and freezes. "Mr Fenner pays a penny an egg," he says. "Turtle custard. For the captains." Then he runs.'); },
    },
    ...SLAB_MARKS.map((m, i) => ({
      land: 'morrow' as const, id: 'slabMark-' + i, x: m.x, z: m.z, y: m.y, label: 'Read the plumb mark', radius: 2.4,
      when: (g: GameApi) => at(g, SLABQ) === 'read' && !g.flag('slabMark:' + i),
      use: (g: GameApi) => { g.setFlag('slabMark:' + i, true); g.toast(i === 1 ? 'The bob hangs a hand and a half below the spring mark. But the cord is new, knotted fresh, and a hand lower on the slate is the old scratch, worn: three hands.' : `The bob hangs ${READS[i]} below the mark scratched on the slate in the spring.`); },
    })),
    { land: 'morrow', id: 'fellLetter', x: TOWNS.fellside.x - 4.5, z: TOWNS.fellside.z + 1.5, label: 'Read the letter on the door', radius: 2.2, read: 'fellLetter' },
  ],
};
