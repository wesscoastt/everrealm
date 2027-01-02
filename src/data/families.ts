import type { GameApi } from '../game/api';

// The families of Everrealm (docs/LIVING_WORLD.md, milestone 6: the brief's System 17), for the Families page of the journal. It's nine of them and not ninety: the
// ones the stories are about. Nothing here is made up for the page. What's said of a family is what their own stories say, read from the same flags, so the tree
// changes when they do. Somebody you haven't talked to is a blank with a hint beside it. Who's shown, and when, minds the spoilers.
// To add a family: an entry here, with everybody on a grid (col 0 to 1 across, row down), and its ties in data/lives.ts.

type Txt = string | ((g: GameApi) => string);
export interface Kin {
  key: string; name: Txt; role: Txt;
  /** Where you might find them, for one you haven't met. */ hint: string;
  /** Who they are in the world: any one of these met will do. None for those who aren't in it. */ ids: string[];
  col: number; row: number;
  /** Beside this one, with a line to them; `wed`: a married one. */ with?: string; wed?: boolean | ((g: GameApi) => boolean);
  /** Whose child. */ of?: string[];
  gone?: boolean | ((g: GameApi) => boolean); when?: (g: GameApi) => boolean; say?: Txt;
}
export interface Family { id: string; name: string; seat: string; /** Kept off the page till it's not a secret. */ when?: (g: GameApi) => boolean; kin: Kin[]; about: (g: GameApi) => string[]; /** What's happened to them lately: when, and what. */ news?: (g: GameApi) => [string, string][] }

const f = (g: GameApi, k: string) => String(g.flag(k) ?? '');
const done = (g: GameApi, q: string) => g.stage(q) === 'done';
const past = (g: GameApi, q: string, ...early: string[]) => { const s = g.stage(q); return !!s && !early.includes(s); };
export const txt = (t: Txt, g: GameApi): string => (typeof t === 'function' ? t(g) : t);

export const FAMILIES: Family[] = [
  {
    id: 'penhallow', name: 'Penhallow and Mallow', seat: 'Ansbury',
    about: (g) => ['The Penhallows have kept the Ansbury scale for thirty-one years. The Mallows make wheels. One side’s never been wrong, and the other’s never been straight, says Garth Mallow, and he’s got that the right way round.',
      ...(past(g, 'fmWed', 'osric') ? ['Osric shut the scale once, for a morning. Rosie was four. He’d nowhere to put her down, so he weighed her.'] : [])],
    news: (g) => [
      ...(f(g, 'fmHeirEnd') ? [['After Osric', f(g, 'fmHeirEnd') === 'rosie' ? 'Rosie holds the Ansbury scale, four days in the week. What you sell in the Turnpike country fetches a twenty-fifth more, because it’s weighed right.'
        : f(g, 'fmHeirEnd') === 'tansy' ? 'Rosie and Jem own the ropewalk at Gullmouth, and the fleet has good rope. Raw fish sells for a tenth more on the Fleet Coast. Tansy Wade is learning the scale.'
        : 'Nineteen carters hold the Ansbury scale between them. Charter Post fares to and from the Turnpike country are a tenth less.'] as [string, string]] : []),
      ...(g.flag('fmBorn') ? [['A daughter', f(g, 'fmBaby') ? `${f(g, 'fmBaby')} Mallow. Seven pounds and four ounces, no toll. You named her.` : 'Rosie writes: ‘Seven pounds four. Bett’s scale said seven pounds seven, so we knew. She’s got no name yet. Come and see her.’'] as [string, string]] : []),
      ...(done(g, 'fmWed') ? [['A wedding', `Jem and Rosie were married ${f(g, 'fmHow') === 'scale' ? 'at the Ansbury scale, between two loads' : 'on the green at Cotter’s End'}. They came out level, with a little help.`] as [string, string]] : []),
    ],
    kin: [
      { key: 'osric', name: 'Osric', role: (g) => (f(g, 'fmHeirEnd') ? 'Was weighmaster' : 'Weighmaster'), hint: 'On the Ansbury market', ids: ['osric'], col: 0.22, row: 0, say: (g) => (past(g, 'fmWed', 'osric', 'rosie', 'hob', 'mind', 'day') ? 'He says ‘next load’ when he’s upset. He says it the rest of the time, too, so it’s hard to tell.' : 'He wears his chain indoors.') },
      { key: 'robin', name: 'Robin', role: 'Osric’s nephew', hint: 'Out after dark, at Hallowtide', ids: ['soul_ansbury_0'], col: 0.5, row: 0, with: 'osric' },
      { key: 'garth', name: 'Garth', role: 'Wheelwright', hint: 'At Cotter’s End', ids: ['garth'], col: 0.74, row: 1, say: 'Slow to speak. He’s measuring.' },
      { key: 'averil', name: 'Averil', role: 'His daughter', hint: '', ids: [], gone: true, col: 0.1, row: 1, of: ['osric'], when: (g) => past(g, 'fmWed', 'osric') },
      { key: 'him', name: 'Her husband', role: 'The same day', hint: '', ids: [], gone: true, col: 0.36, row: 1, with: 'averil', wed: true, when: (g) => past(g, 'fmWed', 'osric') },
      { key: 'rosie', name: 'Rosie', role: (g) => (f(g, 'fmHeirEnd') === 'rosie' ? 'Weighmaster' : done(g, 'fmWed') ? 'Keeps Bett’s books' : 'His granddaughter'), hint: 'Osric will tell you', ids: ['rosie', 'rosieHome', 'rosie_rope'], col: 0.3, row: 2, of: ['averil', 'him', 'osric'], say: 'She can do his sums faster than he can, and louder.' },
      { key: 'jem', name: 'Jem', role: 'Ropemaker', hint: 'Somewhere on the Gullmouth road', ids: ['jem', 'jem_rope'], col: 0.6, row: 2, of: ['garth'], with: 'rosie', wed: (g) => done(g, 'fmWed'), say: 'He’d sooner be asked about rope.' },
      { key: 'bee', name: 'Bee', role: 'Seven', hint: 'At weddings, throwing things', ids: ['fm_bee_s', 'fm_bee_e'], col: 0.88, row: 2, of: ['garth'] },
      { key: 'baby', name: (g) => f(g, 'fmBaby') || 'No name yet', role: 'Seven pounds four', hint: 'In a cot made of rope', ids: [], col: 0.45, row: 3, of: ['rosie', 'jem'], when: (g) => !!g.flag('fmBorn') },
    ],
  },
  {
    id: 'tannet', name: 'Tannet', seat: 'Cotter’s End',
    about: (g) => ['Carters, and the sons of carters. Hob’s father drove the same road, and the same people overcharged him.', g.flag('tanHob') ? 'There were two H. Tannets on the company’s slate. It was only ever the one.' : 'Bel keeps the accounts. Hob keeps the ox.'],
    news: (g) => (f(g, 'davyChoice') === 'cart' ? [['Home', 'They sold the spare cart to get Linus home. He’s driving with his father.']] : f(g, 'davyChoice') === 'walk' ? [['Home', 'Linus walked out on Harrowgate, and came home. Nobody at Cotter’s End gets work from them now. He’s had two apples and a pie for it.']] : f(g, 'davyChoice') === 'stay' ? [['Still owing', 'Linus is working off what he owes at the Waystation. His mother’s got a notch for every week.']] : []),
    kin: [
      { key: 'old', name: 'Hob’s father', role: 'A carter', hint: '', ids: [], gone: true, col: 0.3, row: 0 },
      { key: 'hob', name: 'Hob', role: 'Carter', hint: 'By the Ansbury market', ids: ['hob'], col: 0.3, row: 1, of: ['old'], say: (g) => (g.flag('hollinCollar') === 'hob' ? 'He’s got a dog’s collar tied to the seat rail.' : 'He thinks that his ox understands him.') },
      { key: 'bel', name: 'Bel', role: 'Runs the carts', hint: 'At Cotter’s End', ids: ['bel'], col: 0.7, row: 1, with: 'hob', wed: true, say: 'If there’s a figure in it, ask Bel.' },
      { key: 'linus', name: 'Linus', role: 'Their son', hint: 'Ask his mother', ids: ['davy', 'davyHome'], col: 0.5, row: 2, of: ['hob', 'bel'], say: 'Nineteen. He’d like it known that he can back a cart.' },
    ],
  },
  {
    id: 'garrow', name: 'Garrow', seat: 'Hollin Ford, and the Hagworm',
    about: () => ['Two brothers, a river and a wood. Pell went to the water, and Sefton went to the trees. For years they sent each other messages, by way of people who were only trying to buy planks.'],
    news: (g) => (f(g, 'timberChoice') === 'send' ? [['Under one roof', 'Sefton’s gone home to Hollin Ford. Pell says he’s the best company he’s had in years. He can’t hear a word Pell says.']] : done(g, 'hwBrothers') ? [['Expected', 'Sefton’s coming home for Lammas.']] : []),
    kin: [
      { key: 'pell', name: 'Pell', role: 'Fisherman', hint: 'On the dock at Hollin Ford', ids: ['pell'], col: 0.3, row: 0, say: (g) => (f(g, 'creelChoice') === 'told' ? 'They’ve let him back in the Low Water.' : 'He’s been after one pike for most of his life.') },
      { key: 'sefton', name: 'Sefton', role: 'His brother, a feller', hint: 'At the Fellers’ Camp', ids: ['sefton'], col: 0.7, row: 0, with: 'pell', say: 'He’s going deaf. He puts it down to other people.' },
      { key: 'kit', name: 'Kit', role: 'Pell’s grandson', hint: 'Out after dark, at Hallowtide', ids: ['soul_kit'], col: 0.3, row: 1, of: ['pell'] },
    ],
  },
  {
    id: 'routledge', name: 'Routledge', seat: 'Langrigg, in the Debatable Land',
    about: (g) => (done(g, 'dbNephews') && f(g, 'dbNephewEnd') !== 'quiet' ? ['Effie Routledge has three nephews. She’s never had a brother, or a sister. She thought somebody ought to mention it, and then the wall wanted mending.'] : ['Effie lives at the last house in Langrigg, and her nephews look after her. They’re good boys. They don’t look much like each other.']),
    news: (g) => (f(g, 'dbNephewEnd') === 'home' ? [['Two at the table', 'Clement’s gone back to Scarrow, to his own mother. He writes to Effie on Firstdays.']] : f(g, 'dbNephewEnd') === 'told' ? [['Three at the table', 'They’ve all told her their real names. She’s told them that she’d worked it out. They’ve all stayed.']] : []),
    kin: [
      { key: 'effie', name: 'Effie', role: 'Nobody’s aunt', hint: 'The last house in Langrigg', ids: ['ln_effie', 'ln_effie_t'], col: 0.5, row: 0, say: 'She knits socks for three sizes of foot.' },
      { key: 'dod', name: (g) => (f(g, 'dbNephewEnd') && f(g, 'dbNephewEnd') !== 'quiet' ? 'Clement' : 'Dod'), role: (g) => (f(g, 'dbNephewEnd') && f(g, 'dbNephewEnd') !== 'quiet' ? 'Of Scarrow. No relation' : 'Her nephew'), hint: 'Mending the wall', ids: ['ln_dod', 'ln_dod_t', 'ln_clement'], col: 0.18, row: 1, of: ['effie'] },
      { key: 'wat', name: (g) => (f(g, 'dbNephewEnd') && f(g, 'dbNephewEnd') !== 'quiet' ? 'Lucien' : 'Wat'), role: (g) => (f(g, 'dbNephewEnd') && f(g, 'dbNephewEnd') !== 'quiet' ? 'Of Callis. No relation' : 'Her nephew'), hint: 'In the garden', ids: ['ln_wat', 'ln_wat_t'], col: 0.5, row: 1, of: ['effie'] },
      { key: 'sim', name: (g) => (f(g, 'dbNephewEnd') && f(g, 'dbNephewEnd') !== 'quiet' ? 'Beppe' : 'Sim'), role: (g) => (f(g, 'dbNephewEnd') && f(g, 'dbNephewEnd') !== 'quiet' ? 'Of Ostra. No relation' : 'Her nephew'), hint: 'With the hens', ids: ['ln_sim', 'ln_sim_t'], col: 0.82, row: 1, of: ['effie'] },
    ],
  },
  {
    id: 'carn', name: 'Penhallow of Carn Hold', seat: 'Verandah', when: (g) => past(g, 'swTwo'),
    about: () => ['Mab Penhallow kept the tally for the smugglers, and her son’s a captain of the guard.', 'They’re no relation to the Penhallows in Ansbury. Both lots say so, and quickly.'],
    news: (g) => (f(g, 'swTwo') === 'both' ? [['Out of the den', 'Mab’s living in the town, with a guard on the door. It’s her son’s guard. She sends him out for fish.']] : f(g, 'swTwo') === 'penhallow' ? [['Out of the den', 'Mab’s gone to the Counties, and nobody’s to say where.']] : f(g, 'swTwo') === 'morvah' ? [['Out of the den', 'They took Mab across to Skua Rock. Her son wasn’t asked.']] : []),
    kin: [
      { key: 'mab', name: 'Mab', role: 'Keeps a tally', hint: 'Under the Fortress, if you’re let in', ids: ['den_mab'], col: 0.35, row: 0, say: 'Seventy-one. She’s never written down a barrel that wasn’t there.' },
      { key: 'jago', name: 'Jago', role: 'Captain of the guard', hint: 'At Carn Hold', ids: ['ver_capt_penhallow'], col: 0.35, row: 1, of: ['mab'], say: 'He polishes his own buttons.' },
    ],
  },
  {
    id: 'vidalLift', name: 'Vidal of Liftwick', seat: 'The Sunder',
    about: () => ['Joan Vidal fell from the old bridge, eleven years ago. His wife went down to Callis to shout at the people who’d owned it, and they gave her a post. His children stayed up where they were, and farm the sky.', 'They’ve never had any use for the Assembly.'],
    news: (g) => [
      ...(f(g, 'lwBell') === 'pol' ? [['Courting', 'Rosa’s seeing the Assembly’s lift-keeper. Pol’s teaching him to splice, so he must be all right.'] as [string, string]] : f(g, 'lwBell') === 'wind' ? [['Nothing to report', 'The goats at Liftwick are being fed twice, most evenings. Nobody’s said why.'] as [string, string]] : f(g, 'lwBell') === 'josep' ? [['Not speaking', 'Pol isn’t talking to his sister. He’s talking to her goat, so that she can hear.'] as [string, string]] : []),
      ...(g.flag('martaDead') ? [['Marta', 'She held the brake at the Towers. She’s on the wall in Callis, and there’s a bowl out for her at Liftwick.'] as [string, string]] : []),
    ],
    kin: [
      { key: 'marta', name: 'Marta', role: (g) => (g.flag('martaDead') ? 'Warden of the Towers' : 'Warden of the Towers'), hint: 'In Callis', ids: ['marta_vidal'], gone: (g) => !!g.flag('martaDead'), col: 0.3, row: 0, say: 'If a thing might fall down, she’s been to look at it.' },
      { key: 'joan', name: 'Joan', role: 'Kept the tally book', hint: '', ids: [], gone: true, col: 0.66, row: 0, with: 'marta', wed: true },
      { key: 'pol', name: 'Pol', role: 'Skyfarmer', hint: 'At Liftwick', ids: ['pol_vidal'], col: 0.24, row: 1, of: ['marta', 'joan'], say: 'He counts the knots on a rope twice, and then asks you to.' },
      { key: 'rosa', name: 'Rosa', role: 'His sister', hint: 'At Liftwick', ids: ['rosa_vidal'], col: 0.56, row: 1, of: ['marta', 'joan'], say: 'She’s got a goat who’s afraid of heights.' },
      { key: 'eloi', name: 'Eloi', role: 'Walks out with her', hint: 'Keeps the lift', ids: ['lw_eloi'], col: 0.86, row: 1, with: 'rosa', when: (g) => ['pol', 'wind', 'josep'].includes(f(g, 'lwBell')) },
    ],
  },
  {
    id: 'vidalMirador', name: 'Vidal of the Mirador', seat: 'The Bright Coast',
    about: () => ['Nina Vidal paints the sea from her own window. It’s the same sea. She says that it isn’t, and she’s got two hundred and eleven of them to prove it.', 'They’re not the Liftwick Vidals. It’s a common name, on that coast. It’s like being called Wind.'],
    news: (g) => (f(g, 'mrSupper') === 'down' ? [['Moved down', 'Nina’s gone to live in Callis, near her nephew. She’s complained about the window.']] : f(g, 'mrSupper') === 'supper' ? [['Moved in', 'Esteve and Lídia have come up to live with her. It’s only until the winter. He’s brought his own chair.']] : f(g, 'mrSupper') === 'stay' ? [['Stayed', 'Nina’s still at the Mirador. Esteve comes up on Seventhdays, and carries the coal.']] : []),
    kin: [
      { key: 'nina', name: 'Nina', role: 'Painter', hint: 'At the Mirador', ids: ['nina_vidal'], col: 0.24, row: 0, say: 'She’ll tell you which day’s sea you’re looking at.' },
      { key: 'bro', name: 'Her brother', role: 'Esteve’s father', hint: 'Nobody says', ids: [], col: 0.6, row: 0, with: 'nina' },
      { key: 'esteve', name: 'Esteve', role: 'Chandler’s clerk', hint: 'In Callis', ids: ['mr_esteve'], col: 0.6, row: 1, of: ['bro'], say: 'He worries. It’s how you can tell that he’s listening.' },
      { key: 'lidia', name: 'Lídia', role: 'His wife', hint: 'Esteve talks about her', ids: [], col: 0.88, row: 1, with: 'esteve', wed: true },
    ],
  },
  {
    id: 'briar', name: 'Briar', seat: 'Branchley',
    about: (g) => [done(g, 'bwTeeth') && f(g, 'bwTeeth') !== 'gone' ? 'Hester Briar was going to marry Abel Rook, fifty-two years ago. He got as far as the crossing.' : 'Hester’s sat on the long seat every evening for fifty-two years. It’s got a good view of the crossing.', 'Mags bakes. There’s been a Briar selling acorn bread in Branchley since before anybody thought of wheat.'],
    news: (g) => [
      ...(done(g, 'bwHands') ? [['The long seat', f(g, 'bwHandsEnd') === 'round' ? 'The races go round her, once a year. She’s got a flag.' : 'It’s staying where it is. Nobody had really wanted it moved.'] as [string, string]] : []),
      ...(f(g, 'bwTeeth') === 'seat' ? [['He came back', 'Abel sits at the other end of the long seat. It’s a long seat. He’s moved up twice.'] as [string, string]] : []),
    ],
    kin: [
      { key: 'hester', name: 'Hester', role: 'On the long seat', hint: 'In Branchley, most evenings', ids: ['bw_hester'], col: 0.36, row: 0, say: 'She isn’t waiting. She’s sitting.' },
      { key: 'abel', name: 'Abel Rook', role: 'Was going to marry her', hint: 'You may have met him already', ids: ['bw_abel'], col: 0.72, row: 0, with: 'hester', when: (g) => g.flag('bwTeeth') === 'seat' },
      { key: 'mags', name: 'Mags', role: 'Her granddaughter', hint: 'Follow the smell of bread', ids: ['mags_briar'], col: 0.36, row: 1, of: ['hester'], say: 'She’ll give you the heel of the loaf, if you look as if you need it.' },
    ],
  },
  {
    id: 'trundle', name: 'Trundle', seat: 'The Frostfair, by Hollin Ford',
    about: (g) => [g.flag('xtDone') ? 'Lubin makes toys, and Hepzibah makes them go. They’ve one stall again, after thirty-one years.' : 'Lubin Trundle makes toys. He’d a sister who made them go. They’re not at the same stall.', 'They’re only here for the Frostfair. Nobody’s ever asked where they are the rest of the year, and they’ve noticed.'],
    news: (g) => (f(g, 'xtTold') === 'polly' ? [['A place on the bench', 'Polly’s got an apron, and her own screwdriver. Her great-aunt made the apron. Nobody’s been allowed to help.']] : []),
    kin: [
      { key: 'gran', name: 'Polly’s gran', role: 'There’s a chair', hint: '', ids: [], gone: true, col: 0.12, row: 0, when: (g) => !!g.flag('xtDone') },
      { key: 'lubin', name: 'Lubin', role: 'Toymaker', hint: 'At the Frostfair', ids: ['xt_lubin'], col: 0.4, row: 0, with: 'gran', wed: true, say: 'He’ll show you how it works, and then it won’t.' },
      { key: 'hepzibah', name: 'Hepzibah', role: 'Springmaker', hint: 'Across the river', ids: ['xt_hepzibah', 'xt_hepzibah_fair'], col: 0.78, row: 0, with: 'lubin', say: 'She mends clocks, in between. They’re afraid of her.' },
      { key: 'polly', name: 'Polly', role: 'His granddaughter', hint: 'Under the stall', ids: ['xt_polly'], col: 0.3, row: 1, of: ['lubin'], say: 'Eight. She’s taken it apart to see.' },
    ],
  },
];
