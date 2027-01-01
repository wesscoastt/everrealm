import type { Cine, CineShot } from '../../game/Cinema';
import type { GameApi } from '../../game/api';
import { nameStone } from '../../world/bigWater';

// AFTER THE RAINS: the end of the story (Act X, chapter 90, content/actTenC.ts). The same country as the opening flight
// (data/intro.ts), from the bench by the square, out to the countries you've been in, and home to the falls. Each caption's what came of
// something, in this player's own game. The same rule as the first: plain facts.

const f = (g: GameApi, k: string) => g.flag(k) as string | undefined;
/** What it says on the stone, in the old bell's bronze (Bram's letters; the last line's yours: content/actTenB.ts). */
export const stoneWords = (g: GameApi): string[] => ['HOLLIN FORD', 'THE BIG WATER', ({ lanterns: 'SIXTY-THREE LANTERNS', came: 'THEY CAME', bell: 'THE BELL RANG ALL NIGHT' } as Record<string, string>)[f(g, 'stoneLine') ?? 'came'] ?? 'THEY CAME'];
export const STONE_AT = { x: 161.9, z: 180.3 };

const shots: CineShot[] = [
  {
    // The bench, and you on it
    s: 9, from: [148.6, 20.6, 190.4], look: [150.5, 20.2, 187.5], to: [150.2, 23.5, 196], toLook: [155, 19.6, 186], fov: 34, toFov: 48, by: 'black',
    cast: {
      you: { at: [150.5, 187.5], face: [156, 190], anim: 'idle' }, dilly: { at: [156, 186], to: [160, 190.4], face: 'you', wait: 1 }, tamsin: { at: [156.5, 192.6], face: [156.5, 188] },
      maud: { at: [161, 184.2], to: [166, 184.2] }, joss: { at: [147.5, 183.5], to: [140, 184], face: [140, 184] },
    },
    kicker: 'Hollin Ford', caption: (g) => (f(g, 'packetFor') === 'bell' ? 'You came back to see if they’d mended the bell. They had.' : 'Market day is every fourth day. Nobody’s ever worked out why, and you’ve stopped asking.'),
  },
  {
    // The bell, and the stone by it
    s: 9, from: [162.8, 20.5, 185.6], look: [161.9, 20.5, 180.6], to: [157.6, 22.4, 189.6], toLook: [166.6, 20.9, 181], fov: 38, toFov: 46, by: 'black',
    cast: { you: { off: true }, wren: { at: [164.4, 183.4], face: [161.9, 180.3], anim: 'idle' }, bram: { at: [165.5, 184], face: [161.9, 180.3], anim: 'idle' } },
    caption: (g) => `The Ford Bell rang all night, and sixty-three lanterns came down the road. ${f(g, 'bwLost') ? 'They lost some sheep, and a shed, and nobody.' : 'They lost a shed, and nobody.'}`,
  },
  {
    // Sallow Pit
    s: 8, from: [200, 41, 152], look: [217, 24, 122], to: [188, 46, 168], toLook: [214, 24, 126], by: 'black',
    caption: (g) => (f(g, 'pryceStays') === 'no' ? 'Sallow Pit has new props. They’re ash, and they’re sound. The bill was sent to Aubrey Pryce, and he paid it the same day.' : 'Sallow Pit has new props. They’re ash, and they’re sound, and every one of them’s been knocked on by Aubrey Pryce.'),
  },
  {
    // The Glass Kirk, at the end of the day
    s: 9.5, land: [1190, 89, 1800], hour: 17.4, from: [1236, 112, 1858], look: [1192, 92, 1798], to: [1252, 130, 1836], toLook: [1186, 92, 1792], fov: 46, by: 'black', kicker: 'The Counties',
    caption: (g) => ({ refuse: 'The Charter still owes what it owes. The crystal’s still under the Kirk, and a cart pays a mark more.', joan: 'Under the Glass Kirk there’s ten feet of rock that nobody’s to touch. It says so on a sheet of paper, in Joan Harrowgate’s hand.', paid: 'The Charter’s paid up. The first cart through with nothing owing on it was full of turnips.' } as Record<string, string>)[f(g, 'charterEnd') ?? 'refuse'],
  },
  {
    // Callis, from the roofs, with the sea behind it
    s: 9.5, when: (g) => f(g, 'tdEnd') === 'back', land: [8540, 22, 1150], hour: 9.5, from: [8470, 58, 1230], look: [8560, 26, 1130], to: [8500, 72, 1262], toLook: [8580, 26, 1130], fov: 50, by: 'black', kicker: 'Morrow',
    caption: 'In Morrow the dead are lying down, and Callis is the lowest it’s been in a hundred years. People there say you can see more sky.',
  },
  {
    // Saltpenny, with its lights on, and the sea
    s: 9.5, when: (g) => f(g, 'tdEnd') === 'sink', land: [4860, 18, 3700], hour: 17.9, from: [4980, 60, 3790], look: [4860, 20, 3700], to: [4950, 74, 3830], toLook: [4836, 20, 3690], fov: 50, by: 'black', kicker: 'Morrow',
    caption: 'In Morrow the dead are lying down, a few at a time. The black’s at the bottom of the sea off the Keys, and the crabs walk about on it.',
  },
  {
    // Northgate, after dark, and who's on it
    s: 9.5, when: (g) => !['back', 'sink'].includes(f(g, 'tdEnd') ?? 'hold'), land: [6920, 30, -1370], hour: 20.8, from: [6919.2, 39.6, -1368.4], look: [6921.5, 38, -1373.5], to: [6952, 54, -1334], toLook: [6919, 42, -1380], fov: 40, toFov: 52, key: [6919.6, 40.6, -1370.6, 16], by: 'black', kicker: 'Morrow',
    cast: { ng_gatekeeper: { at: [6921.5, -1373.5], face: [6919, -1364], held: 'torch', anim: 'idle' } },
    caption: 'In Morrow there’s a wall, and somebody on it every night with a lamp. Her name’s Gyda, and she doesn’t mind you asking.',
  },
  {
    // The shore at Stair, and a lamp on it
    s: 9.5, when: (g) => f(g, 'hillEnd') === 'bassa', land: [735, 20, 4850], hour: 19.4, from: [733.4, 19.9, 4834.4], look: [738.5, 18.7, 4840.5], to: [700, 44, 4806], toLook: [745, 20, 4856], fov: 42, toFov: 52, key: [736.4, 21, 4837.6, 16], by: 'black', kicker: 'Serra',
    cast: { cu_osk: { at: [738.5, 4840.5], face: [716, 4800], held: 'torch', anim: 'idle' } },
    caption: 'A long way south there’s a beach with a lamp on it, so that the Old Mother knows which end’s hers.',
  },
  {
    // Ambry, and the dome that isn't finished
    s: 9.5, when: (g) => f(g, 'hillEnd') !== 'bassa', land: [900, 61, 7500], hour: 17.6, from: [760, 104, 7640], look: [900, 66, 7480], to: [800, 126, 7690], toLook: [900, 66, 7470], fov: 48, by: 'black', kicker: 'Serra',
    caption: (g) => ({ corvo: 'In Ambry it’s warm, and there’s jasmine on the edge of the Drop, and nobody’s ever seen who puts it there.', heart: 'In Ambry, if you lie down on Cellar Row and put your ear to it, it hums. There’s usually a queue.' } as Record<string, string>)[f(g, 'hillEnd') ?? ''] ?? 'In Ambry everybody owns two coats, and something very large is asleep under the moss.',
  },
  {
    // And the falls, where the first one started
    s: 13, land: [110, 20, 120], hour: 8.6, from: [100, 34, 128], look: [96, 20, 108], to: [58, 56, 132], toLook: [96, 24, 98], by: 'black', kicker: 'Hollindale',
    caption: 'The Wend comes out of the western hills over Spill Falls, and the whole vale drinks from it. It did that before you came. But you were here.',
  },
];

export const CLOSING: Cine = {
  id: 'afterRains', title: 'After the Rains', kicker: 'The end of the story', quest: 'storyCount',
  at: [155, 19, 184], hour: 8.2, rain: 0, theme: 'wonder', bed: 'vale', river: 0.3,
  props: [{ id: 'stone', at: [STONE_AT.x, 19, STONE_AT.z], make: (c) => ({ o: nameStone(stoneWords(c.g)) }) }],
  shots,
};
