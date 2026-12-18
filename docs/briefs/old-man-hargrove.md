# Old Man Hargrove: the owner's brief (2026-12-18), word for word

Sent with a concept sheet: a voxel old man in a brown checked flat cap and checked shirt, blue denim dungarees with
brass buckles, a short white beard and bushy white brows, mouth open shouting and pointing; a wooden sign reading
PRIVATE PROPERTY / NO FISHING with a crossed-out fish; his nameplate "Old Man Hargrove", title "Landowner".

---

EVERREALM — SECRET EASTER EGG QUESTLINE
"WHO TOLD YOU YOU COULD FISH HERE?!"
You are working on Everrealm, an existing medieval fantasy MMO/RPG project. Implement a fully integrated, multi-region hidden Easter egg storyline inspired by the recognizable fishing meme:
"WHO TOLD YOU YOU COULD FISH HERE?! THIS IS PRIVATE PROPERTY!"
This should become one of Everrealm's funniest recurring world secrets. It should feel like an intentional, professionally implemented hidden questline, not a temporary joke or disconnected NPC interaction.
IMPORTANT: Before making changes, inspect the existing project architecture, quest system, NPC framework, dialogue system, world/region structure, fishing mechanics, inventory, achievements, cosmetics, and persistence systems. Reuse existing systems wherever possible. Do not replace working systems or introduce duplicate frameworks.
1. THE CENTRAL CHARACTER: OLD MAN HARGROVE
Create an eccentric, extremely territorial old landowner named Old Man Hargrove.
Personality:

* Extremely angry about unauthorized fishing.
* Convinced that every body of water belongs to him.
* Takes property ownership absurdly seriously.
* Has absolutely no sense of humor about fishing rights.
* Constantly argues with villagers, fishermen, guards, and other NPCs.
* Treats ponds, lakes, rivers, streams, and puddles as his private property.
* Has an unmistakable, recognizable signature outburst.

Signature dialogue:
"WHO TOLD YOU YOU COULD FISH HERE?! THIS IS PRIVATE PROPERTY!"
Additional dialogue examples:
"PUT THAT FISHING ROD DOWN!"
"I DON'T CARE WHAT THE KING SAID! THIS IS MY WATER!"
"YOU GOT A PERMIT? NO? THEN YOU AIN'T FISHING!"
"THAT DUCK IS TRESPASSING TOO!"
"YOU THINK THIS RIVER OWNS ITSELF?!"
Make his dialogue expressive, memorable, and context-sensitive. Avoid repeating the same line every encounter.
2. HIDDEN QUESTLINE: THE GREAT PROPERTY DISPUTE
Create a secret multi-stage storyline that players discover organically.
Do not display the entire questline in the regular quest journal. Players should discover it through exploration, proximity triggers, NPC conversations, environmental clues, and unusual interactions.
Encounter 1: The Unauthorized Fisherman
Location: A peaceful fishing location in an early-game region.
Players encounter Hargrove aggressively confronting another NPC fisherman.
The NPC fisherman is simply minding his business.
Hargrove suddenly starts yelling his signature line.
The player can:

* Intervene.
* Ask what is happening.
* Defend the fisherman.
* Agree with Hargrove.
* Walk away.

This introduces the character without immediately revealing the larger storyline.
Encounter 2: The Property Dispute
Hargrove recognizes the player and asks them to help investigate unauthorized fishing throughout the region.
Create several humorous objectives:

* Find missing property boundary signs.
* Investigate a suspicious fishing dock.
* Confront a fisherman who claims the lake is public.
* Recover Hargrove's missing property deed.
* Deliver an extremely official-looking fishing violation notice.

Include unique NPC dialogue and small environmental storytelling details.
Encounter 3: The Ancient Deed
The player discovers an ancient document claiming Hargrove owns every body of water in the kingdom.
The deed contains increasingly ridiculous descriptions of property boundaries.
Include a suspicious signature from someone who seemingly does not exist.
Create mystery around how Hargrove obtained this document.
Encounter 4: The Investigation
The player follows clues across multiple regions.
They discover that Hargrove has been traveling between settlements, claiming ownership of lakes, rivers, ponds, and other water sources.
Introduce additional characters who have encountered him.
Include:

* Villagers who are terrified of fishing near him.
* A fisherman who has been arguing with him for decades.
* A guard who refuses to enforce his ridiculous fishing restrictions.
* A mysterious NPC who knows the truth about the deed.

Encounter 5: The Final Property Dispute
The final encounter should be a memorable surprise.
The player discovers Hargrove attempting to claim ownership of an enormous body of water.
Build this into a humorous, fully scripted event with multiple NPCs, dialogue, and player interaction.
Allow multiple possible resolutions.
Possible outcomes:

* Hargrove accepts that not every lake belongs to him.
* The player discovers the deed is fraudulent.
* Hargrove somehow obtains another ridiculous property document.
* The player negotiates a compromise.

End with a memorable final joke.
3. RECURRING WORLD ENCOUNTERS
This is particularly important.
Hargrove should not disappear after completing the storyline.
Create a recurring world encounter system that allows him to appear in different regions throughout Everrealm.
Possible appearances:

* Hiding behind trees near fishing spots.
* Confronting unsuspecting fishermen.
* Arguing with a fisherman skeleton.
* Attempting to chase ducks away from his property.
* Placing PRIVATE PROPERTY signs beside random ponds.
* Arguing with another NPC about river ownership.
* Standing in a tiny puddle claiming it as private property.
* Appearing in places where players least expect him.

Some encounters should only activate under certain conditions.
Examples:

* Player approaches a fishing location.
* Player begins fishing near Hargrove.
* Player discovers a hidden property sign.
* Player returns to a previously visited location.
* Player encounters Hargrove in another region.

Include randomized dialogue, cooldowns, encounter variations, and safeguards against repetitive NPC spawning.
4. ENVIRONMENTAL EASTER EGGS
Distribute subtle references throughout the world.
Examples:

* Weathered signs reading "PRIVATE PROPERTY — NO FISHING."
* Tiny property markers beside insignificant ponds.
* NPC conversations mentioning an angry old landowner.
* Wanted-style notices featuring Hargrove.
* A fishing dock with an absurd number of warning signs.
* A hidden collection of property deeds.
* A small shack filled with maps showing claimed bodies of water.

Make these discoverable without cluttering the world.
5. UNIQUE REWARDS
Create original rewards using Everrealm's existing item, cosmetic, achievement, and title systems.
Rewards:
Hargrove's Official Fishing Permit

* A collectible item.
* Humorous description.
* Proof that the player has survived the property dispute.

Property Owner's Hat

* Unique cosmetic headgear.
* Visually distinctive old-fashioned landowner appearance.

The Forbidden Fishing Rod

* Unique cosmetic fishing rod.
* Distinctive visual appearance.
* No unfair gameplay advantage.

Lake Protector

* Hidden achievement.
* Awarded for completing the storyline.

The Unwelcome Guest

* Optional title for discovering all recurring Hargrove encounters.

Make rewards persist through character saves and work with the existing equipment and cosmetic systems.
6. CHARACTER PRESENTATION AND ANIMATION
Hargrove needs personality even when players aren't interacting with him.
Implement:

* Animated pointing gestures.
* Angry hand waving.
* Head shaking.
* Walking around while inspecting property boundaries.
* Shouting animations.
* Appropriate facial expressions if supported.
* Unique idle animations.
* Animated arguments with other NPCs.

Use existing animation assets wherever possible.
If additional assets are necessary, create or integrate them consistently with Everrealm's established visual style.
7. AUDIO AND DIALOGUE
Make the signature encounter recognizable.
Use the existing audio architecture.
If voice acting is supported, provide an optional voice line for:
"WHO TOLD YOU YOU COULD FISH HERE?! THIS IS PRIVATE PROPERTY!"
If voice acting is not currently supported, implement the encounter through expressive dialogue, animation, and appropriate sound effects.
Do not make audio a requirement for the feature to work.
8. TECHNICAL REQUIREMENTS
This must be a real implementation, not just a design document.
Requirements:

* Integrate with existing NPC and quest systems.
* Integrate with the fishing system.
* Persist quest progress and discovered encounters.
* Prevent duplicate quest rewards.
* Support multiple regions and future world expansion.
* Use existing dialogue and interaction interfaces.
* Ensure encounters do not interfere with normal fishing gameplay.
* Avoid unnecessary performance overhead.
* Make the system modular so additional Hargrove encounters can be added later.
* Ensure multiplayer compatibility if supported by the existing architecture.
* Do not introduce broken references or placeholder implementations.

The storyline should work even if players discover encounters out of the intended order.
9. QUALITY EXPECTATIONS
Do not rush this implementation.
The humor should come from Hargrove being completely serious about an absolutely ridiculous situation.
Avoid making every NPC speak like a comedian. Hargrove should be the source of most of the humor, while the rest of the world reacts naturally to his behavior.
Make encounters feel handcrafted, surprising, and memorable.
Do not simply spawn the same NPC at every lake with identical dialogue.
Each encounter should have its own context, staging, dialogue, and environmental details.
10. IMPLEMENTATION AND TESTING
Work directly inside the existing Everrealm project.
Before finishing:

1. Identify all files and systems involved.
2. Implement the complete storyline and supporting systems.
3. Integrate all encounters into appropriate world locations.
4. Implement rewards, achievements, and persistence.
5. Test every quest stage and possible resolution.
6. Test randomized encounters and cooldowns.
7. Verify that fishing remains fully functional.
8. Verify that existing quests and NPCs are unaffected.
9. Fix any errors introduced by the implementation.
10. Provide a final report listing files changed, features implemented, test results, and anything that still requires assets or additional work.

FINAL CREATIVE DIRECTION:
Make Old Man Hargrove an unofficial legend of Everrealm.
Players should eventually recognize him immediately, laugh when they hear his voice or dialogue, and start wondering which body of water he's going to claim next.
The ultimate goal is for players to stumble across this storyline organically and share their discoveries with other players.
Build it as a polished, persistent, multi-region Easter egg storyline that feels like it has always been part of Everrealm.
