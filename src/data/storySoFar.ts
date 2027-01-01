import type { GameApi } from '../game/api';

// THE STORY SO FAR: the journal's plain-words page for the main story (owner 2026-12-17: "really
// explain everything to the player"; the story matters as much as any mechanic).
//
// Three parts, all built from the save:
// - the short version: two or three sentences on what the whole story is about, as far as the player has got;
// - what we know: the world's rules and facts in plain words, each unlocked by the chapter that shows it;
// - chapter by chapter: a recap of every finished chapter, written to the choices the player made.
//
// Keep it current: every new story chapter gets a recap here, and every new rule or reveal a line in KNOWN.
// Canon is docs/LORE.md ("The rules of the strange"); recaps must never say more than the game has shown.

type Recap = (g: GameApi) => string | null;
const done = (g: GameApi, q: string) => g.stage(q) === 'done';
const f = (g: GameApi, k: string) => g.flag(k) as string | number | undefined;

export interface ActDef { title: string; chapters: [string, number, string, Recap][] }

/** Every story chapter, in order: [quest id, chapter number, title, recap]. */
export const ACTS: ActDef[] = [
  {
    title: 'Act I · The Charter’s Debt',
    chapters: [
      ['storyNotice', 1, 'The Notice', () => 'In Ansbury the Charter, the council that governs the Counties, posted a notice: it means to let the star crystal under the Glass Kirk to Harrowgate & Daughters. Lowen Pike at the Toll Office told you why. Twelve years ago the Charter paved the Turnpike with borrowed money. Harrowgate bought up that debt cheaply, forty thousand marks of it, and every toll goes to Harrowgate first. Give Harrowgate the crystal, and the debt is gone. Hilda Harrowgate told you plainly what crystal is worth: it is the lightest hard thing there is, and a hull or a crane built with it carries far more. But Ilse Blewitt, who watches the sky at Scarth Watch, had written a warning nobody read: find out why there are arches at Ketley first.'],
      ['storyWitness', 2, 'A Witness', (g) => 'On the Turnpike, Wenna Hale, once a Toll Rider, had stopped a Harrowgate wagon. Two hired men in Riders’ coats tried to see it through; you drove them off. In the back were the Light Fund’s oil barrels, meant for Fleet Light, sold out of the Toll Office to Harrowgate’s buyer, Mr Pryce, as “surplus”. ' + (f(g, 'witnessEnd') === 'back' ? 'You let Wenna send the oil back to the Toll Office.' : 'You kept the docket as proof.') + ' Wenna came with you.'],
      ['storyMossgate', 3, 'Wrong Way Round', () => 'At Ketley, in Hagworm Wood, Wynn Carrow showed you that the old stone arches aren’t gates. Every lintel has a rope groove worn into it. They were moorings: the people who lived there tied their fields down to them, so the fields wouldn’t go up. A slate in the Hollow Oak showed a hill with a crown of stones cut off the top, and then a field gone. Wynn knew the hill: Gallows Knap, in the Raddle Barrens.'],
      ['storyCrown', 4, 'Under the Crown', () => 'Under Gallows Knap you found Joan Harrowgate’s lost survey crew and killed the Rust Queen. Joan’s notes gave the rule: strip the rock off a body of crystal, and the ground over it rises, a span for every three feet of rock taken. Joan wanted at least ten feet left on. Hilda’s tender takes thirty. At the end of the deep cut, the old builders’ tally wall showed what happened when they took the last of the rock: the ropes went, and a field went up with forty-one people on it.'],
      ['storyStar', 5, 'The Fallen Star', () => 'Ilse Blewitt explained it. Falling stars land as crystal, and crystal pulls upward like a cork under water. The rock on top of it, the cap, holds it down. Through her glass you saw an arch with a rope groove on the largest of the Weatherholms, the islands that float over Scarth. They are Ketley’s fields, still in the sky eight hundred years later. The Glass Kirk sits on the biggest body of crystal Ilse has ever counted. Sela Orme, who keeps the Kirk, agreed to speak at the sitting, and Joan gave you her survey.'],
      ['storyOttilie', 6, 'The Surveyor’s Girl', () => 'Ottilie Fenn, a surveyor’s apprentice, had been measuring the Kirk floor for nine days. You held her staff on three marks. The floor was already rising, most of all where Harrowgate had bored its test holes. Joan read Ottilie’s book and told her to keep measuring. Ottilie joined you.'],
      ['storyLift', 7, 'The Lift', () => 'Hilda’s foreman started stripping the cap before the Charter had even voted. The floor came up two feet in four seconds, and shard jellies and Old Glass came up out of the crack. You fought them off. Joan ordered the cut filled in. Everyone who had seen it set off for the sitting.'],
      ['storyFortyFeet', 8, 'Forty Feet', (g) => 'Ottilie measured the raised floor. The Kirk lifted a third more than Gallows Knap did, so ten feet of cap wouldn’t be safe. She wanted forty. ' + (f(g, 'fortyTold') === 'joan' ? 'Joan heard the numbers, and will still say ten at the sitting, because ten is what she can defend.' : 'Ottilie kept her forty feet to herself until after the sitting.')],
      ['storyRiders', 9, 'The Toll Riders', (g) => 'The Riders’ captain, Elis Prowse, wanted Wenna back in uniform for the sitting. Their duty book showed the Riders had been paid to escort Harrowgate’s wagons, signed A.P. ' + (f(g, 'ridersEnd') === 'coat' ? 'Wenna took the coat back, to watch the Riders from the inside.' : 'Wenna took the page from the duty book to the sitting.')],
      ['storySitting', 10, 'What the Charter Owes', (g) => {
        const e = f(g, 'charterEnd');
        const head = 'The Charter sat on the keep steps in Ansbury, and you put the evidence in front of it: Ketley, the tally wall, the lift. ';
        if (e === 'paid') return head + 'You showed what Harrowgate really paid for the debt. The Charter paid that, and a tenth, and owes Harrowgate nothing more. The Kirk stays as it is. Harrowgate lost about twenty-seven thousand marks, and Sallow Pit shut for the winter.';
        if (e === 'joan') return head + 'The crystal was let on Joan’s terms: ten feet of cap, Joan in charge and answerable to the Charter, the Kirk floor untouched. The debt will be paid off in crystal over twenty years.';
        return head + 'The Charter refused the tender. The crystal stays under its cap. The debt stands, and every cart pays a mark more to meet it.';
      }],
      ['storyCamp1', 11, 'First Camp', (g) => (f(g, 'campBlock') === 'fight' || f(g, 'campBlock') === 'fought' ? 'Harrowgate’s men had stopped Sela’s cart on the road home; you fought them off. ' : 'Harrowgate’s men had stopped Sela’s cart on the road home; you talked them off it. ') + 'You camped in the meadow past the Waystation pond, with the people who had stood with you.'],
    ],
  },
  {
    title: 'Act II · The Weatherholms',
    chapters: [
      ['storyStride', 12, 'A Stride a Week', () => 'Ilse wrote that the Weatherholms were moving faster, and the biggest isle had dropped nine feet since midsummer. An isle floats on the crystal in it, so if it is sinking, someone is taking crystal out. Through her glass you saw a hoist tower beside the big isle, under a notice signed by Hilda Harrowgate: the Charter has no say over what is above the ground.'],
      ['storyHoist', 13, 'Company Basket', () => 'Gethin Vane, the hoist’s foreman, was cutting crystal out of an old ring of stones on top of the big isle for Harrowgate: thirty baskets before the frost. You cleared the shard jellies at the tower’s feet, and he let you ride the basket up.'],
      ['storyForty', 14, 'The Forty-One', () => 'On the isle, Delyth Morgan was copying the old counting stones. They told the rest of the story: the forty-one who went up lived there for generations, kept sheep and spun rope, grew to sixty-three, then fell to nine. Harrowgate had taken twenty-four baskets. While you read, the isle dropped under you, and a thing made of crystal and jelly climbed out of the cut. You killed it.'],
      ['storyDrop', 15, 'Dead Weight', () => 'Gethin would stop only for numbers he couldn’t argue with. You brought two: Ilse’s log, thirteen feet of drop in a month, and Joan’s sums, which showed that six more baskets would bring the isle down on the tower and the camp.'],
      ['storyIlseLog', 16, 'Ilse’s Log', (g) => {
        const l = f(g, 'ilseLog');
        const head = 'A winter was cut out of Ilse’s logbooks. Eleven years ago, with her sister ill and the Charter’s money late, she sold Mr Pryce her count of a great fall of crystal on the ring isle. That is how Harrowgate knew where to dig. ';
        return head + (l === 'speaker' ? 'She wrote to the Speaker and signed it.' : l === 'blamed' ? 'You told her what it had cost.' : 'You kept her secret.');
      }],
      ['storyBaskets', 17, 'Thirty Baskets', (g) => {
        const e = f(g, 'holmEnd');
        const head = 'You put the log, the sums and the stones in front of Hilda, and she let you decide. ';
        if (e === 'back') return head + 'The twenty-four baskets went back up, and the isle held.';
        if (e === 'charter') return head + 'The Speaker ruled the isles were Ketley’s fields, and so Charter land. The crystal goes back at Harrowgate’s cost, and the hoist now carries anyone for a mark.';
        return head + 'Joan set the rate: nothing from the ring isle, a basket a month from the small isles, and weight back on until the big isle stops dropping.';
      }],
      ['storyLastMark', 18, 'The Last Mark', () => 'A fourth stone lay face down by the cut. It showed nine strokes, a rope and five arches. The last nine climbed down on a rope it took three lifetimes to spin, and built more arches at Ketley to tie down the fields still on the ground, so that nobody would go up again. Delyth cut a forty-second stroke for them.'],
      ['storyNineWay', 19, 'The Nine’s Way', (g) => 'Delyth tied a rope to the isle’s edge and climbed down, to know what the nine had done. You followed. ' + (f(g, 'nineRope') === 'cut' ? 'At the bottom she cut the rope.' : 'The rope stays, for anyone who wants to go up and see.')],
      ['storyCamp2', 20, 'Second Camp', () => 'The hoist rang off its last basket and you camped in the snow at its foot. In the morning a letter came from Nessa Crane, the harbourmaster at Gullmouth.'],
    ],
  },
  {
    title: 'Act III · The Drowned Parish',
    chapters: [
      ['storyHalfPurse', 21, 'Half a Purse', (g) => {
        const p = f(g, 'halfPurse');
        return 'On Gullmouth quay, Tam Reddick, a card sharp, had won a fisherman’s boat, the Patience, at cards. ' + (p === 'back' ? 'You talked him into giving it back.' : p === 'bought' ? 'You paid forty marks for it and gave it back.' : 'The fisherman crews her now for half the catch.') + ' Tam joined you, curious about the drowned bell.';
      }],
      ['storyLowWater', 22, 'Low Water', () => 'Nessa Crane had a letter: the drowned bell of Holmsey had rung, after a hundred years under the sea. Tamar Sweet, a diver who lives in the old bell tower, showed you that the drowned parish is rising. You pulled the rope, and the bell rang.'],
      ['storyRegister', 23, 'The Register', () => 'You dived to the parish chest and brought up the register. Holmsey called star crystal “the white”. A hundred and twelve years ago the estate let the Glass Kirk’s builders dig thirty-eight loads of it out of the marsh. With its crystal gone the ground sank a foot a month, the dyke broke, and the parish went under. It is coming back up now because, since Harrowgate cracked the cap under the Kirk, the white along the whole seam has started to lift.'],
      ['storyLoads', 24, 'A Mark the Load', (g) => {
        const e = f(g, 'parishEnd');
        const head = 'Sela’s building book showed the Kirk’s floor was laid with Holmsey’s white, bought at a mark a load. Nessa let you decide what happens to the parish. ';
        if (e === 'rise') return head + 'It is left to rise. A new channel goes west, and Holmsey comes up an inch a month.';
        if (e === 'hold') return head + 'Stone is laid on the lane to hold it where it is, and the bell rings at every low water.';
        return head + 'Harrowgate dredges the white and pays you a hundred and fifty marks. The parish goes back under.';
      }],
      ['storyBell', 25, 'The Last Names', () => 'You rang the bell while Tamar read the last names in the register. The clerk who kept it, Ralph Sweet, was her great-great-grandfather.'],
      ['storyCamp3', 26, 'Third Camp', () => 'Nessa wondered aloud who had told Hilda about the bell so fast. Tam turned to the wall. That night he wrote a letter and hid it.'],
    ],
  },
  {
    title: 'Act IV · The Third Daughter',
    chapters: [
      ['tdCrew', 27, 'Half a Crew', () => 'A ship from Morrow, across the sea, came asking after the Third Daughter, a ship sailing on Harrowgate papers. Delia Harrowgate admitted she had signed Mr Pryce’s papers for one voyage to Morrow: he told her it was to trade crystal where the Charter couldn’t touch it. Frightened of what her name was on, she paid your passage to Callis, Morrow’s tall city. Pryce had gone straight to its Assembly.'],
      ['tdCallis', 28, 'Nine Hundred Weight', () => 'Callis had bought nine hundred weight of “the black” since midsummer. The black is star crystal too, but crystal that lay under great weight for so long it turned dense and heavy: where the white lifts, the black holds down. Callis’s towers stand on white, with black keystones to keep them level. Last winter the Assembly dug vaults under the plaza and took out the rock over the white, and Marta Vidal’s gauges showed every tower lifting. Pryce had been selling Callis black, and the smugglers of Saltpenny Key were carrying it.'],
      ['tdSalt', 29, 'What Pays', (g) => 'Ned Vey, who speaks for the smugglers, told you where the black comes from: it is dug out of old barrows on the Greywaste, under the Hollow Fell, and loaded at Cold Harbour. Pryce went up with the last load and never came back. ' + (g.flag('tdFavour') ? 'The price was a favour, which his captains will collect one day.' : 'The price was a crew of wreckers, which you saw off.')],
      ['storyTamLetter', 30, 'Who Tam Writes To', (g) => {
        const e = f(g, 'tamEnd');
        if (!e) return null;
        return 'Ned had a bundle of Tam’s letters to Pryce, telling him where you went. Pryce had bought Tam’s debts, and the letters were the interest. ' + (e === 'kept' ? 'You told him to stop. He burned the last one and stayed.' : e === 'double' ? 'You had him keep writing, whatever you wanted Pryce to read.' : 'You turned him out.');
      }],
      ['tdHeld', 31, 'Lie Still', () => 'The old kingdom of Morrow buried its dead on white, so the barrows would never flood, and laid black over them. The diggers lifted that black, and the dead got up and walked. A body that lies on white for centuries takes some of its lift into its bones; with the black gone, nothing holds it down. You put the black back on one barrow, and its dead lay down. The Gatekeepers’ rolls at Northgate say exactly that. Pryce had gone on to Kingsbarrow, where the old king lies.'],
      ['storyUrsel', 32, 'Ursel', (g) => (f(g, 'urselStay') ? 'Ursel Hale, the Gatekeeper of Northgate, turned out to be Wenna’s aunt, who crossed the sea forty years ago and never wrote. ' + (f(g, 'urselStay') === 'night' ? 'Wenna stayed the night with her.' : 'You pressed on at first light.') : null)],
      ['tdKing', 33, 'The King’s Black', (g) => {
        const e = f(g, 'tdEnd');
        const head = 'In the king’s barrow you put the old king down. Pryce said the king’s black could hold Callis’s towers or keep the Held, Morrow’s walking dead, lying down, but not both, and left it to you. ';
        if (e === 'back') return head + 'The black went back on the dead. Callis must take its towers down, and Pryce went home with nothing.';
        if (e === 'hold') return head + 'Northgate holds the dead behind its wall, Harrowgate sells the black under licence, and Pryce went home rich.';
        return head + 'Ned Vey sank the black off the Keys, and Pryce went home in irons.';
      }],
      ['tdHome', 34, 'His Book', () => 'Back at the Works, Delia read Pryce’s purchase book: every line he had signed with her name. She gave it to you.'],
      ['storyCamp4', 35, 'Fourth Camp', () => 'You camped on Gallows Knap, where it began. Pryce told you to read the first page of his book. It was signed by Rhosyn Tarrant, the Charter’s own Speaker. The Third Daughter had carried the Charter’s debt across the sea, for Harrowgate to sell to the Assembly of Callis.'],
    ],
  },
  {
    title: 'Act V · The Held',
    chapters: [
      ['storyWalked', 36, 'The Ones Who Walked', (g) => ({ back: 'The black went back and the Held lay down, but the first dead to rise had already walked south, toward the farms. ', hold: 'Northgate\'s wall held the Held to the north, but the first dead to rise had walked south, onto farms that were given up. ', sink: 'The Held were lying down slowly, but the first dead to rise had already walked south, toward the farms. ' } as Record<string, string>)[String(f(g, 'tdEnd') ?? 'hold')] + 'Forty farm people were camped on the shingle at Cold Harbour, and you held the dead off them until morning. ' + (f(g, 'coldFamilies') === 'ship' ? 'You paid their passage, and they sailed to Callis.' : 'They stayed, behind a wall of carts.')],
      ['storySecondAP', 37, 'A.P., Again', () => 'Someone had stripped the barrows again, and signed for it “A.P.”, but Pryce was home. A receipt in the cart track named the other A.P.: Arthur Pascall, clerk to the Assembly of Callis. Callis was buying black stripped off the dead, for its towers.'],
      ['storyRolls', 38, 'The Gatekeepers’ Rolls', () => 'Edda Rusk read the receipt against the old rolls. Each barrow needs ten slabs of black. Six were stripped, so sixty slabs must go back, and the only black left above ground was in the towers of Callis.'],
      ['storyLendBlack', 39, 'Callis Lends the Black', (g) => {
        const l = f(g, 'lendBlack');
        const head = 'Benet Sala, Speaker of Callis’s Assembly, admitted the black was holding up the Morning Tower, with forty families inside. ';
        if (l === 'tower') return head + 'He lent keystones out of the Old Tower and said it would hold a season without them.';
        if (l === 'bought') return head + 'You paid five hundred marks to send Pascall’s slabs back north.';
        return head + 'You turned down both offers. Wat began digging the fell’s own black out of the spoil heaps by hand.';
      }],
      ['storyFellsNight', 40, 'The Fells at Night', (g) => 'By night you laid black back over the stripped barrows, and the dead knelt and lay down. ' + (f(g, 'lendBlack') === 'none' ? 'There was only enough for the two nearest the farms.' : 'All six were covered.') + ' At the end, Wat saw a light at Kingsbarrow.'],
      ['storyKneelingRise', 41, 'The Kneeling Rise', () => 'Pascall’s men had broken into the Hall of the Kneeling, where the old king’s guard are buried, for the guard’s black. The Kneeling were up. You cleared the road so Ebba Platt’s nineteen diggers could run for Northgate.'],
      ['storyPostern', 42, 'The Postern', () => 'You held the road while Ebba’s people came through Northgate’s postern one at a time. Her son Tobin was still outside. Ursel Hale went back for him, pushed him through, and ordered the door barred. You barred it. She died on the far side of her own gate. Gyda Thwaite took the keys.'],
      ['storyWennaGrief', 43, 'What Wenna Does', (g) => {
        const w = f(g, 'wennaGrief');
        if (!w) return null;
        return 'In the morning Wenna sat on Ursel’s step. She had known her aunt for nine days. ' + (w === 'stay' ? 'You sat with her.' : w === 'alone' ? 'You left her be.' : 'You told her it was your hand on the bar. She already knew.');
      }],
      ['storyCamp5', 44, 'Fifth Camp', () => 'Edda wrote Ursel into the Gatekeepers’ roll. The Kneeling walked back to their barrow at first light. In the morning a letter came from Callis: the Old Tower had moved.'],
    ],
  },
  {
    title: 'Act VI · The Tall City',
    chapters: [
      ['storyDownStorey', 45, 'Down a Storey', () => 'The Old Tower was three and a half fingers off its mark and still moving: without enough black, the white under it was tipping it. Callis began taking every tower down a storey at a time, and you helped the top storey’s families carry their things out to the carts.'],
      ['storyCountingFloor', 46, 'The Counting Floor', (g) => 'Pascall showed you the ledger behind everything. Harrowgate had sold ' + (f(g, 'charterEnd') === 'paid' ? 'its claim on the Charter’s levy, the thirteen thousand marks it was owed for being paid off,' : 'the Charter’s debt') + ' on to the Assembly of Callis, on papers from your own Speaker, and Callis had been taking its payment in the black off the dead. ' + (f(g, 'pascallEnd') === 'arrest' ? 'Benet took Pascall off the floor.' : 'Pascall stayed at his ledgers.')],
      ['storyRhosynHand', 47, 'Rhosyn’s Hand', (g) => 'Rhosyn Tarrant admitted she signed the papers. She meant to move the Charter’s debt from Hilda, who never forgives, to the Assembly, which she thought would. She didn’t know Callis would want paying in grave-black. ' + (f(g, 'rhosynSecret') === 'told' ? 'You told her you would tell the sitting yourself.' : 'You gave her six days to tell it herself.')],
      ['storyPryceTruth', 48, 'Pryce Tells the Truth', () => 'Pryce told you the rest. Callis’s towers were built on money lent by the banks of Ambry, in the south. Three months ago every bank in Ambry called in its loans in the same week, and nobody knows why. That is why Callis was so desperate for black.'],
      ['storyTowerFalls', 49, 'The Old Tower Falls', (g) => {
        const t = f(g, 'towerFall');
        const head = 'A storm hit Callis, and the Old Tower’s gauge jumped a finger in an hour. Marta Vidal took you into the core, to the brake her builders left. The brake slipped and the landing cracked under the last eleven clerks, and you could only be in one place. ';
        if (t === 'book') return head + 'You jammed Pryce’s book into the brake drum. Everyone lived, and the book was lost.';
        if (t === 'tam' || t === 'clerks') return head + 'You ran for the lever. The tower held, but the landing fell, and the eleven clerks died.';
        if (t === 'wenna' || t === 'companion') return head + 'You ran for the clerks and saved them. Marta Vidal died holding the lever.';
        return head + 'You brought the clerks down. Marta Vidal held the brake alone, and died.';
      }],
      ['storySittingCallis', 50, 'What the Charter Owes Callis', (g) => {
        const sp = f(g, 'speaker');
        return 'The Charter sat on the steps of Callis’s Assembly Hall. Rhosyn told the truth, and Benet wrote off half the debt, taking the rest in black at the posted rate. ' + (sp === 'nessa' ? 'Nessa Crane is the Charter’s new Speaker.' : sp === 'sela' ? 'Sela Orme is the Charter’s new Speaker.' : 'Rhosyn stays Speaker until the debt is settled, then goes.');
      }],
      ['storyDeliaReads', 51, 'Delia Reads', () => 'Delia brought a letter: the Corvo bank of Ambry was calling in Harrowgate’s loan too. Hilda had gone south with the company’s books, and Joan was going after her. You agreed to follow, but no ship would sail south this season.'],
      ['storyCamp6', 52, 'Sixth Camp', () => 'From the lookout, Pau Ferrer showed you a bank of cloud that hasn’t moved from over Ambry in a week. No captain will sail into it.'],
    ],
  },
  {
    title: 'Act VII · Landfall',
    chapters: [
      ['storyStair', 53, 'Stair', (g) => 'Anna Ruys sailed the Fair Return south on Delia’s money, with you and an old elf called Sennet aboard. At Stair, on Serra’s Shingle Coast, the quay was full of people trying to leave. Then the Old Mother came over the chalk at rooftop height, and her brood burned the strand behind her. ' + (f(g, 'stairCarried') === 'piet' ? 'You lifted a beam off Piet Hoek, a clerk of the Corvo bank, and got him out with the bank’s books. Moll Tarrow died in her net loft. A Sallow ranger called Wend got her grandson Kit out.' : 'You carried Moll Tarrow out of her net loft, and a Sallow ranger called Wend got her grandson Kit. Piet Hoek, a clerk of the Corvo bank, died under a beam, but pushed the bank’s books out to you first.')],
      ['storyLight', 54, 'The Light Going South', () => 'Stair’s people camped at the fold on the down. Two hundred and eleven got up the stair; Anna Ruys took sixty out to sea. After dark a second light crossed the sky, slowed, turned, and came down on the east down. It wasn’t the dragon, and her brood went up to it. Sennet watched it all the way down and didn’t say a word.'],
      ['storyLanding', 55, 'The Landing Ground', () => 'It was a ship, grown, not built: the Long Quiet, lying on the down with steam still coming off her. You drove three of the brood off her back and carried three of her people out of a broken hall, then lifted a fallen rib off Tavet, its pilot. Ammet, the ship’s elder, came out onto the grass, took Wend’s hand, and went still when she heard Sennet’s name.'],
      ['storyCrossingRoll', 56, 'The Crossing Roll', (g) => `The bow hall’s wall is grown with the names of everyone who died on the crossing. Sennet’s is on it, with his mother Hessa’s: a sounding boat sent down sixty years ago and given up for lost. ${g.flag('sennetRoll') === 'off' ? 'You told him to have his name taken off.' : g.flag('sennetRoll') === 'wait' ? 'You told him to wait until he knew who he was to them.' : 'You told him it was his to decide.'} Ammet told you why they came: a green light under Serra that flared last spring, the spring the dragon woke.`],
      ['storyLetterCredit', 57, 'A Letter of Credit', () => 'At the chapel at the top of Stair, now a hospital, you read the Corvo’s ledgers. Every loan on the coast was called in the same week, on the partners’ letter from Ambry, to meet one bill: a letter of credit drawn by the Hill Works, who lay pipe under the Hill.'],
      ['storyWarmGround', 58, 'Warm Ground', () => 'In Ambry, Joan Harrowgate had you take three readings of the springs with her glass. The spring house ran hotter than the Great Bath, and the crypt under Saint Ilse’s dome, where the Corvo’s pipe goes down a shaft through the founders’ floor, was hotter than the glass could read. Pipes don’t make heat; they move it. Everything that sleeps keeps warm, Joan said. Take the warm away, and it wakes.'],
      ['storyWardens', 59, 'The Wardens', () => 'The Old Mother came down and lay on Saint Ilse’s dome like a cat on a warm stone. The wardens of Saint Ilse, raised the year the cathedral was begun to keep the sleeper, brought the founders’ irons down from the bell tower, and you made four chains fast to the old rings round the drum while the brood came at you. She lifted her head once and pulled, and the Top shook, and the chains held. Then she laid her head down and went still. Down in the crypt, the pipe began to knock faster.'],
      ['storySallowWood', 60, 'The Sallow Wood', (g) => `The night the Old Mother was chained, every spring in the Sallow Wood went hot. Wend came to Ambry to find out what you had done, and asked you three things she already knew the answers to. At the Door Trees the Sallows sat in their ring to hear who would speak for you. ${g.flag('sallowWord') === 'spoken' ? 'Wend did. She had never spoken for anyone before.' : g.flag('sallowWord') === 'owned' ? 'You had lied to Wend, and you said so, and they let you in to do better.' : 'You had lied to Wend, and you lied to the ring. They let you in all the same, because they needed to know what the chains had done.'} She walks with you now.`],
      ['storyWoodRemembers', 61, 'What the Wood Remembers', (g) => `The Sallows’ oldest writing is cut in a living oak. It says the wardens of Ambry chained the sleeper once before: twenty-six days later the ground opened in the wood and forty-one people died, and the Sallows took the irons out themselves. Higher up is a shape nobody could read. Ammet could. It’s a ship, the Wide Water, that came down here a thousand years ago with three hundred and six aboard, and ninety lived. The Sallows were Far Folk, and neither people knew. ${g.flag('woodAmmet') === 'smoothed' ? 'You had told Wend that Ammet was a friend, and left out the part that hurt.' : 'Ammet stood in front of them and said her people had stopped looking.'}`],
      ['storyHildaAmbry', 62, 'Hilda in Ambry', (g) => `Hilda Harrowgate had bought the Hill’s whole debt at three in ten, and put her own locks on the chains, because the heat in them runs forty forges, the bakehouses and both hospitals. ${f(g, 'hildaAmbry') === 'refused' ? 'You turned her down and broke the locks yourself.' : f(g, 'hildaAmbry') === 'bargain' ? 'You stood beside her in front of the forgemasters. She took the locks off, and runs the pipe at half through the night.' : 'You stood beside her in front of the forgemasters, and she took the locks off. The pipe still runs.'} You drew the four pins. The Old Mother woke, and went south.`],
      ['storyBrood', 63, 'The Brood', (g) => `Her brood followed her over the Cane Coast and came down where the ground was warm. At the Long Row, a cane cutters’ settlement, the big ones wouldn’t leave, because the three smallest were asleep round the coppers in the boiling house and a boy called Jem was feeding them molasses. ${f(g, 'broodEnd') === 'killed' ? 'You killed the three of them. The big ones went, and the crop was saved, and nobody will cut it.' : 'You burned the far field, a year’s money, and they went south down the line of it with the small ones in the middle.'} The cane is Hilda’s now, and the cutters have put down their blades.`],
      ['storyCamp7', 64, 'Seventh Camp', (g) => `The Sallows lent you their ring for the night. Ammet had asked Sennet home to the ship, where they had kept his mother’s cup. ${f(g, 'sennetGoes') === 'ship' ? 'You told him to go back to them.' : f(g, 'sennetGoes') === 'ground' ? 'You told him to go home to Scarth Watch. He asked for the cup.' : 'You asked him what he wanted. Nobody else had.'} In the night the ground knocked, a long way down, until the birds started.`],
    ],
  },
  {
    title: 'Act VIII · The Green',
    chapters: [
      ['storyCanePitch', 65, 'Cane and Pitch', (g) => `The pipe still ran under Ambry. At Pitch Landing, a port on stilts over a lake of tar, a woman selling buttons turned out to be Nerina Bassa, of the bank across the square from the Corvo, who wanted the pipe broken. The divers brought up a length of it, forty years old, marked SOUTH OUTFALL: the heat it takes from the Hill has been let out under the Cane Coast, and it’s why the cane grows. The Bassa own half the cane. ${f(g, 'bassaDeal') === 'told' ? 'You had her stand up in the tavern and say so.' : 'You told nobody but her.'} She gave you a drawing of every valve.`],
      ['storyStrike', 66, 'The Strike', (g) => `The cutters at the Long Row sat down in the street and asked for one day off in seven. Hilda gave them the day and took it out of their pay. They voted, and asked you first. ${f(g, 'strikeEnd') === 'day' ? 'They took it, and picked Sundays.' : f(g, 'strikeEnd') === 'bassa' ? 'They stayed sat down, on Nerina Bassa’s money.' : 'They stayed sat down, on eleven sacks of meal, and owed nobody.'} Either way there is less sugar going up the road to pay for the pipe.`],
      ['storyCorvoOffer', 67, 'The Corvo Make an Offer', (g) => `The Far Folk need ground to live on. You brought Ammet to old Cornelis Corvo’s table, and he offered a valley called Cold Acre for one thing: the broken hall of the Long Quiet, whose glass drinks heat. ${f(g, 'offerWord') === 'lend' ? 'You had “sold” changed to “lent” before she signed.' : f(g, 'offerWord') === 'wait' ? 'You told her to wait. She has three thousand people, and couldn’t.' : 'You told her to sign.'} The carts came for it the same week.`],
      ['storyWarmGlass', 68, 'What the Glass Does', (g) => `The Corvo strapped the ship’s glass round the foot of the pipe, and it pulled the heat out so fast that the springs went cold in a night and the fitters followed it down to the green itself. The old benches in the crypt put out leaves. The pipe stopped knocking, because there is nothing under the Hill now but a hollow. Hilda had signed for it as “insulation, various”. She tried to shut the valve, and it had grown open. ${f(g, 'emptyWarn') === 'bells' ? 'You had her ring the bells.' : 'You had her go quietly, door to door.'}`],
      ['storyEmptyHill', 69, 'The Empty Hill', (g) => `The oldest streets in Ambry stood on the place where the dragon had lain, and the middle of them went down into it. Three houses on the edge still had somebody inside. You got two of them out. ${f(g, 'emptyWarn') === 'bells' ? 'Hilda went in for the third herself, and broke her leg, and everyone on her list lived.' : `${f(g, 'emptyLast') === 'chapel' ? 'Bastian Prins, the joiner,' : f(g, 'emptyLast') === 'widow' ? 'Aafke Bol' : 'Griet Zoet, the schoolmistress,'} was the third.`}`],
      ['storySisters', 70, 'Sisters', (g) => `Delia came south, and all three Harrowgates sat down at one table for the first time in nine years, over relief soup and Nerina Bassa’s drawing. The last valve has to be shut by hand and by ear, and Joan is the only one who can. Hilda read the drawing to the end and saw that the iron door on the way is barred from the inside. ${f(g, 'doorWord') === 'told' ? 'You told her to say so, and Delia threw a bowl at Joan, and they both laughed.' : 'You told her to leave it to Joan. Nobody told Delia.'}`],
      ['storyGreenSeam', 71, 'The Green Seam', () => 'You went down through the hollow with Joan and Ottilie, shutting the pipe behind you a collar at a time, to a cavern under the cathedral where the green comes out of the rock and every pit prop has acorns on it.'],
      ['storySpeakingTube', 72, 'The Speaking Tube', (g) => `Joan barred the door behind her and called the turns of the valve up a speaking tube, and Ottilie read them back. At thirty-six it stopped, and Joan asked you what the dial said. ${f(g, 'lastWord') === 'home' ? 'You told her it was shut. She thanked you for the lie and went on.' : 'You told her four.'} She turned it home, by ear. Joan Harrowgate did not come back up.`],
      ['storyJoanLeft', 73, 'What Joan Left', (g) => `She had left her plumb line on the bolt for Ottilie. Hilda couldn’t write the name in her book. ${f(g, 'deliaWith') === 'hilda' ? 'Delia took her a shawl, and sat with her.' : 'Delia took her chair to the place where Joan had been, and sat with her back to Hilda.'}`],
      ['storyCamp8', 74, 'Eighth Camp', (g) => `It was the first cold night in Ambry for forty years. ${f(g, 'joanName') === 'firm' ? 'You told Hilda to let the city blame the firm.' : 'You told Hilda to give the city Joan’s name, and the reason.'} In the night the Old Mother came back, stepping over the houses, and lay down in the hole in Cellar Row where she used to sleep. She wasn’t angry. She was cold.`],
    ],
  },
  {
    title: 'Act IX · The Hill',
    chapters: [
      ['storyFourWays', 75, 'Four Ways', (g) => `Ottilie worked it out: the Old Mother doesn’t make heat, she uses it. There were nine days of it left in the rock under her, and then she would get up and look for more, and in winter what’s warm in Ambry is fires and people. Truda Haverkamp, the Council that winter, sat four people round a table, and you found out what each had left out. The Corvo would kill her and live off the heat for a hundred years. The Sallows would take out the pipes and let her sleep, and Ambry would be cold. The Bassa would draw the green south to the Burnt Reach, which they’d already bought, and let her follow it. The Far Folk would give her the heart of the Long Quiet, and the ship would never rise again. ${f(g, 'wayLean') === 'open' ? 'You told Truda you didn’t know.' : 'You told Truda what you’d do, if it were only you.'}`],
      ['storyWendSpeaks', 76, 'Wend Speaks', (g) => `The Council would hear you if somebody said you could be believed. The Corvo’s clerk read out a list of everything that had gone wrong with you standing next to it, and then he asked Wend if you had ever lied to her. ${f(g, 'wendSpoke') === 'clean' ? '“No,” she said.' : f(g, 'wendSpoke') === 'asked' ? '“Yes,” she said, and that you’d asked her to keep it quiet.' : '“Yes,” she said, and that you’d told her to say so.'}`],
      ['storyHildaWanted', 77, 'What Hilda Wanted', (g) => `When Hilda was fourteen her father’s pit flooded, with twenty-nine men in it, and she found the letter in his drawer that had warned him. She bought the black book that week, and has tried ever since to be the one who counts the cost beforehand. Both hospitals had been carried down to Cellar Row, the only warm street in Ambry, and she was heating bricks against the dragon to put in the beds. She asked you what Joan would have done. ${f(g, 'hildaJoan') === 'warm' ? 'Look at those beds, you said.' : f(g, 'hildaJoan') === 'check' ? 'Check the sum, you said, and then check who wrote it.' : 'Ask you, you said.'}`],
      ['storyCityVotes', 78, 'The City Votes', (g) => `You spoke for ${({ corvo: 'killing her while she slept', sallow: 'giving the green back to her', bassa: 'letting her go south', heart: 'giving her the ship’s heart' } as Record<string, string>)[String(f(g, 'hillWay'))] ?? 'one of the four'}, and Ambry put its hands up in front of the dragon. ${Number(f(g, 'voteBy')) === 0 ? 'It was a dead tie, and Truda Haverkamp broke it.' : Number(f(g, 'voteBy')) >= 3 ? 'It wasn’t close.' : 'It was close.'}`],
      ['storyWayDown', 79, 'The Way Down', (g) => ({ corvo: 'The chains came up off the river gates, and old Cornelis Corvo went to sit by her, because he had never gone to look at a thing before he signed for it.', sallow: 'Two hundred Sallows walked in at the west gate with cuttings from the wood, and Ambry clapped them, and neither knew what to make of the other.', bassa: `The sluices were opened at the south end, and the ground went cold a street at a time. ${f(g, 'reachDeed') === 'given' ? 'Nerina Bassa signed the Burnt Reach over to the glassblowers who live there.' : f(g, 'reachDeed') === 'asked' ? 'The glassblowers told Nerina Bassa they wanted nobody to own the Reach, and she went to find out how to write that.' : 'Nerina Bassa kept the Burnt Reach, and promised to look after it.'}`, heart: 'Three thousand and eleven people sat in the keel hall of the Long Quiet and watched the light go out of its walls. Then they carried the heart down to Ambry, and the town stood up.' } as Record<string, string>)[String(f(g, 'hillWay'))] ?? 'Ambry got ready.'],
      ['storyUnderHill', 80, 'Under the Hill', (g) => `The rock lost three degrees in an hour. The Corvo had a deep engine lower than Joan’s valve, keeping four hundred houses warm, and the man who runs it, Benno Renzi, whistled up the speaking tube. His shift had found Joan, and put a coat over her. ${f(g, 'renziWord') === 'coat' ? 'You gave him her name, and he chalked it up.' : 'You told him to stop, for her sake.'} He wouldn’t stop. He had never shut an engine down without a chit.`],
      ['storyLastCut', 81, 'Hilda’s Last Cut', (g) => `Anybody with a long enough bar could have opened Joan’s valve again, so Hilda took a saw down to the seam and cut a yard out of her own pipe. ${f(g, 'hildaCut') === 'bled' ? 'You asked what Joan would have checked, and she let the steam off first, and nobody was hurt.' : f(g, 'hildaCut') === 'both' ? 'You took the other end of the saw, and you were both scalded, and not badly.' : 'You held the lamp, and she did it by herself, and lost the use of her right hand.'} Then she ruled a line through forty years of what Ambry owed for its own heat.`],
      ['storyOldMother', 82, 'The Old Mother', (g) => `${f(g, 'hillRoad') === 'deep' ? 'You went down through the iron door to the bed where she used to sleep.' : 'Hilda wrote Benno Renzi a chit, number 40,117, and you read it to him down the tube, and he shut the engine down.'} ${({ corvo: f(g, 'hillRoad') === 'deep' ? 'She died there, and nine men who would have had to do it went home.' : 'They killed her on Cellar Row. Four men died of it, and Cornelis Corvo was found in his chair with his hand on her nose.', sallow: 'The Sallows sang the only song they have about her, which is for getting babies off, and the green came up and took her down.', bassa: 'She followed the warm ground away down the coast to sleep on black sand, with Livia Kroes behind her on a salt cart.', heart: 'She lay down beside the heart of the Long Quiet, and you can hear it from the street.' } as Record<string, string>)[String(f(g, 'hillEnd'))] ?? ''}`],
      ['storyAccord', 83, 'The Ambry Accord', (g) => `Everybody with a stake in the Hill signed one sheet of paper, which says what was done and who shut it off. The key of the Hill ${f(g, 'accordKey') === 'council' ? 'hangs on a nail in the Council house.' : f(g, 'accordKey') === 'turns' ? 'goes round, a year in each house, with a cake.' : 'went down the Drop, in a sock.'} ${f(g, 'sennetSigns') === 'both' ? 'Sennet signed it twice.' : f(g, 'sennetSigns') === 'ship' ? 'Sennet signed with the ship’s people, the three thousand and twelfth.' : 'Sennet signed with the north.'} It’s on the soup table on Cellar Row.`],
      ['storyCamp9', 84, 'Ninth Camp', () => 'One more fire, on Cellar Row, with whoever had come this far. In the morning there was a letter from the moors on the north coast, where the King of the Counties, the Crown of Morrow and now Ambry have each put up a flag on the same river. The people who live there call it the Debatable Land.'],
    ],
  },
  {
    title: 'Act X · The Book of Names',
    chapters: [
      ['storyPacketHome', 85, 'The Packet Home', (g) => `Anna Ruys took you the whole way home, for once. On the quay at Stair, Hilda gave you her black book, with the name of everybody who ever died of the firm’s work in it, and asked you to take it to the Glass Kirk. The purser wanted to know what you were travelling for. ${f(g, 'packetFor') === 'bell' ? 'You said that you wanted to see if they’d mended the bell.' : f(g, 'packetFor') === 'home' ? 'You said that you were going home.' : 'You left it blank, and so he did too.'}`],
      ['storyHollinFord', 86, 'Hollin Ford', () => 'Dilly saw you first, and rang the flood bell about it. Nobody in the village knew that you’d been further than Ansbury. Then Pell said the river had gone down, in all that rain. Up at the bend you found out why. The Pit’s waste heap had slid right across it. It had been held up with cheap oak, with Aubrey Pryce’s P cut into the end of every prop. There was a lake behind it. You ran back and rang the bell.'],
      ['storyBigWater', 87, 'The Big Water', (g) => `You rang, and for a long time nobody came. Then sixty-three lanterns came down the hill. They were people you’d helped, from all over the Counties, and you told each of them where they were wanted. The water came over the square and up to the inn door, and you passed sacks in a line until it got light. ${f(g, 'bwLost') ? 'The Ford lost some sheep and a shed.' : 'The Ford lost a shed.'} It didn’t lose anybody.`],
      ['storyPryceLast', 88, 'Pryce’s Last Line', (g) => `The quick man next to you in the line was Aubrey Pryce. He’d brought back the bronze of the Ford’s old bell, which Bram had sold him for thirty-one marks, and a list of what everything he did had cost. Bram cast the bronze into letters, and they went on a stone by the bridge. The last line on it’s yours: “${({ lanterns: 'Sixty-three lanterns', came: 'They came', bell: 'The bell rang all night' } as Record<string, string>)[String(f(g, 'stoneLine'))] ?? 'They came'}.” ${f(g, 'pryceStays') === 'no' ? 'The Ford sent Pryce the bill for the Pit’s new props, and sent him home.' : 'Pryce is staying, to knock on every prop in Sallow Pit.'}`],
      ['storyGlassKirk', 89, 'The Glass Kirk', (g) => `Everybody brought a book. There was Hilda’s, and Holmsey’s register, and the roll of Northgate, and the Crossing Roll from the ship. Sela Orme started a new one to go with them, and asked whose name went first. ${({ joan: 'You said Joan Harrowgate’s.', tom: 'You said Tom Aske’s. He was thirteen.', gannet: 'You said the crew of the Gannet.', next: 'You said whoever came in next.', blank: 'You left the line blank.' } as Record<string, string>)[String(f(g, 'firstName'))] ?? ''} In the old volume Joan had put her own name down, years ago, and hadn’t said what for. ${f(g, 'hildaTold') === 'yes' ? 'You wrote and told Hilda.' : 'You left it where Joan left it.'} Then you put yours.`],
      ['storyCount', 90, 'The Count', () => 'You cut a stroke on the back of the stone with everybody else. There was a fire in the square that evening, and everyone who’d come this far was round it, and they’d kept the bench for you. In the morning there was a new line on the travellers’ board. That’s the end of this story. There’s a letter in your coat, and it can keep until after breakfast.'],
    ],
  },
];

/** The world's rules and facts in plain words: [shown once this chapter's quest is done, the line]. */
const KNOWN: [string, string][] = [
  ['storyNotice', 'The Charter governs the Counties from Ansbury. It owes forty thousand marks for paving the Turnpike. Harrowgate & Daughters bought that debt for twelve thousand, and every toll goes to Harrowgate first.'],
  ['storyNotice', 'Star crystal is what falling stars leave behind. It is the lightest hard thing there is, and it pulls upward. Shipwrights and cranesmen pay well for it.'],
  ['storyMossgate', 'The arches at Ketley are moorings. Their builders tied their fields to them so the ground wouldn’t go up.'],
  ['storyCrown', 'The rock over a body of crystal is the cap. It holds the ground down. Take it off and the ground rises: a span for every three feet of cap.'],
  ['storyCrown', 'About eight hundred years ago, the builders took the cap off Gallows Knap. A field went up into the sky with forty-one people on it.'],
  ['storyStar', 'The Weatherholms, the islands floating over Scarth, are those fields. The crystal in them keeps them up.'],
  ['storyStar', 'The Glass Kirk stands on the biggest body of crystal anyone has counted. Strip its cap and the floor of the whole valley could lift.'],
  ['storyLift', 'Shard jellies and Old Glass are animals that live in the crystal. They come up when it is opened.'],
  ['storyDrop', 'Take crystal out of a floating isle and it sinks. Thirty baskets would have brought the big isle down.'],
  ['storyRegister', 'Holmsey calls star crystal “the white”. Dig the white out from under ground and the ground sinks: that is how Holmsey drowned.'],
  ['storyLoads', 'The Kirk’s floor is thin slabs of Holmsey’s white, set in lead on solid rock. Slabs that thin pull too little to move anything.'],
  ['storyRegister', 'Since Harrowgate cracked the cap under the Kirk, the white along the whole seam has begun to lift. That is why Holmsey is coming back up.'],
  ['tdCallis', 'The black is star crystal that lay under great weight for so long it turned dense. The white lifts; the black holds down.'],
  ['tdCallis', 'Callis’s towers stand on white, which keeps them light enough to build so tall, with black keystones to keep them level. When the Assembly dug vaults under the plaza and took the rock off the white, the towers began to lift.'],
  ['tdHeld', 'The Held are Morrow’s walking dead. The old kingdom buried its dead on white and laid black over them. Lie on white for centuries and the white gets into your bones; take the black off, and what it has got into gets up and walks.'],
  ['tdHeld', 'Black laid back on a barrow puts its dead down again.'],
  ['storyWalked', 'The diggers’ carts spilled white dust over the farm graveyards on the way south. That is why some of the dead rose from graves that never had black on them.'],
  ['storyCountingFloor', 'The Charter’s debt now belongs to the Assembly of Callis. Harrowgate sold it on, on papers signed by the Charter’s Speaker.'],
  ['storyPryceTruth', 'Callis owes the banks of Ambry, in the south. All of them called in their loans in the same week. Nobody yet knows why.'],
  ['storyStair', 'The Old Mother is a dragon. She slept under the Hill at Ambry for three hundred years. She is awake now, and lies on top of it most nights.'],
  ['storyStair', 'Her brood, drakes the size of cart horses, follow her and burn what she flies over. Stair’s fishers call them crows.'],
  ['storyStair', 'The Sallows are the forest people of Serra’s west: tall, long-lived, quiet. Wend is one of them.'],
  ['storyLight', 'Sennet is one of the star folk, the few elves in the Counties and Morrow. Each was found as a child near a star fall, and none of them knows where they came from.'],
  ['storyLanding', 'The elves call themselves the Far Folk. They crossed the dark between the stars in the Long Quiet, a ship they grew rather than built, and she has come down on the downs above Stair.'],
  ['storyCrossingRoll', 'The star folk are the Far Folk’s soundings: small boats sent down ahead of the ship to look for the green, most of them lost. Sennet came down in one at six years old.'],
  ['storyCrossingRoll', 'From out between the stars there is a green light under Serra, like a lamp in a window. It flared last spring. A thousand years ago one of the Far Folk’s ships went down toward it and was never heard from.'],
  ['storyWarmGround', 'Ambry’s springs ran at blood heat for two hundred years. Since the Corvo’s pipe went down under the Hill, they have run hotter every month, and the pipe knocks like a slow heart.'],
  ['storyWarmGround', 'The Old Mother woke because the Corvo drew the heat out from under the Hill to sell to the forges.'],
  ['storyWardens', 'The wardens chained the Old Mother to the Hill on the four rings round Saint Ilse’s drum, and she went to sleep. The Corvo paid to have those rings reset the summer they put the pipe in.'],
  ['storySallowWood', 'The Sallows keep a writing about the Hill, cut in an oak that is older than Ambry. They can all read it but for the first thing on it, which is a shape nobody knows.'],
  ['storySallowWood', 'The Hill Works mean to run a second line of pipe eleven miles west, to the middle of the Sallow Wood, where the green lies hotter than it does under the Hill and is rising.'],
  ['storyCanePitch', 'A pipe doesn’t make heat. It moves it. What the Corvo’s old pipe took from under Ambry it let out under the Cane Coast, for forty years, and the cane there grows back overnight.'],
  ['storyWarmGlass', 'The Long Quiet’s warm glass drinks heat and gives it back, which is how the Far Folk crossed the dark alive. Broken, it only drinks.'],
  ['storyWarmGlass', 'The green under Serra is star crystal that has been kept warm. It has stopped wanting to rise and started wanting to grow, and dead wood near it comes into leaf.'],
  ['storyEmptyHill', 'The old town of Ambry stands over the hollow where the dragon slept. The heat was what held the roof of it up.'],
  ['storyCamp8', 'The pipe under Ambry is shut for good, and the green has stopped rising. The Old Mother is lying in the Drop, in Cellar Row, because it’s the last warm place in the south. It is getting colder.'],
  ['storyFourWays', 'The Old Mother doesn’t make heat. She takes it in and uses it, and when the ground under her is cold she has to go and find more.'],
  ['storyFourWays', 'The heart of the Long Quiet kept three thousand people warm all the way across the dark. A ship that gives up its heart never rises again.'],
  ['storyHildaWanted', 'Hilda Harrowgate’s black book has the name of everyone who has died of the firm’s work. She began it at fourteen, with twenty-nine men from her father’s pit at Nether Hallow.'],
  ['storyUnderHill', 'The Corvo dug under the Hill from the other side, lower than Joan’s valve, and kept an engine there that nobody had been told about.'],
  ['storyLastCut', 'The Hill’s pipe has a yard missing out of the middle. Nobody can turn it on again, and nobody in Ambry owes anything for heat.'],
  ['storyCamp9', 'The Debatable Land is the moor country on Serra’s north coast. Three crowns say that they own it.'],
  ['storyHollinFord', 'Aubrey Pryce sold cheap oak props to half the pits in the Counties, with a P cut into the end. They don’t last. The ones at Sallow Pit let its waste heap slide into the Wend.'],
  ['storyPryceLast', 'The Ford’s old bell was never stolen. Bram Tolley sold it to Pryce. Its bronze is in the letters on the stone by the bridge now.'],
  ['storyGlassKirk', 'The Glass Kirk keeps a book of names. Anybody can put one in it, and say what for, or not.'],
  ['storyLetterCredit', 'The Hill Works lay pipe under the Hill at Ambry, to sell hot water up out of the ground to the forges. Every bank in Ambry called in its loans in the same week to pay for it.'],
];

/** The short version: what the story is about so far, in two or three sentences. */
function shortVersion(g: GameApi): string {
  if (done(g, 'storyCount')) return 'It’s over, and you’re home. Hollin Ford flooded, and you rang the bell, and sixty-three people came down the road with lanterns. What happened in the Counties, in Morrow and in Serra has all been written down in the Glass Kirk, and your name’s in there with it.';
  if (done(g, 'storyBigWater')) return 'The Wend came down on Hollin Ford in the night, and sixty-three people came to the bell. Nobody died. Now there’s a stone to put up, and a book of names to take to the Glass Kirk.';
  if (done(g, 'storyPacketHome')) return 'You’ve come home to Hollin Ford, where you started, with Hilda Harrowgate’s book of the dead in your bag. It hasn’t stopped raining, and the river’s gone down, which it shouldn’t.';
  if (done(g, 'storyCamp9')) return 'The Hill at Ambry is settled. The pipe is cut, the debt that brought you south has been struck out, and what happened to the Old Mother is what the city voted for, after listening to you. It’s all on one sheet of paper on a soup table. There’s a letter in your coat from the north coast, and it can wait until you’re ready.';
  if (done(g, 'storyCityVotes')) return 'The Old Mother of Serra is asleep on a ruined street in the middle of Ambry, using up the last warmth in the ground, and when it’s gone she’ll go looking for more. The city has voted on what to do about her. Now it has to be done.';
  if (done(g, 'storyCamp8')) return 'The pipe that drew the heat out from under the Old Mother is shut. It cost part of the old town, and Joan Harrowgate, who turned the last valve by ear. The dragon has come back to the place where she slept and lain down in it, and she’s cold, and so is the city. Somebody has to decide what happens to the Hill.';
  if (done(g, 'storyWarmGlass')) return 'The Corvo bought a broken piece of the Far Folk’s ship, whose glass drinks heat, and used it to pull so hard on the ground under Ambry that there’s nothing holding the old town up. The pipe can only be shut from the bottom.';
  if (done(g, 'storyCanePitch')) return 'The pipes under Ambry take heat out of the ground the dragon slept on and let it out under the Cane Coast, where the cane has grown for forty years on it. Hilda owns the pipes now, and keeps them running because two hospitals and forty forges have no other heat. The Old Mother is awake in the south, and the ground knocks at night.';
  if (done(g, 'storySallowWood')) return 'The Corvo’s pipe drew the heat out from under the sleeping dragon until she woke, and the wardens chained her to the Hill. That same night every spring in the Sallow Wood went hot. The Sallows have let you into the wood to look at the oldest writing there is about the Hill.';
  if (done(g, 'storyWardens')) return 'The Corvo’s pipe drew the heat out from under the sleeping dragon until she woke, and the wardens of Saint Ilse have chained her to the Hill, and she sleeps. It worked. Nobody yet knows why it worked, or why the pipe under the cathedral knocks faster since.';
  if (done(g, 'storyWarmGround')) return 'The banks of Ambry called in every loan they had to pay for pipe under the Hill, and the pipe drew the heat out from under the sleeping dragon until she woke. Something else has come down to Serra too: the Far Folk, whose ship crossed the dark toward a green light under this land.';
  if (done(g, 'storyLetterCredit')) return 'The banks of Ambry called in every loan they had in the same week to pay for pipe under the Hill, the spring the dragon under it woke. Something else has come down to Serra too: the Far Folk, whose ship crossed the dark toward a green light under this land, and who lost one of their own here, sixty years ago, as a child.';
  if (done(g, 'storyLight')) return 'The banks of Ambry called in every loan they had in the same week, and the debt the Charter ran up has squeezed someone at every step. You have followed it south to Serra, where the dragon under Ambry is awake and her brood burned Stair the morning you landed. The night after, something that wasn’t the dragon came down out of the sky.';
  if (done(g, 'storyCamp6')) return 'A debt the Charter ran up paving a road has passed from hand to hand, from Harrowgate to the Assembly of Callis, and every holder has squeezed someone harder to pay it: the toll carts, the floating isles, the drowned parish, the dead of Morrow. Behind Callis stand the banks of Ambry, who called in everything at once. Hilda and Joan have gone south to find out why, and a cloud sits over Ambry that no captain will sail into.';
  if (done(g, 'storyCamp4')) return 'Harrowgate’s buyer sold Callis black to hold its towers down, and the black came off the graves of Morrow’s dead, who got up and walked. The voyage that started it was signed off by the Charter’s own Speaker. Now the dead are walking south, and someone else is still stripping barrows.';
  if (done(g, 'storyCamp3')) return 'Taking star crystal out of the ground moves the ground: the Kirk floor lifted, the isles sink when their crystal is taken, and Holmsey drowned when its crystal was carted away to build the Kirk. Harrowgate is in all of it, and someone in your own camp has been telling Harrowgate where you go.';
  if (done(g, 'storyCamp2')) return 'Harrowgate was cutting the crystal that keeps the Weatherholms in the sky, from an old count Ilse sold them years ago. You stopped it before the big isle fell. The isles are the old builders’ fields, and their last nine climbed down to warn everyone else.';
  if (done(g, 'storyCamp1')) return 'The Charter owes Harrowgate a debt it can’t pay, and Harrowgate offered to take the crystal under the Glass Kirk instead. You showed the Charter what happens when crystal loses its cap: the ground goes up, as it did at Gallows Knap eight hundred years ago. The Charter has decided, and you’re on the road again.';
  if (done(g, 'storyNotice')) return 'The Charter owes Harrowgate & Daughters forty thousand marks and means to pay with the star crystal under the Glass Kirk. Ilse Blewitt warned that the old arches at Ketley show why that is dangerous. You are finding out what she meant.';
  return '';
}

export interface StorySoFar { short: string; known: string[]; acts: { title: string; chapters: { n: number; title: string; text: string; quest: string }[] }[] }

export function storySoFar(g: GameApi): StorySoFar {
  const acts = ACTS.map((a) => ({
    title: a.title,
    chapters: a.chapters.filter(([q]) => done(g, q)).map(([quest, n, title, r]) => ({ n, title, text: r(g), quest })).filter((c): c is { n: number; title: string; text: string; quest: string } => !!c.text),
  })).filter((a) => a.chapters.length);
  return { short: shortVersion(g), known: KNOWN.filter(([q]) => done(g, q)).map(([, t]) => t), acts };
}
