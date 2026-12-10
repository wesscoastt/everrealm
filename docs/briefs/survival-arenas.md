# Survival Arenas and Extraction (owner's brief, 2026-12-10, verbatim)

Saved as sent. The plan and the record of what's built: docs/SURVIVAL.md (OWED 4υ).

```text
EVERREALM — SURVIVAL ARENAS & EXTRACTION MODE
Major Gameplay Feature Development
I want to introduce a major new gameplay system into Everrealm: a medieval fantasy competitive survival experience inspired by Minecraft Hunger Games, battle royale games, and extraction games like Dark and Darker.
This should become a fully integrated feature of Everrealm, not a disconnected prototype or simple minigame.
The system should introduce new reasons to explore, fight, collect equipment, take risks, compete against other adventurers, and earn exclusive rewards.
Your job is to inspect the existing Everrealm project, understand its architecture and gameplay systems, and implement this feature in a way that fits the current game.
Do not blindly rebuild existing systems. Reuse existing combat, inventory, equipment, item definitions, crafting, mounts, NPCs, world generation, and progression systems wherever possible.
1. THREE GAME MODES
Create a dedicated Survival Activities system with three distinct modes.
MODE A: Survival Games
A medieval fantasy version of Hunger Games.
Gameplay:

* 12–24 players per match when multiplayer is supported.
* Players enter a dedicated survival arena.
* Players begin with minimal equipment.
* Central starting area containing several loot chests.
* Players must search the environment for weapons, armor, food, potions, and supplies.
* Last player or team standing wins.
* Introduce a progressively shrinking danger zone.
* Randomized chest contents and spawn locations.
* Allow solo and team-based matches.
* Match countdown, player elimination, spectator mode, and victory announcements.

Create interesting arena layouts with multiple strategies, hidden locations, dangerous areas, and valuable loot zones.
MODE B: Extraction
A more RPG-oriented extraction experience.
Players enter dangerous locations to collect valuable equipment, materials, artifacts, and resources before successfully escaping.
Gameplay:

* Players enter an extraction map with selected equipment.
* Discover loot containers, abandoned camps, ruins, caves, and treasure vaults.
* Fight hostile NPCs, monsters, bosses, and potentially other players.
* Find rare equipment and valuable crafting resources.
* Extraction points activate during a match.
* Players must reach an extraction point and survive the extraction process.
* Successful extraction allows players to retain eligible collected loot.
* Death results in losing carried loot and designated risk equipment, according to the configured rules.

Create different extraction scenarios:

* Abandoned medieval settlements.
* Ancient underground ruins.
* Forest bandit camps.
* Monster-infested dungeons.
* Forgotten castles.
* Dangerous wilderness expeditions.

Introduce randomized extraction locations and dynamic events.
Extraction Risk and Reward
Create a balanced risk/reward system.

* Common resources should be relatively easy to find.
* Rare resources should require exploration.
* Epic equipment should be difficult to obtain.
* Legendary artifacts should be exceptionally rare.
* Dangerous locations should offer better potential rewards.
* Introduce valuable items that encourage players to make difficult decisions about whether to continue exploring or extract.

Do not make extraction rewards destroy the existing Everrealm economy.
MODE C: Mounted Survival
Introduce mounts as a meaningful part of survival gameplay.
Features:

* Horses and other existing Everrealm mount types can appear in arenas.
* Discover saddles and riding equipment through loot.
* Players can find and mount available animals.
* Mounted travel provides mobility advantages.
* Introduce balanced mounted combat where supported by the existing combat architecture.
* Mounted archery where technically feasible.
* Different mount types have different movement characteristics.
* Mounts can become strategic assets rather than purely cosmetic features.

Do not introduce mounts that the existing game cannot technically support. Extend the existing mount system where possible.
2. LOOT AND CHEST SYSTEM
Create a reusable randomized loot container system.
Chest categories:
COMMON:

* Basic swords.
* Wooden shields.
* Basic armor.
* Food.
* Basic crafting materials.

UNCOMMON:

* Iron weapons.
* Better armor.
* Shields.
* Healing supplies.
* Utility items.

RARE:

* High-quality weapons.
* Rare armor.
* Potions.
* Enchanted equipment.
* Valuable crafting materials.

EPIC:

* Powerful weapons.
* Specialized armor.
* Rare artifacts.
* Advanced consumables.

LEGENDARY:

* Unique weapons.
* Exceptional armor.
* Extremely rare artifacts.
* Special equipment with unique properties.

Requirements:

* Loot tables must be configurable.
* Chest contents should be randomized.
* Chest locations should support randomized spawning.
* Prevent players from repeatedly farming the same containers.
* Implement rarity-based drop probabilities.
* Support container opening animations and loot interfaces.
* Integrate with Everrealm's existing item and inventory systems.
* Allow future developers to add new loot categories without rewriting the system.

3. MAP AND ARENA DESIGN
Create several distinctive environments.
THE FORGOTTEN KINGDOM:

* Overgrown castles.
* Abandoned villages.
* Ruined fortifications.
* Hidden underground treasure rooms.
* Forest pathways.

THE BLACKWOOD:

* Dense forests.
* Swamps.
* Abandoned camps.
* Dangerous creatures.
* Hidden caves.
* Bandit hideouts.

FROSTFALL:

* Snow-covered mountains.
* Frozen lakes.
* Mountain fortresses.
* Abandoned settlements.
* Dangerous cold-weather areas.

THE ASHEN EXPANSE:

* Desert ruins.
* Ancient fortresses.
* Underground vaults.
* Canyon passages.
* Dangerous creatures.

Each environment should have:

* Distinct visual identity.
* Different loot distribution.
* Different environmental challenges.
* Unique landmarks.
* Multiple routes and exploration opportunities.
* High-risk and low-risk areas.

Build these environments using Everrealm's existing world-building technology and art style. Avoid creating unnecessarily expensive environments that damage performance.
4. COMBAT AND SURVIVAL SYSTEMS
Integrate with the existing combat and equipment systems.
Include:

* Melee weapons.
* Bows and ranged weapons.
* Shields.
* Armor.
* Healing potions.
* Food and consumables.
* Traps.
* Environmental hazards.
* Weapon durability where supported.
* Different equipment strategies.

Preserve Everrealm's existing combat identity.
Do not introduce a completely separate combat engine unless absolutely necessary.
5. PROGRESSION AND REWARDS
Survival activities should have their own progression layer.
Add:

* Competitive rankings.
* Seasonal leaderboards.
* Match statistics.
* Wins and eliminations.
* Extraction success rate.
* Total treasure extracted.
* Achievements.
* Exclusive titles.
* Cosmetic armor appearances.
* Mount appearances.
* Emotes and trophies.

Possible titles:

* Arena Champion.
* The Last Adventurer.
* Relic Hunter.
* Master Explorer.
* Unbroken.
* Treasure Seeker.

Rewards should encourage participation without making players feel forced to abandon the main MMO.
6. EVERREALM ECONOMY INTEGRATION
This is extremely important.
Survival activities must integrate carefully with Everrealm's existing economy.

* Allow eligible extraction loot to enter the main inventory.
* Support existing item rarity and equipment definitions.
* Keep powerful equipment appropriately balanced.
* Prevent unlimited generation of valuable economic resources.
* Make exclusive cosmetics and achievements attractive rewards.
* Consider item binding, extraction restrictions, and resource sinks.
* Ensure the new mode does not make existing crafting and gathering professions irrelevant.

7. USER INTERFACE
Create a dedicated Survival Activities interface consistent with Everrealm's existing UI.
Include:

* Survival Activities menu.
* Mode selection.
* Arena selection.
* Matchmaking interface.
* Player count.
* Match countdown.
* Match objectives.
* Survival status.
* Loot notifications.
* Extraction timer and location.
* Death and spectator interfaces.
* Match results.
* Rewards summary.
* Competitive rankings.

The interface should feel like a natural part of Everrealm.
Do not make it look like a separate game embedded inside the MMO.
8. NPCS AND DYNAMIC EVENTS
Introduce additional environmental encounters.
Examples:

* Bandit patrols guarding treasure.
* Hostile creatures protecting rare loot.
* Traveling merchants in extraction zones.
* Abandoned adventurer camps.
* Treasure vault guardians.
* Rare boss encounters.
* Random supply discoveries.

Dynamic events should make every expedition feel somewhat different.
9. MULTIPLAYER ARCHITECTURE
Everrealm is being developed with a single-player foundation and future multiplayer expansion in mind.
Design this system accordingly.
Requirements:

* Keep match logic modular.
* Separate match state from permanent character progression.
* Support isolated arena instances.
* Prepare for authoritative server-side match validation.
* Prevent duplicate loot claims.
* Validate inventory and extraction results.
* Prevent common item duplication and reward exploits.
* Support future matchmaking and party systems.
* Ensure one match cannot interfere with another.

Do not pretend multiplayer functionality exists if the current project does not support it yet.
For the current single-player implementation, create functional AI opponents and simulated match participants where appropriate. Architect the system so real multiplayer can replace these without rewriting everything.
10. DEVELOPMENT APPROACH
Before implementation:

1. Inspect the entire existing Everrealm project.
2. Identify existing combat, inventory, equipment, crafting, mounts, AI, world generation, UI, and progression systems.
3. Determine which existing components can be reused.
4. Identify technical limitations.
5. Establish a phased implementation plan.

Then implement in manageable stages.
PHASE 1:

* Survival Activities menu.
* One functional Survival Games arena.
* Loot containers and randomized chest contents.
* Weapons, armor, and consumables.
* AI opponents.
* Match completion and rewards.

PHASE 2:

* Extraction gameplay.
* Extraction points.
* Loot retention and death penalties.
* Environmental encounters.
* Multiple extraction locations.

PHASE 3:

* Mount integration.
* Additional arenas.
* Dynamic events.
* Additional enemy types.
* Advanced loot tables.

PHASE 4:

* Seasonal progression.
* Leaderboards.
* Achievements.
* Cosmetic rewards.
* Multiplayer-ready matchmaking architecture.

11. QUALITY REQUIREMENTS

* Everything implemented must actually function.
* No fake buttons or decorative interfaces pretending to work.
* No placeholder loot systems presented as complete.
* No duplicated core systems.
* No breaking existing Everrealm gameplay.
* No unnecessary replacement of working code.
* Maintain performance and compatibility with the existing project.
* Test all important gameplay loops.
* Keep systems modular and maintainable.

If a feature is too ambitious for the current architecture, implement the strongest functional version possible and document what remains.
FINAL VISION
I want Everrealm to feel like a living medieval fantasy MMO with activities beyond traditional questing and grinding.
Players should be able to:

* Enter competitive survival arenas.
* Search abandoned castles for treasure.
* Fight other adventurers.
* Discover rare weapons and armor.
* Ride mounts through dangerous environments.
* Explore monster-infested ruins.
* Risk valuable equipment for greater rewards.
* Successfully extract with treasure.
* Compete for seasonal titles and recognition.

This should become one of Everrealm's signature gameplay features.
Start by inspecting the existing project and producing an implementation plan. Then begin Phase 1. Do not stop after writing a plan or producing mockups. Build the actual working feature, test it, and report what is functional and what remains.
```
