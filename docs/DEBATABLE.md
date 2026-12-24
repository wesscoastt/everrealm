# The Debatable Land

Serra's war zone (docs/CONTINENT3.md "The Debatable Land"). Level 50 and up, for people who want it. No story sends you there.

**Where.** A moor off Serra's north-west corner, joined to the Sallow Wood by a neck. Region `debatable`. Heather, peat, drystone. Nothing flies there.

**Who.** The people who live there are called the Names: Croser, Elwand, Tait, Routledge. There are three towns of them (Threap, Langrigg, Kinmouth), they've been
fought over for four hundred and six years, and nobody's ever asked them. No fighting in the towns or the camps.

**Three sides**, picked for one campaign with a marshal in any camp:

| Side | Key | Colour | Camp | Home keep | Marshal, quartermaster |
| --- | --- | --- | --- | --- | --- |
| The Charter (the Counties) | `c` | green | Quarrel Green | Gaddon | Ada Thorley, Winnie Stott |
| The Assembly (Morrow) | `a` | red | The Long Lines | Blackgarth | Remy Vautrin, Idris Valle |
| The Ambry League (Serra) | `l` | blue | Lodestar Field | Cairnsyke | Orsa Belfiore, Lello Bruni |

**Sixteen holds** (data/war.ts HOLDS): six keeps, four farms, three mills, three pits. Points an hour: 5, 1, 2, 2. Your own Seal 2, somebody else's 6.

**Who has what** is worked out, not stored (`ownerAt`): what players have taken, if they have, or else where the three armies have got to by themselves, which comes
from the clock and is the same for everybody. A taking is a world state (`warKey`: 'w', the hold, the side, five letters of minutes), so the realm keeps it and tells
everyone. It's safe from the armies for three hours, and goes when the tide next turns against it, or twelve hours after that at the latest.

**A campaign is a fortnight**, the first from Monday 21 December 2026.

**Taking a hold** (data/warEvents.ts, run by game/Activities.ts): a keep's gate first (six blows, by a ram or a stone-thrower), then its garrison, then the flag.
Now and then somebody comes for a place your side holds while you're standing in it.

**What it needs from the realm's server** (server/war.mjs): players of different sides hitting each other, and takings kept on disc. Everything else works without it.

**Rewards** (`TIERS`): marks, the Moor cloak, a war banner, titles. Nothing here makes anybody stronger.
