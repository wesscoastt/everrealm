import type { VoiceCast } from '../soundBank';

// Voices for the townsfolk, workers, traders and side-story people, batch 7 (data/soundBank.ts, `npm run sounds`).
// Skipped: Kensa Nankivell (k_kensa), fourteen (kestle.ts); Hal Pennock (ng_hal), nine (northgateBell.ts).
// ElevenLabs won't design a child's voice.
// Cast as young adults of about twenty: Peder Trembath, Kit Rowe, Ned Applegarth (age 0.05 in his look, but a
// clerk who can be your partner), Daniel Angove (nine when his father was hanged, eleven years ago).
// Nicky Skewes is one person under two ids (sw_nicky on the Head, sw_nicky2 in the hall): one voice, keyed sw_nicky.
export const CAST_7: VoiceCast[] = [
  // ---------------------------------------------------------------- Verandah at work: the quay, the farm, the quarry
  {
    key: 'ver_dock_sennen', name: 'Sennen Tonkin', land: 'counties',
    describe: 'A harbour clerk of about forty with a quick West Cornish accent. Thin, slightly nasal mezzo, rapid and flat, a ledger-keeper\'s deadpan; has heard every lie about every cargo and believes none of them.',
    sample: 'Sennen Tonkin, harbour clerk. Name of your ship, what she\'s carrying, and where from. No, don\'t tell me it\'s ballast. It\'s never ballast. Dues are paid at the hut by the steps, not to me. I only write it down, and I write everything down.',
    lines: ['Name of your ship? Cargo? No, I don\'t believe it either.', 'Harbour dues are paid at the hut. Not to me. Never to me.'],
  },
  {
    key: 'ver_farm_morwen', name: 'Morwen Pengelly', land: 'counties',
    describe: 'A farmhand in her mid twenties with a broad, sunny Cornish accent. Bright, slightly breathless voice from bending in the rows, quick and chatty, laughs at her own complaints. Cheerful, sunburnt, never still.',
    sample: 'Morwen. I do the weeding, which means I do the weeding every day for ever, because the weeds grow faster than the corn. Every year. The big house up the hill is ours; the hands sleep there. Gerens snores. Don\'t tell him I said.',
    lines: ['Weeds grow faster than the corn. Every year, without fail.', 'Mind where you put your feet. I\'ve only just done that row.'],
  },
  {
    key: 'ver_farm_jacca', name: 'Jacca Rowe', land: 'counties',
    describe: 'A big, slow farmhand of about thirty with a deep, rolling Cornish drawl. Warm, woolly bass, unhurried, every sentence taking its time; good-natured, and a touch dim about anything but fences and beans.',
    sample: 'Jacca. Stakes for the beans, see. Hundred of them, and I\'ve cut forty. If you want seed, the warehouse has it, if Gerens hasn\'t sold it. He sells things. Then he asks where they\'ve gone. Then he asks me.',
    lines: ['Stakes for the beans. Hundred of them. I\'ve done forty.', 'Warehouse has the seed, if Gerens hasn\'t sold it.'],
  },
  {
    key: 'ver_farm_gerens', name: 'Gerens Hoskin', land: 'counties',
    describe: 'A farm foreman of about seventy with a gravelly north Cornish accent. Dry, creaking baritone, slow and gloomy, a born pessimist who has been right about the weather for fifty years. Grumbles to hide that he cares.',
    sample: 'Gerens Hoskin. Foreman, for my sins. Harvest\'s in a fortnight and nobody\'s ready. Nobody ever is. Corn on the left, wheat on the right, and if I see a boot print in either I\'ll know whose, because I know everybody\'s boots.',
    lines: ['Harvest\'s in a fortnight. Nobody\'s ready. Nobody ever is.', 'Corn on the left, wheat on the right. Don\'t walk on either.'],
  },
  {
    key: 'ver_quarry_kitto', name: 'Kitto Opie', land: 'counties',
    describe: 'A huge, shaven-headed quarryman in his thirties with a thick, rough Cornish accent. Deep, dusty, chesty bass, slow and short of breath between pick strokes. Plain, proud of good stone, gentle when he isn\'t working.',
    sample: 'Kitto. Granite here. Good granite. It breaks my back, but it\'s good. See that grey with the speckle in it? That\'s what the king\'s wall is made of. Mind the edge, now. It\'s a long way up and a short way down.',
    lines: ['Granite here. Good granite. Breaks my back, but it\'s good.', 'Mind the edge. It\'s a long way up and a short way down.'],
  },
  {
    key: 'ver_quarry_hedra', name: 'Hedra Vean', land: 'counties',
    describe: 'A quarrywoman of about forty with a husky Cornish accent. Low, dust-roughened alto, level and unhurried, quietly proud of her trade. Wry and steady; talks while she swings and never loses the rhythm.',
    sample: 'Hedra Vean. Every stone in the king\'s wall came out of this hole, and half of them came out under my pick. Stone\'s cheaper than timber on this island. Funny, with all those trees. Nobody\'s ever explained it to me.',
    lines: ['Every stone in the king\'s wall came out of this hole.', 'Stone\'s cheaper than timber here. Funny, with all those trees.'],
  },
  {
    key: 'ver_quarry_ned', name: 'Ned Carne', land: 'counties',
    describe: 'A quarry ganger of about sixty with a hard, clipped Plymouth accent. Loud, barking, gritty voice pitched to carry across a pit, fast and impatient, counting carts in his head while he talks. Harsh, fair, tired.',
    sample: 'Ned Carne, ganger. Six cartloads by sundown or nobody\'s paid, and that includes me. That\'s three so far, and the light\'s going. If you\'re not working, you\'re in the way. If you want to work, there\'s a pick by the hut.',
    lines: ['Six cartloads by sundown, or nobody\'s paid.', 'If you\'re not working, you\'re in the way.', 'There\'s a spare pick by the hut, if you\'re stopping.'],
  },
  // ---------------------------------------------------------------- the felling camp, the warehouses, the lumberyard
  {
    key: 'ver_wood_digory', name: 'Digory Trounce', land: 'counties',
    describe: 'A massive woodcutter of about forty with a broad Devon burr. Heavy, grunting baritone, terse and short-tempered, breathing hard between axe strokes. Says as little as he can; grudging, but straight.',
    sample: 'Don\'t stand behind me. Oak for the shipwrights, ash for the carts, the rest for the fire. Sampson wants dry wood for the beacon again, does he? Every autumn. Tell him he owes me a jug. And tell the captain to mend his roof.',
    lines: ['Don\'t stand behind me.', 'Oak for the shipwrights, ash for the carts, the rest for the fire.', 'What do you want? Quick, while the axe is down.'],
  },
  {
    key: 'ver_wood_elowen', name: 'Elowen Bray', land: 'counties',
    describe: 'A woodcutter of about thirty with a lively Cornish accent. Clear, ringing mezzo with a teasing edge, quick and confident, a little out of breath from the maul. Sharp-tongued about her sister, generous with everyone else.',
    sample: 'Elowen Bray. Wedges and a maul, not a saw. It takes longer, and it splits truer. This lot\'s seasoned two winters, so don\'t burn it green. My sister Tamsin\'s up at Carn Hold in a guard\'s coat. Whatever she says about me, it\'s a lie.',
    lines: ['Seasoned two winters, this lot. Don\'t you burn it green.', 'Wedges and a maul. Slower than a saw, and it splits truer.'],
  },
  {
    key: 'ver_store_laity', name: 'Tom Laity', land: 'counties',
    describe: 'A warehouseman in his forties with a precise, slightly prim Cornish accent. Light, nasal tenor, rapid and fussy, rattles off numbers; trusts his ledger more than his own eyes. Officious, honest, easily flustered.',
    sample: 'Tom Laity. Every crate in here has a number, and every number\'s in my book. Wine to the Counties, slate to Gullmouth, and nobody touches the brandy. Not the dockhands, not the captain, not me. Especially not me. What\'s your number?',
    lines: ['Every crate in here has a number, and every number\'s in my book.', 'Nobody touches the brandy. Not even me. Especially not me.'],
  },
  {
    key: 'ver_store_tremayne', name: 'Jory Tremayne', land: 'counties',
    describe: 'A storeman of about thirty with a flat, mumbling Cornish accent. Dry, slightly hoarse tenor, slow and sardonic, permanently put-upon; sighs before he answers. Sounds idle, but misses nothing in his shed.',
    sample: 'Jory Tremayne. Seed on the left, tools on the right, rats everywhere. Gerens wants a count by sundown. Gerens always wants a count by sundown, and by sundown the rats have had another sack. I count them too. The rats. They\'re winning.',
    lines: ['Seed on the left, tools on the right, rats everywhere.', 'Gerens wants a count by sundown. Gerens always wants a count.'],
  },
  {
    key: 'ver_wood_coad', name: 'Hedley Coad', land: 'counties',
    describe: 'The master of a lumberyard, about sixty-five, with a rich, rounded Devon accent. Big, warm, commanding baritone, measured and orderly, used to being heard over saws. Proud of a well-run yard; no patience for dawdling.',
    sample: 'Hedley Coad. This is my yard. Oak for the keels, ash for the oars, elm for the king\'s new floor, in that order. Digory fells, we saw, the boats carry it down the channel. Nobody waits on anybody, and nothing sits in the rain.',
    lines: ['Oak for the keels, ash for the oars, elm for the king\'s floor.', 'Digory fells, we saw, the boats carry. Nobody waits on anybody.'],
  },
  {
    key: 'ver_wood_spargo', name: 'Jenna Spargo', land: 'counties',
    describe: 'A strong sawyer in her thirties with a loud Cornish accent. Brassy, raspy alto, half-shouting from years beside the saw pit, laughs easily and loudly. Earthy, cheerful, blunt as a mallet.',
    sample: 'Jenna Spargo, top of the pit. Sawdust in my hair, sawdust in my bread, sawdust in my dreams. That plank\'s true or it goes back on the fire, and Hedley checks every one. Shout if you want me. Everyone else does.',
    lines: ['Sawdust in my hair, sawdust in my bread. Sawdust in my dreams.', 'Plank\'s true, or it goes back on the fire.'],
  },
  {
    key: 'ver_boat_pender', name: 'Silas Pender', land: 'counties',
    describe: 'A broad boatman of about forty-five with a slow south Cornish accent. Low, smooth, easy bass, unhurried as a tide, speaks in short calm sentences. Patient and watchful; never raises his voice on the water.',
    sample: 'Silas Pender. That\'s our boat in the slip. Load her even or she lists all the way to the docks, and then the docks laugh at us. Tide\'s with us at four. We\'ll be down the channel by five, and back up with salt and nails by dark.',
    lines: ['Load her even, or she lists all the way to the docks.', 'Tide\'s with us at four. We\'ll be down the channel by five.'],
  },
  {
    key: 'ver_boat_retallick', name: 'Kit Retallick', land: 'counties',
    describe: 'A young boatwoman of about twenty-two with a quick Cornish accent. Light, bright, slightly husky voice, fast and cheeky, grinning through every sentence. Nimble and cocky, kind under the teasing.',
    sample: 'Kit Retallick. Mind the gap between the boat and the slip. Everyone falls in once, and Silas laughs every time. Timber down to the port, salt and nails back up. I could do it blindfold. Silas won\'t let me try.',
    lines: ['Mind the gap between the boat and the slip. Everyone falls in once.', 'Timber down to the port, salt and nails back up.'],
  },
  // ---------------------------------------------------------------- the king's household, Carn Hold, the barracks, the butts
  {
    key: 'ver_treloar', name: 'Jenifer Treloar', land: 'counties',
    describe: 'A housekeeper of about sixty-five with a clipped, careful Cornish accent. Firm, clear contralto, brisk and orderly, a voice that runs a house of forty; stern on the surface, motherly a layer down. Never wastes a word.',
    sample: 'Jenifer Treloar, housekeeper to the king. The castle\'s for show; this house is where the work is done. Grooms, cooks, the wright and his boys, the maids. Forty of us, give or take a cousin. The beds are up the ladders. Mind the third rung.',
    lines: ['Wipe your feet. This is the king\'s house, whoever sleeps in it.', 'Forty mouths under this roof, and every one of them hungry at six.'],
  },
  {
    key: 'ver_cook_hicks', name: 'Ebb Hicks', land: 'counties',
    describe: 'A heavy cook in his fifties with a broad, comfortable Cornish accent. Thick, wheezy, chuckling baritone, slow and sardonic; has stood over the same pot for thirty years and finds it funny. Warm, proud, mock-weary.',
    sample: 'Ebb Hicks. Stew. It\'s always stew. Ask me why. Go on. Because forty people eat at six, and a stew waits for the late ones. The king comes once a year and says it\'s the best meal he has all year. It\'s the same stew.',
    lines: ['Stew. It\'s always stew. Ask me why. Go on.', 'Sandor\'s pasties? Sandor learned from my mother.', 'Mind the pot. It\'s been on since Tuesday.'],
  },
  {
    key: 'ver_wright_pascoe', name: 'Abel Pascoe', land: 'counties',
    describe: 'A wright in his forties with a hearty, sing-song Cornish accent. Big, cheerful, booming voice pitched over a hammer, quick to laugh and quicker to mention family. Friendly, talkative, handy with everything.',
    sample: 'Abel Pascoe, the household\'s wright. Hinges for the castle, nails for the stables, and a crown for the king when he sits on the last one. Ruan on the docks is my cousin. Every Pascoe on the island is my cousin. You\'re not a Pascoe? Pity.',
    lines: ['Every Pascoe on this island is my cousin. You\'re not one? Pity.', 'Hinges for the castle, nails for the stables. What\'s yours?'],
  },
  {
    key: 'ver_maid_kitto', name: 'Rosen Kitto', land: 'counties',
    describe: 'A housemaid of about twenty-five with a soft, quick Cornish accent. Light, gentle, slightly breathless voice, hurried and apologetic, always halfway to the next bed. Shy, kind, run off her feet.',
    sample: 'Rosen. I do the beds. Twelve beds a morning, thirteen when the steward stays over, and she always stays over when it rains. Sorry, I can\'t stop. Mrs Treloar counts the sheets. She counts them twice.',
    lines: ['Twelve beds a morning. Thirteen when the steward stays over.', 'Sorry. Can\'t stop. Mrs Treloar counts the sheets.'],
  },
  {
    key: 'ver_smith_bolitho', name: 'Gwen Bolitho', land: 'counties',
    describe: 'A broad-shouldered smith in her forties with a low West Cornish accent. Smoky, dry, gravelly alto, slow and deadpan, a voice used to talking over a forge. Unimpressed by most things; loyal to her brother and rude about him.',
    sample: 'Gwen Bolitho. I keep the forge for Carn Hold. Horseshoes, spearheads, hinges. Same iron, different day. Arthur at the fish stalls is my brother. He gets the bad knives. He thinks they\'re the good ones. Let him.',
    lines: ['Horseshoes, spearheads, hinges. Same iron, different day.', 'Arthur at the fish stalls is my brother. He gets the bad knives.'],
  },
  {
    key: 'ver_sgt_rendle', name: 'Sergeant Rendle', land: 'counties',
    describe: 'A barracks sergeant of about sixty with a hard Devon accent. Harsh, barking, gravelly baritone, clipped and loud, every sentence an order. A drill-master\'s manner, with dry humour so deep it sounds like a threat.',
    sample: 'Sergeant Rendle, the King\'s Guard. This is the barracks: twelve bunks, eight guards, and one of me to make sure nobody sleeps in the wrong one. Boots clean, buckles bright, mouth shut. State your business.',
    lines: ['Boots clean, buckles bright, mouth shut.', 'If you\'re not on the roll, you\'re not in my barracks.', 'State your business. Briefly.'],
  },
  {
    key: 'ver_archer_trewin', name: 'Bersaba Trewin', land: 'counties',
    describe: 'A master archer of about fifty with a calm, low Cornish accent. Steady, cool, even alto, slow and exacting, every word timed like the breath before the loose. Patient, unsmiling, quietly funny.',
    sample: 'Mind the line. Nobody crosses it while there\'s a bow drawn, and there\'s always a bow drawn. Bersaba Trewin. I teach the King\'s Guard which end of an arrow goes forward. Draw to the cheek, not the chin. The cheek.',
    lines: ['Mind the line. Nobody crosses it while there\'s a bow drawn.', 'Draw to the cheek, not the chin. The cheek.'],
  },
  // ---------------------------------------------------------------- Gorran
  {
    key: 'gor_loveday', name: 'Loveday Rowse', land: 'counties',
    describe: 'The reeve of a walled village, a woman of about fifty-five with a firm North Devon accent. Brisk, dry, carrying mezzo, quick and sardonic; an organiser whose anger comes out on paper. Fair, and tired of fight nights.',
    sample: 'Loveday Rowse, reeve of Gorran. We were here before the Arena, and we\'ll be here after it, if the crowds leave us any of the village. Forty souls, one field, one smith and a wall. On fight nights I shut the gate at ten. Sharp.',
    lines: ['This is Gorran. The Arena\'s that way, and you can stay there.', 'Fight night again. I\'ll have the gate shut by ten.'],
  },
  {
    key: 'gor_kenver', name: 'Kenver Hosken', land: 'counties',
    describe: 'A huge village smith in his forties with a slow, deep Cornish accent. Rumbling, soft-spoken bass, patient and kind, says only what needs saying. A gentle giant who mends what the arena breaks.',
    sample: 'Kenver Hosken. Arena fighters break more swords than they win, and half my trade is mending what the Arena bent. That one on the bench is Drew Truscott\'s. Good lad. Fights like he\'s angry with himself. Leave it there; it\'s still warm.',
    lines: ['Arena fighters break more swords than they win.', 'Half my trade is mending what the Arena bent.', 'Leave that one on the bench. It\'s still warm.'],
  },
  {
    key: 'gor_ivo', name: 'Ivo Sowden', land: 'counties',
    describe: 'A gate watchman of sixty-eight with a soft east Cornish accent. Thin, dry, slightly cracked tenor, slow and wary, a man who sleeps little and sees everything from the top of a gate. Cautious, honest, a bit ashamed of being afraid.',
    sample: 'Ivo Sowden. I keep Gorran\'s gate. It shuts at ten, Arena or no Arena, and I sit up top till morning, because I don\'t sleep. You see things from up there. Carts with no lamps. I\'m sixty-eight. I see them, and I don\'t go looking.',
    lines: ['Gate shuts at ten. Arena or no Arena.', 'If you\'re carrying a blade, carry it sheathed in here.', 'I don\'t sleep much. Ask me about the road at night.'],
  },
  {
    key: 'gor_drew', name: 'Drew Truscott', land: 'counties',
    describe: 'A big young arena fighter of about twenty-two with a broad Cornish accent. Deep but boyish voice, thick and sulky, mumbling when ashamed and quick when stung. Proud, embarrassed, fond of his grandmother.',
    sample: 'Drew Truscott. I fight in the Arena. Not well, this month. A man from Ansbury put me down in the second round, and I\'ve a split lip to show for it. Gran puts the beef on my eye and doesn\'t say anything. That\'s worse than saying something.',
    lines: ['Leave me be.', 'Kenver\'s got my sword. Says it\'s the best-mended thing in Gorran.', 'Mind the lip. It\'s only just stopped bleeding.'],
  },
  // ---------------------------------------------------------------- the market round the fountain
  {
    key: 'sq_chenoweth', name: 'Senara Chenoweth', land: 'counties',
    describe: 'A greengrocer of about thirty-five with a round, sunny Cornish accent. Sweet, warm, carrying mezzo made for calling a market, quick and honest, smiling while she talks. Straightforward and proud of her produce.',
    sample: 'Senara Chenoweth. Everything on this stall came up the farm road this morning. If it didn\'t, I\'ll tell you, and I\'ll charge you less. Pears still cold from the cellar; leeks and onions, three for a penny. What\'ll you have?',
    lines: ['Pears from the farm, still cold from the cellar!', 'Leeks, onions, three for a penny. Strawberries if you\'re quick.'],
  },
  {
    key: 'sq_curnow', name: 'Bennet Curnow', land: 'counties',
    describe: 'A stout dairyman of about forty with a broad, jolly Cornish accent. Round, plummy, cheerful tenor, quick to chuckle, talks about his animals like relatives. Good-humoured, tone-deaf, generous.',
    sample: 'Bennet Curnow. Milk, eggs, cheese and honey, from three cows, forty hens and more bees than I\'d like. The milk\'s this morning\'s, the cheese is last spring\'s. Honey from the farm hives. The bees were cross about it. They\'re always cross.',
    lines: ['Milk this morning, cheese last spring!', 'Honey from the farm hives. The bees were cross about it.'],
  },
  {
    key: 'sq_angove', name: 'Ysella Angove', land: 'counties',
    describe: 'A dyer of about forty-five with a husky, defiant Cornish accent. Low, rich, slightly smoky alto, deliberate and proud, a woman with blue hands who will not apologise for them. Artistic, prickly, warm to anyone who notices colour.',
    sample: 'Ysella Angove. My hands are blue to the wrist, and I won\'t apologise for it. Blue from the woad, red from the madder. Dyes for your clothes, rugs for your floor, colours you won\'t find in the Counties. Woven in Verandah, walked on everywhere.',
    lines: ['Blue from the woad, red from the madder. My hands are both.', 'Rugs! Woven in Verandah, walked on everywhere.'],
  },
  {
    key: 'sq_uren', name: 'Gwithian Uren', land: 'counties',
    describe: 'A potter and chandler of about seventy with a soft, slow Cornish accent. Mild, papery, gentle tenor, unhurried and fond, a craftsman content with clay in the morning and wax in the afternoon. Mild humour, careful hands.',
    sample: 'Gwithian Uren. I throw the pots in the morning and dip the candles in the afternoon, and in the evening I sit here and sell them to you. Pots that don\'t leak, candles that don\'t smoke. Mostly. Mind the jars, now.',
    lines: ['Pots that don\'t leak, candles that don\'t smoke. Mostly.', 'Mind the jars. You break it, you\'ve bought it.'],
  },
  {
    key: 'sq_rescorla', name: 'Davy Rescorla', land: 'counties',
    describe: 'A young pie seller of about twenty-eight with a cheeky, rapid Cornish accent. Bright, punchy tenor built for crying wares across a square, quick-fire and grinning. Boastful about his apple pie, devoted to his parents.',
    sample: 'Davy Rescorla, pies! The mutton\'s my mother\'s, the eel\'s my father\'s, and the apple\'s mine, and it\'s the best of the three. Don\'t tell them. Cider to wash it down, mulled if the wind\'s cold, and the wind\'s always cold.',
    lines: ['Hot pies! Mutton, eel, leek, apple!', 'Cider to wash it down. Mulled, if the wind\'s cold.', 'The apple\'s mine. Best of the lot. Don\'t tell my mother.'],
  },
  // ---------------------------------------------------------------- the Harbour Band
  {
    key: 'ver_band_merryn', name: 'Merryn Tregunna', land: 'counties',
    describe: 'A fiddler of about thirty with a sharp, quick Cornish accent. Bright, crisp, slightly bossy soprano, fast and exacting, counting under her breath; a perfectionist bandleader who loves the music more than the band.',
    sample: 'Merryn Tregunna, fiddle. The Harbour Band plays at noon and of an evening, and in between we argue about the last set. Again from the top. No, the other top. Jory says I count five to a bar. Jory is wrong.',
    lines: ['Again from the top. No, the other top.', 'If you\'re going to dance, dance in time.', 'Noon and evening. Come back then, and bring your feet.'],
  },
  {
    key: 'ver_band_ned', name: 'Jory Hambly', land: 'counties',
    describe: 'A burly drummer of about thirty-five with a lazy, deep Cornish accent. Gravelly, rumbling, half-awake baritone, slow and deadpan, a man who played the tavern till two. Easygoing, dry, forever a little hungover.',
    sample: 'Jory Hambly, drum. Played the Mermaid till two last night, so don\'t ask me anything hard. Four beats a bar. Merryn counts five. I keep telling her, and she keeps telling me I\'m behind. One of us is wrong.',
    lines: ['Four beats a bar. Merryn counts five.', 'Played the Mermaid till two last night. Don\'t ask me anything hard.'],
  },
  {
    key: 'ver_band_eseld', name: 'Eseld Curnow', land: 'counties',
    describe: 'A hurdy-gurdy player of about forty with a musical, lilting Cornish accent. Warm, reedy, slightly nasal alto that drones a little like her instrument, wry and amused. Teases her brother, adores the band.',
    sample: 'Eseld Curnow, hurdy-gurdy. Bennet at the dairy is my brother. He can\'t hold a tune in a bucket, and he sings anyway, right through the milking. We play noon and evening, rain or shine. Well. Not in rain. The wheel swells.',
    lines: ['Bennet at the dairy is my brother. Can\'t hold a tune in a bucket.', 'Noon and evening, rain or shine. Well. Not in rain.'],
  },
  // ---------------------------------------------------------------- the chapel, the hospital, the guilds, the hall, the bank
  {
    key: 'ver_keverne', name: 'Brother Pasco Keverne', land: 'counties',
    describe: 'An old chapel brother of about seventy-five with a gentle Cornish accent. Soft, warm, slightly hoarse tenor, slow and kindly, a faint smile in every line; a sailors\' priest who has read too many names aloud. Wry and consoling.',
    sample: 'Brother Pasco Keverne. This is the sailors\' chapel, really, though the farmers come when it doesn\'t rain on a Sunday. Sit where you like. The pews are all the same distance from heaven. On the first of the month I read the names of the ones who didn\'t come home.',
    lines: ['Sit where you like. The pews are all the same distance from heaven.', 'Bells at dawn and dusk. Not my idea.'],
  },
  {
    key: 'ver_rodda', name: 'Doctor Eleanor Rodda', land: 'counties',
    describe: 'A hospital doctor of about fifty with an educated, low Cornish accent. Dry, deep, unhurried alto, deadpan and clinical, examining while she talks; never sounds alarmed. Brusque on the surface, careful underneath.',
    sample: 'Doctor Eleanor Rodda, the Vanguard Hospital. If you\'re bleeding, sit there. If you\'re not, you\'re in the way of someone who is. Quarrymen, fishermen and Arena fighters. Mostly Arena fighters. Show me. Hm. That\'ll need stitching.',
    lines: ['Sit. Show me. Hm. That\'ll need stitching.', 'If you\'re not bleeding, you\'re in the way of someone who is.'],
  },
  {
    key: 'ver_jewell', name: 'Bessie Jewell', land: 'counties',
    describe: 'A ward nurse of about thirty with a soft Devon accent. Quiet, hushed, gentle mezzo pitched never to wake anyone, slow and firm; kind but immovable. Says please and means it as an order.',
    sample: 'Bessie Jewell. Quiet on the ward, please. The doctor says rest, and rest means lying down, not sitting up asking for your boots. There\'s broth at six. If you need me, lift a hand. Don\'t shout. Nobody shouts on my ward.',
    lines: ['Quiet on the ward, please.', 'The doctor says rest. Rest means lying down.', 'Lift a hand if you need me. Don\'t shout.'],
  },
  {
    key: 'ver_tresidder', name: 'Hob Tresidder', land: 'counties',
    describe: 'A fighting trainer in his late thirties with a hard, punchy Cornish accent. Sharp, rhythmic, mid-range voice that snaps out commands like a drumbeat, fast and clipped. Blunt, unsentimental, proud when someone gets up.',
    sample: 'Hob Tresidder. New one? Stand there. No, there. Feet apart, weight forward. You\'re standing like you\'re waiting for a cart. Feet first; the sword follows the feet. Again. Slower. Now faster. Most don\'t get up the first time. Get up.',
    lines: ['Feet first. The sword follows the feet.', 'Again. Slower. Now faster.', 'You\'re standing like you\'re waiting for a cart.'],
  },
  {
    key: 'ver_bunt', name: 'Lowdy Bunt', land: 'counties',
    describe: 'A scholar of about forty with a soft, scattered Cornish accent. Breathy, fluttering, quick soprano, hushed as if in a library, darting between thoughts; brilliant, absent-minded, easily moved to tears.',
    sample: 'Shh. Sorry. Lowdy Bunt. I\'ve lost my page. A reading of the Kestle stones, in my hand, foxed at the corners. Every book in this room disagrees with the one next to it, and that page agreed with me. You haven\'t seen it? No. Nobody has.',
    lines: ['Shh. I\'ve lost my page.', 'Every book in this room disagrees with the one next to it.', 'Don\'t breathe on the shelves. They\'re older than you.'],
  },
  {
    key: 'ver_trembath', name: 'Peder Trembath', land: 'counties',
    describe: 'A young apprentice mage of about twenty with an eager Cornish accent. Light, quick, slightly cracking tenor, talks too fast when nervous, which is always; enthusiastic, guilty, delighted by his own mistakes.',
    sample: 'Peder Trembath, third year. Second fire. It\'s meant to be blue. It\'s green. Don\'t tell the Warden. I mean, she\'ll know, she always knows, but don\'t tell her. Three hundred years since anyone made a floor do that, and I did it before lunch.',
    lines: ['It\'s meant to be blue. It\'s green. Don\'t tell the Warden.', 'Third year. Second fire. Not my fault. Mostly not.'],
  },
  {
    key: 'ver_couch', name: 'Reuben Couch', land: 'counties',
    describe: 'A town-hall clerk of about fifty with a flat, nasal Cornish accent. Dry, monotonous, papery baritone, slow and utterly unhurried; has stamped ten thousand forms. Bored, pedantic, quietly sly.',
    sample: 'Reuben Couch, clerk. The City Hall keeps the town\'s rolls: who owns what, who rents what, who owes the king what. You\'ll be wanting a form. Forms in triplicate. The king likes three of everything. Sign there. And there. And there.',
    lines: ['Forms in triplicate. The king likes three of everything.', 'Next.', 'You\'ll be wanting a form. Everybody wants a form.'],
  },
  {
    key: 'ver_trevenna', name: 'Silvanus Trevenna', land: 'counties',
    describe: 'A banker of about fifty-five with a polished, measured Cornish accent. Smooth, rich, velvety baritone, slow and exact, every word counted like coin. Courteous, proud of his vault, faintly self-satisfied.',
    sample: 'Silvanus Trevenna, the Bank of Verandah. Your marks are safe here. The vault is under our feet, and the only key is round my neck. Two raids, one fire and a flood, and not a mark lost. Deposits on the left. Complaints to the king.',
    lines: ['Deposits on the left, complaints to the king.', 'Every mark in the vault is counted twice a day. By me.'],
  },
  // ---------------------------------------------------------------- Kestle, the Gorran bench, the Carn Hold road patrol
  {
    key: 'k_ralph', name: 'Ralph Clemo', land: 'counties',
    describe: 'A neat village butcher of about fifty with a soft, smooth Cornish accent. Mild, pleasant, slightly oily tenor, careful and ingratiating, quick to explain himself. Polite, with nerves under the politeness.',
    sample: 'Ralph Clemo, butcher. Mutton, hogget, a bit of ham if you ask nicely. All of it walked here on its own legs. I buy what the wolves leave of Thirza\'s flock, too. Somebody has to. I do her a kindness, buying it. Nobody else would.',
    lines: ['Mutton, hogget, a bit of ham if you ask nicely.', 'All of it walked here on its own legs. Clean as a whistle.'],
  },
  {
    key: 'vh_daniel', name: 'Daniel Angove', land: 'counties',
    describe: 'A young fisherman of about twenty with a rough, low Cornish accent. Heavy, guarded, sullen baritone, slow and curt, anger held down under every word. Raw-handed and grieving, but not unkind.',
    sample: 'Daniel Angove. I fish off the Long Sands. My father was in the boat with me all that night, and nobody believed a boy of nine. That\'s all I\'ve got to say about it. Gorran\'s that way. Everything else is the other way.',
    lines: ['What?', 'Long Sands were good this morning. That\'s all I\'ve got.', 'Gorran\'s that way. Everything else is the other way.'],
  },
  {
    key: 'carn_patrol_bray', name: 'Trooper Bray', land: 'counties',
    describe: 'A young road trooper of about twenty-eight with a cheerful Devon accent. Easy, open, bright baritone, quick and chatty, a little proud of his uniform. Friendly and keen; likes the walk more than he admits.',
    sample: 'Trooper Bray, Carn Hold patrol. Down to Gorran gate, back to the Carn path, and again. Nine miles a day, and not a bandit in any of them. The captain says that\'s because we walk it. I say it\'s the weather. Anything to report?',
    lines: ['Road\'s clear. Anything to report?', 'Nine miles a day, and not a bandit in any of them.', 'Gorran gate one way, the Carn path the other. Pick one.'],
  },
  {
    key: 'carn_patrol_kemp', name: 'Trooper Kemp', land: 'counties',
    describe: 'A veteran road trooper of about fifty with a dry, steady Wiltshire accent. Low, flat, measured voice, slow and laconic, a soldier who has walked the same road too long to be surprised. Patient, wry, watchful.',
    sample: 'Trooper Kemp. Keep left; carts keep right. Mind the ruts at the turning, they\'ll have a wheel off you. I\'ve walked this road twice a day for six years, and the only thing that ever happened on it happened at night.',
    lines: ['Keep left. Carts keep right.', 'Mind the ruts at the turning. They\'ll have a wheel off you.', 'Carn Hold patrol. Nothing to see, and we\'ve seen it.'],
  },
  // ---------------------------------------------------------------- Morrow: Saltpenny Key, the Greywaste, Tenwells, Branchley, Liftwick
  {
    key: 'sb_sam', name: 'Sam Bowden', land: 'morrow',
    describe: 'A thin, worn fisherman of about thirty-five from a Devon harbour town. Hoarse, quiet, exhausted tenor with a soft Devon burr, slow and polite, a man too tired to run. Decent, homesick, ashamed of small thefts.',
    sample: 'Sam Bowden, of the Margery, out of Gullmouth. The Hen took six of us off the Mewstones in February and sold us to the Long Meg for her oars. I take one bowl of chowder a night, and we share it. I wash the bowl after. Tell her it was very good.',
    lines: ['Pull, rest, pull. That\'s the whole of the day.', 'Gullmouth men, all six of us. The Margery\'s crew.'],
  },
  {
    key: 'sb_kit', name: 'Kit Rowe', land: 'morrow',
    describe: 'A young deckhand of about twenty with a quick Portsmouth accent. Light, eager, slightly reedy voice, fast and hopeful, with a nervous laugh at the end of sentences. Earnest and unlucky; holds a sword like a broom.',
    sample: 'Kit Rowe. First rung of the ladder. Every newcomer at the Cockpit fights me first; that\'s the rule. I\'ve not had first blood off anyone yet. One day. Jago says I\'ve got good feet. He says it like it\'s the only good thing.',
    lines: ['First blood. Never had it off anyone. One day.', 'Every newcomer fights me first. That\'s the rule.'],
  },
  {
    key: 'gw_jos', name: 'Jos Dacre', land: 'morrow',
    describe: 'A lean old shepherd of about sixty with a quiet Yorkshire Dales accent. Thin, dry, weathered tenor, very slow and sparing, long silences between short sentences. Stubborn, watchful, steady as a dry-stone wall.',
    sample: 'Jos Dacre. Three hundred sheep, and a ring of black round them, and a gap the width of a door. The dead come down at dusk and stand in it and look at me. They don\'t cross. Sheep don\'t mind the dark. I mind it for them.',
    lines: ['Sheep don\'t mind the dark. I mind it for them.', 'Not past me. Nothing goes past me.', 'Mind the black. Don\'t scuff it. It\'s doing a job.'],
  },
  {
    key: 'tw_dace', name: 'Dace', land: 'morrow',
    describe: 'A young desert reaver of about twenty-five with a hard Belfast accent. Dry, cracked, raw voice burned by sun and thirst, flat and sparing, low and tense. Guarded and ashamed, and defiant about it.',
    sample: 'Dace. I came in off the Flats. Four days in the glare, and I walked here because it was the only well I knew the way to. I salted it. Me. Out there the law is a mark a skin. In here they say whoever comes in drinks first. Nobody told me.',
    lines: ['Drinks first. That\'s the law here, they say.', 'Leave me be.', 'Out there, water costs a mark a skin.'],
  },
  {
    key: 'bw_nye', name: 'Nye Holt', land: 'morrow',
    describe: 'A sunburned former caravan guard of about forty with a soft Lancashire accent. Low, steady, careful baritone, plain and earnest, slow to speak; a widower holding everything together for two children. Honest to the bone.',
    sample: 'Nye Holt. Off the Glass Flats. The reavers took our wells, and my wife, and I walked the children west till the trees started. I took things out of your chest. I\'ve every one of them, oiled, and what I owe for the use of them on that slate.',
    lines: ['Morning. The children are asleep, so keep it low.', 'Straight wood, larch. You can trust it.', 'I pay what I owe. Every mark.'],
  },
  {
    key: 'lw_neus', name: 'Neus Soler', land: 'morrow',
    describe: 'A tiny woman of about ninety with a strong Catalan accent in English. Low, dry, cracked old voice with surprising iron in it, slow and deliberate, quietly sardonic. Stubborn as a hearthstone, warm once you sit down.',
    sample: 'Sit down. There\'s tea. I was born on this floor, and married off it, and buried my husband from that door. Three springs ago it went up into the sky with my good teapot in it. You don\'t get to tell me where I sit. I\'m old, not deaf.',
    lines: ['Kettle\'s on. It always is.', 'Mind the edge. It\'s further down than it looks.', 'Sit, if you\'re staying. Don\'t stand over me.'],
  },
  // ---------------------------------------------------------------- Morrow: Harbour Isle, the Outlaw Fortnight
  {
    key: 'ow_leah', name: 'Leah Dunstan', land: 'morrow',
    describe: 'A coachmaster of about fifty with a brisk Bristol accent. Crisp, clipped, harried mezzo, fast and organised, with sharp sarcasm over buried guilt. Efficient and tired; always looking at a timetable.',
    sample: 'Leah Dunstan. I was the Charter\'s coachmaster, and now I run the coaches on Harbour Isle, because I followed Garret and Calloway here and the pay was better than going home. Four coaches. Four. And the Crier thinks it\'s funny.',
    lines: ['Four coaches. Four. On an island this size.', 'The Crier thinks it\'s funny. My guards don\'t.', 'If you\'ve come about Garret and Calloway, so has everybody.'],
  },
  {
    key: 'ow_hob', name: 'Hob Calloway', land: 'morrow',
    describe: 'A big, sad-eyed highwayman of about forty with a slow Suffolk accent. Deep, soft, mournful bass, gentle and unhurried, a man who talks more easily to horses than to people. Loyal, wistful, quietly funny.',
    sample: 'Hob Calloway. You\'ll have seen the cartoons. I\'m the hound. That\'s about right. Ruby does the talking and I do the horses, and between us we\'ve stopped more coaches than I like to count. Easy, girl. She doesn\'t like strangers.',
    lines: ['Ruby does the talking. I do the horses.', 'Easy, girl. Easy. She doesn\'t like strangers.', 'Three hundred marks a head. I\'ve never been worth that before.'],
  },
  // ---------------------------------------------------------------- the Silent Waters: the Head, the Keep, the Vaults, the quay
  {
    key: 'sw_nicky', name: 'Nicky Skewes', land: 'counties',
    describe: 'A thin young wrecker of about twenty-two with a sullen Cornish accent. Light, reedy, flat voice with a bitter edge, muttering and then suddenly blurting; a lamp-man with a burnt hand and his mother\'s pride. Defiant, lonely.',
    sample: 'Nicky Skewes. You\'ll have heard of my mam. Go on, then. Ask. Everybody wants to know what the Gulls did with the Good Intent. The Gulls never touched the Good Intent. There\'s no money in a wreck now. There\'s money in boats.',
    lines: ['You\'ll have heard of my mam. Everybody has.', 'Go on, then. Ask. Everybody asks.', 'Mind my hand. The lamp got it, not you.'],
  },
  {
    key: 'sw_petroc', name: 'Petroc Hocking', land: 'counties',
    describe: 'A fisherman of about forty-five with a lilting Cornish accent like his sister\'s. Hoarse, cracked, parched tenor, weak but talkative, words tumbling out once he starts. Brave, chatty, half-starved.',
    sample: 'Petroc Hocking, the Little Grace. Is my sister alive? Is Tegen all right? Of course she\'s all right. She\'ll be furious. Listen. The night before they took us, a big ship went past in the dark with every lamp out. Close enough to touch.',
    lines: ['Water. Please. Just a mouthful.', 'Don\'t, if you value your head. She\'s right there.', 'Is Tegen all right? She\'ll be furious.'],
  },
  {
    key: 'sw_crew1', name: 'Jem Pascoe', land: 'counties',
    describe: 'A young fisherman of about thirty with a rough Cornish accent. Tight, strained voice forced through gritted teeth, short and clipped, a broken arm held to his chest. Wary, bitter, too tired to be angry.',
    sample: 'Jem Pascoe, off the Swallow. Mind your arm round her. She broke mine for asking for water, and she didn\'t even put the hammer down to do it. We\'ve been sat in this hall since spring. I\'ve stopped counting the days. Will hasn\'t started.',
    lines: ['Mind your arm. She broke mine.', 'Asked for water once. Once.', 'The Swallow\'s crew. What\'s left of us, chained to this wall.'],
  },
  {
    key: 'sw_crew2', name: 'Will Roskilly', land: 'counties',
    describe: 'An older fisherman of about fifty-five with a gentle, slow Devon accent. Soft, faraway, drifting baritone, dazed and puzzled, losing track of time mid-sentence. Mild, kindly, quietly broken.',
    sample: 'Will Roskilly, off the Sweet Promise. Is it spring yet? It was spring when they brought us in. There were primroses on the cliff path. I keep thinking I\'ll smell them. Jem says it\'s nearly summer. Jem says a lot of things.',
    lines: ['Is it spring yet? It was spring.', 'The Sweet Promise. That was my boat. Is she still on the slip?'],
  },
  {
    key: 'sw_garland', name: 'Ambrose Garland', land: 'counties',
    describe: 'A smooth merchant\'s factor of about fifty-five from a great trading city. Polished, educated southern English, silky light baritone, unhurried and amused, perfectly courteous; a man who believes his own reasons. Never flustered.',
    sample: 'Ambrose Garland. You\'ll have read my name in Lewis\'s book; he always did write too much down. This harbour was going to fail. Not today. In five years, or ten. I was going to save it. I was only going to frighten it first.',
    lines: ['Mind the trunk. It\'s older than you.', 'Stand back. These gentlemen are paid to be unpleasant.', 'I have a packet to catch. Do be quick.'],
  },
  {
    key: 'sw_lewis', name: 'Lewis Tregarthen', land: 'counties',
    describe: 'A stout underwriter of about sixty with a plummy, gentrified Cornish accent. Breathless, wobbly, self-pitying tenor, quick when nervous and then trailing off; a weak man finally ashamed of himself. Soft, anxious, sincere.',
    sample: 'Lewis Tregarthen. I came down to burn it. Twenty years I\'ve been meaning to come down here, and tonight I managed it, and I\'m a quarter of an hour late. That\'s my whole life. I knew about the boats. I swear I didn\'t know the chains.',
    lines: ['A quarter of an hour late. That\'s my whole life.', 'I knew about the boats. I swear I didn\'t know the chains.'],
  },
  // ---------------------------------------------------------------- companions
  {
    key: 'comp_ned', name: 'Ned Applegarth', land: 'counties',
    describe: 'An eager young clerk of about twenty with a bright Nottingham accent. Light, high, breathless tenor, very fast, tumbling over his own words, voice cracking with excitement. Adoring, earnest, comically sincere.',
    sample: 'It\'s you. It\'s really you! I\'ve been waiting in this market nine days. Eleven. I\'m Ned Applegarth, and I am, without any question at all, your biggest admirer. I keep a book. That one\'s you on a horse. It\'s not a good horse.',
    lines: ['It\'s you! It\'s really you! I knew you\'d come back.', 'You called for me? You called for me!', 'I\'ve sharpened my pencil. Ready when you are.'],
  },
  {
    key: 'comp_dave', name: 'David Kitto', land: 'counties',
    describe: 'A broad fisherman of about forty with a deep south Devon accent. Low, slow, weathered bass, very few words and long pauses, saying a third of what he thinks. Steady and gentle, grief kept well below the surface.',
    sample: 'Right. That\'s my boat, the blue one. She\'s called the Becky. I know. I can mend a net in the dark by feel; twenty years of it. Becky would\'ve liked you. She liked anyone who didn\'t talk for the sake of it.',
    lines: ['Right. Where to?', 'Tide\'s turned anyway. What do you need?', 'Better than I was. Moving helps. My mother always said so.'],
  },
  {
    key: 'comp_fdave', name: 'Fisherman Dave', land: 'counties',
    describe: 'A shabby fisherman in his mid-thirties with a loose, rolling North Devon burr. Warm, husky, slightly slurred baritone, meandering and odd, drifting between cheer and sorrow mid-sentence. Kind, eccentric, a little unhinged.',
    sample: 'Well, hello there. You\'re either lost, selling something, or looking for fish. Please don\'t say fish. Normally I\'d be happy to help with fish. Very reliable creatures. But I\'ve had a few today, and I don\'t think I\'d be much use near water.',
    lines: ['Well, hello there. Please don\'t say fish.', 'Sometimes the floor moves. Give me a minute.', 'Oh, it\'s you. Good. I had a whole conversation prepared.'],
  },
  // ---------------------------------------------------------------- the Wake Fair, Hollin Ford
  {
    key: 'fair_dilly', name: 'Dilly Marsh', land: 'counties',
    describe: 'A young fairground stallholder of about twenty with a bright Gloucestershire accent. Clear, high, ringing voice made for calling a crowd, quick, teasing and full of mischief. Playful, competitive, laughs at her own patter.',
    sample: 'Rings! Five rings, two marks; ring a pumpkin and the candles are yours. The back row\'s worth three, if you\'ve the arm for it. Nobody\'s rung the back row all day. Two did last year, and one was my brother, so that doesn\'t count.',
    lines: ['Rings! Ring a pumpkin!', 'Back row\'s worth three! Nobody\'s rung it all day.', 'Could be you. Probably isn\'t. Could be.'],
  },
  {
    key: 'fair_wat', name: 'Barnaby Coombe', land: 'counties',
    describe: 'An old fairground showman of about seventy-five with a rich Somerset burr. Big, booming, fruity bass, slow and theatrical, a barker\'s rolling patter after forty years of carving turnips. Jovial, old-fashioned, grumbles about pumpkins.',
    sample: 'Knock a lantern off! Six balls, six lanterns, two marks. The turnips are mine and the pumpkins are Barty\'s, and he wants his back in one piece, so aim for mine. Turnips are the Wake. Always have been. Pumpkins came off a Morrow ship.',
    lines: ['Knock a lantern off! Six balls, two marks!', 'Mind Barty\'s pumpkins. He counts them.', 'Aim for the turnips. They\'re cheaper.'],
  },
  {
    key: 'fair_nance', name: 'Prue Fettle', land: 'counties',
    describe: 'A plump apple-bobbing stallholder of about forty-five with a warm Wiltshire accent. Round, cosy, laughing mezzo, motherly and a bit cheeky, calling everyone love. Kind, bawdy under her breath, quick with a towel.',
    sample: 'Apples in the tub, hands behind your back, love. You\'ve as long as it takes me to say the Wake rhyme twice. Soul, soul, an apple or two. There\'s a second verse. It\'s rude. I don\'t do it in front of the Reeve.',
    lines: ['Duck for an apple! Two marks a go.', 'Hands behind your back, love.', 'There\'s a towel. There\'s always a towel.'],
  },
  {
    key: 'fair_gil', name: 'Barty Rudd', land: 'counties',
    describe: 'A quiet pumpkin carver of about thirty-five with a soft Shropshire accent. Low, mellow, dreamy voice, slow and slightly odd, saying strange things very calmly. Gentle, absorbed in his knife, sure every pumpkin has a face inside.',
    sample: 'Bring me a pumpkin and I\'ll cut you a face in it. No charge. It\'s the Wake. Every one\'s got a face in it already; I just take away what isn\'t the face. Barnaby says they\'re not proper. Barnaby\'s thumbs say otherwise.',
    lines: ['Bring me a pumpkin.', 'Every one\'s got a face in it already.', 'Mind the knife. It\'s sharper than it looks.'],
  },
  // ---------------------------------------------------------------- the trades out in the country
  {
    key: 'biz_hester', name: 'Damaris Corlett', land: 'counties',
    describe: 'A vintner of about fifty-five with a refined Kentish accent. Smooth, warm, assured contralto, unhurried and gracious with a dry edge, proud of three generations of vines. Hospitable, shrewd, quietly competitive.',
    sample: 'You\'ve found Corlett\'s. My grandmother planted the first rows on a slope everyone said faced the wrong way. It faces the right way now. The red\'s from the low rows, the white from the high ones, where the wind makes them work. Ansbury drinks half of it.',
    lines: ['You\'ve found Corlett\'s. Red from the low rows, white from the high.', 'My grandmother planted this slope. Everyone said she was wrong.'],
  },
  {
    key: 'biz_simeon', name: 'Simeon Gale', land: 'counties',
    describe: 'An old winemaker of about seventy with a dry Dorset burr. Thin, creaky, wry tenor, slow and contrary, enjoys sounding unwelcoming as a joke. Solitary, sharp-humoured, fond of his cold little slope.',
    sample: 'Fallow Hill. Small, steep, and mine. The sea wind keeps the mildew off and the visitors away. You\'re not a mildew, I hope. White only. The slope\'s too cold for red, and I\'m too old to argue with it. The brandy\'s what\'s left, made respectable.',
    lines: ['Fallow Hill. Small, steep, and mine.', 'The sea wind keeps the mildew off and the visitors away.'],
  },
  {
    key: 'biz_ned', name: 'Matthias Garrow', land: 'counties',
    describe: 'A big brewer of about forty-five with a hearty Black Country accent. Broad, beery, booming baritone, loud and genial, laughing from the belly. A generous host, fierce about his hops and his late father.',
    sample: 'Garrow\'s. If you\'ve come for water, the well\'s round the back. If you\'ve come for anything better, sit down. The bitter\'s for drinking. The porter\'s for sitting with. My father\'s buried under the hop garden, so mind your language.',
    lines: ['Come for water? Well\'s round the back.', 'Come for anything better? Sit down.', 'The bitter\'s for drinking. The porter\'s for sitting with.'],
  },
  {
    key: 'biz_ruth', name: 'Keziah Mardle', land: 'counties',
    describe: 'A cheesemaker of about thirty-five with a friendly Cheshire accent. Clear, brisk, cheerful mezzo, practical and wry, a dairywoman with cows at her elbow. Down-to-earth, quick, amused by rich buyers.',
    sample: 'Mardle Dairy. Mind the cows; they think everyone\'s carrying turnips. The hard one\'s the old recipe: pressed, turned, left alone for a year. The blue was an accident in a damp summer. Ansbury pays twice as much for the accident. I\'ve stopped arguing.',
    lines: ['Mind the cows. They think everyone\'s carrying turnips.', 'Hard cheese or blue? The blue was an accident. A good one.'],
  },
  {
    key: 'biz_tobias', name: 'Jethro Wren', land: 'counties',
    describe: 'A glassblower of about fifty with a quick Sussex accent. Bright, sharp, wiry tenor, fast and wry, always half-watching the furnace; a craftsman who talks with his hands. Proud, chatty, protective of the fire.',
    sample: 'Wren\'s. Don\'t touch the cone. It\'s hotter than it looks, and it looks very hot. Sand from the Raddle washes, lime from the Harrowgate kilns, and a furnace that never goes out. My father let it out once, for a wedding. Took him a month to bring it back.',
    lines: ['Don\'t touch the cone. It\'s hotter than it looks.', 'Lamps, if you want a light that stays put in a draught.'],
  },
  {
    key: 'biz_agnes', name: 'Philippa Pruett', land: 'counties',
    describe: 'An old beekeeper of about eighty with a soft Oxfordshire accent. Gentle, humming, slightly quavering voice, slow and serene, talking to people the way she talks to bees. Calm, wise, gently opinionated.',
    sample: 'Walk slow. They don\'t mind you if you don\'t mind them. Forty hives. I tell them when someone dies, when someone\'s born, and when the Charter puts the tax up. They take the tax worst. The mead\'s three years old before it leaves here.',
    lines: ['Walk slow. They don\'t mind you if you don\'t mind them.', 'Mead, honey, and advice nobody asks for.'],
  },
  {
    key: 'biz_silas', name: 'Enoch Brock', land: 'counties',
    describe: 'A smokehouse keeper of about sixty with a broad Norfolk accent. Deep, smoky, rasping baritone, slow and dry, a voice cured like his kippers. Laconic, sly, quietly competitive with his neighbours.',
    sample: 'Brock\'s. You\'ll smell of it till Tuesday. Kippers, eels, whatever came in off the Gullmouth boats this morning. Herring split and salted and hung in oak smoke two days. The fire\'s been lit since my grandfather\'s time, and it doesn\'t make a fuss about it.',
    lines: ['Brock\'s. You\'ll smell of it till Tuesday.', 'Kippers, eels, whatever came in off the boats this morning.'],
  },
  {
    key: 'biz_abel', name: 'Abel Dunmore', land: 'counties',
    describe: 'A tanner of about forty with a blunt Leicestershire accent. Flat, plain, mid-range voice, steady and unbothered, matter-of-fact about the stink. An honest dealer with dry humour and no airs at all.',
    sample: 'Dunmore\'s. Breathe through your mouth. You\'ll get used to it, or you won\'t, and either way I\'ll pay you fair for a hide. Oak bark from the Hagworm, lime, and a year in the pits. Coats, gloves and boots. Better money for a hide than any town stall.',
    lines: ['Breathe through your mouth. You\'ll get used to it.', 'Got a hide? I\'ll pay you fair for it. Fairer than any town stall.'],
  },
  {
    key: 'biz_morag', name: 'Morag Keir', land: 'counties',
    describe: 'A distiller of about fifty with a soft Highland Scots accent. Low, smoky, lilting alto, unhurried and dry, quiet pride in every word. Wry and self-possessed, scornful of tax men, warm by the still.',
    sample: 'Keir\'s. Up here the water comes off the peat the colour of tea, and the wind comes off the snow. Both go in the whisky. Barley malted over peat we cut ourselves, run twice through the copper, eight years in the cask. The angels take their share.',
    lines: ['Water off the peat, wind off the snow. Both go in the whisky.', 'The angels take their share. They drink better than the Charter.'],
  },
  // ---------------------------------------------------------------- Hollin Ford's garden and show
  {
    key: 'seed_bertram', name: 'Bertram Sowerby', land: 'counties',
    describe: 'An old seedsman of about seventy with a broad West Riding Yorkshire accent. Gruff, grainy baritone, blunt and brisk, a gardener who shouts his wares and grumbles at idlers. Crusty, knowledgeable, secretly kind.',
    sample: 'Bertram Sowerby. Seed, sets, saplings and muck, the best in the Wend. You want to grow something, or you want to stand there? Rake it before you sow it, water it after, and keep your feet off my beans. The town sends its orders through me.',
    lines: ['Seed! Good seed! Sets and saplings!', 'Mind my beans.', 'You want to grow something, or you want to stand there?'],
  },
  {
    key: 'show_hester', name: 'Hester Wragg', land: 'counties',
    describe: 'A show secretary of about sixty with a fussy Lincolnshire accent. Bright, slightly shrill, rapid voice, officious and flustered at once, ticking lists while she talks. Proud of the rules, and bends every one of them.',
    sample: 'Hester Wragg, secretary of the Hollin Ford Show, which is every season and has been since before the bridge. Six classes, a card in every one. One entry a class a day. No shop-bought, and I can tell. Entries by noon. Or after noon. Entries whenever.',
    lines: ['Entries by noon! Or after noon. Entries whenever.', 'No shop-bought, and I can tell.', 'Six classes, a card in every one.'],
  },
];
