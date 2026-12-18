import type { VoiceCast } from '../soundBank';

// Voices for quest givers and story characters, batch 0 (data/soundBank.ts, `npm run sounds`).
// Skipped: nobody. Three teenagers are cast as young adults, as games cast young actors: Nance Tolley (fifteen),
// Mirte Hol and Aleix Ferran (sixteen).
// Keys that aren't the first NPC id: Tressa Hale's id 'wenna' is already Wenna Hale's key in VOICE_CAST, so she is
// 'tressa_hale'; Noll Bracken's id 'ned' is shared with Ned Applegarth and Ned Callow, so he is 'noll_bracken'.
export const CAST_0: VoiceCast[] = [
  // ------------------------------------------------------------ The Counties
  {
    key: 'ver_treneer', name: 'Ancrum Treneer', land: 'counties',
    describe: 'A big, scarred man in his mid-fifties with a broad Cornish accent. Deep, booming chest voice, unhurried, dry and teasing: a drill-master who has heard every excuse going. Warm under the gruffness.',
    sample: 'You want to join. Everybody wants to join on a Monday, and by Friday they want their mothers. Hob takes the new ones on the floor. If he says you\'ll do, you get a contract. If the contract doesn\'t kill you, you get a badge. That\'s the whole of it.',
    lines: ['Hob\'s got the new ones on the floor. Mind your feet going past.', 'Fighters Guild. We train the Guard, and anybody who\'d rather live.'],
  },
  {
    key: 'co_hedda', name: 'Hedda Lyle', land: 'counties',
    describe: 'A woman in her late twenties with a light Kentish accent. Quick, bright, slightly breathless voice, polite and conscientious, new to the job and determined not to show it. A nervy, self-aware humour.',
    sample: 'Contracts are at the window, and the window is me, for now. Sign, and print your name under it. Mr Ashe kept the board in a hand I can\'t match, so I\'ve chalked it twice. The bell is the bell, they tell me. I\'m new. The window isn\'t.',
    lines: ['Contracts at the window. I\'m new. The window isn\'t.', 'Sign, and print it under. Mr Ashe was particular about that.'],
  },
  {
    key: 'ver_pendarves', name: 'Selina Pendarves', land: 'counties',
    describe: 'A woman in her mid-sixties with a soft, educated Cornish accent. Cool, silvery, precise voice, slow and deliberate: a scholar who pauses before she commits to anything. Dry, faintly severe, never loud.',
    sample: 'The Guild reads the marks the old kingdom cut into its standing stones. We read them slowly. We argue about every line. We don\'t use them unless we must, and we\'re very rarely sure that we must. Bring me a rubbing. If your hand shakes, the line shakes, and I\'ll see it.',
    lines: ['Touch nothing that hums. Then we can talk.', 'Mind the table by the stair. Peder has set fire to it twice.'],
  },
  {
    key: 'wren', name: 'Nance Tolley', land: 'counties',
    describe: 'A young woman of about twenty with a light West Country accent. Fast, bright voice, a little raspy from forge smoke; talks in bursts and interrupts herself, blunt and honest by accident. Energetic, quick to go red.',
    sample: 'Loud. That\'s what it\'s like. He lets me do hinges now. Last week I did one so good he said "hm" at it. He\'s not. Look. Just don\'t touch the ledger. It\'s on the bench, under the tongs. Don\'t touch it.',
    lines: ['Mind the sparks. Uncle Bram doesn\'t, so somebody has to.', 'Hinges again. Always hinges. I\'m good at hinges, mind.'],
  },
  {
    key: 'noll_bracken', name: 'Noll Bracken', land: 'counties', story: true,
    describe: 'A man in his mid-sixties with a slow Somerset burr. Low, rumbling, unhurried voice, plain-spoken and one-track: water levels, salt and cows. Patient, stubborn, a little mournful.',
    sample: 'At six the Wetlings go under, and every cow in the low fields wants to be in somebody\'s kitchen. I salt the ditch mouths every autumn. Keeps the jellies down, so the water drains. Gauge is rising early this year. Sixty years of the Wend in this book, my father\'s and mine.',
    lines: ['Four fingers on the gauge. Six is cows.', 'Mind the ditch edge. It\'s softer than it looks, this time of year.'],
  },
  {
    key: 'tressa_hale', name: 'Tressa Hale', land: 'counties', story: true,
    describe: 'A woman of about forty with a Cumbrian accent. Low, steady, slightly husky voice, practical and controlled, worry held down hard under plain words. A hill shepherd, used to talking into the wind.',
    sample: 'Bryn doesn\'t shelter. He\'s never sat out weather in his life. He walks through it and complains after. He went up to Hale\'s Fold to bring the flock down before the snow, and that was three days ago. It\'s a day there and back.',
    lines: ['Wind\'s coming round to the north. Snow by the weekend, I\'d say.', 'Fourteen ewes is this house. Every one of them counts.'],
  },
  {
    key: 'co_avis', name: 'Avis Spurr', land: 'counties',
    describe: 'A woman of about fifty with a Bristol accent. Husky, wry, unhurried alto: a dockside trader who has heard every excuse and enjoyed most of them. Amused, sharp, quietly in control.',
    sample: 'Avis Spurr, factor for Gullmouth. The Merchants\' Hall says this was meant to be a fish store. Some mornings it smells like one. Wine, silk, timber, all for scrip, not marks. The Hall can say what it likes. We count their ships the same as they count ours.',
    lines: ['Wine, silk, timber. For scrip. The Hall can say what it likes.', 'It was meant to be a fish store. Some mornings you can tell.'],
  },
  {
    key: 'co_constance', name: 'Constance Ferrars', land: 'counties',
    describe: 'A woman of about sixty with a polished, upper-class English accent. Smooth contralto that sounds warm and never quite is; measured, gracious, unruffled, every word chosen before it leaves her.',
    sample: 'Constance Ferrars, factor for Ansbury. What the Company brings up the sea road comes through this room, and the best of it stays here, for scrip. The Callis red is the last of the spring shipment. I would take two, if I were you. I am usually right about these things.',
    lines: ['Callis red, the last of the spring shipment. For scrip, not marks.', 'Sit, if you\'re staying. The Company is older than any of us.'],
  },
  {
    key: 'co_gilbert', name: 'Gilbert Ashe', land: 'counties',
    describe: 'A man in his mid-thirties with a soft Midlands accent. Light, mild tenor, earnest and a little anxious, with a self-deprecating humour: an honest clerk who apologises for things that aren\'t his fault.',
    sample: 'Contracts at the window. Sign, and print it under, please, because nobody can read anybody\'s signature, mine included. The bell is the bell. Late, and the Company pays half, and then the Company looks at me as if I rang it.',
    lines: ['Contracts at the window. Sign, and print it under.', 'The board\'s fresh this morning. I chalked it twice, to be sure.'],
  },
  {
    key: 'co_osmund', name: 'Osmund Dray', land: 'counties',
    describe: 'A bearded man in his mid-forties with a Norfolk accent. Dry, slow, flat delivery and a low baritone: a careful bookkeeper who weighs every word before he spends it. Quietly stubborn, rarely surprised.',
    sample: 'The Hall\'s clerk counts our ships, and we count theirs. Every crate in, weighed and written. Every crate out, the same. If the book says light, it\'s light, and it\'s light by the same weight every time. A thief on the road doesn\'t steal the same weight twice.',
    lines: ['Contracts at the window. The Hall counts our ships. We count theirs.', 'Everything that comes in is weighed and written. Everything.'],
  },
  {
    key: 'prowse', name: 'Elis Prowse', land: 'counties', story: true,
    describe: 'A grey-haired man in his mid-fifties with a soft Welsh accent. Even, reasonable, slightly weary baritone: a captain with a clerk\'s manner, courteous, quick to justify himself, never raising his voice.',
    sample: 'The Charter sits in two days on the keep steps. Every Rider from the Ford to the sea is ordered to stand there, and I\'m four short. Day work thins us out. It\'s in the duty book, all above board. Four marks a day keeps two families. Don\'t look at me like that.',
    lines: ['Four short on the roll, and the Charter wants us all on the steps.', 'Water them and mount up. The road won\'t ride itself.'],
  },
  {
    key: 'rhosyn_callis', name: 'Rhosyn Tarrant', land: 'counties', story: true,
    describe: 'A woman in her mid-seventies with a cultured South Wales accent. Low, warm, unhurried contralto with real authority: a stateswoman who chooses each word. Composed, tired, quietly formidable.',
    sample: 'The Charter sits in six days, and it has never once sat outside Ansbury. I would like the sitting to be about the debt, and not about the Speaker. A vote is easy. A vote you can defend in the market the morning after is another thing altogether.',
    lines: ['The Charter sits soon. I\'ve papers to the elbow, but go on.', 'A vote is easy. A vote you can defend after is the work.'],
  },
  {
    key: 'delyth_rim', name: 'Delyth Morgan', land: 'counties', story: true,
    describe: 'A young woman of about twenty with a North Wales accent. Bright, earnest, slightly breathless voice, quick and lilting; curious and stubborn, and laughs a little when she is nervous.',
    sample: 'Nine of them went down a rope off this edge, and one of them was carrying a baby. It\'s on the stone, the little one on her back. I copied it into my book this morning. I want to know what it was like. Not the numbers. Just one thing that isn\'t a number.',
    lines: ['Mind the cut. Forty-one strokes on that stone. I counted.', 'I\'m copying the stones. Don\'t smudge the page, it\'s still wet.'],
  },
  {
    key: 'aw_morvah', name: 'Captain Jenifer Morvah', land: 'counties',
    describe: 'A woman of about fifty with a crisp Cornish accent. Clear, carrying alto with a parade-ground edge, brisk and economical, with a dry wit: a fort captain who sleeps lightly and notices everything.',
    sample: 'Captain Morvah. This is Awschitz, the king\'s watch on the western water. If you\'ve come about work, the wall needs eyes and the quay needs hands. If you\'ve come to look round, look, and don\'t touch the signal fire. My lot steal the apples. I pretend not to see.',
    lines: ['Eyes west. Always west. And don\'t touch the signal fire.', 'The wall needs eyes and the quay needs hands. Take your pick.'],
  },
  {
    key: 'aw_ennor', name: 'Lieutenant Hal Ennor', land: 'counties',
    describe: 'A man in his mid-forties with a light Cornish accent and a naval clip. Calm, level baritone, economical and dry: a dockmaster who keeps a book of everything. Courteous, unflappable, faintly amused.',
    sample: 'Powder for the fort? Not through my store. Everything that comes into the King\'s Dock is written in my book, and nothing came in today but rope. Lines doubled on the Vigilant, and the wind\'s backing. Nothing comes alongside without my say.',
    lines: ['Lines doubled on the Vigilant. Wind\'s backing.', 'Nothing comes alongside without my say, and nothing goes unwritten.'],
  },
  {
    key: 'aw_quarter', name: 'Sergeant Annie Tonkin', land: 'counties',
    describe: 'A stocky woman of about forty-five with a broad Cornish accent. Loud, brassy, rapid voice: a quartermaster\'s bark with a laugh close underneath. Counts everything and trusts nothing that isn\'t signed for.',
    sample: 'The month\'s stores came round by water this morning, because the road floods at the ford. Biscuit, salt beef, boots, the lot. Powder doesn\'t walk, and if it does walk, I want to know who it walked with before the captain asks me. Sign for it, or it walks.',
    lines: ['Sign for it, or it walks.', 'Boots, two pair. Blankets, one. Complaints, none.'],
  },
  {
    key: 'cp_dorcas', name: 'Dorcas Wimble', land: 'counties',
    describe: 'A small, round woman in her eighties with a rural Gloucestershire accent. Warbling, chuckling, high and fluttery voice, mischievous and fond: a henwife who finds most things funny and a few things not.',
    sample: 'Dorcas Wimble. The Henwife, they call me in the Ford, when they\'re being polite. You\'ve a kind face. Kind faces are the ones I need. Eleven years ago my Old Brass walked out of my yard and across that road, and never came back. Eleven years!',
    lines: ['[chuckles] Mind the carts! Cluck cluck.', 'Eleven years I\'ve watched that road. The hens don\'t mind.'],
  },
  {
    key: 'aud', name: 'Aud Merrow', land: 'counties',
    describe: 'A woman in her late seventies with a Wiltshire accent. Creaky, flat, plain voice, unhurried and practical: a lamp-keeper with bad knees and no time for fuss. Dry, unsentimental, quietly stubborn.',
    sample: 'Carters steered by them on the old drove road, before the Turnpike was paved. Some still do, at night. The Charter stopped paying for the oil two winters back. I buy it myself. A pint a lamp. Fill it, trim the wick, strike it. Don\'t stare at the flame.',
    lines: ['A pint a lamp. The Charter stopped paying, so I pay.', 'My knees stopped walking north at harvest. The rest of me didn\'t.'],
  },
  {
    key: 'bel', name: 'Bel Tannet', land: 'counties',
    describe: 'A sturdy woman in her mid-fifties with a warm Shropshire accent. Brisk, kindly, mid-pitched voice, quick and organised; she worries out loud in the form of arrangements. Practical and wry.',
    sample: 'Our Linus drives company carts for Harrowgate now. Two marks a day. Hob paid him in barley and opinions. He hasn\'t written since midsummer. Tell him his dad\'s fine. His dad isn\'t fine. Tell him anyway.',
    lines: ['Firstday\'s company carts. Mind the lane, they don\'t slow down.', 'Two carts, one Hob, and a kettle that\'s always on.'],
  },
  {
    key: 'wat', name: 'Caleb Hollis', land: 'counties', story: true,
    describe: 'A frail man in his late eighties with an old Dorset accent. Thin, dry, formal voice with a slight tremor, precise as a clerk at a hearing. Bitter-funny and dignified; never apologises.',
    sample: 'Caleb Hollis. Toll-keeper of this tower, when it was a tower. The Charter paved the road and moved the tolls to the city gates. They pensioned me off. Eight marks a quarter. Then the road had to be paid for, and the pensions were the first thing it ate.',
    lines: ['Toll-keeper of this tower, when it was a tower.', 'The road\'s paved now. I watch it anyway. Somebody should.'],
  },
  {
    key: 'garth', name: 'Garth Mallow', land: 'counties',
    describe: 'A bearded man in his mid-fifties with a slow Devon accent. Deep, soft, measured voice: a wheelwright who sights along every sentence like a length of timber. Kind, patient, quietly wry.',
    sample: 'Axle wants oak. Four good logs, straight. Birch for spokes, oak for axles and argument. It\'s a company cart, so it\'s a company axle, and I\'ve charged the company twice. Straight grain or nothing. None of my business. I just make the wheels.',
    lines: ['Straight grain or nothing.', 'Birch for spokes. Oak for axles, and for argument.'],
  },
  {
    key: 'linnet', name: 'Linnet Gisborne', land: 'counties',
    describe: 'A woman in her late twenties with a Black Country accent. Dry, quick, low-pitched voice, sardonic and capable: a bell-founder who keeps the books and keeps her temper, mostly.',
    sample: 'You read the notice. Nobody reads the notice. They read the toll board and complain. Charcoal\'s doubled since spring, so I\'ll burn my own, in a clamp in the yard, like my grandmother did. Oak. Not birch. Birch charcoal spits, and then so do I.',
    lines: ['Mind the moulds. If they\'re damp, so\'s your bell.', 'Oak, not birch. Birch spits, and then so do I.'],
  },
  {
    key: 'pru', name: 'Pru Askew', land: 'counties',
    describe: 'A solid woman in her late forties with a flat Lincolnshire accent. Short, clipped, no-nonsense voice: a farmer with no patience for boars, or for people who want to talk about boars.',
    sample: 'Boars. Every night. They\'ve had a third of the barley and all of my temper. Three of them come up from the beck at dusk. They\'re in the bottom field. Don\'t chase them through the standing crop. That\'s the whole point.',
    lines: ['Keep off the standing crop. That\'s the whole point of it.', 'A third of the barley gone, and harvest a month off.'],
  },
  {
    key: 'dorn', name: 'Tallis Dorn', land: 'counties',
    describe: 'A thin man in his late seventies with an old-fashioned, cultured English accent. Sonorous, slow, exact voice, ceremonial and pedantic: a keeper of weights who measures every word in grains. Dry, quietly vain.',
    sample: 'Every weight in the Charter is tried against it. Every pound in every county is a copy of a copy of that stone. At Michaelmas every set in the city is tried against it. Carry it level. Weights dislike being carried any other way, and so do I.',
    lines: ['A grain is a grain. No more, and never less.', 'Carry it level. Weights dislike any other way, and so do I.'],
  },

  // ------------------------------------------------------------ Morrow
  {
    key: 'nan_carse', name: 'Brenna Carse', land: 'morrow', story: true,
    describe: 'A woman in her mid-forties with a Scottish Borders accent. Hoarse, flinty, clipped voice, worn down but unbroken; she counts and gives orders to keep from feeling anything. Low and level.',
    sample: 'Brenna Carse. Carse\'s farm, up the Ashgill, eighteen years. Nobody\'s asked for the farm. Good. They can have it. The Kittiwake comes in Thursdays. Forty people from the Ashgill, and sixty marks between us. Count them again for me. Forty.',
    lines: ['Forty heads by the carts. I count them every hour.', 'Thursday. The boat\'s Thursday. Keep that in your head for me.'],
  },
  {
    key: 'ursel_post', name: 'Ursel Hale', land: 'morrow', story: true,
    describe: 'A broad-shouldered woman in her early sixties with a Lancashire accent. Loud, gravelly, commanding voice built for shouting across a gate; blunt and gruff, with a dry humour buried deep.',
    sample: 'Ursel Hale, Gatekeeper. The gate\'s shut. It\'s been shut a month, and it stays shut until I\'m told otherwise. Nobody tells me otherwise. There are dead walking up there. The wall was built for this. Three hundred years it\'s never been needed, and now it is.',
    lines: ['The gate\'s shut. The town\'s open. Mind which is which.', 'Forty years on this gate. Shut it behind you.'],
  },
  {
    key: 'pascall', name: 'Arthur Pascall', land: 'morrow', story: true,
    describe: 'A man of about fifty with a clipped London accent. Thin, dry, slightly nasal voice, rapid and tired: a bond clerk with no time to spare and a sour wit. Defensive and precise.',
    sample: 'If it\'s about a bond, the window. If it\'s about the tower, the Warden. If it\'s about me, I\'ve no time. The Warden thinks books can be carried down eleven storeys by Thursday. They can\'t. Every one of these ledgers is a debt somebody owes somebody.',
    lines: ['The window, if it\'s a bond. The Warden, if it\'s the tower.', 'Eleven storeys of ledgers, and I\'m boxing them by year.'],
  },
  {
    key: 'bf_nan', name: 'Nan Gilly', land: 'morrow',
    describe: 'A woman of about forty-five with a Liverpool accent. Smoky, low, quick voice, wry and easy-going on the surface: a ship\'s quartermaster who has waited eleven years for her turn. Friendly, guarded.',
    sample: 'Nan Gilly, quartermaster, the Fair Exchange. If you\'ve signed, I\'ve a hammock for you. If you haven\'t, I haven\'t. Your hammock\'s the one under the leak. Everybody starts under the leak. I started under it eleven years ago. A share and a half, now.',
    lines: ['Hammock\'s under the leak. Everybody starts under the leak.', 'Shares by the articles, and no arguing on my pier.'],
  },
  {
    key: 'benet_sala', name: 'Benet Sala', land: 'morrow', story: true,
    describe: 'A man in his mid-seventies with a soft Catalan accent. Smooth, velvety, unhurried baritone: an old politician\'s courtesy with an edge of irony. Never rattled, always a step ahead.',
    sample: 'Benet Sala, Speaker of the Assembly. You\'re the Counties\' visitor. The harbourmaster mentions you. So does my clerk. So does my Warden. Everyone is very interested in the Assembly this week. The Assembly doesn\'t dig. It pays people who do.',
    lines: ['A petition? My clerk keeps the book. Better than I would.', 'Everyone is very interested in the Assembly this week.'],
  },
  {
    key: 'clara_oms', name: 'Clara Oms', land: 'morrow', story: true,
    describe: 'A woman in her mid-thirties with a Catalan accent. Crisp, cool, quick mid-range voice, guarded and exact: a committee clerk who gives the official line first and the true one quietly after.',
    sample: 'Clara Oms, clerk to the Works Committee. If you\'re here to petition, the book opens on the first of the month. Since midsummer the Committee has bought nine hundred weight of the black. In a usual year we buy forty, for repairs.',
    lines: ['The book opens on the first of the month. Not before.', 'Clara Oms, for the Works Committee. I\'ve a minute. Barely.'],
  },
  {
    key: 'jaume_roig', name: 'Jaume Roig', land: 'morrow', story: true,
    describe: 'A heavy man of about fifty with a thick Catalan accent. Rough, gravelly, slow bass: a smith who talks in short, gloomy statements. Honest and tired, proud of the work and sick of the orders.',
    sample: 'Jaume Roig. I cut the black for the tower pins and set iron in it. Forty more pins, the long pattern. That\'s four hundred this year. I used to cut four a year and be glad of the work. I\'m not glad. I sell iron too, if that\'s what you\'re after.',
    lines: ['[sighs] The long pattern, again. Mind the sparks.', 'Iron and tower pins. If it\'s iron you want, I\'ve plenty.'],
  },
  {
    key: 'pau_ferrer', name: 'Pau Ferrer', land: 'morrow', story: true,
    describe: 'A weathered man in his mid-fifties with a Catalan accent. Loud, salty voice used to carrying over a harbour, quick and dry; shrewd and friendly, with sharp eyes behind the jokes.',
    sample: 'Pau Ferrer, harbourmaster. If you\'ve come off the Constant, your boots are wet and your purse is still on you. Keep it that way. Mind the bollards. The Third Daughter tied up at the third pier, not the second. Her buyer was off her before the lines were made fast.',
    lines: ['Mind the bollards. The black ones don\'t give.', 'Third pier, not the second. Everybody tries the second.'],
  },
  {
    key: 'pere_coll', name: 'Pere Coll', land: 'morrow', story: true,
    describe: 'A cheerful man in his mid-forties with a lively Catalan accent. Bright, sing-song, booming market-stall voice with a quick patter; generous, nosy, and laughs easily.',
    sample: 'Pere Coll. Sardines off the morning boats, bread from the ovens on Tanners\' Stair, and the red from up the coast. Eat something. You look like a mainlander. Sardines! Off the boat! Olive bread, still warm, and nobody in Callis makes it better.',
    lines: ['Sardines! Off the boat! Eat something, you look like a mainlander.', 'Olive bread, still warm. Tanners\' Stair ovens, best in Callis.'],
  },
  {
    key: 'cl_aleix', name: 'Aleix Ferran', land: 'morrow',
    describe: 'A young man of about twenty with a soft Catalan accent. Light, quick, slightly anxious tenor, careful and polite: a gauge-reader who checks his sums twice and apologises for it.',
    sample: 'Aleix Ferran. I read the gauges for the Warden every morning, and she checks my sums every night. The Old Tower\'s up two fingers since midsummer. The Evening Tower, one. Towers don\'t stop. Not one, while the others climb.',
    lines: ['A finger and a half. I\'ve done the sum four times.', 'Gauges every morning, sums every night. The Warden checks them all.'],
  },
  {
    key: 'cl_neus', name: 'Neus Roig', land: 'morrow',
    describe: 'A tiny woman of about eighty with a Catalan accent. Thin, papery, slow voice with a firm core: a net-mender\'s granddaughter who has watched the harbour all her life. Gentle, stubborn, gently bossy.',
    sample: 'Neus Roig. Rosa on her bollard was my grandmother. Every spring the youngest on the quay knots her a new net, and the old one goes back to sea. Over, under, through, and pull. No. Pull. You\'re not asking it, you\'re telling it. There.',
    lines: ['Over, under, through, and pull. Rosa taught my mother that.', 'I count the boats in. Every one. It passes the morning.'],
  },
  {
    key: 'gw_ellen', name: 'Ellen Dacre', land: 'morrow',
    describe: 'A broad, weathered woman of about sixty with a Yorkshire accent. Deep, blunt, plain voice, slow and solid: a sheep farmer who wastes no words. Dour and brave, with dry flashes of warmth.',
    sample: 'A cart tipped coming down off the fell in the spring, and spilled the black right across our pasture. Jos raked it into a ring round the flock. It doesn\'t go all the way round. There\'s a gap on the north side, and he sits in it every night. He\'s sixty.',
    lines: ['Watch the track, not the sea. That\'s where trouble comes from.', 'Jos is up the pasture with his crook. Where else would he be.'],
  },

  // ------------------------------------------------------------ Serra (Ambry)
  {
    key: 'ba_fiore', name: 'Fiore Lunn', land: 'serra',
    describe: 'A broad, strong woman in her mid-fifties with a warm Italian accent. Big, brassy, carrying voice made for a crowded bathhouse; motherly and bossy, quick to scold and quicker to help.',
    sample: 'There. Keep the mud on it till supper, and don\'t come back before noon. Go on. Fiore Lunn. I keep the Great Bath. Free to all, three hundred years. The crier reads the notice every week. Too hot to bear before noon. As if that does anything.',
    lines: ['Mind the steps, they\'re hot. Free to all, and all means you.', 'Steam\'s thick this morning. Feel for the rail going down.'],
  },
  {
    key: 'dy_wendela', name: 'Wendela Garance', land: 'serra',
    describe: 'A tall woman of about fifty with a Flemish accent. Dry, deadpan, slightly nasal voice, unhurried and sardonic: a dyer who has carried other people\'s quarrels too long. Says little and means all of it.',
    sample: 'Wendela Garance. Garance and Daughters. Reds. Mind the puddles, they don\'t come out. On that side of my wall is the Woad House, blue. On this side, yellow. Green is both, so every bolt of green in Ambry crosses my wall twice. I am a dyer, not a ferry.',
    lines: ['Mind the puddles. They don\'t come out.', 'Reds for the Corvo, reds for the Church. Mind your sleeves.'],
  },
  {
    key: 'fb_marjolein', name: 'Marjolein Dekker', land: 'serra',
    describe: 'A big, broad woman in her mid-fifties with a Dutch accent. Throaty, hearty, rough-edged voice: a landlady used to shouting over a full taproom of drovers. Plain, generous, gruff.',
    sample: 'Marjolein Dekker. I keep the Last Mile. Beds for drovers, stalls for their beasts, the last ale inside the walls or the first, depending which way you walk. Boots off the table. Hendrik Vink stopped here every autumn for twelve years. He isn\'t a man to leave his dog.',
    lines: ['Boots off the table. Beds for drovers, stalls for their beasts.', 'Last ale inside the walls, or the first. Depends which way you came.'],
  },
  {
    key: 'ag_parg', name: 'Widow Pargeter', land: 'serra',
    describe: 'A tiny woman of about eighty with a rural Herefordshire accent. Thin, crackly, high voice, sharp and quick for her age; tart, proud and faintly suspicious, with a dry streak of humour.',
    sample: 'Thirty. There were thirty-one. There were thirty-one last night, and the big one was the thirty-first. Pargeter. Widow Pargeter. I have grown the biggest pumpkin at the Harvest show for nine years, and the gardeners think I\'m a mad old woman. Which I may be.',
    lines: ['Don\'t lean on the fence. Every one of them has a name.', 'Harvest show\'s coming. You\'ll see what plot thirty-five can do.'],
  },
  {
    key: 'pn_ruys', name: 'Master Joos Ruys', land: 'serra',
    describe: 'A thin man in his mid-seventies with a precise Dutch accent. Reedy, slightly wavering tenor, fussy and exact: a clockkeeper who counts under his breath. Proud, easily affronted, oddly touching.',
    sample: 'There. Two minutes. Every hour, two minutes after my clock, that Bassa bell. Every hour of every day since the spring. Joos Ruys. I keep the Corvo clock. The whole city sets its day by it, or it did. Now men fight in the street about what time it is.',
    lines: ['Listen. There. And there\'s the Bassa bell, late again.', 'Forty years I\'ve wound that clock. Every morning, before the gulls.'],
  },
  {
    key: 'sh_mirte', name: 'Mirte Hol', land: 'serra',
    describe: 'A young woman of about twenty with a rural Dutch accent. Quick, clear, slightly husky voice, stubborn and blunt: a drover\'s daughter trying hard to sound older than she feels. Impatient, fierce, protective.',
    sample: 'That\'s the Alderman. Best bull on the Hill. My father bred him. Mirte Hol. My father\'s Teun Hol, off the top farms. He broke his leg at the lambing, so it\'s me. I\'ve asked every butcher on the street. They look at their boots.',
    lines: ['Don\'t touch his nose. He hates that.', 'Best bull on the Hill, the Alderman. My father bred him.'],
  },
  {
    key: 'tp_saskia', name: 'Saskia Mol', land: 'serra',
    describe: 'A young woman of about twenty-five with a Dutch accent. Crisp, clear, firm mid-range voice, focused and a little impatient: a mason\'s draughtswoman sure of her measurements and tired of not being listened to.',
    sample: 'Off the lines, please. Thank you. Saskia Mol. I keep the tracing floor. This is the dome, full size, as near as the yard can lay it out. Every rib they cut is cut to this curve. The floor wears. Boots, carts, rain. And I think this one is wrong.',
    lines: ['Off the lines, please. Off the lines.', 'Every curve in that dome was drawn here first. Mind your boots.'],
  },
  {
    key: 'un_matthijs', name: 'Matthijs Brand', land: 'serra',
    describe: 'A thin young man of about twenty with a Dutch accent. Breathy, rapid tenor that catches and restarts; nervous and polite, a tanner\'s son out of his depth at the university, hopeful underneath.',
    sample: 'Sorry. Matthijs Brand. I dispute in three days, on the anatomy of the hand, before the whole faculty, and if I fail I go home to my father\'s tannery and scrape hides for the rest of my life. The tendons of the fingers number. No. Wait. Sorry.',
    lines: ['Sorry. The tendons of the fingers number. No. Wait.', 'If I could just reach the top shelf, I\'d be all right.'],
  },
  {
    key: 'we_lenert', name: 'Lenert Maas', land: 'serra',
    describe: 'A grey, careful man in his mid-sixties with a Dutch accent. Low, soft, measured voice, slow and exact, counting under his breath; conscientious, heavy-hearted, quietly immovable on a point of honesty.',
    sample: 'Seventeen. Seventeen ells and a hand. Lenert Maas. I\'m the Sealer. Every bolt woven in Ambry crosses this table. I measure it, and I put the Hall\'s lead seal on it with the length stamped in. A bolt without the seal is a bolt you were cheated on.',
    lines: ['Nineteen. Twenty. Sealed. Lay it flat, please.', 'A bolt without the seal is a bolt you were cheated on.'],
  },
  {
    key: 'cj_nanne', name: 'Nanne Corsini', land: 'serra',
    describe: 'A woman of about sixty with an Italian accent. Low, smoky, unhurried voice, cool and exact: a former vault-keeper with a planner\'s calm and a thief\'s dry humour. Quietly in charge of any room.',
    sample: 'You came up the stair, so you\'re a tanner, or you\'re interested. You aren\'t a tanner. Nanne Corsini. For twenty-two years I kept the Corvo vault. I know every lock in it, every guard by name, and where each likes to stand when he thinks nobody\'s counting.',
    lines: ['Wipe your feet. Not for me. For the chalk.', 'Twenty-two years in that vault. I could walk it blind.'],
  },
];
