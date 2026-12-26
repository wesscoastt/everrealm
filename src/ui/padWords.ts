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

/** This hint as it should read just now. */
export function padWords(text: string): string {
  if (!on) return text;
  for (const [a, b] of SAYS) text = text.replace(a, (_m, g1?: string) => b.replace('$1', a.source.startsWith('\\((M') || a.source.startsWith('<kbd>(') ? name(KEY[g1 ?? ''] ?? '') : g1 ?? '').replace(/\{(\w+)\}/g, (_x, k: string) => name(k)));
  return text;
}
