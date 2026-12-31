import type { DialogueTree } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { RegionContent } from './types';
import { foremanAt, PROJECTS } from '../projects';
import { landAt } from '../../world/land';

// The foremen of the towns' projects (data/projects.ts). They stand at the front of the plot all day, they'll tell you what
// it's for and who asked for it, and they take what you've brought. Once it's built they stay on and run the place.

type Look = NpcDef['look'];
const look = (o: Record<string, unknown>) => ({ eyes: '#4a3a2a', trousers: '#2a2a30', boots: '#1a1612', hairStyle: 1, age: 0.45, ...o }) as Look;

interface Foreman { look: Look; barks: string[]; /** While it's going up. */ hello: string; why: string; /** Once it's built. */ open: string; shut: string; gift: string }

const FOREMEN: Record<string, Foreman> = {
  ford: {
    look: look({ frame: 'f', skin: '#e2b894', hair: '#8a4a2a', hairStyle: 2, lashes: true, tunic: '#5a6a3a', trim: '#c8a868', apron: true, age: 0.4 }),
    barks: ['Oak. Not pine. Pine tastes of pine.', 'Mind that string.'],
    hello: 'Wyn Farthing. You’re standing in the smokehouse. It’s mostly string so far.',
    why: 'Last winter the hunters brought in eleven deer in a week, and we lost six. You can only eat so fast. I stood up at the moot and said so, and that’s how you end up in charge of something.',
    open: 'Come in, and shut the door after you. You’re letting the smoke out.',
    shut: 'Fire’s out. I’ve nothing left to burn and nothing to hang over it. Bring me some of each and I’ll light it again.',
    gift: 'Two off the end rack. They’ve had three days, and they’re better than the ones I sell.',
  },
  ansbury: {
    look: look({ skin: '#c89070', hair: '#4a4640', beard: true, tunic: '#6a3a2a', trim: '#c8b080', age: 0.62, build: 1.15, hat: 'cap', hatColor: '#3a3028' }),
    barks: ['Thirty years I’ve slept under the wagon.', 'Whoa. Not you.'],
    hello: 'You’ll be wanting the Carters’ Hall. So do I. Clem Oddy.',
    why: 'A city this size burns nine wagons of wood a day. Ask anybody where it comes from and they’ll say the cellar. We sleep under the wagons, and then we go and get some more. The Speaker gave us the ground. She didn’t give us anything to put on it.',
    open: 'Boots off, or don’t. There’s a fire, and there’s pie. We’re not proud.',
    shut: 'We’re shut till there’s something in the woodshed. I know. A carters’ hall, out of firewood. You needn’t say it.',
    gift: 'Take two. Mrs Oddy makes forty, and there’s only thirty of us.',
  },
  gullmouth: {
    look: look({ skin: '#b87a58', hair: '#8a8478', beard: true, tunic: '#2a3a5a', trim: '#c8c0b0', age: 0.68, hat: 'wide', hatColor: '#2a2a30' }),
    barks: ['Damp net’s a dead net.', 'Tar’s wet. Now so’s your sleeve.'],
    hello: 'Bram Sill. I was a fisherman till my knees went. Now I’m a builder, God help the building.',
    why: 'You leave a wet net in a heap and it’s rotten by spring. So they hang them on the harbour rail, and the gulls sit on them. Everybody knew it wanted a loft. It took forty years for somebody to be too old to do anything else.',
    open: 'Up the stairs for nets, down here for soup. Don’t mix them up. It’s been done.',
    shut: 'Stove’s cold, and there’s a hole in the ladder. Get me timber and a bit of iron and we’re open.',
    gift: 'Crab. It was going to be for the skippers, but they can catch their own.',
  },
  harrowgate: {
    look: look({ skin: '#d8a882', hair: '#2a2420', tunic: '#3a3a40', trim: '#8a7a5a', age: 0.5, build: 1.1, gloves: '#2a2a2a', hat: 'cap', hatColor: '#2a2a2a' }),
    barks: ['Hot water. That’s all we asked for.', 'That pipe goes the other way.'],
    hello: 'Ezra Tulliver, night shift. Well, I was. They’ve lent me to this.',
    why: 'My wife hasn’t seen me clean on a weekday since we were wed. Forty years they’ve been asking the works for baths. Last spring we asked for the ground instead, and we said we’d do the rest. They couldn’t think of a reason to say no. They did try.',
    open: 'Tubs are hot. Leave your lamp at the door, and don’t use the end one, that’s Big Annie’s.',
    shut: 'Boiler’s gone cold. She wants iron for the grate and pine to burn. I’m not letting anybody in to a cold bath.',
    gift: 'Bar ends, from the works. They fall off the back of a trolley, about this time every day.',
  },
  cragsby: {
    look: look({ skin: '#d0a080', hair: '#6a5a4a', beard: true, tunic: '#6a4a30', trim: '#a88a5a', apron: true, age: 0.55, gloves: '#4a3020' }),
    barks: ['You get used to it.', 'No you don’t.'],
    hello: 'Hob Lintott. Stand there. No, the other side of me. That’s where the wind isn’t.',
    why: 'Every hide off these cliffs goes down the road raw and comes back up as boots, at four times the money. We can count, up here. It’s only that nobody wanted it next to them. So it’s next to me.',
    open: 'We’re working. It smells like that on purpose.',
    shut: 'Pits are empty. Bring me bark logs, and a few pelts to be going on with.',
    gift: 'Two good sides. I’d only sell them to somebody who’d make a bad bag.',
  },
  reedwater: {
    look: look({ frame: 'f', skin: '#a8704a', hair: '#1e1612', hairStyle: 3, lashes: true, tunic: '#e0d4b4', trim: '#5a8a5a', age: 0.35, hat: 'wide', hatColor: '#d8c890' }),
    barks: ['They don’t like a draught.', 'It’s not dead. It’s resting.'],
    hello: 'Are you here about the lemons? Say yes. Nobody’s been here about the lemons all day.',
    why: 'There were lemon trees in Reedwater before there was a street. Then we had three wet winters in a row, and now there are nine trees, and I’ve got them all in tubs in my mother’s front room. She’s been very good about it. She’d like her front room.',
    open: 'Shut the door, quick! There. Isn’t it warm? That one’s got a flower on it.',
    shut: 'The stove’s out, so they’re all back at my mother’s. Please bring something to burn. She’s stopped speaking to me.',
    gift: 'Cordial. Last year’s lemons. This year’s are still thinking about it.',
  },
  branchley: {
    look: look({ frame: 'f', skin: '#e8c4a0', hair: '#d8b870', hairStyle: 4, lashes: true, tunic: '#3a4a5a', trim: '#c89a4a', age: 0.5, build: 1.12 }),
    barks: ['The pot stays lit.', 'You can sit when there’s a bench.'],
    hello: 'Greta Skaar. You can carry a log, by the look of you. Good. That’s the whole of the interview.',
    why: 'My grandmother’s hall had one table, and if you were hungry you sat at it. Now everybody eats at home with the door shut. I don’t mind a door. But there’s a pot been going since her day, and it’s on a stove in the back of a shoe shop. It ought to have a roof of its own.',
    open: 'Sit anywhere. If somebody’s asleep, sit next to them.',
    shut: 'The pot’s still lit. I’m doing it on bits of chair. Bring wood, and something to go in it.',
    gift: 'A bowl from the pot. There’s a spoonful in there older than you are.',
  },
  callis: {
    look: look({ frame: 'f', skin: '#c89070', hair: '#3a2418', hairStyle: 2, lashes: true, tunic: '#8a4a2a', trim: '#d8b060', apron: true, age: 0.58, gloves: '#4a3020' }),
    barks: ['Listen. No? Exactly.', 'Bronze doesn’t hurry.'],
    hello: 'Nuria Batlle, founder. I make bells. I haven’t made one in Callis yet, because nobody will build me anywhere to do it.',
    why: 'Look up. That tower was finished in my great-grandfather’s time, and the money ran out at the bell. He used to walk round it every feast day and not say anything. So did my grandfather. I got tired of all the not saying.',
    open: 'Come in and stand back. If I shout, stand further back.',
    shut: 'The furnace is cold. It takes a week to heat and an hour to lose. Cypress and steel, please, and we’ll start again.',
    gift: 'Off-cuts. Good steel, wrong shape. You’ll find a use for them.',
  },
};

const npcs: NpcDef[] = [];
const dialogue: Record<string, DialogueTree> = {};
for (const d of PROJECTS) {
  const f = FOREMEN[d.id], at = foremanAt(d), out = { x: at.x + Math.sin(at.ry) * 4, z: at.z + Math.cos(at.ry) * 4 };
  npcs.push({
    id: d.foreman.id, name: d.foreman.name, title: d.foreman.title, look: f.look, land: landAt(d.x0), barks: f.barks,
    schedule: [{ from: 0, to: 24, at: [at.x, at.z], face: [out.x, out.z], anim: 'idle' }],
  });
  const give = { text: 'I’ve brought some things for it.', next: 'done', effect: (g: Parameters<NonNullable<DialogueTree['start']>>[0]) => g.openProject(d.id) };
  dialogue[d.foreman.id] = {
    start: (g) => (g.project(d.id).stage < 4 ? 'hello' : g.project(d.id).open ? 'open' : 'shut'),
    nodes: {
      hello: { text: f.hello, options: [give, { text: 'What’s it for?', next: 'why' }, { text: 'I’ll leave you to it.' }] },
      why: { text: f.why, options: [give, { text: 'Good luck with it.' }] },
      open: { text: f.open, options: [{ text: 'Anything for me today?', next: 'gift', cond: (g) => g.project(d.id).gift }, { ...give, text: 'I’ve brought some stores.' }, { text: 'How did all this start?', next: 'why' }, { text: 'I’ll see you later.' }] },
      shut: { text: f.shut, options: [{ ...give, text: 'I’ve brought some stores.' }, { text: 'I’ll see what I can find.' }] },
      gift: { text: f.gift, effect: (g) => g.projectGift(d.id), options: [{ text: 'Thank you.' }] },
      done: { text: 'Put it down anywhere it won’t fall on me.', options: [{ text: 'All right.' }] },
    },
  };
}
export const PROJECTS_CONTENT: RegionContent = { id: 'projects', npcs, dialogue };
