import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { RUNS, SHEET_LINE, sheetsOut, WASH, WASH_JETTY } from '../washing';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE NIGHT WASHING (docs/CONTINENT3.md "Side activities": Cane Coast smuggling; the rowing is game/NightWash.ts, the runs data/washing.ts).
//
//   nwSheets, "Three White Sheets". Dorcas Marsh takes in washing by day, and at night she sends salt and sugar out to the isles that can't pay
//     Ambry's duty on it, in a laundry basket, past seven customs galleys. Three white sheets go on the line when there's a boat out. Captain Joost
//     Verbeek of the customs worked out what the sheets meant twenty-two years ago and has never sent a galley after her, because his first week he
//     put his lamps out to be clever and ran down a skiff with a boy in it, and when he went to ask who the boy was, she told him there wasn't one.
//     The sheets were never to hide from him. They're so he'll know there's somebody out there, and light his lamps, and look where he's going.
//     He's never known that she knows. He finishes on Friday. `nwEnd` = 'told' (she goes and tells him Sam's name) | 'log' (it goes in the log, and
//     he loses his pension) | 'quiet' (nobody says anything; `nwMorning` if you told him she'd said good morning).

const f = (g: GameApi, k: string) => g.flag(k);
const Q = 'nwSheets';
const E = (g: GameApi) => f(g, 'nwEnd') as 'told' | 'log' | 'quiet' | undefined;
const over = (g: GameApi) => at(g, Q) === 'done';
const dark = (g: GameApi) => (g.hour ? sheetsOut(g.hour()) : true);
const DORCAS: [number, number] = [WASH.x + 0.5, WASH.z + 3.6], MICAH: [number, number] = [WASH_JETTY.x + 1.5, WASH_JETTY.z + 0.5];
const BENCH: [number, number] = [WASH_JETTY.x - 6.2, WASH_JETTY.z + 5.5], PEGS: [number, number] = [SHEET_LINE.x + 0.5, SHEET_LINE.z + 1.7];

const LOOK: Record<string, Appearance> = {
  dorcas: { frame: 'f', skin: '#6e4630', hair: '#8a8480', hairStyle: 5, eyes: '#2a1c14', tunic: '#7a8a96', trim: '#e8e4d8', trousers: '#4a5058', boots: '#2a2420', hat: 'coif', hatColor: '#d8d4c4', apron: true, build: 1.1, age: 0.65 },
  micah: { skin: '#5e3a28', hair: '#1a1412', hairStyle: 1, eyes: '#22160f', tunic: '#c8a45a', trim: '#7a5a30', trousers: '#5a5040', boots: '#3a2c20', build: 0.88, height: 0.96, age: 0.05 },
  joost: { skin: '#d8a88a', hair: '#9a9088', hairStyle: 0, facial: 1, eyes: '#5a7084', tunic: '#1e3a5a', trim: '#c8a860', trousers: '#2a2e38', boots: '#16120f', hat: 'tricorn', hatColor: '#1a2a40', build: 1, age: 0.55 },
};
const who = (id: string, name: string, title: string, look: Appearance, [x, z]: [number, number], face: [number, number], barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [x, z], face, anim: 'idle', ...(id === 'nw_dorcas' ? { y: WASH.y } : {}) }], barks, ...(when ? { when } : {}) }) as NpcDef;

const basket = (r: (typeof RUNS)[number]) => ({
  text: `Take ${r.name.replace(/^The /, 'the ')}. (${r.what}: ${r.pay} marks)`, cond: (g: GameApi) => dark(g) && !!f(g, 'nwIn') && Number(f(g, 'nwRuns') ?? 0) >= r.after,
  effect: (g: GameApi) => g.nightWash?.(r.id),
});

const dorcas: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'd0' : s === 'run' ? 'r0' : s === 'captain' ? 'c0' : s === 'dorcas' ? 'w0' : s === 'log' ? 'l9' : s === 'after' ? 'a9' : s === 'back' ? (E(g) === 'told' ? 'bt1' : E(g) === 'log' ? 'bl1' : 'bq1') : 'hi'; },
  nodes: {
    d0: { text: 'If it’s stained, tell me what with. I don’t mind what it is. I mind being told it’s gravy.', options: [
      { text: 'What’s in the basket on the jetty?', next: 'd1' },
      { text: 'Just looking round.', next: 'd9' },
    ] },
    d9: { text: 'Look all you like. Mind the coppers. The middle one’s lit.' },
    d1: { text: 'Pillowcases.', options: [{ text: 'It’s left a white trail all the way down the planks.', next: 'd2' }] },
    d2: { text: 'Starch.', options: [{ text: 'It’s salt.', next: 'd3' }, { text: 'I’ll leave you to your starch.' }] },
    d3: { speaker: 'narrator', text: 'She puts down what she’s wringing out, and has a proper look at you.', next: 'd4' },
    d4: { text: 'It’s salt. You can see where they make it, from the end of that jetty. But they’re not allowed to sell it to anyone. It’s got to go to Ambry, and be weighed, and have the duty put on, and come all the way back, and by then it’s four times the price. The Lazaret’s got sixty sick people on it and no way to keep fish.', next: 'd5' },
    d5: { text: 'Sugar’s the same. There’s people cut cane all day down here who’ve never had it in their tea. So of a night we do some washing. It goes out in a basket, to a ship with no lamps lit, and nobody asks.', options: [
      { text: 'Who rows it?', next: 'd6' },
      { text: 'What about the customs?', next: 'd7' },
    ] },
    d6: { text: 'Micah did, my great-nephew, till he put his shoulder out. He was laughing at something. He still can’t tell me what, he starts again. Can you row?', options: [
      { text: 'I can row.', next: 'd8' },
      { text: 'What about the customs?', next: 'd7' },
      { text: 'Not for this.' },
    ] },
    d7: { text: 'Seven galleys, and a lamp on every one. Stay out of the lamps. If you’re in one they’ll have the basket off you, and forty marks, and they give you a receipt. I’ve got a drawer full of receipts.', next: 'd6' },
    d8: { text: 'It’s two and a bit cables out to the Quiet Sunday. Go when it’s dark. You’ll see three white sheets go up on the end line there, by themselves. When they’re up there’s a boat out, and when they’re down there isn’t.', effect: (g) => { g.setFlag('nwIn', 1); g.setStage(Q, 'run'); }, options: [
      { ...basket(RUNS[0]), text: 'I’ll take it now.' },
      { text: 'I’ll come back when it’s dark.', cond: (g) => !dark(g) },
      { text: 'In a bit.', cond: dark },
    ] },
    r0: { text: (g) => (dark(g) ? 'The sheets are up. It’s on the jetty. Watch the first galley for a while before you go. She’s the same every night: up, round, down, round.' : 'Not in daylight. You’d be the only washing in the world with a crowd watching.'), options: [
      { ...basket(RUNS[0]), text: 'I’ll take it now.' },
      { text: 'What happens if I’m caught?', next: 'r1' },
      { text: 'Not yet.' },
    ] },
    r1: { text: 'They’ll row you home. They’re quite nice about it. That’s the trouble with this customs, you can’t get a proper hate up.' },
    c0: { text: 'That got there. I had a lamp from them, one long, one short, that means thank you and it also means it was a bit damp. There’s a man sat on my bench. I don’t want to talk about him. You go and see what he’s after.' },

    w0: { text: 'You’ve been down there a good while. What did he want?', options: [
      { text: 'He finishes on Friday. There’s a new one coming, and he says you’ll need something else to hang up. He’s known about the sheets for twenty-two years.', next: 'w1' },
    ] },
    w1: { text: 'Well, I should hope so. That’s who they’re for.', options: [{ text: 'They’re for him?', next: 'w2' }] },
    w2: { text: 'What good’s a white sheet to a smuggler? You can see that line from Salt Holm. The ships don’t need it, they’ve got a glass, they can see a basket on a jetty. That’s for him. That’s so he knows there’s somebody out there tonight. So he’ll light his lamps, and look where he’s going.', options: [
      { text: 'Because of the boy.', next: 'w3' },
    ] },
    w3: { speaker: 'narrator', text: 'She’s got one of the big sheets to fold. She does it by herself, with her chin.', next: 'w4' },
    w4: { text: 'Sam. My brother. He was fourteen. It was my night, but I’d got a cold.', options: [
      { text: 'The captain came up here and asked you who he was.', next: 'w5' },
    ] },
    w5: { text: 'He did. He was only a lad himself. He’d been sick down his coat, and he was shaking so much he couldn’t get his hat off. And I thought, if I tell him, he’ll go straight back and say it to somebody, and they’ll hang him. And then they’ll send me one who can get his hat off.', next: 'w6' },
    w6: { text: 'So I said I didn’t know of any boy. And I went in, and I thought, well, that’s that, he’ll never do it again, he’ll be careful. But he’s got to know when, hasn’t he? So I hung a sheet up.', next: 'w7' },
    w7: { text: 'He stands on the end of that jetty one night every year. I’ve seen him. I turn the lamp down so he won’t know I’m in. I’ve never known what to do about it. What do you think I should do?', options: [
      { text: '“He’s down there now. Go and tell him what Sam was called.”', next: 't1', moral: { id: 'nwSheets:told', a: 3, tr: { compassion: 3, honesty: 2 }, npc: { nw_dorcas: 15, nw_joost: 20 } } },
      { text: '“There’s a log. Sam ought to be in it, whatever it costs him.”', next: 'l1', moral: { id: 'nwSheets:log', a: 2, tr: { honesty: 3, courage: 2 }, npc: { nw_dorcas: 10, nw_joost: 5 } } },
      { text: '“You’ve looked after each other for twenty-two years. I’d leave it at that.”', next: 'q1', moral: { id: 'nwSheets:quiet', a: 0, tr: { compassion: 1, deception: 2 }, npc: { nw_dorcas: 10 } } },
    ] },
    t1: { text: 'And say what? “I knew”? You can’t just go up to somebody and say that. Here. Hold this.', next: 't2' },
    t2: { speaker: 'narrator', text: 'She gives you the other end of the sheet. You walk it in, and out, and in again. When it’s folded she puts it down, and she takes her apron off, and goes down to the bench.', next: 't3' },
    t3: { speaker: 'narrator', text: 'She doesn’t sit, not for a while. Then she does. You can’t hear it from here. You see him go to take his hat off. It takes him two goes.', effect: (g) => { g.setFlag('nwEnd', 'told'); g.setStage(Q, 'after'); } },
    l1: { text: 'They’d have his pension off him. They might have more than that.', options: [{ text: 'They might.', next: 'l2' }] },
    l2: { text: 'And there’d be a page somewhere with Sam on it.', next: 'l3' },
    l3: { speaker: 'narrator', text: 'She thinks about it for as long as it takes the middle copper to boil over. She doesn’t see to it.', next: 'l4' },
    l4: { text: 'I’ll not ask him to. I’ll not ask him for anything. But if you’re going down there, you can tell him he’d a middle name. Samuel Hosea Marsh. Hosea with an H.', effect: (g) => { g.setFlag('nwEnd', 'log'); g.setStage(Q, 'log'); } },
    l9: { text: 'Hosea with an H. It’s in the Bible. I don’t know what he does in it.' },
    q1: { text: 'That’s what I think. That’s what I’ve thought every year. And then I lie there.', next: 'q2' },
    q2: { text: 'It’s a funny thing to know about somebody. I know when he’s had his coat mended. I’ve never even told him good morning.', next: 'q3' },
    q3: { text: 'Go and tell him I’ll see to the sheets.', effect: (g) => { g.setFlag('nwEnd', 'quiet'); g.setStage(Q, 'after'); } },
    a9: { text: (g) => (E(g) === 'told' ? 'Go and sit with him a minute, will you? I’ve got something on the boil.' : 'Go on, then. He won’t come up here.') },

    bt1: { text: 'He asked what Sam was like. In twenty-two years nobody’s asked me that. I said he snored. I said he couldn’t pass a puddle. I said he’d have been thirty-six now, and fat, we all go fat.', next: 'bt2' },
    bt2: { text: 'He wants to come Sundays and do some pegging out. I said I don’t need any help. He said no, he could see that. So he’s coming Sunday.', effect: reward, next: 'bz' },
    bl1: { text: 'There’s a lady came, a lieutenant. She’d got it copied out fair, the page, with a stamp on. She stood there and read it to me. It said the date, and that there was no moon, and it said Samuel Hosea Marsh, fourteen, of this parish.', next: 'bl2' },
    bl2: { text: 'It’s spelled right. I’ve put it up over the bed. They’ve turned him off without a penny, and he’s sat on my bench, and I’ve told him he can’t sit there all day, and he said no. So he’s chopping wood.', effect: reward, next: 'bz' },
    bq1: { text: (g) => (f(g, 'nwMorning') ? 'He came by this morning. He walked all the way up to the line, and he said, “Good morning, Mrs Marsh.” I don’t know who told him I was a Mrs. I said, “Is it?” I hadn’t got anything ready.' : 'He went off on the Ambry cart. He looked up here, and I’d a peg in my mouth. I put my hand up. He put his hand up. I expect that’s all there was to say, really.'), next: 'bq2' },
    bq2: { text: 'The new one’s got her lamps up. You could read by them. Somebody’s told her something.', effect: reward, next: 'bz' },
    bz: { text: 'This is for you. It’s not washing, it’s wages. And there’s other baskets, if your arms are up to it. There’s a ship called the Bread and Butter that takes the sugar. She lies a good bit further out.', effect: (g) => { g.setStage(Q, 'done'); } },

    hi: { text: (g) => (dark(g) ? 'Sheets are up. What are you taking?' : 'Come back when it’s dark. I’ve got the Harrowgates’ tablecloths to do, and somebody’s been carving on one.'), options: [
      ...RUNS.map(basket),
      { text: 'How do the galleys work?', next: 'h1' },
      { text: 'How’s Micah’s shoulder?', next: 'h2' },
      { text: 'I’ll leave you to it.' },
    ] },
    h1: { text: 'They row the same beat all night, and the lamp goes side to side. If it finds you it’ll follow you, till you’re well away. And it’ll follow anybody. If there’s two of you out, and one of you’s got nothing in the boat, that one can go and sit in the light and wave.' },
    h2: { text: 'It’s better. Then on Tuesday he remembered what it was he was laughing at.' },
  },
};
function reward(g: GameApi): void { g.addMarks(350); g.addXp('melee', 5600); g.give('furn_washing'); }

const joost: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'captain' ? 'j0' : s === 'dorcas' ? 'j9' : s === 'log' ? 'g0' : s === 'after' ? (E(g) === 'told' ? 'et1' : E(g) === 'log' ? 'el1' : 'eq1') : s === 'back' ? 'z' : E(g) === 'told' ? 'pt' : 'pl'; },
  nodes: {
    j0: { text: 'Don’t get up. Oh. You’re not sitting down. I’ll get up, then. Captain Verbeek, customs. That was very nicely done with the pillowcases. You want to keep your left oar lower going past the first galley. It catches the light.', options: [
      { text: 'I don’t know what you mean.', next: 'j1' },
      { text: 'You saw me?', next: 'j2' },
    ] },
    j1: { text: 'No. They never do. I’ve met hundreds of people who don’t know what I mean.', next: 'j2' },
    j2: { text: 'Three white sheets means there’s a boat out. I worked that out my first summer. It’s not difficult. Nobody hangs out washing at midnight. Twenty-two years, I’ve known.', options: [
      { text: 'Then why haven’t you stopped them?', next: 'j3' },
    ] },
    j3: { text: 'If they row right into a lamp I’ve got to do something, there’s a form. But I’ve never sent a galley after one. And when the sheets are out I have every lamp lit, as bright as they’ll go, so they can see where we are and go round.', next: 'j4' },
    j4: { text: 'I finish on Friday. There’s a Lieutenant Tromp coming. She’s very good. She’ll see three white sheets, and she’ll work it out like I did, but she won’t have my reason. So somebody ought to tell the lady up there to hang out something else. I can’t. I’ve never been able to go back up there.', options: [
      { text: 'What’s your reason?', next: 'j5' },
    ] },
    j5: { text: 'It was my first week. I was twenty-five. There wasn’t a moon, and I’d had all the lamps put out. I thought that was clever. I thought, they’ll never see us coming. And we hit something, and I thought it was a log.', next: 'j6' },
    j6: { speaker: 'narrator', text: 'He looks at the water. It’s very flat today.', next: 'j7' },
    j7: { text: 'It was a skiff. There was a boy. He got hold of one of our oars, and then he hadn’t got hold of it. I went in after him. I had them light the lamps then.', options: [
      { text: 'Who was he?', next: 'j8' },
    ] },
    j8: { text: 'I don’t know. I came up here in the morning and asked her. She said she didn’t know of any boy. She was hanging out a shirt. It was about so big. I said, are you sure? And she said, “Mind the step.”', options: [
      { text: 'I’ll tell her about the lieutenant.', effect: (g) => { g.setStage(Q, 'dorcas'); }, next: 'j9' },
    ] },
    j9: { text: 'Friday. Tell her Friday. And you needn’t say I was asking after her.' },
    g0: { text: 'What did she say?', options: [{ text: '“His name was Samuel Hosea Marsh. Hosea with an H. She thinks he ought to be in the log.”', next: 'g1' }] },
    g1: { speaker: 'narrator', text: 'He’s got the log with him, inside his coat. It’s twenty-two years thick, and there’s a ribbon in it near the front. The page has a date at the top and nothing else on it.', next: 'g2' },
    g2: { text: 'I could never put “a boy”. I thought, if I put “a boy”, then that’s all he’ll ever be.', next: 'g3' },
    g3: { speaker: 'narrator', text: 'He writes for some time, with the book on his knee. He asks you again about the H. Then he blots it, and sits and holds it open until it’s dry.', next: 'g4' },
    g4: { text: 'I’ll give that to Tromp on Friday, myself. She’ll have to read it out. That’s the form.', effect: (g) => { g.setStage(Q, 'after'); }, next: 'el1' },
    et1: { text: 'She knew. The whole time. She says I’d been sick on my coat. I’d forgotten that.', next: 'et2' },
    et2: { text: 'Samuel. He couldn’t pass a puddle. I’ve had twenty-two years of that boy, and I’d got him all wrong. I’d got him serious.', next: 'et3' },
    et3: { text: 'I’ve written it out for Tromp. When there’s three white sheets on that line, light every lamp you’ve got and go slow. She’ll want to know if it’s in the regulations. I’ve put it in the regulations.', effect: (g) => { g.setStage(Q, 'back'); } },
    el1: { text: 'There won’t be a pension. I don’t think I mind. I’ve been spending it in my head for years, and I never enjoyed any of it.', next: 'el2' },
    el2: { text: 'I’ve put a note in for Tromp, on the next page. Three white sheets on that line: light every lamp you’ve got, and go slow. She’ll see why. It’s only the one page back.', effect: (g) => { g.setStage(Q, 'back'); } },
    eq1: { text: 'What did she say?', options: [{ text: '“She says she’ll see to the sheets.”', next: 'eq2' }] },
    eq2: { text: 'Is that all? No, that’s good. That’s all it needed to be. I’ll leave a note for Tromp. Three white sheets: light every lamp, and go slow. I’ll say it’s a custom of the coast.', next: 'eq3' },
    eq3: { text: 'She didn’t say anything else?', options: [
      { text: '“No.”', effect: (g) => { g.setStage(Q, 'back'); }, next: 'eq4' },
      { text: '“She said good morning.”', effect: (g) => { g.setFlag('nwMorning', 1); g.setStage(Q, 'back'); }, next: 'eq5', moral: { id: 'nwSheets:morning', a: 1, tr: { compassion: 2, deception: 1 }, npc: { nw_joost: 10 } } },
    ] },
    eq4: { text: 'No. Well. She’s busy.' },
    eq5: { speaker: 'narrator', text: '“Did she?” he says. He thinks about that. Then he puts his hat straight.' },
    z: { text: 'I’m only sitting. I’m allowed to sit.' },
    pt: { text: 'Pegs at the seam, not the middle, or it dries with ears. Nobody tells you. I ran seven galleys, and I’ve been doing my own shirts wrong since I was nineteen.' },
    pl: { text: 'I’ve found out I can chop wood. I had no idea. She came out and looked at the pile, and she said, “That’s wood, all right.” I’ve been thinking about it all day.' },
  },
};

const micah: DialogueTree = { start: () => 'm0', nodes: {
  m0: { text: 'You’ve got to sit still in it. That’s all it is. People get in and they start doing things.', options: [
    { text: 'How did you hurt your shoulder?', next: 'm1' },
    { text: 'Any advice about the galleys?', next: 'm3' },
    { text: 'I’ll sit still.' },
  ] },
  m1: { text: 'Laughing. It was something the vicar said to a goat. No. I can’t. It goes right down my arm.', next: 'm2' },
  m2: { speaker: 'narrator', text: 'He has to hold on to a post.' },
  m3: { text: 'Go behind them. Everybody tries to go in front. And don’t race. If you’re going fast you’re going to be somewhere before you’ve looked at it.' },
} };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Three White Sheets', region: 'cane', depth: 'quest',
    notes: (g, s) => (s === 'run' ? 'Dorcas Marsh takes in washing on the Cane Coast. At night she sends out salt and sugar, in a laundry basket, to isles that can’t pay Ambry’s duty on it. I’m to row one to a ship called the Quiet Sunday, after dark, and stay out of the customs’ lights.'
      : s === 'captain' ? 'The basket got there. The next thing I knew there was a man in a customs coat on the bench by the jetty, and Dorcas won’t go near him.'
        : s === 'dorcas' ? 'Captain Verbeek has known for twenty-two years that three white sheets mean a smuggler’s out. He’s let them by, because his first week here he ran down a boy in a skiff in the dark. He never learned who the boy was. He finishes on Friday, and he wants Dorcas to hang out something else.'
          : s === 'log' ? 'The boy was Dorcas’s brother, Sam. She’s known all along, and the sheets were for the captain, so he’d light his lamps. She’s sent me down with Sam’s full name, for the log.'
            : s === 'after' ? (E(g) === 'told' ? 'The sheets were always for the captain, so he’d light his lamps and look where he was going. Dorcas has gone and told him so, and told him about Sam.' : E(g) === 'log' ? 'He’s written Sam into the log.' : 'The sheets were always for the captain, so he’d light his lamps. Dorcas doesn’t want him told. I’m to say she’ll see to the sheets.')
              : s === 'back' ? 'It’s settled, as far as it’s going to be. I should go back up to Dorcas.'
                : E(g) === 'told' ? 'Dorcas told Captain Verbeek who the boy was. He comes on Sundays now, and pegs out.' : E(g) === 'log' ? 'Samuel Hosea Marsh is in the customs log, with his middle name. It cost the captain his pension. He’s chopping Dorcas’s wood.' : `Dorcas knows about the captain, and he doesn’t know she knows.${f(g, 'nwMorning') ? ' I told him she’d said good morning. She hadn’t.' : ''}`),
    objectives: (g, s) => (s === 'run' ? [{ text: 'After dark, row the basket out to the Quiet Sunday (talk to Dorcas)', marker: 'nw_dorcas' }]
      : s === 'captain' ? [{ text: 'Talk to the man on the bench', marker: 'nw_joost' }] : s === 'dorcas' ? [{ text: 'Tell Dorcas what the captain said', marker: 'nw_dorcas' }]
        : s === 'log' ? [{ text: 'Give the captain the name', marker: 'nw_joost' }] : s === 'after' ? [{ text: 'See the captain', marker: 'nw_joost' }] : s === 'back' ? [{ text: 'Go back to Dorcas', marker: 'nw_dorcas' }] : []),
    marks: (g, s): Marks => (!s ? { nw_dorcas: '!' } : s === 'run' || s === 'dorcas' || s === 'back' ? { nw_dorcas: '?' } : s === 'captain' || s === 'log' || s === 'after' ? { nw_joost: '?' } : {}),
    walk: { cast: ['nw_dorcas', 'nw_joost', 'nw_micah'], auto: { run: 'captain' } },
  },
};

export const NIGHT_WASHING: RegionContent = {
  id: 'nightWashing', quests,
  npcs: [
    who('nw_dorcas', 'Dorcas Marsh', 'Washing taken in', LOOK.dorcas, DORCAS, [DORCAS[0], DORCAS[1] + 4], ['That’s not gravy.', 'Mind the step.', 'It’ll be dry by six, if it keeps its mind on it.', 'Who’s had a pen in this pocket?']),
    who('nw_micah', 'Micah Marsh', 'Baskets', LOOK.micah, MICAH, [MICAH[0] - 5, MICAH[1]], ['It’s only washing.', 'Ow.', 'She’s turning. There she goes.', 'Don’t make me laugh.']),
    who('nw_joost', 'Joost Verbeek', 'Captain of customs', LOOK.joost, BENCH, [WASH_JETTY.x + 20, WASH_JETTY.z], ['Very flat, today.', 'I’m only sitting.'], (g) => ['captain', 'dorcas', 'log', 'after', 'back'].includes(String(at(g, Q)))),
    { ...who('nw_joost2', 'Joost Verbeek', 'Helping out', { ...LOOK.joost, hat: undefined, tunic: '#d8d0bc', trim: '#a89878' }, PEGS, [PEGS[0], PEGS[1] - 4], ['Not the middle. The seam.', 'That’s wood, all right.'], (g) => over(g) && (E(g) === 'told' || E(g) === 'log')) },
  ],
  dialogue: { nw_dorcas: dorcas, nw_joost: joost, nw_joost2: { start: (g) => (E(g) === 'told' ? 'pt' : 'pl'), nodes: joost.nodes }, nw_micah: micah },
};
