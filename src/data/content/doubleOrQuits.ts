import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { STACK as H } from '../farSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// GANNET: "Double or Quits" (the Winch House and the Stack, world/farSteads.ts).
//
// Forty years ago Eb Trice bet Hector Sayle five marks that he could live alone on the Stack for a year. It's been double or quits every
// midsummer since. It comes to 2,748,779,069,440 marks, and it's midnight tonight. Hector winds him his dinner.
//
//   gnBet (Hector, at the winch):
//   'wind'    Three turns of the handle, and the basket goes over.
//   'terms'   What it says on the wall. ALONE.
//   'over'    In the basket, with the pudding. Eb: he cheated. In the fourteenth year he came across, when they buried Hector's wife. He
//             stood at the back. He's been losing for twenty-five years, and he's never said.
//   'back'    Hector: he knows. He saw him. He'd left the basket over that night, and he never leaves the basket over.
//   'choose'  gnEnd = 'down' (Eb comes home) | 'join' (Hector goes over, so it isn't alone, so it's off) | 'again' (double, and say nothing).

const Q = 'gnBet', NOW = '2,748,779,069,440', NEXT = '5,497,558,138,880';
type End = 'down' | 'join' | 'again';
const how = (g: GameApi) => String(g.flag('gnHow') ?? '') as End | '';
const gnEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const turns = (g: GameApi) => Number(g.flag('gnTurns') ?? 0);
const finish = (g: GameApi, e: End): void => { g.setFlag('gnHow', e); g.setStage(Q, 'done'); g.addMarks(200); g.addXp('fishing', 3200); };

const hector: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'wind' ? 'aw' : s === 'terms' ? 'b0' : s === 'over' ? 'b5' : s === 'back' ? 'c1' : s === 'choose' ? 'd1' : 'z1'; },
  nodes: {
    a1: { text: 'You’ve got arms. Take that handle, would you? It’s his dinner, and it’s going cold.', options: [{ text: 'Whose dinner?', next: 'a2' }, { text: 'I’m only passing.' }] },
    a2: { text: 'His. Over there. That’s him, with the beans.', next: 'a3' },
    a3: { speaker: 'narrator', text: 'There’s a rock standing up out of the sea, with a hut on it. There’s a man on the doorstep, and he’s got a napkin on.', next: 'a4' },
    a4: { text: 'Ebenezer Trice. He’s a fool, and he can’t cook. I do him a pudding on a Sunday. Three good turns, and keep it level, there’s gravy.', effect: (g) => g.setStage(Q, 'wind') },
    aw: { text: 'It won’t wind itself. I’ve been waiting forty years for it to wind itself.' },
    b0: { text: 'There. He’ll say it’s cold. It’s on the wall there, if you’re wondering. Go on and read it, everybody does.' },
    b5: { text: 'Get in, if you’re going. Keep your elbows in, and don’t look at the gap. And see if he’s finished with my blue dish.' },
    c1: { text: 'Well? Is he giving in?', options: [{ text: 'He says you’re to give in.', next: 'c2' }] },
    c2: { text: `It’s ${NOW} marks. I’ve got eleven, and a goat. So it’s double, at midnight. It’ll be ${NEXT}.`, options: [{ text: 'Has he ever come off it? In all that time?', next: 'c3' }] },
    c3: { speaker: 'narrator', text: 'Hector goes over to the winch, and wipes the handle, which is clean.', next: 'c4' },
    c4: { text: 'I’ll tell you something, and you’re not to tell him. He’s cheated.', options: [{ text: 'Has he?', next: 'c5' }] },
    c5: { text: 'Year fourteen. We were burying my Sal. And I looked round, and there he was at the back, by the font. He’d combed his hair. He’d got his boots on the wrong feet.', next: 'c6' },
    c6: { text: 'He went before the end. I suppose he thought he’d been quick.', options: [{ text: 'So you’d won. Twenty-five years ago.', next: 'c7' }, { text: 'How did he get across?', next: 'c7b' }] },
    c7: { text: 'Forty thousand marks. He’d have had to come home and be poor about it.', next: 'c7b' },
    c7b: { text: 'I’d left the basket over there, that night. I never leave the basket over.', next: 'c8' },
    c8: { text: 'I thought he might want it. He’d known her longer than me.', next: 'c9' },
    c9: { text: 'Then in the morning he’d sent it back, with the dish in. He’d washed it. He’s never washed a dish before or since.', effect: (g) => g.setStage(Q, 'choose'), next: 'd1' },
    d1: { text: 'It’s midnight tonight. He’ll hang his lamp out for double, and then I hang mine. You’ve seen the both of us. What do you say?', options: [
      { text: 'Fetch him home. He knows you know. He’d have to be a fool not to.', next: 'e1', moral: { id: 'gnBet:down', a: 2, tr: { honesty: 2, courage: 1 }, npc: { gn_hector: 5, gn_eb: 5 }, note: 'Told two old men on Gannet what each of them had told you, and got Ebenezer Trice off the Stack.' } },
      { text: 'It only says “alone”. Go over there and have your dinner with him.', next: 'j1', moral: { id: 'gnBet:join', a: 2, tr: { compassion: 2, loyalty: 1 }, npc: { gn_hector: 15, gn_eb: 15 }, note: 'Ended a forty-year bet by reading it again.' } },
      { text: 'Hang your lamp out.', next: 'k1', moral: { id: 'gnBet:again', tr: { loyalty: 2, deception: 1 }, npc: { gn_hector: 10, gn_eb: 10 }, note: 'Kept Hector Sayle’s secret from Ebenezer Trice, and Ebenezer Trice’s from Hector Sayle.' } },
      { text: 'I’ll think about it.' },
    ] },
    e1: { text: 'He told you?', options: [{ text: 'He told me he stood at the back.', next: 'e2' }] },
    e2: { speaker: 'narrator', text: 'Hector doesn’t say anything. He takes hold of the handle, and he starts to wind the empty basket over. He winds it a good deal faster than he does a dinner.', next: 'e3' },
    e3: { speaker: 'narrator', text: 'It sits there. It sits there for so long that you’ve both stopped looking. And then the wire goes tight.', next: 'e4' },
    e4: { text: 'Take the other side. He’s put weight on.', effect: (g) => finish(g, 'down') },
    j1: { text: 'What do you mean, it says “alone”?', options: [{ text: 'If you’re there, he isn’t alone. So nobody’s won. So there’s nothing to double.', next: 'j2' }] },
    j2: { speaker: 'narrator', text: 'He goes and reads it. He reads it with his finger. It’s been on his wall for forty years.', next: 'j3' },
    j3: { text: 'I wrote that.', next: 'j4' },
    j4: { text: 'We could have done that any time.', options: [{ text: 'You could have done it tonight.', next: 'j5' }] },
    j5: { text: 'I’ll want my pillow. And there’s the goat. No, the goat can stop here. Who’s going to do the winding?', next: 'j6' },
    j6: { speaker: 'narrator', text: 'He’s got one leg in the basket already. You take the handle.', effect: (g) => finish(g, 'join') },
    k1: { text: 'Double?', options: [{ text: 'Double. What’s another two million million?', next: 'k2' }] },
    k2: { speaker: 'narrator', text: 'He lights it, and he hangs it up on the gallows. After a bit there’s another one, across the water, no bigger than a star. They both hang there.', next: 'k3' },
    k3: { text: 'That’s him, then. That’s another year.', next: 'k4' },
    k4: { text: 'He’ll want something hot tomorrow. He gets a chest, in the back end.', effect: (g) => finish(g, 'again') },
    z1: { text: (g) => (gnEnd(g) === 'down' ? 'He snores. Forty years, and nobody told me. I’ve had to put my bed in with the goat.'
      : gnEnd(g) === 'join' ? 'We’ve only the one chair. And there’s nobody to wind the dinner. We’ve got both the baskets, and they’re both at this end.' : `${NEXT}. I did it on the back of the door. I’m running out of door.`), next: 'z2' },
    z2: { text: (g) => (gnEnd(g) === 'down' ? 'We went up and saw Sal on Sunday. He stood at the front. He’d got his boots right.'
      : gnEnd(g) === 'join' ? 'There’s a girl comes up from the farm to do the winch. She sent us a pudding. Eb says it’s better than mine. He’s only saying it because it is.'
      : 'I left the basket over again last night. I forgot. It’s my age.') },
  },
};

const eb: DialogueTree = {
  start: (g) => (at(g, Q) === 'over' ? 'a1' : gnEnd(g) ? 'z1' : at(g, Q) === 'back' || at(g, Q) === 'choose' ? 'w1' : 'w0'),
  nodes: {
    w0: { text: 'Is it Sunday? You’re not a pudding.' },
    w1: { text: 'Tell him double. Tell him it’s cold again. And mind, you never saw me blink.' },
    a1: { text: 'You’re not a pudding.', options: [{ text: 'It’s under my arm.', next: 'a2' }, { text: 'Hector wants his blue dish.', next: 'a2b' }] },
    a2b: { text: 'He can want. I’ve got a fern in it.', next: 'a2' },
    a2: { speaker: 'narrator', text: 'He takes the cloth off and he looks at the pudding. He puts a finger in it. He’s got a fork, but the finger’s for you to take back with you.', next: 'a3' },
    a3: { text: 'Cold. You tell him that. Has he given in?', options: [{ text: 'No. He says you’re to.', next: 'a4' }, { text: 'Do you want him to?', next: 'a4' }] },
    a4: { text: 'I said a year. It was in the Fulmar, I’d had a drop. I said that I could do a year on that rock by myself, and not miss one of them. And he said, “You’d miss me.”', next: 'a5' },
    a5: { text: 'Well, I wasn’t going to stand there and have that.', next: 'a6' },
    a6: { speaker: 'narrator', text: 'He’s got a bed, a fern, and a door with thirty-nine years on it in fives. He’s put the doorstep on the land side. There’s another side, out of the wind, with the sun on it.', options: [
      { text: 'You’ve done thirty-nine of them. Alone.', next: 'a7' },
    ] },
    a7: { text: 'Can you keep your mouth shut?', options: [{ text: 'I can.', next: 'a8' }, { text: 'It depends what’s in it.', next: 'a8' }] },
    a8: { text: 'I’m a cheat. I’ve lost it. I lost it in year fourteen.', next: 'a9' },
    a9: { text: 'His Sal died. I saw them go up the hill with her, all the little black coats. And the basket was over on my side. He’d forgotten it, he’d have been in no state. So I got in.', next: 'a10' },
    a10: { text: 'I wound myself across by the wire. I’ve never been so frightened. And I stood at the back, and I saw that he’d got his collar buttoned, so somebody was seeing to him. And I came home.', next: 'a11' },
    a11: { text: 'He never saw me. It’s been twenty-five years, and every one of them he’s sent the dinner. I can’t pay him, and I can’t tell him. And he can’t pay me. So it’s got to be double.', options: [
      { text: 'What would happen if you stopped?', next: 'a12' },
    ] },
    a12: { text: 'Who’d he cook for?', next: 'a13' },
    a13: { text: 'Go on, you’d better get back. Tell him double. And tell him there wasn’t enough gravy.', effect: (g) => g.setStage(Q, 'back') },
    z1: { text: (g) => (gnEnd(g) === 'down' ? 'He talks. He never stops! He talks to the goat. I lie there thinking, I could be on a rock.'
      : gnEnd(g) === 'join' ? 'He’s let my fern dry out. He’s moved my chair. He says it’s his chair, because he sent it over.' : 'Did you see his lamp? He was late with it. I thought, he’s not well. I thought, he’s gone and given in.'), next: 'z2' },
    z2: { text: (g) => (gnEnd(g) === 'down' ? 'He’s paying me off. I get a mark a week, out of his egg money. I give it to him back for the lodging. We’ll be straight in fifty thousand million years.'
      : gnEnd(g) === 'join' ? 'We’ve bet on who’ll go home first. Five marks.' : 'He left the basket over again. He’s getting past it. I had a sit in it. It’s a good basket.') },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Double or Quits', region: 'gannet', depth: 'quest',
    notes: (g, s) => (({
      wind: 'There’s a man living on a rock in the sea off Gannet’s north cliff, and another man who winds him his dinner. I’ve been given the handle.',
      terms: 'The dinner’s over. What it’s all about is on the cottage wall, in a frame.',
      over: `Five marks, double or quits every year, and it’s got to forty lines. Ebenezer Trice is owed ${NOW} marks if he’s still on the Stack at midnight. There’s a pudding to go over, and there’s room in the basket for me.`,
      back: 'Eb came off the Stack in the fourteenth year, to stand at the back when they buried Hector’s wife. He’s been losing since then, and he’s never said. I’m to tell Hector it’s double, and there wasn’t enough gravy.',
      choose: 'Hector saw him. He’d left the basket over on purpose. They’ve each told me, and neither of them’s told the other, and it’s midnight tonight.',
      done: how(g) === 'down' ? 'Eb Trice came home from the Stack after forty years. He snores.' : how(g) === 'join' ? 'Hector’s moved on to the Stack. It only ever said “alone”.' : `It’s double. It’s ${NEXT} marks, and they’re both very pleased.`,
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (g, s) => (s === 'wind' ? [{ text: `Wind the basket over (${turns(g)}/3)`, marker: 'gnWinch' }]
      : s === 'terms' ? [{ text: 'Read what’s on the cottage wall', marker: 'gnTerms' }]
      : s === 'over' ? [{ text: 'Take the basket over, and talk to Eb Trice', marker: 'gn_eb' }]
      : s === 'back' ? [{ text: 'Go back over, and talk to Hector Sayle', marker: 'gn_hector' }]
      : s === 'choose' ? [{ text: 'Settle it with Hector Sayle, before midnight', marker: 'gn_hector' }] : []),
    marks: (_g, s): Marks => (!s ? { gn_hector: '!' } : s === 'over' ? { gn_eb: '?' } : s === 'back' || s === 'choose' ? { gn_hector: '?' } : {}),
    walk: { cast: ['gn_hector', 'gn_eb'] },
  },
};

const WIND = ['It’s heavier than it looks. The wire starts to sing. Hector holds his breath.', 'It’s out over the water. It swings. “Gravy!” says Hector.', 'It bumps. Somebody lifts something out of it, a long way off, and looks under the cloth. He shakes his head. Hector’s delighted.'];
const canCross = (g: GameApi) => !!at(g, Q) && !['wind', 'terms'].includes(String(at(g, Q)));
const things: WorldThing[] = [
  { id: 'gnWinch', x: H.winch.x + 1.1, z: H.winch.z + 1.8, label: 'Wind the handle', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'wind', use: (g) => { const n = turns(g); g.setFlag('gnTurns', n + 1); g.toast(WIND[n] ?? WIND[2]); if (n + 1 >= 3) g.setStage(Q, 'terms'); } },
  { id: 'gnTerms', x: H.wall.x, z: H.wall.z - 0.9, label: 'Read the agreement', radius: 2.2, look: 'none', when: (g) => !!at(g, Q), read: 'gnTerms' },
  { id: 'gnOver', x: H.winch.x - 0.6, z: H.winch.z + 0.6, label: 'Get in the basket', radius: 2, look: 'none', when: canCross, use: (g) => g.ride(H.far.x, H.top.y, H.far.z, 'Hector winds. You keep your elbows in, and you do look at the gap. It’s a long way down, and there’s a seal in it.') },
  { id: 'gnBack', x: H.step.x, z: H.step.z, label: 'Get in the basket', radius: 2, look: 'none', when: () => true, use: (g) => g.ride(H.land.x, H.y, H.land.z, 'You pull on the wire, and somebody at the other end feels it and starts to wind.') },
];

const HECTOR: Appearance = { skin: '#c88a68', hair: '#d8d0c4', hairStyle: 0, facial: 2, eyes: '#4a6a7a', tunic: '#2e4a5a', trim: '#8aa0a8', shirt: '#d8ccb4', trousers: '#4a443c', boots: '#241e18', hat: 'cap', hatColor: '#2a3a44', build: 1.1, height: 0.98, age: 0.82 } as Appearance;
const EB: Appearance = { skin: '#b8785a', hair: '#e8e2d8', hairStyle: 1, facial: 3, eyes: '#5a7a6a', tunic: '#7a6a50', trim: '#b8a070', shirt: '#c8bca4', trousers: '#5a5444', boots: '#3a3026', build: 0.9, height: 1.04, age: 0.86 } as Appearance;
type At = { x: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: At, face: At, barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle' }], barks, when }) as NpcDef;
const npcs: NpcDef[] = [
  who('gn_hector', 'Hector Sayle', 'Winds the dinner', HECTOR, H.hector, H.winch, ['It’s going cold.', 'Look at him. Look at him, with his beans.'], (g) => gnEnd(g) !== 'join'),
  who('gn_hector_x', 'Hector Sayle', 'Of the Stack', HECTOR, H.hectorFar, H.eb, ['That’s my chair.'], (g) => gnEnd(g) === 'join'),
  who('gn_eb', 'Ebenezer Trice', 'Of the Stack', EB, H.eb, { x: H.eb.x + 1, z: H.eb.z + 8 }, ['Not enough gravy.', 'I can see you, Sayle!'], (g) => gnEnd(g) !== 'down'),
  who('gn_eb_x', 'Ebenezer Trice', 'Lodger', EB, H.ebNear, { x: H.ebNear.x + 1, z: H.ebNear.z - 8 }, ['It doesn’t half stay still, land.', 'He never stops talking.'], (g) => gnEnd(g) === 'down'),
];

export const DOUBLE_OR_QUITS: RegionContent = {
  id: 'doubleOrQuits', npcs, quests, things, dialogue: { gn_hector: hector, gn_hector_x: hector, gn_eb: eb, gn_eb_x: eb },
  readables: { gnTerms: { title: 'On Hector Sayle’s wall', effect: (g) => { if (at(g, Q) === 'terms') g.setStage(Q, 'over'); }, body: ['E. TRICE says he can live on the Stack a Year, ALONE. H. SAYLE says he can’t. Five marks.', 'Double or quits, yearly, at midnight on the day. A lamp for double.', 'Under that it’s all the one sum: 5, 10, 20, 40. It goes down the page, and starts again at the top. The writing gets smaller. The last line’s ' + NOW + ', and somebody has gone over the commas twice.'].join('\n\n') } },
};
