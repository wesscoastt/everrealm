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
| 3 | Culture | Regions, groups, festivals | No record of a country's customs, dress, greetings | data/cityCrowds.ts is the start of it |
| 4 | Legacy | Feats, titles, character page | Nobody notices your title | Neighbours greetings |
| 5 | Relationships | `Moral.feel`, `Need`, companions' trust | No slow growth for ordinary people | `feel`, `met` |
| 6 | Everyday immersion | Sitting, food, lodgings, sleep, instruments, tavern games | A room for one night | inns |
| 7 | Conversations | House talk, road halts, tavern rumours | Named people never spoke to each other until now | data/lives.ts |
| 8 | Living events | Events, festivals, outlaws' camps | Events that start because of something | EventDef |
| 9 | Crime | Justice, thieving, jail, witnesses | Trespass, bribes, investigation | game/Justice.ts |
| 10 | Economy | Shops, Exchange, freight, orders | Prices never move with supply | data/shops.ts |
| 11 | Businesses | Market pitches, stall, farm orders | A business you own | housing, pitches |
| 12 | Artisans | Quality, commissions | A maker's name on a thing (`Stack` is only an id and a count) | needs a save change |
| 13 | Journal | Places, bestiary, story so far | The people you've met, until now | Atlas section |
| 14 | Stories in the land | Strong: story sets, readables, finds | More of them | StorySet |
| 15 | Weather | `weatherAt`, storms at sea | Nobody minded the rain until now | Crowd, Neighbours |
| 16 | Politics | Votes, the war, offices | Standing for anything yourself | later |
| 17 | Families | In the writing only, until now | Families that change | data/lives.ts |
| 18 | Expeditions | None | All of it | later |
| 19 | Chronicle | None | A realm's book of what players did (server) | server's `endEvent` |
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
3. Legacy, relationships, crime, everyday immersion (4, 5, 6, 9).
4. Supply and demand, businesses, makers' names (10, 11, 12).
5. Journal, stories in the land, weather that matters (13, 14, 15).
6. Politics, families, expeditions, the chronicle (16, 17, 18, 19).
7. Requests, mounts, speed, joining it all up (20, 21, 22).

## How milestone 1 fits together

- data/lives.ts holds who belongs to whom, seventy-odd conversations between neighbours, and lines about the sky. Only data.
- game/Neighbours.ts decides who speaks and when. It knows the game only through its host.
- data/morality.ts `reached()` says whether a person has heard of a deed yet: its distance along the road, or a letter from family.
- data/cityCrowds.ts holds the street crowds of Morrow and Serra: number, dress, paving and lines.
- Flags: `met` (people you've talked to) and `heard` (conversations heard to the end).
