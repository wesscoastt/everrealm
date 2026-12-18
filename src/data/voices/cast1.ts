import type { VoiceCast } from '../soundBank';

// Voices for quest givers and story characters, batch 1 (data/soundBank.ts, `npm run sounds`).
//
// Skipped (children: ElevenLabs won't design a child's voice):
//   Tobin Wether (greenwake/people.ts: Joss Wether's son, fourteen)
//   Wat Ellery (hagwormColliers.ts: Jethro's apprentice, fourteen)
//   Demelza Angwin (kellMore.ts: nine)
//
// '??????' and 'Becky White' are the same woman (fishermanDave.ts): the ghost before you know her name, then Becky
// in the copse and after. Both are described alike on purpose; the ghost is the hushed, far-off version.
// 'A bearded stranger' is Daejon Love in hiding on the Mewstones (daejon.ts).
export const CAST_1: VoiceCast[] = [
  {
    key: 'dl_daejon_mew', name: 'A bearded stranger', aka: ['Daejon Love'], land: 'counties',
    describe: 'A man of thirty from the Devon coast, a former wrecker hiding under a new beard. Low, quiet baritone with a hushed, guarded edge, a little hoarse from sea air. Slow, dry and watchful; warm only when he forgets himself.',
    sample: 'Never seen you before in my life. That\'s what I tell everyone out here, and the Mewstones are kind enough to believe it. Sit on the lee side of the hut, out of the wind. I\'m still working out where the Gull kept its books, and I want it right before I say a word.',
    lines: ['Never seen you before in my life. Sit down, out of the wind.', 'Fine weather for it. Mind the rocks, they\'re greasy at the tide.'],
  },
  {
    key: 'dl_kezia', name: 'Kezia Love', land: 'counties',
    describe: 'A woman of about thirty who sells net floats on a harbour quay. Quick, bright Devon accent, a clear market-stall alto that carries. Friendly patter on top, tight with worry underneath. Brisk, stubborn and loyal.',
    sample: 'Floats, if you want them. Cork\'s cheaper, glass lasts. Everybody looks out at the Rock the first time they come down this quay. I don\'t look at it any more. I know exactly where it is without looking, the way you always know where a sore tooth is.',
    lines: ['Cork floats, glass floats! Cork\'s cheaper, glass lasts.', 'Mind the nets, they\'re drying. Prices are on the board.'],
  },
  {
    key: 'dm_wat', name: 'Wat Elder', land: 'morrow',
    describe: 'A very old woodsman in his late eighties who keeps a lamp-lit road through an ancient forest. Thin, quavering voice with a soft Gloucestershire burr, slow and gentle, pausing for breath. Patient, proud and a little stubborn.',
    sample: 'Seven posts, there were, and tallow on each, and the moths come down at dusk and light the road gold, post to post. My father kept the Mile, and his father before him. I can\'t walk it now, not on these knees. So I sit on this bench and watch it, and that\'ll have to do.',
    lines: ['Mind the dark past the first post. It comes on quick.', 'Seven posts on the Mile. I sit here and keep an eye on them.'],
  },
  {
    key: 'dm_disa', name: 'Disa Brandt', land: 'morrow',
    describe: 'A woman of about thirty, a smuggling crew\'s boat-steerer just out of the cells. Danish-accented English, low and husky, quick and wry, always on the edge of a laugh. Sharp, warm, and done being anyone\'s fool.',
    sample: 'Eighteen months in a cell with a window the size of a book, and the first thing I did when they let me out was stand here and look at the water. It\'s the same colour. I thought it might have changed. If you\'ve got the Crier with my face in it, I don\'t sign them, and no, the nose isn\'t that big.',
    lines: ['The sea\'s the same colour. I thought it might have changed.', 'If you\'ve got the Crier with my face in it, I don\'t sign.'],
  },
  {
    key: 'downs_stable', name: 'Jenna Polgrain', land: 'morrow',
    describe: 'A head groom in her thirties who runs a racecourse stable yard. Cornish accent, a strong outdoor voice slightly raspy from shouting across yards. Brisk and confident, gentle with horses, short with people who get in the way.',
    sample: 'A horse that looks you in the eye before a race is thinking about the race. One that looks at the grass is thinking about the grass. Kingsbane looks at me every time, and he\'s worth it from the far turn home. Now mind your feet. The bay in the end box kicks.',
    lines: ['Mind your feet, they kick. All of them, given the chance.', 'Salt Lick\'s off her oats. Don\'t tell Barnabas.'],
  },
  {
    key: 'cb_montse', name: 'Montse Grau', land: 'morrow',
    describe: 'A small woman of eighty-one who cooks a fishing town\'s feast pot. Catalan-accented English, low and cracked with age but firm, unhurried, dry and warm, used to being obeyed in her own kitchen. Proud, private, quietly stubborn.',
    sample: 'Sixty years I\'ve cooked in this pot, and my mother before me. Three nights and they bless the boats, and the whole town eats out of it. I need samphire off the cliff path, and Toni has a scorpionfish under his counter with my name on it. You\'re nobody\'s grandchild. You won\'t ask me why.',
    lines: ['Three nights to the blessing. The pot doesn\'t polish itself.', 'Sixty years in this pot. Mind your elbow on it.'],
  },
  {
    key: 'hk_wilf', name: 'Wilf Harker', land: 'morrow',
    describe: 'A hill shepherd of eighty on a snowy northern fell. Cumbrian accent, a deep, gravelly, worn voice, slow and plain, few words and dry humour. Stubborn and proud, gruff with people, soft about his old sheepdog.',
    sample: 'Black and white, grey at the muzzle, one ear up and one down. Answers to Bess, when she feels like it. Twelve years she\'s been up and down that fell after my ewes, and never not come back. My lad in Northgate says the fell\'s telling me something. The fell can tell me itself.',
    lines: ['Fell\'s quiet today. Ewes are down off the tops.', 'Legs won\'t have the climb. Eyes are still good.'],
  },
  {
    key: 'fd_becky_ghost', name: 'Becky White', aka: ['??????'], land: 'counties',
    describe: 'A woman in her early thirties from a Devon fishing town, back from a long curse. Warm, soft mezzo with a gentle Devon lilt, bookish and earnest, quick to laugh, a little shy, tender whenever she talks about the man she loves.',
    sample: 'It\'s still strange being able to feel the sun again. I keep holding my hands out to it like a cat. Dave has told me all about your adventures together, and some of them sound, well, questionable. I don\'t think he\'s changed as much as he thinks he has. I\'m just happy he\'s here.',
    lines: ['Oh. Sorry. I was somewhere else for a moment.', 'Don\'t mind me. I lose the thread of things.'],
  },
  {
    key: 'gm_agnes', name: 'Agnes Scutt', land: 'morrow',
    describe: 'A woman in her mid-seventies who keeps the trim of a village built on a giant turtle\'s back. Dorset burr, firm and brisk, clipped practical sentences, a voice used to giving orders over the wind. Shrewd, proud, hard as a grandmother can be.',
    sample: 'You came out on the Back\'s boat. Mind the boards by the rail, they\'re wet till noon. Scutton, this is, or the Back if you were born on it. She\'s a turtle, before you ask. All of her. She was swimming round Morrow before Callis had a name, and she\'ll be swimming after.',
    lines: ['Mind the boards by the rail. They\'re wet till noon.', 'Trim House. Sit if you must. Not on the tally.'],
  },
  {
    key: 'gm_hep', name: 'Hep Bligh', land: 'morrow',
    describe: 'A widow in her late eighties who scrubs barnacles off a giant turtle\'s brow. Very old, slow, papery soft Cornish voice with long pauses. Wry and kindly, a born storyteller with nowhere to hurry to.',
    sample: 'She does that. Opens that eye the size of a cartwheel, looks at you, and shuts it again. Four hundred years she\'s carried us, and nobody\'s written it down, and nobody\'s needed to. Sit down. Take a cushion. I\'ll tell you the long version, and you can stop me when you\'ve had enough. Nobody ever does.',
    lines: ['Sit, if you\'re stopping. Mind the bucket.', 'There. She\'s looking at you. She does that.'],
  },
  {
    key: 'gm_mercy', name: 'Mercy Holloway', land: 'morrow',
    describe: 'A village schoolteacher in her early forties. Clear, carrying Bristol accent with a sing-song teaching rhythm. Patient and warm, a little amused, the voice that settles a room of restless children without being raised.',
    sample: 'They learn the Round before they learn their letters. Callis for the rope, Cold Harbour for the stone, Saltpenny for the salt, and Conch Key for home. There\'s a verse I don\'t teach. The children sing it anyway. Children always find the verse you didn\'t teach.',
    lines: ['From the top, all of it. Callis for the rope.', 'Quiet a moment. They\'re nearly through the Round.'],
  },
  {
    key: 'cg_kitty', name: 'Kitty Lander', land: 'counties',
    describe: 'A widow of about thirty-five in a clifftop fishing village. North Yorkshire coastal accent, a low, taut alto, clipped and guarded. Proud and sharp-edged, holding grief tight behind folded arms.',
    sample: 'Kitty Lander. Kitty Ferrer, I was, for four years. I married a Callis man. Don\'t look like that, some of us did. The gale threw that thing up on Tuesday and the lads dragged it onto the green. Go and look at it. Then come and tell me I\'m wrong.',
    lines: ['Say what you came to say. I\'m not in the mood for company.', 'The gale\'s blown itself out. Took its time about it.'],
  },
  {
    key: 'cg_noah', name: 'Noah Quiller', land: 'counties',
    describe: 'A university student of about twenty who studies seabirds. Educated English with a faint Midlands edge, a light, quick tenor. Talks fast and earnestly, easily flustered, so keen he trips over his own sentences.',
    sample: 'I put a ring on a gannet\'s leg, stamped with a number. When somebody finds the bird, in a net off Callis or dead on a Weatherholm, they send the ring back for a shilling, and I know where it went. Nobody knows where the gannets winter. In ten years, I will. Don\'t put your hand near the baskets. They bite.',
    lines: ['Don\'t put your hand near the baskets. They bite.', 'Hold a gannet by the back, never the neck. Ask my thumb.'],
  },
  {
    key: 'gor_agnes', name: 'Agnes Truscott', land: 'counties',
    describe: 'A woman of seventy-three in a walled farming village, grandmother to an arena fighter. Flinty, thin, dry Cornish voice, precise and unsentimental. Quietly proud, quick with the broom and quicker with her tongue.',
    sample: 'Wipe your boots. I\'ve swept that floor twice today. My grandson fights in the Arena, more fool him, and I don\'t watch. When he loses he comes home, and I put the beef on his eye, and I don\'t say anything. I\'m seventy-three and I can count.',
    lines: ['Wipe your boots. I\'ve swept that floor twice today.', 'I don\'t watch the fights. Somebody has to keep the kettle on.'],
  },
  {
    key: 'gor_tressa', name: 'Tressa Jago', land: 'counties',
    describe: 'A farmer in her early forties who grows beans in a walled field beside a fighting arena. Broad, hearty Cornish accent, loud and fast, exasperated and funny, a voice that scolds the whole world and means about half of it.',
    sample: 'Look at this. Glass. In my bean rows. Every fight night the crowd comes out of the Arena with their bottles, and when they\'re empty they throw them over my wall, and the pieces go everywhere. I\'ve cut my hands to ribbons. And they tell me farming\'s a quiet life.',
    lines: ['Water runs in the channels. Don\'t step in them. Everyone does.', 'Mind the bean rows. Some weeks there\'s more glass than beans.'],
  },
  {
    key: 'agnes', name: 'Agnes Pole', land: 'counties',
    describe: 'A broad innkeeper of about sixty who keeps a village inn by a river. Warm, round Herefordshire burr, brisk and practical, counts plates and heads aloud, kind in a way that adds up. Steady mid-pitched voice, motherly.',
    sample: 'Fourthday. Thirty plates, and my cook\'s gone to her sister\'s to have a baby, which is a poor excuse but a real one. Three brown trout, cooked, and I\'ll stretch them with bread. That\'s thirty plates, if nobody\'s honest about their portion. Nobody ever is.',
    lines: ['Fourthday. Thirty plates. Sit anywhere that isn\'t wet.', 'Supper\'s at six. Boots off the benches, please.'],
  },
  {
    key: 'bess', name: 'Bess Tull', land: 'counties',
    describe: 'A post-cart driver in her late thirties who carries mail and gossip between villages. Cheerful Black Country accent, quick and chatty, bright and a touch nasal, laughs easily, always half on her way somewhere else.',
    sample: 'Charter Post. Ansbury by dark, if the ruts are kind. They\'re never kind. My horse won\'t do the Pit road, either. My horse has opinions about the Pit road. I carry the letters, and the news gets there before them, and don\'t ask me how, because I couldn\'t tell you.',
    lines: ['Charter Post. Ansbury by dark, if the ruts are kind.', 'Letters in the box. News, you can tell me direct.'],
  },
  {
    key: 'cass', name: 'Cass Pudney', land: 'counties',
    describe: 'A charcoal burner in her mid-fifties who lives in the woods. Low, husky, smoke-roughened voice with a flat Suffolk accent. Very few words, plain about money, slow and unbothered by anything short of rain.',
    sample: 'Bram\'s three sacks behind. I\'d like to burn his three, but my axe arm\'s gone stiff. Four good oak logs would do it. You stack a clamp the way you\'d handle eggs, and you don\'t leave it, and you don\'t complain about the smoke. Smoke\'s the job.',
    lines: ['Mind the turf. She\'s burning underneath.', 'Charcoal\'s by the sack. Price is the price.'],
  },
  {
    key: 'dunstan', name: 'Dunstan Hay', land: 'counties',
    describe: 'A windmill miller of about seventy. Soft, slow Norfolk accent, a dusty mid-low voice, gentle and gruff. Worries about the wind the way other men worry about money, kindly, with long pauses while he reads the sky.',
    sample: 'Wind\'s backing. Brake pin\'s sheared, and if it blows up hard I can\'t hold the sails, and a mill that can\'t stop is a mill that takes itself apart. Thirty years, and a Tolley pin\'s never sheared on me. There\'s weather coming. There\'s always weather coming.',
    lines: ['Wind\'s backing. Stand clear of the sails.', 'Flour on everything. You\'ll take some home, like it or not.'],
  },
  {
    key: 'elspeth', name: 'Elspeth Cole', land: 'counties',
    describe: 'A hill shepherd in her mid-seventies who counts everything twice. Soft, prim Highland Scots lilt, precise and polite, a thin clear voice. Dry, never in a hurry, and keeps a forty-year grudge very courteously.',
    sample: 'Thirty. I count twice. One always goes to the mill, for the spilled grain. One goes to the Wetlings, because she\'s stupid. One goes to the wood, because she\'s clever. Forty years Ruth Ashcroft and I have not spoken, and I see no reason to start over sheep.',
    lines: ['Thirty. I count twice. Don\'t stand in the gap.', 'You\'re looking at the wool. Everyone looks at the wool.'],
  },
  {
    key: 'ivy', name: 'Ivy Marsh', land: 'counties',
    describe: 'The oldest woman in the valley, eighty-three. Crisp, thin, well-spoken Oxfordshire voice, precise and dry. Digresses on purpose, sharp-witted, slow but never vague, and enjoys being right more than she lets on.',
    sample: 'Before the bridge there was a rope, and before the rope there was my father, and before my father there were a great many wet sheep. Forty-one years it\'s stood, and they still call it the new bridge. I\'ve stood under that Oak for every moot since I could stand.',
    lines: ['Forty-one years, and it\'s still the new bridge.', 'Sit, if you like. I\'ll talk. It\'s what I\'m for now.'],
  },
  {
    key: 'ruth', name: 'Ruth Ashcroft', land: 'counties',
    describe: 'A farmer in her fifties who runs her family\'s sheep farm. Flinty Lancashire accent, brisk and blunt, counts her losses aloud. A strong mid-low voice, protective, rarely laughs but means it when she does.',
    sample: 'Twelve ewes. Was fifteen. Old Notch, the big grey with the torn ear, has had three of mine since harvest, and one of Elspeth Cole\'s, which she mentions. Ashcrofts have been after him three winters. My brother set traps. Notch set them off and ate the bait.',
    lines: ['Twelve ewes. Was fifteen. Don\'t lean on that gate.', 'Mind the hens. They\'ve more sense than the sheep.'],
  },
  {
    key: 'gw_nell', name: 'Nell Brack', land: 'morrow',
    describe: 'A thin, stubborn gardener of about sixty in a dead mining harbour. Durham accent, quiet and dry, plain words in a slightly reedy voice. Patient as soil, and hides old grief under hard practicality.',
    sample: 'Nell Brack. That\'s twenty years of work, and every leaf of it counted. Nobody dug this ground, and that\'s why it grows. Everyone says the grey\'s dead for good where the black came out. I don\'t think it\'s dead. I think it\'s starved. Feed it right and it\'ll come back.',
    lines: ['Every leaf counted. Mind where you put your feet.', 'It\'s not dead out there. It\'s starved.'],
  },
  {
    key: 'edda_rusk', name: 'Edda Rusk', land: 'morrow', story: true,
    describe: 'The keeper of an old frontier town\'s archive, in her mid-seventies. Educated North Yorkshire accent, a low, slightly husky voice, dry and exact. Unhurried, careful with every word, wry humour under a reserved manner.',
    sample: 'Edda Rusk, keeper of the Archive. Three hundred years of Gatekeepers\' rolls, and nobody reads them. The wall came after the old kingdom fell, in case anyone forgot. Everyone forgot. That\'s what walls are for. Sit, if you like. The roll\'s short. It\'s the reading of it that takes a while.',
    lines: ['Three hundred years of rolls, and nobody reads them. Sit.', 'Dry hands on the rolls, please. The old ones flake.'],
  },
  {
    key: 'wat_aske', name: 'Wat Aske', land: 'morrow', story: true,
    describe: 'A miner in his fifties, the last digger left in an empty harbour. Geordie accent, flat, weary and hoarse, slow and quiet. Plain-spoken, haunted but decent; a big man\'s voice gone soft with tiredness.',
    sample: 'Wat Aske. I dug for Pryce, up on Hollow Fell. Twelve of us went up. There\'s me. The old kingdom laid the black over its dead, in slabs, like a blanket, and we lifted the slabs, and Pryce bought them by the cart. I\'m a digger. I can count. Leave me be. I\'m only tired.',
    lines: ['Warm, see? Look at my hands. I\'m not one of them.', 'Leave me be a minute. I\'m only tired.'],
  },
  {
    key: 'gw_meg', name: 'Meg Wyke', land: 'morrow',
    describe: 'A big, square woman in her mid-fifties in a northern walled town. Loud, broad West Yorkshire accent, a deep chesty voice, forthright and fierce. Hides fear as impatience, and is fiercely proud of her clever son.',
    sample: 'Meg Wyke. My Hob copies for Edda Rusk at the Archive. Clever lad. Too clever. He said he\'d map the fen lights in a night, and that was two nights ago. He took chalk to mark his way back, and a lamp, and a pie. The pie won\'t have lasted.',
    lines: ['Shut that door, you\'re letting the moor in.', 'I\'ve a pot on. Say it quick, whatever it is.'],
  },
  {
    key: 'hw_jethro', name: 'Jethro Bevin', land: 'counties',
    describe: 'A charcoal collier in his early fifties who lives beside his smoking clamp in the woods. Deep, rumbling Welsh valleys accent, slow, tired and warm, smoke-roughened. Dry humour, soft-hearted under the soot.',
    sample: 'Jethro Bevin, collier. That\'s a clamp. Four cords of oak under the turf, three days lit and two to go. A clamp can\'t be left. If a hole burns through, the air gets in, and four cords of charcoal turn into four cords of ash. Smoke\'s good. Flame\'s bad. That\'s the whole trade.',
    lines: ['Smoke\'s good. Flame\'s bad. Mind where you stand.', 'Black to the elbows. Don\'t shake my hand, it never comes off.'],
  },
  {
    key: 'cr_ada', name: 'Ada Penrose', land: 'counties',
    describe: 'A grey-haired village carrier in her mid-sixties who drives a cart along a woods road. Wiry Cornish voice, sharp-tongued and steady, quick dry humour. Plain, practical and tougher than she looks.',
    sample: 'Ada Penrose, Hollin Ford\'s carrier. That\'s the village\'s salt in the back, for the pig-killing. Thirty sacks, and a week late already. There are three men in that coppice who\'ve been very interested in my salt since noon. Stand where they can see you. Sometimes that\'s enough.',
    lines: ['Carrier\'s cart. Mind the mare, she bites on the left.', 'Salt for the pig-killing. Every grain of it spoken for.'],
  },
  {
    key: 'vh_thomas', name: 'Thomas Prisk', land: 'counties',
    describe: 'A retired king\'s hangman of about sixty-eight who lives alone. Deep, quiet, measured voice with a faint Cornish accent under careful formal speech. Courteous and very still; every word placed like a foot on ice.',
    sample: 'Thomas Prisk. You\'ll have heard of me in Gorran, if you\'ve been to Gorran. Most people stop at the gate after they\'ve heard. I hanged people for the king. Twenty-two years, forty-one of them. It\'s a trade, like any other. You learn the knot and the drop and the weight of a man by looking at him.',
    lines: ['Good day. Nobody comes up here by accident.', 'It\'s a big house for one. Mind the kindling.'],
  },
  {
    key: 'lew_garth', name: 'Lew Garth', land: 'morrow',
    describe: 'A moorland herder in his mid-forties who raises great snow cats. Northumbrian accent with the soft burred r, tense and clipped, low and tired. Protective; a voice that has been sleeping rough and talking mostly to animals.',
    sample: 'Don\'t come any closer. They\'re hungry, and they don\'t know you. Lew Garth. I keep fell sabres up on the Held, or I did. I brought the last twelve down to sell, and the gate was shut. Nine nights I\'ve slept against it. Twelve sabres is everything I\'ve got.',
    lines: ['Slow, now. The cats don\'t know you yet.', 'Don\'t reach for them. They\'ll take a hand for a fish.'],
  },
  {
    key: 'hs_hannah', name: 'Hannah Rush', land: 'counties',
    describe: 'An eel-catcher of about fifty on flat fenland. Broad Lincolnshire fen accent, sharp and suspicious, mutters while she works. A mid-low voice with quick grumbling humour, practical and fair underneath.',
    sample: 'Hannah Rush. I catch eels. Every morning my grigs are empty, and they\'ve been lifted and set back wrong. Look at this knot. That\'s a Pinchbeck knot. Nobody in Holme ties a Pinchbeck knot. I\'ll tell Ambrose, and he\'ll write it down, and nothing will happen, and I\'ll feel better.',
    lines: ['Mind the grigs. They\'re set how I want them.', 'Don\'t touch that knot. I know how I tied it.'],
  },
  {
    key: 'hs_mabey', name: 'Constance Mabey', land: 'counties',
    describe: 'A mining company\'s surveyor of about forty-two, working a drying fen. Educated Sheffield accent, precise and brisk, dry and thoughtful, measured mid-pitched voice. Conscientious, and slightly wry about her employers.',
    sample: 'Constance Mabey, Harrowgate and Daughters. I\'m marking the line for Drain Number Five. Don\'t let Peg Haddow hear me say that. The water\'s come down far enough to let these up: oak stakes, black as coal, in two rows. Somebody built a road across the mere, when it was a mere.',
    lines: ['Mind the adders. They\'re the same colour as the wood.', 'Two rows of stakes, straight as a rule. Don\'t move them.'],
  },
  {
    key: 'tamar', name: 'Tamar Sweet', land: 'counties', story: true,
    describe: 'A salvage diver of about forty camped in a drowned bell-tower. Low, salty Cornish alto, laconic and dry, deadpan humour, unhurried. A voice roughened by cold water and wind, quietly fierce about what she loves.',
    sample: 'I\'ve dived Holmsey for twelve years. The Bell inn\'s cash chest, the reeve\'s strongbox, the lead off the church roof. When I started, the lane at the cross was four fathoms. Now it\'s three and a half. It isn\'t silt. I\'ve measured. Mind the third plank. It\'s more of a suggestion.',
    lines: ['Mind the third plank. It\'s more of a suggestion.', 'Low water\'s at four. I\'ll be wet till then.'],
  },
  {
    key: 'bryony', name: 'Bryony Kitto', land: 'counties',
    describe: 'The last of an island\'s fire-keepers, a woman of eighty-one. Deep, cracked, smoky old Cornish voice, slow and commanding, sardonic, fond of plain orders. A cough she ignores, and iron under the age.',
    sample: 'Shut the door behind you. Reek keeps the air clean in here, as long as it stays in here. Five fires on the Holm, every autumn for three hundred years: the Gull Reek, Hesketh\'s, the Low Reek, Barrow Reek and the Long Reek. The smoke tastes like a wet dog\'s breath, but you won\'t cough after.',
    lines: ['Shut the door behind you. The reek stays in here.', '[coughs] Five fires on the Holm, and I know every one.'],
  },
  {
    key: 'hale_gull', name: 'Lettice Hale', land: 'counties',
    describe: 'A university physician of about forty. Crisp, educated southern English, rapid and clinical, clipped sentences, impatient with guesswork. Dry wit, and a light, bright voice that stays level under pressure.',
    sample: 'Doctor Lettice Hale. Collegium. A cough, then grey skin. Then people walk into the woods and stand still. That\'s the letter. I\'d like better than a letter. It\'s a mould that roots in the lung and sheds in the dry. I can see that much under the glass. Don\'t breathe on the samples.',
    lines: ['Don\'t breathe on the samples. Write it down instead.', 'Doctor Hale. If it\'s a cough, stand over there.'],
  },
  {
    key: 'ink_enid', name: 'Enid Rosevear', land: 'counties',
    describe: 'A woman in her early forties recovering from a long sickness on a mushroom island. Soft, hesitant Cornish voice, gentle and a little breathy, trailing off mid-thought. Tender, puzzled and quietly determined.',
    sample: 'Enid Rosevear. I was greyed. All summer, Doctor Hale says. I went into the woods in May and came out in September, and in between there\'s nothing. Not a dream. Nothing. And this was in my apron. A child\'s whistle, cut from a cap stem, badly. I\'ve no child. I keep turning it over.',
    lines: ['Sorry. I keep turning it over in my hands.', 'The caps are wet today. Mind the gills, they stain.'],
  },
  {
    key: 'ink_nance', name: 'Nance Bray', land: 'counties',
    describe: 'A broad ink-mushroom picker in her mid-forties. Loud, blunt Cornish accent, gravelly and angry-funny, quick to glare and quicker to laugh. A voice that has argued with scales and foremen all her working life.',
    sample: 'Nance Bray. I pick for the works, same as my mother did. Monday\'s basket went three stone on Kerra\'s steelyard at the inn. At the works it went two and a half. Every basket, every picker, half a stone short. Who\'s going to believe a picker over a beam? Nobody. That\'s who.',
    lines: ['Half a stone. Every basket. Don\'t get me started.', 'Ink to the elbows. Don\'t stand near me in anything white.'],
  },
  {
    key: 'ink_agnes', name: 'Agnes Trethewey', land: 'counties',
    describe: 'A small ink boiler of about sixty at an island works. Quiet, precise Cornish voice, slightly nasal, quick and technical. Patient and observant; talks like someone measuring out ingredients.',
    sample: 'Agnes Trethewey. I boil the ink. Charter black: ink caps, gall, gum and copperas. The copperas is the iron. The iron is what makes it stay. Ink without the iron is black for a week, then it goes the colour of weak tea, and you read the page by holding it to the window and guessing.',
    lines: ['Gall, gum, copperas. Mind the vats, they\'re on the boil.', 'Stand back from the tubs. Ink doesn\'t wash out.'],
  },
  {
    key: 'nell_kitto', name: 'Nell Kitto', land: 'counties',
    describe: 'A fixer in her mid-fifties who runs a cellar under a harbour town. Low, smoky, unhurried Cornish voice, cool and amused, every word weighed. Quietly dangerous; she never needs to raise it.',
    sample: 'Names are cheap. Clean ones aren\'t. A boy\'s mother will pay six marks to have a page never have existed, and she\'ll pay it gladly, and she\'ll owe me a kindness after. That\'s the trade. Sit if you\'re staying. Don\'t be clever. Clever people cost me candles.',
    lines: ['Sit if you\'re staying. Mind the candle.', 'Names are cheap. Clean ones aren\'t.'],
  },
  {
    key: 'jory_tallack', name: 'Jory Tallack', land: 'counties',
    describe: 'A big boatman in his fifties who runs the ferry to a volcanic island. Booming, hearty Cornish voice, broad and rolling, cheerful and blunt. Laughs from the chest; weathered by spray and years of shouting over engines.',
    sample: 'Jory Tallack, off the Kell boat. Iron off the mainland, copper back. North-east, past the Fleet Coast, a day out with a fair wind. You\'ll know it. It\'s the island that smokes. Hold on to something on the way over. The water gets lively off the Kiln.',
    lines: ['Iron for copper, copper for iron. That\'s the Kell boat.', 'Hold on to something on the crossing. She rolls.'],
  },
  {
    key: 'loveday_hocking', name: 'Loveday Hocking', land: 'counties',
    describe: 'A tavern keeper of about forty on an island of engines and steam. Warm, motherly Cornish voice with a chuckle in it, a rich, husky alto. Easy and teasing; the comfortable voice of someone pulling pints all evening.',
    sample: 'The Lamp and Spanner. Sit down before you fall down. Everyone falls down the first night; it\'s the air. A bit of sulphur, a bit of warm. You stop noticing in a week. Then you go to the mainland, and it smells of nothing, and you can\'t sleep.',
    lines: ['Sit down before you fall down. It\'s the air.', '[chuckles] The Works drink here paid or not. Mostly not.'],
  },
  {
    key: 'kl_tamsyn', name: 'Tamsyn Rowe', land: 'counties',
    describe: 'An instrument maker\'s apprentice of about thirty on an island of brass and clockwork. Quiet, intense Cornish voice, soft and fast, precise and a little guarded. A sharp mind and a tired sort of patience.',
    sample: 'Tamsyn Rowe, apprentice to Gerens Tonkin, brass and instruments. Eleven years apprentice. On Kell you\'re an apprentice until the Wheel says you\'re not, and the Wheel likes to take its time. Don\'t touch the chronometer. It isn\'t finished. Nothing in here ever is.',
    lines: ['Don\'t touch the bench. Everything on it is half a hair out.', 'Brass and instruments. If it ticks, it came through here.'],
  },
  {
    key: 'k_matthew', name: 'Matthew Nankivell', land: 'counties',
    describe: 'A village beacon keeper of about forty-five with six children and a bad hip. Mild, slow Cornish voice, warm and slightly wheezy, kindly and a bit rueful; the patient tone of a tired father.',
    sample: 'Sheep, mostly. Thirza Rosewarne has the Folds, Ralph Clemo kills what she sends him, and the rest of us shear and spin and walk to town once a month to sell it. It\'s a long walk. Everybody tells you that. It\'s true, mind. Longer still up that hill to the beacon, on this hip.',
    lines: ['Long walk to town. Longer up that hill.', 'Bess, give your brother some of that. Sorry. Six of them.'],
  },
  {
    key: 'k_thirza', name: 'Thirza Rosewarne', land: 'counties',
    describe: 'A shepherd in her mid-fifties who keeps the flocks on high stone folds. Hard, curt Cornish voice, low and clipped, watchful and impatient, words thrown like stones. Fiercely protective of her animals.',
    sample: 'Thirza Rosewarne. These are my sheep, and so are the ones that aren\'t here any more. Wolves come down from the snow in winter. Everybody knows that. You build the walls higher, the spring comes, they go back up. This year they\'ve not gone back up. The dogs know before I do.',
    lines: ['The dogs know before I do. Keep to the path.', 'Don\'t open the fold. I\'ve counted them once already.'],
  },
];
