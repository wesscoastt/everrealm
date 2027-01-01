// The words on the screen for whoever's playing on a controller: a hint that says "Press E" says "Press A" (or whatever
// this maker calls it) while the pad's in use. Hud.setPadMode tells it when, and the button names.

let on = false;
let name: (b: string) => string = (b) => b;
export function setPadWords(using: boolean, label: (b: string) => string): void { on = using; name = label; }

/** The rules, first match first: what a hint says for the keys, and for the pad with its buttons in {braces}. */
const SAYS: [RegExp, string][] = [
  [/\bE, Space or click\b/g, '{A}'], [/\bSpace, E or click\b/g, '{A}'], [/\bE or Space\b/g, '{A}'],
  [/\b[Rr]ight-click to clear\b/g, '{X} to clear'], [/\bShift-click to drop\b/g, '{LT} + {A} to drop'], [/\bAlt-click to\b/g, '{X} to'], [/\bCtrl-click to\b/g, '{Y} to'],
  [/\bE throws\b/g, '{A} throws'], [/\bC dives\b/g, '{LT} dives'], [/\bSpace climbs\b/g, '{A} climbs'], [/\bShift to hurry\b/g, 'click the left stick to hurry'],
  [/\bW goes where you look\b/g, 'the stick takes you where you look'],
  [/\b([Pp]ress|[Hh]old) (E|Space|Enter)\b/g, '$1 {A}'], [/\b([Pp]ress) G\b/g, '$1 ▼'], [/\b([Pp]ress) L\b/g, '$1 ◀'], [/\bL (takes it|puts it|lights it)\b/g, '◀ $1'],
  [/\((M|E)\)/g, '($1)'], [/\bEsc (to|leaves)\b/g, '{B} $1'], [/\bEnter to\b/g, '{A} to'], [/\bClick or <kbd>Space<\/kbd>/g, '<kbd>{A}</kbd>'],
  [/<kbd>(E|Space|X|R|Esc)<\/kbd>/g, '<kbd>$1</kbd>'],
  [/\bPoint and click to throw\b/g, 'Aim with the right stick and press {A} to throw'], [/\bClick where you want one to go\b/g, 'Aim with the right stick'],
  [/\bD F J K, or 1 to 4, or tap the bells\b/g, 'Left, down, up and right on the D-pad, or {X} {A} {Y} {B}'],
  [/\bClick a face\b/g, 'Pick a face'], [/\bClick to\b/g, '{A} to'], [/\bClick (a|the|it|another)\b/g, 'Pick $1'], [/\bclick (a|the|it|another)\b/g, 'pick $1'],
];
const KEY: Record<string, string> = { E: 'A', Space: 'A', X: 'X', R: 'Y', Esc: 'B', M: '⧉' };

/** What a key is on a phone: a button by your thumb, or one under More (TouchControls.ts). */
const THUMB: Record<string, string> = { E: 'the prompt', Space: 'Jump', V: 'Block', G: 'Ride', Tab: 'Next target', C: 'Dive', F: 'your food', Q: 'Dodge', B: 'Pack, under More', I: 'Pack, under More', M: 'Map, under More', J: 'Journal, under More', K: 'Skills, under More', T: 'Talents, under More', P: 'Groups, under More', O: 'Friends, under More', U: 'Companions, under More', L: 'Light, under More', H: 'Sheathe, under More', N: 'Songbook, under More', Z: 'Emotes, under More', Esc: 'Menu, under More' };
const cap = (like: string, s: string) => (/^[A-Z]/.test(like) ? s[0].toUpperCase() + s.slice(1) : s);
/** A hint written for the keys, for somebody playing with their thumbs. */
export function touchWords(text: string): string {
  return text.replace(/ · (?:[A-Z]|Esc) to close\b/g, '').replace(/ · keys? \d(?: and \d)?/g, '')
    // the sea's own instructions, which name half the keyboard
    .replace(/W and S row, A and D turn(?: her)?; E by (the|any) shore (?:to step out|steps you out)(?:, Space over the side)?/g, 'The stick rows her and turns her; tap the prompt by $1 shore to step out')
    .replace(/W and S set and take in sail, A and D the helm\. F fires the broadside on the side you're looking at \(Z port, C starboard\)/g, 'The sail buttons set and take in sail, and the stick has the helm. Fire gives them the broadside on the side you’re looking at')
    .replace(/W and S, more sail and less\. A and D, the helm\./g, 'The two sail buttons, more and less. The stick has the helm.')
    .replace(/W or the up arrow hops forward, S back, A and D across/g, 'push the stick forward to hop, back to go back, and sideways to go across').replace(/\bEscape gives up\b/g, 'The button at the bottom gives up')
    .replace(/(^|[.,;·(] ?|\bor |\band )(E|Space|G|V|C|Q|L|H|Tab) to (?=[a-z])/g, (_m, before: string, k: string) => `${before}${/[a-z,;] ?$/.test(before) ? 'tap' : 'Tap'} ${THUMB[k]} to `)
    .replace(/\b(?:E, Space or click|Space, E or click|E or Space)\b/g, 'Tap').replace(/\b[Cc]lick or <kbd>Space<\/kbd>/g, '<kbd>Tap</kbd>')
    .replace(/ \((?:[A-Z]|Esc|Tab)\)/g, '').replace(/<kbd>(?:E|Space)<\/kbd>/g, '<kbd>Tap</kbd>')
    .replace(/\b([Pp]ress|[Hh]old) (Space|Enter|Tab|Esc|[A-Z])\b(?! [A-Z]{2})/g, (all, v: string, k: string) => (k === 'Enter' ? cap(v, 'tap Send') : THUMB[k] ? cap(v, `${/old/.test(v) ? 'hold' : 'tap'} ${THUMB[k]}`) : all))
    .replace(/\bL (takes|puts|lights)\b/g, 'Light, under More, $1').replace(/\bE (throws|sets|takes)\b/g, 'A tap $1').replace(/\bEsc (to|leaves)\b/g, 'Back $1')
    .replace(/\bShift to hurry\b/g, 'Run to hurry').replace(/\bW goes where you look\b/g, 'the stick takes you where you look')
    .replace(/(?<![-\w])(C|c)lick\b/g, (_m, c: string) => (c === 'C' ? 'Tap' : 'tap'));
}

/** On a phone: every window's own hints, as it's drawn, said for thumbs (the windows write theirs for a mouse). */
export function touchPanels(root: HTMLElement): void {
  const KEYED = /[Cc]lick|[Pp]ress|[Hh]old | to close|keys? \d/, fix = (n: Node) => {
    if (n.nodeType === 3) { const t = n.nodeValue ?? ''; if (KEYED.test(t)) { const say = touchWords(t); if (say !== t) n.nodeValue = say; } return; }
    if (!(n instanceof HTMLElement) || n instanceof HTMLTextAreaElement) return;
    if (n instanceof HTMLInputElement) { if (KEYED.test(n.placeholder)) n.placeholder = touchWords(n.placeholder); return; }
    n.childNodes.forEach(fix);
  };
  new MutationObserver((list) => { for (const m of list) if ((m.target as HTMLElement).closest?.('.panel')) m.addedNodes.forEach(fix); }).observe(root, { childList: true, subtree: true });
  root.querySelectorAll('.panel').forEach(fix);
}

/** This hint as it should read just now. */
export function padWords(text: string): string {
  if (!on) return typeof document !== 'undefined' && document.body.classList.contains('touch') ? touchWords(text) : text;
  for (const [a, b] of SAYS) text = text.replace(a, (_m, g1?: string) => b.replace('$1', a.source.startsWith('\\((M') || a.source.startsWith('<kbd>(') ? name(KEY[g1 ?? ''] ?? '') : g1 ?? '').replace(/\{(\w+)\}/g, (_x, k: string) => name(k)));
  return text;
}
