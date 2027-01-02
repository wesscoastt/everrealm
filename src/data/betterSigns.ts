// Everything painted on a board in Much Better (docs/MUCH_BETTER.md), and everything that comes out of the Pipe. Only words and colours.

export interface Board { bg: string; fg: string; lines: [text: string, px: number, style?: 'italic'][]; art?: 'pie' | 'cup' | 'kick' | 'face' | 'chair' | 'star' | 'well' | 'sack' | 'house' | 'coin' }

/** Over the doors: three hundred dots by ninety to the block of four. */
export const FASCIAS: Board[] = [
  { bg: '#c8322a', fg: '#ffe08a', lines: [['GRABBIT & GO', 62], ['You’re already late', 24, 'italic']], art: 'pie' },
  { bg: '#1f5a48', fg: '#f4ead0', lines: [['KETTLE’S', 66], ['Somebody else’s name on every cup', 23, 'italic']], art: 'cup' },
  { bg: '#1f5a48', fg: '#f4ead0', lines: [['KETTLE’S', 66], ['The other one', 24, 'italic']], art: 'cup' },
  { bg: '#1f5a48', fg: '#f4ead0', lines: [['KETTLE’S', 66], ['The one you meant', 24, 'italic']], art: 'cup' },
  { bg: '#1e4f9a', fg: '#ffd23a', lines: [['FLATT & SONS', 68], ['It’s nearly furniture', 26, 'italic']], art: 'chair' },
  { bg: '#1c1c20', fg: '#ff7a3a', lines: [['TOIL', 76], ['Pay to carry', 25, 'italic']], art: 'sack' },
  { bg: '#8a8478', fg: '#f8f4e8', lines: [['HALL OF LISTENING', 50], ['Please take a number', 24, 'italic']] },
  { bg: '#6a1a34', fg: '#ffd98a', lines: [['THE PREMIERE', 64], ['Tonight: the same as last night', 23, 'italic']], art: 'star' },
  { bg: '#2c3038', fg: '#ffd23a', lines: [['CART PARK', 66], ['FULL. Ask the boy', 26]] },
  { bg: '#e8e0d0', fg: '#3a4a3a', lines: [['GRANDER & GRANDER', 48], ['Compact. Characterful. No door', 23, 'italic']], art: 'house' },
  { bg: '#2f4a7a', fg: '#f4ead0', lines: [['THE BANK IN THE WALL', 44], ['Speak clearly into the wall', 24, 'italic']], art: 'coin' },
  { bg: '#4a2a6a', fg: '#ffb84a', lines: [['THE PIPE', 70], ['All the talk, down a tube', 24, 'italic']] },
  { bg: '#d8d4ca', fg: '#26262a', lines: [['HEAD OFFICE', 62], ['By appointment. No appointments', 23, 'italic']] },
  { bg: '#26486a', fg: '#ffffff', lines: [['ARRIVALS', 68], ['Keep to the ropes', 25, 'italic']] },
  { bg: '#7a5a34', fg: '#f4e6c8', lines: [['GRIST’S MILL', 60], ['Hands wanted. Will pay', 26]] },
  { bg: '#26486a', fg: '#ffd23a', lines: [['DUTY FREE', 64], ['It’s somebody’s duty. Not ours', 23, 'italic']] },
  { bg: '#1f2f4a', fg: '#e8d08a', lines: [['OLD MONEY', 70], ['est. last Tuesday', 26, 'italic']] },
  { bg: '#1f2f4a', fg: '#e8d08a', lines: [['OH. GOODBYE', 64], ['Mind the ordinary people', 25, 'italic']] },
  { bg: '#1f2f4a', fg: '#e8d08a', lines: [['THE CLUBHOUSE', 60], ['Members. And you, if you must', 25, 'italic']] },
  { bg: '#3a2416', fg: '#e8d08a', lines: [['THE NINETEENTH', 58], ['It’s a five-hole course', 26, 'italic']], art: 'cup' },
  { bg: '#7a4a1e', fg: '#ffe0a0', lines: [['STEAM BUGGIES', 62], ['By the hour. Or by the bang', 25, 'italic']] },
  { bg: '#6a1a34', fg: '#ffd98a', lines: [['THE CASTLE', 70], ['Open ten till four', 26, 'italic']], art: 'star' },
  { bg: '#1f2f4a', fg: '#e8d08a', lines: [['THE GIFT SHOP', 62], ['You were always going to', 25, 'italic']], art: 'sack' },
];

/** The hoardings: six blocks by three. */
export const HOARDINGS: Board[] = [
  { bg: '#e8d8a8', fg: '#5a1a1a', lines: [['KICKED BY A HORSE?', 50], ['It was somebody’s fault.', 30, 'italic'], ['PREWITT & PREWITT & PREWITT', 25]], art: 'kick' },
  { bg: '#c8322a', fg: '#ffe08a', lines: [['PIE. IN YOUR HAND.', 52], ['Grabbit & Go. Next left.', 32], ['You’ve missed it.', 27, 'italic']], art: 'pie' },
  { bg: '#9ac0a0', fg: '#1f3a2a', lines: [['LIVE IN MEADOW VIEW', 48], ['There was a meadow.', 32, 'italic'], ['From 900 marks', 28]], art: 'house' },
  { bg: '#1f5a48', fg: '#f4ead0', lines: [['TIRED?', 74], ['So is everybody.', 36], ['KETTLE’S', 32]], art: 'cup' },
  { bg: '#e8a0a8', fg: '#4a1a3a', lines: [['TARQUIN BRIGHT', 50], ['drinks water.', 40, 'italic'], ['You could have water.', 26]], art: 'face' },
  { bg: '#f0ece0', fg: '#26262a', lines: [['THIS SPACE', 58], ['is forty marks a week.', 32], ['You’re reading it, aren’t you?', 26, 'italic']] },
  { bg: '#2f4a7a', fg: '#f4ead0', lines: [['OWE MONEY?', 62], ['Owe it all to us.', 36], ['THE BANK IN THE WALL', 26]], art: 'coin' },
  { bg: '#2a1a34', fg: '#ffd98a', lines: [['PEONY GRACE', 58], ['is in something.', 36, 'italic'], ['SOON', 40]], art: 'star' },
  { bg: '#3a86b8', fg: '#ffffff', lines: [['WELL+', 76], ['Water without the shouting.', 31], ['3 marks a month', 26]], art: 'well' },
  { bg: '#1c1c20', fg: '#ff7a3a', lines: [['LOSE A STONE', 60], ['Carry it to the other end.', 32], ['TOIL', 34]], art: 'sack' },
  { bg: '#f4f0e4', fg: '#26486a', lines: [['MUCH BETTER', 66], ['formerly Worse', 32, 'italic'], ['Please drive faster', 30]] },
  { bg: '#1e4f9a', fg: '#ffd23a', lines: [['NEARLY A SHELF', 56], ['All the parts. Almost.', 34, 'italic'], ['FLATT & SONS', 30]], art: 'chair' },
  { bg: '#1f2f4a', fg: '#e8d08a', lines: [['HAVE YOU GOT', 50], ['a million marks?', 40, 'italic'], ['GRANDER & GRANDER', 28]], art: 'house' },
];

/** What comes out of the horns on the street corners: who's talking ('' for an advert), and what they say. */
export const PIPE: [who: string, lines: string[]][] = [
  ['Hal and Bett, The Pipe', ['Good morning, Much Better! It’s ten past. We don’t know what of.', 'I think it’s ten past all of it, Hal.']],
  ['Hal and Bett, The Pipe', ['Coming up: is soup a drink? Shout up the tube.', 'We’ve had a man on about soup since six. He’s very upset.']],
  ['Hal and Bett, The Pipe', ['Traffic now. There’s some.', 'Back to you, Hal.', 'Thank you, Bett.']],
  ['Hal and Bett, The Pipe', ['Red End, day nineteen. They’ve got a mayor.', 'We’ve got a mayor?', 'No, Bett. They have.']],
  ['Hal and Bett, The Pipe', ['And now a song about a horse.', 'Is it the same song?', 'It’s a different horse.']],
  ['Hal and Bett, The Pipe', ['Caller, you’re down the Pipe.', 'Hello? I’m trying to get the bakery.', 'What’s your view on soup?']],
  ['Hal and Bett, The Pipe', ['Our weather man says it’s raining on him.', 'Where is he?', 'He’s in the bath, Bett.']],
  ['', ['Have you been kicked by a horse? Was it your horse? It doesn’t matter. Prewitt & Prewitt & Prewitt.']],
  ['', ['Grabbit & Go. Why chew?']],
  ['', ['Is your house too big? Come to Grander & Grander. We’ll soon put a stop to that.']],
  ['', ['Toil. You could carry a sack anywhere. But would anybody see you?']],
  ['', ['Flatt & Sons, for a table you’ll never lean on.']],
  ['', ['Kettle’s. There’s one behind you.']],
  ['', ['The Hall of Listening. Your shout is important to us. Please shout again tomorrow.']],
  ['', ['The Bank in the Wall. He’s in there all day. He’s heard worse.']],
  ['', ['Well+. You won’t hear this if you’ve got Well+.']],
  ['', ['Tarquin Bright gets up at four. Why aren’t you up at four? Tarquin Bright.']],
];
