import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { RegionContent } from './types';
import { COMPANIONS, FLIRTS_NEEDED, ROMANCE_AT, STORY_AT, type CompanionId } from '../companions';
import { COMPANION_MORALS } from '../companionMorals';
import { at, moral } from './kit';
import type { Trait } from '../morality';
import { talkNodes, talkWaiting } from '../companionTalks';

// The companions' conversations (data/companions.ts says who they are): meeting them, the menu you get
// whenever you talk to one after (how they are, their outfits, their role, sending them home), their
// own stories in three parts, and flirting. A part of their story opens when rapport reaches it, and
// is told in the place it happened, so they'll ask you to take them there first.

const R = (g: GameApi, id: CompanionId) => Number(g.flag(`comp:${id}:rapport`) ?? 0);
const part = (g: GameApi, id: CompanionId) => Number(g.flag(`comp:${id}:part`) ?? 0);
const flirts = (g: GameApi, id: CompanionId) => Number(g.flag(`comp:${id}:flirt`) ?? 0);
const joined = (g: GameApi, id: CompanionId) => !!g.flag(`comp:${id}:joined`);
const partner = (g: GameApi, id: CompanionId) => !!g.flag(`comp:${id}:partner`);
const active = (g: GameApi, id: CompanionId) => g.compActive() === id;
const night = (g: GameApi) => { const h = g.compHour(); return h >= 20 || h < 5; };
/** The romance closing a story: if you've flirted and they trust you enough, they say it. */
const canLove = (g: GameApi, id: CompanionId) => !g.flag(`comp:${id}:romanceAsked`) && flirts(g, id) >= FLIRTS_NEEDED && R(g, id) >= ROMANCE_AT;

/** The options every companion's menu shares: outfits, role, coming and going. */
function common(id: CompanionId): DOption[] {
  const c = COMPANIONS[id];
  return [
    { text: 'I brought you something.', cond: (g) => joined(g, id) && g.compCanGift(), effect: (g) => g.compGift(id) },
    { text: 'Let\'s see what you\'re carrying.', cond: (g) => joined(g, id), effect: (g) => g.compGear(id) },
    { text: 'What have you learned, fighting beside me?', cond: (g) => joined(g, id) && !!g.compSkills, effect: (g) => g.compSkills!(id) },
    { text: 'I\'ve some work for you, if you want it.', cond: (g) => joined(g, id) && !!g.compWork, effect: (g) => g.compWork!(id) },
    { text: 'What do you make of me?', cond: (g) => joined(g, id), next: 'opinion' },
    { text: 'Change into something else.', next: 'outfits', cond: (g) => joined(g, id) },
    { text: 'Fight differently.', next: 'roles', cond: (g) => joined(g, id) && c.roles.length > 1 },
    { text: `Go back to ${c.home.place} for now.`, cond: (g) => active(g, id), effect: (g) => g.compDismiss(), next: 'bye' },
    { text: 'Come with me.', cond: (g) => joined(g, id) && !active(g, id), effect: (g) => g.compJoin(id), next: 'hello' },
  ];
}
/**
 * What they make of you (the owner's companion brief, 10: ask their opinion): by their own morals (data/companionMorals.ts)
 * against what your deeds have made you (data/morality.ts), they think well of it, aren't sure, or don't like it.
 */
const OPINION: Record<CompanionId, [string, string, string]> = {
  wenna: ['You keep your word. You do the thing in front of you properly, and you don\'t make a song about it. I\'d ride with you anywhere.', 'I\'m still working you out. Some days you\'re the best rider on the road; some days I don\'t know who signed for what.', 'Honestly? You remind me of the Toll Office. Everything signed for, nothing true. I\'m still here. I\'m not sure why.'],
  ottilie: ['If I had to write you down in one line, it would be a good line. I\'ve checked it twice.', 'You\'re a column I can\'t total yet. That\'s not a criticism. It\'s not praise either.', 'I keep a straight record. Yours has things in it I\'d rather not have written. I\'m writing them anyway.'],
  tam: ['You play a straight hand and still win. I didn\'t know that was allowed.', 'Half of you is honest and the other half\'s holding cards I can\'t see. I like you more than I trust you, which is how I like most people.', 'You\'re mean with it. Sharp I can admire. Mean I just have to sit next to.'],
  ned: ['The best person I\'ve ever met. I\'ve written it down. I\'ve underlined it.', 'Brilliant. Obviously. I\'m still deciding which kind of brilliant. All of them, probably.', 'Everything you do is the most interesting thing anyone\'s done. Even the bits I don\'t put in the book.'],
  dave: ['You\'re decent. Becky would have liked you.', 'Can\'t say yet. Ask me after a winter.', 'You\'ve a hard streak. I\'ve seen it on the quay. I don\'t like it.'],
  fdave: ['You\'re a good one. A proper good one. Like a fish that jumps into the boat on its own.', 'You\'re all right. Mostly. Some days you\'re a bit of a puzzle, and I\'m bad at puzzles, sober or otherwise.', 'There\'s a cold bit in you. I\'ve felt it. Like stepping in the sea in March.'],
  disa: ['You stand by people. You don\'t sell them when it gets hard. I didn\'t know that came in a person; I thought it was just me.', 'I can\'t read you yet. Most people I can read from across a bay. That\'s either very good or very bad.', 'You\'d have got on with Bjarke. That\'s not a compliment.'],
  wend: ['You say what happened, in the order it happened. I could take you anywhere in the wood.', 'Sometimes you say less than you know. So do I. I notice when you do it, that\'s all.', 'I\'ve heard you tell people things that weren\'t so. I count them. I wish I didn\'t.'],
  daejon: ['You pay what you owe, and you don\'t lie for money. On the Rock that makes you a saint. Out here it makes you rare.', 'You\'re straight with me. I watch how you are with other people, and I\'m still watching.', 'I know that look. I wore it for twelve years. Be careful where it takes you.'],
};
function opinionOf(g: GameApi, id: CompanionId): string {
  const m = moral(g), cm = COMPANION_MORALS[id];
  if (cm.always) return OPINION[id][0];
  let score = cm.light * (m.align / 60);
  for (const [t, w] of Object.entries(cm.traits) as [Trait, number][]) score += (w ?? 0) * ((m.traits[t] - 50) / 40);
  return OPINION[id][score > 0.35 ? 0 : score < -0.35 ? 2 : 1];
}

function outfitNodes(id: CompanionId): Record<string, DNode> {
  const c = COMPANIONS[id];
  return {
    opinion: { text: (g) => opinionOf(g, id), next: 'menu' },
    outfits: {
      text: 'What did you have in mind?',
      options: [
        ...c.outfits.map((o): DOption => ({ text: (g) => (R(g, id) >= o.rapport ? o.name : `${o.name} (when you know each other better)`), cond: () => true, effect: (g) => { if (R(g, id) >= o.rapport) g.compOutfit(id, o.id); }, next: 'menu' })),
        { text: 'Never mind.', next: 'menu' },
      ],
    },
    roles: {
      text: id === 'dave' ? 'I can stand in front of you, or I can hit them. Standing in front I\'m good at. I\'m big.' : id === 'wenna' ? 'I can hold them or I can hit them. I\'m better at holding.' : id === 'ottilie' ? 'I can mend you or I can freeze them. I prefer mending. It\'s more polite.' : 'I can stab things or I can stand in front of things that want stabbing. Your call.',
      options: [
        ...c.roles.map((r): DOption => ({ text: r === 'tank' ? 'Hold the line: draw them onto you.' : r === 'healer' ? 'Keep us standing: mend.' : 'Hit them hard.', effect: (g) => g.compRole(id, r), next: 'menu' })),
        { text: 'As you were.', next: 'menu' },
      ],
    },
  };
}

// ==================================================================== Wenna Hale
const wenna: DialogueTree = {
  start: (g) => (g.flag('comp:wenna:gone') ? 'gone' : joined(g, 'wenna') ? 'menu' : 'meet'),
  nodes: {
    gone: { text: 'I\'ve said what I had to say to you. Ride safe.' },
    meet: {
      text: (g) => (g.flag('comp:wenna:met') ? 'You again.' : 'You\'re standing in my light.'),
      effect: (g) => g.setFlag('comp:wenna:met', 1),
      options: [
        { text: 'Sorry. I\'ll move.', next: 'meet2' },
        { text: 'It\'s a big yard. Move your chair.', effect: (g) => g.compRapport('wenna', 2), next: 'meet2b' },
        { text: 'Leave her be.' },
      ],
    },
    meet2: { text: 'Don\'t. You\'re the most interesting thing that\'s happened in this yard all week, and you\'ve done nothing.', next: 'intro' },
    meet2b: { text: 'Ha. Fair. Sit, then.', next: 'intro' },
    intro: {
      text: 'Wenna Hale. I used to ride the Turnpike for the Charter: Toll Riders, the blue coats. Now I sit in the Waystation yard and watch other people ride it.',
      options: [
        { text: 'Used to?', next: 'used' },
        { text: 'I could use someone who knows the road.', next: 'offer' },
        { text: 'Good to meet you, Wenna.' },
      ],
    },
    used: {
      text: 'The Riders and I had a difference of opinion. They thought I should go. In the end, so did I.',
      options: [
        { text: 'What happened?', next: 'usedwhat' },
        { text: 'I\'m sorry.', next: 'usedsorry' },
        { text: 'I could use someone who knows the road.', next: 'offer' },
      ],
    },
    usedwhat: { text: 'Ask me again when you know me. If you ever do.', next: 'intro2' },
    usedsorry: { text: 'Don\'t be. Nobody died of it. Not of that.', next: 'intro2' },
    intro2: { text: 'Anything else?', options: [{ text: 'I could use someone who knows the road.', next: 'offer' }, { text: 'No. Take care.' }] },
    offer: {
      text: 'You want an escort. Most people who say that want somebody to blame when the road goes wrong.',
      options: [
        { text: 'I want someone who\'ll stand beside me.', effect: (g) => g.compRapport('wenna', 3), next: 'joinyes' },
        { text: 'I\'ll pay you.', next: 'joinpay' },
        { text: 'Forget it.' },
      ],
    },
    joinyes: { text: 'Beside you. That, I can do.', next: 'join' },
    joinpay: { text: 'Keep it. Pay me in roads I haven\'t seen. There aren\'t many.', next: 'join' },
    join: { text: 'Give me a minute to find my shield. Found it. Lead on.', effect: (g) => { g.setFlag('comp:wenna:joined', 1); g.setFlag('comp:wenna:part', 1); g.compJoin('wenna'); } },
    hello: { text: 'About time.' },
    bye: { text: 'I\'ll be in the yard. Same chair.' },
    menu: {
      text: (g) => (partner(g, 'wenna') ? 'Hello, you.' : R(g, 'wenna') >= 40 ? 'What do you need?' : R(g, 'wenna') >= 0 ? 'What is it?' : 'Well?'),
      options: [
        { text: 'How are you holding up?', next: 'mood' },
        { text: 'Tell me about the Toll Riders.', next: 'riders' },
        // Her story
        { text: 'You said nobody died of it. "Not of that." What did you mean?', cond: (g) => part(g, 'wenna') === 1 && R(g, 'wenna') >= STORY_AT[1] && !g.flag('comp:wenna:s2'), next: 's2hook' },
        { text: 'We\'re at the quay, Wenna.', cond: (g) => !!g.flag('comp:wenna:s2') && part(g, 'wenna') === 1 && active(g, 'wenna') && g.compNear(1745, 600, 35), next: 's2a' },
        { text: 'Do you want to know who ordered the oil held back?', cond: (g) => part(g, 'wenna') === 2 && R(g, 'wenna') >= STORY_AT[2] && !g.flag('comp:wenna:s3'), next: 's3hook' },
        { text: 'We\'re at the south gate.', cond: (g) => !!g.flag('comp:wenna:s3') && part(g, 'wenna') === 2 && active(g, 'wenna') && g.compNear(849, 361, 35), next: 's3a' },
        // Flirting
        { text: '(Flirt) You wear that coat like you mean it.', cond: (g) => !partner(g, 'wenna') && R(g, 'wenna') >= 25 && flirts(g, 'wenna') === 0, next: 'f1' },
        { text: '(Flirt) Save me a place by the fire tonight.', cond: (g) => !partner(g, 'wenna') && R(g, 'wenna') >= 25 && flirts(g, 'wenna') === 1, next: 'f2' },
        { text: '(Flirt) I feel safer with you than behind any wall.', cond: (g) => !partner(g, 'wenna') && R(g, 'wenna') >= 25 && flirts(g, 'wenna') >= 2, next: 'f3' },
        { text: '(Romance) Come here.', cond: (g) => partner(g, 'wenna'), next: 'love' },
        ...common('wenna'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    mood: {
      text: (g) => (R(g, 'wenna') >= 50 ? 'Better than I have been in a year. Don\'t make a thing of it.' : R(g, 'wenna') >= 15 ? 'I\'m sleeping. That\'s new.' : R(g, 'wenna') >= 0 ? 'I\'m upright. Ask me again in a week.' : 'I\'m watching you. That\'s how I\'m holding up.'),
      next: 'menu',
    },
    riders: {
      text: 'Forty of us, from the Ford to the sea. You ride your stretch, you know every carter by his horse, you know which inns water the ale and which water the oats. You see a cart on the verge, you stop. That\'s the job: you stop. Most people don\'t.',
      next: 'menu',
    },
    s2hook: { text: 'Not here. Gullmouth. Take me to the quay at Gullmouth and ask me there. I\'ll only say it once.', effect: (g) => g.setFlag('comp:wenna:s2', 1), next: 'menu' },
    s2a: { text: 'See the Light? Up on the headland. Fleet Light. I don\'t look at it if I can help it.', next: 's2b' },
    s2b: {
      text: 'In February I drove the Light Fund cart out from Ansbury. Nine barrels of oil on the order. Six in the back. The clerk at the Toll Office said three were held against the Fund\'s arrears, the Charter would square it in the spring, sign for nine. So I signed for nine.',
      next: 's2c',
    },
    s2c: {
      text: 'Hester Coggin turned the lamp down to make six last. In March the Gannet came round the stacks in the dark looking for a light that wasn\'t there. Col Maddox. Ansel Rook. Ansel was nineteen. He spliced the rope on my saddle once, for nothing.',
      options: [
        { text: 'You didn\'t keep the oil back. The Toll Office did.', next: 's2kind' },
        { text: 'You knew the barrels were short. You should have said something.', next: 's2hard' },
        { text: 'Then we find out who told you to sign.', next: 's2find' },
      ],
    },
    s2kind: { text: 'My name\'s on the paper. That\'s what a name on a paper is for. But thank you. I\'ve wanted someone to say that and I\'ve wanted nobody to say it, both, for months.', effect: (g) => g.compRapport('wenna', 8), next: 's2end' },
    s2hard: { text: 'Yes. I should have. Nobody\'s said it to my face before. They all said it behind my back, which was worse. Thank you for that, oddly.', effect: (g) => g.compRapport('wenna', 4), next: 's2end' },
    s2find: { text: 'You\'d do that? For a Rider they threw out?', effect: (g) => g.compRapport('wenna', 10), next: 's2end' },
    s2end: { text: 'The Riders let me go in April. Lost three barrels of the Charter\'s oil, they said. I let them say it. Come on. I\'ve looked at that light long enough.', effect: (g) => { g.setFlag('comp:wenna:part', 2); g.compStory('wenna', 2); } },
    s3hook: { text: 'Hulda Strake keeps the south gate book at Ansbury. Every cart, every load, every name, and who signs the holds. Take me to the south gate. If the name\'s in there, I want to read it myself.', effect: (g) => g.setFlag('comp:wenna:s3', 1), next: 'menu' },
    s3a: { text: 'Wait here.', speaker: 'npc', next: 's3b' },
    s3b: { text: 'Wenna talks to the corporal at the gate for a long time. Hulda Strake looks at you, then at Wenna, and turns the book round on the table.', speaker: 'narrator', next: 's3c' },
    s3c: {
      text: 'February. "Light Fund cart, hold of three barrels against arrears, Amos Penn for the Toll Office." And under it, in another hand: "By order. G. Ottery, Captain of Riders." My captain. He held the oil back himself, and then he stood in front of the Charter and let them throw me out for losing it.',
      options: [
        { text: 'Take it to the Charter Hall. Everyone should hear it.', next: 's3hall' },
        { text: 'Go and see Ottery yourself. Make him pay the families.', next: 's3quiet' },
        { text: 'It\'s done, Wenna. Leave it.', next: 's3leave' },
      ],
    },
    s3hall: { text: 'Everyone. The Rooks, Jory Maddox, the Riders. They should hear it read out loud, the way they heard my name read out. Yes.', effect: (g) => { g.compRapport('wenna', 15); g.setFlag('comp:wenna:end', 'hall'); }, next: 's3end' },
    s3quiet: { text: 'He\'ll pay. Every penny the Rooks and the Maddoxes are owed, and he\'ll sign for it, and I\'ll watch him sign. It isn\'t enough. It\'s what there is.', effect: (g) => { g.compRapport('wenna', 5); g.setFlag('comp:wenna:end', 'quiet'); }, next: 's3end' },
    s3leave: {
      text: 'Leave it. No. I don\'t think I will.',
      effect: (g) => { g.compRapport('wenna', -25); g.setFlag('comp:wenna:end', 'leave'); },
      next: 's3leave2',
    },
    s3leave2: { text: (g) => (R(g, 'wenna') < 10 ? 'I\'ll do it on my own. I always was going to. Goodbye.' : 'You\'re wrong. But you were there when I read it, and that counts. Come on.'), effect: (g) => { if (R(g, 'wenna') < 10) g.compLeave('wenna'); else { g.setFlag('comp:wenna:part', 3); g.compStory('wenna', 3); } } },
    s3end: {
      text: (g) => (g.flag('comp:wenna:end') === 'hall' ? 'They\'ll send for him. They\'ll ask me back, too, I expect. I\'ll say no. I\'ve a road to ride, and somebody to ride it with.' : 'It\'s done. Or it\'s as done as it gets.'),
      effect: (g) => { g.setFlag('comp:wenna:part', 3); g.compStory('wenna', 3); },
      next: 's3love',
    },
    s3love: {
      text: (g) => (canLove(g, 'wenna') ? 'There\'s something else, and I\'ve been sitting on it the way I sat on that paper. I like you. More than I\'ve any business liking someone I\'m meant to be keeping alive. There. Said it.' : 'Let\'s go. Somewhere that isn\'t Ansbury.'),
      options: [
        { text: 'I feel the same, Wenna.', cond: (g) => canLove(g, 'wenna'), effect: (g) => { g.setFlag('comp:wenna:romanceAsked', 1); g.setFlag('comp:wenna:partner', 1); g.compRapport('wenna', 10); }, next: 'loveyes' },
        { text: 'I\'m sorry. I don\'t.', cond: (g) => canLove(g, 'wenna'), effect: (g) => g.setFlag('comp:wenna:romanceAsked', 1), next: 'loveno' },
        { text: 'Let\'s go.', cond: (g) => !canLove(g, 'wenna') },
      ],
    },
    loveyes: { text: 'Good. Right. Good. I\'m not going to be soft about it in front of people. I\'m going to be very soft about it when they\'ve gone.' },
    loveno: { text: 'Clear. That\'s how I like things. Nothing changes, then; I\'ve still got your back.' },
    f1: { text: 'It\'s a brigandine. It\'s meant to look like I mean it. Thank you.', effect: (g) => { g.setFlag('comp:wenna:flirt', 1); g.compRapport('wenna', 2); }, next: 'menu' },
    f2: { text: 'I always save you a place. You never notice.', effect: (g) => { g.setFlag('comp:wenna:flirt', 2); g.compRapport('wenna', 2); }, next: 'menu' },
    f3: { text: 'Careful. I might start believing you.', effect: (g) => { g.setFlag('comp:wenna:flirt', 3); g.compRapport('wenna', 1); }, next: 'menu' },
    love: { text: (g) => (night(g) ? 'Not out here. All right, out here. Quickly.' : 'People are looking. Let them look.'), next: 'menu' },
    ...outfitNodes('wenna'),
  },
};

// ==================================================================== Ottilie Fenn
const ottilie: DialogueTree = {
  start: (g) => (g.flag('comp:ottilie:gone') ? 'gone' : joined(g, 'ottilie') ? 'menu' : 'meet'),
  nodes: {
    gone: { text: 'I\'ve a lot of measuring to do. On my own, it seems. Goodbye.' },
    meet: {
      text: (g) => (g.flag('comp:ottilie:met') ? 'Oh, it\'s you. Mind the line.' : 'Don\'t step on the line! Thank you. Sorry. Ottilie Fenn, Charter survey office, Ansbury. Would you hold this end?'),
      effect: (g) => g.setFlag('comp:ottilie:met', 1),
      options: [
        { text: 'Hold it how?', next: 'hold' },
        { text: 'What are you measuring?', next: 'measure' },
        { text: 'No.', next: 'no' },
      ],
    },
    no: { text: 'Fair. It\'s very boring. That\'s rather the point of it.' },
    hold: { text: 'You hold the end of the line against a chalk mark on the floor. She reads a brass scale, writes, reads again, and frowns.', speaker: 'narrator', next: 'hold2' },
    hold2: { text: 'Half an inch. Since Lady Day. The floor is half an inch higher than it was in March, and it was a quarter higher in March than at Christmas.', effect: (g) => g.compRapport('ottilie', 3), next: 'measure' },
    measure: {
      text: 'The Kirk stands on crystal. Crystal is lift; everyone knows what happened at Gallows Knap. Sela Orme, the keeper, says the floor\'s been the same height for a hundred years. My line disagrees, and my line has no reason to lie.',
      options: [
        { text: 'Is it dangerous?', next: 'danger' },
        { text: 'Why do you care so much?', next: 'why' },
        { text: 'I\'m going all over the counties. Come and measure the rest of them.', next: 'join' },
      ],
    },
    danger: { text: 'It\'s half an inch. Ask me again in a year, and again in ten. That\'s the trouble with lift: it\'s never dangerous until it is.', next: 'measure' },
    why: { text: 'Ask me again when you\'ve known me longer than an afternoon. I\'m told it\'s polite to wait.', next: 'measure' },
    join: { text: 'Every crystal in the counties? Give me a moment to pack. Three moments. And somebody to carry the tripod. Is that you? It\'s you.', effect: (g) => { g.setFlag('comp:ottilie:joined', 1); g.setFlag('comp:ottilie:part', 1); g.compRapport('ottilie', 3); g.compJoin('ottilie'); } },
    hello: { text: 'Good. I\'ve run out of things to measure here.' },
    bye: { text: 'I\'ll be at the Kirk. Holding my own line, sadly.' },
    menu: {
      text: (g) => (partner(g, 'ottilie') ? 'There you are. I was about to measure how long you\'d been gone.' : R(g, 'ottilie') >= 40 ? 'Yes? I\'m listening. Mostly.' : 'Hm? Sorry. Yes?'),
      options: [
        { text: 'How are you?', next: 'mood' },
        { text: 'What do you actually do at the survey office?', next: 'office' },
        { text: 'You never told me why you care about the crystal.', cond: (g) => part(g, 'ottilie') === 1 && R(g, 'ottilie') >= STORY_AT[1] && !g.flag('comp:ottilie:s2'), next: 's2hook' },
        { text: 'We\'re at the Rime Bowl.', cond: (g) => !!g.flag('comp:ottilie:s2') && part(g, 'ottilie') === 1 && active(g, 'ottilie') && g.compNear(959, 1753, 45), next: 's2a' },
        { text: 'What do you want to do about the Kirk floor?', cond: (g) => part(g, 'ottilie') === 2 && R(g, 'ottilie') >= STORY_AT[2] && !g.flag('comp:ottilie:s3'), next: 's3hook' },
        { text: 'We\'re at the Kirk.', cond: (g) => !!g.flag('comp:ottilie:s3') && part(g, 'ottilie') === 2 && active(g, 'ottilie') && g.compNear(1174, 1816, 30), next: 's3a' },
        { text: '(Flirt) You\'ve got ink on your nose.', cond: (g) => !partner(g, 'ottilie') && R(g, 'ottilie') >= 25 && flirts(g, 'ottilie') === 0, next: 'f1' },
        { text: '(Flirt) Measure me, then.', cond: (g) => !partner(g, 'ottilie') && R(g, 'ottilie') >= 25 && flirts(g, 'ottilie') === 1, next: 'f2' },
        { text: '(Flirt) I like the way you look at the world.', cond: (g) => !partner(g, 'ottilie') && R(g, 'ottilie') >= 25 && flirts(g, 'ottilie') >= 2, next: 'f3' },
        { text: '(Romance) Come here, you.', cond: (g) => partner(g, 'ottilie'), next: 'love' },
        ...common('ottilie'),
        { text: 'Nothing. Lead on.' },
      ],
    },
    mood: { text: (g) => (R(g, 'ottilie') >= 50 ? 'Happy. Is that allowed? I\'m going to allow it.' : R(g, 'ottilie') >= 15 ? 'Busy. Good busy. I\'ve filled two books.' : R(g, 'ottilie') >= 0 ? 'Cold. Curious. The usual.' : 'I\'m fine. I\'m being very professional about it.'), next: 'menu' },
    office: { text: 'Mostly I copy other people\'s numbers into bigger books. Once a year they let me out to make some numbers of my own. This year I didn\'t go back. I expect they\'ve noticed. I expect they\'ve noted it.', next: 'menu' },
    s2hook: { text: 'The Rime Bowl, up past Kelderby. Take me there and I\'ll tell you. Some things I can only say standing on crystal.', effect: (g) => g.setFlag('comp:ottilie:s2', 1), next: 'menu' },
    s2a: { text: 'Hold the line again? There. A quarter of an inch a year, the Bowl\'s floor. It\'s been rising since before the Charter. Nobody here has fallen into the sky, so nobody minds.', next: 's2b' },
    s2b: {
      text: 'My grandmother was a stone-cutter\'s girl at Gallows Knap. She was in the field when they cut the ropes. Forty-one names on the tally wall under the hill. Hers is the thirtieth. Margery Fenn. Nobody measured anything. They just cut.',
      options: [
        { text: 'That\'s why you measure.', next: 's2why' },
        { text: 'You can\'t measure grief, Ottilie.', next: 's2grief' },
        { text: 'It was a long time ago.', next: 's2long' },
      ],
    },
    s2why: { text: 'That\'s why I measure. If anyone had been watching that hill with a line and a scale, she\'d have grown old in Hollindale and been very rude to me about my handwriting.', effect: (g) => g.compRapport('ottilie', 8), next: 's2end' },
    s2grief: { text: 'No. But I can measure the next one before it happens. That\'s something. That\'s what I\'ve got instead.', effect: (g) => g.compRapport('ottilie', 6), next: 's2end' },
    s2long: { text: 'Forty years. My mother was four. She still won\'t walk on the Knap road. I know you meant it kindly.', effect: (g) => g.compRapport('ottilie', -3), next: 's2end' },
    s2end: { text: 'Thank you for bringing me. I\'ve never said it out loud on the crystal before. It\'s colder than I thought.', effect: (g) => { g.setFlag('comp:ottilie:part', 2); g.compStory('ottilie', 2); } },
    s3hook: { text: 'Sela Orme knows the floor is rising. I\'d stake my line on it. I want to ask her straight, at the Kirk, and I want you there when I do.', effect: (g) => g.setFlag('comp:ottilie:s3', 1), next: 'menu' },
    s3a: { text: 'Sela Orme hears Ottilie out at the edge of the crystal, and doesn\'t argue. She takes a book from under the altar: forty years of chalk marks from the pillar, copied out in a careful hand, each a little higher than the last.', speaker: 'narrator', next: 's3b' },
    s3b: {
      text: 'She\'s known. She\'s measured it herself every Lady Day since she came, and she tells the pilgrims the warmth in the floor is a blessing. Forty years. Two feet. And she told the Charter it was the same as ever.',
      options: [
        { text: 'Nail the readings to the Kirk door. The pilgrims deserve to know.', next: 's3door' },
        { text: 'Take them to the Charter quietly. Let the Kirk keep its pilgrims a while longer.', next: 's3quiet' },
        { text: 'It\'s risen for forty years and nobody\'s been hurt. Let Sela be.', next: 's3let' },
      ],
    },
    s3door: { text: 'And the Charter will send surveyors, and they\'ll close the floor, and Sela will hate me for the rest of her life. Yes. The door. Pass me a nail.', effect: (g) => { g.compRapport('ottilie', 12); g.setFlag('comp:ottilie:end', 'door'); }, next: 's3end' },
    s3quiet: { text: 'Quietly. The office will take a year to read it and another to believe it. But it\'ll move. Things that get written down move, eventually.', effect: (g) => { g.compRapport('ottilie', 5); g.setFlag('comp:ottilie:end', 'quiet'); }, next: 's3end' },
    s3let: { text: 'Nobody\'s been hurt yet. That\'s exactly what they said at Gallows Knap, right up to the morning.', effect: (g) => { g.compRapport('ottilie', -12); g.setFlag('comp:ottilie:end', 'let'); }, next: 's3letend' },
    s3letend: { text: (g) => (R(g, 'ottilie') < 10 ? 'I can\'t work with someone who\'d look at those numbers and shrug. I\'m sorry. I\'ll take them to the Charter myself.' : 'I\'m going to pretend you didn\'t say that. I\'m good at pretending, it turns out. Come on.'), effect: (g) => { if (R(g, 'ottilie') < 10) g.compLeave('ottilie'); else { g.setFlag('comp:ottilie:part', 3); g.compStory('ottilie', 3); } } },
    s3end: {
      text: 'Well. That\'s my career at the survey office finished. I\'ve never felt better.',
      effect: (g) => { g.setFlag('comp:ottilie:part', 3); g.compStory('ottilie', 3); },
      next: 's3love',
    },
    s3love: {
      text: (g) => (canLove(g, 'ottilie') ? 'Can I tell you something I haven\'t measured? I like you. A great deal. I\'ve tried to be scientific about it and failed completely, which has never happened to me before.' : 'Shall we? There\'s a crystal at the Kettle nobody\'s measured since the flood.'),
      options: [
        { text: 'I like you too, Ottilie. A great deal.', cond: (g) => canLove(g, 'ottilie'), effect: (g) => { g.setFlag('comp:ottilie:romanceAsked', 1); g.setFlag('comp:ottilie:partner', 1); g.compRapport('ottilie', 10); }, next: 'loveyes' },
        { text: 'I\'m sorry. Not like that.', cond: (g) => canLove(g, 'ottilie'), effect: (g) => g.setFlag('comp:ottilie:romanceAsked', 1), next: 'loveno' },
        { text: 'Lead on.', cond: (g) => !canLove(g, 'ottilie') },
      ],
    },
    loveyes: { text: 'Oh. Oh, good. I had a whole speech for if you said no, and nothing at all for this. Hold my hand, then. For balance. It\'s icy.' },
    loveno: { text: 'That\'s all right. It\'s a good result even if it isn\'t the one I wanted. I\'m used to those.' },
    f1: { text: 'I know. I put it there to see if you\'d notice. You noticed.', effect: (g) => { g.setFlag('comp:ottilie:flirt', 1); g.compRapport('ottilie', 2); }, next: 'menu' },
    f2: { text: 'Five foot. No. I\'m not doing this. Yes, I am. Hold still. Stop smiling, it changes the reading.', effect: (g) => { g.setFlag('comp:ottilie:flirt', 2); g.compRapport('ottilie', 2); }, next: 'menu' },
    f3: { text: 'Careful. I write everything down.', effect: (g) => { g.setFlag('comp:ottilie:flirt', 3); g.compRapport('ottilie', 1); }, next: 'menu' },
    love: { text: (g) => (night(g) ? 'The stars are out. All of them exactly where they should be. So are you.' : 'Hello. I\'ve missed you. You were gone four minutes.'), next: 'menu' },
    ...outfitNodes('ottilie'),
  },
};

// ==================================================================== Tam Reddick
const tam: DialogueTree = {
  start: (g) => (g.flag('comp:tam:gone') ? 'gone' : joined(g, 'tam') ? 'menu' : 'meet'),
  nodes: {
    gone: { text: 'Tam Reddick isn\'t on the quay any more. A fisherman says the Kittiwake took him off one night, and nobody\'s asked after him since.', speaker: 'narrator' },
    meet: { text: 'A young man in a red waistcoat moves three cups on an upturned barrel. Two fishermen watch, their money on the barrelhead. He catches your eye.', speaker: 'narrator', next: 'meet2' },
    meet2: {
      text: 'Find the pea, friend? Two marks gets you four. Your eye\'s as good as theirs. Better, by the look of you.',
      effect: (g) => g.setFlag('comp:tam:met', 1),
      options: [
        { text: '(Watch his hands) It isn\'t under any of them. It\'s in your left hand.', next: 'called' },
        { text: '(Play along and lose two marks)', cond: (g) => g.marks >= 2, next: 'played' },
        { text: '(Walk away)' },
      ],
    },
    called: { text: 'The fishermen look at him. He looks at you, and grins, and gives them back every penny. Then he turns to you.', speaker: 'narrator', effect: (g) => g.compRapport('tam', -2), next: 'called2' },
    called2: { text: 'Well, that\'s my afternoon ruined. Tam Reddick. You\'ve good eyes. Fancy keeping them on me? There\'s a man from the Keys wants a word, and I\'d like to have it standing behind someone large.', next: 'offer' },
    played: { text: 'He takes your two marks with a flourish. Unlucky! You saw, didn\'t you. You saw, and you paid anyway. Who does that?', effect: (g) => { g.addMarks(-2); g.compRapport('tam', 5); }, next: 'offer' },
    offer: {
      text: 'I\'m good company, I can swing a cutlass, and I know every back way out of every inn from here to the Waystation. Take me with you?',
      options: [
        { text: 'Come on, then.', next: 'join' },
        { text: 'Who\'s the man from the Keys?', next: 'keys' },
        { text: 'Not today.' },
      ],
    },
    keys: { text: 'Two summers ago I played cards on the Kittiwake, a Brethren boat out of Saltpenny Key, and I won. You don\'t win on a Brethren boat. They say I owe them three hundred marks for the lesson. So. Are we going?', options: [{ text: 'We\'re going.', next: 'join' }, { text: 'Not today.' }] },
    join: { text: 'You won\'t regret it. You\'ll regret some of it. The good bits.', effect: (g) => { g.setFlag('comp:tam:joined', 1); g.setFlag('comp:tam:part', 1); g.compJoin('tam'); } },
    hello: { text: 'Missed me? Course you did.' },
    bye: { text: 'I\'ll be on the quay, relieving fishermen of the burden of money.' },
    menu: {
      text: (g) => (partner(g, 'tam') ? 'There\'s my favourite person. Don\'t tell anyone, they\'ll want to be it.' : R(g, 'tam') >= 40 ? 'What can I do you for?' : 'Yes, boss?'),
      options: [
        { text: 'How are you doing?', next: 'mood' },
        { text: 'Teach me a card trick.', next: 'trick' },
        { text: 'The man from the Keys. When is he coming?', cond: (g) => part(g, 'tam') === 1 && R(g, 'tam') >= STORY_AT[1] && !g.flag('comp:tam:s2'), next: 's2hook' },
        { text: 'We\'re on the quay, and it\'s dark.', cond: (g) => !!g.flag('comp:tam:s2') && part(g, 'tam') === 1 && active(g, 'tam') && g.compNear(1740, 600, 35) && night(g), next: 's2a' },
        { text: 'You\'ve been quiet. What is it?', cond: (g) => part(g, 'tam') === 2 && R(g, 'tam') >= STORY_AT[2] && !g.flag('comp:tam:s3'), next: 's3hook' },
        { text: 'We\'re on the quay. Got your list?', cond: (g) => !!g.flag('comp:tam:s3') && part(g, 'tam') === 2 && active(g, 'tam') && g.compNear(1740, 600, 35) && !night(g), next: 's3a' },
        { text: '(Flirt) Teach me a trick. A good one.', cond: (g) => !partner(g, 'tam') && R(g, 'tam') >= 25 && flirts(g, 'tam') === 0, next: 'f1' },
        { text: '(Flirt) Buy you a drink?', cond: (g) => !partner(g, 'tam') && R(g, 'tam') >= 25 && flirts(g, 'tam') === 1, next: 'f2' },
        { text: '(Flirt) You\'re better company than you let on.', cond: (g) => !partner(g, 'tam') && R(g, 'tam') >= 25 && flirts(g, 'tam') >= 2, next: 'f3' },
        { text: '(Romance) Come here, you rogue.', cond: (g) => partner(g, 'tam'), next: 'love' },
        ...common('tam'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    mood: { text: (g) => (R(g, 'tam') >= 50 ? 'Honestly? Good. I\'m worried about it. Nothing\'s ever this good for this long without a catch.' : R(g, 'tam') >= 15 ? 'Not bad. Nobody\'s tried to drown me in a week.' : R(g, 'tam') >= 0 ? 'Grand. Skint, but grand.' : 'Me? Fine. You\'re the one with the face on.'), next: 'menu' },
    trick: { text: 'First rule: never look at the hand that\'s moving. Look at the eyes. The eyes always look where the pea is. Second rule: never teach anybody the first rule. Ah.', next: 'menu' },
    s2hook: { text: 'Soon. He\'ll come to Gullmouth after dark; they always do, it\'s a Brethren thing, they think it\'s dramatic. It is dramatic. Be on the quay with me, at night.', effect: (g) => g.setFlag('comp:tam:s2', 1), next: 'menu' },
    s2a: { text: 'A thin man in a good coat waits at the end of the jetty, two more behind him. He doesn\'t look at you; he looks at Tam. "Three hundred, Reddick. Or the Kittiwake takes it out of you, a mark at a time."', speaker: 'narrator', next: 's2b' },
    s2b: {
      text: 'Hesk. Nice coat, Hesk. So this is the man from the Keys.',
      options: [
        { text: '(Pay 300 marks) Here. He owes you nothing now.', cond: (g) => g.marks >= 300, next: 's2pay' },
        { text: 'He won fairly. If you want it, come and take it.', next: 's2face' },
        { text: 'Take him. He\'s nothing to me.', next: 's2sell' },
      ],
    },
    s2pay: { text: 'You did what? Why? I\'d have run. I always run. I\'ll pay you back. Every mark. Probably most of them.', effect: (g) => { g.addMarks(-300); g.compRapport('tam', 15); g.setFlag('comp:tam:debt', 'paid'); }, next: 's2end' },
    s2face: { text: 'Hesk weighs you up for a long moment. Then he shrugs, and walks back down the jetty to his boat. "Another time, Reddick." Tam lets out a breath he must have been holding since summer.', speaker: 'narrator', effect: (g) => { g.compRapport('tam', 10); g.setFlag('comp:tam:debt', 'faced'); }, next: 's2face2' },
    s2face2: { text: 'I\'ve never seen anyone call the Brethren on their own jetty. I\'d like to see it again. From much further away.', next: 's2end' },
    s2sell: { text: 'Tam looks at you, and something in his face shuts like a door. "Right. Course. Course you would." Hesk\'s men take him by the arms, and he goes without a word.', speaker: 'narrator', effect: (g) => { g.compRapport('tam', -80); g.compLeave('tam'); } },
    s2end: { text: 'Drink? I\'m buying. With your money, if you paid. Mine, if you didn\'t. Either way, I\'m buying.', effect: (g) => { g.setFlag('comp:tam:part', 2); g.compStory('tam', 2); } },
    s3hook: { text: 'I\'ve been thinking. Dangerous, I know. Every fisherman on that quay has lost money to me, and every one of them knew, and played anyway because it was something to do. I\'ve a list. I want to pay them back. In daylight, so they see it. Come with me?', effect: (g) => g.setFlag('comp:tam:s3', 1), next: 'menu' },
    s3a: { text: 'Tam goes from boat to boat with his list and a purse. Some of the fishermen laugh. One of them, very old, shakes his hand and won\'t let go of it for a long while.', speaker: 'narrator', next: 's3b' },
    s3b: {
      text: 'Forty-one marks short. Wouldn\'t you know it. Forty-one.',
      options: [
        { text: '(Give 100 marks) Here. Finish it.', cond: (g) => g.marks >= 100, next: 's3give' },
        { text: 'I\'m proud of you, Tam.', next: 's3proud' },
        { text: 'You\'ll be skint by Sunday.', next: 's3skint' },
      ],
    },
    s3give: { text: 'You\'re making a habit of rescuing me. I\'m going to have to start being worth it.', effect: (g) => { g.addMarks(-100); g.compRapport('tam', 12); }, next: 's3end' },
    s3proud: { text: 'Don\'t. No, do. Nobody\'s said that to me since I was nine. It was about a knot.', effect: (g) => g.compRapport('tam', 8), next: 's3end' },
    s3skint: { text: 'I\'ve been skint every Sunday since I was nine. This time I\'ll be skint and honest. Never tried that. Might be fun.', effect: (g) => g.compRapport('tam', 3), next: 's3end' },
    s3end: { text: 'There. Clean hands. Feels strange. Like a coat that fits.', effect: (g) => { g.setFlag('comp:tam:part', 3); g.compStory('tam', 3); }, next: 's3love' },
    s3love: {
      text: (g) => (canLove(g, 'tam') ? 'So. I\'ve folded every hand I ever cared about. Not this one. I\'m all in. On you. ...Say something before I take it back and make a joke about it.' : 'Right. Where next? Somewhere with cards. Honest cards. Mostly honest.'),
      options: [
        { text: 'All in, Tam.', cond: (g) => canLove(g, 'tam'), effect: (g) => { g.setFlag('comp:tam:romanceAsked', 1); g.setFlag('comp:tam:partner', 1); g.compRapport('tam', 10); }, next: 'loveyes' },
        { text: 'I\'m sorry, Tam. Not like that.', cond: (g) => canLove(g, 'tam'), effect: (g) => g.setFlag('comp:tam:romanceAsked', 1), next: 'loveno' },
        { text: 'Somewhere with cards.', cond: (g) => !canLove(g, 'tam') },
      ],
    },
    loveyes: { text: 'Oh, good. Good. I had no idea what my face was going to do if you said no. It\'s doing this. Apparently it does this.' },
    loveno: { text: 'Ha. Well. Good hand, wrong table. No harm done. Some harm done. I\'ll live. Drink?' },
    f1: { text: 'First trick: never look at the hand that\'s moving. Look at me. That\'s it. Keep doing that.', effect: (g) => { g.setFlag('comp:tam:flirt', 1); g.compRapport('tam', 2); }, next: 'menu' },
    f2: { text: 'You buy, I\'ll lose the change. It\'s the most romantic thing I know how to do.', effect: (g) => { g.setFlag('comp:tam:flirt', 2); g.compRapport('tam', 2); }, next: 'menu' },
    f3: { text: 'Careful. I might stop cheating.', effect: (g) => { g.setFlag('comp:tam:flirt', 3); g.compRapport('tam', 1); }, next: 'menu' },
    love: { text: (g) => (night(g) ? 'Stars, a quay, and you. If I\'d known honest life came with this, I\'d have tried it years ago.' : 'In broad daylight? Scandalous. Do it again.'), next: 'menu' },
    ...outfitNodes('tam'),
  },
};

// ==================================================================== Ned Applegarth
const ned: DialogueTree = {
  start: (g) => (joined(g, 'ned') ? 'menu' : 'meet'),
  nodes: {
    meet: {
      text: (g) => (g.flag('comp:ned:met') ? 'You came back! I knew you would. I told the pie man you would. He owes me a pie.' : 'It\'s you. It\'s really you! I\'ve been waiting in this market nine days. Eleven. I\'m Ned Applegarth, and I am, without any question at all, your biggest admirer.'),
      effect: (g) => g.setFlag('comp:ned:met', 1),
      options: [
        { text: 'My what?', next: 'what' },
        { text: 'I don\'t have admirers.', next: 'none' },
        { text: 'Go away.', next: 'goaway' },
      ],
    },
    what: { text: 'Admirer. I\'ve followed everything. Hollin Ford, the Wend, all of it. I keep a book. Look: there\'s you, and there\'s you again, and that one\'s you on a horse. It\'s not a good horse. Would you sign it? Just here, by the horse.', next: 'sign' },
    none: { text: 'You do now! You have one. Me. I\'m your admirer. I keep a book, look. Would you sign it?', next: 'sign' },
    goaway: { text: 'Ha! That\'s exactly what I hoped you\'d say. Short. Like a hero. Would you sign my book? Then I\'ll go away. Then I\'ll come back.', next: 'sign' },
    sign: {
      text: 'He holds out a battered ledger and a pencil that has been chewed to half its length.',
      speaker: 'narrator',
      options: [
        { text: '(Sign it)', effect: (g) => g.compRapport('ned', 5), next: 'signed' },
        { text: '(Sign it with a flourish, and draw a better horse)', effect: (g) => g.compRapport('ned', 8), next: 'horse' },
        { text: 'I\'m not signing anything.', next: 'nosign' },
      ],
    },
    signed: { text: 'Oh. Oh, that\'s lovely. You do your letters like a hero does letters. I\'ll never wash this page.', next: 'offer' },
    horse: { text: 'You drew me a horse. You drew me a HORSE. That\'s a better horse than any horse. I\'m going to cry. I\'m not going to cry. I\'m going to cry a bit.', next: 'offer' },
    nosign: { text: 'Of course. Mystery. Heroes keep themselves to themselves. I\'ll write that down: "keeps themselves to themselves". There.', next: 'offer' },
    offer: {
      text: 'Can I come with you? I won\'t be in the way. I\'ll carry things. I\'ll hold your coat. I\'ll go into towns ahead of you and tell them who\'s coming, so they can get ready. I can fight! A bit. I\'ve read about it.',
      options: [
        { text: 'Fine. Come along, Ned.', next: 'join' },
        { text: 'Have you ever actually held a sword?', next: 'sword' },
        { text: 'Not today.', next: 'later' },
      ],
    },
    sword: { text: 'I\'ve held a ruler. A brass one. It\'s the same shape, more or less. I\'ll learn by watching you. I\'ve been learning by watching you for weeks. Not in a strange way.', next: 'offer' },
    later: { text: 'Today, tomorrow, next year. I\'ll be right here in the market. I\'ll always be here. Or near you. One of those.' },
    join: { text: 'Yes! YES. Sorry. Yes. I\'ll get my things. These are my things. I\'m ready.', effect: (g) => { g.setFlag('comp:ned:joined', 1); g.setFlag('comp:ned:part', 1); g.compRapport('ned', 3); g.compJoin('ned'); } },
    hello: { text: 'You called for me? You called for ME?' },
    bye: { text: 'I\'ll wait in the market. I\'ll tell everybody where you\'ve gone. Should I tell everybody where you\'ve gone? I won\'t. I might.' },
    menu: {
      text: (g) => (R(g, 'ned') >= 40 ? 'Anything. Name it. I\'ve sharpened my pencil.' : 'Yes? Yes! What is it?'),
      options: [
        { text: 'How are you doing, Ned?', next: 'mood' },
        { text: 'Read me something from the book.', next: 'book' },
        { text: 'Ned. You don\'t have to agree with everything I do.', next: 'agree' },
        ...common('ned'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    mood: { text: (g) => (R(g, 'ned') >= 40 ? 'I\'m having the best year of my life. Every year from now on will be measured against this one, and they\'ll lose.' : 'Wonderful. Tired. My feet hurt. Wonderful.') },
    book: { text: (g) => (R(g, 'ned') >= 30 ? '"Day forty. The hero stood on the hill and looked at the sky for a long time. I think about the people they have lost. I don\'t ask. I just stood nearby, in case." That one\'s private. You can have it anyway.' : '"Day nine. The hero ate a pie. Pork, I think. Took the crust off first. Very decisive." I\'m working on the descriptions.') },
    ...outfitNodes('ned'),
    agree: { text: 'I know. I don\'t agree with everything. I just agree with everything you do. That\'s different. That\'s completely different. I think it\'s different.' },
  },
};

// ==================================================================== Dave Kitto
// His story is the quest line in content/fishermanDave.ts (dkQuay to dkBecky): here, meeting him, telling
// him what Becky said, his first lesson, and the day he's ready.
/** How the first lesson went: one for each answer you got right. */
const lessonRight = (g: GameApi) => Number(g.flag('dk:lesson') ?? 0);
const dave: DialogueTree = {
  // David Kitto, for those who had him before Fisherman Dave's story replaced his (owner 2026-11-11): a companion, no story now
  start: () => 'menu',
  nodes: {
    hello: { text: 'Right. Where to?' },
    bye: { text: 'I\'ll be on the quay. You know where.' },
    menu: {
      text: 'What\'s on your mind?',
      options: [
        { text: 'How are you holding up?', next: 'mood' },
        ...common('dave'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    mood: { text: 'Better than I was. Moving helps. My mother always said so. She never sat down in her life.' },
    ...outfitNodes('dave'),
  },
};

// ==================================================================== Fisherman Dave
// His story is data/content/fishermanDave.ts (fdQuest): meeting him (III. The Fisherman), and the stages he speaks
// for (IV and V); after it, his talk, and the Magical Pilgrim Hat: on him or on you.
const fq = (g: GameApi) => g.stage('fdQuest');
const fdave: DialogueTree = {
  start: (g) => {
    const s = fq(g);
    if (s === 'dave') return 'm1';
    if (s === 'trained') return 't1';
    if (s === 'fished') return 'x1';
    if (!joined(g, 'fdave')) return 'drunk';
    return 'menu';
  },
  nodes: {
    drunk: { speaker: 'narrator', text: 'A man with a brown beard and square glasses sits in the door of a net shed that has seen better decades, a bottle between his boots. He waves at you, then at something next to you that isn\'t there, and closes his eyes.' },
    // ---- III. The Fisherman
    m1: { speaker: 'narrator', text: 'The net shed above the slip leans on its neighbour like a drunk on a friend. Inside, among nets nobody has mended in a long time and bottles nobody has thrown out, a man with a brown beard and square glasses sways gently on a stool, though the stool isn\'t moving.', next: 'm2' },
    m2: { text: 'Well, hello there.', next: 'm3' },
    m3: { speaker: 'narrator', text: 'He looks you up and down, slowly, the way a man reads a sign in fog.', next: 'm4' },
    m4: { text: 'You\'re either lost, selling something, or looking for fish. Please don\'t say fish.', options: [{ text: 'Why not?', next: 'm5' }] },
    m5: { text: 'Well, normally I\'d be happy to help a stranger with fish. Good business, fish. Very reliable creatures. But I\'ve had a few too many drinks today, and I don\'t think I\'d be much use to anybody near water.', next: 'm6' },
    m6: { speaker: 'narrator', text: 'He thinks about it.', next: 'm7' },
    m7: { text: 'Actually, I don\'t think I\'d be much use to anybody near anything.', options: [{ text: 'I\'m not here about fishing.', next: 'm8' }] },
    m8: { text: 'Oh.', next: 'm9' },
    m9: { speaker: 'narrator', text: 'An awkward pause.', next: 'm10' },
    m10: { text: 'Well, that\'s unfortunate. I had a whole conversation prepared.', options: [{ text: 'Ford T. Justin sent me.', next: 'm11' }] },
    m11: { text: 'Ford?', next: 'm12' },
    m12: { speaker: 'narrator', text: 'He squints.', next: 'm13' },
    m13: { text: 'What\'d he do now?', options: [{ text: 'He told me about a strange figure that\'s been seen around town. A ghost.', next: 'm14' }] },
    m14: { text: 'A ghost?', options: [{ text: 'He thinks it might be Becky.', next: 'm15' }] },
    m15: { speaker: 'narrator', text: 'His face changes all at once.', next: 'm16' },
    m16: { text: 'Don\'t.', options: [{ text: 'I was just.', next: 'm17' }] },
    m17: { text: 'No. Don\'t come into my house and start talking about Becky like she\'s some sort of town mystery.', next: 'm18' },
    m18: { speaker: 'narrator', text: 'He looks away.', next: 'm19' },
    m19: { text: 'And Ford. Of course it was Ford.', options: [{ text: 'What\'s wrong with Ford?', next: 'm20' }] },
    m20: { text: 'What\'s wrong with Ford? He\'s got a perfectly good mouth and apparently nothing better to do with it than send strangers over here to talk about my dead wife!', next: 'm21' },
    m21: { speaker: 'narrator', text: 'He turns back to you.', next: 'm22' },
    m22: {
      text: 'She wasn\'t some ghost story. She was a person. She was my person.',
      options: [
        { text: 'I was just doing what I was asked.', next: 'm23a' },
        { text: 'I was just trying to help.', next: 'm23b' },
      ],
    },
    m23a: { text: 'Well. I suppose that\'s fair. You\'re not Ford. And you\'re not the one who sent you here.', next: 'm24' },
    m23b: { text: 'Trying to help.', next: 'm23c' },
    m23c: { speaker: 'narrator', text: 'He looks down at his hands.', next: 'm23d' },
    m23d: { text: 'Yeah. I suppose you are. Sorry. I shouldn\'t have taken that out on you.', effect: (g) => g.compRapport('fdave', 2), next: 'm24' },
    m24: { text: 'Look. I know what you\'re saying. And if there\'s even a chance she\'s out there.', next: 'm25' },
    m25: { speaker: 'narrator', text: 'He stops himself.', next: 'm26' },
    m26: { text: 'I don\'t want to get my hopes up. I\'ve done enough of that. But I can\'t just sit here either. I used to be a much better fighter. Before all this. I could handle myself.', next: 'm27' },
    m27: { speaker: 'narrator', text: 'He looks at his hands.', next: 'm28' },
    m28: { text: 'Now I can barely remember what I\'m supposed to do when something tries to kill me.', options: [{ text: 'Then come with me. We can get you back into shape.', next: 'm29' }] },
    m29: { text: 'You\'d do that?', next: 'm30' },
    m30: { speaker: 'narrator', text: 'He considers it, swaying.', next: 'm31' },
    m31: {
      text: 'All right. But I should warn you, I\'m not exactly the man I used to be. And if I fall over, just give me a minute. Sometimes the floor moves.',
      options: [{
        text: '(Fisherman Dave joins you)',
        effect: (g) => {
          g.setFlag('comp:fdave:joined', 1); g.setFlag('comp:fdave:part', 1); g.compRapport('fdave', 5);
          g.setFlag('fd:k0', Number(g.flag('comp_kills:fdave') ?? 0));
          g.setStage('fdQuest', 'train'); g.compJoin('fdave');
        },
        next: 'm32',
      }],
    },
    m32: { text: 'All right. Let\'s see what I\'ve still got. Now, I don\'t remember much about fighting, but I\'m fairly certain the first rule is to hit them before they hit you.', options: [{ text: 'That sounds about right.', next: 'm33' }] },
    m33: { text: 'Good. We\'re already making progress. Just stay close. If I do something strange, it\'s probably intentional.', next: 'm34' },
    m34: { text: 'The lads won\'t use the south road at night. Lights on it, they say, and the grass goes grey. If I\'m going to learn to fight again, it might as well be at something that\'s scaring people.' },
    // ---- IV, done
    t1: { text: 'Well.', next: 't2' },
    t2: { speaker: 'narrator', text: 'He looks at his hands.', next: 't3' },
    t3: { text: 'I didn\'t fall over.', options: [{ text: 'That\'s a good start.', next: 't3b' }, { text: 'That cut in the grass.', next: 't3c' }] },
    t3c: { text: 'I know. Something walked that road with a blade, and everything it touched went grey. I\'d like a drink about it. I\'m not going to have one.', next: 't4' },
    t3b: { text: 'And that cut in the grass, I know. Something walked that road with a blade. I\'m not going to think about it till I\'ve had some air.', next: 't4' },
    t4: { text: 'I think I\'m beginning to remember some of it. Not everything. But enough. And I think we\'ve earned ourselves a little celebration.', options: [{ text: 'What did you have in mind?', next: 't5' }] },
    t5: { text: 'Fishing.', next: 't6' },
    t6: { speaker: 'narrator', text: 'A pause.', next: 't7' },
    t7: { text: 'Obviously.', options: [{ text: 'You\'re feeling better?', next: 't8' }] },
    t8: { text: 'Much better. Fighting is important, sure. But fishing, fishing is something a man can understand. Well, most of the time.', options: [{ text: 'What do you mean?', next: 't9' }] },
    t9: { text: 'Sometimes the fish understand you better than people do. Although I\'ve had some pretty difficult conversations with fish.', options: [{ text: 'I\'m not sure I want to know.', next: 't10' }] },
    t10: {
      text: 'Probably for the best. There\'s a bench at the end of the slip. Becky\'s bench. I haven\'t sat on it since. Three fish off it. You fish, I\'ll supervise.',
      options: [{ text: 'Three fish it is.', effect: (g) => { g.compRapport('fdave', 3); g.setFlag('fd:f0', Number(g.flag('comp_fish:fdave') ?? 0)); g.setStage('fdQuest', 'fish'); } }],
    },
    // ---- V, done
    x1: { text: 'Three fish! Off Becky\'s bench. That\'s a respectable amount of fish.', options: [{ text: 'Are you feeling like yourself again?', next: 'x2' }] },
    x2: { text: 'Not completely. But I feel a little more like the man I used to be.', next: 'x3' },
    x3: { speaker: 'narrator', text: 'He looks out at the water.', next: 'x4' },
    x4: { text: 'Becky would\'ve liked this.', next: 'x5' },
    x5: { speaker: 'narrator', text: 'His face goes serious.', next: 'x6' },
    x6: { text: 'I keep thinking about what Ford said. If there\'s a chance she\'s out there, we shouldn\'t waste it. There\'s someone else we need to speak to. Walter White.', options: [{ text: 'Her father?', next: 'x7' }] },
    x7: { text: 'Yeah. He might know something. And if he doesn\'t.', next: 'x8' },
    x8: { speaker: 'narrator', text: 'He shrugs.', next: 'x9' },
    x9: { text: 'Well, he\'s Walter. He\'ll probably give us something strange anyway. His ranch is north-west of town.', options: [{ text: 'Let\'s go and see Walter.', effect: (g) => { g.compRapport('fdave', 3); g.setStage('fdQuest', 'walter'); } }] },
    // ---- after he's joined
    hello: { text: (g) => (fq(g) === 'done' ? 'Becky says go. She says I\'m under her feet. Where to?' : 'Right. Where to?') },
    bye: { text: (g) => (fq(g) === 'done' ? 'I\'ll be with Becky on the quay. Come by. She\'ll feed you.' : 'I\'ll be in the shed. Knock loudly.') },
    menu: {
      text: (g) => (fq(g) !== 'done' ? 'What\'s on your mind?' : g.flag('fd:abel') === 'told' ? 'Becky went to see Jed Lacey. I held the door. Best thing I\'ve done all year, and all I did was hold a door.' : g.flag('fd:abel') === 'kept' ? 'Things turned out better than I expected. Most days I don\'t think about Jed Lacey at all.' : 'Well, things certainly turned out better than I expected.'),
      options: [
        { text: 'Wear the hat, Dave.', cond: (g) => g.flag('fd:hatOn') === 'player' && g.has('pilgrim_hat'), effect: (g) => { if (g.take('pilgrim_hat')) { g.setFlag('fd:hatOn', 'dave'); g.compOutfit('fdave', String(g.flag('comp:fdave:outfit') ?? 'own')); } }, next: 'hatOn' },
        { text: 'Can I wear the hat for a while?', cond: (g) => g.flag('fd:hatOn') === 'dave', effect: (g) => { g.setFlag('fd:hatOn', 'player'); g.give('pilgrim_hat'); g.compOutfit('fdave', String(g.flag('comp:fdave:outfit') ?? 'own')); }, next: 'hatOff' },
        { text: 'Tell me about Becky.', next: 'aboutB' },
        ...common('fdave'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    hatOn: { text: 'Oh, hello. Hello, hat. I can feel it humming. Is it humming? It\'s humming.' },
    hatOff: { text: 'Take good care of it. It\'s a very important hat. Put it on your head, not your pack, if there\'s anything nasty about: it only works on a head.' },
    aboutB: { text: (g) => (fq(g) === 'done' ? 'She\'s teaching me to mend nets again. I used to be good at it. She says I still am, and then she redoes all of mine when she thinks I\'m not looking.' : 'She laughed at everything I did. Not in a cruel way. Like I was the best joke she\'d ever heard and she didn\'t want it to end. We didn\'t have long. Long enough.') },
    ...outfitNodes('fdave'),
  },
};

const daejon: DialogueTree = {
  start: () => 'menu',
  nodes: {
    hello: { text: 'Lead on. I’ve got nowhere I’d rather be, and that’s a new feeling.' },
    bye: { text: 'I’ll be at Kezia’s stall, pretending to sell floats. Come and find me.' },
    menu: {
      text: (g) => (R(g, 'daejon') < 0 ? 'What is it?' : 'You look like you’ve got something on your mind. Out with it.'),
      options: [
        { text: 'How are you keeping?', next: 'how' },
        { text: 'Tell me about the Gull.', next: 'gull' },
        { text: 'What happens to Penberthy?', cond: (g) => g.flag('dl:end') === 'law' || g.flag('dl:end') === 'his', next: 'pen' },
        ...common('daejon'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    how: { text: (g) => (R(g, 'daejon') < 0 ? 'Free. That’s enough to be going on with. Don’t ask me how I feel about you this week.' : 'I sleep with the window open. Every night. Kezia says I’ll catch my death. I tell her I’ve been closer.'), next: 'menu' },
    gull: { text: 'Nineteen, and hungry, and a man in a good coat said there was a way to eat that didn’t mean the fishing boats at four in the morning. You hold a lamp. That’s all. You hold a lamp, and in the morning there’s wood on the rocks and things in the wood. It took me a year to understand what I was holding the lamp for. Another to stop. I don’t ask anyone to forgive it. I ask them to let me do better.', next: 'menu' },
    pen: { text: 'Morvah read the book out at the assize, every page, every A.P. He sat through it like a man at his own funeral. They gave him the Rock. My old cell, as it happens. I sent him a basket of pilchards. Kezia says that was petty. Kezia’s right.', next: 'menu' },
    ...outfitNodes('daejon'),
  },
};

const disa: DialogueTree = {
  start: () => 'menu',
  nodes: {
    hello: { text: 'Let’s go. Somewhere with a view, ideally. And fried fish. I’m not fussy about the order.' },
    bye: { text: 'I’ll be on the quay, looking at boats I’m not stealing. Come and find me.' },
    menu: {
      text: (g) => (R(g, 'disa') < 0 ? 'What.' : 'Go on. You’ve got the face of somebody with a question.'),
      options: [
        { text: 'How are you keeping?', next: 'how' },
        { text: 'Why didn’t you name anyone?', next: 'name' },
        { text: 'What happened to Bjarke?', cond: (g) => !!g.flag('dm:end'), next: 'bj' },
        ...common('disa'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    how: { text: (g) => (R(g, 'disa') < 0 ? 'Out. Signed in. Counting. That’s how I’m keeping.' : 'I signed Mads’s book on Tuesday with a flourish, and he sighed so hard his hat moved. I think that’s the happiest I’ve been since I was nine.'), next: 'menu' },
    name: { text: 'Because the first thing you learn in a boat is that you don’t let go of the tiller because it’s got hard. I didn’t know he’d sold me. I thought we were all in it together. Turns out you can be loyal to something that isn’t there. I don’t regret it. I regret who it was for.', next: 'menu' },
    bj: { text: (g) => (g.flag('dm:end') === 'watch' ? 'He’s in my old cell, with my mast in the window. I sent him the woodcut of himself the Crier did. They gave him a nose like a figurehead. I’m told he’s furious.' : g.flag('dm:end') === 'take' ? 'Gone. With your hands in his coat on the way out. I haven’t forgotten. I’m still here. Both of those are true.' : 'Gone south, past the Keys. Somebody saw his boat off Conch with a new name on it. He’ll never come back. He’s frightened of me, which is the nicest thing anyone’s ever been.'), next: 'menu' },
    ...outfitNodes('disa'),
  },
};

// ================================================================ Wend
const wend: DialogueTree = {
  start: () => 'menu',
  nodes: {
    hello: { text: 'I\'m ready. I was ready before you asked.' },
    bye: { text: 'I\'ll be at the Door. If I\'m not there, wait. I\'ll have seen you.' },
    menu: {
      text: (g) => (R(g, 'wend') < 0 ? 'Say it.' : 'Yes?'),
      options: [
        { text: 'How are things in the wood?', next: 'how' },
        { text: 'Can you really always tell a lie?', next: 'lie' },
        { text: 'You never said why you were watching the packet.', cond: (g) => R(g, 'wend') >= STORY_AT[1], next: 'pk1' },
        { text: 'What did the ship\'s elder see in your face?', cond: (g) => g.stage('storyWoodRemembers') !== 'done' && R(g, 'wend') >= STORY_AT[1], next: 'am' },
        ...common('wend'),
        { text: 'Nothing. Let\'s go.' },
      ],
    },
    how: { text: 'Fen says the springs by the Door are warm. He\'s put a stone in the bank to mark how high they come. He looks at it every morning, and he doesn\'t tell anyone he looks.', next: 'menu' },
    lie: { text: 'No. Nobody can. You talk faster, mostly, and tell me more than I asked. After forty years of listening for it you get so you can\'t stop hearing it. It spoils most songs.', next: 'menu' },
    pk1: { text: 'Rook sent me. Word had come down that somebody was on the way from the north, and the Corvo were waiting for them. He wanted to know who. I was to follow whoever it was, and come home and say.', next: 'pk2' },
    pk2: { text: 'So I sat on the down for nine days watching boats. Then you got off one, and then the town was on fire.', next: 'pk3', effect: (g) => { if (part(g, 'wend') < 2) g.setFlag('comp:wend:part', 2); } },
    pk3: {
      text: 'Nobody told me to come down that hill. I want you to know which part was the errand.',
      options: [
        { text: 'I\'m glad you told me.', next: 'pk4' },
        { text: 'You could have told me at the fold.', next: 'pk5' },
      ],
    },
    pk4: { text: 'So am I. I\'d been carrying it about.', next: 'menu' },
    pk5: { text: 'You asked, and I told you to ask me something else. That was as near as I could get to it. I\'d known you one night.', next: 'menu' },
    am: { text: 'I don\'t know. I\'ve thought about it a good deal. She looked at me the way you\'d look at a house you used to live in.', next: 'menu' },
    ...outfitNodes('wend'),
  },
};

const TREES: Record<CompanionId, DialogueTree> = { wenna, ottilie, tam, ned, dave, fdave, daejon, disa, wend };
// What they start themselves (data/companionTalks.ts): if they've said they'd like a word, that's what you get when you
// talk to them. Never in front of a story of their own that's under way where you are (fdQuest's stages come first).
for (const id of Object.keys(TREES) as CompanionId[]) {
  const t = TREES[id], first = t.start;
  t.start = (g) => { const at0 = first(g), w = at0 === 'menu' && active(g, id) ? talkWaiting(g, id) : null; return w ? w.id + '.a' : at0; };
  Object.assign(t.nodes, talkNodes(id));
}

/**
 * Their days when they're not with you (the owner's companion brief, 8: companions shouldn't stand frozen when sent
 * home): the hours of their own, walked between, near their home ground. Wenna spars in the Waystation yard and sits
 * out the evening on the benches; Ottilie measures the Kirk floor by day and reads there after; Tam plays cards on the
 * quay of an evening; Ned does sums at the counting-house door; Dave and Fisherman Dave fish off the end of the quay;
 * Daejon helps at Kezia's stall and talks with Hilda after. Each sleeps at home. (Positions sit a step or two off
 * people already standing there, so the site check knows the ground.)
 */
type Slot = NpcDef['schedule'][number];
const day = (from: number, to: number, at: [number, number], face: [number, number], anim: Slot['anim']): Slot => ({ from, to, at, face, anim });
const ROUTINES: Partial<Record<CompanionId, (home: Slot) => Slot[]>> = {
  wenna: (h) => [day(0, 7, h.at, h.face, 'idle'), day(7, 12, [704.0, 580.0], [705.5, 578.5], 'attack'), day(12, 18, h.at, h.face, 'idle'), day(18, 22, [705.0, 569.0], [708, 567.5], 'talk'), day(22, 24, h.at, h.face, 'idle')],
  ottilie: (h) => [day(0, 7, h.at, h.face, 'idle'), day(7, 17, h.at, h.face, 'crouch'), day(17, 22, h.at, [1184.5, 1806.5], 'read'), day(22, 24, h.at, h.face, 'idle')],
  tam: (h) => [day(0, 9, h.at, h.face, 'idle'), day(9, 17, h.at, h.face, 'idle'), day(17, 23, [1746.5, 599.0], [1744.5, 597.5], 'cards'), day(23, 24, h.at, h.face, 'idle')],
  ned: (h) => [day(0, 8, h.at, h.face, 'idle'), day(8, 12, h.at, h.face, 'idle'), day(12, 17, [830.5, 325.0], [832, 323.4], 'read'), day(17, 21, [817.5, 315.0], [815.5, 313.5], 'talk'), day(21, 24, h.at, h.face, 'idle')],
  dave: (h) => [day(0, 5, h.at, h.face, 'idle'), day(5, 12, [1802.5, 599.5], [1806, 599.5], 'fishWait'), day(12, 24, h.at, h.face, 'idle')],
  fdave: (h) => [day(0, 9, h.at, h.face, 'seated'), day(9, 15, [1801.0, 599.5], [1806, 599.5], 'fishWait'), day(15, 24, h.at, h.face, 'seated')],
  disa: (h) => [day(0, 8, h.at, h.face, 'idle'), day(8, 17, h.at, h.face, 'idle'), day(17, 23, [10190.5, 1282.5], [10196.5, 1282.5], 'talk'), day(23, 24, h.at, h.face, 'idle')],
  daejon: (h) => [day(0, 7, h.at, h.face, 'idle'), day(7, 18, h.at, h.face, 'idle'), day(18, 22, [1773.0, 601.5], [1771.4, 600.5], 'talk'), day(22, 24, h.at, h.face, 'idle')],
};
/** Out on a job (data/companionWork.ts) until it's done: not at home either. */
const working = (g: GameApi, id: CompanionId) => { const j = g.flag(`comp:${id}:job`) as { t1: number } | undefined; return !!j && Date.now() < j.t1; };

export const COMPANION_CONTENT: RegionContent = {
  id: 'companions',
  // Each waits at home until they join you, and whenever you send them back
  npcs: (Object.keys(COMPANIONS) as CompanionId[]).map((id): NpcDef => {
    const c = COMPANIONS[id];
    return {
      id: 'comp_' + id, name: c.name, title: c.title, look: c.look, land: c.home.land,
      // (Dave, until somebody gives him a reason to get up in the morning)
      ...(id === 'fdave' ? { sways: (g: GameApi) => ['', 'ford', 'dave'].includes(String(g.stage('fdQuest') ?? '')) } : {}),
      // (Fisherman Dave on the stool in his net shed)
      schedule: (() => { const home: Slot = { from: 0, to: 24, at: c.home.at, face: c.home.face, anim: id === 'fdave' ? 'seated' : 'idle' }; return ROUTINES[id]?.(home) ?? [home]; })(),
      barks: [],
      // (not when they've gone for good: Tam taken off the quay, or anyone who died in the main story)
      // (Ned only once your name has got about: level 15)
      when: (g) => g.compActive() !== id && !g.flag(`comp:${id}:house`) && !working(g, id) && !(id === 'tam' && g.flag('comp:tam:gone')) && !g.flag(`comp:${id}:dead`) && !g.flag(`comp:${id}:hurt`) && (id !== 'ned' || g.level('melee') >= 15)
        // (David Kitto only for those who had him before Fisherman Dave's story replaced his; owner 2026-11-11)
        && (id !== 'dave' || !!g.flag('comp:dave:joined'))
        // (Daejon only once he's off the Rock and his name is clear, or bought: data/content/daejon.ts)
        && (id !== 'daejon' || !!g.flag('comp:daejon:joined'))
        // (Disa only once she's off the Wreck Bar: data/content/disa.ts)
        && (id !== 'disa' || !!g.flag('comp:disa:joined'))
        // (Wend only once she's thrown in with you at the Door: data/content/actSevenE.ts)
        // (and not while she's at the carved oak with the rest of them: actSevenF.ts)
        && (id !== 'wend' || (!!g.flag('comp:wend:joined') && (!at(g, 'storyWoodRemembers') || at(g, 'storyWoodRemembers') === 'done'))),
    };
  }),
  dialogue: Object.fromEntries((Object.keys(TREES) as CompanionId[]).map((id) => ['comp_' + id, TREES[id]])),
};
export { TREES as COMPANION_TREES };
