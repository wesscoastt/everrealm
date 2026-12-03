# Viking City (plan, owner 2026-12-03; the four messages are in docs/briefs/viking-city.md)

A parody of the neon beach-crime decade, built by northmen. It should make a player think of that era and
that kind of game at once, in our own names, people, buildings and tunes. Nothing lifted from any one game:
no names, characters, landmarks, music or layouts copied. LORE.md and NARRATIVE_STYLE.md hold here as
everywhere: plain speech, no world-ending prophecy, and the trouble always has a human cause.

## Who built it

The old northern kingdom (the Held Country, Kingsbarrow) had sea-raiders who went a-viking every summer. When
the kingdom fell, the ships that were out that year never came home: there was nothing to come home to. They
went east and south to the warm isles off Morrow's coast and stayed. Three hundred years on their
grandchildren's grandchildren still build longhalls and carve dragons on the gables, still row, still call
the man at the top the jarl, and paint the whole lot mint and flamingo pink. Viking City is a free port: no
Assembly, no Brethren, no Charter. Callis's crystal money comes over the water to spend itself.

## The isles (region `vikings`, "Viking City"; world/morrowLocal.ts VIKING)

East over the water from Callis, about fifteen hundred blocks.

| Isle | What's there |
| --- | --- |
| **The Strand** | A long barrier island, the open sea on its east side. The beach, white sand the length of it; the Strand itself, the promenade of pastel halls lit in neon after dark; the Golden Prow, Ketil Sund's mead hall; the boathouses where the racing longships are kept; the Strand Watch's house. |
| **Harbour Isle** | Across the bay to the west, the old town: the first longhalls, the docks, the ferry from Callis, the counting-house, Gudrun Vass's boatyards, the market. Two bridges cross the bay to the Strand. |
| **Sund's Holm** | Ketil Sund's island, south across the bay: the house with the staircase. |
| **Cold Key** | North-east, in its own fog: Dolors Mir's cookhouse. |
| **The Mangroves** | South-west: roots and creeks, lizards, and Garret and Calloway's hideout when the Outlaw Fortnight is on. |
| **The Wreck Bar** | A sandbar off the Strand with a wreck on it, where the boats meet that don't want to be seen. |
| **Gull Rock** | A rock with a light on it, at the mouth of the bay. |

## Shiver Me Timbers

A stimulant in little blue glass vials. What it is, as the game tells it:

- **Glim.** The jelly that grows in the white crystal (LORE.md, the Glim). Pieces of it go on living when they
  break off. The white lifts, and so does the glim grown in it.
- **The wardens.** In Callis, the glim that grows in the towers' white has always been scraped off by the
  Assembly's glim-wardens, who climb the towers' cores at night. The wardens found, a long time ago, that a
  pinch of scraped glim in rum kept them awake and sure-footed at the heights. They kept it to themselves.
- **The shiver.** It goes down cold, and you shiver. Then you're light: tireless, fearless, happy, awake for
  two days. The rowers on the Strand row twice as far on it. The Brethren sailors who first carried it named
  it, and the name stuck.
- **What it costs.** The glim goes on living in you. It settles the way the white settles in Callis's towers.
  You can't get warm. You can't sleep lying down, because you feel you'd lift off the bed. Your fingernails go
  clear. Heavy users stop eating, and the cold gets into the heart.
- **Ballast.** The street's answer: black dust stirred into milk, which holds you down so you can sleep. The
  sellers sell both. Someone who needs both is owned.
- **Where the black comes from.** The black on the street is barrow-black, out of the Held, by Brethren hulls
  (Morrow's story, Lie Still). The Third Daughter's ending changes it (`tdEnd`): `back`, the black went back
  into the barrows and ballast is scarce and cut with soot, and people are dying of it; `hold`, Harrowgate sells
  black under the Assembly's licence and ballast is cheap and everywhere; `sink`, the black is in deep water off
  the Keys and the Brethren's divers bring it up anyway, salted.

## The story: Shiver Me Timbers (six quests, `vs*`)

1. **A Light Crate** (`vsCrate`). Off the ferry on Harbour Isle, a courier, Lasse Brekke, comes off a longship
   with a knife in him and puts a vial in your hand: "Tell Ketil the crate was light. Not me." Captain Sigrun
   Tolle of the Strand Watch takes your word for what you saw and tells you to go home. A runner from Ketil
   Sund asks you to the Golden Prow.
2. **The Golden Prow** (`vsProw`). Ketil wants to know who's skimming his crates. Sigrun wants to know what
   happens in his hall. The trail: the barman, the skald, the cellar, and the vials watered thin. It's Ketil's
   younger brother, Arne. Tell Ketil, tell Sigrun, or tell Arne you know (`vsArne`).
3. **Cold Hands** (`vsAud`). Aud Ravn, who stroked the Prow's boat to three Sundown Races, can't get warm.
   The ballast in the boathouses has gone bad and two rowers have died of it. The bad ballast comes in on
   Gudrun Vass's boats; what's in it depends on `tdEnd`.
4. **Cold Key** (`vsCook`). The cookhouse in the fog, and Dolors Mir, once a glim-warden of the Morning
   Tower. Where the glim comes from (wardens in Callis selling their scrapings), why she cooks (the Assembly put
   her out when the towers began to lift), and what she knows: the old builders held the white with the black,
   and a body can be held the same way, in the right measure. Shut her down, leave her, or ask her for it
   (`vsDolors`).
5. **Sundown** (`vsNight`). The night of the race. Gudrun's crews come over the bridges for the Golden Prow,
   and the Strand burns pink and blue till morning.
6. **The Holm** (`vsHolm`). Ketil, alone in the house with the staircase. `shiverEnd`:
   - `watch`: you bring him in with Sigrun. The Prow is shut. Orm Dahl gives it a year before someone else opens it.
   - `jarl`: you take the Strand. The halls pay you now. Sigrun doesn't speak to you again.
   - `cure`: Dolors makes the settling draught, given away free in the boathouses. Nobody needs ballast, so
     nobody needs Ketil. He sails off at dawn in his fastest boat, waving.

## The people

- **Ketil Sund**, the Jarl of the Strand. Rowed a smuggling skiff at twelve. Pink silk over white linen, gold
  at the throat, rings on every finger. Generous, funny, frightened of everyone.
- **Arne Sund**, his brother, who wants to be him.
- **Captain Sigrun Tolle** of the Strand Watch: white linen, sleeves pushed up, sunburned nose.
  **Orm Dahl**, her partner: three days' stubble, a pastel tunic, a lizard called Sweetness on his desk.
- **Dolors Mir**, once a glim-warden of Callis's Morning Tower; cooks on Cold Key.
- **Aud Ravn**, stroke oar of the Golden Prow's racing boat.
- **Gudrun Vass**, who runs the boatyards on Harbour Isle and the boats in from the Brethren.
- **Eirik Lund**, the Strand's skald, who plays a harp on a strap and sings about sunsets whether you ask or not.

## The Outlaw Fortnight, moved

Ruby Garret and Hob Calloway left the Counties with the Charter's coachmaster on their heels and came where
everybody comes. They rob the counting-house's pay cart on the coast road round Harbour Isle and hole up in
the Mangroves. The broadsheet is the Strand Crier. Leah Dunstan came after them and stayed to run the island's
coaches. The quests and rewards are as they were.

## The Sundown Regatta (Viking City's own event)

A fortnight in high summer when the Strand races its longships and lights every hall: neon on the beach,
skalds on every corner, and the stalls taking sunset shells. Dates in data/sundown.ts (`?sundown` forces it).

## Collectables

Mounts, pets and outfits from the story, the Regatta's stall and the city's shops: a white charger in a
neon-pink saddlecloth that glows after dark, a flamingo-pink strider, a lizard in shades, Ketil's tunic,
Strand whites (linen over pastel, sleeves pushed up), a tourist's shirt printed with longships.

## Easter eggs

Twelve hidden horns about the isles; the speed-longships with their racing stripes; the skald's power
ballads; Ebba Platt, gone "somewhere warm, with no barrows in it", if the Held still walk (`tdEnd` `hold`).
