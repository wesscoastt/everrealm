import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { QuestDef } from '../quests';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import { CALLIS_SPOTS } from '../../world/morrow';
import { MIRADOR_LANE, MIRADOR_LOOKOUT } from '../mirador';
import { COMPANIONS } from '../companions';

// THE TALL CITY, second half (docs/STORY_PLAN.md, Act VI):
//
//   XLIX  The Old Tower Falls (storyTowerFalls): the brake in the core slips, the counting floor's stair is
//         jammed with clerks, and you can only be in one place. With Wenna and Tam both beside you, one of
//         them you can't reach, unless both trust you completely and their own stories are done: then the
//         brass-bound last volume of Pryce's book goes into the brake drum as a wedge, and the book is lost.
//         Companions never die (owner 2026-12-05: "no perma companion death, only characters in the
//         storylines"): the one you don't reach is hurt (comp:<id>:hurt, out of the party till the Sixth Camp),
//         and the people in their half pay for it. Flag towerFall = 'wenna' (you went up the stair: the clerks
//         lived, Marta Vidal died at the brake beside Wenna, Wenna hurt) | 'tam' (you went to the brake: the
//         eleven clerks died on the landing, Tam hurt) | 'book' (the book was lost) | 'clerks' (eleven clerks
//         died; your companion was fine) | 'companion' (the clerks lived; Marta died at the brake beside your
//         companion, who was hurt) | 'marta' (Marta held it alone and died).
//   L     What the Charter Owes Callis (storySittingCallis): the Charter's first sitting abroad. Flags
//         rhosynFate = 'resign' | 'finish' (she stays to settle the debt with Callis, then goes); speaker =
//         'nessa' | 'sela' | 'rhosyn'.
//   LI    Delia Reads (storyDeliaReads): Delia Harrowgate comes over with a letter from the Corvo bank of
//         Ambry, calling her loan early. Hilda has already gone south.
//   LII   Sixth Camp (storyCamp6): the Mirador lookout over the city, the place at the fire that's empty.
//         Staged (OWED 4o: every act ends on something you see happen): as you come up to the lookout, Delia
//         has brought Pau Ferrer, the harbourmaster, up from the quay. He shows you the cloud that has sat over
//         Ambry for a week, and tells how Joan tried to buy a boat south at noon and nobody would sell. Then
//         he tells you who the bay flew its flags at half for (towerFall).

const FALL = 'storyTowerFalls', SIT = 'storySittingCallis', DELIA = 'storyDeliaReads', CAMP = 'storyCamp6';
const ACT = 'The Tall City';

const P = CALLIS_SPOTS.plaza;
const FIRE = { x: MIRADOR_LOOKOUT.x - 4.5, z: MIRADOR_LOOKOUT.z - 3.5 };

const alive = (g: GameApi, id: string) => !!g.flag(`comp:${id}:joined`) && !g.flag(`comp:${id}:gone`) && !g.flag(`comp:${id}:dead`);
const R = (g: GameApi, id: string) => Number(g.flag(`comp:${id}:rapport`) ?? 0);
/** The third way: both of them beside you, both trusting you completely, both their own stories told, and the book to wedge the brake with. */
const thirdWay = (g: GameApi) => alive(g, 'wenna') && alive(g, 'tam') && R(g, 'wenna') >= 60 && R(g, 'tam') >= 60
  && Number(g.flag('comp:wenna:part') ?? 0) >= 3 && Number(g.flag('comp:tam:part') ?? 0) >= 3 && g.has('pryce_book');

/** A companion hurt in the fall: off your side and out of the party till the Sixth Camp, where they come to the fire anyway. */
function hurt(g: GameApi, id: string): void {
  if (g.compActive() === id) g.compDismiss();
  g.setFlag(`comp:${id}:hurt`, 1);
  // (and the lament plays, for the ones who didn't come home: "For Those Who Didn't Come Home")
  g.storyTheme('lament', 240);
}
/** Whichever of the two came with you alone (the one-companion fall). */
const theOne = (g: GameApi) => (alive(g, 'wenna') ? 'wenna' : 'tam');

// ================================================================ XLIX. THE OLD TOWER FALLS

const fallNodes: Record<string, DNode> = {
  tf_f1: { speaker: 'narrator', text: 'Inside the Old Tower\'s core the chains of the counterweights run up into the dark, and the brake drum shrieks every time the wind leans on the tower. Above you, eleven storeys up, forty clerks are carrying ledgers down one narrow stair.', next: 'tf_f2' },
  tf_f2: { text: 'The brake\'s slipping. A tooth at a time. When it goes, the tower lifts off its keys and the top half walks. Somebody has to hold the lever down. And somebody has to get that stair moving.', next: 'tf_f3' },
  tf_f3: {
    text: (g) => {
      if (alive(g, 'wenna') && alive(g, 'tam')) return 'You\'ve two of them. Use them.';
      if (alive(g, 'wenna') || alive(g, 'tam')) return 'You\'ve one with you. One pair of hands on the lever, one on the stair. That leaves nobody to spare.';
      return 'You\'re alone? Then you take the stair. I\'ll hold the brake. It\'s my tower.';
    },
    options: [
      { text: 'Wenna, the brake. Tam, the stair. I\'ll go between.', cond: (g) => alive(g, 'wenna') && alive(g, 'tam'), effect: (g) => g.setFlag('towerOne', 'wenna'), next: 'tf_b1' },
      { text: (g) => (alive(g, 'wenna') ? 'Wenna, hold the brake. I\'ll take the stair.' : 'Tam, hold the brake. I\'ll take the stair.'), cond: (g) => alive(g, 'wenna') !== alive(g, 'tam'), effect: (g) => g.setFlag('towerOne', theOne(g)), next: 'tf_o1' },
      { text: 'Go, Marta. I\'ll get them down.', cond: (g) => !alive(g, 'wenna') && !alive(g, 'tam'), effect: (g) => g.setFlag('towerOne', 'marta'), next: 'tf_m1' },
    ],
  },
  // Both of them
  tf_b1: { speaker: 'narrator', text: 'Wenna throws her weight on the lever. Tam is up the stair three at a time. The drum stops shrieking and starts to groan. Somewhere above, the first clerks come down past you with their arms full.', next: 'tf_b2' },
  tf_b2: { film: 'oldTower', speaker: 'narrator', text: 'Then two things at once. The lever jumps in Wenna\'s hands and lifts her off her feet, and she hangs on to it. And up on the eighth landing the stair cracks across, with Tam and the last eleven clerks above it.', next: 'tf_b3' },
  tf_b3: {
    as: 'wenna', text: 'I\'ve got it. I\'ve got it. Go to them.',
    options: [
      { text: '(Run to the lever) Wenna, I\'m here. Hold on.', next: 'tf_b_wenna' },
      { text: '(Run up the stair) Tam! Throw me the clerk!', next: 'tf_b_tam' },
      { text: '(Wedge the brake drum with Pryce\'s book) Both of you, let go!', cond: thirdWay, next: 'tf_b_book' },
    ],
  },
  tf_b_wenna: { speaker: 'narrator', text: 'You put your weight beside hers, and the lever comes down, and holds. Above you, the eighth landing goes. You hear Tam shout something, the way he always does, as if it were a joke. Then the stair comes down through the core in a long roar of stone and timber, with the clerks on it.', effect: (g) => g.setFlag('towerFall', 'tam'), next: 'tf_b_wenna2' },
  tf_b_wenna2: { film: 'towerHome', speaker: 'narrator', text: 'The clerks came out one at a time, under sheets, all eleven. Tam came out last, with both legs broken and a card in his hand, the queen of cups. Nobody knows where he was keeping it.', effect: (g) => { hurt(g, 'tam'); g.setFlag('towerFall', 'tam'); g.setStage(FALL, 'done'); } },
  tf_b_tam: { speaker: 'narrator', text: 'You are on the eighth landing as it goes. Tam hands the clerks across the gap to you one at a time, the last of them on his back, and jumps after, and you all land on stone that holds. Below you the drum gives a shriek like a living thing, and the lever goes up with Wenna hanging on to it. Marta Vidal comes running into the core and throws herself on the lever beside her.', effect: (g) => g.setFlag('towerFall', 'wenna'), next: 'tf_b_tam2' },
  tf_b_tam2: { film: 'towerHome', speaker: 'narrator', text: 'Marta Vidal died under the lever\'s arm. Wenna was beside her when you got down, with her ribs stove in, still holding on. She wouldn\'t let go until you opened her hands for her.', effect: (g) => { hurt(g, 'wenna'); g.setFlag('martaDead', 1); g.setFlag('towerFall', 'wenna'); g.setStage(FALL, 'done'); } },
  tf_b_book: { speaker: 'narrator', text: 'Pryce\'s last volume has brass at its corners. You jam it edge-on into the brake drum between two teeth, and the drum bites it, and stops. Wenna falls off the lever. Tam comes down the last flight with the clerk on his back as the eighth landing goes behind him.', effect: (g) => g.setFlag('towerFall', 'book'), next: 'tf_b_book2' },
  tf_b_book2: { film: 'towerHome', speaker: 'narrator', text: 'In the morning they pull the book out of the drum in pieces. Every line Pryce ever signed for Harrowgate, chewed to pulp. Whatever you were going to hold over Hilda, you held a tower up with instead.', effect: (g) => { g.take('pryce_book'); g.setFlag('bookLost', 1); g.setFlag('towerFall', 'book'); g.compRapport('wenna', 10); g.compRapport('tam', 10); g.setStage(FALL, 'done'); } },
  // One of them
  tf_o1: { speaker: 'narrator', text: 'Your companion throws their weight on the lever, and you run for the stair. Halfway up, the stair cracks across the eighth landing with eleven clerks above it. Below you the drum shrieks, and the lever lifts the one holding it off their feet.', next: 'tf_o2' },
  tf_o2: {
    film: 'oldTower',
    text: 'Choose!',
    options: [
      { text: '(Run back down to the lever)', next: 'tf_o_comp' },
      { text: '(Get the eleven clerks across the crack)', next: 'tf_o_clerks' },
    ],
  },
  tf_o_comp: { speaker: 'narrator', text: 'You reach the lever together and bring it down. Above you the eighth landing goes with the eleven clerks on it, and their ledgers come down the core after them like snow.', effect: (g) => g.setFlag('towerFall', 'clerks'), next: 'tf_o_comp2' },
  tf_o_comp2: { film: 'towerHome', speaker: 'narrator', text: 'For a week afterwards people find the ledgers, on roofs, in gutters, in the harbour. Every one of them gets brought back. Nobody asks them to.', effect: (g) => g.setStage(FALL, 'done') },
  tf_o_clerks: { speaker: 'narrator', text: 'You get them across one at a time, the last of them on your back. Below you, Marta Vidal has seen who\'s holding the lever alone, and she\'s running to it.', effect: (g) => g.setFlag('towerFall', 'companion'), next: 'tf_o_clerks2' },
  tf_o_clerks2: { film: 'towerHome', speaker: 'narrator', text: 'Marta Vidal died under the lever\'s arm. The one who held it with her is alive, and badly hurt. All eleven clerks walked out of the door, and then sat down in the road.', effect: (g) => { hurt(g, theOne(g)); g.setFlag('martaDead', 1); g.setStage(FALL, 'done'); } },
  // Neither
  tf_m1: { film: 'oldTower', speaker: 'narrator', text: 'You get the clerks down, all forty, the last of them carrying Pascall\'s first ledger in both arms like a child.', effect: (g) => g.setFlag('towerFall', 'marta'), next: 'tf_m2' },
  tf_m2: { film: 'towerHome', speaker: 'narrator', text: 'When you went back into the core the brake was holding, and the Warden of the Towers was holding it. She didn\'t let go. They had to take the lever off its pin to bring her out.', effect: (g) => { g.setFlag('martaDead', 1); g.setStage(FALL, 'done'); } },
};

// ================================================================ L. WHAT THE CHARTER OWES CALLIS

const sitNodes: Record<string, DNode> = {
  s1: { speaker: 'narrator', text: 'The Charter sits on the steps of the Assembly Hall, the first time it has ever sat outside Ansbury. Half of Callis has come to watch. The Old Tower stands at the end of the plaza with its top storeys gone, like a broken tooth.', next: 's2' },
  s2: {
    text: (g) => (g.flag('rhosynSecret') === 'kept' ? 'I asked for six days, and I have used them. Before anything else on the agenda: I signed the Third Daughter\'s papers. Everything since comes from that line. I\'ll answer for it.' : 'You told them. Good. Now I\'ll tell them the rest: why, and what it bought, and what it cost. Then they can do what they like with me.'),
    next: 's3',
  },
  s3: { speaker: 'narrator', text: 'Benet Sala stands up for Callis and says the Assembly will take the debt down a storey at a time, the same as the towers: half of it written off, half paid in the black the Charter doesn\'t need, at the posted rate. Nobody cheers. Everybody signs.', next: 's4' },
  s4: {
    text: 'And the Speaker. The Charter needs one tomorrow morning. Tell them what you think, you\'ve earned it.',
    options: [
      { text: 'Rhosyn stays until the debt with Callis is settled. Then she goes.', next: 's_finish' },
      { text: 'Rhosyn goes today. Nessa Crane speaks for the Charter: she keeps the lanes open and the boats off the rocks.', next: 's_nessa' },
      { text: 'Rhosyn goes today. Sela Orme speaks for the Charter: she writes everyone\'s name in the same book.', next: 's_sela' },
    ],
  },
  s_finish: { text: 'Until it\'s settled. Then I\'ll go back to Ansbury and sit in the gallery like anyone else, and watch somebody else make it worse.', effect: (g) => { g.setFlag('rhosynFate', 'finish'); g.setFlag('speaker', 'rhosyn'); g.setStage(SIT, 'done'); } },
  s_nessa: { text: 'Nessa. She\'ll hate it. She\'ll be very good at it. I\'ll write her everything I know. It won\'t take long.', effect: (g) => { g.setFlag('rhosynFate', 'resign'); g.setFlag('speaker', 'nessa'); g.compRapport('wenna', 4); g.setStage(SIT, 'done'); } },
  s_sela: { text: 'Sela Orme, who hadn\'t left her hill in six years until you walked her down it. Yes. The Charter could do worse. It has.', effect: (g) => { g.setFlag('rhosynFate', 'resign'); g.setFlag('speaker', 'sela'); g.compRapport('ottilie', 4); g.setStage(SIT, 'done'); } },
};

// ================================================================ LI. DELIA READS

const delia: DialogueTree = {
  start: (g) => (at(g, DELIA) === 'delia' ? 'd1' : 'dAfter'),
  nodes: {
    d1: { text: 'Delia Harrowgate. You\'ll have heard of me as the one who signs things. I\'ve stopped. It\'s very restful.', next: 'd2' },
    d2: { text: 'This came on the packet. The Corvo bank of Ambry, calling in Harrowgate\'s loan. Early. With no reason given, which is how banks say there\'s a reason.', next: 'd3' },
    d3: { text: 'Hilda went south a fortnight ago, without a word to me or Joan. She took Pryce\'s copies of the company books. She means to buy the loan back, or buy whoever holds it.', next: 'd4' },
    d4: { text: 'Joan says she\'s going after her. Joan has never once gone after Hilda. Joan goes after numbers. So something down there is a number Joan can\'t leave alone.', next: 'd5' },
    d5: {
      text: (g) => (g.flag('bookLost') ? 'You held up a tower with Pryce\'s last book, I hear. Good. It was the best use anyone ever made of it. Will you come south?' : 'You still have Pryce\'s last book. Bring it. Down there it might be worth something to somebody. Will you come south?'),
      options: [{ text: 'I\'ll come.', next: 'd6' }],
    },
    d6: { text: 'Then the next packet that goes south, we\'re on it. It isn\'t for some months yet. Nobody\'s sailing south this season, the captains say. Something about the weather over Ambry.', effect: (g) => { g.setFlag('southBound', 1); g.setStage(DELIA, 'done'); } },
    dAfter: { text: 'The next packet south. Some months. The captains won\'t say more than "the weather". They look at the sky when they say it.' },
  },
};

// ================================================================ LII. SIXTH CAMP

const campOtt: DialogueTree = {
  start: (g) => (g.flag('camp6O') ? 'co_again' : 'co1'),
  nodes: {
    co1: {
      text: (g) => {
        const f = g.flag('towerFall');
        if (f === 'wenna' || f === 'companion') return 'Marta Vidal went to that lever because she saw who was on it. I measured her tower for a week, and I never once measured her.';
        if (f === 'tam') return 'Eleven clerks. I keep counting them. And Tam, who says he\'s fine, and makes me count his toes.';
        if (f === 'marta') return 'The Warden. She knew every finger of that tower. I measured it for a week and thought I understood it.';
        if (f === 'clerks') return 'Eleven. Eleven clerks and their ledgers. I keep counting them. It doesn\'t change.';
        return 'Everyone came down. I didn\'t think everyone would come down.';
      },
      next: 'co2',
    },
    co2: { text: 'Joan\'s going south after Hilda. Delia says the weather over Ambry has stopped the boats. I want to measure it. Is that wrong, wanting to measure the thing that\'s frightening everyone?', options: [{ text: 'No. That\'s why you\'re you.', next: 'co_you' }, { text: 'Measure it from here first.', next: 'co_here' }] },
    co_you: { text: 'That\'s why I\'m me. All right. I\'ll pack the level.', effect: (g) => { g.compRapport('ottilie', 4); g.setFlag('camp6O', 1); } },
    co_here: { text: 'From here. Yes. Carefully. The way Ilse would. I\'ll start tonight.', effect: (g) => { g.compRapport('ottilie', 2); g.setFlag('camp6O', 1); } },
    co_again: { text: 'Sleep. I\'ll keep an eye on the south.' },
  },
};
const campWenna: DialogueTree = {
  start: (g) => (g.flag('camp6W') ? 'cw_again' : 'cw1'),
  nodes: {
    cw1: { text: (g) => (g.flag('towerFall') === 'wenna' || (g.flag('towerFall') === 'companion' && !!g.flag('comp:wenna:hurt')) ? 'Don\'t look at the ribs. Look at the city. Every clerk off that floor is down there tonight, and Marta isn\'t. She came to my lever. I never asked her to.' : g.flag('towerFall') === 'tam' ? 'The queen of cups. He had it in his hand when they dug him out. I keep wondering what the trick was. There was always a trick. Eleven of them weren\'t so lucky.' : g.flag('towerFall') === 'book' ? 'You jammed a book in a brake. Of all the things. Pryce would laugh himself sick.' : 'From up here the Old Tower looks like nothing. A broken tooth. We nearly lost everything in it.'), next: 'cw2' },
    cw2: { text: 'Ursel would have liked Callis, I think. All these people keeping their gates.', effect: (g) => { g.compRapport('wenna', 2); g.setFlag('camp6W', 1); } },
    cw_again: { text: 'First watch. It\'s quiet up here. I don\'t trust it.' },
  },
};
const campTam: DialogueTree = {
  start: (g) => (g.flag('camp6T') ? 'ct_again' : 'ct1'),
  nodes: {
    ct1: { text: (g) => (g.flag('towerFall') === 'tam' || (g.flag('towerFall') === 'companion' && !!g.flag('comp:tam:hurt')) ? 'Both legs. The surgeon says I\'ll walk before any boat sails south. I bet her I wouldn\'t. I\'m hoping to lose. I had the last clerk by the hand, you know. On the landing. I had him.' : g.flag('towerFall') === 'wenna' ? 'She told me to go. On the stair. "Go to them," she said. And you did. And I\'m here, and so are the clerks, and Marta isn\'t.' : g.flag('towerFall') === 'book' ? 'Pryce\'s book, in the brake. I\'ve played for high stakes. I\'ve never seen anyone fold a hand like that.' : 'I came down eleven storeys with a clerk on my back. He was sick on me twice. Best day of my life. Again.'), next: 'ct2' },
    ct2: { text: 'Ambry, next. Where all the money goes. I\'ve always wanted to see where all the money goes.', effect: (g) => { g.compRapport('tam', 2); g.setFlag('camp6T', 1); } },
    ct_again: { text: 'Sleep. I\'m counting the lights in the harbour. Two hundred and six.' },
  },
};

// ================================================================ The chapters

const QUESTS: Record<string, QuestDef> = {
  [FALL]: {
    id: FALL, name: 'The Old Tower Falls', story: { chapter: 49, title: 'The Old Tower Falls', act: ACT }, next: [SIT, 'sitting'],
    notes: (g, s) => {
      if (s === 'storm') return 'A storm is coming in off the bay. Marta Vidal is at the foot of the Old Tower.';
      if (s === 'core') return 'The storm is on Callis, and the Old Tower\'s gauge jumped a finger in an hour. Marta Vidal is in the core, at the brake, and needs one pair of hands there and one on the counting floor\'s stair.';
      const f = g.flag('towerFall');
      if (f === 'wenna') return 'I went up the stair, and every clerk came down. Marta Vidal held the brake with Wenna and died under it. Wenna lived, with her ribs broken: she\'ll be at the camp, but not at my side till then.';
      if (f === 'tam') return 'I went to the brake, and the eighth landing came down through the core with eleven clerks on it, and Tam. Tam lived, with both legs broken: he\'ll be at the camp, but not at my side till then.';
      if (f === 'book') return 'Pryce\'s last book went into the brake drum as a wedge. Everyone came down. The book is gone.';
      if (f === 'clerks') return 'The eighth landing came down with eleven clerks on it.';
      if (f === 'companion') return 'I got the clerks across. Marta Vidal went to the lever beside the one holding it, and died under it. My companion lived, badly hurt, and won\'t be at my side till the camp.';
      return 'Marta Vidal held the brake on her own tower, and didn\'t let go.';
    },
    objectives: (_g, s) => (s === 'storm' ? [{ text: 'Meet Marta Vidal at the Old Tower in the storm', marker: 'marta_vidal' }] : s === 'core' ? [{ text: 'Go into the Old Tower\'s core with Marta', marker: 'marta_vidal' }] : []),
    marks: (_g, s): Marks => (s === 'storm' || s === 'core' ? { marta_vidal: '?' } : {}),
    walk: { from: { quests: { storyPryceTruth: 'done', [FALL]: 'storm' }, flags: { 'comp:wenna:joined': 1, 'comp:tam:joined': 1 } } },
  },
  [SIT]: {
    id: SIT, name: 'What the Charter Owes Callis', story: { chapter: 50, title: 'What the Charter Owes Callis', act: ACT }, next: [DELIA, 'delia'],
    notes: (g, s) => (s === 'sitting' ? 'The Charter sits on the steps of the Assembly Hall in Callis, the first time it has ever sat abroad.' : `The Assembly takes the Charter's debt down a storey at a time: half written off, half paid in black at the posted rate. ${g.flag('speaker') === 'nessa' ? 'Nessa Crane is Speaker.' : g.flag('speaker') === 'sela' ? 'Sela Orme is Speaker.' : 'Rhosyn stays until it\'s settled, then goes.'}`),
    objectives: (_g, s) => (s === 'sitting' ? [{ text: 'Speak at the sitting on the Assembly Hall\'s steps', marker: 'rhosyn_callis' }] : []),
    marks: (_g, s): Marks => (s === 'sitting' ? { rhosyn_callis: '?' } : {}),
    walk: { from: { quests: { [FALL]: 'done', [SIT]: 'sitting' }, flags: { rhosynSecret: 'kept' } } },
  },
  [DELIA]: {
    id: DELIA, name: 'Delia Reads', story: { chapter: 51, title: 'Delia Reads', act: ACT }, next: [CAMP, 'lookout'],
    notes: (_g, s) => (s === 'delia' ? 'Delia Harrowgate has come over on the packet, with a letter.' : 'The Corvo bank of Ambry has called in Harrowgate\'s loan early. Hilda went south a fortnight ago; Joan is going after her. No packet sails south this season: "the weather" over Ambry.'),
    objectives: (_g, s) => (s === 'delia' ? [{ text: 'Talk to Delia Harrowgate in the plaza', marker: 'delia_callis' }] : []),
    marks: (_g, s): Marks => (s === 'delia' ? { delia_callis: '?' } : {}),
    walk: { from: { quests: { [SIT]: 'done', [DELIA]: 'delia' } } },
  },
  [CAMP]: {
    id: CAMP, name: 'Sixth Camp', story: { chapter: 52, title: 'Sixth Camp', act: ACT }, next: ['storyStair', 'letter'],
    notes: (_g, s) => (s === 'lookout' ? 'A fire at the Mirador\'s lookout, over the whole city, the night after the sitting.' : s === 'camp' ? 'The Mirador lookout, at night, the broken Old Tower below.' : 'The next packet south is months away. Something is wrong with the weather over Ambry.'),
    objectives: (g, s) => {
      if (s === 'lookout') return [{ text: 'Go up to the Mirador\'s lookout', marker: 'camp6Fire' }];
      if (s !== 'camp') return [];
      const o: { text: string; marker?: string; done?: boolean }[] = [];
      if (alive(g, 'ottilie')) o.push({ text: 'Sit with Ottilie', done: !!g.flag('camp6O'), marker: 'camp6_ottilie' });
      if (alive(g, 'wenna')) o.push({ text: 'Sit with Wenna', done: !!g.flag('camp6W'), marker: 'camp6_wenna' });
      if (alive(g, 'tam')) o.push({ text: 'Sit with Tam', done: !!g.flag('camp6T'), marker: 'camp6_tam' });
      o.push({ text: 'Sleep at the lookout', marker: 'camp6Fire' });
      return o;
    },
    marks: (g, s): Marks => (s === 'camp' ? {
      ...(alive(g, 'ottilie') && !g.flag('camp6O') ? { camp6_ottilie: '?' as const } : {}),
      ...(alive(g, 'wenna') && !g.flag('camp6W') ? { camp6_wenna: '?' as const } : {}),
      ...(alive(g, 'tam') && !g.flag('camp6T') ? { camp6_tam: '?' as const } : {}),
    } : {}),
    advance: (g, s) => {
      if (s !== 'lookout' || !g.compNear(FIRE.x, FIRE.z, 12)) return null;
      if (g.compActive()) g.compDismiss();
      return 'camp';
    },
    walk: { from: { quests: { [DELIA]: 'done', [CAMP]: 'lookout' }, flags: { 'comp:ottilie:joined': 1, towerFall: 'book' } }, auto: { lookout: 'camp' } },
  },
};

const look = (id: 'wenna' | 'ottilie' | 'tam') => COMPANIONS[id].look;
const inCamp = (g: GameApi) => at(g, CAMP) === 'camp';
export const DELIA_LOOK = { skin: '#e0b898', hair: '#6a3a2a', hairStyle: 2, eyes: '#5a4a3a', tunic: '#3a2a3a', trim: '#c8a868', shirt: '#f0e8d8', trousers: '#2a2228', boots: '#1e1a18', cape: '#4a2a3a', frame: 'f' as const, lashes: true, build: 0.95, age: 0.45 };
// (Pau Ferrer's own look, content/callis.ts)
const PAU_LOOK = { skin: '#c8946a', eyes: '#3a2a1e', hair: '#2a1e16', hairStyle: 1, facial: 2, tunic: '#e8e2d4', trim: '#2f4a7a', trousers: '#2a2a30', boots: '#1e1a16', hat: 'wide' as const, hatColor: '#e8e2d4', build: 1.1, age: 0.55 };
/** Delia and the harbourmaster at the lookout, as you come up to it (there for it, and gone down the lane after). */
const southNews = (g: GameApi) => (at(g, CAMP) === 'lookout' || inCamp(g)) && !g.flag('scene:camp6South');
// On the lookout's flagstones east of the fire; the rail in front of the middle bench; down the lane, west
const DELIA_AT: [number, number] = [FIRE.x + 3.4, FIRE.z - 0.8], PAU_AT: [number, number] = [FIRE.x + 5.2, FIRE.z - 1.9];
const RAIL: [number, number] = [MIRADOR_LOOKOUT.x + 0.5, MIRADOR_LOOKOUT.edge - 1.2];
const [LANE_END, LANE_BACK] = [MIRADOR_LANE[MIRADOR_LANE.length - 1], MIRADOR_LANE[MIRADOR_LANE.length - 2]];
/** A point on the lane's last stretch, k of the way back from the lookout, dz off its line. */
const downLane = (k: number, dz: number): [number, number] => [LANE_END[0] + (LANE_BACK[0] - LANE_END[0]) * k, LANE_END[1] + (LANE_BACK[1] - LANE_END[1]) * k + dz];
/** Who the bay flew its flags at half for. */
function flagsAtHalf(g: GameApi): string {
  const f = g.flag('towerFall');
  if (f === 'wenna' || f === 'companion') return 'Every boat in the bay flew its flag at half today, for the Warden, who went to the lever when she saw who was holding it alone. Benet asked for it. Benet doesn’t ask for things.';
  if (f === 'tam') return 'Every boat in the bay flew its flag at half today, for the eleven off the counting floor. Two were the Puig boys. And the card player they dug out alive? Half my quay swears he owes them two marks.';
  if (f === 'clerks') return 'Every boat in the bay flew its flag at half today, for the eleven off the counting floor. Two were the Puig boys. Their mother keeps the chandler’s on the third pier.';
  if (f === 'marta') return 'Every boat in the bay flew its flag at half today, for the Warden. When my tide gauge broke she read hers for me every morning for a month. Never charged a mark.';
  return 'Not one flag at half in the whole bay, after a storm like that. Thirty years on that quay, and I’ve never seen it.';
}

export const ACT_SIX_B: RegionContent = {
  id: 'actSixB',
  npcs: [
    { land: 'morrow', id: 'delia_callis', name: 'Delia Harrowgate', title: 'Harrowgate & Daughters', look: DELIA_LOOK, schedule: [{ from: 0, to: 24, at: [P.x + 4.5, P.z - 8.5], face: [P.x, P.z], anim: 'idle' }], barks: [], when: (g) => !!at(g, DELIA) },
    { land: 'morrow', id: 'camp6_ottilie', name: 'Ottilie Fenn', title: 'Surveyor\'s apprentice', look: look('ottilie'), schedule: [{ from: 0, to: 24, at: [FIRE.x + 2.2, FIRE.z + 1.3], face: [FIRE.x, FIRE.z], anim: 'idle' }], barks: [], when: (g) => inCamp(g) && alive(g, 'ottilie') },
    { land: 'morrow', id: 'camp6_wenna', name: 'Wenna Hale', title: 'Once of the Toll Riders', look: look('wenna'), schedule: [{ from: 0, to: 24, at: [FIRE.x - 2.3, FIRE.z + 1.2], face: [FIRE.x, FIRE.z], anim: 'idle' }], barks: [], when: (g) => inCamp(g) && alive(g, 'wenna') },
    { land: 'morrow', id: 'camp6_tam', name: 'Tam Reddick', title: 'Card sharp, mostly honest', look: look('tam'), schedule: [{ from: 0, to: 24, at: [FIRE.x + 0.4, FIRE.z - 2.4], face: [FIRE.x, FIRE.z], anim: 'idle' }], barks: [], when: (g) => inCamp(g) && alive(g, 'tam') },
    { land: 'morrow', id: 'camp6_delia', name: 'Delia Harrowgate', title: 'Harrowgate & Daughters', look: DELIA_LOOK, schedule: [{ from: 0, to: 24, at: DELIA_AT, face: [FIRE.x, FIRE.z], anim: 'idle' }], barks: [], when: southNews },
    { land: 'morrow', id: 'camp6_pau', name: 'Pau Ferrer', title: 'Harbourmaster, Callis', look: PAU_LOOK, schedule: [{ from: 0, to: 24, at: PAU_AT, face: [MIRADOR_LOOKOUT.x, MIRADOR_LOOKOUT.edge + 20], anim: 'idle' }], barks: [], when: southNews },
  ],
  scenes: [
    {
      id: 'camp6South', land: 'morrow', at: [FIRE.x + 2, FIRE.z + 1], r: 26, when: southNews,
      beats: [
        { who: 'camp6_pau', to: RAIL, face: [RAIL[0], RAIL[1] + 30], anim: 'point', say: 'See that bank of cloud, south, over the water? It’s sat over Ambry a week. Weather moves. That doesn’t.' },
        { who: 'camp6_pau', face: 'camp6_delia', anim: 'talk', say: 'Your sister was on my quay at noon, offering three hundred marks to any master who’d take her across. Nobody would. I’d not do it for three thousand.' },
        { who: 'camp6_delia', face: 'camp6_pau', anim: 'talk', say: 'Joan offered money. Joan, who argues the price of a candle. I’ve never been so frightened in my life.' },
        { who: 'camp6_pau', face: 'you', anim: 'talk', say: flagsAtHalf },
        { who: 'camp6_delia', face: 'you', anim: 'talk', say: 'Go and sit by your fire. The day any boat will go south, I’ll send for you. I don’t want to go and look on my own.' },
        { who: 'camp6_pau', to: downLane(0.55, 0.5), anim: 'idle', wait: 0.3 },
        { who: 'camp6_delia', to: downLane(0.5, -0.6), anim: 'idle', wait: 0.3 },
      ],
    },
  ],
  dialogue: { delia_callis: delia, camp6_ottilie: campOtt, camp6_wenna: campWenna, camp6_tam: campTam },
  quests: QUESTS,
  readables: {
    camp6Sleep: {
      title: 'The lookout',
      body: (g) => {
        const f = g.flag('towerFall');
        const empty = f === 'wenna' ? 'Wenna takes the first watch with her arm strapped across her chest, because nobody can stop her.' : f === 'tam' ? 'Tam counts the lights in the harbour from his bedroll, out loud, and falls asleep in the middle of a number.' : 'The city sleeps under you, all of it.';
        return `The lights of Callis go out street by street below the lookout, and the Old Tower stands dark at the end of the plaza with its top storeys gone. ${empty}\n\nIn the morning the bay is flat calm to the north, and to the south, over the sea toward Ambry, there is a bank of cloud that hasn't moved in a week.`;
      },
      // (and whoever the Old Tower hurt is on their feet again in the morning, and back at your side if you call them)
      effect: (g) => { if (!inCamp(g)) return; g.setStage(CAMP, 'done'); for (const id of ['wenna', 'tam']) if (g.flag(`comp:${id}:hurt`)) { g.setFlag(`comp:${id}:hurt`, 0); g.toast(`${COMPANIONS[id as 'wenna' | 'tam'].name} is on their feet again, stiffly. Call them when you want them.`); } },
    },
  },
  things: [
    { land: 'morrow', id: 'camp6Fire', x: FIRE.x, z: FIRE.z, label: 'Sleep at the lookout', radius: 2.6, read: 'camp6Sleep', when: (g) => inCamp(g) && (!alive(g, 'ottilie') || !!g.flag('camp6O')) && (!alive(g, 'wenna') || !!g.flag('camp6W')) && (!alive(g, 'tam') || !!g.flag('camp6T')) },
  ],
  pieces: [
    { id: 'camp6Fire', kind: 'campfire', x: FIRE.x, z: FIRE.z, when: (g) => at(g, CAMP) === 'lookout' || inCamp(g) },
    { id: 'camp6RollP', kind: 'bedroll', x: FIRE.x - 1.6, z: FIRE.z + 3.4, ry: 2.6, tint: '#7a3a2e', when: (g) => at(g, CAMP) === 'lookout' || inCamp(g) },
    { id: 'camp6RollO', kind: 'bedroll', x: FIRE.x + 3.2, z: FIRE.z + 1.8, ry: -1.1, tint: '#6a5a3a', when: (g) => (at(g, CAMP) === 'lookout' || inCamp(g)) && alive(g, 'ottilie') },
  ],
  hooks: (D) => {
    hook(D, 'marta_vidal', (g) => (at(g, FALL) === 'core' ? 'tf_f1' : g.flag('martaDead') ? 'tf_gone' : undefined), {
      ...fallNodes,
      tf_gone: { speaker: 'narrator', text: 'Her chair by the gauge is empty. Somebody has left her brass bob on it, wound up neat.' },
    });
    hook(D, 'rhosyn_callis', (g) => (at(g, SIT) === 'sitting' ? 's1' : undefined), sitNodes);
  },
};
