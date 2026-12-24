import type { BossDef } from './activities';
import type { EnemyDef, EnemyType } from './gameplay';
import type { RegionId } from '../world/terrain';

// THE BROOD (docs/CONTINENT3.md "Dragons in the open world"): the Old Mother's six grown young, loose over Serra. Every ten minutes
// one of them comes in out of the south and lands at one of its two perches, and the bells ring in the town it's bothering. They're
// world bosses (game/Activities.ts), with three things of their own (game/Brood.ts): they arrive and leave by air, they breathe,
// and at a third of their health they go up again, burn a strip across the field, and come down somewhere else on it.
// Bring one down and its town is good to you for a day.

export type SerraBroodType = 'br_kettle' | 'br_bracken' | 'br_taxman' | 'br_lamplighter' | 'br_sweettooth' | 'br_sorrow';
export interface Dragon {
  region: RegionId;
  town: string;
  townName: string;
  /** The two places it comes down, turn about, and what people call them. */
  perches: { x: number; z: number; where: string }[];
  breath: { name: string; colour: string; smoke: string; look: 'fire' | 'steam' | 'thorn' };
  /** The day after: what the town does about it, told as you next walk in. */
  song: string;
}
const T = (t: SerraBroodType) => t as EnemyType;
const dragon = (type: SerraBroodType, level: number, hp: number, damage: number, xp: number) => ({ type: T(type), level, hp, damage, xp, model: 'dragon' as const, elite: true, speed: 5.0, aggro: 34, leash: 80, respawn: 99999, marks: [150, 230] as [number, number], attack: 'lunge' as const, windup: 0.85, range: 6.5, cooldown: 2.2 });
const scales = (n: number) => ({ item: 'drake_scale', chance: 1, min: n, max: n + 2 });

export const SERRA_BROOD: Record<SerraBroodType, EnemyDef> = {
  br_kettle: { ...dragon('br_kettle', 95, 27000, 118, 9600), palette: { a: '#7a8a8c', b: '#dce6e2', c: '#e8ffff' }, scale: 3.8, name: 'The Whistler',
    phases: [{ at: 0.7, summon: 'seafret' as EnemyType, n: 3, say: 'The Whistler lets off steam, and some of it stays.' }, { at: 0.3, storm: true, say: 'She starts to whistle. It gets higher.' }], loot: [scales(4), { item: 'crab_shell', chance: 1, min: 2, max: 4 }] },
  br_bracken: { ...dragon('br_bracken', 96, 27500, 118, 9700), palette: { a: '#4a5a2a', b: '#b8b070', c: '#b8ff60' }, scale: 3.8, name: 'Old Bracken',
    phases: [{ at: 0.7, summon: 'lidthorn' as EnemyType, n: 3, say: 'Old Bracken shakes out her wings, and what falls out of them gets up.' }, { at: 0.3, mend: 0.06, say: 'Old Bracken digs in her claws, and goes green at the edges.' }], loot: [scales(4), { item: 'green_resin', chance: 1, min: 1, max: 2 }] },
  br_taxman: { ...dragon('br_taxman', 98, 29000, 124, 10200), palette: { a: '#6a1e1a', b: '#c89a4a', c: '#ff8a30' }, scale: 4.1, name: 'The Taxman',
    phases: [{ at: 0.7, summon: 'hillbrood' as EnemyType, n: 2, say: 'The Taxman has brought his clerks.' }, { at: 0.3, storm: true, say: 'The Taxman has found an irregularity.' }], loot: [scales(5), { item: 'star_crystal', chance: 1, min: 1, max: 2 }] },
  br_lamplighter: { ...dragon('br_lamplighter', 98, 28500, 122, 10100), palette: { a: '#c8a860', b: '#f4e8c8', c: '#fff0a0' }, scale: 3.9, name: 'The Lamplighter',
    phases: [{ at: 0.7, summon: 'shelfbat' as EnemyType, n: 4, say: 'The bats come up out of every cave on the Shelves to see who’s put the light on.' }, { at: 0.3, storm: true, say: 'The Lamplighter goes white at the throat.' }], loot: [scales(4), { item: 'tin_ore', chance: 1, min: 3, max: 5 }] },
  br_sweettooth: { ...dragon('br_sweettooth', 98, 28500, 124, 10100), palette: { a: '#8a4a1e', b: '#e8b860', c: '#ffc850' }, scale: 4.0, name: 'Sweet Tooth',
    phases: [{ at: 0.7, summon: 'canopymonkey' as EnemyType, n: 3, say: 'The monkeys have been following her for the leavings. They’d rather you left.' }, { at: 0.3, storm: true, say: 'Sweet Tooth has had enough to eat and nowhere near enough to eat.' }], loot: [scales(4), { item: 'jelly_residue', chance: 1, min: 2, max: 4 }] },
  br_sorrow: { ...dragon('br_sorrow', 100, 33000, 134, 11200), palette: { a: '#1e1a1e', b: '#5a2a24', c: '#ff5a28' }, scale: 4.9, name: 'Little Sorrow',
    phases: [{ at: 0.75, summon: 'reachbrood' as EnemyType, n: 2, say: 'Little Sorrow calls, and she’s answered from further south than anybody’s been.' }, { at: 0.5, storm: true }, { at: 0.25, storm: true, summon: 'reachbrood' as EnemyType, n: 2, say: 'Little Sorrow isn’t so little. There’s just somebody bigger she’s called after.' }], loot: [scales(6), { item: 'black_glass', chance: 1, min: 3, max: 5 }] },
};

export const SERRA_BROOD_NOTES: Record<SerraBroodType, string> = {
  br_kettle: 'She nests in the wet caves under Stair and breathes what she drinks. You can hear her coming to the boil, like a kettle the size of a barn. The Stair children can do the noise.',
  br_bracken: 'The only one of them that took to the wood. There’s moss down her back you could lose a boot in, and the Sallows won’t say how old she is, because that’d be rude.',
  br_taxman: 'He comes four times a year and takes a tenth of the flock. One farmer outside Ambry keeps accounts. He’s owed two sheep back, and he means to say so.',
  br_lamplighter: 'Flies the terraces at dusk and sets light to one dead tree on every shelf. Nobody’s ever found out why. It is quite handy.',
  br_sweettooth: 'She burns the cane and then she licks the field. The cutters lost four rows a month to her until somebody thought of leaving her a barrel.',
  br_sorrow: 'The eldest, and the biggest, and the nearest thing to her mother that’s still flying about. She hasn’t come north of the Reach yet. Everybody’s being very careful not to say yet.',
};

/** Their perches are built by world/sites.ts (id 'brood-<kind>-<0|1>'). */
export const DRAGONS: Record<SerraBroodType, Dragon> = {
  br_kettle: { region: 'shingle', town: 'stair', townName: 'Stair', perches: [{ x: 480, z: 5020, where: 'the Whistling Down, the Shingle Coast' }, { x: 920, z: 5160, where: 'Gallows Field, the Shingle Coast' }], breath: { name: 'Scalding steam', colour: '#e8f6f6', smoke: '#ffffff', look: 'steam' },
    song: 'Somebody in Stair is singing about you and the Whistler. They’ve made you a foot taller and they’ve given you a horse.' },
  br_bracken: { region: 'sallow', town: 'perch', townName: 'Perch', perches: [{ x: -501, z: 6945, where: 'the Fern Floor, the Sallow Wood' }, { x: -1021, z: 7065, where: 'Nine Stumps, the Sallow Wood' }], breath: { name: 'Thorns', colour: '#8ac04a', smoke: '#5a7a30', look: 'thorn' },
    song: 'They’re singing about you up in Perch. It’s slow, and it’s got forty verses, and you don’t come into it until the thirty-first.' },
  br_taxman: { region: 'hill', town: 'ambry', townName: 'Ambry', perches: [{ x: 1000, z: 8200, where: 'the Tithe Field, the Hill Country' }, { x: 300, z: 7380, where: 'Threshers’ Down, the Hill Country' }], breath: { name: 'Fire', colour: '#ff8a30', smoke: '#5a4a40', look: 'fire' },
    song: 'There’s a song about you going round Ambry. The chorus is a list of what the Taxman owed everybody, and it gets longer every time.' },
  br_lamplighter: { region: 'shelves', town: 'ostra', townName: 'Ostra', perches: [{ x: 2690, z: 5740, where: 'the Lamp Shelf, the Shelves' }, { x: 2690, z: 6360, where: 'the Dry Harbour, the Shelves' }], breath: { name: 'White fire', colour: '#fff0a0', smoke: '#c8b890', look: 'fire' },
    song: 'A man on the steps in Ostra has set you to music. He’s rhymed your name with something. You’d rather he hadn’t.' },
  br_sweettooth: { region: 'cane', town: 'long-row', townName: 'the Long Row', perches: [{ x: 996, z: 9064, where: 'the Licked Field, the Cane Coast' }, { x: 576, z: 8664, where: 'Barrel Clearing, the Cane Coast' }], breath: { name: 'Burning sugar', colour: '#ffb040', smoke: '#6a4a2a', look: 'fire' },
    song: 'The Long Row’s cutters have got a song about you. It’s a cutting song, so you die in it at the end of every row and get up again for the next.' },
  br_sorrow: { region: 'burnt', town: 'cullet', townName: 'Cullet', perches: [{ x: 690, z: 10802, where: 'the Cold Plate, the Burnt Reach' }, { x: 1190, z: 10502, where: 'Her Mother’s Footprint, the Burnt Reach' }], breath: { name: 'Black fire', colour: '#ff5a28', smoke: '#1a1618', look: 'fire' },
    song: 'They don’t sing much in Cullet, on account of the breath. But somebody’s blown a glass with you on it, and when you flick it, it hums.' },
};
export const isBrood = (t: string): t is SerraBroodType => t in DRAGONS;

/** One every ten minutes, each once an hour. Its perch in the data is its first; which it uses goes by the cycle (Activities perchOf). */
export const BROOD_BOSSES: BossDef[] = (Object.keys(DRAGONS) as SerraBroodType[]).map((k, i) => ({
  id: 'wb-' + k.slice(3), type: T(k), x: DRAGONS[k].perches[0].x, z: DRAGONS[k].perches[0].z, where: DRAGONS[k].perches[0].where, perches: DRAGONS[k].perches, every: 3600, offset: 300 + i * 600, adds: SERRA_BROOD[k].phases![0].summon!,
}));
export const THANKS_SECS = 86400, THANKS_OFF = 0.1;
