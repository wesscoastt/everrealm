// What the towns are arguing about, and when (owner's Living World brief, system 16). The game and the realm both read this, so that they agree: three
// questions are put each week, and what's decided stands for the week after. The words are the game's (src/data/councils.ts).
export const WEEK = 7 * 24 * 3600 * 1000, EPOCH = Date.UTC(2026, 11, 21); // (a Monday)
/** In threes: each three's put together, and comes round again a month later. */
export const QUESTIONS = ['ford', 'midnight', 'pipe', 'restday', 'reeds', 'post', 'near', 'quay', 'gate', 'hooter', 'ride', 'forge'];
export const SAY_MOST = 10, SUPPER = 3;

export const weekOf = (t) => Math.max(0, Math.floor((t - EPOCH) / WEEK));
export const openIn = (w) => [0, 1, 2].map((i) => QUESTIONS[(((w * 3 + i) % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length]);
/** When a week's vote is taken. */
export const closes = (w) => EPOCH + (w + 1) * WEEK;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** How the townspeople would go by themselves: never level, and never so far apart that somebody who's known there couldn't turn it. */
export function hands(q, w) {
  const k = QUESTIONS.indexOf(q) + 1, all = 24 + Math.floor(hash(k * 7 + w * 3) * 16), by = 1 + Math.floor(hash(k * 13 + w * 5) * 8), more = Math.ceil((all + by) / 2);
  return hash(k * 29 + w * 11) < 0.5 ? { a: more, b: more - by } : { a: more - by, b: more };
}
/** The count, with what's been said by people like you; and who has it. Level means the way the town was going anyway. */
export function count(q, w, said) {
  const h = hands(q, w), a = h.a + (said?.a ?? 0), b = h.b + (said?.b ?? 0);
  return { a, b, won: a === b ? (h.a > h.b ? 'a' : 'b') : a > b ? 'a' : 'b' };
}
