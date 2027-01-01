import type { DNode, DOption, GameApi } from '../game/api';
import type { CompanionId } from './companions';

// What your companion starts themselves (the owner's companion brief, 10: companion-initiated conversations). After a
// while on the road together they say they'd like a word, at a quiet moment, and wait with a mark over their head until
// you talk to them; you can put it off and they'll try again. Each is short and about something small of theirs, with one
// thing for you to say, which they remember: some come back to it weeks later. Nothing here is a quest, nobody's asking
// for anything, and none of it's told twice. game/Companions.ts picks the moment; data/content/companions.ts puts these
// into their conversations.

/** Where you are when they might speak. */
export interface TalkMoment { town: string | null; region: string; night: boolean; rain: boolean }
type Say = string | ((g: GameApi) => string);
/** What you can say: the words, the node it goes to, what it does for rapport, and the word they remember it by. */
type Pick = [string, string, number, string];
type Node = [Say, (string | Pick[])?, 'narrator'?];
export interface CompanionTalk {
  id: string;
  who: CompanionId;
  /** Rapport they need before they'd bring it up. */
  at: number;
  /** What they say to get your attention. */
  hail: string;
  when?: (g: GameApi, m: TalkMoment) => boolean;
  /** 'a' is first; whatever's picked ends with the node it goes to. */
  nodes: Record<string, Node>;
}

/** What you said in an earlier one. */
const said = (g: GameApi, id: string): string => String(g.flag('ct:' + id) ?? '');
const day = (_: GameApi, m: TalkMoment) => !m.night;
const inTown = (_: GameApi, m: TalkMoment) => !!m.town;
const onRoad = (_: GameApi, m: TalkMoment) => !m.town;
const after = (id: string, ...words: string[]) => (g: GameApi) => (words.length ? words.includes(said(g, id)) : !!said(g, id));

export const COMPANION_TALKS: CompanionTalk[] = [
  // ------------------------------------------------------------------ Wenna
  {
    id: 'w_chair', who: 'wenna', at: 0, hail: 'Have you got a minute? It\'s about my chair.',
    nodes: {
      a: ['The chair in the Waystation yard. I bought that. Four marks, so nobody could tell me to get out of it.', 'b'],
      b: ['I\'ve had word. They\'ve let somebody else sit in it.', [
        ['Do you want it back?', 'back', 2, 'back'],
        ['You bought it so you\'d have somewhere to stay.', 'stay', 4, 'stay'],
        ['We could go and steal it.', 'steal', 3, 'steal'],
      ]],
      back: ['I thought I did. I got as far as writing to them, and then I couldn\'t think where I\'d put it. Let them sit.'],
      stay: ['I bought it because my feet hurt. I was in that yard for months, though, and I never once took it indoors when it rained.'],
      steal: ['You can\'t steal your own chair. We\'d be repossessing it. I\'ve done a lot of that. You need a cart and a straight face.'],
    },
  },
  {
    id: 'w_stone', who: 'wenna', at: 5, hail: 'Hold up. I know this stretch.', when: (g, m) => m.region === 'crownroad' && !m.town,
    nodes: {
      a: ['There\'s a milestone along here with the wrong number on it. It said eleven. It should have said twelve. I reported it every spring for six years.', 'b'],
      b: ['They sent a man at last. He didn\'t change the number. He moved the stone.', [
        ['Did that put it right?', 'right', 2, 'right'],
        ['Why did you keep on reporting it?', 'why', 4, 'why'],
        ['Did you tell them what he\'d done?', 'tell', 3, 'tell'],
      ]],
      right: ['That one, yes. Every stone after it\'s out by half a mile. Nobody\'s noticed but me, and now you. I\'m sorry. You\'ll see it every time.'],
      why: ['People plan a day\'s walk on that number. Somebody old gets as far as eleven and thinks, one more. And it\'s two.'],
      tell: ['I wrote it up. It came back with a note on it. "Stone now correct." I kept the note. It\'s the only thing of the Riders\' I did keep.'],
    },
  },
  {
    id: 'w_house', who: 'wenna', at: 20, hail: 'You\'re wide awake as well, then.', when: (_, m) => m.night,
    nodes: {
      a: ['I\'ve a thing I do when I can\'t sleep. I build a house. In my head, a room at a time. I\'ve been at it nine years.', 'b'],
      b: ['It\'s got a very good kitchen. Last night I noticed it hasn\'t got a front door.', [
        ['So put one in.', 'door', 2, 'door'],
        ['Who lives there?', 'who', 4, 'who'],
        ['Leave it off. Nobody can make you go out.', 'off', 3, 'off'],
      ]],
      door: ['Where, though? Every wall I pick, I start thinking about what might come up the path.'],
      who: ['Me. A horse. There\'s a second chair by the stove. I\'ve been stepping round it for nine years as if I\'d no idea how it got there.'],
      off: ['Or come in and throw me out. Ha. You\'d make a terrible builder. I\'m keeping that, though.'],
    },
  },
  {
    id: 'w_biscuit', who: 'wenna', at: 30, hail: 'Can I tell you about a horse?', when: (g) => Number(g.flag('comp:wenna:part') ?? 0) >= 2,
    nodes: {
      a: ['They kept mine, when they let me go. Biscuit. Seventeen hands, and he hates everybody.', 'b'],
      b: ['He was the Charter\'s, so he had to stay. I was the Charter\'s as well, and I had to leave. I still can\'t make that add up.', [
        ['Go and see him.', 'see', 3, 'see'],
        ['We could buy him.', 'buy', 4, 'buy'],
        ['Is it him you miss, or the job?', 'miss', 3, 'miss'],
      ]],
      see: ['I did. I stood at the rail. He came over, had a good look at me, and bit the man next to me. I had to walk off. I was that proud of him.'],
      buy: ['They don\'t sell them till they\'re past work. He\'s eleven. So in about nine years there\'ll be a queue, and I\'ll be at the front of it. I\'ll be all of it.'],
      miss: ['Him. The job was mostly rain, and signing for things.'],
    },
  },
  {
    id: 'w_house2', who: 'wenna', at: 50, hail: 'I\'ve put the door in.', when: (g, m) => m.night && !!said(g, 'w_house'),
    nodes: {
      a: [(g) => (said(g, 'w_house') === 'who' ? 'The house, I mean. South side, out of the wind. And I sat somebody in that second chair, to see how it looked.'
        : said(g, 'w_house') === 'off' ? 'The house, I mean. I know you said leave it off. It was letting the rain in. South side, out of the wind.'
          : 'The house, I mean. You said put one in, so I did. South side, out of the wind. Nothing\'s come up the path yet.'), [
        ['Who was it in the other chair?', 'who', 4, 'who'],
        ['What colour is the door?', 'colour', 3, 'colour'],
        ['Will I ever see it?', 'see', 4, 'see'],
      ]],
      who: [(g) => (g.flag('comp:wenna:partner') ? 'You know very well who. You had your boots on the table. We\'re going to have to talk about that.' : 'You. Don\'t look like that. You were only there to hold the other end of a shelf.')],
      colour: ['Blue. Riders\' blue. I didn\'t mean it to be. I must have had some left over.'],
      see: ['When it\'s built. I\'ve four hundred marks put by and no land, so bring a coat.'],
    },
  },
  // ------------------------------------------------------------------ Ottilie
  {
    id: 'o_foot', who: 'ottilie', at: 0, hail: 'Could I borrow your foot?', when: day,
    nodes: {
      a: ['I\'ve left my rule at the Kirk, and there\'s a ditch here I\'d like to measure. You\'ve got two feet. I only need one.', 'b'],
      b: ['She kneels in the road and runs a piece of string along your boot.', 'c', 'narrator'],
      c: ['Ten inches and three quarters. I\'ll have to put that at the top of the page. "All distances given in," and then your name.', [
        ['Is that allowed?', 'allowed', 3, 'allowed'],
        ['Was that the left one or the right one?', 'left', 3, 'left'],
        ['Just put me down as twelve.', 'twelve', 1, 'twelve'],
      ]],
      allowed: ['It\'s how they did the whole north coast. Some king had small feet, and Kelderby\'s been a mile further off than it should be ever since.'],
      left: ['The left. Why? Is the right one different? Take it off. No, take it off, this matters.'],
      twelve: ['That\'s how it starts. Every bad map in Ansbury started with somebody wanting to be a bit bigger.'],
    },
  },
  {
    id: 'o_pond', who: 'ottilie', at: 15, hail: 'I\'ve made a mistake, and I\'d like to tell somebody.', when: onRoad,
    nodes: {
      a: ['On a map. One of mine, with my name on. I\'ve put a pond in the wrong field, out past Kelderby.', 'b'],
      b: ['Nobody\'s complained. I only know because I walked by, and there was a cow standing where the water should be.', [
        ['Have them print it again.', 'print', 2, 'print'],
        ['Go back and dig a pond.', 'dig', 4, 'dig'],
        ['It\'s one pond, Ottilie.', 'one', 1, 'one'],
      ]],
      print: ['Two hundred copies. They\'d take it out of my wages till I was sixty. I still might. It\'s a whole pond.'],
      dig: ['I priced it. Isn\'t that awful? Nine marks. The farmer said he\'d always rather fancied ducks.'],
      one: ['It\'s three in the morning. You\'re lost, you\'re thirsty, and you\'ve got my map. Say that again.'],
    },
  },
  {
    id: 'o_mother', who: 'ottilie', at: 25, hail: 'Would you read something for me? I\'ve gone cross-eyed at it.', when: (g) => Number(g.flag('comp:ottilie:part') ?? 0) >= 2,
    nodes: {
      a: ['It\'s a letter to my mother. I\'ve told her about the Rime Bowl. I\'ve told her I said Gran\'s name out loud.', 'b'],
      b: ['It\'s four pages, and the first three are about the weather.', [
        ['Start with page four.', 'four', 3, 'four'],
        ['Leave the weather in.', 'weather', 4, 'weather'],
        ['Go and tell her yourself.', 'go', 2, 'go'],
      ]],
      four: ['Then she\'ll know at once that something\'s up. But she reads the end first anyway. She always has. Page four it is.'],
      weather: ['She likes the weather. She\'ll read it twice before she turns over, and by then she\'ll be ready. All right. It stays.'],
      go: ['It\'s two days\' walk. I\'ve been saying it\'s too far since I was twenty, and I\'ve just been to the top of the realm to look at some ice.'],
    },
  },
  {
    id: 'o_foot2', who: 'ottilie', at: 30, hail: 'The survey office has written to me. It\'s about your foot.', when: after('o_foot'),
    nodes: {
      a: ['I sent them the page I did in your feet. It was a joke. I\'ve been told my jokes aren\'t always clear.', 'b'],
      b: ['They\'ve adopted it. You\'re in the county book. There\'s a form, and they\'d like to know if you expect to grow.', [
        ['Tell them no.', 'no', 3, 'no'],
        ['Tell them I might.', 'might', 3, 'might'],
        ['Do I get paid?', 'paid', 3, 'paid'],
      ]],
      no: ['Done. You\'re fixed by law, then. If you lose a toe you\'ve to write to Ansbury.'],
      might: ['They\'ll want you measured every year, then, in front of a clerk. Wear clean socks.'],
      paid: ['A penny a mile, on paper. What they\'ll send you is a certificate. I\'ve four. They keep a sandwich lovely and flat.'],
    },
  },
  {
    id: 'o_mother2', who: 'ottilie', at: 40, hail: 'My mother\'s written back.', when: after('o_mother'),
    nodes: {
      a: [(g) => (said(g, 'o_mother') === 'four' ? 'She read the end first. She says so. "I got as far as your Gran and went and sat in the garden." Then there\'s a whole page about the garden.'
        : said(g, 'o_mother') === 'weather' ? 'She answers the weather first. Two pages. She doesn\'t agree with me about the wind. Then she gets to Gran.'
          : 'I said I\'d come in the spring and tell her the rest. She says she\'ll air the bed. She hasn\'t aired that bed since I left.'), 'b'],
      b: ['And at the bottom it says, "I was four. She smelled of stone dust. I thought you would want that written down."', [
        ['Are you all right?', 'ok', 4, 'ok'],
        ['What will you say to her?', 'say', 5, 'say'],
      ]],
      ok: ['I don\'t know. I\'ve been reading the same page since breakfast, and I\'m quick at reading.'],
      say: ['I\'ll ask what else she remembers. I\'ve been measuring that hill for eleven years, and I never thought to ask the one person who was there.'],
    },
  },
  // ------------------------------------------------------------------ Tam
  {
    id: 't_coin', who: 'tam', at: 0, hail: 'Hold this a minute. Tell me what you think.',
    nodes: {
      a: ['He drops a mark into your hand. It\'s a good-looking coin. It weighs about as much as a button.', 'b', 'narrator'],
      b: ['Lead, with a wash on it. I\'ve had it since I was fourteen. I\'ve spent it eleven times, and I\'ve always won it back. I don\'t steal it back. I\'ve got standards.', [
        ['So spend it again.', 'spend', 2, 'spend'],
        ['Throw it in the sea.', 'sea', 2, 'sea'],
        ['Can I have it?', 'have', 4, 'have'],
      ]],
      spend: ['I tried. On a pie, yesterday. And the woman says, keep your money, love, you look hungry. I\'ve never felt so cheap in my life.'],
      sea: ['I\'ve thrown it off Gullmouth quay twice. The second time a lad dived in after it. He was so pleased with himself I had to buy him a bun.'],
      have: ['It\'s yours. No, don\'t give it back, that one\'s a real one. Yours is in your left pocket. It\'s been there since breakfast.'],
    },
  },
  {
    id: 't_odds', who: 'tam', at: 15, hail: 'I\'ve got a confession. It\'s about money, so sit down.', when: (g) => g.questsDone() >= 10,
    nodes: {
      a: ['I\'ve been running a book on you. Every time somebody asks you for a favour, I give odds on whether you\'ll say yes.', 'b'],
      b: ['I had you at three to one to walk past that last one. I\'m eleven marks down.', [
        ['Who\'s taking the bets?', 'who', 3, 'who'],
        ['What are the odds I tell you to stop?', 'stop', 2, 'stop'],
        ['Bet on me next time.', 'on', 4, 'on'],
      ]],
      who: ['Me. I\'m on both sides of it. It\'s a terrible arrangement. Whichever of us wins, I have to hear about it all night.'],
      stop: ['Evens. Well, now you\'ve said it, they\'re not.'],
      on: ['There\'s no money in a sure thing. I might, though. I could do with the rest.'],
    },
  },
  {
    id: 't_letter', who: 'tam', at: 30, hail: 'Read this to me, would you? I\'ve not got my glasses.', when: (g) => Number(g.flag('comp:tam:part') ?? 0) >= 3,
    nodes: {
      a: ['It\'s off the old boy on the quay. The one who wouldn\'t let go of my hand. I\'d know his mark anywhere.', 'b'],
      b: ['Tam has never worn glasses. The letter says: "Dear Tam. You gave me nine marks. It was seven. I have put two in a tin for you. Come and get it. Bring cards."', 'c', 'narrator'],
      c: ['Two marks. He\'s got two marks of mine in a tin.', [
        ['We should go and get it.', 'go', 3, 'go'],
        ['You don\'t wear glasses, Tam.', 'glasses', 2, 'glasses'],
        ['I could teach you to read.', 'teach', 5, 'teach'],
      ]],
      go: ['We should. I\'ll have lost it back to him by supper. He\'ll be so happy.'],
      glasses: ['No. Well. I can do numbers, and I can do names if I know who they are. You\'d be amazed how far that gets a man.'],
      teach: ['At my age? What would I read? All right. Start with that one. I know how it ends.'],
    },
  },
  {
    id: 't_coin2', who: 'tam', at: 35, hail: 'You remember that bad mark of mine?', when: after('t_coin'),
    nodes: {
      a: [(g) => (said(g, 't_coin') === 'have' ? 'You\'ve still got it. I checked. You were asleep. I wasn\'t stealing it, I was visiting.' : 'I got rid of it. There was a lad doing the cups on the Ansbury road. Dreadful hands. I told him what it was, and I gave it him anyway.'), 'b'],
      b: [(g) => (said(g, 't_coin') === 'have' ? 'I always wondered who\'d end up with it. I had my money on a magistrate.' : 'I said, spend that on somebody kind, and see how you feel. If you feel all right, you\'ve a career ahead of you.'), [
        ['Do you want it back?', 'back', 2, 'back'],
        ['You\'ve gone soft, Tam.', 'soft', 3, 'soft'],
      ]],
      back: [(g) => (said(g, 't_coin') === 'have' ? 'No. It looks better on you. Nobody would ever think to bite it.' : 'I do, a bit. I keep reaching for it. It\'s like losing a tooth, only I chose the tooth.')],
      soft: ['I know. I had a pie this morning and I paid for it. I went back in and told her I\'d paid for it. She said, well done.'],
    },
  },
  {
    id: 't_sign', who: 'tam', at: 40, hail: 'Ask me what that sign says. Go on. Ask me.', when: (g, m) => !!m.town && said(g, 't_letter') === 'teach',
    nodes: {
      a: ['"No hawkers." It says no hawkers! I\'ve stood under that sign in four different towns. Hawking!', [
        ['Well done, Tam.', 'well', 5, 'well'],
        ['What does it say underneath?', 'under', 4, 'under'],
      ]],
      well: ['Say it again. Say it as if you\'re my mother, and there\'s company.'],
      under: ['"By order." Whose order? They don\'t say! You go to all that trouble to learn, and it turns out people just leave things out.'],
    },
  },
  // ------------------------------------------------------------------ Ned
  {
    id: 'n_page', who: 'ned', at: 0, hail: 'Sorry. Sorry. It\'s about page nineteen.',
    nodes: {
      a: ['I\'ve written that you killed it with one blow. It was four. I counted them. I was behind a wall at the time.', [
        ['Put four.', 'four', 4, 'four'],
        ['One sounds good to me.', 'one', 2, 'one'],
        ['Put down that you were there, Ned.', 'ned', 5, 'ned'],
      ]],
      four: ['Four! It\'s better. It\'s so much better. You were tired. Your arm went funny after the second one.'],
      one: ['That\'s what I thought. Then I read it back, and it sounded like somebody else. Somebody I wouldn\'t have walked all this way for.'],
      ned: ['Me? In it? Where would I go? I was behind the wall. I\'d be a bit of hat.'],
    },
  },
  {
    id: 'n_brave', who: 'ned', at: 15, hail: 'Can I ask you something that isn\'t for the book?',
    nodes: {
      a: ['Were you scared? In that last fight. I was. I\'m always scared. I thought it would have stopped by now.', [
        ['Yes. Every time.', 'every', 5, 'every'],
        ['It gets quieter.', 'quiet', 3, 'quiet'],
        ['You came anyway.', 'came', 4, 'came'],
      ]],
      every: ['Every time? Even the wolves? I won\'t write that down. I want to write it down so badly. I won\'t.'],
      quiet: ['Does it? Mine sings. It\'s the same bit of the same song, over and over. I\'d quite like the next verse.'],
      came: ['I did, didn\'t I? I was under a cart for some of it. But the cart was right there. It was in the thick of it, that cart.'],
    },
  },
  {
    id: 'n_stool', who: 'ned', at: 30, hail: 'I\'ve had a letter from the counting-house.',
    nodes: {
      a: ['Mr Pettle says I can have my stool back if I start on Monday. He\'s kept it for me. It\'s a good stool. It\'s the one by the window.', [
        ['What do you want to do?', 'want', 3, 'want'],
        ['You should think about it, Ned.', 'think', 1, 'think'],
        ['I\'d miss you.', 'miss', 6, 'miss'],
      ]],
      want: ['I want to say no, and I want him to be sad about it, and I want him to keep the stool. Is that bad?'],
      think: ['Oh. Is this about the cart? I can be better about the cart. No. I\'ve thought about it now, and it\'s still no.'],
      miss: ['You\'d. Sorry. Could you say that again, a bit slower? My pencil\'s gone through the page.'],
    },
  },
  {
    id: 'n_page2', who: 'ned', at: 40, hail: 'I read somebody page nineteen!', when: after('n_page'),
    nodes: {
      a: [(g) => (said(g, 'n_page') === 'ned' ? 'The one with me in it. "Also present: N. Applegarth, hat." I read it to my mother.'
        : said(g, 'n_page') === 'one' ? 'I changed it to four. I hope that\'s all right. I read it to a man at an inn, and he stopped eating.'
          : 'The four blows one. I read it to a man at an inn, and he stopped eating.'), [
        ['What did they say?', 'say', 3, 'say'],
        ['Read it to me.', 'read', 4, 'read'],
      ]],
      say: [(g) => (said(g, 'n_page') === 'ned' ? 'She asked what I was doing behind a wall. Then she asked if it was a good thick one.' : 'He said, "Four? I\'d have been dead at two." And he shook my hand. Mine! I told him I was only the hat.')],
      read: ['"It was four blows. Between the third and the fourth, the hero said a word that I have had to leave out."'],
    },
  },
  // ------------------------------------------------------------------ David Kitto
  {
    id: 'd_boat', who: 'dave', at: 0, hail: 'My brother\'s been in touch.',
    nodes: {
      a: ['He wants me back on the boat. Says he can\'t manage the nets. He can. He managed them for a year when I wouldn\'t get up.', [
        ['So why\'s he asking?', 'why', 3, 'why'],
        ['Do you want to go?', 'go', 3, 'go'],
      ]],
      why: ['He wants to see if I\'m eating. He\'s never said a plain thing in his life. Nor have I. It makes for a quiet boat.'],
      go: ['Sundays, maybe. I\'d like to do Sundays.'],
    },
  },
  // ------------------------------------------------------------------ Fisherman Dave
  {
    id: 'f_sandwich', who: 'fdave', at: 0, hail: 'I\'ve offered you a sandwich a good few times now.', when: (g) => g.stage('fdQuest') === 'done',
    nodes: {
      a: ['You\'ve never said either way. I\'m not upset. I\'d just like to know where I stand with it.', [
        ['Yes. Give me the sandwich.', 'yes', 4, 'yes'],
        ['No, thank you, Dave.', 'no', 3, 'no'],
        ['How old is it?', 'old', 2, 'old'],
      ]],
      yes: ['It\'s fish. It\'s also the best sandwich you\'ve had this year.', 'yes2', 'narrator'],
      yes2: ['Becky makes them. There\'s apple in there, cut thin. I\'ve been trying to tell you.'],
      no: ['Right. Good. That\'s all I wanted. I can eat it now. I\'ve been carrying it about since Tuesday.'],
      old: ['That\'s a bit personal.'],
    },
  },
  {
    id: 'f_pub', who: 'fdave', at: 15, hail: 'There\'s a pub over there.', when: (g, m) => !!m.town && g.stage('fdQuest') === 'done',
    nodes: {
      a: ['I\'m not going in. Becky says if I see one I\'m to tell somebody. Out loud. She says it\'s smaller out loud.', [
        ['Is it?', 'is', 4, 'is'],
        ['We could go round the other way.', 'round', 4, 'round'],
        ['What would you have had?', 'had', 2, 'had'],
      ]],
      is: ['It\'s about the same. But there\'s two of us looking at it now.'],
      round: ['That\'d be nice. I know it\'s longer. I think there\'s a bakery that way. There was once, or I was very drunk.'],
      had: ['Pint of dark. Then another. Then I\'d have told the barmaid about a herring. She\'s heard a lot about herring, that girl. I ought to write to her.'],
    },
  },
  {
    id: 'f_fish', who: 'fdave', at: 20, hail: 'I\'ve been thinking about that fish.', when: (g) => g.stage('fdQuest') === 'done',
    nodes: {
      a: ['The one I had the argument with. I think I was in the wrong.', [
        ['What was the argument about?', 'what', 3, 'what'],
        ['Which fish?', 'which', 3, 'which'],
        ['Have you said sorry?', 'sorry', 4, 'sorry'],
      ]],
      what: ['Whether the sea\'s got a bottom. I said it had. He said, have you been? And I hadn\'t. I got very loud about it.'],
      which: ['Mackerel. Grey fellow. You\'d know him if you saw him. He\'s got a way of not looking at you.'],
      sorry: ['I rowed out and said it over the side for about an hour. Becky thought I\'d started drinking again. I had to show her the fish.'],
    },
  },
  {
    id: 'f_becky', who: 'fdave', at: 35, hail: 'Can I tell you something, and you don\'t laugh?', when: (g) => g.stage('fdQuest') === 'done',
    nodes: {
      a: ['I got good at missing Becky. It was about the only thing I was good at. And now she\'s in the kitchen, and some mornings I miss her anyway.', [
        ['Have you told her?', 'told', 5, 'told'],
        ['That sounds hard.', 'hard', 3, 'hard'],
        ['Go home for a few days.', 'home', 3, 'home'],
      ]],
      told: ['I did. She said, "I miss you as well, you daft man, you were asleep." Then she threw a sock at me.'],
      hard: ['It\'s the best trouble I\'ve ever had. I only wanted to say it to somebody who wasn\'t a fish.'],
      home: ['If I turn up in the middle of a week she\'ll think I\'ve been sacked. Can I be sacked from this?'],
    },
  },
  // ------------------------------------------------------------------ Daejon
  {
    id: 'j_float', who: 'daejon', at: 0, hail: 'Buy something off me. Please.',
    nodes: {
      a: ['My sister gives me net floats to sell on the road. I\'ve been carrying the same six since Gullmouth.', [
        ['How much are they?', 'much', 3, 'much'],
        ['Nobody here needs a net float.', 'nobody', 3, 'nobody'],
        ['Tell her you sold them.', 'lie', -1, 'lie'],
      ]],
      much: ['Two marks. No, one. I\'m not overcharging you for a float. Kezia says that\'s why I\'ve sold none.'],
      nobody: ['That\'s what I told her. She said, "Then you\'ll have to be charming." I\'ve been in prison, Kezia.'],
      lie: ['Lie about money? To Kezia? I\'d sooner go back in the water.'],
    },
  },
  {
    id: 'j_door', who: 'daejon', at: 15, hail: 'You shut a door behind you, back there.', when: inTown,
    nodes: {
      a: ['You weren\'t to know. I was on the wrong side of it, that\'s all. I counted to forty, and then I tried the handle.', 'b'],
      b: ['It opened. It\'s a door. They do that.', [
        ['I\'ll leave them open.', 'open', 3, 'open'],
        ['What if it hadn\'t?', 'not', 2, 'not'],
        ['Forty isn\'t bad.', 'forty', 5, 'forty'],
      ]],
      open: ['You\'ll let the cold in. Just knock on your way past. Then I\'ll know it\'s you and not a turnkey.'],
      not: ['I\'d have been very polite about it for a minute. Then you\'d have needed a new door.'],
      forty: ['It was three hundred at Christmas. You\'re right. Forty isn\'t bad. I\'m going to tell Kezia you said that.'],
    },
  },
  {
    id: 'j_light', who: 'daejon', at: 25, hail: 'There\'s a light over there. Tell me what colour it is.', when: (_, m) => m.night,
    nodes: {
      a: ['White. You\'re sure? Good. I can see it\'s white. I still like somebody else to say so.', [
        ['What would you do if it was red?', 'red', 3, 'red'],
        ['You could stop checking.', 'stop', 2, 'stop'],
        ['Would you light that lamp again?', 'again', 5, 'again'],
      ]],
      red: ['Run at it, shouting. I\'ve thought it through. It\'s a poor plan, but it\'s quick.'],
      stop: ['Somebody ought to check. It may as well be a man who knows what the wrong one looks like.'],
      again: ['Yes. Sooner. I stood there with the match while I worked out what it would cost me. That\'s the bit I\'d have back.'],
    },
  },
  {
    id: 'j_eleven', who: 'daejon', at: 45, hail: 'I\'ve a thing to do this week. I\'d like you to know about it.', when: (g) => said(g, 'j_light') !== '',
    nodes: {
      a: ['There were eleven men on the Constance. I\'ve been writing to their people. One a month. I\'m on the seventh.', 'b'],
      b: ['I don\'t ask for anything. I say who I am, and what I did, and what time it was when I did it. Most of them don\'t answer.', [
        ['Has anybody?', 'any', 5, 'any'],
        ['You don\'t owe them that.', 'owe', 2, 'owe'],
        ['Do you want help with it?', 'help', 4, 'help'],
      ]],
      any: ['A mother in Gullmouth. She wanted to know if it was a big lamp. I said yes. She wrote back, "Then he\'ll have seen it." I\'ve got that one in my coat.'],
      owe: ['I know I don\'t. I told one of them that, and she said, "So why\'ve you written?" And I didn\'t know. I\'m still on that one.'],
      help: ['You could sit with me while I do it. You needn\'t say anything. I\'m slow, and I read it all out loud.'],
    },
  },
  // ------------------------------------------------------------------ Disa
  {
    id: 's_drive', who: 'disa', at: 0, hail: 'Let me steer something.', when: onRoad,
    nodes: {
      a: ['Anything. I\'m not proud. I\'ve had my hands in my pockets for a month and they\'re starting to think it\'s their fault.', [
        ['There was an ox cart back there.', 'ox', 3, 'ox'],
        ['What\'s the fastest you\'ve ever gone?', 'fast', 3, 'fast'],
        ['Only if it\'s ours.', 'ours', 2, 'ours'],
      ]],
      ox: ['That\'s not steering. That\'s making a suggestion to an ox.'],
      fast: ['The night of the big ebb. Callis bar to the Keys before a kettle could boil. I was sick for a day and I\'ve never been so happy.'],
      ours: ['Ours. I heard you. I\'m only going to look at them. Looking\'s legal. I checked with Mads.'],
    },
  },
  {
    id: 's_book', who: 'disa', at: 10, hail: 'What do I do for a living?', when: day,
    nodes: {
      a: ['It\'s for Mads\'s book. There\'s a space that says "occupation". I\'ve been leaving it blank, and he\'s started sighing before I get to it.', [
        ['Sailor.', 'sailor', 3, 'sailor'],
        ['Friend of mine.', 'friend', 5, 'friend'],
        ['Retired.', 'retired', 3, 'retired'],
      ]],
      sailor: ['He\'ll say, in what boat? And I\'ll say, don\'t be like that, Mads.'],
      friend: ['I can\'t put that. Can I put that? He\'ll want to know the hours.'],
      retired: ['From what, he\'ll say, with the eyebrow. And I\'ll say, you\'ve got the list, Mads, you tell me.'],
    },
  },
  {
    id: 's_plate', who: 'disa', at: 25, hail: 'Do you ever leave a bit on your plate?',
    nodes: {
      a: ['You had to, inside. If you cleared it they gave you less the next day. I did it last night without thinking. I left a whole potato.', [
        ['Did you go back for it?', 'back', 4, 'back'],
        ['It takes time.', 'time', 2, 'time'],
        ['Order two next time.', 'two', 5, 'two'],
      ]],
      back: ['At midnight. In my socks. The cook was already stood there with it. She\'d warmed it up. She never said a word.'],
      time: ['That\'s what the sergeant said about the sentence. I didn\'t like it then either.'],
      two: ['Two. One to leave and one to eat. You\'re wasted on all this fighting.'],
    },
  },
  {
    id: 's_poster', who: 'disa', at: 20, hail: 'They\'ve still got me up.', when: (_, m) => m.town === 'vikings',
    nodes: {
      a: ['On that wall. That\'s the Crier\'s woodcut. It\'s the one with the teeth.', [
        ['So take it down.', 'down', 3, 'down'],
        ['It doesn\'t look like you.', 'like', 3, 'like'],
        ['(Take it down for her)', 'took', 5, 'took'],
      ]],
      down: ['I was going to. Then a girl of about nine said, "Is that you?" I said yes. And she said, "Good." So now I don\'t know.'],
      like: ['It looks like my aunt. She\'s been getting free drinks off it since spring.'],
      took: ['It was only held on with one pin.', 'took2', 'narrator'],
      took2: ['You just took it. I\'ve been walking past that for weeks as if it was nailed on.'],
    },
  },
  {
    id: 's_book2', who: 'disa', at: 35, hail: 'I filled in the space. In the book.', when: after('s_book'),
    nodes: {
      a: [(g) => (said(g, 's_book') === 'friend' ? 'I put what you said. Friend of yours. He read it, and he didn\'t say a thing. Then he wrote the hours in himself. He put, "All."'
        : said(g, 's_book') === 'sailor' ? 'I put sailor. He wrote next to it, "Boat: none as yet." As yet! He\'s gone soft on me.'
          : 'I put retired. He laughed. I\'ve never seen it before. It looked as if it hurt him.'), [
        ['That\'s good, Disa.', 'good', 4, 'good'],
        ['How long have you got left?', 'left', 4, 'left'],
      ]],
      good: ['It\'s horrible. I keep wanting to behave.'],
      left: ['The bond\'s up at midsummer. I said, what happens then? He said, "Nothing. You can come in and not sign." I think he\'s going to buy a cake.'],
    },
  },
  // ------------------------------------------------------------------ Wend
  {
    id: 'e_bread', who: 'wend', at: 0, hail: 'You told that woman her bread was good.',
    nodes: {
      a: ['It wasn\'t. I had some. She smiled for the rest of the morning. I\'ve been thinking about it ever since.', [
        ['It was a kindness.', 'kind', 3, 'kind'],
        ['Should I have told her the truth?', 'truth', 3, 'truth'],
        ['It\'s only manners.', 'manners', 2, 'manners'],
      ]],
      kind: ['It was a lie, and it did that. Nobody at home ever said they could do that. How many of those do you get?'],
      truth: ['I\'d have said, "I ate it." It\'s what I always say. People go very quiet.'],
      manners: ['There\'s no word for that in the wood. The nearest is the one for when it rains on somebody else.'],
    },
  },
  {
    id: 'e_boots', who: 'wend', at: 15, hail: 'You were talking to your boots again.', when: onRoad,
    nodes: {
      a: ['I wasn\'t following you. I was in front, this time. It carries.', [
        ['What did I say?', 'what', 4, 'what'],
        ['Don\'t you talk to yours?', 'yours', 3, 'yours'],
        ['Did they answer?', 'answer', 3, 'answer'],
      ]],
      what: ['You told them it was nearly over. It was eleven miles. I didn\'t like to say.'],
      yours: ['These were somebody else\'s first. It would be rude.'],
      answer: ['The left one squeaks. I couldn\'t tell you if it was to you.'],
    },
  },
  {
    id: 'e_town', who: 'wend', at: 20, hail: 'How do you stand it?', when: (_, m) => !!m.town && !m.night,
    nodes: {
      a: ['Everybody\'s talking and hardly anybody\'s listening, and they all know it, and they carry on.', [
        ['You stop hearing it.', 'stop', 2, 'stop'],
        ['Pick one, and listen to that.', 'pick', 5, 'pick'],
        ['We can go, if you like.', 'go', 4, 'go'],
      ]],
      stop: ['I don\'t want to. If I stop hearing it, I\'m just somebody stood in a road.'],
      pick: ['There\'s a man behind us telling his dog about his day. He isn\'t leaving anything out. That\'s better. Thank you.'],
      go: ['In a minute. There\'s a woman two doors up who\'s about to be told something good. I\'d like to be here for it.'],
    },
  },
  {
    id: 'e_stone', who: 'wend', at: 30, hail: 'Fen\'s sent me a stone.',
    nodes: {
      a: ['It\'s off the bank by the Door. He walked nine miles to give it to somebody who was coming this way.', [
        ['It means he misses you.', 'miss', 4, 'miss'],
        ['What will you send him back?', 'send', 4, 'send'],
        ['Is there anything odd about it?', 'odd', 2, 'odd'],
      ]],
      miss: ['He\'d never say so. I\'d hear how much, and he knows I would. So he\'s sent a stone. It\'s very nearly lying.'],
      send: ['I\'ve been two days deciding. I thought, a stone. From here. He won\'t say anything about that either.'],
      odd: ['No. I\'ve looked at it from every side. It\'s the most ordinary stone he could find. He\'ll have gone to some trouble.'],
    },
  },
  {
    id: 'e_bread2', who: 'wend', at: 45, hail: 'I tried one. A lie.', when: after('e_bread'),
    nodes: {
      a: ['A boy showed me a drawing of a horse. I said it was a good horse. It had five legs.', [
        ['How did it feel?', 'feel', 5, 'feel'],
        ['Five legs could be a good horse.', 'five', 4, 'five'],
      ]],
      feel: ['Like a stair that isn\'t there. Then he gave me the drawing. I\'ve got it here. I don\'t know what I\'m meant to do with it.'],
      five: ['That\'s what he said. He said it was running. So I may not have done it after all.'],
    },
  },
];

const BY_ID = new Map(COMPANION_TALKS.map((t) => [t.id, t]));
/** What they're waiting to tell you, if anything. */
export function talkWaiting(g: { flag(k: string): unknown }, who: CompanionId): CompanionTalk | null {
  const t = BY_ID.get(String(g.flag('ct:now') ?? ''));
  return t && t.who === who && !g.flag('ct:' + t.id) ? t : null;
}
/** The next thing they'd bring up here and now: in the order they're written, so a second part never comes before its first. */
export function nextTalk(g: GameApi, who: CompanionId, m: TalkMoment): CompanionTalk | null {
  const rapport = Number(g.flag(`comp:${who}:rapport`) ?? 0), last = String(g.flag('ct:last') ?? '');
  const can = COMPANION_TALKS.filter((t) => t.who === who && !g.flag('ct:' + t.id) && rapport >= t.at && (t.when?.(g, m) ?? true));
  // (not the sequel straight after its first part, if there's anything else)
  return can.find((t) => t.id !== last + '2') ?? can[0] ?? null;
}
/** How many of theirs you've had, and how many there are (the companions window). */
export function talksHad(g: { flag(k: string): unknown }, who: CompanionId): [number, number] {
  const all = COMPANION_TALKS.filter((t) => t.who === who);
  return [all.filter((t) => g.flag('ct:' + t.id)).length, all.length];
}

/** Their talks as nodes of their conversation, each under its own name ('w_chair.a'). */
export function talkNodes(who: CompanionId): Record<string, DNode> {
  const out: Record<string, DNode> = {};
  for (const t of COMPANION_TALKS) {
    if (t.who !== who) continue;
    for (const [k, [text, next, speaker]] of Object.entries(t.nodes)) {
      const node: DNode = { text };
      if (speaker) node.speaker = speaker;
      if (Array.isArray(next)) {
        node.options = next.map(([say, to, rapport, word]): DOption => ({
          text: say, next: `${t.id}.${to}`,
          effect: (g) => { g.setFlag('ct:' + t.id, word); g.setFlag('ct:last', t.id); g.setFlag('ct:now', 0); g.compRapport(who, rapport); },
        }));
      } else if (next) node.next = `${t.id}.${next}`;
      // (the first thing they say can be put off: they'll try again another time)
      if (k === 'a') {
        node.options = [...(node.options ?? [{ text: 'Go on.', next: node.next }]), { text: 'Can it wait? There\'s something else.', effect: (g) => { g.setFlag('ct:now', 0); g.setFlag('ct:put', 1); }, next: 'menu' }];
        delete node.next;
      }
      out[`${t.id}.${k}`] = node;
    }
  }
  return out;
}
