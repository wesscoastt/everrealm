// What the realm's chronicle will write down when a game says so (server/chronicle.mjs reads it, and so does src/data/chronicle.ts).
// A deed is one of the game's feats (src/data/feats.ts): the first three people to do it go in the book. A tale is something
// somebody got up to that nobody'll put a name to.
export const DEEDS = ['waymarks', 'chart', 'vistas', 'bosses', 'bossesSerra', 'brood', 'delves', 'delvesSerra', 'dungeons', 'pitch', 'root', 'underhillVet', 'freewater', 'shards', 'quests100',
  'beastsCounties', 'beastsMorrow', 'outlawAll', 'forts', 'eventsSerra', 'gold', 'highRoad', 'skyRounds', 'hpKing', 'showCup', 'giant1', 'craft1000', 'signed20', 'friend12', 'mannersAll', 'skyAll',
  'festBosses', 'warWon', 'pitchFinds', 'domeTiles', 'level2', 'kills5000', 'emotesAll', 'tilesAll', 'calendarYear', 'trophies', 'givenall', 'tasks', 'tasksSerra', 'rock', 'storms', 'books', 'svCrown10'];
export const TALES = ['stole', 'night', 'pockets20', 'golfAce', 'buggySunk', 'mbFell', 'touched', 'earwig', 'danceBand', 'hpFire', 'corvoQuiet'];
/** How many go in the book for one deed. */
export const PLACES = 3;
