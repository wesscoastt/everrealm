import type { Appearance } from '../entities/humanoid';
import type { ItemDef } from './items';
import type { RegionId } from '../world/terrain';

// Armour, in the manner of ESO: a piece for each of five slots, in three weights. Gear stays
// horizontal (see GEAR_BUDGET in items.ts): a weight changes how you fight, not how hard you hit.
//   Light, per piece: calling skills recharge 4% faster.
//   Medium, per piece: 1.5% more critical hits, and a roll costs 2 less energy.
//   Heavy, per piece: 12 more health, and energy comes back 3% slower.
// Every piece adds defence (light 1, medium 2, heavy 3; helms have their own). Defence D takes D/(D+40)
// of each blow: a helm alone about a tenth, a full heavy suit about a third.
// Regional pieces belong to their region's set: any two pieces of a set give its bonus.
// What you wear shows: the coat's colours and cut, the legs, the gloves, the boots, the headwear.

export type ArmourSlot = 'head' | 'shoulders' | 'chest' | 'legs' | 'hands' | 'feet';
export type ArmourWeight = 'light' | 'medium' | 'heavy';
export const ARMOUR_SLOTS: ArmourSlot[] = ['head', 'shoulders', 'chest', 'legs', 'hands', 'feet'];
export const SLOT_NAMES: Record<ArmourSlot, string> = { head: 'Head', shoulders: 'Shoulders', chest: 'Chest', legs: 'Legs', hands: 'Hands', feet: 'Feet' };

export const WEIGHTS: Record<ArmourWeight, { name: string; defense: number; desc: string }> = {
  light: { name: 'Light', defense: 1, desc: 'calling skills recharge 4% faster a piece' },
  medium: { name: 'Medium', defense: 2, desc: '1.5% more critical hits and 2 less energy a roll, a piece' },
  heavy: { name: 'Heavy', defense: 3, desc: '12 more health a piece; energy comes back 3% slower a piece' },
};

/** A line of armour: four body pieces in one weight, look and (for a region's) set. */
interface Line {
  id: string;
  weight: ArmourWeight;
  set?: string;
  /** Where its pieces drop (a region's creatures), if they do. */
  region?: RegionId;
  /** Or a group dungeon's bosses (data/dungeons.ts). */
  dungeon?: string;
  rarity: ItemDef['rarity'];
  value: number;
  colour: string;
  trim: string;
  /** How each piece changes the wearer: the coat, the legs, the gloves, the boots. */
  look: { chest: Partial<Appearance>; legs: Partial<Appearance>; hands: Partial<Appearance>; feet: Partial<Appearance> };
  pieces: Record<'chest' | 'legs' | 'hands' | 'feet', [string, string]>;
  /** A helm or hood to go with it: its name, a line about it, and how it shows (a helm, or a hat). */
  helm?: [string, string, Partial<Appearance>];
}

const LINES: Line[] = [
  {
    id: 'bronze', weight: 'heavy', set: 'tolley', rarity: 'uncommon', value: 40, colour: '#c08a42', trim: '#6a4a2a',
    look: { chest: { top: 4, tunic: '#8a6a3a', trim: '#c08a42', chestArmour: { style: 'scale', color: '#c08a42', trim: '#6a4a2a' }, shoulders: { style: 'round', color: '#c08a42', trim: '#6a4a2a' } }, legs: { trousers: '#6a5030', legs: 0, legArmour: { style: 'tassets', color: '#c08a42' } }, hands: { gloves: '#6a4a2a', bracers: { style: 'plate', color: '#c08a42' } }, feet: { boots: '#6a4a2a', shoes: 1, sabatons: { color: '#b07a36' } } },
    pieces: {
      chest: ['Bronze scale coat', 'Bronze scales riveted on a quilted coat. Rings when you run.'],
      legs: ['Bronze greaves', 'Shin plates on leather straps. The straps go first.'],
      hands: ['Bronze gauntlets', 'Stiff at the knuckle. Tolley says they loosen with use. They don\'t.'],
      feet: ['Bronze-shod boots', 'A plate over the toe and the heel. Loud on cobbles.'],
    },
  },
  {
    id: 'iron', weight: 'heavy', set: 'tolley', rarity: 'rare', value: 70, colour: '#9aa0a6', trim: '#4a4e54',
    look: { chest: { top: 4, tunic: '#4a4e54', trim: '#9aa0a6', chestArmour: { style: 'plate', color: '#9aa0a6', trim: '#5a5e64' }, shoulders: { style: 'layered', color: '#9aa0a6' } }, legs: { trousers: '#4a4e54', legs: 0, legArmour: { style: 'plate', color: '#9aa0a6' } }, hands: { gloves: '#4a4e54', bracers: { style: 'plate', color: '#9aa0a6' } }, feet: { boots: '#3a3e44', shoes: 1, sabatons: { color: '#8a9096' } } },
    pieces: {
      chest: ['Iron mail coat', 'Riveted rings to the thigh. Heavy, and it doesn\'t care.'],
      legs: ['Iron greaves', 'Plate over the shin and knee, mail behind.'],
      hands: ['Iron gauntlets', 'Lined with felt, which helps less than you\'d think.'],
      feet: ['Iron-shod boots', 'Hobnails and a toe cap. You will hear yourself coming.'],
    },
  },
  // Past iron, one metal to every fifteen levels or so (data/woodsAndOres.ts)
  {
    id: 'steel', weight: 'heavy', set: 'tolley', rarity: 'rare', value: 110, colour: '#c4ced8', trim: '#5a3a24',
    look: { chest: { top: 4, tunic: '#5a2e24', trim: '#8a6a3a', chestArmour: { style: 'brigandine', color: '#c4ced8', trim: '#8a6a3a' }, shoulders: { style: 'layered', color: '#c4ced8', trim: '#8a6a3a' } }, legs: { trousers: '#5a2e24', legs: 0, legArmour: { style: 'tassets', color: '#c4ced8', trim: '#8a6a3a' } }, hands: { gloves: '#5a2e24', bracers: { style: 'plate', color: '#c4ced8', trim: '#8a6a3a' } }, feet: { boots: '#5a2e24', shoes: 1, sabatons: { color: '#c4ced8' } } },
    pieces: {
      chest: ["Steel brigandine","Small plates riveted inside a red coat. From outside all you see is the rivets, which is a pity after all that work."],
      legs: ["Steel tassets","They hang from the belt and clank on stairs. Your landlady will mention it."],
      hands: ["Steel gauntlets","Every finger bends. You spent four days on the left one and an afternoon on the right."],
      feet: ["Steel-shod boots","A steel toe. Kick a stone, and the stone minds more than you do."],
    },
    helm: ["Steel sallet","You can see out, just. It’s better at keeping things from seeing in.", { helm: { style: 'sallet', color: '#c4ced8', trim: '#8a6a3a' } }],
  },
  {
    id: 'cobalt', weight: 'heavy', set: 'cobalt', rarity: 'rare', value: 160, colour: '#4a72d0', trim: '#d8dce4',
    look: { chest: { top: 4, tunic: '#22263a', trim: '#d8dce4', chestArmour: { style: 'cuirass', color: '#4a72d0', trim: '#d8dce4' }, shoulders: { style: 'round', color: '#4a72d0', trim: '#d8dce4' } }, legs: { trousers: '#22263a', legs: 0, legArmour: { style: 'plate', color: '#4a72d0', trim: '#d8dce4' } }, hands: { gloves: '#22263a', bracers: { style: 'plate', color: '#4a72d0', trim: '#d8dce4' } }, feet: { boots: '#22263a', shoes: 1, sabatons: { color: '#4a72d0' } } },
    pieces: {
      chest: ["Cobalt breastplate","Blue as a Kell sky, and polished till you can do your hair in it."],
      legs: ["Cobalt greaves","Kneel in anything you like. It wipes off."],
      hands: ["Cobalt gauntlets","They click when you make a fist. You’ll find you make a lot of fists."],
      feet: ["Cobalt sabatons","The snow doesn’t stick to them. Nor does anything a dog’s left."],
    },
    helm: ["Cobalt barbute","A face-shaped gap, and no face you’d recognise in it.", { helm: { style: 'barbute', color: '#4a72d0', trim: '#d8dce4' } }],
  },
  {
    id: 'wolfram', weight: 'heavy', set: 'wolfram', rarity: 'epic', value: 215, colour: '#56525a', trim: '#a87a4a',
    look: { chest: { top: 4, tunic: '#2a2018', trim: '#a87a4a', chestArmour: { style: 'plate', color: '#56525a', trim: '#a87a4a' }, shoulders: { style: 'spiked', color: '#56525a', trim: '#a87a4a' } }, legs: { trousers: '#2a2018', legs: 0, legArmour: { style: 'plate', color: '#56525a', trim: '#a87a4a' } }, hands: { gloves: '#2a2018', bracers: { style: 'plate', color: '#56525a', trim: '#a87a4a' } }, feet: { boots: '#2a2018', shoes: 1, sabatons: { color: '#56525a' } } },
    pieces: {
      chest: ["Wolfram plate","You don’t put it on so much as get in. Sit down first."],
      legs: ["Wolfram greaves","You’ll walk a little slower, and nobody will ask you to move."],
      hands: ["Wolfram gauntlets","Shake hands gently."],
      feet: ["Wolfram boots","Floors complain. Let them."],
    },
    helm: ["Wolfram great helm","A black bucket with a slot in it. Your own breathing’s very loud, and rather frightening.", { helm: { style: 'great', color: '#56525a', trim: '#a87a4a' } }],
  },
  {
    id: 'skyiron', weight: 'heavy', set: 'skyiron', rarity: 'epic', value: 275, colour: '#d8d0c0', trim: '#5a6a8a',
    look: { chest: { top: 4, tunic: '#3a4258', trim: '#5a6a8a', chestArmour: { style: 'scale', color: '#dcd4c4', trim: '#5a6a8a' }, shoulders: { style: 'layered', color: '#dcd4c4', trim: '#5a6a8a' } }, legs: { trousers: '#3a4258', legs: 0, legArmour: { style: 'tassets', color: '#dcd4c4', trim: '#5a6a8a' } }, hands: { gloves: '#3a4258', bracers: { style: 'plate', color: '#dcd4c4', trim: '#5a6a8a' } }, feet: { boots: '#3a4258', shoes: 1, sabatons: { color: '#dcd4c4' } } },
    pieces: {
      chest: ["Sky-iron scale","Four hundred scales. Each one’s got a bit of frost pattern on it, and no two match. You checked."],
      legs: ["Sky-iron tassets","Quiet, for iron. It’s had a lot of practice at falling and it seems to have got it out of its system."],
      hands: ["Sky-iron gauntlets","Hold them up at night, near the Flats. They hum."],
      feet: ["Sky-iron sabatons","Your feet come down exactly where you meant them to. It’s a strange feeling."],
    },
    helm: ["Sky-iron helm","A plain helm with a guard for the nose. Rain sounds lovely on it.", { helm: { style: 'nasal', color: '#d8d0c0', trim: '#5a6a8a', plume: '#5a6a8a' } }],
  },
  {
    id: 'blueiron', weight: 'heavy', set: 'blueiron', rarity: 'epic', value: 350, colour: '#3a5a98', trim: '#d8b050',
    look: { chest: { top: 4, tunic: '#2a1e34', trim: '#d8b050', chestArmour: { style: 'plate', color: '#3a5a98', trim: '#d8b050' }, shoulders: { style: 'layered', color: '#3a5a98', trim: '#d8b050' } }, legs: { trousers: '#2a1e34', legs: 0, legArmour: { style: 'plate', color: '#3a5a98', trim: '#d8b050' } }, hands: { gloves: '#2a1e34', bracers: { style: 'plate', color: '#3a5a98', trim: '#d8b050' } }, feet: { boots: '#2a1e34', shoes: 1, sabatons: { color: '#3a5a98' } } },
    pieces: {
      chest: ["Blue-iron plate","It’s warm when you put it on, every morning, as if somebody’s just got out of it."],
      legs: ["Blue-iron greaves","Gold at the edges, where the blue wouldn’t take. You decided it was on purpose."],
      hands: ["Blue-iron gauntlets","You can hold a kettle in these. You could hold the fire."],
      feet: ["Blue-iron sabatons","They leave a dry print on wet stone."],
    },
    helm: ["Blue-iron horned helm","The horns were a mistake in the mould. Everybody who saw it asked for the same mistake.", { helm: { style: 'horned', color: '#3a5a98', trim: '#d8b050' } }],
  },
  {
    id: 'leather', weight: 'medium', rarity: 'common', value: 24, colour: '#6a4a2a', trim: '#3a2a1a',
    look: { chest: { top: 6, tunic: '#6a4a2a', trim: '#3a2a1a', chestArmour: { style: 'cuirass', color: '#6a4a2a', trim: '#3a2a1a' } }, legs: { trousers: '#4a3a24', legs: 1, hose: '#5a4a3a' }, hands: { gloves: '#4a3020' }, feet: { boots: '#3a2a1a', shoes: 1 } },
    pieces: {
      chest: ['Boar-leather jerkin', 'Cut from Turnpike boar. Stiff for a week, then it\'s yours.'],
      legs: ['Boar-leather breeches', 'Saddle-cut, laced at the knee.'],
      hands: ['Riding gloves', 'Thin enough to feel the reins through.'],
      feet: ['Riding boots', 'To the knee. Waxed, which keeps out the wet and the snakes.'],
    },
  },
  {
    id: 'linen', weight: 'light', rarity: 'common', value: 18, colour: '#e8e0c8', trim: '#8a7a5a',
    look: { chest: { top: 3, tunic: '#e8e0c8', trim: '#8a7a5a', shirt: '#d8d0b8' }, legs: { trousers: '#c8c0a8', legs: 3 }, hands: { gloves: '#d8d0b8' }, feet: { boots: '#6a5a4a', shoes: 2 } },
    pieces: {
      chest: ['Linen shirt and vest', 'Ansbury linen, cool and cheap. Shows every stain.'],
      legs: ['Linen trousers', 'Wide in the leg, for walking a long way in summer.'],
      hands: ['Wool mittens', 'Knitted at Cotter\'s End. Somebody\'s gran made these.'],
      feet: ['Felt shoes', 'Quiet on boards. Useless in a puddle.'],
    },
  },
  {
    id: 'drover', weight: 'medium', set: 'tollriders', region: 'crownroad', rarity: 'uncommon', value: 36, colour: '#7a6a5a', trim: '#4a3a2a',
    look: { chest: { top: 7, tunic: '#7a6a5a', trim: '#4a3a2a', shoulders: { style: 'leather', color: '#5a4030' } }, legs: { trousers: '#5a4a3a', legs: 1, hose: '#3a3430' }, hands: { gloves: '#5a4030', bracers: { style: 'leather', color: '#5a4030' } }, feet: { boots: '#3a2a1a', shoes: 1 } },
    pieces: {
      chest: ['Drover\'s long coat', 'Oiled wool to the shin. The Toll Riders wear them over everything.'],
      legs: ['Drover\'s breeches', 'Patched at the seat, by people who ride.'],
      hands: ['Drover\'s gloves', 'One hand for the reins, one for the toll. Both gloved.'],
      feet: ['Drover\'s boots', 'Turned down at the top, and full of the Turnpike\'s dust.'],
    },
  },
  {
    id: 'thornback', weight: 'light', set: 'thornback', region: 'brambledeep', rarity: 'uncommon', value: 36, colour: '#5a7a3a', trim: '#2e3a1e',
    look: { chest: { top: 1, tunic: '#5a7a3a', trim: '#2e3a1e' }, legs: { trousers: '#3e4a2a', legs: 0 }, hands: { gloves: '#3e4a2a' }, feet: { boots: '#2e3a1e', shoes: 0 } },
    pieces: {
      chest: ['Moss-dyed coat', 'Felted wool in the Wend\'s green. The fellers can\'t find each other in it.'],
      legs: ['Moss-dyed leggings', 'Close-fitting, so the brambles have nothing to catch.'],
      hands: ['Fingerless gloves', 'Warm, and you can still work a bowstring.'],
      feet: ['Soft boots', 'Doeskin soles. A twig doesn\'t crack under them.'],
    },
  },
  // Leather and hide, made with Hunting at a joiner’s bench (data/hides.ts): never dropped
  {
    id: 'deerskin', weight: 'light', set: 'deerskin', rarity: 'common', value: 24, colour: '#a8723e', trim: '#e8d4b4',
    look: { chest: { top: 7, tunic: '#a8723e', trim: '#e8d4b4' }, legs: { trousers: '#7a5230', legs: 0 }, hands: { gloves: '#8a5a32' }, feet: { boots: '#5a3a22', shoes: 0 } },
    pieces: {
      chest: ["Deerskin jerkin","Fringed at the hem. The fringe does nothing. You’d miss it, though."],
      legs: ["Deerskin leggings","Quiet to walk in, which is the whole point."],
      hands: ["Deerskin gloves","You can feel a bowstring through them, and a nettle."],
      feet: ["Deerskin shoes","Soft soles. You’ll know every stone in the county by name."],
    },
    helm: ["Deerskin hood", "Rabbit inside, deer outside, and you in the middle.", { hat: 'hood', hatColor: '#8a5a32' }],
  },
  {
    id: 'eelskin', weight: 'light', set: 'eelskin', rarity: 'uncommon', value: 40, colour: '#3a4a48', trim: '#8aa8a0',
    look: { chest: { top: 4, tunic: '#34443f', trim: '#8aa8a0', chestArmour: { style: 'scale', color: '#46605a', trim: '#8aa8a0' } }, legs: { trousers: '#2a3632', legs: 0 }, hands: { gloves: '#34443f', bracers: { style: 'leather', color: '#46605a' } }, feet: { boots: '#222c2a', shoes: 0 } },
    pieces: {
      chest: ["Eelskin coat","Conger down the back, adder at the seams. Water can’t find a way in."],
      legs: ["Eelskin breeches","They squeak when you’re dry. So don’t be."],
      hands: ["Eelskin gloves","Nobody will shake your hand. Nobody could if they tried."],
      feet: ["Eelskin boots","They pour. Everything pours out of them."],
    },
    helm: ["Eelskin hood", "It keeps the sea out of your ears, and most conversation.", { hat: 'hood', hatColor: '#34443f' }],
  },
  {
    id: 'bearskin', weight: 'medium', set: 'bearskin', rarity: 'rare', value: 80, colour: '#5a3e2a', trim: '#c8a878',
    look: { chest: { top: 7, tunic: '#5a3e2a', trim: '#c8a878', shoulders: { style: 'fur', color: '#6a4a32' } }, legs: { trousers: '#4a3222', legs: 0 }, hands: { gloves: '#5a3e2a', bracers: { style: 'leather', color: '#8a5a32' } }, feet: { boots: '#3a281a', shoes: 1 } },
    pieces: {
      chest: ["Bearskin coat","You put it on and people move along the bench."],
      legs: ["Bearskin leggings","Very warm. Sit near the door."],
      hands: ["Bearskin mitts","The claws are only for show. They show very well."],
      feet: ["Bearskin boots","The prints will worry somebody."],
    },
    helm: ["Bearskin hood", "With the ears on. You’ll say it’s traditional.", { hat: 'hood', hatColor: '#6a4a32' }],
  },
  {
    id: 'whitefell', weight: 'light', set: 'whitefell', rarity: 'rare', value: 110, colour: '#e8eef2', trim: '#7a90a0',
    look: { chest: { top: 7, tunic: '#e8eef2', trim: '#7a90a0', shoulders: { style: 'fur', color: '#f6f8fa' } }, legs: { trousers: '#c0ccd6', legs: 0 }, hands: { gloves: '#e8eef2' }, feet: { boots: '#6a7a88', shoes: 1 } },
    pieces: {
      chest: ["Whitefell coat","Six frost wolves and one careful person. In snow, you’re a hat."],
      legs: ["Whitefell leggings","Fur both sides. They stand up without you."],
      hands: ["Whitefell mittens","Your hands stay warm. What you hit doesn’t."],
      feet: ["Whitefell boots","They squeak in new snow. Everything squeaks in new snow."],
    },
    helm: ["Whitefell hood", "A ruff of white round your face, and only your nose gets cold.", { hat: 'hood', hatColor: '#e8eef2' }],
  },
  {
    id: 'cinderpelt', weight: 'medium', set: 'cinderpelt', rarity: 'rare', value: 140, colour: '#3a2622', trim: '#e8702a',
    look: { chest: { top: 4, tunic: '#3a2622', trim: '#e8702a', shoulders: { style: 'fur', color: '#5a2e22' } }, legs: { trousers: '#2a1c1a', legs: 0 }, hands: { gloves: '#2a1c1a', bracers: { style: 'leather', color: '#7a3a22' } }, feet: { boots: '#1e1614', shoes: 1 } },
    pieces: {
      chest: ["Cinder-pelt coat","Hound off Kell. Don’t hang it near a curtain."],
      legs: ["Cinder-pelt breeches","They dry your legs, your chair and the wall behind it."],
      hands: ["Cinder-pelt gloves","You’ll never need to blow on your hands. You might need to blow on your bread."],
      feet: ["Cinder-pelt boots","Snow goes round you."],
    },
    helm: ["Cinder-pelt hood", "Lined with bat wing. It smells like the end of a party.", { hat: 'hood', hatColor: '#4a2a22' }],
  },
  {
    id: 'basilisk', weight: 'medium', set: 'basilisk', rarity: 'rare', value: 180, colour: '#5a7a3a', trim: '#d8c060',
    look: { chest: { top: 4, tunic: '#3e5a2c', trim: '#d8c060', chestArmour: { style: 'scale', color: '#6a8a44', trim: '#d8c060' }, shoulders: { style: 'layered', color: '#5a7a3a', trim: '#d8c060' } }, legs: { trousers: '#33482a', legs: 0, legArmour: { style: 'tassets', color: '#5a7a3a' } }, hands: { gloves: '#33482a', bracers: { style: 'leather', color: '#6a8a44' } }, feet: { boots: '#28361f', shoes: 0 } },
    pieces: {
      chest: ["Basilisk coat","Every scale faces the same way. Stroke it the other way once, and you’ll remember."],
      legs: ["Basilisk breeches","They shed in June. So will you, a bit."],
      hands: ["Basilisk gloves","They’ll grip wet glass. They’ll grip your cup, too, after you’ve put it down."],
      feet: ["Basilisk boots","Left foot, right foot, sideways, up the wall. Stop it."],
    },
    helm: ["Basilisk hood", "There’s a crest. It goes up by itself when you’re startled.", { hat: 'hood', hatColor: '#4a6a34' }],
  },
  {
    id: 'mothsilk', weight: 'light', set: 'mothsilk', rarity: 'epic', value: 220, colour: '#d8c8a8', trim: '#e8a84a',
    look: { chest: { top: 7, tunic: '#d8c8a8', trim: '#e8a84a', shoulders: { style: 'fur', color: '#efe4cc' } }, legs: { trousers: '#b8a888', legs: 1, hose: '#8a7a62' }, hands: { gloves: '#c8b898' }, feet: { boots: '#8a7452', shoes: 0 } },
    pieces: {
      chest: ["Mothsilk robe","It weighs nothing at all. It drifts toward candles, and you go with it."],
      legs: ["Mothsilk skirts","There’s an eye on each side. They’re only markings. Probably."],
      hands: ["Mothsilk gloves","You leave a little gold on everything you touch."],
      feet: ["Mothsilk slippers","You don’t make a sound. Twice now you’ve frightened yourself."],
    },
    helm: ["Mothsilk hood", "With two feathery things on top. They turn toward music.", { hat: 'hood', hatColor: '#d8c8a8' }],
  },
  {
    id: 'trollhide', weight: 'heavy', set: 'trollhide', rarity: 'epic', value: 270, colour: '#6a7468', trim: '#3a2e24',
    look: { chest: { top: 4, tunic: '#4a5248', trim: '#3a2e24', chestArmour: { style: 'brigandine', color: '#6a7468', trim: '#a89878' }, shoulders: { style: 'fur', color: '#4a3e32' } }, legs: { trousers: '#3e443c', legs: 0, legArmour: { style: 'tassets', color: '#6a7468' } }, hands: { gloves: '#4a5248', bracers: { style: 'plate', color: '#6a7468' } }, feet: { boots: '#2e2a24', shoes: 1 } },
    pieces: {
      chest: ["Trollhide coat","You cut a hole for your head. By morning it had healed. You’ve learned to be quick."],
      legs: ["Trollhide greaves","They’ve been stabbed forty times and there isn’t a mark on them."],
      hands: ["Trollhide gauntlets","The knuckles grew back."],
      feet: ["Trollhide boots","Holes mend themselves by breakfast. So do blisters."],
    },
    helm: ["Trollhide helm", "There’s moss on it. Pull it off and it’s back by dinner.", { helm: { style: 'kettle', color: '#6a7468', trim: '#3a2e24' } }],
  },
  {
    id: 'drakescale', weight: 'medium', set: 'drakescale', rarity: 'epic', value: 340, colour: '#8a3a2e', trim: '#e8b84a',
    look: { chest: { top: 4, tunic: '#4a1e1a', trim: '#e8b84a', chestArmour: { style: 'scale', color: '#a8483a', trim: '#e8b84a' }, shoulders: { style: 'layered', color: '#a8483a', trim: '#e8b84a' } }, legs: { trousers: '#3a1a18', legs: 0, legArmour: { style: 'tassets', color: '#8a3a2e', trim: '#e8b84a' } }, hands: { gloves: '#3a1a18', bracers: { style: 'plate', color: '#a8483a', trim: '#e8b84a' } }, feet: { boots: '#2a1614', shoes: 1, sabatons: { color: '#8a3a2e' } } },
    pieces: {
      chest: ["Drakescale coat","Every scale off the Flats, one at a time, in a high wind. You could at least look pleased."],
      legs: ["Drakescale tassets","They ring like small bells when you run downhill."],
      hands: ["Drakescale gauntlets","Pick up a coal. Go on. Everybody does it once."],
      feet: ["Drakescale boots","You walk a little taller. It’s partly the soles."],
    },
    helm: ["Drakescale helm", "A row of spines down the back. Mind the lintel.", { helm: { style: 'horned', color: '#a8483a', trim: '#e8b84a' } }],
  },
  {
    id: 'oilskin', weight: 'medium', set: 'brine', region: 'saltwind', rarity: 'uncommon', value: 36, colour: '#e0b83a', trim: '#5a4a1a',
    look: { chest: { top: 7, tunic: '#d8b03a', trim: '#5a4a1a' }, legs: { trousers: '#c8a034', legs: 3 }, hands: { gloves: '#3a3a30' }, feet: { boots: '#2a2a2a', shoes: 1 } },
    pieces: {
      chest: ['Oilskin smock', 'Waxed canvas, yellow so they can find you in the water.'],
      legs: ['Oilskin trousers', 'They crackle. Every Gullmouth crew crackles.'],
      hands: ['Tarred gloves', 'Smell of rope and pitch for ever.'],
      feet: ['Sea boots', 'Up to the thigh, and heavy when they fill.'],
    },
  },
  {
    id: 'works', weight: 'heavy', set: 'harrow', region: 'redstone', rarity: 'rare', value: 60, colour: '#c8442a', trim: '#3a1a10',
    look: { chest: { top: 4, tunic: '#7a2e22', trim: '#c8442a', chestArmour: { style: 'scale', color: '#b84a2a', trim: '#3a1a10' }, shoulders: { style: 'layered', color: '#c8442a', trim: '#3a1a10' } }, legs: { trousers: '#4a2a1e', legs: 0, legArmour: { style: 'plate', color: '#8a3a22' } }, hands: { gloves: '#3a1a10', bracers: { style: 'plate', color: '#c8442a' } }, feet: { boots: '#2a1a12', shoes: 1, sabatons: { color: '#7a2e1a' } } },
    pieces: {
      chest: ['Works plate', 'Redback shell over a leather coat, Company issue. Number stamped inside.'],
      legs: ['Works greaves', 'Shell plates at the shin. The Works lose more shins than anything.'],
      hands: ['Works gauntlets', 'For handling slag. Also for handling people who handle slag.'],
      feet: ['Hobnailed boots', 'Company boots, and the Company takes them out of your pay.'],
    },
  },
  {
    id: 'frostpelt', weight: 'light', set: 'starglass', region: 'starfall', rarity: 'rare', value: 60, colour: '#dde6ee', trim: '#7a8a98',
    look: { chest: { top: 7, tunic: '#dde6ee', trim: '#7a8a98', shoulders: { style: 'fur', color: '#eef2f6' } }, legs: { trousers: '#b8c4ce', legs: 0 }, hands: { gloves: '#dde6ee' }, feet: { boots: '#5a6a78', shoes: 1 } },
    pieces: {
      chest: ['Frost-pelt coat', 'Kelderby\'s winter coat, fur turned in. You stop shivering.'],
      legs: ['Frost-pelt leggings', 'Fur inside, felt outside, and the knees reinforced for kneeling on ice.'],
      hands: ['Frost-pelt mittens', 'A string between them, as for children. It saves a lot of mittens.'],
      feet: ['Fell boots', 'Felt-lined and studded for the ice on Scarth\'s paths.'],
    },
  },
  {
    id: 'greencoat', weight: 'medium', set: 'greencoat', region: 'sallow', rarity: 'epic', value: 170, colour: '#5a7a4a', trim: '#c8e0a0',
    look: { chest: { top: 7, tunic: '#5a6e4a', trim: '#a8c870', shoulders: { style: 'layered', color: '#6e8a4a', trim: '#c8e0a0' } }, legs: { trousers: '#4a4a34', legs: 1, hose: '#6e7a4a' }, hands: { gloves: '#4a3a28', bracers: { style: 'leather', color: '#6e8a4a' } }, feet: { boots: '#3a3022', shoes: 0 } },
    pieces: {
      chest: ['Greencoat', 'Willow bark steamed soft and stitched with resin. The stitches have rooted. It’ll need watering in August.'],
      legs: ['Greencoat leggings', 'Bark at the shin, wool above. They creak when you sit, like a gate.'],
      hands: ['Greencoat gloves', 'The palms are smooth and the backs are bark. A small leaf comes out at the left thumb every spring.'],
      feet: ['Greencoat boots', 'Take them off at night, the Sallows say, and stand them on a stone floor. Not on earth.'],
    },
  },
  // The Old Man's Workings (group dungeon): its bosses drop these
  {
    id: 'pitsmock', weight: 'light', set: 'oldman', dungeon: 'gd-oldman', rarity: 'rare', value: 55, colour: '#7a7466', trim: '#3a362e',
    look: { chest: { top: 3, tunic: '#7a7466', trim: '#3a362e', shirt: '#a8a090' }, legs: { trousers: '#4a463e', legs: 1, hose: '#3a362e' }, hands: { gloves: '#5a564c' }, feet: { boots: '#2e2a24', shoes: 1 } },
    pieces: {
      chest: ['Pitman\'s smock', 'Grey twill, patched at the elbows from kneeling at the face. Number Four\'s chalk mark is on the back.'],
      legs: ['Pitman\'s breeches', 'Leather knee patches, worn through and patched again.'],
      hands: ['Pitman\'s mitts', 'Cut off at the fingers, so you can still feel the seam.'],
      feet: ['Pit clogs', 'Wooden soles. They keep your feet out of the wet and tell everyone where you are.'],
    },
  },
  {
    id: 'nightshift', weight: 'medium', set: 'oldman', dungeon: 'gd-oldman', rarity: 'rare', value: 55, colour: '#3a3a36', trim: '#7a6a4a',
    look: { chest: { top: 6, tunic: '#3a3a36', trim: '#7a6a4a', chestArmour: { style: 'brigandine', color: '#3a3a36', trim: '#b8a070' } }, legs: { trousers: '#2e2a26', legs: 1, hose: '#4a463e' }, hands: { gloves: '#2a2622', bracers: { style: 'leather', color: '#2a2622' } }, feet: { boots: '#1e1a16', shoes: 1 } },
    pieces: {
      chest: ['Night-shift jerkin', 'Dark leather, nothing on it that catches a lamp. Coll Bray\'s crew all wore them.'],
      legs: ['Night-shift breeches', 'Black wool over leather. Good for not being seen on a shaft ladder.'],
      hands: ['Night-shift gloves', 'Soft palms, for carrying copper quietly.'],
      feet: ['Night-shift boots', 'Felt over the hobnails, so they don\'t ring on the rails.'],
    },
  },
  {
    id: 'verdigris', weight: 'heavy', set: 'oldman', dungeon: 'gd-oldman', rarity: 'rare', value: 70, colour: '#3e7a5e', trim: '#24402e',
    look: { chest: { top: 4, tunic: '#24402e', trim: '#7ac8a0', chestArmour: { style: 'plate', color: '#3e7a5e', trim: '#7ac8a0' }, shoulders: { style: 'spiked', color: '#4a8a6a', trim: '#24402e' } }, legs: { trousers: '#24402e', legs: 0, legArmour: { style: 'plate', color: '#3e7a5e' } }, hands: { gloves: '#24402e', bracers: { style: 'plate', color: '#4a8a6a' } }, feet: { boots: '#1e3024', shoes: 1, sabatons: { color: '#3e7a5e' } } },
    pieces: {
      chest: ['Verdigris plate', 'Shell from the big rustback in the Old Man, strapped over a coat. Green right through: it ate nothing but copper.'],
      legs: ['Verdigris greaves', 'Shell plates at the shin. They leave green marks on your trousers.'],
      hands: ['Verdigris gauntlets', 'The plates over the knuckles were the edges of its jaw.'],
      feet: ['Verdigris boots', 'Shod with shell at the toe. They don\'t rust; they\'re rust already.'],
    },
  },
  // The Sunken Temple (group dungeon, Verandah): its bosses drop these
  {
    id: 'bellcloth', weight: 'light', set: 'tidebell', dungeon: 'gd-temple', rarity: 'rare', value: 85, colour: '#2a3a32', trim: '#c8a050',
    look: { chest: { top: 3, tunic: '#2a3a32', trim: '#c8a050', shirt: '#8a9a8a' }, legs: { trousers: '#232c28', legs: 1, hose: '#2a3430' }, hands: { gloves: '#2a3430' }, feet: { boots: '#1a201c', shoes: 1 } },
    pieces: {
      chest: ['Bell-ringer’s habit', 'Green wool gone dark in the water, gold thread at the hem where the old kingdom’s ringers wore their rank.'],
      legs: ['Bell-ringer’s hose', 'Wool, wound tight at the ankle against the damp of the bell tower.'],
      hands: ['Bell-ringer’s gloves', 'Leather worn through at the fingers by the bell rope, and patched, and worn through again.'],
      feet: ['Bell-ringer’s shoes', 'Felt soles, for the tower stair. A ringer was not to be heard before the bell was.'],
    },
  },
  {
    id: 'tidewarden', weight: 'medium', set: 'tidebell', dungeon: 'gd-temple', rarity: 'rare', value: 85, colour: '#26342e', trim: '#8a9a8a',
    look: { chest: { top: 6, tunic: '#26342e', trim: '#8a9a8a', chestArmour: { style: 'brigandine', color: '#34443c', trim: '#c8a050' } }, legs: { trousers: '#1e2420', legs: 1, hose: '#26342e' }, hands: { gloves: '#1e2420', bracers: { style: 'leather', color: '#26342e' } }, feet: { boots: '#141816', shoes: 0 } },
    pieces: {
      chest: ['Temple warden’s jack', 'Quilted under green-black leather, the temple’s bell worked in brass on the breast. The wardens kept the cells.'],
      legs: ['Temple warden’s breeches', 'Leather, salt-stiff, the knees worn pale from kneeling at the offices.'],
      hands: ['Temple warden’s gloves', 'A ring of small keys still hangs from the left cuff. None of them fit anything left.'],
      feet: ['Temple warden’s boots', 'Hobnailed for the wet stone of the lower halls.'],
    },
  },
  {
    id: 'priorsplate', weight: 'heavy', set: 'tidebell', dungeon: 'gd-temple', rarity: 'rare', value: 100, colour: '#6a7a72', trim: '#d8b04a',
    look: { chest: { top: 4, tunic: '#2a3a32', trim: '#d8b04a', chestArmour: { style: 'plate', color: '#6a7a72', trim: '#d8b04a' }, shoulders: { style: 'round', color: '#6a7a72', trim: '#d8b04a' } }, legs: { trousers: '#1e2420', legs: 0, legArmour: { style: 'plate', color: '#6a7a72' } }, hands: { gloves: '#1e2420', bracers: { style: 'plate', color: '#6a7a72' } }, feet: { boots: '#141816', shoes: 0 } },
    pieces: {
      chest: ['Temple guard’s plate', 'Old kingdom steel, gone the green of deep water but sound under it. The bell on the breast is gilt.'],
      legs: ['Temple guard’s greaves', 'They kept the sanctum door. The door is still shut.'],
      hands: ['Temple guard’s gauntlets', 'The palms are scored where a halberd was gripped for a hundred years.'],
      feet: ['Temple guard’s sabatons', 'Heavy enough to stand in a current. They did, at the end.'],
    },
  },
  // The Tregarthen Vaults (delve, Verandah): the household's mourning, from its chest
  {
    id: 'tregarthen', weight: 'light', set: 'tregarthen', dungeon: 'delve-crypt', rarity: 'rare', value: 75, colour: '#2a1e2a', trim: '#d8b04a',
    look: { chest: { top: 3, tunic: '#2a1e2a', trim: '#d8b04a', shirt: '#e8e0d0' }, legs: { trousers: '#1e1418', legs: 1, hose: '#2a1e2a' }, hands: { gloves: '#1e1418' }, feet: { boots: '#141014', shoes: 1 } },
    pieces: {
      chest: ['Tregarthen mourning coat', 'Black velvet gone brown at the seams, the household’s gold ravens down the front. Every Tregarthen was buried in one.'],
      legs: ['Tregarthen mourning hose', 'Silk, darned with black thread by someone who cared about the darning.'],
      hands: ['Tregarthen mourning gloves', 'Kid leather, a little too small. They were made for a hand that never grew.'],
      feet: ['Tregarthen mourning shoes', 'Soft soles for walking behind a coffin. The buckles are real gold, and nobody ever took them.'],
    },
  },
  {
    id: 'vaultwarden', weight: 'medium', set: 'tregarthen', dungeon: 'delve-crypt', rarity: 'rare', value: 75, colour: '#3a1e2a', trim: '#8a8a7a',
    look: { chest: { top: 6, tunic: '#3a1e2a', trim: '#8a8a7a', chestArmour: { style: 'brigandine', color: '#2a1e24', trim: '#d8b04a' } }, legs: { trousers: '#2a1e24', legs: 1, hose: '#3a1e2a' }, hands: { gloves: '#1e1418', bracers: { style: 'leather', color: '#2a1e24' } }, feet: { boots: '#141014', shoes: 0 } },
    pieces: {
      chest: ['Vault-keeper’s jack', 'The retainers who kept the Tregarthen dead wore these, and were buried in them, at the door they kept.'],
      legs: ['Vault-keeper’s breeches', 'Leather, with a ring of the vault’s keys stamped into the belt.'],
      hands: ['Vault-keeper’s gloves', 'Stiff with old lamp oil.'],
      feet: ['Vault-keeper’s boots', 'They walked the same forty steps down for a hundred years.'],
    },
  },
  {
    id: 'ravenplate', weight: 'heavy', set: 'tregarthen', dungeon: 'delve-crypt', rarity: 'rare', value: 90, colour: '#5a5a62', trim: '#d8b04a',
    look: { chest: { top: 4, tunic: '#2a1e2a', trim: '#d8b04a', chestArmour: { style: 'plate', color: '#5a5a62', trim: '#d8b04a' }, shoulders: { style: 'round', color: '#5a5a62', trim: '#d8b04a' } }, legs: { trousers: '#1e1418', legs: 0, legArmour: { style: 'plate', color: '#5a5a62' } }, hands: { gloves: '#1e1418', bracers: { style: 'plate', color: '#5a5a62' } }, feet: { boots: '#141014', shoes: 0 } },
    pieces: {
      chest: ['Tregarthen raven plate', 'Blackened steel, a gold raven on the breast. Lord Ansel’s grandfather had it made for a war he didn’t go to.'],
      legs: ['Tregarthen raven greaves', 'They’ve never been dented.'],
      hands: ['Tregarthen raven gauntlets', 'The knuckles are gilt. That was the point of them.'],
      feet: ['Tregarthen raven sabatons', 'Laid at the foot of Lord Ansel’s tomb, and taken back up by Lord Ansel.'],
    },
  },
  // The Drowned Cistern (delve, Verandah): what the farm's drowned wore, from its chest
  {
    id: 'cisternhand', weight: 'light', set: 'cistern', dungeon: 'delve-cistern', rarity: 'rare', value: 70, colour: '#5a5a3a', trim: '#8a6a3a',
    look: { chest: { top: 3, tunic: '#5a5a3a', trim: '#8a6a3a', shirt: '#c8c0a8' }, legs: { trousers: '#3a3426', legs: 1, hose: '#4a4630' }, hands: { gloves: '#3a3022' }, feet: { boots: '#2a241a', shoes: 1 } },
    pieces: {
      chest: ['Farmhand’s smock', 'Undyed linen gone the green of pond water. It dried hard as a board and stayed that way.'],
      legs: ['Farmhand’s breeches', 'Patched at both knees with sacking, which says more about the farm than about the man.'],
      hands: ['Farmhand’s mitts', 'Wool, for lambing in March. Still smell of it.'],
      feet: ['Farmhand’s clogs', 'Wooden soles. Good in mud, bad in deep water.'],
    },
  },
  {
    id: 'trudgeoncoat', weight: 'medium', set: 'cistern', dungeon: 'delve-cistern', rarity: 'rare', value: 70, colour: '#3a3426', trim: '#8a6a3a',
    look: { chest: { top: 6, tunic: '#3a3426', trim: '#8a6a3a', chestArmour: { style: 'brigandine', color: '#4a3e2a', trim: '#8a6a3a' } }, legs: { trousers: '#2a2620', legs: 1, hose: '#3a3426' }, hands: { gloves: '#2a241a', bracers: { style: 'leather', color: '#3a3022' } }, feet: { boots: '#1e1a16', shoes: 0 } },
    pieces: {
      chest: ['Overseer’s oilskin', 'Malachi Trudgeon’s men wore oilskins to keep the cistern’s wet off. It didn’t keep it off at the end.'],
      legs: ['Overseer’s leggings', 'Oiled leather, tarred at the seams.'],
      hands: ['Overseer’s gauntlets', 'Thick enough to hold a sluice wheel in winter.'],
      feet: ['Overseer’s waders', 'Up to the thigh, and full of water when they found him.'],
    },
  },
  {
    id: 'sluiceplate', weight: 'heavy', set: 'cistern', dungeon: 'delve-cistern', rarity: 'rare', value: 85, colour: '#6a6a5a', trim: '#4a3e2a',
    look: { chest: { top: 4, tunic: '#3a3426', trim: '#4a3e2a', chestArmour: { style: 'plate', color: '#6a6a5a', trim: '#4a3e2a' }, shoulders: { style: 'round', color: '#6a6a5a', trim: '#4a3e2a' } }, legs: { trousers: '#2a2620', legs: 0, legArmour: { style: 'plate', color: '#6a6a5a' } }, hands: { gloves: '#2a241a', bracers: { style: 'plate', color: '#6a6a5a' } }, feet: { boots: '#1e1a16', shoes: 0 } },
    pieces: {
      chest: ['Sluice-iron cuirass', 'Beaten out of a cistern gate, rivets and all. Somebody needed armour more than they needed the gate.'],
      legs: ['Sluice-iron greaves', 'Still stamped with the ironmonger’s mark from Verandah.'],
      hands: ['Sluice-iron gauntlets', 'Heavy, and pitted where the water sat in them.'],
      feet: ['Sluice-iron boots', 'They don’t float. That was nearly a problem.'],
    },
  },
  // Black Gull Keep (public dungeon, Verandah): its bosses and its chest give these
  {
    id: 'wreckerslop', weight: 'light', set: 'blackgull', dungeon: 'pd-blackgull', rarity: 'rare', value: 80, colour: '#2a2e36', trim: '#8a8a7a',
    look: { chest: { top: 3, tunic: '#2a2e36', trim: '#8a8a7a', shirt: '#a8a090' }, legs: { trousers: '#2a2620', legs: 1, hose: '#3a362e' }, hands: { gloves: '#2a2622' }, feet: { boots: '#1e1a16', shoes: 1 } },
    pieces: {
      chest: ['Wrecker’s slops', 'A sailor’s smock, tarred against the rain and dyed black against the moon.'],
      legs: ['Wrecker’s breeches', 'Canvas, cut short for wading out to a wreck at low water.'],
      hands: ['Wrecker’s mitts', 'Rope-burned across the palms.'],
      feet: ['Wrecker’s boots', 'Soft soles for the rocks. The Black Gulls never wore nails.'],
    },
  },
  {
    id: 'blackgull', weight: 'medium', set: 'blackgull', dungeon: 'pd-blackgull', rarity: 'rare', value: 80, colour: '#1e1e24', trim: '#c8c8d0',
    look: { chest: { top: 6, tunic: '#1e1e24', trim: '#c8c8d0', chestArmour: { style: 'brigandine', color: '#2a2e36', trim: '#c8c8d0' } }, legs: { trousers: '#1e1e24', legs: 1, hose: '#2a2e36' }, hands: { gloves: '#1e1e22', bracers: { style: 'leather', color: '#1e1e22' } }, feet: { boots: '#141418', shoes: 1 } },
    pieces: {
      chest: ['Black Gull jerkin', 'Ship’s leather riveted with brass off a dozen wrecks. A white gull is stitched on the back, small.'],
      legs: ['Black Gull breeches', 'Leather at the knee, for kneeling on wet deck.'],
      hands: ['Black Gull gloves', 'Thin enough to work a knot in the dark.'],
      feet: ['Black Gull boots', 'Sea boots, turned down, the tops stuffed with rag against the cold.'],
    },
  },
  {
    id: 'keepplate', weight: 'heavy', set: 'blackgull', dungeon: 'pd-blackgull', rarity: 'rare', value: 95, colour: '#8a9098', trim: '#5a2a24',
    look: { chest: { top: 4, tunic: '#5a2a24', trim: '#8a9098', chestArmour: { style: 'plate', color: '#8a9098', trim: '#5a2a24' }, shoulders: { style: 'round', color: '#8a9098', trim: '#5a2a24' } }, legs: { trousers: '#3a2a22', legs: 0, legArmour: { style: 'plate', color: '#8a9098' } }, hands: { gloves: '#3a2a22', bracers: { style: 'plate', color: '#8a9098' } }, feet: { boots: '#2a2018', shoes: 1, sabatons: { color: '#8a9098' } } },
    pieces: {
      chest: ['Old keep plate', 'The keep’s own armour from its armoury, a hundred years out of date and as good as the day it was made.'],
      legs: ['Old keep greaves', 'The king’s grandfather’s men wore these on the wall.'],
      hands: ['Old keep gauntlets', 'The leather has been renewed. The steel hasn’t needed to be.'],
      feet: ['Old keep sabatons', 'They ring on stone. The keep was built for them to.'],
    },
  },
  // Under the Kettle (group dungeon): Kelderby's fold, its bosses drop these
  {
    id: 'fleece', weight: 'light', set: 'fold', dungeon: 'gd-kettle', rarity: 'epic', value: 90, colour: '#e8e2d2', trim: '#6a5a4a',
    look: { chest: { top: 7, tunic: '#e8e2d2', trim: '#6a5a4a', shirt: '#c8c0b0' }, legs: { trousers: '#8a8070', legs: 0 }, hands: { gloves: '#d8d0c0' }, feet: { boots: '#4a3a2a', shoes: 1 } },
    pieces: {
      chest: ['Kelderby fleece', 'A long coat of unwashed fleece, the grease left in. Rain runs off it like off a ewe.'],
      legs: ['Fleece leggings', 'Knitted from the same wool, with leather at the knee for kneeling in snow.'],
      hands: ['Lambing mitts', 'One finger free on the right hand. Shepherds know why.'],
      feet: ['Fell clogs', 'Ash soles and iron rims, for ice on the high pasture.'],
    },
  },
  {
    id: 'packhide', weight: 'medium', set: 'fold', dungeon: 'gd-kettle', rarity: 'epic', value: 90, colour: '#5a5a5e', trim: '#2a2a2e',
    look: { chest: { top: 6, tunic: '#5a5a5e', trim: '#2a2a2e', chestArmour: { style: 'cuirass', color: '#4a4a4e', trim: '#2a2a2e' }, shoulders: { style: 'fur', color: '#6a6a70' } }, legs: { trousers: '#3e3e42', legs: 1, hose: '#2a2a2e' }, hands: { gloves: '#4a4a4e' }, feet: { boots: '#1e1e22', shoes: 1 } },
    pieces: {
      chest: ['Brack\'s-pack jerkin', 'Wolf hide from the pack that ran the Kettle, grey on grey. It still smells of them when it\'s wet.'],
      legs: ['Pack-hide breeches', 'Hide outside, fleece in. Warm and loud with every step.'],
      hands: ['Pack-hide gloves', 'The fur left on the backs. You stop noticing the cold in your knuckles.'],
      feet: ['Pack-hide boots', 'Soft soles, laced to the knee.'],
    },
  },
  {
    id: 'kettleglass', weight: 'heavy', set: 'fold', dungeon: 'gd-kettle', rarity: 'epic', value: 110, colour: '#9fd8e8', trim: '#3a4a52',
    look: { chest: { top: 4, tunic: '#2a3a42', trim: '#9fd8e8', chestArmour: { style: 'plate', color: '#9fd8e8', trim: '#3a4a52' }, shoulders: { style: 'round', color: '#c8f4ff', trim: '#3a4a52' } }, legs: { trousers: '#2a3a42', legs: 0, legArmour: { style: 'plate', color: '#9fd8e8' } }, hands: { gloves: '#2a3a42', bracers: { style: 'plate', color: '#c8f4ff' } }, feet: { boots: '#1e2a30', shoes: 1, sabatons: { color: '#9fd8e8' } } },
    pieces: {
      chest: ['Kettle-glass plate', 'Plates of crystal from under the Kettle, set in iron. Lighter than they look; that\'s the crystal.'],
      legs: ['Kettle-glass greaves', 'Crystal over the shin. It hums faintly when something hits it.'],
      hands: ['Kettle-glass gauntlets', 'Iron fingers, a crystal plate on the back of each hand.'],
      feet: ['Kettle-glass boots', 'Iron-shod, crystal at the toe. Heavy, then not.'],
    },
  },

  // The Escapement (group dungeon, Kell): the Kilnfolk's work, from the Works' own stores
  {
    id: 'kilnweave', weight: 'light', set: 'escapement', dungeon: 'gd-escapement', rarity: 'epic', value: 120, colour: '#5a4a3a', trim: '#d8b050',
    look: { chest: { top: 7, tunic: '#4a3e30', trim: '#d8b050', shirt: '#2e2620' }, legs: { trousers: '#3a3028', legs: 0 }, hands: { gloves: '#6a5020' }, feet: { boots: '#2a2018', shoes: 1 } },
    pieces: {
      chest: ['Kilnweave coat', 'Wool woven with brass wire, the way the Kilnfolk weave for the Works. Sparks roll off it.'],
      legs: ['Kilnweave breeches', 'Heavy wool, wire in the weft. Warm on the slope, cool by the boilers. Nobody can say how.'],
      hands: ['Kilnweave mitts', 'Fingerless, so you can feel the teeth of a wheel before you trust it.'],
      feet: ['Kilnweave boots', 'Soled with cork against the hot plates of the Deep.'],
    },
  },
  {
    id: 'gearleather', weight: 'medium', set: 'escapement', dungeon: 'gd-escapement', rarity: 'epic', value: 120, colour: '#6a4a2a', trim: '#b08a3a',
    look: { chest: { top: 6, tunic: '#5a3e24', trim: '#b08a3a', chestArmour: { style: 'brigandine', color: '#6a4a2a', trim: '#d8b050' }, shoulders: { style: 'leather', color: '#5a3e24' } }, legs: { trousers: '#3e2e20', legs: 1, hose: '#2a2018' }, hands: { gloves: '#5a3e24', bracers: { style: 'leather', color: '#6a4a2a', trim: '#d8b050' } }, feet: { boots: '#2a2018', shoes: 1 } },
    pieces: {
      chest: ['Fitter\'s brigandine', 'Leather over brass scales, riveted by someone who rivets for a living. Every scale sits flat.'],
      legs: ['Fitter\'s leggings', 'Pockets down both thighs for spanners. The spanners are gone.'],
      hands: ['Fitter\'s gloves', 'Brass caps on the knuckles, the palms worn shiny on a thousand handles.'],
      feet: ['Fitter\'s boots', 'Laced to the knee, a steel shank in the sole for standing on rungs all day.'],
    },
  },
  {
    id: 'kilnwright', weight: 'heavy', set: 'escapement', dungeon: 'gd-escapement', rarity: 'epic', value: 140, colour: '#b08a3a', trim: '#3e8a74',
    look: { chest: { top: 4, tunic: '#3a3020', trim: '#3e8a74', chestArmour: { style: 'plate', color: '#b08a3a', trim: '#3e8a74' }, shoulders: { style: 'layered', color: '#c8a050', trim: '#3e8a74' } }, legs: { trousers: '#3a3020', legs: 0, legArmour: { style: 'plate', color: '#b08a3a' } }, hands: { gloves: '#3a3020', bracers: { style: 'plate', color: '#c8a050' } }, feet: { boots: '#2a2018', shoes: 1, sabatons: { color: '#b08a3a' } } },
    pieces: {
      chest: ['Kilnwright plate', 'Brass plate from the Escapement\'s own wardens, refitted for someone who breathes. The copper edging has gone green.'],
      legs: ['Kilnwright greaves', 'Brass over the shin, hinged at the knee with a pin you can take out with your thumb.'],
      hands: ['Kilnwright gauntlets', 'Each finger a jointed brass tube. They close with a sound like a lock.'],
      feet: ['Kilnwright sabatons', 'Heavy enough that the springs underfoot don\'t get under them.'],
    },
  },

  // Kingsbarrow (group dungeon, the Held): what the old king's guard wore, three hundred years under the black
  {
    id: 'gravecloth', weight: 'light', set: 'barrow', dungeon: 'gd-kingsbarrow', rarity: 'epic', value: 160, colour: '#2a2a32', trim: '#b8a878',
    look: { chest: { top: 7, tunic: '#22222a', trim: '#b8a878', shirt: '#1a1a20' }, legs: { trousers: '#1e1e24', legs: 0 }, hands: { gloves: '#3a3a42' }, feet: { boots: '#16161a', shoes: 1 } },
    pieces: {
      chest: ['Gravecloth robe', 'Woven three hundred years ago for someone who was never meant to get up again. It hasn\'t rotted. Nobody can say why.'],
      legs: ['Gravecloth wraps', 'Bound at the shin with thread of the black. Cold, whatever the weather.'],
      hands: ['Gravecloth gloves', 'Thin as paper, and you can\'t tear them.'],
      feet: ['Gravecloth shoes', 'Soft-soled, for walking where nobody should hear you.'],
    },
  },
  {
    id: 'wightleather', weight: 'medium', set: 'barrow', dungeon: 'gd-kingsbarrow', rarity: 'epic', value: 160, colour: '#3a3a42', trim: '#9fe8ff',
    look: { chest: { top: 6, tunic: '#2a2a32', trim: '#9fe8ff', chestArmour: { style: 'brigandine', color: '#3a3a42', trim: '#b8a878' }, shoulders: { style: 'leather', color: '#2a2a32' } }, legs: { trousers: '#22222a', legs: 1, hose: '#1a1a20' }, hands: { gloves: '#2a2a32', bracers: { style: 'leather', color: '#3a3a42', trim: '#b8a878' } }, feet: { boots: '#16161a', shoes: 1 } },
    pieces: {
      chest: ['Guard\'s brigandine', 'Grey leather over plates of the black, from the king\'s guard. Heavy for its size. Everything from the barrow is.'],
      legs: ['Guard\'s leggings', 'Kneed with black plates. They spent three hundred years kneeling.'],
      hands: ['Guard\'s gloves', 'Black studs on the knuckles. The leather is cold to put on and stays cold.'],
      feet: ['Guard\'s boots', 'Old-kingdom work: the soles stitched, not nailed.'],
    },
  },
  {
    id: 'kingsmail', weight: 'heavy', set: 'barrow', dungeon: 'gd-kingsbarrow', rarity: 'epic', value: 180, colour: '#4a4a52', trim: '#d8b050',
    look: { chest: { top: 4, tunic: '#22222a', trim: '#d8b050', chestArmour: { style: 'plate', color: '#4a4a52', trim: '#d8b050' }, shoulders: { style: 'layered', color: '#3a3a44', trim: '#d8b050' } }, legs: { trousers: '#22222a', legs: 0, legArmour: { style: 'plate', color: '#4a4a52' } }, hands: { gloves: '#22222a', bracers: { style: 'plate', color: '#3a3a44' } }, feet: { boots: '#16161a', shoes: 1, sabatons: { color: '#4a4a52' } } },
    pieces: {
      chest: ['Kingsmail', 'Grey plate edged in gold, the old king\'s guard\'s own. There\'s a slab of the black riveted inside the breastplate, over the heart.'],
      legs: ['Kingsmail greaves', 'Old work, and better than new. The gold is real.'],
      hands: ['Kingsmail gauntlets', 'Close them and they hold. Open them and they let go, slowly.'],
      feet: ['Kingsmail sabatons', 'Each one has a little black in the heel. You don\'t fall over in them.'],
    },
  },

  // The Winding House (group dungeon under Liftwick): the winding crews' gear, and the Assembly's own
  {
    id: 'windercloth', weight: 'light', set: 'winding', dungeon: 'gd-winding', rarity: 'epic', value: 130, colour: '#2a3a5a', trim: '#e8e0d0',
    look: { chest: { top: 7, tunic: '#2a3a5a', trim: '#e8e0d0', shirt: '#e8e0d0' }, legs: { trousers: '#22222a', legs: 0 }, hands: { gloves: '#3a3a42' }, feet: { boots: '#141210', shoes: 1 } },
    pieces: {
      chest: ['Winder\'s coat', 'Assembly blue with white facings, the Winder\'s own cut. There are link-counts chalked inside the cuff in a hand that got smaller every year.'],
      legs: ['Winder\'s breeches', 'Good wool, worn through at the knee from kneeling at the gauge.'],
      hands: ['Winder\'s gloves', 'Kid, with the fingertips cut off for feeling a chain\'s lay.'],
      feet: ['Winder\'s shoes', 'Buckled with white crystal. They weigh a little less than they should.'],
    },
  },
  {
    id: 'linkleather', weight: 'medium', set: 'winding', dungeon: 'gd-winding', rarity: 'epic', value: 130, colour: '#4a4a46', trim: '#c8a040',
    look: { chest: { top: 6, tunic: '#4a4a46', trim: '#c8a040', chestArmour: { style: 'brigandine', color: '#3a3a3e', trim: '#c8a040' }, shoulders: { style: 'leather', color: '#3a3a3e' } }, legs: { trousers: '#3a3430', legs: 1 }, hands: { gloves: '#2a2420' }, feet: { boots: '#2a2018', shoes: 1 } },
    pieces: {
      chest: ['Linkman\'s jerkin', 'Thick leather with links of chain sewn over the shoulders, where the weight rests when you carry a length of it.'],
      legs: ['Linkman\'s leggings', 'Patched at the shin where the chain swings.'],
      hands: ['Linkman\'s mitts', 'Leather palms gone black from the iron. It doesn\'t wash out.'],
      feet: ['Linkman\'s boots', 'Hobnailed for the wet rock of the shafts.'],
    },
  },
  {
    id: 'anchorplate', weight: 'heavy', set: 'winding', dungeon: 'gd-winding', rarity: 'epic', value: 150, colour: '#5a5a62', trim: '#9fe8ff',
    look: { chest: { top: 4, tunic: '#2a2a32', trim: '#9fe8ff', chestArmour: { style: 'plate', color: '#5a5a62', trim: '#9fe8ff' }, shoulders: { style: 'layered', color: '#4a4a52', trim: '#9fe8ff' } }, legs: { trousers: '#22222a', legs: 0 }, hands: { gloves: '#4a4a52' }, feet: { boots: '#1e1e24', shoes: 1 } },
    pieces: {
      chest: ['Anchor-plate', 'Plate hammered out of the iron of a broken anchor, with a link of the black set over the heart. It holds you to the ground.'],
      legs: ['Anchor greaves', 'Heavy enough to stand under a falling chain.'],
      hands: ['Anchor gauntlets', 'The knuckles are chain links, riveted shut.'],
      feet: ['Anchor sabatons', 'Weighted in the heel with the black. You will not be lifted.'],
    },
  },

  // The Corvo Job (group dungeon under Piazza Nova, Ambry): the counting house's night clerks, its night guard, and the
  // Warden of the Vault's black and gold
  {
    id: 'nightclerk', weight: 'light', set: 'corvo', dungeon: 'gd-corvo', rarity: 'epic', value: 190, colour: '#1a1a1e', trim: '#b8902a',
    look: { chest: { top: 7, tunic: '#1a1a1e', trim: '#b8902a', shirt: '#e8e0d0' }, legs: { trousers: '#1e1e22', legs: 0 }, hands: { gloves: '#2a2a2e' }, feet: { boots: '#121214', shoes: 1 } },
    pieces: {
      chest: ['Night clerk’s gown', 'Corvo black kersey to the ankle, with a brass crow on the breast. Guards don’t look at clerks. Nobody does.'],
      legs: ['Night clerk’s hose', 'Black wool, darned at the knee where the clerk knelt to the bottom drawer of the ledger stack.'],
      hands: ['Night clerk’s cuffs', 'Black sleeve-guards and thin kid gloves, so no ink goes on the Corvo’s paper and no fingers go on their coin.'],
      feet: ['Night clerk’s shoes', 'Felt-soled. The counting floor is a long room and the partners like it quiet.'],
    },
  },
  {
    id: 'nightguard', weight: 'medium', set: 'corvo', dungeon: 'gd-corvo', rarity: 'epic', value: 190, colour: '#2a2a3a', trim: '#b8902a',
    look: { chest: { top: 6, tunic: '#2a2a3a', trim: '#b8902a', chestArmour: { style: 'brigandine', color: '#22222e', trim: '#b8902a' }, shoulders: { style: 'leather', color: '#22222e' } }, legs: { trousers: '#22222a', legs: 1, hose: '#1a1a20' }, hands: { gloves: '#2a2a2e', bracers: { style: 'leather', color: '#22222e', trim: '#b8902a' } }, feet: { boots: '#16161a', shoes: 1 } },
    pieces: {
      chest: ['Night guard’s coat', 'Corvo blue over a brigandine, brass at every rivet. The partners buy the best for the men who stand between them and the street.'],
      legs: ['Night guard’s breeches', 'Blue wool with a brass stripe, worn shiny on the seat from the guardroom bench.'],
      hands: ['Night guard’s gloves', 'Leather, brass-studded at the knuckle. There’s a rota folded inside the left cuff, a month out of date.'],
      feet: ['Night guard’s boots', 'Hobnailed and polished. You hear a Corvo guard coming a long way off, which is the point.'],
    },
  },
  {
    id: 'vaultplate', weight: 'heavy', set: 'corvo', dungeon: 'gd-corvo', rarity: 'epic', value: 210, colour: '#1e1e24', trim: '#d8b050',
    look: { chest: { top: 4, tunic: '#1a1a20', trim: '#d8b050', chestArmour: { style: 'plate', color: '#1e1e24', trim: '#d8b050' }, shoulders: { style: 'layered', color: '#26262c', trim: '#d8b050' } }, legs: { trousers: '#1a1a20', legs: 0, legArmour: { style: 'plate', color: '#1e1e24' } }, hands: { gloves: '#1a1a20', bracers: { style: 'plate', color: '#26262c' } }, feet: { boots: '#121214', shoes: 1, sabatons: { color: '#1e1e24' } } },
    pieces: {
      chest: ['Vault-warden’s plate', 'Black plate edged in gold, the Warden of the Vault’s own cut. There’s a ledger number stamped inside the breastplate. The Corvo count everything.'],
      legs: ['Vault-warden’s greaves', 'Heavy enough to stand all night by a glass case and not shift your weight.'],
      hands: ['Vault-warden’s gauntlets', 'Gold at the knuckles. The palms are worn smooth from the haft of a hammer.'],
      feet: ['Vault-warden’s sabatons', 'Black iron, gold at the toe. The vault floor is rock, and these were made to stand on it.'],
    },
  },

  // The Drowned Abbey (group dungeon under the Lazaret): the monks' own, dried out; Vroom's crew's; and bronze off a bell
  {
    id: 'nightoffice', weight: 'light', set: 'abbey', dungeon: 'gd-abbey', rarity: 'epic', value: 190, colour: '#4a5a62', trim: '#e8e4d4',
    look: { chest: { top: 7, tunic: '#4a5a62', trim: '#e8e4d4', shirt: '#e8e4d4' }, legs: { trousers: '#3a464c', legs: 0 }, hands: { gloves: '#5a666a' }, feet: { boots: '#2e3234', shoes: 1 } },
    pieces: {
      chest: ['Night office habit', 'Grey wool, found folded on a shelf above the waterline with a sprig of rosemary in it. Somebody meant to come back for it.'],
      legs: ['Night office hose', 'Knitted thick, for standing about on flagstones at four in the morning.'],
      hands: ['Ringer’s mitts', 'Leather in the palm, wool on the back, and the shape of a rope worn into both.'],
      feet: ['Quire slippers', 'Felt. The abbot could hear a boot from the far end of the nave, and would tell you so.'],
    },
  },
  {
    id: 'salvorhide', weight: 'medium', set: 'abbey', dungeon: 'gd-abbey', rarity: 'epic', value: 190, colour: '#4a5a54', trim: '#c89a3a',
    look: { chest: { top: 6, tunic: '#4a5a54', trim: '#c89a3a', chestArmour: { style: 'brigandine', color: '#3a4844', trim: '#c89a3a' }, shoulders: { style: 'leather', color: '#3a4844' } }, legs: { trousers: '#33312c', legs: 1, hose: '#2a2826' }, hands: { gloves: '#5a4028', bracers: { style: 'leather', color: '#3a4844', trim: '#c89a3a' } }, feet: { boots: '#1c1a18', shoes: 1 } },
    pieces: {
      chest: ['Vroom’s canvas', 'Oiled canvas with a brass collar for a helmet to screw down onto. The helmet’s been bitten.'],
      legs: ['Salvor’s slops', 'Canvas again, double at the knee, with a loop for a hammer and a pocket for your lunch.'],
      hands: ['Salvor’s gloves', 'Cut from sealskin, and greased. You could pick up a coin in them, and somebody has.'],
      feet: ['Lead-soled boots', 'Eleven pounds each. Vroom’s crew take most of the lead out for walking about in. Most of it.'],
    },
  },
  {
    id: 'bellbronze', weight: 'heavy', set: 'abbey', dungeon: 'gd-abbey', rarity: 'epic', value: 210, colour: '#a8843c', trim: '#4fae8c',
    look: { chest: { top: 4, tunic: '#33403c', trim: '#4fae8c', chestArmour: { style: 'plate', color: '#a8843c', trim: '#4fae8c' }, shoulders: { style: 'layered', color: '#8a6a30', trim: '#4fae8c' } }, legs: { trousers: '#2e3a36', legs: 0, legArmour: { style: 'plate', color: '#a8843c' } }, hands: { gloves: '#2e3a36', bracers: { style: 'plate', color: '#8a6a30' } }, feet: { boots: '#22221e', shoes: 1, sabatons: { color: '#a8843c' } } },
    pieces: {
      chest: ['Bellmetal breastplate', 'Hammered out of a piece that came off Agnes’s lip. It has GNE on it. Hit it anywhere and it tells you what note you are.'],
      legs: ['Bellmetal greaves', 'Green in the creases however you polish them. They hum a little on stone stairs.'],
      hands: ['Bellmetal gauntlets', 'You won’t be sneaking up on anyone. You won’t be asked to clap twice, either.'],
      feet: ['Bellmetal sabatons', 'Each one’s a slightly different note. It takes about a day to stop marching in tune.'],
    },
  },

  // The Pitch’s Bottom (group dungeon under Pitch Landing): the first Landing's Sunday clothes, its divers', and its lamp iron
  {
    id: 'sundaybest', weight: 'light', set: 'landing', dungeon: 'gd-pitch', rarity: 'epic', value: 190, colour: '#26211e', trim: '#c89a3a',
    look: { chest: { top: 7, tunic: '#26211e', trim: '#c89a3a', shirt: '#d8ccb0' }, legs: { trousers: '#1e1a18', legs: 0 }, hands: { gloves: '#3a3028' }, feet: { boots: '#14110f', shoes: 1 } },
    pieces: {
      chest: ['Meeting coat', 'Black broadcloth, brushed. It’s been ninety years in the tar and it hasn’t got a moth-hole in it.'],
      legs: ['Meeting trousers', 'There’s a crease down the front you could cut bread with.'],
      hands: ['Hymnal gloves', 'Thin black kid. The right one’s worn at the palm, from being put up to be counted.'],
      feet: ['Sunday shoes', 'Somebody blacked them that morning. They’re still a bit tacky.'],
    },
  },
  {
    id: 'belldiver', weight: 'medium', set: 'landing', dungeon: 'gd-pitch', rarity: 'epic', value: 190, colour: '#5a4a36', trim: '#ffb45a',
    look: { chest: { top: 6, tunic: '#5a4a36', trim: '#ffb45a', chestArmour: { style: 'brigandine', color: '#3a3026', trim: '#ffb45a' }, shoulders: { style: 'leather', color: '#3a3026' } }, legs: { trousers: '#2e2822', legs: 1, hose: '#1e1a18' }, hands: { gloves: '#2a221c', bracers: { style: 'leather', color: '#3a3026', trim: '#ffb45a' } }, feet: { boots: '#1a1614', shoes: 1 } },
    pieces: {
      chest: ['Bell-diver’s jack', 'Leather, goose-greased on the outside so the tar lets go of it. It mostly does.'],
      legs: ['Bell-diver’s breeches', 'They stand up by themselves. It saves time in the morning.'],
      hands: ['Bell-diver’s gauntlets', 'There’s a tally cut on the cuff for each time down, and a bigger one for each time up.'],
      feet: ['Bell-diver’s boots', 'Laced at the back, so that you can be cut out of them.'],
    },
  },
  {
    id: 'lampiron', weight: 'heavy', set: 'landing', dungeon: 'gd-pitch', rarity: 'epic', value: 210, colour: '#2e2a28', trim: '#ffa040',
    look: { chest: { top: 4, tunic: '#1e1a18', trim: '#ffa040', chestArmour: { style: 'cuirass', color: '#2e2a28', trim: '#ffa040' }, shoulders: { style: 'layered', color: '#24201e', trim: '#ffa040' } }, legs: { trousers: '#1c1816', legs: 0, legArmour: { style: 'tassets', color: '#2e2a28', trim: '#ffa040' } }, hands: { gloves: '#1c1816', bracers: { style: 'plate', color: '#24201e' } }, feet: { boots: '#141210', shoes: 1, sabatons: { color: '#2e2a28' } } },
    pieces: {
      chest: ['Outfall plate', 'Beaten out of the bank’s pipe. You can still read UTH OUT across the ribs.'],
      legs: ['Outfall tassets', 'Six plates and forty rivets, and every rivet’s been hit by somebody who was enjoying it.'],
      hands: ['Outfall gauntlets', 'Warm. They don’t seem to need a reason.'],
      feet: ['Outfall sabatons', 'They leave a black print wherever you go. It comes off stone with sand and an afternoon.'],
    },
  },

  // The Bone Gallery (group dungeon on the Burnt Reach): dust-cloth, lizard hide, and dragon bone
  {
    id: 'dustcloth', weight: 'light', set: 'gallery', dungeon: 'gd-bones', rarity: 'epic', value: 190, colour: '#d8ccb0', trim: '#a8583a',
    look: { chest: { top: 7, tunic: '#d8ccb0', trim: '#a8583a', shirt: '#f0e8d4' }, legs: { trousers: '#a89878', legs: 0 }, hands: { gloves: '#c8b48a' }, feet: { boots: '#6a5a44', shoes: 1 } },
    pieces: {
      chest: ['Bone-sifter’s smock', 'It was blue. Everything that goes into the cutting room comes out this colour, the men as well.'],
      legs: ['Bone-sifter’s trousers', 'The pockets are sewn shut. Mr Thole weighed the men going out.'],
      hands: ['Bone-sifter’s gloves', 'Lambskin. You feel for the grain with your fingertips, and then you don’t cut there.'],
      feet: ['Bone-sifter’s slippers', 'Soft soles, so as not to tread on the stock.'],
    },
  },
  {
    id: 'reachhide', weight: 'medium', set: 'gallery', dungeon: 'gd-bones', rarity: 'epic', value: 190, colour: '#6a3a2a', trim: '#ffb050',
    look: { chest: { top: 6, tunic: '#6a3a2a', trim: '#ffb050', chestArmour: { style: 'scale', color: '#8a4a2e', trim: '#ffb050' }, shoulders: { style: 'spiked', color: '#6a3a2a', trim: '#ffb050' } }, legs: { trousers: '#3a2620', legs: 1, hose: '#2a1e1a' }, hands: { gloves: '#4a2a20', bracers: { style: 'leather', color: '#8a4a2e', trim: '#ffb050' } }, feet: { boots: '#2a1c18', shoes: 1 } },
    pieces: {
      chest: ['Lava-lizard jerkin', 'You can walk past a furnace in it. You’ll want to, now you know that you can.'],
      legs: ['Lava-lizard leggings', 'They creak when they’re cold. They’re never very cold.'],
      hands: ['Lava-lizard gloves', 'For lifting things out of fires. There’s a knack, and these are most of it.'],
      feet: ['Lava-lizard boots', 'The soles don’t burn. The rest of you is a separate matter.'],
    },
  },
  {
    id: 'oldbone', weight: 'heavy', set: 'gallery', dungeon: 'gd-bones', rarity: 'epic', value: 210, colour: '#e4dcc8', trim: '#3a302e',
    look: { chest: { top: 4, tunic: '#3a302e', trim: '#e4dcc8', chestArmour: { style: 'plate', color: '#e4dcc8', trim: '#3a302e' }, shoulders: { style: 'spiked', color: '#d8ccb0', trim: '#3a302e' } }, legs: { trousers: '#2e2624', legs: 0, legArmour: { style: 'plate', color: '#e4dcc8' } }, hands: { gloves: '#2e2624', bracers: { style: 'plate', color: '#d8ccb0' } }, feet: { boots: '#1e1816', shoes: 1, sabatons: { color: '#e4dcc8' } } },
    pieces: {
      chest: ['Dragonbone breastplate', 'Pieces the saw had already been through. She wasn’t going to miss them any more than she already did.'],
      legs: ['Dragonbone greaves', 'Lighter than steel. She used to fly.'],
      hands: ['Dragonbone gauntlets', 'Each finger’s cut from one scale of a finger. It took the carver a winter to see the joke.'],
      feet: ['Dragonbone sabatons', 'They ring on stone, high up, like a good cup.'],
    },
  },

  // The Sallow King's Root (group dungeon under Perch): root cloth, bark, and the nacre of the ship's own hull
  {
    id: 'rootcloth', weight: 'light', set: 'wide', dungeon: 'gd-root', rarity: 'epic', value: 190, colour: '#6a7a4a', trim: '#ffe08a',
    look: { chest: { top: 7, tunic: '#6a7a4a', trim: '#ffe08a', shirt: '#e8e4c8' }, legs: { trousers: '#4a5434', legs: 0 }, hands: { gloves: '#7a6a4a' }, feet: { boots: '#4a3e2a', shoes: 1 } },
    pieces: {
      chest: ['Rootcloth robe', 'Willow root, soaked and beaten and woven. It’ll take, if you leave it on damp ground.'],
      legs: ['Rootcloth hose', 'Green at the knees. That’s the hose, and that’s supposed to happen.'],
      hands: ['Rootcloth mitts', 'One of the moths’ blankets, unpicked. The wool’s a thousand years old and it still itches.'],
      feet: ['Rootcloth slippers', 'Woven in one piece, the way they do them in Perch, on somebody’s foot.'],
    },
  },
  {
    id: 'barkhide', weight: 'medium', set: 'wide', dungeon: 'gd-root', rarity: 'epic', value: 190, colour: '#5a5240', trim: '#9ab06a',
    look: { chest: { top: 6, tunic: '#4a5434', trim: '#9ab06a', chestArmour: { style: 'cuirass', color: '#5a5240', trim: '#9ab06a' }, shoulders: { style: 'layered', color: '#5a5240', trim: '#9ab06a' } }, legs: { trousers: '#3a3a2a', legs: 1, hose: '#2e2e22' }, hands: { gloves: '#4a4230', bracers: { style: 'leather', color: '#5a5240', trim: '#9ab06a' } }, feet: { boots: '#2e281c', shoes: 1 } },
    pieces: {
      chest: ['Bark coat', 'Peeled off in one go, in the spring, by somebody who asked the tree first.'],
      legs: ['Bark leggings', 'Stiff till you’ve sat down in them once. Choose where you do it.'],
      hands: ['Bark bracers', 'There’s a wren carved inside the left one, very small, about as high as a child would reach.'],
      feet: ['Bark boots', 'Quiet on leaves, quiet on boards, quiet on everything but gravel.'],
    },
  },
  {
    id: 'hullplate', weight: 'heavy', set: 'wide', dungeon: 'gd-root', rarity: 'epic', value: 210, colour: '#d8e4dc', trim: '#d8a83a',
    look: { chest: { top: 4, tunic: '#4a5a50', trim: '#d8a83a', chestArmour: { style: 'plate', color: '#d8e4dc', trim: '#d8a83a' }, shoulders: { style: 'round', color: '#c8d8d0', trim: '#d8a83a' } }, legs: { trousers: '#3a463e', legs: 0, legArmour: { style: 'tassets', color: '#d8e4dc', trim: '#d8a83a' } }, hands: { gloves: '#3a463e', bracers: { style: 'plate', color: '#c8d8d0' } }, feet: { boots: '#2a322c', shoes: 1, sabatons: { color: '#d8e4dc' } } },
    pieces: {
      chest: ['Hull breastplate', 'A piece of the Wide Water’s own side. The scratches are on the inside.'],
      legs: ['Hull tassets', 'The colours move about when you do. Keep still and they stop, a moment later than they should.'],
      hands: ['Hull gauntlets', 'The cook’s mark is on the left wrist, and a sum, in hundreds, crossed out.'],
      feet: ['Hull sabatons', 'They were part of a door. It opens now.'],
    },
  },

  // Under the Hill (the raid beneath Ambry): the Old Mother's shed scales, cut and riveted by the Sartos of Cellar Row
  {
    id: 'emberweave', weight: 'light', set: 'underhill', dungeon: 'gd-underhill', rarity: 'legendary', value: 260, colour: '#2a2226', trim: '#ff8a3a',
    look: { chest: { top: 7, tunic: '#2a2226', trim: '#c85a24', shirt: '#4a2a22', shoulders: { style: 'layered', color: '#1c1a20', trim: '#c85a24' } }, legs: { trousers: '#241e20', legs: 0 }, hands: { gloves: '#1c1a20', bracers: { style: 'leather', color: '#7a2a14', trim: '#ff8a3a' } }, feet: { boots: '#1a1618', shoes: 1 } },
    pieces: {
      chest: ['Ember-lined gown', 'Black wool over a lining cut from the skin between her toes, which is the only soft part of her. It’s warm. It was warm before you put it on.'],
      legs: ['Ember-lined skirts', 'The hem is weighted with scales the size of a fingernail. They came off a hatchling’s first shed.'],
      hands: ['Ember-lined gloves', 'Snow melts on them. Ink dries on them. Ines Sarto says not to handle butter.'],
      feet: ['Ember-lined shoes', 'Soled with one thin scale each. You could stand on a stove in them, and somebody at the shop has.'],
    },
  },
  {
    id: 'broodhide', weight: 'medium', set: 'underhill', dungeon: 'gd-underhill', rarity: 'legendary', value: 260, colour: '#3a3234', trim: '#c8743a',
    look: { chest: { top: 6, tunic: '#3a3234', trim: '#c8743a', chestArmour: { style: 'scale', color: '#2a2628', trim: '#c8743a' }, shoulders: { style: 'leather', color: '#2a2628' } }, legs: { trousers: '#2e2829', legs: 1, hose: '#241e20' }, hands: { gloves: '#2a2224', bracers: { style: 'leather', color: '#2a2628', trim: '#c8743a' } }, feet: { boots: '#1e1a1a', shoes: 1 } },
    pieces: {
      chest: ['Brood-hide jerkin', 'Shed scale from her young, laid the way it grew, so that it bends when you do. Nobody had to hurt a drake for it. They leave it lying about.'],
      legs: ['Brood-hide leggings', 'Scale to the knee and soft hide behind it. You can crouch in these for an hour. The Sartos tested it on a cousin.'],
      hands: ['Brood-hide gloves', 'The palm is the rough side out. You won’t drop anything in these.'],
      feet: ['Brood-hide boots', 'A drake’s own foot is quiet on rock. It turns out that’s the skin, and not the drake.'],
    },
  },
  {
    id: 'motherscale', weight: 'heavy', set: 'underhill', dungeon: 'gd-underhill', rarity: 'legendary', value: 290, colour: '#1c1a20', trim: '#ff8a3a',
    look: { chest: { top: 4, tunic: '#1a1618', trim: '#c85a24', chestArmour: { style: 'scale', color: '#1c1a20', trim: '#ff8a3a' }, shoulders: { style: 'layered', color: '#1c1a20', trim: '#ff8a3a' } }, legs: { trousers: '#1a1618', legs: 0, legArmour: { style: 'plate', color: '#26222a' } }, hands: { gloves: '#1a1618', bracers: { style: 'plate', color: '#26222a' } }, feet: { boots: '#141214', shoes: 1, sabatons: { color: '#1c1a20' } } },
    pieces: {
      chest: ['Mother-scale cuirass', 'Two of the Old Mother’s scales, one for the front of you and one for the back. Vito Sarto broke four saws on the armholes.'],
      legs: ['Mother-scale greaves', 'Split from a single scale with a wedge and a week’s patience. The edges glow a little in the dark. So did she.'],
      hands: ['Mother-scale gauntlets', 'Every finger is a scale from the tip of her tail, where they’re smallest. They ring when you make a fist.'],
      feet: ['Mother-scale sabatons', 'They leave a print. It isn’t the print of a boot.'],
    },
  },

  // ---- New lines: the regions' own, and one from the anvil
  {
    id: 'charter', weight: 'heavy', region: 'crownroad', rarity: 'rare', value: 72, colour: '#b8bcc4', trim: '#2a4a8a',
    look: { chest: { top: 4, tunic: '#2a4a8a', trim: '#e0bd64', chestArmour: { style: 'plate', color: '#b8bcc4', trim: '#6a6e76' }, shoulders: { style: 'round', color: '#b8bcc4', trim: '#e0bd64' }, tabard: { color: '#2a4a8a', trim: '#e0bd64', emblem: '#e0bd64' } }, legs: { trousers: '#2a3a5a', legs: 0, legArmour: { style: 'plate', color: '#b8bcc4' } }, hands: { gloves: '#3a3a3e', bracers: { style: 'plate', color: '#b8bcc4' } }, feet: { boots: '#2a2a2e', shoes: 1, sabatons: { color: '#a8acb4' } } },
    pieces: {
      chest: ['Charter watch breastplate', 'Ansbury steel under a Charter tabard. The watch polish them every Sunday and complain about it every other day of the week.'],
      legs: ['Charter watch cuisses', 'Plate to the knee. Made for standing at a gate, which is most of what the watch do.'],
      hands: ['Charter watch vambraces', 'The Charter\'s road sign is stamped inside each one, where only the wearer sees it.'],
      feet: ['Charter watch sabatons', 'Steel toes. Heard on the cobbles a street away, which the watch say is the point.'],
    },
    helm: ['Charter watch sallet', 'A sallet with a blue plume. The plume is regulation; the dent over the left eye isn\'t.', { helm: { style: 'sallet', color: '#b8bcc4', trim: '#6a6e76', plume: '#2a4a8a' } }],
  },
  {
    id: 'collegium', weight: 'light', region: 'crownroad', rarity: 'rare', value: 66, colour: '#2a3a6a', trim: '#e0bd64',
    look: { chest: { top: 2, tunic: '#2a3a6a', trim: '#e0bd64', shirt: '#c8c0a8', shoulders: { style: 'mantle', color: '#5a2a4a', trim: '#e0bd64' } }, legs: { trousers: '#2a2a3a', legs: 3 }, hands: { gloves: '#d8d0b8', bracers: { style: 'leather', color: '#3a2a4a', trim: '#e0bd64' } }, feet: { boots: '#2a2030', shoes: 2 } },
    pieces: {
      chest: ['Collegium robe', 'Ansbury blue, gold at the hem, a plum mantle for the third year. Ink on both cuffs; there always is.'],
      legs: ['Collegium undergown', 'Wide-legged, for walking fast between lectures you\'re late for.'],
      hands: ['Scribe\'s cuffs', 'Laced leather to keep the sleeves out of the ink. It doesn\'t work.'],
      feet: ['Library slippers', 'Soft, so the librarians can\'t hear you coming. That was the idea, anyway.'],
    },
    helm: ['Collegium circlet', 'A band of brass, worn by the Collegium\'s fellows. Visitors are told it isn\'t a crown. It is a little bit.', { hat: 'circlet', hatColor: '#e0bd64' }],
  },
  {
    id: 'warden', weight: 'medium', region: 'brambledeep', rarity: 'rare', value: 60, colour: '#3a5a2a', trim: '#6a4a2a',
    look: { chest: { top: 6, tunic: '#3a4a2a', trim: '#6a4a2a', chestArmour: { style: 'cuirass', color: '#4a3a24', trim: '#2a1e14' }, shoulders: { style: 'mantle', color: '#3a5a2a', trim: '#2a3a1a' } }, legs: { trousers: '#3a3a24', legs: 1, hose: '#2e2a1e', legArmour: { style: 'leather', color: '#4a3a24', trim: '#2a1e14' } }, hands: { gloves: '#3a2a1a', bracers: { style: 'leather', color: '#4a3a24', trim: '#2a1e14' } }, feet: { boots: '#2e2418', shoes: 1 } },
    pieces: {
      chest: ['Warden\'s jerkin', 'Boiled leather under a moss-green mantle. The Hagworm wardens walk the fellers\' paths at night, and the jerkin has teeth marks to show for it.'],
      legs: ['Warden\'s leg guards', 'Leather over the thigh, wraps on the shin against brambles and worse.'],
      hands: ['Warden\'s bracers', 'Laced tight, to take a bowstring and a bite.'],
      feet: ['Warden\'s boots', 'Soft-soled. You learn to walk quietly in Hagworm, or you stop walking there.'],
    },
    helm: ['Warden\'s hood', 'Deep green, deep-cut. From ten paces in the wood you\'re a shadow with opinions.', { hat: 'hood', hatColor: '#3a5a2a' }],
  },
  {
    id: 'harbourwatch', weight: 'medium', region: 'saltwind', rarity: 'rare', value: 60, colour: '#8a2a24', trim: '#c8a050',
    look: { chest: { top: 1, tunic: '#3a2a24', trim: '#c8a050', chestArmour: { style: 'brigandine', color: '#8a2a24', trim: '#d8b060' }, shoulders: { style: 'leather', color: '#4a2a1e', trim: '#c8a050' } }, legs: { trousers: '#2a2a3a', legs: 3, legArmour: { style: 'tassets', color: '#8a2a24' } }, hands: { gloves: '#4a2a1e', bracers: { style: 'leather', color: '#4a2a1e', trim: '#c8a050' } }, feet: { boots: '#1e1a18', shoes: 1 } },
    pieces: {
      chest: ['Harbour watch brigandine', 'Red cloth over iron plates, brass rivets in rows. Gullmouth\'s harbour watch can tell you which rivet stopped which knife.'],
      legs: ['Harbour watch slops', 'Wide sailor\'s trousers, with two plates hung from the belt for when the boarding gets close.'],
      hands: ['Harbour watch cuffs', 'Leather, salt-stiff. They smell of tar no matter what you wash them in.'],
      feet: ['Deck boots', 'Grip on a wet plank. On a dry one too, if you\'re lucky.'],
    },
    helm: ['Harbour watch hat', 'A wide black hat with a red band. On a foggy quay it\'s the first thing smugglers learn to look for.', { hat: 'wide', hatColor: '#1e1a18' }],
  },
  {
    id: 'foundry', weight: 'heavy', region: 'redstone', rarity: 'rare', value: 74, colour: '#5a4a44', trim: '#c86a2a',
    look: { chest: { top: 4, tunic: '#3a2a24', trim: '#c86a2a', chestArmour: { style: 'plate', color: '#5a4a44', trim: '#c86a2a' }, shoulders: { style: 'layered', color: '#6a5850', trim: '#c86a2a' } }, legs: { trousers: '#2a201c', legs: 0, legArmour: { style: 'plate', color: '#5a4a44', trim: '#c86a2a' } }, hands: { gloves: '#2a201c', bracers: { style: 'plate', color: '#6a5850' } }, feet: { boots: '#1e1814', shoes: 1, sabatons: { color: '#4a3e38' } } },
    pieces: {
      chest: ['Foundry plate', 'Harrowgate iron, black from the furnace and edged in copper. The company issues it to the men who work the pour, and docks their pay for it.'],
      legs: ['Foundry cuisses', 'Thick enough to stand by a spill of slag. Nobody wants to test it twice.'],
      hands: ['Pour-master\'s vambraces', 'Scorched on the inside of the wrist, where the ladle handle sits.'],
      feet: ['Foundry sabatons', 'Iron over the boot, so molten metal runs off instead of in.'],
    },
    helm: ['Foundry great helm', 'A closed helm with a narrow sight, made against the glare of the pour. Hot inside. Hotter outside.', { helm: { style: 'great', color: '#4a3e38', trim: '#c86a2a' } }],
  },
  {
    id: 'highland', weight: 'medium', region: 'starfall', rarity: 'rare', value: 62, colour: '#8a9096', trim: '#5a4a3a',
    look: { chest: { top: 0, tunic: '#4a5a6a', trim: '#5a4a3a', chestArmour: { style: 'mail', color: '#8a9096' }, shoulders: { style: 'fur', color: '#6a5a4a' } }, legs: { trousers: '#3a4a5a', legs: 0, legArmour: { style: 'leather', color: '#4a3a2a', trim: '#2a2018' } }, hands: { gloves: '#4a3a2a', bracers: { style: 'leather', color: '#4a3a2a' } }, feet: { boots: '#2a2018', shoes: 1 } },
    pieces: {
      chest: ['Highland hauberk', 'Mail to the hip under a sheepskin collar. Kelderby wears it to the high pasture in winter, wolves or no wolves.'],
      legs: ['Highland leggings', 'Wool and leather, wrapped against snow up to the knee.'],
      hands: ['Highland bracers', 'Laced over mittens. Take them off to do anything; put them back before your fingers notice.'],
      feet: ['Highland boots', 'Felt-lined. The Scarth shepherds swear by them and at them.'],
    },
    helm: ['Highland nasal helm', 'A plain iron helm with a nose guard, the kind Scarth Watch hands out to anyone who\'ll stand a night on the wall.', { helm: { style: 'nasal', color: '#8a9096', trim: '#5a4a3a' } }],
  },
  {
    id: 'cliffwatch', weight: 'light', region: 'gannet', rarity: 'rare', value: 58, colour: '#3a5a7a', trim: '#d8d0b8',
    look: { chest: { top: 4, tunic: '#3a5a7a', trim: '#d8d0b8', shoulders: { style: 'mantle', color: '#2a3a4a', trim: '#d8d0b8' } }, legs: { trousers: '#4a4a3e', legs: 1, hose: '#3a3a30' }, hands: { gloves: '#5a4a3a', bracers: { style: 'leather', color: '#5a4a3a', trim: '#d8d0b8' } }, feet: { boots: '#3a3028', shoes: 1 } },
    pieces: {
      chest: ['Cliff-watch quilted coat', 'Quilted sea-blue, with a short mantle against the spray. The Cragsby cliff-watch wear it on the headland in all weathers, which up there means wind.'],
      legs: ['Cliff-watch breeches', 'Close at the knee, so a rope doesn\'t catch.'],
      hands: ['Rope-walker\'s cuffs', 'Leather with a pale stitch, worn smooth on the inside by rope.'],
      feet: ['Cliff boots', 'Soft toes for footholds. Climmers don\'t trust anything stiffer.'],
    },
    helm: ['Cliff-watch hood', 'Sea-blue, tied under the chin. The gannets don\'t care for it.', { hat: 'hood', hatColor: '#3a5a7a' }],
  },
  {
    id: 'fenreeve', weight: 'light', region: 'wrath', rarity: 'rare', value: 58, colour: '#2e4a3a', trim: '#8a7a4a',
    look: { chest: { top: 7, tunic: '#2e4a3a', trim: '#8a7a4a', shoulders: { style: 'mantle', color: '#4a5a2a', trim: '#8a7a4a' } }, legs: { trousers: '#3a3a2a', legs: 0, legArmour: { style: 'leather', color: '#3a2e1e', trim: '#2a2014' } }, hands: { gloves: '#3a2e1e', bracers: { style: 'leather', color: '#3a2e1e' } }, feet: { boots: '#2a2014', shoes: 1 } },
    pieces: {
      chest: ['Fen reeve\'s coat', 'A long green coat with a reed-coloured mantle. The reeve of the Levels keeps the dykes and the peace, mostly from a punt.'],
      legs: ['Fen reeve\'s wading legs', 'Tarred leather to the thigh. Wet on the inside anyway, by noon.'],
      hands: ['Punt-pole cuffs', 'Leather, palm-worn. A reeve\'s hands are always on a pole.'],
      feet: ['Fen boots', 'Wide-soled, for mud that wants to keep you.'],
    },
    helm: ['Fen reeve\'s hat', 'A broad hat against the Levels\' rain, which comes sideways.', { hat: 'wide', hatColor: '#3a4a2e' }],
  },
  {
    id: 'barrow', weight: 'heavy', region: 'tolmen', rarity: 'epic', value: 90, colour: '#8a6a3a', trim: '#3a5a4a',
    look: { chest: { top: 4, tunic: '#3a2e24', trim: '#3a5a4a', chestArmour: { style: 'scale', color: '#8a6a3a', trim: '#3a5a4a' }, shoulders: { style: 'spiked', color: '#9a7a44', trim: '#3a5a4a' } }, legs: { trousers: '#2e241c', legs: 0, legArmour: { style: 'plate', color: '#8a6a3a', trim: '#3a5a4a' } }, hands: { gloves: '#2e241c', bracers: { style: 'plate', color: '#9a7a44' } }, feet: { boots: '#1e1814', shoes: 1, sabatons: { color: '#7a5a30' } } },
    pieces: {
      chest: ['Barrow bronze scale', 'Old bronze, green at the edges, cut from a barrow on Tolmen Moor. The moor folk say the man who wore it last hasn\'t asked for it back. Yet.'],
      legs: ['Barrow bronze greaves', 'The bronze is older than the Charter. It still takes an edge off a blade.'],
      hands: ['Barrow bronze vambraces', 'Engraved with running dogs, worn nearly smooth.'],
      feet: ['Barrow bronze sabatons', 'Bronze toes. Heavy, and quieter than iron, which nobody can explain.'],
    },
    helm: ['Barrow horned helm', 'Bronze, with a pair of ox horns riveted on. On Tolmen Moor, the old kings wore them to be buried in.', { helm: { style: 'horned', color: '#8a6a3a', trim: '#3a5a4a' } }],
  },
  {
    id: 'kirkward', weight: 'heavy', rarity: 'epic', value: 120, colour: '#e8ecf0', trim: '#5fb8d8',
    look: { chest: { top: 4, tunic: '#e8ecf0', trim: '#5fb8d8', chestArmour: { style: 'plate', color: '#e8ecf0', trim: '#5fb8d8' }, shoulders: { style: 'layered', color: '#f4f6f8', trim: '#5fb8d8' }, tabard: { color: '#f4f2ea', trim: '#5fb8d8', emblem: '#5fb8d8' } }, legs: { trousers: '#c8ccd0', legs: 0, legArmour: { style: 'plate', color: '#e8ecf0', trim: '#5fb8d8' } }, hands: { gloves: '#c8ccd0', bracers: { style: 'plate', color: '#f4f6f8' } }, feet: { boots: '#8a9098', shoes: 1, sabatons: { color: '#e8ecf0' } } },
    pieces: {
      chest: ['Kirkward breastplate', 'White plate, glass-blue at the edges, smithed with star crystal in the steel. The Glass Kirk\'s wardens wore it once; the smith who makes it now just likes how it looks.'],
      legs: ['Kirkward greaves', 'Pale and cold to the touch, even in summer.'],
      hands: ['Kirkward gauntlets', 'A thin line of crystal at each knuckle. They catch the light when you make a fist.'],
      feet: ['Kirkward sabatons', 'White steel. They don\'t take mud, somehow.'],
    },
    helm: ['Kirkward great helm', 'A closed white helm with a white plume. You can see out of it better than anyone can see in.', { helm: { style: 'great', color: '#e8ecf0', trim: '#5fb8d8', plume: '#f4f2ea' } }],
  },
  {
    // Bright-cut: square-cut pale blue plate that turns up anywhere, from anything, very rarely (Game:
    // onEnemyKilled). Nobody in the counties knows who made it.
    id: 'brightcut', weight: 'heavy', set: 'brightcut', rarity: 'legendary', value: 400, colour: '#6fe3d8', trim: '#2a9a94',
    look: { chest: { top: 4, tunic: '#1e4a50', trim: '#6fe3d8', chestArmour: { style: 'plate', color: '#6fe3d8', trim: '#2a9a94' }, shoulders: { style: 'round', color: '#8ff0e6', trim: '#2a9a94' } }, legs: { trousers: '#1e4a50', legs: 0, legArmour: { style: 'plate', color: '#6fe3d8' } }, hands: { gloves: '#1e4a50', bracers: { style: 'plate', color: '#8ff0e6' } }, feet: { boots: '#1e4a50', shoes: 1, sabatons: { color: '#6fe3d8' } } },
    pieces: {
      chest: ['Bright-cut plate', 'Pale blue plate with every face cut flat and square, like a stone a jeweller couldn\'t leave alone. A small square mark inside the collar. Someone dug very deep for this.'],
      legs: ['Bright-cut greaves', 'Squared plates over the shins. They chime against each other when you walk.'],
      hands: ['Bright-cut gauntlets', 'Square-cut, blue, and lighter than steel. Good for digging, oddly.'],
      feet: ['Bright-cut boots', 'Flat-topped and square at the toe, blue to the heel. They leave square prints.'],
    },
    helm: ['Bright-cut helm', 'A blue helm cut square, open at the face. Nobody knows who made it, or how many there are.', { helm: { style: 'barbute', color: '#6fe3d8', trim: '#2a9a94' } }],
  },
];

/** The Bright-cut pieces: any creature anywhere may drop one, very rarely. */
export const BRIGHTCUT = ['brightcut_helm', 'brightcut_chest', 'brightcut_legs', 'brightcut_hands', 'brightcut_feet'];

/** A line's helm spends the helm budget (GEAR_BUDGET.head, 4) the way its weight would. */
const HELM_TRAITS: Record<ArmourWeight, { defense: number; vigor?: number; wind?: number; roll?: number; stats: string }> = {
  heavy: { defense: 4, stats: 'Defence 4.' },
  medium: { defense: 2, roll: 0.08, stats: 'Defence 2, rolls stay untouchable 0.08 s longer.' },
  light: { defense: 1, vigor: 20, wind: 0.1, stats: 'Defence 1, maximum health +20, energy comes back 10% faster.' },
};

const SHAPES = { chest: 'chest', legs: 'legs', hands: 'gloves', feet: 'boots' } as const;
const SLOT_WORD = { chest: 'chest', legs: 'legs', hands: 'hands', feet: 'feet' } as const;

export const ARMOUR_ITEMS: ItemDef[] = LINES.flatMap((l) => (['chest', 'legs', 'hands', 'feet'] as const).map((slot): ItemDef => ({
  id: `${l.id}_${SLOT_WORD[slot]}`, name: l.pieces[slot][0], kind: 'armor', rarity: l.rarity, stack: false,
  value: Math.round(l.value * (slot === 'chest' ? 1.4 : slot === 'legs' ? 1.1 : 0.8)),
  icon: { shape: SHAPES[slot], a: l.colour, b: l.trim }, desc: l.pieces[slot][1], set: l.set,
  armor: { slot, defense: WEIGHTS[l.weight].defense, weight: l.weight, look: l.look[slot] },
  stats: `${WEIGHTS[l.weight].name} armour. Defence ${WEIGHTS[l.weight].defense}.`,
}))).concat(LINES.filter((l) => l.helm).map((l): ItemDef => {
  const [name, desc, look] = l.helm!, h = HELM_TRAITS[l.weight];
  return {
    id: `${l.id}_helm`, name, kind: 'armor', rarity: l.rarity, stack: false, value: Math.round(l.value * 1.1), icon: { shape: 'helm', a: look.helm?.color ?? look.hatColor ?? l.colour }, desc, set: l.set,
    armor: { slot: 'head', defense: h.defense, vigor: h.vigor, wind: h.wind, roll: h.roll, weight: l.weight, look }, stats: `${WEIGHTS[l.weight].name}. ${h.stats}`,
  };
}));

/** Every piece of a line: its body pieces, and its helm if it has one. */
const piecesOf = (l: Line) => [...(['chest', 'legs', 'hands', 'feet'] as const).map((s) => `${l.id}_${SLOT_WORD[s]}`), ...(l.helm ? [`${l.id}_helm`] : [])];

/** Which pieces a region's creatures drop: every line from that region, helms included. */
export const REGION_ARMOUR: Partial<Record<RegionId, string[]>> = {};
for (const l of LINES) if (l.region) (REGION_ARMOUR[l.region] ??= []).push(...piecesOf(l));

/** A group dungeon's body armour, in every weight (its bosses drop these). */
export function dungeonArmour(dungeon: string): string[] {
  return LINES.filter((l) => l.dungeon === dungeon).flatMap(piecesOf);
}

/** The weight of each helm, and how it shows on the head. */
export const HELM_WEIGHTS: Record<string, { weight: ArmourWeight; look: Partial<Appearance> }> = {
  bronze_helm: { weight: 'heavy', look: { hat: 'coif', hatColor: '#c08a42' } },
  wolfskin_hood: { weight: 'medium', look: { hat: 'hood', hatColor: '#8a7c6a' } },
  oilskin_hat: { weight: 'medium', look: { hat: 'wide', hatColor: '#e0b83a' } },
  redback_helm: { weight: 'heavy', look: { hat: 'coif', hatColor: '#c8442a' } },
  frost_cowl: { weight: 'light', look: { hat: 'hood', hatColor: '#dde6ee' } },
  moss_hood: { weight: 'light', look: { hat: 'hood', hatColor: '#5a7a3a' } },
  pitlamp_cap: { weight: 'light', look: { hat: 'cap', hatColor: '#5a564c' } },
  shepherd_hood: { weight: 'medium', look: { hat: 'hood', hatColor: '#d8d0c0' } },
};

/** Smithed at an anvil: bronze and iron. [line, bars for the chest, legs, hands, feet, smithing level]. */
export const ARMOUR_SMITHING: [string, string, number[], number][] = [
  ['bronze', 'bronze_bar', [3, 2, 1, 1], 7],
  ['iron', 'iron_bar', [3, 2, 1, 1], 19],
  ['kirkward', 'star_crystal', [3, 2, 1, 1], 34],
  ['steel', 'steel_bar', [3, 2, 1, 1], 30],
  ['cobalt', 'cobalt_bar', [3, 2, 1, 1], 43],
  ['wolfram', 'wolfram_bar', [3, 2, 1, 1], 58],
  ['skyiron', 'sky_bar', [3, 2, 1, 1], 73],
  ['blueiron', 'blue_iron_bar', [3, 2, 1, 1], 89],
];
/** And the helms that go with them: [the helm, its bar, how many, smithing level]. */
export const HELM_SMITHING: [string, string, number, number][] = [
  ['steel_helm', 'steel_bar', 2, 30], ['cobalt_helm', 'cobalt_bar', 2, 43], ['wolfram_helm', 'wolfram_bar', 2, 58], ['skyiron_helm', 'sky_bar', 2, 73], ['blueiron_helm', 'blue_iron_bar', 2, 89],
];
/** Sets that are only ever made, never dropped or dug up. */
export const MADE_SETS = new Set(['tolley', 'cobalt', 'wolfram', 'skyiron', 'blueiron', 'deerskin', 'eelskin', 'bearskin', 'whitefell', 'cinderpelt', 'basilisk', 'mothsilk', 'trollhide', 'drakescale']);
