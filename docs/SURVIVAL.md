# Survival Arenas

The owner's brief (2026-12-10, docs/briefs/survival-arenas.md) asks for competitive survival in three modes:
**Survival Games** (a Hunger Games style last-one-standing match), **Extraction** (loot, get out, keep what you carried)
and **Mounted Survival**, across four arenas, with a configurable loot system, seasons, leaderboards, achievements and
cosmetics, built on the game's own combat, items and economy, without faking multiplayer the project can't yet do.
OWED 4υ. This file is the plan and the record of what works.

## What was there to build on

- **Combat** is the open world's: `Enemy` (entities/Enemy.ts) chases whatever position its context hands it and
  hits through `ctx.hitPlayer`, so a creature can be pointed at any target by building its context. Dungeons,
  escorts and duels already do this (Game's `ctxFor` chain). Player blows go through `dealDamage`, and kills through
  `onEnemyKilled`.
- **Gear** is rolled from base pieces: quality (Worn to Masterwork, common to epic), a leaning (affix), and an
  enchantment that reads one rarity higher (data/gear.ts). `withLevel` makes any piece at a level.
- **Instances** are fixed places in world coordinates reached by `travelInto` (the tower, the group dungeons).
- **Multiplayer**: the realm server relays positions, chat, groups, shared dungeon creatures and a 1v1/2v2 duel
  protocol (server/arena.mjs, which the client doesn't use yet). It does not validate inventories, run match state,
  or keep cross-player leaderboards for anything but the tower. So Phase 1 is honest about it: **matches are solo
  against the Company's own fighters**, and the interface says so.
- There are **no bows** in the game, so ranged rivals throw and cast, as existing creature attacks do.

## The design

**The fiction.** The Company of the Last Crown rows contestants out to the Forgotten Kingdom, a ruined isle off the
Counties' north-west coast that the charts leave blank. The isle's old wards still raise the Shroud, a mist that
closes in from the sea. The last one standing is crowned. The Company keeps a book of every match and a season's
renown.

**Match state is apart from the character.** `game/Survival.ts` holds a match (people, chests, the Shroud, results)
in memory only; the stash is game/survivalStash.ts. On the way out your pack, what you wear and your meal's and drink's good go into one flag,
`sv:stash`; the save's own are emptied to the kit (a worn sword at your level and a ration). On the way home the
isle's things are thrown away and the stash is put back exactly. If the game is closed mid-match, the next load
puts the stash back before anything else (`restoreStash`, in `startPlay`), and you're home where you set out from.
Nothing found on the isle can leave it: supplies are worth nothing and say "Only on the isle", and gear is dropped
with the pack. While on the isle, waymarks, friend travel, mounts and the Charter Post are closed, open-world foes
don't spawn there, and the realm's "owed" named pieces wait until you're home. That is the duplication guard.

**Who's who.** Every combatant is a `Combatant`: you, or a rival (an `Enemy` with a humanoid body and a mind,
`think()`). The match's rules speak only of combatants, so a player in another game can become a combatant fed by
the realm later, with rivals filling the places nobody took, as henchmen fill a dungeon group.

**A match** (Forgotten Kingdom, data/survival.ts):

1. Rowed out (a loading screen), set on one of twelve plinths round the Crown Ring; eleven rivals on the others.
2. Ten seconds held on the plinths, with a count. Then the bell.
3. Chests (45 spots, each out by its own chance, so no two matches have the same ones) are rolled when first opened.
4. The Shroud waits, closes, waits, closes: five stages from 112 yards down to 8, drifting off centre each time, its
   bite growing from 2% to 11% of health a second. After the last stage it closes over everything, so a match ends.
5. Brackwater's gas: patches in the bog glow, then burn, then move.
6. The King's Vault under Kingsfall Keep holds the strongbox (35% legendary gear), guarded by the Crowned Dead.
7. A rival that falls leaves a pack of what it carried. When you fall you're out: watch the rest from beside any
   rival, go again, or row home.
8. Results: place, rivals put down, chests opened, time lasted; experience, renown, the day's first match's marks.

**The rivals' minds**, every quarter second or so, in order: struck, drop everything and fight; stuck four seconds
short of a chest, give it up; in or near the Shroud, run for the clear ground; hurt with supplies, eat; a foe in sight (18 yards, kept to 26), fight it, or break off and flee when badly hurt and
outmatched (the heavy ones never do); a chest with something in it, go and empty it; otherwise roam inside the
ring. Six in ten are wary: for their first half-minute or so they leave the Crown Ring's chests to the bold and go
looting elsewhere, fighting only what comes within arm's reach (the heavy ones are never wary). They fight each
other as well as you; a blow between rivals takes the same share of the target's health it
would of yours. Gear they pick up makes them stronger (their best weapon and each armour slot, up to 2.2 times).
Eleven named rivals, five fighting styles: blade (lunge), heavy (charge), shield (guard), thrower, witch (cast).

**Loot** (game/survivalLoot.ts, data/survival.ts `CHEST_TIERS`): five tiers, each with an item count, odds over
quality (common to legendary), and odds of weapon, armour and supplies. Legendary is a Masterwork with a third-
strength enchantment. Everything is made at the opener's level. The tiers, odds and chest spots are data: a new
arena or a new tier is a new entry, not new code.

| Tier | Items | Common | Uncommon | Rare | Epic | Legendary | Where |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Common (bronze band) | 2-3 | 70 | 30 | | | | Marrowby, the Chase, the open ground |
| Uncommon (green) | 2-4 | 25 | 55 | 20 | | | the Ring's edge, the wall, the lodge |
| Rare (blue) | 3-4 | | 35 | 50 | 15 | | the keep's hall, the chapel, the gatehouse |
| Epic (violet) | 3-5 | | | 40 | 52 | 8 | the keep's upper floor, the lookout |
| Vault (gold) | 4-5 | | | 10 | 55 | 35 | the King's strongbox |

**Rewards** (data/survival.ts): experience as kills at your level (5 for playing, 3 a rival, more for the last six,
three and the crown); marks for the day's first match only (double if crowned), so the isle can't be farmed for
money; renown for the season (20 a match, 12 a rival, 25/50/120 for the last six, three, the crown). Ranks: Hopeful,
Contender 300, Veteran 900, Champion 2,200, Crowned 5,000. A season is a quarter of the year; renown starts again.

**Achievements** (data/feats.ts, group "The Survival Games"): Crowned on the Isle (Arena Champion, Crown gold dye),
Ten Crowns (the Last Adventurer, Shroud violet dye), Untouched by the Shroud (the Unbroken), A Hundred Lids
(Treasure Seeker), The King's Strongbox (Relic Hunter), Below the Keep (Vault-Breaker), The Company's Favourite.

## The phases

**Phase 1: Survival Games, solo, one arena.** Done in this change:

- The Forgotten Kingdom (world/arenaIsle.ts for the ground, `buildForgottenKingdom` in world/sites.ts): the Crown
  Ring and its statue, Kingsfall Keep on two floors with the King's Vault under it (a stair from the hall and a well
  shaft), Marrowby village and its chapel, the Long Wall and its gatehouse lookout, the King's Chase and the
  hunters' lodge, Brackwater bog.
- The match engine (game/Survival.ts), the loot (game/survivalLoot.ts), the data (data/survival.ts), the isle's
  supplies (data/items.ts `sv_*`), the interface (ui/survivalUi.ts: the bar, the count, the feed, the chest window,
  the watching bar, the result card, the Group Finder's Survival Games tab).
- The stash and the restore on load, the travel and mount blocks, the spawn filter, the feats, What's New and Help.
- Tests: `npm run -s survivalbot` (thousands of chests per tier and level, ids, levels, rarity bounds, the arena's
  layout) and a browser run of a whole match (previews scenario, F:/everrealm-scratch/sv/scen-sv.js): out, count,
  a chest, the fight, going down, watching, the result, home with the pack unchanged.

**Phase 2: Extraction.** A second mode on the same isle and its chests: longer, no Shroud, extraction points that
open in turn (the boat at the jetty, the gatehouse, the well), creatures as well as rivals, and what you carry out
is yours, from a separate isle stash so the realm's economy can bear it (isle-only marks, a vendor for them, a cap
on what leaves). Needs: an inventory carried out that the server can check before it counts, so it waits for the
realm to validate inventories.

**Phase 3: Mounted Survival, more arenas, events.** Horses in chests and at stables on the isle (the ride code is
there); The Blackwood (a forest with a burning sawmill), Frostfall (a frozen pass, cold that bites like the Shroud),
The Ashen Expanse (a burnt plain with a fallen dragon); in-match events (a supply drop the whole isle hears, the
vault's door opening at a time, a storm that hides names).

**Phase 4: Seasons, leaderboards, cosmetics, matchmaking.** Seasons and renown are in place; a realm-wide board
(the tower's board is the pattern), a Company quartermaster selling cosmetics for season renown (cloaks, banners,
a crown for the Crowned rank), and **matches between players**: the realm runs the match (who's alive, the Shroud,
the chests' contents, blows as a share of health as server/arena.mjs does), players queue through the Group Finder,
and rivals fill the places nobody took. Team matches (twos and threes) come with it. That is the step that makes
the mode co-op (docs/OWED.md, "Co-op everywhere").

## What remains

- Matches between players and teams (Phase 4): needs server match authority. Until then the tab says plainly that
  the rivals are the Company's fighters.
- Extraction (Phase 2), Mounted Survival and the other three arenas (Phase 3).
- A realm leaderboard and the Company's cosmetics vendor (Phase 4).
- The Master Explorer title from the brief, which wants several arenas to mean anything (Phase 3).
- Rivals don't climb ladders, swim well or use stairs any better than other creatures: a rival may stall below the
  keep's upper floor. Running from the Shroud they make for the keep's door and the bailey gate (the arena's `ways`)
  and turn aside along a wall they walk into, but a rival can still be caught in a corner and taken by it.
