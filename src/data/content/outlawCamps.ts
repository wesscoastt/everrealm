import type { ItemDef } from '../items';
import type { RegionContent } from './types';

// The bills the Charter has out on the outlaw chiefs (data/outlawCamps.ts). Each of them carries their own, folded up small;
// everybody likes to know what they're worth. Any trader will pay it.

const bill = (id: string, who: string, value: number, desc: string): ItemDef => ({ id: 'bill_' + id, name: 'The bill on ' + who, kind: 'trophy', rarity: 'uncommon', stack: true, value, icon: { shape: 'letter', a: '#e8dcc0', b: '#8a2a22' }, desc });

export const OUTLAW_CONTENT: RegionContent = {
  id: 'outlawCamps',
  items: [
    bill('nettledip', "Dobbin Slee", 40, "WANTED, for four carts, a quantity of harness and all of Perrin Oakes's apples. Large, bearded, thinks a good deal of his fire. Two marks to whoever sits him down."),
    bill('deadelm', "Nan Tollgate", 60, "WANTED, for taking a toll on a road that isn't hers. Has issued receipts. The Charter would like it known that the receipts aren't valid."),
    bill('skinners', "Orrin Skinner", 75, "WANTED, for snares set across a public path. Eleven sheep, three dogs and a surveyor. The surveyor asks that he be listed first."),
    bill('brokenmeg', "Jory Bligh", 90, "WANTED, for the wreck of the Margaret, 140 tons, which he was captain of at the time. Someone has written underneath: he won't leave her."),
    bill('jumperscut', "Tamsin Rusk", 100, "WANTED, for the jumping of nine claims, none of which had anything in them. Armed with a pick, and disappointed."),
    bill('glimmerpit', "Wendel Marsh", 120, "WANTED, and please be kind. He was a schoolmaster at Lanternfoot before the glass came down. He used to be able to stop talking about it."),
    bill('kittiwake', "Aggie Croft", 80, "WANTED, for robbery on the cliff path. Six foot four. Don't ask her about her brothers."),
    bill('eelhouse', "Jem Fenner", 90, "WANTED, for eel traps, two hundred and six. He says he found them. They were in the water with people's names on."),
    bill('whealnobody', "Digory Nance", 140, "WANTED, for false stamping. The Stannary has no record of any such person, mine, or stamp, and that's what gave him away."),
    bill('blackcap', "Sabra Quill", 120, "WANTED, for the cutting of the old caps on Inkholm. The bill is written in very good ink. It's hers. They'd run out."),
    bill('scrapyard', "Maude, called Ironback", 150, "WANTED, for the main valve of Number Three and anything else with a serial number on it. If you find a left-hand door, it belongs to the chapel."),
    bill('ribcamp', "Hakon Tusk", 160, "WANTED, for lamp oil, sixty casks, in the dark half of the year. Hookness adds that it has nothing against him otherwise and hopes he's warm."),
    bill('lowtide', "Marisol Finch", 170, "WANTED, for shifting the channel markers, twice a day, with the tide. The pilots say she's better at it than they are."),
    bill('palewater', "Beau Larrabee", 180, "WANTED, for the taking of nesting animals out of season, and for the way he talks to people."),
    bill('taptrees', "Gideon Sapp", 190, "WANTED, for bleeding the old trees. It takes four hundred years to grow one. The wold has agreed to wait for him."),
    bill('dryvat', "Lucan Merrow", 200, "WANTED, for vinegar. Signed by eleven growers of Callis, all of whom bought a bottle."),
    bill('lowslabs', "Petra Vance", 210, "WANTED, for cutting nine rope bridges and charging for the gaps."),
    bill('nineskins', "Zahir", 220, "WANTED, for water. That's all it says. In Tenwells that's all it needs to."),
    bill('longpit', "Silas Crake", 230, "WANTED, for robbing the dead, who can't come to the office. Maud Sexton has signed for them."),
    bill('coldkettle', "Sergeant Ivo Brand", 240, "WANTED, for leaving his post with eleven men. Under it, in a different hand: he left with twelve. I came back. Tell him I'm sorry."),
    bill('upturnedrow', "Mother Hythe", 250, "WANTED, for hooking persons off boats. Persons is underlined."),
    bill('baskets', "Withy Jack", 250, "WANTED, for putting people in baskets. The Basket-makers' Guild wishes to say he was never a member."),
    bill('pickersarch', "Doctor Ennis Vail", 260, "WANTED, for one arch, eleven faces and most of a bath house. Holds no degree that anybody can find."),
    bill('doveloft', "Rook Tamber", 260, "WANTED, by the Post. There's no list. Everything he took was addressed to somebody, and that's all we'll say."),
    bill('burntrow', "Mister Corvane", 270, "WANTED, by forty-one people whose names were on his papers. Each of them has signed this one instead. It's the first thing some of them have ever signed on purpose."),
    bill('blackkettles', "Tarry Ned Coyle", 270, "WANTED, for a stream. The ducks are listed as witnesses."),
    bill('glassyard', "Signora Bast", 280, "WANTED, by the masters of Cullet, for nineteen moulds. The bill says her work is worthless. Somebody's kept a piece of it to compare, and it's on the shelf by the door."),
  ],
};
