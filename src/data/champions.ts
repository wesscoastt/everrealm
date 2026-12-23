import type { BossPhase, EnemyDef } from './gameplay';
import { SERRA_CHAMPIONS } from './serraDelves';

// Each delve's champion (docs/DELVES.md): a name of its own and one move that is its own, made of what
// creatures can already do (Enemy.ts): a way of attacking, a role (a guard's shield from in front), and
// phases that come as its health falls (calling its kind, mending itself, a storm round it). Grey Meg
// keeps the phases she already has.

export interface Champion { name?: string; attack?: EnemyDef['attack']; role?: EnemyDef['role']; phases?: BossPhase[]; move: string }

export const DELVE_CHAMPIONS: Record<string, Champion> = {
  ...SERRA_CHAMPIONS,
  'delve-hollow': {
    name: 'Honeyjaw', attack: 'charge',
    phases: [{ at: 0.6, say: 'Honeyjaw rears up against the roots, and the lamp-moths that live in the comb come pouring out round her.', summon: 'lampmoth', n: 2 }, { at: 0.25, storm: true, say: 'Honeyjaw shakes the whole hollow. Comb and earth and moths come down everywhere.' }],
    move: 'Charges the length of the hollow; calls the lamp-moths out of the comb, then shakes the roof down round her.',
  },
  'delve-liftgallery': {
    name: 'Old Chalky', role: 'guard',
    phases: [{ at: 0.5, say: 'Old Chalky scrapes the white face, and lift-moths come off it in a cloud.', summon: 'liftmoth', n: 2 }],
    move: 'Its plates take most of a blow from in front, so go round it; at half health it brings the lift-moths off the white.',
  },
  'delve-pumphouse': {
    name: 'Old Sump',
    phases: [{ at: 0.6, say: 'Old Sump thrashes in the sump, and the glims that live in its green water rise round it.', summon: 'glim', n: 2 }, { at: 0.3, storm: true, say: 'The sump boils. The white pipes overhead split and the marsh comes in.' }],
    move: 'A marsh lizard grown huge in the drowned sump: calls the glims up out of the water, then bursts the old pipes and floods the hall.',
  },
  'delve-tallycut': {
    name: 'The Tallyman',
    phases: [{ at: 0.6, say: 'The Tallyman calls the shift by name, and the risen come shuffling up out of the dark to be counted.', summon: 'risen', n: 2 }, { at: 0.3, storm: true, say: 'The Tallyman strikes the prop with his slate, and the roof of the black comes down in a long slide.' }],
    move: 'The dead foreman of the cut, still counting his shift: calls the risen up out of the workings by name, then strikes out the props and brings the roof down.',
  },
  'delve-grotto': {
    name: 'Bully Kerr, the Wrecking Master',
    phases: [{ at: 0.6, say: 'Bully Kerr bellows for his crew, and the wreckers come down the ship\'s ladder into the grotto.', summon: 'keywrecker', n: 2 }, { at: 0.3, storm: true, say: 'Bully Kerr knocks the sea-gate wedge out, and the tide comes roaring into the grotto.' }],
    move: 'The master of the key wreckers, who lights the false lamps on the reef: calls his crew down the ladder, then knocks out the sea-gate wedge and lets the tide in.',
  },
  'delve-runners': {
    name: 'Pep Duran, the Factor',
    phases: [{ at: 0.6, say: 'Pep Duran whistles through his fingers, and the runners come down out of the stores at a run.', summon: 'blackrunner', n: 2 }, { at: 0.3, storm: true, say: 'Pep Duran kicks the lamp over into the spilled oil, and the hold goes up in a sheet of flame.' }],
    move: 'The black-runners\' factor, who keeps the book on every cask: whistles his runners down to him, then fires the lamp oil spilled across the hold.',
  },
  'delve-reavers': {
    name: 'Old Glare',
    phases: [{ at: 0.6, say: 'Old Glare hisses, and the reavers who keep it fed come running down the steps.', summon: 'saltreaver', n: 2 }, { at: 0.3, storm: true, say: 'Old Glare\'s stare catches the light through the cistern\'s grates, and the whole hall goes white.' }],
    move: 'A basilisk grown huge in the cistern\'s dark, kept and fed by the reavers: calls them down to it, then its stare fills the hall with glare.',
  },
  'delve-foldbarrow': {
    name: 'The Herd-Thane',
    phases: [{ at: 0.6, say: 'The Herd-Thane strikes his crook on the flags, and his herdsmen get up out of their niches.', summon: 'risen', n: 2 }, { at: 0.3, storm: true, say: 'The cold comes off the Herd-Thane like a winter on the fell.' }],
    move: 'Calls his herdsmen up out of their niches, then the cold of the fell comes off him in a storm.',
  },
  'delve-badger': {
    name: 'Old Tusk', attack: 'charge',
    phases: [{ at: 0.5, say: 'Old Tusk squeals, and the last of his litter comes running out of the crawls.', summon: 'boar', n: 2 }],
    move: 'Charges down the length of the cave; at half health calls the last of his litter.',
  },
  'delve-culvert': {
    name: 'The Culvert Dog',
    phases: [
      { at: 0.6, say: 'The Culvert Dog howls down the drain, and something answers from the water.', summon: 'jelly', n: 2 },
      { at: 0.3, storm: true, say: 'The Culvert Dog shakes itself, and filthy water goes all over the vault.' },
    ],
    move: 'Calls jellies up out of the drain, then shakes a storm of filthy water over everything near it.',
  },
  'delve-smugglers': {
    name: 'Old Nipper', role: 'guard',
    phases: [{ at: 0.4, say: 'Old Nipper backs into the pool and comes out with brine-jellies clinging to its shell.', summon: 'brinejelly', n: 2 }],
    move: 'Its shell takes most of a blow from in front, so go round it; low, it brings brine-jellies up out of the pool.',
  },
  'delve-tinner': {
    name: 'Grit', attack: 'charge',
    phases: [{ at: 0.5, say: 'Grit kicks the dust of the adit floor up, and the redbacks come out of the props.', summon: 'redback', n: 2 }],
    move: 'Rushes down the adit in a long charge; at half health the redbacks come out of the props.',
  },
  'delve-seep': {
    name: 'Old Hoar',
    phases: [
      { at: 0.6, storm: true, say: 'Old Hoar breathes out, and the cold of the seep comes up all at once.' },
      { at: 0.3, mend: 0.1, say: 'Old Hoar lies down on the ice, and the frost closes over its cuts.' },
    ],
    move: 'Breathes the seep\'s cold out in a storm round it, and lies down on the ice to mend.',
  },
  'delve-glimmer': {
    move: 'Whistles icewolves in off the ice, and draws the cold in round her to mend.',
  },
  'delve-gullery': {
    attack: 'charge',
    phases: [
      { at: 0.66, say: 'Old Leatherwing shrieks, and the roof comes alive.', summon: 'cavebat', n: 3 },
      { at: 0.33, say: 'Old Leatherwing shrieks again. More of the colony drops off the roof.', summon: 'cavebat', n: 3 },
    ],
    move: 'Swoops in long dives, and shrieks the colony down off the roof twice.',
  },
  'delve-shiphowe': {
    name: 'Ulla Rask', attack: 'charge',
    phases: [
      { at: 0.6, say: 'Ulla Rask whistles through her fingers, and two of her runners come up out of the ship’s hold.', summon: 'strandheavy', n: 2 },
      { at: 0.3, mend: 0.12, say: 'Ulla Rask cracks a blue vial with her teeth and drinks it. She shivers from head to foot, and then she grins, and her cuts don’t seem to trouble her.' },
    ],
    move: 'Charges down the howe, whistles her runners up out of the hold, and drinks a vial of Shiver to come back on.',
  },
  'delve-hob': {
    name: 'The Hob\'s Hound',
    phases: [
      { at: 0.5, say: 'The Hob\'s Hound snaps at the floor, and the mould there swells up into jellies.', summon: 'sporejelly', n: 2 },
      { at: 0.25, storm: true, say: 'The Hob\'s Hound shakes, and a cloud of spores goes up off its coat.' },
    ],
    move: 'Raises sporejellies out of the mould, and shakes a cloud of spores off its coat.',
  },
};
