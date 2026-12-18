import type { VoiceCast } from '../soundBank';

// Voices for townsfolk, batch 8 (data/soundBank.ts, `npm run sounds`): the land clerks, Gullmouth's Merchants'
// Hall, quay and castle, Skua Rock, Hookness, the Mirador and the Teeth, the Verandah quarry gang, and Ambry.
// Skipped, as children (ElevenLabs won't design a child's voice): Pip Fenwick (sickleSide.ts, age 0.05, height 0.8),
// the Quay lad (gullmouthQuay.ts, height 0.82, waiting for his da), and Nico, the boy at the fountain (ambryPiazza.ts,
// age 0.05). Dory Penhale ("the boy" on the Rock, age 0.1 but full height, doing time) and Kit Jago (age 0.1, on the
// quarry gang) are cast as young men of about twenty. The two Crane porters, the two Net menders and the two Quarry
// guards share a name, so each pair shares a voice.
export const CAST_8: VoiceCast[] = [
  // ---- The Charter's land clerks
  {
    key: 'land_joan', name: 'Isot Pike', land: 'counties',
    describe: 'A woman in her late forties with a Wiltshire burr. Bright, round, slightly breathy mezzo, brisk and chatty; a land agent who has said the same prices a thousand times and still likes saying them. Friendly, practical, a touch pushy.',
    sample: 'The Charter\'s land book. Lots to build on, a cottage by the brook, rooms by the week. A lot is ninety-nine years, which is longer than you or me. Build what you like on it. Just don\'t go off for three months, or it lapses and I let it again.',
    lines: ['The Charter\'s land book. Lots, rooms, and a cottage by the brook.', 'Ninety-nine years on a lot. That\'s longer than either of us.'],
  },
  {
    key: 'land_thomas', name: 'Thomas Ashdown', land: 'counties',
    describe: 'A bearded man of about fifty with an East Midlands accent. Flat, nasal, unhurried baritone that barely rises or falls; a clerk in the capital who has seen every kind of buyer and is impressed by none. Dry, patient, faintly bored.',
    sample: 'Land clerk, Guild Ward. Lots to build on, by every Post town. Rooms in the towns by the week. Inns on the roads, if you live on the road. Pay at the door, up to four weeks ahead. No, I can\'t hold one for you. Nobody can hold one.',
    lines: ['Land book. Lots by the year, rooms by the week. Which is it?', 'No, I can\'t hold one for you. Nobody can hold one.'],
  },
  {
    key: 'land_peter', name: 'Peter Vosper', land: 'counties',
    describe: 'A man in his mid-sixties with a soft Devon accent. Wheezy, slightly reedy voice with a clerk\'s careful diction, slow and fussy; a harbour clerk who likes a form filled in properly. Kindly enough, pedantic to the bone.',
    sample: 'Peter Vosper, clerk to the harbourmaster. He does the ships. I do the land book, the dues, the berths, and whatever he hasn\'t time for, which is most of it. Rooms, lots, the cottage up at Wendside. All properly entered. Sign there, and print under it.',
    lines: ['Harbourmaster\'s at the boats. I keep the land book. What\'s wanted?', 'Sign there, and print it underneath. Properly, now.'],
  },
  {
    key: 'land_nell', name: 'Nell Grainger', land: 'counties',
    describe: 'A woman in her mid-thirties with a Lancashire accent. Quick, chirpy, slightly nasal voice, fast-talking and efficient; a company office clerk who answers three questions before you\'ve finished one. Cheerful, loyal to the company, nobody\'s fool.',
    sample: 'Company office. Wages on a Friday, at that window, not this one. This one\'s the land book: lots, rooms, inns on the roads. The company doesn\'t mind who builds round the Works, so long as they buy their stone at the yard. Which is ours.',
    lines: ['Company office. Wages are Friday, at the other window.', 'Land book\'s this side. Lots, rooms, inns. Stone from our yard.'],
  },
  {
    key: 'land_marti', name: 'Marti Coll', land: 'counties',
    describe: 'A bearded man in his mid-forties with a Catalan accent in English. Soft, dry, slightly husky baritone, unhurried, with a sardonic lift at the end of sentences; an Assembly clerk keeping the Charter\'s book in Morrow. Courteous, wry.',
    sample: 'The Assembly lets lots on the Charter\'s terms, by treaty. Same price, same lease, same book. The Charter writes it, I copy it, and the Assembly pays my wages for the copying. If you want stone and timber, I sell that too, at Assembly prices, which are better.',
    lines: ['Morrow lots, Counties lots. Same book, same price.', 'The Charter writes the book. I copy it. The Assembly pays me.'],
  },
  // ---- Gullmouth: the Merchants' Hall
  {
    key: 'hall_josiah', name: 'Josiah Penhale', land: 'counties',
    describe: 'A man in his mid-sixties with a soft Cornish accent. Thin, dry, careful tenor, quietly precise, a clerk who reads every word twice; polite and a little too smooth, with something tight held under it. Never raises his voice.',
    sample: 'The Merchants\' Hall. Contracts, cargoes, and the Exchange book, the same one Morwenna keeps on the quay. Every cargo through the west gate is written down here twice, once for the Charter and once for us. The Charter\'s copy is usually shorter.',
    lines: ['Sign there. And there. The Hall keeps a copy of everything.', 'Same book as the quay\'s. Buying or selling?'],
  },
  {
    key: 'hall_harriet', name: 'Harriet Combe', land: 'counties',
    describe: 'A woman in her mid-forties with a Gloucestershire accent. Strong, warm, slightly gravelly alto, plain-spoken and quick to the point; a wool factor who weighs everything by hand and argues for a living. Frank, shrewd, a little aggrieved.',
    sample: 'Harriet Combe, factor. Hides, pelts, wings, silk if you\'ve got it. I pay better than the stalls, and worse than I\'d like. It all goes out on the Rose to Callis and comes back as cloth at four times the price. I\'ve asked the Hall for a weaving shed for eleven years.',
    lines: ['Hides, pelts, silk. I\'m buying, and I pay better than the stalls.', 'Callis sends it back as cloth at four times the price.'],
  },
  {
    key: 'hall_thomas', name: 'Thomas Varcoe', land: 'counties',
    describe: 'A bearded man in his mid-fifties with a Plymouth accent. Brisk, rattling, mid-pitched voice, fast and fluent, a ship\'s agent who talks in tonnage and tides; confident, sharp, never quite still. Not cheap, and proud of it.',
    sample: 'Thomas Varcoe. Cargo for berths, berths for cargo. The carrack on the north jetty is the Lantern Rose, waiting on Corlett\'s wine. The galleon at anchor is the Charter\'s, and she anchors so she needn\'t pay dues. If you\'ve something to ship, I\'m not cheap and I\'m not slow.',
    lines: ['Cargo for berths, berths for cargo. What have you got?', 'The Rose sails when Corlett\'s wine comes. Not a day before.'],
  },
  {
    key: 'hall_edmund', name: 'Edmund Lusk', land: 'counties',
    describe: 'A heavy man in his mid-seventies with a broad Cornish accent. Big, fruity, wheezing bass with a chuckle in it, loud and theatrical; a pilchard merchant who haggles for sport and plays the injured party. Pompous, stubborn, secretly enjoying himself.',
    sample: 'Edmund Lusk. Forty barrels of Gullmouth pilchards, and that woman wants ten marks a barrel. Ten! I\'ve bought better pilchards off a cat. Nine and a half, I said on Monday, and nine and a half I say now. My wife says I\'m robbed every time I buy anything.',
    lines: ['Nine and a half a barrel, and not a farthing more.', 'I\'ve bought better pilchards off a cat. Tell her.'],
  },
  {
    key: 'hall_agnes', name: 'Rosina Treloar', land: 'counties',
    describe: 'A dark-haired woman of about fifty with a quick Cornish accent. Light, tart, bright alto, fast and amused, every sentence a counter-offer; a fish merchant who knows exactly what her barrels are worth. Sharp-tongued, warm underneath, enjoying the fight.',
    sample: 'Rosina Treloar. Forty barrels of the best pilchards on the coast, and Edmund offers nine and a half. Nine and a half! He\'d pay ten for worse in Saltpenny and thank them for it. Ten, and I\'ll throw in the barrels. That\'s my last word, till my next one.',
    lines: ['Ten a barrel, and I\'ll throw in the barrels.', 'Then Edmund can eat them himself. Best pilchards on the coast.'],
  },
  // ---- Gullmouth: the beach, the Mewstones, Gull Castle
  {
    key: 'boat_dan', name: 'Dan Ruddle', land: 'counties',
    describe: 'A weathered man of about seventy with a broad North Devon accent. Hoarse, hearty, carrying voice, salt-roughened, slow and cheerful; a boatman who has shouted along the same beach every morning for fifty years. Teasing, kindly, fond of his boats.',
    sample: 'Dan Ruddle. Boats by the hour, five marks, and you bring her back with both oars. Pull, and she goes. Back the oars, and she comes back. Don\'t stand up in her. Everybody stands up in her. She\'s never sunk, mind. I know, because I\'ve been in her every time.',
    lines: ['Boats! By the hour! Bring her back with both oars.', 'Mind the oars, they\'re older than you. And don\'t stand up in her.'],
  },
  {
    key: 'bolitho', name: 'Walt Bolitho', land: 'counties',
    describe: 'An old crofter in his mid-seventies with a broad West Cornish accent. Deep, slow, gravelly voice, long pauses, every word weighed; a man alone on an island with his sheep and his opinions. Suspicious of strangers, dry, quietly superstitious.',
    sample: 'Walt Bolitho. Nobody walks up from the Mewstones unless they want something, or they\'re lost. Nine stones on the headland, and one\'s been down since my grandfather\'s day. Don\'t sit on the flat one in the middle. I don\'t know why. Nobody does. You just don\'t.',
    lines: ['Shut the fold gate behind you. The sheep know when it\'s open.', 'Nobody walks up here unless they want something. Or they\'re lost.'],
  },
  {
    key: 'gc_edith', name: 'Edith Penberthy', land: 'counties',
    describe: 'A woman of about sixty with a Cornish accent worn flat by years of command. Low, firm, clipped alto, few words and no wasted breath; a garrison captain eight men short and tired of writing letters about it. Dry, wry, steady as a wall.',
    sample: 'Edith Penberthy, captain. The Charter pays for thirty of us. There are twenty-two. The other eight are in Ansbury\'s ledgers, drawing pay. We walk the wall, watch the harbour mouth, and pull drunks off the quay before the tide does. I\'ve written twice.',
    lines: ['Wall, gate, harbour. In that order.', 'Customs? The Toll Office is on the quay. Toll Office? Sit down.'],
  },
  {
    key: 'gc_simon', name: 'Simon Teague', land: 'counties',
    describe: 'A man of about fifty with a soft Somerset accent. Thin, fussy, slightly nasal tenor, quick and precise, a steward who counts under his breath; harried, pedantic, honest to the last candle. Keeps copies of everything and says so.',
    sample: 'Simon Teague, steward. Hall, stores, books. Mostly books. Two hundred candles a month, and I can tell you where every one of them went. Eight men short, paid in full. I have both letters, and the replies. There were no replies. If it isn\'t written down, it didn\'t happen.',
    lines: ['Two hundred candles a month. Two hundred. I count them.', 'If it isn\'t written down, it didn\'t happen. What can I find?'],
  },
  {
    key: 'gc_kit', name: 'Kit Hocking', land: 'counties',
    describe: 'A young man of about thirty with an easy Cornish accent. Light, lazy, good-humoured baritone, a slow drawl, a gate guard with nothing to guard; cheeky, unbothered, still sore about a pie. Leans on every word like it\'s a wall.',
    sample: 'Kit Hocking, garrison. I stand the gate. Castle\'s open in the day, so mostly I stand it for the look of the thing. A pork pie, still warm. I set it down for one breath, and a gull ate the lot on the harbour tower, watching me. Don\'t laugh. The captain laughed.',
    lines: ['Castle\'s open in the day. Mind the stairs.', 'No, I haven\'t seen a gull take a whole pie. Ask me tomorrow.'],
  },
  // ---- Harrowgate Works; Hookness on the Sickle
  {
    key: 'dora', name: 'Dora Hurst', land: 'counties',
    describe: 'A sturdy woman in her mid-fifties with a West Yorkshire accent. Warm, earthy, slightly husky alto, unhurried and plain, a potter used to the heat of a kiln; dry humour, patient hands, no time for company men.',
    sample: 'Dora Hurst. Pots for you, crucibles for the company. Stack the kiln full, brick up the door, fire it two days and a night, and let it cool three. Open it too soon and it all cracks. Most things are like that. The company buys at its price. I sell crocks at mine.',
    lines: ['Mind the racks. Wet clay remembers fingers.', 'Kiln\'s drawing well today. Pots for you, crucibles for the company.'],
  },
  {
    key: 'ida', name: 'Ida Coulter', land: 'counties',
    describe: 'A small woman in her mid-eighties with a soft North Yorkshire coast accent. Low, frail, steady voice, slow and grave, long breaths between sentences; she keeps the chapel and the list of the drowned. Gentle, unflinching, quietly certain.',
    sample: 'Ida Coulter. I keep the chapel, and the tally: every soul Hookness has given the sea, and the ones the sea gave back. The tower rang the boats home in fog for three hundred years. Sit, if you like. Most people don\'t. They see how long the list is.',
    lines: ['Every name in the tally was somebody\'s.', 'Sit, if you like. Most people don\'t. They see how long the list is.'],
  },
  {
    key: 'bram_ellery', name: 'Bram Ellery', land: 'counties',
    describe: 'A big man in his mid-forties with a Northumbrian accent. Deep, rough, wind-cracked baritone with burred r\'s, short sentences and long silences; a harpooner who lost his brother to the ice. Hard, laconic, grief kept under the skin.',
    sample: 'Bram Ellery. I throw the iron. Twenty years. My brother Alf went through the ice off the west horn, and some nights I\'d swear the bell rings in his time. Fog\'s coming. You can taste it. When it\'s down, you come in by the sound of the surf, and you hope.',
    lines: ['Fog\'s coming. You can taste it.', 'Twenty years I\'ve thrown iron. The sea\'s thrown more.', 'Mind the ice off the west horn. It took Alf.'],
  },
  {
    key: 'tobias_gunn', name: 'Tobias Gunn', land: 'counties',
    describe: 'A broad, bearded man of about fifty with a Teesside accent. Low, clipped, guarded voice, flat and heavy, a foreman who talks to keep people away from his work; terse, tired, with something to hide. Gets shorter the closer you stand.',
    sample: 'Tobias Gunn. I run the pots. Don\'t touch the pots. Blubber in, oil out, casks in the yard for Annis to count. Keep the fires up and nobody loses a hand. My mother\'s name is in the chapel tally. That\'s the Sickle for you. It takes, and you keep working.',
    lines: ['Keep the fires up. Don\'t touch the pots.', 'Mind the pots. They don\'t mind you.', 'Casks in the yard are counted. Leave them be.'],
  },
  // ---- Morrow: the Teeth and the Mirador
  {
    key: 'hob_merrick', name: 'Hob Merrick', land: 'morrow',
    describe: 'A man in his mid-fifties with a South Wales accent. Rich, rolling, rum-warmed baritone, unhurried, with a grin you can hear; an outcast pirate captain holding a ruined fort with forty men who can\'t go home. Genial, shrewd, dangerous when quiet.',
    sample: 'Hob Merrick. This is my key, these are my walls, and that\'s my rum. The Table cast me out for taking a Brethren prize. Nobody told the sea. I\'ve forty men here born in Callis, and not one of them can go home. Look at the view all you like. It\'s free. The rum isn\'t.',
    lines: ['My key, my walls, my rum. Look at the view all you like.', 'The Table cast me out. Nobody told the sea.'],
  },
  {
    key: 'gert_vosse', name: 'Gert Vosse', land: 'morrow',
    describe: 'A gaunt woman of about eighty with a Flemish accent. Hollow, rasping, smoke-dried voice, slow and flat, a beacon keeper alone on a rock for decades; bitter, guilty, unwilling to be looked at. Speaks as if every word costs her wood.',
    sample: 'Gert. I keep the beacon on Smoke Key. Wood\'s low. Wood\'s always low. Somebody pays me, I light it. Somebody pays me more, I shutter it. Every light on this coast is a lie to somebody. Don\'t look at me like that. You\'ve not sat up here in the dark.',
    lines: ['Every light\'s a lie to somebody.', 'Smoke Key. Nobody comes out here for the view.', 'Mind the rocks. They\'ve had better boats than yours.'],
  },
  {
    key: 'clara_ferrer', name: 'Clara Ferrer', land: 'morrow',
    describe: 'A young woman in her late twenties with a Catalan accent in English. Low, slightly rough, tired voice, quiet and halting, a woman who sleeps out on a bench to look at the house she lost; guarded, proud, gentle once trusted.',
    sample: 'I\'m not doing any harm. I come up after dark and sit, and I go before Teresa\'s up. That one there, the long deck, was ours. The Ferrers. My father lost it at cards, and then lost it again to the bank, and I was nine. You can see the whole bay from here.',
    lines: ['That one was ours. The long deck.', 'You can see the whole bay from here. We used to.', 'I\'m not doing any harm. I only come up to look.'],
  },
  {
    key: 'teresa_mas', name: 'Teresa Mas', land: 'morrow',
    describe: 'A polished woman of about fifty with a Catalan accent. Smooth, warm, well-modulated mezzo, brisk and persuasive; an agent selling old family houses for people who would rather not watch. Tactful, practical, kind in a businesslike way.',
    sample: 'Teresa Mas. I sell the houses on the Mirador for the families that built them, the ones who\'d rather not be here when someone else buys. The empty ones stand open. Go in, walk round, stand on the deck. Then come and talk to me about money.',
    lines: ['The empty houses are open. Go in, look all you like.', 'Every house up here has a deck. I only sell the decks.'],
  },
  {
    key: 'bernat_roig', name: 'Bernat Roig', land: 'morrow',
    describe: 'A very old man of about ninety with a Catalan accent. Deep but thinning, tremulous voice, slow and dignified, the last of a shipowning family who watches the bay every evening; proud, courteous, gently lost in the past.',
    sample: 'Bernat Roig. Eleven ships, once. Salt from the Keys, wine from the Amberwold, Counties wool the other way. My grandfather built this house so he could watch them come in. Black hull, white band, my colours at the main. You\'d know her if you saw her.',
    lines: ['Eleven ships, once. My grandfather watched them from this deck.', 'Teresa\'s showing houses again, then. Look all you like.'],
  },
  {
    key: 'nina_vidal', name: 'Nina Vidal', land: 'morrow',
    describe: 'A wiry woman of about seventy with a Catalan accent. Husky, smoky, quick voice that jumps between irritation and delight; a painter who has painted the same view for thirty years and still calls it wrong. Funny, impatient, warm-hearted.',
    sample: 'Nina Vidal. I paint the view. I\'ve painted it every day for thirty years and I haven\'t got it yet. In the morning the light comes off the river first, then the roofs, and by the time I\'ve mixed the river the roofs have gone. Don\'t say it\'s lovely. It isn\'t finished.',
    lines: ['Don\'t stand in my light. Or do. It\'s wrong anyway.', 'Don\'t say it\'s lovely. It isn\'t finished.'],
  },
  // ---- Skua Rock, and Jenna on Gullmouth's fish quay
  {
    key: 'amos_kitto', name: 'Amos Kitto', land: 'counties',
    describe: 'A very old man of about ninety with a Cornish accent. Thin, papery, rasping voice, slow, with a dry chuckle; eleven years a convict, patient as stone, sly and fatalistic. Talks like a man with all the time in the world, because he has.',
    sample: 'Eleven years I\'ve been here. You learn the sound of every pipe in the place. I took the Charter\'s pay chest off the Ansbury road, with three others. The others are dead. I spent the money on a boat that sank. Some men are lucky. I wanted to see what it was like.',
    lines: ['Wind\'s backing south. You can smell the town.', 'Eleven years. You learn the sound of every pipe.', 'Don\'t stand so close to the bars. The tower\'s watching.'],
  },
  {
    key: 'dory_penhale', name: 'Dory Penhale', land: 'counties',
    describe: 'A young man of about twenty with a Cornish accent. Light, earnest, slightly unsteady tenor, quick and eager to be liked; a fishwife\'s son doing time for his uncle\'s theft and trying to be brave about it. Anxious, sweet-natured, homesick.',
    sample: 'Dory Penhale. They let you write letters, did you know? One a month. But the warden reads them, and I don\'t want the warden reading what I put to my mam. She\'s on the fish quay at Gullmouth. You can\'t miss her. She\'s the loud one. She gives everyone a fish.',
    lines: ['My brother did six years here. Six.', 'Mam\'s on the fish quay at Gullmouth. She\'s the loud one.'],
  },
  {
    key: 'saul_brack', name: 'Saul Brack', land: 'counties',
    describe: 'A big, scarred man in his mid-fifties with a hard Hull accent. Rasping, heavy, bitter baritone, slow and menacing, a pirate captain who lost his ship to an informer and has had eight years to brood. Proud, resentful, never forgets.',
    sample: 'Brack. Captain Brack, of the Gannet, when there was a Gannet. A revenue cutter took us off the Teeth in fog. Somebody told them where we\'d be, and that somebody had my ship within the week. I\'ve had eight years to work out who. I don\'t need eight more.',
    lines: ['Look at the water. I had a ship on that water.', 'Ned Vey owes me a ship. Tell him I said so.', 'Keep off my bench in the yard and we\'ll get on.'],
  },
  {
    key: 'mags_tregear', name: 'Mags Tregear', land: 'counties',
    describe: 'A woman in her mid-forties with a low Cornish accent. Smoky, quiet, confiding voice, slow and amused, a forger who talks like she\'s letting you in on something; sly, steady, utterly unrepentant. Never louder than the next cell needs.',
    sample: 'Mags Tregear. I did the Assembly\'s seal for eleven months before anyone noticed, and they only noticed because I spelled Callis wrong on purpose, to see if they would. They didn\'t. Somebody else did. Steady hands. That\'s all it ever was.',
    lines: ['Steady hands. That\'s all it ever was.', 'The warden signs like a hen walking. I\'d know.', 'Keep your voice down. The tower has ears.'],
  },
  {
    key: 'ruth_ashdown', name: 'Ruth Ashdown', land: 'counties',
    describe: 'A grey-haired woman of about sixty with a Lincolnshire accent. Cool, level, measured alto, slow and exact, never raised; a prison warden who runs an island by routine and has made her peace with every hard thing she does. Stern, fair, unmovable.',
    sample: 'Ruth Ashdown, warden. Work, sleep, and keep your hands where the tower can see them, and you\'ll go home on the Tern. Seven have tried to leave early. Three the current took, two we fished out. Nobody leaves early. Not by my hand, and not by the sea\'s.',
    lines: ['Count them in, count them out.', 'Nobody leaves early. Not by my hand, and not by the sea\'s.', 'Keep your hands where the tower can see them.'],
  },
  {
    key: 'nance_pollard', name: 'Nance Pollard', land: 'counties',
    describe: 'A heavy-set woman in her mid-forties with a Black Country accent. Loud, flat, nasal voice, blunt and quick, a sergeant who has said the same three rules on the same jetty for years; brusque, unshockable, not unkind. Hates repeating herself.',
    sample: 'Sergeant Pollard. Supply boat comes and goes from Gullmouth, and so do visitors on it, with the warden\'s leave. No landing without leave. Nobody past the gate without a guard. And nobody swims. Supply boat\'s the only boat that comes back.',
    lines: ['No landing without leave. Let\'s see your papers.', 'Supply boat\'s the only boat that comes back. Remember that.'],
  },
  {
    key: 'will_yelland', name: 'Will Yelland', land: 'counties',
    describe: 'A young man of about twenty-five with a Devon accent. Clear, stiff, slightly strained tenor, trying to sound harder than he is; a new prison guard who repeats the rules because they make him feel safe. Earnest, wary, polite underneath.',
    sample: 'Lights out at nine. Your door\'s barred till six. Walk on the left of the line on Broadway, and don\'t talk to Brack. That\'s it. That\'s all of it. I don\'t say it twice, so don\'t ask me to. Please.',
    lines: ['Walk on the left of the line.', 'Lights out at nine. I don\'t say it twice.', 'And don\'t talk to Brack.'],
  },
  {
    key: 'jenna_penhale', name: 'Jenna Penhale', land: 'counties',
    describe: 'A broad woman of about sixty with a strong Cornish accent. Big, brassy, carrying voice made for shouting fish prices over a quay; warm, quick, nosy, a laugh close to the surface and worry under it. A mother first, a fishwife second.',
    sample: 'Mackerel, herring, a bit of skate if you\'re brave! Jenna Penhale. Everyone on the quay knows me, and the ones that don\'t can hear me. My Dory\'s out on the Rock. He always says the food\'s all right. He\'s lying. He always says the food\'s all right.',
    lines: ['Mackerel, fresh off the boat! Skate, if you\'re brave!', 'You\'ve been out to the Rock. I can see it on you.'],
  },
  // ---- Gullmouth quay at work
  {
    key: 'gq_porter1', name: 'Crane porter', land: 'counties',
    describe: 'A big, broad man of about forty with a Bristol accent. Deep, booming, breathless voice, grunting between words, a dock porter halfway through a lift; jokey, loud, good-natured, always complaining about his legs. Shouts by habit.',
    sample: 'Lift with your legs, they said. My legs have opinions. That\'s wine in there, not turnips, so lower away. Gently. Gently! Two more off this one and it\'s dinner, and if anyone touches my pasty before then I\'ll have them off the end of the quay.',
    lines: ['Lift with your legs, they said. My legs have opinions.', 'Mind the hook! That\'s wine in there, not turnips.'],
  },
  {
    key: 'gq_cooper', name: 'Cooper', land: 'counties',
    describe: 'A bearded man of about sixty with a Dorset accent. Slow, rich, rumbling bass, measured like hammer strokes; a cooper who thinks in staves and hoops and turns everything into a proverb. Calm, patient, quietly proud of his trade.',
    sample: 'A barrel\'s only as good as its worst stave. You can have eleven good ones and one bad, and the whole lot leaks. Hoops, hoops, always more hoops. Every boat in this harbour wants barrels, and every one of them wants them yesterday.',
    lines: ['A barrel\'s only as good as its worst stave.', 'Hoops, hoops, always more hoops. Mind the shavings.'],
  },
  {
    key: 'gq_nets1', name: 'Net mender', land: 'counties',
    describe: 'An old woman of about eighty with a soft Cornish accent. Gentle, creaky, sing-song voice, slow and rhythmic like a needle going in and out; a net mender who has worked this quay all her life. Patient, homely, quietly wise.',
    sample: 'Every hole in a net is a fish you didn\'t catch. My mother mended nets on this quay, and her mother too, and I\'ve mended the Patience\'s nets more times than she\'s been to sea. She tears them on the Jawbones. They all do. Hand me that twine. No, the tarred one.',
    lines: ['Every hole in a net is a fish you didn\'t catch.', 'My mother mended nets on this quay. Her mother too.'],
  },
  {
    key: 'gq_crier', name: 'Fish crier', land: 'counties',
    describe: 'A young woman of about thirty with a sharp Cornish accent. High, piercing, nasal voice pitched to cut across a crowded quay, quick and singsong when crying her wares; cheeky, bold, tireless. Even talking quietly she sounds like she\'s selling.',
    sample: 'Mackerel! Fresh in! Mackerel! Crab, two for a mark, live crab! Sprats for the fire! You\'d not believe what the boats brought in this morning. I\'d not believe it either, and I saw it. Two for a mark, and I\'ll pick you the lively ones.',
    lines: ['Mackerel! Fresh in! Mackerel!', 'Crab, two for a mark! Live crab!', 'Sprats for the fire! Get them while they jump!'],
  },
  {
    key: 'gq_rope', name: 'Harbour hand', land: 'counties',
    describe: 'A wiry man of about thirty-five with a Kentish accent. Even, unhurried, low tenor, quiet and practical, a harbour hand who talks while his hands keep coiling; calm, superstitious about rope, mildly amused by landsmen.',
    sample: 'Coil it with the sun, never against it. Against it, and she kinks on you when you need her, and you always need her. Wren\'s due back on the tide, and she\'ll want a line thrown proper, not like last week. I\'m not saying who. Everyone knows who.',
    lines: ['Coil it with the sun, never against it.', 'Wren\'s due back on the tide. Mind the lines.', 'Step over the rope, not on it.'],
  },
  // ---- The Verandah quarry gang
  {
    key: 'qg_0', name: 'Hob Treleaven', land: 'counties',
    describe: 'A bearded man of about forty-five with a Cornish accent. Hoarse, low, hushed voice, a quick glance in every word, a quarry convict who talks out of the side of his mouth; wary, sardonic, streetwise. Never looks up from the stone.',
    sample: 'Don\'t look at the guards. They like it when you look. Keep your head down and your pick going, and they forget you\'re there. That\'s the trick of it. Every stone you break is time off, so break them slow enough to last and fast enough to count.',
    lines: ['Don\'t look at the guards. They like it when you look.', 'Keep your pick going. They forget you\'re there.'],
  },
  {
    key: 'qg_1', name: 'Silas Penhaul', land: 'counties',
    describe: 'A lean man of about forty with a Devon accent. Tired, soft, flat voice with a slow count in it, a convict who measures his sentence in blocks of stone; resigned, gentle, clinging to small arithmetic. Sighs between sentences.',
    sample: 'Six more blocks and I\'m a day closer. I worked it out the first week. So many blocks a day, so many days a season, and then the gate. My back was young when I came here. Now it counts with me. Six more. Then five.',
    lines: ['Six more blocks and I\'m a day closer.', 'I worked it out the first week. Blocks to days. Days to the gate.'],
  },
  {
    key: 'qg_2', name: 'Tamsin Rowe', land: 'counties',
    describe: 'A woman of about thirty-five with a Herefordshire accent. Bright, dry, slightly husky voice, quick and rueful, a horse thief who tells her own story as a joke before anyone else can; cheeky, tough, laughing at herself.',
    sample: 'Stole a horse. Wrong horse. The mayor\'s. It was a good horse, mind, the best I ever sat on, and it took them two days to catch me. The stone doesn\'t care what you did. It just sits there being heavy. Same as the mayor, now I think of it.',
    lines: ['Stole a horse. Wrong horse. The mayor\'s.', 'The stone doesn\'t care what you did. It just sits there.'],
  },
  {
    key: 'qg_3', name: 'Ezra Curnow', land: 'counties',
    describe: 'A grizzled man of about sixty with a Lancashire accent. Deep, slow, worn bass, every word a lift; a long-serving convict whose back gave out before his sentence did. Mournful, patient, grimly funny about his own body.',
    sample: 'My back was young when I came here. It\'s older than me now. I swing, and the stone breaks or it doesn\'t, and either way the bell goes at seven. Same tomorrow. Same the day after. You learn not to count. Counting\'s for the young ones.',
    lines: ['My back was young when I came here. Older than me now.', 'Swing, and wait for the bell. That\'s the whole day.'],
  },
  {
    key: 'qg_4', name: 'Kit Jago', land: 'counties',
    describe: 'A young man of about twenty with a London accent. Quick, cocky, slightly nasal tenor, too loud for where he is, a young convict pretending the quarry doesn\'t frighten him; restless, mouthy, jittery underneath.',
    sample: 'The stone doesn\'t care what you did, does it? Good, cos I didn\'t do nothing. Well. Not much. Six more blocks and I\'m a day closer, that\'s what Silas says. Silas can count. I can\'t be bothered. I\'ll be out before him anyway, you watch.',
    lines: ['The stone doesn\'t care what you did. Lucky for me.', 'Six more blocks and I\'m a day closer. Silas worked it out.'],
  },
  {
    key: 'qg_5', name: 'Morwen Hext', land: 'counties',
    describe: 'A rawboned woman of about forty with a Cornish accent. Low, flat, hard voice, curt and cold, a quarry convict who has stopped expecting anything; unfriendly, watchful, unimpressed by everyone. Short sentences, no warmth spent.',
    sample: 'Don\'t look at the guards. They like it when you look. And don\'t look at me either, I\'m working. Everyone on this gang has a story about a horse or a mayor or a bad night. I haven\'t. I\'ve got stone, and a bell at seven, and that\'s all I want.',
    lines: ['Don\'t look at the guards. Don\'t look at me either.', 'I\'ve got stone and a bell at seven. That\'s plenty.'],
  },
  {
    key: 'qg_6', name: 'Abel Spargo', land: 'counties',
    describe: 'A huge, bearded man of about forty-five with a Staffordshire accent. Soft, deep, slow voice, oddly gentle for his size, a convict who swings a pick like it weighs nothing; simple-spoken, mild, mournful. Never in a hurry.',
    sample: 'Six more blocks and I\'m a day closer. That\'s what they tell me. I don\'t mind the stone. The stone and me understand each other. It\'s the quiet at night I mind. My back was young when I came here. So was I. Pass us the wedge, would you.',
    lines: ['Six more blocks and I\'m a day closer. I don\'t mind the stone.', 'My back was young when I came here. So was I.'],
  },
  {
    key: 'qg_7', name: 'Josiah Bray', land: 'counties',
    describe: 'A man of about fifty with a broad Norfolk accent. Slow, droll, sing-song drawl, a convict who tells everything as a tall tale; mild, wry, unhurried, faintly amused by his own bad luck. Pauses for a laugh that doesn\'t come.',
    sample: 'The stone doesn\'t care what you did. That\'s a comfort, that is. Nobody out here asks. The guards don\'t care either, so long as you swing. Mind your feet, now. The chips fly further than you\'d think. I\'ve a scar to prove it, and a story to go with it.',
    lines: ['The stone doesn\'t care what you did. That\'s a comfort, that is.', 'Mind your feet. The chips fly further than you\'d think.'],
  },
  {
    key: 'qg_guard1', name: 'Quarry guard', land: 'counties',
    describe: 'A thickset man of about forty with an Essex accent. Hard, barking, nasal voice, loud and bored, a Charter watchman on a quarry rim with nothing to do but shout; impatient, sour, enjoying his small power.',
    sample: 'Keep swinging. Nobody sits till the bell. You. Yes, you. Pick up the pace. Eyes on the stone, not on me. I\'ve stood on this rim since first light, and I\'ll stand here till the bell, and so will you, down there. Swing.',
    lines: ['Keep swinging. Nobody sits till the bell.', 'Eyes on the stone. You. Yes, you. Pick up the pace.'],
  },
  // ---- Morrow: Wyke Fen, the Dark Mile, the Held
  {
    key: 'gw_hob', name: 'Hob Wyke', land: 'morrow',
    describe: 'A thin young man of about twenty with a soft Cumbrian accent. Light, quick, breathless tenor that runs on and corrects itself, a clever copying clerk out of his depth on a haunted fen; earnest, nervy, stubborn, a little absent-minded.',
    sample: 'Oh. Hello. Has Mam sent you? She has. Of course she has. I\'m nearly done. I\'ve got eleven lights of fourteen. It\'s just that every time I stand up, they come back. The damps follow the lights, or the lights follow them. The roll doesn\'t say which.',
    lines: ['Mind the board. The ink\'s still wet.', 'Has Mam sent you? She has. Of course she has.', 'Fourteen lights on the fen, and every one wants a bearing.'],
  },
  {
    key: 'dm_sela', name: 'Sela Hadley', land: 'morrow',
    describe: 'A young woman of about twenty-five with a quick London accent. Bright, clear, fast voice that tumbles ahead of itself, defensive at first and quick to warm; a chandler\'s daughter out of the city, practical, honest, easily flustered.',
    sample: 'We\'re not stealing. Nobody owns those posts. Do they? Sela Hadley, and that\'s my father, Rob. We\'re from Callis. We make candles. Burn one made from this tallow and there\'s gold in the flame. You should see it. The Assembly men\'s wives can\'t get enough.',
    lines: ['Gold in the flame. You should see it.', 'Hadley and Daughter, of Callis. I\'m the daughter.', 'Mind the cart. It\'s all tallow, and it\'s all sticky.'],
  },
  {
    key: 'hd_oswy', name: 'Oswy Hale', land: 'morrow',
    describe: 'A weathered man of about sixty with a Shetland accent. Hoarse, slow, cold-roughened voice, soft and lilting under the exhaustion; a sledge-runner who has sat two nights against a barrow mound. Shaken, plain-spoken, stubborn, kind.',
    sample: 'The storm had the sledge over and the dog ran. I dug in here, against the mound. It was that or freeze. Then they came up out of the ground. They\'ve walked round me two nights. The Garth syrup. Is it whole? Thank the Held for that.',
    lines: ['They walk round and round. Two nights of it.', 'The dog ran. Good dog. Is the Garth syrup whole?'],
  },
  // ---- Serra: Ambry's gardens
  {
    key: 'ag_ruth', name: 'Ruth Gedge', land: 'serra',
    describe: 'A sturdy woman in her mid-forties with a Suffolk accent. Strong, cheerful, carrying market voice, sing-song and quick, a stallholder selling what the carts left behind; practical, chatty, cheerful about being cheap.',
    sample: 'Ruth Gedge. The carts go down to market before the first bell with the best of everything, and what\'s left comes to me. Peas, carrots, currants. Cheap, because it\'s left. Forty tenants up here, forty ways of doing it, and I know every one of them.',
    lines: ['Peas! Peas in the cone! What the carts didn\'t take, I sell.', 'Currants, sharp as you like. Cheap, because they\'re left.'],
  },
  {
    key: 'ag_tobit', name: 'Tobit Hesketh', land: 'serra',
    describe: 'A spare old man of about seventy with a Shropshire accent. Dry, sour, clipped voice, slow and sparing, a gardener who answers in single words and watches the lane; sly, grudging, quietly pleased with himself. Never says more than he must.',
    sample: 'Leeks. I see who comes up this lane, and I see who goes down it, and when. You can tell a student by the way he walks, as if the ground owes him money. Plot twelve. Mind my onions. And don\'t ask me about pumpkins. I don\'t grow pumpkins.',
    lines: ['Leeks. Mind my onions.', 'I see who comes up this lane. And who goes down it.', 'Plot twelve. Always has been. Don\'t lean on the frame.'],
  },
  {
    key: 'ag_agnes', name: 'Agnes Wray', land: 'serra',
    describe: 'A plump woman in her mid-thirties with a Derbyshire accent. Breathless, bubbly, high-ish voice tumbling over itself, a gardener drowning in her own beans; generous to a fault, laughing, slightly desperate to give things away.',
    sample: 'You look like somebody who wants some beans. Everybody does, they just don\'t know it. I planted one row too many in the spring and now I can\'t stop them. Here. No, take them. Please. There are more. There are always more.',
    lines: ['Want some beans? Go on. Take a handful. Take two.', 'They just keep coming. I can\'t stop them.'],
  },
  {
    key: 'ag_nell', name: 'Nell Ruddock', land: 'serra',
    describe: 'A broad woman of about fifty with a rich Somerset accent. Round, merry, rolling voice, slow and generous, a cider-house keeper with orchards, hives and doves to mind; motherly, teasing, unflappable, warm as a full barn.',
    sample: 'Nell Ruddock. I keep the cider house for the Bassa, and the orchard round it, and the hives, and the doves, and anybody who falls out of a tree. The cider\'s still and the perry isn\'t. Apples are a copper. Windfalls are free if you ask nicely.',
    lines: ['Cider\'s drawn from the cask. Bring a jug.', 'The perry creeps up on you. Windfalls are free if you ask.'],
  },
  {
    key: 'ag_ugo', name: 'Canon Ugo Ferrante', land: 'serra',
    describe: 'A large man of about sixty with an Italian accent. Deep, sonorous, unctuous bass, slow and ceremonious, a cathedral cellarer who blesses his wine and distrusts students; genial on the surface, stern beneath, with a long memory.',
    sample: 'Canon Ugo Ferrante, cellarer to the Chapter of Saint Ilse. This is the Chapter\'s press, and those are the Chapter\'s vines, and this is the Chapter\'s wine. Before I sell you any, I must ask. Are you a student? Good. By the cask, then. Only by the cask.',
    lines: ['By the cask, friend. Only by the cask.', 'You are not a student, I hope. A cup is how it starts.'],
  },
  {
    key: 'ag_bene', name: 'Benedetto Sforni', land: 'serra',
    describe: 'A slight old man of about seventy-five with a soft Italian accent. Gentle, slow, slightly breathy voice, careful and melancholy, a head gardener who has clipped the same hedges for forty years; courteous, reflective, quietly proud.',
    sample: 'Benedetto Sforni. Head gardener. I have clipped these hedges for forty years, and my father before me, and his before him. The lemons live in tubs, wheeled in for the winter and out for the summer. A tree in a tub is a tree that cannot leave. I think of that, sometimes.',
    lines: ['Keep to the gravel, please. The box wants clipping again.', 'Forty years on these hedges. My father before me.'],
  },
  {
    key: 'ag_lenti', name: 'Doctor Agata Lenti', land: 'serra',
    describe: 'A thin woman in her mid-fifties with a crisp northern Italian accent. Cool, precise, clipped mezzo, quick and exact, a physic-garden keeper who teaches students what every plant will do to them; dry, stern, quietly amused by fools.',
    sample: 'Doctor Lenti. I keep this garden for the University. Most of the medicine in Ambry starts in these beds, and so does most of the poison. A student once ate a handful of something on a bet. He lived. The poisons have a railing now, and a label, and me.',
    lines: ['Do not pick anything. Every bed is labelled. Read the labels.', 'That one is foxglove. Leave it alone.'],
  },
  {
    key: 'ag_matteo', name: 'Matteo Grice', land: 'serra',
    describe: 'A young man of about twenty with a light Italian accent. Bright, theatrical, sing-song tenor, quick and flourishing, a rhetoric student who performs every sentence for an audience; charming, cheeky, easily caught out and quick to own it.',
    sample: 'Matteo Grice, third-year rhetoric, at your service and at the service of anybody buying. The Ox is the only honest house on Sallow Street. The beer is terrible, and they admit it. Rhetoric? Nobody knows why. My father thinks it leads to law. It leads here.',
    lines: ['Another round? Somebody\'s buying. Is it you?', 'Rhetoric. Third year. Nobody knows why.', 'The Ox is the only honest house on Sallow Street.'],
  },
  // ---- Serra: the Piazza
  {
    key: 'pn_fenna', name: 'Fenna Vos', land: 'serra',
    describe: 'A strong young woman of about thirty with a Frisian Dutch accent. Clear, firm, ringing voice with a little breathlessness from the stairs, direct and proud; a bell-ringer who trusts the sun over any clock. Blunt, loyal, discreet when it matters.',
    sample: 'Fenna Vos. I ring the Bassa bell, I carry their letters, and sometimes I carry other things. Six hundred steps a day, up and down. I count them. My bell\'s right. I set it by the noon line in the cathedral floor. Ask the sun. The sun doesn\'t work for the Corvo.',
    lines: ['Six hundred steps a day. I count them.', 'My bell\'s right. Ask the sun. Mind your ears on the hour.'],
  },
  {
    key: 'pn_piet', name: 'Piet Hoek', land: 'serra',
    describe: 'A big, heavy man of about fifty with a broad Dutch accent. Deep, slow, rumbling voice, stubborn and aggrieved, a carter who has sat three days on a bench waiting to be seen; dogged, plain, honest, building up a slow anger.',
    sample: 'Piet Hoek. Carter. My note fell due at ten, and I was in the hall with the money in my hand when the Bassa bell rang ten. The clerk said I was late. A day\'s interest, for two minutes. Two minutes by their clock. So I sit here, and I wait to see the family.',
    lines: ['They\'ll see me when they see me. I\'m not going anywhere.', 'Three days on this bench. The family is never receiving.'],
  },
  {
    key: 'pn_lapo', name: 'Lapo Sarti', land: 'serra',
    describe: 'A neat man in his mid-forties with a clipped Italian accent. Cold, quick, slightly nasal tenor, flat and dismissive, a bank clerk who never looks up from his ledger; precise, evasive, smoothly corrupt. Every sentence ends a conversation.',
    sample: 'Lapo Sarti, chief clerk. Deposits, notes, letters of credit, at the grille. The bank does not haggle and the bank does not wait. The contracts say notes fall due at the stroke of the Corvo clock. Which they do. Is there something else? There\'s a line behind you.',
    lines: ['Next at the grille. The bank does not wait.', 'Notes fall due at the stroke. There\'s a line behind you.'],
  },
  {
    key: 'pn_gil', name: 'Gil Doorn', land: 'serra',
    describe: 'A barrel-chested man in his mid-fifties with a Flemish accent. Huge, booming, projected tenor, hoarse at the edges from shouting on the hour; a city crier who can\'t switch off his public voice. Jovial, proud of his lungs, a gossip at heart.',
    sample: 'Hear the Council! Bathers are warned that the water at the spring house is too hot to bear before noon. No barrows on the square in market hours! That\'s the lot. The spring house notice has gone up every week since the spring. They keep saying it\'ll cool.',
    lines: ['Hear the Council! Notices read on the hour!', 'No barrows on the square in market hours!', 'Want today\'s? I read them till my voice goes.'],
  },
  {
    key: 'pn_orsola', name: 'Orsola Zane', land: 'serra',
    describe: 'An elegant woman of about fifty with a Venetian Italian accent. Smooth, silky, low mezzo, cool and watchful, a glass-guild shopkeeper who never lets you forget the price of a broken piece; poised, reserved, faintly ironic.',
    sample: 'Orsola Zane. This is the Murra guild\'s shop, the only one off the island. Everything here was blown on Murra Key. Look all you like, but keep your hands behind your back. I sell it. I don\'t make it. That\'s why I\'m allowed to live on the mainland.',
    lines: ['Look all you like. Hands behind your back, please.', 'Every piece from Murra Key. None of it cheap.'],
  },
  {
    key: 'pn_marit', name: 'Marit Bos', land: 'serra',
    describe: 'A plump woman in her mid-forties with a warm Dutch accent. Round, rich, smiling voice, chatty and confiding, a spice seller who talks you into a bun when you came for pepper; friendly, shrewd, a cheerful gossip.',
    sample: 'Marit Bos. Pepper, saffron, cinnamon, cloves, all of it come up the river from Ambry Mouth and none of it cheap. If you don\'t want to buy a thread of saffron, buy a bun with it in. The Bassa own this whole front. Fair landlords. Fairer than the Corvo.',
    lines: ['Saffron buns, warm! If not the thread, buy the bun.', 'Pepper by the grain, saffron by the thread.'],
  },
  {
    key: 'pn_battista', name: 'Battista', land: 'serra',
    describe: 'A very old man in his mid-eighties with an Italian accent. Dry, creaking, slow voice, formal and unbending, a palace porter who has kept the same door for fifty-one years; stiff, loyal, incurious by choice. Speaks like a closed door.',
    sample: 'The family is not receiving. The family is at the Hill house till the vintage. Petitions go to the counting house, at the corner, where it says so on the sign. Fifty-one years I have kept this door. They don\'t say why they do things. I don\'t ask.',
    lines: ['The family is not receiving. Petitions to the counting house.', 'Wipe your feet, or stay outside.'],
  },
  // ---- Serra: the cathedral top
  {
    key: 'tp_benno', name: 'Benno', land: 'serra',
    describe: 'A small, stooped man of about seventy with a Flemish accent. Soft, hushed, slightly reedy voice, fussy and insistent, a cathedral verger who spends his day asking people to be quiet; prim, kindly, easily scandalised.',
    sample: 'Hats off inside, please, and quietly. Benno, verger. I open the doors at dawn, I shut them at dark, and in between I tell people to be quiet. A hundred and forty years, and the dome isn\'t finished. In winter it snows on the altar. Quietly, please.',
    lines: ['Hats off inside. Quietly, please. Quietly.', 'No dogs in the nave. And no running.', 'Doors at dawn, doors at dark.'],
  },
  {
    key: 'tp_hilde', name: 'Mother Hilde Graaf', land: 'serra',
    describe: 'A woman of about eighty with a Dutch accent. Warm, low, unhurried voice with a grandmother\'s authority, steady and fond, a nun who has written most of a city\'s children into its book; shrewd, kind, gently teasing. Hard to fool.',
    sample: 'Mother Hilde Graaf. I keep the book of names. Every child of Ambry is named here, at this font, and written down in this book, and I\'ve written most of the ones under fifty. You weren\'t born in Ambry. I\'d know. Ambry children stand in here as if they\'ve been in it before.',
    lines: ['Every child of Ambry, in this book.', 'Mind the font. It\'s deeper than it looks.', 'You weren\'t born in Ambry. I\'d know.'],
  },
  {
    key: 'tp_pirri', name: 'Canon Amadeo Pirri', land: 'serra',
    describe: 'A stout man in his mid-fifties with a Roman Italian accent. Plummy, nasal, high-ish tenor, slow and lofty, a bishop\'s librarian who treats every visitor as an interruption; pompous, vain, fussy about his vellum. Sniffs between sentences.',
    sample: 'His Grace is at prayer. Petitions in writing, please, left with me, and I shall see that they reach him in due course. The library is not a public room. The founder\'s drawings are on vellum, older than this palace, and they are not for masons to lean on.',
    lines: ['His Grace is at prayer. Petitions in writing, please.', 'The library is not a public room.', 'Do not lean on the wall. It is older than you.'],
  },
  {
    key: 'tp_bettina', name: 'Bettina Roos', land: 'serra',
    describe: 'A round-faced woman in her mid-thirties with a Flemish accent. Bright, sweet, sing-song hawker\'s voice that rises at the end of every cry; cheeky, gossipy, quick to tease the pilgrims she sells to. Cheerful and loud.',
    sample: 'Wafers! Saint Ilse\'s wafers! Pressed this morning in my mother\'s iron, with the dome on them, open at the top like the real one. Honey wafers for the hungry and sugared almonds for the rich. Some walk from the Sallows barefoot, which I think is showing off.',
    lines: ['Wafers! Saint Ilse\'s wafers! Honey wafers, warm from the iron!', 'Something for the road home? Sugared almonds for the rich.'],
  },
  {
    key: 'tp_wolder', name: 'Master Aert Wolder', land: 'serra',
    describe: 'A massive man in his mid-sixties with a Dutch accent. Deep, gravelly, commanding bass, blunt and loud, a master builder who has spent thirty winters under an unfinished dome; gruff, harried, proud, with a doubt he keeps buried. Talks over the noise of a yard.',
    sample: 'Master Aert Wolder, master of the works of Saint Ilse. If you\'re not carrying stone, stand where the stone isn\'t going. I\'ve thirty men, a winter roof half on, and a block of green marble that came up cracked. Walk, don\'t run, under the crane.',
    lines: ['Walk, don\'t run, under the crane.', 'That block\'s for the east side. Mark it.', 'Not carrying stone? Then stand where the stone isn\'t going.'],
  },
  {
    key: 'tp_dirk', name: 'Dirk Smeet', land: 'serra',
    describe: 'A sinewy man of about forty with an Amsterdam Dutch accent. Loud, cheerful, wind-roughened voice, quick jokes shouted down from a height; a tiler at home on scaffolding, cocky, practical, straight-talking. Laughs at his own lines.',
    sample: 'Dirk Smeet, tiler. I lay the dome\'s skin, course by course, up there on the boards. Six lifts up, the wind takes your hat. Seven up, it takes your dinner. You get used to the height. You don\'t get used to the pigeons. Tiles going up! Mind your heads!',
    lines: ['Six lifts up and the wind takes your hat. Seven, your dinner.', 'Tiles going up! Mind your heads!'],
  },
  // ---- Serra: the University and the Ox
  {
    key: 'un_tobia', name: 'Tobia Lenz', land: 'serra',
    describe: 'A heavy man of about seventy with a northern Italian accent. Gruff, jowly, booming baritone with a dry chuckle in it, a university gatekeeper who has turned away creditors for decades; ironic, sly, protective of his scholars.',
    sample: 'Tobia Lenz, porter. Visitors keep to the cloister. No dogs, no carts, no creditors. If you\'re a creditor, the scholar you want has gone home to his mother. The bishops founded this place to train priests. Now nobody agrees what it\'s for, and they argue about it.',
    lines: ['Visitors keep to the cloister. No dogs, no carts, no creditors.', 'If you\'re a creditor, he\'s gone home to his mother.'],
  },
  {
    key: 'un_wilma', name: 'Wilma Spar', land: 'serra',
    describe: 'A thin woman of about seventy-five with a precise Dutch accent. Dry, papery, quiet voice, clipped and severe, a librarian who has kept a tower of books for decades; sharp, unimpressed, loyal to old friends. Never speaks above a library hush.',
    sample: 'Wilma Spar. Forty thousand books, one ladder, and me. The ladder is booked. It has been booked since the autumn, by a man who has never once climbed it. You may wait, or you may read something on a lower shelf. Whisper or leave.',
    lines: ['Whisper or leave.', 'Forty thousand books. One ladder.', 'Lower shelves are open to anyone. Mind the spines.'],
  },
  {
    key: 'un_varde', name: 'Doctor Lucan Varde', land: 'serra',
    describe: 'A well-groomed man of about fifty with a Danish accent. Smooth, cultured, velvety baritone, measured and a little too pleasant, a lecturer in anatomy who smiles a moment too long; charming, evasive, used to an audience. Cold under the polish.',
    sample: 'Doctor Lucan Varde, Reader in anatomy. Lessons in the cold months only. If you have come to watch, sit at the back. If you faint, faint quietly. The hand is the whole of man in little: so many bones, and a lifetime to learn what each of them is for.',
    lines: ['The hand is the whole of man in little.', 'If you have come to watch, sit at the back. Faint quietly.'],
  },
  {
    key: 'un_hanne', name: 'Hanne Vlaar', land: 'serra',
    describe: 'A big woman of about fifty with a Flemish accent. Sharp, quick, slightly shrill voice, harried and no-nonsense, a student-tavern landlady who has heard every excuse for an empty purse; brisk, fair, impossible to charm. Talks while she wipes.',
    sample: 'Hanne Vlaar. This is the Ox. Stew, bread, cheese and ale, paid for before you argue. The scholars run slates. You don\'t. And no dissections at the tables. Twenty years ago one brought a hand in a bag to settle a bet. My mother put the sign up next morning.',
    lines: ['Stew\'s on. It\'s always on.', 'Pay first, argue after. The scholars run slates. You don\'t.', 'No dissections at the tables!'],
  },
  {
    key: 'un_joost', name: 'Joost Kalf', land: 'serra',
    describe: 'A heavy-set man in his mid-thirties with a Dutch accent. Mellow, lazy, drawling baritone, amused and unhurried, an eternal law student who has made not finishing into an art; well-read, idle, sociable, quietly clever.',
    sample: 'Sit down. Joost Kalf. Nine years a scholar of law, and I\'ll finish next year. I\'ve said that for six years. My uncle pays for every year I\'m here, and he\'ll stop when I finish. So I don\'t finish. I read a great deal. Have you read anything good?',
    lines: ['Sit down. Have you read anything good?', 'Nine years, and I\'ll finish next year. I always say that.'],
  },
  // ---- Serra: the baths
  {
    key: 'ba_sander', name: 'Sander Mell', land: 'serra',
    describe: 'An old man of about seventy-five with a Limburg Dutch accent. Thin, tremulous, anxious voice, hushed and attentive, a spring keeper always half-listening to the pipes; nervous, conscientious, wincing. Counts aloud under his breath.',
    sample: 'Eleven. Sander Mell. I keep the spring. That board is forty years of mornings, my hand under the lion, counted. Forty counts, it used to be. Last spring, thirty. Now eleven. And listen. Wait. There. In the pipe. I don\'t like to say what it sounds like.',
    lines: ['Nine. Ten. Eleven. Ow.', 'Hear that? In the pipe. There.', 'Hot as a kettle, and hotter. Forty years I\'ve counted.'],
  },
];
