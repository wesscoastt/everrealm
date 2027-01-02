import type { Appearance } from '../entities/humanoid';
import type { FamilyView } from '../game/Families';
import { drawFace } from './skin';
import './families.css';

// A family's tree, drawn on a journal page. Everybody has a place on it from the data (a column and a row), so the lines never have to guess.

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const el = (c: string, h = ''): HTMLElement => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; return e; };

export function familyTree(f: FamilyView): HTMLElement {
  const t = el('fam-tree', `<div class="fam-head"><h5>${esc(f.name)}</h5><span>${esc(f.seat)}</span></div>`), rows = Math.max(...f.people.map((p) => p.row)) + 1, W = 320, tall = rows > 3, ROW = tall ? 71 : 92, FACE = tall ? 18 : 23;
  // (four generations have to fit on a page that three fill)
  if (tall) t.classList.add('tall');
  const box = el('fam-box'); box.style.cssText = `position:relative;height:${rows * ROW}px;max-width:420px;margin:8px auto 0`;
  const at = new Map(f.people.map((p) => [p.key, { x: p.col * W, y: p.row * ROW + FACE }])), paths: string[] = [];
  for (const p of f.people) {
    const me = at.get(p.key)!;
    if (p.with && at.has(p.with)) { const o = at.get(p.with)!; paths.push(`<path class="${p.wed ? 'wed' : ''}" d="M${Math.min(me.x, o.x) + FACE} ${me.y}H${Math.max(me.x, o.x) - FACE}"/>`); }
    if (p.of?.length) { const all = p.of.map((k) => at.get(k)).filter((q): q is { x: number; y: number } => !!q), near = Math.max(...all.map((q) => q.y)), ps = all.filter((q) => q.y === near); if (ps.length) { const x = ps.reduce((s, q) => s + q.x, 0) / ps.length, y = ps[0].y, mid = me.y - FACE - (tall ? 6 : 9); paths.push(`<path d="M${x} ${ps.length > 1 ? y : y + FACE + (tall ? 25 : 29)}V${mid}H${me.x}V${me.y - FACE}"/>`); } }
  }
  box.innerHTML = `<svg viewBox="0 0 ${W} ${rows * ROW}" preserveAspectRatio="none">${paths.join('')}</svg>`;
  for (const p of f.people) {
    const d = el(`fam-one${p.gone ? ' gone' : ''}${p.known ? '' : ' unmet'}${p.fresh ? ' new' : ''}${p.known && !p.look ? ' bare' : ''}`, `${p.known && p.look ? '<canvas width="46" height="46"></canvas>' : `<i class="fam-blank">${p.known || p.gone ? esc(p.name.charAt(0)) : '?'}</i>`}<b>${esc(p.known || p.gone ? p.name : 'Not met')}</b><span>${esc(p.known || p.gone ? p.role : p.hint)}</span>`);
    d.style.left = `${p.col * 100}%`; d.style.top = `${p.row * ROW}px`; const c = d.querySelector('canvas'); if (c && p.look) drawFace(c, p.look as Appearance);
    box.append(d);
  }
  t.append(box); return t;
}
/** What's said of them, as much as goes on the facing page: the latest first, and then who they are, and then the people you've met. */
export function familyWords(f: FamilyView): HTMLElement {
  const d = el('fam-say'), news: string[] = [], about: string[] = [], who: string[] = []; let room = 660;
  const put = (to: string[], text: string, html: string, extra: number): void => { if (text.length + extra > room) return; room -= text.length + extra; to.push(html); };
  const item = (n: FamilyView['news'][number]) => put(news, n.text, `<div class="fam-news"><b>${esc(n.when)}</b>${esc(n.text)}</div>`, 70), para = (p: string) => put(about, p, `<p>${esc(p)}</p>`, 30);
  if (f.news[0]) item(f.news[0]); if (f.about[0]) para(f.about[0]); f.news.slice(1).forEach(item); f.about.slice(1).forEach(para);
  const left = f.left ? `<p><i>${f.left === 1 ? 'There’s one of them' : `There are ${f.left} of them`} you haven’t talked to.</i></p>` : ''; if (left) room -= 60;
  for (const p of f.people) if (p.known && p.say) put(who, p.say, `<p class="who"><b>${esc(p.name)}.</b> ${esc(p.say)}</p>`, 40);
  d.innerHTML = `<h5 class="feat-group">${esc(f.name)}</h5>` + news.join('') + about.join('') + who.join('') + left; return d;
}
