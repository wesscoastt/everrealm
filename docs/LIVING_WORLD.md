# The Living World: what we have, what's missing, and the order to build it

The brief is docs/briefs/living-world.md (22 systems). It asks for an assessment first, then milestones, one at a time. This is both. Checked against the code on 2027-01-01.

## Rules for all of it

- Extend what's there. Nothing below gets a second copy of something the game already has.
- A quest must always be able to find its people. Anybody wanted by a quest, or keeping a shop, stays at their post whatever their day says.
- One voice at a time in a street, and long quiets. A town that never shuts up is worse than one that never speaks.
- It all lives in the player's own save unless it's marked (server). The realm server is small and free; it holds only what has to be shared.
- Nothing may cost a frame: people are asked things only when their own ground is loaded.

## The 22 systems

| # | System | We have | Missing | Where it goes |
|---|---|---|---|---|
| 1 | Lives of townsfolk | `NpcDef.schedule`, `Npc.slotFor`, companions' routines, street crowds with homes to go to | Most named people stand at one post day and night; `indoors` is never read | data/npcs.ts, entities/Npc.ts |
| 2 | World memory | The book of deeds (data/morality.ts), who saw what, groups' regard | Word never left the district until now | `reached()` |
| 3 | Culture | Regions, groups, festivals | Greetings are done (data/manners.ts). Customs to do with food, mourning and weddings aren't | data/manners.ts |
| 4 | Legacy | Feats, titles, character page; people remark on your title | Something of yours left behind | data/regulars.ts |
| 5 | Relationships | `Moral.feel`, `Need`, companions' trust, regulars (data/regulars.ts) | Falling out with somebody | `kn` |
| 6 | Everyday immersion | Sitting, food, lodgings, sleep, instruments, tavern games, a bed for the night | Meals with somebody | inns |
| 7 | Conversations | House talk, road halts, tavern rumours | Named people never spoke to each other until now | data/lives.ts |
| 8 | Living events | Events, festivals, outlaws' camps, events with reasons (data/reasons.ts) | More of them, in every land | EventDef.when |
| 9 | Crime | Justice, thieving, jail, witnesses, trespass | Bribes, investigation | game/Trespass.ts |
| 10 | Economy | Shops, Exchange, freight, orders, wants and gluts (data/trade.ts) | Prices on the Exchange follow nothing but people | data/trade.ts |
| 11 | Businesses | Market pitches, a stall at your lot, farm orders, stakes in eighteen trades with a partner's say (data/partnerSay.ts) | More to settle | data/stakes.ts |
| 12 | Artisans | Quality, commissions, makers' names (on the id, last of all: MAKER_TAG) | Names on furniture and food | data/makers.ts |
| 13 | Journal | Places, people, manners, bestiary, hearsay (data/hearsay.ts) | Books you've read | Atlas section |
| 14 | Stories in the land | Story sets, readables, finds, scenes the weather brings out (data/skyScenes.ts) | More of them | skyScenes.ts |
| 15 | Weather | `weatherAt`, storms at sea, crowds sheltering, fishing, foraging, being seen, events | Mud, ice | Game `wetOut`, `rained`, `murk` |
| 16 | Politics | Votes, the war, offices | Standing for anything yourself | later |
| 17 | Families | In the writing only, until now | Done (v159) | data/families.ts, game/Families.ts |
| 18 | Expeditions | None, until now | Done (v160) | data/expeditions.ts, game/Expeditions.ts |
| 19 | Chronicle | The realm's book (server/chronicle.mjs), rumours, twelve old accounts, the stand on the Charter Green | More old accounts | data/chronicle.ts |
| 20 | World requests | Orders, needs (server) | Bigger, shared ones | server/projectNeeds |
| 21 | Mounts | Strong: care, tack, temper | Small things | data/horseCare.ts |
| 22 | Tiers of people | Informal | Only matters for speed | main people loop |

## Traps

- `schedule[0]` is treated as somebody's home by shops, map markers and the loading of the land. Keep it their post, and add their house separately.
- 1,546 people, and 706 of them have a `when`. Asking all of them every frame was the most expensive thing in the people loop. Now their ground is asked about first.
- A street crowd only walks on what it counts as paving. A town paved in something else needs `paving` in its zone.

## Milestones

1. **Lives and memory.**
   - 1a, done: ties between people (data/lives.ts), the People page.
   - 1b, done: word of your deeds goes along the roads, and by letter to family.
   - 1c, done: rain empties the streets, nine more cities have people in them, and named people go home at night (game/Evenings.ts). Most have a bedtime; they walk to the nearest front door they can reach. Anyone a quest wants stays out, and so does anyone who trades or keeps watch; the rest can be knocked for.
   - 1d, done: neighbours talk to each other, and everybody's own lines are heard (game/Neighbours.ts).
2. Conversations, culture, regional events (3, 7, 8).
   - 2a, done: fifteen towns with their own way of saying hello and their own way of giving offence (data/manners.ts, game/Manners.ts). Done with the emote wheel; the journal keeps what you've learnt.
   - 2b, done: events that start because of something (data/reasons.ts): the weather of the last quarter hour, the hour, or what you've done (wolves culled, camps cleared). Seven new ones and five old ones given reasons. To add one: `when`, `why` and `only` on an EventDef.
3. Legacy, relationships, crime, everyday immersion (4, 5, 6, 9).
   - 3a, done: regulars (data/regulars.ts). Two, five and ten different days of talking: face, name, friend. Presents, five per cent off, and they call out to you. They remark on a worn title.
   - 3b, done: a night at an inn or lodging house (Game.nightAt), and trespass (game/Trespass.ts): a house with somebody asleep in it wakes, and then calls the watch. A friend doesn't mind.
   - Left: bribes, and somebody looking into a theft nobody saw.
4. Supply and demand, businesses, makers' names (10, 11, 12).
   - 4a, done: wants and gluts (data/trade.ts). What a land's short of comes off the realm's clock, so it's the same for everybody; what you've sold is yours (`mk`). shops.ts won't let anything be sold for less than it can be sold on for.
   - 4b, done: makers' names (data/makers.ts) on Superior and Masterwork pieces. No save change: the name rides on the id. Traders' buyers are real people, and say so.
   - 4c, done: a partner's say. Owning part of a trade was there already (stakes, pitches, stalls), and asked nothing of you; now each keeper has two things to settle, and your answer comes back a day later.
5. Journal, stories in the land, weather that matters (13, 14, 15).
   - 5a, done: eight scenes that only some weather brings out (data/skyScenes.ts, models in world/skySets.ts). To add one: a spot, a `when`, a model, two things to read.
   - 5b, done: hearsay (data/hearsay.ts). People you talk to mention places near them that you haven't found, or one of the scenes.
   - 5c, done: rain and fish, rain and foraging, mist and being seen.
6. Politics, families, expeditions, the chronicle (16, 17, 18, 19).
   - 6a, done: the Chronicle. The realm keeps facts (server/chronicle.mjs; the deeds worth the ink are in chronicleKinds.mjs), the game has the words (data/chronicle.ts). Nobody's name is ever kept with a rumour. Its clerk's story is content/alsoPresent.ts.
7. Requests, mounts, speed, joining it all up (20, 21, 22).

## How milestone 1 fits together

- data/lives.ts holds who belongs to whom, seventy-odd conversations between neighbours, and lines about the sky. Only data.
- game/Neighbours.ts decides who speaks and when. It knows the game only through its host.
- data/morality.ts `reached()` says whether a person has heard of a deed yet: its distance along the road, or a letter from family.
- data/cityCrowds.ts holds the street crowds of Morrow and Serra: number, dress, paving and lines.
- Flags: `met` (people you've talked to) and `heard` (conversations heard to the end).
