import type { CallingId } from './classes';
import type { Appearance, HeldItem } from '../entities/humanoid';
import { dungeonArmour } from './armour';
import { DUNGEON_WEAPONS } from './weapons';
import './shields'; // (its shields join the dungeon's weapons before the lists below are made)
import { MORROW_OX, WH_DOOR, WH_HALLS } from '../world/morrow';
import { BRIDGES, CORVO_DOOR, CORVO_HALLS, UNDERHILL } from '../world/ambry';
import { DRIFT, driftAt, SEAM } from '../world/greenSeam';
import { BED_PILLARS, BOON_SPOTS, COLLARS, WINCHES } from '../world/underhill';
import type { BoonId } from './underhill';
import { SERRA_DUNGEONS } from './serraDungeons';

// Group dungeons, in the manner of ESO's: built into the world behind a door, for four (one to
// hold the creatures, one to heal, two to do the damage). The Group Finder (key P) makes a group
// from the players queued for one, and henchmen fill any place nobody takes, the way Guild Wars
// hired them at the outposts. A run belongs to its group: the creatures are put down for it when
// it goes in and stay dead until it leaves. The halls are in world/sites.ts (buildOldMan), the run
// in game/Dungeons.ts, the henchmen in entities/Ally.ts, the queue in server/finder.mjs.

export type Role = 'tank' | 'healer' | 'damage';
export const ROLES: Role[] = ['tank', 'healer', 'damage'];
export const ROLE_NAMES: Record<Role, string> = { tank: 'Tank', healer: 'Healer', damage: 'Damage' };
export const ROLE_DESC: Record<Role, string> = {
  tank: 'Stands in front and keeps the creatures on you.',
  healer: 'Keeps the group on its feet: your blows mend whoever is most hurt near you.',
  damage: 'Brings the creatures down.',
};
/** A full group: one to hold, one to heal, two to hit. */
export const PARTY: Role[] = ['tank', 'healer', 'damage', 'damage'];
/** A raid's: two to hold, two to heal, six to hit (as server/finder.mjs RAID_PARTY). */
export const RAID_PARTY: Role[] = ['tank', 'tank', 'healer', 'healer', 'damage', 'damage', 'damage', 'damage', 'damage', 'damage'];
/** How many go into a dungeon together, and as what. */
export const partyOf = (d: { raid?: unknown } | undefined): Role[] => (d?.raid ? RAID_PARTY : PARTY);
/** What each calling plays unless you choose otherwise. */
export const CALLING_ROLE: Record<CallingId, Role> = { warden: 'tank', reaver: 'damage', ashcaller: 'damage', pathfinder: 'damage', mender: 'healer', gravecaller: 'damage', prowler: 'damage', wizard: 'damage' };

/** A boss's fight: what's said, the creatures it calls in, and what it throws at the floor. */
export interface BossPlan {
  /** Its epithet, on the title card when the fight starts. */
  title?: string;
  /** Said when the fight starts, and when it ends: [speaker ('' for what you see), line]. */
  pull: [string, string];
  fall: [string, string];
  /** Calls in creatures as its health drops past each share. */
  adds?: { at: number; types: string[]; line: [string, string] }[];
  /**
   * Every so many seconds, a circle under that many of the group, filling for the wind-up; whoever
   * is still in it when it lands takes the damage. Move or roll out.
   */
  hazard?: { every: number; count: number; r: number; windup: number; damage: number; color: string; line: string };
  /** Its big moves, each on its own clock (see BossMove). */
  moves?: BossMove[];
  /** Said when it turns (below 35% health it fights faster, and its moves come sooner). */
  phase?: [string, string];
  /** What it can drop: a piece for you, at this chance (always at least one from the last boss). */
  drops: string[];
  chance: number;
  /** A raid boss's trials: as its health passes each share it shuts itself away, till the group has done this together. */
  trials?: Trial[];
  /** What there is to get behind when it lets a 'breath' go: pillars, in the world (x, z, radius). */
  cover?: [number, number, number][];
}

/**
 * A trial in a raid boss's fight: it can't be hurt, its creatures keep coming, and every one of these wheels must be held at
 * once (someone standing at it) for so many seconds. The henchmen who hit take a wheel each and leave one for you.
 */
export interface Trial {
  at: number;
  title: string;
  /** The wheels, in the world (x, z). */
  wheels: [number, number][];
  /** Seconds they must all turn together (the time adds up), and how long a wheel runs on after you let go. */
  work: number;
  hold: number;
  /** Who comes while it lasts, in turn, one every so many seconds. */
  harry: string[];
  every: number;
  line: [string, string];
  done: [string, string];
}

/**
 * A boss's big move, in the manner of the big games: marked on the floor while it winds up (the boss
 * stands and faces where it means to strike), then it lands on whoever is still inside.
 * - cone: a sweep in front of it, at whoever it's fighting (they take half: they're braced for it).
 * - charge: a lane at someone not holding it; it rushes down the lane when the wind-up ends.
 * - nova: everything round it: get out.
 * - stack: a circle on someone not holding it, that follows them until just before it lands; its
 *   damage is shared between everyone inside (alone, it's half again as much): get together.
 * - ring: everything out from it but the middle (w: how far the middle reaches): get in under it.
 * - breath: the whole room, unless there's rock between you and it (BossPlan.cover): get behind something.
 * {name} in the line is who it's aimed at.
 */
export interface BossMove {
  kind: 'cone' | 'charge' | 'nova' | 'stack' | 'ring' | 'breath';
  /** Used only while its health is between these shares (above until, at or below from). */
  from?: number;
  until?: number;
  every: number;
  windup: number;
  damage: number;
  /** Reach: the cone's and the nova's radius, the lane's length, the stack circle's radius. */
  r: number;
  /** The cone's arc (degrees) or the lane's width. */
  w?: number;
  color: string;
  line: string;
}

/** A line once, the first time the group comes into a place: a henchman says it if they're along (Bet, unless another is named), otherwise it's what you see. */
export interface Note { x: number; z: number; r: number; said: string; seen: string; who?: string }

export interface DungeonDef {
  /** The land it's in (world/land.ts); none given, the Counties. */
  land?: import('../world/land').LandId;
  /** The site the halls are built at (sites.ts). */
  id: string;
  name: string;
  where: string;
  /** The level its numbers were written for: creatures, ground circles and the chest are scaled from it to yours. */
  level: number;
  blurb: string;
  /** The way in, out in the world (press E), and where you come back out (x, y, z, facing). */
  door: [number, number, number];
  out: [number, number, number, number];
  bosses: BossPlan[];
  notes: Note[];
  /** The chest at the end: marks, experience, and what's inside. */
  chest: { xp: number; marks: number; items: string[] };
  /** A heist's setups (docs/HEIST.md): what each flag from the planning board changes in the run. */
  heist?: Heist;
  /** What the first clear gives, once (a heist's looks); and the first clear on veteran (its mount). */
  firstClear?: string[];
  firstVet?: string[];
  /** The room the run ends with: cleared only when it's done, as well as every boss (a heist's getaway). */
  finish?: string;
  /** Packs and bosses shut behind a room's gate (data/rooms.ts): out of the run, unable to see you through it, till the room is done. */
  behind?: { room: string; packs: number[]; bosses: number[] };
  /**
   * A raid (data/underhill.ts): for ten, never picked by the random button or the pledges, and paid by the week: each boss
   * gives a piece and its scales the first time it falls in a week.
   */
  raid?: { scale: string };
  /** A thing to take, one of three, once each of these bosses is down: where each stands (world x, z). */
  boons?: { after: number; at: [number, number, BoonId][] }[];
  /** A short way out from the end of the halls (the site's act.away). */
  wayUp?: string;
  /** The door out in the world opens only for those with this flag (the finder takes anyone in). */
  doorFlag?: string;
  /** What's said at the very end, by how the story stands: the flag, and a line for each of its answers. */
  ending?: { flag: string; by: Record<string, string>; other: string };
}

/**
 * The setups a heist reads from the planning board (the leader's flags; solo, your own). key: the quiet way in is
 * offered (the site's act.quiet: its own stair, the patrols' beats). plans: the patrols' lantern circles show from
 * anywhere. rota: one patrol fewer, and only half the sleeping guard comes when the alarm goes up. cloth: one pack
 * is talked past instead of fought.
 */
export interface Heist {
  key: string; plans: string; rota: string; cloth: string; boat: string;
  /** What each member carries out (until the flag says they've settled it, data/content/corvoJob.ts cjChart). */
  prize: { item: string; settled: string };
  /** The way out at the end (the site's act.away): what it says, and where it leaves you, with the boat and without. */
  away: { label: string; boatLabel: string; out: [number, number, number, number]; boatOut: [number, number, number, number]; said: string; boatSaid: string };
  /** The question at the door, for whoever has the key. */
  ask: string;
  /** The packs that aren't met at all on the quiet way (the front door's guard). */
  skip: number[];
  /** The packs and the boss asleep on the quiet way: they wake when the alarm goes up, and are passed if it doesn't. */
  floor: { packs: number[]; boss: number };
  /** Said when a lantern finds you, and when you're through unseen. */
  seen: [string, string];
  past: [string, string];
  /** The pack the gowns talk past, and what's said. */
  talk: { pack: number; r: number; line: [string, string]; then: string; to: [number, number] };
}

const OLDMAN_GEAR = [...dungeonArmour('gd-oldman'), 'pitlamp_cap', ...(DUNGEON_WEAPONS['gd-oldman'] ?? [])];
const KETTLE_GEAR = [...dungeonArmour('gd-kettle'), 'shepherd_hood', ...(DUNGEON_WEAPONS['gd-kettle'] ?? [])];
const ESC_GEAR = [...dungeonArmour('gd-escapement'), ...(DUNGEON_WEAPONS['gd-escapement'] ?? [])];
const TEMPLE_GEAR = [...dungeonArmour('gd-temple'), ...(DUNGEON_WEAPONS['gd-temple'] ?? [])];
const KB_GEAR = [...dungeonArmour('gd-kingsbarrow'), ...(DUNGEON_WEAPONS['gd-kingsbarrow'] ?? [])];
const WH_GEAR = [...dungeonArmour('gd-winding'), ...(DUNGEON_WEAPONS['gd-winding'] ?? [])];
/** The Corvo Job's own gear: the night clerks', the night guard's and the Warden's (data/armour.ts, weapons.ts 'corvo'). */
const CV_DROPS = [...dungeonArmour('gd-corvo'), ...(DUNGEON_WEAPONS['gd-corvo'] ?? [])];
const CX = CORVO_HALLS.x, CZ = CORVO_HALLS.z;

/** Under the Hill's own frame to the world's: its origin is the last valve (world/underhill.ts). */
const uh = (x: number, z: number): [number, number] => [UNDERHILL.x + x + 0.5, UNDERHILL.z + z + 0.5];
const UH_DROPS = [...dungeonArmour('gd-underhill'), ...(DUNGEON_WEAPONS['gd-underhill'] ?? [])];
const UH_DOOR = driftAt(DRIFT.len - 2), UH_OUT = driftAt(DRIFT.len - 5);

export const DUNGEONS: DungeonDef[] = [
  {
    // UNDER THE HILL, the first raid (docs/CONTINENT3.md chapter 7; data/underhill.ts, world/underhill.ts)
    land: 'serra', id: 'gd-underhill', name: 'Under the Hill', where: 'Behind the iron door in the hollow under Ambry', level: 100,
    raid: { scale: 'mother_scale' },
    doorFlag: 'a24Mother',
    blurb: 'Below the last valve, below the pipes, is the place where the Old Mother of Serra slept for longer than there has been a city on top of her. The Corvo dug most of the way to it. Three things stand between the iron door and her bed, and then there is her. For ten: two to hold, two to heal and six to hit, with henchmen in any place nobody else takes. Each boss gives a piece of the raid’s own gear, and scales to spend, the first time it falls each week.',
    door: [UH_DOOR.x, SEAM.y, UH_DOOR.z], out: [UH_OUT.x, SEAM.y, UH_OUT.z, Math.PI / 4],
    wayUp: 'Climb the old air shaft to the hollow (leave the raid)',
    boons: [0, 1, 2].map((after) => ({ after, at: BOON_SPOTS[after].map(([x, z], i): [number, number, BoonId] => [...uh(x, z), (['stone', 'bark', 'sap'] as BoonId[])[i]]) })),
    bosses: [
      {
        title: 'Engineer of the Deep Engine',
        pull: ['Benno Renzi', 'Get away from that wheel! There are four hundred houses on this line. Every one of them has somebody in it who’s warm tonight, and I’m the reason.'],
        adds: [
          { at: 0.75, types: ['uh_stoker', 'uh_stoker'], line: ['Benno Renzi', 'Stokers! Leave the fires. Here!'] },
          { at: 0.5, types: ['uh_fitter', 'uh_stoker', 'uh_fitter'], line: ['Benno Renzi', 'They sent a letter telling me to stop. The same day they sent a letter telling me not to.'] },
          { at: 0.25, types: ['uh_stoker', 'uh_stoker', 'uh_fitter'], line: ['Benno Renzi', 'Everybody! Everybody who can stand!'] },
        ],
        moves: [
          { kind: 'cone', every: 11, windup: 1.4, damage: 190, r: 7, w: 110, color: '#ffb060', line: 'Renzi brings the long hammer round in front of him.' },
          { kind: 'charge', every: 16, windup: 1.4, damage: 205, r: 18, w: 3.2, color: '#ff8a40', line: 'Renzi comes across the engine floor at {name}.' },
          { kind: 'stack', every: 21, windup: 3.4, damage: 640, r: 3.6, color: '#e8f4ff', line: 'Renzi opens a valve over {name}. Stand with them and share the steam.' },
          { kind: 'nova', every: 25, windup: 2.4, damage: 215, r: 9, color: '#e8f4ff', line: 'Renzi knocks the relief cock open beside him. Get back from the steam.' },
        ],
        hazard: { every: 8, count: 4, r: 3, windup: 1.8, damage: 165, color: '#e8f4ff', line: 'The floor plates lift. There’s steam under them.' },
        phase: ['Benno Renzi', 'Nobody’s paid me since the strike. Did you know that? I came down anyway. Somebody had to.'],
        fall: ['Benno Renzi', 'All right. I’m done. I’m done. You can be the one who goes up and tells them why it’s cold.'],
        drops: UH_DROPS, chance: 0,
      },
      {
        title: 'Eldest of the Brood',
        pull: ['', 'A grey drake as big as a hay wagon gets up off her nest. One wing opens. The other stops halfway, where it broke once and healed short. She has never been outside.'],
        adds: [
          { at: 0.8, types: ['uh_hatchling', 'uh_hatchling', 'uh_hatchling'], line: ['', 'Hatchlings come out from between the eggs and stand in front of her.'] },
          { at: 0.5, types: ['uh_brood', 'uh_brood'], line: ['', 'She calls, and two of the others drop out of the roof.'] },
          { at: 0.25, types: ['uh_brood', 'uh_hatchling', 'uh_hatchling', 'uh_brood'], line: ['', 'She calls again. Everything in the walls that can fight comes.'] },
        ],
        moves: [
          { kind: 'cone', every: 10, windup: 1.5, damage: 205, r: 11, w: 90, color: '#ff9a4a', line: 'Halfwing breathes in. Get out from in front of her.' },
          { kind: 'ring', every: 19, windup: 2.6, damage: 225, r: 15, w: 5, color: '#ffb060', line: 'Halfwing swings round, and her tail is going to clear the floor. Get in close to her.' },
          { kind: 'charge', every: 17, windup: 1.5, damage: 215, r: 22, w: 4.4, color: '#ff8a40', line: 'Halfwing puts her head down and looks at {name}.' },
          { kind: 'stack', every: 24, windup: 3.4, damage: 680, r: 3.8, color: '#ffd080', line: 'Halfwing means to drop on {name}. Stand with them.' },
        ],
        hazard: { every: 8, count: 4, r: 3.2, windup: 1.8, damage: 170, color: '#ff9a4a', line: 'Halfwing spits fire across the den.' },
        phase: ['', 'Halfwing backs up until her tail is against the nest. She isn’t going any further back than that.'],
        fall: ['', 'Halfwing lies down across the front of her eggs and puts her good wing over them. She’s breathing. She’s finished with you, if you’re finished with her.'],
        drops: UH_DROPS, chance: 0,
      },
      {
        title: 'What Grew Round the Glass',
        pull: ['', 'The roots along the far wall pull themselves out of the rock and stand up. In the middle of them, where a chest would be, is a plate of lit glass off the Far Folk’s ship, with Corvo rivets down both sides.'],
        adds: [
          { at: 0.7, types: ['uh_glassling', 'uh_glassling', 'uh_glassling'], line: ['', 'Splinters of the glass drop off it, and don’t fall as far as the floor.'] },
          { at: 0.25, types: ['uh_rootling', 'uh_rootling'], line: ['', 'Two of the roots it has left behind get up by themselves.'] },
        ],
        trials: [{
          at: 0.5, title: 'The Rivets', wheels: WINCHES.map(([x, z]) => uh(x, z)), work: 8, hold: 2.5, harry: ['uh_glassling', 'uh_rootling', 'uh_glassling'], every: 6,
          line: ['', 'It folds up round the glass, tight as a fist, and nothing you do marks it. Four chains still run from the rivets to the Corvo’s winches at the corners of the hall. Turn them all together.'],
          done: ['', 'The chains come tight and the rivets go, one after another, like shots. It has to let go of the glass to keep its feet.'],
        }],
        moves: [
          { kind: 'nova', every: 18, windup: 2.4, damage: 225, r: 10, color: '#a8ffd0', line: 'The glass in it goes white. Get away from it.' },
          { kind: 'cone', every: 11, windup: 1.5, damage: 210, r: 9, w: 120, color: '#8ac070', line: 'The Graft swings an arm of root across the hall.' },
          { kind: 'stack', every: 20, windup: 3.4, damage: 700, r: 3.8, color: '#a8ffd0', line: 'The light finds {name}. Stand with them and share it.' },
          { kind: 'ring', every: 27, windup: 2.6, damage: 230, r: 16, w: 5, color: '#7af08c', from: 0.5, line: 'Roots are coming up all round the hall. Get in close to it.' },
        ],
        hazard: { every: 8, count: 4, r: 3.2, windup: 1.8, damage: 175, color: '#7af08c', line: 'The floor bulges where the roots are looking for you.' },
        phase: ['', 'The light in the glass starts to flicker, quick and uneven. The roots pull in closer round it.'],
        fall: ['', 'It comes apart into wood and stones. The plate of glass rings on the floor and lies there, warm, with a rivet still in it.'],
        drops: UH_DROPS, chance: 0,
      },
      {
        title: 'The Old Mother of Serra',
        pull: ['', 'What you took for the far wall opens an eye. She felt the iron door go, up by the green, and she came down the other way to see who it was. She gets up slowly, the way anyone would who has been woken twice, and there turns out to be a great deal of her.'],
        adds: [
          { at: 0.88, types: ['uh_brood', 'uh_brood'], line: ['', 'Two of her young come down off the wall of the Bed.'] },
          { at: 0.55, types: ['uh_rootling', 'uh_glassling', 'uh_rootling'], line: ['', 'The green in the floor is stirring, and what’s stirring gets up.'] },
          { at: 0.2, types: ['uh_brood', 'uh_brood', 'uh_hatchling', 'uh_hatchling'], line: ['', 'She calls once, low, and every one of the brood that can still fly answers.'] },
        ],
        trials: [
          {
            at: 0.7, title: 'The First Closing', wheels: COLLARS.map(([x, z]) => uh(x, z)), work: 8, hold: 2.5, harry: ['uh_brood', 'uh_rootling', 'uh_hatchling'], every: 6,
            line: ['', 'She lies down along the green and draws it up into her. Her scales close like shutters. There are four old collars in the floor, one to a side. Hold them all shut together.'],
            done: ['', 'The collars bite. The light goes out of the floor under her, and she lifts her head to see who did that.'],
          },
          {
            at: 0.35, title: 'The Second Closing', wheels: COLLARS.map(([x, z]) => uh(x, z)), work: 12, hold: 2.5, harry: ['uh_brood', 'uh_glassling', 'uh_brood', 'uh_rootling'], every: 5,
            line: ['', 'She goes down onto the green again, harder this time, and the collars spin back open on their own. Hold them. All four.'],
            done: ['', 'The last of the light goes out of the floor. She gets up without it. It takes her two tries.'],
          },
        ],
        cover: BED_PILLARS.map(([x, z, r]): [number, number, number] => [...uh(x, z), r]),
        moves: [
          { kind: 'cone', every: 12, windup: 1.8, damage: 230, r: 17, w: 70, color: '#ff8a3a', line: 'The Old Mother draws breath. Get out from in front of her.' },
          { kind: 'ring', every: 23, windup: 3.0, damage: 240, r: 24, w: 7, color: '#ffb060', line: 'Her tail comes round the whole of the Bed. Get in under her.' },
          { kind: 'nova', every: 21, windup: 2.8, damage: 235, r: 12, color: '#ff6a2a', line: 'Her wings go up. Get out from under her before they come down.' },
          { kind: 'stack', every: 19, windup: 3.6, damage: 780, r: 4, color: '#ffd080', line: 'She has picked out {name}. Stand with them.' },
          { kind: 'breath', every: 34, windup: 5.5, damage: 420, r: 46, color: '#ff4a1a', from: 0.7, line: 'Her throat lights from the inside. Get behind one of the pillars. Now.' },
        ],
        hazard: { every: 7, count: 5, r: 3.4, windup: 1.9, damage: 185, color: '#ff8a3a', line: 'Fire falls across the Bed.' },
        phase: ['', 'She has stopped roaring. She fights you without a sound now, and every so often she looks past you at the place where she used to sleep.'],
        fall: ['', 'The Old Mother puts her head down on the floor of the Bed. The whole Hill settles after her, a long way up, like somebody sitting down in a chair.'],
        drops: UH_DROPS, chance: 0,
      },
    ],
    ending: {
      flag: 'hillWay',
      by: {
        corvo: 'It takes a long time to be sure. Then the warmth starts to go out of the walls, a little at a time. A hundred years of it, the bank reckoned. It sounded like more when they said it upstairs.',
        sallow: 'The green comes up round her through the cracks in the floor, slowly, the way water finds its level. By the time it reaches her eyes they’re shut. She breathes out, and it goes on and on.',
        bassa: 'Somewhere to the south, a long way off, the seam has started to draw. She feels it before you do. She gets up, and turns round in her bed three times like a dog, and goes off down the dark after it without looking at any of you again.',
        heart: 'The ship’s heart sits in the middle of the Bed, no bigger than a cottage, and hums. She smells it. She puts her chin down beside it and shuts her eyes, and after a while you can’t tell which of them the humming is coming from.',
      },
      other: 'She doesn’t get up again. But when you put your hand on her side, there’s a breath in there, and a long time later another one. She has only gone back to sleep. She’ll need putting back again before long; she always has.',
    },
    notes: [
      { x: UNDERHILL.x + 7, z: UNDERHILL.z, r: 6, who: 'edith', said: 'Someone’s shut that wheel by hand. Look at the paint on it. All the way over, and in this heat. I’d have liked to meet them.', seen: 'The last valve. The wheel is hard over, and two hands’ width of its red paint has come off on whoever turned it.' },
      { x: UNDERHILL.x + 32, z: UNDERHILL.z, r: 6, said: 'That’s a pump. The city’s been told there aren’t any pumps.', seen: 'Two boilers, both lit, and a man in a leather apron with his back to you.' },
      { x: UNDERHILL.x + 72, z: UNDERHILL.z + 13, r: 6, who: 'osgood', said: 'No pick did this. Something lay here and turned over.', seen: 'The walls are printed with scales, each one as wide as a door. Nobody dug this.' },
      { x: UNDERHILL.x + 72, z: UNDERHILL.z + 49, r: 6, who: 'tom', said: 'Eggs. Those are eggs. Nobody step on an egg.', seen: 'The gravel is warm underfoot. There are eggs in it as high as your waist.' },
      { x: UNDERHILL.x + 142, z: UNDERHILL.z + 58, r: 7, said: 'That’s glass off the ship. They bolted it to the seam. Who bolts a thing like that to anything?', seen: 'At the far end, a hole as wide as a cart has been cut into the green, and something has been fixed over it with iron.' },
      { x: UNDERHILL.x + 153, z: UNDERHILL.z + 30, r: 6, who: 'edith', said: 'Everyone drink something. Everyone look at the person next to you. All right.', seen: 'The passage opens on a dark so big that your footsteps don’t come back from it.' },
    ],
    chest: { xp: 90000, marks: 1800, items: ['silver_bar', 'silver_bar', 'silver_bar', 'silver_bar', 'silver_bar', 'silver_bar'] },
    firstClear: ['costume_deepshift'],
    firstVet: ['cape_underhill'],
  },
  {
    // The Corvo Job (docs/HEIST.md): the loud way, in through the strongroom door in the banking hall. The quiet way
    // (the key's stair, the lanterns, the gowns), the vault lock, the getaway and the end come in later build steps.
    land: 'serra', id: 'gd-corvo', name: 'The Corvo Job', where: 'The Corvo counting house, Piazza Nova, Ambry', level: 100,
    blurb: 'Under the Corvo counting house, in the rock of the Hill, are the strongrooms where Ambry’s money sleeps. Nanne Corsini kept them for twenty-two years, until she saw something there she was told not to. Tonight her crew is going in to take it back out.',
    door: [CORVO_DOOR.x + 0.5, CORVO_DOOR.y, CORVO_DOOR.z + 2.5], out: [CORVO_DOOR.x + 0.5, CORVO_DOOR.y, CORVO_DOOR.z + 4.5, 0],
    bosses: [
      {
        title: 'The Night Captain',
        pull: ['Bruna Veltri', 'Eleven years on this floor and not one ledger missing. You won’t be the first.'],
        adds: [
          { at: 0.66, types: ['dg_cvguard', 'dg_cvguard'], line: ['Bruna Veltri', 'Second watch! On the floor, now!'] },
          { at: 0.33, types: ['dg_cvhound', 'dg_cvhound'], line: ['Bruna Veltri', 'Let the dogs off!'] },
        ],
        moves: [
          { kind: 'cone', every: 10, windup: 1.2, damage: 155, r: 5, w: 100, color: '#ffb060', line: 'Bruna Veltri cuts round with her sword, wide.' },
          { kind: 'charge', every: 15, windup: 1.2, damage: 170, r: 14, w: 2.6, color: '#ff8a40', line: 'Bruna Veltri puts her shoulder down and goes for {name}.' },
        ],
        hazard: { every: 9, count: 2, r: 3, windup: 1.7, damage: 145, color: '#ffa040', line: 'A lanternman’s oil catches across the floor.' },
        phase: ['Bruna Veltri', 'Ring the bell. Ring it!'],
        fall: ['Bruna Veltri', 'They don’t pay me enough for this. They never did.'],
        drops: CV_DROPS, chance: 0.6,
      },
      {
        title: 'The Under-Treasurer of the Corvo',
        pull: ['Ottone Grisi', 'Do you know what the Corvo charge for a debt like this? Everything. They charge everything.'],
        adds: [
          { at: 0.6, types: ['dg_cvlantern', 'dg_cvguard'], line: ['Ottone Grisi', 'Guard! Guard, the door!'] },
          { at: 0.3, types: ['dg_cvguard', 'dg_cvguard'], line: ['Ottone Grisi', 'Is there nobody in this house who earns his wage?'] },
        ],
        moves: [
          { kind: 'stack', every: 16, windup: 3.0, damage: 310, r: 3.2, color: '#d8b050', line: 'Ottone Grisi writes {name} down as a debtor. Stand with them and share it.' },
          { kind: 'nova', every: 20, windup: 2.0, damage: 185, r: 7, color: '#ffe0a8', line: 'Ottone Grisi strikes the alarm gong by the vault door. Get away from it.' },
        ],
        hazard: { every: 10, count: 2, r: 3.2, windup: 1.8, damage: 145, color: '#d8b050', line: 'A strongbox comes down off the stack.' },
        phase: ['Ottone Grisi', 'The partners will hear of this. The partners hear of everything.'],
        fall: ['Ottone Grisi', 'Thirty years. I never took a coin. I only counted them.'],
        drops: CV_DROPS, chance: 0.6,
      },
      {
        title: 'The Warden of the Vault',
        pull: ['', 'The vault is cut from the Hill itself, and it is full: coin in sacks, the city’s pledges in their boxes, row on row. A huge man in black and gold stands up from a stool by a glass case at the back, and lifts a hammer.'],
        adds: [
          { at: 0.75, types: ['dg_cvhound', 'dg_cvhound'], line: ['', 'Two dogs come out from between the strongboxes.'] },
          { at: 0.5, types: ['dg_cvguard', 'dg_cvlantern'], line: ['', 'More of the night guard come in through the vault door.'] },
          { at: 0.25, types: ['dg_cvguard', 'dg_cvguard'], line: ['', 'They don’t stop coming. The bell is still ringing somewhere above.'] },
        ],
        moves: [
          { kind: 'cone', every: 11, windup: 1.3, damage: 185, r: 6, w: 110, color: '#d8b050', line: 'The Warden swings his hammer round, wide and slow.' },
          { kind: 'charge', every: 14, windup: 1.3, damage: 205, r: 18, w: 3.2, color: '#ffe0a8', line: 'The Warden comes across the vault at {name}.' },
          { kind: 'stack', every: 18, windup: 3.0, damage: 340, r: 3.2, color: '#9fe890', line: 'The Warden points his hammer at {name}. Stand with them.' },
          { kind: 'nova', every: 22, windup: 2.2, damage: 205, r: 8, color: '#9fe890', line: 'The green light in the glass case flares, and the Warden roars. Get away from him.' },
        ],
        phase: ['', 'The Warden steps back to the glass case and puts his hand flat on it, as if it were warm. When he turns round, he is faster.'],
        fall: ['', 'The Warden goes down among the strongboxes. In the glass case behind him, on a chart of the Hill, a lump of green stone the size of a fist glows faintly. When you touch the glass, it is warm.'],
        drops: CV_DROPS, chance: 1,
      },
    ],
    notes: [
      { x: CX + 18, z: CZ, r: 8, said: 'Dice still on the table. They weren’t expecting anybody.', seen: 'The guardroom at the foot of the stair: weapon racks, a table, dice still on it.' },
      { x: CX + 40, z: CZ, r: 10, who: 'osgood', said: 'Look at the size of this place. And every book chained to its desk.', seen: 'The night counting floor: long rows of desks, every ledger chained to its place, brass counting wheels between them.' },
      { x: CX + 86, z: CZ, r: 9, said: 'That’s the vault door. That’s a lot of door.', seen: 'At the end of the antechamber, the vault door: round, taller than two men, set in a ring of brass.' },
      { x: CX + 108, z: CZ, r: 11, who: 'edith', said: 'Something in here is warm. Do you feel that?', seen: 'The vault is warmer than the halls above it, and there is a faint green light at the back.' },
    ],
    chest: { xp: 28000, marks: 650, items: ['silver_bar', 'silver_bar', 'silver_bar', 'silver_bar', 'brass_cog', 'brass_cog'] },
    behind: { room: 'vaultlock', packs: [4], bosses: [2] },
    finish: 'watergate',
    firstClear: ['costume_vaultkeeper', 'costume_lookout'],
    firstVet: ['halter_corvodray'],
    heist: {
      key: 'cj:key', plans: 'cj:plans', rota: 'cj:rota', cloth: 'cj:cloth', boat: 'cj:boat',
      prize: { item: 'cj_chart', settled: 'cj:end' },
      away: {
        label: 'Up the steps onto the Goldsmiths’ Bridge', boatLabel: 'Away down the river on the barge',
        // (the Goldsmiths' Bridge's south end; the Woad House steps by the barge's mooring, world/sites.ts buildAmbryDyers)
        out: [BRIDGES[0].x + 0.5, 27, BRIDGES[0].z1 + 3.5, 0], boatOut: [664.5, 15, 7838.5, Math.PI],
        said: 'You come up the arch steps onto the Goldsmiths’ Bridge with the case under your coat, past the Watch, who are looking down at the water gate. Nobody stops you. Nobody looks twice at anyone tonight.',
        boatSaid: 'The barge slides out from under the arch on the blue water, under the tarpaulin with the bales, past the Watch’s lanterns on the bridge and down the Lisse. Brecht’s man puts you ashore at the Woad House steps without a word.',
      },
      ask: 'You have the wax of Master Ruys’s key. Go in the quiet way, down the clock tower stair onto the counting floor? (If not, it’s the front door, and the guardroom.)',
      skip: [0],
      floor: { packs: [1, 2], boss: 0 },
      seen: ['Corvo lanternman', 'Who’s that by the desks? Lights! Up, all of you, there’s someone on the floor!'],
      past: ['', 'The lanterns go on up and down the aisles behind you. Nobody on the counting floor saw a thing.'],
      talk: {
        pack: 3, r: 9, to: [CX + 72.5, CZ + 0.5],
        line: ['Corvo night guard', 'Clerks, at this hour? He has you working all night now, does he. Go on. We’re going up for our bread, the door’s yours till the bell.'],
        then: 'In the clerks’ gowns you walk up to the vault door as if you belonged there, and the guard on it goes up the stair for supper.',
      },
    },
  },
  ...SERRA_DUNGEONS,
  {
    land: 'morrow', id: 'gd-winding', name: 'The Winding House', where: 'Under Liftwick, on the rim of the Sunder, Morrow', level: 66,
    blurb: 'Black-iron chains run up from the Assembly\'s winding house under Liftwick to the hanging slabs the skyfarms stand on, and hold them down. Somebody has been cutting the black out of them a link at a time and selling it in Callis, and the slabs are rising faster every month.',
    door: [WH_DOOR.x + 0.5, 52, WH_DOOR.z - 4.5], out: [WH_DOOR.x + 0.5, 52, WH_DOOR.z + 3.5, 0],
    bosses: [
      {
        title: 'Ganger of the Linkmen',
        pull: ['Moll Tunney', 'This is a working gang, and you\'re not on it. Lads. Show them the way out. Head first.'],
        adds: [{ at: 0.6, types: ['dg_linkman', 'dg_linkthrower'], line: ['Moll Tunney', 'Leave the chain! Leave it, I said!'] }, { at: 0.3, types: ['dg_linkman', 'dg_linkman'], line: ['Moll Tunney', 'Every one of you, now, or nobody gets paid!'] }],
        moves: [
          { kind: 'cone', every: 10, windup: 1.2, damage: 105, r: 5, w: 100, color: '#c8a040', line: 'Moll Tunney swings her link hammer round, wide.' },
          { kind: 'charge', every: 15, windup: 1.2, damage: 115, r: 14, w: 2.6, color: '#ff9a40', line: 'Moll Tunney drops her shoulder and goes for {name}.' },
        ],
        hazard: { every: 9, count: 2, r: 3, windup: 1.7, damage: 95, color: '#6a6a72', line: 'A length of cut chain comes down a shaft.' },
        phase: ['Moll Tunney', 'Do you know what a link fetches in Callis? Do you? More than you\'ll ever see!'],
        fall: ['Moll Tunney', 'We only cut what he marked. Chalk on the links. Ask the Winder. Ask him who chalks them.'],
        drops: WH_GEAR, chance: 0.6,
      },
      {
        title: 'In the anchor pit',
        pull: ['', 'The anchor pit is warm. The white set in the anchors gives off a heat the crawlers love, and the one that has nested on them all is the size of a cart.'],
        adds: [{ at: 0.66, types: ['dg_crawlerkin', 'dg_crawlerkin'], line: ['', 'Crawlers come scuttling out from between the anchors.'] }, { at: 0.33, types: ['dg_crawlerkin', 'dg_crawlerkin', 'dg_crawlerkin'], line: ['', 'The pit floor heaves. More of them.'] }],
        moves: [
          { kind: 'nova', every: 18, windup: 2.0, damage: 125, r: 7, color: '#9fe8ff', line: 'The Pit Mother shudders, and the white under it flares. Get clear.' },
          { kind: 'charge', every: 13, windup: 1.3, damage: 120, r: 16, w: 3.2, color: '#cfe8f0', line: 'The Pit Mother scrapes the floor and comes at {name}.' },
        ],
        hazard: { every: 10, count: 2, r: 3.2, windup: 1.8, damage: 100, color: '#9fe8ff', line: 'The white in the pit floor lifts a slab of it, and drops it.' },
        phase: ['', 'The Pit Mother rears up off the anchors, and the chains overhead groan as the warmth goes out of them.'],
        fall: ['', 'The Pit Mother goes down across the anchors and lies still. Far above, a chain settles back into its lay with a sound like a bell.'],
        drops: WH_GEAR, chance: 0.6,
      },
      {
        title: 'The Assembly\'s Winder',
        pull: ['Albi Roure', 'Forty years I have let these chains out a link at a time, and the Committee has never once asked me how. They ask how much. So I told them how much. Go home.'],
        adds: [{ at: 0.7, types: ['dg_linkman', 'dg_linkman'], line: ['Albi Roure', 'Tunney\'s men. Paid in advance. Earn it.'] }, { at: 0.35, types: ['dg_linkthrower', 'dg_crawlerkin'], line: ['', 'The great winch slips a turn, and the whole hall shakes.'] }],
        moves: [
          { kind: 'stack', every: 17, windup: 3.0, damage: 220, r: 3.2, color: '#9fe8ff', line: 'Albi Roure points his rod at {name}, and the white in the floor rises under them. Stand together.' },
          { kind: 'nova', every: 21, windup: 2.2, damage: 135, r: 8, color: '#e8e0d0', line: 'Albi Roure throws the brake on the great winch. Get away from it.' },
          { kind: 'charge', every: 14, windup: 1.3, damage: 125, r: 16, w: 3, color: '#2a3a5a', line: 'Albi Roure comes down off the winch-stage at {name}.' },
        ],
        hazard: { every: 9, count: 3, r: 3, windup: 1.6, damage: 100, color: '#6a6a72', line: 'Links come down out of the shafts like hail.' },
        phase: ['Albi Roure', 'Let them rise, then! Let every slab on the Sunder rise, and see what the Committee pays for black then!'],
        fall: ['Albi Roure', 'A link a year. That was the lay. Nine hundred weight a summer, Callis wanted. Somebody had to find it. I found it.'],
        drops: WH_GEAR, chance: 1,
      },
    ],
    notes: [
      { x: WH_HALLS.x + 22, z: WH_HALLS.z, r: 9, who: 'tom', said: 'Anchors. Every one with a chain going up. And every one\'s been cut at.', seen: 'Anchor stones line the gallery, each with a black chain running up into the dark, and every chain bitten through with cold chisels in a dozen places.' },
      { x: WH_HALLS.x + 52, z: WH_HALLS.z, r: 10, who: 'osgood', said: 'A gang\'s camp. Hammocks, a fire, and a whole cart of black links. They\'ve been here months.', seen: 'A camp under the rock: hammocks, a fire, and a cart heaped with cut black links.' },
      { x: WH_HALLS.x + 52, z: WH_HALLS.z - 28, r: 10, who: 'edith', said: 'It\'s warm down here. The white in the anchors. Something likes it.', seen: 'The anchor pit is warm. The white set in the anchors gives off a heat you can feel on your face.' },
      { x: WH_HALLS.x + 89, z: WH_HALLS.z + 8, r: 11, said: 'That\'s the great winch. And that\'s a man in Assembly blue standing on it.', seen: 'The great winch fills the end of the hall, its drum taller than a house, and a grey man in Assembly blue stands on the stage above it with his hand on the brake.' },
    ],
    chest: { xp: 15000, marks: 380, items: ['white_chip', 'white_chip', 'white_chip', 'black_shard', 'black_shard', 'frag_blacklink'] },
  },
  {
    id: 'gd-oldman', name: 'The Old Man\'s Workings', where: 'Sallow Pit, Hollindale', level: 10,
    blurb: 'Number Four gallery has been shut since the roof came in at Candlemas. Lamps go missing from the lamp room, and copper goes up the shaft at night that never went through Hesk Dunmore\'s carts.',
    door: [256.5, 22, 92.5], out: [253.5, 22, 92.5, -Math.PI / 2],
    bosses: [
      {
        title: 'Foreman of the night shift',
        pull: ['Coll Bray', 'Company sent you, did they? Company can come down itself.'],
        adds: [{ at: 0.5, types: ['dg_nightman'], line: ['Coll Bray', 'Ned! Leave the crates, get over here!'] }],
        hazard: { every: 9, count: 1, r: 3, windup: 1.6, damage: 36, color: '#ffb040', line: 'Coll Bray throws a lit lamp.' },
        fall: ['Coll Bray', 'We only took what was lying loose. Something else is eating the seam. Go and look if you don\'t believe me.'],
        moves: [
          { kind: 'cone', every: 11, windup: 1.3, damage: 30, r: 4.5, w: 100, color: '#ff9a50', line: 'Coll Bray swings his pick round, wide.' },
          { kind: 'charge', every: 16, windup: 1.3, damage: 34, r: 13, w: 2.4, color: '#ff7a40', line: 'Coll Bray puts his head down at {name}.' },
        ],
        phase: ['Coll Bray', 'Right. No more being nice about it.'],
        drops: ['bray_hanger', 'cape_picks', ...OLDMAN_GEAR], chance: 0.6,
      },
      {
        title: 'What the pumps held back',
        pull: ['', 'The water in the sump heaves, and most of it gets up.'],
        adds: [
          { at: 0.66, types: ['dg_seep', 'dg_seep'], line: ['', 'Two lumps of Old Sump slide off into the water and come back out on their own.'] },
          { at: 0.33, types: ['dg_seep', 'dg_seep'], line: ['', 'It splits again.'] },
        ],
        hazard: { every: 8, count: 2, r: 3.2, windup: 1.8, damage: 34, color: '#7ac07a', line: 'The floor bulges where the water is coming up.' },
        fall: ['', 'Old Sump goes flat and runs away between the stones.'],
        moves: [
          { kind: 'nova', every: 15, windup: 2.0, damage: 40, r: 6.5, color: '#7ac07a', line: 'Old Sump draws itself in, shaking. Get away from it.' },
        ],
        phase: ['', 'Old Sump heaves, and the water in the pool comes up to meet it.'],
        drops: OLDMAN_GEAR, chance: 0.6,
      },
      {
        title: 'Mother of the seam',
        pull: ['', 'The copper in the wall moves. It isn\'t copper: it\'s a rustback the size of a cart, green right through.'],
        adds: [
          { at: 0.75, types: ['dg_hatchling', 'dg_hatchling', 'dg_hatchling'], line: ['', 'A clutch splits open in the wall.'] },
          { at: 0.5, types: ['dg_hatchling', 'dg_hatchling', 'dg_hatchling'], line: ['', 'Another clutch splits open.'] },
          { at: 0.25, types: ['dg_hatchling', 'dg_hatchling', 'dg_hatchling', 'dg_hatchling'], line: ['', 'The walls are full of them.'] },
        ],
        hazard: { every: 10, count: 2, r: 3.5, windup: 1.8, damage: 42, color: '#c8b090', line: 'Grit pours from the roof where Verdigris hit the wall.' },
        fall: ['', 'Verdigris goes down on its side, and the hatchlings scatter into the cracks.'],
        moves: [
          { kind: 'charge', every: 12, windup: 1.4, damage: 46, r: 16, w: 3, color: '#7ac8a0', line: 'Verdigris scrapes the floor and lowers its head at {name}.' },
          { kind: 'stack', every: 18, windup: 3.0, damage: 70, r: 3, color: '#c8f060', line: 'Verdigris spits a clot of green at {name}. Get round them and share it.' },
        ],
        phase: ['', 'Verdigris sheds its old shell. Underneath, the new one is still soft, and it is angrier.'],
        drops: OLDMAN_GEAR, chance: 1,
      },
    ],
    notes: [
      { x: 228, z: -60, r: 7, said: 'Number Four. They shut it after the roof came in. Somebody\'s been greasing the rails.', seen: 'Number Four gallery. The rails have been greased, and not long ago.' },
      { x: 241, z: -78, r: 9, said: 'That\'s ore sorted by hand. No company stamp on any of it.', seen: 'Crates of ore, sorted by hand. None of them carries the company\'s stamp.' },
      { x: 268, z: -86, r: 9, said: 'Pumps have been off since Candlemas. That\'s a lot of water.', seen: 'The sump. The pumps have been off for months, and the water has come back up.' },
      { x: 280, z: -40, r: 8, said: 'That\'s the old man. Fire-set, look at the soot. Nobody\'s cut rock like that in a hundred years.', seen: 'Old workings, older than the Pit: the walls are black where fires were lit against the rock to crack it.' },
    ],
    chest: { xp: 1400, marks: 60, items: ['copper_ore', 'copper_ore', 'copper_ore', 'rustback_shell', 'bronze_bar', 'bronze_bar'] },
  },
  {
    id: 'gd-kettle', name: 'Under the Kettle', where: 'The Kettle, Scarth Highlands', level: 30,
    blurb: 'Kelderby folds its ewes in the crack in the Kettle\'s north wall every winter. This winter something came up out of the back of the crack and took nine, and the shepherds have seen a light down there that they don\'t like.',
    door: [807.5, 51, 2040.5], out: [807.5, 51, 2043.5, 0],
    bosses: [
      {
        title: 'First of the pack',
        pull: ['', 'A grey wolf the size of a pony stands up on the ledge. The pack looks at it before it looks at you.'],
        adds: [{ at: 0.5, types: ['frostwolf', 'frostwolf'], line: ['', 'Brack howls, and two more come down off the ledges.'] }],
        hazard: { every: 9, count: 1, r: 3, windup: 1.6, damage: 60, color: '#dde6ee', line: 'Brack\'s howl shakes ice loose from the roof.' },
        fall: ['', 'Brack goes down. The rest of the pack is gone before it lands.'],
        moves: [
          { kind: 'charge', every: 10, windup: 1.0, damage: 62, r: 14, w: 2.6, color: '#dde6ee', line: 'Brack crouches to spring at {name}.' },
          { kind: 'cone', every: 13, windup: 1.1, damage: 58, r: 4.5, w: 80, color: '#c8ccd2', line: 'Brack snaps left and right.' },
        ],
        phase: ['', 'Brack throws its head back and howls, and the whole cave answers.'],
        drops: ['fell_knife', 'cape_snowflake', ...KETTLE_GEAR], chance: 0.6,
      },
      {
        title: 'Eater of the seep',
        pull: ['', 'Something grinds in the seep, stone on glass. A graniteback the size of a cart turns round, chewing.'],
        adds: [{ at: 0.5, types: ['graniteback', 'graniteback'], line: ['', 'Two younger granitebacks back out of the walls.'] }],
        hazard: { every: 8, count: 2, r: 3.2, windup: 1.8, damage: 64, color: '#a8b0b8', line: 'Millstone rams the wall, and rock comes down.' },
        fall: ['', 'Millstone stops chewing.'],
        moves: [
          { kind: 'cone', every: 9, windup: 1.2, damage: 60, r: 5.5, w: 120, color: '#a8b0b8', line: 'Millstone swings its tail round.' },
          { kind: 'nova', every: 14, windup: 1.8, damage: 70, r: 6, color: '#c8ccd0', line: 'Millstone curls up, grinding. Get clear.' },
        ],
        phase: ['', 'Millstone stops chewing and starts to roll.'],
        drops: KETTLE_GEAR, chance: 0.6,
      },
      {
        title: 'Light of the fallen star',
        pull: ['', 'The light at the bottom of the Kettle moves, and comes toward you. It\'s a jelly, grown in the crystal, and you can see through it.'],
        adds: [
          { at: 0.75, types: ['shardjelly', 'shardjelly'], line: ['', 'Pieces of the Glim break off and go on without it.'] },
          { at: 0.5, types: ['shardjelly', 'shardjelly'], line: ['', 'More pieces break off.'] },
          { at: 0.25, types: ['shardjelly', 'shardjelly'], line: ['', 'The Glim is coming apart, and every piece is still alive.'] },
        ],
        hazard: { every: 9, count: 2, r: 3.5, windup: 1.8, damage: 60, color: '#9fe8ff', line: 'Shards of crystal come down from the roof where the Glim touches it.' },
        fall: ['', 'The Glim goes dark, and the cave goes dark with it, until your eyes find the lanterns again.'],
        moves: [
          { kind: 'stack', every: 16, windup: 3.2, damage: 120, r: 3.2, color: '#c8f4ff', line: 'The Glim\'s light gathers on {name}. Stand with them.' },
          { kind: 'nova', every: 18, windup: 2.2, damage: 80, r: 7, color: '#9fe8ff', line: 'The Glim brightens until it hurts to look at. Get away from it.' },
        ],
        phase: ['', 'The Glim goes white. Every crystal in the cave lights with it.'],
        drops: KETTLE_GEAR, chance: 1,
      },
    ],
    notes: [
      { x: 732, z: 1990, r: 7, who: 'osgood', said: 'Wolves have been laying up in here. Mind the bones.', seen: 'Wool and bones on the floor: the wolves have been laying up in here.' },
      { x: 744, z: 1972, r: 9, who: 'osgood', said: 'There. On the ledge. That\'s the big one.', seen: 'A ledge runs round the back of the cave, and something big is lying on it.' },
      { x: 770, z: 1963, r: 9, who: 'osgood', said: 'That\'s not ice. That\'s glass, grown. I\'ve cut stone thirty years and never seen that.', seen: 'The ice here has grown into glass: clear columns standing up out of the floor.' },
      { x: 784, z: 2006, r: 8, who: 'osgood', said: 'Light down there. Nobody look straight at it.', seen: 'Light comes up the drift from below, white and steady.' },
    ],
    chest: { xp: 4800, marks: 140, items: ['star_crystal', 'star_crystal', 'frost_pelt', 'iron_bar', 'iron_bar'] },
  },
  {
    id: 'gd-escapement', name: 'The Escapement', where: 'The Kiln, Isle of Kell', level: 40,
    blurb: 'The engine under the Kiln lets the mountain breathe out a tick at a time. Since spring it has been ticking too fast: the vents scald, the old automata are up and working, and they will not let anyone down to stop it.',
    door: [2738.5, 58, -673.5], out: [2738.5, 58, -670.5, 0],
    bosses: [
      {
        title: 'Lamplighter of the Escapement',
        pull: ['', 'An automaton in a wide hat turns from the lamp it is trimming. It holds up its hook, and every lamp in the gallery brightens at once.'],
        adds: [{ at: 0.5, types: ['dg_spring', 'dg_spring'], line: ['', 'Old Tallow strikes the floor with its hook. Two springs uncoil out of the walls.'] }],
        moves: [
          { kind: 'cone', every: 10, windup: 1.2, damage: 76, r: 5, w: 100, color: '#ffc060', line: 'Old Tallow swings its lamp-hook round, wide.' },
          { kind: 'charge', every: 15, windup: 1.2, damage: 84, r: 14, w: 2.6, color: '#ffb040', line: 'Old Tallow strides at {name}, hook raised.' },
        ],
        phase: ['', 'Old Tallow\'s lamps gutter and go out. In the dark you can hear it winding itself tighter.'],
        hazard: { every: 9, count: 2, r: 3, windup: 1.6, damage: 70, color: '#ffb040', line: 'Oil drips from the lamps and catches.' },
        fall: ['', 'Old Tallow sets its hook down on the floor, carefully, and stops. The lamps stay lit.'],
        drops: ESC_GEAR, chance: 0.6,
      },
      {
        title: 'Keeper of the speed',
        pull: ['', 'The thing in the middle of the chamber is a regulator the size of a cart: two brass arms with a weight on each, spinning. The weights are crystal. They should hang lower than that.'],
        adds: [
          { at: 0.66, types: ['dg_boiler', 'dg_boiler'], line: ['', 'Valves open round the walls, and the steam that comes out gets up and walks.'] },
          { at: 0.33, types: ['dg_boiler', 'dg_boiler'], line: ['', 'More valves blow.'] },
        ],
        moves: [
          { kind: 'nova', every: 14, windup: 2.0, damage: 90, r: 7, color: '#e8c878', line: 'The Governor spins up, and its weights swing out wide. Get clear of it.' },
          { kind: 'stack', every: 17, windup: 3.0, damage: 150, r: 3.2, color: '#ffe8a0', line: 'The Governor locks onto {name}. Stand with them and share it.' },
        ],
        phase: ['', 'One of the crystal weights cracks. The Governor runs faster on one arm than the other, and the whole chamber shakes with it.'],
        hazard: { every: 10, count: 2, r: 3.2, windup: 1.8, damage: 70, color: '#ffffff', line: 'Steam bursts up through the floor plates.' },
        fall: ['', 'The Governor\'s arms drop. It turns, slower, slower, and stops, its crystal weights hanging no lower than they did.'],
        drops: ESC_GEAR, chance: 0.6,
      },
      {
        title: 'The heart of the Escapement',
        pull: ['', 'The great wheel on the far wall turns a tooth, and the floor jumps. Under it, something coiled the size of a barn lets go a turn, and comes for you.'],
        adds: [
          { at: 0.75, types: ['dg_spring', 'dg_spring', 'dg_spring'], line: ['', 'Loose springs come off the Mainspring and bounce across the floor.'] },
          { at: 0.5, types: ['dg_warder', 'dg_warder'], line: ['', 'Two wardens come down the stair from the Governor\'s chamber, hammers up.'] },
          { at: 0.25, types: ['dg_spring', 'dg_spring', 'dg_spring', 'dg_spring'], line: ['', 'The Mainspring sheds coil after coil.'] },
        ],
        moves: [
          { kind: 'charge', every: 11, windup: 1.3, damage: 100, r: 18, w: 3.2, color: '#d07a44', line: 'The Mainspring winds back to throw itself at {name}.' },
          { kind: 'stack', every: 18, windup: 3.0, damage: 170, r: 3.2, color: '#8ad8c0', line: 'The great wheel ticks, and the floor round {name} lifts. Stand with them.' },
          { kind: 'nova', every: 21, windup: 2.2, damage: 100, r: 8, color: '#e8c878', line: 'The Mainspring tightens on itself, every coil grinding. Get away from it.' },
        ],
        phase: ['', 'The great wheel stops. For a breath the Escapement is silent. Then the Mainspring lets go all at once.'],
        fall: ['', 'The Mainspring runs down, coil by coil, until it lies still. Somewhere above, the great wheel ticks once, then again, a long breath apart. Slow.'],
        drops: ESC_GEAR, chance: 1,
      },
    ],
    notes: [
      { x: 2704, z: -690, r: 8, who: 'osgood', said: 'Listen to that. Every wheel in here\'s turning. Something wants to run.', seen: 'Every wheel along the gallery is turning, too fast, and the floor hums with it.' },
      { x: 2745, z: -690, r: 9, who: 'edith', said: 'Somebody\'s kept these lamps trimmed. Recently.', seen: 'The lamps round the gallery are trimmed and lit. Somebody keeps them.' },
      { x: 2745, z: -661, r: 9, who: 'osgood', said: 'That\'s a boiler, that is. Or it was. Mind the pit.', seen: 'The Deep: a pit of live rock under the plates, and the heat coming off it like an oven door.' },
      { x: 2781, z: -702, r: 10, who: 'tom', said: 'That wheel\'s the size of a mill. And it\'s ticking like a pocket watch.', seen: 'The great wheel fills the far wall. It ticks, fast and hard, and the floor jumps with every tick.' },
    ],
    chest: { xp: 9000, marks: 260, items: ['brass_cog', 'brass_cog', 'brass_cog', 'iron_bar', 'iron_bar', 'star_crystal'] },
  },
  {
    land: 'morrow', id: 'gd-kingsbarrow', name: 'Kingsbarrow', where: 'The king\'s barrow, the Held Country, Morrow', level: 95,
    blurb: 'Under the deepest black in Morrow the old king of the Held lies on his bier. Aubrey Pryce has taken his diggers down to lift it, and every dead thing in the Held is waiting to see if he does.',
    door: [MORROW_OX + 860.5, 40, -1845.5], out: [MORROW_OX + 860.5, 40, -1841.5, 0],
    bosses: [
      {
        title: 'Pryce\'s foreman',
        pull: ['Garrow Venn', 'We were paid to dig. Nobody said a word about stopping.'],
        adds: [{ at: 0.5, types: ['dg_digger', 'dg_digger'], line: ['Garrow Venn', 'Lads! Leave the slabs and get over here!'] }],
        moves: [
          { kind: 'cone', every: 10, windup: 1.2, damage: 150, r: 5, w: 100, color: '#ffb060', line: 'Garrow Venn swings his maul round, wide.' },
          { kind: 'charge', every: 15, windup: 1.2, damage: 165, r: 14, w: 2.6, color: '#ff8a40', line: 'Garrow Venn puts his head down and goes for {name}.' },
        ],
        hazard: { every: 9, count: 2, r: 3, windup: 1.7, damage: 140, color: '#6a5a8a', line: 'A slab of black comes loose from the roof.' },
        phase: ['Garrow Venn', 'Double, he said. Double!'],
        fall: ['Garrow Venn', 'He\'s down with the king. He wouldn\'t stop. I\'d have stopped. Tell them I\'d have stopped.'],
        drops: KB_GEAR, chance: 0.6,
      },
      {
        title: 'The king\'s champion',
        pull: ['', 'Rows of the old dead kneel in the hall, facing north. One stands. It has kept this door three hundred years, and the black over it is gone.'],
        adds: [
          { at: 0.66, types: ['dg_barrowdead', 'dg_barrowdead'], line: ['', 'Two of the kneeling dead get up.'] },
          { at: 0.33, types: ['dg_barrowdead', 'dg_barrowdead'], line: ['', 'Two more get up, slower than the first.'] },
        ],
        moves: [
          { kind: 'stack', every: 16, windup: 3.0, damage: 300, r: 3.2, color: '#9fe8ff', line: 'The Barrow-warden marks {name} with its sword. Stand with them and share it.' },
          { kind: 'nova', every: 20, windup: 2.0, damage: 180, r: 7, color: '#cfe8f0', line: 'The cold comes off the Barrow-warden in a ring. Get clear of it.' },
        ],
        hazard: { every: 10, count: 2, r: 3.2, windup: 1.8, damage: 140, color: '#9fe8ff', line: 'The cold comes up through the flags.' },
        phase: ['', 'The Barrow-warden lifts its sword in both hands, and every kneeling figure in the hall turns its head.'],
        fall: ['', 'The Barrow-warden goes down on one knee, among the others, and is still.'],
        drops: KB_GEAR, chance: 0.6,
      },
      {
        title: 'The king under the black',
        pull: ['', 'The last slab of black lies broken on the floor. Pryce stands back from it with his lamp. On the bier, the old king sits up.'],
        adds: [
          { at: 0.75, types: ['dg_barrowdead', 'dg_barrowdead'], line: ['', 'The dead from the Hall of the Kneeling come up the Black Stair.'] },
          { at: 0.5, types: ['dg_wight', 'dg_barrowdead'], line: ['', 'One of the king\'s guard comes in from the dark behind the columns.'] },
          { at: 0.25, types: ['dg_barrowdead', 'dg_barrowdead'], line: ['', 'More come. They don\'t stop coming.'] },
        ],
        moves: [
          { kind: 'cone', every: 11, windup: 1.3, damage: 180, r: 6, w: 110, color: '#9fe8ff', line: 'The Old King sweeps his sword round, wide and slow.' },
          { kind: 'charge', every: 14, windup: 1.3, damage: 200, r: 18, w: 3.2, color: '#cfe8f0', line: 'The Old King comes down off his step at {name}.' },
          { kind: 'stack', every: 18, windup: 3.0, damage: 330, r: 3.2, color: '#d8b050', line: 'The Old King points at {name}. Stand with them.' },
          { kind: 'nova', every: 22, windup: 2.2, damage: 200, r: 8, color: '#9fe8ff', line: 'The Old King lifts his hands, and the black in the walls groans. Get away from him.' },
        ],
        phase: ['', 'The king stands up straight, and every dead thing in the Held turns toward Kingsbarrow.'],
        fall: ['', 'The king sits back down on his bier, slowly, like an old man at the end of a long day, and lies back, and is still. For now.'],
        drops: KB_GEAR, chance: 1,
      },
    ],
    notes: [
      { x: MORROW_OX + 820, z: -1880, r: 9, who: 'tom', said: 'Niches all down the walls. Every one of them\'s empty.', seen: 'Niches line the gallery walls. Every one is empty, its black smashed on the floor.' },
      { x: MORROW_OX + 857, z: -1880, r: 10, who: 'osgood', said: 'Pick-marks, fresh. And lamp oil. They\'re not long gone.', seen: 'Fresh pick-marks on every wall, and the smell of lamp oil.' },
      { x: MORROW_OX + 857, z: -1851, r: 10, who: 'edith', said: 'They\'re all kneeling. All of them. Facing the same way.', seen: 'The old dead kneel in rows on low plinths, all facing north.' },
      { x: MORROW_OX + 893, z: -1886, r: 11, said: 'That\'s a bier. And that\'s a king on it. And that\'s your Mr Pryce.', seen: 'At the far end of the hall, a bier on a stone step, and a long man in a grey coat beside it with a lamp.' },
    ],
    chest: { xp: 26000, marks: 600, items: ['grave_iron', 'grave_iron', 'grave_iron', 'black_shard', 'black_shard', 'troll_hide'] },
  },
  {
    id: 'gd-temple', name: 'The Sunken Temple', where: 'under the hill east of the pit, south of Verandah', level: 28,
    blurb: 'The old kingdom built its temple of the bell under the hill, and the sea came in through the caves below it the year the kingdom fell. The bell still rings on stormy nights. The town says it is the wind. The pit-diggers who broke into the west hall last spring say otherwise, and none of them will go back down.',
    door: [-3405.5, 2, 2452.5], out: [-3408.5, 2, 2452.5, -Math.PI / 2],
    bosses: [
      {
        title: 'The bell-ringer',
        pull: ['Jago Polglase', 'Third bell of the evening office. You are late. Everybody is late now.'],
        adds: [{ at: 0.5, types: ['tp_bellkeeper', 'tp_bellkeeper'], line: ['Jago Polglase', 'Keepers! To the ropes!'] }],
        hazard: { every: 9, count: 3, r: 3, windup: 1.7, damage: 48, color: '#9fd8c8', line: 'The floor shudders with the bell, and the old stone cracks where it lands.' },
        fall: ['Jago Polglase', 'Somebody has to ring the last one. Somebody always did.'],
        moves: [
          { kind: 'nova', every: 14, windup: 2.0, damage: 54, r: 6, color: '#9fd8c8', line: 'Jago Polglase lifts the clapper over his head. Get clear of him.' },
          { kind: 'charge', every: 16, windup: 1.3, damage: 46, r: 12, w: 2.4, color: '#ff7a40', line: 'Jago Polglase drops his head and comes at {name}.' },
        ],
        phase: ['Jago Polglase', 'Again. Again. The office is not finished.'],
        drops: ['polglase_hammer', ...TEMPLE_GEAR], chance: 0.6,
      },
      {
        title: 'The warden of the cells',
        pull: ['Sister Tamsin Carlyon', 'The prior is at prayer and may not be disturbed. Kneel, or be made to.'],
        adds: [
          { at: 0.66, types: ['tp_acolyte', 'tp_acolyte'], line: ['Sister Tamsin Carlyon', 'Brothers, you are wanted.'] },
          { at: 0.33, types: ['tp_sexton'], line: ['Sister Tamsin Carlyon', 'Fetch the sexton. Tell him to bring his spade.'] },
        ],
        hazard: { every: 8, count: 3, r: 3.2, windup: 1.8, damage: 50, color: '#5ac8a8', line: 'Black water wells up through the flagstones round Sister Carlyon.' },
        fall: ['Sister Tamsin Carlyon', 'I kept the keys for him. Every one. Tell him I kept them.'],
        moves: [
          { kind: 'stack', every: 18, windup: 3.0, damage: 92, r: 3, color: '#9fd8c8', line: 'Sister Carlyon calls the tide on {name}. Stand together and share it.' },
          { kind: 'cone', every: 11, windup: 1.3, damage: 46, r: 5, w: 100, color: '#5ac8a8', line: 'Sister Carlyon sweeps her hand, and the water follows it.' },
        ],
        phase: ['Sister Tamsin Carlyon', 'The sea came in once. I can let it in again.'],
        drops: ['carlyon_veil', ...TEMPLE_GEAR], chance: 0.6,
      },
      {
        title: 'The prior of the drowned temple',
        pull: ['Prior Maddern', 'You have come up from the town. Tell me, does the bell still ring for the king?'],
        adds: [
          { at: 0.66, types: ['tp_acolyte', 'tp_bellkeeper'], line: ['Prior Maddern', 'Rise. All of you. Rise.'] },
          { at: 0.33, types: ['tp_sexton', 'tp_acolyte', 'tp_acolyte'], line: ['Prior Maddern', 'The whole house. Now.'] },
        ],
        hazard: { every: 10, count: 3, r: 3.4, windup: 1.8, damage: 54, color: '#9fd8c8', line: 'The roof weeps. Seawater comes down in sheets across the hall.' },
        fall: ['Prior Maddern', 'We rang for the king the night the sea came. He did not come. Nobody came. Ring it for us, will you, once.'],
        moves: [
          { kind: 'charge', every: 13, windup: 1.4, damage: 58, r: 14, w: 2.8, color: '#c8c8d0', line: 'Prior Maddern draws himself up and walks at {name}.' },
          { kind: 'nova', every: 15, windup: 2.0, damage: 60, r: 7, color: '#9fd8c8', line: 'Prior Maddern raises both hands. The water rises with them.' },
          { kind: 'stack', every: 20, windup: 3.0, damage: 104, r: 3, color: '#e8fff0', line: 'Prior Maddern names {name} for the bell. Stand together.' },
        ],
        phase: ['Prior Maddern', 'The office is not over. It is never over.'],
        drops: TEMPLE_GEAR, chance: 1,
      },
    ],
    notes: [
      { x: -3395.5, z: 2452.5, r: 8, who: 'osgood', said: 'Pick-marks on this side of the wall. The pit-diggers came through here and turned straight round.', seen: 'The west hall, low and wet. The pit-diggers’ pick-marks on the wall you came through, and a dropped lamp.' },
      { x: -3393.5, z: 2478.5, r: 7, who: 'tom', said: 'Bell ropes. Dozens of them. Cut, all of them, at the same height.', seen: 'The ringing chamber. Ropes hang from the dark overhead, every one cut at a man’s height.' },
      { x: -3383.5, z: 2456.5, r: 10, who: 'edith', said: 'It’s a nave. They built a church down here. Under the hill. Why would you build a church where nobody could see it?', seen: 'The great hall rises into the dark, pillared like a nave, its floor a hand deep in still water.' },
      { x: -3369.5, z: 2479.5, r: 8, said: 'That’s the sanctum. And that’s the prior, still at his office.', seen: 'The sanctum at the south end. A tall figure in a dark habit stands before the altar with his back to the door.' },
    ],
    chest: { xp: 3400, marks: 150, items: ['silver_bar', 'silver_bar', 'furn_candles', 'pine_tar'] },
  },
];

export const DUNGEON_BY_ID: Record<string, DungeonDef> = Object.fromEntries(DUNGEONS.map((d) => [d.id, d]));

/**
 * Veteran, as ESO has it: the same halls, harder. Open on a dungeon once you've cleared it. Its
 * creatures have more health and hit harder, its bosses' big moves come sooner and land heavier,
 * and it pays better: more from the chest, a better chance at each boss's piece, and the Laurel
 * cloak the first time. The realm's queue keeps veteran apart: its id carries VET on the end.
 */
export const VETERAN = { hp: 1.7, damage: 1.35, moveEvery: 0.8, moveDamage: 1.3, chestXp: 1.4, chestMarks: 1.6, dropChance: 0.25 };
export const VET = '-vet';
/** Corrupted, taken in by a group (its leader's key opens it). */
export const COR = '-cor';
/** A queue or run id's dungeon, and whether it's veteran (or corrupted, which is veteran and more). */
export const splitRunId = (id: string): { id: string; vet: boolean; cor: boolean } => (id.endsWith(VET) ? { id: id.slice(0, -VET.length), vet: true, cor: false } : id.endsWith(COR) ? { id: id.slice(0, -COR.length), vet: true, cor: true } : { id, vet: false, cor: false });

// ---------------------------------------------------------------- Henchmen
/** What a henchman says: going in, hurt, after a kill, going down, getting up, and (a healer) mending. */
export interface Barks { pull: string[]; low: string[]; kill: string[]; down: string; up: string; mend?: string[] }

export interface Henchman {
  id: string;
  name: string;
  title: string;
  role: Role;
  look: Partial<Appearance>;
  /** A tool by its kind, or a weapon by its model id (Dave Kitto's gaff). */
  held: HeldItem | string;
  barks: Barks;
  /** What their gear adds, as yours does (a companion's, game/Companions.ts): to each blow, off each hit taken, to their health. */
  gear?: { hit: number; defense: number; vigor: number };
  /** A companion's bond with you (data/companionBonds.ts), as shares: harder blows, more health, more mending, less taken. */
  bond?: { hit: number; hp: number; mend: number; guard: number };
}

/**
 * Four hands for hire who'll go down anywhere for a day's rate, Hesk's regulars when the company
 * needs a gallery cleared. Whoever's free comes: a tank, a healer, and the damage dealers the group
 * is short of (Bet first; she knows the Pit).
 */
export const HENCHMEN: Henchman[] = [
  {
    id: 'osgood', name: 'Osgood Mason', title: 'Quarryman', role: 'tank',
    look: { skin: '#c89070', hair: '#3a2418', hairStyle: 0, beard: true, eyes: '#3a2a1a', tunic: '#5a5a60', trim: '#2e2e34', trousers: '#3e3e44', boots: '#24221e', shoulderPads: '#8a8a90', top: 4, gloves: '#6a6a70', build: 1.22, height: 1.06, age: 0.45 },
    held: 'hammer',
    barks: {
      pull: ['On me.', 'I\'ve got them.', 'Stay behind me.', 'Here. Look at me, not them.'],
      low: ['Bit of help here.', 'Edith.'],
      kill: ['Next.', 'That\'s that.'],
      down: 'Down. Sorry.',
      up: 'Right. Where was I.',
    },
  },
  {
    id: 'edith', name: 'Edith Leach', title: 'Bonesetter', role: 'healer',
    look: { frame: 'f', skin: '#f0cfb0', hair: '#9a948c', hairStyle: 2, eyes: '#4a5a6a', tunic: '#5a4a6a', trim: '#d8c8a0', trousers: '#3a3040', boots: '#2a2018', top: 5, shirt: '#d8c8a0', apron: true, age: 0.7, build: 0.95 },
    held: 'none',
    barks: {
      pull: ['Nobody stand in anything.', 'Keep where I can see you.', 'If you\'re bleeding, come to me. Don\'t make me come to you.'],
      low: ['I can\'t mend what I can\'t reach.', 'Somebody get that thing off me.'],
      kill: ['Good.'],
      down: 'Oh, for goodness\' sake. Get me up.',
      up: 'I\'m up. Don\'t fuss.',
      mend: ['Hold still.', 'That\'ll scar.', 'You\'re fine. Mostly.', 'Stop moving.'],
    },
  },
  {
    id: 'bet', name: 'Bet Pascoe', title: 'Pick-hand', role: 'damage',
    look: { frame: 'f', skin: '#d8a882', hair: '#1e1612', hairStyle: 1, eyes: '#3a2a1a', tunic: '#3a3a36', trim: '#7a6a4a', trousers: '#2e2a26', boots: '#1e1a16', hat: 'kerchief', hatColor: '#7a2a22', build: 1.05, age: 0.35 },
    held: 'pickaxe',
    barks: {
      pull: ['Mind your heads.', 'Rustbacks. Hit them under the shell.', 'Here we go.'],
      low: ['I\'ve had worse from a pit fall.', 'That one had teeth.'],
      kill: ['That\'s one for the tally.', 'Down it goes.'],
      down: 'Get this off me.',
      up: 'Still here.',
    },
  },
  {
    id: 'tom', name: 'Tom Fowler', title: 'Bird-catcher', role: 'damage',
    look: { skin: '#e2b894', hair: '#7a3a1e', hairStyle: 3, eyes: '#4a7a4a', tunic: '#4a5a3a', trim: '#8a7a4a', trousers: '#3a3a2a', boots: '#2a2418', hat: 'cap', hatColor: '#5a4a2a', age: 0.2, build: 0.9 },
    held: 'hatchet',
    barks: {
      pull: ['That one\'s mine!', 'Left, it\'s going left!', 'I\'ll take the little ones.'],
      low: ['It bit me!', 'Ow. That\'s my good arm.'],
      kill: ['Got it!', 'Did you see that?', 'Easy.'],
      down: 'Ow. Ow.',
      up: 'Not dead! Not dead.',
    },
  },
  // Four are enough for a dungeon. These come as well when it's a raid (all of them out of Serra, and most out of Ambry)
  {
    id: 'renata', name: 'Renata Colli', title: 'Bell-founder', role: 'tank',
    look: { frame: 'f', skin: '#b87a54', hair: '#2a1a14', hairStyle: 4, lashes: true, eyes: '#3a2a1a', tunic: '#6a3a24', trim: '#c8963a', trousers: '#3a2e28', boots: '#221a16', shoulderPads: '#b8863a', top: 4, gloves: '#5a3a24', build: 1.18, height: 1.03, age: 0.4 },
    held: 'hammer',
    barks: {
      pull: ['Hey! Big and ugly! Over here.', 'I’ll take the ones Osgood hasn’t.', 'You’ll want to hit the loud one. That’s me.'],
      low: ['I’ve been burned worse pouring a tenor.', 'That one rang.'],
      kill: ['Cracked.', 'Bad casting, that.'],
      down: 'Give me a minute. Give me two.',
      up: 'Still in tune.',
    },
  },
  {
    id: 'tarry', name: 'Tarry Osk', title: 'Ship’s surgeon', role: 'healer',
    look: { skin: '#e8bc98', hair: '#8a5a30', hairStyle: 1, facial: 2, eyes: '#4a6a7a', tunic: '#2e4256', trim: '#c8c0a8', trousers: '#2a2e38', boots: '#1e1a18', top: 5, shirt: '#e8e0cc', apron: true, build: 1, age: 0.5 },
    held: 'none',
    barks: {
      pull: ['Anybody already bleeding? No? Good start.', 'If it comes off, bring it to me.', 'I’ve worked in worse. It was moving, too.'],
      low: ['Surgeon’s hurt. This is what you’d call a bad sign.', 'I’d rather not do my own.'],
      kill: ['One fewer patient.'],
      down: 'Pressure on it. No, both hands.',
      up: 'I’ve seen how I do that from the other side now. Interesting.',
      mend: ['This’ll sting.', 'Don’t look at it.', 'That’s most of it back in.', 'You had two of those, didn’t you?'],
    },
  },
  {
    id: 'sarto', name: 'Vito Sarto', title: 'Cooper', role: 'damage',
    look: { skin: '#c89070', hair: '#4a4240', hairStyle: 0, facial: 4, eyes: '#4a3a2a', tunic: '#5a4630', trim: '#8a8a90', trousers: '#3a342c', boots: '#241e18', apron: true, build: 1.14, height: 0.96, age: 0.55 },
    held: 'hatchet',
    barks: {
      pull: ['Forty years of barrels. Come on, then.', 'I’ll go round the back of it.', 'My daughter thinks I’m at the baths.'],
      low: ['I’m sixty-one!', 'That’s my knee. That was my good knee.'],
      kill: ['Staves.', 'Firewood.'],
      down: 'Don’t tell Ines.',
      up: 'I was resting.',
    },
  },
  {
    id: 'quill', name: 'Dorrit Quill', title: 'Harpooner', role: 'damage',
    look: { frame: 'f', skin: '#d8b090', hair: '#b8a078', hairStyle: 5, lashes: true, eyes: '#5a7a8a', tunic: '#3a4a50', trim: '#7a8a8a', trousers: '#2e3438', boots: '#201c1a', hat: 'kerchief', hatColor: '#2e4a5a', build: 1.02, height: 1.05, age: 0.3 },
    held: 'spear',
    barks: {
      pull: ['Let it come up. Let it come up. Now.', 'I’ve had a bigger one than that on a line.', 'Mind behind me when I draw back.'],
      low: ['It’s got hold of me!', 'I’ll live. Hit it.'],
      kill: ['Fast.', 'There she goes.'],
      down: 'Man over the side.',
      up: 'Up. Who’s got my spear?',
    },
  },
  {
    id: 'ansel', name: 'Ansel Mayle', title: 'Roofer', role: 'damage',
    look: { skin: '#8a5a3c', hair: '#1a1410', hairStyle: 2, eyes: '#2a1a10', tunic: '#7a3a2a', trim: '#c8a878', trousers: '#3a302a', boots: '#241c18', hat: 'cap', hatColor: '#5a2a20', build: 0.94, height: 1.02, age: 0.25 },
    held: 'hammer',
    barks: {
      pull: ['I don’t like being under things. For the record.', 'Is that ceiling holding? Fine. Fine!', 'Going left.'],
      low: ['Fell off a chapel once. This is close.', 'Edith? Tarry? Either of you?'],
      kill: ['Next slate.', 'Done. Can we go up now?'],
      down: 'I said. I said about the ceiling.',
      up: 'I’m all right. Nobody look at the ceiling.',
    },
  },
  {
    id: 'janet', name: 'Janet Marsh', title: 'Eel-catcher', role: 'damage',
    look: { frame: 'f', skin: '#eac4a4', hair: '#6a3a22', hairStyle: 2, lashes: true, eyes: '#5a6a3a', tunic: '#4a5a44', trim: '#8a8060', trousers: '#34382e', boots: '#221e18', hat: 'straw', hatColor: '#b8a060', build: 1.08, height: 0.95, age: 0.6 },
    held: 'spear',
    barks: {
      pull: ['You go for the soft bit. There’s always a soft bit.', 'I came for the money. I’ll be honest with you.', 'In and out, like an eel.'],
      low: ['That’s torn my good coat.', 'I’m not being paid enough. I’ve worked it out.'],
      kill: ['In the basket.', 'That’s one.'],
      down: 'Well, that’s embarrassing.',
      up: 'Don’t stop on my account.',
    },
  },
];

/** The henchmen who fill the places a group is short of. */
export function henchmenFor(missing: Role[], had: string[] = []): Henchman[] {
  const out: Henchman[] = [];
  for (const r of missing) {
    const h = HENCHMEN.find((x) => x.role === r && !out.includes(x) && !had.includes(x.id));
    if (h) out.push(h);
  }
  return out;
}

/** The places a group is short of, given the roles it has. */
export function missingRoles(have: Role[], party: Role[] = PARTY): Role[] {
  const left = [...have];
  const out: Role[] = [];
  for (const r of party) {
    const i = left.indexOf(r);
    if (i >= 0) left.splice(i, 1); else out.push(r);
  }
  // A group with more of one role than it needs is still four: drop henchmen for the extra players
  return out.slice(0, Math.max(0, party.length - have.length));
}
