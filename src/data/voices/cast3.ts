import type { VoiceCast } from '../soundBank';

// Voices for quest givers and story characters, batch 3 (data/soundBank.ts, `npm run sounds`).
// Skipped: Kenwyn Hosken (tl_kenwyn), a schoolboy at Scarrow Tor; ElevenLabs won't design a child's voice.
// Cast as young adults of about twenty: Robin Pask, Emlyn Hopkin, Lasse Brekke, Kit Ashcroft.
export const CAST_3: VoiceCast[] = [
  // ---------------------------------------------------------------- the Sickle (Hookness)
  {
    key: 'annis', name: 'Annis Kettlewell', land: 'counties',
    describe: 'A woman in her late fifties with a broad North Yorkshire coast accent. Low, hard alto with a little rasp from try-works smoke. Clipped, fast, impatient, practical; runs a whaling town and has no time for anyone standing about.',
    sample: 'Annis Kettlewell. I keep the try-works and the town, in that order. Oil doesn\'t render itself, and the ice is in early. Ice is always in early. If you\'re stopping in Hookness, stop out of the way of the carts, and don\'t sit in Robin\'s place by the stove.',
    lines: ['Oil doesn\'t render itself. Say it while I stir.', 'Ice is in early again. Mind the slipway, it\'s black.'],
  },
  {
    key: 'elsie_fenwick', name: 'Elsie Fenwick', land: 'counties',
    describe: 'A woman in her mid twenties with a quick Northumbrian accent. Bright, light, slightly breathy voice from the cold, fast chatter, blunt and cheerful. An ice-fisher who talks while she watches her line.',
    sample: 'Elsie. Don\'t walk out past the red flags, the ice there\'s a day old and it\'ll have you. Char for sale, if you like char. Everybody here likes char. There\'s nothing else. Caught them this morning, under the ice, and my fingers still haven\'t forgiven me.',
    lines: ['Don\'t stand there. That bit\'s thin.', 'Char\'s fat this week. Keep in past the red flags.'],
  },
  {
    key: 'robin_grice', name: 'Robin Grice', land: 'counties',
    describe: 'A heavyset innkeeper of about fifty with a broad Lancashire accent. Deep, warm, rumbling voice, slow and comfortable, with a dry, patient humour. Has heard every whaler\'s story four times and minds it less than he lets on.',
    sample: 'The Flensing Knife. Stew, ale, a bed by the stove. Whalers drink here and they\'ll tell you the same story four times, so pick a different seat each night and you\'ll hear a different one. The stew\'s fish. Before you ask, so is everything else.',
    lines: ['Fish stew, or fish stew. I\'ve got fish stew.', 'Stove\'s lit. Pick a seat away from the whalers.'],
  },
  // ---------------------------------------------------------------- Verandah
  {
    key: 'vh_ursula', name: 'Ursula Toms', land: 'counties',
    describe: 'A small, weathered woman in her sixties, educated southern English with the clipped precision of a scholar. Slightly husky from sea wind, quick and bird-like, eager, absent-minded, talks to the sky as much as to people.',
    sample: 'Ursula Toms. I built the tower. Well, I paid two men from Gorran to build it and stood underneath shouting. Thirty years I made the Collegium\'s almanacs: sun, moon, tides, the wandering stars. The southern sky\'s the one nobody has charted, so I came to chart it.',
    lines: ['Clear to the south. Good. Don\'t stand in front of the glass.', 'Pencil\'s blunt again. Talk while I sharpen it.'],
  },
  {
    key: 'vh_sampson', name: 'Sampson Keast', land: 'counties',
    describe: 'A man of about seventy with a soft Cornish accent. Light, chirpy, slightly wheezy tenor, chatty and proud of his work, a little out of breath from the stairs. Cheerful, gossipy, quietly stubborn about duty.',
    sample: 'Sampson Keast. I keep the beacon. Forty-one years. Never lit it for a raid, more luck to us, and never failed to light it for a test, which is the part nobody thanks you for. Four fires on this island, and this one goes first. My knees know every stair of it.',
    lines: ['Wind\'s from the west. Good burning weather.', 'Forty-one years on these stairs. Get your breath back.'],
  },
  {
    key: 'ver_king', name: 'King Edmund Arundell', land: 'counties',
    describe: 'A king in his early seventies with a cultured Cornish lilt. Rich, warm baritone, unhurried and amused, more harbourmaster than monarch. Wry, shrewd, plain-spoken, used to being listened to without having to raise his voice.',
    sample: 'You\'ve come a long way to stand on my carpet. I\'m Edmund. The island\'s mine, as far as these things go: the harbour, the walls, the roads and the arguments. My grandfather charged the first ship that tied up to his quay. He called that tax. So have we.',
    lines: ['Come in. Mind the carpet.', 'Every ship in that harbour pays my roof. Speak plainly.'],
  },
  {
    key: 'ver_capt_penhallow', name: 'Captain Jago Penhallow', land: 'counties',
    describe: 'A soldier of about fifty with a firm Cornish accent. Controlled mid baritone, clipped and economical, every word measured. Guarded, dutiful, proud of his fort, with something held back behind the steadiness.',
    sample: 'Captain Penhallow, and this is Carn Hold. The highest ground on the island, the oldest stone on it, and the only place a raid from the west can\'t get past without my say. The second raid came in under fog. I make sure there isn\'t a third.',
    lines: ['Report, or keep walking.', 'From up here I see a raid before it sees me.'],
  },
  {
    key: 'vh_grace', name: 'Grace Vyvyan', land: 'counties',
    describe: 'A very old woman in her mid eighties, head of a fishing house, refined Cornish accent. Thin, sharp, papery voice, imperious and exact, counts under her breath and hates being interrupted. Dry, unsentimental, quick-witted.',
    sample: 'Forty-one. Don\'t speak, I\'ll lose my count. Forty-two. Forty-three. There. Grace Vyvyan. My father counted these barrels, and his mother before him. A Vyvyan who stops counting gets robbed by the second Tuesday. Now. What do you want?',
    lines: ['Thirty-eight. Thirty-nine. Don\'t speak, I\'ll lose my count.', 'That barrel\'s short. Fill it.'],
  },
  {
    key: 'vh_hugh', name: 'Hugh Carne', land: 'counties',
    describe: 'A thin customs collector in his mid fifties, educated Cornish accent with a nasal edge. Precise, pedantic, sardonic, speaks in tidy sums. Dry and slightly weary, knows nobody likes him and has made peace with it.',
    sample: 'Hugh Carne, Collector of Customs. I weigh it, I gauge it, I stamp it, and I take the king\'s share of it. People like the king\'s share even less than they like me, which is saying something. If the count\'s wrong, somebody is robbing somebody.',
    lines: ['Two hundred and forty gallons, the bill says. We\'ll see.', 'Duty\'s paid at the warehouse, not on the pier.'],
  },
  {
    key: 'vh_kerra', name: 'Kerra Nance', land: 'counties',
    describe: 'A broad, weathered harbour pilot in her mid sixties with a strong Cornish accent. Loud, husky, carrying voice built for shouting over wind, rough and direct, quick to bark orders, fond underneath.',
    sample: 'Kerra Nance. I pilot, and I\'m master of the Guild of the Quay this year, which means every docker with a grievance knows where I stand. I stand here. Nothing moves on this quay unless we move it. Bryok! Not that cleat. The other one!',
    lines: ['Flood in an hour. Mind the bar.', 'Bryok! That\'s a granny knot!'],
  },
  {
    key: 'ver_fish_tegen', name: 'Tegen Hocking', land: 'counties',
    describe: 'A market fishmonger in her mid sixties with a lilting Cornish accent. Bright, sing-song, carrying voice of a woman who has called her stall for forty years. Warm and quick, with worry kept well under the patter.',
    sample: 'Tegen Hocking, and these are the best fish on the island, because the boats tie up right there and I\'m the first stall they reach. Mackerel, bass, a shark if you\'ve the stomach. Buying or selling? I pay more for a good catch than any shop in town.',
    lines: ['Fresh off the boats! Mackerel, bass, a shark if you dare.', 'First stall off the quay, and the best fish on it.'],
  },
  // ---------------------------------------------------------------- the Scarth Highlands
  {
    key: 'sf_elin', name: 'Elin Vaughan', land: 'counties',
    describe: 'A broad, powerful woman of about fifty with a strong North Welsh accent. Booming, chesty voice, competitive and fierce, comic in her exasperation, laughs loudly and argues louder. Skip of a village curling rink.',
    sample: 'Elin Vaughan. Skip of Kelderby\'s rink. Candlemas, we play the Watch at stanes on Coldwater Tarn, and we have lost nine years running. Nine. The Watch has stargazers in it. They do sums. We do shouting, and one of these years the shouting will win.',
    lines: ['Nine years. Don\'t say it, I know how many.', 'Candlemas is coming. I\'m not throwing turnips at the Watch.'],
  },
  {
    key: 'sf_emlyn', name: 'Emlyn Hopkin', land: 'counties',
    describe: 'A young man of about twenty with a soft South Welsh valleys lilt. Gentle, light tenor, earnest and a little breathless, nervous when he has to ask for anything, warm when he talks about his work. An apprentice glass-grinder.',
    sample: 'Emlyn Hopkin. Apprentice to the glass. Every night at ten I show a lamp in the top window. You wouldn\'t think you could see one lamp across the whole valley. You can, if you\'re looking for it. Mind the bench. There\'s glass dust on everything up here.',
    lines: ['Mind the bench. There\'s glass dust on everything.', 'Lady Day my time\'s out. Then I\'m a grinder proper.'],
  },
  {
    key: 'sf_edwin', name: 'Edwin Marner', land: 'counties',
    describe: 'A man of about sixty with a Shropshire border accent. Low, quiet, worn voice, very slow, long pauses, few words. Grieving and gentle, holds himself very still. A father who sits by a frozen tarn.',
    sample: 'Edwin Marner. You\'re not from Kelderby, or you\'d walk round me. They all walk round me. I sit here most days. The tarn goes down further than anyone\'s pole, and it\'s quiet, and I find I don\'t mind the quiet as much as I did. Cold today.',
    lines: ['[sighs] Cold today. Stand on the bank if you like.', 'The tarn\'s quiet. I don\'t mind it quiet.'],
  },
  {
    key: 'sf_hepzie', name: 'Hepzie Barron', land: 'counties',
    describe: 'A tiny old woman in her eighties with a Scottish Borders accent. Thin, reedy, tart voice, quick and sharp, bossy and dry. Tough as the road she lives on, refuses help and gives it anyway.',
    sample: 'Hepzie Barron. Don\'t help. You\'ll put it on wrong. Every cairn on this road has a stone in it for somebody it didn\'t get home. Sheep men, mostly. Snow comes over the shoulder faster than you\'d believe. There. That\'s how a stone sits.',
    lines: ['Don\'t help. You\'ll put it on wrong.', 'Mind the road. Snow comes over the shoulder fast.'],
  },
  {
    key: 'sf_robin', name: 'Robin Pask', land: 'counties',
    describe: 'A young man of about twenty with a soft Welsh border accent. Quiet, low, mumbling voice, shy and guarded, speaks to the floor, short sentences. Flour on everything, carrying something he hasn\'t said.',
    sample: 'Flour\'s up a penny. Father says it\'s the Charter. Father says everything\'s the Charter. I just carry the sacks. Up the ladder, down the ladder, and keep out of the wheel race. You can wait by the door if you like. It\'s quieter by the door.',
    lines: ['Flour\'s up a penny. Father says it\'s the Charter.', 'Mind the sacks. Mill\'s working.'],
  },
  {
    key: 'gethin', name: 'Gethin Vane', land: 'counties', story: true,
    describe: 'A hoist foreman of about fifty with a South Welsh accent. Steady, gruff, warm baritone, practical and unflappable, dry under pressure. Counts in baskets and shifts, looks after his crew, trusts paper more than shouting.',
    sample: 'Gethin Vane. I run the hoist for Harrowgate. Company basket. If you\'re not crew, you\'re cargo, and cargo goes by the stone. Two marks a day and board, Kelderby lads mostly, and Cai Morgan\'s girl, who\'s worth two of them. Mind the posts. I\'ve only got the four.',
    lines: ['Mind the posts. I\'ve only got the four.', 'Rope\'s fine. Rope\'s always fine.'],
  },
  {
    key: 'cai', name: 'Cai Morgan', land: 'counties', story: true,
    describe: 'A big, bearded carter in his mid thirties with a North Welsh accent. Deep, easy, unhurried voice, friendly and wry, slow to anger, talks like a man walking beside a sledge. Plain, steady, devoted to his daughter.',
    sample: 'Cai Morgan. I take things up the mountain and other things down it. Flour up, wool down, and whatever Ilse wants carried that she won\'t say what it is. Sledge is out back. If you want something hauled, I\'ll haul it. If you want it hauled quick, ask the snow.',
    lines: ['Sledge\'s out back. Mind the runners.', 'Up the mountain or down it. I\'m going one of them.'],
  },
  // ---------------------------------------------------------------- the Glass Flats (Tenwells)
  {
    key: 'gf_lark', name: 'Lark Wade', land: 'morrow',
    describe: 'A glazier of about thirty with a flat, dry Lincolnshire accent. Low, husky, laconic voice, deadpan and few-worded, precise about her craft. Singed eyebrows and no patience for cloudy glass.',
    sample: 'Sand makes cloudy glass. Where lightning hits the flats it melts the sand clear as water, and that\'s the glass a lamp wants. The caravans come home by that lamp. Without a good lens it\'s a candle. Mind the bench. It\'s hot, and it stays hot longer than you\'d think.',
    lines: ['Mind the bench, it\'s hot.', 'Clear as water, it has to be. Anything less is sand.'],
  },
  {
    key: 'gf_ivo', name: 'Ivo Wade', land: 'morrow',
    describe: 'A very old mapmaker in his nineties, going blind, with a soft Lincolnshire accent. Thin, papery, gentle voice, slow and exact, every word placed like a cairn. Proud of his work, honest, a little frightened of being wrong.',
    sample: 'Ivo Wade. That\'s my map. Every caravan that crosses the Flats has one, or a copy of a copy. I walked it, every mile, cairn to cairn, when my eyes were good. Forty years ago. I read it with my finger now. My finger still knows where everything is.',
    lines: ['Cairn to cairn. Every mile of it, on foot.', 'Come round to the light side. I see shapes there.'],
  },
  // ---------------------------------------------------------------- the Sunder (Liftwick)
  {
    key: 'lf_marta', name: 'Mireia Puig', land: 'morrow',
    describe: 'A goatherd in her mid forties with a Catalan accent in English. Loud, full, open-air voice that carries across a gorge, warm and stubborn, quick to laugh and quicker to shout at a goat. Proud of her milk.',
    sample: 'Mireia Puig. Those are my goats out there. The best milk in Morrow comes off that slab, grass on floating stone, nothing like it. My grandmother grazed them, and hers, and no Font ever charged her a penny for it. Pere! Pere, you old goat, come here!',
    lines: ['Pere! Pere, you old goat! Not you. The goat.', 'Best milk in Morrow, off that slab. Ask anyone.'],
  },
  {
    key: 'josep_font', name: 'Josep Font', land: 'morrow',
    describe: 'A bridge-keeper of about seventy with a Catalan accent in English. Gravelly, low, slow voice, grumbling and dry, a bad knee in every sentence. Careful, conscientious, carries other people\'s secrets without enjoying it.',
    sample: 'Josep Font. I keep the bridges. That means I splice what the crawlers chew, every morning, before the farmers go over. They chew it for the tar. I\'m one man with one knee and four bridges, and the wind doesn\'t care about any of that. Mind the third plank.',
    lines: ['Mind the third plank. Mind all of them.', 'Rope\'s only as good as the tar on it.'],
  },
  {
    key: 'rosa_vidal', name: 'Rosa Vidal', land: 'morrow',
    describe: 'A skyfarmer of about twenty-five with a soft Catalan accent in English. Quiet, low, measured voice, watchful and wry, the steady one in a reckless family. Speaks gently, notices everything, says less than she knows.',
    sample: 'Rosa Vidal. Pol\'s sister, the one who doesn\'t climb. Everything that goes off the slabs ends up at the foot of the falls, sooner or later. Sky honey\'s in the pots by the door, if you want some. Don\'t knock them. The bees remember who knocked them.',
    lines: ['The falls are loud today. Come round this side.', 'Sky honey\'s in the pots by the door. Don\'t knock them.'],
  },
  // ---------------------------------------------------------------- the taverns and their regulars
  {
    key: 'morwen', name: 'Morwen Tregear', land: 'counties',
    describe: 'A tavern keeper of about sixty in a cliff-climbing village, brisk Cornish fishing-village accent. Sharp, quick, fairly high voice, no-nonsense and practical, superstitious about rope. Keeps the dead climbers\' hooks dusted.',
    sample: 'The Coiled Rope. Hang your rope on the peg, not on the chair. A rope on a chair means somebody\'s going over. Every climmer in Cragsby has drunk here, and every climmer who went over has a hook on that wall. I keep them dusted. Now sit down.',
    lines: ['Rope on the peg, not on the chair.', 'Wind\'s getting up. Nobody goes over the edge today.'],
  },
  {
    key: 'kerensa', name: 'Kerensa Garth', land: 'counties',
    describe: 'An old moorland innkeeper of about eighty with a slow Cornish accent. Deep, smoky, low voice, very unhurried, quietly commanding. Keeps a fire and a secret, and decides things without being asked.',
    sample: 'The Peat Fire. It hasn\'t gone out since my grandmother\'s grandmother lit it. Don\'t put anything on it you want back. The moor\'s a long walk from anywhere, and people come in off it wanting a fire and a story. The fire\'s free. The stories cost a drink.',
    lines: ['Close the door. The moor gets in.', 'Fire\'s lit. Sit by it, not in front of it.'],
  },
  {
    key: 'josstre', name: 'Joss Trewin', land: 'counties',
    describe: 'A moorland shepherd of about sixty with a deep Bodmin Cornish accent. Soft, rumbling bass, slow and gentle, a careful man who takes the old ways seriously. Quiet, kind, a little uneasy about what walks the moor.',
    sample: 'The bell at Carne Cross rang on Tuesday. There\'s no roof on that chapel and no parish under it. I didn\'t go and look who was on the rope. You wouldn\'t either. I\'ve a girl at home and a flock on the hill, and that\'s enough to be going on with.',
    lines: ['Moor\'s quiet tonight. I like it less quiet.', 'Mind the dog under the bench. He\'s had a long day.'],
  },
  {
    key: 'marypol', name: 'Win Polwhele', land: 'counties',
    describe: 'A peat cutter of about fifty with a flat, heavy Cornish moorland accent. Gruff, low alto with a rasp, terse and stubborn, holds grudges for forty years. Blunt, proud, hard-working, softer than she would ever admit.',
    sample: 'Every autumn I cut the widows\' turf. Three houses on the Tor, three loads each, enough for the winter. My mother did it, and hers. Cut it wet, burn it dry, stack it so the wind gets through. This year my back says no, and I\'m not used to it saying anything.',
    lines: ['Cut it wet, burn it dry.', 'My back\'s had a word with me today. Say it quick.'],
  },
  {
    key: 'rafe', name: 'Obed Gedge', land: 'counties',
    describe: 'A very old puntsman in his mid eighties with a broad Norfolk fenland accent. Creaky, wheezy voice, slow drawl, sly humour, a long-practised teller of tall tales. Stubborn, lonely, quietly brave.',
    sample: 'The big ones in the deep drains aren\'t eels. I\'ve said it sober, which is rarer than it sounds. Sixty years I\'ve poled the mere, and my brother before me, and there\'s water out there nobody\'s ever touched the bottom of. Slack water at six. Not before.',
    lines: ['Slack water at six. Not before, whatever they say.', 'Mind your feet. The staithe\'s slick as an eel.'],
  },
  {
    key: 'tilly', name: 'Tilly Brewer', land: 'counties',
    describe: 'A reed cutter of about thirty with a Norfolk fenland accent. Bright, quick, slightly nasal voice, chatty and cross in a cheerful way, full of opinions about drains and the people who won\'t dig them. Mischievous.',
    sample: 'The Levels are going wetter every year. The old drains silt up and nobody\'s paid to dig them out. The Charter says it\'s a county matter. The county says it\'s a Charter road. And I\'m stood up to my knees in it with a sickle, cutting reed for both of them.',
    lines: ['Reeds don\'t cut themselves. More\'s the pity.', 'Mind the bundles. I\'ve only just tied them.'],
  },
  // ---------------------------------------------------------------- the Teeth
  {
    key: 'joan_sabater', name: 'Andreu Sabater', land: 'morrow',
    describe: 'A customs clerk, a woman of about thirty, with a crisp Catalan accent in English. Clear, precise, mid-high voice, ironic and very dry, a bookkeeper\'s exactness even in a pirate\'s cell. Composed, proud, keeps count of everything.',
    sample: 'Andreu Sabater, Assembly customs, Callis. Three months in here. Merrick says two hundred marks. The customs house says it has no line in its books for clerks taken by pirates. I have counted the bars, the days and the rats. The rats are winning.',
    lines: ['Three months. Nobody in Callis has noticed.', 'Assembly customs. Yes, a clerk. I\'ve counted the bars.'],
  },
  {
    key: 'kester_bligh', name: 'Kester Bligh', land: 'morrow',
    describe: 'An old shipwright of about seventy with a broad Devon burr. Booming, rough, hearty voice, talks over his own hammering, absent-minded and gruff, soft about the boys he trained. Has built half the hulls on the islands.',
    sample: 'Kester Bligh. That\'s the Long Shilling, Mattias Crowe\'s, up on the shingle. Spring tide\'s due, and I\'m out of rope and out of wedges. Three coils of good laid rope, Rook\'s from Gullmouth, nothing else. Hand me that. No, the other that.',
    lines: ['Hand me that. No, the other that.', 'Mind the shores. Kick one and she\'s on top of you.'],
  },
  // ---------------------------------------------------------------- Ansbury
  {
    key: 'ush_hext', name: 'Oswin Hext', land: 'counties',
    describe: 'A narrow, grey senior usher in his sixties, educated southern English. Soft, velvety, near-whispering voice, very slow and measured, faintly insinuating. Watchful, patient, polite in a way that makes people uneasy.',
    sample: 'Oswin Hext, Senior Usher. You\'ve been looking at the door for a while. People who look at doors are either lost or curious. You don\'t look lost. Stand at the door. Open it. Close it. Look at nothing. See everything. Then come and tell me.',
    lines: ['Speak quietly. The porch carries.', 'People who look at doors are lost or curious.'],
  },
  {
    key: 'tabitha', name: 'Tabitha Gant', land: 'counties',
    describe: 'The master of the town musicians, a woman of about seventy, educated southern English. Clear, ringing head voice, crisp diction, exacting and brisk, a choirmistress\'s dry humour. Hard to impress, quietly fond.',
    sample: 'If you\'re here for the gurdy, Roley\'s in the cupboard. If you\'re here for me, I\'m busy. This is "Lady Day". Every apprentice learns it first, because a wrong note in it stands out like a cow in church. Again, from the top. And not early.',
    lines: ['A beat early. Again, from the top.', 'If it\'s the gurdy you want, Roley\'s in the cupboard.'],
  },
  {
    key: 'osric', name: 'Osric Penhallow', land: 'counties',
    describe: 'The weighmaster of a market town, a man of about seventy, well-spoken southern English. Thin, nasal, testy voice, clipped and precise, a pedant who believes in his scale. Superior on the surface, honest underneath.',
    sample: 'Every load up the Turnpike is weighed and tolled by the stone. I keep the scale honest. It\'s duller than it sounds, and it sounds dull. The beam is the same beam it\'s been for thirty years, checked against the Ansbury stone. Loads to the yard, not to me. Next load.',
    lines: ['Next load.', 'Loads to the yard, not to me. The scale\'s honest.'],
  },
  {
    key: 'strake', name: 'Hulda Strake', land: 'counties', story: true,
    describe: 'A gate corporal in her mid forties with a flat East Midlands accent. Plain, firm, monotone alto, bored and bureaucratic, writes everything down. Sardonic, incorruptible, unimpressed by anyone without a load.',
    sample: 'Name and load. You haven\'t got a load. Name, then. Toll\'s on the board, outside. Read it on your way, everyone else does. Who, what, how much and whose cart. Most of it\'s turnips. The rest is people who don\'t want it written down.',
    lines: ['Name and load.', 'Toll\'s on the board. Read it on your way.'],
  },
  {
    key: 'perrin', name: 'Perrin Gale', land: 'counties', story: true,
    describe: 'A market trader in her mid thirties with a quick London market accent. Bright, brisk, punchy voice, fast patter, cheerful and sharp-tongued. Knows every price and every piece of gossip on the Turnpike.',
    sample: 'Charter Market. Everything here\'s paid its toll, so everything here costs it. Bread\'s this morning\'s. Don\'t squeeze it, buy it. Bronze from Hollin Ford, wool from the Counties, gossip from all over, and the gossip\'s the only thing I give away.',
    lines: ['Bread\'s this morning\'s. Don\'t squeeze it, buy it.', 'Everything here\'s paid its toll, so it costs it.'],
  },
  {
    key: 'tamsin', name: 'Tamsin Pargeter', land: 'counties', story: true,
    describe: 'A trader of about thirty with a lively Somerset accent. Smooth, honeyed, playful mid voice, quick and friendly, every pleasantry with a sum behind it. Sly, warm, always calculating.',
    sample: 'Buying or selling? I do both. I prefer selling. Miners get paid on fourthday and spend it by fifthday, and the village complains about the miners on fourthday and buys from me on fifthday. I\'ll give you four for it. Five if you stop looking at me like that.',
    lines: ['Buying or selling? I do both. I prefer selling.', 'My prices go down when it rains. It isn\'t raining.'],
  },
  {
    key: 'hob', name: 'Hob Tannet', land: 'counties', story: true,
    describe: 'A carter in his mid fifties with a broad Wiltshire burr. Round, loud, aggrieved voice, earthy and comic, repeats himself when wronged. Stubborn, honest, talks to his ox and expects it to agree.',
    sample: 'Three sacks. I brought three sacks of barley through that gate, and the Weighhouse made it four. I loaded them. I\'ve got the back to prove it. Toll\'s by the stone, and they charge me on four, and the miller pays me on three. All summer. Every carter on this road.',
    lines: ['Mind the ox. He understands more than you\'d think.', 'Barley up the Turnpike, and a toll at every stone.'],
  },
  // ---------------------------------------------------------------- Hollindale and Hagworm Wood
  {
    key: 'maud', name: 'Maud Ashby', land: 'counties', story: true,
    describe: 'A village reeve of about seventy with a Gloucestershire burr. Low, dry, measured voice, short sentences and numbers, very calm. Gets quieter and more polite when angry. Responsible, tired, sharp.',
    sample: 'Maud Ashby. Reeve. Which means when something goes wrong in Hollin Ford, people come and stand where you\'re standing. See the gauge by the bridge? Four fingers this morning. Two on market day. At six the Wetlings go under, and somebody rings that bell.',
    lines: ['Four fingers on the gauge this morning. Mind the frame.', 'Somebody fix that peg. Not you. You\'ll break it.'],
  },
  {
    key: 'kit', name: 'Kit Ashcroft', land: 'counties',
    describe: 'A young feller of about twenty with a light Gloucestershire accent. Quick, bright, slightly hoarse tenor with a nagging cough, cheerful and talkative, honest by accident. Looks up to the old hands.',
    sample: 'Kit Ashcroft. From Hollin Ford, the Ashcrofts with the hens. If you\'ve seen a brown hen called Duchess, she\'s my aunt\'s, and she isn\'t coming back. I came up to the camp for the wages. I stayed for the trees. Mind your head. Timber!',
    lines: ['Timber! No, not that one. That one.', '[coughs] Sorry. Mind the roots, the clearing\'s all roots.'],
  },
  {
    key: 'sefton', name: 'Sefton Garrow', land: 'counties',
    describe: 'An old feller of about eighty with a broad Gloucestershire accent. Loud, gravelly, booming voice of a man who speaks over saws, slow and stubborn, proud of forty years\' work. Gruff, a little too loud for the room.',
    sample: 'Sefton Garrow. You\'ll know my brother if you\'ve been through Hollin Ford. Everybody knows Pell. He makes sure of it. Me, I sharpen. You sharpen, you fell, you sharpen. Forty years of it. Mind the teeth on that saw. They\'re the only thing here sharper than Ide.',
    lines: ['You sharpen, you fell, you sharpen. Forty years.', 'Mind the teeth on that saw. Mind them twice.'],
  },
  {
    key: 'ide', name: 'Ide Marrow', land: 'counties',
    describe: 'A logging camp boss of about fifty with a Forest of Dean accent. Strong, carrying, slightly hoarse voice used to calling falls, brisk and counting. Wry, hard-working, fair, short with time-wasters.',
    sample: 'If you can swing an axe, I can pay you. If you can\'t, mind the stumps. Pit props, elder oak, nine foot, for Harrowgate\'s No. 1 Drift. Forty by the month\'s end. I\'ve counted the stack twice. It hasn\'t grown. Stacks never do, when you look at them.',
    lines: ['Mind the stumps.', 'If you can swing an axe, I can pay you.'],
  },
  // ---------------------------------------------------------------- the Pit and Gullmouth
  {
    key: 'hesk', name: 'Hesketh Dunmore', land: 'counties', story: true,
    describe: 'A mine foreman of about fifty with a Welsh Marches accent, Shropshire with a light Welsh lift. Brisk, quick mid baritone, counts everything in carts and shifts, decent and fair, a joke saved for when it helps.',
    sample: 'Company pays by the cart. Whatever you chip off on your own time is yours. Just not out of my carts. The working\'s straight in and to the right. I\'ve written to Harrowgate about settling ponds twice. They\'ve written back about output twice.',
    lines: ['Mind the carts. They don\'t stop for anybody.', 'Company pays by the cart. Not out of my carts.'],
  },
  {
    key: 'corrie', name: 'Corrie Dunmore', land: 'counties', story: true,
    describe: 'A drift boss in her mid forties with a Shropshire Marches accent. Low, hard, clipped voice, terse and wary, flat and unsmiling. Protective of her crew, keeps her own counsel, thinks about the roof before the village.',
    sample: 'Drift\'s closed to visitors. You look like a visitor. Hesk thinks about the village. I think about the roof over No. 1 Drift. Somebody in this family has to. Shift\'s in an hour, and I\'m a man short, and I\'m not talking about it during the shift.',
    lines: ['Shift\'s in an hour. Lamps on hooks, not on floors.', 'Drift\'s closed to visitors. Mind the rail.'],
  },
  {
    key: 'hester', name: 'Hester Coggin', land: 'counties', story: true,
    describe: 'A lighthouse keeper in her mid eighties with a dry Devon accent. Austere, quiet, flinty voice, slow and deliberate, unsentimental. Lives alone with a lamp and a hard decision, and answers only what she is asked.',
    sample: 'People only climb up here to ask me something. Usually it\'s whether I\'m lonely. I have a lamp that needs trimming every two hours. I don\'t have time to be anything. Oil, and someone awake. That\'s all a light needs. Mind the rail going down.',
    lines: ['Lamp wants trimming within the hour. Say it before then.', 'Mind the stair rail. It\'s older than I am.'],
  },
  // ---------------------------------------------------------------- Morrow: the Strand and the Held
  {
    key: 'vs_aud', name: 'Aud Ravn', land: 'morrow',
    describe: 'A champion rower of about twenty-five with a Scandinavian accent in English. Strong, low, intense voice, terse and physical, a slight shiver in it as if always cold. Fierce, loyal to her crew, impatient with talk.',
    sample: 'Aud Ravn. I stroke the Prow\'s boat. Three Sundown Races, three wins, and I\'d like a fourth. My crew can find Cold Key in any fog. We\'ve raced round it every Sundown since I was fifteen. Nobody touches the boat. Not even you. Especially not you.',
    lines: ['Nobody touches the boat.', 'Cold out, isn\'t it. Stand in the sun if you\'re staying.'],
  },
  {
    key: 'vs_lasse', name: 'Lasse Brekke', land: 'morrow',
    describe: 'A young courier of about twenty with a Scandinavian accent in English. Breathy, strained tenor, urgent half-whisper, frightened but trying to sound steady. Speaks in short gasps, desperate to be believed.',
    sample: 'Hey. You. Not from here. Good. Come here. Closer, I\'m not going to shout. Tell Ketil the crate was light. It was light when they gave it me. Not me. I never touched it. Ketil. Golden Prow. Everyone knows. Tell him it wasn\'t me.',
    lines: ['Hey. You. Closer, I\'m not going to shout.', 'Not from here. Good. Come here.'],
  },
  {
    key: 'vs_sigrun', name: 'Sigrun Tolle', land: 'morrow',
    describe: 'A watch captain of about forty with a Scandinavian accent in English. Dry, flat, unhurried alto, tired and sardonic, reads a report while she talks. Honest in a town that isn\'t, says what she thinks and expects nothing.',
    sample: 'Captain Sigrun Tolle. Sit if you want. Tell me what happened, all of it, and don\'t make it sound better than it was. Nobody on Harbour Isle has seen a thing since my grandmother\'s day. My advice is free, and it\'s this: get on the Sundowner and go home.',
    lines: ['Walk on. Nothing to see. There never is.', 'Sit if you want. I\'m reading.'],
  },
  {
    key: 'hd_ebba', name: 'Ebba Brack', land: 'morrow',
    describe: 'A fell cheesemaker of sixty-two with a broad Cumbrian accent. Strong, deep, earthy voice, slow and wry, proud of her mother\'s trade. Blunt, tough, quick to laugh at herself, worried about her roof.',
    sample: 'Ebba Brack. That cave has aged Brack cheese for a hundred years. The garrison at Northgate takes every round I make, every winter, at the price my mother set, and the lads on the wall eat it till spring. I\'m sixty-two. I can still turn a round. I can\'t fight a troll.',
    lines: ['Ewe\'s milk and a cold cave. That\'s Brack cheese.', 'Mind the dog. She doesn\'t hold with strangers.'],
  },
];
