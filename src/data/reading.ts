// What a piece of writing is written on (owner 2027-01-02, "overhaul the books you find"). Everything in the game you can read opens as the thing it is: a bound
// book with pages that turn, a ruled ledger, a letter in somebody's hand, a printed bill, a slate, a painted board, a cut stone. Things you only look at, that
// nobody wrote, open as a plain card. ui/reader.ts draws them; ui/woodcuts.ts has the pictures.

export type ReadKind = 'book' | 'ledger' | 'letter' | 'notice' | 'slate' | 'wood' | 'stone' | 'look';
export interface ReadStyle { kind: ReadKind; /** The cover's leather, for a book. */ cover?: string; /** Its picture (ui/woodcuts.ts). */ pic?: string; /** Who wrote it, for the title page. */ by?: string }

/** The ones whose titles don't say. */
const KNOWN: Record<string, ReadKind> = {
  landBoard: 'notice', gauge: 'look', bellframe: 'look', aldermereToll: 'wood', campOrder: 'letter', weatherLog: 'ledger', charterNotice: 'notice', mossArch: 'look', mossArchW: 'look', mossArchE: 'look', surveyNotes: 'letter',
  crownTally: 'stone', ilseGlass: 'look', ilseGlass2: 'look', ilseGlass3: 'look', gt_pillar: 'stone', gnTerms: 'notice', bridgePiles: 'look', tamsinCrate: 'look', lanternStones: 'stone', gisYard: 'look', hollinDen: 'look',
  watCamp: 'look', holmT1: 'stone', holmT2: 'stone', holmT3: 'stone', holmLast: 'stone', holmseyBell: 'look', carneWhistle: 'look', inkTomb: 'stone', ngRollLate: 'wood', ngRollMid: 'wood', ngRollFirst: 'stone', coldTally: 'wood',
  fdGrey: 'look', fdBench: 'wood', omhLanding: 'look', omhMaps: 'look', omhDeeds: 'letter', omhRodNails: 'look', omhNotWanted: 'notice', vrTap: 'look', vrTurf: 'look', vrTank: 'look', vrStrong: 'look', vrGranary: 'look',
  gmMarks: 'wood', gmRound: 'slate', gmSouth: 'wood', witnessBarrels: 'look', ilseShelf: 'book', camp4Fire: 'ledger', a5Rut1: 'look', c6Bond: 'letter', c6Papers: 'letter', c6Gauge: 'look', c6Loom: 'look', c6Cradle: 'look',
  a8Roll: 'ledger', a9Spring: 'look', a9Bath: 'look', a9Crypt: 'look', a11Words: 'wood', a11Line: 'ledger', a12Shape: 'wood', a12First: 'wood', a12Third: 'wood', a12Eighth: 'wood', a13Board: 'slate', a14Tally: 'wood', a16Pipe: 'look',
  a20Print: 'look', a32End: 'look', a33Accord: 'letter', a36Slip: 'look', prTag_teal: 'wood', prTag_hob: 'wood', prTag_moss: 'wood', ldWall: 'stone', klRule: 'stone', moBooks: 'ledger', moSwap: 'look', moRoof: 'look',
  cuGrave: 'stone', cuWall: 'look', lzBox: 'letter', lzStone: 'stone', lzWall: 'look', muRule: 'notice', muPlant: 'look', brOld: 'look', brBoard: 'wood', krTally: 'stone', biRule: 'notice', biHive: 'look', gbSeat: 'look', gbStone: 'stone',
  saOak: 'wood', saLittle: 'look', dbBoard: 'notice', dbNote: 'letter', airportBoard: 'wood', srBook: 'ledger', srStick: 'wood', srGreen: 'look', srBox: 'look', isList: 'notice', travellers: 'wood', prEar: 'look', klBell: 'look', klFuneral: 'look',
  moScales: 'look', ldRoom: 'look', lightOilBook: 'ledger', omhSign1: 'wood', omhSign2: 'wood', omhSign3: 'wood', greatBook: 'book', krEar: 'look', klRoom: 'look',
};
/** What it's on, from its key if it has one, and its title. */
export function kindOf(key: string, title: string): ReadKind {
  if (KNOWN[key]) return KNOWN[key]; if (key.startsWith('monument:')) return 'look';
  const t = title.toLowerCase();
  if (/\b(ledger|log|logs|daybook|day-book|day book|cash book|loan book|pay book|toll book|gate book|oil book|register|tally board|accounts?|roll)\b/.test(t)) return 'ledger';
  if (/\b(notice|posted|broadside|bill|poster|handbill)\b/.test(t)) return 'notice';
  if (/\b(letter|letters|note|chit|lease|slip|paper|papers|page|between)\b/.test(t)) return 'letter';
  if (/\b(chalk|chalked|slate|rota)\b/.test(t)) return 'slate';
  if (/\bsign\b|\btag\b/.test(t)) return 'wood';
  if (/\bbook\b/.test(t)) return 'book';
  if (/\b(tomb|slab|carved stone|gravestone|cut in)\b/.test(t)) return 'stone';
  return 'look';
}
