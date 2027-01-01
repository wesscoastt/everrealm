import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { LEFTS as H } from '../serraSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE SHINGLE: "All Lefts" (Left Beach, world/serraSteads.ts).
//
// They used to send boots by sea with the lefts in one ship and the rights in another, so that nobody'd pinch them. Both went down
// on one night. Ever since, the lefts come in on Jetske Boon's side and the rights on Wobbe Tamm's, and he won't swap. Her
// husband was mate of the one with the lefts. He'd a brass nail in each heel, so that she'd hear him on the step. Wobbe's had
// the right one on a shelf for nine years. She's had the left for eleven.
//
//   lbBoots (Jetske Boon, with two hundred left boots):
//   'swap'    Ask him to swap. He won't.
//   'shelf'   His window. There's one with a lamp by it, and a brass nail in the heel.
//   'wobbe'   He found it nine years ago. He'd meant to go over that afternoon.
//   'choose'  Jetske's fence, or not. lbEnd = 'told' (you tell her) | 'him' (he takes it himself) | 'sea' (leave it on the tide line).

const Q = 'lbBoots';
type End = 'told' | 'him' | 'sea';
const how = (g: GameApi) => String(g.flag('lbHow') ?? '') as End | '';
const lbEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const finish = (g: GameApi, e: End): void => { g.setFlag('lbHow', e); g.setStage(Q, 'done'); g.addMarks(330); g.addXp('swimming', 5600); };

const jetske: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'tell' ? 'e1' : s === 'done' ? 'z1' : s === 'swap' ? 'aw' : 'ay'; },
  nodes: {
    a1: { text: 'What size are you?', options: [{ text: 'Why?', next: 'a2' }, { text: 'I’ve got boots, thanks.', next: 'a2' }] },
    a2: { text: 'I’ve got every size there is. They’re good boots. They’re new, if you don’t count the sea.', next: 'a3' },
    a3: { speaker: 'narrator', text: 'The fence is hung with boots, as far as it goes. There must be two hundred. It takes you a moment to see what’s wrong with them.', options: [{ text: 'They’re all left ones.', next: 'a4' }] },
    a4: { text: 'They’re all left ones.', next: 'a5' },
    a5: { text: 'It was a big order, for the army. They sent the lefts in one ship and the rights in another, so nobody’d pinch them. That’s clever, isn’t it? They both went down.', next: 'a6' },
    a6: { text: 'The lefts come in here. The current sends the rights round to him, over there.', next: 'a7' },
    a7: { speaker: 'narrator', text: 'Across the channel there’s another hut, and another fence. There’s a man on a box, with a boot in his lap. He’s not looking at you, and he’s making a point of it.', options: [{ text: 'Why don’t you swap?', next: 'a8' }] },
    a8: { text: 'You’d think so, wouldn’t you? I’ve waved. I’ve shouted. I went over once, and he’d gone to bed. It was two o’clock in the afternoon.', next: 'a9' },
    a9: { text: 'I’m not asking for much. I’d like to see one pair, before I die. You ask him. You’ve got a nice straight face.', effect: (g) => g.setStage(Q, 'swap') },
    aw: { text: 'Go round by the boards. Shout before you get there. He doesn’t like to be come up on.' },
    ay: { text: 'He said no? What’s he want with two hundred right boots? He’s only got the one right foot. I’ve counted.' },

    e1: { text: 'You’ve got a face on you. Did he say yes?', options: [{ text: 'He’s got one with a brass nail in the heel.', next: 'e2' }] },
    e2: { speaker: 'narrator', text: 'She doesn’t sit down. She straightens a boot on the fence. She straightens the one next to it.', next: 'e3' },
    e3: { text: 'Since when?', options: [{ text: 'Nine years.', next: 'e4' }] },
    e4: { text: 'Nine.', next: 'e5' },
    e5: { text: 'You’d better come and look at something.', next: 'e6' },
    e6: { speaker: 'narrator', text: 'She’s got a tin box under the step. There’s a boot in it, in a clean shirt. It’s a left. It’s got a brass nail in the heel.', next: 'e7' },
    e7: { text: 'It was here by the end of the first week. I’ve not been waiting for him. I knew by the Friday. I’ve been waiting for the other one.', next: 'e8' },
    e8: { text: 'You can’t bury one boot. People’d laugh. He’d laugh.', options: [{ text: 'Wobbe didn’t know how to tell you.', next: 'e9' }] },
    e9: { text: 'Nine years that man’s gone to bed in the afternoon. The poor old fool. Go and tell him to bring it over, and to have his tea.', effect: (g) => finish(g, 'told') },

    z1: { text: (g) => (lbEnd(g) === 'sea' ? 'It came in! It was on the tide line, on the Tuesday morning. It was as good as new.'
      : lbEnd(g) === 'him' ? 'I heard it on the step. Click. I was doing the potatoes. I didn’t turn round for a bit.'
      : 'He came across with it held out in front of him, like a cake. He’d ironed his collar.'), next: 'z2' },
    z2: { text: (g) => (lbEnd(g) === 'sea' ? 'It’d been polished. The sea doesn’t polish. He’d done the laces up, too, in a bow. I’ve not said anything. I waved, and he waved back.'
      : lbEnd(g) === 'him' ? 'He’d got it on. He’d put it on to walk over in, so he couldn’t turn back. It was two sizes too small. He’d come half a mile.'
      : 'We put them both up on the bank, where you can see the boats. And then he said, “What size are you?” I thought, well, here we go.'), next: 'z3' },
    z3: { text: (g) => (lbEnd(g) === 'sea' ? 'There was a left in my tide this morning, and a right next to it. The current doesn’t do that. I think he’s getting the idea.' : 'We’ve made ninety-four pairs. We don’t sell many. We just like to see them go by.') },
  },
};

const wobbe: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'swap' ? 'b1' : s === 'shelf' ? 'bw' : s === 'wobbe' ? 'c1' : s === 'tell' ? 'cw' : s === 'done' ? 'z1' : 'b0'; },
  nodes: {
    b0: { text: 'We’re shut.' },
    bw: { text: 'I’ve said no. I’m having a lie down.' },
    cw: { text: 'I’ve put my good collar on. I don’t know why. I’ve put the kettle on, and I’ve taken it off.' },
    b1: { text: 'We’re shut.', options: [{ text: 'It’s a hut.', next: 'b2' }, { text: 'I’ve come from over the water.', next: 'b2' }] },
    b2: { speaker: 'narrator', text: 'He’s got a boot in his lap, and a rag, and a tin of blacking. They’re all rights. Every one’s been polished.', next: 'b3' },
    b3: { text: 'How is she?', options: [{ text: 'She’d like to swap some boots.', next: 'b4' }] },
    b4: { text: 'No.', options: [{ text: 'She’d only like one pair.', next: 'b5' }, { text: 'What do you want with them?', next: 'b5' }] },
    b5: { text: 'She’d come over here to do it. She’d come in and sit down. She’d look about. No, I can’t have that.', next: 'b6' },
    b6: { text: 'You tell her that they’re not for swapping. You tell her I’m a bad-tempered old man. I’ve got to lie down now.', next: 'b7' },
    b7: { speaker: 'narrator', text: 'He goes and stands on the far side of his hut, where he thinks that you can’t see him. There’s a lamp lit in the window. It’s the middle of the day.', effect: (g) => g.setStage(Q, 'shelf') },

    c1: { text: 'You’ve looked in.', options: [{ text: 'Whose is it?', next: 'c2' }, { text: 'It’s got a brass nail in it.', next: 'c2' }] },
    c2: { text: 'He was mate of the one with the lefts. Foppe Boon. She put those nails in herself. It was so she’d hear him on the step.', next: 'c3' },
    c3: { text: 'I knew them both. I used to have my dinner there on Sundays. You’d hear it coming up the path. Click. And she’d go pink.', options: [{ text: 'How long have you had it?', next: 'c4' }] },
    c4: { text: 'It came in nine years ago, in October. I cleaned it up. I was going to take it over that afternoon.', next: 'c5' },
    c5: { text: 'And I thought, I’ll just find out what to say. And I’d not found it by the evening. So I thought, tomorrow.', next: 'c6' },
    c6: { text: 'And then it was a week, and I’d have had to say why it was a week. And then it was a year.', options: [{ text: 'And now it’s nine.', next: 'c7' }] },
    c7: { text: 'She’s out on that beach every morning, looking. She waves at me. She’s waiting for him, and I’ve got him on a shelf.', next: 'c8' },
    c8: { text: 'I keep the lamp lit. I thought that somebody should. What do I do?', options: [
      { text: 'I’ll go and tell her.', next: 'd1', moral: { id: 'lbBoots:told', a: 1, tr: { honesty: 2, courage: 1 }, npc: { lb_wobbe: 10, lb_jetske: 10 }, note: 'Told Jetske Boon that her husband’s other boot had been found, nine years before.' } },
      { text: 'Take it yourself. Now, before you think about it.', next: 'f1', moral: { id: 'lbBoots:him', a: 1, tr: { courage: 2, compassion: 1 }, npc: { lb_wobbe: 15, lb_jetske: 15 }, note: 'Had Wobbe Tamm take a boot back across the water himself.' } },
      { text: 'Put it on the tide line, on her side. Let her find it.', next: 'h1', moral: { id: 'lbBoots:sea', tr: { compassion: 2, deception: 2 }, npc: { lb_wobbe: 15, lb_jetske: 5 }, note: 'Had a boot left on the tide line, for Jetske Boon to find.' } },
      { text: 'I don’t know yet.' },
    ] },
    d1: { text: 'Would you? Tell her it’s clean. Tell her that I did it every Sunday.', effect: (g) => g.setStage(Q, 'tell') },
    f1: { text: 'I’ll get halfway, and I’ll come back. I’ve done it. I’ve done it four times.', options: [{ text: 'Then put it on.', next: 'f2' }] },
    f2: { speaker: 'narrator', text: 'He looks at the boot. He looks at his foot. He sits down on the box, and he starts to unlace his own.', next: 'f3' },
    f3: { text: 'It won’t go.', options: [{ text: 'Push.', next: 'f4' }] },
    f4: { speaker: 'narrator', text: 'It goes, more or less. He stands up, and he says something you won’t repeat. Then he sets off over the boards. Click. Click.', effect: (g) => finish(g, 'him') },
    h1: { text: 'So she’d never know I’d had it.', options: [{ text: 'She’d have it. That’s what matters.', next: 'h2' }] },
    h2: { text: 'I’ll go tonight, when her lamp’s out. I’ll give it one more go over, first.', next: 'h3' },
    h3: { speaker: 'narrator', text: 'He’s already got the blacking open. You think about telling him. But he looks happy, and it’s his boot to polish.', effect: (g) => finish(g, 'sea') },

    z1: { text: (g) => (lbEnd(g) === 'sea' ? 'She found it on the Tuesday. I watched her with the glass. She looked at it for a long time, and then she looked at me. I waved.'
      : lbEnd(g) === 'him' ? 'I’ve still got the blister. I’m keeping it.'
      : 'She’d had the left since the first Friday. Eleven years! She said, “I didn’t like to say.” I said, “No.”'), next: 'z2' },
    z2: { text: (g) => (lbEnd(g) === 'sea' ? 'I left a pair for her this morning. I thought, that’s a bit forward. But I’d done it by then.' : 'I go over for my dinner on Sundays. She’s put a nail in mine.') },
  },
};

const pelle: DialogueTree = { start: (g) => (lbEnd(g) ? 'z1' : 'p0'), nodes: {
  p0: { text: 'They’re free, if you don’t mind two lefts. Everybody round here’s got them. You just go a bit to one side.', next: 'p1' },
  p1: { text: 'I set off for school on Monday. I ended up at my gran’s.' },
  z1: { text: (g) => (lbEnd(g) === 'sea' ? 'Somebody’s left a right one on our step. It fits! I got to school. I wish they hadn’t.' : 'I’ve got a pair! I can go straight! I’ve been up and down here all morning.') },
} };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'All Lefts', region: 'shingle', depth: 'quest',
    notes: (g, s) => (({
      swap: 'Two shiploads of boots went down off Left Beach. The lefts come in to Jetske Boon, and the rights to Wobbe Tamm, across the water. She’d like to see one pair. He won’t speak to her.',
      shelf: 'He won’t swap. He’s afraid that she’d come in, and look about. He’s got a lamp lit in his window in the middle of the day.',
      wobbe: 'There’s one right boot on a shelf, with a lamp by it. It’s got a brass nail in the heel. The rest haven’t.',
      tell: 'It’s her husband’s. Wobbe’s had it for nine years, and he couldn’t think how to tell her. I said that I would.',
      done: how(g) === 'sea' ? 'Wobbe left the boot on the tide line, and she found it. He’d polished it. The sea doesn’t polish.' : how(g) === 'him' ? 'Wobbe took the boot back himself. He’d got it on. She heard him on the step.' : 'Jetske’s had the left one since the first week. She was only waiting for the other. They’ve buried the pair.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (_g, s) => (s === 'swap' ? [{ text: 'Ask Wobbe Tamm to swap, across the boards', marker: 'lb_wobbe' }]
      : s === 'shelf' ? [{ text: 'Look in at his window', marker: 'lbWindow' }]
      : s === 'wobbe' ? [{ text: 'Talk to Wobbe Tamm', marker: 'lb_wobbe' }]
      : s === 'tell' ? [{ text: 'Tell Jetske Boon', marker: 'lb_jetske' }] : []),
    marks: (_g, s): Marks => (!s ? { lb_jetske: '!' } : s === 'swap' || s === 'wobbe' ? { lb_wobbe: '?' } : s === 'tell' ? { lb_jetske: '?' } : {}),
    walk: { cast: ['lb_jetske', 'lb_wobbe'] },
  },
};

const things: WorldThing[] = [
  { land: 'serra', id: 'lbWindow', x: H.window.x, z: H.window.z, label: 'Look in at the window', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'shelf', use: (g) => { g.toast('There’s a shelf, with a lamp on it and one boot. It’s a right. It’s been polished till you could shave in it. There’s a brass nail in the heel.'); g.setStage(Q, 'wobbe'); } },
];

const JETSKE: Appearance = { frame: 'f', skin: '#d8a080', hair: '#c8c4bc', hairStyle: 2, eyes: '#4a7a9a', tunic: '#3e5a72', trim: '#d8c8a0', shirt: '#ece4d0', trousers: '#4a4a50', boots: '#2e241c', apron: true, build: 1.05, height: 0.97, age: 0.66 } as Appearance;
const WOBBE: Appearance = { skin: '#cc9272', hair: '#b8b0a4', hairStyle: 4, facial: 2, eyes: '#5a6a5a', tunic: '#6a5a48', trim: '#a8946a', shirt: '#e8e0cc', trousers: '#3e3e42', boots: '#241c16', build: 1, height: 1.03, age: 0.72 } as Appearance;
const PELLE: Appearance = { skin: '#e0b090', hair: '#d8b070', hairStyle: 5, eyes: '#4a7a8a', tunic: '#a8583a', trim: '#d8c890', shirt: '#ece4cc', trousers: '#4a5a6a', boots: '#3a2e22', freckles: true, build: 0.9, height: 0.7, age: 0 } as Appearance;
type At = { x: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: At, face: At, barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle' }], barks, when }) as NpcDef;
const npcs: NpcDef[] = [
  who('lb_jetske', 'Jetske Boon', 'Left boots', JETSKE, H.jetske, H.wobbe, ['What size are you?', 'They’re new, if you don’t count the sea.']),
  who('lb_wobbe', 'Wobbe Tamm', 'Right boots', WOBBE, H.wobbe, { x: H.wobbe.x + 4, z: H.wobbe.z - 6 }, ['We’re shut.'], (g) => lbEnd(g) !== 'him' && lbEnd(g) !== 'told'),
  // (after the pair's been made he's to be found on her side, with the other half)
  who('lb_wobbe_o', 'Wobbe Tamm', 'Right boots', WOBBE, H.over, H.jetske, ['That’s ninety-five.', 'Lefts to the left.'], (g) => lbEnd(g) === 'him' || lbEnd(g) === 'told'),
  who('lb_pelle', 'Pelle', 'In two left boots', PELLE, H.pelle, H.jetske, ['I keep going round!']),
];

export const ALL_LEFTS: RegionContent = {
  id: 'allLefts', npcs, quests, things, dialogue: { lb_jetske: jetske, lb_wobbe: wobbe, lb_wobbe_o: wobbe, lb_pelle: pelle },
};
