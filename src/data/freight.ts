import { FERRIES, FERRY_PLAN } from './ferries';
import { BERTHS } from './naval';

// CARGO RUNS (owner's list of 2026-10-23: "crews, cargo runs, ship upgrades, boarding"). Every yard has three loads a day
// wanting a ship, and every other harbour one. You need the hold for it, and the further it goes the better it pays. What
// makes one run different from another is what you've got under the hatch: each of these wants sailing its own way, and
// what's left of it (and of your patience) when you come alongside is what you're paid for. game/Freight.ts runs it.

/** How a load goes wrong: what game/Freight.ts watches for. */
export type FreightRule = 'plain' | 'clock' | 'fresh' | 'glass' | 'powder' | 'tuned' | 'bees' | 'gale' | 'heavy' | 'secret';
export interface Good {
  id: string; name: string; size: number; rate: number; rule: FreightRule;
  /** What the yard says about it, and the rule in a few plain words. */
  blurb: string; care: string;
  /** What they say as it's landed: whole, knocked about, and hardly any of it. */
  landed: [string, string, string];
}

export const GOODS: Good[] = [
  { id: 'mail', name: 'the mail', size: 2, rate: 1.5, rule: 'clock', blurb: 'Four sacks of mail. Somebody in there is waiting to hear if she said yes.', care: 'Be quick: it pays less when it’s late.',
    landed: ['On time. They’ll think something’s wrong.', 'It’s late, but it’s dry. I’ve had it the other way round.', 'Some of these are birthday cards. They were.'] },
  { id: 'pilchards', name: 'pilchards', size: 8, rate: 1.15, rule: 'fresh', blurb: 'Forty baskets, caught this morning. You’ll know when it isn’t this morning any more.', care: 'They go off: worth a little less every minute.',
    landed: ['Look at the eyes on that. That’s a fresh fish.', 'They’ll do for a pie.', 'Who’s got a cat? Who’s got a lot of cats?'] },
  { id: 'glass', name: 'window glass', size: 6, rate: 1.5, rule: 'glass', blurb: 'Panes for a chapel, packed in straw. The last lot came as sand.', care: 'Every knock the ship takes breaks some.',
    landed: ['Not a crack. I owe Wilf a drink.', 'We’ll make the windows smaller.', 'Well, they wanted light and air. That’s air.'] },
  { id: 'powder', name: 'blasting powder', size: 8, rate: 1.7, rule: 'powder', blurb: 'For the quarry. You’ll want to put your pipe out. You’ll want to put everybody’s pipe out.', care: 'If the ship catches fire with this aboard, it goes up.',
    landed: ['Thank you. You can breathe now. I’m going to.', 'There’s some missing. I’m not going to ask where it went off.', 'A barrel of it. Just the one. And no eyebrows, I see.'] },
  { id: 'harpsichord', name: 'a harpsichord', size: 5, rate: 1.6, rule: 'tuned', blurb: 'It’s for a Miss Tallow. She’s been told not to expect it, and expects it.', care: 'Every broadside you fire puts it out of tune.',
    landed: ['Play a note. Oh, that’s lovely. Play another.', 'The low end’s gone a bit drunk. She’ll cope.', 'It’s firewood that hums.'] },
  { id: 'bees', name: 'hives of bees', size: 4, rate: 1.55, rule: 'bees', blurb: 'Twelve hives, asleep. They don’t like being leaned. I don’t like them being leaned.', care: 'Full sail wakes them. Keep to half, or lose some.',
    landed: ['Still asleep, bless them.', 'They’re a bit short. So’s their temper.', 'That’s a box. Where are the bees? Don’t tell me. I can hear them.'] },
  { id: 'sheep', name: 'two dozen sheep', size: 12, rate: 1.25, rule: 'gale', blurb: 'Two dozen ewes and one that thinks it’s in charge. They get seasick, and then so will you.', care: 'Keep them out of storms and big seas.',
    landed: ['Look at them, off down the quay like they’ve paid.', 'They’re green. I didn’t know they went green.', 'I’ll need a bucket. I’ll need a few.'] },
  { id: 'marble', name: 'dressed marble', size: 16, rate: 1.35, rule: 'heavy', blurb: 'Eleven ton, for somebody’s grandfather. It’s a big grave. He was a big man, they say.', care: 'It’s heavy: she sails a fifth slower with it in her.',
    landed: ['Mind your toes. No, mind everybody’s toes.', 'There’s a corner off. We’ll stand him so it’s at the back.', 'That’s gravel. He can have gravel.'] },
  { id: 'brandy', name: 'barrels marked VINEGAR', size: 6, rate: 2.1, rule: 'secret', blurb: 'It’s vinegar. It says vinegar. If anyone in a blue coat asks, it’s a great deal of vinegar.', care: 'A revenue cutter may come looking. If she sinks you, it’s gone.',
    landed: ['Ah. The vinegar. Round the back, please.', 'Somebody’s been at the vinegar.', 'You’re not very good at vinegar, are you?'] },
  { id: 'timber', name: 'sawn oak', size: 12, rate: 1, rule: 'plain', blurb: 'Oak planks. They don’t spoil, they don’t break, and they won’t talk to you.', care: 'No trouble at all.',
    landed: ['Oak. Good. Put it with the oak.', 'It’s wet, but it’s oak.', 'I ordered more oak than this.'] },
  { id: 'barley', name: 'sacks of barley', size: 10, rate: 1.05, rule: 'plain', blurb: 'Barley for the brewers. If you’re late there’ll be a crowd, and it won’t be a nice one.', care: 'No trouble at all.',
    landed: ['There’ll be beer by Friday. You’re a saint.', 'A few sacks short. Small beers, then.', 'I’m not the one who’s telling the brewer.'] },
];
export const goodOf = (id: string): Good | undefined => GOODS.find((g) => g.id === id);

/** A harbour a ship can come in to: near enough counts from where its ferry (or the yard's berth) lies. */
export interface Port { id: string; name: string; x: number; z: number; yard: boolean; land: 'counties' | 'morrow' }
export const PORTS: Port[] = [
  ...BERTHS.map((b): Port => ({ id: b.id, name: b.id === 'careen' ? 'the Careen' : b.name, x: b.x, z: b.z, yard: true, land: b.land === 'morrow' ? 'morrow' : 'counties' })),
  // (not the harbours that want a pass to land at; and Serra's are another sea)
  ...FERRIES.filter((r) => r.land !== 'serra').flatMap((r) => r.stops.flatMap((s, i): Port[] => {
    const d = FERRY_PLAN[r.id]?.piers[i]?.dock;
    return d && !s.gate && !BERTHS.some((b) => b.id === s.post) ? [{ id: s.post, name: s.name, x: d[0], z: d[1], yard: false, land: r.land as Port['land'] }] : [];
  })),
];
export const portOf = (id: string): Port | undefined => PORTS.find((p) => p.id === id);
export const PORT_REACH = 48;

/** A load on offer, and one you've taken. */
export interface Offer { key: string; good: string; from: string; to: string; pay: number; /** Seconds allowed, for what's in a hurry. */ secs: number }
export interface Load extends Offer { /** How much of it is left, 0 to 1. */ c: number; /** Seconds it's been aboard. */ t: number; /** The revenue's been sent for it. */ sought?: boolean }

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// (the pay is set against an hour's fighting, scripts/economy.ts: a bit better than that at level 35, for a ship and some nerve)
/** What's wanting a ship at a harbour today: the same for everybody, three at a yard and one elsewhere. `far`: you've been over the water. */
export function offersAt(port: string, day: string, far: boolean): Offer[] {
  const p = portOf(port);
  if (!p) return [];
  const near = PORTS.filter((q) => q.id !== p.id && q.land === p.land), over = PORTS.filter((q) => q.yard && q.land !== p.land), out: Offer[] = [];
  for (let i = 0; i < (p.yard ? 3 : 1); i++) {
    const r = (k: string) => hash(`${day}:${port}:${i}:${k}`), long = i === 2 && far && over.length > 0, list = long || !near.length ? over : near;
    if (!list.length) continue;
    const to = list[Math.floor(r('to') * list.length)];
    // (small loads first, so there's always something a cutter can carry)
    const pool = GOODS.filter((g) => !out.some((o) => o.good === g.id) && (i === 0 ? g.size <= 6 : true) && !(long && g.rule === 'fresh')), g = pool[Math.floor(r('good') * pool.length)];
    const d = Math.hypot(to.x - p.x, to.z - p.z);
    out.push({ key: `${day}:${port}:${i}`, good: g.id, from: p.id, to: to.id, pay: Math.round((25 + d * 0.026 * (1 + g.size / 10)) * g.rate / 5) * 5, secs: Math.round(50 + d / 6.5) });
  }
  return out;
}
