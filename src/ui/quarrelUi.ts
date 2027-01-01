import type { QuarrelView } from '../game/Quarrel';

// The Quarrel's page in the Group Finder (game/Quarrel.ts runs the match; the score across the top is its own).
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function quarrelPage(v: QuarrelView): string {
  const go = v.state === 'in' ? '<button class="btn ghost" data-qr="leave">Walk off the field</button>'
    : v.state === 'wait' ? `<button class="btn ghost" data-qr="leave">Take your name off</button>`
      : `<button class="btn" data-qr="join"${v.why ? ` disabled title="${esc(v.why)}"` : ''}>Put your name down</button>`;
  const note = v.state === 'in' ? 'You’re in a match now.' : v.state === 'wait' ? `Your name’s down. The match starts in ${v.secs} seconds, or sooner if ten players turn up.` : v.why ? esc(v.why)
    : v.online ? 'Other players go in first, and the village makes up the numbers. If you’re in a group, they’re asked along.' : 'You’re offline, so it’s you and the village.';
  const row = (k: string, n: string | number) => `<div class="gf-boss"><div><b>${k}</b></div><span class="gf-when">${n}</span></div>`;
  return `<div class="gf-card gf-wide"><h5>The Quarrel<small>Nether Quarrel, in Hagworm Wood · five a side · about five minutes · any level</small></h5>
    <p>The Uppers and the Downers have fought over the same field for two hundred years. There are three posts on it: the Pound, the Cart and the Mill. Stand by a post to take it, and it pays your side a point a second. Putting somebody on their back is worth five. First side to four hundred wins.</p>
    <div class="gf-meta">Everybody hits as hard as everybody else, whatever their level. Nobody dies, and nothing’s lost. ${v.paid ? 'You’ve had today’s first win; matches still pay.' : 'Your first win each day pays a good deal more.'}</div>
    <div class="gf-go">${go}</div><div class="gf-meta">${note}</div></div>
    <div class="gf-card gf-bosses"><h5>Your record<small>Wat Sibley’s slate</small></h5>${row('Matches', v.played)}${row('Won', v.played ? `${v.won} (${Math.round((v.won / v.played) * 100)}%)` : 0)}${row('Put on their backs', v.kos)}${row('Posts taken', v.posts)}</div>`;
}
