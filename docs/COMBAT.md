# Combat: audit and the unified design

The owner's brief (2026-10-28): one coherent MMO combat system drawing on Guild Wars 2 (action combat,
weapon skills, dodging, professions), the Elder Scrolls Online (stamina and magicka, blocking,
interrupts, roles) and Guild Wars 1 (a small, chosen bar; builds and synergies). Everything original to
Everrealm. Built in verified stages over the game that exists, not beside it.

This file is the audit (stage A), the design (stage B) and the record of what each stage has done.
**The current controls are in section I** (the MMO overhaul, 2026-12-16): read it first.

## I. The MMO overhaul (owner 2026-12-16)

The owner, playing it: "combat needs to be entirely overhauled maybe done from scratch, it doesnt feel like mmo
combat and its kind of confusing. lets overhaul it and make it more mmo like, lets have magicka for magic
characters like wow eso gw2 etc make it a 10/10 combat mmo system and make sure first person is on the same
level."

Stages C to H had already built most of the parts (magicka, the guard, interrupts on stuns, healers, casters and
summoners among the foes, threat in dungeons and shared creatures). What was wrong was how they were put in your
hands. This stage replaces those controls rather than adding more on top.

### What was confusing (found in the code and the balance sim, 2026-12-16)

1. **A left click meant three things.** On another player it opened a menu; on a foe it targeted it and swung if
   it was within four blocks (but only targeted it at five); on anything else, the ground included, it swung at
   the air. A click meant to pick a target or nudge the camera started a fight with nothing.
2. **Two ways to attack at once.** Key 1 was a button you pressed for each blow of a three-blow chain, and
   auto-attack also started after the first one. It stopped whenever you changed target, and pressing 1 during a
   swing queued another. You couldn't tell which one was swinging.
3. **Keys that did nothing and didn't say why.** A skill with no target in reach (Shield Bash, Ember Bolt, Siphon,
   most of the bar) failed without a word. The bar didn't show range either.
4. **No global cooldown.** Each skill waited only on its own cooldown, so the whole bar could go in a second (only
   a half-second pause in the swing between them). Fights read as button-mashing and the order didn't matter.
5. **Every spell was instant.** A Kindler played like a Reaver who stood further back. Casting had no bar, moving
   cost a caster nothing, and the on-screen cast bar was the one used for gathering.
6. **Interrupting depended on the class.** Only stuns broke a wind-up, half the classes had none on their bar,
   and a stun used within four seconds of the last was resisted, so a second interrupt failed for no visible reason.
7. **No combat log.** Numbers floated up and were gone; there was no way to see what had hit you or why you died.
8. **Threat you couldn't see.** Dungeons and shared creatures kept threat tables; nothing on screen said whom a foe
   was after.
9. **First person had no aim.** No crosshair; clicks picked under the mouse cursor, which in first person is
   wherever it was left; a foe's cast bar was only in the target frame at the top of the screen, and telegraphs on
   the ground were out of sight under your feet.

### The new system

**Targeting.** A left click on a foe targets it, and does nothing else. A second click on your target, a right
click (WoW's way), or a tap on a touch screen attacks it. A click on empty ground does nothing. Tab picks the
next foe ahead; Escape lets the target go. The target frame shows its name, level, health, element, its cast bar
(gold when it can be broken) and a threat line: "On you", or "On Ada" with your share of its threat in a dungeon.

**Attacking (key 1).** Auto-attack, as in WoW and GW2's skill 1: press 1 (or attack a foe any other way, a skill
included) and your weapon swings at your target on its own timer whenever it is in reach, through the global
cooldown, and follows you to a new target. Pressing 1 again keeps it on, so pressing it quickly is harmless; it
stops when the target falls or you press Escape. Out of reach it waits: you walk in, it never runs you at the foe.
Key 1 lights gold while it's on. With nothing about, 1 swings once (for the pots and crates). "Auto-attack" off in
Settings brings back a swing per press.

**The bar, 1 to 0.** 1 attack · 2 and 3 the weapon's skills · 4 the heal · 5 the signature · 6 and 7 chosen
utilities · 8 the elite · **9 the interrupt** · **0 food** (F still works) · Q dodge · V block. The skill keys
(2 to 8) share a **one-second global cooldown**, swept on every key. A key pressed in the last 0.4 s of it waits and
goes the moment it ends (the queue window), so you don't have to press at exactly the right moment. Blood Up and
Change Element are off it (they change what comes next rather than doing it). The interrupt, food, the dodge and the
guard are off it too. A key you can't pay for is greyed; one whose target is out of reach is reddened; and a
key that does nothing says why in the chat ("Nothing in reach for Ember Bolt: it reaches 22 blocks").

**Resources.** Health; **stamina** (green) for everyone's dodge, guard and sprint and the martial classes'
skills (Warden, Reaver, Pathfinder, Prowler, the weapon skills); **magicka** (blue) for the casters' spells
(Kindler, Wizard, Mender, Gravecaller), back at 9 a second in a fight and 20 out of one; the Gravecaller's blood
skills are paid in health. Each key shows its price in its corner. (Unchanged from stage C; it now matters, because
the global cooldown makes each skill a choice.)

**Casting.** The casters' main spells take time to cast: Ember Bolt, Frost Bolt, Lantern Light and Siphon a second,
Mend a second and a half (`CAST_TIME`). You can walk while it gathers, at 62% of your pace; jumping stops it, and so does a dodge. A
stopped cast costs nothing and goes on no cooldown; only the global cooldown is spent. A blow that lands sets
it back a quarter second, twice at most (pushback). Your cast bar sits over the keys in blue with the spell's
name, and the key being cast is rimmed blue. The cooldown runs from the start of the cast, so a caster's rhythm is
what it was; what's new is that it can be seen, and broken by moving.

**Interrupts (key 9).** Every class carries one, off the global cooldown, on a 12-second cooldown: **Pommel Strike**
(Warden, Reaver, Prowler: 5 blocks, stamina), **Pinning Shot** (Pathfinder: 22 blocks, stamina), **Quell** (the
casters: 20 blocks, magicka). On a foe gathering a move it can break (a gold rim on the ground, a gold cast bar), the
move is lost and the foe is exposed for three seconds (a fifth more damage). Unlike a stun, a control grace can't
shrug it off. A boss only flinches. Key 9 pulses gold while your target has something to break and it's in
reach. Anywhere else it's a light blow. From level 5.

**Threat and roles.** As in stages D and F: a tank's blows count three times in a dungeon; henchmen heal and tank
by threat; shared creatures go for whoever has hurt them most. New: you can see it on the target frame.

**Telegraphs and the dodge** stay as the action layer on top (ESO and GW2): red ground that fills before a blow
lands, gold-rimmed when it can be broken; roll through it (Q) for a sure critical on your next swing; hold V to
block, raised in time for a perfect block.

**Block and bash** (owner, after playing it: "can attack when blocking maybe add a bash like eso to stun or break a
attack coming at you"). Behind a raised guard you don't swing: key 1, a click and auto-attack all hold off until
the guard comes down. Attack with it up and you **bash** (ESO's): the shield, the blade's flat or the forearm
driven into the foe in front (`BASH` in data/combat.ts: 14 stamina, once every 0.9 s, 3.4 blocks and a block more
against a big foe, the arc in front, a third of a swing's power). The guard stays up. It picks a foe winding up
something breakable first, then your target, then the nearest. On a gold-rimmed wind-up or cast it is an interrupt
(`Enemy.interruptNow`, past any control grace): the move is lost, the foe reels and is exposed for three seconds.
A signature blow (the plain red rim) is too heavy ("Too heavy to stop"): that one you roll. Everyone has it, so it
moves no calling against another; the sim doesn't play the guard. Readable: the character now holds the guard up
in third person (`Humanoid.guard`) and punches it out on a bash (`bashLeft`, `BASH_POSE`); in first person the
shield (or a two-hander held across) is driven out from the block pose (FirstPerson's 'guardbash'); "Interrupted!"
over the foe, sparks and a jolt; and a cue over the bar (`#bash-hint`, under the crosshair in first person) with the
key (Click or 1, RT on a pad) that turns gold and pulses when the foe in reach is gathering something breakable.
On a pad it's LT held and RT; on a touch screen, Block held and the attack key.

**Combat text and the log.** Numbers over heads as before. The chat box has a **Combat** tab: every blow you deal
and take by name ("Your Ember Bolt hits the Grey Wolf for 34, a critical hit"; "Grey Wolf hits you for 12
(blocked)"), rolls, perfect blocks, interrupts, casts stopped, and what fell. It is its own page, so it never
fills the chat.

**First person.** A crosshair in the middle of the view. Over a foe it closes red, over your target gold, with the
foe's name under it, your target's health and its cast bar, so a cast can be read and broken without looking away.
A click strikes what's under the crosshair (ESO's light attack); a click with nothing under it swings at your
target, or the air. With a staff, a spell gathers at the staff's head and leaves from there, both hands staying on
the wood (`STAFF_MOVE` in `game/FirstPerson.ts`, `muzzle` for where a bolt or an arrow starts); with no staff, the
off hand comes up and the light builds in it. Each kind of weapon has three blows of its own (`CHAINS`).
**Sound.** Each weapon has its own swing and blow (`systems/Foley.ts`), each school its own gathering, cast and
landing (`systems/Audio.ts` `gathering`, `skillCast`, `skillHit`), and foes are heard from where they stand.
Your cast bar sits under the crosshair. Standing in a filling
telegraph, the edges of the view pulse red, since the ground is out of sight below.

**Co-op and fairness.** Everything works in a group as before (shared creatures, relayed blows, group heals and
wards); the threat line shows a groupmate's name. Nothing here is bought.

### Balance

The sim (`npm run -s balance`) plays the global cooldown and the cast times: no skill inside another's global
cooldown, no swing while a cast gathers, cooldowns from the start of the cast. The first run put the casters 5%
under and passive skills (the hound, Rain of Arrows, two line skills) over, since a skill that works for twenty
seconds loses nothing to a global cooldown. The fix: Ember Bolt 1.5 to 1.8, Frost Bolt 1.4 to 1.65, Spark 0.95 to
1.15, Lantern Light 1.45 to 1.8; Ice Lance 1.6 to 2.15, Shatter 0.9 to 1.15, Frost Nova 0.8 to 0.9, Deep Freeze 2.0
to 2.3, Ice Barrier 0.3 to 0.35, Blink's moment 1 to 1.6 s; Hamstring 1.2 to 1.8, Blood Up's leech 0.008 to 0.009,
Bloodletting's bleed 0.4 to 0.33, Blood Rush 1.4 to 1.35; Rain of Arrows 0.55 to 0.5, the hound 0.36 to 0.25,
Deadeye 7 to 6 s; the Wizard's talents Bitter Cold and Brittle 4% to 3%, Bitter Wind 8% to 14%, Cold Counter 10% to 16%; Pillar of Fire 0.94 to 0.84; Slip Away's blow 2 to 2.15; Will-o'-the-Wisp's mend 0.08 to 0.07,
Wystan's Last Fire's burn 0.5 to 0.46, Nettle Poultice 0.25 to 0.23.

### Where it lives

`data/combat.ts` (GCD, QUEUE_WINDOW, CAST_TIME, PUSHBACK, INTERRUPTS, OFF_GCD); `game/Game.ts` (useAbility,
fireSkill, updateCasting, attackKey, attackFoe, interruptSkill, threatLine, updateCrosshair, the combat log calls);
`entities/Enemy.ts` (interruptNow); `game/Dungeons.ts` (threatOn); `game/SharedMobs.ts` (onOther);
`game/FirstPerson.ts` (the casting pose); `systems/Input.ts` (the right click); `ui/Hud.ts` and `ui/styles.css`
(the bar, the cast bar, the threat line, the Combat tab, the crosshair); `scripts/classbalance.ts`.


**Every calling like itself** (owner: "mage class needs to feel like a mage class, archer like Archer etc"). Until
now a caster's staff was a quarterstaff and every calling but the Pathfinder started with the same worn sword, so
the four magicka callings opened every fight walking up and hitting things. Now:

- **A caster's staff throws spells.** `weaponKit(family, speed, calling)` gives a staff in the hands of one of
  `CASTERS` (Kindler, Wizard, Mender, Gravecaller) the `spellstaff` kit. Key 1 is the calling's light attack
  (`LIGHT_ATTACK` in data/classes.ts: Cinder, Hailstone, Taper, Bone Shard), a small bolt in the calling's element
  colour (`ClassKit.spellShot`) from 22 blocks, one every 0.62 s at 1.3 of a swing (`SPELL_SHOT`), and auto-attack
  throws it from range as the bow shoots. Key 2 is **Heavy Bolt** (cast 1 s, 10 magicka, 2.2 of a swing, 8 s);
  key 3 keeps Staff Sweep as the "get off me". Third person plays 'cast', first person the off hand's quick
  'flick' with its glow. A caster with a sword or mace still swings it.
- **Starting weapons by calling.** Casters start with the Hollin crook, the Pathfinder the hunting bow, the Prowler
  the Hollin dagger; the worn shortsword goes in the bag. A caster with no staff gets a crook once
  (`migrateCasterStaff`): in hand if all they held was the worn sword, else in the bag.
- **The Warden's shield.** A Warden starts with the Hollin heater in the off-hand slot (see "Shields and new
  weapons" below); third and first person both show it and the guard and bash use it.
- **The bow by the same rule.** `ARROW_SHOT` (24 blocks, 0.62 s, 1.0 of a swing). Shadowstep's heavy blow
  (`strikeBonus`) now goes into the next arrow or bolt as well as the next swing.

The sim plays it: each ranged calling's key 1 is its light attack (`LIGHT` in scripts/classbalance.ts), usable at
range as well as close; casters' key 2 is Heavy Bolt instead of the cleave; the Pathfinder now fights as an archer
(it used to be given the sword chain). To keep every row level: Ember Bolt 1.8 to 1.6 of a swing, Lantern Light 1.8
to 2.6; Reaver talents Deep Cuts and Red Tide 8% to 6%, Jagged Edge 6% to 4%, Open Vein 7% to 4%, Drinker 0.2% to
0.1%, Quick Temper 0.7 to 0.5 Fury, Seething 5% to 3%, Bloodlust 2% to 1%, Frenzy 4% to 3%, Wrath 7% to 5%;
Pathfinder Sharp Eye 2% to 1%, Eagle Eye 3% to 2%; Wizard Cold Counter 16% to 22%, Thick Ice 8% to 10%. Callings
come out 0.982 to 1.037 overall, every tree, bar, morph and elite within its limit.

### Shields and new weapons (owner 2026-12-19)

The owner: "add a bunch of types of shields into the game, maybe two handed weapons also lots of cool weapons
like mmo's have".

- **The off-hand slot.** `Equip.offhand` sits beside the weapon on the paper doll. A shield goes there with any
  one-handed weapon, for any calling. A weapon in `BOTH_HANDS` (data/classes.ts: greatsword, great axe, hammer,
  spear, staff, bow, cleaver, halberd, war scythe, crossbow) takes both hands. Equipping one moves the shield to the
  bag, and equipping a shield moves a two-hander to the bag. `Game.shieldHeld` decides whether it is drawn. It is
  not drawn when sheathed, swimming or carrying a lit torch, and a shield on the arm moves the torch to the belt.
  The server carries it in the snapshot (`off`, row index 13), so others see it.
- **Five kinds** (data/shields.ts). Each kind spends 6 points over guard (block cut, 0.03 a point), defence, vigour,
  bash (bash damage and a cheaper bash, 0.2 a point) and roll (0.04 a point):

  | kind    | guard | defence | vigour | bash | roll |
  |---------|-------|---------|--------|------|------|
  | buckler | 1     |         |        | 3    | 2    |
  | round   | 2     | 2       |        | 2    |      |
  | heater  | 3     | 2       | 1      |      |      |
  | kite    | 3     |         | 3      |      |      |
  | tower   | 5     | 3       |        |      | −2   |

  `guardCut` is the shield's block cut plus its guard, plus 0.05 for a Warden, capped at 0.85. A Warden without a
  shield blocks at the old shield rate, and everyone else at the weapon rate. Makers' shields come in their own
  colours and emblems (`MAKERS`), with a few named their own way (the Gullmouth boarding buckler, the Harrowgate
  pavise, the Fen reed shield). They drop in regions and dungeons and are smithed through the same lists as the
  makers' weapons. Tamsin sells the Hollin buckler, round shield and heater, and the Charter Market sells the
  heater, kite and tower. A Warden starts with the Hollin heater, and an older Warden is given one once.
- **Five new weapon families.** These are the halberd, war scythe, flail, rapier and crossbow (`FAMILIES` in
  data/weapons.ts, and each has its own model in `weaponMesh`). Each borrows an existing family's moves under its
  own names, so the balance tables hold:

  | family    | hands | key 2              | key 3            |
  |-----------|-------|--------------------|------------------|
  | halberd   | two   | Rider's Hook       | Spike Thrust     |
  | war scythe| two   | Harvest Cut        | Reaping Circle   |
  | flail     | one   | Ground Pound       | Bell Ringer      |
  | rapier    | one   | Flurry of Thrusts  | Riposte          |
  | crossbow  | two   | Point Blank        | Hobbling Bolt    |

  The moves come from the hook, overhead, longthrust, whirl, groundpound, bellringer, flurry, riposte, pointblank
  and hobble. The crossbow is a bow to the code (`bowInHand`, `Humanoid.bow`), so it auto-shoots, draws and gets a
  quiver. Its 8 points buy hard bolts at a slower pace. First person holds the halberd and war scythe two-handed
  and the rapier point first (`REST`). Twenty-two makers gained the families that suit them.
- **The bandit chiefs' weapons** (data/gear.ts, `server/uniques.mjs`). Saul Rudd's halberd (weaken), Jem Garside's
  flail (howl), Bettany Crane's rapier (chain), Agnes Mardle's scythe (second wind) and Kit Pascoe's crossbow
  (momentum). Each has an 8% chance from its fort chief, and only three to five exist in the realm.
- **Hands the right way round** (owner: "hands look backwards the palms should face in"). The first-person closed hand
  (game/fpArms.ts) was a mirror image in the hand's frame (`FirstPerson.orient`: z along the grip, y to the elbow,
  x = y × z): with its back at +X the thumb landed on the wrong side, and the palm faced out. It is now built with its
  back at −X on the right and +X on the left, so it is a true hand and the palm faces in. The open hand was already
  right. On polearms (`POLEARMS`: spear, halberd, scythe) the off hand takes the shaft 0.34 ahead of the right
  rather than below it, and the crossbow is held low on the right (`CROSSBOW_HOLD`), turned each frame so the tiller
  runs to the crosshair (`aimCrossbow`), and kicks back on a shot.

## A. What exists (audited 2026-10-28)

Traced from character creation through combat, levelling, gear and skills, by reading the code and
running the balance simulator and the game headless. Verified means run; inspected means read only.

| System | Where | State |
| --- | --- | --- |
| **Callings** (classes): Warden (tank: Resolve), Reaver (melee burst: Fury), Kindler (ranged fire: Kindling), Pathfinder (bow: Mark), Wizard (frost control: Chill) | `data/classes.ts`, `game/ClassKit.ts` | Working, verified. Chosen at creation, for life. Each has a mechanic, a heal, a signature and three more utilities (two chosen), an elite. |
| **The bar**: 1 Strike, 2 Cleave, 3 a weapon skill by the weapon's speed (Riposte, Flurry, Sunder); 4 heal; 5 signature; 6-7 chosen utilities; 8 elite; Q dodge; F eat | `data/classes.ts` WEAPON_SKILLS, `game/Game.ts` useAbility | Working. GW-style limited bar already. Weapon skills depend only on speed (three lines), not on the weapon family. |
| **Talents**: three trees per calling, six tiers, capstones | `data/talents.ts` | Working, verified by `npm run balance`. |
| **Skill points, ranks, morphs** (ESO-style: use ranks a skill I-IV, a point morphs it) | `data/skillpoints.ts` | Working. |
| **Mastery** past 100 | `data/mastery.ts` | Working. |
| **Weapons**: 14 families on one point budget (damage, speed, reach, crit, leech) | `data/weapons.ts` | Working. Families change numbers and the speed line, not the skills. |
| **Armour weights**: light (skill haste), medium (crit, cheaper dodge), heavy (vigor, defence) | `data/armour.ts`, Game `armour` | Working. |
| **Stamina** (`energy`, 100): sprint, the dodge (25, less in medium) | Game | Working. Nothing else spends it. "Winded" at empty. |
| **Magicka** | none | **Missing.** Every skill is cooldown only; there is no resource choice. |
| **Blocking** | none | **Missing.** Riposte is a one-off parry skill; there is no held block. |
| **Interrupts** | none | **Missing.** Enemy wind-ups can be dodged, never broken. |
| **Crowd control**: stuns (Shield Bash), knockdown (Sunder), chill-freeze (Wizard), stagger | ClassKit | Working on ordinary foes; bosses resist. No diminishing returns: chain-stunning is possible in a group. |
| **Status effects**: bleeds, burning rings, chill, marks, wards, the meal buffs | ClassKit, Game buffs | Working, but each lives in its own code; no shared stacking rules, no cleanse. |
| **Enemies**: four attack kinds (lunge, slam, charge, throw) with ground telegraphs that fill as they charge; elites; bosses with a signature circle and an enrage | `data/gameplay.ts` ENEMIES, `entities/Enemy.ts` | Working, verified. **No casters, healers, defenders or summoners**: every foe is a melee or a thrower. |
| **Scaling**: everything meets you at your level (ESO One Tamriel) | `data/scaling.ts` | Working. |
| **Groups**: shared creatures, relayed blows, kill credit for everyone who hit (GW2) | `game/SharedMobs.ts`, server `mHit` | Working, verified with a local server. **Client-authoritative**: the server relays damage shares, it does not compute them. |
| **Support play** | none | **Missing.** No calling heals or wards anyone but itself. |
| **Balance** | `scripts/classbalance.ts` (`npm run balance`) | Working: callings, trees, bars and morphs within 7-10% in the simulator. |

Conflicts and gaps, in order of how much they hold the game back:

1. **No resource decisions.** Cooldowns alone pace every skill; stamina only pays for running and
   rolling. ESO's stamina/magicka split is the brief's spine and the game has half of it.
2. **No active defence beyond the dodge.** No block, no interrupt: tanks and careful players have
   nothing to do when a big hit comes but roll.
3. **No group roles but tank and damage.** Nobody heals or protects anyone else, so group content
   can't ask for a healer and a support build doesn't exist.
4. **Enemies all fight the same way.** Without casters or healers there's nothing to interrupt and
   no target priority.
5. **Effects don't share rules.** Each burn, bleed and chill stacks in its own way; nothing cleanses.
6. **Weapons change numbers, not play.** A spear and a sabre on the same speed line share skills.
7. **Combat is client-authoritative.** Fine for co-operative play; a gap the day there's PvP (the
   Debatable Land). Called out, not hidden.

Kept as they are: the callings and their mechanics, the GW-style bar and its size, talents, ranks and
morphs, weapon families, armour weights, scaling, telegraphs, shared creatures and the balance sim.

## B. The unified design

### The loop
Pick a fight (tab-target or the nearest in reach), open with a skill, keep the auto-swing going, spend
stamina or magicka on skills between cooldowns, watch the ground for telegraphs: dodge the circles,
**block** the heavy blows, **interrupt** the casts. Heal, or be healed. Bosses ask for all of it.

### Resources
- **Health.** As now.
- **Stamina** (100, more with heavy and medium armour): the dodge (25), sprinting, **blocking** (each
  blocked blow costs stamina; empty, the guard breaks), and **physical skills** (Warden, Reaver,
  Pathfinder, the weapon skills), most 8 to 20.
- **Magicka** (new: 100, more with light armour; regenerates faster out of a fight and with light
  armour): **spells** (Kindler, Wizard, heals and wards, the support calling), most 10 to 30.
- Every skill costs one or the other, never both, plus its cooldown. Cooldowns shorten a little to
  make room. Elites have long cooldowns and a big cost. Running dry slows you; it never locks you out
  of the auto-swing or the dodge's cheaper form (a stumble-step at no cost, half the distance).

### Active defence
- **Dodge** (Q): as now.
- **Block** (hold V; a button on touch): 50% less damage from the front (65% with a shield in the
  off-hand), stamina per blocked blow, walking pace, no swinging. A block within a quarter second of a
  blow landing is a **perfect block**: no damage, the attacker is **staggered** for a second and takes
  more from the next hit. Heavy blows (charges, slams) break a guard that's out of stamina.
- **Interrupts**: some enemy wind-ups are **casts** (marked by a gold ring that pulses, and a cast bar
  over the caster). Any skill with the **interrupt** tag (Shield Bash, Shield Throw, Sunder, Frost Nova,
  a new **bash**: tap attack while blocking, stamina) breaks the cast: the caster is staggered for two
  seconds and the spell is lost.
- **Crowd control** keeps its kinds (stun, knockdown, root, slow, chill-freeze). New: a short
  **immunity** after any hard control on a foe (four seconds), so nothing can be locked down forever;
  bosses take control as **stagger** (a sliver of their action bar) rather than ignoring it, and say so.

### Effects
One effects table (`data/effects.ts`): each effect a kind (harm or help), how it stacks (intensity up
to a cap, or duration), what it does a tick, and whether it can be cleansed. Burning, Bleeding,
Poison, Chill, Weakness (less damage dealt), Vulnerability (more taken), Regeneration, Protection,
Ward (barrier), Haste. Cleanses remove harms, newest first.

### Roles
- **Tank**: Warden (and Reaver's defensive tree): block, Resolve, taunt (Shield Throw draws the foe),
  interrupts, wards on others.
- **Healer and support**: a **new calling, the Mender** (magicka): direct heals, heals over time,
  wards on allies, cleanses, a resurrect; mechanic **Grace** (healing others builds it; spent, it doubles
  the next heal or ward and spreads it). A support tree for the Warden as well.
- **Damage**: Reaver (melee burst), Kindler (fire at range, damage over time), Pathfinder (bow, marks),
  Wizard (frost control), and a **new calling, the Gravecaller** (necromancer: life force, curses, the
  raised dead; mechanic **Lifeblood**, some skills paid in health instead of magicka).
- Hybrids by talents and the masters' cross-taught utilities, at the cost of specialisation. Open-world
  play stays solo-friendly: every calling can heal itself and finish an ordinary fight alone.

### Bar and builds
Keep the eight-slot bar (it fits a phone, and GW1's lesson is a small bar): 1-3 weapon, 4 heal, 5
signature, 6-7 chosen utilities, 8 elite; Q dodge, V block, F eat. Weapon skill 3 moves from the speed
line to the **weapon family** (a spear sweeps, a dagger backstabs, a hammer quakes, a staff channels):
the weapon in your hand changes how you fight. **Saved builds**: three bars per character, swapped out
of combat for nothing.

### Damage pipeline (one function, `data/combat.ts`)
`dealt = base (weapon power or spell power) × skill coefficient × rank × talent tunes × crit
× (1 + vulnerability − weakness) × level difference × (1 − armour mitigation) × block × ward`
Physical skills scale with weapon power, spells with spell power (from the weapon's budget spent on
**magic** in staves and foci, and light armour). No uncontrolled multipliers: every term is capped and
the balance sim reads the same function the game uses.

### Enemies
New kinds alongside lunge, slam, charge and throw: **cast** (a caster's bolt or a storm, interruptible),
**mend** (a healer that heals its friends: kill or interrupt it first), **guard** (a defender that blocks
from the front: flank it or break its guard), **summon** (calls lesser foes). Bosses get a phase list
(at health thresholds) that uses all of them, and a stagger bar for control.

### Multiplayer and validation
Today the browser is the authority and the realm relays shares (true for the whole game, not only
combat). Staged: (1) the realm checks what it can cheaply: skill cooldowns and costs per message, damage
shares within what a level-L character can deal in the time since the last, kills only of creatures
that exist; (2) authoritative combat when PvP arrives. Until then, nothing is called anti-cheat that
isn't.

### Interface
Health, stamina and magicka bars together; skill costs on the icons (a blue or green pip) and greyed
when you can't pay; the calling mechanic's gauge as now; effect icons with stacks and time; the
target's frame with its effects and a cast bar; a pulsing gold ring for interruptible casts; tooltips
that give the real numbers.

## C. Stages and their state

| Stage | What | State |
| --- | --- | --- |
| A | Audit | **Done** (above) |
| B | Design | **Done** (above) |
| C | Core: magicka, skill costs, block and perfect block, interrupts and the cast kind, control immunity, the damage pipeline in one place | **Part done** (below) |
| D | Callings and weapons: weapon-family skills, the Mender, the Gravecaller, the Warden's support tree | **Part done**: the Mender and the Gravecaller (below) |
| E | Builds: saved bars, effects table and cleanses | **Done**: saved builds (bar, elite, talents), the harms table and cleanses (below) |
| F | Enemies: casters, menders, guards, summoners in every region; boss phases and stagger bars | **Done** (below) |
| G | Interface: resource bars, costs, effect icons, cast bars | With each stage |
| H | Testing and balance: the sim learns costs, blocks and interrupts; headless runs of each calling | With each stage; the sim pays costs (below) |
| I | The MMO overhaul: click targeting, auto-attack on 1, a global cooldown, cast times, an interrupt on 9 for everyone, threat on the target frame, a combat log, the first-person crosshair | **Done** (section I, above) |

### Stage C, first part (2026-10-28)

Built (`src/data/combat.ts`, `src/game/Game.ts`, `src/entities/Enemy.ts`, the HUD):
- **Magicka**: a second pool (100, more in light armour), back at 9 a second in a fight and 20 out of
  one. Kindler and Wizard skills are paid in it; Warden, Reaver and Pathfinder skills and the weapon
  skills in stamina. A skill you can't pay for is greyed on the bar and says so if pressed.
- **The guard**: hold V (a Block button on touch). From the front it takes half a blow (65% for the
  Warden's shield) for 9 stamina a blow; empty, it breaks. Raised within a quarter second of a blow
  landing it's a **perfect block**: nothing through, and the attacker reels for 1.2 seconds.
- **Interrupts**: any stun or knockdown landed on a wind-up breaks it ("Interrupted!") and leaves the
  foe **exposed** for three seconds (a fifth more damage). Wind-ups that can be broken have a gold rim;
  a boss's signature keeps its red one and can't be.
- **Control grace**: once a stun wears off, a foe shrugs off more for four seconds ("Resisted"); a
  boss only staggers, half a second, and shrugs control off for eight.

Verified headless (`.walker/scen-combatC.js`): a bash refused at 4 stamina and paid at 100; a Wizard
spell refused at 3 magicka and paid at 100, magicka full again three seconds after; a held guard took
14 of a 39 blow for 9 stamina; a perfect block took 0 and staggered the wolf 1.2 s; a stun on a
wind-up interrupted it and exposed the wolf for 3 s; a second stun inside the grace was resisted.

Not yet: the balance sim doesn't spend the pools (it still plays on cooldowns alone), the **cast** and
other new enemy kinds (stage F), the damage pipeline gathered into one function, cost pips on the icons.

### Stage D, the Mender (2026-10-29)

Built: the sixth calling, **the Mender** (magicka; dungeon role healer). Mend, Lantern Light, Sanctuary;
utilities Lamp Ward, Rebuke, Restoration; the **Grace** gauge (two for a Mend, one for a Restoration;
full at five, the next Mend heals double and reaches everyone within twelve blocks). Three talent trees
(the Lamp, the Shelter, the Rebuke), two morphs for each skill, six icons, and a master, Bridget Abney, in
the Minster's east transept.
- **Friends** (`Friend` in `game/ClassKit.ts`, `friendsNear` in `game/Game.ts`): you, a dungeon run's
  henchmen still standing, and online groupmates within forty blocks. Henchmen take wards
  (`Ally.ward`, soaked in `hurt`).
- **Group aid** (`gAid`): a heal or ward for a groupmate goes by the realm, which checks the group,
  the land and 60 blocks, at most eight a second, and caps the numbers; the one receiving it caps the
  heal at 60% of their health and the ward at half, twelve seconds at most.
- **Solo balance**: alone, every heal is your own, and a healer that out-heals everything scores too
  well on survival. So the Mender heals itself for a third of what it gives others, and Grace
  comes only from Mend and Restoration (from Lantern Light too it was always full). The sim plays the
  Mender at range and in close, like the other spellcasters.

Verified headless (`.walker/scen-mender.js`, `.walker/scen-rebuke.js`, a real henchman from the
dungeons' list): Mend healed the henchman 30.1% and the Mender 10.7% for 18 magicka; at full Grace 59.9%
and 20.9%, Grace back to 0; Restoration ticked the henchman 215 to 251 over six seconds; Lamp Ward gave the
Mender a 24 shield and the henchman a 35 ward, which soaked a blow of half that whole; on Sanctuary a 40 blow
took 36 and a foe standing on it burned 120 to 42 in three seconds; Rebuke on a wind-up interrupted it,
exposed the foe 3 s and dazed it 1.3 s; a groupmate's aid healed the rest of the way and warded 122
("Warded by ..."). Balance: every calling, tree, bar and morph within its limit.

Not yet: two clients in one group trading heals over the realm (only the receiving end is tested),
henchmen healers knowing to leave the healing to a Mender, the Gravecaller.

### Stage D, the Gravecaller (2026-10-29)

Built: the seventh calling, **the Gravecaller** (magicka, and health for its blood skills; dungeon role
damage). Siphon, Wither, Raise the Fallen; utilities Bone Ward, Grave Grip, Grave Rot; the **Lifeblood**
gauge, a store of life up to 30% of your health. Wither (up to three deep) eats at a foe and stores
life as it ticks, a foe dying withered gives up more, and Siphon stores whatever it heals past full.
Three talent trees (the Blood, the Rot, the Fallen), two morphs for each skill, six icons, and a master,
Elias Jewell, by the market cross in Scarrow Tor.
- **Blood prices** (`Pool` 'health' in `data/combat.ts`, n in percent of health): Bone Ward 8, Grave
  Rot 6, Raise the Fallen 12. Lifeblood pays first, then health; a price that would take your last
  health is refused ("Not enough health for that.").
- **The raised** are henchman bodies (`entities/Ally`) the kit drives: each walks to the nearest foe
  within eighteen blocks of you, strikes on its own timer, keeps up with you (back out of the ground
  beside you if left thirty blocks behind), and lies down when its twenty seconds are up. Foes don't
  aim at them yet.
- **Bone Ward** withers whatever strikes it; **Grave Grip** is a stun, so it breaks a wind-up.
- **Balance**: the first draft was 19% over the average (too much single-target damage and sustain),
  so Siphon, Bone Ward, Wither's tick and the raised were trimmed. The sim casts Grave Rot only on a pack,
  as a player would; Grave Grip holds two seconds; the Rot tree's Feed heals for each foe Rot strikes.

Verified headless (`.walker/scen-grave.js` against a built bundle): three Withers built it three deep
and three seconds of it took 113 off the wolf and Lifeblood 3.0% to 8.4%; Siphon at full health stored
10% (8.4% to 18.4%), at half healed 122 to 146 of 244; Bone Ward took its 8% out of Lifeblood (20.2% to
12.2%, health untouched) for a 49 shield, which soaked a 30 blow whole and withered the striker; with
Lifeblood spent the price came out of health; at 5 health it was refused; Raise the Fallen raised two
for 12% of Lifeblood, which walked onto the wolf and took 287 off it in five seconds, and lay down when
their time was up; Grave Grip on a wind-up interrupted it, exposed the wolf 3 s, held it 2 s; Grave Rot
withered all three foes near the target two deep for 3% of Lifeblood and 7 health. Balance: every
calling, tree, bar and morph within its limit.

Not yet: foes taking aim at the raised dead, and a bonier look for them (they read as pale folk in old
clothes); two clients in one group.

### Stage H, the sim pays its way (2026-10-29)

`npm run balance` now keeps stamina and magicka the way the game does (100 each; back at 12 and 9 a second
in a fight), prices every skill as `Game.skillCost` does (`SKILL_COST`, else the calling's pool at the
slot price), charges the weapon skill (the sim's cleave) 12 stamina, and won't cast what it can't pay for.
It prints how many seconds a minute each calling had a skill ready and no means to pay.

The first run found the casters starved: Firebolt, Frostbolt, Lantern Light and Wither come round every
1.6 seconds and cost the utility price of 14, which is 8.8 magicka a second against 9 coming back, so
nothing else could be cast (the Mender held back 15 seconds a minute and fell 10% under the average). At
range those four stand in for the free swing, so they now cost 6. With that, no calling runs dry in the
sim and every calling, tree, bar and morph is within its limit; cooldowns stay the pace, as designed.

Not yet in the sim: the dodge's and the guard's stamina (it neither dodges nor blocks), so the stamina
callings' pool is freer there than in play; interrupts.

### Stage F, the enemies (2026-10-29)

Built (`src/data/foeKinds.ts`, `src/entities/Enemy.ts` FOE_RULES, `src/game/Game.ts` foeDid/callUp, the HUD):
- **Casters** (`attack: 'cast'`): a bolt gathered in the hand over a gold ring at the caster's feet, then
  flown at you wherever you are. Roll as it comes, block it, or stun the caster to break it.
- **Menders** (`role: 'mend'`): every seven seconds the most hurt friend within fourteen blocks under
  three quarters gets a quarter of its health back, after 1.4 s gathering in a green ring (a stun breaks it).
- **Guards** (`role: 'guard'`): a shield on the arm takes three quarters of any blow from within about
  sixty degrees of its front ("Guarded"); it turns slowly, so you can get round it, and it's open while it
  swings, stunned or exposed.
- **Summoners** (`role: 'summon'`): call two or three of the region's beasts as they come in and again
  below half health (1.6 s, a stun breaks it). The called stay forty-five seconds, give no loot, and go
  when their caller falls.
- **One of each region's twenty spawn tables** gets a new kind, five of each: Wolf-wife, Turnpike bully,
  Herb-wife, Lamp wrecker, Hired claim guard, Shard-seeker, Eyrie bonesetter, Adder-wife, Stannary
  bailiff, Grey sister, Mite-keeper, Drowned keener, Wreck bosun, Glade hermit, Resin-burner, Quarry
  foreman, Rift houndsman, Reaver glassblower, Grave-warden, Wight-priest. Short tables are filled out
  first, so the new kind is about one spawn in six. Each **bandit fort** has a sawbones (a mender) among
  the gang, and the chief's lieutenants carry shields.
- **Boss stagger bars**: control fills it (about three stuns); full, the boss reels three seconds,
  exposed for four, losing whatever it was gathering, and can't be staggered again for twelve. This
  replaces the old flat half-second flinch and eight seconds' grace.
- **Boss phases** (`phases` on the def): nine bosses have their own (the Rust Queen, the Bramblemaw,
  Blind Jenny, Old Clinker, Abbot Wystan, the Lantern Man, the Glassmother, Grey Meg, the old king): calls
  of their kin, a self-mend, storms. Every other boss gathers a **storm** below 60%: a three-second red
  ring nine blocks or more across, then a blow of 1.8; only filling its stagger bar breaks it.
- **The HUD**: the target frame and the boss bar show a cast bar (gold, "stun to break", when a stun
  would), and the boss bar its stagger bar (grey while it can't be staggered).

Verified headless (`.walker/scen-foesF.js`, built bundle): a cast's bolt took 19 of 100; rolled through, 0;
a stun mid-cast interrupted it and exposed the caster 2.9 s; a mender healed a wolf at 14 of 45 to 25; a
100 blow on a guard landed 25 from in front and 100 from behind, and half a second after turning its back
it was still 128 degrees off you; a summoner called two wolves, gone when it fell; a boss's stagger bar
went 0.36, 0.70, full, staggered and locked; at 55% it gathered a Storm (not breakable by a stun) and it
took 29 of 85.

Not yet: called foes and boss adds aren't shared between players (each sees their own); the balance sim
doesn't fight the new kinds.

### The raised dead, finished (2026-10-29)

- **Foes turn on them**: a foe a raised one strikes goes for it for five seconds after each blow (a boss
  only a third of the time), through `ClassKit.drawnTo` and Game's `raisedCtx`; their blows land on the
  raised (`ClassKit.hurtRaised`), which crumble when beaten down.
- **Bone**: `Appearance.bones` gives a skull (dark sockets with a light in them, the nose's hole, teeth)
  and an open chest (ribs and a spine over the dark), and the raised wear it in grave rags.

Verified headless (`.walker/scen-raise.js`): two raised; a wolf turned on one of them 0.3 s after it was
struck, and in four seconds took that one 349 to 345 while you took nothing.

### The brief's skills, first part: the weapon in your hand (2026-10-29)

The owner asked where the brief's skills were. The answer was that the calling skills existed but the
weapon skills didn't: key 3 was chosen by the weapon's speed alone (three skills for fourteen
families). Key 3 now follows the **kind of weapon in hand** (`WEAPON_SKILLS` and `weaponKit` in
`data/classes.ts`), each with its own icon, two morphs and a stamina price:

| In hand | Key 3 | What it does |
| --- | --- | --- |
| sword, longsword, falchion | Riposte | the next blow in a second is turned aside and answered |
| sabre, dagger | Flurry | four quick cuts |
| greatsword, cleaver | Sunder | a heavy blow where you aim, knocking them down |
| axe | **Hack** | a hard chop and a six-second bleed |
| great axe | **Whirl** | struck all round you, twice |
| mace, war hammer | **Bell Ringer** | a blow to the head: stunned 1.4 s, a wind-up lost |
| spear | **Long Thrust** | everything in a line six blocks long |
| bow | **Hobbling Shot** | a solid arrow, and the target slowed four seconds |
| staff | **Staff Sweep** | everything near struck, knocked back and off its feet |

Still to come from the brief, in order: key 2 by weapon kind too (Cleave stays for now); a bigger
pool of utilities and elites per calling to choose among; saved builds; the effects table and
cleanses; the Rogue, attunements for the elemental callings, and the Pathfinder's beasts.

Verified headless (`.walker/scen-group2.js`, built bundle): each weapon in hand chose its own key 3 and it
landed on a post (Flurry 157, Sunder 294, Hack 142, Whirl 212, Bell Ringer 156, Long Thrust 146, Hobbling
Shot 107 and slowed, Staff Sweep 66; Riposte only answers a blow). **Two players in one group** over a
local realm (a second player run by `.walker/bot.mjs`): a Mender's Mend reached the other for +300 (30% of
their 1000) and Lamp Ward laid a 100 ward on them for eight seconds, both passed by the realm as `gAid`;
their group frame went 300 to 600 of 1000.

### The brief's skills, second part: more to choose from (2026-10-29)

Each calling's utilities grow from three to five (you still carry two beside the signature), so a bar
is a choice and not a default. `npm run balance` now plays every pair from a calling's pool and holds
each within 10% of the average.
- **Warden**: **Challenge** (every foe within six blocks cowed, its blows 15% softer for six seconds,
  and two Resolve) and **Cover** (a ward of an eighth of their health on everyone of yours within eight
  blocks, a little less on you).
- **Reaver**: **Finishing Cut** (a solid blow, two and a half times that on a foe under a third of its
  health; a kill with it mends you) and **Blood Up** (a sixteenth of your health, paid in blood, for
  60 Fury, and for eight seconds your blows give a little health back).
- Tuning to keep every pair within its limit: Restoration's heal 10% to 9%; the Embers tree's Searing
  4% to 2%.
- **Kindler**: **Smoulder** (a long, slow burn on one foe) and **Flashfire** (everything within four
  blocks burned and stunned a second).
- **Pathfinder**: **Heart Shot** (one heavy arrow, a third heavier on a marked foe) and **Smoke Arrow**
  (where you aim: singed, weak, slowed and marked for six seconds).
- **Wizard**: **Shatter** (every chilled foe within ten blocks takes a blow a Chill, and the Chill is
  spent) and **Frostbite** (a Chill and a cold burn).
- **Mender**: **Mercy** (a quarter of their health at once to the most hurt of yours) and **Judgement**
  (a heavy bolt of light that dazes).
- **Gravecaller**: **Bone Spear** (through everything in a line fourteen blocks long) and **Dread**
  (everything within six blocks struck, held two seconds and withered two deep).
- **A fix found on the way**: every calling's damage over time healed whoever laid it (the Reaver's
  bleed rule, applied to all dots), so a Kindler or Wizard with a burn out could stand in a fight
  forever. Only the Reaver's bleeds heal now, in the game and in the sim.
- Every calling, tree, pair of utilities and morph within its limit (`npm run balance`).

### The brief's skills, third part: a second elite (2026-10-29)

Each calling has a second elite to choose for key 8 instead of its own (`CallingDef.elites`, chosen on the
skills page, bought with a skill point like any skill, kept in saved builds with the bar and talents):
- **Warden, Unbroken**: two fifths of your health back over eight seconds, and nothing stuns or moves you.
- **Reaver, Massacre**: three wide strikes, a heartbeat apart, on everything within five blocks.
- **Kindler, Pillar of Fire**: a column of fire where you aim, burning everything within three blocks for
  ten seconds.
- **Pathfinder, Deadeye**: for seven seconds every blow and arrow you land is a critical hit.
- **Wizard, Deep Freeze**: everything within eight blocks frozen solid for four seconds and cracked.
- **Mender, Vigil**: for ten seconds you can't fall below a fifth of your health, and you and everyone of
  yours within fifteen blocks mend each second.
- **Gravecaller, Plague**: everything within ten blocks struck and withered three deep.

`npm run balance` now also holds each of these within 7% of its calling played with its own elite, and
checks their morphs like every other skill's.

### The brief's skills, fourth part: key 2 by the weapon too (2026-10-29)

Key 2 was Cleave for every weapon. Now swords and two-handed blades keep Cleave, and every other kind has
a skill of its own there (`SECOND_SKILLS` in `data/classes.ts`), with an icon, two morphs and a stamina
price, so a weapon decides two of your keys:

| In hand | Key 2 | Key 3 |
| --- | --- | --- |
| sword, longsword, falchion | Cleave | Riposte |
| sabre, dagger | **Backstab** (more than twice as hard on a foe not facing you, or stunned) | Flurry |
| greatsword, cleaver | Cleave | Sunder |
| axe | **Hook** (dragged to you from six blocks, stumbling) | Hack |
| great axe | **Overhead Chop** (its heaviest blow) | Whirl |
| mace, war hammer | **Ground Pound** (everything near struck and slowed) | Bell Ringer |
| spear | **Spear Sweep** (everything within four blocks struck and pushed back) | Long Thrust |
| bow | **Point Blank** (an arrow at five blocks or less, knocking it back) | Hobbling Shot |
| staff | **Staff Flurry** (three quick blows) | Staff Sweep |

### Stage E: harms and cleanses (2026-10-29)

Before this, nothing a foe did lasted past the blow. Now a foe's blows can leave a **harm** on you, from
one table (`data/effects.ts`), each stacking and wearing off the same way wherever it comes from:

| Harm | From | What it does |
| --- | --- | --- |
| Bleeding (up to 5) | claws, teeth and edges: wolves, hounds, boars, crabs, armed bandits | 0.6% of your health a second, each stack |
| Burning (up to 3) | fire: cinder and vent things, lampmen, the glassblower, Old Clinker | 1% a second, each stack |
| Poisoned (up to 5) | spiders, adders, spitters, spore and fen jellies | 0.4% a second each stack, and you're healed a third less |
| Chilled | ice, rime, shards, the drowned | a third slower |
| Weakened | the barrow dead, the Greyed | your blows 15% lighter |
| Vulnerable | the very heavy: bears, trolls, cairns, bullies | blows on you 15% heavier |

`inflictionOf` reads a foe's kind, name and weapon; three blows in ten (or four) leave the harm, and a
harm already on you deepens and starts its time again. They show under your health bar, red, with the
seconds left. **Cleansing**: your calling's heal (key 4) takes off the newest harm on you; each second
the Mender's Restoration ticks on you it takes off another; all of them go when you come back from the
dead. Saved builds (three per calling, changed at a temple) now keep the chosen elite with the bar
and talents.

Verified headless (`.walker/scen-harms.js`): two bleeds stacked and ticked, shown under the bar as
"Bleeding ×2 3s"; with a bleed and then a poison on, the Warden's heal took off the poison (the newest)
and left the bleed; chilled, a second's walk went 5.46 blocks to 3.63; a wolf's fourth bite left a bleed.
A harm ticking keeps you in the fight, so resting doesn't wash it out.

### The brief's Rogue: the Prowler (2026-10-29)

The eighth calling, **the Prowler** (stamina; dungeon role damage): mobility, the blow from behind,
hiding, and dirty fighting, from the Fleet coast's smugglers and the Ansbury yards.
- **Openings** (its gauge, up to five): every blow you land is one; a blow from behind, on a stunned foe
  or from hiding makes two. **Twist the Knife** (the signature) spends them all on one cut. Light on its
  feet, a third of the blows at a Prowler miss it ("Dodged!").
- **Hiding**: **Slip Away** (the heal: a fifth of your health, three seconds out of sight) and **Vanish**
  put you where foes can't find you: their blows go where you were, and your first blow from hiding
  lands twice as hard. "Hidden" shows under the health bar.
- Utilities: **Vanish**, **Pocket Sand** (everything near stunned a moment and blinded, striking 15%
  softer), **Caltrops** (iron where you aim: cut and slowed for six seconds), **Poisoned Blade** (the next
  five blows each poison), **Tumble** (a roll forward, untouchable). Elites: **A Thousand Cuts** (eight
  cuts in under two seconds, each an Opening) or **Waylay** (behind your target from fourteen blocks,
  and a blow from hiding three times as hard).
- Three talent trees (The Shadow, The Knife, Dirty Fighting), two morphs for every skill, icons, and a
  master, **Sal Trevenna**, by the quay at Gullmouth.
- A bug found on the way: the Prowler's trees first took the Pathfinder's `p_` talent ids, and one tree
  id (`p_shadow`) was the same as the Pathfinder's Shadows; the Prowler's are `k_` now.

Verified headless (`.walker/scen-prowler.js`, `.walker/scen-trevenna.js`): Openings built to five and
Twist the Knife spent them for 361 (120 on one); hidden by Slip Away, five blows at you took nothing and
"Hidden" showed under the bar; 104 of 300 blows were dodged (35%); every utility and both elites went
off (A Thousand Cuts 448, Waylay 586); Sal Trevenna stands in the Gullmouth square. Balance: every
calling, tree, pair, morph and elite within its limit, the Prowler included.

### Interface: what a key costs (2026-10-29)

Every skill key carries its price on the corner (`Hud.setAbilities`): green for stamina, blue for magicka,
red for a blood price (in percent of your health); Strike and Cleave carry none, being free. Checked
headless on a Gravecaller with a dagger: Backstab 10 and Flurry 12 green, Siphon 18 and Wither 6 blue,
Bone Ward 8%, Grave Rot 6% and Raise the Fallen 12% red.

### The Pathfinder's beast (2026-10-29)

**Hunting Hound**, a sixth Pathfinder utility: a hound at your side for twenty seconds that runs down
whatever you fight, bites every second or so (a bleed one time in four), and draws what it bites onto
itself, the way the raised dead do (`ClassKit.Body`, shared by both now). It has two fifths of your health
and goes home when its time is up or it's beaten. Morphs: Good Dog (ten seconds longer, a third tougher)
and Bloodhound (a fifth harder, bleeding twice as often). Balanced in every pair it makes; Dread and
Pillar of Fire nudged to keep their pairs and elites within their limits.

Verified headless (`.walker/scen-hound.js`): called, the hound took 214 off a wolf in eight seconds; the
wolf turned on it and took it 98 to 59; it went home after twenty.

### The brief's elementalist: the Wizard's attunement (2026-10-29)

The brief's Elementalist is two callings here (the Kindler's fire, the Wizard's frost). The Wizard now
also has the attunement the brief suggests: **Change Element**, a utility that turns frost to storm and
back. Under the storm, Frost Bolt is **Spark** (key 5 changes with it): lightning at the target that
leaps to the next foe within six blocks, at seven tenths, and chills nothing. Frost holds and shatters
one foe; the storm spreads over a pack. The balance sim changes element as a player would (storm for a
pack, frost for one), and the pairs, morphs (Quick Change, Chain Lightning) and trees stay in their
limits; the Prowler's Kick While Down nudged 5% to 7%.

Shown live in the browser pane: two Frost Bolts took 176 off one wolf and built Chill to 2/3; after
Change Element key 5 read "Spark", and two Sparks took 112 and 128 off two wolves.

With this, the brief's skill list is in: weapon skills by weapon (keys 2 and 3), five utilities and two
elites to choose from in every calling, saved builds, the effects table and cleanses, the Rogue (the
Prowler), the Pathfinder's beast, and an elemental attunement.

### The realm's skill lines (2026-10-30)

Owner: "need lots of skills to unlock and choose". Beside each calling's own (heal, signature, three or
four utilities, elites) and the weapon skills, six **skill lines** anyone can learn whatever their
calling, the way ESO's guild and world lines sit beside its class lines (`src/data/skillLines.ts`):

| Line | Who teaches it | Opens | Skills |
| --- | --- | --- | --- |
| The Wayfarers' Road | carters, drovers, Post riders | level 3 | Second Wind, Long Stride, Road Song, Roadside Remedy, Waymark Step |
| The Muster | Holroyd's old toll riders | level 8, or the Crown Road | Rider's Charge, Cut the Hock, Muster Horn, Close Ranks, Trample |
| Hedge-craft | the dales' wise women | level 12, or Hagworm Wood | Nettle Poultice, Hex of Thorns, Rowan Charm, Bitter Cup, Fairy Ring |
| The Wheel | the Kilnfolk makers | level 25, or Kell | Brass Bomb, Steam Vent, Spring Heel, Governor's Ward, Let the Escapement Go |
| The Gatekeepers' Rolls | Northgate's Archive | level 40, or the Greywaste or the Held | Salt Line, Roll Call, Shut the Gate, Gate Lantern, The Last Watch |
| The Brethren's Ways | the captains of the Keys | level 45, or the Keys | Boarding Hook, Cutlass Work, Smoke Pot, A Tot of Grog, Broadside |

Thirty skills, each opening at its own level inside its line, bought with a skill point like a
calling's, ranked by use, paid in stamina or magicka, and put in key 6 or 7 (either or both) beside the
signature. Each is built from a handful of effects (a blow, a burst round you, a patch of ground, ground
that hurts or snares, a leap, a dash, a blink, a heal now or over time, a ward on you or everyone with
you, a few seconds' change to what you deal or take, blows missing you, out of sight), which
`ClassKit.lineCast` plays in order; the first effect that needs a target or a place decides whether it
goes off, so nothing is spent on a miss. Verified headless (`.walker/scen-lines.js`): at level 34 four
lines open and two shut (refused); each skill unlocked for a point, went on key 6, cost its pool, and did
what it says (Cut the Hock 91 and a slow, Trample 147, Brass Bomb 165, Rider's Charge 130, the heals and
buffs). **Morphs** (same day, `src/data/lineMorphs.ts`): every line skill turns one of two ways at rank IV for a point, each morph its own effects rather than a bigger number (Cut the Hock: Deep Cut bleeds half again as much, Lame slows eight seconds and staggers; Brass Bomb: Cluster Bomb or Concussion Bomb; Broadside: Chain Shot or Double-shotted), sixty in all. Verified headless: Lame slowed 7.6 s and staggered, Pressure Valve slowed what stood round you. **In the balance sim** (`npm run balance`): every line skill played by every calling in key 6 beside its first utility, against that calling's best bar of its own; none may beat it by more than 12% (nobody should be better off dropping their calling's skills). All fifty pass; Wystan's Last Fire was trimmed from 13% to 11.5%. Mobility skills (Long Stride, Waymark Step, Leaping Pole) score low in the sim, which doesn't value moving.

**A second batch** (same day): four more lines, so ten in all, fifty skills and a hundred morphs: **The Levels' Ways** (the Wrath Levels' reed-cutters and eel-men; level 18 or the Levels: Eel Spear, Sucking Mud, Leaping Pole, Will-o'-the-Wisp, Open the Sluice), **The Reekers' Fires** (Inkholm's fire-keepers; level 50 or Inkholm: Reek Smoke, Firebrand, Ring of Stones, Burn It Out, Wystan's Last Fire), **The Storm-hunters** (Tenwells' tower; level 55 or the Glass Flats: Copper Rod, Glare, Salt Wind, Black Glass, Call the Storm), **The Skyfarmers' Craft** (Liftwick; level 60 or the Sunder: Light as a Slab, Lift, Rope and Pin, Hanging Stone, Drop the Slab). A ground effect after a strike now lands on the foe struck. Verified headless at level 100: every line open, each of eleven new skills unlocked, slotted and fired.

**Passives** (2027-01-01, `src/data/linePassives.ts`): two a line, twenty in all, a skill point each, unlearned at a temple with the rest (`skun:` flags). A line opens them as you use it: the ranks of its learned skills added up, 2 for the first and 5 for the second. The first is for the road and always works; the second is for a fight and works only while one of the line's skills is in key 6 or 7, so it's two of the ten at most. `Game.linePassive(id)` is what each is worth at the moment (nought if it's asleep), read where the sum is done.

| Line | For the road | For a fight, carried |
| --- | --- | --- |
| The Wayfarers' Road | Road Legs: running costs a sixth less | Keep On: stamina back a tenth faster |
| The Muster | An Old Hand's Seat: mounts a twentieth faster | Ride Them Down: the slowed and stunned take a twentieth more |
| Hedge-craft | Long Steeped: food and drink last a sixth longer | Good Sap: heals on you a twelfth more |
| The Wheel | Gearing: crafting a tenth faster | Well Oiled: the line's skills a tenth sooner |
| The Gatekeepers' Rolls | Say Nothing: foes notice you from a sixth nearer | Salt on the Step: harms wear off a fifth sooner |
| The Brethren's Ways | The Ship's Share: a twentieth more marks off kills | Below the Belt: 2% more critical strikes |
| The Levels' Ways | Born Wet: swim an eighth faster | The Mud Holds: slows last half as long again |
| The Reekers' Fires | Banked Fire: mending starts two seconds sooner | Slow Burn: bleeds, burns and bad ground a fourteenth more |
| The Storm-hunters | Where It Struck: one seam or tree in ten gives one more | Forked: critical strikes a tenth harder |
| The Skyfarmers' Craft | Down the Rope: falls hurt half as much | Light on the Line: the dodge costs a fifth less |

The balance check plays every line skill with its line's passive learned, and the pair is held to the same 12% as a skill alone was.

### Trophy sets, after ESO's monster sets (2026-10-30)

Two pieces each, a helm and a pair of shoulders (a new armour slot), in data/trophies.ts. One piece
gives a stat; both give the thing it was cut from its own move (game/Game.ts trophyHit, and hooks in
dealDamage, hitPlayer, onEnemyKilled and pace). A trophy sits beside a regional set, which wants two of
the other pieces, so a build is a set of the land plus a trophy.

| Set | Weight | One piece | Both | Earned |
| --- | --- | --- | --- | --- |
| Verdigris | heavy | +40 health | below half health, a shield of a fifth of your health for 8 s, every 20 s | Old Man's Workings, veteran |
| The Glim | light | energy 8% faster | a crit bursts for half the blow on every foe within 4, and slows them, every 6 s | Under the Kettle, veteran |
| The Mainspring | medium | +2% crits | every blow winds a turn; at ten, the next lands twice as hard and throws the foe back | The Escapement, veteran |
| The Old King | heavy | +60 health | every 8 s a blow sweeps a wide arc in front for its worth again | Kingsbarrow, veteran |
| The Long Stair | medium | rolls 3 energy cheaper | a step a kill for 12 s: 3% quicker blows a step, up to eight | Endless Tower, floor 20, 50 tokens a piece |
| Whitehair | light | +30 health | a killing blow leaves you on 1 health and untouchable for 3 s, every 3 minutes | Endless Tower, floor 40, 90 tokens a piece |

Dungeon helms drop from the last boss on veteran (always on the first veteran clear, half the time
after); their shoulders are the Lamp Company's, ten Lamp keys each. Annot Crowle sells the tower's.

### Rhythm: each calling its own (2026-12-31)

The owner: "EACH CLASS SHOULD feel unique and fun to play in their own ways like every mmo". `data/rhythm.ts` holds
the rules, `TUNE` the numbers, `game/ClassKit.ts` plays them and `scripts/classbalance.ts` plays the same ones.

| Calling | Builds | The moment | What it does |
| --- | --- | --- | --- |
| Warden | Resolve: blows taken, two for a perfect block | The Answer | Shield Bash lit: free, 1.35 as hard, everything within 4 blocks; costs 4 Resolve |
| Reaver | Fury: blows landed | Frenzy | the skill at full Fury lands half again as hard, then a fifth faster for 3 s; a kill lights Leaping Cut |
| Kindler | Kindling: Ember Bolts | Hot Hands | the third bursts, and the next Ember Bolt is lit |
| Wizard | icicles: a Frost Bolt each, up to 5 | Icefall | a foe that freezes takes all of them |
| Pathfinder | (its feet) | On the String | a dodge in a fight lights Volley, every 9 s |
| Mender | the wick: Lantern Lights | Bright Wick | the third lights Mend; a Mend at full Grace burns foes within 8 |
| Gravecaller | Wither on a foe, to 3 | Harvest | Siphon it: no cast, half as hard again, and Wither on the two nearest |
| Prowler | Openings, to 5 | Slipped | Twist all five: out of sight 1.4 s, 20 stamina back |

**Lit** means off its cooldown, free and with no cast, for eight seconds, and using it leaves the cooldown as it was.
The key lifts and its edge runs with light; the words come up over your head; each moment has a sound (Foley `lit`,
`mWarden` and so on). The gauge over the bar is a shape of the calling's own (`Hud.setGauge`).

**Turning points.** One talent in each of the 24 trees, at the third tier, one rank, made of `Proc`s: a cue (a
critical hit, a dodge, a perfect block, a kill, the third blow of a chain, a skill used, the calling's moment) and
what it does (light a skill, heal, ward, pools, gauge, harder blows, a burst, seconds off a cooldown).

**Movement.** `entities/swings.ts` has the swings: keyframes in the body's own space, three chained blows for each
kind of weapon (blade, point, heavy, shaft, knife, fists) and a fourth for skills. `entities/slash.ts` is the light
behind the blade. In third person you face what you're fighting (`Game.fightYaw`) and the hips follow the feet. Foes
hold the weapon drawn back through a wind-up (`Humanoid.hold`).
