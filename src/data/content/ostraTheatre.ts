import type { DNode, DOption, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { STEPS } from '../../world/ostra';

// OSTRA'S THEATRE: the Festival of Plays and "The Fourth Play" (docs/SERRA_CITIES.md, build step 4). The theatre, its
// stage and the stage building are in world/sites.ts (ostraTheatre).
//
// The Festival of Plays: Mena, who runs it, seats you for tonight's play, one of three in turn by the day: The Goat
// Who Was Drawn (a comedy about the Lot), The Two Keepers (the old tragedy of the Lamp) and The Banker's Wedding (Ambry,
// mocked). At three moments you heckle: one heckle fits the moment and the players play to it, one falls flat, one
// gets you hissed. Two that land and the crowd is yours, and the players change the ending. Winning the crowd pays
// once a day.
//
// osPlay (Mena), "The Fourth Play": the fourth night belongs to Kossa Vela's last play, The Bridegroom. Kossa died at
// midwinter, and the last act is missing from her box in the players' rooms.
//   'archive'  Sabe: the archive's fair copy has the last act cut out with a knife. Pirro read it a month ago.
//   'pirro'    Pirro, the leading man: forty years ago he ran away to sea on the morning he was to marry Kossa. The
//              last act is the bridegroom coming home and the bride forgiving him, in front of the city, and he can't
//              say it. Play it as written ('kossa'), write his own ending ('own'), or put the pages in the archive
//              unplayed ('kept').
//   'night'    Mena: the fourth night. Kossa's ending is played with your heckles; his own is watched.
//   'back'     Pirro, after: the last word.
const Q = 'osPlay';
const A = STEPS[2].h;
const MENA: [number, number] = [2911.5, 6136.5];   // in the orchestra, facing the seats
const PIRRO: [number, number] = [2920.5, 6146.5];  // in the players' rooms behind the stage
const YSA: [number, number] = [2920.5, 6134.5];    // the next room along, learning her lines

const LOOK = {
  mena: { frame: 'f' as const, skin: '#c89070', hair: '#c8c0b8', hairStyle: 5, eyes: '#3a3a2e', tunic: '#6a2a3a', trim: '#c8a040', trousers: '#3a2a2e', boots: '#2a1e14', earring: '#d8b04a', lashes: true, build: 1.0, age: 0.65 },
  pirro: { skin: '#c8946a', hair: '#e8e4dc', hairStyle: 1, facial: 1, eyes: '#4a4a3e', tunic: '#e8e2d4', trim: '#2c5a92', trousers: '#4a4640', boots: '#3a2a1e', build: 1.05, age: 0.75 },
  ysa: { frame: 'f' as const, skin: '#d8a07a', hair: '#2a1e18', hairStyle: 4, eyes: '#3a2e22', tunic: '#e8e4da', trim: '#9a3a2a', trousers: '#4a3e2e', boots: '#3a2a1e', lashes: true, build: 0.85, age: 0.2 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'os_mena', name: 'Mena', title: 'Mistress of the Festival', look: LOOK.mena, schedule: stand(MENA, [MENA[0] - 6, MENA[1]], A),
    barks: ['Four plays, four nights.', 'Heckle all you like. They’re paid to answer.', 'Seats from the third bell.'] },
  { land: 'serra', id: 'os_pirro', name: 'Pirro', title: 'The Lamp Players', look: LOOK.pirro, schedule: stand(PIRRO, [PIRRO[0] - 3, PIRRO[1]], A + 2),
    barks: ['Fifty years on that stage.', 'Mind the trap. It sticks.', 'Breathe from the belly. No, lower.'] },
  { land: 'serra', id: 'os_ysa', name: 'Ysa', title: 'The Lamp Players', look: LOOK.ysa, schedule: stand(YSA, [YSA[0] - 3, YSA[1]], A + 2),
    barks: ['“Forty years, and not a letter.” No. “Forty years.” Pause. “And not a letter.”', 'The wig itches.', 'Pirro says I shout.'] },
];

// ---- The Festival: tonight's play, heckles, and the crowd
const dayNo = () => Math.floor(Date.now() / 86400000);
const today = () => String(dayNo());
const score = (g: GameApi) => Number(g.flag('fp:score') ?? 0);
const land = (g: GameApi) => g.setFlag('fp:score', score(g) + 1);
/** A heckle: the line you call out, and where the play goes from it. */
const heckle = (text: string, next: string, lands = false): DOption => ({ text, next, effect: lands ? land : undefined });

interface Play { id: string; name: string; open: string; beats: { stage: string; hit: [string, string]; flat: [string, string]; hiss: [string, string] }[]; won: string; lost: string }
const PLAYS: Play[] = [
  { id: 'goat', name: 'The Goat Who Was Drawn',
    open: 'Tonight it’s The Goat Who Was Drawn, the comedy every Shelver child knows by heart. The theatre is full to the top row, and half of it is eating.',
    beats: [
      { stage: 'A shepherd in a false beard drags a goat on a rope into the Lot hall. The Officer pulls a tile from the Stone, reads it, and reads it again. It’s the goat’s.',
        hit: ['Give it the harbour! It can’t do worse!', 'The Officer turns and looks straight at the back rows, where the real Warden of the Harbour is sitting, and says, “It could hardly do worse.” The theatre roars.'],
        flat: ['Baa!', 'A few people laugh. Mostly at you.'],
        hiss: ['Get on with it!', 'Two hundred heads turn round to look at you. Somebody throws a fig stone.'] },
      { stage: 'The goat is sworn in as Keeper of the Weights. On its first morning it eats the dues book, page by page, while the clerk weeps.',
        hit: ['Best thing that ever happened to that book!', 'The clerk on stage stops weeping and peers into the crowd. “Someone in the twelfth row agrees with the goat.” Applause, and a cheer from the quay end.'],
        flat: ['Somebody stop it!', 'Nobody on stage does. That’s the joke. A woman beside you explains it to you.'],
        hiss: ['Eat the clerk next!', 'Too far. The clerk is played by somebody’s nephew. A low noise goes round the bowl.'] },
      { stage: 'The year is up. The Assembly must vote on whether the goat’s tile goes back in the Stone. The water clock on stage is a bucket with a hole in it.',
        hit: ['Draw it again!', 'The Officer reaches into the Stone without looking, and pulls out, of course, the goat. The bucket runs dry, and the theatre is on its feet.'],
        flat: ['Vote!', 'They do. It was always going to be a vote. You’ve told a Shelver audience the rules of the Assembly.'],
        hiss: ['Send it to Ambry!', 'The Pella bank has a table in the Agora and its man is in row four. Nobody laughs, so that he can hear them not laughing.'] },
    ],
    won: 'The players change the end for you. The Assembly makes the goat a citizen for life, and the goat bows to the crowd. It has been trained to. People throw flowers, and the goat eats them.',
    lost: 'The play ends as it always does: the goat goes back up the Shelves, and the shepherd says the Stone knows best. Kind applause, and the crowd goes looking for supper.' },
  { id: 'keepers', name: 'The Two Keepers',
    open: 'Tonight it’s The Two Keepers, the oldest tragedy the Lamp Players have. The theatre is quieter than you’ve ever heard four thousand people be.',
    beats: [
      { stage: 'Two old women meet on the temple steps at midnight, each carrying a jar of oil. Each says it’s her family’s night to keep the Lamp. Behind them, the Lamp burns low.',
        hit: ['The Lamp! Look at the Lamp!', 'The elder keeper glances over her shoulder, and her voice drops to almost nothing. The front rows lean forward.'],
        flat: ['Share it!', 'Someone behind you says “Shh.” Then someone else does.'],
        hiss: ['Fight! Fight!', 'In a tragedy? The old man beside you picks up his cushion and moves along the row.'] },
      { stage: 'The younger keeper pours her oil on the steps rather than let the elder pour hers in. The flame gutters.',
        hit: ['Don’t do it!', 'She stops with the jar half tipped and stares out into the dark where you’re sitting. “Who said that?” It isn’t in the play.'],
        flat: ['Waste of good oil!', 'A big laugh, the wrong kind. The actor waits for it to finish before she goes on.'],
        hiss: ['Let it go out!', 'A hiss runs round the whole bowl, row by row, like the sea coming up the shingle.'] },
      { stage: 'The flame is a blue bead on the wick. The elder keeper has one cupful of oil left. The younger has none.',
        hit: ['Together! Pour it together!', 'The two women look at each other for a long time. The elder holds out the cup, and the younger puts her hand under it.'],
        flat: ['Run for more!', 'There is no more. Everyone in Ostra knows there’s no more. That’s the story.'],
        hiss: ['Too late!', 'The woman in front of you turns round. She doesn’t say anything. She doesn’t need to.'] },
    ],
    won: 'The players change the end for you. The two keepers pour the last cupful in together, and the flame stands up on the wick. The theatre stands up with it. In the front rows, old Shelvers are crying into their sleeves.',
    lost: 'The flame goes out, as it does in the old play, and the two women stand in the dark until the torches round the top of the bowl are lit. It is the saddest thing you have seen in a theatre.' },
  { id: 'banker', name: 'The Banker’s Wedding',
    open: 'Tonight it’s The Banker’s Wedding. The Ambry merchants in the good seats have come anyway, which the Shelvers consider brave.',
    beats: [
      { stage: 'A banker from Ambry, in a velvet hat so tall it hits the stage building, kneels to a Shelver widow. He gazes past her the whole time, at her olive grove.',
        hit: ['She’s over here!', 'The banker swings round on his knees to face the widow, and his hat swings round a moment later and knocks him flat.'],
        flat: ['Nice hat!', 'It is a nice hat. Everyone agrees. It doesn’t help.'],
        hiss: ['Marry me instead!', 'The widow looks you up and down, and so does all of Ostra. Then she says “No,” and gets the biggest laugh of the night.'] },
      { stage: 'The banker reads out the marriage contract. It runs to eleven pages, and the olive grove is on every one.',
        hit: ['What’s the rate?', 'The banker stops, licks a finger, and says, “For you? Twelve in the hundred.” The bowl howls. In row four, a real Ambry banker laughs louder than anyone.'],
        flat: ['Read faster!', 'He does, very fast, for a page. It’s funnier than you’d hoped, but nobody knows it was you.'],
        hiss: ['Sign it!', 'Sign it? A Shelver audience cheering on a contract with Ambry? The woman next to you takes back her almonds.'] },
      { stage: 'At the altar the widow hesitates. The goatherd who has carried her water up the steps for thirty years is standing at the back with a goat.',
        hit: ['Marry the goatherd!', 'The widow turns, slowly, and the goatherd drops his hat. The goat, who has done this a hundred times, walks up the aisle on its own.'],
        flat: ['Marry the goat!', 'It’s been said before. Every night, by somebody. Never by anyone sober.'],
        hiss: ['Take the money!', 'You can hear the hiss from the harbour. Ketta will tell you so tomorrow.'] },
    ],
    won: 'The players change the end for you. The widow marries the goatherd, keeps the grove, and gives the banker a jar of olives for his trouble. He eats one, stone and all, and bows.',
    lost: 'The widow marries the banker, as written, and the last scene is the grove being cut down for a counting house. The Shelvers clap as if they’ve been told bad news, which they have.' },
];
const playToday = (): Play => PLAYS[dayNo() % PLAYS.length];

/** The nodes of a play's evening: the opening, three beats with three heckles each, the answers, and the two endings. */
function playNodes(p: Play, pre: string, after: (g: GameApi, won: boolean) => void, wonText?: string, lostText?: string, noWalk = false): Record<string, DNode> {
  const n: Record<string, DNode> = {};
  n[`${pre}0`] = { speaker: 'narrator', text: p.open, next: `${pre}b0`, effect: (g) => g.setFlag('fp:score', 0), noWalk };
  p.beats.forEach((b, i) => {
    const next = i < p.beats.length - 1 ? `${pre}b${i + 1}` : `${pre}end`;
    // the three heckles in a different order at each beat, so the one that lands is never in the same place
    const calls = [heckle(b.flat[0], `${pre}f${i}`), heckle(b.hit[0], `${pre}h${i}`, true), heckle(b.hiss[0], `${pre}s${i}`)];
    const r = (i + p.id.charCodeAt(0)) % 3;
    n[`${pre}b${i}`] = { speaker: 'narrator', text: b.stage, options: [...calls.slice(r), ...calls.slice(0, r), { text: 'Say nothing.', next }] };
    n[`${pre}h${i}`] = { speaker: 'narrator', text: b.hit[1], next };
    n[`${pre}f${i}`] = { speaker: 'narrator', text: b.flat[1], next };
    n[`${pre}s${i}`] = { speaker: 'narrator', text: b.hiss[1], next };
  });
  n[`${pre}end`] = { speaker: 'narrator', text: (g: GameApi) => (score(g) >= 2 ? wonText ?? p.won : lostText ?? p.lost), options: [
    { text: 'Go down to the orchestra.', effect: (g) => { const won = score(g) >= 2; g.setFlag('fp:score', 0); after(g, won); } },
  ] };
  return n;
}

// ---- The Bridegroom, the fourth night (osPlay with Kossa's ending)
const BRIDEGROOM: Play = { id: 'bride', name: 'The Bridegroom',
  open: 'The fourth night: Kossa Vela’s last play. The theatre is full, the steps between the rows too. Mena has kept you a seat in the front row, as Pirro asked.',
  beats: [
    { stage: 'In the last act, Pirro comes on as the old bridegroom, forty years late, with a sea bag over his shoulder. He stops at the edge of the stage and doesn’t say his first line.',
      hit: ['Go on, Pirro.', 'You don’t shout it. You don’t need to, in the front row. He looks down at you, and puts the bag down, and starts.'],
      flat: ['Line!', 'The prompter gives it to him from behind the door, twice. He knows the line. That isn’t what’s wrong.'],
      hiss: ['Louder!', 'The front rows turn and glare. Pirro hasn’t said anything yet for you to hear.'] },
    { stage: 'The bride, played by a girl of nineteen in a grey wig, asks him where he’s been. He tells her: the sea, the Keys, the ice. It’s in the play. Then he goes on past the end of the speech, and the girl doesn’t know what to do.',
      hit: ['Let him talk.', 'The girl hears you, and sits down on the edge of the stage beside him, and lets him. Nobody in four thousand moves.'],
      flat: ['That’s not in it!', 'Somebody in the next row whispers that you’re right. It doesn’t matter. He stops.'],
      hiss: ['Get to the wedding!', 'Four thousand Shelvers hiss at you at once. It sounds like the sea in the cove.'] },
    { stage: 'The last line of the play is the bride’s: she forgives him. The girl in the grey wig looks at Pirro and can’t say it.',
      hit: ['She wrote it for you, Pirro.', 'The girl takes Pirro’s hand and says Kossa’s last line. Pirro says the one after it, which isn’t in the play: “I know.”'],
      flat: ['Say it!', 'She tries. Nothing comes. Pirro pats her hand, the way a man calms a horse.'],
      hiss: ['Forget him!', 'Someone in the second row stands up and walks out. Then she comes back, because she wants to see the end.'] },
  ],
  won: '', lost: '' };
const BRIDE_WON = 'The theatre doesn’t clap. It stands up, row on row, all the way to the top, without a sound. Then it claps, and it goes on for as long as the water clock would take to empty.';
const BRIDE_LOST = 'The girl can’t say it, so Pirro says it for her, in Kossa’s words, to nobody. Then he picks up his sea bag and walks off. The theatre stands up anyway, and stays standing until the torches are lit.';

const menaNodes: Record<string, DNode> = {
  hi: { text: (g: GameApi) => `Mena. I run the Festival: four plays, four nights, every season, and the Assembly pays for the oil. Tonight it’s ${playToday().name}.${g.flag('fp:day') === today() ? ' You’ve won one crowd today. Come back tomorrow for the purse.' : ''}`, options: [
    ...PLAYS.map((p, i): DOption => ({ text: 'Find me a seat for tonight.', cond: () => dayNo() % PLAYS.length === i, next: `fp${p.id}0` })),
    { text: 'How does the heckling work?', next: 'how' },
    { text: 'Good day.' },
  ] },
  how: { text: 'You shout, and they answer. That’s the Festival. Shout the right thing at the right moment and the crowd’s with you, and when the crowd’s with you the players change the ending to please it. Shout the wrong thing and you’ll hear about it. We hiss here. We’re proud of our hissing.', next: 'hi' },
  // The Fourth Play
  mp1: { speaker: 'narrator', text: 'In the round floor at the foot of the theatre a grey-haired woman in a wine-red mantle is pacing out the steps of a dance with her lips moving. She stops halfway through a turn when she sees you.', next: 'mp2' },
  mp2: { text: 'Mena. I run the Festival. You’ve the look of someone people bring their troubles to, and I have one. The fourth night belongs to Kossa Vela’s last play, The Bridegroom. Kossa died at midwinter. I promised her it would be played.', next: 'mp3' },
  mp3: { text: 'The last act is gone. Out of her box in the players’ rooms, and that box is locked. Two keys. One’s mine. The other is Pirro’s, our leading man, and Pirro has never stolen anything but a scene.', next: 'mp4' },
  mp4: { text: 'Kossa put a fair copy of every play she wrote in the archive. If the archive still has the last act, we’ll play from that. Will you go up and ask Sabe Orrin? He won’t let me in. I once played his mother in a farce.', options: [
    { text: 'I’ll ask at the archive.', effect: (g) => g.setStage(Q, 'archive') },
    { text: 'Not now.' },
  ] },
  mpWait: { text: (g: GameApi) => (at(g, Q) === 'archive' ? 'The archive is on the High Town, south of the stair head. Up the Lamp Stair from here and turn left at the top of the fourth flight.'
    : 'Pirro is in the players’ rooms behind the stage, learning a part he’s known for a month. The players’ door is round the back of the stage building, up two steps.') },
  // the fourth night
  mn1: { text: (g: GameApi) => (g.flag(Q) === 'own'
    ? 'Pirro has written his own last act. He won’t show it to me. He says I’ll see it with everyone else. Take your seat.'
    : 'It’s tonight. Kossa’s ending, as she wrote it. Pirro asked for you in the front row. He says he needs somebody there who knows.'), options: [
    { text: 'Take your seat.', cond: (g: GameApi) => g.flag(Q) === 'own', next: 'own1' },
    { text: 'Take your seat.', cond: (g: GameApi) => g.flag(Q) !== 'own', next: 'bp0' },
  ] },
  own1: { speaker: 'narrator', text: 'The fourth night: Kossa Vela’s last play, with a last act by Pirro. The bridegroom comes home with his sea bag, forty years late, and the bride asks where he’s been. He tells her.', next: 'own2' },
  own2: { speaker: 'narrator', text: 'Then he picks the bag up again and goes back to the sea, and the bride watches him go. That’s the end. The crowd claps the way you clap for a play you don’t quite understand. Pirro bows once and goes straight off.', options: [
    { text: 'Go round to the players’ rooms.', effect: (g) => g.setStage(Q, 'back') },
  ] },
  mpAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'kept') return 'We played The Two Keepers on the fourth night instead. Nobody complained. Kossa’s last act is in a box in the archive. I go and look at the box sometimes.';
    if (f === 'own') return 'People still argue about Pirro’s ending at the fish market. That’s more than most last acts get. Kossa would have hated it and been jealous.';
    return 'The Bridegroom goes into the Festival every season now, for as long as Pirro can stand up. Ysa wants the part when he can’t. She’ll be good at it.';
  }, next: 'hi' },
};
for (const p of PLAYS) Object.assign(menaNodes, playNodes(p, `fp${p.id}`, (g, won) => {
  if (won && g.flag('fp:day') !== today()) { g.setFlag('fp:day', today()); g.addMarks(20); g.toast('The crowd was yours: 20 marks from the Festival’s purse.'); }
}, undefined, undefined, true)); // a night out, not a quest: the walker reads the opening and stops
Object.assign(menaNodes, playNodes(BRIDEGROOM, 'bp', (g, won) => { g.setFlag('osPlay:crowd', won ? 1 : 0); g.setStage(Q, 'back'); }, BRIDE_WON, BRIDE_LOST));

const mena: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'mp1';
    if (s === 'archive' || s === 'pirro') return 'mpWait';
    if (s === 'night') return 'mn1';
    if (s === 'done') return 'mpAfter';
    return 'hi';
  },
  nodes: menaNodes,
};

// ---- Pirro, in the players' rooms
const pirroNodes: Record<string, DNode> = {
  pr1: { speaker: 'narrator', text: 'The players’ rooms are hung with costumes: a goat’s head, a banker’s hat, two grey wigs. An old man with a white beard sits on a trunk with a bundle of pages on his knees. He doesn’t hide them.', next: 'pr2' },
  pr2: { text: 'Sabe sent you. Sabe keeps a list of everyone who reads anything. Yes, I cut it out of his copy, and I took it out of her box. Pirro. Fifty years on that stage. Sit down.', next: 'pr3' },
  pr3: { text: 'Forty years ago I was to marry Kossa Vela. On the morning of it, I went down to the harbour instead and signed on a ship for the Keys. I was twenty-six and I was frightened, and that’s the whole of it.', next: 'pr4' },
  pr4: { text: 'I came back six years later. She was writing plays by then. She never said one word to me about it. Forty years, in the same theatre, and not one word. I thought that was her answer.', next: 'pr5' },
  pr5: { text: 'Then she leaves me this. The bridegroom comes home and the bride forgives him, in front of the whole city, and I’m to say it back to a girl of nineteen in a grey wig. She said it to everyone but me.', next: 'pr6' },
  pr6: { text: 'So. What do I do with it? You tell me. You’ve no part in this.', options: [
    { text: 'Play it as she wrote it. She meant you to hear it.', next: 'prKossa',
      moral: { id: 'osPlay:kossa', a: 2, tr: { compassion: 2, courage: 1 }, npc: { os_pirro: 10, os_mena: 15 } } },
    { text: 'Write your own last act. It’s your story too.', next: 'prOwn',
      moral: { id: 'osPlay:own', a: 1, tr: { compassion: 1 }, npc: { os_pirro: 15, os_mena: -10 } } },
    { text: 'Put the pages in the archive. Nobody has to play them.', next: 'prKept',
      moral: { id: 'osPlay:kept', a: 0, tr: { compassion: 1 }, npc: { os_pirro: 5, os_mena: -15, os_sabe: 10 } } },
  ] },
  prKossa: { text: 'She meant me to hear it. Yes. Well. I’ll play it on the fourth night if you sit in the front row, where I can see you. I need one person out there who knows what it is.', options: [
    { text: 'I’ll be there. Tell Mena.', effect: (g) => { g.setFlag(Q, 'kossa'); g.setStage(Q, 'night'); } },
  ] },
  prOwn: { text: 'My own. Yes. I know how it ends. It ends with him going. I’ve known that for forty years. Tell Mena I’ll have it by the fourth night, and she’s not to read it first.', options: [
    { text: 'I’ll tell her.', effect: (g) => { g.setFlag(Q, 'own'); g.setStage(Q, 'night'); } },
  ] },
  prKept: { speaker: 'narrator', text: 'He gives you the pages. He keeps hold of them a moment longer than he needs to. At the archive Sabe Orrin writes them into the register without a word, and puts them in a box of their own. On the fourth night the Lamp Players play The Two Keepers.', options: [
    { text: 'Go back to Pirro.', effect: (g) => { g.setFlag(Q, 'kept'); g.setStage(Q, 'back'); } },
  ] },
  prBack: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'kept') return 'In a box in the archive, where anybody can read it on any day but a Lot day. I won’t. I know what it says. It’s enough that it’s there.';
    if (f === 'own') return 'You saw it. He goes. That’s the true one. Hers was the kind one. I’ve never been able to tell which is better, and now I never have to.';
    return Number(g.flag('osPlay:crowd') ?? 0)
      ? '“I know.” I said “I know.” Fifty years on that stage and I made up a line on the last night of the Festival. Kossa would have cut it. Then she’d have put it back.'
      : 'I said her line to an empty stage, and four thousand people stood up for a dead woman’s last word. That’s the theatre. It doesn’t care if you get through it.';
  }, next: 'prBack2' },
  prBack2: { text: 'Here. Mena pays the company out of the Festival’s purse, and you were company tonight. Now go away and let an old man take his beard off.', options: [
    { text: 'Take it.', effect: (g) => { g.addMarks(60); g.setStage(Q, 'done'); } },
  ] },
  prWait: { text: (g: GameApi) => (g.flag(Q) === 'own' ? 'I’m writing. Go and tell Mena it’s coming. Go away.' : 'The front row. Where I can see you. Go and tell Mena.') },
  prHi: { text: 'Pirro, of the Lamp Players. Fifty years on that stage. I’ve been a goat, a banker, both keepers and once, regrettably, a wedding cake.' },
  prAfter: { text: (g: GameApi) => (g.flag(Q) === 'kept' ? 'Still here. Still a goat on Tuesdays. Sit down, if you like.' : 'Still here. They want The Bridegroom again next season. We’ll see who’s standing.') },
};
const pirro: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'pirro') return 'pr1';
    if (s === 'night') return 'prWait';
    if (s === 'back') return 'prBack';
    if (s === 'done') return 'prAfter';
    return 'prHi';
  },
  nodes: pirroNodes,
};

const ysa: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g: GameApi) => (at(g, Q) === 'done' && g.flag(Q) === 'kossa'
      ? 'Ysa. I played the bride on the fourth night. I couldn’t say the line. Then I did. I’ll never be that good again, and I’m nineteen.'
      : 'Ysa. I’m the bride, if there’s a last act. And the younger keeper, and the widow, and the back half of the goat on Tuesdays.') },
  },
};

// ---- Sabe Orrin's part (data/content/ostra.ts has his tree; this adds the Fourth Play to it)
export const SABE_PLAY_NODES: Record<string, DNode> = {
  spl1: { speaker: 'narrator', text: 'Sabe Orrin finds Kossa Vela’s plays without looking: a shelf of them, each tied with a blue cord. He unties The Bridegroom, turns to the end, and stops.', next: 'spl2' },
  spl2: { text: 'Cut. Look, a knife, very neat, close to the stitching. The whole of the last act. In my archive. Wait.', next: 'spl3' },
  spl3: { speaker: 'narrator', text: 'He opens the register on his desk and runs a finger up the column of names.', next: 'spl4' },
  spl4: { text: 'The Bridegroom, read the twelfth of last month, by Pirro of the Lamp Players. Nobody else since she brought it in. Fifty years I’ve let him in here. Go and ask him what he’s done with my pages.', options: [
    { text: 'I’ll find Pirro.', effect: (g) => g.setStage(Q, 'pirro') },
  ] },
  splWait: { text: 'Pirro is in the players’ rooms behind the stage. Tell him I want my pages back. Tell him nicely. He’s old.' },
};
/** Where Sabe's tree opens for the Fourth Play (undefined: his own start). */
export const sabePlayStart = (g: GameApi): string | undefined => (at(g, Q) === 'archive' ? 'spl1' : at(g, Q) === 'pirro' ? 'splWait' : undefined);

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Fourth Play', region: 'shelves', depth: 'quest',
    notes: (g, s) => {
      if (s === 'archive') return 'Mena runs Ostra’s Festival of Plays. The fourth night belongs to Kossa Vela’s last play, The Bridegroom, but the last act is missing from Kossa’s locked box in the players’ rooms. Only Mena and Pirro, the leading man, have keys. Kossa left a fair copy of every play in the archive; I should ask Sabe Orrin.';
      if (s === 'pirro') return 'The archive’s copy of The Bridegroom has the last act cut out. The register says Pirro read it a month ago, and nobody since. I should find Pirro in the players’ rooms behind the stage.';
      if (s === 'night') return g.flag(Q) === 'own' ? 'Forty years ago Pirro ran away to sea on the morning he was to marry Kossa Vela. Her last act has the bride forgive him. He’s writing his own ending instead. I should tell Mena and watch the fourth night.'
        : 'Forty years ago Pirro ran away to sea on the morning he was to marry Kossa Vela. Her last act has the bride forgive him, and he’ll play it as she wrote it if I sit in the front row. I should tell Mena and take my seat.';
      if (s === 'back') return g.flag(Q) === 'kept' ? 'Pirro gave me Kossa’s last act and it’s in the archive now, unplayed. I should go back to Pirro.' : 'The fourth night is over. I should go round to the players’ rooms and see Pirro.';
      const f = g.flag(Q);
      return f === 'kept' ? 'Kossa Vela’s last act is in a box in Ostra’s archive. The Bridegroom has never been played to the end.'
        : f === 'own' ? 'Pirro played his own last act on the fourth night: the bridegroom goes back to sea.'
          : 'Pirro played Kossa Vela’s last act on the fourth night, as she wrote it.';
    },
    objectives: (_g, s) => (s === 'archive' ? [{ text: 'Ask Sabe Orrin at the archive for Kossa’s fair copy', marker: 'os_sabe' }]
      : s === 'pirro' ? [{ text: 'Find Pirro in the players’ rooms', marker: 'os_pirro' }]
        : s === 'night' ? [{ text: 'Tell Mena, and watch the fourth night', marker: 'os_mena' }]
          : s === 'back' ? [{ text: 'See Pirro in the players’ rooms', marker: 'os_pirro' }] : []),
    marks: (_g, s): Marks => (!s ? { os_mena: '!' } : s === 'archive' ? { os_sabe: '?' } : s === 'pirro' ? { os_pirro: '?' } : s === 'night' ? { os_mena: '?' } : s === 'back' ? { os_pirro: '?' } : {}),
    walk: { cast: ['os_mena', 'os_sabe', 'os_pirro', 'os_ysa'] },
  },
};

export const OSTRA_THEATRE_CONTENT: RegionContent = {
  id: 'ostraTheatre', npcs, quests,
  dialogue: { os_mena: mena, os_pirro: pirro, os_ysa: ysa },
};
