import { dungeonArmour } from './armour';
import type { DungeonDef } from './dungeons';
import type { DungeonRooms } from './rooms';
import { DUNGEON_WEAPONS } from './weapons';
import { ABBEY_DOOR, ABBEY_HALLS, NAVE_PIERS } from '../world/drownedAbbey';
import { BONE_DOOR, BONE_HALLS, RIB_STUBS } from '../world/boneGallery';
import { CABIN_ROOTS, ROOT_DOOR, ROOT_HALLS } from '../world/kingsRoot';
import { PITCH_HALLS } from '../world/pitchBottom';
import { BELL2, DECK, pitchAt } from '../world/pitchLanding';

// Serra's group dungeons, besides the Corvo Job (docs/CONTINENT3.md): where each is, its fights, its rooms. The halls are
// in world/ (drownedAbbey.ts and its neighbours), the creatures in serraFoes.ts, the run in game/Dungeons.ts.

const gear = (id: string) => [...dungeonArmour(id), ...(DUNGEON_WEAPONS[id] ?? [])];
const AB = gear('gd-abbey');
const PB = gear('gd-pitch'), BG = gear('gd-bones'), RK = gear('gd-root');
const ab = (x: number, z: number): [number, number] => [ABBEY_HALLS.x + x + 0.5, ABBEY_HALLS.z + z + 0.5];
const pb = (x: number, z: number): { x: number; z: number } => ({ x: PITCH_HALLS.x + x + 0.5, z: PITCH_HALLS.z + z + 0.5 });
const bg = (x: number, z: number): { x: number; z: number } => ({ x: BONE_HALLS.x + x + 0.5, z: BONE_HALLS.z + z + 0.5 });
const rk = (x: number, z: number): { x: number; z: number } => ({ x: ROOT_HALLS.x + x + 0.5, z: ROOT_HALLS.z + z + 0.5 });
/** The second bell, on its stage past the Lift. */
const PITCH_DOOR = pitchAt(BELL2.a - 2.8, 0);

export const SERRA_DUNGEONS: DungeonDef[] = [
  {
    land: 'serra', id: 'gd-abbey', name: 'The Drowned Abbey', where: 'The Old House, on the east shore of the Lazaret', level: 100,
    blurb: 'Father Tjerk rings one bell at dawn on the Lazaret, and for two hundred years another has answered it from under the sea. Aletta Vroom has sold that bell to a foundry in Ambry, all eleven tons of her, and gone down with a crew to fetch her up. The bell’s name is Agnes. Somebody’s already living in her.',
    door: [ABBEY_DOOR.x, ABBEY_DOOR.y, ABBEY_DOOR.z], out: [ABBEY_DOOR.x, ABBEY_DOOR.y, ABBEY_DOOR.z + 3, 0],
    bosses: [
      {
        title: 'Salvage master',
        pull: ['Aletta Vroom', 'That bell’s paid for. So unless you’ve come to help carry, you can go back up the way you came.'],
        adds: [
          { at: 0.66, types: ['ab_salvor', 'ab_salvor'], line: ['Aletta Vroom', 'Leave the pump! They’ll be drowned or they won’t. Get over here!'] },
          { at: 0.33, types: ['ab_diver', 'ab_salvor'], line: ['Aletta Vroom', 'Who’s in the diving bell? Well, get out of it!'] },
        ],
        moves: [
          { kind: 'cone', every: 11, windup: 1.2, damage: 160, r: 5.5, w: 100, color: '#e0c070', line: 'Vroom swings the hammer all the way round.' },
          { kind: 'charge', every: 15, windup: 1.2, damage: 172, r: 15, w: 2.8, color: '#e08a40', line: 'Vroom puts her shoulder down and goes for {name}.' },
        ],
        hazard: { every: 10, count: 2, r: 3, windup: 1.8, damage: 146, color: '#7ac8e0', line: 'The roof’s letting water in, all at once, in two places.' },
        phase: ['Aletta Vroom', 'Forty-one wrecks! Do you know how many people I’ve lost? Two!'],
        fall: ['Aletta Vroom', 'Leave her, then. See if I care. She bit the head off my best diver’s helmet. He was in it. He’s fine. He’s gone home.'],
        drops: AB, chance: 0.6,
      },
      {
        title: 'The lamp over the quire',
        pull: ['', 'The monks left a lamp burning over the quire when they ran. It’s still lit. It has a great many arms, and it’s coming down.'],
        adds: [
          { at: 0.7, types: ['ab_lamp', 'ab_lamp'], line: ['', 'Two small lights come loose from the big one.'] },
          { at: 0.4, types: ['ab_lamp', 'ab_eel', 'ab_lamp'], line: ['', 'More lights. Something long comes out from under the stalls to see what’s being eaten.'] },
        ],
        moves: [
          { kind: 'ring', every: 17, windup: 2.4, damage: 190, r: 13, w: 4, color: '#9fe8ff', line: 'The Vigil Light spreads its arms out over the whole quire. Get in underneath it.' },
          { kind: 'stack', every: 19, windup: 3.0, damage: 310, r: 3.2, color: '#4ab8f0', line: 'One long arm reaches for {name}. Stand with them, and it’ll hurt less.' },
          { kind: 'nova', every: 23, windup: 2.0, damage: 186, r: 7, color: '#bff0ff', line: 'The Vigil Light pulls itself in tight and goes white. Get away from it.' },
        ],
        hazard: { every: 11, count: 2, r: 3, windup: 1.8, damage: 144, color: '#5ac8e8', line: 'Stinging threads drift down onto the floor.' },
        phase: ['', 'The light goes from blue to white, and every shadow in the quire has an edge on it.'],
        fall: ['', 'It goes out slowly, from the edges in, like a lamp someone’s turning down. You can hear water. It’s dark enough now to see that the walls are painted.'],
        drops: AB, chance: 0.6,
      },
      {
        title: 'Eleven tons of bell, and the tenant',
        pull: ['', 'She’s lying on her side in the middle of the nave, green all over, with AGNES cast round her lip in letters as long as your hand. Then she gets up.'],
        adds: [
          { at: 0.75, types: ['ab_crab', 'ab_crab'], line: ['', 'Two crabs come out of the pews. They’ve got chalices on.'] },
          { at: 0.5, types: ['ab_crab', 'ab_eel', 'ab_crab'], line: ['', 'More of them. One’s wearing a collection box.'] },
          { at: 0.25, types: ['ab_crab', 'ab_crab', 'ab_lamp'], line: ['', 'Everything in the nave that has legs is using them.'] },
        ],
        moves: [
          { kind: 'breath', every: 26, windup: 3.4, damage: 330, r: 26, color: '#e8d080', line: 'Agnes lifts up on her back legs. She’s going to ring. Get a pillar between you and her!' },
          { kind: 'cone', every: 12, windup: 1.3, damage: 184, r: 7, w: 110, color: '#d88a60', line: 'A claw the size of a door comes round.' },
          { kind: 'charge', every: 16, windup: 1.4, damage: 200, r: 18, w: 4, color: '#a8843c', line: 'Agnes pulls everything inside the bell and rolls at {name}.' },
          { kind: 'stack', every: 21, windup: 3.0, damage: 330, r: 3.4, color: '#4fae8c', line: 'She’s picked out {name}. Stand with them.' },
        ],
        cover: NAVE_PIERS.map(([x, z, r]) => [...ab(x, z), r] as [number, number, number]),
        phase: ['', 'There’s a crack in the bell now, and the note’s gone sour. She doesn’t like it either.'],
        fall: ['', 'The bell comes down on her side and rings once, a long one, and it goes on after you’ve stopped hearing it. Something pale and soft and much smaller than you’d thought backs out of her, looks at you, and hurries off behind the altar to find a chalice.'],
        drops: AB, chance: 1,
      },
    ],
    notes: [
      { x: ab(24, 0)[0], z: ab(24, 0)[1], r: 9, who: 'edith', said: 'It’s glass, behind those arches. That’s the sea behind it. Nobody lean on anything.', seen: 'The cloister’s arches are glazed, and behind the glass there’s green water, and something swimming in it.' },
      { x: ab(55, 24)[0], z: ab(55, 24)[1], r: 9, who: 'osgood', said: 'Bell ropes. Still sound, too. They knew how to lay a rope.', seen: 'Four bell ropes hang down out of the dark, worn shiny at the height of a hand.' },
      { x: ab(91, -20)[0], z: ab(91, -20)[1], r: 9, said: 'That window. Somebody’s got to have cleaned that. Who’s been cleaning that?', seen: 'There’s a round window at the end of the nave with the whole sea behind it, and not a weed on the glass.' },
    ],
    chest: { xp: 28500, marks: 660, items: ['silver_bar', 'silver_bar', 'silver_bar', 'silver_bar', 'troll_hide'] },
  },
  {
    land: 'serra', id: 'gd-pitch', name: 'The Pitch’s Bottom', where: 'Down the second bell, at the end of the Plank, Pitch Landing', level: 100,
    blurb: 'There was a Landing before this one. Ninety years ago it went down through the crust, a hand’s breadth a day, with its Reeve telling everybody it would stop. Tar keeps things. Now the bank’s old pipe has warmed the bottom up, the divers say there are lamps on down there, and somebody ringing a bell for order.',
    door: [PITCH_DOOR.x, DECK, PITCH_DOOR.z], out: [PITCH_DOOR.x, DECK, PITCH_DOOR.z, -Math.PI / 2],
    bosses: [
      {
        title: 'The first thing the Pitch ever took',
        pull: ['', 'Something’s standing across the end of Front Street, as high as the eaves, with tusks like a pair of plough handles. It went in for a drink before there were any people. It’s still furious.'],
        adds: [{ at: 0.6, types: ['pb_hound', 'pb_hound'], line: ['', 'Two dogs come out from under a porch. They’re on its side.'] }, { at: 0.3, types: ['pb_neighbour', 'pb_hound'], line: ['', 'A door opens. A man in his Sunday hat looks at the noise, and then at you.'] }],
        moves: [
          { kind: 'charge', every: 12, windup: 1.2, damage: 178, r: 20, w: 4, color: '#d8c8a0', line: 'Old Tusker paws at the boards and goes for {name}.' },
          { kind: 'cone', every: 13, windup: 1.2, damage: 168, r: 6, w: 100, color: '#ffb45a', line: 'Old Tusker swings its head.' },
          { kind: 'nova', every: 21, windup: 2.0, damage: 176, r: 7, color: '#2a2420', line: 'It shakes itself, and there’s ninety hundredweight of tar in that coat. Get back!' },
        ],
        hazard: { every: 11, count: 2, r: 3, windup: 1.8, damage: 144, color: '#3a322a', line: 'Tar drops off the roofs in lumps.' },
        phase: ['', 'It’s scraping the ground up with both front feet, and the houses are shaking.'],
        fall: ['', 'Old Tusker folds its front legs, and then its back ones, and lies down across the street. By the look of it, it’s wanted to for some time.'],
        drops: PB, chance: 0.6,
      },
      {
        title: 'Forty years of somebody else’s heat',
        pull: ['', 'SOUTH OUTFALL, it says, cast into the iron round the hole. The hole leans out of the wall and stands up.'],
        adds: [{ at: 0.7, types: ['pb_lamper', 'pb_neighbour'], line: ['', 'A lamplighter’s come for a light. There’s a man with her, holding his hat.'] }, { at: 0.4, types: ['pb_neighbour', 'pb_neighbour', 'pb_lamper'], line: ['', 'More of the street. They’ve been warm for forty years, and you’re interfering with it.'] }],
        moves: [
          { kind: 'cone', every: 11, windup: 1.3, damage: 182, r: 8, w: 80, color: '#ff8a40', line: 'The Outfall opens its valve. Get out from in front of it!' },
          { kind: 'ring', every: 18, windup: 2.4, damage: 190, r: 13, w: 4, color: '#ff6a24', line: 'Everything round it’s starting to boil. Get in close!' },
          { kind: 'stack', every: 20, windup: 3.0, damage: 315, r: 3.2, color: '#ffb070', line: 'A gob of burning tar’s coming down on {name}. Stand with them and share it.' },
        ],
        hazard: { every: 10, count: 2, r: 3, windup: 1.7, damage: 148, color: '#ff8a40', line: 'The floor’s going soft in two places.' },
        phase: ['', 'The rivets are popping out of it one at a time. Each one goes past like a bee.'],
        fall: ['', 'The fire in it goes from white to red to black. Iron ticks as it cools. For the first time in forty years, it starts to get cold down here.'],
        drops: PB, chance: 0.6,
      },
      {
        title: 'In the chair',
        pull: ['Reeve Stroop', 'Order! Order. We’ve visitors in the gallery. You’ll have to speak up, there’s a good deal in my ears. Now. All those in favour of staying?'],
        adds: [
          { at: 0.75, types: ['pb_neighbour', 'pb_neighbour'], line: ['Reeve Stroop', 'Two votes from Tallow Lane. Stand up, so the clerk can see you.'] },
          { at: 0.5, types: ['pb_lamper', 'pb_hound'], line: ['Reeve Stroop', 'And the lamplighters. Is that a dog? Does the dog have a vote? Put it down as a yes.'] },
          { at: 0.25, types: ['pb_neighbour', 'pb_lamper'], line: ['Reeve Stroop', 'It’s stopping! I measured it myself this morning. It’s slowing down!'] },
        ],
        moves: [
          { kind: 'stack', every: 18, windup: 3.0, damage: 335, r: 3.3, color: '#ffd08a', line: 'Stroop points his gavel at {name}. All those with {name}, stand with them!' },
          { kind: 'nova', every: 23, windup: 2.2, damage: 188, r: 7.5, color: '#ffb45a', line: 'Stroop brings the gavel down for order. Get back from him!' },
          { kind: 'charge', every: 17, windup: 1.4, damage: 188, r: 18, w: 3, color: '#c89a3a', line: '“You’re out of order!” He’s coming straight at {name}.' },
          { kind: 'ring', every: 30, windup: 2.8, damage: 195, r: 15, w: 4.5, color: '#3a322a', line: 'The tar’s coming in at the windows all round. Get up by the platform with him!' },
        ],
        phase: ['Reeve Stroop', 'I gave them my word. Do you know what that is? I stood here and gave it, and they took their boots off and stayed.'],
        fall: ['Reeve Stroop', 'All those against. Yes. Yes, I see. That’s everybody. Then the motion falls, and I’d like it written down that I’m sorry. You can all go home.'],
        drops: PB, chance: 1,
      },
    ],
    notes: [
      { ...pb(28, 0), r: 9, who: 'janet', said: 'There’s washing out. Who hangs washing out down here? It’s dry, as well.', seen: 'There’s a lamp in every window down Front Street, and washing on a line.' },
      { ...pb(46, 30), r: 9, who: 'sarto', said: 'Candle vats. Tallow Lane, this was. My gran’s people came from a Tallow Lane.', seen: 'Tallow Lane had a chandler, a pump and nine front doors. All the steps have been scrubbed.' },
      { ...pb(95, 2), r: 9, said: 'They’re all sitting down. The whole town’s in there, sitting down. With their hands up.', seen: 'The doors of the Meeting Hall are wedged open with a chair, and there’s a light on.' },
    ],
    chest: { xp: 28500, marks: 660, items: ['black_shard', 'black_shard', 'silver_bar', 'silver_bar', 'troll_hide'] },
  },
  {
    land: 'serra', id: 'gd-bones', name: 'The Bone Gallery', where: 'The tube on the lava, north-east of Cullet on the Burnt Reach', level: 100,
    blurb: 'The first dragon in Serra died under the Burnt Reach before there was anyone to be frightened of her. Casper Thole has found her, and he’s selling her by the pound: knife handles, piano keys, a very expensive chess set. His men have stopped going past the skull. They say there’s something in the ribs, and it’s crying.',
    door: [BONE_DOOR.x, BONE_DOOR.y, BONE_DOOR.z], out: [BONE_DOOR.x, BONE_DOOR.y, BONE_DOOR.z + 2.4, 0],
    bosses: [
      {
        title: 'Who keeps the fire in',
        pull: ['', 'The biggest slag heap in the Smithy has legs. It turns round, and there’s a furnace door where its face ought to be.'],
        adds: [{ at: 0.66, types: ['bg_beetle', 'bg_beetle'], line: ['', 'Two more of the heaps get up.'] }, { at: 0.33, types: ['bg_beetle', 'bg_lizard', 'bg_beetle'], line: ['', 'Everything in here that likes it hot has come to see why it’s got hotter.'] }],
        moves: [
          { kind: 'cone', every: 11, windup: 1.3, damage: 172, r: 7.5, w: 80, color: '#ff7a30', line: 'The Forge Queen opens her front. Don’t stand in front of it!' },
          { kind: 'nova', every: 19, windup: 2.0, damage: 180, r: 7, color: '#ffb050', line: 'Her shell’s lifting, and it’s white under there. Get away!' },
          { kind: 'charge', every: 16, windup: 1.3, damage: 176, r: 15, w: 4, color: '#c84a1e', line: 'The Forge Queen tucks her head in and goes for {name}.' },
        ],
        hazard: { every: 10, count: 2, r: 3, windup: 1.7, damage: 148, color: '#ff6a24', line: 'Two of the cracks are about to spit.' },
        phase: ['', 'She’s glowing right through now. You can see her insides working, like a clock in a lantern.'],
        fall: ['', 'The glow goes down and down until there’s only a line of it, round the edge of her shell, and then that’s gone too. She smells of hot pennies.'],
        drops: BG, chance: 0.6,
      },
      {
        title: 'Bone, horn and ivory',
        pull: ['Casper Thole', 'Mind the rib. That’s sold. All of this is sold, more or less, and I’ve a cart at noon. Were you wanting something, or were you going to be difficult?'],
        adds: [{ at: 0.7, types: ['bg_cutter', 'bg_cutter'], line: ['Casper Thole', 'Down tools! No, not down. Bring them with you.'] }, { at: 0.35, types: ['bg_packer', 'bg_cutter', 'bg_packer'], line: ['Casper Thole', 'A mark a day extra! Two! Who’s left out there?'] }],
        moves: [
          { kind: 'charge', every: 13, windup: 1.1, damage: 180, r: 16, w: 2.8, color: '#f0e4c8', line: 'Thole’s picked out {name}, and he’s coming with the saw.' },
          { kind: 'cone', every: 12, windup: 1.1, damage: 174, r: 5.5, w: 120, color: '#e08a40', line: 'Thole swings wide.' },
          { kind: 'stack', every: 20, windup: 3.0, damage: 315, r: 3.2, color: '#c8b48a', line: 'The hoist’s let go over {name}, with half a rib in it. Stand with them, and catch it together.' },
        ],
        hazard: { every: 11, count: 2, r: 2.8, windup: 1.7, damage: 144, color: '#f4ecd8', line: 'Bone dust, all in the air. One spark, now.' },
        phase: ['Casper Thole', 'It’s dead! It’s been dead longer than there’s been a word for it! Who am I hurting?'],
        fall: ['Casper Thole', 'All right. All right. I never went past the skull, you know. I heard it, the first night. I told the lads it was the wind, and I moved my bed.'],
        drops: BG, chance: 0.6,
      },
      {
        title: 'She thinks it’s her mother',
        pull: ['', 'She’s curled up in the ribs, as white as they are, with her chin on her tail. Her eyes have never opened. She lifts her head and says something to the bones, and waits, and then she smells you.'],
        adds: [
          { at: 0.7, types: ['bg_lizard', 'bg_lizard'], line: ['', 'She calls, and the lizards come. She’s been feeding them.'] },
          { at: 0.4, types: ['bg_beetle', 'bg_lizard', 'bg_beetle'], line: ['', 'She calls again. She’s made herself a whole family down here.'] },
        ],
        moves: [
          { kind: 'breath', every: 25, windup: 3.4, damage: 330, r: 28, color: '#ffd8a0', line: 'She’s breathing in, and the ash is going with it. Get a pillar between you and her!' },
          { kind: 'cone', every: 12, windup: 1.3, damage: 184, r: 8, w: 100, color: '#f4e4c4', line: 'She strikes at where she heard you.' },
          { kind: 'charge', every: 17, windup: 1.4, damage: 198, r: 20, w: 4, color: '#e4dcd0', line: '{name} trod on something, and it cracked. She’s heard it.' },
          { kind: 'nova', every: 21, windup: 2.1, damage: 194, r: 8.5, color: '#ffc890', line: 'She opens her wings. There isn’t room in here for them, or for you.' },
        ],
        cover: RIB_STUBS.map(([x, z, r]) => [bg(x, z).x, bg(x, z).z, r] as [number, number, number]),
        phase: ['', 'She backs up against the spine and puts one wing over it. She’s keeping you off her.'],
        fall: ['', 'She’s too tired to lift her head. She pulls herself in under the biggest rib, a claw at a time, and puts her back against it, and shuts eyes that were never open. After a while she’s snoring. You go round her on your toes. Nobody says anything, and somebody’s left her a lizard.'],
        drops: BG, chance: 1,
      },
    ],
    notes: [
      { ...bg(28, 0), r: 9, who: 'edith', said: 'Those are finger bones. I’d know a finger bone. That’s one finger.', seen: 'What you’d taken for fallen columns are finger bones, each joint as long as a cart.' },
      { ...bg(74, 26), r: 8, who: 'quill', said: 'He’s got a price list up. For her teeth.', seen: 'There’s a price list nailed to the wall, and saw marks in everything under it.' },
      { ...bg(94, 40), r: 8, said: 'Quiet. Listen. No, listen. It’s singing.', seen: 'From past the skull comes a small high sound, over and over, with a gap after it, as if it was waiting for an answer.' },
    ],
    chest: { xp: 28500, marks: 660, items: ['silver_bar', 'silver_bar', 'silver_bar', 'troll_hide', 'troll_hide'] },
  },
  {
    land: 'serra', id: 'gd-root', name: 'The Sallow King’s Root', where: 'Under the Long Table’s tree, at Perch in the Sallow Wood', level: 100,
    blurb: 'Ask a Sallow about the king and they’ll tell you there isn’t one. Ask the woman who lays the Long Table, and she’ll tell you there was one, and that he’s under it. They planted him a thousand years ago, as they do everybody. Lately he’s been calling the roll.',
    door: [ROOT_DOOR.x, ROOT_DOOR.y, ROOT_DOOR.z], out: [ROOT_DOOR.x, ROOT_DOOR.y, ROOT_DOOR.z + 2.4, 0],
    bosses: [
      {
        title: 'All hands',
        pull: ['The Boatswain', 'Three hundred and six went to bunks. I make it three hundred and six. Who’s that out of his bunk?'],
        adds: [{ at: 0.66, types: ['rk_hand', 'rk_taproot'], line: ['The Boatswain', 'Two, three! Look alive! Look something!'] }, { at: 0.33, types: ['rk_hand', 'rk_hand'], line: ['The Boatswain', 'I’ll have the whole watch up. I’ll have them up out of the floor.'] }],
        moves: [
          { kind: 'cone', every: 11, windup: 1.3, damage: 174, r: 6.5, w: 110, color: '#c8e08a', line: 'The Boatswain pulls a bar out of the capstan and swings it.' },
          { kind: 'nova', every: 20, windup: 2.0, damage: 180, r: 7, color: '#ffd060', line: 'He stamps for the watch below. Get clear of his feet!' },
          { kind: 'stack', every: 19, windup: 3.0, damage: 310, r: 3.2, color: '#d8f0a0', line: '“{name}! You’re on a charge!” Stand with them.' },
        ],
        hazard: { every: 10, count: 2, r: 3, windup: 1.7, damage: 144, color: '#7a8a5a', line: 'Roots push up through the deck.' },
        phase: ['The Boatswain', 'He said nobody leaves. It wasn’t me who said it. I only stood at the door.'],
        fall: ['The Boatswain', 'Ninety. It’s ninety, isn’t it? I’ve been counting the wrong ones.'],
        drops: RK, chance: 0.6,
      },
      {
        title: 'A thousand years of blankets',
        pull: ['', 'All three hundred and six blankets were handed back in to the stores, and one moth got in with them. It’s done well for itself.'],
        adds: [{ at: 0.7, types: ['rk_moth', 'rk_moth'], line: ['', 'Two of the smaller ones come out from between the casks. Smaller than a horse, that is.'] }, { at: 0.35, types: ['rk_moth', 'rk_beetle', 'rk_moth'], line: ['', 'The rest of the family’s here.'] }],
        moves: [
          { kind: 'ring', every: 17, windup: 2.4, damage: 190, r: 13, w: 4, color: '#fff4d8', line: 'It’s beating up a storm of dust. The only still air’s right underneath it!' },
          { kind: 'charge', every: 14, windup: 1.2, damage: 176, r: 17, w: 4, color: '#e8dcc0', line: 'The Purser’s seen {name}’s coat. It’s wool.' },
          { kind: 'nova', every: 23, windup: 2.0, damage: 184, r: 7, color: '#ffe8b0', line: 'It folds its wings to clap them. Get back!' },
        ],
        hazard: { every: 11, count: 3, r: 2.6, windup: 1.8, damage: 140, color: '#f4ecd0', line: 'Dust comes down in drifts, and it burns.' },
        phase: ['', 'It’s knocked the bung out of a cask. The water’s as clean as the day it was locked up. There are six hundred and eleven casks of it in here.'],
        fall: ['', 'It settles on the casks, folds up, and goes to dust from the edges in. Under it there’s one blanket left. It’s a small one, for a cot.'],
        drops: RK, chance: 0.6,
      },
      {
        title: 'Master of the Wide Water',
        pull: ['The Sallow King', 'We are not down. I have not said that we’re down. Until I say so there is no shore, and you are not standing on it.'],
        adds: [
          { at: 0.75, types: ['rk_taproot', 'rk_taproot'], line: ['The Sallow King', 'Put these people back in their bunks.'] },
          { at: 0.5, types: ['rk_hand', 'rk_moth'], line: ['The Sallow King', 'There’s water for a year. I counted it. They’d only have asked for more.'] },
          { at: 0.25, types: ['rk_hand', 'rk_taproot'], line: ['The Sallow King', 'They were knocking on the inside of the hull. I had it logged as weather.'] },
        ],
        moves: [
          { kind: 'breath', every: 29, windup: 3.5, damage: 325, r: 28, color: '#ffe08a', line: 'He fills his chest to give an order. Don’t be anywhere he can see you! Get behind a root!' },
          { kind: 'cone', every: 14, windup: 1.5, damage: 182, r: 8, w: 100, color: '#d8a83a', line: 'The King’s arm comes round, with most of a tree on the end of it.' },
          { kind: 'stack', every: 19, windup: 3.0, damage: 335, r: 3.4, color: '#c8e08a', line: '“That one.” He means {name}. Stand with them.' },
          { kind: 'nova', every: 24, windup: 2.3, damage: 190, r: 8, color: '#ffd060', line: 'Every root in the floor’s pulling tight toward him. Get away!' },
        ],
        cover: CABIN_ROOTS.map(([x, z, r]) => [rk(x, z).x, rk(x, z).z, r] as [number, number, number]),
        phase: ['The Sallow King', 'I knew the sea. That’s all it was. I knew the sea, and I didn’t know what that was out there. It was green. I was afraid of it.'],
        fall: ['The Sallow King', 'Open the doors, then. Let them off. Is there anyone left to let off? There is? You can hear them eating? Then write it down. We’re down. Everybody off.'],
        drops: RK, chance: 1,
      },
    ],
    notes: [
      { ...rk(26, 0), r: 9, who: 'ansel', said: 'Bunks. Hundreds of them. They’re all made.', seen: 'Bunks three high down both sides, three hundred and six of them, every one made and nobody’s blanket on it.' },
      { ...rk(71, -20), r: 8, who: 'tarry', said: 'That’s a store lock. It’s on the outside. It’s locked them out of the water.', seen: 'The door to the stores has a lock on it the size of a dinner plate, and scratches all round the lock.' },
      { ...rk(98, -8), r: 8, said: 'You can hear them. Up there. That’s the Long Table. That’s everybody’s dinner.', seen: 'Down through the roof, through a thousand years of root, comes the sound of people eating their dinner and laughing at something.' },
    ],
    chest: { xp: 28500, marks: 660, items: ['silver_bar', 'silver_bar', 'silver_bar', 'troll_hide', 'troll_hide'] },
  },
];

export const SERRA_ROOMS: Record<string, DungeonRooms> = {
  'gd-abbey': {
    origin: [ABBEY_HALLS.x, ABBEY_HALLS.z], floor: ABBEY_HALLS.f,
    rooms: [
      {
        id: 'ropes', kind: 'levers', leverStyle: 'rope', title: 'The ringers’ floor', how: 'Ring the bells in the right order',
        wrongSays: 'It’s the wrong bell, and it knows it. The rest go still, and down in the cloister something with a lot of legs has started to run.',
        start: 'A grille comes down across the way to the quire, on a chain that runs up into the roof beside the bell ropes. The ringers had a way of keeping people out of church until they’d been rung in properly.',
        done: 'Joost’s note goes through the floor and the soles of your feet. Up in the roof a counterweight drops, and the grille goes up.',
        box: [45, 24, 65, 41],
        gate: { cells: [[68, 30], [68, 31], [68, 32], [68, 33], [68, 34]], h: 6, ry: Math.PI / 2 },
        levers: [
          { at: [49, 27], label: 'Ring the Widow', h: 11 },
          { at: [61, 27], label: 'Ring Little Pim', h: 10 },
          { at: [49, 38], label: 'Ring Old Joost', h: 10 },
          { at: [61, 38], label: 'Ring Griet', h: 11 },
        ],
        order: [1, 3, 0, 2],
        wrong: ['ab_crab', 'ab_eel'],
        clue: [55, 42, 'The ringers’ card', 'FOR THE NIGHT OFFICE\n\nPim first, because he’s light, and it’s four in the morning.\nNever the Widow straight after Pim. It sets the dogs off.\nJoost goes last. After Joost, nobody can hear the others.\nGriet goes in the gap.\n\nAgnes is only for Easter, and for drowning.'],
        chest: [55, 38],
      },
      {
        id: 'sluice', kind: 'lock', title: 'The sluice',
        start: 'The water’s knee deep in here and it wasn’t a minute ago. There are three brass wheels on the abbey’s old drains. Turn all three together until it’s gone down, or the door to the nave stays under it.',
        done: 'The drains cough, twice, like an old man getting up, and the water goes. The door to the nave is a door again.',
        box: [82, -3, 100, 10],
        gate: { cells: [[88, -8], [89, -8], [90, -8], [91, -8], [92, -8], [93, -8], [94, -8]], h: 8, ry: 0 },
        lock: {
          wheels: [[83, 5], [99, 5], [91, 9]], hold: 5, work: 20, every: 9,
          harry: [[84, 0, 'ab_crab'], [98, 0, 'ab_eel'], [91, 0, 'ab_crab']],
          says: ['The water stops rising.', 'It’s down to your ankles. There’s a mosaic under it, of fish.', 'Nearly. You can hear the drains swallowing.'],
          known: '',
        },
        chest: [97, 8],
      },
    ],
  },
  'gd-pitch': {
    origin: [PITCH_HALLS.x, PITCH_HALLS.z], floor: PITCH_HALLS.f,
    rooms: [
      {
        id: 'lane', kind: 'waves', title: 'Tallow Lane',
        start: 'An iron shutter runs down across the end of the lane. All along Tallow Lane the front doors open, one after another, and people come out on their steps to see who it is.',
        done: 'The last of them goes in and shuts the door, quietly, so as not to wake anybody. The shutter goes up.',
        box: [35, 24, 56, 43],
        gate: { cells: [[59, 30], [59, 31], [59, 32], [59, 33], [59, 34], [59, 35], [59, 36]], h: 8, ry: Math.PI / 2 },
        waves: [
          [[40, 27, 'pb_neighbour'], [52, 27, 'pb_neighbour']],
          [[40, 39, 'pb_neighbour'], [52, 39, 'pb_lamper'], [46, 42, 'pb_hound']],
          [[38, 33, 'pb_neighbour'], [53, 33, 'pb_neighbour'], [46, 25, 'pb_lamper'], [46, 41, 'pb_hound']],
        ],
        waveSays: ['More doors. Somebody’s brought a lamp, and somebody’s brought the dog.', 'That’s the whole lane out now. Nine front doors.'],
        chest: [51, 41],
      },
      {
        id: 'drip', kind: 'gauntlet', title: 'Under the drip',
        start: 'A brass grille is down at the far end of the culvert, and the roof between here and there is melting. It comes down in lumps, alight. A chain by the wall hauls the grille up for as long as the weight takes to fall.',
        done: 'You’re under it and through. Behind you the roof lets go all at once, over the weight and the chain and everything, and the grille stays up.',
        box: [61, 30, 78, 36],
        gate: { cells: [[79, 30], [79, 31], [79, 32], [79, 33], [79, 34], [79, 35], [79, 36]], h: 9, ry: Math.PI / 2, style: 'brass' },
        gauntlet: {
          chain: [62, 35], secs: 9, every: 3, r: 1.9, past: [80, 29, 84, 37],
          stones: [[65, 32, 0], [67, 34, 0.5], [70, 33, 1.1], [73, 31, 1.7], [75, 34, 2.3]],
          haul: 'You haul the chain down and the grille goes up. The weight’s already falling. Run!',
          shut: 'The weight hits the bottom and the grille drops. Back to the chain.',
        },
        clue: [61, 30, 'Scratched in the tar', 'WATCH WHERE IT SHINES. IT SHINES BEFORE IT DROPS.\nI have been hit twice.\nThree times.'],
        chest: [76, 31],
      },
    ],
  },
  'gd-bones': {
    origin: [BONE_HALLS.x, BONE_HALLS.z], floor: BONE_HALLS.f,
    rooms: [
      {
        id: 'hand', kind: 'plates', title: 'The Hand',
        start: 'Thole’s had an iron gate put in across the way to the Smithy, and he’s run its counterweights off three plates, set between the fingers. All three have to be down together. He’ll have had three men for it.',
        done: 'The third plate goes down, chain rattles behind the bones, and the gate lifts.',
        box: [23, -9, 47, 9],
        gate: { cells: [[52, -2], [52, -1], [52, 0], [52, 1], [52, 2]], h: 6, ry: Math.PI / 2 },
        plates: [[30, -6], [44, 0], [31, 7]], hold: 14,
        chest: [45, -5],
      },
      {
        id: 'tooth', kind: 'carry', title: 'The last tooth', after: 1,
        start: 'You get both arms round the tooth and lift. It’s as long as you are, and it’s warm at the root. The ring it came out of has a gap in it that’s older than Ambry. Somebody put it here so that nobody could open the jaw.',
        done: 'You stand the tooth in its socket and it goes home with a click you feel in your own teeth. The jaw comes up. It’s very well balanced. Whoever hung it knew what they were doing.',
        box: [42, 31, 88, 47],
        gate: { cells: [[90, 35], [90, 36], [90, 37], [90, 38], [90, 39], [90, 40], [90, 41], [90, 42], [90, 43]], h: 8, ry: Math.PI / 2, early: true },
        carry: {
          thing: 'the last tooth', look: 'case', from: [45, 36], to: [85, 38],
          drop: 'You’re struck, and the tooth goes out of your arms and rings on the floor. It hasn’t got a mark on it. Take it up again.',
          again: 'You have the tooth again. It’s not far.',
          harry: [[62, 38, 'bg_lizard'], [74, 44, 'bg_cutter'], [80, 32, 'bg_lizard'], [66, 32, 'bg_packer']], every: 8,
        },
        chest: [82, 32],
      },
    ],
  },
  'gd-root': {
    origin: [ROOT_HALLS.x, ROOT_HALLS.z], floor: ROOT_HALLS.f,
    rooms: [
      {
        id: 'roll', kind: 'levers', title: 'The bunks', how: 'Light the bunk lamps in the right order',
        wrongSays: 'Somewhere forward a voice says, “As you were,” and all the lamps go out. Something gets down off a top bunk.',
        start: 'Roots draw together across the way to the capstan, as thick as your leg. There’s a lamp at the head of each row of bunks, cold for a thousand years. The hands were called by watches, and nobody went on deck until their watch was called.',
        done: 'The last lamp catches. All down both sides the bunks creak, as if three hundred and six people had sat up. The roots let go.',
        box: [23, -8, 46, 8],
        gate: { cells: [[52, -2], [52, -1], [52, 0], [52, 1], [52, 2]], h: 6, ry: Math.PI / 2, style: 'hurdle' },
        levers: [
          { at: [28, -6], label: 'Light the lamp marked with a wren' },
          { at: [41, -6], label: 'Light the lamp marked with an owl' },
          { at: [28, 6], label: 'Light the lamp marked with a cockerel' },
          { at: [41, 6], label: 'Light the lamp marked with a heron' },
        ],
        order: [2, 0, 3, 1],
        wrong: ['rk_beetle', 'rk_hand'],
        clue: [24, 5, 'A child’s verse, cut in a bunk end', 'Cock’s up first and shouts it’s day,\nWren’s up second and sweeps the way,\nHeron at noon stands on one leg,\nOwl goes last with his head in a bag.\n\nWe are not allowed up. It has been forty days. M.'],
        chest: [44, -5],
      },
      {
        id: 'tiller', kind: 'lock', title: 'The tiller flat', after: 1,
        start: 'The rudder’s still hard over, a thousand years after there was anything to steer, and it’s holding the cabin door shut. There are three wheels to bring it round. They all have to be turning.',
        done: 'The rudder comes amidships with a groan that goes the whole length of her. The cabin door swings open by itself.',
        box: [90, -36, 106, -21],
        gate: { cells: [[95, -17], [96, -17], [97, -17], [98, -17], [99, -17], [100, -17], [101, -17]], h: 7, ry: 0, early: true },
        lock: {
          wheels: [[92, -24], [104, -24], [101, -34]], hold: 5, work: 22, every: 8,
          harry: [[91, -34, 'rk_taproot'], [98, -28, 'rk_beetle'], [91, -34, 'rk_hand']],
          says: ['It moves. A thousand years of silt comes off the pintles.', 'Halfway. The whole hull’s leaning.', 'Nearly there. Keep them turning.'],
          known: '',
        },
        chest: [105, -31],
      },
    ],
  },
};
