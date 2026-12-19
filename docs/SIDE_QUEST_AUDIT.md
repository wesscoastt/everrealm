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

## Regraded 2026-12-18

The 199 quests rewritten from 2026-12-12 were read again against the same bar: **60 A, 123 B, 16 C.** The Cs:
tdJoan, cjPlan, cjBoat, gorGlass, kellCrossing, hdSledge, mgHum, mwSalt, reedLizards, calaJackals, crPie, crSpokes,
gwLetter, crHides, crStone, gfStruck. (Fixed so far: mgHum, gfStruck, reedLizards, calaJackals, tdJoan, hdSledge, mwSalt, kellCrossing, crPie, crSpokes, gwLetter, crHides, gorGlass, crStone, cjBoat, cjPlan: all sixteen.) What still holds most at B: the choice is heard only from the quest's own people
(nothing outside the Teeth, the festivals, hdRounds, awAcorns or slHives reads theirs); then informant chains (each
witness names the next) and kill-three openings; the festival quests still end on the hat, not the person.

Bugs the readers found, to fix first (all fixed 2026-12-18: Rudd at the sluice for otReed whatever hsChoice says; Gyda's hdFold choice now runs the rewritten hour/night ending; Standing Still steps aside for Kerra's weight; the Dacres go south, and Jos leaves the gap once it's closed; Sander reads given/shared/kept; no derby bear, no cairn jellies; the words and names below, with the goatherd now Mireia Puig, the colliers' ship the Sarah Dell, and Cragsby's Tonkins Colan and Nancy):
- otReed can stick: Rudd appears only if otSluice's hsChoice is 'told', so 'quiet' (or skipping otSluice) leaves you at 'rudd' with no one to talk to.
- hdFold: a fallback in actFiveB.ts sets it done and skips the rewritten ending.
- inkScale: a hook in isleSide.ts outranks Kerra's, so she won't hand over the weight until Standing Still is done.
- gwRing 'south': Ellen and Jos are still at Cold Harbour, Jos still in the gap. baHeat 'given': Sander says the cistern is still shut.
- skDerby: the skBear spawn is live at the 'fish' stage. scJellies: the jellies still spawn at the comet cairns.
- Words: scStipend's slip is signed "E. Pryce" (Aubrey Pryce); inkholm's ledger "A. Vosper" (Cyprian); lfDrop's Marta Vidal is lfFlock's Marta Puig; klMark calls Ebrel "he"; kellEscapement's "You didn't tell the Wheel" with no such choice; scRobin's 'quiet' ending says Edwin doesn't come over after he has; vsHolm's 'cure' credits a draught you never carried; cgRings' after-lines contradict Ring Forty-One; awAcorns still mentions boars; slHives' moth framing.
- Name clashes: the Margery Dell on the same quay as the wrecked Margery; Cragsby's Tegen and Petroc Tonkin against Verandah's Tegen and Petroc Hocking.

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
| baHeat | Too Hot to Bear | ambryBaths.ts:219 | quest | B (regraded 2026-12-18) | Land the choice outside the Baths (a Hill smith with a ruined hand, or Teodora's gossip), and fix Sander's after-line, which says "The cistern's still shut" on the 'given' path, where the cistern is open. |
| dyGreen | The Green Thursday | ambryDyers.ts:231 | quest | A | Wout fouled the river under a Corvo rush order, and the private/public choice costs something either way. It lands in the Corvo Job's barge price and in Tibbe's and Femke's lines. |
| fbDog | The Dog at the Last Mile | ambryFarBank.ts:243 | quest | B (regraded 2026-12-18) | Let the player find Floris's part (Hendrik's coat or purse in the ostler's loft, Smout going for Floris) instead of the Isbrand, Grietje, Wiebe chain, and let Hendrik's mother or the Salt Margaret read family/watch/split somewhere else. |
| agPumpkin | The Thirty-First Pumpkin | ambryGardens.ts:266 | quest | A (regraded 2026-12-18) | Let the Harvest show, or another Ambry line, read agPumpkinTobit, so the gardens' feud is heard outside the quest's three people. |
| pnClock | Two Minutes Fast | ambryPiazza.ts:285 | quest | A | The clock is set fast so debtors can be charged a "toll". The truth/lie choice decides whether Ruys lends the key in cjKey, and Fenna, Piet and Lapo remember it. |
| shRing | A Nod Is a Bid | ambryShambles.ts:235 | quest | A | The auction is a set piece, and Baart's side is reasonable. Each of the three outcomes (still, bought, ran) costs something and lands with Gerrit and Baart, and Mirte gets the last beat. |
| tpCurve | The Founder's Curve | ambryTop.ts:220 | quest | A | The error is Master Wolder's own, made as a nineteen-year-old journeyman, and you prove it from the cord, the drawing and the book. Three choices land with four people. |
| unLadder | Booked Until Spring | ambryUniversity.ts:213 | quest | A | Varde's lectures are copied from Agathe Roon, and there are two routes to proving it. Matthijs's named/unnamed choice lands: Varde goes, the book is reprinted, and Wilma's lines change. |
| weShort | Three Ells Short | ambryWeavers.ts:228 | quest | A | Ploeg stretches his cloth to pay a Corvo debt. Quiet or named costs either fifty looms or the seal, and lands in the Corvo gown price and in Aletta's and Dolf's lines. |
| cjChart | What Was in the Vault | corvoJob.ts:275 | quest | A | The green-seam chart and the warm stone pay off the heist. The gazette/bassa/kept choice lands with Fenna and in the Gazette. |
| cjPlan | The Corvo Job | corvoJob.ts:301 | quest | C, fixed 2026-12-18: Nanne now hides something. She says she looked and didn't sign, but the vault-book leaf in the gown lining has her name on the first crate, a spring earlier. Ask her and she owns it. | Fold it into Wax and a Key as that quest's opening scene, or mark it as the chain's hub and stop grading it as a side quest; if it stays, give Nanne something she hides that the chain uncovers. |
| cjKey | Wax and a Key | corvoJob.ts:310 | quest | B (regraded 2026-12-18) | Show both keys on Ruys's cord, or on the nail, in the pressing scene so the player notices the crow-bowed one, and let Ruys (helped) or Nico (used) react to the robbery afterwards. |
| cjPlans | The Builders' Book | corvoJob.ts:313 | quest | A | Abel's forty-year secret, a night at the press printing the Gazette's list of named debtors, and Marjolein's favour carried over from fbDog. |
| cjBoat | Blue Water | corvoJob.ts:340 | quest | C, fixed 2026-12-18: you read the hire book yourself at the Woad House and find Brecht's son Tibbe poled the Corvo's crate. Tell Brecht and she burns the page and sends him upriver, so Nanne gets your word only. Keep the page and Tibbe poles your getaway. | Make the hire book something the player finds and reads at the Woad House, and add a complication with a cost: Brecht or Tibbe learning her barge carried the Corvo's crate, and naming a price or refusing. |
| cjCloth | Four Gowns | corvoJob.ts:354 | quest | B (regraded 2026-12-18) | Let the player find the leaf when they take the gown, and have Lapo (at the Piazza counter) or Pim answer for it afterwards: the towel walk home, or Lapo knowing his signature has gone. |
| cjRota | The Night Rota | corvoJob.ts:358 | quest | A | Three ways in: cards, drink or kindness. Paying Stam's debt before he is named at the cross is what puts him on the door that night. |

### Verandah (`verandah`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| awKegs | Two Kegs Short | awschitzMore.ts:122 | quest | B (regraded 2026-12-18) | Let the barrow tracks on the jetty lead straight to the T-head and cut Ennor's stop. Show signed/reported in The Cutter's Hours (Pellow's crews at dusk). Fix 'sold', where a third keg appears under Pellow's tarpaulin though only two were taken. |
| awHours | The Cutter's Hours | awschitzMore.ts:143 | quest | B (regraded 2026-12-18) | Pay off the hat: have Grace (Harbour Board) answer for 'all', or tie Mr Dunn to the Silent Waters stranger or Ambrose Garland in a line that reads the flag. |
| fgFeet | Feet First | fightersGuild.ts:259 | storyline | B (regraded 2026-12-18) | Replace the kill-four with a contract the player has to work out (catch the gang at the landing, or follow the whistle), and put Wyn in the Guild hall when fgLad is 'hob'. |
| fgLights | Wreckers' Lights | fightersGuild.ts:292 | storyline | B (regraded 2026-12-18) | Tie it to Silent Waters, where Hugh stamps a pre-written clearance: letting Hugh carry the slip to the king should matter there; and replace the kill-four with a night watch on the Head. |
| fgWord | The Guild's Word | fightersGuild.ts:311 | storyline | B (regraded 2026-12-18) | Make king/free show later: the Guild in the king's colours sent to clear a quay or collect a debt (Gullmouth porters), or the free Guild losing a caravan contract, seen in another quest. |
| gorDrew | The Grandson | gorranMore.ts:125 | quest | B (regraded 2026-12-18) | Make finding Drew the player's work (the slip, a bloody practice sword at the smithy, his bed unslept in), and let Kenver or the Arena read paid/told/again. |
| gorGlass | Fight Night Glass | gorranMore.ts:138 | quest | C, fixed 2026-12-18: both choices now show. With a man on the wall, Col Penrose stands in Tressa's rows on fight nights. With the bill, the bottles keep coming and Tressa says so. The slip opens The Grandson: show it to Agnes. | Fold it into The Grandson as its opening clue (the slip found in Tressa's beans sends you to Agnes), or make bill/wall show on fight night: a man on the wall, or more glass. |
| vhRope | The Rope on the Step | hangmansHouse.ts:87 | quest | A | The knot (seven turns, not thirteen) and the prints tell you who did it before anyone says. Both men are reasonable, the Honest path makes Thomas say what he never said, and the king strikes Will Angove's name from the roll. |

### Saltwind (`saltwind`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| fgChapter | The Gullmouth Chapter | fightersGuild.ts:277 | storyline | B (regraded 2026-12-18) | Make the player find the Tuesday (the chapter ledger's forty marks a week, or the knot on the crane steps) instead of being told, and let Harrowgate or the porters' strike read fgJory somewhere outside the Guild. |
| dlQuest | The Red Lamp | daejon.ts:250 | storyline | A | Twelve parts that build on each other: the red glass, Morvah's bind, the fish-basket file, the escape, the reeve, and a companion at the end. Two weak spots: the wait of eight quests is close to padding, and the 'law' and 'his' endings read almost the same. |
| coDues | Dues | company.ts:364 | storyline | B (regraded 2026-12-18) | Let the choice land in coReckoning or in Avis's lines, and make Avis's hand in the book matter: she is the next chapter's trusted contact. |
| coHen | The Black Hen's Other Owner | company.ts:469 | storyline | B (regraded 2026-12-18) | Use what the player already found: Avis wrote the false warehouse entry in Dues, so let the Exchange book or Josiah show her name beside C. F.'s, and the choice becomes whether to trust the person you're reporting to. |
| fdQuest | Fisherman Dave | fishermanDave.ts:456 | storyline | rewritten 2026-12-18, to regrade | It ends on two people, and Walter's bread-and-minnows scene is good comedy. But it has no choice, fifteen kills and five fish "anywhere" are padding, and the Cursekeeper has no setup before he is on the road. It is written to the owner's brief (docs/briefs/fisherman-dave.md), so changes need the owner. |
| rwPage | A Page Goes Missing | gullmouthRopewalk.ts:81 | quest | A | The "easy" test is carrying a boy's theft record so it can be used to blackmail his mother, and Silas will read it to you if you ask. Nell/burn/watch each cost something, and the watch choice shuts the Cellar's door for good. |
| gullNell | Nell's Father | gullmouthSide.ts:94 | quest | A | Amos turns out to be Nell's father, and he asks you to tell her he is dead. All three answers are reasonable, and each ends on Nell; the 'asked' answer pays for honesty "Nobody does that down here." |
| gullMargery | The Margery's Bell | gullmouthSide.ts:147 | quest | A (regraded 2026-12-18) | Explain how Nessa knows the crew are in Saltpenny (something taken off the Hen), and pay off the polished bell ("someone who missed her"), which is never followed. |

### Crown Road (`crownroad`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| colVolume | Volume Ten | collegium.ts:255 | storyline | B (regraded 2026-12-18) | Let Ilse's reply land: her name in the next Observations or a line at Scarth Watch on 'told', and her logbooks stopping again on 'kept'. |
| colPages | The Thirty Pages | collegium.ts:263 | storyline | A | The clue is in the world, and Marchbank's twelve-year secret comes out of it. It lands at the Sitting, with the Waits in the gallery. |
| colFigure | A Span for Three Feet | collegium.ts:270 | storyline | A | The gauge you measure and Crewe's bribe. The choice lands at the Sitting. |
| colSitting | The Licence | collegium.ts:277 | storyline | A | The payoff, with options opened or shut by your earlier choices. |
| coWeight | The Clerk's Window | company.ts:255 | storyline | A (regraded 2026-12-18) | none |
| coReckoning | The Reckoning | company.ts:655 | storyline | A | How much proof you bring changes the scene. Three destinations, and lasting changes to Avis and Constance. |

### Saltpenny (`saltpenny`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| coSalt | Saltpenny Keeps No Book | company.ts:548 | storyline | A (regraded 2026-12-18) | none |

### Callis (`callis`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| coBonded | Bonded | company.ts:559 | storyline | A | The fire choice comes once and is final. Gilbert dies, Jordi lives or dies, and replacement clerks appear afterwards. |
| clGauge | A Finger and a Half | callisSide.ts:144 | quest | A | The filed plate, the key list and the brass dust on the gloves, and Bernat's reasoning is fair. One gap: `callis.ts` READING still gives the Morning Tower 'a finger and a half' after the plate is recut. |
| clNet | Rosa's Net | callisSide.ts:162 | quest | B (regraded 2026-12-18) | Give the mark choice a real cost (Pep's mother or Tonet Mas wanting it otherwise), or let Pep appear on the quay. Cut the hemp to one scene with the rope-sellers. |

### Bright Coast (`bright`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| tdJoan | Numbers, Not Adjectives | callis.ts:315 | quest | C, fixed 2026-12-18: Joan wants the white itself, not the towers; a bond vault under the plaza (The Works) with a heave to measure and the Works Committee's own figures, "Not for the Warden"; the letter choice is what it carries and how | Give Joan's ask its own work (measure what the Warden doesn't: the bond vaults under the plaza, or a skyfarm slab), and fold the letter choice into what you find. |
| callisLetters | Off the Constant | callis.ts:331 | short | A (regraded 2026-12-18) | The Isidre and Jaume letters are still one-line texture. Have one of them touch Pol's story, or cut to the one letter. |
| cbPot | The Feast Pot | feastPot.ts:83 | quest | A | Montse can't taste and hides it, and the truth/kindness choice ends on her. Padding to cut: the leg of fetching two things and killing three jackals. |

### The Keys (`keys`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| bfArticles | Under the Black Flag, I: Sign the Articles | blackFlag.ts:195 | storyline | B (regraded 2026-12-18) | Pay off the torn page: Ned Vey or the Table should name it when Sorrel's articles are laid down in V. Otherwise fold this chapter into II's opening. |
| bfMary | II: No Quarter | blackFlag.ts:205 | storyline | B (regraded 2026-12-18) | Replace the kill-three with something the wreckers can be talked out of or bargained with (they have already stripped her hold, and know who did), so the first lead comes from them. |
| bfLady | III: The Grey Lady | blackFlag.ts:218 | storyline | B (regraded 2026-12-18) | Give the player something to work out (the Swallow's tally against the Mary's manifest, or Sorrel's mark on a cask) in place of the informant chain, and let Sorrel react in V to someone having sat at his table. |
| bfMaroon | IV: Marooned | blackFlag.ts:235 | storyline | A (regraded 2026-12-18) | Fix Nan's line that Bess "made you bosun over me": a bosun ranks below a quartermaster. |
| bfVote | V: The Captain's Vote | blackFlag.ts:197 | storyline | A | The table, the duel in the Cockpit, a three-way judgement (gallows, marooned, careen) and Bess retiring. |

### Amberwold (`amberwold`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| bwLend | The Lending Chest | branchleyMore.ts:73 | quest | B (regraded 2026-12-18) | Put Ivo on screen (on his lamp round, or at the camp) so he answers for waiting, and let up/told/moved show in another Amberwold quest. On 'moved', Nye still sits at the camp saying "Give us the morning" forever. |
| awDark | The Dark Mile | darkMile.ts:138 | quest | A | The posts are the clues, the chandlers didn't know, the 'deal' option is reasonable, and it ends with Wat standing up. Two fixes: you walk the posts twice (look, then tallow), and 'cut' pays 600 against 420. |

### Greenwake (`greenwake`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| cpRoad | Why the Cockerel Crossed | cockyRoad.ts:101 | quest | B (regraded 2026-12-18) | Use the thread it already has: "a clutch a carter brought me the year after. I never knew whose." Let that carter have known where Old Brass went, so there is a turn and not only a report. |
| firstDay | First Day in Hollin Ford | firstDay.ts:156 | quest | A (regraded 2026-12-18) | The turn sits behind an optional question most players will skip; give Davy one line that makes the question hard to miss (he watches the road while he talks). |
| crAmends | Salt Back | hagwormSalt.ts:237 | short | A (regraded 2026-12-18) | none (optional: Tobin or Joss's ordinary lines could mention the boar coming back by spring). |

### Greywaste (`greywaste`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| gwRing | The Ring of Black | coldRing.ts:92 | quest | B (regraded 2026-12-18) | Make the outcomes true in the world: on 'south', Ellen and Jos are still standing at Cold Harbour, and Jos still sits in the gap saying the sheep don't mind the dark. Let Wat speak to the Pryce cart. Jos also says "You looked at the cart. I saw you" even if you never did. |
| gwGround | Grey Ground | greyGround.ts:87 | quest | A (regraded 2026-12-18) | Let the dug-ground bed or Nell's kale show outside her gate (Wat Aske, the tally shed, a Cold Harbour line), and link Pryce here to Ring of Black's A.P. |
| gwFen | Will-Lights on Wyke Fen | greywasteMore.ts:130 | quest | A | You follow Hob's chalk to find him ("lights ahead, keep left"), and he isn't lost: he won't leave. Home, map or lamp are all fair, and Meg's after-lines ("half a son is worse than none") land each one. |
| gwPost | To Be Called For | greywasteMore.ts:146 | quest | A | A mail round that turns into writing to a dead digger's mother for a man who can't read. The truth/north/tag choice is between kindnesses, and Wat's "Put that he sang. He couldn't sing. Put it anyway." is the bar. |

### Held (`held`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hkBess | Bess | fellBess.ts:98 | quest | A (regraded 2026-12-18) | Let the son, or Garth with the flock, appear once so the down/stay choice is seen outside Wilf's own bench. |

### Vikings (`vikings`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| dmQuest | On Her Word | disa.ts:227 | storyline | A | Your own question uncovers that Bjarke sold her out. Three endings, and it closes on Disa putting her hoops in. |

### Gannet Cliffs (`gannet`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| cgHook | The Nameless Hook | cragsbyMore.ts:139 | quest | A | The landsman's knot, Ewan's silence, and the surveyor's plan to blast the stack. Three choices: hook, book, burn. |
| cgWall | Through the Wall | cragsbyMore.ts:176 | short | B (regraded 2026-12-18) | Put Tegen (or Loveday) on screen and read cgLambs from The Egg Money's Tonkins; also rename the pair, since Verandah already has a Tegen and Petroc Hocking, brother and sister. |
| cgEggMoney | The Egg Money | gannetEggs.ts:108 | quest | B (regraded 2026-12-18) | Let the choice land outside: Loveday, Petroc on the ropes or gone to Callis, read in Through the Wall's Tonkin cottage or a later Cragsby line. |
| cgRing41 | Ring Forty-One | gannetEggs.ts:121 | quest | B (regraded 2026-12-18) | Land it in Callis: Pilar, the fleet or the Assembly reading published/pilar/lie in a Callis quest or line. |
| cgRings | Brass Rings | gannetMore.ts:120 | quest | B (regraded 2026-12-18) | Let the book revelation lead somewhere (Noah asks the Collegium to print the grandfather's name, at a cost to him), and fix or cut Noah's stale after-lines. |
| cgFigure | What the Sea Brought | gannetMore.ts:122 | quest | A | You look at the figurehead and read "Llum de Callis" yourself. Kitty and the Pascoe children are both in the right, and even Morwen can't choose. Kitty's after-lines (the lamp in its hands; twenty marks given back) carry it home. |

### Hagworm Wood (`brambledeep`)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hwClamp | The Collier's Night Off | hagwormColliers.ts:120 | quest | A (regraded 2026-12-18) | Rename Wat's ship: "the Margery Dell" sits on the same Gullmouth quay as the wrecked Margery. |
| hwWat | Bound | hagwormColliers.ts:138 | quest | A | Jethro isn't the man Wat thinks ("Four winters, and he never asked me for a blanket"). Run or ask both land: Wat turns up on Gullmouth quay as a ship's boy, and Jethro keeps the letter with his name spelled wrong. |
| hwShort | Short Count | hagwormMore.ts:231 | quest | A | You count the stacks yourself, the carter admits what he signed, and it opens onto Pryce and No. 1 Drift. All three choices cost something and land (Delia's line reads hgProps, and Sefton cuts the extra oaks). One line needs fixing: "Thirty-six marks a load... Twelve on every load" does not match the four props. |
| hwSpore | Spore Season | hagwormMore.ts:275 | short | B (regraded 2026-12-18) | Replace the kill-six with a scene where the player sees Sefton not hear (a fall called on the line), so the player is the one who notices. |
| hwBrothers | What Sefton Can't Hear | hagwormMore.ts:287 | quest | B (regraded 2026-12-18) | Show the Lammas visit: Sefton at Hollin Ford with Pell and his slate, or a Pell after-line that reads told/slate. |
| crCart | The Hollin Ford Salt | hagwormSalt.ts:220 | quest | B (regraded 2026-12-18) | Make the sawing land and be found: let the player read the cut themselves, and have Ide Marrow and Odo Fenn (whose nephew Ada names as the culprit) speak to it at Fellers' Camp, so the 'ide' choice costs someone you can meet. |
| hwHen | The Hen Money | hagwormSide.ts:113 | quest | A | It starts from a note found in the oak, has a gentle stake in Ide paying her father's debts, and offers two good answers (pay or put it back). It ends on "Paid. I.M." going into Ruth's tin, which keeps it warm, not grim. |
| hwFly | Where Fly Went | hagwormSide.ts:142 | quest | B (regraded 2026-12-18) | Let the cub land in the camp: Odo or Ide react to a thornback under a feller's bench (or the 'left' cub turns up in a later event), and fix the 'left' path, where the toast has you carry Fly but the notes and Jabez say she limped home ahead. |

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
| hgBlue | Dora's Blue | harrowgateSide.ts:324 | quest | B (regraded 2026-12-18) | Give the bucket/paper choice a cost: have Pryce react to the stolen slag or to Delia's paper on the kiln wall, and let Ozias (or his glass) appear somewhere in Ansbury. |
| rdRedDog | The Red Dog | redstoneBarrens.ts:150 | quest | A | Three signs undo the monster (a dog's prints, not a wolf's; blood that isn't the ewe's; bones beside a warm bed). The beast is guarding a dead man, and Saul's after-lines differ for home, shot and cairn. |
| rdCornet | Second Cornet | redstoneBarrens.ts:168 | quest | A | The pawn ticket leads to Billy and then to Kemble's card school, and each of redeem, told and Delia changes how the band places at Lammas. |
| rdOchre | The Reddest Red | redstoneMore.ts:131 | quest | B (regraded 2026-12-18) | Split the find from the dig so the player knows whose grave it is before choosing, put Tamar on screen, and rename her (actThree already has a Tamar). |
| rdCisterns | The Keeper of the Thirsty Mile | redstoneMore.ts:126 | quest | A | The clue is in the narration ("He hasn't blinked once"); the culprit is a loving niece, and both told and cleaned are defensible. |
| rdRain | Rain for Sale | redstoneRow.ts:132 | quest | A | The CLOUD POWDER sack, hazel rod and water map show the rainmaker is really a dowser. Four choices, it's funny, and Pike's "nobody's ever shaken my hand after" ends it. |
| rdPost | The Scattered Post | redstoneRow.ts:147 | quest | A | The open letter reveals Tom Dunn is leaving, and the branch where you keep it back lands on Lizzie from Rain for Sale ("I'm going to be very calm"). |

### Held

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hdKnock | Three and Three | heldSide.ts:178 | quest | A | The knocking is Edda's Risen brother Col, and the choice to lay him down or "knock back" is between two kinds of love. |
| hdFold | The Last Fold | heldSide.ts:212 | quest | B (regraded 2026-12-18) | Give it a turn (Ursel's real reason for keeping the gate shut, or something Lew isn't saying about the folds), and update actFiveB.ts gFold2 to send the player into 'hour'/'night' instead of straight to done. |
| hdSledge | The Late Sledge | lateSledge.ts:111 | quest | C, fixed 2026-12-18: one find instead of two tallies: the sledge with its load, a drag mark to the barrow, a passage dug by hand, the stone moved, a green ring in the dust and the syrup in Oswy's coat; one wight at the mouth; the torc goes back on the dead man | Replace the 3/3 crates and 3/3 wights with one discovery (the barrow opened by Oswy's own hands, the dead walking because of it) so the torc is found, not shown. |
| ngStrap | Ring for the Wall | northgateBell.ts:89 | quest | A | The cut strap, the H.P. whistle and the knot in Edda's roll lead to Hal at his father's peg. All three of old, rung and slip are fair, and the after-lines differ. |

### Wrath

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| hsDickon | Dickon | holmeDrain.ts:141 | quest | B (regraded 2026-12-18) | Put the ganger on the map: let the 'paid' path (or a stump-clue option) confront him or his paper, and have the choice read in another Holme quest or at Harrowgate. |
| hsTraps | Empty Traps | holmeDrain.ts:155 | quest | B (regraded 2026-12-18) | Land it: Kezzy on the staithe (shared) or the Buntings gone from Stilt Fort (reeve) should show in Holme, e.g. Peg, Tilney or Dickon's Stilt Fort path. |
| hsPunt | What the Mere Gave Back | holmeMore.ts:93 | quest | A | The GEDGE transom found "in the shallows" carries a family loss, and the choice to take it home or burn it ends on a person; the spiders are filler. |
| hsReed | Rooted Out | holmeMore.ts:117 | short | B (regraded 2026-12-18) | Cut the boar counter and open on the rooted beds and the sow; give Tilly a stake (she sold bundles to the drain company, or the wheat path costs her with Harrowgate). |
| hsBab | Eel Sunday | holmeSunday.ts:145 | quest | A | Funny: the old rule on the first page, and Sim knew all along. |
| hsTrack | The Old Road | holmeSunday.ts:162 | quest | A | The oak road and the bent spears are found by looking, the surveyor's father gives it a stake, and you choose to send it round or record it; the adders are filler. |
| otSluice | The Sluice | outer.ts:396 | quest | A (regraded 2026-12-18) | Cut the three-jelly kill counter that still opens it. |
| otReed | Brittle Reed | outerSide.ts:224 | quest | B (regraded 2026-12-18) | BUG: Rudd's NpcDef (outer.ts) has `when: g.flag('hsChoice') === 'told'`, so anyone who chose 'quiet' in otSluice, or skipped it, is stuck at the 'rudd' stage with no Rudd to talk to; gate the quest on the same flag or make Rudd always present. |

### Inkholm

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| inkCrossing | The Crossing | inkholm.ts:255 | storyline | B (regraded 2026-12-18) | Add the beat where you tell Reuben (on the boat at Gillsby) or don't, so the choice is played rather than implied. |
| inkGillsby | Gillsby Staithe | inkholm.ts:272 | storyline | B (regraded 2026-12-18) | Replace the cap counter with one greyed person you know by name (and a choice about them), or fold the chapter into Reek-Fires. |
| inkReek | Reek-Fires | inkholm.ts:291 | storyline | B (regraded 2026-12-18) | Make the bribe something you find at the fires (an unlit ring with Black Hythe's mark, a councillor at one fire) rather than Bryony's closing line; inkTristram is read only in Bryony's next line. Note: the ledger is signed "A. Vosper" while he is Cyprian Vosper. |
| inkHythe | Black Hythe | inkholm.ts:275 | storyline | A | Vosper's evasions and the ledger in his office are found by looking, and the Charter-or-Bryony choice is read in later chapters. |
| inkPriory | Corra Priory | inkholm.ts:291 | storyline | A | The tomb inscription ("IF THIS STONE IS MOVED, BURN IT AGAIN") makes the boss fight mean something, and it ends on Tristram asleep. |
| inkScale | Short Weight | inkholmMore.ts:151 | quest | A (regraded 2026-12-18) | Fix the numbers (Nance says half a stone short in three, the beam shows 13 lb on 14) and the hook order: isleSide's Kerra hook (registered later) opens Standing Still whenever inkPriory is done, so Kerra won't hand over the weight until isJowan is finished. |
| inkSummer | What the Summer Kept | inkholmMore.ts:162 | quest | A | The whistle, the E and L notches and Lowdy make you piece the summer together, and three fair choices follow. |
| inkGall | Store Ink | inkholmThird.ts:159 | quest | A | The ink fading on the racks is found by looking, Agnes is complicit rather than evil, and Mary's tally gives the human cost. |
| inkLong | The Long Reek | inkholmThird.ts:174 | quest | A | The salt ash and the T.K. bucket lead to a grandfather's story. Bug: Tristram is 22 in inkholm.ts but 15 here. |
| isJowan | Standing Still | isleSide.ts:158 | quest | B (regraded 2026-12-18) | Change the decision to something other than truth/kind lie (e.g. whether Jowan may sit with Senna at Hale's against the doctor's quarantine) and let Senna's fate show later. |

### Kell

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| isCog | The Wheel's Cog | isleSide.ts:174 | quest | A (regraded 2026-12-18) | Small bug: on the 'kenver' path the cog is never taken from the player (hdK says "give him the cog"); take it and let Kenver wear it in kell.ts. |
| kellCrossing | The Island That Smokes | kell.ts:256 | storyline | C, fixed 2026-12-18: Jory has a stake: he carried Hext's crates over at Easter; on the Brasswick quay you tell Ebrel or keep it (kellJoryHold), and Ebrel and Jory read it at the end | Fold it into Let It Out Slow as its opening, or give Jory a stake of his own on the crossing. |
| kellVents | Let It Out Slow | kell.ts:262 | storyline | B (regraded 2026-12-18) | Put a person at the valves (Kenver caught trying the Stack again, or a Kilnfolk who won't pass the automata) so the spanner clue becomes a scene. |
| kellCogs | Worn on One Side | kell.ts:274 | storyline | B (regraded 2026-12-18) | Replace the mite drop with taking the cogs from the stripped spares in the stores (or the mites' hoard from isCog), so looking, not killing, gets the evidence. |
| kellHext | Page Four | kell.ts:263 | storyline | A | Page four is found by reading, and the choice between Hext and Kenver is read in later scenes. |
| kellEscapement | The Escapement | kell.ts:308 | storyline | A (regraded 2026-12-18) | Kenver's line "You saw the board. You didn't tell the Wheel" claims a choice the player was never offered; add the option to tell Ebrel about the board, or cut the line. |
| klMark | The Apprentice's Mark | kellMore.ts:135 | quest | A (regraded 2026-12-18) | Pronoun bug: Ebrel is a woman (voices/cast5.ts) but the 'wheel' after-line says "he said it was honest" (and tW's "He'll know my hand" reads oddly); landing outside Brasswick would lift it further. |
| klTick | Old Tick | kellMore.ts:139 | quest | A | Agnes's brass for nine roofs against a child's mechanical friend is a hard choice, with a slates third way and Demelza's "Go away." |
| klTallow | Eleven Hours Fast | keysKellSide.ts:147 | quest | A (regraded 2026-12-18) | none (optional: the town choice could show in Brasswick's actual lamp timing). |

### Verandah

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| kBeacon | The Quarter Hour | kestle.ts:170 | quest | A | The jackdaw nest is a red herring before Kensa's practice fire; her uncle at Carn Hold gives the stake, and naming the pony "Quarter" ends it. |
| kFolds | Bad Ground | kestle.ts:185 | quest | A | The offal sack and pony tracks lead to the butcher buying fallen stock, and Thirza's "I'll sell him lambs in the spring" ends on a person. |
| mgHum | Touch Nothing That Hums | magesGuild.ts:183 | storyline | C, fixed 2026-12-18: the stone hums under your palm as you take the rubbing (Game.takeRubbing sets mgHumFelt); Selina asks about it | Send the novice to one named stone that hums when rubbed (a toast or sound), so the truth/lie answer is a real choice about something the player felt. |
| mgSink | Where the Ground Sinks | magesGuild.ts:201 | storyline | B (regraded 2026-12-18) | Let Kestle (Thirza Rosewarne's fold) show case or back, and fix slEnd's 'burn' line, which says "the stone in the case" even when you put it back under the turf. |
| mgSlow | The Slow Teaching | magesGuild.ts:197 | storyline | A | Peder's floor; burn or teach is a real dilemma ("cruellest thing I've ever done"). |

### Keys

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| kyCount | The Count | keysKellSide.ts:160 | quest | A | Nineteen against sixty, and Sal can't read the page, so an honest book becomes the turn; the crabs are minor filler. |
| conchCrabs | Hatchlings | morrowTowns.ts:117 | quest | B (regraded 2026-12-18) | Cut or shorten the six-crab cull so the nest is the start, and gate the "watch after dark" step to night (it works at noon). |
| dinahSalt | An X on the Key | saltpenny.ts:248 | short | B (regraded 2026-12-18) | Fold it into The Keys' Own as that quest's first dig, or give the first find a small turn. |
| dinahKeys | The Keys' Own | saltpenny.ts:256 | quest | B (regraded 2026-12-18) | Add a choice, for example whether to tell Dinah what the page says now or after Gale's Last. |
| dinahGale | Gale's Last | saltpenny.ts:265 | quest | B (regraded 2026-12-18) | Offer the dilemma the scene already voices (does the Mercy learn who she is?), have someone outside saltpenny.ts read it, and end on Dinah, not her shop line; rename her (redstoneRow has Dinah Sell). |

### Crownroad

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| ksRam | The Ram That Was | kingShep.ts:127 | quest | A | Funny, and the tally line "To the pot. J. Varley" is the turn; the choice between truth and legend lands in the next quest and the after-lines. |
| ksFlock | The Flock Shall Rise | kingShep.ts:171 | short | B (regraded 2026-12-18) | Make the wolves part of finding Varley's ewes rather than a 0/4 counter, and spawn Varley in the fleece for 'met' (the crowning and after-line say he is standing there, but his NPC only exists at the 'varley' stage). |
| lampBell | The Second Bell | lamplighters.ts:261 | storyline | B (regraded 2026-12-18) | Let told/kept change something real in Short Measure or The Warden's Hand (who Pike suspects, whether Hester trusts you with the keys), and fix Hester's "three is what they took" when you saw four barrels go. |
| lampMeasure | Short Measure | lamplighters.ts:261 | storyline | A | Kit and Sam are both right (the ladder against the ledger), and Clement copying "everything I don't like" ends on him. |
| lampHand | The Warden's Hand | lamplighters.ts:290 | storyline | A | Pike, four endings including Kit taking the blame, and the candles on Tanners' Row; it is read in Muster. |
| mgPetition | The Collegium's Petition | magesGuild.ts:166 | storyline | A | Gilby is not the thief (the sailor and the shilling prove it), and a misread third mark proves the copy; share or expose are both fair. |
| musRoll | Sign the Roll | muster.ts:231 | storyline | B (regraded 2026-12-18) | Let the twine lead to a face (a Warden or Works butcher seen in this chapter) rather than leaving the feeder unnamed until the last chapter. |
| musTwice | Paid Twice | muster.ts:221 | storyline | A | Pryce's pay list ("D. Rowe, intelligence, 3s") and Davy's "they pay me with her rent" turn a hero into an informer, and struck-or-turned is read in The Muster Stands. |
| musToll | The Long Stretch | muster.ts:246 | storyline | B (regraded 2026-12-18) | Let the cutting be talked down or end with Ossie alive and recognised, so the choice about the toll is made with a cut rider in front of you, not after you killed him. |
| musBanner | The Muster Stands | muster.ts:236 | storyline | A | It calls in Kit or Sam (reading lampEnd), Ivo and Clement: the world remembers across two factions. |

### Glades

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| glLantern | The Lantern Pool | lanternPool.ts:98 | quest | B (regraded 2026-12-18) | Put Wenn on screen (the told/kept choice is about a boy you never meet), and fix the told path, where Nan says Wenn will dig the sacks out and then asks you to "pull the sacks for me"; Liftwick and the Callis buyers still never read the result. |
| mwFlood | Flood Marks | morrowSide.ts:185 | quest | B (regraded 2026-12-18) | The result lands only in Orla's after-line; have Callis (the Assembly, or Marta Vidal's tower readings) or Reedwater's own people read mwFlood. |
| reedLizards | Sawgrass | morrowTowns.ts:54 | quest | C, fixed 2026-12-18: the big one lies up under the walk; you cut the ring off it, Orla reads it, and you hear Lorne out and decide at his counter; his shop lines read reedLorne | Make the ring a world find on one marked lizard and put Lorne in the scene (his shop dialogue should read reedLorne). |
| rwRoofs | The Reed Roofs | reedRoofs.ts:95 | quest | B (regraded 2026-12-18) | Let the player find the closure notice, and give the "bill" side a person who loses by it so the choice costs something. |
| rwNails | The Bright Nails | reedwaterMore.ts:69 | quest | A | The pincer bruises and lamp-oil drips lead to Hessie; kept, back and waiting are all fair, and it feeds The Fenn Boys. |
| rwSons | The Fenn Boys | reedwaterSons.ts:70 | quest | A | Joss at the trough tells why the letters stopped, and the letter, spared and home endings each land on Hessie ("You pressed too hard. Come home at Lammas."). |

### Glassflats

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| gfCaravan | The Late Caravan | lateCaravan.ts:81 | quest | B (regraded 2026-12-18) | The choice lands only in Dora's after-line (nothing else reads gfCaravan or Whetstone), and Sam is narrator text, never a person you talk to. |
| mwSalt | The Fourth Well | morrowSide.ts:212 | quest | C, fixed 2026-12-18: Ennis paid for the salt and paid Dace to carry it (the tally says so); Drinks First reads mwSaltEnnis, and on the quiet path Dace tells you; Sarn, the reavers' headman, talks first and gives up the board or fights | Reconcile mwSalt with twFirst (tenwellsMore.ts): either Ennis paid Dace to pour it and Drinks First reads mwSaltEnnis, or drop the Ennis reveal; and let the reavers at the wells be talked to, not just killed. |
| tenReavers | Salt and Glass | morrowTowns.ts:104 | quest | B (regraded 2026-12-18) | Make the hood a find, or better, have one of the six be Orpah Avery's boy, who can be spared, so the turn happens in the field instead of at the hand-in. |

### Amberwold

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| abOats | Off Her Oats | offOats.ts:71 | quest | A | The bitter powder, the yard's own key and Quick's board point to Jenna's own lad; stewards or keep each change where Salt Lick finishes. |
| mwNights | The Long Nights | morrowSide.ts:197 | quest | B (regraded 2026-12-18) | Make the widow Fenn a person you speak to at her post, so the reveal is a scene, not a toast. |
| woldLamps | Lampwick | morrowTowns.ts:63 | quest | B (regraded 2026-12-18) | Replace the 0/6 dust count with a dusk round alongside Ivo where the player can notice his eyes before he says it. |

### Bright

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| miradorLight | Someone on the Bench | mirador.ts:251 | quest | B (regraded 2026-12-18) | Give the three options a cost: Pau can refuse, the office job can cost Clara the bench or the letters, or 'quiet' can leave her out in the winter, shown in a later visit. |
| miradorShip | The Bona Sort | mirador.ts:256 | quest | A | Short, with one sharp turn (he wasn't lost five years ago, he signed on): "Or he's decided to." |
| calaJackals | The Racks | morrowTowns.ts:95 | quest | C, fixed 2026-12-18: the den is a find in Vicent Sorell's new vines north of Cala Roja; you settle it with him at his press (he pays out of his vintage, or Nuria pays half a fence), Nuria closes it | Put the den and the press-marked cloth in the vines to be found, and make the choice about Vicent and his vines, with a cost either way. |
| cbBrand | The Roja Brand | rojaBrand.ts:82 | quest | A | The R is cut backwards from a print, and Quim knows the young hand on the tally before he reads it; guild or family is fair. (It has the same three-finds-then-two-choices skeleton as Off Her Oats, and Biel never appears.) |

### Sunder

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| lwKitchen | Neus's Kitchen | liftwickKitchen.ts:82 | quest | B (regraded 2026-12-18) | Give the down/hearth/stayed choice a real cost (for example the lease money, the skyfarmers, or Neus refusing Roser) so it is a choice between reasonable people, not three kind endings. |
| liftSlabs | Higher This Summer | morrowTowns.ts:219 | quest | A (regraded 2026-12-18) | Small: the hand-in narration names Ada Moss as the one who moved the cord before you have any evidence; a clue on the cord (her hive hitch) would let the player work it out. |

### Greywaste

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| gwMart | Letters for Mart | martLetters.ts:81 | quest | A | The shed tally ("the last five has only three"), the unsent letter and the boots with straw are all found by looking; the mother's reply ends it on her. |

### Gannet

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| otRope | The Long Rope | outer.ts:376 | quest | B (regraded 2026-12-18) | End on Skene or Jenkin rather than the "your share of the season's eggs" reward line, and give the "cut" choice something visible on the cliff; also delete the unused 'foxes' spawn. |
| otEggs | One in Three | outerSide.ts:209 | quest | B (regraded 2026-12-18) | Make the slip ambiguous (a mark, a tally, a hand) so the player has to compare it to something before they know it's Jenkin; have someone besides Loveday read otEggs. |

### Tolmen

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| otStone | The Holed Stone | outer.ts:418 | quest | B (regraded 2026-12-18) | Replace the five wolves with a reason to be at the stone, and let stChoice show outside outer.ts's own three speakers. |
| otCroup | Croup Winter | outerSide.ts:231 | quest | A | Stone or kettle, and the old keeper concedes: "It never cured one. It told them where they were from." |
| bellRung | The Passing Bell | passingBell.ts:208 | storyline | A | The roofless chapel, the penny and the "Jenna" slate, waiting until night, the Second's test, and a dog "with a stone tied to it". |
| bellPrice | What the Bell Costs | passingBell.ts:215 | storyline | A | The ring under the good shirt; law or Bell is the best grey choice in the set, and Morwenna's after-line differs. |
| bellFire | The Third's Fire | passingBell.ts:222 | storyline | A | Elias with the oil, and Pryce's pay book ("props, oak, 9 ft, deferred"); stopped and burned are both arguable. |
| bellTenor | The Tenor | passingBell.ts:239 | storyline | B (regraded 2026-12-18) | Put Mylor on screen as a person rather than a toast through a door, and let the Tor moot, Wilmot or Joss answer bellEnd. |

### Vikings (Outlaw Fortnight event)

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| owWanted | Wanted: Garret and Calloway | outlawFortnight.ts:168 | quest | B (regraded 2026-12-18) | Let the player find Leah's part (a token, a ledger, a witness), and give a way to act on it, to confront or expose her, that a later ending reads. |
| owJob | The Pay Cart | outlawFortnight.ts:180 | quest | B (regraded 2026-12-18) | Explain why Ruby's pardon is in the counting-house box, and have the Fortnight's ending, or Ruby herself, answer owPardon. |
| owHunt | The Charter's Business | outlawFortnight.ts:196 | quest | B (regraded 2026-12-18) | Give the Charter route a scene of its own (someone with a stake in the bounty) instead of a fight between two story beats. |
| owLast | The Last Ride | outlawFortnight.ts:195 | quest | A | Ruby selling Hob is the turn, with three endings per side, broadsheet cartoons that change, and the coats. |

### Saltwind

| quest id | name | file:line | depth | grade | what it lacks (for A: what makes it work) |
|---|---|---|---|---|---|
| navalFirst | First Command | naval.ts:221 | quest | B (regraded 2026-12-18) | Show the sternpost mark when the raider goes down, and have Nessa or the Kell boats read halMark. |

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
| gwNotch1 | Three Winters | greenwake/ashcroft.ts:235 | storyline | A (regraded 2026-12-18) | none |
| gwNotch2 | The Torn Ear | greenwake/ashcroft.ts:253 | storyline | B (regraded 2026-12-18) | Make Notch a prepared hunt (bait, a hide, a night watch) rather than a kill-one. |
| gwDuchess | Duchess | src/data/content/greenwake/ashcroft.ts:205 | quest | A | Works: the lost hen turns out to be Dilly hiding her from the pot. Telling the truth saves the hen but costs Dilly a chore, and lying saves Dilly but costs the hen. It ends on Dilly: "You said you'd find her and you did, and then she went in the pot." |
| gwStrays | Thirty Sheep | greenwake/ashcroft.ts:288 | short | A (regraded 2026-12-18) | none |
| gwMoot1 | The Third Item | greenwake/moot.ts:187 | storyline | B (regraded 2026-12-18) | Give the Hesk leg something to find, or fold it into Matter of Urgency. |
| gwMoot2 | Matter of Urgency | greenwake/moot.ts:203 | storyline | A (regraded 2026-12-18) | none |
| gwMoot3 | The Moot | src/data/content/greenwake/moot.ts:170 | storyline | A | Works: a three-way vote between people who are each right. The 'ponds' option is earned through Hesk's letters, and `mootChoice` changes the Hollin Ford notice board, Hesk, Pell and Ivy. |
| gwFord | The Ford Post | greenwake/moot.ts:242 | short | B (regraded 2026-12-18) | Give rope/left a cost someone pays (Ivy's crossing, a cart that can't get through). |
| gwSupper | Fourthday Supper | greenwake/vale.ts:302 | short | B (regraded 2026-12-18) | Cut the cooking counter to one dish and add a choice at the supper. |
| gwClamp | The Clamp | greenwake/vale.ts:316 | quest | A (regraded 2026-12-18) | Drop the four-oak fetch at the start. |
| gwPin | Brake Pin | greenwake/vale.ts:328 | short | A (regraded 2026-12-18) | none |
| gwSalt | Six Fingers | greenwake/vale.ts:343 | quest | A (regraded 2026-12-18) | Cut the three jellies. |
| gwInitials | Initials | src/data/content/greenwake/vale.ts:266 | short | A | Works: a boy's dare turns up "J.W. + R.A." in a heart. The tell-or-keep choice lands on Tobin, Joss and Ruth, who "looks at you for exactly as long as it takes to know you do". |
| gwCreel | The Summer of the Low Water | greenwake/vale.ts:376 | short | A (regraded 2026-12-18) | none |
| gwLetter | Letter for the Foreman | greenwake/vale.ts:392 | short | C, fixed 2026-12-18: folded in as Under the Counter's opening. Once you've worked a shift at the Pit, Hesk reads Corrie's warning and asks you about the light carts. | Fold it into Under the Counter. |
| gwHinges | Hinges | greenwake/vale.ts:398 | quest | B (regraded 2026-12-18) | Give the hinges a turn (the bars are short weight, or the wrong mark) the player finds. |
| gwBench | The Good Bench | greenwake/village.ts:123 | quest | A (regraded 2026-12-18) | Make the player look for Gil instead of marking him under the Oak. |
| gwHands | Hands Wanted | greenwake/village.ts:145 | short | B (regraded 2026-12-18) | Let the player read the steelyard beam themselves. |
| gwRust | Upper Gallery | greenwake/village.ts:163 | short | B (regraded 2026-12-18) | Drop the kill-three and add a choice at the nest. |
| gwCopper | Under the Counter | src/data/content/greenwake/village.ts:155 | quest | A | Works: the "G.S., 1m" tally under Tamsin's onions leads to Gil paying a debt in the Pit's copper. You choose between Hesk, silence and Tamsin, and `copperChoice` changes Gil's own line ("Tamsin. I'm frightened."). |
| festShrove | The Pancake Bell | src/data/content/seasons.ts:48 (QuestDef built by quest() at 307) | quest | B (regraded 2026-12-18) | Answer who stuffed Jack (the slips mystery never pays off), and let the festChoice:shrove flag land outside seasons.ts, since right now only Hannah reads it. |
| festLambing | Three Ewes | src/data/content/seasons.ts:75 | quest | B (regraded 2026-12-18) | Give Sukey a scene of her own, since she exists only in narration, and make killing Reynard optional once you know about the vixen. |
| festMidsummer | Fern Seed | src/data/content/seasons.ts:102 | quest | B (regraded 2026-12-18) | Let the turn change the fight with the hob (talk it down or make the offering) instead of collect-three into a kill whatever you learn. |
| festHarvest | The Last Sheaf | seasons.ts:156 | quest | B (regraded 2026-12-18) | Tie the boss to Ben (what he saw the year he cut it) so the fight is the turn; like every festival story, it ends on the reward line (b1) after the choice, not on the person. |
| festLantern | The Lantern Man | seasons.ts:182 | quest | B (regraded 2026-12-18) | Let the Lantern Man scene touch Ellin (it calls his name, then nothing comes of it), and have Tobin Wether exist and react to give/keep; end after the choice, not on the reward line. |
| festGoose | Jack's Wives | seasons.ts:208 | quest | A (regraded 2026-12-18) | Put Martha's father on screen so the choice lands with someone besides Martha, and end on her, not the hat line. |
| festFrost | Thin Ice | seasons.ts:235 | quest | B (regraded 2026-12-18) | Put the two children on screen so the choice lands with them (not only in Prudence's line), and end after the choice, not on the reward line. |

### crownroad

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| waitsAudition | The Audition | src/data/content/waits.ts:451 | storyline | A (regraded 2026-12-18) | none |
| waitsBook | The Missing Pages | src/data/content/waits.ts:469 | storyline | B (regraded 2026-12-18) | Give one of the three songs a secret (why it was cut, or who cut it) so the chain turns here and not only later. |
| waitsSitting | Three Marks in Ten | src/data/content/waits.ts:527 | storyline | A (regraded 2026-12-18) | waitsEnd is read only inside waits.ts. Let the Speaker, Pryce or the Ansbury town NPCs remember the ballad. |
| waitsHours | The Hours | src/data/content/waits.ts:549 | storyline | A (regraded 2026-12-18) | waitsHours is read only in Tabitha's idle line; the bakers or Kellet should show it. |
| ushDoor | Who Came Late | src/data/content/ushers.ts:235 | storyline | A (regraded 2026-12-18) | The door watch is a single-click toast; make it a short scene you take part in. |
| ushSeal | Under Seal | src/data/content/ushers.ts:250 | storyline | A (regraded 2026-12-18) | none |
| ushHall | Usher of the Hall | src/data/content/ushers.ts:276 | storyline | A (regraded 2026-12-18) | none |
| crGis1 | Cold Furnace | crownroad/city.ts:298 | storyline | B (regraded 2026-12-18) | Replace the six-oak fetch with a reason the furnace is cold that the player finds. |
| crGis2 | The Founder's Mark | crownroad/city.ts:317 | storyline | A (regraded 2026-12-18) | none |
| crGis3 | Under Whose Mark | crownroad/city.ts:338 | storyline | B (regraded 2026-12-18) | Put Gisborne in the room for the decision so someone answers it to your face. |
| crStone | The Ansbury Stone | crownroad/city.ts:356 | quest | C, fixed 2026-12-18: if Honest Weight went quiet, Dorn finds the set two grains heavy and asks you why. Tell him and it goes in the standards book in red, with Penhallow called to the Charter at Lady Day. Or send him to Gisborne and he writes "generous". Osric and Dorn both remember which. | Fold it into the Gisborne or Honest Weight story as a beat there, or give the carry a turn (the stone isn't what Osric says). |
| crPie | Weighhouse Pies | crownroad/city.ts:371 | short | C, fixed 2026-12-18: folded in as Word to Hollin Ford's opening. Dory's question about Perrin is the one you take to him. | Fold it into Word to Hollin Ford as that quest's opening, or cut it. |
| crPerrin | Word to Hollin Ford | crownroad/city.ts:380 | short | B (regraded 2026-12-18) | Make "watch her hands" something the player has to do (it is the only dialogue option), and cut a leg of the relay. |
| crTan1 | A Letter for Davy | crownroad/cotters.ts:288 | storyline | B (regraded 2026-12-18) | Fold it into The Company Slate as its opening scene. |
| crTan2 | Cracked Axle | crownroad/cotters.ts:296 | storyline | A (regraded 2026-12-18) | none |
| crTan3 | Company Time | crownroad/cotters.ts:315 | storyline | A (regraded 2026-12-18) | none |
| crHides | Harness Leather | crownroad/cotters.ts:339 | short | C, fixed 2026-12-18: if you saw the ear-mark on Askew's boar, you can be the one to tell Bel before she finds it. | Fold it into The Askew Barley, or let the player find the ear-mark on a hide themselves. |
| crSpokes | Spokes | crownroad/cotters.ts:350 | short | C, fixed 2026-12-18: Garth's scraped rim now counts as evidence in Dropped Post, so you can put it to Bess. | Fold it into Dropped Post as the clue it already is. |
| crPage | Page One Hundred and Twelve | src/data/content/crownroad/gate.ts:177 | quest | A | Works: you decode "empty cart, second bell" from the marks pressed into page 113 with Strake's key, and Ferris lies about the wind. The cut page hides a mercy (Bee Mallow's croup), and each of the three endings costs someone. |
| crChalk | The Chalk Hand | crownroad/gate.ts:211 | short | A (regraded 2026-12-18) | none (optionally let the board show the chalk). |
| crWolves | The Hollin Ford Road | crownroad/gate.ts:236 | short | B (regraded 2026-12-18) | Make it a hunt (tracks, the den found by following them) instead of a kill-four counter. |
| crElope | The Morning Post | src/data/content/crownroad/gate.ts:234 | quest | A | Works: Osric sends you to bring Rosie home with a sealed letter that tells her to go. The giver's hidden stake is the turn, and `rosieChoice` moves Rosie and Jem in people.ts and ropewalk.ts. |
| crLamp1 | Unlit | crownroad/road.ts:259 | storyline | B (regraded 2026-12-18) | Merge it into crLamp2. |
| crLamp2 | The Toll Tower | src/data/content/crownroad/road.ts:241 | storyline | A | Works: boot prints and a brass-buttoned Charter coat lead to Caleb Hollis, whose pension stopped the same winter as Aud's oil money. `lampChoice` puts him in a cell or on the lamp round. |
| crTolls | The Last Page | crownroad/road.ts:294 | short | B (regraded 2026-12-18) | Give one side a price (Caleb's job, Hob's trust) that the player sees before choosing. |
| crPost | Dropped Post | crownroad/road.ts:305 | quest | A (regraded 2026-12-18) | Cut the Hetty-to-Strake relay leg. |
| crAskew | The Askew Barley | crownroad/road.ts:331 | quest | B (regraded 2026-12-18) | Drop the boar counter and the oak fetch; open on the askew rows themselves. |

### tolmen

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| waitsMoor | From the Moor | src/data/content/waits.ts:503 | storyline | A (regraded 2026-12-18) | The moorwolves at Carne are padding; cut them or give them a reason. |
| tlBarrow | The Children's Barrow | src/data/content/tolmenMore.ts:124 | quest | A (regraded 2026-12-18) | Cut the cairn kill. |
| tlTurf | The Widows' Turf | src/data/content/tolmenMore.ts:135 | quest | A | Works: a yearly chore turns at the third house into Win's forty-year grudge against Mother Treen. The choice lands in Treen's own lines, and the Kind ending ("Your mother was the better woman.") ends on two people. The turf-cutting is a little padded. |

### starfall

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| scComet | A Name for the Comet | scarthKirk.ts:104 | quest | B (regraded 2026-12-18) | Delete the leftover scJellies spawn (`when: at(g, COMET) === 'cairns'`), which still puts jellies at the cairns and contradicts the header; let someone besides Ilse use the comet's name. |
| scPilgrim | Snow-Blind | scarthKirk.ts:115 | quest | B (regraded 2026-12-18) | Replace the frost-wolf kill-two, and end on Sela rather than a mechanical "It's done." option. |
| scClaim | Ellis's Stones | scarthMore.ts:126 | quest | B (regraded 2026-12-18) | Let the player put the peg to Ellis, and offer an option that turns on "Pugh was first", so the find changes the argument; scClaim is read only by Ellis and Pugh (delete the unused BEARS/WOLVES consts and the dead 'bears' stage). |
| scRobin | The Other Skate | scarthMore.ts:139 | quest | A (regraded 2026-12-18) | Fix a continuity slip: t1 has Edwin walk over and stop a yard off, but the 'quiet' ending (tQuiet) says "He doesn't come over"; also the turn is told by Edwin, not found. |
| scStipend | Three Quarters Late | scarthSide.ts:192 | quest | A (regraded 2026-12-18) | Name bug: the slip is signed "E. Pryce", but the NPC is Aubrey Pryce ("A. Pryce" is used 23 times elsewhere); make it "A. Pryce". |
| scOwen | Owen's Crook | scarthSide.ts:207 | quest | B (regraded 2026-12-18) | Let the player find whose mark it is in Kelderby (a fold gate, a fleece, the wall the brothers fought over) instead of a marker straight to Tressa. |
| sfStane | The Grandmother Stane | src/data/content/starfallLight.ts:167 | quest | B (regraded 2026-12-18) | Unlock the halves answer for every player, not only the Generous trait. |
| sfLamp | A Lamp at Ten | src/data/content/starfallLight.ts:183 | quest | A (regraded 2026-12-18) | The read path is gated by compassion; let other players reach it too. |
| sfSkate | What the Tarn Keeps | src/data/content/starfallMore.ts:133 | quest | A | Works: "C. M. & R. P." on the found skate turns a keepsake errand into a secret, and the told/worn choice lands in Robin's dialogue, The Other Skate and morality.ts. |
| sfCairn | A Stone for the High Cairn | src/data/content/starfallMore.ts:146 | quest | B (regraded 2026-12-18) | The 'beside' answer costs nothing, which gives the choice a free way out. Make it cost something, and put the posts in the world. |

### sickle

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| sickleBell | The Bell Under the Ice | src/data/content/sickle.ts:81 | storyline | B (regraded 2026-12-18) | Make the cost something you can see in the world or in another quest, and let the player find something out instead of having Ida explain it. |
| skCalf | The Calf in the Bay | src/data/content/sickleMore.ts:105 | quest | B (regraded 2026-12-18) | The player names a "hookman's hitch" to Annis, but the skHole toast never shows one. Put the hitch in that toast, so the player cites a clue they actually saw. |
| skDerby | The Char Derby | src/data/content/sickleMore.ts:120 | quest | B (regraded 2026-12-18) | Bug: the skBear spawn is still active at the 'fish' stage, although the comment says there is no bear. Fix that, then give Robin something to lose. |
| sickleAlf | Iron for Alf | src/data/content/sickleSide.ts:88 | quest | B (regraded 2026-12-18) | Show the smock at the kill site as a thing you find, so the turn is discovered rather than reported. |
| sickleIce | Past the Red Flags | src/data/content/sickleSide.ts:106 | quest | B (regraded 2026-12-18) | Cut the compulsory bear, or make it the result of the flags being moved, and it reaches A. |
| sickleOil | Short Measure | src/data/content/sickleSide.ts:124 | quest | A (regraded 2026-12-18) | none |
| sickleMeg | Grey Meg | src/data/content/sickleSide.ts:141 | quest | B (regraded 2026-12-18) | Add a choice at the collar: what Annis is told, or what becomes of Meg. |
| sickleNames | The Names on the Stones | src/data/content/sickleSide.ts:159 | quest | B (regraded 2026-12-18) | namesStone is read nowhere: let Ida or Ebba react to the cut or uncut name in a later scene. |
| sickleWells | Warm Water | src/data/content/sickleSide.ts:175 | short | B (regraded 2026-12-18) | Replace the overused truth-or-kind-lie choice with a dilemma that belongs to the Sickle. |

### verandah

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| swGrace | The Silent Waters: The Little Grace | src/data/content/silentWaters.ts:117 | storyline | B (regraded 2026-12-18) | Give Tegen something to hide, and swap the truth-or-kind-lie choice for one that belongs to the story. |
| swIntent | The Silent Waters: Late Cargo | src/data/content/silentWaters.ts:132 | storyline | B (regraded 2026-12-18) | It still walks Hugh, Kerra, Hugh and ends on a hand-off to Morvah. End on Hugh instead. |
| swLights | The Silent Waters: False Lights | src/data/content/silentWaters2.ts:143 | storyline | B (regraded 2026-12-18) | Let the hammer clue change what happens (who is blamed, or what Nicky is offered). Right now it changes nothing. |
| swKeep | The Silent Waters: Black Gull Keep | src/data/content/silentWaters2.ts:158 | storyline | A (regraded 2026-12-18) | Continuity: Tegen calls Petroc "Fifty years old" and calls the Little Grace a boat he owns, but it is a Vyvyan boat. |
| swTally | The Silent Waters: The Tally | src/data/content/silentWaters3.ts:141 | storyline | B (regraded 2026-12-18) | Pay off Mab's "don't tell my boy": Penhallow should learn, or not learn, that she gave it up. |
| swTwo | The Silent Waters: Two Captains | src/data/content/silentWaters3.ts:141 | storyline | A | Works: law tonight against a son's one day for his mother, between two decent captains, with a gated third way. It lands in Morvah's and Penhallow's lines and in Chirgwin's in smugglersDen.ts. |
| swUnder | The Silent Waters: The Underwriters | src/data/content/silentWaters4.ts:182 | storyline | A (regraded 2026-12-18) | Cut the kill-2 at the pier and shorten Garland's speech. |
| swCouncil | The Silent Waters: The King's Council | src/data/content/silentWaters4.ts:200 | storyline | A (regraded 2026-12-18) | k1 should read swTwo: Morvah and Penhallow "don't look at each other" even on 'both'. |
| vhTower | The Tower Book | src/data/content/skyTower.ts:89 | quest | B (regraded 2026-12-18) | Give Ursula a stake in the answer. Right now she only commissions it, and the turn is mild. |
| vhBeacon | Wet Wood | src/data/content/verandahCarn.ts:162 | quest | B (regraded 2026-12-18) | It still opens with the two-item fetch (Digory and Gwen). Replace that fetch with the investigation. |
| vhNight | The Night Cart | src/data/content/verandahCarn.ts:178 | quest | A (regraded 2026-12-18) | Cut the kill-2. |
| vhCask | Short Measure | src/data/content/verandahHarbour.ts:254 | quest | A | Works: you gauge the cask yourself, and the thief is Josh Teague stealing for his mother's medicine. The four-way choice each has a cost, and Hugh ends it: "I hoped it would be somebody without a reason. It never is." |
| vhBuoy | Off Station | src/data/content/verandahHarbour.ts:293 | quest | A (regraded 2026-12-18) | Cut the padding of clearing three crabs. |

### saltwind

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| rockLetter | A Letter for Gullmouth | src/data/content/skua.ts:255 | quest | A (regraded 2026-12-18) | none |

### keys

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| spCat | The Admiral | saltpennyCat.ts:157 | quest | A (regraded 2026-12-18) | Allow exposing their lies. |
| spVerse | A Verse for the Mast | saltpennyCat.ts:173 | quest | B (regraded 2026-12-18) | Make the verse choice cost someone, and let the boasters react to it. |
| teethUnpaid | The Unpaid | src/data/content/teeth.ts:103 | storyline | A (regraded 2026-12-18) | none |
| teethTide | Before the Tide | src/data/content/teeth.ts:131 | quest | B (regraded 2026-12-18) | The rope must be bought at Rook's Ropewalk in Gullmouth, on the first continent. Source it on the Teeth instead of sending the player across the sea to shop. |
| teethLights | False Lights | src/data/content/teeth.ts:147 | quest | A (regraded 2026-12-18) | Let the choice land outside teeth.ts. |
| teethRose | The Compass Rose | src/data/content/teeth.ts:162 | quest | B (regraded 2026-12-18) | teethGlass is read nowhere; give it a consequence. |
| teethClerk | Prize Crew | src/data/content/teeth.ts:177 | short | B (regraded 2026-12-18) | Add a discovery inside the quest that changes what the clerk is to you. |

### saltpenny

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| sbBowden | Washed | src/data/content/saltpennyMore.ts:78 | quest | A | Works: a chowder bowl that comes back washed leads, by oar grease and salt prints, to the Margery's six pressed men chained under Annie's own pier. It pays off Gullmouth's The Margery's Bell and ends on Sam: "Tell her it was very good." |
| sbKit | Always Buys | saltpennyMore.ts:103 | quest | A (regraded 2026-12-18) | none |

### vikings

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| vsCrate | A Light Crate | src/data/content/vikingCity.ts:518 | storyline | B (regraded 2026-12-18) | It is a chain opener that ends on Ketil handing you the next job. Give it its own turn or a human last beat. |
| vsProw | The Golden Prow | src/data/content/vikingCity.ts:528 | storyline | A (regraded 2026-12-18) | none |
| vsAud | Cold Hands | src/data/content/vikingCity.ts:544 | storyline | A (regraded 2026-12-18) | none |
| vsCook | Cold Key | src/data/content/vikingCity.ts:556 | storyline | A (regraded 2026-12-18) | Dolors' talk (dm2 to dm6) is still five lines; trim it. |
| vsNight | Sundown | src/data/content/vikingCity.ts:570 | storyline | B (regraded 2026-12-18) | It ends on "go back to Sigrun". Give the night its own human last beat, and Signe a stake beyond her mother's orders. |
| vsHolm | The Holm | src/data/content/vikingCity.ts:583 | storyline | A (regraded 2026-12-18) | The 'cure' deed note says you "brought Dolors Mir's draught", but no step does. Add the carry, or reword the note. |
| festSundown | The Twelfth Boat | seasons.ts:128 | quest | B (regraded 2026-12-18) | Toke says "Tell him" but the objective is to bring the Helmsman down, so let the player tell him instead of killing him; the choice is cheap (forty of Toke's marks) and lands only in Toke's own line. |

### sunder

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| lfFlock | The Slab Flock | src/data/content/slabFlock.ts:84 | quest | B (regraded 2026-12-18) | Put Josep in a scene, so the choice lands on him and not only in Marta's line, and drop the stale crawler mention from the white-kid toast. |
| lfRopes | Frayed Ropes | src/data/content/sunderSide.ts:160 | quest | A (regraded 2026-12-18) | Josep's r7 is narration written in his own voice; make it narrator text. |
| lfDrop | What the Rift Keeps | src/data/content/sunderSide.ts:173 | quest | B (regraded 2026-12-18) | Name clash: Marta Vidal here, Marta Puig in lfFlock, and the notes say only "Marta". Also, Rosa's d6/dRead are narration in her voice. |
| slHives | Hives on the Hanging Stone | src/data/content/wastesSide.ts:186 | quest | B (regraded 2026-12-18) | Let Pol or liftSlabs react to 'stone' or 'ground'. Also remove the dead moths() helper and the moth framing in hv1. |

### glassflats

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| gfStruck | Struck Glass | src/data/content/struckGlass.ts:88 | quest | C, fixed 2026-12-18: the yard blames Wade glass; you read the star, find the hammer and log in the watch room, and meet Hab before choosing | Give Lark a stake and put Hab on stage, so the player finds the hammer star's meaning instead of being told it. |
| twFirst | Drinks First | src/data/content/tenwellsMore.ts:62 | quest | A | Works: the reaver drinking at the salted well is the man who salted it, and the water law on the stone sets Ennis against Cass. All three endings cost something, and Dace stays to keep the eleventh well if you let him dig. |
| gfMap | Wade's Map | src/data/content/wadeMap.ts:83 | quest | A | Works: Ivo's own W on cairns thirty paces off the road turns into "the glass moved, not my cairns", and the Sorrels' lost caravan was on his road. The name-or-quiet choice costs his pension or his honesty. |
| gfGlare | Out in the Glare | src/data/content/woldSide.ts:184 | quest | B (regraded 2026-12-18) | Bel exists only as a toast; give her a spoken scene, and land the choice outside Cass's own line. |

### greywaste

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| gwNames | Eleven Names | src/data/content/wastesSide.ts:174 | quest | A (regraded 2026-12-18) | The stone itself never appears in the world; place it at the harbour or on the fell. |

### held

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| hdRounds | The Winter Rounds | src/data/content/winterRounds.ts:100 | quest | B (regraded 2026-12-18) | Nothing outside the file reads hdRounds. Have Mercy Thwaite and the Northgate garrison remember the wall/Callis choice. |

### amberwold

| quest id | name | file:line | depth | grade | what it lacks |
|---|---|---|---|---|---|
| awAcorns | One for Each | src/data/content/woldSide.ts:168 | quest | B (regraded 2026-12-18) | Juniper Larch never appears; give her a scene. Also fix the stale boar lines ("see off the boars" in ac3, "the boars are thinner" in the option). |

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

