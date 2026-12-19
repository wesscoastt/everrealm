import type { VoiceCast } from '../soundBank';

// Voices for the rest of the talkers, batch 9 (data/soundBank.ts, `npm run sounds`).
// Skipped, children under sixteen: Pim (the Baths' towel boy), Kees (the Weavers' bobbin boy), Tibbe (Brecht
// Aelst's boy), Pip Rudd (tally-boy at Low Tide) and Tobin Platt (Ebba Platt's boy); all npcs age 0 to 0.1.
// Cast as about twenty: Fen Scutt (gammer.ts age 0.15) and Jowan Rowse (isleSide.ts age 0.2).
// One voice for two ids: Ketil Sund (vs_ketil, and vs_ketilH on the Holm), Jowan Rowse (jowan_still, then jowan at
// home), Tom and Rob Ennor (n7_ at the cut, n8_ at the tents), Jacca Pengelly (jacca, and camp3_jacca in the tower).
export const CAST_9: VoiceCast[] = [
  // ---------------------------------------------------------------- Ambry: the Baths
  {
    key: 'ba_celestine', name: 'Celestine Vael', land: 'serra',
    describe: 'A woman in her mid-forties with a soft Walloon French accent. Smooth, low, velvety mezzo, unhurried and gracious, every word chosen; a hostess who sells comfort by the hour and keeps her own counsel. Polite warmth over steel.',
    sample: 'Celestine Vael. The Rose House is private baths, by the hour or by the evening. The tiled pool, warmed towels, wine extra. I don\'t ask who you are at the door. I only ask that you leave the water as you found it.',
    lines: ['By the hour, or by the evening. Towels warmed. Wine extra.', 'The tiled pool has an hour free before the second bell.'],
  },
  {
    key: 'ba_teodora', name: 'Teodora', land: 'serra',
    describe: 'A heavy-set woman of about sixty with a broad southern Italian accent. Loud, throaty, laughing contralto, quick and generous, talks with her hands; a bath-keeper with half-barrels for tubs who hears every secret in town and loves it.',
    sample: 'Teodora. A hot tub for a copper, all day, every day. The Rose House has a tiled pool. I have barrels cut in half and the same water, and you come out just as clean. Sit, sit. A woman with a tub hears everything.',
    lines: ['A hot tub for a copper! Same water as the Rose House.', 'Bring your own soap, or buy mine. Mine smells better.', 'Sit. Everybody talks in the tub. You will too.'],
  },
  {
    key: 'ba_ewout', name: 'Ewout Siebel', land: 'serra',
    describe: 'A big man near eighty with a slow Twente Dutch accent. Deep, heavy, cavernous bass, very few words with long pauses between, calm as hot stone; he keeps the Sweating House and believes his silence is part of the cure.',
    sample: 'Sit. Sweat. That is all I say in here. People come to think of nothing. If I talk, they think of me. Water on the stones when I say, not before. Out by the bell. Sit.',
    lines: ['Sit. Sweat. Think of nothing.', 'Water on the stones when I say. Not before.', 'Out by the bell. Not a minute after.'],
  },
  // ---------------------------------------------------------------- Ambry: the Shambles
  {
    key: 'sh_hanno', name: 'Hanno Bleek', land: 'serra',
    describe: 'A thin man of about seventy with a brisk Amsterdam Dutch accent. A huge, ringing auctioneer\'s tenor, far bigger than his body, rattling fast with a showman\'s patter; leans in to hear you, right ear first. Cheerful, shrewd, fair.',
    sample: 'Hanno Bleek. Thirty-one years I\'ve sold beasts on this floor. Sales at noon, every day the gate\'s open. And remember, a nod is a bid. Anybody\'s nod. I\'ve twice sold a calf to a man who was only shaking off a fly.',
    lines: ['Sales at noon! A nod is a bid, so mind your head.', 'Thirty-one years at the ring. Speak up, I\'m half deaf from it.'],
  },
  {
    key: 'sh_baart', name: 'Joris Baart', land: 'serra',
    describe: 'A big, heavy man of about sixty with a broad Antwerp Flemish accent. Low, flat, thick baritone, slow and blunt, never raised; jointing meat while he talks, he hands out his words like cuts, clean and final. Unhurried power.',
    sample: 'Joris Baart. Beef, by the joint or the side. Warden of the Butchers\' Company, this year and the eleven before it. Nobody cheated anybody on this street. People sign, and then they pay. That\'s all a licence is.',
    lines: ['Beef. By the joint or the side.', 'Suet\'s free with a pie order. Don\'t ask twice.', 'Every licence on this street has my name on it.'],
  },
  {
    key: 'sh_griet', name: 'Griet Mond', land: 'serra',
    describe: 'A stout woman in her mid-sixties with a coarse Rotterdam Dutch accent. Loud, gravelly, smoke-rough alto, cheerful and shameless, a market crier\'s bark; she sells offal and dares you to pull a face about it.',
    sample: 'Griet Mond. Tripe and onions, stewed trotters, black pudding, brawn on a Friday. Nothing wasted. Don\'t make that face. You eat the rest of the pig happily enough. I like a fair deal. I like my stall more. That\'s the Shambles.',
    lines: ['Tripe and onions! Hot! Nothing wasted!', 'Don\'t make that face. You\'d eat the rest of the pig.', 'Trotters, black pudding, and brawn on a Friday.'],
  },
  {
    key: 'sh_harle', name: 'Widow Harle', land: 'serra',
    describe: 'A wiry widow of about fifty with a dry Zeeland Dutch accent. Light, sly, breathy mezzo with a conspirator\'s lilt, half laughing; she tells everyone exactly where her game was poached, because nobody believes a widow.',
    sample: 'Rabbit, hare, pigeon. Pheasant in season. You\'re wondering where it came from. Everybody does. The pheasants are off the Corvo partners\' woods, where nobody\'s allowed to shoot. I tell everyone. Nobody believes a widow.',
    lines: ['Rabbit! Hare! Pigeon! Pheasant in season!', 'You\'re wondering where it came from. Ask me. I\'ll tell you.', 'Nobody believes a widow. That\'s the beauty of it.'],
  },
  {
    key: 'sh_gerrit', name: 'Gerrit Prins', land: 'serra',
    describe: 'A solid man of about forty with a Groningen Dutch accent. Even, nasal, sing-song tenor, cheerful and repetitive as a counting rhyme; a toll-keeper at the market gate who loves his tariff and never tires of his joke about the geese.',
    sample: 'Gerrit Prins. Toll. A penny a hoof, two for a horned one. Geese go free, because nobody has ever managed to count a goose. Pigs are a penny, and they argue. Sheep are a penny, and they don\'t. Pay at the gate, not after.',
    lines: ['A penny a hoof! Two for a horned one!', 'Geese go free. Nobody\'s ever managed to count a goose.', 'Pay at the gate, not after. After, it\'s double.'],
  },
  // ---------------------------------------------------------------- Ambry: the Weavers
  {
    key: 'we_ploeg', name: 'Cornelis Ploeg', land: 'serra',
    describe: 'A well-dressed man of about fifty with a cultivated Brabant Dutch accent. Soft, smooth, mellow baritone, unhurried and courteous, a salesman\'s easy charm with strain beneath it; he pours you wine before you\'ve said why you came.',
    sample: 'Cornelis Ploeg, clothier. Broadcloth, kersey, say, every bolt of it sealed. Feel that. Go on. Fifty looms work for me on this street, and the Callis buyers pay when they please. Sit down. There\'s wine under the counter.',
    lines: ['Broadcloth, kersey, say. Every bolt sealed. Feel that. Go on.', 'Sit, sit. There\'s wine under the counter for a buyer.'],
  },
  {
    key: 'we_aletta', name: 'Aletta Kroon', land: 'serra',
    describe: 'A wiry woman in her mid-forties with a clipped Leiden Dutch accent. Brisk, dry, slightly hoarse mezzo, quick and rhythmic as a loom, never stops working to talk; proud of cloth she has never once woven short.',
    sample: 'Aletta Kroon. Mind the shuttle. Three shuttles crossed, that\'s my mark, and I\'ve never woven short in my life. Twenty ells off this loom, on my own rod, wet and dry. Ask anyone on this row. Light\'s going. Say what you came for.',
    lines: ['Mind the shuttle. Light\'s going.', 'Say it while I work. I don\'t stop for talk.', 'Three shuttles crossed. That\'s my mark. It\'s never been short.'],
  },
  {
    key: 'we_dolf', name: 'Dolf Tromp', land: 'serra',
    describe: 'A heavy man in his mid-fifties with a broad, rural Drenthe Dutch accent. Thick, slow, rumbling bass, flat and careful, long pauses while he thinks; he counts every piece on a tally stick and is ashamed of the nights he didn\'t.',
    sample: 'Dolf Tromp. I keep the field. Every piece in at dusk, notched on the stick. Every piece out at dawn, notched again. Nobody has ever lost a piece off my field. Don\'t touch the cloth. It\'s wet.',
    lines: ['In at dusk, out at dawn. Notched on the stick.', 'Don\'t touch the cloth. It\'s wet, and it\'s not yours.'],
  },
  {
    key: 'we_nel', name: 'Nel Haak', land: 'serra',
    describe: 'A stout woman of about seventy with a warm Utrecht Dutch accent. Round, motherly, slightly breathless alto with a hearty laugh in it, sing-song and bossy; she carries dinner to weavers who never stop, and wants her bowls back.',
    sample: 'Nel Haak. Pease pottage, hot, and oatcakes. The weavers don\'t stop for their dinner, so their dinner comes to them. They stop when the belfry rings, eat my pottage, and go back up to work by a candle. Bring your bowl back, mind.',
    lines: ['Pottage! Hot pottage! Oatcakes!', 'Bring your bowl back, or I\'ll come and find it.', 'Eat it hot. The weavers never wait for it to cool.'],
  },
  // ---------------------------------------------------------------- Ambry: the Dyers
  {
    key: 'dy_brecht', name: 'Brecht Aelst', land: 'serra',
    describe: 'A small, square woman of about sixty with a broad Ghent Flemish accent. Gruff, raspy, no-nonsense alto, short sentences, dry humour; thirty years over the woad vats, and the stink doesn\'t bother her one bit.',
    sample: 'Brecht Aelst. Blues, from sky to nearly black. Breathe through your mouth. You\'ll get used to it in a year or two. Watch the cloth. It comes out of the vat yellow-green, and it turns blue in the air. There. Blue.',
    lines: ['Breathe through your mouth. You\'ll get used to it in a year.', 'Watch it come out of the vat. Yellow, green, there. Blue.'],
  },
  {
    key: 'dy_wout', name: 'Wout Verhulst', land: 'serra',
    describe: 'A big, broad man in his mid-fifties with a thick West Flemish accent. Hearty, booming, warm baritone that goes heavy and quiet when he feels guilty; a master dyer with eleven people under him and a temper he keeps folded away.',
    sample: 'Wout Verhulst. Yellows, and greens when the Woad House is speaking to us. Which it isn\'t. Stir it, don\'t slap it. Weld\'s a gentle plant. Treat it rough and it goes brown on you, and then you\'ve wasted a day.',
    lines: ['Yellows. Greens, when we\'re spoken to. Which we aren\'t.', 'Stir it, don\'t slap it. Weld bruises like a peach.'],
  },
  {
    key: 'dy_ilke', name: 'Ilke Verlaan', land: 'serra',
    describe: 'A slender woman in her mid-fifties with a refined, precise Hague Dutch accent. Cool, crisp, silvery soprano, measured and a little superior; she dyes a scarlet that takes forty days and costs what a house does, and she knows it.',
    sample: 'Ilke Verlaan, dyer in grain. Scarlet, purple and black. Scarlet comes from grain, little dried insects from over the sea, worth their weight in silver. A bolt of my scarlet takes forty days. My buyers can pay, and they can wait.',
    lines: ['Scarlet takes forty days. Purple, longer. Black, longest.', 'For those who can pay, and wait. Can you do either?'],
  },
  {
    key: 'dy_femke', name: 'Femke Raes', land: 'serra',
    describe: 'A plump, lively woman of about forty with a soft, lilting Limburg accent. Bright, bouncy, sing-song mezzo, quick and cheeky, a street seller\'s cry with a giggle behind it; she sells eel pie and gossip by the gutters of Madder Lane.',
    sample: 'Femke Raes. Eel pie, smoked eel, marigold buns. The eels are off the bank walk. Don\'t ask what colour they were. The buns are the only yellow on Madder Lane that doesn\'t come off on your hands. The dyers love them.',
    lines: ['Eel pie! Hot eel pie! Smoked eel!', 'Marigold buns, the only yellow on the lane that stays put!', 'Don\'t ask what colour the eels were.'],
  },
  // ---------------------------------------------------------------- Ambry: the Far Bank
  {
    key: 'fb_wiebe', name: 'Wiebe Lammert', land: 'serra',
    describe: 'A lean man in his mid-thirties with a Frisian Dutch accent and a sailor\'s drawl. Light, easy, oily tenor, friendly and much too warm, always smiling into his words; a crimp who buys the first drink and walks you to the ships.',
    sample: 'Wiebe Lammert. Pull up a stool, friend. You\'re not from round here. Fancy a drink? The first one\'s on me. Ever seen the sea? You\'d like the sea. Honest work, a year out, and you come home brown and rich. Everybody does.',
    lines: ['Pull up a stool, friend. The first drink\'s on me.', 'Ever seen the sea? You\'d like the sea. Everybody does.'],
  },
  {
    key: 'fb_isbrand', name: 'Isbrand Stoep', land: 'serra',
    describe: 'A thin, exact man of about sixty with a precise Delft Dutch accent. Dry, papery, nasal tenor, slow and pedantic, every figure said in full; keeper of the city\'s great beam and its ledger, and fussy about both.',
    sample: 'Isbrand Stoep. The beam is the city\'s, and the ledger is mine. Every load off the south road goes over that beam. Forty head of red cattle, weighed, sold, three hundred and ten marks paid across this desk. Stand back from the pans.',
    lines: ['Stand back from the pans. The beam is the city\'s.', 'Every load off the south road goes over the beam, and in my book.'],
  },
  {
    key: 'fb_grietje', name: 'Grietje Haring', land: 'serra',
    describe: 'A strong woman in her mid-thirties with a quick Zaandam Dutch accent. Loud, clear, carrying alto, a little out of breath, talks fast over her shoulder while she walks; a rope spinner who never stops and sees everything going past.',
    sample: 'Grietje Haring. Keep up, I can\'t stop. Out of the way! I walk backwards down this whole walk all day with the hemp round my waist, and I see everything that goes past. Backwards, but everything. Mind the yarn!',
    lines: ['Out of the way! I can\'t see you, and I can\'t stop!', 'Keep up, I\'m walking. Mind the yarn!', 'Backwards all day. I still see everything.'],
  },
  {
    key: 'fb_machteld', name: 'Machteld Pluis', land: 'serra',
    describe: 'A broad, kindly woman of about fifty with a warm Gelderland Dutch accent. Rich, plummy, comfortable alto, unhurried and cosy, a soft rolled r; she feeds drovers at the market cross and quietly gives credit to people the city has shamed.',
    sample: 'Machteld Pluis. Drovers\' pasties, hot cider, spice cake for the road. Everyone who comes in at the South Gate is hungry. I\'ve seen grown men cry on the cross steps after they\'re named. I sell them a pasty afterwards. On credit.',
    lines: ['Drovers\' pasties! Hot! Cider for the last mile!', 'Spice cake for the road. Everybody comes in hungry.'],
  },
  {
    key: 'fb_abel', name: 'Abel Fyfe', land: 'serra',
    describe: 'A slight man in his sixties with a soft Edinburgh Scots accent. Quiet, dry, careful tenor with a scholar\'s precision, mild and a little evasive; a bookbinder who has held every ledger in the city and never read a word, or so he says.',
    sample: 'Abel Fyfe. Ledgers bound and rebound for the counting houses: the Corvo\'s, the Bassa\'s, the Council\'s. I\'ve had the inside of every ledger in Ambry on this bench, and I\'ve never read a word of one. Mind the glue pot.',
    lines: ['Ledgers bound and rebound. Mind the glue pot, it\'s hot.', 'Was there a book you wanted bound? I don\'t read them. I bind them.'],
  },
  {
    key: 'cj_stam', name: 'Gerolf Stam', land: 'serra',
    describe: 'A big man in his mid-forties with a broad Haarlem Dutch accent. Warm, beery, gravelly baritone, loud and good-natured on top with a tired weight under it; a guard sergeant on his night off, with a jug and a pack of cards.',
    sample: 'Night off. Gerolf Stam. If you want the bank, it opens at the eighth bell, and you can ask somebody else. If you want a game, sit down. Sevens, for stakes. I play badly and I drink well, and tonight I mean to do both.',
    lines: ['Night off. Don\'t say the word bank to me.', 'Deal me in, or leave me be. Sevens, for stakes.', 'Sit. The fire\'s warm and the jug\'s not empty yet.'],
  },
  // ---------------------------------------------------------------- the looking glasses
  {
    key: 'lg_loveday', name: 'Loveday Pascoe', land: 'counties',
    describe: 'A warm woman of about forty with a soft Cornish accent. Bright, chatty, sing-song mezzo with a smile in it, quick and coaxing; a lady\'s maid turned keeper of the harbour\'s looking glass, who fusses over salt-wrecked hair.',
    sample: 'Loveday Pascoe. I dressed the Governor\'s wife for eleven years, till she went back to Ansbury and left me the glass. Sit on the stool and have a look at yourself. It costs nothing to look. Turn your head a little. There.',
    lines: ['Sit down, sit down. The glass won\'t bite.', 'Salt air\'s murder on hair. Let me see.', 'You\'d look well with it up. Shall we try?'],
  },
  {
    key: 'lg_hester', name: 'Hester Gale', land: 'counties',
    describe: 'A poised woman of about fifty with a crisp, refined London accent. Clear, cool, rather grand mezzo, clipped and amused, a society hairdresser\'s confidence; she has dressed the Speaker\'s ladies and does not suffer slouching.',
    sample: 'Hester Gale, tire-woman. I dress hair and make faces for half the ladies of the Charter Hall, and the other half wish I would. The glass is here for anyone who wants it. Sit. Chin up. Try it this way.',
    lines: ['Hair dressed, faces made, nothing else.', 'The Speaker\'s ladies sat on that stool. Sit up like they did.', 'A plait like that wants pinning.'],
  },
  {
    key: 'lg_hedra', name: 'Hedra Nance', land: 'counties',
    describe: 'A sturdy woman of about sixty with a broad Somerset burr. Loud, hearty, rasping alto with a market crier\'s carry and blunt good humour; she keeps her father\'s glass by the fountain and tells you straight when you\'ve made a mistake.',
    sample: 'Hedra Nance. My father carted this glass up from the harbour on a hay wain the year the king came, and it\'s stood by this fountain ever since. Sit down in front of it. Change what you like. I\'ll tell you if it\'s a mistake.',
    lines: ['Glass by the fountain! Come and see yourself!', 'The light\'s best here at noon. Sit down.', 'You\'ve got your mother\'s jaw. I can always tell.'],
  },
  {
    key: 'lg_neus', name: 'Neus Ferrer', land: 'morrow',
    describe: 'A handsome widow in her mid-fifties with a Catalan accent. Low, smoky, husky contralto, slow and knowing, dry wit and a long memory; a barber\'s widow who kept his glass and gave his razors away.',
    sample: 'Neus Ferrer. My husband was a barber, and this was his glass. He shaved the Assembly on this stool. He\'s gone, and I kept the glass and not the razors. A razor near a man\'s throat hears things. Sit. Look. It costs you nothing.',
    lines: ['Sit, sit. The sun does the rest.', 'Callis was all black once. Now look at us.', 'A face is a face. A good one is work.'],
  },
  {
    key: 'lg_dagny', name: 'Dagny Halvors', land: 'morrow',
    describe: 'A flamboyant woman in her mid-thirties with a bubbly Danish accent. Fast, bright, brassy mezzo, loud and teasing, full of laughs; the Strand\'s hairdresser, whose hair is enormous on purpose and hides a dagger.',
    sample: 'Dagny Halvors. Hair, faces, beards, and the only real glass on the Strand. Everybody else has a polished shield. Sit down. You came off a longship and it shows. Oh, now that\'s a look. That\'s a feast-hall-at-two-in-the-morning look.',
    lines: ['Bigger. Always bigger.', 'Sit in the chair, hero. Let\'s fix the helmet hair.', 'Nobody on the Strand has worse hair than you right now.'],
  },
  {
    key: 'lg_clara', name: 'Clara Wouters', land: 'serra',
    describe: 'A composed woman of about forty-five with a cultured Mechelen Flemish accent. Clear, cool, even mezzo, unhurried and candid, a dry half-smile in it; she flatters bankers\' wives for money and tells everyone else the truth for free.',
    sample: 'Clara Wouters. The glass is Murra\'s, the stool is mine, and the loggia is the city\'s. Between the three of them you can look at yourself as long as you like. The bankers\' wives pay me to tell them they\'re beautiful. You I\'ll tell the truth.',
    lines: ['Murra glass, the best in the world. Sit.', 'The loggia light is the kindest in Ambry.', 'Bankers\' wives pay. You don\'t. Sit down.'],
  },
  // ---------------------------------------------------------------- Viking City
  {
    key: 'vs_orm', name: 'Orm Dahl', land: 'morrow',
    describe: 'A broad, easy-going man of about forty with a lilting western Norwegian accent. Mellow, deadpan, slightly nasal baritone, slow and amused; a watchman who talks to his pet lizard more than he talks to people.',
    sample: 'Orm Dahl. This is Sweetness. She\'s a lizard. She was in a crate of oranges off a Brethren hull, and the oranges were evidence, and she wasn\'t, so now she\'s mine. Don\'t put your finger near her. Sweetness, no.',
    lines: ['Sweetness, no. Sorry. She bites. Not hard.', 'Don\'t put your finger near her. She\'s on duty.', 'Strand Watch. Nothing to see. Mind the lizard.'],
  },
  {
    key: 'vs_ketil', name: 'Ketil Sund', land: 'morrow',
    describe: 'A smooth, charming man in his mid-forties with a silky Oslo Norwegian accent. Warm, honeyed, light baritone, expansive and generous, a smile in it that never moves; the boss of the Strand, who offers everyone a drink and remembers who refused.',
    sample: 'There they are! Sit. Sit, please. Bersi, a drink, the good mead, not the mead you give the Watch. Ketil Sund. Everything on the Strand is mine now, the halls and the boats and the lights. Everything except the weather.',
    lines: ['Sit, sit. Somebody bring them a drink.', 'Everything here is mine but the weather. I\'m working on that.'],
  },
  {
    key: 'vs_arne', name: 'Arne Sund', land: 'morrow',
    describe: 'A thin man of about thirty with his brother\'s Oslo Norwegian accent and none of the polish. Flat, clipped, sullen tenor, guarded and resentful, short answers; the Jarl\'s younger brother, sick of being called that.',
    sample: 'What. If it\'s business, ask my brother. Everyone asks my brother. I sit at this end of the hall and they walk past me to get to him. One day I\'ll have my own boat, and my own hall, and my own name on it.',
    lines: ['What. If it\'s business, ask my brother.', 'Everyone asks my brother. Go on, he\'s in the hall.', 'I have a name. It isn\'t "Ketil\'s brother".'],
  },
  {
    key: 'vs_bersi', name: 'Bersi Kolb', land: 'morrow',
    describe: 'A grizzled barman of about sixty with a gruff Icelandic accent. Low, gravelly, dry bass, economical and unflappable; forty years behind the bar of the Golden Prow, he sees every glass that goes out and says nothing about any of them.',
    sample: 'Forty years behind this bar. I\'ve seen his father skimmed, and his father\'s partner. Mead, rum, or the other. The other\'s not on the board, so don\'t ask for it by name. I didn\'t say anything. I\'m a barman.',
    lines: ['Mead, rum, or the other. The other\'s not on the board.', 'Glasses on the bar, not on the floor.'],
  },
  {
    key: 'vs_eirik', name: 'Eirik Lund', land: 'morrow',
    describe: 'A vain, charming young man of about thirty with a sing-song Swedish accent. Light, bright, musical tenor that drifts into song mid-sentence, playful and pleased with himself; the Strand\'s skald, whom nobody listens to, which is why he hears everything.',
    sample: 'Oh, the sun goes down on the Strand, and the halls light up pink and blue. A request? I do "The Sun Goes Down on the Strand", "The Sun Goes Down on the Strand, Slow", and one about a girl in Callis I\'m not allowed to do any more.',
    lines: ['Oh, the sun goes down on the Strand! Requests, within reason!', 'I do it fast, I do it slow. Not the one about Callis.'],
  },
  {
    key: 'vs_gudrun', name: 'Gudrun Vass', land: 'morrow',
    describe: 'A hard, grey-haired woman of about sixty with a blunt northern Norwegian accent. Harsh, deep, weathered alto, curt and contemptuous, each sentence a door shut; a boatbuilder who brings in what the isles want and dares anyone to hang her for it.',
    sample: 'Gudrun Vass. Vass and Daughters. I build the best boats on the isles, and I bring in what the isles want, because somebody has to and I\'ve got the boats. Who do you want to hang? Now get off my yard.',
    lines: ['Mind the slip.', 'If you\'re not buying a boat, you\'re in the way.', 'Vass and Daughters. Best boats on the isles. Off my yard.'],
  },
  {
    key: 'vs_signe', name: 'Signe Vass', land: 'morrow',
    describe: 'A tall young woman of about twenty-five with her mother\'s northern Norwegian accent. Strong, cool, clipped alto, steady and unafraid, no wasted breath; a boatyard daughter who leads a crew onto a bridge without raising her voice.',
    sample: 'Signe Vass. You\'re Ketil\'s stranger. Move. We\'re not here for you. We\'re here for a hall with nobody in it. He took his launch to the Holm an hour ago. Ask anyone on the beach. So. Move, or don\'t.',
    lines: ['Move. We\'re not here for you.', 'Signe Vass. Mother\'s in the office, if it\'s about a boat.', 'Step aside. I won\'t ask twice.'],
  },
  {
    key: 'vs_ylva', name: 'Ylva Gren', land: 'morrow',
    describe: 'A sunny, sun-browned woman of about forty with a Finland-Swedish accent. Chirpy, quick, slightly nasal soprano, a cheerful hawker\'s patter with a wink in it; she sells horned helmets to visitors and sees no harm in it.',
    sample: 'Ylva Gren. Souvenirs. Shirts with longships on, the white coats the Strand wears, iguanas, a horse if you\'ve the marks. No vials, before you ask. Horns? Nobody rowing a longship wore horns. But they\'ve come a long way to be right about something.',
    lines: ['Souvenirs! Things to take home and explain!', 'Helmets with horns. Nobody wore them. Everybody buys one.', 'No vials, before you ask. People ask.'],
  },
  {
    key: 'vs_dolors', name: 'Dolors Mir', land: 'morrow',
    describe: 'A thin woman in her mid-sixties with a Catalan accent. Papery, cool, thin and quiet soprano, very still, precise and unsentimental, never looks round from the stove; a former tower-warden who cooks in the fog now and has stopped apologising.',
    sample: 'Shut the door. The fog spoils the pans. Dolors Mir. Glim-warden of the Morning Tower, thirty-one years. A pinch of glim in rum keeps a warden awake on a rope at the top of a tower, and not afraid of the drop. Stirring. Always stirring.',
    lines: ['Shut the door. The fog gets in the pans.', 'Mind the third step. It\'s rotten.', 'Stirring. Always stirring. Patience is the whole secret.'],
  },
  // ---------------------------------------------------------------- the isles' side stories
  {
    key: 'is_hedra', name: 'Hedra Penhallow', land: 'counties',
    describe: 'A tiny, stout woman in her late eighties with a broad Cornish accent. Cracked, reedy, wavering voice that can still snap, very slow and deliberate, contrary and proud; eighty years on her island\'s council, and allowed to be two things at once.',
    sample: 'Hedra Penhallow. I sit on the Wheel. Sat. I\'m sitting on a bench at the moment, as you see. Eighty years we let it out slow, and argued, and meant it. I\'m old. I\'m allowed to be two things. I\'ll vote no on something yet.',
    lines: ['Eighty years. Let it out slow.', 'We said it. Did we mean it? That\'s the question.', 'I\'m old. I\'m allowed to be two things.'],
  },
  {
    key: 'jowan_still', name: 'Jowan Rowse', land: 'counties',
    describe: 'A young man of about twenty with a soft Cornish accent. Gentle, hushed, dreamy tenor, slow and far away, like someone talking in his sleep; an innkeeper\'s son who walked into the grey woods after a girl and came home not remembering the summer.',
    sample: 'It\'s warm here. Tell Mum I\'m warm. I remember the spring, and going in after Senna, and then the fire. Nothing in between. Mum says I was ill. I don\'t remember being ill. Is Senna awake? Somebody tell me if she wakes.',
    lines: ['Warm. It\'s warm in here.', 'Tell Mum I\'m warm. Tell her not to worry.', 'Is Senna awake? Somebody tell me if she wakes.'],
  },
  // ---------------------------------------------------------------- Counties clerks
  {
    key: 'hall_clerk', name: 'Walter Pinnock', land: 'counties',
    describe: 'An elderly clerk in his mid-eighties with a dry Sussex accent. Thin, papery, slightly wheezing tenor, slow and courteous with a fussy precision, a small sigh before each answer; he lets the old company halls to guilds and is drowning in their paper.',
    sample: 'Walter Pinnock, Clerk of the Halls. These were the old companies\'. The fullers, the dyers, the chandlers built them outside the old wall, and then the new wall left them outside it. The Charter lets them now, to guilds. I bring the paperwork.',
    lines: ['Halls to let. Guilds only, I\'m afraid.', 'Eight halls, and the Charter would like rent on all of them.', 'Mind the step. The mercers put it there to make you look up.'],
  },
  {
    key: 'rw_clerk', name: 'Silas Crewe', land: 'counties',
    describe: 'A thin, nervous man of about forty with a Devon accent. Tight, high, reedy tenor, quick and clipped, always sounding about to be sick; clerk to the harbour watch, with ink to the wrists and a conscience he can\'t afford.',
    sample: 'Silas Crewe, clerk to the harbour watch. If you\'ve a complaint, the office is shut. If you\'ve a confession, it\'s shut harder. Kit Pascoe, eleven, a loaf from the Quarter ovens. That\'s all a page ever is. Go on. Don\'t stand here.',
    lines: ['If you\'ve a complaint, the office is shut.', 'If you\'ve a confession, it\'s shut harder. Mind the ledger.'],
  },
  // ---------------------------------------------------------------- Gammer
  {
    key: 'gm_fen', name: 'Fen Scutt', land: 'morrow',
    describe: 'A lanky young man of about nineteen with a Dorset burr. Light, eager, slightly cracking tenor, quick and curious, keeps breaking off to look at the horizon; the turtle\'s lookout, who would give anything to walk up one of Callis\'s white towers.',
    sample: 'Weed off the port bow! Sorry. Habit. Nobody comes aboard without Dunstan seeing, and Dunstan sees everything. It\'s his only joy. Callis has towers. Did you know that? White ones. I\'ve only ever seen them from up here.',
    lines: ['Weed off the port bow! Sorry. Habit.', 'Callis has towers. White ones. Did you know that?', 'She always comes home. That\'s the point of her.'],
  },
  {
    key: 'gm_dunstan', name: 'Dunstan Rook', land: 'morrow',
    describe: 'A thickset man in his mid-fifties with a slow Suffolk accent. Deep, flat, dry baritone with a long drawl, deadpan and unbothered, never in a hurry; he keeps the turtle\'s landing, rows people ashore, and mops up after swimmers.',
    sample: 'We\'re between calls. You can always swim. People do. Then they climb up my steps dripping and I mop it. Callis Roads, Cold Harbour, round the top to Saltpenny, then Conch Key and home. Three days. Same for four hundred years.',
    lines: ['Boat\'s here. Everyone back aboard before she goes.', 'You can always swim. People do. Then I mop the steps.', 'Nobody steers her. You go where she\'s going.'],
  },
  {
    key: 'gm_ines', name: 'Ines Coll', land: 'morrow',
    describe: 'A precise woman in her mid-thirties with a Majorcan Catalan accent. Quick, crisp, cool soprano, academic and a little prickly, talks in measurements; a naturalist who measures everything because it is easier than deciding things.',
    sample: 'Thirteen and a half blocks from the keel to the waterline. I measure it every call. I measure everything. It\'s easier than deciding things. I wrote what I saw. I didn\'t think anyone would read it. Nobody reads them. Don\'t touch the callipers.',
    lines: ['Don\'t touch the callipers.', 'Thirteen and a half blocks, keel to waterline. Again.', 'I measure everything. It\'s easier than deciding things.'],
  },
  {
    key: 'gm_wat', name: 'Wat Penny', land: 'morrow',
    describe: 'A stocky, weather-beaten man of about fifty with a Kentish accent. Hearty, husky, gruff tenor, plain and matter-of-fact, a boatman\'s shout softened for talk; he rows people out from the Callis quay to the turtle.',
    sample: 'The Back\'s boat, for Gammer. A turtle with a village on her back, and she swims round Morrow every three days. I row for the Back. Somebody has to. Oars in, feet in the middle, and don\'t lean out to look at her. Everyone does.',
    lines: ['The Back\'s boat, for Gammer. Out to her?', 'Oars in, feet in the middle. That\'s all I ask.', 'Callis quay. Mind the weed on the steps.'],
  },
  {
    key: 'gm_ruth', name: 'Ruth Hender', land: 'morrow',
    describe: 'A lean, hard-bitten woman of about sixty with a Whitby Yorkshire accent. Dry, low, weathered alto, slow and sparing, a north-coast bleakness with a flicker of humour; she rows the turtle\'s boat out of Cold Harbour under the cliffs.',
    sample: 'The Back\'s boat. Gammer comes in under the cliffs, and the runners go quiet. Even they\'ve the sense to. Get in, sit down, keep your hands inside. It\'s cold out here, and it\'s colder on the water. I\'ve said it before.',
    lines: ['Gammer\'s boat. Cold out here. Colder on the water.', 'She comes in under the cliffs, and even the runners go quiet.'],
  },
  {
    key: 'gm_joby', name: 'Joby Kemp', land: 'morrow',
    describe: 'An eager young man of about twenty-five with a cheerful Essex accent. Bright, fast, slightly husky tenor, excitable and chatty, full of stories he half believes; he rows the turtle\'s boat out of Saltpenny Key.',
    sample: 'Back\'s boat! Gammer\'s! She\'s been swimming round since before the Brethren. Captain Uzzell said a Brethren ship tried to board her once. She just went on. Didn\'t even look round. Mind the oars, they swing.',
    lines: ['Gammer\'s boat! Back\'s boat! Out to her?', 'Mind the oars! They swing.', 'A Brethren ship tried to board her once. She just went on.'],
  },
  {
    key: 'gm_nan', name: 'Nan Tasker', land: 'morrow',
    describe: 'A freckled, kindly woman of about fifty with a soft Isle of Wight accent. Gentle, warm, slightly husky mezzo, careful and tender, the voice of someone who reads other people\'s letters aloud; she rows the post out from Conch Key.',
    sample: 'The Back\'s boat. Letters out, letters in. The Big Mother, we call her. Old Shell on the beach was one of hers, Sal says. Sal says a lot. I write it all down, and I read it all out, and I row whatever anyone says, either way.',
    lines: ['Gammer\'s boat. Letters out, letters in.', 'Letters for the Back? Give them here. I\'ll see them home.'],
  },
  {
    key: 'wl_annis', name: 'Annis Rudd', land: 'morrow',
    describe: 'A small, bony woman of seventy-three with a broad Northumbrian accent. Weathered, cracked, low voice with a rolling burr, blunt and unsentimental, long silences; she has come home to an empty village to ring her dead father\'s bell.',
    sample: 'You\'re not from the Held. Nobody\'s from the Held any more. Sit down if you\'re stopping. Stand if you\'re not. My dad rang that bell till his hands bled. So I ring it when she goes by. She still hears it. She turns her head.',
    lines: ['Fog tonight, I\'d say. I\'ll have the bell ready.', 'You\'re not from the Held. Nobody is, any more.', 'Sit down if you\'re stopping. Stand if you\'re not.'],
  },
  {
    key: 'gm_cass', name: 'Cass Bligh', land: 'morrow',
    describe: 'A freckled young woman of about thirty with a lilting Cornish accent. Light, quick, musical mezzo, laughing and warm, a little breathless from playing; she fiddles at the Homecoming and keeps the best seat for her gran.',
    sample: 'You came out for the Homecoming? Good. Find a bench, the pot\'s by the fire. Mind Gran, she\'s the one in the good seat. This is the Round. Every child on the Back can sing it, even the last line. Especially the last line.',
    lines: ['One more! This one\'s Gran\'s favourite.', 'Find a bench. The pot\'s by the fire.', 'Mind Gran. She\'s the one in the good seat.'],
  },
  {
    key: 'gm_ned', name: 'Ned Rook', land: 'morrow',
    describe: 'A burly, jolly man of about fifty with his brother\'s Suffolk accent. Big, booming, cheerful baritone, rounder and quicker than Dunstan\'s, with a laugh behind it; the noisy Rook brother, who drums at every Homecoming.',
    sample: 'Ned. Dunstan\'s brother. He rows, I drum. Mam said one of us had to make a noise and it wasn\'t going to be him. Forty years he\'s missed the Homecoming. Take him a bowl after. He won\'t say thank you. He\'ll eat it, though.',
    lines: ['Keep up! She\'s home, so we play.', 'Dunstan\'s on the landing. Somebody has to be. I drum.', 'Mam said one of us had to make a noise.'],
  },
  // ---------------------------------------------------------------- the main story's crowds, Act One
  {
    key: 'n1_crier', name: 'Harry Penrose', land: 'counties',
    describe: 'A tall man of about thirty-five with a Cornish accent. Big, round, projecting baritone trained to carry across a square, formal and a touch pompous, and tired of being shouted at; a hired crier who only reads the notices.',
    sample: 'Hear the Charter! At its next sitting, the Charter will hear a tender for the star crystal under the Glass Kirk. Objections in writing, to the Clerk of the Toll Office. Not to me. I only read it. Everyone else has objected. Go on.',
    lines: ['Hear the Charter! Notices read at the gate.', 'Objections in writing, to the Toll Office. Not to me.', 'I only read it. I don\'t write it.'],
  },
  {
    key: 'n1_farmer', name: 'Jory Treloar', land: 'counties',
    describe: 'A big, weathered farmer in his mid-fifties with a broad Devon accent. Rough, loud, burring baritone, slow to start and hot once going, plain-spoken and indignant; a barley grower sick of paying tolls for paving he never walks on.',
    sample: 'And the tolls? When the debt goes, do the tolls go with it? It never says. I paid four marks to bring barley up this road, and three of them were for paving I\'ve never stood on dry. Write to Pike. Pike\'s the one sending the money.',
    lines: ['Four marks a cart. Four. For barley.', 'Paving I\'ve never once stood on dry, and I\'m paying for it.'],
  },
  {
    key: 'n1_carter', name: 'Bet Rowe', land: 'counties',
    describe: 'A strong woman of about forty with a Wiltshire accent. Sharp, husky, needling mezzo, quick and goading, a carter\'s bluntness with a sly edge; she likes asking the question nobody wants answered.',
    sample: 'Ask him who the Kirk belongs to. Go on, Jory. Ask him. He won\'t say, because the notice doesn\'t say, and the notice doesn\'t say because somebody paid for it not to. I cart for anybody who pays. That\'s not the same as agreeing.',
    lines: ['Ask him who the Kirk belongs to. Go on. Ask him.', 'I cart for anybody who pays. That\'s not the same as agreeing.'],
  },
  {
    key: 'n1_queue', name: 'Agnes Kitto', land: 'counties',
    describe: 'A spare, sharp-tongued woman of about sixty with a clipped Cornish accent. Thin, tart, precise voice, quick and indignant, every grievance kept on a ticket; an old carter who knows exactly what the toll was at Lady Day.',
    sample: 'Four marks. It was three at Lady Day, Mr Pike. Three. I\'ve the ticket. And where does the fourth go? Where the other three go. Thieves with ink. That\'s what the Charter is now. I\'ll be back at Michaelmas with another ticket.',
    lines: ['Four marks. It was three at Lady Day. I\'ve the ticket.', 'Thieves with ink. That\'s what the Charter is now.'],
  },
  {
    key: 'n1_factor', name: 'Walter Hext', land: 'counties',
    describe: 'A portly, well-fed man of about seventy with a Gloucestershire Cotswold accent. Plummy, slow, rumbling bass-baritone, comfortable and courteous, a rich man\'s ease with real worry under it; a wool factor whose trade runs on the pilgrim roads.',
    sample: 'Walter Hext, wool. And the Kirk? The pilgrims come to that floor from as far as Gullmouth, and they buy on the way, and they sleep on the way. Wool comes in on the same roads they walk. I\'d like to know what happens to the roads.',
    lines: ['And the pilgrims? Has anybody thought about the pilgrims?', 'Wool comes in on the same roads they walk. Mind that.'],
  },
  {
    key: 'n1_chandler', name: 'Lettice Gwyn', land: 'counties',
    describe: 'A sharp, neat woman in her mid-forties with a lilting mid-Wales accent. Bright, quick, precise soprano, polite but pointed, a shopkeeper who asks the exact question; she sells candles and lamp oil in Ansbury and wants the numbers.',
    sample: 'Lettice Gwyn, chandler. Tallow, wax and lamp oil, and I\'ve sold all three to the Kirk for twenty years. They\'re cutting under the floor, she says. Not through it. Lovely. How far under? That\'s the only question I\'ve got. How far?',
    lines: ['How far under? That\'s all I want to know. How far?', 'Tallow, wax and lamp oil. Ask me the price, I\'ll tell you.'],
  },
  {
    key: 'n5_pilgrimA', name: 'Hesketh Vowles', land: 'counties',
    describe: 'A frail, devout old man in his mid-eighties with a soft Lancashire accent. Thin, quavering, gentle tenor, slow and breathy, kindly and a bit deaf; an old pilgrim who has walked the road to the Glass Kirk with his wife every year of their marriage.',
    sample: 'Light that fell and stayed, we keep you. That\'s the words. Ann and I have said them up here every spring for fifty-one years. The hill gets longer. The words don\'t. Keep the road, now. That\'s what we say. Keep the road.',
    lines: ['Keep the road. That\'s what we say up here.', 'Mind the steps. Ann says they\'re steeper every year.'],
  },
  {
    key: 'n5_pilgrimB', name: 'Ann Vowles', land: 'counties',
    describe: 'A small, bright-eyed woman of about eighty with a warm Lancashire accent. Soft, round, cheerful voice with a little tremor, brisk for her age and fond; she has walked to the Glass Kirk with her husband every year and still does the talking for both.',
    sample: 'Keep the road, love. We say it at the star. Hesketh\'s slow on the hill these days, so I go slow and tell him it\'s my knees. Fifty-one years we\'ve come up. Put a hand on it, then go down and get warm. That\'s all there is to it.',
    lines: ['Keep the road, love. We say it at the star.', 'Hesketh\'s slow on the hill. I let him think I am too.'],
  },
  {
    key: 'n7_digA', name: 'Tom Ennor', land: 'counties',
    describe: 'A young digger of about thirty with a quick Cornish accent. Light, anxious, slightly hoarse tenor, fast and uneasy, always listening for something under his feet; a company labourer who felt the rock go warm and can\'t stop thinking about it.',
    sample: 'It\'s warm, Abel. The rock\'s warm. Did you hear that? Under us. Like a door going. Two foot. It came up two foot under my boots, and me holding the shovel. You go and stand on it. I\'m not.',
    lines: ['It\'s warm. The rock\'s warm. Feel it.', 'Did you hear that? Under us. Like a door going.', 'I\'m not standing on it. You stand on it.'],
  },
  {
    key: 'n7_digB', name: 'Rob Ennor', land: 'counties',
    describe: 'A broad, steady digger of about forty with a slower, deeper Cornish accent than his brother Tom\'s. Low, level, earthy baritone, careful and stubborn; a sensible man who would rather wait for permission, and doesn\'t trust the foreman.',
    sample: 'Mrs Harrowgate said to wait for the sitting. Joan did. Start again? Abel, it lifted the floor of a church. They heard it in Ansbury. You don\'t dig into a thing like that because a woman with a purse says you can.',
    lines: ['It\'s warm down there. Abel says it\'s the work. It isn\'t.', 'Joan said to wait for the sitting. We should have waited.'],
  },
  {
    key: 'n9_riderA', name: 'Sam Pascoe', land: 'counties',
    describe: 'A cocky Toll Rider of about forty with a Bristol accent. Breezy, nasal, cheerful tenor, loose-tongued and pleased with himself, talks about pay as if it were the weather; he wants a saddle that doesn\'t pinch.',
    sample: 'Two more weeks of escort and I\'m buying a saddle that doesn\'t pinch. Like what? He signs for it, doesn\'t he? Four marks a day. It\'s in the book. Water them and mount up. I\'m watering. Look at me, watering.',
    lines: ['Four short. Water them and mount up.', 'Two more weeks of escort and I\'m buying a saddle that fits.'],
  },
  {
    key: 'n9_riderB', name: 'Kitty Oates', land: 'counties',
    describe: 'A sharp-eyed young Toll Rider of about thirty with a Yorkshire accent. Clear, quick, bright alto, alert and wary, drops her voice when officers are near; the Rider who notices everyone coming into the yard first.',
    sample: 'Don\'t say escort like that where the captain can hear you. I mean it, Sam. Is that Wenna Hale? It is. Captain! Captain, it\'s Hale! Water your horse and keep your voice down, the pair of you.',
    lines: ['Water your horse and keep your voice down.', 'Don\'t say escort like that where the captain can hear.'],
  },
  {
    key: 'n9_riderC', name: 'Jem Tonkin', land: 'counties',
    describe: 'A heavy Toll Rider in his mid-fifties with a deep Cornish accent. Gravelly, slow, weary bass, dry and sardonic, a man who knows what the book says and why; he has ridden for the captain too long to be surprised.',
    sample: 'It\'s in the book because he writes it in the book. Water your horse, Sam. Thirty years I\'ve ridden this road. Tolls up, tolls down, captains in, captains out. The horse is the only one of us that\'s never been bought.',
    lines: ['Four short. Water them and mount up.', 'It\'s in the book because he writes it in the book.', 'Thirty years on this road. Nothing surprises me.'],
  },
  {
    key: 'n11_lead', name: 'Sid Lanyon', land: 'counties',
    describe: 'A thickset man of about forty-five with a Plymouth Devon accent. Hard, flat, menacing baritone, slow and deliberate, used to people stepping aside; a hired man in a borrowed coat who is less sure of his orders than he sounds.',
    sample: 'Nobody from the Kirk goes back up that hill tonight. Company\'s orders. You can keep walking. Down off the cart, missus. Well? Keep walking, friend. This is company business, and you\'re not company.',
    lines: ['Road\'s shut tonight. Keep walking, friend.', 'Company business. Nothing here for you.', 'Step back from the cart. I won\'t say it twice.'],
  },
  {
    key: 'n11_menA', name: 'Davy Treen', land: 'counties',
    describe: 'A wiry young man of about thirty with a Kentish accent. Quick, edgy, thin tenor that rises when he\'s nervous, jumpy and watchful; the hired man who spots trouble on the road first and wishes he hadn\'t.',
    sample: 'Sid. Somebody on the road. Sid. Coming this way. I said it\'d be a quiet night. We\'re only told where to stand, that\'s all. Nobody said anything about old women. Nobody said anything about anybody else coming.',
    lines: ['Road\'s shut tonight. Sid, there\'s somebody on the road.', 'We\'re only told where to stand. Don\'t look at me.'],
  },
  {
    key: 'n11_menB', name: 'Will Odgers', land: 'counties',
    describe: 'A big, slow man of about fifty with a Shropshire accent. Deep, soft, mumbling bass, says as little as he can and sounds uneasy under orders; a hired man who would take his coat off and go home if anyone gave him a reason.',
    sample: 'Road\'s shut tonight. Sorry. Orders. Not mine. I just stand where they put me. She knew my mother, that one on the cart. I\'d rather be home. If somebody gave me a good reason, I\'d go.',
    lines: ['Road\'s shut tonight. Sorry.', 'Orders. Not mine. I just stand where they put me.', 'Keep walking. Please. Nobody wants a fight.'],
  },
  {
    key: 'nat_hendy', name: 'Nat Hendy', land: 'counties',
    describe: 'A bearded carrier of about fifty with a Black Country accent. Gruff, nasal, sing-song baritone, flat and unbothered, a man who drives the cart and never asks what\'s in it; he\'ll be at the Works by dark, whatever happens on the road.',
    sample: 'Nat Hendy, carrier. I don\'t load them, I drive them. You want the paper, it\'s in the back. Take it, read it, put it back. I\'m due at the Works by dark. That\'ll be the escort behind. I told you to put the paper back.',
    lines: ['Due at the Works by dark. Horse doesn\'t care.', 'I don\'t load them, I drive them. Put the paper back.'],
  },
  {
    key: 'camp2_huw', name: 'Huw Prosser', land: 'counties',
    describe: 'A lanky young man of about twenty-five with a South Wales valleys accent. Light, soft, sing-song tenor, few words and most of them about the cold, shy and good-humoured; the hoist crewman who rings off the baskets.',
    sample: 'Cold. It\'s always cold up here. Gethin says you get used to it. Gethin\'s been up here twenty years and he still wears two coats. Ringing off! There. That\'s the bell. You can let go of the rope now.',
    lines: ['Cold. It\'s always cold up here.', 'Mind the rope. Gethin says it\'s fine. Gethin always says that.'],
  },
  {
    key: 'jacca', name: 'Jacca Pengelly', land: 'counties',
    describe: 'A strong fisherwoman of about thirty-five with a broad Cornish accent. Salty, husky, forthright alto, quick to temper and quick to laugh, hands always busy with net; she fishes her father\'s boat, the Patience, six days a week.',
    sample: 'That\'s the Patience. My father built her. I fish her six days a week. Mackerel in the summer, pilchards in the autumn. Without her I\'m a woman with a net and nowhere to put it. A pair of nines. Never again.',
    lines: ['Pilchards by Michaelmas, if the weather holds.', 'A pair of nines. Never again. Don\'t ask.', 'Tide\'ll turn by four. I don\'t row against it.'],
  },
  {
    key: 'camp4_store', name: 'Bess Kitto', land: 'counties',
    describe: 'A solid, sensible woman in her mid-forties with a Lincolnshire accent. Flat, patient, slightly weary mezzo, dry and practical, counts things out loud; the company storekeeper, who has counted the same stores three times today and wants her supper.',
    sample: 'Nineteen shovels, Mr Pryce. Same as this morning. Same as at noon. Forty crates, and every seal whole. That\'s twice you\'ve checked. I\'ve counted it all, and I\'ve written it down, and now I want my supper.',
    lines: ['I want my supper. That\'s all. My supper.', 'I\'ve counted it twice. I\'m not counting it a third time.'],
  },
  // ---------------------------------------------------------------- Northgate, Act Five
  {
    key: 'ng_gatekeeper', name: 'Gyda Thwaite', land: 'morrow',
    describe: 'A broad, grizzled woman in her mid-fifties with a Cumbrian accent. Deep, rough, steady alto, plain and grieving under a sergeant\'s firmness; second to the old Gatekeeper for twenty-two years, she has the keys now and keeps reaching for her.',
    sample: 'Gyda Thwaite. I was her sergeant twenty-two years. Now I\'ve the keys, and I keep reaching for her to ask where the oil for the hinges is kept. Shut against the dead, never against the living. Shut it behind you.',
    lines: ['Shut it behind you.', 'Oil for the hinges. Where did she keep it?', 'Shut against the dead. Never against the living.'],
  },
  {
    key: 'camp5_watch', name: 'Jory Birkett', land: 'morrow',
    describe: 'A watchful man of about thirty-five with a Teesside accent. Flat, nasal, wry tenor, quick and dry, a sentry\'s unease under the jokes; he walks the wall at Northgate and doesn\'t like the nights when it goes quiet.',
    sample: 'Gate\'s shut, and the postern\'s barred. She always tried the bar twice. Every night, forty years. I try it three times. Quiet out there tonight. I don\'t like it quiet. Quiet means they\'re thinking.',
    lines: ['Gate\'s shut. Postern too.', 'Quiet out there tonight. I don\'t like it quiet.', 'She always tried the bar twice. So do I.'],
  },
  // ---------------------------------------------------------------- Old Man Hargrove (data/content/hargrove.ts)
  {
    key: 'omh_hargrove', name: 'Old Man Hargrove', land: 'counties',
    describe: 'A furious, gravelly old landowner of eighty-one from the Yorkshire Dales. Loud, cracked, outraged bellow, completely serious, never once joking; every sentence an accusation, then a sudden mutter.',
    sample: 'WHO TOLD YOU YOU COULD FISH HERE? THIS IS PRIVATE PROPERTY! Put that rod down. You got a permit? No? Then you ain\'t fishing. I don\'t care what the King said. This is my water. All of it. That duck is trespassing too.',
    lines: ['WHO TOLD YOU YOU COULD FISH HERE?! THIS IS PRIVATE PROPERTY!', 'PUT THAT FISHING ROD DOWN!', 'You got a permit? No? Then you ain\'t fishing!', 'THAT DUCK IS TRESPASSING TOO!'],
  },
  {
    key: 'omh_stan', name: 'Stan Ambler', land: 'counties', ids: ['omh_stan', 'omh_stan2'],
    describe: 'A mild, patient angler in his fifties from rural Shropshire. Soft, slow, unbothered tenor, a man who has been shouted at for ten years and has made his peace with it.',
    sample: 'Morning. Don\'t mind him. I\'ve fished here eleven years, and he\'s shouted at me for ten of them. The first year he had a cold. Lovely, that summer was. Best float I ever had, this.',
    lines: ['Morning. Don\'t mind him.', 'Far side today. It\'s a big lake.'],
  },
  {
    key: 'omh_dot', name: 'Dot Crabb', land: 'counties',
    describe: 'A brisk, solid woman in her forties from the Black Country who hires out rods from a landing. Flat, dry, unimpressed alto; reads anything aloud in a perfectly flat voice.',
    sample: 'Rods for hire, two pennies. Bait\'s a penny. The shouting\'s free. You are hereby notified that your planks are trespassing. He\'s underlined planks three times. That\'s eleven. It goes on the post with the others.',
    lines: ['Rods for hire. Two pennies.', 'Let me guess. You\'ve a piece of paper for me.'],
  },
  {
    key: 'omh_joe', name: 'Joe Bunce', land: 'counties',
    describe: 'A nervous smallholder in his forties from rural Lincolnshire. Hushed, quick, jumpy baritone that keeps dropping to a whisper and glancing over its shoulder.',
    sample: 'We\'re not fishing. We\'re looking at the water. For pleasure. Is he with you? Is he behind you? Look behind you. We fish at dusk now. We\'ve painted the rods green.',
    lines: ['We\'re not fishing. We\'re looking.', 'Is he with you? Look behind you.'],
  },
  {
    key: 'omh_len', name: 'Len Ablett', land: 'counties',
    describe: 'A wiry old angler of about seventy from the Lake District. Dry, amused, gravelly tenor; has argued with the same man every summer for forty-one years and enjoys every minute of it.',
    sample: 'Forty-one summers I\'ve fished this tarn. Forty-one summers he\'s told me not to. It\'s a good arrangement. First summer he took my rod off me. Second summer I took it back off his wall.',
    lines: ['Tuesday. He\'ll be here Tuesday.', 'Forty-one summers. Good arrangement.'],
  },
  {
    key: 'omh_ada', name: 'Sergeant Ada Treadwell', land: 'counties',
    describe: 'A level-headed watch sergeant in her forties from the English Midlands. Firm, tired, deadpan alto; polite to a fault and quietly exasperated.',
    sample: 'He has lodged forty-one complaints with the watch this year. One of them is about a cloud. I have told him the watch doesn\'t do fish. It\'s common water, and he\'s a nuisance. Politely.',
    lines: ['South gate. Keep moving.', 'The watch doesn\'t do fish.'],
  },
  {
    key: 'omh_win', name: 'Win Hargrove', land: 'counties',
    describe: 'A gentle retired schoolmistress of eighty-four from the Yorkshire coast. Soft, warm, wry, slightly quavering; kind, knowing, a little sad underneath.',
    sample: 'You\'ve seen the deed, then. The purple thumb\'s mine. Blackberry. I was nine. Father sat up all night with my paints. The seal\'s the lid off Mother\'s gooseberry jar. I never told him. You don\'t take a thing like that off a man.',
    lines: ['Is he eating? Somebody should ask.', 'You\'ve met my brother. I can always tell.'],
  },
  {
    key: 'omh_beadle', name: 'Tom Beadle', land: 'counties',
    describe: 'A harassed harbour clerk in his thirties from Cornwall. Thin, fast, fretful tenor, permanently at the end of his tether but trying to stay official.',
    sample: 'Two boats turned back since dawn. He shouts at them through a funnel. Mister Hargrove, the harbour grants you the rain over Gullmouth. All of it. For ever. If the boats come in. Don\'t.',
    lines: ['Two boats since dawn.', 'Please tell me you\'re here about the deed.'],
  },
  {
    key: 'omh_lou', name: 'Lou Oddie', land: 'counties',
    describe: 'A broad, weathered Cornish fishwife in her fifties. Loud, warm, unimpressed contralto, used to shouting over gulls.',
    sample: 'It\'s the sea, Mister Hargrove. My brother\'s out there in that boat and he wants his tea. One fish? From every boat? The second biggest. We\'ll see about the lemon.',
    lines: ['My brother\'s out there.', 'It\'s the sea, Mr Hargrove.'],
  },
  // Struck Glass, rewritten 2026-12-18 (data/content/struckGlass.ts)
  {
    key: 'gf_hab', name: 'Hab Moran', land: 'morrow',
    describe: 'A broad man of the fort watch in his fifties, from the dry flats. Low, dusty, unhurried baritone, a man who has said the same thing three times and been refused, ashamed and not sorry.',
    sample: 'August. Reavers came down on the north wells in the dark and we didn\'t see them till they were drinking. I asked for the lamp north. Three times, in the log. She\'s my sister. She\'s not wrong.',
    lines: ['Watch north.', 'Nothing yet. There\'s never anything, till there is.'],
  },
  // The Racks, rewritten 2026-12-18 (data/content/morrowTowns.ts)
  {
    key: 'vicent_sorell', name: 'Vicent Sorell', land: 'morrow',
    describe: 'A thin vine-grower in his fifties from a Catalan-style coast. Light, tired, rueful tenor, a man caught out who would rather confess than argue.',
    sample: 'Two summers ago the jackals had half my grapes a week before the vintage. Half. The vintage is my whole year. So I took fish off the racks. I knew. I didn\'t stop.',
    lines: ['These are my vines. Mind where you walk.', 'The jackals think they\'re theirs.'],
  },
  // The Fourth Well, regraded 2026-12-18 (data/content/morrowSide.ts)
  {
    key: 'mw_sarn', name: 'Sarn', land: 'morrow',
    describe: 'The lean headman of the desert salt reavers, in his forties. Dry, unhurried, faintly amused baritone with a rasp from the dust; a man who thinks honest book-keeping makes him better than the fort.',
    sample: 'We sold salt. Six sacks, rock salt, at midsummer. Somebody inside your walls paid for them. It is on the board at the well-head. We keep honest books. Out here nobody else does.',
    lines: ['A mark a skin.', 'Honest books. Out here nobody else keeps them.'],
  },
  {
    key: 'gor_steward', name: 'Col Penrose', land: 'counties',
    describe: 'An Arena steward in his thirties, big and easy-going, with a soft Cornish West Country accent. Warm, unhurried baritone; a man who likes a quiet night and gets one by being large.',
    sample: 'Col Penrose. The Arena sends me to stand in a bean field on fight nights. Two marks a night, and nobody hits me. Best work I\'ve had.',
    lines: ['Bottles go home with you. Not over the wall.', 'Arena\'s orders. Nothing comes over this wall while I\'m on it.'],
  },
  // Callis: The Second Grade, The North Arch (data/content/callisMore.ts)
  {
    key: 'cl_imma', name: 'Imma Garriga', land: 'morrow',
    describe: 'A clerk in her mid-forties with a light Catalan accent. Quick, quiet, careful alto; a woman used to choosing her words because she copies other people\'s. Worried, and trying not to sound it.',
    sample: 'My father is Ramon Garriga. He was a master mason. He\'s seventy-four, and every morning he goes to the Evening Tower with a rule and a stick of chalk.',
    lines: ['The Speaker\'s letters. All of them, twice.', 'He won\'t tell me anything.'],
  },
  {
    key: 'cl_ramon', name: 'Ramon Garriga', land: 'morrow',
    describe: 'A retired master mason of seventy-four with a Catalan accent. Deep, gravelly, slow baritone with a working man\'s bluntness; gruff to keep people away, and carrying something heavy underneath.',
    sample: 'Forty-one years ago the big frost cracked the Evening Tower\'s pins. My crew repinned the bottom three courses. Twelve men. I\'m the last.',
    lines: ['Mind the chalk.', 'A finger. Still a finger.'],
  },
  {
    key: 'cl_tomeu', name: 'Tomeu Sunyer', land: 'morrow',
    describe: 'A round, harassed market warden in his fifties with a Catalan accent. Warm, fussy, put-upon tenor with a comic\'s timing; a peaceable man stuck between two fishwives.',
    sample: 'I\'ve never cashed either. I keep them in a drawer. It\'s a big drawer now. This morning it was sardines. Thrown.',
    lines: ['Honest weights.', 'Not under the arch, please.'],
  },
  {
    key: 'cl_carme', name: 'Carme Tort', land: 'morrow',
    describe: 'A tall, strong fishwife of about sixty with a broad Catalan accent. Loud, brassy, carrying market voice that cracks when it gets near grief; insults as a way of talking.',
    sample: 'Mariona Casals married into the family for eleven years. She thinks that makes her a Tort. It makes her a Casals who knows where we keep the salt.',
    lines: ['Sardines! This morning\'s!', 'Hers are yesterday\'s.'],
  },
  {
    key: 'cl_mariona', name: 'Mariona Casals', land: 'morrow',
    describe: 'A small, neat widow of about sixty in black, with a Catalan accent. Dry, precise, quietly cutting alto; deadpan, the jokes delivered without a smile.',
    sample: 'Carme was in the privy. She\'s been in the privy, in a manner of speaking, for thirty years. Ask anyone who was there. Most of them are dead.',
    lines: ['Anchovies. They keep.', 'Casals. Not Tort.'],
  },
  // Branchley: Somebody's Teeth, Tom Cotter's Mark, The Frost Cider (data/content/woldMore.ts)
  {
    key: 'bw_hester', name: 'Hester Briar', land: 'morrow',
    describe: "A very old woman of eighty-eight with a soft Gloucestershire burr. Thin, dry, upright voice, slow and exact; sharp-tongued and proud, never once admitting she has waited for anything.",
    sample: "They have hung there fifty-two years. Every year somebody says take them down. Every year I say he might come back for them.",
    lines: ["Mind the seat.","He might still come."],
  },
  {
    key: 'bw_abel', name: 'Abel Rook', land: 'morrow',
    describe: "A thin old man in his seventies with a West Country accent, slightly gummy without his false teeth. Soft, hesitant, self-mocking tenor; a man who has been ashamed so long it has become a joke he tells.",
    sample: "A stag kicked my front teeth out at nine. My father carved me these. Fifty-two years ago I was to marry Hester. The night before, I ran.",
    lines: ["Long way down.","Soup again."],
  },
  {
    key: 'bw_martha', name: 'Martha Hobb', land: 'morrow',
    describe: "A stout countrywoman of about sixty with a broad Herefordshire accent. Firm, loud, matter-of-fact contralto; the keeper of a custom, brisk to cover how much it costs her.",
    sample: "Nobody cuts the marks but me. Find out who did, before I have to take a knife to it in front of everybody.",
    lines: ["One mark each.","Not on my tree."],
  },
  {
    key: 'bw_will', name: 'Will Cotter', land: 'morrow',
    describe: "A quiet carver of about forty with a soft Gloucestershire accent. Low, gentle, very still baritone; few words, long pauses, grief kept in a drawer.",
    sample: "Nine years ago we had a boy. He came early, in the winter, and he never breathed.",
    lines: ["If it needs a name, I cut it."],
  },
  {
    key: 'bw_tess', name: 'Tess Cotter', land: 'morrow',
    describe: "A woman in her thirties with a West Country accent. Clear, level, tired mezzo; defiant without raising her voice, the steadiness of someone who has decided.",
    sample: "Every child born the year he was, I measured. Against my door frame, when they came for bread. I cut him in the middle of them.",
    lines: ["Good day."],
  },
  {
    key: 'bw_sim', name: 'Sim Pruitt', land: 'morrow',
    describe: "A bald, cheerful old cider-maker of about eighty with a thick Somerset burr. Round, beaming, wheezy tenor that laughs at itself; underneath, a man who has always known exactly where he stands.",
    sample: "Forty years I have been at it. This year I got the apples right. Russets, a frost on them, and patience.",
    lines: ["Russets, and patience.","Mine was due."],
  },
  {
    key: 'bw_nell', name: 'Nell Pruitt', land: 'morrow',
    describe: "A girl of about eleven with a West Country accent. Quick, breathless, earnest child's voice, guilty and defiant at once.",
    sample: "Don't tell him. Please. I swapped it. Mags's store was open, and I took a jug and poured his in the pig trough.",
    lines: ["I'm helping Grandad."],
  },
  // Liftwick: The Bees Ride Free, Who Rang the Bell, The Last Slab (data/content/liftwickMore.ts)
  {
    key: 'lw_eloi', name: 'Eloi Valls', land: 'morrow',
    describe: 'A young Assembly clerk of about twenty-four from Callis, with a polished Catalan city accent. Light, precise, nervous tenor, overly formal; a nice young man out of his depth, funnier than he knows.',
    sample: 'Every evening I chalk the rate on the board. Every morning someone has rubbed it out and chalked a lower one.',
    lines: ['Passage at the posted rate.', 'Mind the door.'],
  },
  {
    key: 'lw_marc', name: 'Marc Puig', land: 'morrow',
    describe: 'A young goatherd of about twenty-two with a rough rural Catalan accent. Hard, clipped, restless baritone with a stubborn edge; anger standing in for grief.',
    sample: 'Every spring she walked out to Father’s cairn and sat by it. Now she stands on the rim and looks up. She doesn’t say anything.',
    lines: ['Mind the rim.'],
  },
  // Reedwater: A Glim in a Jar, The Fourth Year (data/content/reedwaterTales.ts)
  {
    key: 'rw_ollie', name: 'Ollie Reddy', land: 'morrow',
    describe: 'A boy of about ten with a soft Fenland accent. Quick, defensive, earnest child\'s voice, trying hard to sound grown up and failing when he worries.',
    sample: 'Glims burned our roof on glim night. Since then Mae won’t sleep in the dark. So I caught one. To show her they’re only small.',
    lines: ['It’s nothing. It’s a lamp.'],
  },
  {
    key: 'rw_mae', name: 'Mae Reddy', land: 'morrow',
    describe: 'A small girl of about six with a soft Fenland accent. Very quiet, flat, serious little voice; says exactly what she means and no more.',
    sample: 'I’m not scared of the dark. I’m scared of that. I want a light that can’t burn anything. That’s all. Nobody asks.',
    lines: [],
  },
  {
    key: 'rw_lem', name: 'Lem Cottle', land: 'morrow',
    describe: 'An old eel-man of about eighty with a broad Fenland accent. Slow, low, cracked voice, plain and unhurried; nine years of grief worn down to patience.',
    sample: 'It was a flood year here. Nine years I’ve wanted it on that punt. Tell Orla, if you like. I’m too old to hide.',
    lines: ['Mind the end boards.'],
  },
  // Tenwells: Lightning on Salt, The Wild One (data/content/tenwellsTales.ts)
  {
    key: 'gf_edie', name: 'Edie Thrale', land: 'morrow',
    describe: 'A storm-hunter of seventy-one with a dry, educated Callis accent worn rough by forty years on the Flats. Brisk, wry, crackling alto; a scientist\'s impatience and a gambler\'s glee.',
    sample: 'Forty years I’ve said the black glass out there is lightning, melted into salt. Tonight I take this rod out onto the pan and stand by it.',
    lines: ['Green sky. Good.', 'Lightning on salt.'],
  },
  {
    key: 'gf_seb', name: 'Seb Lowe', land: 'morrow',
    describe: 'A caravan boy of about thirteen with a dry, clipped Flats accent. Hushed, conspiratorial, cracking voice, trying to sound like his father.',
    sample: 'Something followed our caravan in from the edge of the Flats. It’s under the cart. It eats dates. Don’t tell Dora.',
    lines: ['Nothing under there.'],
  },
  // Saltpenny: A Ring Under the Name, The Constancy’s Cup (data/content/saltpennyTales.ts)
  {
    key: 'sp_bridie', name: 'Bridie Drury', land: 'morrow',
    describe: 'A sea captain in her late sixties with a soft Irish lilt worn to gravel by forty years of shouting into wind. Low, slow, proud; quiet when she is ashamed.',
    sample: 'Bridie Drury. Forty-one years master of the Dervla. Tomorrow she’s my mate’s. Tonight the Table burns my ring, if I bring them the iron.',
    lines: ['Every crew home.', 'Mind the tide.'],
  },
  {
    key: 'sp_ina', name: 'Ina Marten', land: 'morrow',
    describe: 'A net-mender of fifty with a clipped, flat Scottish island accent. Brisk and dry, never looks up; a hard edge over a long hurt.',
    sample: 'My brother Senan paid off the Dervla at Callis, twenty-two years back. Her book says so. He never wrote. Senan wrote to everybody.',
    lines: ['A penny a fathom.'],
  },
  {
    key: 'sp_breda', name: 'Breda Hennessy', land: 'morrow',
    describe: 'A broad, heavy-set widow in her fifties with a thick Cork accent. Gruff, wry and warm underneath, voice like a door that needs oil.',
    sample: 'Breda Hennessy. My man’s crew went down off the Teeth, so I watch the cup. Widows watch it. That’s the custom.',
    lines: ['Hands off the cup.', 'Widows watch it.'],
  },
  {
    key: 'sp_shona', name: 'Shona Garvey', land: 'morrow',
    describe: 'A girl of ten with a quick Donegal accent. Defiant and fast, words tumbling out, trying hard not to cry.',
    sample: 'Don’t tell Breda. Mam needs them. Da went out with the Key wreckers in the spring, for the black money. The boat never came back.',
    lines: ['I never.'],
  },
  // Northgate: The Fifth Tower, Sergeant (data/content/northgateTales.ts)
  {
    key: 'ng_isaac', name: 'Isaac Pennock', land: 'morrow',
    describe: 'A gangly young watchman of about twenty-two with a broad Yorkshire Dales accent. Earnest, nervous, a little breathless, rehearsing his words.',
    sample: 'Isaac Pennock. I mean to marry Lisbet Thwaite. Her gran says no Thwaite marries a Pennock while the fifth tower stands.',
    lines: ['No Thwaite marries a Pennock.', 'Sixty years.'],
  },
  {
    key: 'ng_thurza', name: 'Thurza Thwaite', land: 'morrow',
    describe: 'A tiny woman of about seventy with a hard Cumbrian accent and a sergeant\'s bark. Thin, dry, clipped; tired underneath it.',
    sample: 'I was nine. I was in that cart. My father opened the postern for us. For me. I’ve known since I was nine.',
    lines: ['Keep walking.', 'Pennocks.'],
  },
  {
    key: 'ng_morven', name: 'Morven Ossett', land: 'morrow',
    describe: 'A big red-faced garrison cook in her forties with a loud Northumbrian accent. Exasperated, fast, funny, fond of the cat she complains about.',
    sample: 'Morven Ossett. I cook for the garrison. Have you seen a cat? Grey, one ear, answers to Sergeant. Answers to nothing, really.',
    lines: ['Sergeant! Puss puss.', 'Mind my flour.'],
  },
  // Cold Harbour: Called Callis (data/content/coldHarbourTales.ts)
  {
    key: 'gw_hanna', name: 'Hanna Prout', land: 'morrow',
    describe: 'A young woman of about twenty-two from Callis with a warm, lilting Catalan-flavoured accent. Quiet and steady, holding grief carefully; a flash of dry humour.',
    sample: 'Hanna Prout. I’ve come up from Callis for my brother, Daniel. He dug here. Mam wants him home, in the plot by the salt pans.',
    lines: ['Daniel Prout. Have you seen him?', 'Mam sent me.'],
  },
  // Callis: A Show of Hands (data/content/callisVote.ts)
  {
    key: 'cl_didac', name: 'Dídac Bonet', land: 'morrow',
    describe: 'A young Callis fisherman in his early twenties with a light Catalan-flavoured accent. Anxious, scrupulously fair, talks fast when he is worried.',
    sample: 'Dídac Bonet. Teller for the Quay Ward. Tonight at Rosa’s bollard we put up hands for our member in the Assembly. Forty each.',
    lines: ['Forty each.', 'I’m only the teller.'],
  },
  {
    key: 'cl_salvador', name: 'Salvador Vives', land: 'morrow',
    describe: 'A prosperous Callis man in his forties with a smooth, warm Catalan-flavoured accent. A practised glad-hander: hearty, persuasive, a little too pleased with himself.',
    sample: 'The North Quay is dying. Half the boats laid up. Dredge it, and the big hulls come in. Work. Wages.',
    lines: ['Vives. Remember it.', 'Work for the quay!'],
  },
  {
    key: 'cl_eulalia', name: 'Eulàlia Bru', land: 'morrow',
    describe: 'A weathered fisherwoman of fifty with a low, rough Catalan-flavoured accent. Blunt, unhurried, speaks without looking up from her work.',
    sample: 'Vives wants the quay for hulls that carry the black and call it trade. I want it kept for the boats that are here.',
    lines: ['Mind my lines.'],
  },
  {
    key: 'cl_fina', name: 'Fina Bonet', land: 'morrow',
    describe: 'A tiny net-mender in her late eighties with an old-fashioned Catalan-flavoured accent. Dry, sharp, amused, a voice like a creaking door.',
    sample: 'Thirty years I haven’t put my hand up. Rosa never did. She said the quay doesn’t care who sits in the Assembly.',
    lines: ['Mind the net.', 'Rosa never put her hand up.'],
  },
  // Saltpenny: The Ninth Verse (data/content/saltpennySong.ts)
  {
    key: 'sp_roisin', name: 'Róisín Carrick', land: 'morrow',
    describe: 'A deckhand of about twenty with a quick, bright Galway accent. Proud and prickly, talks to the ground when it matters, a singer\'s ear she hides.',
    sample: 'Róisín Carrick. Saturdays they sing The Constancy in there. Nine verses. The ninth says my great-grandad Hob ran below when Gale boarded.',
    lines: ['Not on a Saturday.', 'Nine verses.'],
  },
  {
    key: 'sp_lorcan', name: 'Lorcan Haverty', land: 'morrow',
    describe: 'An old tavern singer in his eighties with a deep, slow Kerry accent and a voice like a rope being hauled. Unhurried, grave, kind underneath.',
    sample: 'A song’s true or it’s nothing. But songs get worn, like steps. If you want what Carrick did, ask the log, not me.',
    lines: ['True, or nothing.', 'Saturdays.'],
  },
  // Cala Roja: The Blank Tile, Off La Roja (data/content/calaTales.ts)
  {
    key: 'cr_rafel', name: 'Rafel Sastre', land: 'morrow',
    describe: 'An old tile painter in his late seventies with a warm, slow Valencian-flavoured accent. Patient, gently wry, a craftsman who has seen every quarrel before.',
    sample: 'I’ve painted a hundred and twelve of these. Every boat built in Cala Roja. The Pujols’ new one goes in on the morning tide.',
    lines: ['A hundred and twelve.', 'Blue on white.'],
  },
  {
    key: 'cr_txell', name: 'Txell Pujol', land: 'morrow',
    describe: 'A fishing skipper in her mid-thirties with a clipped, hard Catalan-flavoured accent. Tense, curt, every word bitten off; grief held down by work.',
    sample: 'Enric went down with the Gavina six years ago. I’ll skipper this one. I won’t sail his name every morning.',
    lines: ['Mind the slip.'],
  },
  {
    key: 'cr_marti', name: 'Martí Ferrà', land: 'morrow',
    describe: 'A boy about to turn ten with a quick, bright Catalan-flavoured accent. Eager, anxious, chattering, counting things to stay calm.',
    sample: 'Martí Ferrà. I’m ten tomorrow. Tomorrow I jump off La Roja into the basin. Everybody does.',
    lines: ['Twenty-two hollows.', 'Tomorrow.'],
  },
  {
    key: 'cr_lluis', name: 'Lluís Ferrà', land: 'morrow',
    describe: 'A big, quiet net-mender in his forties with a deep, soft Catalan-flavoured accent. Slow to speak, embarrassed, gentle; a man saying something for the first time.',
    sample: 'My father drowned the week I turned ten. I never jumped. I hid in the net loft all that day, and nobody noticed.',
    lines: ['Nets.', 'Not the rock.'],
  },
  // Conch Key: Three Short, The Den (data/content/conchTales.ts)
  {
    key: 'ck_moira', name: 'Moira Gage', land: 'morrow',
    describe: 'A broad island woman in her fifties with a strong, flat West Country-flavoured accent. Brisk, commanding, arms-folded authority; underneath it, an old guilt she never names.',
    sample: 'Somebody blew three short on the horn last night. First time in eleven years. Three short is a boat in trouble.',
    lines: ['Quiet nights.', 'Four minutes.'],
  },
  {
    key: 'ck_barney', name: 'Barney Pye', land: 'morrow',
    describe: 'A weathered fisherman in his sixties with a low, rough, unhurried island accent. Quiet, tired, without self-pity; a man who has said this to nobody for eleven years.',
    sample: 'Eleven years ago Roddy’s boat went over on that reef at dusk. I blew three short until my lips bled. Nobody came.',
    lines: ['The reef.', 'Late for fish.'],
  },
  {
    key: 'ck_tibby', name: 'Tibby Morley', land: 'morrow',
    describe: 'A stubborn nine-year-old girl with a clear, high island accent. Defiant, earnest, arms round her knees; on the edge of tears and refusing them.',
    sample: 'Tibby Morley. Moira Gage says the shell comes down tomorrow. She says it’s cracked and it’ll fall on us.',
    lines: ['Our den.', 'Mind your head.'],
  },
  // Reedwater: Under This Walk (data/content/reedwaterChalk.ts)
  {
    key: 'rw_feliu', name: 'Feliu Roca', land: 'morrow',
    describe: 'A precise city curator in his forties with a dry, educated Catalan-flavoured accent. Fussy, curious, faintly condescending, honest under it; a man who measures everything.',
    sample: 'Feliu Roca. I keep the beasts in the Assembly’s cabinet in Callis. Stuffed, mostly. Skulls, where I can get them.',
    lines: ['Fourteen feet.', 'Nothing is fourteen feet.'],
  },
  // Fellside: However They Call (data/content/fellsideDunns.ts). gw_rhoda_home is the same woman, home again: same voice.
  {
    key: 'gw_rhoda', name: 'Rhoda Alden', land: 'morrow',
    describe: 'A thin, upright moorland woman in her fifties with a dry, flat northern English accent. Controlled, clipped, ashamed; a voice holding itself very still.',
    sample: 'I heard them. All night, the last night. Lyddy calling my name at my own door. I sat on the floor with my hands over my ears.',
    lines: ['Fellside.', 'Don’t answer them.'],
  },
  {
    key: 'gw_rhoda_home', name: 'Rhoda Alden', land: 'morrow',
    describe: 'A thin, upright moorland woman in her fifties with a dry, flat northern English accent. Controlled, clipped, ashamed; a voice holding itself very still.',
    sample: 'I knocked. She opened it before my hand came down. We didn’t say anything for a long while. Then she put the kettle on.',
    lines: ['Home.'],
  },
  {
    key: 'gw_lyddy', name: 'Lyddy Dunn', land: 'morrow',
    describe: 'A moorland woman in her forties with a soft northern English accent, hoarse from disuse. Desperate, halting, disbelieving; someone who has not been spoken to in months.',
    sample: 'Lyddy Dunn. You answered. Nobody answers. We went up the fell to see what the diggers had done, and we saw them get up.',
    lines: ['Say something.', 'We’re the Dunns.'],
  },
  // Saltpenny: King Tide (data/content/saltpennyMast.ts)
  {
    key: 'sp_fergal', name: 'Fergal Ruane', land: 'morrow',
    describe: 'An old sea captain in his late seventies with a soft, weathered Irish-flavoured accent. Gentle, wistful, plain-spoken; forty years of shame worn smooth, and a stubborn hope under it.',
    sample: 'She was the Curlew. I was her master, and I was drunk the night she came up the beach.',
    lines: ['Thursday.', 'Highest in twenty years.'],
  },
  // Callis: Through the Joint (data/content/callisStones.ts)
  {
    key: 'cl_quirze', name: 'Quirze Dalmau', land: 'morrow',
    describe: 'A stocky mason in his thirties with a gruff, warm Catalan-flavoured accent. Practical, decent, awkward with feeling; a man who would rather mend a wall than talk.',
    sample: 'It was stuffed with these. Folded small and pushed through the gap. Weeks of them. I can’t mortar them back. I can’t burn them.',
    lines: ['The white lifts.', 'Mortar’s going off.'],
  },
  {
    key: 'cl_cinta', name: 'Cinta Dalmau', land: 'morrow',
    describe: 'A young expectant mother in her late twenties with a quick, quiet Catalan-flavoured accent. Guarded, proud, frightened underneath, and fierce about it.',
    sample: 'Don’t tell him. Please. He’d stay for the Dalmaus or go for me, and either way he’d hate it.',
    lines: ['Oranges.', 'Figs, today.'],
  },
  // Tenwells: Nip’s Ears (data/content/tenwellsGuide.ts)
  {
    key: 'tw_mairi', name: 'Mairi Tullis', land: 'morrow',
    describe: 'A young caravan guide in her mid-twenties with a dry, sun-flattened accent from the salt country. Worried, warm, quick; fiercely fond of an old man who will not let her help.',
    sample: 'That’s my grandda, Eben. Forty years he’s walked the salt trains over the pans. Never lost a cart.',
    lines: ['Forty years.', 'Watch his feet.'],
  },
  {
    key: 'tw_eben', name: 'Eben Tullis', land: 'morrow',
    describe: 'An old caravan guide in his eighties with a slow, gravelly, slightly too-loud voice, the voice of a man who can no longer hear himself. Proud, terse, wry.',
    sample: 'Thin crust rings high under a staff. Forty years I listened for it. Two years ago it went quiet. Everything did.',
    lines: ['Behind Nip.', 'Thin crust rings high.'],
  },
  // Saltpenny: Kept (data/content/saltpennyFence.ts)
  {
    key: 'sp_remei', name: 'Remei Bonastre', land: 'morrow',
    describe: 'A grieving Callis mother in her fifties with a low, formal Catalan-flavoured accent. Composed, iron-backed, exact; grief held behind good manners.',
    sample: 'My son Guillem crewed the Petrel. The wreckers sank her this summer. Whatever they took off her, they sold here.',
    lines: ['The Petrel.', 'He’ll lie to me.'],
  },
  // Callis: The Dark Hour (data/content/callisLight.ts)
  {
    key: 'cl_gloria', name: 'Glòria Mir', land: 'morrow',
    describe: 'A harbour pier-boss in her forties with a hard, fast Catalan-flavoured accent. Blunt, impatient, responsible for every boat; fair once she understands.',
    sample: 'Three nights now the harbour light has gone dark at midnight. An hour. Then it’s back.',
    lines: ['Every boat in.', 'Three nights.'],
  },
  {
    key: 'cl_agusti', name: 'Agustí Pla', land: 'morrow',
    describe: 'An old lighthouse keeper in his late seventies with a soft, careful Catalan-flavoured accent. Gentle, evasive at first, precise about small things; a man who has spoken mostly to birds for forty years.',
    sample: 'Shearwaters. The young ones leave their burrows in the cliffs three nights every autumn, at midnight, and fly at the light till they break.',
    lines: ['Mind the steps.', 'The wick guttered.'],
  },
  // Reedwater: Glim-Born (data/content/reedwaterGlimborn.ts)
  {
    key: 'rw_lally', name: 'Lally Tench', land: 'morrow',
    describe: 'A young marsh-village mother in her early twenties with a soft, rural southern-English burr. Exhausted, low-voiced so as not to wake the baby, stubborn underneath.',
    sample: 'Robin’s mother lives on the north walk. Dorrie. Six weeks, and she hasn’t been in the door. She won’t hold him.',
    lines: ['Shh. He’s down.', 'Six weeks.'],
  },
  {
    key: 'rw_dorrie', name: 'Dorrie Tench', land: 'morrow',
    describe: 'A straight-backed marsh-village grandmother in her early seventies with a dry, clipped rural burr. Proud, sparing with words, carrying an old fear she has never said aloud.',
    sample: 'The year I was eleven, a girl was born on glim night. That autumn the west walk burned, end to end.',
    lines: ['Sit if you like.', 'It isn’t spite.'],
  },
  {
    key: 'rw_hettie', name: 'Hettie Marr', land: 'morrow',
    describe: 'A big, calm village midwife of sixty with a warm, unhurried rural burr. Practical, plain-spoken, unshockable; speaks round a needle held in her teeth.',
    sample: 'My mother brought everybody on these walks for forty years, Dorrie Tench included.',
    lines: ['Same hands.', 'Mending, mostly.'],
  },
  // Northgate: The Seventh Stone (data/content/northgateStones.ts)
  {
    key: 'ng_wyn', name: 'Wyn Snaith', land: 'morrow',
    describe: 'A young woman of the Northgate watch in her early twenties with a flat, firm northern English accent. Upright, earnest, proud of her family; steadies herself by standing straighter.',
    sample: 'My gran always said a Snaith kept the gate, once. Long before the Hales.',
    lines: ['The seventh.', 'I’ve read every one.'],
  },
  {
    key: 'ng_bet', name: 'Bet Gell', land: 'morrow',
    describe: 'A broad, grey-haired stonecutter in her sixties with a slow, gravelly northern English accent. Unhurried, dry, exact about her trade; speaks of stones as if they were family.',
    sample: 'My great-grandfather cut it twice. It’s in his daybook. Gells write down every stone, and why.',
    lines: ['Mind my chisels.', 'Every stone, and why.'],
  },
  // Saltpenny: The Covered Bowl (data/content/saltpennyBowl.ts)
  {
    key: 'sp_sorrell', name: 'Captain Hawke', land: 'morrow',
    describe: 'A pirate-haven ship captain in his late forties with a smooth, educated West Country accent worn rough at the edges. Courteous, cold, patient; every word sounds like a contract.',
    sample: 'I have his articles, signed and witnessed. In Saltpenny that’s law.',
    lines: ['Ginger. Small for eleven.', 'The tide won’t wait.'],
  },
  {
    key: 'sp_biddy', name: 'Biddy Shore', land: 'morrow',
    describe: 'A thin harbour-market stew seller in her fifties with a sharp, quick Cornish-flavoured accent. Brusque, deflecting, fiercely protective under the curtness.',
    sample: 'Fish stew, or fish stew. A penny. Bowl back when you’re done.',
    lines: ['Fish stew, or fish stew.', 'Bowl back when you’re done.'],
  },
  // Fellside: Gyp (data/content/fellsideGyp.ts)
  {
    key: 'gw_seth', name: 'Seth Greaves', land: 'morrow',
    describe: 'A raw-boned moorland sheep farmer in his fifties with a slow, heavy Yorkshire Dales accent. Plain, reluctant, decent; says hard things flatly because there is no soft way to say them.',
    sample: 'Nine ewes this month. The waste hounds don’t take live sheep. They eat what’s dead.',
    lines: ['Nine ewes.', 'First light.'],
  },
  {
    key: 'gw_jamie', name: 'Jamie Dunn', land: 'morrow',
    describe: 'A boy of about ten from a northern moorland village, Yorkshire accent, who has barely spoken since a fright; one quiet, hoarse, careful word, as if he is trying it out.',
    sample: 'Gyp.',
    lines: ['Gyp.'],
  },
  // Cala Roja: The Mark (data/content/calaMark.ts)
  {
    key: 'cr_xisco', name: 'Xisco Pons', land: 'morrow',
    describe: 'A square, sun-dark Mediterranean fisherman in his fifties with a gruff, rolling Catalan-flavoured accent. Practical, grumbling, fair once he understands; talks in short bursts between stitches.',
    sample: 'You fish the Oak Bank by two marks. The white house on the point, set under the peak of La Roja.',
    lines: ['Blue on a blue sea.', 'Two marks.'],
  },
  {
    key: 'cr_coloma', name: 'Coloma Garau', land: 'morrow',
    describe: 'A fisherman’s daughter of forty with a low, dry Catalan-flavoured accent. Closed, stubborn, grief worn smooth into irritation; softens only when she decides to.',
    sample: 'My father took her out to the Oak Bank in a north wind, nine years ago. In a north wind the bank’s a reef.',
    lines: ['My house.', 'Read the tiles.'],
  },
  // Amberwold Downs: The Starter (data/content/downsStarter.ts)
  {
    key: 'ab_hattie', name: 'Hattie Tozer', land: 'morrow',
    describe: 'A young woman in her twenties from a racecourse family, with a warm, quick West Country accent. Anxious, loving, trying to sound practical about her grandfather.',
    sample: 'He’s let the stalls go at the Downs for forty years. Every race. He’s never missed one.',
    lines: ['Watch him. Not the horses.', 'Forty years.'],
  },
  {
    key: 'ab_gabriel', name: 'Gabriel Tozer', land: 'morrow',
    describe: 'A racecourse starter in his eighties, going blind, with a soft, slow, old West Country accent. Formal, proud, precise; listens before he speaks and speaks as if every word is a decision.',
    sample: 'I start them by ear. Every horse in a stall shifts. When the last one stops, there’s a moment.',
    lines: ['Stand back of the stalls.', 'Listen.'],
  },
  // Tenwells: The Top Nail (data/content/tenwellsNail.ts)
  {
    key: 'tw_sukey', name: 'Sukey Harrow', land: 'morrow',
    describe: 'A sturdy young woman of about twenty-five from a moorland village, with a broad, flat northern English accent. Blunt, stubborn, impatient with excuses; hope held down hard under practical talk.',
    sample: 'We’re going home, one house at a time. But the caravans don’t call, and we can’t live on what we carry on our backs.',
    lines: ['One house at a time.', 'The top nail.'],
  },
  {
    key: 'tw_josiah', name: 'Josiah Dowling', land: 'morrow',
    describe: 'A heavy, quiet carter in his fifties with a slow, low, gravelly northern English accent. Few words, all of them reluctant; shame sits in the pauses.',
    sample: 'Fellside’s finished. There’s nothing up there for a caravan. I don’t stop there.',
    lines: ['Stand clear of the wheels.', 'North road.'],
  },
  // The Mirador: The Suppers (data/content/miradorSupper.ts; Nina Vidal is voiced in cast8)
  {
    key: 'mr_esteve', name: 'Esteve Vidal', land: 'morrow',
    describe: 'A city clerk in his forties with a clipped, educated Catalan-flavoured accent, worn thin by worry. Reasonable, tired, guilty about being reasonable; fond of his aunt and frightened for her.',
    sample: 'Last week the night watch found her on the coast road, in her nightdress, walking down. She said she was going to the suppers.',
    lines: ['She signed it. She knew. I think.', 'Thirty years of the same view.'],
  },
  // Callis: The Book of the Door (data/content/callisDoor.ts)
  {
    key: 'cl_tomas', name: 'Tomàs Call', land: 'morrow',
    describe: 'A lanky eighteen-year-old net-hauler raised in a foundling house, with a light Catalan-flavoured accent, voice still a little unsettled. Wary, guarded, trying to sound like he does not care; hope leaks through.',
    sample: 'Every child left at this door got called Call, after the river. There’s a lot of us.',
    lines: ['Every one of us got called Call.', 'Fridays, she brings bread.'],
  },
  {
    key: 'cl_elvira', name: 'Elvira Bofill', land: 'morrow',
    describe: 'A market baker in her late fifties with a warm, floury, quick Catalan-flavoured accent. Bustling, generous, close to tears under the bustle; grief she has carried eighteen years.',
    sample: 'Bread, fresh at six. The round ones are better.',
    lines: ['Bread, fresh at six.', 'The round ones are better.'],
  },
];
