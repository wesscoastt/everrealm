import type { Henchman } from './dungeons';
import type { EnemyDef, EnemyType } from './gameplay';
import type { HullId } from './naval';

// WHO SAILS WITH YOU, AND WHO YOU'LL FIND ABOARD THE OTHER SHIP (owner's list of 2026-10-23: "crews, cargo runs, ship
// upgrades, boarding"). Eight hands who'll sign on with a captain, each good at one thing aboard, and each of them goes
// over the rail with you when you board (game/Boarding.ts). You meet them on the quays (data/content/shipCrew.ts).
// Nobody of yours dies of it: a hand who's knocked down sits against the mast and swears till it's over.

/** What a hand does for the ship, as a multiplier or an addition on what she was built with (Sailing.ts Ship.mates). */
export interface HandPerk { reload?: number; mend?: number; repair?: number; turn?: number; upwind?: number; speed?: number; plunder?: number; vigor?: number; first?: boolean }
export interface Hand {
  id: string; name: string; title: string; role: Henchman['role']; look: Henchman['look']; held: Henchman['held'];
  /** What they ask to sign on, and what they do, in a line for the yard's list. */
  fee: number; does: string; perk: HandPerk;
  /** What they say: coming aboard, a raider sighted, going over the rail, the fight won, knocked down, a storm. */
  says: Record<'sign' | 'sail' | 'sight' | 'board' | 'won' | 'down' | 'storm', string[]>;
}

export const HANDS: Hand[] = [
  {
    id: 'scobell', name: 'Dinah Scobell', title: 'Gun captain', role: 'damage', held: 'bronzeSword', fee: 600,
    look: { skin: '#c89070', hair: '#4a3a30', hairStyle: 4, eyes: '#3a4a5a', tunic: '#3a3a44', trim: '#a8382c', trousers: '#2e2a2a', boots: '#1e1814', hat: 'kerchief', hatColor: '#a8382c', frame: 'f', build: 1.08, age: 0.5 },
    does: 'Your guns load a sixth faster.', perk: { reload: 0.84 },
    says: {
      sign: ['I’ll want to see the guns first. Then I’ll want to apologise to them.'],
      sail: ['Number two’s pulling left again. I’ve told it.', 'Dry powder, clean vents, and nobody smoking. That’s all I ask.'],
      sight: ['There’s one. Give me her side and I’ll give her mine.', 'Run out. Nobody breathe on anything.'],
      board: ['I’d sooner have sunk her from here.', 'Fine. By hand, then.'], won: ['Their guns are filthy. No wonder.'],
      down: ['I can hear bells. Are there bells?'], storm: ['Tie those guns down or they’ll be through the side.'],
    },
  },
  {
    id: 'hendra', name: 'Mags Hendra', title: 'Ship’s carpenter', role: 'tank', held: 'hammer', fee: 500,
    look: { skin: '#e0b090', hair: '#8a4a2a', hairStyle: 2, eyes: '#4a6a4a', tunic: '#8a7a5a', trim: '#4a3a2a', trousers: '#5a4a3a', boots: '#2a1e14', apron: true, frame: 'f', build: 1.12, age: 0.4 },
    does: 'Mends the hull as you sail, once the guns are quiet.', perk: { repair: 2.5 },
    says: {
      sign: ['Is she sound? Don’t tell me. I’ll go and listen to her.'],
      sail: ['There’s a soft plank by the pump. I’m watching it.', 'Whoever drove this nail wants their hands looked at.'],
      sight: ['Everything they put through her, I have to take out again. Just so you know.'],
      board: ['Mind the rail! I only did the rail this morning!'], won: ['Some lovely oak in her. Seems a shame.'],
      down: ['I’m all right. I’m looking at the deck. It’s a good deck.'], storm: ['She’ll hold. She’ll complain, but she’ll hold.'],
    },
  },
  {
    id: 'onions', name: 'Bartle Onions', title: 'Cook', role: 'damage', held: 'hatchet', fee: 300,
    look: { skin: '#b07a58', hair: '#2a221e', hairStyle: 0, beard: true, eyes: '#3a2a1a', tunic: '#e0d8c4', trim: '#8a7a6a', trousers: '#4a4640', boots: '#2a1e14', apron: true, build: 1.3, age: 0.6 },
    does: 'Feeds everyone: your hands take a third more knocks, and you’re mended after a boarding.', perk: { vigor: 1.33 },
    says: {
      sign: ['Can I cook? I’ve been cooking thirty years. That’s not what you asked, I know.'],
      sail: ['It’s stew. It was stew yesterday, so it’s had time to think.', 'If you find a tooth in it, it’s probably yours.'],
      sight: ['I’ll take the pot off.'], board: ['They’ve never even tasted it!', 'I’ve cut up worse than you, son.'],
      won: ['They’d a whole ham down there. A whole ham. I’ve put it somewhere safe.'],
      down: ['Somebody stir that pot.'], storm: ['Cold supper tonight. It’s on the ceiling.'],
    },
  },
  {
    id: 'vean', name: 'Long Arthur Vean', title: 'Bosun', role: 'damage', held: 'bronzeSword', fee: 700,
    look: { skin: '#a87048', hair: '#8a8478', hairStyle: 1, facial: 3, eyes: '#5a6a7a', tunic: '#2e4a5a', trim: '#c8b890', trousers: '#3a3a40', boots: '#1e1814', build: 0.88, age: 0.7 },
    does: 'Torn rigging mends twice as fast, and she answers the helm quicker.', perk: { mend: 2.2, turn: 1.1 },
    says: {
      sign: ['They call me Long Arthur because of Short Arthur. He’s dead. I kept the Long.'],
      sail: ['That’s not a knot. That’s an accident.', 'She’s a willing old thing. You’ve only to ask her nicely and then swear.'],
      sight: ['Sail! Brethren cut, by the look of her. Hands to the braces.'],
      board: ['Lines are fast! Over you go!'], won: ['I’ve had her good cable off her. She won’t want it.'],
      down: ['It’s a long way down when you’re my height.'], storm: ['Get that canvas in before the wind does it for us!'],
    },
  },
  {
    id: 'trott', name: 'Sukey Trott', title: 'First over the rail', role: 'damage', held: 'bronzeSword', fee: 900,
    look: { skin: '#8a5a3a', hair: '#1e1614', hairStyle: 3, eyes: '#3a2a1a', tunic: '#7a2a3a', trim: '#d8b04a', trousers: '#2a2a30', boots: '#1e1814', frame: 'f', build: 0.92, age: 0.15 },
    does: 'Goes first when you board, and stuns whoever’s waiting.', perk: { first: true },
    says: {
      sign: ['I was with the Brethren two years. They’re not a family. They only say so when it’s your turn to pump.'],
      sail: ['Are we going to fight somebody today or just look at water?', 'I know a shorter way. It’s got rocks in.'],
      sight: ['I know that ship! I owe the mate money. Get closer.'],
      board: ['Me first! Me first!', 'Hello, boys. Did you miss me?'], won: ['That one on the left used to do my laundry.'],
      down: ['I meant to do that.'], storm: ['Is this a bad one? It feels like a good one.'],
    },
  },
  {
    id: 'skerrow', name: 'Oram Skerrow', title: 'Pilot', role: 'damage', held: 'sword', fee: 800,
    look: { skin: '#d8a882', hair: '#c8b890', hairStyle: 1, eyes: '#6a8a9a', tunic: '#e8e2d4', trim: '#2f4a7a', trousers: '#3a4a5a', boots: '#2a1e14', hat: 'wide', hatColor: '#3a4a5a', build: 0.95, age: 0.65 },
    does: 'She sails closer to the wind, and a little faster.', perk: { upwind: 0.14, speed: 1.05 },
    says: {
      sign: ['I’ve drowned twice. I don’t recommend it, and I don’t intend to go again.'],
      sail: ['Wind’ll back before supper. My knee says so, and it’s never voted wrong.', 'There’s a wreck under us here. Lovely people.'],
      sight: ['She’ll try to cross your bow. Let her think she has.'],
      board: ['I’ll hold her steady. You do the shouting.'], won: ['Their charts are all wrong. I’ve corrected a few.'],
      down: ['Third time, then.'], storm: ['Bow to the big ones, Captain. Never your side.'],
    },
  },
  {
    id: 'lisle', name: 'Perpetua Lisle', title: 'Surgeon', role: 'healer', held: 'none', fee: 900,
    look: { skin: '#e8c8b0', hair: '#3a3a40', hairStyle: 2, eyes: '#4a4a5a', tunic: '#4a5a4a', trim: '#e8e0d0', trousers: '#2e2e34', boots: '#1e1a16', frame: 'f', build: 0.95, age: 0.55 },
    does: 'Patches you and your hands in the thick of a boarding.', perk: {},
    says: {
      sign: ['I was asked to leave the Callis infirmary. The patient lived, which was apparently the problem.'],
      sail: ['Whoever keeps borrowing my saw for cheese: I know, and I’ve stopped washing it.', 'Eat a lemon. That’s not advice.'],
      sight: ['I’ll boil some water. It gives everyone something to look at.'],
      board: ['Do try to get hit somewhere simple.'], won: ['I’ve sewn up two of theirs as well. Don’t make a fuss.'],
      down: ['Nobody touch me. You’ll do it wrong.'], storm: ['If you’re going to be sick, do it with the wind.'],
    },
  },
  {
    id: 'noon', name: 'Noon', title: 'Late of the Assembly’s marines', role: 'tank', held: 'hammer', fee: 1000,
    look: { skin: '#6a4630', hair: '#1a1412', hairStyle: 0, eyes: '#2a1e14', tunic: '#2f4a7a', trim: '#e8e0c8', trousers: '#e0d8c4', boots: '#1e1814', shoulderPads: '#8a7a4a', build: 1.35, age: 0.45 },
    does: 'Stands in front. Foes go for Noon before they go for you.', perk: {},
    says: {
      sign: ['Nine years a marine. They gave me a medal and docked me for the ribbon.'],
      sail: ['Quiet today.', 'I can’t swim. I don’t see that it matters.'],
      sight: ['How many?', 'Good.'], board: ['Behind me.', 'Form on me. Or don’t. It’s the same to me.'],
      won: ['They fought all right.'], down: ['I’ll sit a minute.'], storm: ['I don’t care for this.'],
    },
  },
];
export const handOf = (id: string): Hand | undefined => HANDS.find((h) => h.id === id);
/** How many will fit, besides you: one more where she's been built with crew berths. */
export const MATES: Record<HullId, number> = { cutter: 2, brig: 3, frigate: 4 };

// ---------------------------------------------------------------------------------- aboard the other ship

export type BoarderType = 'brethrenhand' | 'brethrengunner' | 'brethrenheavy' | 'brethrencaptain' | 'revenuehand' | 'revenuesergeant' | 'revenuecaptain';
const B = (type: BoarderType, name: string, hp: number, damage: number, rest: Partial<EnemyDef> & Pick<EnemyDef, 'look'>): EnemyDef => ({
  type: type as EnemyType, model: 'bandit', held: 'bronzeSword', name, level: 34, hp, damage, speed: 5.2, aggro: 40, leash: 60, attack: 'lunge', windup: 0.55, range: 2.5, cooldown: 1.8,
  xp: 380, marks: [6, 12], loot: [], respawn: 99999, ...rest,
});
export const BOARDERS: Record<BoarderType, EnemyDef> = {
  brethrenhand: B('brethrenhand', 'Brethren hand', 520, 36, { look: { tunic: '#3a3a44', trim: '#a8382c', trousers: '#2a2622', hat: 'kerchief', hatColor: '#7a2a1e' } }),
  brethrengunner: B('brethrengunner', 'Powder monkey', 400, 38, { look: { tunic: '#5a4a3a', trim: '#d8c49a', trousers: '#3a3430', hat: 'kerchief', hatColor: '#3a3a40', build: 0.85 }, held: 'none', attack: 'throw', blast: 1.5, shot: '#ffb040', windup: 1.1, range: 9, cooldown: 3.2, speed: 4.6 }),
  brethrenheavy: B('brethrenheavy', 'Capstan man', 900, 46, { look: { tunic: '#7a2a1e', trim: '#3a2a1e', trousers: '#3a3430', build: 1.35, beard: true }, held: 'hammer', attack: 'slam', windup: 0.95, range: 2.7, cooldown: 2.6, speed: 4.2 }),
  brethrencaptain: B('brethrencaptain', 'Brethren captain', 1900, 50, { look: { tunic: '#2a2420', trim: '#d8b04a', trousers: '#4a2a22', hat: 'wide', hatColor: '#1e1a18', cape: '#7a2a1e' } as EnemyDef['look'], elite: true, windup: 0.6, range: 2.9, cooldown: 1.5, xp: 1500, marks: [40, 80], loot: [{ item: 'brine_cutlass', chance: 0.06 }, { item: 'brethren_rum', chance: 0.8, min: 1, max: 2 }] }),
  revenuehand: B('revenuehand', 'Revenue man', 540, 36, { look: { tunic: '#2f3a5a', trim: '#e8e0c8', trousers: '#e0d8c4', hat: 'cap', hatColor: '#2f3a5a' } }),
  revenuesergeant: B('revenuesergeant', 'Revenue sergeant', 820, 42, { look: { tunic: '#2f3a5a', trim: '#d8b04a', trousers: '#e0d8c4', hat: 'cap', hatColor: '#1e2434', build: 1.15, facial: 2 }, windup: 0.6, cooldown: 1.9 }),
  revenuecaptain: B('revenuecaptain', 'Revenue captain', 1800, 48, { look: { tunic: '#1e2a4a', trim: '#e8e0c8', trousers: '#e0d8c4', hat: 'wide', hatColor: '#1e2434', cape: '#2f3a5a' } as EnemyDef['look'], elite: true, windup: 0.6, range: 2.8, cooldown: 1.6, xp: 1400, marks: [30, 60], loot: [{ item: 'seized_goods', chance: 0.9, min: 1, max: 2 }] }),
};

/** Who commands each ship of the lanes, by her name, and what they shout across as the lines go over and when they're beaten. */
export const CAPTAINS: Record<string, { name: string; cry: string; beaten: string }> = {
  'Black Hen': { name: 'Mother Ruddle', cry: 'Wipe your feet before you come aboard my ship!', beaten: 'All right, all right. Mind the hen.' },
  'Slack Tide': { name: 'Gentle Ned Pinnock', cry: 'We can talk about this! No? No.', beaten: 'I did say we could talk.' },
  'Widow’s Mite': { name: 'the Widow Gannel', cry: 'I’ve buried four husbands, and none of them knocked either!', beaten: 'Five, if I’d met you sooner.' },
  'Long Odds': { name: 'Cass Ferris', cry: 'Ten to one against you, my dear! I make the book!', beaten: 'Well. Somebody’s had a good day.' },
  'Gallows Jig': { name: 'Hob Trevenna', cry: 'Fetch the fiddle! We’ve company!', beaten: 'Play something slow, then.' },
  'Fair Exchange': { name: 'Mister Quill', cry: 'Your ship for your lives! I call that generous!', beaten: 'I’d like to see the other offer again.' },
  'Kittiwake’s Sister': { name: 'Ansa Moyle', cry: 'You sank my sister! The ship, I mean! Well, both!', beaten: 'She’d have liked you. She’d awful taste.' },
  'Vigilant': { name: 'Captain Orde', cry: 'In the Charter’s name, stand where you are!', beaten: 'This will go in my report. Every word of it.' },
  'Duty': { name: 'Captain Selwyn', cry: 'You’re under arrest! All of you! Form a line!', beaten: 'I’d be obliged if you didn’t tell anyone how long that took.' },
  'Speaker’s Due': { name: 'Captain Harriet Maw', cry: 'There’s a fine for this!', beaten: 'There’s going to be a great many fines for this.' },
};
/** Names are stored with either apostrophe (data/naval.ts). */
export const captainOf = (ship: string) => CAPTAINS[ship.replace(/'/g, '’')];
/** Who's aboard by the kind of ship: how many besides her captain when she's whole, and who they are, in the order they come. */
export const SHIPS_COMPANY: Record<string, { n: number; who: BoarderType[]; captain: BoarderType }> = {
  brethren: { n: 5, who: ['brethrenhand', 'brethrenhand', 'brethrengunner', 'brethrenhand', 'brethrenheavy'], captain: 'brethrencaptain' },
  brig: { n: 9, who: ['brethrenhand', 'brethrenheavy', 'brethrengunner', 'brethrenhand', 'brethrenhand', 'brethrengunner', 'brethrenheavy', 'brethrenhand', 'brethrenhand'], captain: 'brethrencaptain' },
  revenue: { n: 6, who: ['revenuehand', 'revenuehand', 'revenuesergeant', 'revenuehand', 'revenuehand', 'revenuehand'], captain: 'revenuecaptain' },
};
/** What a taken ship fetches from the yard, by her keel. */
export const PRIZE: Record<HullId, number> = { cutter: 420, brig: 1100, frigate: 2400 };
/** How long a prize crew takes to bring her in. */
export const PRIZE_MS = 12 * 60_000;
