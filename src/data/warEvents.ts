import type { EventDef } from './activities';
import type { EnemyType } from './gameplay';
import { GATE } from '../world/debatable';
import { HOLD, HOLDS, SIDE, SIDES, warKey, type Hold, type HoldKind, type Side } from './war';

// The fighting in the Debatable Land, as events like any other (data/activities.ts, game/Activities.ts), so that a group or a whole
// realm fights them together: every hold can be taken by each side ("ev-w", the hold, the side) and held by each ("ev-h", the hold,
// the side). Who's in the garrison depends on whose it is that day, so the waves are filled in as it begins (armWar).

/** What makes an event one of the war's. */
export interface WarPart { hold: string; side: Side; kind: 'take' | 'hold'; /** Who's on the other side of it, filled in when it begins. */ foe: Side }
/** Blows of the ram a gate takes. */
export const GATE_BLOWS = 6;

const PLACE: Record<HoldKind, string> = { keep: 'the keep', farm: 'the farm', mill: 'the mill', pit: 'the pit' };
const CRIES: Record<Side, { who: string; take: string[]; held: string[] }> = {
  c: { who: 'Serjeant Mabel Huckaby', take: ['Right, you lot. Same as practice, only they’ll hit back.', 'If anybody finds a kettle in there, it’s ours. We left it.'], held: ['Here they come. Hold that pole up and don’t be brave.', 'Stand close. Closer. I’m not sharing a tent with you, just stand closer.'] },
  a: { who: 'Corporal Ines Darrow', take: ['By the numbers. One is the gate. There isn’t a two till we’ve done one.', 'The Assembly voted to take this place. I voted against. In we go.'], held: ['They’re coming up in the open. That’s either stupid or it isn’t.', 'Nobody runs. If you have to go, walk.'] },
  l: { who: 'Banneret Tullio Senn', take: ['There’s a month’s pay in it, friends, and it’s in advance, so it’s too late now.', 'Lovely morning for it. Mind the ditch.'], held: ['Visitors! Somebody lay the table!', 'We took this place fairly, by surprise, at night. They can’t just have it back.'] },
};

const take = (h: Hold, s: Side): EventDef => {
  const keep = h.kind === 'keep';
  return {
    id: `ev-w${h.id}${s}`, name: keep ? `The Storming of ${h.name}` : `Taking ${h.name}`, region: 'debatable', x: h.x, z: h.z,
    goal: keep ? `Break the gate, beat the garrison, and stand under the flag at ${h.name}` : `Beat the garrison at ${h.name} and stand under the flag`,
    waves: [], leader: undefined, time: keep ? 840 : 420, cooldown: 600, xp: keep ? 5200 : 2300, marks: keep ? [90, 140] : [36, 60],
    loot: keep ? [{ item: 'silver_ore', chance: 1 }, { item: 'star_crystal', chance: 0.5 }] : [{ item: h.kind === 'farm' ? 'bread' : h.kind === 'mill' ? 'elder_logs' : 'iron_ore', chance: 1 }],
    capture: { secs: keep ? 24 : 14, label: `The flag at ${h.name}` }, ...(keep && GATE[h.id] ? { siege: GATE_BLOWS } : {}),
    call: { who: CRIES[s].who, text: CRIES[s].take[(h.x + h.z) & 1], secs: 6 }, war: { hold: h.id, side: s, kind: 'take', foe: s },
  };
};
const hold = (h: Hold, s: Side): EventDef => ({
  id: `ev-h${h.id}${s}`, name: `Holding ${h.name}`, region: 'debatable', x: h.x, z: h.z, goal: `Keep them off the flag at ${h.name}`,
  waves: [], time: 420, cooldown: 1500, xp: h.kind === 'keep' ? 3800 : 2300, marks: h.kind === 'keep' ? [60, 96] : [36, 60],
  loot: [{ item: 'bread', chance: 1 }, { item: 'iron_ore', chance: 0.6 }], ward: { label: 'The flag', hp: h.kind === 'keep' ? 90 : 65, look: 'colours' },
  call: { who: CRIES[s].who, text: CRIES[s].held[(h.x + h.z) & 1], secs: 14 }, war: { hold: h.id, side: s, kind: 'hold', foe: s },
});
export const WAR_EVENTS: EventDef[] = HOLDS.flatMap((h) => SIDES.flatMap((s) => [take(h, s), hold(h, s)]));

/** Fill in who's there to be fought, and what its ending writes down. */
export function armWar(def: EventDef, foe: Side, now: number): void {
  const w = def.war!, h = HOLD[w.hold], T = (k: 'foot' | 'bow' | 'serj' | 'capt') => `w${foe}${k}` as EnemyType;
  w.foe = foe;
  if (w.kind === 'take') {
    def.waves = h.kind === 'keep' ? [{ type: T('foot'), count: 4 }, { type: T('bow'), count: 3 }, { type: T('foot'), count: 4 }, { type: T('serj'), count: 3 }] : [{ type: T('foot'), count: 3 }, { type: T('bow'), count: 3 }];
    def.leader = h.kind === 'keep' ? T('capt') : T('serj');
    def.won = { set: warKey(h.id, w.side, now), say: `That’s ${PLACE[h.kind]}. Get our colours up, and somebody find out if there’s any dinner.` };
    def.lost = { say: 'Back! Get back! We’ll come again when they’ve had time to get comfortable.' };
  } else {
    def.waves = h.kind === 'keep' ? [{ type: T('foot'), count: 4 }, { type: T('foot'), count: 4 }, { type: T('serj'), count: 2 }] : [{ type: T('foot'), count: 3 }, { type: T('foot'), count: 3 }];
    def.leader = T('serj');
    def.won = { say: `They’re off, and it’s still ours. ${SIDE[foe].short === 'League' ? 'The League' : `The ${SIDE[foe].short}`} can walk home and think about it.` };
    def.lost = { set: warKey(h.id, foe, now), say: `They’ve got the flag. Out, everyone out. It’s ${SIDE[foe].name}’s till we want it back.` };
  }
}
