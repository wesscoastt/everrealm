# Act I, rebuilt to the GW2 and ESO standard

Owner, 2026-12-03: "the main story seems very boring in the beginning chapters, and seems like it goes fast. lets
work on the mian story to be high standard like guild waars 2/eso main storylines."

## What's wrong with it now

The writing holds up. The structure doesn't. Almost every chapter is the same three moves: talk to someone, walk
somewhere, click a thing or kill a few creatures, walk back. Each chapter is three or four steps, so eleven chapters
go by in about ninety minutes. Nobody moves while you watch. Nothing happens unless you click it. The big turns
(the floor lifting, the sitting) are told to you in a dialogue box instead of happening in front of you.

## What GW2 and ESO do that we don't

- **Things happen in front of you.** People walk in, argue with each other, point at things, and leave. A crowd
  gathers. A speech is given to a square, not to you.
- **Every chapter has a set piece.** A defence, a chase, an ambush, a boss with something to learn, a place you
  sneak into.
- **Objectives vary.** Investigation (find three clues, then put them together), escort, defend, sneak, a puzzle
  in the world, a choice with weight, a fight beside a named ally.
- **The cast is present.** Allies fight with you and speak during the fight. Companions interject in other
  people's conversations.
- **Chapters breathe.** Five to eight steps, a quiet moment after the loud one, and a reason to look around.

## The new engine piece: staged scenes

`RegionContent.scenes` (game/Scenes.ts runs them). A scene is a list of beats played in the world, in order, when
its quest stage comes round and you are near:

- `who`: an NPC id, `'comp'` (whoever travels with you) or `'you'`;
- `to`: walk there first (the NPC leaves their schedule for the scene); `face`: a point or another actor;
- `anim`: what they do there (talk, point, kneel, hammer, cheer, sit, attack);
- `say`: a line, shown over their head and in the chat log as "Name: line";
- `wait`: how long the beat holds (from the line's length if not given);
- `effect`: anything the content can do (set a stage, spawn, give).

Each scene plays once a character (flag `scene:<id>`), keeps its actors in place until it ends, and lets them
go back to their day after (or `stay` where the last beat put them). It plays on every client for itself, so a
group sees it together. Walking away doesn't break it: it finishes, and the quest goes on.

## The chapters

Each chapter keeps its current dialogue and choices. What's listed is added.

**I. The Notice.** Opening scene at Ansbury's south gate: a Harrowgate crier reads the notice to a crowd; a
farmer shouts him down; a Toll Rider moves people on. Lowen Pike's office has a queue of carters arguing their
tolls when you arrive (scene). New step: while Pike deals with them, read the toll ledger on his desk (it shows
every toll going to Harrowgate first). On the keep steps Hilda speaks to a small crowd (scene); Joan stands
apart and has a quiet word with you after.

**II. A Witness.** When you've read the docket, two of Harrowgate's hired men ride up to see the wagon through
(a fight; Wenna fights beside you and speaks during it). The choice after is the same.

**III. Wrong Way Round.** Wynn shows you the rope grooves with a real rope (scene). New puzzle: read the three
near arches in the order the grooves lean to find which way the field was tied. The Hollow Oak fight becomes the
thornwolves' den with their dam, a bigger wolf that calls the pack back when hurt.

**IV. Under the Crown.** Corrie's scene at the Works gate. Under Gallows Knap, new step: find what's left of the
two of Joan's crew who didn't come out (their tallies and a last note), so the place has weight before the
Rust Queen. The Queen gets a mechanic to learn: she pulls into her nest and the young come out.

**V. The Fallen Star.** At Scarth Watch, Ilse shows you crystal in a basin of water, held down by a stone, then
lets it go (scene). At the Kirk, Sela is leading the pilgrims at the floor when you arrive (scene); you wait for
it to end.

**VI. The Surveyor's Girl.** The chalk line is already there. Added: Ottilie walks the line with you, calling each
reading aloud as you hold it (scene), and when the third comes in she stands up and turns to look at Harrowgate's
bore holes before she says a word.

**VII. The Lift.** A defence. Joan's crew backfill the cut while jellies come out of the crack in waves; keep
them alive (an event ward) until the fill is in, then Old Glass. Joan and Ottilie are there and speak.

**VIII. Forty Feet.** The two staff readings are there. Added: the crew come back to look at the lifted floor and
argue about it (scene), and the crack breathes out more jellies while you're down in the cut.

**IX. The Toll Riders.** Captain Prowse's scene at the Riders' post. New step: get the duty book. Ask for it
(and be refused), or after dark sneak into the post's office past the night watch (sneaking is in the game:
seen from half as far). Wenna's reaction depends on which.

**X. What the Charter Owes.** The sitting as a staged scene: the Speaker opens; Hilda speaks for the tender;
Joan speaks; Sela speaks; then you. Your answers come from what you found (the docket, Pryce's page, Ottilie's
book, the duty book): each piece of evidence you hold opens a line. Wenna and Ottilie interject.

**XI. First Camp.** Sela takes the carrier's cart home after the sitting (the sitting's close already says so);
three of Harrowgate's men have stopped it on the Turnpike above the camp meadow. Talk them down with what the
sitting heard (Joan's terms, Hilda's promise, the duty book, or the refusal), or fight them. Then Sela walks the
rest with you to the fire. (Built this way rather than as a walking escort: the quest walker and a group can both
play it, and nobody has to walk at an old woman's pace for two miles.)

## Pace

Act I goes from about 11 chapters of 3 to 4 steps to 11 chapters of 6 to 9, and from about ninety minutes to
three to four hours, with its levels spread over the Counties' side stories the way ESO's zones do.

## Order of building

1. The scene system, tested with chapter I.
2. Chapters I to XI, one at a time: written, built, played headless start to finish, committed and pushed.
3. `npm run quests`, `npm run morality` and the pacing check after the act.
