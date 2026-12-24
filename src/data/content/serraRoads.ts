import type { DialogueTree, DOption, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { WorldThing } from '../places_regional';
import type { ClueLook } from '../clues';
import { at, type Marks } from './kit';
import type { Readable, RegionContent } from './types';

// SIX STORIES BESIDE SERRA'S ROADS (docs/CONTINENT3.md), each at one of the wayside places (world/serraWayside.ts), one to a region:
//
//   srBeacon  "Not Lit", the Shingle Coast. Somebody takes the wood off Merle Hobley's beacon every night, and stacks it neatly.   (`srBe` told | kept | up)
//   srCoffin  "Thursday at Two", the Sallow Wood. Silas Withey's funeral. He'd like his sister there. He isn't dead.                (`srCo` dead | alive)
//   srLime    "Good Lime", the Hill. What the best lime in Serra's made of.                                                        (`srLi` told | kept | sell)
//   srGrain   "More Than There Was", the Shelves. A granary with too much in it.                                                   (`srGr` told | himself | kept)
//   srFig     "In the Fig", the Cane Coast. She won't come out, and there's sand in her shoes.                                      (`srFi` told | kept)
//   srGlass   "What Colour Is It", the Burnt Reach. A man who can't see and a woman who won't say.                                 (`srGl` her | him | both)
//
// All six done is the feat "By the Side of the Road" (data/feats.ts).

const f = (g: GameApi, k: string) => g.flag(k);
/** Where each place is: its middle, its floor, and its quarter-turn (as buildWayside turns it). */
const W: Record<string, { x: number; z: number; y: number; q: number }> = {
  beacon: { x: 2188, z: 4875, y: 25, q: 1 }, hullhut: { x: 1941, z: 4832, y: 22, q: 2 }, withyhut: { x: -921, z: 6763, y: 22, q: 3 }, fallenoak: { x: -588, z: 6759, y: 24, q: 3 },
  limekiln: { x: 1433, z: 7161, y: 24, q: 2 }, arches: { x: 1713, z: 7113, y: 25, q: 3 }, granary: { x: 2176, z: 6414, y: 30, q: 3 }, goatfold: { x: 1850, z: 6432, y: 30, q: 3 },
  strangler: { x: 609, z: 8935, y: 19, q: 0 }, glasscamp: { x: 1176, z: 10336, y: 30, q: 3 },
};
const put = (id: string, x: number, z: number): [number, number] => { const w = W[id], [a, c] = w.q === 0 ? [x, z] : w.q === 1 ? [-z, x] : w.q === 2 ? [-x, -z] : [z, -x]; return [w.x + a + 0.5, w.z + c + 0.5]; };
const stand = (id: string, x: number, z: number, tx: number, tz: number, y = 0): NpcDef['schedule'] => [{ from: 0, to: 24, at: put(id, x, z), face: put(id, tx, tz), anim: 'idle', y: W[id].y + y }];
const thing = (id: string, w: string, x: number, z: number, label: string, read: string, look: ClueLook | 'none', when: (g: GameApi) => boolean, y = 0): WorldThing => { const [X, Z] = put(w, x, z); return { land: 'serra', id, x: X, z: Z, y: W[w].y + y, label, radius: 2.4, read, look, when } as WorldThing; };
const pay = (g: GameApi, q: string, item?: [string, number]) => { if (at(g, q) === 'done') return; g.addMarks(460); g.addXp('melee', 7400); if (item) g.give(item[0], item[1]); g.setFlag('roadside:' + q, 1); g.setStage(q, 'done'); };
const bye: DOption = { text: 'I’ll be on my way.' };

// ---------------------------------------------------------------- The Shingle Coast: Not Lit
const merle: DialogueTree = {
  start: (g) => { const s = at(g, 'srBeacon'); return !s ? 'hi' : s === 'look' || s === 'him' ? 'w' : s === 'back' ? 'b1' : 'z'; },
  nodes: {
    hi: { text: 'Mind the wood. What there is. I put a full pile up there yesterday, and look at it.', options: [
      { text: 'Somebody’s taking it?', next: 'q1' }, { text: 'What’s it for?', next: 'for' }, bye,
    ] },
    for: { text: 'It’s a beacon. If there’s ships, I light it, and the next one down sees it and lights theirs, and so on to Stair. That’s the job. Twenty-eight years. I’ve lit it the once.', next: 'q1' },
    q1: { text: 'Every night! It takes me the day to get it up there and it’s gone by the morning. It isn’t boys. Boys’d leave some on the stairs. I’m sixty-four. I can’t be carrying the same wood for ever.', options: [
      { text: 'I’ll find out who it is.', next: 'q2', effect: (g) => { g.setStage('srBeacon', 'look'); } },
      { text: 'Have you got a dog?', next: 'dog' }, bye,
    ] },
    dog: { text: 'I had. He never barked once. I thought that was funny.', next: 'q1' },
    q2: { text: 'There’s a mark by the woodpile, like something’s been dragged. And there’s the book, on the wall. I write it all down. Nobody reads it.' },
    w: { text: 'Have you looked at the ground? There’s a mark.', options: [{ text: 'You said you’d lit it once.', next: 'once' }, bye] },
    once: { text: 'It’s in the book.' },
    b1: { text: 'Well? Who’s had it?', options: [
      { text: 'Ned. He’s got it all stacked up. Merle, he says they were herring boats.', next: 't1', moral: { id: 'srBeacon:told', a: 0, tr: { honesty: 2 }, npc: { sr_merle: 5, sr_ned: -5 } }, effect: (g) => { g.setFlag('srBe', 'told'); } },
      { text: 'I couldn’t find out.', next: 'k1', moral: { id: 'srBeacon:kept', a: 0, tr: { loyalty: 1, deception: 1 }, npc: { sr_ned: 10 } }, effect: (g) => { g.setFlag('srBe', 'kept'); } },
      { text: 'It’s Ned. He’s bringing it back up himself. He’s on his way.', cond: (g) => !!f(g, 'srNedUp'), next: 'u1', moral: { id: 'srBeacon:up', a: 1, tr: { compassion: 2 }, npc: { sr_merle: 10, sr_ned: 10 } }, effect: (g) => { g.setFlag('srBe', 'up'); } },
    ] },
    t1: { speaker: 'narrator', text: 'She doesn’t say anything. She picks a bit of bark off the wall and looks for somewhere to put it.', next: 't2' },
    t2: { text: 'I know what a herring boat looks like.', next: 't3' },
    t3: { text: 'I’d been up here six years. I saw thirty lamps and I lit it, and then they came round the point, and I knew. It’d been going about as long as it takes to say. I couldn’t get it out. I tried with my coat. And they were already running, down on the shore, I could hear them, and I could hear our Jem, he’d a voice on him.', next: 't4' },
    t4: { text: 'Twenty-two years he’s been carrying that about so I shouldn’t have to. And I’ve been carrying it so he shouldn’t. I suppose I’d best go down there. Is he still living in that boat?', effect: (g) => pay(g, 'srBeacon') },
    k1: { text: 'No.', next: 'k2' },
    k2: { text: 'It’s stacked, is it? Wherever it is? Bark side up, long ones at the bottom?', options: [{ text: 'Yes.', next: 'k3' }, { text: 'I wouldn’t know.', next: 'k3' }] },
    k3: { text: 'He always did stack nice. You needn’t say. I’ll put another lot up tomorrow. He’ll want something to do.', effect: (g) => pay(g, 'srBeacon') },
    u1: { speaker: 'narrator', text: 'She looks past you, down the slope. There’s somebody coming up it with a sledge, slowly, leaning into the rope.', next: 'u2' },
    u2: { text: 'He’s got that runner loose again. You can hear it.', next: 'u3' },
    u3: { text: 'I’ve never told him I knew they were herring boats. I’ve got till he gets to the top to think how to put it. Go on, love. Go and look at the sea or something.', effect: (g) => pay(g, 'srBeacon') },
    z: { text: (g) => (f(g, 'srBe') === 'kept' ? 'All gone this morning, every stick. I’d left him a pasty on top. That’s gone as well.' : 'He’s asleep. He’s had the top watch. We take it in turns to look, and whoever isn’t looking makes the tea.') },
  },
};
const ned: DialogueTree = {
  start: (g) => { const s = at(g, 'srBeacon'); return s === 'him' ? 'a1' : s === 'back' ? 'w' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'It’s a boat. I know which way up it is.', options: [{ text: 'Do you live here?', next: 'l' }, bye] },
    l: { text: 'Twenty-two years. It’s very dry. You’d think it’d be the one thing it wouldn’t be.' },
    a1: { text: 'Ah. You’ve seen the sledge.', options: [
      { text: 'And the wood. You’ve stacked it beautifully.', next: 'a2' }, { text: 'Why are you stealing from an old woman?', next: 'a2' },
    ] },
    a2: { text: 'I’m married to her. I was. I am, I suppose, nobody’s ever said. You’ve read the book? One night it says “Lit”. She saw thirty lamps in the bay and she lit it, and she was right to, that’s what it’s for. The whole shore came out with whatever they’d got. Down the shingle in the pitch dark. Our lad was in front. He was fourteen, he was fast. He went straight off the end of the groyne.', next: 'a3' },
    a3: { text: 'They were herring boats.', next: 'a4' },
    a4: { text: 'It was me that went out to them. I told the skipper, you never say. You were a fleet, and you turned round. So that’s what she’s got. He was running at something. And if she lights that thing one more time, and it’s herring again, and she sees it is, she’ll know what the first lot were. So I fetch the wood down. I’m only keeping it from being lit.', options: [
      { text: 'She’s sixty-four and she carries it up every day.', next: 'a5' },
      { text: 'I’ll think about what to tell her.', next: 'a6', effect: (g) => { g.setStage('srBeacon', 'back'); } },
    ] },
    a5: { text: 'I know. I see her. I think, that’s another day she’s stopped still at the top and got her breath and looked at the water. I don’t say it’s sensible.', options: [
      { text: 'Take it back up yourself. Sit with her while she looks.', next: 'a7', effect: (g) => { g.setFlag('srNedUp', 1); g.setStage('srBeacon', 'back'); } },
      { text: 'I’ll think about what to tell her.', next: 'a6', effect: (g) => { g.setStage('srBeacon', 'back'); } },
    ] },
    a6: { text: 'You do what you think. I’ve been doing what I think since I was forty, and look where I live.' },
    a7: { text: 'And say what?', options: [{ text: 'Ask her if she wants a hand with the wood.', next: 'a8' }] },
    a8: { speaker: 'narrator', text: 'He goes and gets the sledge out. He puts one log on it, and looks at you, and then he puts on another.' },
    w: { text: (g) => (f(g, 'srNedUp') ? 'I’m coming. I’m loading it. It’s a lot of wood, I’ve been at it for years.' : 'She’ll be up there now. You go and say whatever it is.') },
    z: { text: (g) => (f(g, 'srBe') === 'kept' ? 'She’s started putting a pasty up there. I don’t know who she thinks it’s for.' : f(g, 'srBe') === 'told' ? 'She came down. She knew! Twenty-two years, the pair of us! I made her a tea and I’d only got the one cup.' : 'I’m only back for my other shirt. I’m stopping up top.') },
  },
};

// ---------------------------------------------------------------- The Sallow Wood: Thursday at Two
const silas: DialogueTree = {
  start: (g) => { const s = at(g, 'srCoffin'); return !s ? 'hi' : s === 'her' ? 'w' : s === 'back' ? 'b1' : 'z'; },
  nodes: {
    hi: { text: 'You’re not from round here? Good. Do I look dead to you?', options: [{ text: 'No.', next: 'q1' }, { text: 'Not very.', next: 'q1' }, bye] },
    q1: { text: 'I’m being buried on Thursday. It’s willow. I made it myself, I make baskets, it’s only a long basket. I cut it green in the spring and stood it up in the wet, and it’s rooted. It’s got leaves on it. I’ll have to be quick.', options: [
      { text: 'But you’re not ill.', next: 'q2' },
    ] },
    q2: { text: 'I’ve never had a day’s illness in my life. It’s for my sister. Dilys. She’s in the hollow oak. We haven’t spoken for thirty-one years, and people come to a funeral. I’d only be in it for a bit. I’d sit up once she’d said something nice.', options: [
      { text: 'What did you fall out about?', next: 'q3' },
      { text: 'You could just go and see her.', next: 'q4' },
    ] },
    q3: { text: 'She said I couldn’t do a corner. In a basket. In front of people.', next: 'q4' },
    q4: { text: 'I’m not going to her. She’d think I was sorry. You go and tell her I’m dead, and it’s Thursday at two, and look upset. That’s all. You’ve got a good face for it.', options: [
      { text: 'All right. I’ll go and tell her.', next: 'q5', effect: (g) => { g.setStage('srCoffin', 'her'); } },
      { text: 'I’m not telling anybody you’re dead.', next: 'q6' },
    ] },
    q5: { text: 'If she asks, it was sudden.' },
    q6: { text: 'Tell her what you like, then! Tell her I’m alive, and it’s Thursday at two!', options: [
      { text: 'All right. I’ll go.', next: 'q5', effect: (g) => { g.setStage('srCoffin', 'her'); } }, { text: 'No.' },
    ] },
    w: { text: 'Have you been? Was she upset? Don’t tell me. How upset?', options: [{ text: 'I’ve not been yet.' }] },
    b1: { text: 'What did she say? Did she cry? She used to cry at anything. She cried at a duck.', options: [
      { text: 'Silas, she came. Both times. She was standing at the back, behind a tree.', next: 'b2' },
      { text: 'She’s coming. Don’t get in the coffin.', next: 'c1' },
    ] },
    b2: { text: 'She never. I looked! I was behind the big willow the whole time, looking!', options: [{ text: 'So was she.', next: 'b3' }] },
    b3: { text: 'Which side?', options: [{ text: 'The other one.', next: 'b4' }] },
    b4: { speaker: 'narrator', text: 'He sits down on the edge of his coffin, and one of the corners gives way under him. They both look at it, him and you.', next: 'b5' },
    b5: { text: 'I never could do a corner.', next: 'b6', effect: (g) => { g.setFlag('srTold', 1); pay(g, 'srCoffin'); } },
    b6: { text: 'Is she coming now? Now? I’ve got nothing in. I’ve got a leek.' },
    c1: { text: 'Why not? I’ve lined it. What did you tell her? Is she angry? How is she coming if I’m not dead?', options: [{ text: 'On foot, I think.', next: 'c2' }] },
    c2: { speaker: 'narrator', text: 'He looks down the path, and then at the coffin, and then he takes his hat and begins putting leaves over the lid of it, quickly, as if that would help.', next: 'b6', effect: (g) => pay(g, 'srCoffin') },
    z: { text: (g) => (f(g, 'srCo') === 'dead' ? 'She brought flowers. She hit me with them. Then she stopped for her tea, and she’s been every day since, to see if I’m still not dead.' : 'She came! She brought her own corner to show me how it’s done. I’ve planted the coffin. It’s doing very well. We’re going to get two chairs out of it.') },
  },
};
const dilys: DialogueTree = {
  start: (g) => { const s = at(g, 'srCoffin'); return s === 'her' ? 'a1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'If you want a basket, there’s a man over that way does them. Don’t look at the corners.' },
    a1: { text: 'You’ve got a message on you. I can see it from here. Go on.', options: [
      { text: 'It’s about your brother. He’s dead. I’m sorry. It’s Thursday, at two.', next: 'd1', moral: { id: 'srCoffin:dead', a: -1, tr: { deception: 1, loyalty: 1 }, npc: { sr_silas: 10 } }, effect: (g) => { g.setFlag('srCo', 'dead'); } },
      { text: 'Your brother isn’t dead. He’d like you to come to his funeral.', next: 'e1', moral: { id: 'srCoffin:alive', a: 1, tr: { honesty: 2 }, npc: { sr_dilys: 10 } }, effect: (g) => { g.setFlag('srCo', 'alive'); } },
    ] },
    d1: { text: 'Is he. What, again?', next: 'm1' },
    e1: { text: 'Well, that’s new. The last two said he was dead. One of them cried.', next: 'm1' },
    m1: { text: 'It was nine years ago the first time. I put my good shoes on. I got there, and there was a box and some sandwiches and nobody else. I stood round behind the big willow, because I wasn’t going to be the only one, not after what he said. I stood there an hour. It rained. And he never sat up.', next: 'm2' },
    m2: { text: 'I knew he was about. You could smell his pipe. I thought, he’s watching to see if I’ve come, and I’ll not give him the satisfaction. And five years after that he died again and I did it all over.', options: [
      { text: 'He says you told him he couldn’t do a corner.', next: 'm3' },
    ] },
    m3: { text: 'He can’t. I meant I’d do them for him! I’d always done them! He did the sides, and I did the corners, and we’d a stall. And he took it wrong in front of the whole market, and I was too cross to say.', options: [
      { text: 'Say it now. Don’t wait for Thursday.', next: 'm4' },
      { text: 'Stand on the other side of the willow this time.', next: 'm4' },
    ] },
    m4: { text: 'I’ll get my shoes. You go ahead and tell him. Tell him if he’s in that box when I get there I’ll nail it down.', effect: (g) => { g.setStage('srCoffin', 'back'); } },
    z: { text: 'I go over most days. He does the sides. He’s talking about a stall.' },
  },
};

// ---------------------------------------------------------------- The Hill: Good Lime
const gaspare: DialogueTree = {
  start: (g) => { const s = at(g, 'srLime'); return !s ? 'hi' : s === 'lump' ? 'w' : s === 'faces' ? 'a1' : s === 'her' ? 'w2' : s === 'back' ? 'b1' : 'z'; },
  nodes: {
    hi: { text: 'Best lime on the Hill. White as milk, sets like a grudge. There isn’t a wall in Ambry I’m not in. Are you strong?', options: [{ text: 'Fairly.', next: 'q1' }, { text: 'What’s it made of?', next: 'q0' }, bye] },
    q0: { text: 'Stone.', next: 'q1' },
    q1: { text: 'There’s a lump there won’t go up the ramp, it’s come down on its front. My back’s gone. Turn it over for me and I’ll see you right. You needn’t look at it. It’s only stone.', options: [
      { text: 'I’ll turn it over.', next: 'q2', effect: (g) => { g.setStage('srLime', 'lump'); } }, { text: 'Another time.' },
    ] },
    q2: { text: 'Good. By the foot of the ramp. Just turn it, and come away.' },
    w: { text: 'By the ramp. You’ll want to bend your knees.' },
    a1: { text: 'You looked at it.', options: [{ text: 'It’s got a face.', next: 'a2' }, { text: 'It’s somebody’s arm and shoulder, and half a head.', next: 'a2' }] },
    a2: { text: 'It’s the old villas. They’re full of them. Kings and that, gods, somebody’s wife. Marble makes the best lime there is. My father burned them, and his father. I’ve burned four hundred. You’ve walked past them all day in Ambry and never known it.', options: [
      { text: 'There’s a canvas round the side of the ramp.', next: 'a3', cond: (g) => !!f(g, 'srFaces') },
      { text: 'All of it?', next: 'a3b', cond: (g) => !f(g, 'srFaces') },
    ] },
    a3b: { speaker: 'narrator', text: 'He doesn’t answer that. He looks, not for long, at a bit of canvas pegged down round the side of the ramp.' },
    a3: { text: 'You’ve been under it, then. I can’t do the faces. I do the rest. I knock them off first, and I put them by. My father used to laugh at me. Two hundred and fourteen, there are. I’ve a cloth for them.', next: 'a4' },
    a4: { text: 'There’s a woman draws the arches, over at the aqueduct. From the University. She’s been asking round who’s got old stone. I’ve told her I’ve never seen any. If she finds out, they’ll have the lot, and shut me down, and I’ve two girls. You’ll go and tell her, I suppose.', options: [
      { text: 'I’ll go and see what she’s like.', next: 'a5', effect: (g) => { g.setStage('srLime', 'her'); } },
    ] },
    a5: { text: 'She’s all right. That’s what’s the matter with her.' },
    w2: { text: 'She’ll be under the arches. She’s always under the arches.' },
    b1: { text: 'Well. What’s she coming with, a cart or a constable?', options: [
      { text: 'A cart. I told her.', cond: (g) => f(g, 'srLi') === 'told', next: 'b2' },
      { text: 'Neither. I said I’d never seen any.', cond: (g) => f(g, 'srLi') === 'kept', next: 'b3' },
      { text: 'A purse. She’ll buy the faces, one at a time, and not ask about the rest.', cond: (g) => f(g, 'srLi') === 'sell', next: 'b4' },
    ] },
    b2: { text: 'Ah, well. They’ll be in a warm room, then. With their names on.', next: 'b5' },
    b3: { text: 'Then I’m in the clear, and I’ve got them all to myself. It’s funny. I thought I’d feel better than this.', next: 'b5' },
    b4: { text: 'And not ask. She must want them badly. So must I, I suppose, I’ve been hiding them for thirty years.', next: 'b5' },
    b5: { speaker: 'narrator', text: 'He lifts the canvas and moves a bit of straw. It’s a woman, not young, with the end of her nose gone. She looks as if she’s been about to say something for a very long time.', next: 'b6' },
    b6: { text: 'I say good morning to that one. I always think, today. She’s going to come out with it today.', effect: (g) => pay(g, 'srLime') },
    z: { text: (g) => (f(g, 'srLi') === 'told' ? 'They’ve put me in the museum! Two days a week, to carry. I go round after they’ve shut and say good morning.' : f(g, 'srLi') === 'kept' ? 'Two hundred and sixteen, now. I’ve had to get a bigger cloth.' : 'She’s had eleven. She’s paid for every one, and she’s never asked. She did say, last time, do you ever find any hands. I went home and I couldn’t eat.') },
  },
};
const vittoria: DialogueTree = {
  start: (g) => { const s = at(g, 'srLime'); return s === 'her' ? 'a1' : s === 'back' || s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'You’re in my light. No, stay there, you’re a very good size. You’re exactly one-fifth of an arch.' },
    a1: { text: 'You’ve got white dust on your knees. That’s lime. Have you been at Lodi’s?', options: [{ text: 'What are you looking for?', next: 'a2' }] },
    a2: { text: 'People. There were forty villas on this side of the Hill, and every one of them had a room with the family in it, in marble. I’ve got the bills for them. I’ve got the sculptor’s letters, complaining. I’ve got four hundred names. I haven’t got one face. It’s as if somebody had gone round with a cloth.', next: 'a3' },
    a3: { text: 'I know where they went. I’m not a fool. My room at the University’s plastered with it, it’s beautiful, it’s like sleeping inside an egg. I lie there and think, who are you? I only want to know if there’s any left.', options: [
      { text: 'There’s two hundred and fourteen. Lodi couldn’t burn the faces.', next: 'c1', moral: { id: 'srLime:told', a: 0, tr: { honesty: 2 }, npc: { sr_vittoria: 10, sr_gaspare: -10 } }, effect: (g) => { g.setFlag('srLi', 'told'); g.setStage('srLime', 'back'); } },
      { text: 'If somebody had some, and would lose his living over it, what would you do?', next: 'c2', moral: { id: 'srLime:sell', a: 0, tr: { compassion: 1, deception: 1 }, npc: { sr_vittoria: 5, sr_gaspare: 5 } }, effect: (g) => { g.setFlag('srLi', 'sell'); g.setStage('srLime', 'back'); } },
      { text: 'I haven’t seen any.', next: 'c3', moral: { id: 'srLime:kept', a: -1, tr: { loyalty: 1, deception: 2 }, npc: { sr_gaspare: 10 } }, effect: (g) => { g.setFlag('srLi', 'kept'); g.setStage('srLime', 'back'); } },
    ] },
    c1: { speaker: 'narrator', text: 'She puts her pencil down on the drawing, and it rolls off, and she lets it. “Two hundred and fourteen,” she says. “Does he keep them dry?”' },
    c2: { text: 'I’d pay him. Out of my own money, one at a time, and I’d keep my mouth shut about the rest of it, and I’d hate us both. Tell him marble faces fetch forty marks. Tell him I’m not going to ask what happened to the hands.' },
    c3: { speaker: 'narrator', text: 'She looks at your knees again. “No,” she says. “Nobody ever has.” She goes back to counting bricks, and you notice she starts from the beginning.' },
    z: { text: (g) => (f(g, 'srLi') === 'told' ? 'I’ve put names to thirty-one. There’s one with the end of her nose gone that he won’t let anybody else carry.' : f(g, 'srLi') === 'sell' ? 'He wraps them in his own shirts. I’ve been sending the shirts back.' : 'If you ever do see one, would you tell me what sort of expression it had?') },
  },
};

// ---------------------------------------------------------------- The Shelves: More Than There Was
const TILDA_ASK: DOption = { text: 'I’ll sit up and see.', next: 'q3', effect: (g) => { g.setStage('srGrain', 'look'); } };
const tilda: DialogueTree = {
  start: (g) => { const s = at(g, 'srGrain'); return !s ? 'hi' : s === 'look' || s === 'him' ? 'w' : s === 'back' ? 'b1' : 'z'; },
  nodes: {
    hi: { text: 'Can you count? Out loud, I mean, and not lose your place?', options: [{ text: 'Yes. Why?', next: 'q1' }, bye] },
    q1: { text: 'I keep the tally. One notch to a sack, and what’s over by the cup. Two families’ grain, and there’s a lock each, so nobody can go in without the other. And it’s wrong. It’s wrong every morning.', options: [{ text: 'Somebody’s stealing it?', next: 'q2' }] },
    q2: { text: 'No! There’s more! There’s a cup more than there was. Every day, for years, only I thought it was me. I’ve started dreaming about it. My mother kept this stick before me, and she was never a cup out, and I thought, well, it might be her. That’s a daft thing to say to somebody you’ve just met.', options: [TILDA_ASK, { text: 'Isn’t more a good thing?', next: 'q4' }] },
    q3: { text: 'Look on the steps, first thing. And look at the stick. I might have it wrong. I’d nearly like to have it wrong.' },
    q4: { text: 'If it’s more, it’s come from somewhere. Somebody’s a cup short.', options: [TILDA_ASK, bye] },
    w: { text: 'Have you looked at the steps? I sweep them at night, so what’s there in the morning’s new.' },
    b1: { text: 'You know. You’ve gone careful. Is it her?', options: [
      { text: 'It’s Rufus Cade. He took six sacks, the bad winter. He’s been putting it back.', next: 't1', moral: { id: 'srGrain:told', a: 0, tr: { honesty: 2 }, npc: { sr_rufus: -5, sr_tilda: 5 } }, effect: (g) => { g.setFlag('srGr', 'told'); } },
      { text: 'It’s somebody who’d like to tell you himself. He’s forty cups off.', cond: (g) => !!f(g, 'srRufSay'), next: 'h1', moral: { id: 'srGrain:himself', a: 1, tr: { compassion: 1, honesty: 1 }, npc: { sr_rufus: 10, sr_tilda: 5 } }, effect: (g) => { g.setFlag('srGr', 'himself'); } },
      { text: 'I think it’s your mother.', next: 'k1', moral: { id: 'srGrain:kept', a: -1, tr: { compassion: 1, deception: 2 }, npc: { sr_rufus: 5 } }, effect: (g) => { g.setFlag('srGr', 'kept'); } },
    ] },
    t1: { speaker: 'narrator', text: 'She has the tally stick in her hand. She runs her thumb down it, a long way down, to where the notches are nineteen years old and close together.', next: 't2' },
    t2: { text: 'It said mice. She cut it herself, a little mouse, look. She never believed it. We had a baby that winter, my brother, he’d have been nineteen. I don’t say it was the six sacks. I don’t know what it was. He was just very small.', next: 't3' },
    t3: { text: 'How many’s he got to go?', options: [{ text: 'Forty cups.', next: 't4' }] },
    t4: { text: 'Then he can bring the forty. I’m not letting him off. But I’ll be sat on these steps, and he can bring it past me, and I’ll cut the notch while he stands there. I’ll put a lamp out. It’s a bad path in the dark.', effect: (g) => pay(g, 'srGrain', ['bread', 6]) },
    h1: { text: 'Himself. So it’s a man. And forty. That’s six sacks, less forty.', next: 'h2' },
    h2: { speaker: 'narrator', text: 'You can see her do the sum, and then you can see her stop doing it. She looks down at the oldest notches on the stick.', next: 'h3' },
    h3: { text: 'All right. I’ll not ask. I’ll be here, and I’ll have the kettle on, and whoever it is can have his forty nights to get it said. I waited nineteen years for that mouse. I can do forty.', effect: (g) => pay(g, 'srGrain', ['bread', 6]) },
    k1: { text: 'Do you?', next: 'k2' },
    k2: { text: 'I did leave a bit of cheese out for her. It’d gone. She liked cheese.', next: 'k3' },
    k3: { speaker: 'narrator', text: 'She cuts the new notch, and pats the stick, and says goodnight to it, though it’s the middle of the day. You think about an old man eating a piece of cheese on some steps in the dark.', effect: (g) => pay(g, 'srGrain', ['bread', 6]) },
    z: { text: (g) => (f(g, 'srGr') === 'kept' ? 'It stopped, you know. One night there wasn’t a cup. I think she’d got it how she wanted it.' : f(g, 'srGr') === 'himself' ? 'He got as far as “Tilda” on the ninth night. He got the rest out on the twenty-second. I gave him some soup.' : 'Thirty-one to go. We don’t talk. He said “mind that step” last night. I said I would.') },
  },
};
const rufus: DialogueTree = {
  start: (g) => { const s = at(g, 'srGrain'); return s === 'him' ? 'a1' : s === 'back' ? 'w' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'I’ve nothing to sell. I’ve four goats, and I’ve told them they’re stopping.' },
    a1: { text: 'You’ve got chaff on your boots. Barley. There’s no barley in there but mine.', options: [{ text: 'You’ve been putting it in. Through the cat hole?', next: 'a2' }] },
    a2: { text: 'There’s a board loose, on the goat side. I found it nineteen years ago, going the other way.', next: 'a3' },
    a3: { text: 'You’ll have heard about the bad winter. I’d three children. I took six sacks, one at a time, and I said mice. And the Marls went short. And they’d a baby, and in the spring they hadn’t. I’ve never known which it was. Nobody’s ever going to be able to tell me which it was.', next: 'a4' },
    a4: { text: 'So it’s a cup a night. It’s what we’d have spared, if I’d asked. I go without the porridge. It’s six thousand nine hundred cups to six sacks, near enough, and there’s been nights I was ill. I’ve forty left. I’d thought, when it’s done, I’d know what to do next.', options: [
      { text: 'Tilda thinks it’s her mother’s ghost.', next: 'a5' },
      { text: 'What will you do next?', next: 'a6' },
    ] },
    a5: { text: 'Oh, no. Oh, the poor girl. I had a piece of cheese off that step.', next: 'a6' },
    a6: { text: 'I don’t know. I’d like somebody to be angry with me.', options: [
      { text: 'Tell her yourself. You’ve got forty nights to do it in.', next: 'a7', effect: (g) => { g.setFlag('srRufSay', 1); g.setStage('srGrain', 'back'); } },
      { text: 'I’ll have to say something to her.', next: 'a8', effect: (g) => { g.setStage('srGrain', 'back'); } },
    ] },
    a7: { text: 'Forty. I couldn’t do it in one. I might do it in forty.' },
    a8: { text: 'Say what you’ve got to. You could let me get it finished first. But I can’t see why you should.' },
    w: { text: 'I’m measuring it out. It’s got to be level. I’ve never sent her a short one.' },
    z: { text: (g) => (f(g, 'srGr') === 'kept' ? 'It’s done. I put the last one in, and I stood there. Nothing happened. I’ve carried on having no porridge. I don’t seem to want it.' : f(g, 'srGr') === 'himself' ? 'I said it. I said the lot. She didn’t shout. She asked me what my three were called.' : 'She sits there with that knife and she cuts the notch, and she looks at me. It’s terrible. I wouldn’t miss it.') },
  },
};

// ---------------------------------------------------------------- The Cane Coast: In the Fig
const rico: DialogueTree = {
  start: (g) => { const s = at(g, 'srFig'); return !s ? 'hi' : s === 'look' ? 'w' : s === 'back' ? 'b1' : 'z'; },
  nodes: {
    hi: { text: 'Shh. She’ll hear you. She can hear a biscuit. That’s my gran in there, in the tree.', options: [{ text: 'In the tree?', next: 'q1' }, bye] },
    q1: { text: 'Eleven years! It’s a fig, it’s hollow, she went in one day and said she wasn’t coming out. So we bring her dinner. There’s a list. My mother, my aunts, nineteen cousins. Someone comes every day and sits with her and tells her everything, and they all go home worn out.', next: 'q2' },
    q2: { text: 'I want you to talk her out of it. She’s eighty. It’s no way to live.', options: [
      { text: 'How often do you come?', next: 'q3' }, { text: 'I’ll talk to her.', next: 'q4', effect: (g) => { g.setStage('srFig', 'look'); } },
    ] },
    q3: { text: 'Me? I’ve been busy. I came at, it was a holiday. All right, there’s a man in Ambry wants a fig that size for a cider press. It’s good money! I’d give her some of it!', options: [{ text: 'I’ll talk to her.', next: 'q4', effect: (g) => { g.setStage('srFig', 'look'); } }, bye] },
    q4: { text: 'Go in, she likes a new face. Don’t say I’m here. Don’t play her at cards.' },
    w: { text: 'Is she coming? What’s she say?' },
    b1: { text: 'Well? Will she come out?', options: [
      { text: 'She comes out every night. She only stays in for the visitors.', next: 't1', moral: { id: 'srFig:told', a: 0, tr: { honesty: 1 }, npc: { sr_odalys: -5, sr_rico: 5 } }, effect: (g) => { g.setFlag('srFi', 'told'); } },
      { text: 'No. She’s in there for good. You’d better put yourself on the list.', next: 'k1', moral: { id: 'srFig:kept', a: 1, tr: { loyalty: 2, deception: 1 }, npc: { sr_odalys: 10 } }, effect: (g) => { g.setFlag('srFi', 'kept'); } },
    ] },
    t1: { text: 'She what? She goes where?', options: [{ text: 'Swimming. And to play cards for rum. She’s very good.', next: 't2' }] },
    t2: { speaker: 'narrator', text: 'He opens his mouth to shout it to somebody, and there’s nobody there but you, and he shuts it again. He looks at the path. You can see where nineteen cousins have worn it down.', next: 't3' },
    t3: { text: 'When she’d the house in town I don’t think I went twice in a year. None of us did. It was only round the corner.', next: 't4' },
    t4: { text: 'I’ll not tell them. I’ll tell the cider man it’s got beetle. Do you think she’d teach me the cards?', effect: (g) => pay(g, 'srFig', ['bread', 4]) },
    k1: { text: 'On the list! There’s only Tuesdays left. Aunt Bettina does the Wednesday and she’ll want me to carry things.', next: 'k2' },
    k2: { speaker: 'narrator', text: 'From inside the fig, somebody who can’t possibly have heard that calls out that she likes the coconut ones.', effect: (g) => pay(g, 'srFig', ['bread', 4]) },
    z: { text: (g) => (f(g, 'srFi') === 'told' ? 'I come Tuesdays. I bring the rum. I’ve lost my hat, my other hat, and a goat.' : 'I do Tuesdays, now. She tells me about my grandad. He sounds awful! I’m so glad I asked.') },
  },
};
const odalys: DialogueTree = {
  start: (g) => { const s = at(g, 'srFig'); return s === 'look' ? 'a1' : s === 'back' || s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'I’m not coming out. Is there anything in the basket? You’ve not got a basket. What sort of visitor are you?' },
    a1: { text: 'He’s behind the bush, isn’t he? Rico. I can hear him being quiet. Sit down. I’m eighty, and I live in a tree, and I’m not coming out. What’s in the news?', options: [
      { text: 'There’s sand in your shoes. It’s wet.', cond: (g) => !!f(g, 'srShoes'), next: 'a2' },
      { text: 'Why did you go in?', next: 'a1b' },
    ] },
    a1b: { text: 'I wanted a sit down. I was only going to be ten minutes. Look at that, my shoes are all over the place, don’t look at my shoes.' },
    a2: { speaker: 'narrator', text: 'She looks at the shoes, and at you, and then she leans forward to see how far off the bush is.', next: 'a3' },
    a3: { text: 'I have a swim. When it’s dark. Then there’s a card school at the stilt houses, and they think I’m a widow from up the coast. I’m back before it’s light. You think I’ve sat in a fig for eleven years? I’d have gone off my head!', options: [{ text: 'Then why tell them you won’t come out?', next: 'a4' }] },
    a4: { text: 'I’d a very nice house. It had a front step. I sat on that step four years, and I used to count who came, and I could do it without using my hands. Then I came out here one day and sat in this for a joke, and one of them found me and ran home, and by night there were fourteen of them stood round it with soup.', next: 'a5' },
    a5: { text: 'I thought, well. I can be sensible and on my own, or I can be mad and never have a minute’s peace. I hear all of it in here. Who’s courting. Who’s not speaking. I know them, now. I didn’t before. So I’m not coming out.', options: [
      { text: 'Rico wants to sell the tree.', next: 'a6' },
      { text: 'They’d still come. If you told them.', next: 'a7' },
    ] },
    a6: { text: 'I know he does. He’s the only one who’s never been to sit. You’ll have to tell him something. I’ll not say what. Only he’s got lovely eyes, that boy, and I’ve never been told a thing about him but by other people.', effect: (g) => { g.setStage('srFig', 'back'); } },
    a7: { text: 'They might. I’m eighty. I’ve got eleven good years out of not finding out.', next: 'a6' },
    z: { text: (g) => (at(g, 'srFig') === 'back' ? 'Go on, he’s got one foot out of the bush.' : f(g, 'srFi') === 'told' ? 'He knows. He told me himself, he went red as a crab. He came on the Tuesday anyway. He came on the Tuesday anyway!' : 'I’m not coming out. Did you bring anything? Rico brings the coconut ones.') },
  },
};

// ---------------------------------------------------------------- The Burnt Reach: What Colour Is It
const clelia: DialogueTree = {
  start: (g) => { const s = at(g, 'srGlass'); return !s ? 'hi' : s === 'him' ? 'w1' : s === 'find' ? 'w' : s === 'give' ? 'b1' : 'z'; },
  nodes: {
    hi: { text: 'Not so loud. He’s got ears, he hasn’t got anything else. Are you going by Cullet? I’ve a crate wants to go to Cullet.', options: [{ text: 'What’s in it?', next: 'q1' }, bye] },
    q1: { text: 'Glass. We’re glass hunters. The mountain makes it, you dig it out, there’s a green the glassblowers’ll give you anything for. Nello could see it through a foot of ash. Then it got his eyes. Three years ago. It does, if you look at the hot too much.', next: 'q2' },
    q2: { text: 'So I look, and he digs, and he holds it up and says “What colour is it?” And I say, it’s green, Nello, it’s lovely. Don’t open the crate.', options: [
      { text: '(Open the crate.)', next: 'q3' }, { text: 'It isn’t green.', next: 'q4' },
    ] },
    q3: { speaker: 'narrator', text: 'It’s slag. It’s grey, and full of bubbles, and somebody’s wrapped every piece of it in cloth.', next: 'q4' },
    q4: { text: 'It hasn’t been green for two years. The seam’s gone. I’ve been selling my mother’s things and telling him it’s the glass. There’s nothing left now but a comb. I can’t tell him. It’s all he’s got, that it’s green. Go and talk to him, will you? See if he’s wondering. I can’t look at his face and ask.', options: [
      { text: 'I’ll talk to him.', next: 'q5', effect: (g) => { g.setStage('srGlass', 'him'); } }, { text: 'It’s not my business.' },
    ] },
    q5: { text: 'If he asks you, it’s green.' },
    w1: { text: 'He’s only on the bench. He’ll know you’re there. Say something cheerful.' },
    w: { text: 'What did he say? No, don’t. Is he all right?' },
    b1: { speaker: 'narrator', text: 'You’ve got it in your pocket. It’s the size of an egg, and even in there, with your hand round it, you’d swear it was giving out light.', options: [
      { text: '(Give it to her.) Put this in his hand. This one’s green.', next: 'h1', moral: { id: 'srGlass:her', a: 1, tr: { generosity: 1, compassion: 1 }, npc: { sr_clelia: 10 } }, effect: (g) => { g.setFlag('srGl', 'her'); } },
      { text: 'He knows, Clelia. He’s known for two years. He says slag drags.', next: 't1', moral: { id: 'srGlass:both', a: 0, tr: { honesty: 2 }, npc: { sr_clelia: 5, sr_nello: 5 } }, effect: (g) => { g.setFlag('srGl', 'both'); } },
      { text: 'I’ll see Nello first.' },
    ] },
    h1: { speaker: 'narrator', text: 'She holds it up to the sky and can’t speak. Then she goes over and puts it in his palm, and closes his fingers on it. He goes very still. “What colour is it?” he says.', next: 'h2' },
    h2: { text: 'Green. It’s green, Nello. It’s really green.', next: 'h3' },
    h3: { speaker: 'narrator', text: '“I know,” he says. “I know that one is.” It takes her a moment. Then she sits down next to him rather suddenly, and neither of them says anything about the crates.', effect: (g) => pay(g, 'srGlass', ['star_crystal', 1]) },
    t1: { text: 'Two years. But he asks me. He holds it up, every time, and he asks me what colour it is.', options: [{ text: 'He said he likes the way you say it.', next: 't2' }] },
    t2: { speaker: 'narrator', text: 'She laughs, and has to turn round and be busy with a crate until she’s stopped. You put the green one on top of the slag, where she’ll find it.', next: 't3' },
    t3: { text: 'We could go and live by my sister’s. I’d thought he’d die of it. What a pair of idiots. I sold my mother’s good spoons!', effect: (g) => pay(g, 'srGlass', ['star_crystal', 1]) },
    z: { text: (g) => (f(g, 'srGl') === 'him' ? 'He gave me a bit of green. A real one! He said he’d had it by him. I’ve had it made into a comb, I’d a comb it went with.' : f(g, 'srGl') === 'both' ? 'We’re off to my sister’s in the spring. He still holds things up. He held up a potato. I said it was green.' : 'He keeps it in his pocket. He’s stopped asking what colour things are. He tells me, now. He’s nearly always wrong.') },
  },
};
const nello: DialogueTree = {
  start: (g) => { const s = at(g, 'srGlass'); return s === 'him' ? 'a1' : s === 'find' ? 'w' : s === 'give' ? 'b1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'New boots. Heavy on the left. Mind the furnace, it’s in front of you.' },
    a1: { text: 'She’s sent you over. She does that breath. Sit down. Here, what do you make of this? What colour is it?', options: [{ text: 'It’s green.', next: 'a2' }, { text: 'It’s grey.', next: 'a2b' }] },
    a2: { text: 'You do it nearly as well as she does.', next: 'a3' },
    a2b: { text: 'Shh! Keep your voice down. I know it’s grey.', next: 'a3' },
    a3: { text: 'It’s slag. Slag’s got a drag to it, under your thumb. Good glass is like a wet plate. I’ve not had a real one in my hand since the summer before last. I’m blind, I’m not daft.', options: [{ text: 'Why don’t you tell her?', next: 'a4' }] },
    a4: { text: 'Because she says it so nicely. “It’s green, Nello, it’s lovely.” Nobody’s ever lied to me so well in my life. If I tell her I know, she’ll stop. And she’ll have to think about what she’s sold, and I know what she’s sold, I can hear there’s no spoons.', next: 'a5' },
    a5: { text: 'There’s one more green one. I saw it, before. It was the last thing I did see, near enough. It’s out past the tents, on the slope, under a flat black stone. I’ve been round there on my hands and knees and I can’t find it. If you’d your eyes about you.', options: [
      { text: 'I’ll find it.', next: 'a6', effect: (g) => { g.setStage('srGlass', 'find'); } },
    ] },
    a6: { text: 'Don’t tell her where you’re off to. Say you’ve gone to look at the view.' },
    w: { text: 'A flat black stone. Out past the tents. It won’t look like much till you lift it.' },
    b1: { speaker: 'narrator', text: 'He puts his hand out before you’ve said anything. He’s heard you walk differently.', options: [
      { text: '(Put it in his hand.) You give it to her.', next: 'g1', moral: { id: 'srGlass:him', a: 1, tr: { generosity: 1, compassion: 1 }, npc: { sr_nello: 10 } }, effect: (g) => { g.setFlag('srGl', 'him'); } },
      { text: '(Say you’re still looking.)' },
    ] },
    g1: { speaker: 'narrator', text: 'He turns it over, once, with his thumb. His whole face changes. He gets up, and he’s across to the crates without his stick, and he holds it out to her. “What colour is it?” he says.', next: 'g2' },
    g2: { speaker: 'narrator', text: 'You see her get ready to say it, the way she always does. Then she looks. It’s a long while before anything comes out, and it isn’t a colour.', effect: (g) => pay(g, 'srGlass', ['star_crystal', 1]) },
    z: { text: 'What colour is it? No, I haven’t got anything. I just like to hear what people say.' },
  },
};

// ---------------------------------------------------------------- What there is to find
const P = (...p: string[]) => p.join('\n\n');
const both = (q: string, a: string, b: string, next: string) => (g: GameApi) => { g.setFlag(a, 1); if (at(g, q) === 'look' && f(g, b)) g.setStage(q, next); };
const readables: Record<string, Readable> = {
  srSled: { title: 'By the woodpile', body: P('Two runners, a yard apart, pressed deep on the way out and light on the way in. The left one’s got a nail working loose. It’s scored a line beside itself all the way down the slope, like somebody underlining.', 'There are boot prints beside it. Whoever it was stopped at the bottom of the beacon’s stairs, and stood there for some time, and then turned round.', 'The line goes off along the shingle, towards a hut made out of a boat.'), effect: both('srBeacon', 'srSled', 'srBook', 'him') },
  srBook: { title: 'The beacon book', body: P('It’s wrapped in oilcloth. There’s a line for each night, in the same hand, for twenty-eight years.', '“Not lit.” “Not lit.” “Not lit, fog.” “Not lit.” Six years of that. Then: “Ninth of October. Thirty lamps in the bay. Lit, eleven at night.”', 'There’s nothing at all for the tenth, or the eleventh, or for the rest of that month.', 'Then “Not lit”, every night, for twenty-two years, up to yesterday.'), effect: both('srBeacon', 'srBook', 'srSled', 'him') },
  srBox: { title: 'A very long basket', body: P('It’s willow, and beautifully made down the sides. The corners have been done over again with string.', 'It has put out leaves all along the lid, and there are roots going down through the bottom into the wet. It’s lined with a blanket. There’s a cushion, and a pipe, and a packet of sandwiches, and a small hole at about the height of somebody’s eye.', 'Tucked down the side are two cards with black edges. They both say “Silas Withey, deceased. Thursday at two.” One’s from nine years ago, and the other’s from four.') },
  srLump: { title: 'It’s only stone', body: P('It takes you three goes. It rolls over with a thump and lies looking up at you.', 'It’s marble, under the dirt: a shoulder, and an arm with the fingers gone, and the folds of something that must once have been worn by somebody rich. The neck’s been cut. It’s a new cut, and a careful one, all the way round.', 'There’s a piece of canvas pegged down round the side of the ramp. It’s been swept round.'), effect: (g) => { if (at(g, 'srLime') === 'lump') g.setStage('srLime', 'faces'); } },
  srCanvas: { title: 'Under the canvas', body: P('Straw, first. Then a forehead.', 'There are rows and rows of them, going right back in under the ramp. Old men, and boys, and a woman with a double chin, and somebody laughing. Each one’s been laid on its own straw, face up, with a bit of space round it.', 'They’ve been dusted. There’s a cloth, folded over a nail.'), effect: (g) => { g.setFlag('srFaces', 1); } },
  srSteps: { title: 'On the granary steps', body: P('They were swept last night. There’s a pinch of grain on the second one, and a bit more by a loose board on the goat side, low down, about as wide as a hand.', 'It’s barley. Everything in the granary’s wheat.', 'When grain leaks out of a sack it falls behind whoever’s carrying it. This lot’s thickest at the board, and it thins out going away along the terrace, towards the goat folds to the west. It came from there. It was coming in.'), effect: both('srGrain', 'srSteps', 'srStick', 'him') },
  srStick: { title: 'The tally', body: P('It’s as long as your arm, and dark with being handled. There’s a deep cut for every sack and a small one for every cup. Tilda’s are neat. Below hers there’s an older hand, neater.', 'Nineteen years down, in the older hand, six deep cuts have been scored through one after another. Somebody’s scratched a mouse next to them. It isn’t a very friendly mouse. It’s got its eyebrows up.', 'And up at this end, every morning, there’s one small cut too many.'), effect: both('srGrain', 'srStick', 'srSteps', 'him') },
  srShoeR: { title: 'A pair of shoes', body: P('They’re under the edge of a blanket, where they’ve been pushed with a foot. They’re an old lady’s shoes, with a strap.', 'There’s sand in them, and the sand’s wet. There’s a bit of weed on the buckle, and it’s still green.', 'Inside the left one, folded very small, is a playing card. It’s the ace of cups.'), effect: (g) => { g.setFlag('srShoes', 1); } },
  srGreen: { title: 'Under a flat black stone', body: P('It doesn’t look like much. It’s got ash baked on it.', 'You spit on it, and rub it with your thumb, and there’s no drag to it at all. And then the sun gets into it.', 'You’ve seen green before. You find you’d been a bit wrong about it.'), effect: (g) => { if (at(g, 'srGlass') === 'find') g.setStage('srGlass', 'give'); } },
};
const during = (q: string, ...s: string[]) => (g: GameApi) => s.includes(String(at(g, q)));
const things: WorldThing[] = [
  thing('srSledT', 'beacon', 2, 8, 'Look at the marks by the woodpile', 'srSled', 'tracks', during('srBeacon', 'look')),
  thing('srBookT', 'beacon', 4, 4, 'Read the beacon book', 'srBook', 'satchel', during('srBeacon', 'look')),
  thing('srBoxT', 'withyhut', -5, 4, 'Look at the coffin', 'srBox', 'none', during('srCoffin', 'her', 'back')),
  thing('srLumpT', 'limekiln', 3, -9, 'Turn the lump over', 'srLump', 'slab', during('srLime', 'lump')),
  thing('srCanvasT', 'limekiln', -3, -8, 'Lift the canvas', 'srCanvas', 'cloth', during('srLime', 'lump', 'faces')),
  thing('srStepsT', 'granary', -2, 8, 'Look at the steps', 'srSteps', 'grain', during('srGrain', 'look')),
  thing('srStickT', 'granary', 6, 6.5, 'Look at the tally stick', 'srStick', 'none', during('srGrain', 'look')),
  thing('srShoeT', 'strangler', -1, 1, 'Look at her shoes', 'srShoeR', 'none', during('srFig', 'look')),
  thing('srGreenT', 'glasscamp', 9, 4, 'Lift the flat black stone', 'srGreen', 'glint', during('srGlass', 'find')),
];

// ---------------------------------------------------------------- Quests
type Obj = { text: string; done?: boolean; marker?: string };
const Q = (id: string, name: string, region: string, giver: string, cast: string[], notes: QuestDef['notes'], obj: (g: GameApi, s: string) => Obj[], who: Record<string, string>): QuestDef => ({
  id, name, region, depth: 'quest', notes, objectives: (g: GameApi, s: string) => (s === 'done' ? [] : obj(g, s)),
  marks: (_g: GameApi, s?: string): Marks => (!s ? { [giver]: '!' } : who[s] ? { [who[s]]: '?' } : {}) as Marks, walk: { cast },
}) as unknown as QuestDef;
const quests: Record<string, QuestDef> = {
  srBeacon: Q('srBeacon', 'Not Lit', 'shingle', 'sr_merle', ['sr_merle', 'sr_ned'],
    (g, s) => (s === 'look' ? 'Somebody takes the wood off Merle Hobley’s beacon every night. She’s lit it once in twenty-eight years. There are marks by the woodpile, and there’s a book.' : s === 'him' ? 'The sledge tracks go along the shingle to a hut made out of a boat. The book says “Lit” once, twenty-two years ago, and then nothing for the rest of the month.' : s === 'back' ? 'It’s Ned, her husband. He takes the wood so that she’ll never light it again and see that it’s only herring boats, and know what it was the first time. Merle’s waiting to hear who it is.' : f(g, 'srBe') === 'kept' ? 'I didn’t tell her. She knew by the way it was stacked.' : 'She’d known all along that they were herring boats. So had he. Neither of them had said.'),
    (g, s) => (s === 'look' ? [{ text: 'Look at the marks by the woodpile', done: !!f(g, 'srSled'), marker: 'srSledT' }, { text: 'Read the beacon book', done: !!f(g, 'srBook'), marker: 'srBookT' }] : s === 'him' ? [{ text: 'Follow the sledge to the boat hut', marker: 'sr_ned' }] : [{ text: 'Go back up to Merle', marker: 'sr_merle' }]), { him: 'sr_ned', back: 'sr_merle' }),
  srCoffin: Q('srCoffin', 'Thursday at Two', 'sallow', 'sr_silas', ['sr_silas', 'sr_dilys'],
    (g, s) => (s === 'her' ? 'Silas Withey’s being buried on Thursday. He isn’t dead. He hasn’t spoken to his sister for thirty-one years, and he thinks she’d come to a funeral. She lives by a hollow oak.' : s === 'back' ? 'It’s his third funeral. She came to the other two, and stood behind the big willow, and so did he. She’s getting her shoes.' : 'He does the sides, and she does the corners.'),
    (_g, s) => (s === 'her' ? [{ text: 'Tell Dilys, by the hollow oak, about Thursday', marker: 'sr_dilys' }] : [{ text: 'Go and tell Silas she’s coming', marker: 'sr_silas' }]), { her: 'sr_dilys', back: 'sr_silas' }),
  srLime: Q('srLime', 'Good Lime', 'hill', 'sr_gaspare', ['sr_gaspare', 'sr_vittoria'],
    (g, s) => (s === 'lump' ? 'Gaspare Lodi burns the best lime on the Hill. There’s a lump by the ramp he wants turned over. He says it’s only stone.' : s === 'faces' ? 'It’s a statue. He’s been burning the old villas’ statues for lime, as his father did. The neck had been cut, very carefully, and there’s some canvas round the side of the ramp.' : s === 'her' ? 'He couldn’t burn the faces. He’s got two hundred and fourteen of them under a cloth. There’s a woman from the University, drawing the arches, who’d like to know where they all went.' : s === 'back' ? 'I’ve talked to Vittoria Nardi. Lodi’s waiting to hear if it’s a cart or a constable.' : 'There’s one he says good morning to.'),
    (g, s) => (s === 'lump' ? [{ text: 'Turn over the lump by the foot of the ramp', marker: 'srLumpT' }] : s === 'faces' ? [{ text: 'Look under the canvas', done: !!f(g, 'srFaces'), marker: 'srCanvasT' }, { text: 'Talk to Gaspare', marker: 'sr_gaspare' }] : s === 'her' ? [{ text: 'Find the woman drawing the arches', marker: 'sr_vittoria' }] : [{ text: 'Go back to Gaspare', marker: 'sr_gaspare' }]), { faces: 'sr_gaspare', her: 'sr_vittoria', back: 'sr_gaspare' }),
  srGrain: Q('srGrain', 'More Than There Was', 'shelves', 'sr_tilda', ['sr_tilda', 'sr_rufus'],
    (g, s) => (s === 'look' ? 'Tilda Marl keeps the tally for a granary two families share. Every morning there’s a cup more in it than there was. She wonders if it’s her mother, who’s dead.' : s === 'him' ? 'It’s barley, and it’s coming in through a loose board, from the way of the goat folds. Nineteen years down the stick there are six sacks crossed out, and a mouse.' : s === 'back' ? 'Rufus Cade took six sacks in the bad winter and said it was mice. He’s been putting them back by the cup ever since. He’s forty short. Tilda’s waiting.' : f(g, 'srGr') === 'kept' ? 'I told her it was her mother.' : 'He’s bringing the forty.'),
    (g, s) => (s === 'look' ? [{ text: 'Look at the granary steps', done: !!f(g, 'srSteps'), marker: 'srStepsT' }, { text: 'Look at the tally stick', done: !!f(g, 'srStick'), marker: 'srStickT' }] : s === 'him' ? [{ text: 'Follow the barley to the goat folds', marker: 'sr_rufus' }] : [{ text: 'Go back to Tilda', marker: 'sr_tilda' }]), { him: 'sr_rufus', back: 'sr_tilda' }),
  srFig: Q('srFig', 'In the Fig', 'cane', 'sr_rico', ['sr_rico', 'sr_odalys'],
    (g, s) => (s === 'look' ? 'Rico Quint’s grandmother went into a hollow fig eleven years ago and won’t come out. Her family bring her dinner every day. He’d like me to talk her round. He’s also had an offer for the tree.' : s === 'back' ? 'She comes out every night. She goes swimming, and plays cards. She only stays in for the visitors, because before she was in a tree she never had any. Rico wants to know what she said.' : 'She’s not coming out.'),
    (g, s) => (s === 'look' ? [{ text: 'Look round inside the fig', done: !!f(g, 'srShoes'), marker: 'srShoeT' }, { text: 'Talk to Odalys', marker: 'sr_odalys' }] : [{ text: 'Tell Rico something', marker: 'sr_rico' }]), { look: 'sr_odalys', back: 'sr_rico' }),
  srGlass: Q('srGlass', 'What Colour Is It', 'burnt', 'sr_clelia', ['sr_clelia', 'sr_nello'],
    (g, s) => (s === 'him' ? 'Nello Ferrant’s blind. He digs the glass, and holds it up, and Clelia tells him it’s green. It’s been slag for two years, and she’s sold nearly everything they had. She wants to know if he’s wondering.' : s === 'find' ? 'He’s known the whole time. He likes the way she says it. There’s one more real one, he says, under a flat black stone past the tents.' : s === 'give' ? 'It’s green. I could give it to either of them.' : 'It was really green.'),
    (_g, s) => (s === 'him' ? [{ text: 'Talk to Nello, on the bench', marker: 'sr_nello' }] : s === 'find' ? [{ text: 'Look under the flat black stone, past the tents', marker: 'srGreenT' }] : [{ text: 'Give the green glass to Clelia, or to Nello', marker: 'sr_clelia' }]), { him: 'sr_nello', give: 'sr_clelia' }),
};

// ---------------------------------------------------------------- Who they are
const L = (o: Record<string, unknown>) => o as unknown as Appearance;
const N = (id: string, name: string, title: string, look: Appearance, schedule: NpcDef['schedule'], barks: string[]): NpcDef => ({ land: 'serra', id, name, title, look, schedule, barks }) as NpcDef;
const npcs: NpcDef[] = [
  N('sr_merle', 'Merle Hobley', 'Keeps the beacon', L({ frame: 'f', skin: '#d8a688', hair: '#a8a49c', hairStyle: 3, eyes: '#5a6a7a', tunic: '#4a5a6a', trim: '#8a9a9a', trousers: '#4a4640', boots: '#2a241e', cape: '#3a4650', build: 1.0, age: 0.72, lashes: true }), stand('beacon', 4, 7, 0, 7), ['Not lit.', 'Mind the wood.']),
  N('sr_ned', 'Ned Hobley', 'Lives in a boat', L({ skin: '#c89474', hair: '#c8c4bc', hairStyle: 0, eyes: '#4a6a7a', tunic: '#5a6a70', trim: '#3a4a50', trousers: '#4a4236', boots: '#241e18', hat: 'cap', hatColor: '#2e3e4a', facial: 5, build: 1.0, age: 0.75 }), stand('hullhut', -3, 8, 0, 11), ['It’s very dry.', 'I know which way up it is.']),
  N('sr_silas', 'Silas Withey', 'Not dead', L({ skin: '#e0b494', hair: '#b8a890', hairStyle: 1, eyes: '#5a7a4a', tunic: '#5a6a3a', trim: '#a8a060', trousers: '#5a4a36', boots: '#3a2e20', hat: 'cap', hatColor: '#7a6a3a', facial: 3, build: 0.88, age: 0.68 }), stand('withyhut', -3, 6, 0, 9), ['Thursday, at two.', 'Never had a day’s illness.']),
  N('sr_dilys', 'Dilys Withey', 'Does corners', L({ frame: 'f', skin: '#e0b494', hair: '#c0b4a0', hairStyle: 4, eyes: '#5a7a4a', tunic: '#7a5a4a', trim: '#c8b088', trousers: '#4a3a30', boots: '#2e241a', apron: '#a8a07a', build: 1.05, age: 0.7, lashes: true }), stand('fallenoak', 6, 6, 9, 9), ['Don’t look at the corners.', 'He never sat up.']),
  N('sr_gaspare', 'Gaspare Lodi', 'Burns lime', L({ skin: '#b88860', hair: '#d8d4cc', hairStyle: 0, eyes: '#4a3a2a', tunic: '#b8b0a0', trim: '#8a8478', trousers: '#7a7468', boots: '#4a4438', apron: '#d8d4c8', facial: 4, build: 1.25, age: 0.55 }), stand('limekiln', 4, 8, 0, 11), ['White as milk.', 'It’s only stone.']),
  N('sr_vittoria', 'Vittoria Nardi', 'Of the University', L({ frame: 'f', skin: '#9a6a4a', hair: '#241c18', hairStyle: 5, eyes: '#3a2a1e', tunic: '#3a3a5a', trim: '#b8a070', trousers: '#3a3440', boots: '#241e1a', build: 0.92, age: 0.35, lashes: true }), stand('arches', -3, 6, -3, 0), ['You’re in my light.', 'One-fifth of an arch.']),
  N('sr_tilda', 'Tilda Marl', 'Keeps the tally', L({ frame: 'f', skin: '#c89a74', hair: '#5a3a24', hairStyle: 3, eyes: '#4a5a3a', tunic: '#a87a3a', trim: '#e0c890', trousers: '#5a4a3a', boots: '#3a2a1c', build: 0.98, age: 0.3, lashes: true }), stand('granary', 4, 8, 0, 12), ['A cup more.', 'Don’t talk, I’m counting.']),
  N('sr_rufus', 'Rufus Cade', 'Has four goats', L({ skin: '#b8886a', hair: '#8a8074', hairStyle: 0, eyes: '#4a4a3a', tunic: '#6a5a44', trim: '#8a7a5a', trousers: '#4a4236', boots: '#2a2018', facial: 6, build: 0.85, age: 0.72 }), stand('goatfold', 8, 8, 11, 11), ['They’re stopping.', 'It’s got to be level.']),
  N('sr_rico', 'Rico Quint', 'Being quiet', L({ skin: '#8a5a3a', hair: '#1e1814', hairStyle: 1, eyes: '#3a2618', tunic: '#d8a848', trim: '#f0e0b8', trousers: '#5a6a6a', boots: '#4a3424', build: 0.95, age: 0.22 }), stand('strangler', 5, 8, 0, 0), ['Shh.', 'She can hear a biscuit.']),
  N('sr_odalys', 'Odalys Quint', 'Not coming out', L({ frame: 'f', skin: '#7a4e34', hair: '#d8d4cc', hairStyle: 2, eyes: '#2e1e14', tunic: '#c8503a', trim: '#f0c860', trousers: '#5a3a30', boots: '#8a6a4a', build: 0.85, age: 0.92, lashes: true }), stand('strangler', 1, -1, 0, 4), ['I’m not coming out!', 'Who’s that? Have you got a basket?']),
  N('sr_clelia', 'Clelia Ferrant', 'Hunts glass', L({ frame: 'f', skin: '#c08a68', hair: '#6a3a24', hairStyle: 4, eyes: '#4a6a5a', tunic: '#6a4a3a', trim: '#4a9a7a', trousers: '#3a3430', boots: '#241e1a', build: 0.98, age: 0.55, lashes: true }), stand('glasscamp', -6, 7, -4, 9), ['It’s green, Nello.', 'Not so loud.']),
  N('sr_nello', 'Nello Ferrant', 'Digs glass', L({ skin: '#b07a58', hair: '#4a4038', hairStyle: 0, eyes: '#b8c0c0', tunic: '#4a4440', trim: '#8a5a3a', trousers: '#3a3430', boots: '#241e1a', facial: 4, build: 1.12, age: 0.6 }), stand('glasscamp', 1, 4, 1, 8), ['What colour is it?', 'Heavy on the left.']),
];

export const SERRA_ROADS_TALES: RegionContent = {
  id: 'serraRoads', quests, readables, npcs, things,
  pieces: ([['srPCoffin', 'willowcoffin', 'withyhut', -5.4, 4, 0.5], ['srPStick', 'tallystick', 'granary', 6, 5.8, 0], ['srPShoes', 'oldshoes', 'strangler', -1.6, 0.8, 0.8]] as const).map(([id, kind, w, x, z, ry]) => { const [X, Z] = put(w, x, z); return { id, kind, x: X, z: Z, y: W[w].y, ry: ry - W[w].q * Math.PI / 2, when: () => true }; }),
  dialogue: { sr_merle: merle, sr_ned: ned, sr_silas: silas, sr_dilys: dilys, sr_gaspare: gaspare, sr_vittoria: vittoria, sr_tilda: tilda, sr_rufus: rufus, sr_rico: rico, sr_odalys: odalys, sr_clelia: clelia, sr_nello: nello },
};
