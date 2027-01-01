import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { BRA, TOR } from '../countyPeople';

// One for the Isle of Kell and one for Tolmen Moor (OWED 6). Where everything stands is data/countyPeople.ts; what shows is data/storyProps.ts.
//
// klPart, GONE FOR A PART (Brasswick). Meraud Tangye's kept half a bench for Alfred Nunn for sixty-one years. He went to Gullmouth for a whistle for
//   her kettle, and he said Thursday. Kilnfolk live to a hundred and forty; she was forty-four then, and she doesn't look it now. He'd got the whistle
//   by the Wednesday. He came back eleven years ago, an old man, and she hadn't changed, and he said, "Mind the step, miss," and got a job sweeping
//   the quay. She's known all along. She knew his step. She's giving him time, and nobody's ever told her how much of it mainlanders get.
//       book -> alf -> choose (`klPartEnd` = 'whistle' | 'coat' | 'bench') -> done
//
// tlLate, THE LATE JACK TREGENZA (Scarrow Tor). A man's washing a gravestone, and it's his. Jack was lost in the fog nine years ago; they had the tea
//   without a body, and he came back in the middle of it and stood in the porch to hear what they'd say about him, and nobody could think of anything.
//   Then his wife made something up. So he said he was Peter, his brother, and he's been doing what she said he did ever since. The burial club's sent
//   a woman about its forty marks, because Zillah wrote: Peter's asked her to marry him, and she can't, and she's afraid of getting Jack back.
//       club -> coal -> wife -> him -> choose (`tlLateEnd` = 'dead' | 'alive' | 'tea') -> done

const PT = 'klPart', LT = 'tlLate';
const pEnd = (g: GameApi) => String(g.flag('klPartEnd') ?? ''), tEnd = (g: GameApi) => String(g.flag('tlLateEnd') ?? '');
const finishP = (g: GameApi, e: 'whistle' | 'coat' | 'bench') => { g.take('kl_whistle', 1); g.setFlag('klPartEnd', e); g.setStage(PT, 'done'); g.addMarks(240); g.addXp('melee', 5200); g.give('kl_return', 1); };
const finishT = (g: GameApi, e: 'dead' | 'alive' | 'tea') => { g.setFlag('tlLateEnd', e); g.setStage(LT, 'done'); g.addMarks(190); g.addXp('melee', 4200); g.give('tl_form', 1); };

// ================================================================ Gone for a Part

const meraud: DialogueTree = {
  start: (g) => { const s = at(g, PT); return !s ? 'm1' : s === 'choose' ? 'c1' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    m1: { text: 'You can’t sit there. It’s reserved.', options: [{ text: 'I wasn’t going to.', next: 'm2' }, { text: 'Who for?', next: 'm3' }] },
    m2: { speaker: 'narrator', text: 'You were, a bit.', next: 'm3' },
    m3: { text: 'It’s for Alfred. He’s gone for a part. My kettle lost its whistle, and he said he knew a man in Gullmouth.', next: 'm4' },
    m4: { text: 'He said Thursday. He’s a bit late.', options: [{ text: 'When did he go?', next: 'm5' }] },
    m5: { text: 'June.', options: [{ text: 'That’s not so bad.', next: 'm6' }] },
    m6: { text: 'It’ll be sixty-one years, this June.', next: 'm7' },
    m7: { speaker: 'narrator', text: 'She looks about forty. There’s a little brass plate on the back of the bench, and she’s got half the letters worn off it with a cloth.', options: [
      { text: 'How old are you?', next: 'm8' }, { text: 'Has anybody heard from him?', next: 'm9' },
    ] },
    m8: { text: 'A hundred and five. I was only a girl when he went. I was forty-four.', next: 'm9' },
    m9: { text: 'Would you look in the boat book for me? It’s on the quay. I don’t like to ask them any more. They make a face.', options: [
      { text: 'I’ll look.', next: 'm10', effect: (g) => g.setStage(PT, 'book') },
      { text: 'I don’t think he’s coming.', next: 'm11' },
    ] },
    m10: { text: 'Nunn. Two Ns, and then another one.' },
    m11: { text: 'Everybody tells me that. Nobody’s ever told me where he is instead.', options: [{ text: 'I’ll look in the book.', effect: (g) => g.setStage(PT, 'book') }] },
    w: { text: 'Is he in it? Take your time. I’ve only the one kettle, it’s not as if I’m running an inn.' },

    c1: { text: 'You’ve been down there a good while. Is he in the book?', options: [
      { text: 'This came for you, on the boat.', next: 'c2' },
      { text: 'He’s on the quay, Meraud. He’s been there eleven years.', next: 'd1' },
    ] },
    c2: { speaker: 'narrator', text: 'She turns the whistle over. It’s been carried about. All its edges have gone soft, like a coin’s.', next: 'c3' },
    c3: { text: 'It doesn’t say who it’s from.', options: [
      { text: 'No. It doesn’t.', next: 'c4', moral: { id: 'klPart:whistle', tr: { loyalty: 2, honesty: -1 }, npc: { kl_alf: 15 }, note: 'Gave Meraud Tangye her whistle, and didn’t say who’d had it in his waistcoat.' }, effect: (g) => finishP(g, 'whistle') },
      { text: 'It’s from Alfred. He sweeps the quay.', next: 'd1' },
    ] },
    c4: { speaker: 'narrator', text: 'She screws it on to the spout herself. It takes her one turn. Then she sits down, on her own end, and puts the kettle on.', next: 'c5' },
    c5: { text: 'Well, then. He’ll be along behind it.' },

    d1: { text: 'I know he is.', options: [{ text: 'You know?', next: 'd2' }] },
    d2: { text: 'I knew his step. He drags the left one. He came up here and told me to mind the kerb, and I thought, he’s working up to it.', next: 'd3' },
    d3: { text: 'I didn’t like to hurry him. We’ve plenty of time.', options: [
      { text: 'He’s eighty-three.', next: 'd4' },
      { text: 'No. I suppose there isn’t any hurry.', next: 'dW' },
    ] },
    dW: { text: 'That’s what I think.' },
    d4: { text: 'That’s nothing. My mother was a hundred and thirty-eight, and she’d a bad chest.', options: [{ text: 'He’s from Gullmouth. They only get about ninety.', next: 'd5' }] },
    d5: { text: 'Ninety what?', options: [{ text: 'Years.', next: 'd6', moral: { id: 'klPart:bench', a: 2, tr: { honesty: 3 }, npc: { kl_meraud: 20 }, note: 'Told Meraud Tangye how long mainlanders get. Nobody had.' }, effect: (g) => finishP(g, 'bench') }] },
    d6: { speaker: 'narrator', text: 'The cloth stops.', next: 'd7' },
    d7: { text: 'I knew you were all quick. I thought people meant the walking.', next: 'd8' },
    d8: { speaker: 'narrator', text: 'She works it out on her fingers. It takes one hand, and two off the other. Then she gets hold of her end of the bench.', next: 'd9' },
    d9: { text: 'Well, don’t just stand there. Lift.', next: 'd10' },
    d10: { speaker: 'narrator', text: 'You carry it down the hill between you, with the kettle on it. She puts it down right in the middle of what he’s just swept.', next: 'd11' },
    d11: { text: 'Sit down, Alfred. I’ve only just found out.' },

    z: { text: (g) => (pEnd(g) === 'whistle' ? 'I put it on at seven, and he stops sweeping till it’s done. He thinks I can’t see him from here. He’ll be up when he’s ready. We’ve plenty of time.'
      : pEnd(g) === 'coat' ? 'He’s given me four different reasons so far. I like the one with the flood in it.'
      : 'Seven years, if he minds himself. So I’ve sat him down. I don’t know what he thought he was doing with that broom.') },
  },
};

const alf: DialogueTree = {
  start: (g) => { const s = at(g, PT); return s === 'alf' ? 'a1' : s === 'choose' ? 'b1' : s === 'done' ? 'z' : 'hi'; },
  nodes: {
    hi: { text: 'Mind the step.' },
    a1: { text: 'Mind the step.', options: [{ text: 'I’m looking for an Alfred Nunn.', next: 'a2' }] },
    a2: { speaker: 'narrator', text: 'He goes on sweeping. He’s done that bit. He does it again.', next: 'a3' },
    a3: { text: 'What’s he done?', options: [{ text: 'He’s late with a part.', next: 'a4' }] },
    a4: { speaker: 'narrator', text: 'He’s over eighty. He leans the broom on the rail, and it takes him two goes. Then he gets something out of his waistcoat.', next: 'a5' },
    a5: { text: 'I’d got it by the Wednesday.', options: [{ text: 'Sixty-one years ago.', next: 'a6' }] },
    a6: { text: 'My mother was ill. So I stopped for the winter. Then I thought, I can’t turn up after a winter with just a whistle. I’ll want a good reason.', next: 'a7' },
    a7: { text: 'So I waited till I’d got one. And every year it needed to be a better one.', options: [{ text: 'But you came back.', next: 'a8' }] },
    a8: { text: 'I was seventy-two. I’d learned it all off by heart. I came up that hill, and she was sat there.', next: 'a9' },
    a9: { text: 'She hadn’t changed. Not a hair. She was still forty-four. She looked right at me.', options: [{ text: 'What did you say?', next: 'a10' }] },
    a10: { text: '“Mind the kerb, miss.”', next: 'a11' },
    a11: { text: 'Then I came down here, and I asked them for a job.', next: 'a12' },
    a12: { speaker: 'narrator', text: 'He holds it out. It’s a brass whistle for a kettle. He’s kept it polished.', next: 'a13' },
    a13: { text: 'You give it to her. Say it came on the boat. It did. You needn’t say who was holding it.', effect: (g) => { g.give('kl_whistle', 1); g.setStage(PT, 'choose'); } },

    b1: { text: 'Has she got it? She’ll be pleased with that. It’s a good one, it’s got a C in it.', options: [
      { text: 'Take it up to her yourself.', next: 'b2' },
      { text: 'I’m just going.' },
    ] },
    b2: { text: 'Look at me. She’d think I was my own grandad.', options: [
      { text: 'She’s kept your half of the bench for sixty-one years.', next: 'b3' },
      { text: 'All right. I’ll take it.' },
    ] },
    b3: { speaker: 'narrator', text: 'He looks at his hands. There’s a good coat hung up behind him, out of the wind. It’s still got the price pinned in the collar.', next: 'b4' },
    b4: { text: 'I bought that for going up the hill in.', options: [
      { text: 'Then put it on.', next: 'b5', moral: { id: 'klPart:coat', a: 2, tr: { courage: 2, compassion: 2 }, npc: { kl_alf: 20, kl_meraud: 10 }, note: 'Got Alfred Nunn up the hill in his good coat, sixty-one years late.' }, effect: (g) => finishP(g, 'coat') },
      { text: 'It’s a nice coat.' },
    ] },
    b5: { speaker: 'narrator', text: 'He goes up the hill in it. He has to stop four times. At the bench he takes his hat off, and holds out the whistle.', next: 'b6' },
    b6: { text: 'They’d only the one. And there was a queue.', next: 'b7' },
    b7: { speaker: 'narrator', text: 'She moves her cloth off his half. “You’re late,” she says. He sits down.' },

    z: { text: (g) => (pEnd(g) === 'whistle' ? 'Did you hear it? Seven o’clock, every morning. That’s mine, that is.'
      : pEnd(g) === 'coat' ? 'She says I’ve missed sixty-one years of washing up. She’s been keeping count. I thought she’d shout. I think I’d got ready for shouting.'
      : 'I told her, I’ve got to sweep. And she said, “What for?” And do you know, I couldn’t think.') },
  },
};

const lovedayNodes: Record<string, DNode> = {
  pt1: { text: 'Alfred. He’s late. My gran used to take him out a cup of tea, in case.', next: 'pt2' },
  pt2: { text: 'She’s got it reserved till he comes. She pays me four marks a year. I put it up once, and she said he’d have something to say about that.', next: 'l1' },
  ptZ: { text: (g) => (pEnd(g) === 'bench' ? 'She’s had my bench away. I went down to ask for it back, and then I didn’t.' : pEnd(g) === 'coat' ? 'I took him out a cup of tea. I said, “That’s from my gran.” He said she’d made it a bit strong.' : 'It’s still reserved. There’s a whistle on that kettle now, though. Goes off at seven. I’ve stopped needing the cockerel.'), next: 'l1' },
};

// ================================================================ The Late Jack Tregenza

const jack: DialogueTree = {
  start: (g) => { const s = at(g, LT); return !s ? 'h1' : s === 'him' ? 'p1' : s === 'choose' ? 'q0' : s === 'done' ? 'z' : 'w'; },
  nodes: {
    h1: { speaker: 'narrator', text: 'A man’s washing a gravestone. He’s got a bucket, and he’s doing inside the letters with a twig.', next: 'h2' },
    h2: { text: 'Don’t mind me. I’m only tidying him up. He was my brother.', options: [{ text: 'I’m sorry.', next: 'h3' }, { text: 'It says he was punctual.', next: 'h4' }] },
    h3: { text: 'That’s all right. We weren’t close.', next: 'h5' },
    h4: { text: 'You could say that for him. They did.', next: 'h5' },
    h5: { text: 'There’s a woman outside the Tinners’ Arms, from the burial club. She’s asking everybody how he died. Would you find out what she’s been told?', options: [
      { text: 'Why?', next: 'h6' },
      { text: 'I’ll ask her.', effect: (g) => g.setStage(LT, 'club') },
    ] },
    h6: { text: 'I’d like mine to match.', options: [{ text: 'I’ll see what I can do.', effect: (g) => g.setStage(LT, 'club') }] },
    w: { text: 'I’m nearly round the J.' },

    p1: { text: 'Does it match?', options: [{ text: 'Nearly. Yours hasn’t got a bull in it.', next: 'p2' }, { text: 'You’re Jack.', next: 'p3' }] },
    p2: { text: 'A bull? Who’s put a bull in?', options: [{ text: 'You’re Jack. Aren’t you?', next: 'p3' }] },
    p3: { speaker: 'narrator', text: 'He puts the twig down in the bucket. He looks at the stone, and not at you.', next: 'p4' },
    p4: { text: 'I was at the tea, you know. I’d found the road about two o’clock. I stood in the porch, because I could hear they were all talking about me.', next: 'p5' },
    p5: { text: 'Only they weren’t. Mr Rescorla said, would anybody like to say a few words? And nobody did.', next: 'p6' },
    p6: { text: 'You could hear the urn. He said, “Well, he was punctual.” And somebody said, “He was. He was.”', options: [{ text: 'What about Zillah?', next: 'p7' }] },
    p7: { text: 'She got up. She’d gone bright red. She said, “He always brought the coal in.”', next: 'p8' },
    p8: { text: 'I never did. Not once. She’d stood there trying to think of something, and she’d had to make it up.', next: 'p9' },
    p9: { text: 'So I went in, and I said I was Peter. And then I went and got the coal.', options: [{ text: 'And you’ve done it ever since.', next: 'p10' }] },
    p10: { text: 'It’s only coal. I don’t know why I never did it before. I’d just never heard anybody say it.', next: 'q1', effect: (g) => g.setStage(LT, 'choose') },

    q0: { text: 'Have you told her yet? The club lady?', next: 'q1' },
    q1: { text: 'What are you going to say to her?', options: [
      { text: 'Nothing, yet. I think you should tell them. All of them.', next: 'q2' },
      { text: 'I’ll go and talk to her.' },
    ] },
    q2: { text: 'They know. Everybody knows. They’re very good about it.', options: [{ text: 'They don’t know you were in the porch.', next: 'q3' }] },
    q3: { speaker: 'narrator', text: 'He wrings his cloth out. There’s nothing in it.', next: 'q4' },
    q4: { text: 'Would they have to do the tea again?', options: [
      { text: 'I think they’d want to.', next: 'q5', moral: { id: 'tlLate:tea', a: 2, tr: { courage: 2, compassion: 2 }, rep: { scarrow: 5 }, npc: { tl_jack: 20, tl_zillah: 15, kitto: 5 }, note: 'Talked Jack Tregenza into going to his own funeral tea, and this time sitting at the front.', fame: 'got Scarrow Tor to hold Jack Tregenza’s funeral again', spread: 'local' }, effect: (g) => finishT(g, 'tea') },
      { text: 'Not if you don’t want it.' },
    ] },
    q5: { speaker: 'narrator', text: 'They do it that afternoon, out by the stone, with the same urn. Jack sits at the front. He’s told them about the porch, and nobody knows where to look.', next: 'q6' },
    q6: { speaker: 'narrator', text: 'Mr Rescorla asks if anybody would like to say a few words. It goes on till it’s dark.', next: 'q7' },
    q7: { speaker: 'narrator', text: 'The woman from the club stays for all of it. She’ll take her forty marks back at four a year, she says, and is anybody having that pasty?' },

    z: { text: (g) => (tEnd(g) === 'dead' ? 'I’m burying him properly, now I’m getting married. I’m putting a plant in.'
      : tEnd(g) === 'alive' ? 'It’s Jack. I’ve got to get used to it. It’s very short, isn’t it? I keep waiting for the rest.'
      : 'I was frightened nobody would say anything. And then I couldn’t get them to stop. I held a gate for Caddy Nankervis twenty years ago. She remembered it.') },
  },
};

const whybrow: DialogueTree = {
  start: (g) => { const s = at(g, LT); return s === 'club' ? 'w1' : s === 'choose' ? 'x1' : s === 'done' ? 'z' : !s ? 'hi' : 'w'; },
  nodes: {
    hi: { text: 'Good afternoon. You don’t happen to have known a Jack Tregenza, do you? No. Never mind.' },
    w: { text: 'Somebody here wrote that letter. And somebody here buys coal.' },
    w1: { text: 'Olive Whybrow. Ansbury and Counties Friendly Burial Club. We paid forty marks on a Jack Tregenza, nine years ago. Did you know him?', options: [{ text: 'I’ve only seen the stone.', next: 'w2' }] },
    w2: { text: 'Then you’re the one person here who hasn’t told me how he died.', options: [{ text: 'What have they said?', next: 'w3' }] },
    w3: { text: 'Fog. Or a shaft. The landlady says it was a bull, in the fog, and it fell down the shaft on top of him.', next: 'w4' },
    w4: { text: 'The constable says it was his heart. He said it twice. Then he bought me a pasty.', options: [{ text: 'Why are you asking now?', next: 'w5' }] },
    w5: { text: 'I wouldn’t be. I don’t go digging people up. But somebody wrote to us.', next: 'w6' },
    w6: { speaker: 'narrator', text: '“Jack Tregenza isn’t dead. Please will somebody come.” It isn’t signed. It’s written on the back of a coal bill.', next: 'w7' },
    w7: { text: 'Nobody puts “please” for a joke. I’d like to know who it was, and if they’re all right. They won’t tell me. They might tell you.', options: [
      { text: 'I’ll ask about.', effect: (g) => g.setStage(LT, 'coal') },
    ] },

    x1: { text: 'You’ve found my letter-writer, haven’t you? You’ve got the face on.', options: [
      { text: 'He’s dead, Miss Whybrow. It was fog.', next: 'x2' },
      { text: 'He’s alive. He’s over there, washing his gravestone.', next: 'y1' },
      { text: 'Not yet.' },
    ] },
    x2: { speaker: 'narrator', text: 'She looks past you. He’s crossing the road with a coal scuttle, full, in both hands. He says good afternoon to her.', next: 'x3' },
    x3: { text: 'And that’ll be the brother.', options: [
      { text: 'That’s Peter.', next: 'x4', moral: { id: 'tlLate:dead', tr: { loyalty: 3, honesty: -3 }, rep: { scarrow: 4 }, npc: { tl_jack: 15, tl_zillah: 20, kitto: 5 }, note: 'Told the burial club that Jack Tregenza was dead, while he walked past with the coal.' }, effect: (g) => finishT(g, 'dead') },
      { text: 'No. That’s Jack.', next: 'y1' },
    ] },
    x4: { text: 'Is it? He isn’t on the form. Eleven years married, and she never put down that he’d a brother.', next: 'x5' },
    x5: { speaker: 'narrator', text: 'She watches him hold the door open with his foot. She watches for some time. Then she gets her pen out.', next: 'x6' },
    x6: { text: 'I’ll put fog. I never did care for the bull.' },

    y1: { text: 'Ah.', next: 'y2' },
    y2: { text: 'Then I’m afraid he owes us forty marks.', options: [
      { text: 'They haven’t got it. It’s on the roof.', next: 'y3', moral: { id: 'tlLate:alive', tr: { honesty: 3 }, rep: { scarrow: 1 }, npc: { tl_jack: 5, tl_zillah: 5 }, note: 'Told the burial club that Jack Tregenza was alive. It wanted its forty marks back.' }, effect: (g) => finishT(g, 'alive') },
    ] },
    y3: { text: 'No. They never have. Four marks a year, then. He’ll have to stop alive till it’s paid. I’ll put that in.', next: 'y4' },
    y4: { speaker: 'narrator', text: 'She calls him Jack, across the road, and he puts his bucket down. He looks like a man who’s been asked for his coat back.', next: 'y5' },
    y5: { speaker: 'narrator', text: 'He goes indoors. Zillah’s on the step, with her hand over her mouth. Then he comes out again with the scuttle, and goes round the back for the coal.' },
    z: { text: 'Twenty-two years I’ve done this. I’ve been to a great many of these teas. He’s the first one who’s ever passed the cake.' },
  },
};

const zillah: DialogueTree = {
  start: (g) => { const s = at(g, LT); return s === 'wife' ? 'g1' : s === 'done' ? 'z' : s === 'him' || s === 'choose' ? 'w' : 'hi'; },
  nodes: {
    hi: { text: 'If it’s about Jack, it was fog.' },
    w: { text: 'I don’t know what I want her to put. I only wanted somebody to come and look.' },
    g1: { text: 'If it’s about the bull, I never said a bull. That was Senara.', options: [{ text: 'You wrote the letter.', next: 'g2' }] },
    g2: { speaker: 'narrator', text: 'She looks across at the stone. He’s stood back from it with his head on one side. He’s missed a bit, and he goes back.', next: 'g3' },
    g3: { text: 'That’s him. That’s Jack. Everybody knows that’s Jack.', options: [{ text: 'He told me he was Jack’s brother.', next: 'g4' }] },
    g4: { text: 'He got lost in the fog. Four days. So we had the tea without him, and he walked in on it. And I’d already spent the forty marks.', options: [{ text: 'What on?', next: 'g5' }] },
    g5: { text: 'The roof. So he said he was Peter. And Mr Rescorla said, “How do you do,” and that was that. I thought it’d be about a week.', options: [{ text: 'And it’s been nine years.', next: 'g6' }] },
    g6: { text: 'I had eleven years of Jack. He never hit me. He never anything me. I’d carry the coal in past him, and he’d lift his feet up.', next: 'g7' },
    g7: { text: 'Peter brings it in. Every night. And then he says, “Is there anything else?” I don’t know where he got it from.', options: [{ text: 'Then why did you write?', next: 'g8' }] },
    g8: { text: 'He’s asked me to marry him. Peter has. And I can’t, can I? I’m married to that.', next: 'g9' },
    g9: { speaker: 'narrator', text: 'She means the stone.', next: 'g10' },
    g10: { text: 'So I posted it. And I came home, and I thought, if it’s put right, he’ll be Jack. What if I get Jack back?', options: [
      { text: 'I’ll talk to him.', effect: (g) => g.setStage(LT, 'him') },
    ] },
    z: { text: (g) => (tEnd(g) === 'dead' ? 'We’re to be married in the spring. Mr Rescorla says he can keep his face straight if we’re quick. I’ll be Mrs Tregenza. I’ll hardly know myself.'
      : tEnd(g) === 'alive' ? 'He came in, and he sat down in Jack’s chair, and I thought, here we go. Then he said, “Is there anything else?”'
      : 'He never told me he was in the porch. Nine years. I said, “You heard me make that up.” And he said, “It was the nicest thing anybody said.”') },
  },
};

const kittoNodes: Record<string, DNode> = {
  lt1: { text: 'It was a bull.', options: [{ text: 'In the fog?', next: 'lt2' }] },
  lt2: { text: 'Down the shaft.', options: [{ text: 'Did you see it?', next: 'lt3' }] },
  lt3: { text: 'Nobody could see it. There was fog.' },
  ltZ: { text: (g) => (tEnd(g) === 'dead' ? 'Peter’s having his breakfast here on the morning. He wants to know if Jack’s slate’s still open. I’ve told him it died with him.' : tEnd(g) === 'alive' ? 'Jack’s back, then. He owes me for eleven pints. I’d crossed them off.' : 'We got through four urns. I said he’d once brought a glass back to the bar. I’d have said it the first time, only I didn’t like to be the one to start.') },
};

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [PT]: {
    id: PT, name: 'Gone for a Part', region: 'kell', depth: 'quest',
    notes: (g, s) => ({
      book: 'Meraud Tangye’s keeping half a bench in Brasswick for a man called Alfred Nunn. He went to Gullmouth for a whistle for her kettle, and he said he’d be back on Thursday. That was sixty-one years ago. She’d like me to look in the boat book.',
      alf: 'He’s in the book twice. He went out sixty-one years ago. And he came back, eleven years ago, on a single ticket. Somebody who’s always on the quay would know where he went.',
      choose: 'Alfred Nunn sweeps the quay. He’s eighty-three. He came back to tell Meraud he was sorry, and she hadn’t aged a day, and he told her to mind the kerb. Now I’ve got her whistle.',
      done: pEnd(g) === 'whistle' ? 'Meraud’s kettle whistles at seven every morning, and a man on the quay stops sweeping to listen. I didn’t tell her who sent it.' : pEnd(g) === 'coat' ? 'Alfred Nunn went up the hill in his good coat. She told him he was late.' : 'Nobody had ever told Meraud how long mainlanders get. She’s moved the bench.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'book' ? [{ text: 'Look in the boat book, on the quay', marker: 'klBoatBook' }] : s === 'alf' ? [{ text: 'Ask the man who sweeps the quay', marker: 'kl_alf' }]
      : s === 'choose' ? [{ text: 'Take the whistle to Meraud', marker: 'kl_meraud' }, { text: 'Or talk to Alfred', marker: 'kl_alf' }] : []),
    marks: (_g, s): Marks => (!s ? { kl_meraud: '!' } : s === 'alf' ? { kl_alf: '?' } : s === 'choose' ? { kl_meraud: '?', kl_alf: '?' } : {}),
    walk: { cast: ['kl_meraud', 'kl_alf'] },
  },
  [LT]: {
    id: LT, name: 'The Late Jack Tregenza', region: 'tolmen', depth: 'quest',
    notes: (g, s) => ({
      club: 'A man in Scarrow Tor’s washing his brother Jack’s gravestone. There’s a woman from the burial club asking how Jack died. He wants to know what she’s been told, so that his will match.',
      coal: 'Everybody in Scarrow Tor’s told Miss Whybrow a different way that Jack Tregenza died. But somebody wrote to her club to say that he didn’t, on the back of a coal bill. They said please.',
      wife: 'Everybody on the Tor burns turf. There’s one house with coal by the door, and it’s Zillah Tregenza’s.',
      him: 'Jack’s alive. He’s the man with the bucket. He’s been his own brother for nine years, and Zillah says Peter’s a better husband than Jack ever was. He’s asked her to marry him. She’s afraid that if it’s put right, she’ll get Jack back.',
      choose: 'Jack stood in the porch at his own funeral, and nobody could think of anything to say about him. So his wife made something up, and he’s been doing it ever since. Miss Whybrow still wants to know if he’s dead.',
      done: tEnd(g) === 'dead' ? 'I told the burial club that Jack Tregenza was dead. He’s getting married in the spring.' : tEnd(g) === 'alive' ? 'Jack Tregenza’s alive, and he’s got to stop that way till he’s paid for his funeral. He still brings the coal in.' : 'They held Jack Tregenza’s funeral tea again, and this time everybody had something to say.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'club' ? [{ text: 'Talk to the woman from the burial club', marker: 'tl_whybrow' }] : s === 'coal' ? [{ text: 'Find out who buys coal in Scarrow Tor', marker: 'tlCoal' }] : s === 'wife' ? [{ text: 'Talk to Zillah Tregenza', marker: 'tl_zillah' }]
      : s === 'him' ? [{ text: 'Talk to the man at the gravestone', marker: 'tl_jack' }] : s === 'choose' ? [{ text: 'Give Miss Whybrow her answer', marker: 'tl_whybrow' }, { text: 'Or talk to Jack', marker: 'tl_jack' }] : []),
    marks: (_g, s): Marks => (!s ? { tl_jack: '!' } : s === 'club' ? { tl_whybrow: '?' } : s === 'wife' ? { tl_zillah: '?' } : s === 'him' ? { tl_jack: '?' } : s === 'choose' ? { tl_whybrow: '?', tl_jack: '?' } : {}),
    walk: { cast: ['tl_jack', 'tl_whybrow', 'tl_zillah'] },
  },
};

const things: WorldThing[] = [
  { id: 'klBoatBook', ...BRA.book, label: 'Look in the boat book', radius: 2.4, look: 'none', when: (g) => at(g, PT) === 'book',
    use: (g) => { g.setStage(PT, 'alf'); g.toast('Sixty-one years back, in June: “A. NUNN, to Gullmouth. Return. Back Thursday.” You turn to the end, to see who’s been lately. And eleven years ago: “A. NUNN, from Gullmouth. Single.”'); } },
  { id: 'tlCoal', ...TOR.coal, label: 'Look at the coal', radius: 2.4, look: 'none', when: (g) => at(g, LT) === 'coal',
    use: (g) => { g.setStage(LT, 'wife'); g.toast('Everybody else on the Tor burns turf. It’s free. There’s one house with coal by the door, and the scuttle’s full to the brim. Somebody’s blacked it, and polished the handle.'); } },
];

// ================================================================ People

const KILN = { skin: '#c89a78', eyes: '#4a3a2a', height: 0.84, build: 1.35 };
const MERAUD: Appearance = { ...KILN, frame: 'f', hair: '#6a3a22', hairStyle: 4, tunic: '#3e5a5a', trim: '#d8b050', trousers: '#3a3230', boots: '#1e1a16', apron: true, lashes: true, freckles: true, age: 0.35 };
const ALF: Appearance = { skin: '#e4bfa2', hair: '#e8e4dc', hairStyle: 3, facial: 2, eyes: '#5a7a8a', tunic: '#5a5a52', trim: '#8a8474', shirt: '#d8d0bc', trousers: '#3e3c38', boots: '#241e1a', hat: 'cap', hatColor: '#4a4a46', age: 1, build: 0.88 };
const ALF_COAT: Appearance = { ...ALF, tunic: '#2a3a5a', trim: '#c8a860', shirt: '#f0ece0', cape: undefined, hat: 'none' };
const JACK: Appearance = { skin: '#d8ac8c', hair: '#5a4630', hairStyle: 3, facial: 3, eyes: '#4a5a4a', tunic: '#5a5644', trim: '#8a7a54', shirt: '#d8ccb0', trousers: '#3a3630', boots: '#2a2018', age: 0.5, build: 1.05 };
const WHYBROW: Appearance = { frame: 'f', skin: '#e0b898', hair: '#8a8078', hairStyle: 2, eyes: '#4a4a5a', tunic: '#2e2e38', trim: '#8a8a98', shirt: '#e8e4dc', trousers: '#26262e', boots: '#16141a', hat: 'wide', hatColor: '#22222a', lashes: true, age: 0.55, build: 1.0 };
const ZILLAH: Appearance = { frame: 'f', skin: '#d8a888', hair: '#4a3222', hairStyle: 2, eyes: '#4a5a3a', tunic: '#6a4450', trim: '#c8a880', trousers: '#3a2e30', boots: '#241c18', apron: true, lashes: true, age: 0.45, build: 1.05 };
type P = { x: number; y: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: P, face: { x: number; z: number }, when: ((g: GameApi) => boolean) | undefined, barks: string[], anim: NpcDef['schedule'][number]['anim'] = 'idle', held?: NpcDef['schedule'][number]['held']): NpcDef =>
  ({ land: 'counties', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim, held, sitOn: anim === 'seated' ? 0.51 : undefined, y: p.y }], when, barks }) as NpcDef;
const S = { x: BRA.seat.x, z: BRA.seat.z - 5 }, QS = { x: BRA.quaySeat.x, z: BRA.quaySeat.z - 5 };
const npcs: NpcDef[] = [
  who('kl_meraud', 'Meraud Tangye', 'Keeping a seat', MERAUD, BRA.meraud, BRA.street, (g) => at(g, PT) !== 'done', ['It’s reserved.', 'He’s only gone for a part.']),
  who('kl_meraud_s', 'Meraud Tangye', 'Keeping a seat', MERAUD, BRA.seat, S, (g) => pEnd(g) === 'whistle' || pEnd(g) === 'coat', ['That’s boiling.'], 'seated'),
  who('kl_meraud_q', 'Meraud Tangye', 'In a hurry', MERAUD, BRA.quaySeat, QS, (g) => pEnd(g) === 'bench', ['Drink that while it’s hot.'], 'seated'),
  who('kl_alf', 'The sweeper', 'Keeps the quay', ALF, BRA.alf, BRA.sea, (g) => at(g, PT) !== 'done' || pEnd(g) === 'whistle', ['Mind the step.', 'Mind that rope.'], 'sweep', 'broom'),
  who('kl_alf_c', 'Alfred Nunn', 'Back on Thursday', ALF_COAT, BRA.seat2, { x: BRA.seat2.x, z: S.z }, (g) => pEnd(g) === 'coat', ['There was a queue.'], 'seated'),
  who('kl_alf_q', 'Alfred Nunn', 'Sitting down', ALF, BRA.quaySeat2, { x: BRA.quaySeat2.x, z: QS.z }, (g) => pEnd(g) === 'bench', ['That bit wants doing.', 'I’m not allowed up.'], 'seated'),
  who('tl_jack', 'Peter Tregenza', 'Jack’s brother', JACK, TOR.jack, TOR.stone, (g) => at(g, LT) !== 'done' || tEnd(g) === 'dead', ['I’m only tidying him up.']),
  who('tl_jack_a', 'Jack Tregenza', 'Alive', JACK, TOR.jack, TOR.inn, (g) => tEnd(g) === 'alive' || tEnd(g) === 'tea', ['Is there anything else?', 'After you.']),
  who('tl_whybrow', 'Olive Whybrow', 'Ansbury and Counties Friendly Burial Club', WHYBROW, TOR.club, TOR.inn, (g) => at(g, LT) !== 'done', ['A bull.', 'Did you know him?']),
  who('tl_whybrow_t', 'Olive Whybrow', 'Stopped for the tea', WHYBROW, TOR.clubTea, TOR.tea, (g) => tEnd(g) === 'tea', ['Is anybody having that?']),
  who('tl_zillah', 'Zillah Tregenza', 'Jack’s widow', ZILLAH, TOR.zillah, TOR.inn, (g) => tEnd(g) !== 'tea', ['It was fog.']),
  who('tl_zillah_t', 'Zillah Tregenza', 'Jack’s wife', ZILLAH, TOR.zillahTea, TOR.tea, (g) => tEnd(g) === 'tea', ['There’s more in the urn.']),
];

const items: ItemDef[] = [
  { id: 'kl_whistle', name: 'A whistle for a kettle', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'whistle', a: '#d8b050', b: '#8a6a2a' }, desc: 'Brass, and it’s got a C in it. He had it by the Wednesday.' },
  { id: 'kl_return', name: 'The other half of a return ticket', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'letter', a: '#e0d0a8', b: '#8a5a3a' }, desc: 'Gullmouth to Brasswick, and good for Thursday. It doesn’t say which one.' },
  { id: 'tl_form', name: 'A burial club form, with crossings out', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'letter', a: '#e8e4d8', b: '#3a3a48' }, desc: '“DECEASED: Jack Tregenza.” “CAUSE: fog, a shaft, his heart, a bull.” Somebody’s put a question mark after “bull”.' },
];

export const ISLE_MOOR: RegionContent = {
  id: 'isleMoor', items, npcs, quests, things,
  dialogue: { kl_meraud: meraud, kl_meraud_s: meraud, kl_meraud_q: meraud, kl_alf: alf, kl_alf_c: alf, kl_alf_q: alf, tl_jack: jack, tl_jack_a: jack, tl_whybrow: whybrow, tl_whybrow_t: whybrow, tl_zillah: zillah, tl_zillah_t: zillah },
  hooks: (D) => {
    hook(D, 'loveday_hocking', () => undefined, lovedayNodes);
    addOption(D, 'loveday_hocking', 'l1', { text: 'Who’s that bench reserved for?', next: 'pt1', cond: (g) => at(g, PT) !== 'done' });
    addOption(D, 'loveday_hocking', 'l1', { text: 'About the bench.', next: 'ptZ', cond: (g) => at(g, PT) === 'done' });
    hook(D, 'kitto', () => undefined, kittoNodes);
    addOption(D, 'kitto', 'main', { text: 'How did Jack Tregenza die?', next: 'lt1', cond: (g) => !!at(g, LT) && at(g, LT) !== 'done' });
    addOption(D, 'kitto', 'main', { text: 'How’s Jack Tregenza?', next: 'ltZ', cond: (g) => at(g, LT) === 'done' });
  },
};
