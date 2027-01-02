# The main story, whole (plan for the owner, owed item 4l)

The owner, 2026-10-29: "okay i like the main story, lets aim for gw2 / wow main story length even eso
could be used for length lets make it have emotion, companions you grow to love, wrong turns,
unexpected losses, etc. bioware / cd projekt red triple a writing."

This is the plan to read before the writing starts. Everything not already in the game is
**[planned]**. LORE.md stays canon and NARRATIVE_STYLE.md holds for every line: plain speech, no
prophecy, and the trouble always has a human cause. Where this plan and LORE.md disagree, LORE.md wins
until the owner says otherwise.

## How long

| Game | Main story | What we take from it |
| --- | --- | --- |
| GW2 | Personal story: about 70 steps, then the Living World seasons on top | Your own story in a world that goes on without you; a mentor who dies (Tybalt, Trahearne) |
| WoW | An expansion's campaign: 40 to 60 quests per continent, chapter by chapter | Story chapters that unlock zone by zone, cutscenes at the turns, a villain you meet early |
| ESO | The main quest is about 20, but each zone has its own 15 to 25-quest story | Every region has a complete story of its own, and the main story ties through them |
| Witcher 3 / BioWare | 40 to 60 hours of main story | Companions with their own wants; choices that come back; losses you didn't see coming |

**The target: about 112 chapters in ten acts**, 60 to 80 hours played at a normal pace with the side
stories it opens. Today there are 22 chapters in four acts. The four acts in the game stay and are
deepened; six are new.

## The spine

Every act so far has the same shape: a debt, someone who bought it cheap, and ground that lifts, sinks
or gets up when something is taken out of it. The spine makes that one story.

**The Harrowgate sisters.** Hilda, Joan and Delia have been in every act. Hilda wants the debt paid
and believes she's the only adult in the room. Joan would rather be right than loyal. Delia signs what
she's given and doesn't read it. Over the ten acts Hilda goes from a hard woman you can argue with to
someone who'll drain a living thing for its heat and call it sense; Joan dies stopping her; Delia
finally reads the books and has to choose between her sisters. Pryce, who bought every debt in the
story at three marks in ten, ends up the only honest man in a room of liars.

**Books of names.** The Book of Names at the Glass Kirk, Holmsey's register, the forty-one's counting
stones, Pryce's book, the Gatekeepers' rolls, the Sallows' carved oak. Each act turns on someone
writing names down or refusing to. The last chapter asks you whose name goes first.

**What the player is.** Not chosen and not special: a useful stranger with a strong arm who keeps
being in the room when things go wrong, and whose friends come to matter more than the debt.

## The companions (the heart of it)

Five who travel with you through the main story, each with a want, a voice, a line of their own
quests, an opinion of what you do (rapport, which already exists in `data/companions.ts`), a camp scene
at the end of every act, and a scene that pays it all off. They speak up in the main story's
conversations, and they disagree with each other.

| Who | Joins | Wants | Won't admit | Their story's turn |
| --- | --- | --- | --- | --- |
| **Wenna Hale** (in game), once of the Toll Riders, tank | Act I, on the Turnpike | The Charter to deserve the oath she swore to it | She left the Riders because she was told to look away, and she did, once | Act V: she finds the aunt she never met at Northgate's wall, and loses her |
| **Ottilie Fenn** (in game), surveyor's apprentice, healer | Act I, at the Glass Kirk | To measure something nobody's measured | She's afraid she's only clever, not good | Joan's apprentice by Act IV; Joan's death in Act VIII leaves her the measuring; she ends the game as the Charter's surveyor |
| **Tam Reddick** (in game), card sharp, mostly honest | Act III, at Gullmouth | Never to owe anybody | He owes Pryce, and has been reporting on you since Holmsey | Act IV: you find out. You can turn him out or keep him; kept, he becomes the most loyal of them |
| **Wat Aske** (in game as an NPC), the last of Pryce's diggers | Act V, at Cold Harbour | To put back every slab he lifted | He dug the barrow that killed his own brother's dead | Act VI: he goes back into Hollow Fell alone; whether he stays there for good depends on you |
| **Wend** (planned, CONTINENT3.md), a Sallow ranger | Act VII, at Stair | The pipes out of the Hill | She was sent to watch you, not to help you | Act IX: she has to speak for you before her people, and only can if you've never lied to her |

Rapport changes how each speaks to you, which of their own chapters open (`STORY_AT` 0/20/40), and the
end of their story; romance stays as it is (`ROMANCE_AT`). New: a companion with low enough rapport
**leaves** at an act's end, says why, and can be won back once.

**Companions never die** (the owner, 2026-12-05: "no perma companion death, only characters in the
storylines"). A companion can be hurt, taken, out of the party for an act, or leave by their own choice,
but every one of them is alive at the end. The losses below are the story's other people.

## The losses

Planned so each one is set up an act or more before it lands, and so the game never kills someone just
to make the player sad.

1. **Ursel Hale** (renamed from Maud Hale, the Gatekeeper of Northgate, who is in game; see "Name
   fixes"), Wenna's aunt. Act V. She holds the postern alone so the Cold Harbour families get through,
   and the Held come over her. Unavoidable. Wenna had known her for nine days.
2. **The Old Tower of Callis.** Act VI. Whatever you chose at the end of Act IV, the tallest tower in
   the city comes down; who was in it is down to you.
3. **The brake or the stair.** Act VI, the Old Tower's fall (the owner: "a choice is fine"; built in
   content/actSixB.ts). Wenna holds the brake in the core; Tam is on the eighth landing with the last eleven
   clerks when the stair cracks. You can reach one of them. Go to the brake, and the landing comes down with the
   clerks on it; Tam is dug out at dawn, alive, both legs broken. Go up the stair, and every clerk comes down,
   but Marta Vidal, the Warden of the Towers, runs to the lever beside Wenna and dies under it; Wenna lives with
   her ribs stove in. The companion you didn't reach is out of your party until the Sixth Camp, where they come
   to the fire hurt, and they know you chose. If both their own stories are done and both trust you (rapport
   60), there's a third way that saves everyone, and it costs you something else instead: Pryce's book, and with
   it any hold you had over Hilda.
4. **Rhosyn Tarrant**, the Speaker. Act VI. Not dead: wrong. She's guided you since the sitting, and
   she signed the Third Daughter's papers herself, because selling crystal to Morrow was the only way she
   could see to pay the debt without breaking the Charter. Cold Harbour is what that cost. You decide
   what becomes of her, and the Charter is never quite the same either way.
5. **Joan Harrowgate.** Act VIII. She goes down Hilda's pipes to shut the green seam herself, with
   your plumb bob from Act IV in her pocket, because nobody else can read the valves. Unavoidable.
   Ottilie is the one who hears her last reading come up the speaking tube.
6. **Stair**, the herring port. Act VII's opening. It burns whatever you do; who you carry out of it
   matters later.
7. **Wat Aske's road**, maybe. Act VI. If you let him go into Hollow Fell alone, he puts the last slab
   back and the fell lies still from that night, but he doesn't come back out to you: he stays as the
   fell's keeper and leaves the party for good. He's alive, and you can visit him there. Go in with him,
   and he comes on south.

## The wrong turns

Places where the player does the reasonable thing and it goes badly, so the story can't be read off a
quest marker.

- **Act III:** you hand Holmsey's register to the Kirk's clerk, who is Hilda's. The dredging bid goes
  in a day early, and the Charter sits on it before you can stop it.
- **Act IV:** you take Ned Vey's word that the Kittiwake carries Pryce's black, and burn her at Wreckers'
  Bight. She was carrying Held-country families south. Mara Coyle never forgives it; the Brethren
  remember.
- **Act V:** the Gatekeepers' oldest roll says lay the black back and the dead lie down. It's right
  about the dead, and wrong about the living: the black you take from Callis to do it is what holds up
  the Old Tower.
- **Act VII:** the cathedral's wardens ask you to help chain the Old Mother to the Hill. It works, and
  the chains are the Corvo pipes; you've been helping drain her.
- **Act VIII:** you bring Elder Ammet and the Corvo to one table so the Far Folk can buy ground to live on.
  The Corvo buy a hall of the ship's warm glass instead, and drive the pipes deeper with it.
- **Act IX:** whichever of the four ways the city takes, the people who argued for the others are right
  about what it costs.

## The acts

Chapter titles are working titles. Chapters marked (in game) exist today and get companion scenes, a
camp at the act's end and the changes below; the rest are new.

### Part one: the Counties

**Act I. The Charter's Debt** (11 chapters; built 2026-10-29)
1. The Notice
2. **A Witness**: Wenna has stopped a Harrowgate wagon on the Turnpike with the Light Fund's oil in
   it, and wants a witness; she joins
3. Wrong Way Round
4. Under the Crown
5. The Fallen Star
6. **The Surveyor's Girl**: Ottilie on the Kirk floor with a level line; the floor is rising where
   Harrowgate bored; Joan reads her book; she joins
7. The Lift
8. **Forty Feet**: Ottilie measures the lift; Joan's rule doesn't hold here; told to Joan or kept
9. **The Toll Riders**: Captain Prowse wants Wenna back; the duty book says who pays the Riders
10. What the Charter Owes
11. **First Camp**: the night after the sitting, on the Turnpike, walking Sela home

(Acts below are numbered from the plan as first written; the note under each built act says how far the
game's numbers have moved.)

**Act II. The Weatherholms** (9 chapters, XII to XX; built 2026-10-30)
12 to 15. A Stride a Week, Company Basket, The Forty-One, Dead Weight
16. **Ilse's Log**: a winter cut out of Ilse's logbooks, and "A. Pryce, paid in full": she sold the count
    that told Harrowgate where the ring's crystal was, the winter her sister was ill
17 to 18. Thirty Baskets, The Last Mark
19. **The Nine's Way**: Delyth climbs down from the isle on a rope, the way the last nine did; left or cut
20. **Second Camp**: the crew's fire at the hoist's foot

(From Act III on these are the plan's numbers; the game's follow as each act is built.)

**Act III. The Drowned Parish** (6 chapters, XXI to XXVI; built 2026-10-30)
21. **Half a Purse**: Tam has just won Jacca Pengelly's boat at cards; back, bought, or kept; he joins
22 to 25. Low Water, The Register, A Mark the Load, The Last Names
26. **Third Camp**: Tamar's bell-tower; Tam sits up writing a letter he folds away (to Pryce, it comes out
    in Act IV)

(The plan's "register to the wrong clerk" and "The Sitting Comes Early" became Tam's letter: whoever
told Hilda about the bell so fast was writing from the tower.)

### Part two: Morrow

**Act IV. The Third Daughter** (9 chapters, XXVII to XXXV; built 2026-10-30)
27 to 29. Half a Crew, Nine Hundred Weight, What Pays (the Kittiwake burned on Ned's word, Joan's plumb bob)
30. **Who Tam Writes To**: Ned Vey has Tam's letters to Pryce; kept, turned double, or turned out
31. Lie Still
32. **Ursel**: at Northgate's gate, Wenna meets her father's sister
33 to 34. The King's Black, His Book
35. **Fourth Camp**: Gallows Knap; the first page of Pryce's book is signed R. Tarrant, for the Charter

(Ottilie measuring the Old Tower is already Marta Vidal's gauges in Nine Hundred Weight; "What Delia
Signed" became the first page, read at the fourth camp. From Act V on, the game's chapters will be
three earlier than the plan's numbers below.)

(Act V's first half is built, 2026-10-30, as XXXVI to XXXIX: The Ones Who Walked, A.P. Again, The
Gatekeepers' Rolls, Callis Lends the Black. The second A.P. is Arthur Pascall, the Assembly's clerk.)

**Act V. The Held** (14, new)
The black is back in the barrows (or isn't), and the Held aren't all lying down: the ones that got up
first have walked south. Cold Harbour, the Greywaste villages, and Northgate's wall.
39. Wat Aske at the jetty: Cold Harbour's families want to go south, and the Brethren won't carry them
40. The Grey Road: escorting the carts
41. Ma's Barrow again: the slab you laid has been lifted, by someone who signs "A.P." and isn't Pryce
42. The Gatekeepers' Rolls: Edda Rusk and the oldest roll; lay the black back (wrong turn)
43. Callis Lends the Black: the Assembly's black, borrowed from the Old Tower's keystones
44. Wat's Brother: Wat joins
45. The Fells at Night: Hollow Fell, every barrow
46. The Postern: Ursel holds it; Ursel dies (loss)
47. What Wenna Does: Wenna's grief, and whether she stays
48. The Siege of Northgate (a public event: the wall's defence, with other players)
49. The Second A.P.: Aubrey Pryce's clerk, Aldous Penrose, who has been signing in his name
50. The Kneeling Rise: Kingsbarrow on fire
51. Lie Still, Again: the Held lie down
52. **Fifth Camp**: on the wall, Wenna's vigil for Ursel

**Act VI. The Tall City** (14, new)
Callis without its black. The Assembly's towers, the shipping families, and the Speaker's secret.
53. Down a Storey: Callis taking its towers down
54. The Counting Floor: the Assembly's bond office, where the Charter's debt is bought and sold
55. Rhosyn's Hand: the signature on the Third Daughter's papers (mentor wrong)
56. The Brethren's Price
57. Mara Coyle: the Kittiwake's master, and what you burned
58. Wat Goes Back: alone into Hollow Fell, or not (he stays as its keeper, maybe)
59. Pryce Tells the Truth: the only one who does
60. The Lift Towers: the Assembly's brakes and counterweights
61. The Old Tower Falls: the brake or the stair (loss: the clerks, or Marta Vidal)
62. What the Speaker Is Owed: Rhosyn's fate
63. The Charter Sits in Callis: the first sitting held abroad
64. A New Speaker
65. Delia Reads: Delia and her sisters, and the loan Corvo bank has called
66. **Sixth Camp**: the empty place at the fire

### Part three: Serra

The elves come into the story here. Every player meets the Long Quiet in Act VII, elf or not, and sees
what it means at the same moment (see "The elves" below).

**Act VII. Landfall, as built** (2026-12-19; game chapters LIII to LXIV, following Sixth Camp at LII. It merges
the list below with NARRATIVE_REVIEW.md's 54 to 63 and keeps the elves.)
53. **Stair** (`storyStair`). Delia, on the Callis quay to see you off: Anna Ruys will take the Fair Return south, the first packet in months,
    and Sennet, Ilse Blewitt's star-counter from Scarth Watch, is on the Callis quay asking for the same passage. The
    quay at Stair is full of people trying to get on. Halfway along the strand the Old Mother comes over the chalk, low,
    and the wind of her wings brings down the fish market and the chapel tower; her brood follow and burn the strand.
    Piet Hoek, a Corvo clerk with the bank's ledgers in a sack, is under the packet office's fallen beam; Moll Tarrow
    won't leave her net loft, and her grandson Kit won't leave her. One more trip before the strand's roofs go: flag
    `stairCarried` (`piet` or `moll`). Wend, a Sallow ranger, takes you up the chalk by the gully, not the stair.
54. **The Light Going South** (`storyLight`). The survivors' fold on the down above Stair at night. A second light
    crosses the sky and comes down slow on the downs to the east. Sennet stops walking and doesn't say a word.
55. **The Landing Ground** (`storyLanding`, built: content/actSevenB.ts, the ship world/longQuiet.ts). The Long Quiet
    on the downs, one of her halls broken open by three brood. Carry Callet, Oska and Pell out of it, then lift the
    rib off Tavet, its pilot. Ammet, the elder, takes Wend's hand ("You have our eyes") and goes still at Sennet's name.
56. **The Crossing Roll** (`storyCrossingRoll`, built). Elder Ammet keeps the names of everyone who died on the crossing,
    grown into the ship's wall. Sennet's is on it: he came down in a sounding boat sixty years ago and was written off.
    His mother Hessa was its pilot. Flag `sennetRoll` (`off`, `wait`, `his`) for Act IX. Ammet: the green light under
    Serra flared last spring; a ship went down toward it a thousand years ago and was never heard from.
57. **A Letter of Credit** (`storyLetterCredit`, built). The ledgers, at the chapel at the top of Stair, now a hospital:
    every bank in Ambry called in its loans in the same week, to meet a letter of credit drawn by the Hill Works. Pipes.
    Read with Piet if he lived, or with Gerrit.
58. **Warm Ground** (`storyWarmGround`, built: content/actSevenC.ts, the crypt in buildAmbryTop). Ambry. Joan reads
    the springs at the baths, the Great Bath and the new crypt under Saint Ilse: the Corvo pipes are drawing heat out of
    the dragon. Livia Kroes, a warden, sits in the crypt and asks you up to the Top at dusk (59).
59. **The Wardens** (`storyWardens`, built: content/actSevenD.ts). The Old Mother lies on Saint Ilse's dome; the
    wardens chain her to the four rings round the drum while the brood come down. It works (the wrong turn). The Corvo
    paid to have the rings reset; the pipe in the crypt knocks faster after.
60. **The Sallow Wood** (`storySallowWood`, built: content/actSevenE.ts, world/sallowDoor.ts). You need someone to speak
    for you; Wend can if you've never lied to her (`wendLied`, `sallowWord` = `spoken`, `owned`, `watched`). The springs in
    the wood went hot when she was chained. The Hill Works' West Line. Wend joins as a companion.
61. **What the Wood Remembers** (`storyWoodRemembers`, built: content/actSevenF.ts, world/sallowOak.ts). The carved oak: the dragon lying down on the green, and the
    first ship. The Sallows were Far Folk once, and neither people knew. The wardens' chains are the Corvo's pipes.
    Flag `woodAmmet` (`plain`, `left`, `smoothed`).
62. **Hilda in Ambry** (`storyHildaAmbry`, built: content/actSevenG.ts). She has bought the Hill's debt, and asks you to help her because she's the
    only one who'll pay to keep the city standing. She means it. Flags `hildaAmbry` (`stood`, `bargain`, `refused`),
    `hildaWord` (`vouched`, `told`). The pins come out either way, and the Old Mother goes south.
63. **The Brood** (`storyBrood`, built: content/actSevenH.ts, world/longRow.ts). The young dragons on the Cane Coast, at the
    Long Row: three hatchlings asleep in the boiling house. Flag `broodEnd` (`led`, `killed`). The cutters stop cutting.
64. **Seventh Camp** (`storyCamp7`, built: content/actSevenI.ts). The Sallows' ring. Sennet deciding whether he's going back
    to the ship: `sennetGoes` (`ship`, `ground`, `his`). The ground knocks in the night.

**Act VII. Landfall** (the first draft: 14, new; CONTINENT3.md's opening and chapters 1 to 3, deepened)
67. Stair: the Old Mother passes over; the town burns (loss); Wend gets you out
68. **The Light Going South**: from the cliff path the night after Stair, a second light crosses the sky
    and comes down slow on the downs above the town. Sennet, who came south with you on the packet, stops
    walking and doesn't say a word
69. **The Landing Ground**: the Long Quiet lies on the downs, half its halls cracked open by the brood;
    carry the wounded out of a broken hall (the launch event's own scene, played for you); Tavet, the
    pilot of that hall, owes you her life
70. **The Crossing Roll**: Elder Ammet keeps the names of everyone who died on the crossing, grown into
    the ship's wall. Sennet's name is on it. He came down in a sounding boat sixty years ago, and the ship
    wrote him off for dead
71 to 80. A Letter of Credit, the Shingle Coast, Warm Ground, the wardens' chains (wrong turn), the
    Sallow wood, Wend joins, What the Wood Remembers (the carving of the first ship: the Sallows were
    Far Folk once, and the Far Folk didn't know), the Corvo's furnaces, the first of the brood,
    **Seventh Camp** (Sennet at the fire, deciding whether he's going back to the ship)

**Act VIII. The Green, as built** (from 2026-12-23; chapter numbers follow Act VII's. Each chapter's consequence is the next one's cause.)
65. **Cane and Pitch** (`storyCanePitch`, built: content/actEight.ts, world/pitchLanding.ts). Pitch Landing. Nerina Bassa, selling buttons
    badly. The divers bring up forty-year-old Corvo pipe marked SOUTH OUTFALL: the heat has been let out under the cane, half of it the
    Bassa's. `bassaDeal` (`told`, `took`). She gives you a drawing of the valves.
66. **The Strike** (`storyStrike`, built: content/actEightB.ts). The Long Row sits down for one day in seven. Hilda opens the store, gives the
    day and takes it out of the rate. `strikeEnd` (`day`, `bassa`, `alone`). Less sugar than the Hill Works needs, so:
67. **The Corvo Make an Offer** (`storyCorvoOffer`; the wrong turn; built: actEightC.ts). The Far Folk want ground to live on. You bring Ammet and old Cornelis Corvo
    to one table. He'll give them a valley for one broken hall of the ship's warm glass, which holds heat and doesn't let go of it.
68. **What the Glass Does** (`storyWarmGlass`, built: actEightD.ts). Tavet follows the hall into the crypt. Set round the pipes' feet, the glass pulls heat ten times
    as fast, and the pipes go down to the green seam itself. Hilda signed for "insulation".
69. **The Empty Hill** (`storyEmptyHill`, built: actEightE.ts, world/cellarRow.ts). The ground under the old town is hollow where the dragon lay. A street of it goes in, at night, and
    you get people out. The springs boil. Who you reach first matters to 73.
70. **Sisters** (`storySisters`, built: actEightF.ts). Delia comes south on the packet. The three Harrowgates at one table for the first time in nine years, over
    soup, and the drawing of the valves. The last valve has to be read by someone who can hear it, and shut by hand.
71. **The Green Seam** (`storyGreenSeam`, built: actEightG.ts, world/greenSeam.ts). Down through the crypt with Joan and Ottilie: the pipes, the glass, the seam.
72. **The Speaking Tube** (`storySpeakingTube`, built: actEightG.ts). Joan goes on to the last valve with the plumb bob, reading the numbers up the tube to Ottilie.
    She shuts it. She doesn't come back up (loss 5).
73. **What Joan Left** (`storyJoanLeft`, built: actEightH.ts). Ottilie takes the plumb bob. Hilda writes a name in the column. Delia chooses which sister she can sit with.
74. **Eighth Camp** (`storyCamp8`, built: actEightH.ts). The green is shut off and the Old Mother comes back to the only warm place left, and lies down on the ruin.

Flags Act IX reads: `offerWord` (sign, lend, wait), `corvoFee`, `emptyWarn` (bells, quiet), `emptyLast` (school, chapel, widow), `doorWord` (told, kept),
`lastWord` (true, home), `deliaWith` (hilda, joan), `joanName` (said, firm), `sennetGoes` (ship, ground, his), `bassaDeal`, `strikeEnd`. `a24Mother` puts
the dragon in the Drop; set `hillEnd` in Act IX to take her out of it.

**Act VIII. The Green** (the first draft: 14, new; CONTINENT3.md 4 and 5, with Hilda come south)
81 to 94. Cane and Pitch, the plantation strike, Hilda in Ambry buying the Hill's debt, **The Corvo
    Make an Offer** (wrong turn: you bring Ammet and the Corvo to one table, so the Far Folk can buy
    ground to live on; the Corvo buy a hall of the ship's warm glass instead, and use it to drive the
    pipes deeper), Joan follows her, the pipes, the Empty Hill, sisters, the green seam, the speaking
    tube, Joan's last reading (loss), Ottilie takes the plumb bob, Delia chooses a sister, the Old Mother
    lies on the ruin, **Eighth Camp**

**Act IX. The Hill, as built** (2026-12-23; chapters LXXV to LXXXIV; content/actNine.ts, actNineB.ts to actNineE.ts. All of it on Cellar Row, in the seam
or aboard the ship: "if we're going to vote on somebody, they can be there".)
75. **Four Ways** (`storyFourWays`, actNine.ts). She doesn't make heat, she uses it: nine days. Truda Haverkamp, a rope seller, is the Council this winter. Ask
    Cornelis Corvo, Rook, Nerina Bassa and Ammet what their way costs and what they've left out. `wayLean` (a way, or `open`).
76. **Wend Speaks** (`storyWendSpeaks`). Filip's list, and whether you ever lied to her (`wendLied`). `wendSpoke` (`clean`, `honest`, `asked`).
77. **What Hilda Wanted** (`storyHildaWanted`, actNineB.ts). Nether Hallow, the letter in the drawer, the hospitals on Cellar Row, bricks. `hildaJoan` (`check`, `warm`, `ask`).
78. **The City Votes** (`storyCityVotes`). `hillWay` (`corvo`, `sallow`, `bassa`, `heart`); `voteBy` (0 to 3) from how straight you were with Griet, Livia and Celie.
79. **The Way Down** (`storyWayDown`, actNineC.ts). Different in each way: windlasses, cuttings, sluices, or the heart lifted out of the Long Quiet. `reachDeed` (`given`, `kept`, `asked`; the Bassa's way only).
80. **Under the Hill** (`storyUnderHill`). The speaking tube whistles, and it's Benno Renzi, whose shift put a coat on Joan. `renziWord` (`coat`, `stop`).
81. **Hilda's Last Cut** (`storyLastCut`, actNineD.ts). A yard out of the pipe, and a line through the debt. `hildaCut` (`bled`, `both`, `alone`).
82. **The Old Mother** (`storyOldMother`). By the raid or by a chit: `hillRoad` (`deep`, `lip`). `hillEnd` = `hillWay`. In the Corvo's way by the lip four men die, and Cornelis (`cornelisEnd` `chair`).
83. **The Ambry Accord** (`storyAccord`, actNineE.ts). `accordKey` (`council`, `turns`, `drop`), `loanNote` (`hilda`, `fire`, `filip`), `sennetSigns` (`ship`, `north`, `both`).
84. **Ninth Camp** (`storyCamp9`). All nine companions have a seat. The letter from the Debatable Land.

The walker takes 79 and 82 to 84 once for each way (`walk.from.each`). Act X reads `hillEnd`, `hillRoad`, `hildaCut`, `cornelisEnd`, `accordKey`.

**Act IX. The Hill** (the first draft: 12, new; CONTINENT3.md 6 to 8)
95 to 106. **Four Ways** (the Corvo, the Sallows, the Bassa, and the Far Folk), Wend speaks for you (or
    can't), the city's vote, Under the Hill (the raid), Hilda's last cut, the Old Mother, the Ambry
    Accord, and an ending shaped by everything you chose

**The fourth way.** Ammet's offer, made to the city in chapter 95: the Long Quiet's heart can hold the
green the way the green held the Old Mother. Set it down in the Hill and she sleeps. But a ship that
gives up its heart never rises again, as the first one didn't, and three thousand Far Folk become
citizens of Ambry whether Ambry likes it or not. The Corvo want the ship's craft, not its people. The
Sallows watch their own story start again. Sennet is the one who has to tell Ammet what living on the
ground is like. The ending it leads to: Ambry with a pale hull standing on the Hill beside the cathedral,
the dragon asleep under both, a new people in the city, and nobody yet sure whether that is a better
future or only a stranger one.

### Part four: home

**Act X. The Book of Names, as built** (2027-01-01; chapters LXXXV to XC; content/actTen.ts, actTenB.ts, actTenC.ts; the two
films in data/cinematics). It begins when Ninth Camp is done, on the quay at Stair, and it ends the main story.

- LXXXV The Packet Home (`storyPacketHome`): `packetJob`, `packetFor` (bell, home, blank). Hilda's black book goes with you.
- LXXXVI Hollin Ford (`storyHollinFord`): the slip at the bend (set pieces `slipdam`, `lowriver`), Delyth's cart, and the bell.
- LXXXVII The Big Water (`storyBigWater`): the film `bellRang`, then five jobs and five crews. `bwJ:<job>` is the crew sent, `bwGood`
  how many were right, `bwLost` if under four were. Sacks, the line, and a quick man in a hood.
- LXXXVIII Pryce's Last Line (`storyPryceLast`): `pryceCol` (nine, back, empty), `stoneLine` (lanterns, came, bell), `pryceStays` (yes, no).
- LXXXIX The Glass Kirk (`storyGlassKirk`): `gkB:<book>`, `firstName` (joan, tom, gannet, next, blank), `hildaTold` (yes, no), `whatFor`.
- XC The Count (`storyCount`): the stroke, the evening with every companion you've got, the bench and the film `afterRains`, and the
  board in the morning, with a mark on it that nobody can read (the door left open).

Cinematics (game/Cinema.ts plays them; data/cinematics holds them): a film is a list of shots with who's in them, what's said and
what the sky's doing. `film(g, id, after)` from a chapter; `land` on a shot fetches another country behind black. Seen films can be
watched again from the journal's Story so far page, under the chapter in `quest`. A line of
talk can have one before it (`film` on a DNode), which is how the Old Tower's choice sits between two. So far: `liftFloor` (VII, the
Kirk's floor), `oldTower` and `towerHome` (XLIX; the tower always holds, and only loses its cap), `thirtyNine` (LXXII, Joan's last
turn; she isn't in it, and nobody speaks), `overStair` (LIII, the dragon over Stair),
`lightSouth` (LIV, the Long Quiet coming down), `bellRang` (LXXXVII) and `afterRains` (XC). The big built things they move are in
world/filmSets.ts, world/longQuietAir.ts and game/flyingMother.ts. The Long Quiet's really lying on the down the whole time, in
everybody's world, so LIV never frames her before she lands: keep it so.

**Act X. The Book of Names** (the first draft: 6, new). It ends the main story with the door left open for the
expansions (the owner, 2026-12-05: "yes to later expansions"): its last scene points on, as the roadmap's
December does, at a mark nobody can read on a walking cairn and an island that isn't on any map.
107. The Packet Home
108. Hollin Ford: the Ford Bell (from the game's first hour) rings you in
109. What Became of Them: every companion, alive or not, and every ending you chose
110. Pryce's Last Line
111. The Glass Kirk: Sela Orme opens the book and asks whose name goes first
112. The Count: Delyth's ring, a new stroke on the last stone, and the travellers' board at the Post

## The elves (the Far Folk) in the story

The owner, 2026-11-27 (docs/briefs/continent3-elves.md): the elves come from another world in a ship,
tie into the story, and land as a world event when Serra launches. The owner, 2026-12-04: "elves start
in the same area as humans so they go through the same story and witness the elves coming in etc they
could just be one of few in the first 2 continents like a rare sight."

**One start for everyone.** An elf character starts at Hollin Ford, as a human does, and plays the same
ten acts. There's no separate prologue. Before Serra, elves are a rare sight: a few dozen in the whole
of the Counties and Morrow, most of them old, none of them sure where their people came from. Folk call
them star folk, because the few anybody remembers turned up near a star fall, and Ilse Blewitt's count
has more of them in it than she lets on. The truth is that the Long Quiet has been sending sounding
boats down ahead of it for a century, looking for where the first ship fell, and the boats that didn't
go back left their crews here. Nobody in the first two continents knows that, elf or not.

**What an elf player hears differently in Acts I to VI.** Lines, not chapters: people stare, a child
asks to touch an ear, a toll clerk charges double "for the novelty". Two scenes change:
- **The Fallen Star** (chapter 5): at the Glass Kirk, the crystal hums when an elf puts a hand on it,
  and Sela Orme writes their name in the pilgrims' book with a mark beside it that she won't explain.
- Each **camp** has one conversation with the companions about it: Wenna asks where you were born,
  Ottilie wants to measure you, Tam bets on how old you are.

**The elves you can meet before Serra** (placed by hand, a few, and each with a reason to be where they
are):
- **Sennet**, Ilse Blewitt's assistant at Scarth Watch, who has counted falling stars with her for thirty
  years and goes out to every fall first. The oldest elf anyone in the Counties has met. In Act VI he
  takes the packet south with you, because he has seen the light over Serra in the glass and won't say
  what it is.
- **Iske Marrow**, a glass-cutter on the Glass Flats in Morrow, who cuts the Glassmother's shed glass
  and says it sings. Her mother came down in a star fall when Iske was a child.
- A handful of unnamed ones in the big towns: a lamplighter in Callis, a fiddler on the Turnpike.

**What everybody learns at the same time.** In Act VII the Long Quiet comes down over the downs above
Stair, and every player, elf or human, sees where elves come from in the same scene. For an elf it's
the answer to a question they've carried since Hollin Ford. For Sennet, it's the ship that wrote him off
for dead. The launch world event, the Coming of the Long Quiet, is the same landing played in public for
everyone online; afterwards the ship stays on the downs for good, and the story's chapter 69 is that
landing seen up close.

**The people on the ship.**
- **Elder Ammet** keeps the Crossing Roll, the names of everyone who died on the way, grown into the
  ship's wall. The story's spine is books of names; this is the Far Folk's.
- **Tavet**, the pilot of the hall the brood broke open. She owes you her life after chapter 69, and
  she's the one who tells you what the Corvo did with the warm glass in Act VIII.

**How it pays off.**
- **Act VII:** the Sallows' carving shows the first ship. The Sallows were Far Folk once, a thousand
  years down. Neither people knew. An elf player is the first of the Far Folk the Sallows trust.
- **Act VIII:** the wrong turn: you bring Ammet and the Corvo to one table, the Corvo buy a hall of warm
  glass, and the pipes go deeper.
- **Act IX:** the fourth way, and Sennet deciding whether his name comes off the Crossing Roll.
- **Act X:** at the Glass Kirk, Sela Orme's book has the mark she drew beside an elf player's name in
  Act I. She says now what it meant. Whatever the city chose, Sennet's name is in the book too.

**The race at the creator.** Elves are open to every account from the day Serra launches. It's a free
expansion, and an elf starts at Hollin Ford, so nothing has to be reached first. Taking part in the
Coming gives a cosmetic (a mark of the ship, worn at the temple), not the race. Same callings, same
alliances, no stat advantage.

## What changes in the game to carry it

- **Camp scenes.** At each act's end, a fire somewhere true to the act, the companions sat round it,
  a conversation with each (rapport, their own story's next step, what they think of what you did).
- **Staged scenes** at the turns: the Old Mother over Stair, Ursel at the postern, the Old Tower,
  Joan's last reading. Camera, lines and timing, played in the world, never a video.
- **Companions in the main story's conversations.** They interject, disagree, and are remembered: the
  journal keeps "Wenna didn't like that" with the choice.
- **Choices carried.** Every act's ending flag (`charterEnd`, `holmEnd`, `parishEnd`, `tdEnd` and the
  new ones) changes lines and at least one scene later. A codex page lists what you chose.
- **A memorial.** The names of the dead, cut on the stone by the Ford Bell in Act X.
- **Level and pacing.** Acts I to III over levels 1 to 40, IV to VI over 40 to 75, VII to IX over 75
  to 95, X at any level after IX. The chapters lead you through the zones' side stories rather than
  past them (ESO's way), and the pacing check (`npm run balance`) is rerun after every act.

## Name fixes before Act I is rewritten

- **Four Wennas.** The companion keeps her name. The Kelderby shepherd Wenna Hale (Bryn's wife, who
  sings the old tunes) becomes **Tressa Hale**; Wenna Rowse of Gillsby Staithe becomes **Kerra
  Rowse**; Wenna Kitto at Scarrow Tor becomes **Senara Kitto**. The companion is Bryn Hale's younger
  sister, who left the farm for the Riders.
- **Two Mauds.** Maud Ashby the reeve keeps hers. Maud Hale, Northgate's Gatekeeper, becomes **Ursel
  Hale**: Bryn and Wenna's father's sister, who crossed the sea before either of them was born. That's
  why the Kelderby Hales have a Morrow name in the family bible, and why Owen walked to the Kirk.

## Order of building

1. This plan, read by the owner.
2. The name fixes and the camp scene system; Act I's four new chapters and its camp. Tested in game end
   to end.
3. One act at a time, in order, alongside the owed list: each act written in full, reviewed against
   NARRATIVE_STYLE.md, built, played through headless start to finish (`npm run quests` plus a scripted
   walk), and its canon moved into LORE.md.
4. Serra's acts wait for continent 3 to be built (owed item 17).

## The owner's answers (2026-12-05)

1. **No permanent companion deaths.** Only the story's other people die. Companions can be hurt, taken
   or leave, and every one is alive at the end (Act VI and Wat Aske rewritten to fit).
2. **A choice is fine.** Act VI keeps its choice at the Old Tower; what it costs is the people in the
   half you didn't reach, and a companion out of the party for an act.
3. **Yes to later expansions.** Act X ends the main story and leaves the door open.
