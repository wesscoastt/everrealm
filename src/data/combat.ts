// Combat's shared numbers (docs/COMBAT.md): what each skill costs and from which pool, how the
// guard works, and the rules control keeps to. Every skill is paid in stamina (the body: blades,
// bows, shields, the weapon skills) or in magicka (spells: fire, frost, wards, heals); never both. A
// Gravecaller's blood skills are paid in health instead (their Lifeblood pays first).
// Costs sit alongside the cooldowns, which stay the main pace: a fight should run on choices, not
// on waiting for a bar to fill.

export type Pool = 'stamina' | 'magicka' | 'health';
/** n: points of stamina or magicka; of health, percent of your health. */
export interface Cost { pool: Pool; n: number }

/** Each skill's price, by its id (the weapon skills, the callings' heals, utilities and elites). */
export const SKILL_COST: Record<string, Cost> = {
  // The weapon skills (key 3)
  riposte: { pool: 'stamina', n: 10 }, flurry: { pool: 'stamina', n: 12 }, sunder: { pool: 'stamina', n: 14 },
  hack: { pool: 'stamina', n: 12 }, whirl: { pool: 'stamina', n: 14 }, bellringer: { pool: 'stamina', n: 14 },
  longthrust: { pool: 'stamina', n: 12 }, hobble: { pool: 'stamina', n: 12 }, sweep: { pool: 'stamina', n: 14 },
  // Key 2's (Cleave itself is free)
  backstab: { pool: 'stamina', n: 10 }, hook: { pool: 'stamina', n: 10 }, overhead: { pool: 'stamina', n: 12 }, groundpound: { pool: 'stamina', n: 12 },
  spearsweep: { pool: 'stamina', n: 10 }, pointblank: { pool: 'stamina', n: 10 }, staffflurry: { pool: 'stamina', n: 10 },
  // A caster's staff (key 2): a spell, paid in magicka
  heavybolt: { pool: 'magicka', n: 10 },
  // Warden: the body and the shield
  bulwark: { pool: 'stamina', n: 18 }, bash: { pool: 'stamina', n: 12 }, oath: { pool: 'stamina', n: 30 },
  holdfast: { pool: 'stamina', n: 14 }, shieldthrow: { pool: 'stamina', n: 12 }, rally: { pool: 'stamina', n: 16 },
  challenge: { pool: 'stamina', n: 12 }, cover: { pool: 'stamina', n: 16 },
  // Reaver: Blood Up is paid in blood
  bloodup: { pool: 'health', n: 6 },
  // The casters' quick signatures (a cooldown under two seconds): at range they stand in for the free
  // swing, so they cost little; at the utility price they ate nearly all the magicka that comes back
  bolt: { pool: 'magicka', n: 6 }, frostbolt: { pool: 'magicka', n: 6 }, spark: { pool: 'magicka', n: 6 }, attune: { pool: 'magicka', n: 4 }, lanternlight: { pool: 'magicka', n: 6 }, wither: { pool: 'magicka', n: 6 },
  // Gravecaller: the blood skills
  boneward: { pool: 'health', n: 8 }, graverot: { pool: 'health', n: 6 }, raise: { pool: 'health', n: 12 },
};
/** A skill not listed costs by its calling's nature: blades, bows and shields stamina; fire, frost and the old words magicka. */
export const CALLING_POOL: Record<string, Pool> = { warden: 'stamina', reaver: 'stamina', pathfinder: 'stamina', ashcaller: 'magicka', wizard: 'magicka', mender: 'magicka', gravecaller: 'magicka', prowler: 'stamina' };
/** What an unlisted skill costs, by its slot: the heal, a utility, the elite. */
export const SLOT_COST = { heal: 18, utility: 14, elite: 30 };

/** The pools: how big, and how fast they come back (a second, in a fight and out of one). */
export const POOLS = {
  magicka: { max: 100, regenFight: 9, regenCalm: 20 },
};

/** The guard (hold V): what it takes off a blow from in front, the stamina each blocked blow costs, and the perfect block's window. */
export const GUARD = { cut: 0.5, shieldCut: 0.65, cost: 9, perfect: 0.25, stagger: 1.2, arc: 1.2 };
/** A foe whose wind-up is broken is exposed: it takes this much more, for the seconds it lasts. */
export const EXPOSED = 0.2;

// ---------------------------------------------------------------------------------------------------------------
// The MMO overhaul (docs/COMBAT.md, stage I, 2026-12-16): a global cooldown, spells with cast times, and an
// interrupt on every bar.

/**
 * The global cooldown: seconds after any skill on keys 2 to 8 before another of them can go. The attack (1),
 * the interrupt (9), food (0), the dodge (Q) and the guard (V) are off it. Auto-attack keeps swinging through it.
 */
export const GCD = 1.0;
/** A key pressed this close to the end of the global cooldown or a cast waits and goes the moment it ends. */
export const QUEUE_WINDOW = 0.4;

/**
 * Spells with a cast time, in seconds: you can walk while they gather, slowed (jumping stops the cast, at no cost), a
 * blow that lands pushes the cast back a little, and a dodge breaks it. The cooldown runs from when the cast
 * starts, so a caster's rhythm is the same as before, only now it can be seen, and broken.
 */
/** A caster's light attack (key 1 with a staff): reach, seconds between bolts, and a share of a swing's power. */
export const SPELL_SHOT = { range: 22, every: 0.62, dmg: 1.3 };
/** An archer's light attack (key 1 with a bow): a little lighter a shot than a caster's (the bow has the most of its skills at range), a little farther. */
export const ARROW_SHOT = { range: 24, every: 0.62, dmg: 1.0 };
export const CAST_TIME: Record<string, number> = {
  bolt: 1.0, frostbolt: 1.0, lanternlight: 1.0, siphon: 1.0, mend: 1.5, heavybolt: 1.0,
};
/** A blow on you mid-cast sets it back this much, at most this many times a cast. */
export const PUSHBACK = { secs: 0.25, max: 2 };

/**
 * The interrupt on key 9, one for every calling by how it fights. Off the global cooldown. On a foe gathering a
 * move it can break (the gold-rimmed ones, and every cast bar with a gold edge), the move is lost and the foe is
 * exposed; anywhere else it is a light blow.
 */
export interface Interrupt { id: string; name: string; icon: string; range: number; cd: number; cost: Cost; desc: string }
export const INTERRUPTS: Record<'melee' | 'bow' | 'spell', Interrupt> = {
  melee: { id: 'pommel', name: 'Pommel Strike', icon: 'pommel', range: 5, cd: 12, cost: { pool: 'stamina', n: 8 }, desc: 'Drive the pommel into your target and break whatever it is gathering. The move is lost and the foe is exposed for three seconds.' },
  bow: { id: 'pinshot', name: 'Pinning Shot', icon: 'pinshot', range: 22, cd: 12, cost: { pool: 'stamina', n: 8 }, desc: 'A quick arrow at your target from up to twenty-two blocks that breaks whatever it is gathering. The move is lost and the foe is exposed for three seconds.' },
  spell: { id: 'quell', name: 'Quell', icon: 'quell', range: 20, cd: 12, cost: { pool: 'magicka', n: 8 }, desc: 'A sharp word at your target from up to twenty blocks that breaks whatever it is gathering. The spell is lost and the foe is exposed for three seconds.' },
};
/** Which interrupt a calling carries. */
export const INTERRUPT_OF: Record<string, keyof typeof INTERRUPTS> = { warden: 'melee', reaver: 'melee', prowler: 'melee', pathfinder: 'bow', ashcaller: 'spell', wizard: 'spell', mender: 'spell', gravecaller: 'spell' };
/** The level the interrupt comes at. */
export const INTERRUPT_AT = 5;
/** Skills off the global cooldown: a stance or a rush of blood that changes what comes next rather than doing it. */
export const OFF_GCD = new Set(['bloodup', 'attune']);

/**
 * The bash (ESO's): attack while the guard is up and, instead of a swing, you drive the shield (or the
 * weapon's flat, or your forearm) into the foe in front. It costs stamina, keeps the guard up, and breaks
 * whatever that foe is winding up or casting that can be broken (the gold rim): the move is lost, it
 * reels for a moment and it is exposed for three seconds. A signature blow (the plain red rim) is too heavy:
 * get out of its way. Anything else takes a light knock. docs/COMBAT.md, the bash.
 */
export const BASH = {
  /** stamina a bash costs */
  cost: 14,
  /** seconds before you can bash again */
  every: 0.9,
  /** how far it reaches (a block more against a big foe), and the arc in front it covers (radians either side) */
  reach: 3.4, arc: 1.25,
  /** a share of a swing's power, for the knock */
  dmg: 0.35,
};
