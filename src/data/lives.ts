// The Living World, milestone 1 (docs/LIVING_WORLD.md): who belongs to whom, and what neighbours say to each other when
// there's nobody in particular listening. Ties are read by the journal's People page, by what somebody has heard about you
// (word comes faster from family), and by game/Neighbours.ts. Every tie here is one the stories already tell: if you
// write two people as family, add them here as well.

export type TieKind = 'kin' | 'friend' | 'work' | 'rival';
export interface Tie {
  a: string; b: string; kind: TieKind;
  /** What b is to a, and a to b, as it follows a name: "Nance Tolley, his niece". */
  ab: string; ba: string;
}
const t = (a: string, b: string, kind: TieKind, ab: string, ba: string): Tie => ({ a, b, kind, ab, ba });

export const TIES: Tie[] = [
  // The Counties
  t('maud', 'fd_davy', 'kin', 'her lad', 'his mam'),
  t('bram', 'wren', 'kin', 'his niece', 'her uncle'),
  t('maren', 'delia', 'kin', 'her sister', 'her sister'),
  t('maren', 'n1_joan', 'kin', 'her sister', 'her sister'),
  t('delia', 'n1_joan', 'kin', 'her sister', 'her sister'),
  t('gisborne', 'linnet', 'kin', 'his daughter', 'her father'),
  t('ferris', 'tansy', 'kin', 'his daughter', 'her da'),
  t('strake', 'ferris', 'work', 'has the gate after her', 'hands him the gate'),
  t('haddow', 'hs_dickon', 'kin', 'her nephew', 'his aunt'),
  t('inn_judith', 'simfen', 'kin', 'her uncle', 'his niece'),
  t('bell_constable', 'tl_treen', 'kin', 'his mother', 'her son'),
  t('rd_amos', 'rd_billy', 'kin', 'his son', 'his father'),
  t('sf_tomos', 'sf_mari', 'kin', 'his daughter', 'her father'),
  t('ilse', 'sf_emlyn', 'work', 'her apprentice', 'his master'),
  t('ide', 'odo', 'work', 'cooks for the camp', 'runs the camp'),
  t('perrin', 'glyph_agnes', 'friend', 'the next stall', 'the next stall'),
  t('perrin', 'dory', 'friend', 'sells pies beside him', 'sells bread beside her'),
  t('seed_bertram', 'show_hester', 'friend', 'runs the show he always enters', 'enters everything'),
  t('hester_vosper', 'sam_penna', 'work', 'holds her ladder', 'sends him up it'),
  t('gh_uriah', 'gh_jenifer', 'friend', 'next door', 'next door'),
  t('hob', 'abel', 'friend', 'another carter', 'another carter'),
  t('hall_harriet', 'hall_edmund', 'rival', 'bids against him', 'bids against her'),
  t('rafe', 'tilly', 'friend', 'cuts reed on the same water', 'punts the same water'),
  t('josstre', 'marypol', 'friend', 'cuts peat where he grazes', 'grazes where she cuts'),
  t('nell_kitto', 'abe_rowse', 'work', 'sells what comes in', 'keeps the cellar'),
  t('tamhaig', 'adacleave', 'work', 'lays his rails', 'smelts for the rails'),
  t('osric', 'rosie_rope', 'kin', 'his granddaughter', 'her grandfather'),
  t('osric', 'rosieHome', 'kin', 'his granddaughter', 'her grandfather'),
  t('garth', 'jem_rope', 'kin', 'his son', 'his father'),
  t('rosie_rope', 'jem_rope', 'friend', 'down the other end', 'up the other end'),
  t('osric', 'tansy', 'friend', 'does his loads in chalk', 'keeps the scale she watches'),
  t('hob', 'bel', 'kin', 'his wife', 'her husband'),
  t('bel', 'davyHome', 'kin', 'her son', 'his mother'),
  t('hob', 'davyHome', 'kin', 'his son', 'his father'),
  t('pell', 'sefton', 'kin', 'his brother', 'his brother'),
  // Verandah
  t('ver_fish_tegen', 'ver_fish_jory', 'rival', 'the other fish stall', 'the other fish stall'),
  t('ver_wood_coad', 'ver_wood_elowen', 'work', 'splits for him', 'runs the yard'),
  t('ver_boat_pender', 'ver_boat_retallick', 'work', 'works his boat', 'has the boat'),
  t('ver_store_laity', 'vh_hugh', 'rival', 'counts what he has counted', 'counted it first'),
  t('gor_agnes', 'gor_drew', 'kin', 'her grandson', 'his gran'),
  // Morrow
  t('cl_carme', 'cl_mariona', 'rival', 'married her brother', 'her husband’s sister'),
  t('cl_ramon', 'cl_imma', 'kin', 'his daughter', 'her father'),
  t('nina_vidal', 'mr_esteve', 'kin', 'her nephew', 'his aunt'),
  t('marta_vidal', 'pol_vidal', 'kin', 'her son', 'his mother'),
  t('marta_vidal', 'rosa_vidal', 'kin', 'her daughter', 'her mother'),
  t('pol_vidal', 'rosa_vidal', 'kin', 'his sister', 'her brother'),
  t('lf_marta', 'lw_marc', 'kin', 'her son', 'his mother'),
  t('josep_font', 'lf_marta', 'friend', 'takes her goats across', 'keeps the bridge'),
  t('cass_moran', 'gf_hab', 'kin', 'her brother', 'his sister'),
  t('tw_eben', 'tw_mairi', 'kin', 'his granddaughter', 'her grandad'),
  t('bw_sim', 'bw_nell', 'kin', 'his granddaughter', 'her grandad'),
  t('bw_hester', 'mags_briar', 'kin', 'her granddaughter', 'her gran'),
  t('ab_gabriel', 'ab_hattie', 'kin', 'his granddaughter', 'her grandad'),
  t('rw_ollie', 'rw_mae', 'kin', 'his sister', 'her brother'),
  t('sp_cobb', 'sp_lorcan', 'friend', 'sings to his fiddle', 'plays for his singing'),
  t('sennen_callis', 'ruys_callis', 'friend', 'has the Serra packet', 'has the Morrow packet'),
  t('ng_wyn', 'ng_bet', 'friend', 'cuts the stones he reads', 'reads what she cuts'),
  t('vs_eirik', 'vs_ylva', 'friend', 'keeps the stall by his stage', 'sings by her stall'),
  // Serra
  t('sx_prosper', 'sx_clotilde', 'kin', 'his wife, since Saturday', 'her husband, since Saturday'),
  t('un_joost', 'ag_matteo', 'friend', 'buys the next round', 'owes the last one'),
  t('pr_burr', 'pr_teal', 'kin', 'his daughter', 'her father'),
  t('pr_osier', 'pr_tansy', 'kin', 'his granddaughter', 'her grandfather'),
  t('pr_linnet', 'pr_moss', 'work', 'learning the Horn from her', 'teaches her the Horn'),
  t('ta_lefteris', 'ta_stavros', 'rival', 'the other side of the line', 'the other side of the line'),
  t('os_galla', 'os_lino', 'work', 'writes down her boats', 'has the harbour'),
  t('sh_griet', 'sh_harle', 'rival', 'the next stall', 'the next stall'),
];

const TIED = new Map<string, { id: string; kind: TieKind; word: string }[]>();
for (const x of TIES) {
  (TIED.get(x.a) ?? TIED.set(x.a, []).get(x.a)!).push({ id: x.b, kind: x.kind, word: x.ab });
  (TIED.get(x.b) ?? TIED.set(x.b, []).get(x.b)!).push({ id: x.a, kind: x.kind, word: x.ba });
}
/** Everyone somebody belongs to, and what each is to them. */
export const tiesOf = (id: string) => TIED.get(id) ?? [];

// ================================================================ What neighbours say to each other

export interface Exchange {
  id: string;
  /** The two talking: 0 is the first, 1 the second. */
  who: [string, string];
  say: [0 | 1, string][];
  /** Only in the rain, or after dark, or by day; at any time if not given. */
  only?: 'wet' | 'night' | 'day';
}
let n = 0;
const x = (a: string, b: string, say: [0 | 1, string][], only?: Exchange['only']): Exchange => ({ id: `${a}.${b}.${n++}`, who: [a, b], say, only });

export const EXCHANGES: Exchange[] = [
  // ---- Ansbury and the vale
  x('inf_hesper', 'inf_oswin', [[0, 'Bend it.'], [1, 'It doesn’t bend.'], [0, 'It bent yesterday.'], [1, 'You were holding it yesterday.']]),
  x('inf_hesper', 'inf_oswin', [[1, 'Who’s driving my cart, though?'], [0, 'Somebody with two good legs.'], [1, 'He’ll ruin her. She pulls left.'], [0, 'So did you. That’s how we met.']]),
  x('inf_kitty', 'inf_tobit', [[1, 'Not the brown bottle.'], [0, 'It’s the green bottle.'], [1, 'What’s in the green bottle?'], [0, 'What was in the brown bottle.']]),
  x('inf_oswin', 'inf_effie', [[1, 'Does it itch, under the splint?'], [0, 'Day and night.'], [1, 'I could run an iron over it.']]),
  x('gh_uriah', 'gh_jenifer', [[0, 'Is he off?'], [1, 'Just.'], [0, 'Then I shan’t say a word.'], [1, 'Uriah.'], [0, 'You’ll not know I’m here.'], [1, 'He’s awake.']]),
  x('perrin', 'dory', [[1, 'Mutton, eel, Weighhouse!'], [0, 'What’s in a Weighhouse?'], [1, 'It weighs a pound.'], [0, 'A pound of what, though?'], [1, 'Nobody’s ever brought one back to ask.']]),
  x('perrin', 'glyph_agnes', [[0, 'I’d a customer find one of your chips in a loaf.'], [1, 'Which glyph was it off?'], [0, 'It was a chip, Agnes.'], [1, 'Did it do anything?'], [0, 'It did his tooth.']]),
  x('bram', 'wren', [[1, 'When do I get to make a gate?'], [0, 'When you’ve made a hinge.'], [1, 'I’ve made forty hinges.'], [0, 'Thirty-nine. One of them squeaks.']]),
  x('bram', 'agnes', [[1, 'You’ll eat something today.'], [0, 'I’ve eaten.'], [1, 'An apple at the anvil isn’t eating.'], [0, 'It was two apples.']]),
  x('seed_bertram', 'show_hester', [[1, 'You’ve entered the beans again, Bertram.'], [0, 'They’re good beans.'], [1, 'You sold beans to everybody else in the class.'], [0, 'Then I can’t very well lose.']]),
  x('dorn', 'ush_hext', [[1, 'Is that clock right?'], [0, 'That’s the clock the others are wrong by.']]),
  x('hester_vosper', 'sam_penna', [[1, 'Third rung creaks.'], [0, 'Then mend it.'], [1, 'If I mend it, how will I know it’s the third?']]),
  x('mg_gilby', 'col_crewe', [[0, 'How is he today?'], [1, 'Very still. I wish the students were.'], [0, 'And he came to us from the Spital?'], [1, 'By way of the churchyard, Provost. We did ask.']]),
  x('mg_gilby', 'col_orrin', [[0, 'Somebody has drawn in the margin of this one.'], [1, 'You did, Provost. In your second year.'], [0, 'It’s rather good.'], [1, 'It’s of me.']]),
  x('co_marian', 'lg_hester', [[1, 'The bride wants it tighter.'], [0, 'The waist?'], [1, 'The plait. She says she wants to look surprised.']]),
  x('dilly', 'fd_davy', [[1, 'Race you to the ford.'], [0, 'You always go before you say go.'], [1, 'Go.']], 'day'),
  x('strake', 'ferris', [[0, 'Anything through in the night?'], [1, 'A fox.'], [0, 'Did it pay?'], [1, 'I went through its pockets. Nothing.']]),
  x('gisborne', 'linnet', [[0, 'Slower.'], [1, 'It’s a bell, not a funeral.'], [0, 'Pour it fast and they’ll be able to use it for both.']]),
  x('abel', 'ruthv', [[0, 'What do they charge you on a cow?'], [1, 'Ha’penny a head.'], [0, 'I’m a penny a sack. I’m in the wrong line.'], [1, 'You try getting a sack to walk to Ansbury.']]),
  x('nan', 'clement', [[0, 'Your dinner’s been on that wall an hour.'], [1, 'I’m on the last column.'], [0, 'You were on the last column when it was hot.']]),
  x('hetty', 'master_caddick', [[0, 'Drill them where you like, Hugh, but not through my washing.'], [1, 'It teaches them to go round things.'], [0, 'They didn’t go round it.']]),
  x('ide', 'odo', [[0, 'What’s in the stew?'], [1, 'Stew.'], [0, 'What was in it yesterday?'], [1, 'That’s what’s in it.']]),
  x('stable_ansbury', 'poll_boll', [[1, 'That mare would look a treat with white wheels.'], [0, 'She hasn’t got wheels.'], [1, 'Not yet she hasn’t.']]),
  x('hob', 'tansy', [[1, 'L-O-A-D. That’s load.'], [0, 'And that one?'], [1, 'S-A-C-K.'], [0, 'I’d have said sack, from the shape of it.']]),
  x('ruth', 'elspeth', [[0, 'I see your lantern up there of a night.'], [1, 'It’s only me walking about.'], [0, 'I know. I sleep better for it.']]),
  // ---- Gullmouth, the Works, Scarth, the Levels and the moor
  x('ilse', 'sf_emlyn', [[0, 'Who moved the glass?'], [1, 'The wind, was it?'], [0, 'It weighs a ton and a quarter, Emlyn.'], [1, 'It was quite a wind.']]),
  x('tamhaig', 'adacleave', [[1, 'Rail’s down in the cut again.'], [0, 'Which one?'], [1, 'The one I put up yesterday.'], [0, 'You want to try putting them along.']]),
  x('doll', 'adacleave', [[0, 'Eat.'], [1, 'I had some at the bell.'], [0, 'That was breakfast. This is dinner.'], [1, 'It’s the same pot.'], [0, 'It’s later.']]),
  x('corrie', 'delia', [[0, 'We’re two lamps short.'], [1, 'Lost?'], [0, 'In the canteen. There’s a man on the end of each.']]),
  x('bell_constable', 'tl_treen', [[1, 'You’ve a button gone.'], [0, 'I’m on duty, Mother.'], [1, 'So’s the button. It’s over there in the wet.']]),
  x('hall_harriet', 'hall_edmund', [[1, 'Nine and a half.'], [0, 'I haven’t told you what it is.'], [1, 'It’s nine and a half.']]),
  x('rafe', 'tilly', [[0, 'Slack water at six.'], [1, 'You said five yesterday.'], [0, 'It was five yesterday.'], [1, 'I wish it would make up its mind.'], [0, 'You’d have to take that up with the moon.']]),
  x('simfen', 'rafe', [[1, 'What’s in the pie?'], [0, 'Eel.'], [1, 'All of it?'], [0, 'There’s a lid on it.']]),
  x('josstre', 'marypol', [[1, 'One of yours is in my cutting.'], [0, 'Is she stuck?'], [1, 'She’s eating my dinner.'], [0, 'Then she’s not stuck.']]),
  x('bet', 'adopt_dory', [[0, 'That one’s already got a ship.'], [1, 'He got off it.'], [0, 'When?'], [1, 'When it left.']]),
  x('nell_kitto', 'abe_rowse', [[1, 'I don’t ask.'], [0, 'You asked me yesterday.'], [1, 'I asked what it was worth. I never asked what it was.']]),
  x('bett', 'fd_ford', [[1, 'Your boxes are on my road.'], [0, 'You keep the road, do you?'], [1, 'I do.'], [0, 'Then you can keep an eye on my boxes.']]),
  x('inf_isolde', 'inf_ezekiel', [[1, 'I could do something with that. Bit of pepper.'], [0, 'It’s a poultice.'], [1, 'It’s bland.']]),
  // ---- Verandah
  x('carn_patrol_bray', 'carn_patrol_kemp', [[0, 'Nine miles.'], [1, 'It’s eight and a bit.'], [0, 'My feet say nine.'], [1, 'Your feet were never any good at sums.']]),
  x('ver_quarry_ned', 'qg_7', [[1, 'If I’d had the grey, I’d be home by now.'], [0, 'If you’d had the grey, I’d have come after you. That one was mine.']]),
  x('ver_store_laity', 'vh_hugh', [[1, 'How many crates?'], [0, 'It’s in the book.'], [1, 'And how many in the warehouse?'], [0, 'Now that’s a different question.']]),
  x('ver_fish_tegen', 'ver_fish_jory', [[0, 'What did you just tell them?'], [1, 'Nothing.'], [0, 'You said two for one.'], [1, 'I said it quietly.']]),
  x('ver_wood_coad', 'ver_wood_elowen', [[0, 'Elm, for the King’s new floor.'], [1, 'What was wrong with the old one?'], [0, 'People danced on it.']]),
  x('ver_boat_pender', 'ver_boat_retallick', [[1, 'Mind the gap.'], [0, 'I’ve been minding that gap twenty years.'], [1, 'You were in it on Tuesday.']]),
  x('ver_band_merryn', 'ver_band_ned', [[0, 'You came in early.'], [1, 'I came in while it was loud enough to hide.']]),
  // ---- Morrow
  x('cl_carme', 'cl_mariona', [[0, 'Hers are yesterday’s!'], [1, 'They’re anchovies, Carme. They’re last year’s. That’s what they’re for.']]),
  x('cl_cinta', 'cl_elvira', [[1, 'Your oranges are under my table again.'], [0, 'How many?'], [1, 'Six.'], [0, 'I dropped nine.'], [1, 'I get hungry, looking at bread all day.']]),
  x('sp_cobb', 'sp_lorcan', [[1, 'Play it slower.'], [0, 'If I play it slower they’ll hear the words.'], [1, 'They’re good words.'], [0, 'There’s a man over there with that name, Lorcan.']]),
  x('bw_sim', 'bw_nell', [[1, 'Is it ready, Grandad?'], [0, 'No.'], [1, 'Is it ready now?'], [0, 'You asked me that before you sat down.'], [1, 'I’m sat down now.']]),
  x('gf_edie', 'gf_hab', [[1, 'Storm coming. North.'], [0, 'How big?'], [1, 'I’d get in the tower.'], [0, 'So would I, if I was you. Hold my hat.']]),
  x('lw_marc', 'lf_marta', [[1, 'Where’s Pere?'], [0, 'On the roof.'], [1, 'Whose roof?'], [0, 'He’s working his way along.']]),
  x('josep_font', 'lf_marta', [[0, 'One goat at a time on the bridge, Mireia.'], [1, 'I told them that.'], [0, 'And?'], [1, 'They all went at once, to get it over with.']]),
  x('tw_mairi', 'tw_eben', [[0, 'You’ve stopped, Grandad.'], [1, 'I’m listening.'], [0, 'What for?'], [1, 'You, to stop talking.']]),
  x('vs_eirik', 'vs_ylva', [[0, 'Oh, the sun goes down on the Strand!'], [1, 'It does that every day, Eirik.'], [0, 'And every day they pay me to mention it.']]),
  x('vs_sigrun', 'vs_orm', [[0, 'What’s she eating?'], [1, 'Nothing.'], [0, 'Orm.'], [1, 'My glove. It’s all right, I’ve another one.']]),
  x('ng_wyn', 'ng_bet', [[0, 'There’s a letter missing on the fourth row.'], [1, 'His brother paid by the letter.'], [0, 'It’s his name.'], [1, 'He thought people would work it out.']]),
  x('ab_gabriel', 'ab_hattie', [[0, 'Stand back of the stalls.'], [1, 'It’s me, Grandad.'], [0, 'I know it is. You’ve got your good boots on. Who’s he?'], [1, 'Nobody.'], [0, 'He’s got good boots on as well, then.']]),
  x('sennen_callis', 'ruys_callis', [[0, 'I’ll be in Gullmouth for breakfast.'], [1, 'I’ll be three days at sea.'], [0, 'You’ll have better weather, though.'], [1, 'I’ll have a better breakfast.']]),
  x('pau_ferrer', 'sennen_callis', [[0, 'You’re a yard off my pier.'], [1, 'I keep her a yard off so I don’t hit your pier.'], [0, 'People have to step across.'], [1, 'They only ever do it once without looking.']]),
  // ---- Serra
  x('sx_prosper', 'sx_clotilde', [[1, 'Are you comfortable, dear?'], [0, 'I can’t feel my legs.'], [1, 'Is that a yes?'], [0, 'It’s a lovely view.']]),
  x('sx_captain', 'sx_prosper', [[0, 'You couldn’t scratch my nose?'], [1, 'I’m in up to the neck myself.'], [0, 'Could you blow on it?']]),
  x('sx_talker', 'sx_boy', [[1, 'Have you seen my brothers?'], [0, 'Two lads with a shovel?'], [1, 'That’s them.'], [0, 'They went for ices.'], [1, 'When?'], [0, 'Yesterday, dear.']]),
  x('un_joost', 'ag_matteo', [[0, 'I shall finish next year.'], [1, 'You said that in my first year.'], [0, 'And it was just as true then.']]),
  x('pr_linnet', 'pr_moss', [[1, 'I can hear it! It’s very low.'], [0, 'That’s your stomach.'], [1, 'It’s still very low.']]),
  x('pr_burr', 'pr_teal', [[1, 'This one’s ready. It’s humming.'], [0, 'It’s got a year in it yet.'], [1, 'Then what’s humming?'], [0, 'You are.']]),
  x('kl_ruben', 'kl_ilsa', [[0, 'You’re walking on my bowls.'], [1, 'They’re in the road.'], [0, 'They’re drying.'], [1, 'So’s the road.']]),
  x('ta_lefteris', 'ta_stavros', [[0, 'You. Stranger. Tell him his hat’s on my side.'], [1, 'Tell him it blew there.'], [0, 'Tell him I can hear him.'], [1, 'Tell him good.']]),
  x('cu_dirkje', 'cu_coen', [[0, 'When are you seeing to that roof?'], [1, 'Thursday.'], [0, 'It was Thursday yesterday.'], [1, 'I didn’t say which.']]),
  x('sh_griet', 'sh_harle', [[0, 'Nothing wasted!'], [1, 'I’ve seen what you don’t waste, Griet.'], [0, 'And I’ve seen what you call a rabbit.']]),
  x('os_lino', 'os_galla', [[0, 'She’s two bales over.'], [1, 'Weigh it again.'], [0, 'I weighed it twice.'], [1, 'Then she’s four over.']]),
  x('os_ketta', 'os_mela', [[1, 'Shorter, please.'], [0, 'It’s bread and octopus.'], [1, 'Better. Thank you.']]),
  x('sr_clelia', 'sr_nello', [[1, 'What colour is it?'], [0, 'I’m not shouting it across a field.'], [1, 'Is it the good one?'], [0, 'It was a secret until just now, yes.']]),
  x('pn_piet', 'pn_battista', [[0, 'Will they see me now?'], [1, 'They’ll see you when they see you.'], [0, 'You said that on Monday.'], [1, 'It was true on Monday.']]),
];

/** Two people who know each other, and you've just walked up: what's said when word of you has got there first. */
export const TALK_OF_YOU: { good: [0 | 1, string][][]; bad: [0 | 1, string][][] } = {
  good: [
    [[0, 'Is that who I think it is?'], [1, 'The one who {fame}. Yes.'], [0, 'I thought they’d be taller.']],
    [[0, 'Don’t look round.'], [1, 'Who is it?'], [0, 'It’s the one who {fame}.'], [1, 'Well, can I look round now?']],
    [[1, 'You know who that is?'], [0, 'Should I?'], [1, 'They {fame}.'], [0, 'Get away. Them?']],
  ],
  bad: [
    [[0, 'That’s the one who {fame}.'], [1, 'Here? In the daylight?'], [0, 'Keep your voice down.']],
    [[1, 'Is that them?'], [0, 'They {fame}. I’d not have thought it to look at them.'], [1, 'That’s how they get away with it.']],
  ],
};

// ================================================================ What people say about the day

export type Sky = 'rain' | 'storm' | 'snow' | 'fog' | 'dawn' | 'dusk' | 'night' | 'fine';
/** Said by somebody out of doors. Nothing here belongs to one person: anybody might say it, anywhere. */
export const SKY_LINES: Record<Sky, string[]> = {
  rain: ['It’s only wet.', 'Good for somebody’s beans.', 'I’d just swept that.', 'You’ll want to get under something.', 'It’ll blow through. It did last time.', 'My boots were dry this morning. I remember it.', 'That’s in my collar now.', 'You get used to it. That’s a lie. Get indoors.'],
  storm: ['Get in! Never mind me, get in!', 'I’ve a slate loose. I can hear it from here.', 'That was close, that one.', 'Nobody’s buying in this. I don’t know why I’m stood here.', 'If my hat goes, it goes.', 'The dog’s under the bed. I’d a mind to join her.'],
  snow: ['Mind how you go. It’s ice under that.', 'I can’t feel my ears. Are they there?', 'It’s quiet, at least.', 'Stamp your feet. Keep stamping them.', 'Another log on, I think.', 'It was up to the sill last year. This is nothing.'],
  fog: ['Who’s that? Oh. Good day.', 'I walked into the same post twice this morning.', 'It’ll lift by noon.', 'You could be anybody, in this.', 'I can hear the bell. I couldn’t tell you where it is.'],
  dawn: ['You’re up early. Or are you up late?', 'Best part of the day, and nobody in it.', 'Kettle’s on, if I can find it.', 'Somebody’s got bread in. Smell that.'],
  dusk: ['That’s the best of the light gone.', 'I said I’d be home by now. I say that every night.', 'They’ll be lighting the lamps.', 'One more hour, and then my feet are going up.'],
  night: ['You gave me a start.', 'Can’t sleep either?', 'Everybody with any sense is in bed.', 'Mind the step there. I didn’t, last night.', 'It’s a different place at this hour.'],
  fine: ['Can’t complain. I’ve tried.', 'Lovely out. It’ll not last.', 'You’ve caught the sun.', 'A day like this, and I’m stood here.', 'Washing’s dry already.', 'That’s what I call weather.'],
};

/** What somebody says to you first, when they've reason to like you, or not to. */
export const GREET = {
  fond: ['There you are! I was only just talking about you.', 'You’ve time to stop a minute. You have.', 'Good to see you. You look tired.', 'It’s you! Sit down, if you’re stopping.', 'I said you’d be back. Ask anybody.'],
  cold: ['Oh. It’s you.', 'I’ve nothing to say to you.', 'Was there something you wanted? No? Good.', 'I saw you coming. I nearly went in.'],
  /** Word from family: {kin} is how they belong ("my sister"). */
  kin: ['{kin} wrote to me about you. You’re the one who {fame}.', 'I had a letter. {kin} says you {fame}. Is that right?', 'You’re the one {kin} was on about. You {fame}.'],
  news: ['I heard about you. You {fame}.', 'The Post brought your name with it. They say you {fame}.', 'Are you the one who {fame}? They talk about you in the yard.'],
  bad: ['I heard what you did. You {fame}. I’d keep walking.', 'They say you {fame}. I’d like to hear it wasn’t so.'],
} as const;

/** How a tie is said in the first person: "her sister" as "my sister". Only for family: nobody gets letters from the next stall. */
export const mine = (word: string): string => 'my ' + word.replace(/^(his|her|their) /, '').replace(/,.*$/, '');
