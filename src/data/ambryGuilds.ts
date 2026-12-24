import type { GameApi } from '../game/api';
import type { CapeDesign } from './capes';

// THE GUILDS OF AMBRY (docs/CONTINENT3.md "Side activities"): their ranks, what they want each day, and what's on their shelves. Their people and
// their stories are data/content/ambryGuilds.ts. You belong to one at a time, and it keeps your place if you go to another.
// The three orders a day are the same for everyone in the realm, so a group can go out for them together.

export type GuildId = 'dyers' | 'goldsmiths' | 'glass' | 'builders' | 'printers';
export interface Order { item: string; n: number; name: string; say: string }
export interface GuildDef {
  id: GuildId; name: string; warden: string; colour: string;
  /** The masterpiece, and the stage it starts at. */
  quest: string; first: string;
  /** A journeyman's cloak, and what a master's taught to make (data/furnishings.ts). */
  cape: CapeDesign; pattern: string; patternName: string; patternDesc: string;
  shelf: { item: string; price: number; when?: (g: GameApi) => boolean }[];
  orders: Order[];
}
/** Pieces of work, to be a journeyman and to be let try for master. */
export const JOURNEYMAN_AT = 6, MASTER_AT = 12;
export const RANK_NAMES = ['Apprentice', 'Journeyman', 'Master'];
const up = (id: GuildId, r: number) => (g: GameApi) => rankIn(g, id) >= r;

export const GUILDS: GuildDef[] = [
  {
    id: 'dyers', name: 'the Dyers of Ambry', warden: 'gd_oda', colour: '#c84a2a', quest: 'gmDyers', first: 'thumbs', cape: 'vat',
    pattern: 'j_hanging', patternName: 'Dyers’ hanging', patternDesc: 'How to hang three cloths on one rail so that none of them’s jealous of the others. In Oda Kramp’s writing, with a thumbprint.',
    shelf: [{ item: 'homespun', price: 180 }, { item: 'dye_kramp', price: 420, when: up('dyers', 1) }, { item: 'cape_vat', price: 600, when: up('dyers', 1) }],
    orders: [
      { item: 'wool', n: 8, name: 'wool', say: 'Eight of wool. Washed or not, I don’t mind, it’s all going to get a lot wetter.' },
      { item: 'bilberries', n: 12, name: 'bilberries', say: 'Twelve of bilberries. There’s a gentleman in the New Wall who wants his livery the colour of thunder. He said it with his eyes shut.' },
      { item: 'crab_shell', n: 6, name: 'crab shell', say: 'Six crab shells, for the lime. You pound them. It’s very good if you’ve had words with somebody.' },
      { item: 'blackberries', n: 14, name: 'blackberries', say: 'Fourteen of blackberries, and I’ll know if it’s twelve, because your mouth’ll be blue.' },
      { item: 'spider_silk', n: 4, name: 'spider silk', say: 'Four of spider silk. It takes the red like nothing else does. I don’t want to hear how you got it.' },
      { item: 'moth_dust', n: 3, name: 'moth dust', say: 'Three of moth dust, for the shimmer. Hold your breath when you open it. Wout didn’t, and he glittered till Easter.' },
    ],
  },
  {
    id: 'goldsmiths', name: 'the Goldsmiths’ Bridge', warden: 'gs_truitje', colour: '#d8b04a', quest: 'gmGold', first: 'customer', cape: 'fish',
    pattern: 's_giltglass', patternName: 'Gilt glass', patternDesc: 'The drawing for a tall mirror with a gilt frame, a fish at the top. There’s a note in the margin about weight.',
    shelf: [{ item: 'silver_bar', price: 48 }, { item: 'loupe', price: 20 }, { item: 'cape_fish', price: 600, when: up('goldsmiths', 1) }],
    orders: [
      { item: 'silver_ore', n: 6, name: 'silver ore', say: 'Silver ore, please. Six. I’ll weigh the rock, and then I’ll weigh what’s in the rock, and then I’ll have a cup of tea.' },
      { item: 'silver_bar', n: 3, name: 'silver bars', say: 'Three bars of silver. A christening. They’re having a spoon each, and I believe there are nine of them.' },
      { item: 'black_shard', n: 3, name: 'black shards', say: 'Three pieces of black shard. We cut touchstones out of it. The gold leaves a line, and the line can’t tell lies.' },
      { item: 'pine_tar', n: 5, name: 'pine tar', say: 'Five of pine tar. You set the work in it while you chase it, so it doesn’t shift. It gets on absolutely everything else as well.' },
      { item: 'ray_barb', n: 3, name: 'ray barbs', say: 'Ray barbs, three. They make the best gravers there are. I’d ask you to wrap them.' },
      { item: 'copper_ore', n: 14, name: 'copper ore', say: 'Copper ore, fourteen. Pure gold’s as soft as butter. You have to put something in it that’s a bit stubborn.' },
    ],
  },
  {
    id: 'glass', name: 'the Ambry Glass', warden: 'gl_bastiaan', colour: '#5ab0b8', quest: 'gmGlass', first: 'look', cape: 'bottle',
    pattern: 's_paneslamp', patternName: 'Lamp of many panes', patternDesc: 'Bastiaan Kwast’s pattern for a standing lamp in coloured glass. He did it for a duke who never paid. It says so on the back, and what he hopes happens to the duke.',
    shelf: [{ item: 'black_glass', price: 60 }, { item: 'cape_bottle', price: 600, when: up('glass', 1) }],
    orders: [
      { item: 'samphire', n: 12, name: 'samphire', say: 'SAMPHIRE! Twelve! You burn it, and it’s the ash you want. Don’t eat it on the way, everybody eats it on the way!' },
      { item: 'oak_logs', n: 20, name: 'oak logs', say: 'Twenty of oak. She’s not been out for sixty-one years, that furnace. My father lit her. I’m not going to be the one.' },
      { item: 'copper_ore', n: 10, name: 'copper ore', say: 'Ten of copper ore, for the green. Or blue, if I get it wrong. Nobody’s ever complained.' },
      { item: 'black_glass', n: 3, name: 'black glass', say: 'Three of black glass, off the Reach. The ground made that by itself! With nobody holding a pipe! I like to have a look at it.' },
      { item: 'white_chip', n: 4, name: 'white chips', say: 'Four white chips! You grind them up fine and it clears the glass. Don’t ask me WHY. My father didn’t know either.' },
      { item: 'cairn_stone', n: 3, name: 'cairn stone', say: 'Three of cairn stone, for the hearth. She’s eating her own floor again.' },
    ],
  },
  {
    id: 'builders', name: 'the Lodge of Saint Ilse', warden: 'gb_geert', colour: '#c8bca0', quest: 'gmStone', first: 'stone', cape: 'hare',
    pattern: 'j_stoneseat', patternName: 'Lodge seat', patternDesc: 'The template for a stone seat with a back to it and a dip in the middle. Somebody’s drawn a hare on the arm.',
    shelf: [{ item: 'cairn_stone', price: 52 }, { item: 'moor_pasty', price: 50 }, { item: 'cape_hare', price: 600, when: up('builders', 1) }],
    orders: [
      { item: 'pine_logs', n: 16, name: 'pine logs', say: 'Sixteen of pine, for the scaffold. It’s got to be pine. It creaks before it goes. Oak doesn’t tell you.' },
      { item: 'iron_fittings', n: 4, name: 'iron fittings', say: 'Four iron fittings. Cramps, you call them, they hold one stone to the next. Like holding hands, only for ever.' },
      { item: 'cairn_stone', n: 4, name: 'cairn stone', say: 'Four of good stone. Knock on it. If it rings, bring it, and if it thuds, leave it, it’s got something on its mind.' },
      { item: 'bread', n: 14, name: 'loaves', say: 'Fourteen loaves. That’s not for me. It’s for the lads. One of them’s for me.' },
      { item: 'ship_cable', n: 3, name: 'ship cable', say: 'Three lengths of ship’s cable, for the hoist. Don’t go cheap on it. I go up on that.' },
      { item: 'elder_logs', n: 8, name: 'elder logs', say: 'Eight of elder, for mallets. A good mallet’s like a good dog. You’re never happy with the next one.' },
    ],
  },
  {
    id: 'printers', name: 'the Printers, who don’t exist', warden: 'gp_katrijn', colour: '#2a2a2e', quest: 'gmPress', first: 'find', cape: 'letter',
    pattern: 'j_press', patternName: 'Small press', patternDesc: 'How to build a press that’ll go down a cellar stair. The last line says to eat this once you’ve read it. Somebody has had a bite.',
    shelf: [{ item: 'ink_storeink', price: 50 }, { item: 'cape_letter', price: 600, when: up('printers', 1) }],
    orders: [
      { item: 'whale_oil', n: 4, name: 'whale oil', say: 'Whale oil, four. You burn it under a plate, and scrape off the black, and that’s ink. If anybody asks, we’re very fond of lamps.' },
      { item: 'tin_ore', n: 14, name: 'tin ore', say: 'Fourteen of tin ore. For the letters. We’re always out of E.' },
      { item: 'fleece', n: 6, name: 'fleece', say: 'Six fleeces. You stuff them in leather, and dab the ink on. Tell them you’re cold.' },
      { item: 'pine_tar', n: 5, name: 'pine tar', say: 'Five of pine tar, to make it sticky. The last lot slid off. It was a poem, and it was better after.' },
      { item: 'boar_hide', n: 6, name: 'boar hide', say: 'Boar hide, six. It’s for the ink balls. Joost laughs every time I say it, so I’ve stopped saying it.' },
      { item: 'birch_logs', n: 14, name: 'birch logs', say: 'Fourteen of birch. It’s for a bed. It’s a very small bed, and it’s got a screw down through the middle.' },
    ],
  },
];
export const GUILD_BY_ID = Object.fromEntries(GUILDS.map((d) => [d.id, d])) as Record<GuildId, GuildDef>;

/** Which one you're in now. */
export const guildOf = (g: GameApi): GuildId | undefined => (g.flag('guildOf') as GuildId | undefined) || undefined;
/** 0 an apprentice, 1 a journeyman, 2 a master. */
export const rankIn = (g: GameApi, id: GuildId): number => Number(g.flag('gwR:' + id) ?? 0);

/** The day the orders are written up on: the realm's own, turning at midnight. */
export const day = (): number => Math.floor(Date.now() / 86400000);
/** Today's three, out of the guild's six: never the same three two days running. */
export function ordersToday(id: GuildId, d = day()): Order[] {
  const all = GUILD_BY_ID[id].orders, at = (d * 2 + GUILDS.findIndex((x) => x.id === id)) % 6;
  return [all[at], all[(at + 1) % 6], all[(at + 3) % 6]];
}
/** One flag a guild: "day:mask" of which of the three are done. */
const mask = (g: GameApi, id: GuildId): number => { const [d, m] = String(g.flag('gwDay:' + id) ?? '').split(':').map(Number); return d === day() ? m : 0; };
export const orderDone = (g: GameApi, id: GuildId, i: number): boolean => (mask(g, id) & (1 << i)) !== 0;
/** What an order pays: more as you go up. */
export const ORDER_PAY = [90, 120, 150];
export function pay(g: GameApi, id: GuildId, i: number): void {
  g.setFlag('gwDay:' + id, day() + ':' + (mask(g, id) | (1 << i)));
  g.setFlag('gw:' + id, Number(g.flag('gw:' + id) ?? 0) + 1);
  g.addMarks(ORDER_PAY[Math.min(2, rankIn(g, id))]); g.addXp('melee', 850);
}
