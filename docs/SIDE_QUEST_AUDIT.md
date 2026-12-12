# Side quest audit (2026-12-10)

The owner, 2026-12-10: "sidequests in the game need to be on the level a some witcher 3 storylines how they feel
like their own engaging story and can be long or short it depends." The bar is "Side quests: their own stories" in
docs/NARRATIVE_STYLE.md. This grades every side quest in the game against it (OWED 4φ).

**284 side quests graded: 84 A, 125 B, 75 C.** Every QuestDef in src/data/content and src/data/quests.ts without a
`story:` field, in three parts read by three readers (so a region can appear in more than one part). The third reader
graded hardest (14 A of 117); its C grades are still worth reading as Bs that need the most.

## What the three readers agree on

- **Choices rarely land outside their own quest.** Most flags are read only in their own file; the after-line of
  the giver is often the whole consequence. The exceptions (Ambry, the Corvo Job, the Collegium, the Company,
  hwWat, crCart, rwPage, lampEnd, hgProps, kyCount, bellFire, otCroup) are the pattern to spread.
- **Kill counters as the opening or as filler**, before the story starts: Black Flag's three in a row, Fisherman
  Dave's fifteen, and a dozen more. A fight belongs where the story comes to blows.
- **The same choice keeps coming back**: truth or a kind lie (eight times in one part alone).
- **Endings on a reward toast**, not a person, in a handful (coWeight, coSalt, awKegs, awHours).
- **Errands that belong together sit apart**: the same family, fraud, ship or grudge spread over three or four
  quests that never meet. The "Fold together" lists below are the rewrite plan.
- **Greenwake, the first region new players see, has the most C grades**, its seven festival quests built from one
  template. It is the first region to rewrite.

## The order of work

1. **Fix the bugs the readers found** (done 2026-12-10, except the Liftwick Martas and the Tobins, left for the region rewrites; two claims were wrong: Cragsby's inn is the Coiled Rope, and "L. Gisborne" is Linnet) (part 02's "Faults noticed in passing" and part 01's continuity list): quests
   that can't be finished or say the wrong thing (Prize Crew's clerk, Under Seal's 'amos' stage, The Calf in the
   Bay's orphan stage, Short Measure's Josh, Hugh's dismissed line, Alf's wight), wrong names and ages.
2. **Rewrite region by region, the first hours first**: Greenwake, then the Crown Road, then Saltwind and Gullmouth,
   Verandah, the Keys, and on through the Counties and Morrow. In each: fold the errands that belong together into
   one story, give every B its missing piece, and make at least one choice in the region read in another quest.
3. **Name clashes** fixed as each region is rewritten (the lists below).
4. Each batch through the quest walker, the morality check, What's New and Help, and played through, then pushed.

The **Best five** lists are the models: tpCurve, vhRope, gwPost, shRing, hwShort; gwMart, rdCisterns, bellPrice,
rdRedDog, rdRain; the Moot chain, crPage, sbBowden, twFirst, tlTurf.

---

## Side quest audit, part 00

This audit grades the side quests in the 40 files listed in `sq-part-00` against "Side quests: their own stories" in `docs/NARRATIVE_STYLE.md`.

- **What was graded:** 75 quests, every QuestDef in those files without a `story:` field.
- **Grades:**
  - **A:** at the bar.
  - **B:** good bones, but missing a turn, a choice that lands, or a human last beat.
  - **C:** an errand with a story painted on.
- **Line numbers:** each `file:line` points to the line of the QuestDef.
- **Paths:** all files are in `src/data/content/`.

**Totals: 30 A, 33 B, 12 C.**

### Ambry and the Corvo Job (`hill`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| baHeat | Too Hot to Bear | ambryBaths.ts:200 | quest | rewritten 2026-12-12, to regrade | Sander simply tells you the cistern was sold to the Rose House. The paid/shared choice is a bribe against a threat, not a choice between reasonable people, and its flag is read only inside the quest. |
| dyGreen | The Green Thursday | ambryDyers.ts:231 | quest | A | Wout fouled the river under a Corvo rush order, and the private/public choice costs something either way. It lands in the Corvo Job's barge price and in Tibbe's and Femke's lines. |
| fbDog | The Dog at the Last Mile | ambryFarBank.ts:237 | quest | rewritten 2026-12-12, to regrade | The turn is good (the drover was crimped), but you reach it through a chain of witnesses who each name the next. The giver has no stake, "split" is plain villainy, and the Corvo Job reads only that the quest is done. |
| agPumpkin | The Thirty-First Pumpkin | ambryGardens.ts:248 | quest | rewritten 2026-12-12, to regrade | It is funny and ends on a person, but it is a student prank from start to finish, with no turn, and it lands only locally. |
| pnClock | Two Minutes Fast | ambryPiazza.ts:285 | quest | A | The clock is set fast so debtors can be charged a "toll". The truth/lie choice decides whether Ruys lends the key in cjKey, and Fenna, Piet and Lapo remember it. |
| shRing | A Nod Is a Bid | ambryShambles.ts:235 | quest | A | The auction is a set piece, and Baart's side is reasonable. Each of the three outcomes (still, bought, ran) costs something and lands with Gerrit and Baart, and Mirte gets the last beat. |
| tpCurve | The Founder's Curve | ambryTop.ts:220 | quest | A | The error is Master Wolder's own, made as a nineteen-year-old journeyman, and you prove it from the cord, the drawing and the book. Three choices land with four people. |
| unLadder | Booked Until Spring | ambryUniversity.ts:213 | quest | A | Varde's lectures are copied from Agathe Roon, and there are two routes to proving it. Matthijs's named/unnamed choice lands: Varde goes, the book is reprinted, and Wilma's lines change. |
| weShort | Three Ells Short | ambryWeavers.ts:228 | quest | A | Ploeg stretches his cloth to pay a Corvo debt. Quiet or named costs either fifty looms or the seal, and lands in the Corvo gown price and in Aletta's and Dolf's lines. |
| cjChart | What Was in the Vault | corvoJob.ts:275 | quest | A | The green-seam chart and the warm stone pay off the heist. The gazette/bassa/kept choice lands with Fenna and in the Gazette. |
| cjPlan | The Corvo Job | corvoJob.ts:290 | quest | rewritten 2026-12-12, to regrade | A recruitment talk that completes the moment it opens: no task, no turn, no choice. |
| cjKey | Wax and a Key | corvoJob.ts:299 | quest | rewritten 2026-12-12, to regrade | It reads pnClock well, and Nico's fountain stunt is fun, but the key is got exactly as planned, with no turn. |
| cjPlans | The Builders' Book | corvoJob.ts:313 | quest | A | Abel's forty-year secret, a night at the press printing the Gazette's list of named debtors, and Marjolein's favour carried over from fbDog. |
| cjBoat | Blue Water | corvoJob.ts:329 | quest | rewritten 2026-12-12, to regrade | Logistics whose only payoff is reading dyGreen. Nothing goes wrong, and nothing is learned. |
| cjCloth | Four Gowns | corvoJob.ts:343 | quest | rewritten 2026-12-12, to regrade | Ploeg's price reads weShort, and Pim's gown (or Lapo walking home in a towel) is a good beat. The rest is fetching. |
| cjRota | The Night Rota | corvoJob.ts:358 | quest | A | Three ways in: cards, drink or kindness. Paying Stam's debt before he is named at the cross is what puts him on the door that night. |

### Verandah (`verandah`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| awKegs | Two Kegs Short | awschitzMore.ts:99 | quest | rewritten 2026-12-11, to regrade | An inventory errand (the gunner borrowed powder for drill) with terse notes ("Pellow was reported."), and it ends on a docket, not a person. |
| awHours | The Cutter's Hours | awschitzMore.ts:118 | quest | rewritten 2026-12-11, to regrade | Looking over the boat and the Grace Vyvyan choice are good, but it only sets up the Ambrose Garland plot, never lands, and ends on "Here, for your eyes". |
| fgFeet | Feet First | fightersGuild.ts:172 | storyline | rewritten 2026-12-11, to regrade | Kill four footpads and report. |
| fgLights | Wreckers' Lights | fightersGuild.ts:196 | storyline | rewritten 2026-12-11, to regrade | Kill four wreckers and find a note about a clerk you never meet ("The clerk's gone"). It repeats the wreckers of the same headland in awHours and dlQuest. |
| fgWord | The Guild's Word | fightersGuild.ts:209 | storyline | rewritten 2026-12-11, to regrade | The king/free choice is real, but it all happens in one conversation, and Ancrum's retirement gets no scene. |
| gorDrew | The Grandson | gorranMore.ts:91 | quest | rewritten 2026-12-11, to regrade | The turn is good (Drew bet his grandmother's rent on himself), and Agnes's "I put the beef on his eye" is the right last beat. But it is a chain of people who tell you where to go next, with nothing to look at, and the choice is heard only in Agnes's after-line. |
| gorGlass | Fight Night Glass | gorranMore.ts:104 | quest | rewritten 2026-12-11, to regrade | Pick up four lots of glass and hand them to the reeve. The soaked betting slip for Saturday is a thread to Drew that the quest never pulls. |
| vhRope | The Rope on the Step | hangmansHouse.ts:87 | quest | A | The knot (seven turns, not thirteen) and the prints tell you who did it before anyone says. Both men are reasonable, the Honest path makes Thomas say what he never said, and the king strikes Will Angove's name from the roll. |

### Saltwind (`saltwind`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| fgChapter | The Gullmouth Chapter | fightersGuild.ts:187 | storyline | rewritten 2026-12-11, to regrade | Ancrum gives the turn away before you sail, and Jory confesses the moment he is asked. The human beat at the end is good. |
| dlQuest | The Red Lamp | daejon.ts:250 | storyline | A | Twelve parts that build on each other: the red glass, Morvah's bind, the fish-basket file, the escape, the reeve, and a companion at the end. Two weak spots: the wait of eight quests is close to padding, and the 'law' and 'his' endings read almost the same. |
| coDues | Dues | company.ts:338 | storyline | rewritten 2026-12-11, to regrade | A chain of informants (Varcoe, then Teague, then Osmund) tells you each next step. The choice does land, in coReckoning. |
| coHen | The Black Hen's Other Owner | company.ts:422 | storyline | rewritten 2026-12-11, to regrade | Two stops that confirm C.F., which the chapter has already implied. The Black Hen is also the raider you sink in gullMargery, and neither quest knows about the other. |
| fdQuest | Fisherman Dave | fishermanDave.ts:456 | storyline | B | It ends on two people, and Walter's bread-and-minnows scene is good comedy. But it has no choice, fifteen kills and five fish "anywhere" are padding, and the Cursekeeper has no setup before he is on the road. It is written to the owner's brief (docs/briefs/fisherman-dave.md), so changes need the owner. |
| rwPage | A Page Goes Missing | gullmouthRopewalk.ts:81 | quest | A | The "easy" test is carrying a boy's theft record so it can be used to blackmail his mother, and Silas will read it to you if you ask. Nell/burn/watch each cost something, and the watch choice shuts the Cellar's door for good. |
| gullNell | Nell's Father | gullmouthSide.ts:94 | quest | A | Amos turns out to be Nell's father, and he asks you to tell her he is dead. All three answers are reasonable, and each ends on Nell; the 'asked' answer pays for honesty "Nobody does that down here." |
| gullMargery | The Margery's Bell | gullmouthSide.ts:106 | quest | rewritten 2026-12-11, to regrade | The log and the polished bell are real clues, and Nessa's "Bowden's mother still sets a place" lands. But there is no choice, and six men known to be alive in Saltpenny are left there. |

### Crown Road (`crownroad`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| colVolume | Volume Ten | collegium.ts:256 | storyline | rewritten 2026-12-12, to regrade | A strong turn (the isle's drift printed as "nil"), but what you choose to tell Gilby is never stored. |
| colPages | The Thirty Pages | collegium.ts:263 | storyline | A | The clue is in the world, and Marchbank's twelve-year secret comes out of it. It lands at the Sitting, with the Waits in the gallery. |
| colFigure | A Span for Three Feet | collegium.ts:270 | storyline | A | The gauge you measure and Crewe's bribe. The choice lands at the Sitting. |
| colSitting | The Licence | collegium.ts:277 | storyline | A | The payoff, with options opened or shut by your earlier choices. |
| coWeight | The Clerk's Window | company.ts:254 | storyline | rewritten 2026-12-12, to regrade | The leaded weight is found by looking, and the choice changes the letter in chapter IV, but it ends on a reward toast. |
| coReckoning | The Reckoning | company.ts:655 | storyline | A | How much proof you bring changes the scene. Three destinations, and lasting changes to Avis and Constance. |

### Saltpenny (`saltpenny`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| coSalt | Saltpenny Keeps No Book | company.ts:497 | storyline | rewritten 2026-12-12, to regrade | A sharp turn (Constance sent you to find out what you know) that lands in VI, but it ends on a toast. |

### Callis (`callis`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| coBonded | Bonded | company.ts:559 | storyline | A | The fire choice comes once and is final. Gilbert dies, Jordi lives or dies, and replacement clerks appear afterwards. |
| clGauge | A Finger and a Half | callisSide.ts:144 | quest | A | The filed plate, the key list and the brass dust on the gloves, and Bernat's reasoning is fair. One gap: `callis.ts` READING still gives the Morning Tower 'a finger and a half' after the plate is recut. |
| clNet | Rosa's Net | callisSide.ts:159 | quest | rewritten 2026-12-12, to regrade | Kind, the afternoon of knotting is lovely, and the mark choice lands (Pep came home). But there is no turn, and the hemp is a fetch of three. |

### Bright Coast (`bright`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| tdJoan | Numbers, Not Adjectives | callis.ts:291 | quest | rewritten 2026-12-12, to regrade | It reuses the main chapter's three gauges and then a letter, with no turn and no choice. Joan's last line is the only beat. |
| callisLetters | Off the Constant | callis.ts:307 | short | rewritten 2026-12-12, to regrade | Three deliveries with one-line replies that hint at trouble (Northgate shut, skyfarms rising, 400 pins). Good world texture, no story. |
| cbPot | The Feast Pot | feastPot.ts:83 | quest | A | Montse can't taste and hides it, and the truth/kindness choice ends on her. Padding to cut: the leg of fetching two things and killing three jackals. |

### The Keys (`keys`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| bfArticles | Under the Black Flag, I: Sign the Articles | blackFlag.ts:141 | storyline | rewritten 2026-12-12, to regrade | A prologue: sign a book and report. |
| bfMary | II: No Quarter | blackFlag.ts:150 | storyline | rewritten 2026-12-12, to regrade | Kill three wreckers, then good clues in the flag and the log, but no choice. |
| bfLady | III: The Grey Lady | blackFlag.ts:163 | storyline | rewritten 2026-12-12, to regrade | Pip, then Jory, then kill three, then the articles, with no choice. It is the second of three kill-three fights in a row. |
| bfMaroon | IV: Marooned | blackFlag.ts:180 | storyline | rewritten 2026-12-12, to regrade | Nan's betrayal is a strong turn, but nothing foreshadows it, and she is exiled off-screen without the confrontation she is owed. |
| bfVote | V: The Captain's Vote | blackFlag.ts:197 | storyline | A | The table, the duel in the Cockpit, a three-way judgement (gallows, marooned, careen) and Bess retiring. |

### Amberwold (`amberwold`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| bwLend | The Lending Chest | branchleyMore.ts:67 | quest | rewritten 2026-12-12, to regrade | Prints in the world and Nye the refugee as the turn, with three choices, but it is short and lands only with Mags and Nye. |
| awDark | The Dark Mile | darkMile.ts:138 | quest | A | The posts are the clues, the chandlers didn't know, the 'deal' option is reasonable, and it ends with Wat standing up. Two fixes: you walk the posts twice (look, then tallow), and 'cut' pays 600 against 420. |

### Greenwake (`greenwake`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| cpRoad | Why the Cockerel Crossed | cockyRoad.ts:82 | quest | rewritten 2026-12-10, to regrade | A delightful minigame with a funny ending (the chicks sent by carter), but nothing to decide. |
| firstDay | First Day in Hollin Ford | firstDay.ts:125 | quest | rewritten 2026-12-10, to regrade | A tutorial checklist by design; Davy has charm. Grade it as exempt, or give it one small turn rather than rewriting it. |
| crAmends | Salt Back | hagwormSalt.ts:180 | short | rewritten 2026-12-10, to regrade | It is the right coda for crCart, and Ada's "since my husband, and he was lying" is the best line in it, but the task is just to bring a hundred marks. |

### Greywaste (`greywaste`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| gwRing | The Ring of Black | coldRing.ts:85 | quest | rewritten 2026-12-12, to regrade | A strong image and three reasonable choices, but no turn: "A.P." on the cart points at Pryce and nothing follows it. It also has a kill-three of the Held, and Wat Aske never appears. |
| gwGround | Grey Ground | greyGround.ts:80 | quest | rewritten 2026-12-12, to regrade | The plot/dug-ground choice is between two good ideas, and the seed jar ("Somebody meant to come back for it") is the right detail. But it is a fetch of three items plus three damps, with no turn. |
| gwFen | Will-Lights on Wyke Fen | greywasteMore.ts:130 | quest | A | You follow Hob's chalk to find him ("lights ahead, keep left"), and he isn't lost: he won't leave. Home, map or lamp are all fair, and Meg's after-lines ("half a son is worse than none") land each one. |
| gwPost | To Be Called For | greywasteMore.ts:146 | quest | A | A mail round that turns into writing to a dead digger's mother for a man who can't read. The truth/north/tag choice is between kindnesses, and Wat's "Put that he sang. He couldn't sing. Put it anyway." is the bar. |

### Held (`held`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hkBess | Bess | fellBess.ts:73 | quest | rewritten 2026-12-12, to regrade | Prints and blood as clues and a reasonable down/stay choice, but no turn. Two bugs: Wilf's NPC speaks the grandson's 'down' line ("Grandad's down in the town with us"), and 'stay' promises hay-carrying that never happens. |

### Vikings (`vikings`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| dmQuest | On Her Word | disa.ts:227 | storyline | A | Your own question uncovers that Bjarke sold her out. Three endings, and it closes on Disa putting her hoops in. |

### Gannet Cliffs (`gannet`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| cgHook | The Nameless Hook | cragsbyMore.ts:139 | quest | A | The landsman's knot, Ewan's silence, and the surveyor's plan to blast the stack. Three choices: hook, book, burn. |
| cgWall | Through the Wall | cragsbyMore.ts:154 | short | rewritten 2026-12-12, to regrade | Kill four boars, mend a wall. |
| cgEggMoney | The Egg Money | gannetEggs.ts:103 | quest | rewritten 2026-12-12, to regrade | Four strong choices, and Morwen's report on Loveday is the right last beat. But Morwen names Petroc at the start ("I'm saying both things"), so finding him confirms rather than turns, and the robbers are a kill-three. |
| cgRing41 | Ring Forty-One | gannetEggs.ts:116 | quest | rewritten 2026-12-12, to regrade | A real turn (the gannets are drowning in Callis long nets) and a three-way choice. But you only carry a letter between two men, there is nothing to look at, and the choice never shows up again past Noah's reply. |
| cgRings | Brass Rings | gannetMore.ts:114 | quest | rewritten 2026-12-12, to regrade | Ringing the birds is a good hands-on task with three distinct toasts, and Jenkin's grievance about credit is fair. But there is little turn, and Ring Forty-One never reads which name went on the rings. |
| cgFigure | What the Sea Brought | gannetMore.ts:122 | quest | A | You look at the figurehead and read "Llum de Callis" yourself. Kitty and the Pascoe children are both in the right, and even Morwen can't choose. Kitty's after-lines (the lamp in its hands; twenty marks given back) carry it home. |

### Hagworm Wood (`brambledeep`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hwClamp | The Collier's Night Off | hagwormColliers.ts:118 | quest | rewritten 2026-12-12, to regrade | A night watch (turves, three vents, sleeping in the hut) is a welcome change of activity, and the cake wrapped in the veil is the right ending. But nothing turns and nothing is chosen. |
| hwWat | Bound | hagwormColliers.ts:138 | quest | A | Jethro isn't the man Wat thinks ("Four winters, and he never asked me for a blanket"). Run or ask both land: Wat turns up on Gullmouth quay as a ship's boy, and Jethro keeps the letter with his name spelled wrong. |
| hwShort | Short Count | hagwormMore.ts:231 | quest | A | You count the stacks yourself, the carter admits what he signed, and it opens onto Pryce and No. 1 Drift. All three choices cost something and land (Delia's line reads hgProps, and Sefton cuts the extra oaks). One line needs fixing: "Thirty-six marks a load... Twelve on every load" does not match the four props. |
| hwSpore | Spore Season | hagwormMore.ts:256 | short | rewritten 2026-12-12, to regrade | Kill six jellies. The good joke (Sefton can hear a cough through canvas but not a tree fall) is in the wrong quest. |
| hwBrothers | What Sefton Can't Hear | hagwormMore.ts:267 | quest | rewritten 2026-12-12, to regrade | Pell already knowing, and the slate, are a lovely human ending. But it is a two-stop delivery with no choice. |
| crCart | The Hollin Ford Salt | hagwormSalt.ts:163 | quest | rewritten 2026-12-12, to regrade | Its strength is the choices: six ways to answer, Jem's mid-watch offer, and Ada remembering you at home. But it stays a guard job with three footpads, with no turn, and the robber options are villainy rather than a dilemma. |
| hwHen | The Hen Money | hagwormSide.ts:113 | quest | A | It starts from a note found in the oak, has a gentle stake in Ide paying her father's debts, and offers two good answers (pay or put it back). It ends on "Paid. I.M." going into Ruth's tin, which keeps it warm, not grim. |
| hwFly | Where Fly Went | hagwormSide.ts:127 | quest | rewritten 2026-12-12, to regrade | The trail is read by looking, and Fly coming home on three legs is the right image. But it is find-and-kill with no turn or choice. |

### Problems across regions

- **Repeated first names.** Across all content these first names come up again and again: Jory (10 NPCs), Kit (5), Nell (5: Nell Kitto in Gullmouth, Nell Brack in Cold Harbour), Loveday (5: Loveday Rowse, Gorran's reeve; Loveday Tonkin in Cragsby), Wat (4: Wat Elder, Wat Aske, Wat Ellery, Wat Polglaze) and Gil (3). The Pascoes turn up in Gullmouth (Kit; the Margery's crew) and Cragsby (the drowned men's children).
- **Ship names.** "The Margery" (taken by the Black Hen) and the "Margery Dell" (Wat Ellery's ship) both sail out of Gullmouth.
- **The Black Hen** is sunk in gullMargery and is still a live insurance fraud in coHen, and neither quest checks the other.
- **Choices rarely land outside their own quest.** Most choices are heard only in the giver's after-line. `morality.ts` records them as deeds, but few other quests read them. The exceptions are the Ambry, Corvo, Collegium and Company chains, hwWat (Gullmouth quay), crCart (Ada at home) and rwPage (the Cellar's door).
- **Kill counts used as filler:** bfMary, bfLady and bfMaroon (three in a row), fdQuest (15 kills, 5 fish), cbPot (jackals), cgEggMoney, gwRing, and gwGround (damps).
- **Endings on a reward toast instead of a person:** coWeight, coSalt, awKegs, awHours.

### Fold together

- **Awschitz Head (Verandah): fgLights, awKegs, awHours, plus dlQuest's Black Gull thread.** One wreckers-and-the-harbour-clerk story on the headland. The two missing kegs are the wreckers' powder, the cutter's hours are when the false lights are lit, and fgLights' clerk is someone you actually find.
- **Gorran and the Arena (Verandah): gorGlass and gorDrew.** The betting slip you dig out of Tressa's beans is Drew's slip for Saturday, and it leads you to the smithy barrels. Loveday's bill to the Arena becomes part of the ending.
- **Fighters Guild (Verandah/Saltwind): fold fgFeet into fgChapter,** so the footpads are Jory's men and the first fight already points to Gullmouth.
- **The Black Hen (Saltwind/Saltpenny): gullMargery, coHen and coSalt.** Sinking the Hen raises the bell and the underwriting papers for C. F. Saltpenny then becomes where you find the Margery's six pressed men, which gives Nessa's story its missing homecoming.
- **Company (Saltwind): fold coHen into coDues** at the Merchants' Hall, where Varcoe and Josiah both already stand.
- **Corvo Job (Ambry): fold cjPlan into the job board** as its opening conversation.
- **Callis towers (Bright/Callis): fold tdJoan and callisLetters into clGauge.** Joan's "numbers" and the three ominous replies become the evidence trail for the filed plate.
- **Black Flag (Keys): fold bfArticles into bfMary.** Signing the articles is the first scene of No Quarter, not a quest of its own.
- **Gannet rings (Gannet): cgRings and cgRing41 as one two-act quest.** Which name is stamped on the rings decides who the Callis fisherwoman writes to (Jenkin or Noah), and so who must make the nets choice.
- **Cragsby wall (Gannet): fold cgWall into cgEggMoney.** The wall is down where the robbers took the chest out toward the Eyrie, so mending it follows the trail.
- **Fellers' Camp (Hagworm): fold hwSpore into hwBrothers.** Kit's cough heard through canvas is how you work out that Sefton can't hear, before he asks you to tell Pell.
- **Bevin's Clamp (Hagworm): hwClamp and hwWat.** Wat confides in you during the night watch, so the clamp gets its turn and Bound starts while Jethro is away at the wedding.
- **Greywaste Pryce thread: gwRing with gwPost/gwNames.** The "A.P." on the cart in the Ring of Black should lead to Pryce's twelve diggers, the same men whose letters Wat Aske can't read.

### Best five

1. **tpCurve, The Founder's Curve (ambryTop.ts:220).** The model for "the giver has a stake": the mistake is the master's own, found with your own eyes in the cord, the drawing and the book. Every choice costs someone you have met.
2. **vhRope, The Rope on the Step (hangmansHouse.ts:87).** The model for finding things out by looking: the wrong knot and the boot prints tell you the story before anyone does. Both men are right in their own way, and the Honest choice is felt in Gorran afterwards.
3. **gwPost, To Be Called For (greywasteMore.ts:146).** The model for a turn: three letters, two happy, and the third turns a delivery round into writing to a dead man's mother. The choice is between kindnesses, and it ends on Wat's hands, not a reward.
4. **shRing, A Nod Is a Bid (ambryShambles.ts:235).** The model for a set piece that is a mechanic. Standing still at an auction is the action, all three outcomes cost something, and Mirte gets the last word.
5. **hwShort, Short Count (hagwormMore.ts:231).** The model for "the world remembers": a counting task opens onto Pryce and No. 1 Drift in another file. Each of the three answers changes someone at the camp, and Delia's line reads your earlier choice about the props.

Close behind: unLadder, dmQuest, dlQuest, cgFigure, rwPage, gullNell, hwWat.

---

## Side quest audit, part 01

Measured against docs/NARRATIVE_STYLE.md, "Side quests: their own stories". The owner's bar: "sidequests in the game need to be on the level a some witcher 3 storylines how they feel like their own engaging story and can be long or short it depends."

Grades:
- **A**: already at the bar. It turns, the giver has a stake, you find things out by looking, there is a choice between reasonable people, and it ends on a person.
- **B**: good bones, but it is missing one of these: a turn, a choice that lands somewhere, finding things by looking, or a human last beat. Usually there is also padding.
- **C**: an errand with a story painted on it.

Scope: the 40 files in sq-part-01. Quests with a `story:` field (tdSalt) were skipped. Storyline chapters are graded one chapter at a time.

**Totals: 92 graded. 40 A, 37 B, 15 C.**

---

### Redstone

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hgProps | Pryce's Oak | harrowgateSide.ts:264 | quest | A | You knock the props and hear ring against thud, find the P mark, and uncover Pryce's fraud; there are three choices, and Delia's "I should have done it at Michaelmas" ends it on her. |
| hgSpikes | Pulled Spikes | harrowgateSide.ts:281 | quest | A | The WB nail-bag leads to the stable lads, and their need against the rail's safety is a fair three-way choice. |
| hgBlue | Dora's Blue | harrowgateSide.ts:296 | quest | rewritten 2026-12-12, to regrade | It never turns: the first explanation is the true one, and the steal-or-ask choice costs nothing later. |
| rdRedDog | The Red Dog | redstoneBarrens.ts:150 | quest | A | Three signs undo the monster (a dog's prints, not a wolf's; blood that isn't the ewe's; bones beside a warm bed). The beast is guarding a dead man, and Saul's after-lines differ for home, shot and cairn. |
| rdCornet | Second Cornet | redstoneBarrens.ts:168 | quest | A | The pawn ticket leads to Billy and then to Kemble's card school, and each of redeem, told and Delia changes how the band places at Lammas. |
| rdOchre | The Reddest Red | redstoneMore.ts:118 | quest | rewritten 2026-12-12, to regrade | Finding the grave is a good turn, but two redbacks guard it as padding, and the choice between grave red and brown only changes the dye. |
| rdCisterns | The Keeper of the Thirsty Mile | redstoneMore.ts:126 | quest | A | The clue is in the narration ("He hasn't blinked once"); the culprit is a loving niece, and both told and cleaned are defensible. |
| rdRain | Rain for Sale | redstoneRow.ts:132 | quest | A | The CLOUD POWDER sack, hazel rod and water map show the rainmaker is really a dowser. Four choices, it's funny, and Pike's "nobody's ever shaken my hand after" ends it. |
| rdPost | The Scattered Post | redstoneRow.ts:147 | quest | A | The open letter reveals Tom Dunn is leaving, and the branch where you keep it back lands on Lizzie from Rain for Sale ("I'm going to be very calm"). |

### Held

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hdKnock | Three and Three | heldSide.ts:178 | quest | A | The knocking is Edda's Risen brother Col, and the choice to lay him down or "knock back" is between two kinds of love. |
| hdFold | The Last Fold | heldSide.ts:194 | quest | rewritten 2026-12-12, to regrade | Killing three trolls is padding, nothing turns, and gate or postern cost about the same; only Ursel carrying the cat lands. |
| hdSledge | The Late Sledge | lateSledge.ts:101 | quest | rewritten 2026-12-12, to regrade | Digging three crates and killing three wights is a template shared with The Late Caravan. Returning or keeping the torc has no visible cost, and Aud Garth is never linked to Lew Garth. |
| ngStrap | Ring for the Wall | northgateBell.ts:89 | quest | A | The cut strap, the H.P. whistle and the knot in Edda's roll lead to Hal at his father's peg. All three of old, rung and slip are fair, and the after-lines differ. |

### Wrath

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hsDickon | Dickon | holmeDrain.ts:136 | quest | rewritten 2026-12-12, to regrade | Nothing turns, and you kill two jellies before anyone speaks; Peg's beats and the four choices are good. |
| hsTraps | Empty Traps | holmeDrain.ts:150 | quest | rewritten 2026-12-12, to regrade | It turns to a starving Kezzy by a Pinchbeck-knot trail, then makes you kill two poachers beside the child before you may talk. |
| hsPunt | What the Mere Gave Back | holmeMore.ts:93 | quest | A | The GEDGE transom found "in the shallows" carries a family loss, and the choice to take it home or burn it ends on a person; the spiders are filler. |
| hsReed | Rooted Out | holmeMore.ts:107 | short | rewritten 2026-12-12, to regrade | Kill four boars, and that is all there is. |
| hsBab | Eel Sunday | holmeSunday.ts:145 | quest | A | Funny: the old rule on the first page, and Sim knew all along. |
| hsTrack | The Old Road | holmeSunday.ts:162 | quest | A | The oak road and the bent spears are found by looking, the surveyor's father gives it a stake, and you choose to send it round or record it; the adders are filler. |
| otSluice | The Sluice | outer.ts:353 | quest | rewritten 2026-12-12, to regrade | Five jellies come before the real find (an eel trap jammed in the gate). Whoever jammed it is never found, though told and quiet both land (Rudd on the gate, Peg's lines). |
| otReed | Brittle Reed | outerSide.ts:212 | quest | rewritten 2026-12-12, to regrade | The two reeds are a good test ("what he's written down and what he's broken"), but it never turns, and the rent or gate ending is reported, not seen. |

### Inkholm

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| inkCrossing | The Crossing | inkholm.ts:227 | storyline | rewritten 2026-12-12, to regrade | A setup chapter: Reuben's stake in his brother Silas is clear, but the chapter has no turn of its own. |
| inkGillsby | Gillsby Staithe | inkholm.ts:241 | storyline | rewritten 2026-12-12, to regrade | Fetching five grey caps is a counter, and the good turn (the fires were medicine) is simply told by Hale. |
| inkReek | Reek-Fires | inkholm.ts:258 | storyline | rewritten 2026-12-12, to regrade | Lighting five fires is a walk with a reveal at the end ("somebody paid them to forget"), and no choice. |
| inkHythe | Black Hythe | inkholm.ts:275 | storyline | A | Vosper's evasions and the ledger in his office are found by looking, and the Charter-or-Bryony choice is read in later chapters. |
| inkPriory | Corra Priory | inkholm.ts:291 | storyline | A | The tomb inscription ("IF THIS STONE IS MOVED, BURN IT AGAIN") makes the boss fight mean something, and it ends on Tristram asleep. |
| inkScale | Short Weight | inkholmMore.ts:147 | quest | rewritten 2026-12-12, to regrade | The sealed stone and the filed beam are good clues, but it has the same shape as Store Ink (the company cheats the pickers, with a council option). |
| inkSummer | What the Summer Kept | inkholmMore.ts:162 | quest | A | The whistle, the E and L notches and Lowdy make you piece the summer together, and three fair choices follow. |
| inkGall | Store Ink | inkholmThird.ts:159 | quest | A | The ink fading on the racks is found by looking, Agnes is complicit rather than evil, and Mary's tally gives the human cost. |
| inkLong | The Long Reek | inkholmThird.ts:174 | quest | A | The salt ash and the T.K. bucket lead to a grandfather's story. Bug: Tristram is 22 in inkholm.ts but 15 here. |
| isJowan | Standing Still | isleSide.ts:121 | quest | rewritten 2026-12-12, to regrade | A straight rescue with no turn, and the same mechanic and choice as What the Summer Kept. |

### Kell

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| isCog | The Wheel's Cog | isleSide.ts:137 | quest | rewritten 2026-12-12, to regrade | Kill four mites and fetch a badge from their hoard; one line about Hedra's vote is all the story there is. |
| kellCrossing | The Island That Smokes | kell.ts:228 | storyline | rewritten 2026-12-12, to regrade | A setup chapter; Jory's "they never say why" is the only hook. |
| kellVents | Let It Out Slow | kell.ts:234 | storyline | rewritten 2026-12-12, to regrade | Turn three valves with no people present. |
| kellCogs | Worn on One Side | kell.ts:246 | storyline | rewritten 2026-12-12, to regrade | Fetching six cogs is a counter, though the teeth worn on one side are a real clue. |
| kellHext | Page Four | kell.ts:263 | storyline | A | Page four is found by reading, and the choice between Hext and Kenver is read in later scenes. |
| kellEscapement | The Escapement | kell.ts:280 | storyline | rewritten 2026-12-12, to regrade | A group-dungeon climax whose human beat (Kenver on the step) is told secondhand. |
| klMark | The Apprentice's Mark | kellMore.ts:131 | quest | rewritten 2026-12-12, to regrade | Three mites are a pretext, and Tamsyn simply confesses, so nothing is found by looking; the choices and Gerens's last line are strong. |
| klTick | Old Tick | kellMore.ts:139 | quest | A | Agnes's brass for nine roofs against a child's mechanical friend is a hard choice, with a slates third way and Demelza's "Go away." |
| klTallow | Eleven Hours Fast | keysKellSide.ts:143 | quest | rewritten 2026-12-12, to regrade | The fourth kill-the-brass-mites errand on Kell, with no turn; the town-or-works choice and Loveday's after-lines are good. |

### Verandah

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| kBeacon | The Quarter Hour | kestle.ts:170 | quest | A | The jackdaw nest is a red herring before Kensa's practice fire; her uncle at Carn Hold gives the stake, and naming the pony "Quarter" ends it. |
| kFolds | Bad Ground | kestle.ts:185 | quest | A | The offal sack and pony tracks lead to the butcher buying fallen stock, and Thirza's "I'll sell him lambs in the spring" ends on a person. |
| mgHum | Touch Nothing That Hums | magesGuild.ts:158 | storyline | rewritten 2026-12-11, to regrade | An induction rubbing; Selina reading the edges is nice, but nothing turns. |
| mgSink | Where the Ground Sinks | magesGuild.ts:175 | storyline | rewritten 2026-12-11, to regrade | Three rubbings joining into one line is a great idea, but it is buried under kill three and fetch, with no choice; Kestle never mentions its sinking turf. |
| mgSlow | The Slow Teaching | magesGuild.ts:197 | storyline | A | Peder's floor; burn or teach is a real dilemma ("cruellest thing I've ever done"). |

### Keys

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| kyCount | The Count | keysKellSide.ts:160 | quest | A | Nineteen against sixty, and Sal can't read the page, so an honest book becomes the turn; the crabs are minor filler. |
| conchCrabs | Hatchlings | morrowTowns.ts:105 | quest | rewritten 2026-12-12, to regrade | Cull six (the cull() template). |
| dinahSalt | An X on the Key | saltpenny.ts:220 | short | rewritten 2026-12-12, to regrade | A tutorial dig; the tin of her own buttons is a nice joke but not a story. |
| dinahKeys | The Keys' Own | saltpenny.ts:228 | quest | rewritten 2026-12-12, to regrade | Dig two X's, and Gale's page turns up in your pockets without being looked for. |
| dinahGale | Gale's Last | saltpenny.ts:236 | quest | rewritten 2026-12-12, to regrade | The hoard and cloak are a good reward ("She'd want it worn, not framed"), but nothing turns, there is no choice, and Gale never becomes a person. |

### Crownroad

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| ksRam | The Ram That Was | kingShep.ts:127 | quest | A | Funny, and the tally line "To the pot. J. Varley" is the turn; the choice between truth and legend lands in the next quest and the after-lines. |
| ksFlock | The Flock Shall Rise | kingShep.ts:138 | short | rewritten 2026-12-12, to regrade | Kill four wolves for a title. |
| lampBell | The Second Bell | lamplighters.ts:249 | storyline | rewritten 2026-12-12, to regrade | An induction (light six lamps at dusk) with no turn; the chalk "Light the poor streets first" sets up later chapters well. |
| lampMeasure | Short Measure | lamplighters.ts:261 | storyline | A | Kit and Sam are both right (the ladder against the ledger), and Clement copying "everything I don't like" ends on him. |
| lampHand | The Warden's Hand | lamplighters.ts:290 | storyline | A | Pike, four endings including Kit taking the blame, and the candles on Tanners' Row; it is read in Muster. |
| mgPetition | The Collegium's Petition | magesGuild.ts:166 | storyline | A | Gilby is not the thief (the sailor and the shilling prove it), and a misread third mark proves the copy; share or expose are both fair. |
| musRoll | Sign the Roll | muster.ts:213 | storyline | rewritten 2026-12-12, to regrade | An induction: kill four wolves; Nat's "Wolves can count buttons" is the best of it. |
| musTwice | Paid Twice | muster.ts:221 | storyline | A | Pryce's pay list ("D. Rowe, intelligence, 3s") and Davy's "they pay me with her rent" turn a hero into an informer, and struck-or-turned is read in The Muster Stands. |
| musToll | The Long Stretch | muster.ts:228 | storyline | rewritten 2026-12-12, to regrade | Taking or refusing Ivo's toll is a real dilemma that is read later, but killing four footpads is filler and nothing turns. |
| musBanner | The Muster Stands | muster.ts:236 | storyline | A | It calls in Kit or Sam (reading lampEnd), Ivo and Clement: the world remembers across two factions. |

### Glades

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| glLantern | The Lantern Pool | lanternPool.ts:83 | quest | rewritten 2026-12-12, to regrade | The signs are good (sacks stamped WORKS LIFTWICK), and rest-or-sell lands, but four glims are filler, Liftwick never answers, and Nan hides nothing. |
| mwFlood | Flood Marks | morrowSide.ts:164 | quest | rewritten 2026-12-12, to regrade | Reading three flood-stones is real looking, but Orla hides nothing and nothing turns. |
| reedLizards | Sawgrass | morrowTowns.ts:53 | quest | rewritten 2026-12-12, to regrade | Cull six. |
| rwRoofs | The Reed Roofs | reedRoofs.ts:72 | quest | rewritten 2026-12-12, to regrade | A strong fire set piece whose loss persists (eastwalkburnt), but there is no turn or choice, and nobody asks why the reed was cut late. |
| rwNails | The Bright Nails | reedwaterMore.ts:69 | quest | A | The pincer bruises and lamp-oil drips lead to Hessie; kept, back and waiting are all fair, and it feeds The Fenn Boys. |
| rwSons | The Fenn Boys | reedwaterSons.ts:70 | quest | A | Joss at the trough tells why the letters stopped, and the letter, spared and home endings each land on Hessie ("You pressed too hard. Come home at Lammas."). |

### Glassflats

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| gfCaravan | The Late Caravan | lateCaravan.ts:77 | quest | rewritten 2026-12-12, to regrade | Sam volunteers the turn instead of you finding it, both choices leave the drovers paid, and kill three glassbacks is filler. |
| mwSalt | The Fourth Well | morrowSide.ts:191 | quest | rewritten 2026-12-12, to regrade | Tasting the brine and the white-hand sacks are good looking, but the reavers are faceless kill-three targets. |
| tenReavers | Salt and Glass | morrowTowns.ts:96 | quest | rewritten 2026-12-12, to regrade | Cull six. |

### Amberwold

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| abOats | Off Her Oats | offOats.ts:71 | quest | A | The bitter powder, the yard's own key and Quick's board point to Jenna's own lad; stewards or keep each change where Salt Lick finishes. |
| mwNights | The Long Nights | morrowSide.ts:176 | quest | rewritten 2026-12-12, to regrade | Paint three posts and get a brush; the widow Fenn's curtain is the only human touch. |
| woldLamps | Lampwick | morrowTowns.ts:65 | quest | rewritten 2026-12-12, to regrade | Collect six moth dust. |

### Bright

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| miradorLight | Someone on the Bench | mirador.ts:242 | quest | rewritten 2026-12-12, to regrade | Find the sleeper and fetch the tin; choosing quiet has no cost, the box is never opened, and Clara Ferrer is never tied to the harbourmaster Pau Ferrer. |
| miradorShip | The Bona Sort | mirador.ts:256 | quest | A | Short, with one sharp turn (he wasn't lost five years ago, he signed on): "Or he's decided to." |
| calaJackals | The Racks | morrowTowns.ts:87 | quest | rewritten 2026-12-12, to regrade | Cull six. |
| cbBrand | The Roja Brand | rojaBrand.ts:82 | quest | A | The R is cut backwards from a print, and Quim knows the young hand on the tally before he reads it; guild or family is fair. (It has the same three-finds-then-two-choices skeleton as Off Her Oats, and Biel never appears.) |

### Sunder

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| lwKitchen | Neus's Kitchen | liftwickKitchen.ts:77 | quest | rewritten 2026-12-12, to regrade | A lovely single scene with a pins clue and three choices, but it never turns: she is exactly where and why Roser says. |
| liftSlabs | Higher This Summer | morrowTowns.ts:121 | quest | rewritten 2026-12-12, to regrade | Read three plumb marks with no one involved. |

### Greywaste

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| gwMart | Letters for Mart | martLetters.ts:81 | quest | A | The shed tally ("the last five has only three"), the unsent letter and the boots with straw are all found by looking; the mother's reply ends it on her. |

### Gannet

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| otRope | The Long Rope | outer.ts:338 | quest | rewritten 2026-12-12, to regrade | Three conger skins, then five foxes "while you were in the sea"; the wire-rope offer that could make a choice is never used. |
| otEggs | One in Three | outerSide.ts:197 | quest | rewritten 2026-12-12, to regrade | The slip's initials name the thief outright, so nothing is worked out. Bug: the header and notes call him Jenkin Kemp, but the dialogue calls him Wat. |

### Tolmen

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| otStone | The Holed Stone | outer.ts:372 | quest | rewritten 2026-12-12, to regrade | Five wolves and then a choice, with nothing found and no turn; chalk or setts does land (Polgrain's "a season's pay for six men"). |
| otCroup | Croup Winter | outerSide.ts:231 | quest | A | Stone or kettle, and the old keeper concedes: "It never cured one. It told them where they were from." |
| bellRung | The Passing Bell | passingBell.ts:208 | storyline | A | The roofless chapel, the penny and the "Jenna" slate, waiting until night, the Second's test, and a dog "with a stone tied to it". |
| bellPrice | What the Bell Costs | passingBell.ts:215 | storyline | A | The ring under the good shirt; law or Bell is the best grey choice in the set, and Morwenna's after-line differs. |
| bellFire | The Third's Fire | passingBell.ts:222 | storyline | A | Elias with the oil, and Pryce's pay book ("props, oak, 9 ft, deferred"); stopped and burned are both arguable. |
| bellTenor | The Tenor | passingBell.ts:229 | storyline | rewritten 2026-12-12, to regrade | One conversation with nothing to find or do; the choice between hidden and open is good, but bellEnd is read nowhere. |

### Vikings (Outlaw Fortnight event)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| owWanted | Wanted: Garret and Calloway | outlawFortnight.ts:153 | quest | rewritten 2026-12-12, to regrade | A setup and side pick with no turn of its own. |
| owJob | The Pay Cart | outlawFortnight.ts:165 | quest | rewritten 2026-12-12, to regrade | A heist set piece with nothing found and no turn. |
| owHunt | The Charter's Business | outlawFortnight.ts:181 | quest | rewritten 2026-12-12, to regrade | Kill four of the gang to reach Hob. |
| owLast | The Last Ride | outlawFortnight.ts:195 | quest | A | Ruby selling Hob is the turn, with three endings per side, broadsheet cartoons that change, and the coats. |

### Saltwind

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| navalFirst | First Command | naval.ts:186 | quest | rewritten 2026-12-11, to regrade | A sailing tutorial: sink a raider; "she handled well". |

---

### Fold together

- **Held: the man under the third tower.** hdKnock + ngStrap (+ hdFold). Col knocks "under the third tower west of the gate"; Hal Pennock's father's peg is "third tower west", and he "went out through the postern after something he heard". Make Pennock the one who went out to the knock and never came back, with Edda in both. Hal's bell and Edda's choice become one story.
- **Held: the Garths.** hdFold + hdSledge. Lew Garth brings the sabres down; Aud Garth's late sledge is the same family's last trip. Make it one herder family coming off the Held for good, with the gate-or-postern choice at the end.
- **Wrath: Harrowgate's drain.** otSluice + otReed + hsDickon + hsReed. Who jammed the eel trap is never found; make finding them (and Rudd's Saturday-night hand) the middle of one Levels story about the drain, with the boars and jellies cut down to one fight.
- **Kell: where the brass goes.** isCog + klTallow + kellCogs + klMark's mites + klTick. Four brass-mite errands and a scrap drive; make one story in which the mites' hoard is why Agnes is short of brass, and Old Tick is the price.
- **Inkholm: the Black Hythe cheats the pickers.** inkScale + inkGall: the same company fraud twice. Make it one quest, with the filed beam and the fading ink as two clues.
- **Inkholm: the summer.** isJowan + inkSummer: the same mechanic and the same tell-or-don't choice. Make Jowan the one What the Summer Kept is about.
- **Crownroad:** fold ksFlock into ksRam as its ending.
- **Keys: Sal's count.** conchCrabs + kyCount: Sal's hatchlings become the nineteen.
- **Keys: Ysolde Gale.** dinahSalt + dinahKeys + dinahGale: three digs with no turn. Make one story in which Dinah learning to draw by copying Gale's hand is the secret (she is family, or Gale's last mate), and the cloak is the choice.
- **Glassflats: the Tenwells reavers.** tenReavers + mwSalt + gfCaravan: give the faceless reavers a face, Cass, and make the fourth well and the late caravan two halves of it.
- **Amberwold: Ivo's long nights.** woldLamps + mwNights: the moth-dust lamps and the painted posts are one lamplighting story.
- **Glades: Orla's water.** reedLizards + mwFlood (+ rwRoofs): the stones say the water is rising, which is why the reed was cut late and why the east walk burns.
- **Bright: the Ferrers.** miradorLight + miradorShip + calaJackals (and Moll Ferrer in abOats). Three unlinked Ferrers; make the sleeper on the bench, the harbourmaster and the Callis owner one family.
- **Sunder: the big lift.** liftSlabs + lwKitchen: Pol and the slab lifting set where Neus's kitchen sits.
- **Gannet: since the road came.** otRope + otEggs: Skene refuses Harrowgate's wire rope, and Wat has had no work as a climmer since the road came. Make one story in which the wire is what put Wat out of work.
- **Tolmen: Caddy and the stone.** otStone + otCroup: the chalk on the stone and the croup child as one story, in which Caddy's "it never cured one" turns the chalk choice.
- **The Pryce props fraud** is uncovered twice, in hgProps and bellFire, and neither reads the other's flag. Either let one read the other, or make the bellFire pay book the proof hgProps lacked.

### Best five

1. **gwMart, Letters for Mart** (martLetters.ts:81). Everything is found by looking: the strokes on the shed wall, the unsent letter with the stamp money, the boots still holding straw. The truth-or-sea choice is kind both ways, and it ends on the mother's reply. It is the model for a short, quiet quest.
2. **rdCisterns, The Keeper of the Thirsty Mile** (redstoneMore.ts:126). The clue is in the narration before anyone speaks ("He hasn't blinked once"). The culprit fouled the well out of love, both endings are right, and the hat coming off to show his eyes is the last beat.
3. **bellPrice, What the Bell Costs** (passingBell.ts:215). A Witcher-grade grey choice between the law and the Bell, settled by a physical find (the ring under the good shirt). The constable's "I should have done it in March" gives the losing side its dignity.
4. **rdRedDog, The Red Dog** (redstoneBarrens.ts:150). A monster hunt that turns on the tracks into a dog keeping her dead master. Home, shot and cairn are all fair, and Saul's after-lines differ.
5. **rdRain, Rain for Sale** (redstoneRow.ts:132). It proves a quest need not be grim: a con man who is really an honest dowser, four choices including a funny one, and after-lines from both Lizzie and Pike. It also feeds The Scattered Post, so the world remembers.

Honourable mention as a pair: rwNails then rwSons, a short mystery that opens a longer search in another city and lands back on the same doorstep.

### Across the set (for the writers)

- **The world rarely remembers outside the file.** These choice flags are read only in their own file: ngStrap, abOats, otEggs, owLast, hdKnock, gwMart, klTick, stChoice, bellEnd, bellWay and musDavy. Exceptions: lampEnd (read in muster and feats), hgProps (hagwormMore), kyCount (morality), bellFire (factions), and otCroup (it gates passingBell).
- **The same choice keeps coming back.** Truth or a kind lie is the choice in ksRam, kyCount, gwMart, isJowan, inkSummer, miradorShip, rwSons (spared) and rdPost.
- **Many quests open with a kill counter before the story starts:** otRope, otSluice, otStone, hsDickon, hdFold, rdOchre, musRoll and klMark.
- **Continuity bugs:**
  - Tristram is 22 in inkholm.ts but 15 in inkholmThird.ts.
  - otEggs calls him Jenkin Kemp in the notes and Wat in the dialogue, and puts his slate "at the Coiled Rope" when Cragsby's inn is the Kittiwake.
  - rwNails' 'waiting' after-line says Hessie "got a letter from Callis", even before The Fenn Boys, whose whole premise is that she hasn't.
  - Morwenna's surname is Pentreath, which is the name of her sister's husband.
  - The alibi witness Joby Treen shares the constable's surname without comment.
  - "Eleven pounds" appears in passingBell, but the world's money is marks and shillings.
- **Name clashes:**
  - Hal Pennock / Hal Pentreath
  - Joss Trewin / Joss Fenn
  - Dinah Lowry / Dinah Sell
  - Ned Vey / Ned Fenn
  - Davy Rowe / Davy Fenn
  - Abner Moss / Abner Rudd
  - Ivo Rendle / Ivo Larch
  - Jenna Polgrain / Jenna Pentreath, and Pasco Polgrain
  - Hosea Pike / Pike of the Wardens
  - three unlinked Ferrers
  - Lowdy Bunt / the child Lowdy
  - Dora Hurst / Dora Pell
  - Agnes Trethewey / Agnes Lusty / Agnes Holroyd
  - four Hales
  - two Vospers
  - Kittiwake is both Cragsby's inn and Mara Coyle's ship

---

## Side quest audit, part 02

Graded against docs/NARRATIVE_STYLE.md, "Side quests: their own stories". 40 files, 117 side quests. None had a `story:` field.

**Totals: 14 A, 55 B, 48 C.**

The same few things come up again and again:

- **Choices are rarely remembered.** Most choices are read only by the quest giver's own after-line. A handful are read anywhere else:
  - `mootChoice`: the Hollin Ford notice board, Hesk and Pell.
  - `rosieChoice`: people.ts and ropewalk.ts.
  - `lampChoice` and `davyChoice`: people.ts.
  - `swTwo`: smugglersDen.ts.
  - `scStipend`: actTwo.ts.
  - `sfSkate`: scarthMore.ts and morality.ts.
  - `tdEnd`: read in the Viking chain.
- **Morrow quests share one template.** Many run: find three things and kill N, then a two-way choice that lands in one line.
- **The festival template has no turn.** All eight seasonal quests use it except The Twelfth Boat.

### greenwake

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| gwNotch1 | Three Winters | src/data/content/greenwake/ashcroft.ts:173 | storyline | rewritten 2026-12-10, to regrade | The tracking is real (fleece on the post, the toeless print, the chewed ewe bell), but it doesn't turn, and the missing toe from her brother's trap is the only surprise. |
| gwNotch2 | The Torn Ear | src/data/content/greenwake/ashcroft.ts:191 | storyline | rewritten 2026-12-10, to regrade | Kill one wolf and hand in the fang; the door-or-keep choice changes only Ruth's idle line. |
| gwDuchess | Duchess | src/data/content/greenwake/ashcroft.ts:205 | quest | A | Works: the lost hen turns out to be Dilly hiding her from the pot. Telling the truth saves the hen but costs Dilly a chore, and lying saves Dilly but costs the hen. It ends on Dilly: "You said you'd find her and you did, and then she went in the pot." |
| gwStrays | Thirty Sheep | src/data/content/greenwake/ashcroft.ts:225 | short | rewritten 2026-12-10, to regrade | The thirty-first ewe (Ruth's, which Elspeth will walk back "slowly, so she sees") is a good small turn, but it is fetch-three with no choice. |
| gwMoot1 | The Third Item | src/data/content/greenwake/moot.ts:136 | storyline | rewritten 2026-12-12, to regrade | Reading the lease yourself is good, but on its own the part is a relay to Hesk and back; it is setup for Matter of Urgency. |
| gwMoot2 | Matter of Urgency | src/data/content/greenwake/moot.ts:152 | storyline | rewritten 2026-12-12, to regrade | Strong turn and finding-out (Maud's straightened peg, Pell's "like sugar", the orange-stained piles), but the decision waits for the next part. |
| gwMoot3 | The Moot | src/data/content/greenwake/moot.ts:170 | storyline | A | Works: a three-way vote between people who are each right. The 'ponds' option is earned through Hesk's letters, and `mootChoice` changes the Hollin Ford notice board, Hesk, Pell and Ivy. |
| gwFord | The Ford Post | src/data/content/greenwake/moot.ts:190 | short | rewritten 2026-12-10, to regrade | A fine ten-minute beat ("Forty-one years I've believed them"), but there is no choice and nothing later remembers it. |
| gwSupper | Fourthday Supper | src/data/content/greenwake/vale.ts:212 | short | rewritten 2026-12-10, to regrade | Cook three trout and hand them in; Agnes has no stake beyond a missing cook. |
| gwClamp | The Clamp | src/data/content/greenwake/vale.ts:222 | quest | rewritten 2026-12-10, to regrade | Bram's old price against Harrowgate's rent is a fair choice and Bram answers it, but it opens on fetch-four-oak and nothing turns. |
| gwPin | Brake Pin | src/data/content/greenwake/vale.ts:234 | short | rewritten 2026-12-10, to regrade | Smelt a bar and carry a pin; Nance's stamped W is the only story and it belongs to Hinges. |
| gwSalt | Six Fingers | src/data/content/greenwake/vale.ts:247 | quest | rewritten 2026-12-10, to regrade | Fetch salt, kill three jellies, salt two ditches; Noll has no stake beyond the cows and the gauge never matters again. |
| gwInitials | Initials | src/data/content/greenwake/vale.ts:266 | short | A | Works: a boy's dare turns up "J.W. + R.A." in a heart. The tell-or-keep choice lands on Tobin, Joss and Ruth, who "looks at you for exactly as long as it takes to know you do". |
| gwCreel | The Summer of the Low Water | src/data/content/greenwake/vale.ts:276 | short | rewritten 2026-12-10, to regrade | A good hidden find with a human end (Pell's "Keep it. No, give it here. No. Keep it."), and Agnes picks it up, but there is no choice. |
| gwLetter | Letter for the Foreman | src/data/content/greenwake/vale.ts:282 | short | rewritten 2026-12-10, to regrade | A delivery; Corrie's letter reads `fairPrice`, but nothing turns and there is nothing to decide. |
| gwHinges | Hinges | src/data/content/greenwake/vale.ts:288 | quest | rewritten 2026-12-10, to regrade | Nance stepping out from under Bram's name is a real arc with a good last beat ("From him that's a parade"), but the quest is fetch-two-bars with no turn or choice. |
| gwBench | The Good Bench | src/data/content/greenwake/village.ts:104 | quest | rewritten 2026-12-10, to regrade | Gil's locked door and Joss's father carving the first bench for his own brother are lovely, but there is nothing to find (Gil is simply under the Oak) and the kind branch is fetch-three-oak. |
| gwHands | Hands Wanted | src/data/content/greenwake/village.ts:126 | short | rewritten 2026-12-10, to regrade | Mine five copper for three marks; a tutorial posting. |
| gwRust | Upper Gallery | src/data/content/greenwake/village.ts:144 | short | rewritten 2026-12-10, to regrade | Kill three rustbacks; Hesk's joke about Gil's lucky fourth is the only story. |
| gwCopper | Under the Counter | src/data/content/greenwake/village.ts:155 | quest | A | Works: the "G.S., 1m" tally under Tamsin's onions leads to Gil paying a debt in the Pit's copper. You choose between Hesk, silence and Tamsin, and `copperChoice` changes Gil's own line ("Tamsin. I'm frightened."). |
| festShrove | The Pancake Bell | src/data/content/seasons.ts:43 (QuestDef built at :231) | quest | rewritten 2026-12-10, to regrade | The festival template: fetch three pans, kill Jack-a-Lent, take a hat; no turn and no choice. |
| festLambing | Three Ewes | src/data/content/seasons.ts:62 | quest | rewritten 2026-12-10, to regrade | The festival template: check three ewes, drive off the fox, take a hat. |
| festMidsummer | Fern Seed | src/data/content/seasons.ts:81 | quest | rewritten 2026-12-10, to regrade | The festival template; the Hob laughing in the hedge is a nice touch but leads only to a boss kill. |
| festHarvest | The Last Sheaf | src/data/content/seasons.ts:120 | quest | rewritten 2026-12-10, to regrade | The festival template: cut, plait, hang, kill the Corn Wolf. |
| festLantern | The Lantern Man | src/data/content/seasons.ts:139 | quest | rewritten 2026-12-10, to regrade | The festival template: light three candles, kill the Lantern Man; Absalom has no stake of his own. |
| festGoose | Jack's Wives | src/data/content/seasons.ts:158 | quest | rewritten 2026-12-10, to regrade | The festival template: catch three geese, catch the gander. |
| festFrost | Thin Ice | src/data/content/seasons.ts:177 | quest | rewritten 2026-12-10, to regrade | The festival template: test three spots, kill Old Rime. |

### crownroad

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| waitsAudition | The Audition | src/data/content/waits.ts:363 | storyline | rewritten 2026-12-10, to regrade | A songbook tutorial: play "Lady Day" at the bandstand and come back; Tabitha Gant wants nothing beyond a sixth Wait. |
| waitsBook | The Missing Pages | src/data/content/waits.ts:378 | storyline | rewritten 2026-12-12, to regrade | Three warm stops (Bet Polglase's drowned Jory, the Hale pipes, Sefton Garrow hiding his deafness), but it is collect-three, and who cut the pages is answered in collegium.ts. |
| waitsSitting | Three Marks in Ten | src/data/content/waits.ts:433 | storyline | rewritten 2026-12-10 (the Hours pays off the wage), to regrade | The best Waits part (Hugh Kellet's polite threat, ballad or March), but `waitsEnd` changes only Tabitha's and Amos's next lines and never the Waits' schedule or wage. |
| waitsHours | The Hours | src/data/content/waits.ts:455 | storyline | rewritten 2026-12-10, to regrade | A ceremony: play at dawn and receive the harp; nothing to find or decide. |
| ushDoor | Who Came Late | src/data/content/ushers.ts:126 | storyline | rewritten 2026-12-10, to regrade | One click on the door gives a toast naming everyone; Clement Fry exists nowhere else in src. |
| ushSeal | Under Seal | src/data/content/ushers.ts:133 | storyline | rewritten 2026-12-10, to regrade | Steaming the seal is a good verb and the bargain is a turn, but printing it changes nothing you can see, and the 'amos' stage is never set. |
| ushHall | Usher of the Hall | src/data/content/ushers.ts:140 | storyline | rewritten 2026-12-10, to regrade | One talk with Oswin Hext; the 'charter' ending promises a porch book that doesn't exist in the world. |
| crGis1 | Cold Furnace | src/data/content/crownroad/city.ts:245 | storyline | rewritten 2026-12-10, to regrade | Fetch six oak; Gisborne paying you behind Dorcas's back is only setup. |
| crGis2 | The Founder's Mark | src/data/content/crownroad/city.ts:262 | storyline | rewritten 2026-12-10, to regrade | A real turn found by looking (Gisborne poured the cheap marked rings at night to pay Dorcas's wages), but "Tell her or don't" offers no actual choice. |
| crGis3 | Under Whose Mark | src/data/content/crownroad/city.ts:281 | storyline | rewritten 2026-12-10 (the purse, Hilda's offer, three marks), to regrade | `foundryChoice` visibly changes the Charter Market board and Perrin's line, but the part is one decision, and Dorcas signs "L. Gisborne". |
| crStone | The Ansbury Stone | src/data/content/crownroad/city.ts:299 | quest | rewritten 2026-12-10, to regrade | A carry errand whose one reveal ("two grains heavy") assumes `hwChoice` 'quiet' even after 'refund'. |
| crPie | Weighhouse Pies | src/data/content/crownroad/city.ts:314 | short | rewritten 2026-12-10, to regrade | Bring four trout to Dory Pask; one joke. |
| crPerrin | Word to Hollin Ford | src/data/content/crownroad/city.ts:323 | short | rewritten 2026-12-10, to regrade | Carry a list to Tamsin and her reply back; the apprentice rivalry is charming but nothing turns. |
| crTan1 | A Letter for Davy | src/data/content/crownroad/cotters.ts:206 | storyline | rewritten 2026-12-10, to regrade | Deliver a letter; Bel's "His dad isn't fine. Tell him anyway." is the only story. |
| crTan2 | Cracked Axle | src/data/content/crownroad/cotters.ts:214 | storyline | rewritten 2026-12-10, to regrade | Bring Garth four oak and carry the axle, only to reach Davy's thirty-four marks on the company slate. |
| crTan3 | Company Time | src/data/content/crownroad/cotters.ts:229 | storyline | rewritten 2026-12-10, to regrade | A real choice (sell the cart, work off the slate, or walk) that lands in people.ts, but nobody hides anything and nothing turns. |
| crHides | Harness Leather | src/data/content/crownroad/cotters.ts:252 | short | rewritten 2026-12-10, to regrade | Three boar hides for Bel. |
| crSpokes | Spokes | src/data/content/crownroad/cotters.ts:261 | short | rewritten 2026-12-10, to regrade | Four birch for Garth. |
| crPage | Page One Hundred and Twelve | src/data/content/crownroad/gate.ts:177 | quest | A | Works: you decode "empty cart, second bell" from the marks pressed into page 113 with Strake's key, and Ferris lies about the wind. The cut page hides a mercy (Bee Mallow's croup), and each of the three endings costs someone. |
| crChalk | The Chalk Hand | src/data/content/crownroad/gate.ts:202 | short | rewritten 2026-12-10, to regrade | Short, kind and solved by looking (the misspelled chalk leads to Tansy Wade), but there is no choice. |
| crWolves | The Hollin Ford Road | src/data/content/crownroad/gate.ts:223 | short | rewritten 2026-12-10, to regrade | Kill four wolves for the bounty. |
| crElope | The Morning Post | src/data/content/crownroad/gate.ts:234 | quest | A | Works: Osric sends you to bring Rosie home with a sealed letter that tells her to go. The giver's hidden stake is the turn, and `rosieChoice` moves Rosie and Jem in people.ts and ropewalk.ts. |
| crLamp1 | Unlit | src/data/content/crownroad/road.ts:228 | storyline | rewritten 2026-12-10, to regrade | Light three lamps; the drained Downs lamp and boot prints are only the hook. |
| crLamp2 | The Toll Tower | src/data/content/crownroad/road.ts:241 | storyline | A | Works: boot prints and a brass-buttoned Charter coat lead to Caleb Hollis, whose pension stopped the same winter as Aud's oil money. `lampChoice` puts him in a cell or on the lamp round. |
| crTolls | The Last Page | src/data/content/crownroad/road.ts:263 | short | rewritten 2026-12-10, to regrade | The tower's last entry, Hob's father's three sacks "paid in full", is a hidden grace note, but there is no turn or choice, and it is signed "W.H.", not Caleb Hollis. |
| crPost | Dropped Post | src/data/content/crownroad/road.ts:272 | quest | rewritten 2026-12-10, to regrade | Pick up four letters; the payoff is a joke. |
| crAskew | The Askew Barley | src/data/content/crownroad/road.ts:290 | quest | rewritten 2026-12-10, to regrade | Kill three boars, then kill the sow or fetch six oak; `sowChoice` is read only by Pru Askew's idle line. |

### tolmen

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| waitsMoor | From the Moor | src/data/content/waits.ts:412 | storyline | rewritten 2026-12-12, to regrade | A strange, lovely find (the bone whistle in Carne Barrow, the Ketley Arches singing back), but Wynn Carrow tells you where to go and there is no choice. |
| tlBarrow | The Children's Barrow | src/data/content/tolmenMore.ts:121 | quest | rewritten 2026-12-12, to regrade | Four well-defended endings that Kenwyn and the morality system remember, but Kenwyn tells the whole story in his first lines and the middle is one kill. |
| tlTurf | The Widows' Turf | src/data/content/tolmenMore.ts:135 | quest | A | Works: a yearly chore turns at the third house into Win's forty-year grudge against Mother Treen. The choice lands in Treen's own lines, and the Kind ending ("Your mother was the better woman.") ends on two people. The turf-cutting is a little padded. |

### starfall

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| scComet | A Name for the Comet | src/data/content/scarthKirk.ts:98 | quest | rewritten 2026-12-12, to regrade | Three sightings and two shard jellies with no turn; Tom Blewitt appears only as a naming option, and the line about the "same hour each night" is not tracked. |
| scPilgrim | Snow-Blind | src/data/content/scarthKirk.ts:109 | quest | rewritten 2026-12-12, to regrade | The lost pilgrim turning out to be the deserter Tobit Cragg is a strong turn, but Holroyd and muster.ts never mention him, and it ends on a generic line from Sela. |
| scClaim | Ellis's Stones | src/data/content/scarthMore.ts:120 | quest | rewritten 2026-12-12, to regrade | A fair custom-against-licence choice between Morfudd Ellis and Walter Pugh, but the dispute is told up front and the two white bears are filler. |
| scRobin | The Other Skate | src/data/content/scarthMore.ts:133 | quest | rewritten 2026-12-12, to regrade | Robin Pask's confession and Edwin's "I'm waiting for him to say" are excellent, but it has no turn of its own and the shore wolves are a second kill-two. |
| scStipend | Three Quarters Late | src/data/content/scarthSide.ts:168 | quest | rewritten 2026-12-12, to regrade | The 'pryce' choice is read in Ilse's Act II confession, but the quest's own finding-out is one question to Clement Fry, and his answer is no turn. |
| scOwen | Owen's Crook | src/data/content/scarthSide.ts:183 | quest | rewritten 2026-12-12, to regrade | The Hale mark on the crook (Owen was Bryn's estranged brother) is a real turn, but Bryn never reads `scOwen`. |
| sfStane | The Grandmother Stane | src/data/content/starfallLight.ts:159 | quest | rewritten 2026-12-12, to regrade | Kill a rime cairn and carry its heart home, with no turn; the 'halves' line names Huw Gethin even if you never met him. |
| sfLamp | A Lamp at Ten | src/data/content/starfallLight.ts:175 | quest | rewritten 2026-12-12, to regrade | The letter read at Tomos Lloyd's gate is a fine turn and last beat ("Tell him to come in daylight, then"), but Mari and Tomos never change afterwards. |
| sfSkate | What the Tarn Keeps | src/data/content/starfallMore.ts:133 | quest | A | Works: "C. M. & R. P." on the found skate turns a keepsake errand into a secret, and the told/worn choice lands in Robin's dialogue, The Other Skate and morality.ts. |
| sfCairn | A Stone for the High Cairn | src/data/content/starfallMore.ts:141 | quest | rewritten 2026-12-12, to regrade | Lionel Ord's posts against Hepzie's cairns is a model choice, but no posts appear in the world and Ord's line never changes. |

### sickle

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| sickleBell | The Bell Under the Ice | src/data/content/sickle.ts:82 | storyline | rewritten 2026-12-12, to regrade | Ebba Lind's peal is a good turn that lands all over Hookness, but 'rung' has no real cost against 'cut' beyond 120 marks. |
| skCalf | The Calf in the Bay | src/data/content/sickleMore.ts:99 | quest | rewritten 2026-12-12, to regrade | Annis's case for three hundred gallons makes a real dilemma, but nothing reads `skCalf`, and her after line (`acAfter`) can't be reached. |
| skDerby | The Char Derby | src/data/content/sickleMore.ts:114 | quest | rewritten 2026-12-12, to regrade | One sharp turn at the weigh-in, but three pitches and a bear are padding, and it ignores whether Annis barred Pip from the ice. |
| sickleAlf | Iron for Alf | src/data/content/sickleSide.ts:76 | quest | rewritten 2026-12-12, to regrade | Kill a wight and take the harpoon; nobody says the wight was Alf, and it still walks after the bell stops the drowned. |
| sickleIce | Past the Red Flags | src/data/content/sickleSide.ts:94 | quest | rewritten 2026-12-12, to regrade | Rescue Pip and kill a bear, then tell Annis or don't; there is no turn, and Annis never mentions it. |
| sickleOil | Short Measure | src/data/content/sickleSide.ts:112 | quest | rewritten 2026-12-12, to regrade | Knocking on the casks and Tobias Gunn's reason (his mother's passage south) work, but Annis never reacts and his "I owe you" is never paid. |
| sickleMeg | Grey Meg | src/data/content/sickleSide.ts:129 | quest | rewritten 2026-12-12, to regrade | A plain boss hunt and report back. |
| sickleNames | The Names on the Stones | src/data/content/sickleSide.ts:145 | quest | rewritten 2026-12-12, to regrade | Read five kerbstones and report to Ida; Ebba Lind's missing barrow leads nowhere. |
| sickleWells | Warm Water | src/data/content/sickleSide.ts:161 | short | rewritten 2026-12-12, to regrade | A pure fetch, and Robin Grice never mentions his sick son. |

### verandah

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| swGrace | The Silent Waters: The Little Grace | src/data/content/silentWaters.ts:106 | storyline | rewritten 2026-12-12, to regrade | The truth/gentle choice never reaches Petroc's homecoming, and the crab clearing repeats Off Station on the same strip of sand. |
| swIntent | The Silent Waters: Late Cargo | src/data/content/silentWaters.ts:124 | storyline | rewritten 2026-12-12, to regrade | Pressing or sparing Hugh is forgotten (his confession in swUnder plays the same), and it ends on a hand-off to Morvah. |
| swLights | The Silent Waters: False Lights | src/data/content/silentWaters2.ts:100 | storyline | rewritten 2026-12-12, to regrade | The turn comes as Nicky's confession after a kill-three, and his tip ("Feed the dogs first") changes nothing in the Keep. |
| swKeep | The Silent Waters: Black Gull Keep | src/data/content/silentWaters2.ts:115 | storyline | rewritten 2026-12-12, to regrade | A boss kill with no choice, saved by Tegen boxing Petroc's ear "for Grase. With an S." |
| swTally | The Silent Waters: The Tally | src/data/content/silentWaters3.ts:130 | storyline | rewritten 2026-12-11, to regrade | A strong reveal found by reading ("If found, Carn Hold"), but how you got the book from Mab (`swTally`) is read nowhere. |
| swTwo | The Silent Waters: Two Captains | src/data/content/silentWaters3.ts:141 | storyline | A | Works: law tonight against a son's one day for his mother, between two decent captains, with a gated third way. It lands in Morvah's and Penhallow's lines and in Chirgwin's in smugglersDen.ts. |
| swUnder | The Silent Waters: The Underwriters | src/data/content/silentWaters4.ts:123 | storyline | rewritten 2026-12-12, to regrade | Five legs including a pure relay through Ada Blackwell, no choice, and Lewis Tregarthen, blamed since chapter 2, is never met. |
| swCouncil | The Silent Waters: The King's Council | src/data/content/silentWaters4.ts:140 | storyline | rewritten 2026-12-12, to regrade | `swCouncil` lands in Grace's and the king's lines, but `swTreg` and `swHugh` are read nowhere, and a dismissed Hugh still works the customs desk. |
| vhTower | The Tower Book | src/data/content/skyTower.ts:78 | quest | rewritten 2026-12-11, to regrade | Strange and right for the place, but the investigation is two one-line relays and the choice shows only in Ursula's after-line. |
| vhBeacon | Wet Wood | src/data/content/verandahCarn.ts:160 | quest | rewritten 2026-12-11, to regrade | Good subtext (Sampson: "He's my sister's boy"), but it opens as a two-item fetch and kestle.ts never reads `vhBeacon`. |
| vhNight | The Night Cart | src/data/content/verandahCarn.ts:176 | quest | rewritten 2026-12-11, to regrade | Good looking (two horses walking, no Customs seal), but the ring-and-cross mark never appears again and `vhNight` is read nowhere. |
| vhCask | Short Measure | src/data/content/verandahHarbour.ts:254 | quest | A | Works: you gauge the cask yourself, and the thief is Josh Teague stealing for his mother's medicine. The four-way choice each has a cost, and Hugh ends it: "I hoped it would be somebody without a reason. It never is." |
| vhBuoy | Off Station | src/data/content/verandahHarbour.ts:271 | quest | rewritten 2026-12-11, to regrade | Clear crabs and bring back a shackle; Kerra has no stake and nobody ever says who drew the pin. |

### saltwind

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| rockLetter | A Letter for Gullmouth | src/data/content/skua.ts:223 | quest | rewritten 2026-12-11, to regrade | A delivery with no turn or choice, though Jenna Penhale reading Dory's letter is a lovely last beat. |

### keys

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| spCat | The Admiral | src/data/content/saltpennyCat.ts:133 | quest | rewritten 2026-12-12, to regrade | The kittens give it a real turn and the trail has clues, but the captains Rook and Fitch never appear, and only Bess reads the choice. |
| spVerse | A Verse for the Mast | src/data/content/saltpennyCat.ts:149 | quest | rewritten 2026-12-12, to regrade | Fetch three boasts, and each captain confesses the truth in the next line, so nothing is found out. |
| teethUnpaid | The Unpaid | src/data/content/teeth.ts:88 | storyline | rewritten 2026-12-12, to regrade | A good turn (the Assembly cutter pays Merrick a pardon per ship), but you must kill Sabat's crew, and on 'pardon' Merrick stays on Gallows Key. |
| teethTide | Before the Tide | src/data/content/teeth.ts:112 | quest | rewritten 2026-12-12, to regrade | A pure fetch of rope and timber. |
| teethLights | False Lights | src/data/content/teeth.ts:128 | quest | rewritten 2026-12-12, to regrade | A strong turn found by looking (WILF VOSSE, SHIP'S BOY on the figurehead), but `gertLight` is read nowhere and The Unpaid ignores that Gert keeps the same beacon. |
| teethRose | The Compass Rose | src/data/content/teeth.ts:143 | quest | rewritten 2026-12-12, to regrade | The puzzle's answer is the clue read out, with no turn or choice. |
| teethClerk | Prize Crew | src/data/content/teeth.ts:158 | short | rewritten 2026-12-12, to regrade | Pay or use the signal book, and the clerk vanishes; the closing note promises a favour no flag tracks. |

### saltpenny

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| sbBowden | Washed | src/data/content/saltpennyMore.ts:78 | quest | A | Works: a chowder bowl that comes back washed leads, by oar grease and salt prints, to the Margery's six pressed men chained under Annie's own pier. It pays off Gullmouth's The Margery's Bell and ends on Sam: "Tell her it was very good." |
| sbKit | Always Buys | src/data/content/saltpennyMore.ts:93 | quest | rewritten 2026-12-12, to regrade | The betting board that is really Gil Fenner's ledger is the best "notice what doesn't fit" moment here, but Kit Rowe's duel in duels.ts never reads `sbKit`. |

### vikings

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| vsCrate | A Light Crate | src/data/content/vikingCity.ts:458 | storyline | rewritten 2026-12-12, to regrade | A strong hook (Lasse Brekke dying on the quay), but it is all setup: no choice, nothing to find, and it ends on Ketil giving you a job. |
| vsProw | The Golden Prow | src/data/content/vikingCity.ts:468 | storyline | rewritten 2026-12-12, to regrade | Nearly A (Arne Sund is the skimmer who sold Lasse out), but `vsArne` changes one line each from Ketil and Arne and nothing else. |
| vsAud | Cold Hands | src/data/content/vikingCity.ts:484 | storyline | rewritten 2026-12-12, to regrade | What's in the ballast sack reads `tdEnd` from Kingsbarrow, but you get in through a kill-three and there is no choice. |
| vsCook | Cold Key | src/data/content/vikingCity.ts:497 | storyline | rewritten 2026-12-12, to regrade | `vsDolors` lands in the Holm, but after a kill-three Dolors Mir explains the glim trade in four long speeches instead of you finding it. |
| vsNight | Sundown | src/data/content/vikingCity.ts:512 | storyline | rewritten 2026-12-12, to regrade | Kill four on the north bridge with no option, and the beat that matters (Ketil gone to the Holm) is told to you afterwards. |
| vsHolm | The Holm | src/data/content/vikingCity.ts:523 | storyline | rewritten 2026-12-12, to regrade | `shiverEnd` changes four people's lines, but it is one conversation, and the Jarl ending promises monthly hall money that nothing pays. |
| festSundown | The Twelfth Boat | src/data/content/seasons.ts:100 | quest | rewritten 2026-12-10, to regrade | The only festival story with clues in the world (the wide wet prints, too many notches, the LOST slip) and a turn ("Nobody ever told him he lost"), but it ends on a boss kill with no choice. |

### sunder

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| lfFlock | The Slab Flock | src/data/content/slabFlock.ts:78 | quest | rewritten 2026-12-12, to regrade | Fetch three goats and kill three crawlers, then a slab-or-rim choice that only Marta's after-line reads; Marta has no part in the trouble. |
| lfRopes | Frayed Ropes | src/data/content/sunderSide.ts:158 | quest | rewritten 2026-12-12, to regrade | The clean-cut anchor and Pol's horn button make a real turn and a hard choice, recorded in morality.ts, but it opens on a kill-six and Pol himself never speaks of it. |
| lfDrop | What the Rift Keeps | src/data/content/sunderSide.ts:173 | quest | rewritten 2026-12-12, to regrade | Joan Vidal's book and unsent letter give a human end and a fair read/send choice, but a kill-four comes first, and nothing outside Rosa's after-line reads `lfDrop`. |
| slHives | Hives on the Hanging Stone | src/data/content/wastesSide.ts:160 | quest | rewritten 2026-12-12, to regrade | Smoke three hives and kill five moths, then a ground-or-stone choice that lands only in Ada's after-line. |

### glassflats

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| gfStruck | Struck Glass | src/data/content/struckGlass.ts:79 | quest | rewritten 2026-12-12, to regrade | Find three glass and kill three glassbacks, then an east-or-north choice; Lark has no stake and nothing turns. |
| twFirst | Drinks First | src/data/content/tenwellsMore.ts:62 | quest | A | Works: the reaver drinking at the salted well is the man who salted it, and the water law on the stone sets Ennis against Cass. All three endings cost something, and Dace stays to keep the eleventh well if you let him dig. |
| gfMap | Wade's Map | src/data/content/wadeMap.ts:83 | quest | A | Works: Ivo's own W on cairns thirty paces off the road turns into "the glass moved, not my cairns", and the Sorrels' lost caravan was on his road. The name-or-quiet choice costs his pension or his honesty. |
| gfGlare | Out in the Glare | src/data/content/woldSide.ts:164 | quest | rewritten 2026-12-12, to regrade | Following Bel's skin, harness and salt cairn is real tracking and Cass's ride-or-wells choice is fair, but nothing turns and only Cass's after-line remembers. |

### greywaste

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| gwNames | Eleven Names | src/data/content/wastesSide.ts:148 | quest | rewritten 2026-12-12, to regrade | Finding CALLIS scratched under PROUT is a fine find and Wat's last line lands, but the quest is three posts and a harbour-or-fell choice only Wat remembers. |

### held

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| hdRounds | The Winter Rounds | src/data/content/winterRounds.ts:82 | quest | rewritten 2026-12-12, to regrade | The garrison-or-Callis choice is one of the best in Morrow (her mother's price against Tam staying off the mines), but the trolls and the count are told up front and nothing turns. |

### amberwold

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| awAcorns | One for Each | src/data/content/woldSide.ts:150 | quest | rewritten 2026-12-12, to regrade | The acorn-per-child custom is great material, but the quest is plant-three, kill-four and a fence-or-two choice only Mags remembers. |

### Fold together

**Greenwake**
- **Sallow Pit: Hands Wanted, Upper Gallery, Under the Counter and Letter for the Foreman.**
  - Your shift in the upper gallery is how you notice the carts come up a sack light.
  - The rustbacks are Hesk's comfortable explanation.
  - Corrie's letter carries Harrowgate's pressure on him.
  - The story ends at Tamsin's onions.
- **Ruth and Elspeth: Three Winters, The Torn Ear and Thirty Sheep.**
  - Ruth's missing ewes and the Ashcroft ewe in Elspeth's flock ("she charged me for three") become one neighbours' quarrel over a count.
  - Tracking Old Notch settles which ewes he took and which walked.
- **Nance's mark: Brake Pin and Hinges.**
  - One story of Nance stepping out from under Bram's name: the pin with the W, Dunstan noticing it, then the hinges and Bram's "well".
- **The Low Water: Fourthday Supper and The Summer of the Low Water.**
  - Agnes's fourthday supper is where Pell's pike story comes out, and finding the creel settles a sixty-year argument between the two families.
- **The gauge: Six Fingers into the Moot chain.**
  - The Wetlings gauge rising toward six puts pressure on the failing bridge piles.
  - Salting the ditch mouths in time becomes part of the case Maud never made.
- **The festival template (seven quests).**
  - Rebuild each on The Twelfth Boat's pattern: the three tasks are clues, the boss is the turn, and the festival's person has their own stake.
  - Hannah's lent pans could tell you who owes whom in the vale; Prudence's ice could be thick because somebody wants the fair cancelled.

**Crown Road**
- **The road debt: The Last Page, Unlit and The Toll Tower.**
  - The "W.H." in the tower book becomes Caleb Hollis's hand.
  - Hob meets the man who wrote his father's last honest toll, and Aud's lamps, Caleb's pension and the three-weighed-as-four sacks all trace to "three marks in ten".
- **The Tannets: A Letter for Davy and Cracked Axle into Company Time.**
  - Cut the two errands. Bel's letter and the thirty-four marks on Pryce's slate become the opening scene.
- **The boars: Harness Leather and The Askew Barley.**
  - Bel buys her hides off Pru's boars.
  - Fencing the sow means Cotter's End gets the litter next year.
- **The Charter Post: Spokes, Dropped Post and The Hollin Ford Road.**
  - One Bess Tull story: wolves taking carters' dogs, the bolted grey, the split bag, and Garth's wheels by Michaelmas.
- **The market: Weighhouse Pies and Word to Hollin Ford.**
  - Perrin and Tamsin price each other through Dory Pask's stall.
- **The foundry: Cold Furnace (trimmed) and The Ansbury Stone into the Gisborne chain.**
  - Tallis Dorn finding the weights two grains heavy is how Dorcas learns where the purse went.
- **The Ushers: Who Came Late into Under Seal, with Usher of the Hall as its ending.**
  - Clement Fry of the Toll Office becomes a person who takes the bargain to Amos Hollis if you don't.
- **The Waits: The Audition and The Hours.**
  - These become the chain's opening and closing scenes, not quests of their own.

**Vikings**
- **Sundown into The Holm.** Holding or losing the north bridge on race night changes what Ketil says on the Holm stair.

**Starfall**
- **Ilse's count: A Name for the Comet, Three Quarters Late and Ellis's Stones.**
  - Pryce wants the comet's path while the stipend is late.
  - Posting the count at Kelderby starts the race that puts Ellis's stones and Pugh's licence on the same star.
- **The Watch against Kelderby: The Grandmother Stane and A Lamp at Ten.**
  - The Candlemas stane match on Coldwater Tarn is the day Emlyn means to ask Tomos.
- **The skate: What the Tarn Keeps and The Other Skate.** These play as one story in two parts.

**Sickle**
- **A winter's oil: Short Measure, Warm Water and The Calf in the Bay.**
  - Robin Grice's boy has the lung fever, and Tobias Gunn's short casks go to the Kittiwake.
  - The calf is "the Grice boy's medicine".
- **Pip: Past the Red Flags and The Char Derby.**
  - Pip goes past the flags after a Derby-sized char.
  - Telling Annis decides whether he fishes the Derby at all.
- **The drowned: Iron for Alf, The Names on the Stones and Grey Meg into The Bell Under the Ice.**
  - Alf's wight walks toward the bell.
  - The five barrows lead to Ebba Lind's.

**Verandah**
- **Off Station and Late Cargo.** The buoy pin was drawn the night Garland's men needed the bar unwatched.
- **The Night Cart and The Tally.** The ring-and-cross is burned into Mab's tally and the den casks, so Penhallow's reaction pays off in Two Captains.
- **Wet Wood and the Quarter Hour (kestle.ts).** These become one beacon story driven by `vhBeacon`.

**Keys**
- **The Unpaid, False Lights, Prize Crew and Before the Tide (as the clock).**
  - Gert Vosse is the hand Merrick pays to light Smoke Key.
  - Andreu Sabater knows whether the pardons are real.
- **Captains' Night: A Verse for the Mast and The Admiral.**
  - Rook and Fitch boast about the cat, and the kittens are shared out the night they sing.

**Saltwind**
- **A Letter for Gullmouth and the Kittos.**
  - Dory carries Amos Kitto's first letter in eleven years to his daughter Nell, too.
  - What Dory did is the turn.

**Sunder (Liftwick)**
- **The rising slabs: The Slab Flock, Frayed Ropes, What the Rift Keeps and Hives on the Hanging Stone.**
  - Pol cuts the rope because his father's tally book shows the slabs rising, and nobody believed him.
  - The book at the falls proves it.
  - Marta's goats and Ada's hives become the price the town weighs in deciding whether to stay on the slabs.

**Glass Flats (Tenwells)**
- **The lamp: Struck Glass and Out in the Glare, tied to Wade's Map.**
  - Bel Sorrel walks out after the drake the night the lamp lens cracks; she is of the Sorrels who went into the pan on Ivo's road.
  - Finding her by her salt cairns makes Cass's east-or-north lamp choice personal.

### Best five

1. **The Third Item, Matter of Urgency and The Moot (gwMoot1-3), Greenwake.** The model for a storyline.
   - An old woman's procedural grudge turns into the reeve's secret: the bridge piles failing from the Pit's own runoff.
   - Maud's subtext ("She straightens a peg in the bell frame. It was straight.") is a clue, and you confirm it with your own eyes under the bridge.
   - The vote is between three positions, each of which somebody holds for good reasons. Its result is on the notice board and in Hesk's, Pell's and Ivy's mouths afterwards.
2. **Page One Hundred and Twelve (crPage), Crown Road.** The model for a detective quest.
   - The clue is decoded with a key the game already gave you, and a witness lies.
   - The crime turns out to be a kindness.
   - Each ending costs a named person something: Garth's four marks, Ferris's week, Strake's purse.
3. **Washed (sbBowden), Saltpenny.** The model for "it turns".
   - The smallest possible ask (a washed bowl) opens onto pressed men chained under the giver's own pier.
   - It is found from prints and grease.
   - It pays off a quest from another region and ends on Sam's apology for the chowder.
4. **Drinks First (twFirst), Glass Flats.** The model for "belongs where it is".
   - The whole dilemma comes from the place's water law, cut on a stone at the well.
   - All three answers have a defender in town.
   - The 'dig' ending changes the town: a reaver keeps the eleventh well, and nobody has quite forgiven him.
5. **The Widows' Turf (tlTurf), Tolmen.** The model for a kind quest with a hidden stake.
   - A yearly chore hides a forty-year grudge that the giver only admits at the third door.
   - The best ending is about getting two old women into one room, not about who gets the turf.

Close behind: The Morning Post (crElope), Wade's Map (gfMap), Two Captains (swTwo), Short Measure (vhCask). Initials (gwInitials) and Duchess (gwDuchess) are the best comic shorts.

### Faults noticed in passing

- **Prize Crew** (teeth.ts): if `teethEnd` is 'table', hob_merrick is hidden, so the clerk can never be freed.
- **Short Measure** (verandahHarbour.ts): on 'law', Clemency says Josh lost his place, but ver_josh still stands at the Winery.
- **The King's Council** (silentWaters4.ts): vh_hugh has no `when`, so a dismissed Hugh still says "Something to declare?"
- **Iron for Alf** (sickleSide.ts): the `alfwight` spawn has no bell gate, which contradicts the bell's "They don't come up the shore now."
- **The Calf in the Bay** (sickleMore.ts): `acAfter` has no option leading to it.
- **Under Seal** (ushers.ts): the 'amos' stage is never set. Fixed 2026-12-10 in the rewrite.
- **Name clashes:**
  - Liftwick has two Martas: Marta Puig the goatherd, and Pol and Rosa's mother in Callis.
  - Under Whose Mark has Dorcas Gisborne sign "L. Gisborne".
  - Three Dorcases (Gisborne, Wimble the Henwife, Pym of the Waits): fixed 2026-12-10, Gisborne is Linnet and Pym is Jenet.
  - Four Jorys (Kessell of the Fighters Guild, Pascoe the Verandah smith, Jory of Gannet's harbour, and others): Kessell renamed Hamon 2026-12-11.
  - Six Davys (Ashby, Rowe, Tannet, Hosking, Rescorla, Treen, plus Davy Fenn in Reedwater): Tannet renamed Linus 2026-12-10; the rest still to sort as their regions come up. Also two Josses (Wether, Fenn) and two Jems (Mallow, Sallow).
  - Strake is "Hulda" in npcs.ts but "E. Strake" on the board.
  - The Last Page is signed "W.H.", not Caleb Hollis.
  - Tobin is both Tobin Wether (Greenwake) and Tobin Briar (Branchley).

---

