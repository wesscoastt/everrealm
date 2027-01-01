import type { CompanionId } from '../companions';
import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import { addOpening } from './opening';
import { addDeed, derive, meets, readBook, type Band, type DeedInput, type Moral, type Need } from '../morality';

// Small helpers for writing content modules. Type-only imports keep this free of cycles.

/** Nodes a hook put over ones already in the tree without saying so: "tree.node" (the quest walker reports them). */
export const HOOK_CLASHES: string[] = [];

/**
 * Adds nodes to an existing tree and lets `pick` choose the opening node (undefined: nothing to say; when several quests have a say, opening.ts picks the one with business).
 * A node with the same name as one already there replaces it; list it in `replace` when that's meant, or it's
 * reported as a clash (a story chapter once replaced the node Act IV needed, and nothing said so).
 */
export function hook(D: Record<string, DialogueTree>, id: string, pick: (g: GameApi) => string | undefined, nodes: Record<string, DNode>, replace: string[] = []): void {
  const t = D[id];
  if (!t) throw new Error(`hook: no dialogue tree "${id}"`);
  for (const k of Object.keys(nodes)) if (t.nodes[k] && t.nodes[k] !== nodes[k] && !replace.includes(k)) HOOK_CLASHES.push(`${id}.${k}`);
  addOpening(t, pick);
  Object.assign(t.nodes, nodes);
}

/** Inserts an option into a node of an existing tree, before its last option (usually "Bye."). */
export function addOption(D: Record<string, DialogueTree>, id: string, node: string, o: DOption): void {
  const opts = D[id]?.nodes[node]?.options;
  if (!opts) throw new Error(`addOption: no options on ${id}.${node}`);
  opts.splice(Math.max(0, opts.length - 1), 0, o);
}

/** A cinematic (data/cinematics/), then what comes after it; straight to what comes after, where there's nothing to play it on. */
export const film = (g: GameApi, id: string, after: () => void): void => { if (g.cinematic) g.cinematic(id, after); else after(); };

/** Stage of a quest, for brevity in conditions. */
export const at = (g: GameApi, q: string) => g.stage(q);
/** Kills counted for a quest-creature tag or (with "type:") any creature of a type. */
export const killed = (g: GameApi, key: string) => Number(g.flag((key.startsWith('type:') ? 'killed:' + key.slice(5) : 'kills:' + key)) ?? 0);

/** Return type for QuestDef.marks: who wears a "!" (has something for you) or "?" (waiting on you). */
export type Marks = Record<string, '!' | '?'>;

// ---------------------------------------------------------------- Morality (data/morality.ts, docs/MORALITY.md)

/** Write a deed in the character's book: once per id (false if it was already there). */
export function deed(g: GameApi, d: DeedInput): boolean {
  if (g.deed) return g.deed(d);
  const book = readBook(g.flag('moral')); // (a harness without the game: the book alone)
  const added = addDeed(book, d, 0); // (no clock without the game: a fixed time keeps the walker's states comparable)
  if (added) g.setFlag('moral', book);
  return added;
}
/** The character's alignment, band, traits, regard and people's feelings. */
export const moral = (g: GameApi): Moral => (g.moral ? g.moral() : derive(readBook(g.flag('moral'))));
/** Whether the character qualifies (alignment, traits, regard, feelings, past deeds). */
export const qualifies = (g: GameApi, n: Need) => meets(moral(g), n);
/** The alignment band: 'evil' | 'bad' | 'neutral' | 'good' | 'heroic'. */
export const bandIs = (g: GameApi): Band => moral(g).band;
/** Whether a deed has been done. */
export const did = (g: GameApi, id: string) => moral(g).done.has(id);

/** Whoever walks with you says their line in a story scene; nobody's line, and the scene passes the beat over. */
export function compSays(g: GameApi, lines: Partial<Record<CompanionId, string>>): string {
  return lines[g.compActive() as CompanionId] ?? '';
}
