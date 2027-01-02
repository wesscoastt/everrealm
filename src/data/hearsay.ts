import type { Place } from './places';

// What people tell you about places you've never been (docs/LIVING_WORLD.md, milestone 5: the journal). Talk to somebody and now and then they'll mention
// somewhere near that isn't on your map yet, or something you'd only see in the right weather (data/skyScenes.ts). It goes in the journal under Hearsay with
// who said it, and on the map as a faint mark. Kept in the flag `hs`: "place id|who said it", and "sky:<scene>|who".

/** How far off somebody knows about, in metres, and how often they'll say so: a stranger, or somebody who knows your face. */
export const EARSHOT = 1100, TELLS = [0.4, 0.55, 0.7, 0.8] as const;
/** Never more than this many you haven't been to at once: a list you can't get through isn't worth having. */
export const HOLD = 12;

export interface Heard { id: string; who: string }
export const readHeard = (f: unknown): Heard[] => (Array.isArray(f) ? (f as string[]).map((s) => { const i = String(s).indexOf('|'); return { id: String(s).slice(0, i), who: String(s).slice(i + 1) }; }).filter((h) => h.id) : []);
export const writeHeard = (l: Heard[]): string[] => l.map((h) => `${h.id}|${h.who}`);

/** Places nobody'd mention: what's hidden, what's only a jetty or a post box, and a stone ring out of the many. */
export const talkedOf = (p: Place): boolean => p.kind === 'place' && p.r > 0 && !/hidden|secret/i.test(p.sub) && !/^(poi|pier-|post-|skypost|estate-|fk-|lot)/.test(p.id);

const KINDS: [RegExp, readonly string[]][] = [
  [/^ol-/, ['Keep off {name}. It’s {way}. They had my brother’s boots, and he was in them.', '{name}’s {way}, and there’s people there you wouldn’t want to meet. I’ve met them.', 'If you hear singing {way}, that’s {name}. Don’t join in.']],
  [/^delve-/, ['There’s a way down at {name}, {way}. My uncle went in. He came out with one shoe, and he won’t discuss it.', '{name}. It’s {way}. It goes down further than it should.', 'Somebody’s been digging at {name}, {way}. Or something’s been digging back.']],
  [/^jp-/, ['You look like a climber. {name}, {way}. They say there’s something at the top. There’d have to be.', 'My cousin got halfway up {name}. It’s {way}. They got him down with a cheese.']],
  [/^(dive|vent)-/, ['Can you hold your breath? {name}’s {way}. I can’t, so I don’t know what’s down there.', 'The water’s wrong at {name}, {way}. It’s warm in the middle. I didn’t do that.']],
  [/^lair-/, ['Something lives at {name}, {way}. It’s big. I know that because I saw some of it, and it kept going.', 'Don’t go to {name} by yourself. It’s {way}. Don’t go with me, either.']],
  [/^(bz|st|lg)-/, ['You’ll want {name}. It’s {way}. Say I sent you. It won’t help.', 'There’s {name}, {way}. They’re good. They’re not quick, but they’re good.']],
  [/^(lid|brood)-/, ['There’s something buried at {name}, {way}. My gran says leave it. She’s never said why, and she says why about everything.', '{name}’s {way}. The dog won’t go past it. I trust the dog.']],
  [/./, ['Have you been to {name}? It’s {way}. You should go. I keep meaning to.', '{name}’s {way}. My mother was from round there. She never stopped telling us.', 'If you’re going {dir}, there’s {name}. It’s {far}, and it’s worth it. Not in those boots.', 'You’ve not seen {name}? It’s {way}. I got lost there once, and I was glad of it.', 'They’ll tell you there’s nothing {dir} of here. There’s {name}. It’s {far}.']],
];
const DIRS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'];
/** Which way it is (north is -z), and how far, as somebody'd say it. */
export function wayTo(dx: number, dz: number): { dir: string; way: string; far: string } {
  const dir = DIRS[((Math.round(Math.atan2(dx, dz) / (Math.PI / 4)) % 8) + 8) % 8], d = Math.hypot(dx, dz);
  const far = d < 220 ? 'no distance' : d < 450 ? 'a short walk' : d < 750 ? 'a good walk' : 'a long walk'; return { dir, far, way: `${far} ${dir} of here` };
}
export function tellOf(p: Place, dx: number, dz: number, k: number): string {
  const l = KINDS.find(([r]) => r.test(p.id))![1], w = wayTo(dx, dz); return l[Math.abs(Math.floor(k)) % l.length].replaceAll('{name}', p.name.replace(/^Vista: /, '').split(':')[0]).replaceAll('{way}', w.way).replaceAll('{far}', w.far).replaceAll('{dir}', w.dir).replace(/^./, (c) => c.toUpperCase())
    .replace(/([a-z,’] )The /g, '$1the '); // ("there’s the Door Trees")
}
/** When you get there. */
export const TRUE_ENOUGH: readonly string[] = ['{who} wasn’t making it up.', 'So that’s what {who} was on about.', '{who} told you about this. {who} undersold it.', 'It’s where {who} said it’d be, which is more than most people manage.'];
