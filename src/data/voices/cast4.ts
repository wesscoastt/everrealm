import type { VoiceCast } from '../soundBank';

// Voices for townsfolk, keepers, stablemasters and side-quest people, batch 4 (data/soundBank.ts, `npm run sounds`).
//
// Skipped (children: ElevenLabs won't design a child's voice):
//   Dilly Ashcroft (npcs.ts age 0), Tobin Wether (Joss's son, fourteen), Tansy Wade (Ferris's daughter, nine),
//   Wyn (the footpads' lookout, twelve), Wat Ellery (Jethro's apprentice, fourteen).
// Cast as young adults of about twenty: Rosie Penhallow (nineteen), Linus Tannet (nineteen), Jem Mallow (twenty),
// Kit Bawden, Davy Rowe.
// One voice for a crowd: 'Verandah Guard' (twenty guards at Awschitz and in Verandah), 'Verandah Marine' (two),
// 'Sailor' (three, off the Vigilant and the Morwenna).
export const CAST_4: VoiceCast[] = [
  // ---------------------------------------------------------------- Hollin Ford and the Wend
  {
    key: 'bram', name: 'Bram Tolley', land: 'counties',
    describe: 'A broad village smith of about forty with a Herefordshire burr. Deep, chesty bass, loud from years over the anvil, short blunt sentences, impatient with time-wasters. Exact about weights; warmer than he sounds.',
    sample: 'If it\'s a horseshoe, I\'m three days out. If it\'s a blade, four. Furnace and anvil are there for anyone who doesn\'t waste my fuel. Don\'t touch the ledger. And stand back from the sparks. They don\'t care whose coat it is.',
    lines: ['Horseshoe, three days. Blade, four. Don\'t touch the ledger.', 'Stand over there. The sparks don\'t care whose coat it is.'],
  },
  {
    key: 'pell', name: 'Pell Garrow', land: 'counties',
    describe: 'An old river fisherman of nearly eighty with a slow Gloucestershire burr. Thin, cracked, papery voice, long pauses, dry and grumbling, enjoys his own jokes more than anyone else does. Sixty years on the same bank.',
    sample: 'Penny water. Since that lot opened the Pit, the Wend tastes like a mouthful of coins. Trout don\'t care for it. Neither do I. Seventy years on this river and I\'ve never seen a glass eel. The youngsters see one every week.',
    lines: ['Penny water. The Wend tastes of coins since they opened the Pit.', 'Mind that board. It\'s had better men than you in the river.', 'Waiting\'s the bit people get wrong.'],
  },
  {
    key: 'joss', name: 'Joss Wether', land: 'counties',
    describe: 'A big, cheerful farmer in his late forties with a broad Wiltshire accent. Loud, rolling, good-natured baritone, talks a little too much and a little too fast, chuckles at himself. Easily distracted, kind.',
    sample: 'If you\'re here about the jellies, the salt\'s in the barn. If you\'re not, mind the wheat. I\'d walk you over, only I\'ve lost a boot again. The left one. It\'s always the left one. Our Tobin says I take it off in my sleep.',
    lines: ['Salt\'s in the barn, if it\'s the jellies. If not, mind the wheat.', 'You haven\'t seen a left boot about? Brown. Mine.'],
  },
  {
    key: 'gil', name: 'Gil Saxby', land: 'counties',
    describe: 'A pit hand of about forty with a Forest of Dean accent. Soft, drowsy, good-natured baritone, slurring a little, cheerful in a way that makes things worse. Weak, decent, funny about his own failings.',
    sample: 'Mm. Is it fifthday? It\'s fifthday. Fourthday\'s pay goes to the Low Water, and Mag locks our door at midnight, and the Oak doesn\'t. This is the good bench. The others have a knot in the seat that gets you in the back.',
    lines: ['Mm. Is it fifthday? It\'s fifthday.', 'That\'s the good bench. The others have a knot in.', 'I\'m better at kettles than at talking.'],
  },
  // ---------------------------------------------------------------- The Exchange's brokers
  {
    key: 'wray', name: 'Gideon Wray', land: 'counties',
    describe: 'A broker of about fifty with a smooth Leicestershire accent. Even, warm, unhurried tenor, a clerk\'s exact diction, never raises his voice. Courteous, patient, quietly proud of his ledger.',
    sample: 'Gideon Wray, for the Exchange. The guilds keep one book for the whole of the counties, and I read it to anyone who asks. Post a stack at your price and it leaves your pack. When it sells, the marks wait in the book for you.',
    lines: ['The book\'s open. Buying, selling, or just reading?', 'Posted in Ansbury, sold in Gullmouth. Same book.', 'The Exchange keeps a mark in every twenty. No more.'],
  },
  {
    key: 'tregear', name: 'Morwenna Tregear', land: 'counties',
    describe: 'A quick-witted harbour broker of about forty with a light Cornish accent. Bright, crisp mezzo, fast and businesslike, a trader\'s smile in the voice. Wants things sold, not admired.',
    sample: 'Morwenna Tregear. I keep the Exchange\'s book for the harbour. Same book as Ansbury\'s: post it here, sell it there. Selling? Price it to move. Nobody in Gullmouth pays for a thing twice, and nobody pays over the odds once.',
    lines: ['What are we selling? Price it to move.', 'Same book as Ansbury\'s. Post it here, sell it there.', 'Gullmouth won\'t pay over the odds. Not once.'],
  },
  {
    key: 'pound', name: 'Silas Pound', land: 'counties',
    describe: 'An elderly broker in his sixties with a Derbyshire accent. Dry, slightly wheezy voice, slow and wry, mutters asides under his breath. Sits at the Company\'s counter and trusts the Company about as far as the door.',
    sample: 'Silas Pound. The Company lends me this end of the counter. It\'s the same book as Ansbury\'s, whatever the Company tells you. They\'d like you to think their prices are the only prices. They aren\'t. Buying or selling?',
    lines: ['Buying or selling?', 'Same book as Ansbury\'s, whatever the Company tells you.', 'This end of the counter\'s the Exchange\'s. Theirs is that end.'],
  },
  // ---------------------------------------------------------------- Gullmouth
  {
    key: 'bett', name: 'Bett Rook', land: 'counties',
    describe: 'A hard, weathered chandler in her sixties with a Devon accent from the Plymouth waterfront. Low, rough alto, curt and unsmiling, talks while she works. Grief kept under a coil of rope; pays well for fish.',
    sample: 'Bett Rook. Rope, tackle, food. I pay well for fish and badly for everything else. Every boat in this harbour has my rope on it. My boy spliced half of it. Ansel. Nineteen. Now, are you buying, or are you standing in my door?',
    lines: ['Fish, I\'ll pay for. Everything else, I\'ll think about.', 'Rope, tackle, food. You\'re standing in my door.'],
  },
  {
    key: 'dbl_veale', name: 'Morwenna Veale', land: 'counties',
    describe: 'A former sailor in her mid-fifties with a low Cornish accent. Smoky, husky contralto, slow and close-mouthed, says the least she can and enjoys it. Weathered, unsentimental, quietly amused.',
    sample: 'Morwenna Veale. I buy doubloons. The Black Gull\'s, with the hanged man on the back. The sea took the hold and gives it back a coin at a time. I sailed on a ship called the Black Gull. That\'s two facts, and you can have them free.',
    lines: ['Doubloons. Black Gull doubloons. Bring me them.', 'Cold, aren\'t they? They always are.', 'I pay in goods, not questions.'],
  },
  {
    key: 'dl_penberthy', name: 'Aldous Penberthy', land: 'counties',
    describe: 'A harbour official in his mid-sixties, Cornish gentry with the accent mostly polished away. Smooth, plummy, self-satisfied baritone, slow and officious, a magistrate\'s dinner-table manner. Cold under the courtesy.',
    sample: 'Aldous Penberthy, reeve of this harbour. Dues by the tide, not after. If you have a complaint, the office is open until four. A well-run harbour is a quiet harbour, and I have kept this one quiet for twenty years.',
    lines: ['Dues by the tide, not after.', 'A well-run harbour is a quiet harbour.', 'Complaints to the office. It\'s open until four.'],
  },
  {
    key: 'bet', name: 'Bet Polglase', land: 'counties',
    describe: 'A widow in her mid-sixties with a broad Cornish accent. Strong, ringing, slightly cracked alto of a lifelong singer, brisk and bossy on the quay, soft when she talks about her husband. Beats time on anything.',
    sample: 'Tide\'s turning. Everything on this quay happens on the tide, me included. My Jory sang "Haul for Holmsey" at the capstan for thirty years. The words are about drowning and the tune\'s about pulling. Most people only want the tune.',
    lines: ['Tide\'s turning. Everything here happens on the tide.', 'Haul, you idle lot! Not you. Them.', 'My Jory hauled every boat up this slip.'],
  },
  {
    key: 'fg_jory', name: 'Hamon Kessell', land: 'counties',
    describe: 'A heavy, grey-bearded swordsman in his late fifties with a deep Cornish accent. Big, tired, gravelled bass, slow and plain, shame sitting under the gruffness. Hangs his sword on the back of the door like a coat.',
    sample: 'Chapter house. If you\'ve trouble, sit down. If you are trouble, stand up. The roof leaks, there\'s no work, and I\'d nothing to say. I keep the house, and I sweep it. It\'s never been so clean.',
    lines: ['If you\'ve trouble, sit down. If you are trouble, stand up.', 'The roof leaks. Mind the bucket.', 'Swords on the door, not the table.'],
  },
  // ---------------------------------------------------------------- Harrowgate Works and the Raddle Barrens
  {
    key: 'wick', name: 'Wick Abery', land: 'counties',
    describe: 'A miner of about thirty with a South Yorkshire accent. Light, lively baritone gone flat with boredom, sardonic and self-mocking, sighs a lot. Laid up with a broken wrist and hating every idle hour.',
    sample: 'Cart came off the rail on a loading day and my wrist went under it. Bonesetter wanted six marks. I had three. So I sold my pick, didn\'t I. Clever. Now I sit by the bunkhouse and count the carts. Forty-one today.',
    lines: ['Wrist\'s mending. Slowly. Everything here\'s slow.', 'Don\'t shake my hand. Either of them.', 'Ask me about the wrist. Go on. Nobody else does.'],
  },
  {
    key: 'tamFeld', name: 'Lewin Feld', land: 'counties',
    describe: 'A company storekeeper in his mid-fifties with a flat Cheshire accent. Monotone, level, slightly nasal voice, recites prices like a man reading a notice. Not unkind; has decided not to have opinions on the Company\'s time.',
    sample: 'Company store. Company prices. I don\'t set them, I just say them. Boots, eleven. Lamp oil, two the pint. Picks at the posted rate, which is on the wall, which is where it stays. If you want a cheaper pick, there\'s a road out.',
    lines: ['Company store. Company prices. I don\'t set them, I just say them.', 'Prices are on the wall. They stay on the wall.'],
  },
  {
    key: 'doll', name: 'Doll Hobday', land: 'counties',
    describe: 'A canteen cook in her mid-fifties with a Birmingham accent. Broad, flat, no-nonsense voice, loud and bossy, mothers people by giving orders. Has fed the Works three shifts a day since before the Daughters had their name on the gate.',
    sample: 'Eat. The Company docks you for fainting. Stew\'s posted at the posted rate, same as everything else here. I feed three shifts a day and the night lot when they remember. Next shift\'s at the bell. Eat faster.',
    lines: ['Eat. The Company docks you for fainting.', 'Next shift\'s at the bell. Eat faster.', 'Stew\'s at the posted rate. Like everything.'],
  },
  {
    key: 'tamhaig', name: 'Rob Haig', land: 'counties',
    describe: 'A smelter man in his mid-forties with a Lanarkshire Scots accent. Deep, rough, smoke-dried voice, few words, slow and solid. Respects Joan Harrowgate\'s furnace the way other men respect a kirk.',
    sample: 'Hot work. Joan Harrowgate runs the smelter like a kirk. You don\'t swear near her furnace and you don\'t lie near her. Her sisters do both. I\'ve fed that furnace a long while now. It\'s never once lied to me.',
    lines: ['Hot work.', 'You don\'t swear near Joan\'s furnace. Or lie near her.', 'That furnace has never once lied to me. Can\'t say that of folk.'],
  },
  {
    key: 'adacleave', name: 'Ada Cleave', land: 'counties',
    describe: 'A rail-gang worker of about thirty with a Teesside accent. Quick, sharp, slightly nasal voice, blunt and sardonic, does her sums out loud. Tough, and tired of the Company leaving old iron where it lies.',
    sample: 'Rail\'s down in the cut again. Redbacks nest on old iron. The Company leaves the old rail where it lies because shifting it costs a day. So we have redbacks. That\'s the sum. And somebody\'s pulling spikes out of my new rail.',
    lines: ['Rail\'s down in the cut again.', 'Redbacks nest on old iron. Company won\'t shift it. That\'s the sum.'],
  },
  {
    key: 'stable_harrowgate', name: 'Walt Brindley', land: 'counties',
    describe: 'A company horse-master in his mid-fifties with a Potteries Staffordshire accent. Gruff, heavy, rumbling voice, slow and grudging, protective of his animals and his stable lads. Says "company" like a swear word.',
    sample: 'Company Stables. These pulled ore carts till the rails came in. Now they pull whoever pays. The chestnut\'s a cart horse that learned to be ridden. The shire never learned to hurry, but nothing on the road moves her.',
    lines: ['Company stock. They pulled ore till the rails came.', 'The shire never learned to hurry. Nothing moves her.'],
  },
  {
    key: 'rd_cora', name: 'Cora Gaskin', land: 'counties',
    describe: 'A young woman of about thirty with a West Cumbrian accent. Clear, quick, slightly sharp voice, guarded and defensive, worry coming out as irritation. Fiercely protective of a stubborn old uncle.',
    sample: 'Bread for my uncle. Thursdays. He says he doesn\'t need it. He\'s blind. He\'s been blind since harvest and he won\'t say it. He walks those cistern lips every morning with his arm out. One morning he\'ll walk into one.',
    lines: ['Bread for my uncle. Thursdays. He says he doesn\'t need it.', 'He doesn\'t need bread, he says. He takes it anyway.'],
  },
  // ---------------------------------------------------------------- Fellers' Camp and Scarth
  {
    key: 'odo', name: 'Odo Fenn', land: 'counties',
    describe: 'A stout camp cook in his mid-fifties with a Shropshire accent. Round, comfortable, slightly hoarse voice, unhurried, a grumbler with a smile in it. Feeds twelve fellers and complains about every one of them.',
    sample: 'Stew\'s on. Stew\'s always on. Stores are what\'s left. Twelve fellers, one cook, and Harrowgate\'s order, and the order eats more than the fellers do. Sit down if you like. Mind the pot. It\'s older than the camp.',
    lines: ['Stew\'s on. Stew\'s always on. Stores are what\'s left.', 'Twelve fellers, one cook. Guess which one\'s tired.'],
  },
  {
    key: 'bryn', name: 'Bryn Hale', land: 'counties',
    describe: 'A hill shepherd in his mid-forties with a soft mid-Wales accent. Low, gentle, weathered baritone, slow and plain-spoken, a little hoarse from the cold. Stubborn about his flock, short with fuss.',
    sample: 'Leg went under me on the scree. I can\'t stand on it. The ewes are in the fold, all fourteen. Tell Cai the ewes first. Fourteen ewes is the house. I\'ve got the fire, and the bothy\'s stone. I\'ll keep.',
    lines: ['Fourteen ewes. That\'s the house, that is.', 'Snow on the tops by night. You can smell it.', 'Ewes first. Always the ewes first.'],
  },
  {
    key: 'nia', name: 'Nia Prosser', land: 'counties',
    describe: 'A shepherd in her mid-fifties with a South Wales valleys accent. Lilting, warm but wary alto, quick and practical, drops her voice near the crack in the hill. Plain-spoken, superstitious, and ashamed of it.',
    sample: 'Nine in one night, at Martinmas. No blood at the hurdles. Something came up from the back and went down again the way it came. Wolves, the Watch says. Wolves don\'t carry off nine ewes without a mark on the gate.',
    lines: ['Mind the hurdles. I\'ve only just mended them.', 'If you go in, take people. And close the hurdles after.'],
  },
  {
    key: 'sf_ord', name: 'Lionel Ord', land: 'counties',
    describe: 'A thin surveyor in his mid-forties with a Northumbrian accent. Clipped, practical, slightly dry tenor, brisk and exact, a man of chains and numbers. Hard-headed about saving lives; quietly raw about his father.',
    sample: 'Lionel Ord, surveyor to the Charter. The Toll Office is putting posts on this road, white, every hundred yards. People die up here in fog. Posts will stop that. I\'ve pulled two men out of the snow on this road since Michaelmas.',
    lines: ['Mind the chain.', 'Posts every hundred yards. People die up here in fog.', 'Lionel Ord, surveyor to the Charter. Mind the flags.'],
  },
  // ---------------------------------------------------------------- Ansbury and the Turnpike
  {
    key: 'gisborne', name: 'Gisborne', land: 'counties',
    describe: 'A proud old bell-founder in his sixties with a Black Country accent. Deep, gravelled, rumbling voice, slow and deliberate, talks about metal as if it had manners. Broke, stubborn, quotes prices.',
    sample: 'Bell metal. Bronze with more tin in it. It rings. Pour it slow and it\'s sound. Pour it fast and it\'s full of holes and lies about its weight. Forty years I\'ve poured in this yard, and I\'ve never once hurried a mould.',
    lines: ['Bell metal wants a slow hand.', 'Pour it fast and it lies about its weight.', 'Sound metal rings. Bad metal just makes a noise.'],
  },
  {
    key: 'ferris', name: 'Ferris Wade', land: 'counties',
    describe: 'A big, easygoing night watchman of about forty with a Northamptonshire accent. Warm, laughing, rumbly baritone, jokes his way out of things, slows right down when cornered. Can\'t read; proud of his drawings.',
    sample: 'Ferris Wade. Night watch. Day watch too, when Strake\'s feeling generous. I stand here, count bells, and draw what comes through. Mostly nothing comes through, and I draw that too. It\'s a very good drawing of nothing.',
    lines: ['Nothing came through. I drew it.', 'Night watch. Day watch too, when Strake\'s feeling generous.', 'I count bells. I\'m good at bells.'],
  },
  {
    key: 'dory', name: 'Dory Pask', land: 'counties',
    describe: 'A loud pie-seller in her mid-forties with a London market accent. Big, brassy, quick voice made for shouting over a crowd, never sits down, laughs mid-sentence. Sharp, friendly, all business.',
    sample: 'Mutton, eel, Weighhouse! Mutton\'s mutton. Eel\'s eel. The Weighhouse is the big one, because it\'s heavy, and old Penhallow took it personally. I sell twice as many now. Pie or not? There\'s a queue behind you, and it\'s hungry.',
    lines: ['Mutton, eel, Weighhouse! Hot, and heavy!', 'Pie or not? There\'s a queue behind you.', 'The Weighhouse is the big one. Because it\'s heavy.'],
  },
  {
    key: 'rosieHome', name: 'Rosie Penhallow', land: 'counties',
    describe: 'A sharp young woman of about twenty with a crisp, educated Midlands accent. Clear, bright, quick soprano, precise and impatient, corrects people without meaning to. Clever, proud, restless to be somewhere else.',
    sample: 'Grandfather does the weighing. I do the arithmetic. Between us we\'re one honest man. He wants me to keep his books for thirty years and wear a chain indoors. I can add a column faster than he can read one.',
    lines: ['Grandfather does the weighing. I do the arithmetic.', 'Three ounces out. Somebody\'s always three ounces out.'],
  },
  {
    key: 'davyHome', name: 'Linus Tannet', land: 'counties',
    describe: 'A young carter of about twenty with a Warwickshire accent. Light, tight tenor, quick to bristle, proud and a little ashamed, talks fast when cornered. Good with wheels, bad at letters home.',
    sample: 'Tell her I\'m well. I\'m not well. I\'m on the slate, is what I am. Thirty-four marks at the company store. They take it out of my pay before I see it, and every week there\'s something new on it. Pryce is always kind first.',
    lines: ['Mind the wheel. I\'ve only just got it true.', 'Mam does a D like a pair of bellows. You\'d know it anywhere.'],
  },
  {
    key: 'jem', name: 'Jem Mallow', land: 'counties',
    describe: 'A quiet young man of about twenty with a slow Oxfordshire accent. Low, soft, steady voice, deeper than his years, says few words and means them. Shy, patient, good with his hands.',
    sample: 'Jem Mallow. I drove for my dad. Now it\'s rope. Bett\'s teaching me splices. Rosie writes everything down, and spells it right, and corrects mine. I don\'t mind. Rope\'s honest. You can see where it\'s going to give.',
    lines: ['I owe that gate a kindness. Ferris knows why.', 'Not much of a talker. Rosie does the talking.'],
  },
  {
    key: 'hetty', name: 'Hetty Brannock', land: 'counties',
    describe: 'A brisk innkeeper of about fifty with a Berkshire accent. Dry, level, slightly husky alto, counts things out loud, wry about everybody. Runs the house and sorts the Post without looking up.',
    sample: 'The Waystation. Two marks a bed, one for the barn. On firstday Harrowgate\'s drivers take every bed in the house. I sort the Post as well. Bess drops the bag, I sort it by county, the next cart takes it on. Mostly it\'s bills.',
    lines: ['Two marks a bed. Barn\'s one.', 'Firstday, the company drivers have every bed.', 'Mostly it\'s bills. People pay to send bills.'],
  },
  {
    key: 'mercy_ansbury', name: 'Mercy Haddow', land: 'counties',
    describe: 'A travelling packwoman in her mid-fifties with a Kentish accent. Brisk, raspy, road-roughened voice, quick and cheerful, a seller\'s patter with no time to stop. Eleven years on the round and never once early.',
    sample: 'Mercy Haddow. I carry what the shops don\'t. Treasure maps, mostly. People find a map and can\'t be bothered to dig. I buy them for a mark and sell them for sixty. Somebody has to dig. Have a look; I\'m gone again tomorrow.',
    lines: ['Have a look. I\'m gone again tomorrow.', 'Maps nobody\'s dug. Somebody has to.', 'Eleven years on the round. Never once early.'],
  },
  {
    key: 'stable_ansbury', name: 'Rafe Pellow', land: 'counties',
    describe: 'A stablemaster of about fifty with a Hertfordshire accent. Calm, low, even baritone, unhurried and reassuring, the same voice he uses on a nervous horse. Proud of steady stock.',
    sample: 'Ansbury Stables. Every horse here has been through the fair crowd twice and the market on a Saturday. Nothing frightens them. They don\'t shy at carts, bells or crowds. That\'s what you\'re paying for.',
    lines: ['Town horses. Nothing frightens them.', 'Fair crowds, Saturday markets. These have seen both twice.'],
  },
  {
    key: 'stable_gullmouth', name: 'Nan Treloar', land: 'counties',
    describe: 'A stablemaster in her mid-forties with a North Devon accent. Bright, firm, slightly reedy voice, quick and sure, a horsewoman who brooks no nonsense. Proud of her marsh-bred stock.',
    sample: 'Gullmouth Stables. Marsh-bred, every one. They\'re raised on the salt marsh, so wet feet don\'t bother them and neither does the noise at the harbour. They\'ll stand still on a quay with a crate going over their heads.',
    lines: ['Marsh-bred, quay-steady.', 'They\'ll stand on a quay with a crate going over their heads.', 'Wet feet don\'t bother them.'],
  },
  // ---------------------------------------------------------------- The Waits, the Charter Hall and the Charter Arms
  {
    key: 'roley', name: 'Roley Spence', land: 'counties',
    describe: 'A cheerful horn player in his mid-thirties with a Lancashire accent. Bright, laughing, brassy baritone, quick and teasing, the only one of the Waits who laughs. Six years blowing the Post horn; flat, allegedly.',
    sample: 'Roley Spence. Horn, cupboard, and the only Wait who laughs. I blew the horn on the Charter Post for six years. Every stop, four notes. Tabitha heard me at the south gate and told me I was flat. I\'ve been flat for her ever since.',
    lines: ['Mind the gurdy. It plays whether you want it to or not.', 'Flat? Me? Tabitha says so. Tabitha says a lot of things.'],
  },
  {
    key: 'dorcas', name: 'Jenet Pym', land: 'counties',
    describe: 'A fiddler in her late twenties with a soft Shropshire accent. Low, quiet, breathy alto, very few words, pauses before she answers, half her attention on her strings. Dry, private, not unfriendly.',
    sample: 'Jenet. Fiddle. I play. That\'s my talking. You\'re rushing the second line. Everyone does. Slow down at the turn and let the bow do it. There. Better. Now go away and do it fifty times.',
    lines: ['Hm. Jenet. Fiddle. That\'s all of it.', 'Everyone rushes the second line. Don\'t.', 'I play. That\'s my talking.'],
  },
  {
    key: 'hal', name: 'Perran Truscott', land: 'counties',
    describe: 'A drummer in his mid-forties with a gentle Cornish accent. Deep, warm, calm bass, slow and evenly paced as if counting under it, a quiet smile in the voice. Keeps the time and thinks the tune is overrated.',
    sample: 'Perran Truscott. I keep the time. Everyone else keeps the tune, and they all think the tune\'s the important part. It isn\'t. Lose the tune and you can still march. Lose the time and you\'ve a crowd, not a band. One, two.',
    lines: ['One, two. One, two.', 'I keep the time. The rest of them keep the tune.', 'Lose the time and you\'ve a crowd, not a band.'],
  },
  {
    key: 'amos', name: 'Amos Hollis', land: 'counties',
    describe: 'A broadside printer of about fifty with a London accent. Quick, wiry, slightly nasal tenor, argumentative and witty, talks while he works the press. Ink to the wrists; believes in arithmetic and ballads.',
    sample: 'Broadsides, a penny. True ones cost the same. Forty thousand marks of road, bought for twelve. It isn\'t a song, it\'s arithmetic. The song is so people do the sum. Stand there. No, I\'ll read it. You\'ll read it wrong.',
    lines: ['Broadsides, a penny. True ones cost the same.', 'Evening edition\'s not dry yet. Don\'t touch.', 'It isn\'t a song, it\'s arithmetic.'],
  },
  {
    key: 'kellet', name: 'Hugh Kellet', land: 'counties',
    describe: 'A Gentleman Usher in his early sixties with a cultivated English court accent. Soft, silky, beautifully modulated baritone, unhurried and pleasant, every courtesy carrying a small warning. Never threatens; never needs to.',
    sample: 'Hugh Kellet. I keep the doors of the Charter Hall. The Speaker asked me to say only this: the Waits have walked in front of every Speaker for two hundred years, playing the March. If they play it again, the wage may be looked at kindly.',
    lines: ['Good day. Mind the step.', 'I keep the doors of the Charter Hall. All of them.', 'The Speaker likes things done the usual way.'],
  },
  {
    key: 'nan', name: 'Nan Pargeter', land: 'counties',
    describe: 'A tavern keeper of about sixty with a Bristol accent. Rich, throaty, amused alto, unhurried and knowing, a long memory for debts. Forty years behind the bar on the keep square.',
    sample: 'The Charter Arms. The clerks drink here on quarter-day and pay on the next one. I keep a book, and everybody\'s in it. Forty years on the keep square. I\'ve served three Speakers, two of them sober. The third\'s still in the book.',
    lines: ['Tab or coin?', 'Mind the step. Everyone does, after the third.', 'I keep a book, and everybody\'s in it.'],
  },
  {
    key: 'clement', name: 'Clement Fry', land: 'counties',
    describe: 'A tired Toll Office clerk of about forty with a mild Bedfordshire accent. Thin, soft, weary tenor, polite and careful, a decent man who has written down things he dislikes for fifteen years. Too honest after a drink.',
    sample: 'Every toll on the Turnpike goes through my ledger before it goes anywhere else. I\'ve never once seen where it goes after. Columns. All day, columns. Don\'t tell Mr Pike I said that. Or do. He knows.',
    lines: ['Columns. All day, columns.', 'Don\'t tell Mr Pike I said that. Or do. He knows.', 'Every toll goes through my ledger. I never see where after.'],
  },
  {
    key: 'joanpet', name: 'Margery Pettifer', land: 'counties',
    describe: 'A glover in her mid-fifties with a Worcestershire accent. Smooth, warm, confiding alto, a craftswoman\'s pride, a little gossipy, lowers her voice for secrets. Sells gloves by making you touch them.',
    sample: 'Kid leather. Feel that. The Collegium buys my gloves for handling crystal. Thick ones. They say it\'s warm, and it is, and they don\'t like to say why. I don\'t ask. I just charge them extra for the lining.',
    lines: ['Kid leather. Feel that.', 'The Collegium buys my thick ones. For the crystal. Don\'t ask.', 'Gloves are measured, not guessed. Give me your hand.'],
  },
  {
    key: 'josiah_pike', name: 'Josiah Pike', land: 'counties',
    describe: 'A senior Toll Office clerk of about fifty with a clipped, colourless Home Counties accent. Thin, dry, nasal tenor, precise and bloodless, speaks as if dictating minutes. Never touches anything that might commit him.',
    sample: 'Josiah Pike. Toll Office. I have here Harrowgate and Daughters\' count of their bonded store, three casks short, and the Charter\'s count of your oil, which is three casks long. I am not a clever man, but I can add.',
    lines: ['Josiah Pike. Toll Office. I won\'t keep you.', 'I am not a clever man. But I can add.', 'Everything in its column. That\'s all I ask.'],
  },
  {
    key: 'kit_bawden', name: 'Kit Bawden', land: 'counties',
    describe: 'A clever young lamplighter of about twenty with a Nottingham accent. Quick, bright, restless tenor, talks fast and grins through it, sure he\'s right about everything. Impatient, brave, a little reckless.',
    sample: 'Twelve lamps tonight. I could do twenty. Hester won\'t let me. Here\'s what nobody in the Toll Office knows. We go up after the second bell, take back three casks, exactly what they took off us, and nobody\'s lamp goes out. That\'s arithmetic.',
    lines: ['Twelve lamps tonight. I could do twenty.', 'It\'s not theft. It\'s arithmetic.', 'Hester won\'t let me do twenty. Hester\'s wrong.'],
  },
  {
    key: 'sam_penna', name: 'Sam Penna', land: 'counties',
    describe: 'An old ladderman in his seventies with a Cornish accent worn soft by forty years inland. Slow, gravelly, careful voice, cautious and weary, every word weighed. Has seen too much from the top of a ladder to be hasty.',
    sample: 'Third rung from the top on Kit\'s ladder. It creaks. One day it won\'t creak. I\'ve been up a ladder forty years. Here\'s the thing about a licence. It\'s a piece of paper in Mr Pike\'s drawer. If he tears it, there are no lamplighters.',
    lines: ['Third rung creaks. One day it won\'t.', 'Forty years up a ladder. You learn to look before you climb.'],
  },
  {
    key: 'col_orrin', name: 'Orrin Marchbank', land: 'counties',
    describe: 'A narrow, fastidious librarian in his late fifties with a precise educated English accent. Thin, reedy, hushed tenor, barely above a murmur, clipped and pedantic. Treats books as living things and people as a risk to them.',
    sample: 'Quiet, please. The books can hear you, and they\'re very old. Everything is catalogued. If you can\'t find it in the catalogue, you can\'t find it, and you are not a scholar. Touch the bindings by the edges. Don\'t lick your fingers.',
    lines: ['Quiet, please. The books can hear you.', 'Edges only. Don\'t lick your fingers.', 'If it isn\'t in the catalogue, you can\'t find it.'],
  },
  {
    key: 'col_crewe', name: 'Doctor Amyas Crewe', land: 'counties',
    describe: 'A well-fed academic in his late fifties with a plummy, Oxford-educated English accent. Rich, rounded, oily baritone, languid and self-assured, faintly bored. Very comfortable, and well paid to stay that way.',
    sample: 'Crystal is a subject for patient people. I am a very patient person. A footnote, in the next edition. The figure corrected, quietly, by a Fellow of the Collegium. You, perhaps. I would see you were paid for the work. Generously.',
    lines: ['Patience. Crystal is a subject for patient people.', 'I am a very patient person. Usually.', 'The Collegium is grateful. In its way.'],
  },
  {
    key: 'mus_nat', name: 'Nat Coverdale', land: 'counties',
    describe: 'A former toll rider of about forty with a Yorkshire Dales accent. Steady, dry, weathered baritone, laconic and observant, a quiet humour that takes a second to land. Still answers to his old number.',
    sample: 'Fourteen. Still answer to it. Six years I rode past that gorse twice a day. They never bothered a toll rider. Wolves can count buttons. Go at them from the road side, not the bank, and don\'t let the big grey get behind you.',
    lines: ['Fourteen. Still answer to it.', 'Wolves can count buttons. They never bothered a rider.', 'Kept the road six years. It hasn\'t forgotten me.'],
  },
  {
    key: 'mus_davy', name: 'Davy Rowe', land: 'counties',
    describe: 'A thin, nervous young man in his early twenties with a Leicestershire accent. Light, strained tenor, clipped and defensive, avoids eyes and talk. Guilty about something and tired of carrying it.',
    sample: 'Sorry. Busy. Three shillings a week from Pryce, for telling them which carts. I never told them anything else. My mother\'s rent went up when the Trust bought her row. I worked it out on a slate: they pay me with her rent.',
    lines: ['Sorry. Busy.', 'Busy. Really. Go and ask somebody else.', 'I\'m not avoiding you. I\'m avoiding everyone.'],
  },
  {
    key: 'fg_ellery', name: 'Commander Joan Ellery', land: 'counties',
    describe: 'A commander of the King\'s Guard in her mid-forties, educated southern English with a faint Hampshire edge. Clear, cool, firm alto, measured and frank, never wastes a word. Loyal to her king and honest about him.',
    sample: 'Commander Ellery, the King\'s Guard. The king remembers a favour. It\'s one of his better qualities. I won\'t lie to you. He hasn\'t asked it of us yet. He\'s a king. One day he\'ll need to, and on that day he won\'t ask.',
    lines: ['Commander Ellery. The King\'s Guard.', 'The king remembers a favour. One of his better qualities.', 'I won\'t lie to you. I haven\'t the time.'],
  },
  // ---------------------------------------------------------------- The Waystation's Long Stretch
  {
    key: 'ivo', name: 'Ivo Rendle', land: 'counties',
    describe: 'A big, scarred innkeeper in his mid-fifties with a Devon accent. Warm, deep, gravelly baritone, slow and kindly, a rider\'s steadiness. Twelve years on the road for the Charter; now feeds whoever comes off it.',
    sample: 'The Long Stretch. I rode this road twelve years for the Charter. Now I wait for it to come to me, and it does. They laid off the toll riders and kept the tolls. I put my severance into this roof. Sit. You\'ve walked far enough.',
    lines: ['Sit. You\'ve walked far enough.', 'Road\'s quiet. It\'s never quiet for long.', 'Number nine, I was. Six years on the long stretch.'],
  },
  {
    key: 'abel', name: 'Josiah Yeo', land: 'counties',
    describe: 'A carter of about forty-five with a slow Somerset accent. Easy, low, contented drawl, unhurried and laconic, a man who sleeps fine and says so. Shrewd in small ways.',
    sample: 'Three sacks, three tolls. The wolves go for the last cart. Always the last. I make sure I\'m second from last, and I sleep fine. Mostly. Tuesday I was last. I\'m not talking about Tuesday.',
    lines: ['Three sacks, three tolls.', 'Wolves take the last cart. I ride second from last.', 'Don\'t ask me about Tuesday.'],
  },
  {
    key: 'ruthv', name: 'Hester Vowles', land: 'counties',
    describe: 'A drover in her mid-thirties with a Dorset accent. Strong, clear, outdoor voice, cheerful and indignant by turns, quick to tell a story against officialdom. Freckled, tireless, practical.',
    sample: 'Drove two hundred sheep up the Turnpike and paid the toll by the head. The Weighhouse wanted to weigh them as well. I said they\'re sheep, not sacks. They weighed them. Two hundred head to Ansbury, and every one of them weighed.',
    lines: ['Two hundred head to Ansbury. Every one of them weighed.', 'They\'re sheep, not sacks. Tell the Weighhouse.'],
  },
  // ---------------------------------------------------------------- Cragsby, Holme Staithe, Scarrow Tor and the moor
  {
    key: 'watkemp', name: 'Jenkin Kemp', land: 'counties',
    describe: 'A cliff climber in his mid-thirties with an East Riding Yorkshire accent. Light, cheeky, quick tenor, a joker with a drink in his hand, cocky about heights. Sharp underneath about who gets the credit.',
    sample: 'Only the one. Somebody wrote "never go over drunk, Jenkin" on the knot board at the hut. I\'d like to know who. I\'d like to buy them a drink. The climmers find the birds, and the Collegium gets the credit. That\'s the cliff for you.',
    lines: ['Only the one. I\'m going over in the morning.', 'Never go over drunk. Somebody wrote that. About me.'],
  },
  {
    key: 'jennyt', name: 'Loveday Tonkin', land: 'counties',
    describe: 'An egg-gatherer of about forty with a Cornish accent. Bright, sharp, quick mezzo, proud and competitive, quick to laugh and quicker to bristle. Still has both eyes and puts it down to skill.',
    sample: 'Gannets bite. A gannet sitting tight will have your eye out. I\'ve still got both. That\'s skill, not luck, whatever Jenkin tells you. The village takes one egg in three from the ledges. Somebody\'s been taking all three.',
    lines: ['Gannets bite. I\'ve still got both eyes. That\'s skill.', 'One egg in three. Take more and there\'s no next year.'],
  },
  {
    key: 'stable_cragsby', name: 'Rob Tunstall', land: 'counties',
    describe: 'An elk-keeper of about forty with a North Yorkshire coast accent. Dry, wry, lightly gravelled baritone, deadpan, amused by visitors. Proud of his grandad\'s elk and fond of every bad-tempered one of them.',
    sample: 'You came all this way for a horse? We\'ve got one. We\'ve also got elk. Grandad broke the first elk to the saddle for a bet. They go anywhere a horse goes, and they judge every path you pick. Mind the antlers.',
    lines: ['Mind the antlers.', 'Came all this way for a horse? We\'ve got elk.', 'They go anywhere a horse goes. And they judge you for it.'],
  },
  {
    key: 'simfen', name: 'Sim Fenner', land: 'counties',
    describe: 'A fenland innkeeper in his mid-fifties with a slow Cambridgeshire Fens accent. Soft, deep, mild voice, unhurried and gently funny, a man who has won the same contest twenty-two years running and is a little embarrassed by it.',
    sample: 'The Eel and Punt. Eel pie\'s eel. Don\'t ask what else is in it, there isn\'t anything else. My father smoked eels in the back, and his father. The smoke\'s in the walls. You\'ll smell of it till Lady Day.',
    lines: ['Eel pie. Eel pie\'s eel. Nothing else in it.', 'Mind your feet, it\'s wet. It\'s always wet.', 'The smoke\'s in the walls. You\'ll smell of it till Lady Day.'],
  },
  {
    key: 'stable_holme', name: 'Martha Gedge', land: 'counties',
    describe: 'An old horse-wife in her seventies with a broad Norfolk accent. Creaky, sly, sing-song voice, long slow vowels, a knowing chuckle. Talks about the kelpie as if it were a difficult granddaughter.',
    sample: 'Staithe Stables. If you\'re here for the kelpie, everyone is. Look at the fen black first. He\'s the sensible one. The kelpie\'s grandmother came up out of the mere one winter and wouldn\'t go back. Keep her off the deep water.',
    lines: ['Keep her off the deep water. She gets ideas.', 'Here for the kelpie? Everyone is. Look at the black first.'],
  },
  {
    key: 'rudd', name: 'Abner Rudd', land: 'counties',
    describe: 'A sluice-keeper of about fifty with a flat Lincolnshire accent. Low, sullen, mumbling baritone, slow to answer, guilty and defensive. A man who took the company\'s shilling and hasn\'t enjoyed a day since.',
    sample: 'Tilly sent you. My sister. We\'ve not spoken since Candlemas, when I took the company\'s shilling to sit on this gate. The reed. Everyone wants the reed. The company wants wheat where the mere was. The gate opens when they say.',
    lines: ['Company gate. Company sits on it. That\'s me.', 'Gate opens when the company says. Every night.'],
  },
  {
    key: 'kitto', name: 'Senara Kitto', land: 'counties',
    describe: 'A warm, nosy innkeeper in her mid-forties with a Cornish accent. Round, motherly, fast-talking mezzo, laughs easily, knows everyone\'s business and everyone\'s croup. Practical; believes in steam and honey.',
    sample: 'The Tinners\' Arms. Pasty, char, or the fire. The fire\'s free. Bitter-moss? That\'s it. Smells like a wet dog in a church. Into the kettle with it. Steam under a blanket, and honey in warm milk. That\'s for croup, and for most things.',
    lines: ['Pasty, char, or the fire. The fire\'s free.', 'Steam and honey. That\'s for croup, and for most things.'],
  },
  {
    key: 'polgrain', name: 'Pasco Polgrain', land: 'counties',
    describe: 'A quarry ganger of about forty with a hard Cornish accent. Loud, flat, gravelly voice used to shouting over stone, short and blunt, faintly scornful. Counts everything in setts and shifts.',
    sample: 'Wedges go in firstday. Eight setts to the yard. You can watch. The mothers won\'t. Six men on this face, and the company pays by the yard, not the day, so stand clear and don\'t talk to them.',
    lines: ['Setts, eight to the yard.', 'Wedges go in firstday. You can watch.', 'Stand clear. The company pays by the yard.'],
  },
  {
    key: 'stable_scarrow', name: 'Clem Hosken', land: 'counties',
    describe: 'An old moorman of about eighty with a deep, slow Cornish accent. Gravelly, weathered, low bass with long pauses, sparing with words, stubborn as his rams. Forty years on the tor; quietly in awe of the stag.',
    sample: 'Tor Stables. Rams for the moor. And the stag, if you\'ve the marks. Tor rams don\'t fall. Too stubborn. The stag comes down off the tor to the holed stone on the longest night. I\'ve had two in forty years. That\'s the second.',
    lines: ['Rams. And the stag.', 'Tor rams don\'t fall. Too stubborn.', 'Two stags in forty years. That\'s the second.'],
  },
  {
    key: 'bell_morwenna', name: 'Morwenna Pentreath', land: 'counties',
    describe: 'A peat cutter of about forty with a Cornish moorland accent. Low, flat, hollow alto, slow and controlled, grief held down hard under short sentences. Sleeves black to the elbow; done with asking nicely.',
    sample: 'That\'s my mother\'s wedding penny. My sister was Jenna. In March they found her in Gorse Mere. The dog was in the mere too, with a stone tied to it. The constable wrote "accident". So I rang the bell.',
    lines: ['Peat\'s wet this year. Everything\'s wet this year.', 'Cut it wet, stack it high, burn it next winter.'],
  },
  {
    key: 'bell_constable', name: 'Constable Treen', land: 'counties',
    describe: 'A village constable of about fifty with a slow Cornish accent. Mild, weary, mid-pitched voice, apologetic and plain, a man who would much rather it were sheep. Honest once pushed, and ashamed of March.',
    sample: 'Constable of the Tor. If it\'s sheep, see the reeve. If it\'s anything else, see me, and I hope it\'s sheep. I wrote "accident" in March because a man swore an oath. I should have asked who he owed money to.',
    lines: ['If it\'s sheep, see the reeve. If it isn\'t, I hope it is.', 'Constable of the Tor. What\'s happened now?'],
  },
  {
    key: 'bell_third', name: 'Elias Bunt', land: 'counties',
    describe: 'A big miner in his mid-forties with a Dartmoor Devon accent. Very deep, slow, quiet bass, calm in a way that frightens people, few words. Has been angry a long time and is long past shouting.',
    sample: 'Third bell. Deepest but one. Number Four came down at Candlemas. Three men under it. Pryce keeps the pay book in there. Every prop he didn\'t buy is in it as a shilling saved. Paper burns. Men don\'t forget.',
    lines: ['Deepest but one.', 'Third bell. I hear it in my sleep, and I sleep badly.', 'Paper burns. Men don\'t forget.'],
  },
  // ---------------------------------------------------------------- Verandah and Awschitz Fort
  {
    key: 'aw_trezise', name: 'Verandah Guard', land: 'counties',
    describe: 'A garrison soldier of about thirty with a Cornish accent. Plain, steady, mid-range voice, clipped and dutiful, a little bored and a little cold. Speaks like a man on a long watch who would like it to end.',
    sample: 'Nothing on the water. Nothing on the road. Keep your hands where I can see them, and keep to the road inside the walls. If you\'ve business with the captain, she\'s in the yard. If you\'ve business with me, make it quick. It\'s cold up here.',
    lines: ['Nothing on the water. Cold up here.', 'Keep your hands where I can see them.', 'Keep moving. No blades out inside the walls.'],
  },
  {
    key: 'aw_quay', name: 'Wenna Chegwidden', land: 'counties',
    describe: 'A boatwoman of about forty with a broad Cornish accent. Strong outdoor voice pitched to carry over wind, brisk and practical, good-humoured. Knows every boat on the coast by its patches.',
    sample: 'Mind the gap between the boards. The garrison\'s supplies come in by water, because the road floods every spring. Every boat on this coast, I know by her patches. That one\'s from Gullmouth. Badly mended.',
    lines: ['Mind the gap between the boards.', 'Supplies come in by water. The road floods.', 'I know every boat on this coast by her patches.'],
  },
  {
    key: 'aw_smith', name: 'Jory Pascoe', land: 'counties',
    describe: 'A fort smith in his mid-forties with a Cornish accent. Light, quick, slightly raspy tenor, cheerful and matter-of-fact, talks in lists. Busy, practical, glad of the work.',
    sample: 'Horseshoes, hinges, spearheads. In that order, most weeks. The garrison wears out boots faster than I can nail them. If it\'s bent, bring it. If it\'s broken, bring it sooner. And don\'t lean on the quench tub.',
    lines: ['Horseshoes, hinges, spearheads. In that order, most weeks.', 'If it\'s bent, bring it. If it\'s broken, bring it sooner.'],
  },
  {
    key: 'aw_marine1', name: 'Verandah Marine', land: 'counties',
    describe: 'A young marine in his mid-twenties with a Plymouth Devon accent. Bright, cocky, carrying tenor, quick and joking, too confident by half. Likes his post and says so.',
    sample: 'Nothing on the horizon. They say the wreckers have a cutter now. Let them try. Best view on the coast up here, and they pay me for it. Sail to the north-west. No. A gull. It\'s always a gull.',
    lines: ['Nothing on the horizon. Let the wreckers try.', 'Best view on the coast, and they pay me for it.'],
  },
  {
    key: 'aw_gunner', name: 'Gunner Pellow', land: 'counties',
    describe: 'A naval gunner in his fifties with a Cornish accent. Hoarse, loud, half-deaf bark of a man who stands next to cannon, rhythmic and chanting when he drills. Gruff, devoted to his guns.',
    sample: 'Swab, load, ram. Swab, load, ram. Again. She pulls left. They all pull left, so you lay her a hand to the right and you don\'t tell the lieutenant. You! Mind the rammer. It doesn\'t care who it hits.',
    lines: ['Swab, load, ram. Swab, load, ram.', 'She pulls left. They all pull left.', 'Mind the rammer. It doesn\'t care who it hits.'],
  },
  {
    key: 'aw_sailor', name: 'Sailor', land: 'counties',
    describe: 'A sailor of about thirty with a Portsmouth accent. Rough, cheerful, breathy voice of a man hauling on lines, quick laugh, a working shout. Glad to be ashore and permanently hungry.',
    sample: 'Heave! And again! Three weeks of salt beef and ship\'s biscuit, and the bread ashore tastes like a wedding. They\'ve given us two days. I mean to sleep through one and eat through the other.',
    lines: ['Heave! And again!', 'Three weeks of salt beef. Any bread tastes like a wedding.', 'Two days ashore. I mean to eat through both.'],
  },
  {
    key: 'stable_verandah', name: 'Jenna Penrose', land: 'counties',
    describe: 'A stablemaster of about forty with a refined Cornish accent. Cool, smooth, precise mezzo, a breeder\'s pride, slightly haughty. Sells only to buyers she approves of.',
    sample: 'Verandah Stables. Three bloodlines, all written down, all the way back. Black, gold and dapple. The island breeds those three and nothing else. If you want a cob, the Counties have plenty. Here, you buy a pedigree.',
    lines: ['Pure-bred. Every one in the book.', 'If you want a cob, the Counties have plenty.', 'Three bloodlines, written down, all the way back.'],
  },
  {
    key: 'stable_verforge', name: 'Petroc Hext', land: 'counties',
    describe: 'A stableman in his mid-thirties with a soft South Devon accent. Easy, friendly, light baritone, relaxed and chatty. Shares a wall with the smithy and likes the noise.',
    sample: 'Forge Yard Stables. Jowan shoes them through the wall, and I keep them. Every horse here has new iron on its feet. Black and dapple, the island\'s own. Jenna at the big stables by the gate keeps the gold. Ask her nicely.',
    lines: ['Shod next door, fed in here.', 'Every horse here has new iron on its feet.', 'Want the gold? Ask Jenna by the gate. Nicely.'],
  },
  // ---------------------------------------------------------------- Amberwold Downs
  {
    key: 'downs_book', name: 'Barnabas Quick', land: 'counties',
    describe: 'A bookmaker of about fifty with a fast East London patter. Big, brassy, carrying voice, quick-fire and theatrical, a showman\'s rasp. Laughs at his own odds and never quite stops selling.',
    sample: 'Barnabas Quick, making the book since before you were born. A race every six minutes, six to post, win only. You back a horse at the price on the board, and if it wins I pay you the price. If it doesn\'t, I buy myself something nice.',
    lines: ['Prices on the board! Get on before the stalls!', 'Brightcoat\'s short. Short as my temper.', 'Somebody back a long shot. It\'s been a dull week.'],
  },
  // ---------------------------------------------------------------- Morrow: Viking City
  {
    key: 'dm_mads', name: 'Mads Teig', land: 'morrow',
    describe: 'A big bail bondsman in his late fifties with a Danish accent in English. Deep, slow, heavy bass with a dry gallows humour, deadpan and unimpressed. Forty years of standing bail; trusts nobody and is rarely wrong.',
    sample: 'Mads Teig. Bonds and sureties. If you have come to ask me to stand bail for a cousin, the answer is I have met your cousin. I have stood bail forty years. Nobody comes to me happy. That is fine. I am not paid to be liked.',
    lines: ['Bonds, sureties, bail. Nobody comes to me happy.', 'I\'ve put my name to worse people than you. Not many.'],
  },
  {
    key: 'dm_bjarke', name: 'Bjarke Ness', land: 'morrow',
    describe: 'A charming smuggler in his mid-thirties with a Norwegian accent in English. Warm, easy, lazily musical baritone, smiling and confident, every sentence an invitation. Likeable on purpose, and dangerous because of it.',
    sample: 'Sit down, both of you. The sand\'s warm. Eighteen months, and you look better than I do. That\'s the cells for you. Regular meals. Now listen. Regatta night, the stewards carry the purse across in their own boat, two men and a lantern.',
    lines: ['Sit down. The sand\'s warm.', 'A fire I didn\'t have to build. The best kind.', 'Everyone on the isles knows my boat. Nobody catches her.'],
  },
];
