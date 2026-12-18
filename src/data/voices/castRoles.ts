import type { VoiceCast } from '../soundBank';

// Voices for the unnamed role NPCs who share a display name but are different people (data/soundBank.ts,
// `npm run sounds`). The first of each name is voiced elsewhere: 'Verandah Guard' aw_trezise and 'Verandah Marine'
// aw_marine1 and 'Sailor' aw_sailor (cast4.ts); 'Crane porter' gq_porter1, 'Net mender' gq_nets1 and
// 'Quarry guard' qg_guard1 (cast8.ts). Everyone here is matched on their own id first, so each gets their own voice.
//
// Skipped (children): none. Merged (the same person placed twice): none; every one stands a different post or
// is a different sex. The Verandah garrison is raised from all over England, Wales and Scotland; only the
// island-born (Tamsin, Elowen's sister) and the Gullmouth quay folk are Cornish.
export const CAST_ROLES: VoiceCast[] = [
  // ---------------------------------------------------------------- Awschitz Fort
  {
    key: 'aw_bolitho', name: 'Verandah Guard', land: 'counties',
    describe: 'A garrison soldier of about forty from the West Riding of Yorkshire. Flat, dry, unhurried baritone, every word rationed; deadpan and unimpressed by anything the sea sends him. Has stood this wall long enough to stop expecting trouble.',
    sample: 'Gulls. Just gulls. Every morning somebody runs up here shouting about sails, and every morning it\'s gulls. I\'ve stood this wall four winters. Wreckers come at night, if they come. Keep moving, friend. The south wall\'s not for standing about on.',
    lines: ['Gulls. Just gulls.', 'Keep moving, friend. This wall\'s not for standing about on.', 'Four winters on this wall. It\'s still gulls.'],
  },
  {
    key: 'aw_gate', name: 'Verandah Guard', land: 'counties',
    describe: 'A gate sentry of about thirty-five from Aberdeen. Slow, formal, low voice with a broad north-east Scots lilt, every question put as if read off a list; polite, patient and immovable. Lets nobody past on a smile.',
    sample: 'State your business at the fort. The captain\'s in the yard, if it\'s her you want, and she\'ll want your name before she wants anything else. Supplies come round by the quay, not through here. That\'s the rule, and I\'m the one who keeps it.',
    lines: ['State your business at the fort.', 'The captain\'s in the yard. She\'ll want your name first.', 'Supplies go round by the quay, not through this gate.'],
  },
  {
    key: 'aw_archer', name: 'Verandah Guard', land: 'counties',
    describe: 'A young archer of about twenty-five from the South Wales valleys. Warm, lilting, musical tenor, teasing and talkative; a good shot who knows it and laughs at himself anyway. Counts his arrows under his breath without noticing.',
    sample: 'Low and left. Again. Low and left, every time, and it\'s not the bow, before you say it. The captain shoots better than all of us, mind. Don\'t tell her I said so. She\'d have me on the butts till dark, fetching everyone else\'s arrows.',
    lines: ['Low and left. Again. It\'s not the bow, before you ask.', 'The captain shoots better than all of us. Don\'t tell her I said.'],
  },
  {
    key: 'aw_spar1', name: 'Verandah Guard', land: 'counties',
    describe: 'A fair-haired soldier of about twenty-eight from Tyneside. Sharp, bright, carrying Geordie voice, short of breath between strokes; a drill instructor at heart, blunt and quick, critical but never cruel. Talks in corrections.',
    sample: 'Guard up! Up! You dropped your shoulder again, and that\'s how a man ends up with a blade in his ear. Feet under you. Watch my hips, not my sword. Right. Again, and this time I want to see you mean it.',
    lines: ['Guard up! You dropped your shoulder again.', 'Watch my hips, not my sword. Again.', 'Feet under you. That\'s better. Now mean it.'],
  },
  {
    key: 'aw_spar2', name: 'Verandah Guard', land: 'counties',
    describe: 'A young soldier of about twenty-two from the river end of Deptford, London. Quick, eager, slightly hoarse voice, out of breath and grinning; competitive and cheeky, always sure the last hit counted. Talks fast and laughs faster.',
    sample: 'Again. Slower. No, slower, I want to see it coming. There! That one counts! That one counts, I had you clean under the arm. He says it doesn\'t. He always says it doesn\'t. Tell him. You saw it. Everybody saw it.',
    lines: ['Again. Slower. I want to see it coming.', 'That one counts! You saw it. That one counts!', 'He says it doesn\'t count. He always says that.'],
  },
  {
    key: 'aw_fire', name: 'Verandah Guard', land: 'counties',
    describe: 'A grey-haired soldier in his mid-fifties from Lancashire. Warm, gravelly, slow voice, comfortable and tired, a man by the fire with his boots off; kindly and grumbling, fond of tea and of complaining about the rota. Long years in the garrison.',
    sample: 'Six hours on, six off. My feet don\'t know which is which any more, and neither do I. Sit down if you like. There\'s room on the bench. Pass the kettle, would you? No, the big one. Thirty years I\'ve done this, and it\'s the tea that keeps me in.',
    lines: ['Six hours on, six off. My feet don\'t know which is which.', 'Pass the kettle, would you? No, the big one.', 'Sit down if you like. Mind the bench, it wobbles.'],
  },
  {
    key: 'aw_marine2', name: 'Verandah Marine', land: 'counties',
    describe: 'A marine of about thirty-five from Suffolk. Slow, dry, deadpan drawl, a little sleepy and self-mocking; content with the easiest post in the fort and in no hurry to leave it. Corrects his own reports without the least embarrassment.',
    sample: 'Sail to the north-west. No. A gull. Gulls look like sails if you want them to, and up here you want them to. Best view on the coast, and they pay me for it. I\'ve told the lieutenant it\'s hard work. He hasn\'t been up to check.',
    lines: ['Sail to the north-west. No. A gull.', 'Best view on the coast, and they pay me for it. Don\'t tell anyone.'],
  },
  // ---------------------------------------------------------------- Verandah: the King's hall and the town
  {
    key: 'ver_kingsguard_a', name: 'Verandah Guard', land: 'counties',
    describe: 'A royal guardsman of about forty with a crisp, educated southern English accent. Low, cold, quiet baritone that never needs to rise; formal and watchful, unfriendly by duty rather than nature. Speaks to your hands, not your face.',
    sample: 'Keep your hands where I can see them. You may come as far as the edge of the carpet, and no further, unless the steward says otherwise. The King hears petitions in the morning. If you have one, she has the list. If you have a blade, I have you.',
    lines: ['Keep your hands where I can see them.', 'The edge of the carpet, and no further. The steward has the list.'],
  },
  {
    key: 'ver_kingsguard_b', name: 'Verandah Guard', land: 'counties',
    describe: 'A royal guardswoman in her early thirties from Edinburgh. Clear, cool, precise alto, controlled and economical; courteous without warmth, never repeats herself. Stands at the foot of the King\'s steps as if she were built there.',
    sample: 'The King is not to be crowded. Stand where you are and say what you came to say, and say it to the steward, not to him. I\'ll not ask twice. Nobody comes closer than this step. Not lords, not merchants, and not you.',
    lines: ['The King is not to be crowded. Stand where you are.', 'Speak to the steward, not to him. I\'ll not ask twice.'],
  },
  {
    key: 'ver_guard_docks', name: 'Verandah Guard', land: 'counties',
    describe: 'A dock guard of about forty-five from Liverpool. Nasal, quick, wry voice, streetwise and friendly enough, the sort who gives directions and a warning in the same breath. Has seen every trick a harbour can play, and most of them twice.',
    sample: 'Customs is the hut on the quay, the one with the flag that\'s seen better days. Watch your purse round here. Not everyone on the docks works there, and the ones who do aren\'t all honest. If something goes missing, come and find me. I might even find it.',
    lines: ['Customs is the hut on the quay. The one with the tired flag.', 'Watch your purse. Not everyone on the docks works there.'],
  },
  {
    key: 'ver_guard_beat_a', name: 'Verandah Guard', land: 'counties',
    describe: 'A town guardswoman of about thirty-five from Somerset. Warm, rounded, unhurried voice with a West Country burr, pitched for the street; friendly to the honest and firm with everyone else. Walks her beat as if she owns the road.',
    sample: 'Evening. All quiet, and I\'d like to keep it that way, so mind how you go. The tavern lets out at the bell and the high street fills up with heroes. If anyone gives you trouble, I\'ll be along. I\'m always along. That\'s the job.',
    lines: ['Evening. All quiet. Keep it that way.', 'Mind how you go. The tavern lets out at the bell.', 'Any trouble, I\'ll be along. I\'m always along.'],
  },
  {
    key: 'ver_guard_beat_b', name: 'Verandah Guard', land: 'counties',
    describe: 'A town guardsman of about thirty from the Black Country. Flat, droning, nasal voice, few words and fewer smiles; bored stiff by his beat and polite only out of habit. Would rather point than explain.',
    sample: 'Move along. Market\'s that way. No, that way. Down the hill, past the bakery, can\'t miss it. Everyone asks. Up and down this street all day, and everyone asks me where the market is. It\'s where it was yesterday.',
    lines: ['Move along. Market\'s that way.', 'Down the hill, past the bakery. It\'s where it was yesterday.'],
  },
  // ---------------------------------------------------------------- Carn Hold, the outpost on the peak
  {
    key: 'ver_guard_nancarrow', name: 'Verandah Guard', land: 'counties',
    describe: 'A soldier of about thirty-five from the Derbyshire Peak. Nasal, grumbling, good-humoured voice, slow and put-upon, a hill man who still complains about hills; honest, steady, mostly hungry. Talks about food and weather, in that order.',
    sample: 'Long climb for a bowl of stew. Every day I come up that path, and every day the stew\'s worse. The wind never stops up here. Never. You think it\'s dropped, and then it hasn\'t. I grew up on hills. I thought I\'d left them behind.',
    lines: ['Long climb for a bowl of stew.', 'The wind never stops up here. Never. Don\'t wait for it to.', 'Stew again. It was stew yesterday, and it\'ll be stew tomorrow.'],
  },
  {
    key: 'ver_guard_tamsin', name: 'Verandah Guard', land: 'counties',
    describe: 'A young guardswoman of about twenty-five, island-born, with a broad Cornish accent. Bright, quick, teasing voice with a laugh always in it; a local girl in the King\'s colours, sharp-tongued about her family and fiercely fond of them.',
    sample: 'Elowen at the lumberyard? My sister. Don\'t believe a word she says about me. Especially the bit about the goat. I joined the guard to get away from her, and now I can see her yard from the wall. Every morning. Waving at me.',
    lines: ['Elowen at the lumberyard? My sister. Don\'t believe her.', 'Whatever she told you about the goat, it isn\'t true.'],
  },
  {
    key: 'ver_lookout_crago', name: 'Verandah Guard', land: 'counties',
    describe: 'A lookout of about fifty from the Scottish Highlands. Soft, slow, quiet voice with a gentle Highland lilt and long pauses while he watches; calm, patient and a little uncanny. Never quite looks at you while he talks.',
    sample: 'Smoke on the north shore. Charcoal burners. Probably. I\'ll know by the colour of it in an hour. You can see the whole island from here, and the whole island can see you, so mind what you do on it. I see most things. I write down the rest.',
    lines: ['Smoke on the north shore. Charcoal burners. Probably.', 'You can see the whole island from here. And it can see you.'],
  },
  // ---------------------------------------------------------------- the barracks, the watch tower, the butts
  {
    key: 'ver_guard_clemo', name: 'Verandah Guard', land: 'counties',
    describe: 'A guardsman in his late twenties from Leicestershire. Husky, mumbling, half-asleep East Midlands voice, slow to start and dry once going; a night-watch man woken too early. Gentle humour and no patience before noon.',
    sample: 'Night watch. Don\'t ask me anything before noon. What time is it? Then don\'t ask me anything. The sergeant counts the buttons on your coat. Every one. I lost one in March and he still brings it up. He\'s awake, if you want him. He\'s always awake.',
    lines: ['Night watch. Don\'t ask me anything before noon.', 'The sergeant counts the buttons on your coat. Every one.'],
  },
  {
    key: 'ver_sentry_keast', name: 'Verandah Guard', land: 'counties',
    describe: 'A sentry of about thirty from North Wales. Precise, sing-song voice with a Welsh speaker\'s careful English, keen and talkative; mad about ships and names every sail he sees. Proud of his eyes and prouder of his post.',
    sample: 'Sail to the north. Counties colours, a merchantman, low in the water, so she\'s full. You can see Mizuholm from up here on a clear day. Today\'s not clear. Tomorrow, maybe. Come back tomorrow and I\'ll show you where to look.',
    lines: ['Sail to the north. Counties colours, and low in the water.', 'You can see Mizuholm from up here on a clear day.'],
  },
  {
    key: 'ver_sentry_hosking', name: 'Verandah Guard', land: 'counties',
    describe: 'A night sentry, a woman of about forty-five from Shropshire. Low, soft, husky voice, quiet as the watch she keeps, unhurried and thoughtful; content in her own company and a little wistful. Speaks gently, as if the town were asleep below.',
    sample: 'Quiet night. I like a quiet night. The lights in the harbour go out one by one, the tavern last of all, and then it\'s just me and the lamp and the sea. People think it\'s lonely up here. It isn\'t. It\'s the only time the town is still.',
    lines: ['Quiet night. I like a quiet night.', 'The harbour lights go out one by one. Then it\'s just me.'],
  },
  {
    key: 'ver_archer_penna', name: 'Verandah Guard', land: 'counties',
    describe: 'A young guardsman of about twenty-two from Manchester. High, quick, excitable tenor, cocky and bouncing, half his sentences shouted at nobody; keen, boastful and easily crushed. Desperate for someone to have seen his good shot.',
    sample: 'Gold! Did you see that? Nobody saw that. Nobody ever sees it. I put three in the gold last week and the Master was looking at the sky. Watch this one. Watch. No, don\'t watch. You\'re making me nervous. Right. Watch.',
    lines: ['Gold! Did you see that? Nobody saw that.', 'Watch this one. No, don\'t watch. Right. Watch.', 'Three in the gold last week. Nobody was looking.'],
  },
  {
    key: 'ver_archer_jose', name: 'Verandah Guard', land: 'counties',
    describe: 'A guardswoman of about thirty from the Sussex coast, a fisherman\'s daughter. Calm, low, dry voice, measured and sure; reads the wind the way other people read a page. Quietly the best shot on the line, and never says so.',
    sample: 'Wind\'s off the sea. Aim a hand left. It comes round the castle wall and curls, so whatever the flag says, it\'s lying by the time your arrow gets there. My father taught me that with nets. Same wind. Different fish.',
    lines: ['Wind\'s off the sea. Aim a hand left.', 'Don\'t trust the flag. The castle wall bends the wind round.'],
  },
  // ---------------------------------------------------------------- Gullmouth quay
  {
    key: 'gq_porter2', name: 'Crane porter', land: 'counties',
    describe: 'A crane porter of about thirty-five, Gullmouth born, with a Cornish accent. Steady, clear, careful baritone, the voice of the man who calls the lift; level-headed, honest to the bone and quietly stubborn. Shouts only when a load swings.',
    sample: 'Lower away. Gently. Gently! That\'s wine in there, not turnips. Every bale and barrel off this crane gets a chalk mark on the post. I keep the tally straight. Somebody on this quay has to, and it isn\'t going to be the merchants.',
    lines: ['Lower away. Gently. Gently!', 'That\'s wine in there, not turnips. Mind the swing.', 'Every load gets a chalk mark on the post. Every one.'],
  },
  {
    key: 'gq_nets2', name: 'Net mender', land: 'counties',
    describe: 'A net mender of about thirty, Gullmouth born, with a quick Cornish accent. Sharp, brisk, practical voice, fast hands and a faster tongue; impatient with clumsy help and fond of the boats she scolds. Talks while she works and never looks up.',
    sample: 'Hand me that twine. No, the tarred one. The Patience tore this on the Jawbones again. Third time since spring. I tell her skipper every time, go round, and every time he goes through. Hold that edge. Tight. Tighter. There.',
    lines: ['Hand me that twine. No, the tarred one.', 'The Patience tore this on the Jawbones again. Third time.'],
  },
  {
    key: 'gq_sailor1', name: 'Sailor', land: 'counties',
    describe: 'A sailor of about forty-five, Gullmouth born, with a broad Cornish accent. Husky, slow, weathered voice with a storyteller\'s rhythm, glad to be home; warm and a bit of a boaster. His stories improve every time he tells them.',
    sample: 'Three weeks out, and the first thing I smell coming in is fish. Home. Don\'t ask the mate about the storm. Just don\'t. Ask me instead. Waves as high as the church tower, and me on the wheel the whole night, holding her into it.',
    lines: ['Three weeks out and the first thing I smell is fish. Home.', 'Don\'t ask the mate about the storm. Ask me. I was there.'],
  },
  {
    key: 'gq_sailor2', name: 'Sailor', land: 'counties',
    describe: 'A young sailor of about twenty-five from the Cardiff docks. Bright, quick, laughing voice, teasing and sociable; keeps his shipmate\'s stories honest by puncturing them. Already thinking about the tavern.',
    sample: 'He tells it like he was at the wheel. He was in his hammock. Green as a cabbage and asking for his mother. First round\'s on whoever lost the dice, and that\'s him as well. Come on, then. Before he remembers it different.',
    lines: ['He tells it like he was at the wheel. He was in his hammock.', 'First round\'s on whoever lost the dice. That\'s him.'],
  },
  // ---------------------------------------------------------------- the Verandah quarry
  {
    key: 'qg_guard2', name: 'Quarry guard', land: 'counties',
    describe: 'A Charter watchman of about fifty from Kent. Low, cold, quiet voice that never needs to shout; flat, slow and watchful, a guard who has seen every trick a prisoner tries. Unkind more by habit than by malice.',
    sample: 'Eyes on the stone. Not on the rim, not on me. On the stone. You. Yes, you. Pick up the pace. I\'ve watched men slow down a swing at a time for twenty years, and I know what it looks like before you do. Swing.',
    lines: ['Eyes on the stone. Not on me. On the stone.', 'You. Yes, you. Pick up the pace. I see every slow swing.'],
  },
];
