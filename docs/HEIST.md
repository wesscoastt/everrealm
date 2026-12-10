# The Corvo Job (the heist on the Corvo counting house)

Owner, 2026-12-03: "a bank heist dungeon themed around a large bank like a gta heist style dungeon" (the brief is
docs/briefs/serra-city-heist.md). OWED 4x and 4z; docs/ROADMAP.md puts it in January 2027, the headline of the first
season, The Counting House.

This is the plan to build it. It uses the group dungeon system that already exists (data/dungeons.ts and
game/Dungeons.ts: the Group Finder, henchmen, bosses with adds, moves and ground hazards, the veteran and corrupted
versions, pledges), and adds only what a heist needs that a dungeon doesn't have. Genre and era only: no real game's
crew, characters, missions or look. Our own names, our own city.

## The shape of it

A heist is the job before the job. Most of the fun is in the planning, and the run is better for every setup you did.

1. **The safe house.** A loft over the bark shed in the tanyard on the Far Bank, because nobody goes near the tanyard if
   they can help it. A planning board on the wall: the counting house drawn in chalk, pins and string, a slot for
   each setup job, filled in as they're done. Everyone in the crew sees the same board.
2. **The setup jobs.** Five small jobs around Ambry, each a quest that works alone or in a group, each worth something
   in the run. None is required. Do none and you go in the front door with a crowbar. Do all five and you can walk in
   and out without anyone knowing you were there, nearly.
3. **The run.** A group dungeon for four (henchmen fill the gaps, as in every dungeon): the way in, the counting floor,
   the vault door, the vault, and the getaway through the city to the river.
4. **The end.** What you do with the thing you found in the vault.

## The people

- **Nanne Corsini**, the planner. Twenty-two years a keeper of the Corvo vault, until the spring, when she was put out
  for refusing to sign the vault book for a delivery she was not allowed to see. She saw it anyway. She wants it out of
  the vault, and she wants the Corvo to know it was her. Money interests her less than you'd expect, which worries
  her crew more than it should.
- **The Piazza people** from "Two Minutes Fast": Master Joos Ruys (the clock keeper), Lapo Sarti (the chief clerk), old
  Battista (the Corvo palace door). They react to what you did in that quest.
- **The district people** already in place: Abel Fyfe and his cellar (the Far Bank), Brecht Aelst and Wendela Garance
  (the Dyers), Cornelis Ploeg and Aletta Kroon (the Weavers), Marjolein Dekker (the Last Mile). Each setup job runs
  through one of them, and their quests change how they help.

## The setup jobs

| Job | Where | What you do | What it gives in the run |
| --- | --- | --- | --- |
| **The key** | The Corvo clock tower, Piazza Nova | Get Joos Ruys's key to the tower stair long enough to press it in wax. If you told him the truth in "Two Minutes Fast", he lends it. If you took Lapo's purse, you take it. | The quiet way in: down the tower stair into the counting house, past the front door and its guards. |
| **The plans** | Abel Fyfe's, the Far Bank | The counting house's builders' book came to Abel to be rebound. He kept a copy. He wants something for it: a night's printing without the Watch at the door. | The map: the counting floor's patrols show as lantern circles before you reach them, and the vault door's lock is half-known. |
| **The rota** | The Last Mile, the Far Bank | The Corvo night guard drink at the Last Mile on their night off. Get the rota out of one of them, by cards, drink or kindness. | The window: you go in at the change of the watch, and the counting floor's guard is half-strength. |
| **The cloth** | Loom Street, the Weavers | Four Corvo clerks' gowns, cut and dyed right. Aletta Kroon or Cornelis Ploeg makes them, depending on how "Three Ells Short" ended. | The face: the crew's face can talk the night clerk past once, and one fight on the counting floor becomes a conversation. |
| **The boat** | Madder Lane, the Dyers | A flat-bottomed dye barge at the Woad House steps, and the river running blue to hide it. Brecht helps gladly if her name was cleared in "The Green Thursday". | The getaway by river: the last street fight of the getaway is skipped. |

All five are tracked on the board (a flag each: `cj:key`, `cj:plans`, `cj:rota`, `cj:cloth`, `cj:boat`). A crew's board
is the leader's; each member's own setups count for their own rewards.

## The crew

The run keeps the dungeon roles underneath (tank, healer, damage), so the Group Finder, henchmen and threat all work
as they do now, but the heist shows them by heist names, and each name brings one thing of its own:

| Heist role | Dungeon role | Its own thing in the run |
| --- | --- | --- |
| **The muscle** | tank | Holds a door: stands in a doorway and the guards can't get past while the lock works. |
| **The lookout** | healer | Sees the patrols' lanterns from further off, for the whole crew; keeps everyone on their feet. |
| **The lock** | damage | Opens the doors and works the vault lock fastest. |
| **The face** | damage | Talks: with the clerks' gowns, turns a fight into a conversation once. |

Solo players get a hired crew of henchmen with the same names.

## The run

**Level 100** (Serra is the endgame land, docs/CONTINENT3.md), with the veteran version once the normal one is
cleared and a weekly bonus on the pledge board.

1. **The way in.** At the door the leader chooses: quiet (needs the key; better with the rota) or loud (the front
   door, a fight in the entrance hall with the night guard).
2. **The counting floor.** Long tables, the brass counting machines, ledgers chained to the desks. Quiet: patrols
   with lanterns walk set paths, and being seen in a lantern's circle brings the guard down on you (ground hazards
   that call adds instead of doing damage). Loud: the Night Captain of the Corvo guard and her men, a boss fight.
3. **The vault door.** A lock that takes the whole crew: four wheels round the door, held at once while the lock
   works, while the guard comes at the door in waves. The muscle holds the doorway. The plans make the lock shorter.
4. **The vault.** Under the Hill, cut from the rock. The Corvo's coin, the city's pledges in their boxes, and the
   vault's keeper: the Corvo's own Warden of the Vault, the boss. Behind him, in a glass case, the thing Nanne saw: a
   chart of the Hill drawn as if from underneath, every forge and furnace the Corvo have bought marked on it, and
   lines going down from all of them to a seam marked in green. On the chart, a lump of green stone the size of a
   fist. It is warm. (This points at the main story's Acts VII to IX, docs/STORY_PLAN.md, and explains nothing.)
5. **The getaway.** The bells go when the Warden falls, and the Watch come down to the vault while the old bullion
   drain's grille winches open (a waves room). Then the chart is carried in its case down the drain to the cistern,
   with the Watch coming down through the street gratings after it; whoever carries it drops it when struck (a
   carry room). The drain comes out at the water gate under the Goldsmiths' Bridge, and the Watch hold the quay: one
   more fight, then up the steps onto the bridge. With the boat, the Woad House barge is under the arch instead, and
   the crew goes down the river without that fight.

## The end

Back at the safe house, the crew's coin is shared out and Nanne asks for the chart. The leader chooses (each member's
own choice is written in their own book of deeds):

- **Give it to Nanne**, who gives it to Abel Fyfe, and the Lisse Gazette prints it. The city learns what the Corvo are
  doing under the Hill. (Light; the Corvo standing falls; a hook for Serra's launch.)
- **Sell it to the Bassa**, across the square, for a great deal of money. (Greed; the Bassa standing rises.)
- **Keep it**, and say nothing. Nanne doesn't speak to you again. (Your own reasons; the stone stays warm in your
  bag, and something comes of that in June.)

## Rewards

- The vault's chest: marks and the vault's silver. The first clear gives the heist looks: the Corvo Vault-Keeper
  (the long black coat and kid gloves) and the Lookout (grey hood and cape), as costumes. Done.
- The bosses drop the Corvo black set (night clerk light, night guard medium, vault-warden heavy) and Corvo weapons;
  its bonus gives back energy and health for every foe brought down. Done.
- The feat **The Corvo Job** and the title **of the Bullion Drain** ("of the Counting House" was taken by the Counting
  House company); the feat **Rats on the Stair** and the title **Quiet as a Clerk** for the quiet way with no alarm
  raised; a hidden feat for each way the chart goes (Thursday's Gazette, Across the Square, Still Warm). Done.
- Veteran: the same with more of it, and a mount: a black counting-house dray horse with the Corvo's brass on its
  harness (the first veteran clear). The Warden drops a trophy helm, the Warden's door; its shoulders, the Warden's
  strongboxes, are the Lamp Company's. The Corvo key opens a corrupted run. Done.

## What has to be built

| Piece | Where | New or existing |
| --- | --- | --- |
| The safe house and its board | world/sites.ts (the tanyard), a board prop | new build, existing props |
| Nanne and the five setup jobs | data/content/corvoJob.ts | content, as the district quests |
| The counting house's halls under the Piazza | world/sites.ts, a site with `under: true` | new build |
| The DungeonDef `gd-corvo` | data/dungeons.ts | existing system |
| Heist role names | data/dungeons.ts (a per-dungeon name table), the Group Finder UI | small change |
| Quiet or loud at the door, setups read from flags | game/Dungeons.ts | new |
| Lantern circles that call adds | game/Dungeons.ts, data/hazards.ts | new kind of hazard |
| The four-wheel lock | data/rooms.ts and game/Rooms.ts, a room of kind `lock` | done (step 5) |
| The getaway: the drain, the cistern and the water gate, a way out by bridge or barge | data/rooms.ts, game/Rooms.ts (skipWith), game/Dungeons.ts (finish, away) | done (step 5) |
| The end choice | data/content/corvoJob.ts (cjChart), ambryPiazza.ts (Fenna Vos buys for the Bassa) | done (step 6) |
| The group play-through: two members, loud, by boat and the quiet way; room creatures and boss adds shared | scripts/dungeonbot.ts --pair, game/Dungeons.ts (ADD, BOSS_ADD), game/Rooms.ts (mk), server/finder.mjs | done (step 6) |
| What's New, Help, OWED | data/whatsNew.ts, data/help.ts, docs/OWED.md | every drop |

## Build order

1. The safe house, Nanne, the board, and the first setup job (the key).
2. The other four setup jobs.
3. The counting house's halls, and the DungeonDef with the loud way only (it plays as an ordinary dungeon).
4. The quiet way: the key's stair, lantern patrols, the clerks' gowns.
5. The vault lock, the getaway and the boat.
6. The end choice, rewards, the veteran version, and a full play-through in a group before it goes on the realm.
