import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { WorldThing } from '../places_regional';
import type { RegionContent, SetPiece } from './types';
import { at, killed, type Marks } from './kit';
import { FESTIVALS, festivalAt, type FestivalId } from '../festivals';

// The festivals' stories (data/seasons.ts has their rounds and bosses): each fair brings someone to
// Hollin Ford's square with a small job round the vale, which ends at the festival's boss, and a
// hat for the wardrobe. They're there only while their fair is on, and come back every year; the
// story itself is done once. Each is built on The Twelfth Boat's pattern (side quest bar, 2026-12-10): the three
// jobs are clues, the boss is the turn, the person has a stake of their own, and a choice at the end (festChoice:<fest>)
// lands in what they say afterwards.

/** Where the festival's person stands: on the Lantern path where it leaves the square. */
// (beside the village pump, not on it: data/monuments.ts hfpump stands at 147.6, 191.4)
const POST: [number, number] = [150.5, 193.5], FACE: [number, number] = [153, 187];

interface Story {
  fest: FestivalId;
  quest: string;
  name: string;
  npc: { id: string; name: string; title: string; look: Partial<Appearance>; barks: string[] };
  boss: string;
  bossWhere: string;
  hat: string;
  token: string;
  /** Three things to do round the vale: where, the prompt, and what it says. */
  tasks: { at: [number, number]; label: string; text: string }[];
  taskObjective: string;
  bossObjective: string;
  lines: { intro: string[]; ask: string; task: string; boss: string; back: string[]; done: string };
  notes: { task: string; boss: string; back: string };
  /** The decision at the end (side quest bar, 2026-12-10): the person's question, then each answer: its reply (a line
   *  starting "* " is the narrator's), what they say afterwards, and the journal's last word. Flag festChoice:<fest>. */
  choice?: { ask: string[]; options: { key: string; text: string; reply: string[]; done: string; note: string }[] };
  /** For a fair kept somewhere other than Hollin Ford: the land, where the person stands, and the region. */
  land?: 'morrow';
  post?: [number, number];
  face?: [number, number];
  region?: string;
}

const STORIES: Story[] = [
  {
    fest: 'shrove', quest: 'festShrove', name: 'The Pancake Bell', boss: 'jackalent', bossWhere: 'the Wetlings green, from eleven', hat: 'hat_fool', token: 'pancake_token',
    npc: { id: 'fest_hannah', name: 'Hannah Brock', title: 'Rings the pancake bell', look: { skin: '#f0cfb0', hair: '#c8a060', hairStyle: 7, tunic: '#c8401e', trim: '#f2d75a', trousers: '#3a3428', boots: '#2a1e14', apron: true, lashes: true, freckles: true, age: 0.3 }, barks: ['Eleven o\'clock, the bell.', 'Has anyone seen my pans?'] },
    tasks: [
      { at: [112.5, 186.5], label: 'Ask for the pan back', text: 'A frying pan, black with years of Shrovetides. Tucked inside it is a slip in a careful hand: "H. Brock. Eggs, two dozen. Flour, a stone."' },
      { at: [190.5, 213.5], label: 'Ask for the pan back', text: 'The pan comes with last year\'s pancake still in it, and a second slip: "H. Brock. Eggs, a dozen. Butter." Butter is underlined twice.' },
      { at: [126.5, 200.5], label: 'Ask for the pan back', text: 'They hand it over with a third slip, and tell you Hannah makes the race\'s pancakes for the whole vale every year, on everybody else\'s eggs.' },
    ],
    taskObjective: 'Bring back Hannah\'s frying pans for the race', bossObjective: 'Bring down Jack-a-Lent on the Wetlings green (from eleven, realm time)',
    lines: {
      intro: ['Hannah Brock. I ring the pancake bell at eleven, and then everyone runs.', 'We race with a pan and a pancake, tossing it as we go. Drop it and you go back to the start.', 'I\'ve three pans lent out round the vale, and not one of them has come back.'],
      ask: 'Would you fetch them? Then you can race. Or watch. Watching\'s allowed.',
      task: 'Three pans. West road, the Wetlings track and the mill lane. If anybody gives you a message for me, you needn\'t bring it.',
      boss: 'You\'ve seen the slips. Every Shrovetide we stuff Jack-a-Lent with the year\'s debts and pelt him till they\'re forgiven. This year somebody stuffed him with mine, every one, and now he\'s off his pole on the Wetlings green.',
      back: ['Jack\'s back on his pole, and my slips were all over the green. You picked them up. Course you did.', 'Every year somebody wears the fool\'s cap for the day. This year it\'s you.'],
      done: 'Next year I\'m keeping the pans in a chest. With a lock.',
    },
    choice: {
      ask: ['Three years of eggs. I make the pancakes for the whole race, and I\'ve never asked a soul to pay for theirs. What do I do with these?'],
      options: [
        { key: 'burn', text: 'Burn them with Jack tonight. That\'s what he\'s for.', reply: ['That\'s what he\'s for. They\'ll grumble. Then they\'ll eat a pancake and forget what they were grumbling about.'], done: 'Jack went up at sunset with my slips in him. Nobody\'s asked for an egg back. Two people brought me more.', note: 'Hannah Brock\'s debt slips went up with Jack-a-Lent at sunset, as the custom says. Nobody has asked for their eggs back.' },
        { key: 'pay', text: 'Give them back. Debts are debts.', reply: ['Debts are debts. Right. I\'ll pay in pancakes, one a week, till next Lent. That\'s a lot of pancakes.'], done: 'Forty-one pancakes to go. There\'s a list on my door. People knock.', note: 'Hannah Brock is paying back her egg debts in pancakes, one a week, until next Lent.' },
        { key: 'read', text: 'Read them out at the start line, and ask who ate the pancakes.', reply: ['In front of everyone? Every one of them ate a pancake I made with their own eggs.', '* She starts to laugh, and can\'t stop.', 'Oh, that\'s wicked. I\'ll do it.'], done: 'I read every slip out at the start line, and after each one I asked who ate the pancakes. The race went off an hour late. Nobody\'s owed anything since.', note: 'Hannah Brock read her debt slips out at the start of the pancake race and asked who had eaten the pancakes. Nobody is owed anything since.' },
      ],
    },
    notes: { task: 'Hannah Brock rings the pancake bell for the Shrovetide race. Three of her frying pans are lent out round the vale.', boss: 'Each pan came back with a slip of what Hannah owes for eggs. Jack-a-Lent, stuffed with the year\'s debts and her slips among them, has got down off his pole on the Wetlings green.', back: 'Jack-a-Lent is back on his pole, and I have Hannah\'s debt slips. Hannah will want them.' },
  },
  {
    fest: 'lambing', quest: 'festLambing', name: 'Three Ewes', boss: 'reynard', bossWhere: 'the fold below Ashcroft, at dusk', hat: 'hat_garland', token: 'fair_ribbon',
    npc: { id: 'fest_ezra', name: 'Ezra Dunn', title: 'Shepherd', look: { skin: '#c8906a', hair: '#5a4a3a', hairStyle: 3, facial: 3, tunic: '#6a5a3a', trim: '#c8b890', trousers: '#4a4034', boots: '#2a1e14', hat: 'wide', hatColor: '#4a3a2a', cape: '#5a4a32', age: 0.6 }, barks: ['Three ewes.', 'Not a minute\'s sleep since March.'] },
    tasks: [
      { at: [130.5, 146.5], label: 'Look in on the ewe', text: 'She\'s in the lee of a bank with twins, both up and sucking. In the mud by the bank is a fox\'s print, and in the print, a crust of bread.' },
      { at: [151.5, 224.5], label: 'Look in on the ewe', text: 'One lamb, big, already trying to butt you. On the gorse above her, at a child\'s height, a blue hair ribbon has caught and torn.' },
      { at: [112.5, 241.5], label: 'Look in on the ewe', text: 'She\'s lambing as you get there, and you stay back. Up the bank behind her is a fox\'s earth, three cubs asleep in the mouth of it, and beside them a chipped bowl, licked clean.' },
    ],
    taskObjective: 'Find Ezra\'s three ewes on the hill', bossObjective: 'Drive off Red Reynard at the fold below Ashcroft (dusk, realm time)',
    lines: {
      intro: ['Ezra Dunn. Shepherd. Lambing, which means I\'ve slept four hours since the fair started.', 'Three of my ewes went up the hill to lamb on their own. They do that. They think they know best.', 'Usually they do. But there\'s a fox about this spring the size of a calf.'],
      ask: 'Go up and look in on them for me? Spill path, the Lantern path, and the west side of the farm.',
      task: 'Three ewes. Don\'t try to move them. Just tell me they\'re standing and the lambs are sucking.',
      boss: 'All three lambed? Good. Then the dog fox will come tonight, at dusk, to the fold below Ashcroft. Red Reynard. Not the vixen. She\'s never once come near my lambs, and I don\'t know why.',
      back: ['Six lambs, and every one of them still here in the morning. That\'s a good spring.', 'My daughter made this for whoever helped. She said to say it\'s not for me.'],
      done: 'If you\'re ever passing at lambing, I\'ll have tea on. I won\'t be awake to pour it.',
    },
    choice: {
      ask: ['You were up the hill. The vixen\'s earth will be up there somewhere. If I knew where, I\'d have the dogs on it tomorrow, and no fox on my hill for five years.'],
      options: [
        { key: 'told', text: 'It\'s up the bank above the third ewe. Three cubs.', reply: ['Above the third ewe. Right. Thank you.', '* As he goes for the dogs, his daughter Sukey stops in the doorway with a chipped bowl in her hands, and goes white.'], done: 'No fox on my hill for five years. Sukey hasn\'t spoken to me since. She will. Lambing\'s long.', note: 'I told Ezra Dunn where the vixen\'s earth was, and he put the dogs on it. His daughter Sukey had been feeding the vixen all spring.' },
        { key: 'sukey', text: 'Ask Sukey about the bread and the bowl.', reply: ['Sukey? What\'s Sukey got to do with it?', '* His daughter goes red to the ears, and tells him: a crust a day to the vixen since March, so she\'d have no need of lambs.', 'All spring. And not a lamb lost to her.', 'She\'ll want more than crusts now there\'s cubs. You\'ll take it out of your own supper, girl. I\'m not paying for a fox.'], done: 'Sukey feeds her fox out of her own supper. I\'ve noticed her supper\'s got bigger. I\'ve not said anything.', note: 'Sukey Dunn had been feeding the vixen all spring so she wouldn\'t need the lambs. Her father knows now, and lets her.' },
        { key: 'kept', text: 'I didn\'t see an earth.', reply: ['No? Well. She\'s never troubled me. Maybe she\'s not up there at all.', '* Behind him, his daughter lets out a breath she has plainly been holding since you came in.'], done: 'Not a lamb lost to the vixen all spring. I\'ll never understand foxes.', note: 'I didn\'t tell Ezra Dunn where the vixen\'s earth was. His daughter Sukey has been feeding her, and he still doesn\'t know.' },
      ],
    },
    notes: { task: 'Ezra Dunn\'s three ewes have gone up the hill to lamb on their own, and there\'s a big fox about.', boss: 'All three ewes have lambed. By them: a crust in a fox\'s print, a child\'s ribbon, and a bowl by a vixen\'s earth. Ezra says the dog fox, Red Reynard, will come for the lambs at the fold below Ashcroft at dusk.', back: 'Red Reynard has gone off. Ezra will want to hear.' },
  },
  {
    fest: 'midsummer', quest: 'festMidsummer', name: 'Fern Seed', boss: 'hob', bossWhere: 'the Hollow Oak, after ten at night', hat: 'hat_antlers', token: 'watch_ember',
    npc: { id: 'fest_kezia', name: 'Kezia Lusk', title: 'Herb-woman', look: { skin: '#d8a882', hair: '#2a2a2a', hairStyle: 9, tunic: '#4a5a2a', trim: '#e8a020', trousers: '#3a3428', boots: '#2a1e14', cape: '#3a4a2a', hat: 'kerchief', hatColor: '#6a7a3a', lashes: true, age: 0.65 }, barks: ['Midsummer night.', 'Fern seed doesn\'t wait.'] },
    tasks: [
      { at: [110.5, 128.5], label: 'Shake the fern', text: 'You hold the cloth under the frond and shake it. Something like brown dust falls, and a little of it glows.' },
      { at: [201.5, 160.5], label: 'Shake the fern', text: 'A good fern, chest high. At its root is a cracked saucer, furred with moss, K.L. scratched in the glaze. Nothing has been left in it for years.' },
      { at: [80.5, 186.5], label: 'Shake the fern', text: 'The last fern. As you fold the cloth, something in the hedge behind you says, quite clearly, "Half," and laughs, and goes.' },
    ],
    taskObjective: 'Shake fern seed from three ferns round the vale', bossObjective: 'Get the seed back from the Hob at the Hollow Oak (after ten at night, realm time)',
    lines: {
      intro: ['Kezia Lusk. I make up remedies, and on Midsummer night I collect what I can\'t buy.', 'Fern seed. It only falls tonight, and only into a cloth held under the frond. Don\'t ask me why. I didn\'t make the rules.', 'My knees won\'t take me round the vale this year. Not that I\'ve had any seed these three years anyway.'],
      ask: 'Will you go? Take a cloth. Spill path, the Pit road, and out along the west road.',
      task: 'Three ferns. Hold the cloth under them and shake. If anything laughs at you, keep going.',
      boss: 'It said "half"? The cheek. My gran left a saucer at the ferns every Midsummer with half of what she shook. I stopped three years ago. I\'m not feeding a hedge. He\'s had the lot off you, and he takes it to the Hollow Oak in Hagworm Wood, after ten. Get it back.',
      back: ['That\'s fern seed. All of it, by the weight of it. Three years I\'ve had none.', 'The watch dance round the last fire at dawn in these. You\'ve earned a dance.'],
      done: 'If the Hob asks after me, I\'m not in.',
    },
    choice: {
      ask: ['Gran would say I owe him half. Gran also kept a toad in a jar for luck. What do you think?'],
      options: [
        { key: 'half', text: 'Leave his half in the saucer. It worked for your gran.', reply: ['It did. Best garden in the vale, and never a slug in it. I always put that down to the toad.', '* She tips half the seed into a twist of paper, and sighs at it.'], done: 'I left his half in Gran\'s saucer on the way home. Next morning it was gone, and there was a toad in my garden. I\'m choosing not to think about it.', note: 'Kezia Lusk left the Hob his half of the fern seed in her grandmother\'s saucer, the way her grandmother did.' },
        { key: 'keep', text: 'It\'s yours. He stole it.', reply: ['He did, and in front of you. I\'m keeping it.'], done: 'Something keeps knotting my washing on the line. I keep unknotting it. We\'ll see which of us is more patient.', note: 'Kezia Lusk kept all the fern seed. Something has been knotting her washing on the line ever since.' },
      ],
    },
    notes: { task: 'Kezia Lusk wants fern seed, which falls only on Midsummer night, from three ferns round the vale.', boss: 'At one fern was the saucer Kezia\'s grandmother used to leave half her seed in, empty for years. At the last, something said "Half". The Hob has the seed, and takes it to the Hollow Oak after ten at night.', back: 'The fern seed is back. Kezia will want it.' },
  },
  {
    fest: 'sundown', quest: 'festSundown', name: 'The Twelfth Boat', boss: 'helmsman', bossWhere: 'the Strand, Viking City, at sundown', hat: 'hat_horned', token: 'regatta_pennant',
    land: 'morrow', post: [10200.5, 1302.5], face: [10210, 1302], region: 'vikings',
    npc: { id: 'fest_toke', name: 'Toke Askeland', title: 'Steward of the Regatta', look: { skin: '#d8a882', hair: '#c8b080', hairStyle: 3, facial: 3, tunic: '#f4f0e8', trim: '#ff5fa8', trousers: '#f4f0e8', boots: '#c8b090', hat: 'cap', hatColor: '#3fe0d0', build: 1.1, age: 0.55 }, barks: ['Eleven crews. Eleven.', 'Bets close at sundown.'] },
    tasks: [
      { at: [10196.5, 1316.5], label: 'Look at the turning mark', text: 'The torch on the mark is out and wet through. Footprints come up out of the sea to it and go back down, bare and very wide.' },
      { at: [10205.5, 1296.5], label: 'Look at the turning mark', text: 'Somebody has cut a notch in the post for each night of the Regatta. There are more notches than nights, and the old ones are green.' },
      { at: [10192.5, 1236.5], label: 'Look at the turning mark', text: 'Tied to the mark is a betting slip, soaked through and years old, on a boat called the Gull\'s Daughter. Somebody has written across it: LOST.' },
    ],
    taskObjective: 'Look at the Regatta\'s turning marks', bossObjective: 'Bring down the Drowned Helmsman on the Strand (sundown, realm time)',
    lines: {
      intro: ['Toke Askeland. Steward of the Regatta, which means I hold the money and everybody hates me for three weeks.', 'Every night eleven crews row out, round the Holm and back. Every night I count twelve boats coming home.', 'The twelfth has no name on her and no lights. She never wins. She just won\'t stop.'],
      ask: 'The turning marks are on the beach, two here on the Strand and one by the Prow. Somebody has been at them. Will you look?',
      task: 'Three marks. Two along the Strand and one on the Prow beach. Tell me what\'s been at them, and don\'t tell the bookmakers.',
      boss: 'The Gull\'s Daughter. She went down in the first Regatta, a hundred years ago, with her helmsman still at the oar. Nobody ever told him he lost. He comes up on the Strand at sundown. Tell him.',
      back: ['The twelfth boat went down off the Holm last night with every light on the Strand on her. Nobody cheered. It didn\'t seem right to.', 'The crews give the winner a helm with horns, because the visitors expect horns. He finished the course in the end. You take it.'],
      done: 'Eleven boats tonight. I counted twice.',
    },
    choice: {
      ask: ['The betting slip you found on the mark. Gull\'s Daughter, to finish. Somebody wrote LOST across it a hundred years ago. She finished last night. A mark at forty to one, the old book says.'],
      options: [
        { key: 'pay', text: 'Pay it. Pin the slip up with the winners.', reply: ['Forty marks out of my own purse, to a slip nobody holds. The bookmakers will say I\'ve gone soft. Up it goes.'], done: 'The Gull\'s Daughter\'s slip is on the winners\' board with forty marks nailed under it. Nobody\'s touched the money. Nobody will.', note: 'Toke Askeland pinned the Gull\'s Daughter\'s betting slip on the winners\' board, with forty marks nailed under it.' },
        { key: 'sea', text: 'Give it to the sea, off the turning mark.', reply: ['To the sea. That\'s where he is. I\'ll row it out myself at sundown.'], done: 'I rowed the slip out to the Holm mark at sundown and let it go. Eleven boats tonight. I counted twice.', note: 'Toke Askeland rowed the Gull\'s Daughter\'s betting slip out to the turning mark at sundown and gave it to the sea.' },
      ],
    },

    notes: { task: 'Toke Askeland, steward of the Sundown Regatta, counts twelve boats home every night and only eleven crews went out. Somebody has been at the turning marks.', boss: 'The twelfth boat is the Gull\'s Daughter, lost in the first Regatta. Her helmsman comes up onto the Strand at sundown to race again.', back: 'The Drowned Helmsman is down. Toke Askeland will want to hear.' },
  },
  {
    fest: 'harvest', quest: 'festHarvest', name: 'The Last Sheaf', boss: 'cornwolf', bossWhere: 'the fields by Cotter\'s End, in the afternoon', hat: 'hat_sheaf', token: 'corn_dolly',
    npc: { id: 'fest_nathaniel', name: 'Nathaniel Crouch', title: 'Farmer', look: { skin: '#c88a62', hair: '#8a6a4a', hairStyle: 2, facial: 5, tunic: '#7a5a3a', trim: '#d8a040', trousers: '#4a3a2c', boots: '#2a1e14', hat: 'straw', build: 1.12, age: 0.55 }, barks: ['The last sheaf.', 'Mind the stubble.'] },
    tasks: [
      { at: [151.5, 212.5], label: 'Cut the last sheaf', text: 'You cut it and stand it up. Everyone stops work to watch, and old Mrs Crouch at the field gate puts her hand over her mouth.' },
      { at: [136.5, 241.5], label: 'Plait the corn dolly', text: 'Mrs Crouch shows you the plait twice and then does it for you. "Ben plaited the last one a Crouch cut," she says. "Six years ago. Then he went for a soldier."' },
      { at: [184.5, 226.5], label: 'Hang the dolly over the barn door', text: 'There are two nails over the door. Last year\'s dolly comes down for the fire. On the other nail hangs a dolly gone grey, a strip of blue cloth plaited through it, that nobody has burned in six years.' },
    ],
    taskObjective: 'Cut the last sheaf, plait it and hang it', bossObjective: 'Bring down the Corn Wolf in the fields by Cotter\'s End (afternoon, realm time)',
    lines: {
      intro: ['Nathaniel Crouch. My field\'s the last one in. One sheaf left standing, and nobody will cut it.', 'They say the corn wolf runs ahead of the reapers and hides in the last sheaf. Whoever cuts it lets him out.', 'I don\'t believe it. I\'ve just not cut it since my brother did.'],
      ask: 'Cut it for me? Then it gets plaited into a dolly and hung over the barn. I\'ll owe you a supper.',
      task: 'The sheaf\'s at the top of the Lantern path. Then the dolly, then the barn by the Wetlings track.',
      boss: 'Something ran out of the stubble when you cut it. East, toward Cotter\'s End. Ben said he saw it too, the year he cut it, and nobody believed him. It\'ll be in the fields there of an afternoon.',
      back: ['They\'re calling you the one who killed the corn wolf. I\'d keep quiet about that at the supper.', 'The harvest crown goes to whoever brings the last sheaf in. Strictly that\'s me. Take it.'],
      done: 'Next year I\'m cutting the last sheaf first.',
    },
    choice: {
      ask: ['Mother says Ben\'s dolly should go on the fire tonight with last year\'s. Six years. Then she says it shouldn\'t. She said to ask you, because you cut the sheaf. I think she wants somebody else to say it.'],
      options: [
        { key: 'burn', text: 'Burn it. Hang the new one on his nail.', reply: ['On his nail. Right.', '* At the supper Mrs Crouch puts Ben\'s dolly on the fire herself, and watches it all the way down, and then asks for more beer.'], done: 'New dolly on Ben\'s nail. Mother looks at it every morning and then goes and feeds the hens. That\'s new. She used to just look.', note: 'Ben Crouch\'s old corn dolly went on the harvest fire, and the new one hangs on his nail. His mother put it on the fire herself.' },
        { key: 'keep', text: 'Leave it where it is. He might come home.', reply: ['He might. That\'s what she says every year.', '* He doesn\'t say what he says every year.'], done: 'Two dollies over the barn door again. The grey one\'s getting thin. Next year I\'m cutting the last sheaf first.', note: 'Ben Crouch\'s corn dolly still hangs over the barn door beside the new one. His mother says he might come home.' },
      ],
    },
    notes: { task: 'Nathaniel Crouch wants the last sheaf of his harvest cut, plaited and hung. Nobody has cut it since his brother Ben did, six years ago.', boss: 'Something came out of the last sheaf and ran east to the fields by Cotter\'s End. Ben Crouch, who cut the last sheaf six years ago and then left, said he saw it too.', back: 'The Corn Wolf is dead. Nathaniel owes me a supper.' },
  },
  {
    fest: 'lantern', quest: 'festLantern', name: 'The Lantern Man', boss: 'lanternman', bossWhere: 'the Lantern, after eight at night', hat: 'hat_turnip', token: 'wake_candle',
    npc: { id: 'fest_absalom', name: 'Absalom Pinnock', title: 'The Wake bellman', look: { skin: '#e2b894', hair: '#dedad2', hairStyle: 0, facial: 6, tunic: '#2a2430', trim: '#e8701a', trousers: '#22201c', boots: '#141210', cape: '#1e1a22', hat: 'wide', hatColor: '#1a1418', age: 0.9, build: 0.92, height: 1.05 }, barks: ['Light one for them.', 'He walks on the Wake nights.'] },
    tasks: [
      { at: [171.5, 185.5], label: 'Light a candle on the bridge', text: 'You light it and stand it on the parapet. Down on the water its reflection doesn\'t move with the current, and there are two of them, not one.' },
      { at: [147.5, 200.5], label: 'Light a candle on the Lantern path', text: 'The wind drops while you light it. In the ditch beside the path is a woman\'s shoe, old-fashioned, the leather gone black with water.' },
      { at: [96.5, 246.5], label: 'Light a candle at the foot of the ridge', text: 'Up on the ridge the old Lantern lights, and down the wind comes a voice calling one name, over and over: "Absalom."' },
    ],
    taskObjective: 'Light the candle path to the Lantern', bossObjective: 'Face the Lantern Man at the Lantern (after eight at night, realm time)',
    lines: {
      intro: ['Absalom Pinnock. I ring the bell for the Wake, so the dead know which way is home.', 'On the fens they have a thing they call the Lantern Man. A light that walks, and calls, and leads you off the path into the water.', 'This year he\'s come up the Wend. Two people in Ashcroft have followed a light and come back soaked to the neck.'],
      ask: 'He doesn\'t like a straight path of candles. Light one for me on the bridge, one on the Lantern path, and one at the foot of the ridge.',
      task: 'The bridge, the Lantern path, the foot of the ridge. Don\'t look at any light that isn\'t yours.',
      boss: 'It called my name? Then it\'s learned it. Forty years ago my Ellin followed a light off the fen path on the Wake night, and they found her shoe in the ditch. I took up the bell the year after. He\'s in the old signal tower. Go up after eight and put him out.',
      back: ['The bell rang true tonight. First time this Wake. That\'s how I know.', 'Here. Carve one, light it, wear it home. He won\'t come near a light that\'s already lit.'],
      done: 'Say a name when you eat your soul cake. Any name. Someone\'s listening for it.',
    },
    choice: {
      ask: ['Forty Wakes I\'ve rung it. My arm isn\'t what it was. Tobin Wether has asked to ring it, and every year I tell him next year. Do I give it him?'],
      options: [
        { key: 'give', text: 'Give Tobin the bell, and walk the candle path beside him.', reply: ['Beside him. Aye. He\'ll ring it too fast. I did, my first year.'], done: 'Tobin rings it too fast. I walk beside him and say her name at every candle. Say a name when you eat your soul cake. Someone\'s listening for it.', note: 'Absalom Pinnock has given the Wake bell to Tobin Wether, and walks the candle path beside him saying his wife\'s name.' },
        { key: 'keep', text: 'Ring it one more year. She knows your ringing.', reply: ['She does. One more year. I\'ll say that next year as well.'], done: 'One more year, I said. Say a name when you eat your soul cake. Any name. Someone\'s listening for it.', note: 'Absalom Pinnock is ringing the Wake bell one more year, for his wife Ellin, who followed a light off the fen path forty years ago.' },
      ],
    },
    notes: { task: 'Absalom Pinnock rings the Wake bell. The Lantern Man, a fen light that leads people into the water, has come up the Wend. A straight path of candles keeps him off it.', boss: 'Two reflections on the bridge, an old woman\'s shoe in the ditch by the Lantern path, and from the Lantern a voice calling "Absalom". The Lantern Man has made his home in the signal tower, and walks after eight at night.', back: 'The Lantern Man is out. Absalom will want to know.' },
  },
  {
    fest: 'goose', quest: 'festGoose', name: 'Jack\'s Wives', boss: 'gander', bossWhere: 'the Waystation green, in the morning', hat: 'hat_feathered', token: 'goose_quill',
    npc: { id: 'fest_martha', name: 'Martha Gooding', title: 'Goose-girl', look: { skin: '#f0cfb0', hair: '#7a3a1e', hairStyle: 5, tunic: '#e8e0c8', trim: '#a0522d', trousers: '#4a3a2c', boots: '#2a1e14', apron: true, hat: 'kerchief', hatColor: '#a0522d', lashes: true, freckles: true, age: 0.2 }, barks: ['Three geese.', 'He\'s worse than they are.'] },
    tasks: [
      { at: [262.5, 194.5], label: 'Catch the goose', text: 'She\'s in the ditch by the east road, eating corn somebody has scattered in a neat line. She comes quietly, for a goose.' },
      { at: [210.5, 146.5], label: 'Catch the goose', text: 'Halfway up the Pit road, hissing at the miners. Round her leg is a strip of rust-coloured cloth tied in a bow, the colour of Martha\'s kerchief.' },
      { at: [40.5, 190.5], label: 'Catch the goose', text: 'Out on the west road, following a trail of corn that stops at a gate a mile from the pen. Somebody wanted her a long way off.' },
    ],
    taskObjective: 'Catch Old Hissing Jack\'s three wives', bossObjective: 'Catch Old Hissing Jack at the Waystation green (morning, realm time)',
    lines: {
      intro: ['Martha Gooding. I walk my father\'s geese to the Goose Fair every year. Sixty of them. Sixty-four, last count.', 'Three got loose in the vale. Not any three. Old Hissing Jack\'s wives.', 'He\'s our gander. He\'s won the fair four years. When his wives go, so does he, and he bites.'],
      ask: 'Would you round them up? East road, the Pit road, and out on the west road.',
      task: 'Three geese. Pick them up from behind. If one goes for you, give it your hat to bite. They like hats.',
      boss: 'You got them? Then Jack\'s gone after them the wrong way, to the Waystation green. He\'s there of a morning, frightening the coaches. Bring him back. Not before noon, if you can help it. No reason.',
      back: ['He\'s back in the pen and sulking. You saw the bows, didn\'t you. And the corn.', 'A goose fair hat, with one of his quills. He dropped a few while you were at it.'],
      done: 'Sixty-four geese. Sixty-five, if you count Jack twice. Everyone does.',
    },
    choice: {
      ask: ['Father\'s selling him at noon to a man from Ansbury, for the pot. Four fairs he\'s won us. I thought if his wives went off, he\'d go after them and miss the sale. He did, and you brought him back.'],
      options: [
        { key: 'sold', text: 'He\'s your father\'s goose. Let the sale go ahead.', reply: ['I know. I know he is.', '* She doesn\'t cry. She takes a quill from the pen, tucks it into her kerchief, and doesn\'t cry.'], done: 'Sixty-three geese. I count them twice so I don\'t notice which one\'s missing.', note: 'Old Hissing Jack went to the Ansbury man at noon. Martha Gooding kept one of his quills.' },
        { key: 'hid', text: 'Keep him in the far pen till the Ansbury man\'s gone.', reply: ['The far pen. He\'ll hiss the whole time. He hisses the whole time anyway.'], done: 'The Ansbury man went home without a gander. Father thinks Jack hid himself. He\'s not wrong, exactly.', note: 'Martha Gooding hid Old Hissing Jack in the far pen until the Ansbury man had gone. Her father thinks the gander hid himself.' },
        { key: 'told', text: 'Tell your father what he\'s worth to you.', reply: ['Tell him? He\'ll say a goose is a goose.', '* She goes anyway. Her father listens, and looks at Jack, and Jack bites him.', 'He says Jack can stay one more fair. He says it\'s because of the bite.'], done: 'Jack stays till he stops winning. Father says that\'s business. Father has bought him a new water trough.', note: 'Martha Gooding told her father what Old Hissing Jack is worth to her. Jack stays until he stops winning.' },
      ],
    },
    notes: { task: 'Martha Gooding walks her father\'s geese to the Goose Fair. Old Hissing Jack\'s three wives have got loose round the vale.', boss: 'The three geese are caught. Somebody laid corn in lines to lead them off, and tied a bow on one leg in Martha\'s colour. Old Hissing Jack went looking for them and is at the Waystation green in the mornings.', back: 'Old Hissing Jack is back in his pen. Martha will want to hear.' },
  },
  {
    fest: 'frostfair', quest: 'festFrost', name: 'Thin Ice', boss: 'oldrime', bossWhere: 'the shore of Peg\'s Water, in the evening', hat: 'hat_bobble', token: 'frost_penny',
    npc: { id: 'fest_prudence', name: 'Prudence Holt', title: 'Fair-warden of the ice', look: { skin: '#e2b894', hair: '#4a2a18', hairStyle: 1, tunic: '#b0202a', trim: '#cfe8f4', trousers: '#2a2a30', boots: '#1e1a16', cape: '#2f5a3a', hat: 'beret', hatColor: '#2f5a3a', lashes: true, build: 1.02, age: 0.45 }, barks: ['Mind the ice.', 'Three places. Every year.'] },
    tasks: [
      { at: [163.5, 184.5], label: 'Test the ice', text: 'You tap with the pole. It rings, deep, the way good ice should. Frozen into it by the bank is a child\'s red mitten.' },
      { at: [190.6, 214.5], label: 'Test the ice', text: 'It holds, but it groans, and frost feathers across it as you watch. Under the feathers, scratched into the ice in big uneven letters: RIME RIME COME AND STAY.' },
      { at: [104.5, 117.5], label: 'Test the ice', text: 'By the Spill the ice is thick as a step and still thickening. On the bank somebody has left a bowl of milk, and two sets of small boots lead away from it.' },
    ],
    taskObjective: 'Test the ice in three places on the Wend', bossObjective: 'Stop Old Rime on the shore of Peg\'s Water (evening, realm time)',
    lines: {
      intro: ['Prudence Holt. I\'m fair-warden on the ice, which means if anybody goes through it, it\'s my fault.', 'Every year I test it in three places before the fair goes out on it. Last year it never froze at all, and there was no fair. My two cried for a week.', 'This year it froze in a night, in December, before the cold came. I don\'t like that.'],
      ask: 'Will you test it for me? By the bridge, at the plank bridge on the Wetlings track, and up by the Spill.',
      task: 'Tap with the pole. If it rings, it\'s good. If it groans, come back. If it sings, run.',
      boss: 'A rhyme scratched in it? Say it. Oh. That\'s my gran\'s rhyme. I sang it to my two at bedtime. That\'s Old Rime, out of Peg\'s Water, and they\'ve called him. See him off on the shore, evenings, before they call anything else.',
      back: ['The ice is ice again. It\'ll go soft in January like it\'s meant to.', 'The woman on the ice sells these faster than she can knit. I got the last one.'],
      done: 'If you go through, shout. Somebody always hears, at the Frostfair.',
    },
    choice: {
      ask: ['They called him, my two. For the fair. Old Rime doesn\'t care who\'s standing on the ice when he wants it back. What do I tell them?'],
      options: [
        { key: 'truth', text: 'The truth: what he is, and what he could have done.', reply: ['The truth. They\'ll not sleep. Good. Neither will I.'], done: 'They\'ve not sung that rhyme since. They\'ve not stopped asking about him, either. If you go through, shout. Somebody always hears.', note: 'Prudence Holt told her children what Old Rime is, and what calling him could have cost. They haven\'t sung the rhyme since.' },
        { key: 'thanks', text: 'Thank them for the fair, and put the rhyme somewhere high.', reply: ['Thank them. Aye. They did get us a fair. Gran\'s rhyme book goes on top of the dresser.'], done: 'Best Frostfair in ten years, the vale says, and my two take the credit. Gran\'s book is on top of the dresser. They\'ve started on the chairs.', note: 'Prudence Holt thanked her children for the Frostfair and put her grandmother\'s rhyme book somewhere high. They have started on the chairs.' },
      ],
    },
    notes: { task: 'Prudence Holt is fair-warden on the ice. It froze in a night this year, before the cold came, and she wants it tested in three places on the Wend.', boss: 'In the ice, a child\'s mitten and a rhyme calling Old Rime; on the bank, a bowl of milk and two sets of small boots. Prudence\'s children called him with their great-grandmother\'s rhyme. He walks the shore of Peg\'s Water in the evenings.', back: 'Old Rime is gone. Prudence will want to know.' },
  },
];

const on = (fest: FestivalId) => () => festivalAt()?.id === fest;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** For the journal when the fair has gone: when it comes round again. */
const gone = (fest: FestivalId) => { const f = FESTIVALS.find((x) => x.id === fest)!; return ` ${f.name} is over for this year. It comes round again in ${MONTHS[f.from[0] - 1]}.`; };
const taskFlag = (s: Story, i: number) => `fq:${s.fest}:${i}`;
const tasksDone = (g: GameApi, s: Story) => s.tasks.filter((_, i) => g.flag(taskFlag(s, i))).length;

const choiceFlag = (s: Story) => `festChoice:${s.fest}`;
const chosen = (g: GameApi, s: Story) => s.choice?.options.find((o) => o.key === g.flag(choiceFlag(s)));

function tree(s: Story): DialogueTree {
  const Q = s.quest;
  const intro = Object.fromEntries(s.lines.intro.map((text, i) => [`i${i}`, { text, next: i + 1 < s.lines.intro.length ? `i${i + 1}` : 'ask' }]));
  // The decision at the end: what the person asks, each answer's reply (a line starting "* " is the narrator's), then the reward.
  const c = s.choice;
  const ask: Record<string, DNode> = c ? Object.fromEntries(c.ask.map((text, i) => [`c${i}`, i + 1 < c.ask.length ? { text, next: `c${i + 1}` } : {
    text, options: c.options.map((o) => ({ text: o.text, next: `r_${o.key}_0`, effect: (g: GameApi) => g.setFlag(choiceFlag(s), o.key) })),
  }])) : {};
  const replies: Record<string, DNode> = c ? Object.fromEntries(c.options.flatMap((o) => o.reply.map((line, j): [string, DNode] => {
    const narrator = line.startsWith('* ');
    return [`r_${o.key}_${j}`, { ...(narrator ? { speaker: 'narrator' as const } : {}), text: narrator ? line.slice(2) : line, next: j + 1 < o.reply.length ? `r_${o.key}_${j + 1}` : 'b1' }];
  }))) : {};
  return {
    start: (g) => {
      const st = at(g, Q);
      if (!st) return 'i0';
      if (st === 'task') return 'task';
      if (st === 'boss') return 'boss';
      if (st === 'back') return 'b0';
      return 'done';
    },
    nodes: {
      ...intro,
      ...ask,
      ...replies,
      ask: { text: s.lines.ask, options: [{ text: 'I\'ll do it.', effect: (g) => g.setStage(Q, 'task'), next: 'task' }, { text: 'Not now.' }] },
      task: { text: s.lines.task },
      boss: { text: s.lines.boss },
      b0: { text: s.lines.back[0], next: c ? 'c0' : 'b1' },
      b1: { text: s.lines.back[1], effect: (g) => { g.give(s.hat); g.give(s.token, 10); g.addMarks(40); g.setFlag('story:' + s.fest, true); g.setStage(Q, 'done'); } },
      done: { text: (g) => chosen(g, s)?.done ?? s.lines.done },
    },
  };
}

function quest(s: Story): QuestDef {
  const Q = s.quest;
  return {
    id: Q, name: s.name, region: s.region ?? 'greenwake', depth: 'quest',
    notes: (g, st) => (st === 'task' ? s.notes.task : st === 'boss' ? s.notes.boss : st === 'done' && chosen(g, s) ? chosen(g, s)!.note : s.notes.back) + (st !== 'done' && !on(s.fest)() ? gone(s.fest) : ''),
    objectives: (g, st) => {
      if (st === 'task') return s.tasks.map((t, i) => ({ text: `${s.taskObjective} (${i + 1}/3)`, done: !!g.flag(taskFlag(s, i)), marker: `${Q}:${i}` }));
      if (st === 'boss') return [{ text: `${s.bossObjective} (${Math.min(1, killed(g, 'type:' + s.boss))}/1)` }];
      if (st === 'back') return [{ text: `Tell ${s.npc.name}`, marker: s.npc.id }];
      return [];
    },
    advance: (g, st) => (st === 'task' && tasksDone(g, s) >= 3 ? 'boss' : st === 'boss' && killed(g, 'type:' + s.boss) >= 1 ? 'back' : null),
    marks: (g, st): Marks => (on(s.fest)() && (!st || st === 'back') ? { [s.npc.id]: st ? '?' : '!' } : {}),
    walk: { kill: { boss: [[s.boss, 1]] }, cast: [s.npc.id], from: { flags: {} } },
  };
}

function things(s: Story): WorldThing[] {
  return s.tasks.map((t, i) => ({
    land: s.land, id: `${s.quest}:${i}`, x: t.at[0], z: t.at[1], label: t.label, radius: 2.4,
    when: (g: GameApi) => at(g, s.quest) === 'task' && !g.flag(taskFlag(s, i)),
    use: (g: GameApi) => { g.setFlag(taskFlag(s, i), true); g.toast(t.text); },
  }));
}

const npcs: NpcDef[] = STORIES.map((s) => ({
  land: s.land, id: s.npc.id, name: s.npc.name, title: s.npc.title, look: s.npc.look as Appearance, barks: s.npc.barks,
  schedule: [{ from: 0, to: 24, at: s.post ?? POST, face: s.face ?? FACE, anim: 'idle' }],
  when: on(s.fest),
}));

export const SEASON_CONTENT: RegionContent = {
  id: 'seasons',
  npcs,
  dialogue: Object.fromEntries(STORIES.map((s) => [s.npc.id, tree(s)])),
  quests: Object.fromEntries(STORIES.map((s) => [s.quest, quest(s)])),
  things: STORIES.flatMap(things),
  // the loose geese stand where they're caught, so you can see them (owner 2026-12-03: "no visible goose")
  pieces: STORIES.filter((s) => s.fest === 'goose').flatMap((s) => s.tasks.map((t, i): SetPiece => ({
    id: `${s.quest}:goose${i}`, kind: 'goose', x: t.at[0], z: t.at[1], ry: i * 2.1,
    when: (g: GameApi) => at(g, s.quest) === 'task' && !g.flag(taskFlag(s, i)),
  }))),
};

/** Which festival stories are done, for the feats (data/feats.ts). */
export const SEASON_STORY_FESTS: FestivalId[] = STORIES.map((s) => s.fest);
