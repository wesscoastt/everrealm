import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { FIND_BY, FINDS } from '../pitchDive';
import { DECK, doorOf, LIFT, pitchAt } from '../../world/pitchLanding';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE DIVE BOOK (docs/CONTINENT3.md "Side activities": Pitch diving; the dives are data/pitchDive.ts and game/PitchDive.ts). Kezia Ansah keeps
// the book at the end of the Plank: who went down, what they brought up, and what it's worth.
//
//   pdCow, "One Red Cow". The Pitch has given back a cow, standing up, ninety years old and good as new. At the Landing what comes up belongs to
//     whoever owned the ground it was on, so whoever's cow she is owns the field, and that's the ground the divers dive. She's branded S. Cornelis
//     Sluis the chandler wants her, and a third of everything after. Augusta Sprake wants her, and the diving stopped, because her great-grandmother
//     Lijsbet went back for that cow the night the street went, and everyone's said since what a silly woman. The rope's been untied, not cut, with
//     a red stocking wound round the end. Lijsbet hadn't finished paying for her. Fourteen marks. She went back because the cow wasn't hers.
//     `pdCowEnd` = 'sluis' (she's his by law: a pump, and he takes a cut) | 'sprake' (you pay the fourteen marks) | 'back' (down she goes again).

const f = (g: GameApi, k: string) => g.flag(k);
const Q = 'pdCow', OWED = 14;
const E = (g: GameApi) => f(g, 'pdCowEnd') as 'sluis' | 'sprake' | 'back' | undefined;
const over = (g: GameApi) => at(g, Q) === 'done';
const heard = (g: GameApi) => ['sluis', 'sprake', 'cow'].filter((k) => !!f(g, 'pdC:' + k)).length;
const all = (g: GameApi) => FINDS.every((x) => !!f(g, 'pd:' + x.id));
type P2 = { x: number; z: number };
const KEZIA = pitchAt(LIFT.a - 7, 1.3), COW = pitchAt(LIFT.a - 11, -1), SLUIS = doorOf('chandler'), SPRAKE = doorOf('widow');

const LOOK: Record<string, Appearance> = {
  kezia: { frame: 'f', skin: '#4a2e20', hair: '#1a1412', hairStyle: 4, eyes: '#1e1410', tunic: '#a86a2a', trim: '#e0c070', trousers: '#3a2e26', boots: '#1e1814', hat: 'kerchief', hatColor: '#c8a040', build: 1.05, age: 0.45 },
  sluis: { skin: '#d8a488', hair: '#8a5a34', hairStyle: 3, facial: 3, eyes: '#4a5a4a', tunic: '#4a5a3a', trim: '#c8b070', trousers: '#3a3428', boots: '#201a14', apron: true, build: 1.25, age: 0.5 },
  sprake: { frame: 'f', skin: '#d8b098', hair: '#e8e4dc', hairStyle: 5, eyes: '#5a6a80', tunic: '#5a2e34', trim: '#c8b8a0', trousers: '#3a2428', boots: '#1e1614', build: 0.86, age: 0.85 },
};
const who = (id: string, name: string, title: string, look: Appearance, p: P2, face: P2, barks: string[], up = 0): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle', y: DECK + up }], barks }) as NpcDef;

const kezia: DialogueTree = {
  start: (g) => { const s = at(g, Q); return all(g) && !f(g, 'pdShelf') ? 's1' : s === 'claims' ? (heard(g) === 3 ? 'v0' : 'w0') : s === 'choose' ? 'v0' : 'hi'; },
  nodes: {
    hi: { text: (g) => (Number(f(g, 'pdDives') ?? 0) ? 'Back again. Sleeves up. Grease is in the bucket.' : 'This is the dive book. You go down there on a rope, and feel about, and whatever you come up with, I write it in here, and I pay you for it. Some people find it restful.'), options: [
      { text: 'I’ll go down.', effect: (g) => g.pitchDive?.() },
      { text: 'How does it work?', next: 'h1' },
      { text: 'Whose is the cow?', next: 'c1', cond: (g) => !at(g, Q) },
      { text: 'What’s it given back so far?', next: 'h4', cond: (g) => FINDS.some((x) => !!f(g, 'pd:' + x.id)) },
      { text: 'Not today.' },
    ] },
    h1: { text: 'You’ve got nineteen breaths. Everything uses one. Feeling about uses one, going down uses one, and coming up uses about one for every two you went down. If something’s stuck it’ll use two or three, and sometimes it lies to you about that.', next: 'h2' },
    h2: { text: 'If you run out, Tomas has you up anyway, but you’ll have let go of half of it, and it’s always the good half. Further down’s better. It’s older. I don’t know what’s at the bottom. Nobody’s been that greedy yet.', next: 'h3' },
    h3: { text: 'And if you’ve got a friend, stand them just here with a hand on the rope. You breathe slower when it’s somebody you know. I can’t explain it, but I’ve got eleven years of it written down.', next: 'hi' },
    h4: { text: (g) => { const got = FINDS.filter((x) => !!f(g, 'pd:' + x.id)); return `You’ve had ${got.length} of ${FINDS.length} things out of it that I’d call things. The last page says ${got.slice(-3).map((x) => FIND_BY[x.id].name.toLowerCase()).join(', and ')}.`; }, next: 'hi' },
    s1: { text: 'That’s everything. I’ve been through the whole book. There’s nothing in here now that you haven’t had your hand on.', next: 's2' },
    s2: { text: 'I’ve put you some of it on a shelf. It’s only the things nobody claimed. I’ve washed them, but they’ll always be a bit like that.', effect: (g) => { g.setFlag('pdShelf', 1); g.give('furn_tarshelf'); g.addMarks(400); } },

    c1: { text: 'Now you’re asking. She came up on Tuesday. She was at six fathoms, standing up. Obi thought she was a table.', next: 'c2' },
    c2: { text: 'She’s been down there ninety years. She went in with the old Landing. And there isn’t a mark on her, she’s still got a mouthful of grass. We gave her a wash, and we were all stood round saying how nice she looked, and then somebody saw the brand.', options: [
      { text: 'What’s the matter with the brand?', next: 'c3' },
    ] },
    c3: { text: 'It’s an S. The rule here is, what comes up belongs to whoever owned the ground it was on. We don’t bother with it much, there’s nobody left to ask. But a cow stands in her own field. So whoever she belonged to, that’s their field, and that’s the field we dive.', next: 'c4' },
    c4: { text: 'And there’s two S’s. Sluis, at the chandler’s, says she’s his, and he wants a third of everything we bring up. And Miss Sprake says she’s hers, and she wants it stopped. They’ve both got a grandfather. I keep a book. I’m not a judge. You’re not from here, would you do it?', options: [
      { text: 'I’ll talk to them both, and I’ll have a look at the cow.', effect: (g) => { g.setStage(Q, 'claims'); }, next: 'c5' },
      { text: 'It’s a cow.', next: 'c6' },
    ] },
    c5: { text: 'Look at her properly. She’s the only one of the three of them who was there.' },
    c6: { text: 'That’s what I said. That was Tuesday.', next: 'hi' },
    w0: { text: 'Sluis is outside his shop, back down the Plank. Miss Sprake’s on her step, she’s always on her step. And the cow’s there. She won’t have gone anywhere.', options: [
      { text: 'I’ll go down, while I’m here.', effect: (g) => g.pitchDive?.() },
      { text: 'I’ll ask them.' },
    ] },
    v0: { text: 'I can see you’ve got to the bottom of something. You’ve got a face on you. Whose is she?', effect: (g) => { if (at(g, Q) === 'claims') g.setStage(Q, 'choose'); }, options: [
      { text: '“She’s Sluis’s. She was never paid for. That’s why Lijsbet went back.”', next: 'a1', moral: { id: 'pdCow:sluis', a: 1, tr: { honesty: 3 }, npc: { pd_sluis: 20, pd_sprake: -15 } } },
      { text: `Put fourteen marks on the book. “She’s Miss Sprake’s. She’s paid for now.” (${OWED} marks)`, next: 'b1', cond: (g) => g.marks >= OWED, moral: { id: 'pdCow:sprake', a: 3, tr: { compassion: 3, generosity: 2 }, npc: { pd_sprake: 25, pd_sluis: -5 } } },
      { text: '“Nobody’s. Put her back.”', next: 'n1', moral: { id: 'pdCow:back', a: 1, tr: { courage: 1, loyalty: 1 }, npc: { pd_kezia: 15, pd_sluis: -10, pd_sprake: -5 } } },
      { text: 'I want to think.' },
    ] },
    a1: { text: 'Went back because she wasn’t hers. Well, I never thought of that. Sluis!', next: 'a2' },
    a2: { as: 'pd_sluis', text: 'There you are, then. Fair’s fair. It’s a third.', next: 'a3' },
    a3: { speaker: 'narrator', text: 'You tell him the rest of it: the stocking, and the fourteen marks. He looks at the cow for a bit. He gets down to fifteen in the hundred without anybody saying anything.', next: 'a4' },
    a4: { as: 'pd_sluis', text: 'And I’ll put in a pump. There ought to be a pump. She’d have gone back for the cow with a pump.', next: 'a5', effect: (g) => finish(g, 'sluis') },
    a5: { text: 'He means it, about the pump. You’ll get another two breaths out of it. Miss Sprake’s gone in and shut her door. I’d leave her be for a day or two.' },
    b1: { speaker: 'narrator', text: 'Kezia writes it in the book. One red cow, fourteen marks, paid in full. Sluis comes along the Plank with a pencil behind his ear.', next: 'b2' },
    b2: { as: 'pd_sluis', text: 'Now hold on. That’s fourteen marks as of ninety years ago. There’s the interest. At ten in the hundred, let’s see what that comes to.', next: 'b3' },
    b3: { speaker: 'narrator', text: 'He works it out on the rail of the Lift. It takes up quite a lot of the rail. He gets to seventy-four thousand and three hundred, and he stops, and looks along the Plank at Miss Sprake, who’s come out in her slippers.', next: 'b4' },
    b4: { as: 'pd_sluis', text: 'Fourteen’s fine.', next: 'b5', effect: (g) => { g.addMarks(-OWED); finish(g, 'sprake'); } },
    b5: { text: 'She says we can go on diving. She only wants the bell rung before anyone goes down, and Lijsbet’s name said. So we’re doing that. It makes you go in slower, somehow. You notice more.' },
    n1: { text: 'Back down?', next: 'n2' },
    n2: { speaker: 'narrator', text: 'It takes nine people and both handles. She goes in feet first, very upright, like somebody getting into a bath. Miss Sprake’s brought a handful of grass. Sluis takes his hat off, and then looks round to see who saw.', next: 'n3' },
    n3: { text: 'There. No cow, no field. I’ve put her in the book, and I’ve crossed her out. If anybody asks you, Obi found a table.', effect: (g) => finish(g, 'back') },
  },
};
function finish(g: GameApi, e: 'sluis' | 'sprake' | 'back'): void { g.setFlag('pdCowEnd', e); g.addMarks(220); g.addXp('melee', 5400); g.setStage(Q, 'done'); }

const sluis: DialogueTree = {
  start: (g) => (over(g) ? 'z' : at(g, Q) ? 's0' : 'hi'),
  nodes: {
    hi: { text: 'Rope, tar, and candles. The tar’s free. It’s the bucket you pay for.' },
    s0: { text: 'It’s an S. S for Sluis. My great-grandfather had the biggest herd on the old Landing. Nine. You can’t argue with a brand, it’s burnt on.', options: [
      { text: 'Miss Sprake’s an S as well.', next: 's1' },
      { text: 'Why a third?', next: 's2' },
      { text: 'I’ll bear it in mind.', effect: (g) => { g.setFlag('pdC:sluis', 1); } },
    ] },
    s1: { text: 'The Sprakes never had a cow. They’d a duck. What the Sprakes had was one of our cows, on the never-never, two marks down and the rest when they could. I’ve got his book. “Lijsbet Sprake, one red cow, sixteen. Had two. Owes fourteen.” There’s nothing after it. The next page is just the bottom of the page.', next: 's3' },
    s2: { text: 'It’s what he’d have asked. No, it isn’t, he’d have asked for half. I’ve got a leaking roof and four children, and it’s my field. It’s under a lot of tar, but it’s my field.', next: 's0' },
    s3: { text: 'So she was ours. That’s not me being hard. It’s written down.', effect: (g) => { g.setFlag('pdC:sluis', 1); } },
    z: { text: (g) => (E(g) === 'sluis' ? 'The pump’s going in on Monday. I’ve told the children it was my idea.' : E(g) === 'sprake' ? 'Seventy-four thousand. I still see it when I shut my eyes. I’ve left the sum on the rail. People like to look at it.' : 'I went and stood at the edge last night. You can’t see anything. I don’t know what I thought I’d see.') },
  },
};
const sprake: DialogueTree = {
  start: (g) => (over(g) ? 'z' : at(g, Q) ? 'p0' : 'hi'),
  nodes: {
    hi: { text: 'If you’re going to stand on my step you can hold this wool.' },
    p0: { text: 'I don’t want the cow. What would I do with a cow? I want them to stop putting their hands in there.', options: [
      { text: 'Who was she to you?', next: 'p1' },
    ] },
    p1: { text: 'The cow? Nobody. It’s Lijsbet, my great-grandmother. They’d got everyone off the street, that last night, all that was going. She was on the cart. She’d got my grandad on her knee. And she said, “I’ve left the cow,” and got down.', next: 'p2' },
    p2: { text: 'That’s all there is. That’s the whole story. She got down for a cow. My grandad heard it all his life. If anyone here does something daft they say, “You’ll be going back for the cow next.” They don’t even know they’re saying it to me.', options: [
      { text: 'Why did she?', next: 'p3' },
    ] },
    p3: { text: 'I’ve had sixty-nine years to think, and I don’t know. She wasn’t silly. She could do sums. You tell me why you’d put a child off your lap for a cow.', effect: (g) => { g.setFlag('pdC:sprake', 1); } },
    z: { text: (g) => (E(g) === 'sprake' ? 'It wasn’t hers. That’s all it was. She owed for it, and she wasn’t going to leave it. I’d have done the same. I’d do it now. I told that to the whole of the Sunk Bell, and somebody bought me a sherry.'
      : E(g) === 'sluis' ? 'So she was honest. I’d rather have had that and no cow than the other way about. I’ll come round to it. Mind my wool.' : 'I put some grass in with her. I don’t think it’s daft. She’d had that other bit ninety years.') },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'One Red Cow', region: 'cane', depth: 'quest',
    notes: (g, s) => (s === 'claims' ? 'The Pitch has given back a cow, ninety years old and good as new, with an S on her. Whoever she belonged to owns the field the divers dive in. Cornelis Sluis the chandler wants a third of everything. Augusta Sprake wants the diving stopped. Kezia’s asked me to settle it.'
      : s === 'choose' ? 'Lijsbet Sprake got down off the last cart to go back for that cow. She’d untied it, and wound her stocking round the rope, and she was leading it out. She still owed Sluis’s great-grandfather fourteen marks. She went back because the cow wasn’t hers.'
        : E(g) === 'sluis' ? 'I said the cow was Sluis’s. He takes fifteen in the hundred now, and he’s put in a pump.' : E(g) === 'sprake' ? 'I paid the fourteen marks. They ring the bell before a dive now, and say Lijsbet’s name.' : 'The cow’s gone back down, and nobody owns the field.'),
    objectives: (g, s) => (s === 'claims' ? [{ text: 'Ask Cornelis Sluis, outside the chandler’s', done: !!f(g, 'pdC:sluis'), marker: 'pd_sluis' }, { text: 'Ask Augusta Sprake, on her step', done: !!f(g, 'pdC:sprake'), marker: 'pd_sprake' }, { text: 'Look at the cow', done: !!f(g, 'pdC:cow'), marker: 'pdCowThing' }]
      : s === 'choose' ? [{ text: 'Tell Kezia whose cow she is', marker: 'pd_kezia' }] : []),
    advance: (g, s) => (s === 'claims' && heard(g) === 3 ? 'choose' : null),
    marks: (g, s): Marks => (!s ? { pd_kezia: '!' } : s === 'claims' ? { ...(f(g, 'pdC:sluis') ? {} : { pd_sluis: '?' }), ...(f(g, 'pdC:sprake') ? {} : { pd_sprake: '?' }) } as Marks : s === 'choose' ? { pd_kezia: '?' } : {}),
    walk: { cast: ['pd_kezia', 'pd_sluis', 'pd_sprake'] },
  },
};

export const PITCH_DIVERS: RegionContent = {
  id: 'pitchDivers', quests,
  npcs: [
    who('pd_kezia', 'Kezia Ansah', 'The dive book', LOOK.kezia, KEZIA, pitchAt(LIFT.a, 0), ['Two tugs is up.', 'Who’s had my pencil?', 'That’s not a thing. That’s tar.', 'Butter’s for the eyes.']),
    who('pd_sluis', 'Cornelis Sluis', 'Chandler', LOOK.sluis, SLUIS, { x: SLUIS.x, z: SLUIS.z - 4 }, ['Rope, tar and candles.', 'You break it, you’ve bought it.', 'Four children, I’ve got.']),
    who('pd_sprake', 'Augusta Sprake', 'On her step', LOOK.sprake, SPRAKE, { x: SPRAKE.x, z: SPRAKE.z + 4 }, ['Mind my wool.', 'They’ve got no business down there.', 'I can hear you, you know.'], 2),
  ],
  dialogue: { pd_kezia: kezia, pd_sluis: sluis, pd_sprake: sprake },
  things: [
    { land: 'serra', id: 'pdCowThing', x: COW.x, z: COW.z, y: DECK, label: 'Look at the cow', radius: 2.4, look: 'tarcow', read: 'pdCow', when: (g) => !(over(g) && E(g) !== 'sluis') },
  ],
  readables: { pdCow: { title: 'One red cow', body: [
    'She’s small, and red, and very clean, with an S on her flank. She’s got her head up as if somebody’s just called her. There’s grass sticking out of the side of her mouth. It’s still green.',
    'There’s a halter on her, and a length of rope. The other end hasn’t been cut, and it hasn’t rotted. It’s been untied from something. You can see the kink where the knot was.',
    'And somebody’s wound a red wool stocking round the last foot of it, over and over, and tucked the end in, the way you would if you were going to have to pull on it for a long way, and you’d only got the one good pair of hands.',
  ].join('\n\n'), effect: (g: GameApi) => { if (at(g, Q) === 'claims') g.setFlag('pdC:cow', 1); } } },
};
