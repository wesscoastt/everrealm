# Serra's two other cities: the plan

The owner asked for cities in the Greek and Roman manner (OWED 4y, 2026-12-03). Both go in Serra beside Ambry
(docs/CONTINENT3.md), each hand-built to Ambry's bar: no copy-paste blocks of houses, our own names, no real city or
god names, and their own people and quests. This is the layout each is built from. World coordinates throughout.

## Ostra, the white city on the Shelves

**Where.** On the Shelves' eastern edge, where the limestone steps come down to the sea, at about (2900, 6080). The
coast there runs north to south a little past x = 3000. The city climbs from a harbour in a held cove up five broad
steps of white rock to the top step, where its temple stands over the sea.

**Who.** The Shelvers, the oldest townsfolk in Serra. They cut houses into the Shelves' cliffs before Ambry was a
village, and they built Ostra from the stone they quarried out of it. They are shepherds, quarrymen, potters and
sailors. Their city is run by its Assembly, and the Assembly's officers are drawn by lot each spring from every
citizen over twenty. Ambry's bankers think this is mad. The Shelvers think lending money to kings is madder. Names are
short and plain: Doros, Ilia, Kassen, Mela, Thenos, Ria, Pholo.

**Their faith.** The Lamp. A flame has burned in the temple on the top step for eight hundred years, fed with oil
from every household in turn. Ostra counts its years by the Lamp's keepers. The city's worst story is the one year
the Lamp went out.

**The ground.** Five terraces, each six blocks above the last, cut back into the slope and walled at their edges in
dressed white stone. The steps run north to south along the coast, so every terrace looks east over the sea.

| Step | What's on it |
| --- | --- |
| The Harbour (sea level) | A round harbour behind a mole, fishing boats, the potters' kilns along the quay, the sponge divers' sheds, the customs porch |
| The Low Town (first step) | Houses with blue doors stacked up the slope, the fish market, the fullers, a fountain house |
| The Agora (second step) | The market square: the long stoa along its west side with its shops behind the columns, the Assembly's round council house, the water clock, the bankers' tables (Ambry's, kept small) |
| The Theatre (third step) | The theatre cut into the slope between the second and third steps, its seats in a half-bowl facing the sea, the stage building, the players' rooms; the gymnasium beside it |
| The High Town (fourth step) | The old families' houses round courtyards, the Lot hall where the officers are drawn, the archive |
| The Top Step (fifth) | The temple of the Lamp on its platform, columns all round, the Lamp's house behind it, the Keepers' porch, the view |

**The streets.** One great stair, the Lamp Stair, climbs straight up from the harbour to the temple, crossing every
terrace. Lanes run along each terrace and smaller stairs link them at the ends.

**The Festival of Plays.** Each season the theatre puts on four plays in four nights. The crowd heckles, and the
plays answer. In the game: you sit, you choose your heckles, and the players play to them. Win the crowd and the play
changes its ending.

**Quests (first set).** Drawn by Lot (a stranger's name comes out of the urn by mistake, and the Assembly has to
decide whether you're a citizen for a year); The Night the Lamp Went Out (an old story, a new thief); The Fourth Play
(a playwright's last play is missing its last act, and its leading man knows why); Sponge and Salt (the divers and
the customs house); Ambry's Table (a banker in the agora lends at a rate the Assembly calls theft).

## Verrum, the old city in the warm south

**Where.** On the warm Hill Country south-east of Ambry, at about (1900, 8000), where the land runs down towards the
Cane Coast. The Shelves' last heights stand a few hundred blocks to the east at (2700, 8000), and the aqueduct
strides in from them on arches.

**Who.** Verrum was the seat of the Old Dominion, the soldiers and road-builders who held half of Serra four
centuries ago and lost it to plague, the green and Ambry's money. The Dominion is gone; its city is not. Its people
are citizens of Verrum first and Serrans a long way second. They build in brick and concrete faced with stone, they
keep their roads straight, and they still drill a city legion that hasn't fought a war in three hundred years. Names
are longer and formal: Marcen Tullo, Aurea Vell, Cassius Brand, Livia Corro.

**The plan.** A grid. Two great streets cross in the middle, the long street north to south and the cross street
east to west, with four gates where they meet the walls. Blocks of houses between straight lanes, every corner square.

| Part | What's there |
| --- | --- |
| The Forum | Where the two great streets cross: a long paved square, colonnades on both sides, the basilica (the law court and exchange) along one end, the senate house, the old Dominion temple now a granary, speakers' steps |
| The Aqueduct | In from the east on two tiers of arches, across the fields and over the walls into the water castle, then out to the fountains on every corner |
| The Baths | A great bathhouse with a cold hall, a warm hall and a hot hall over a furnace floor, an exercise yard, and gossip |
| The Arena | Outside the south gate: an oval of tiered seats over cells and passages. You fight in it, alone or with your group, against beasts and the legion's champions, on a weekly card |
| The Streets | Blocks of houses and shops in a grid, a bakers' row with its mills, wine shops with counters on the street, the legion's barracks by the north gate |
| The Villas | Outside the walls: the rich families' farms, each with its courtyard house, its vines and olives, its own bath |

**Quests (first set).** The Card (the arena's weekly fights, and a fixer who wants you to lose one); Dry Fountains
(someone is stealing the aqueduct's water upstream); The Last Legion (the legion's eagle is gone, and the legion
would rather die than say so); Bread and Brick (the bakers' row and a riot that hasn't started yet); The Villa
Accounts (an Ambry bank and a family that can't pay).

## Build order

1. Ostra's ground and the Lamp Stair; the temple on the top step. **Done 2026-12-10**: five terraces and a round harbour with its mole (world/ostra.ts), dressed white ashlar walls, the stair of seven blocks with a flight and two lamps at every edge, the temple of the Lamp (a colonnade of 13 by 6, the cella, the Lamp). New blocks: marble, fluted column, white ashlar.
2. Ostra's agora and stoa, the council house; the theatre and gymnasium. **Done 2026-12-10**: the Agora north of the stair (white paving, the stoa of two aisles with ten shops, the round council house with three rings of benches, the water clock, the bankers' tables); the theatre south of it (twelve rows in a bowl facing the sea, aisles, the orchestra, the stage and the stage building); the gymnasium on the Theatre step. The Agora and the steps above it now run out over the water where the coast cuts in, walled to the sea.
3. Ostra's harbour, Low Town and High Town, each house built for its own family. **Done 2026-12-10**: a new block, limewash; 24 families in world/ostra.ts (OSTRA_HOMES), sixteen in the Low Town and eight old families round courtyards in the High Town, each house put together from what that family has (kiln, oven, shop, garden, terrace stair, upper storey, dovecote, vine, nets, shutters and so on); on the quay, three bottle kilns with the potters' sheds, the sponge divers' sheds and the customs porch. The Lot hall and the archive go on the empty ground by the stair head in the High Town, with step 4.
4. Ostra's people, the Lot hall and the archive, the Festival of Plays, the first quests; the road to it from the Ambry Mouth road. **Done 2026-12-18**: the Lot hall (world/sites.ts ostraLotHall: a porch of nine columns, the Lot Stone, a new block, with a slot for every citizen's bronze name-tile, the bean tube, the urn, the officers' table and the benches) and the archive (ostraArchive: a windowless strongroom, pigeonholes of rolls, the Lamp's book in its box) either side of the stair head; the Shepherds' Gate behind the temple with its flight down to the land (ostraGate), and the Shelvers' road from the Ambry Mouth road (world/serra.ts SERRA_ROADS). The first people (data/content/ostra.ts): Iro Menos, Officer of the Lot; Sabe Orrin, the archive; Lino, clerk of the customs; Nesso, a sponge diver; Galla Kallo, Warden of the Harbour; Ugo Pella at the Pella table; Dena Asteri, keeper of the Lamp; Ketta and her food. First quest: Drawn by Lot (osLot; endings truth, void, serve; the hidden feat hWarden). The theatre (data/content/ostraTheatre.ts): Mena, who runs the Festival; Pirro and Ysa of the Lamp Players; the players' rooms furnished behind the stage. The Festival of Plays: three plays in turn by the day, three heckles a play, the crowd changes the ending and pays once a day. The Fourth Play (osPlay; endings kossa, own, kept). The Lamp's house north of the temple, with the Keepers' porch (world/sites.ts ostraLampHouse), and Kassen Pholo, its night watch; The Night the Lamp Went Out (osLamp, data/content/ostraLamp.ts; endings truth, law, rites). The Menos tip on the Point north of the quay, with its cliff path from the quay, the spoil down the cliff and over the sponge beds (ostraTip; a new block, quarry spoil), and Doros Menos; Sponge and Salt (osSponge, data/content/ostraSponge.ts; endings assembly, bargain, bribe). Mela Sarro, Speaker of the Assembly, at the water clock, and Ilia Dimo, potter; Ambry's Table (osTable, data/content/ostraTable.ts; endings expel, rate, lean). Step 4 is done: Ostra's first five quests are all in.
5. Verrum's ground, grid and walls; the forum and basilica. **Done 2026-12-19**: the level ground, the grid of great streets and lanes in basalt with travertine edges and stepping stones (world/verrum.ts), the wall of thin brick (a new block) with its towers, four gates with round towers and a gallery the walk runs through, and flights up inside each gate; the Forum in travertine (a new block) with its colonnades, statues, honour columns and the Navel stone; the Basilica (the court and the exchange); the Senate House; the Speakers' Steps; the old temple as the granary; the Verrum road from the south road below Ambry's south gate to the Ambry Gate (world/serra.ts SERRA_ROADS).
6. The aqueduct, the baths, the arena and its card. **Done 2026-12-19**: the aqueduct from the Head of the Water (a spring-house on the Shelves' slope) on two tiers of arches over the east wall to the water castle, the fountains at alternate crossings, and the Baths (exercise yard and pool, latrine, changing room, cold, warm and hot halls over a furnace floor, the furnace room) are built (world/verrum.ts AQUEDUCT, WATER_CASTLE, BATHS); the Arena outside the Arena Gate (world/verrum.ts ARENA: the sand inside a podium wall with twelve barred cells, the seats over a walk with flights up at the north and south, three storeys of arches outside, the magistrates' box, the Fighters' Gate east and the Beast Gate west), and its weekly card (data/arena.ts, game/Arena.ts): five bouts a week fought on the sand itself, alone or as a group through the realm's relay ("ar-1" to "ar-5"), against beasts, the legion's fighters and one of four champions; Corvin Daro (content/verrumArena.ts) signs you on and pays in palms, which buy the Crowd's Favourite trophy set.
7. Verrum's streets and villas, people and first quests; the road from Ambry's south gate. **Streets done 2026-12-19**: all 46 islands built for their owners (world/verrum.ts VERRUM_QUARTERS, world/sites.ts verrumQuarters): nine family houses (shops along the street, the atrium and rain pool, the shrine, the tablinum, a colonnaded garden court, dining room, kitchen, and a pool, bath, library, trees, vines, an upper floor or a dog as each family has them), insulae of three and four storeys round a yard with a well, stair and galleries, their shops fitted by trade, Bakers' Row and its mill yard, two gate inns with stabling, the fullers' works, five gardens and an orchard, and the legion's quarter (the First Cohort's barracks, the principia with its drill yard and the empty, draped eagle stand, Sabro Venn's armourers); new blocks, mosaic and floorboards; each landlord's insulae have their own facade, and the shops are let to named tenants. **Villas and first quests done 2026-12-19**: four villas in the fields (world/verrum.ts VERRUM_VILLAS, sites.ts buildVerrumVilla; the ground levels to each): the Tullo vineyard NE, the Vell olives NW, the Messor wheat SE, and the Calder place SW, let go and pledged to the Corvo Bank. Five quests, each with three endings: Dry Fountains (content/verrumFountains.ts), The Last Legion (verrumLegion.ts; the great houses now have a back door), Bread and Brick (verrumBread.ts), The Villa Accounts (verrumVilla.ts) and The Card (verrumCard.ts; game/Arena.ts sets arena:beat and arena:lost). **People done 2026-12-19**: nine townsfolk (content/verrumPeople.ts: Cassius Brand at the Rostra, Aurea Vell outside the Curia, Livia Corro at the Baths, whose gossip follows the five quests' endings, Sesta Galen's hot-food stall on the Long Street, Optio Lucan Ferro at the Ambry Gate, Tertia Mavo at a crossroads shrine, Felix Arrun in the Forum, Danno Sabell of the First Cohort, Matho Grell the surveyor). The road from Ambry's south road was built in step 5. Step 7 is done.
