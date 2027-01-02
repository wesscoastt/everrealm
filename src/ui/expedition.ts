import { HEART_MOST, SUPPLIES, wages, type CrewId, type SupplyId } from '../data/expeditions';
import type { Expeditions } from '../game/Expeditions';
import { drawFace } from './skin';
import type { Appearance } from '../entities/humanoid';

// The crate that Mrs Tripp does business on (game/Expeditions.ts): somewhere to go, three people to take, and what to carry, all on one page, with what it comes to at
// the bottom. What you've picked is kept until you've gone, so that you can put it down and have a think.

type View = ReturnType<Expeditions['view']>;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const pick: { place: string | null; crew: CrewId[]; sup: Record<SupplyId, number>; look: CrewId | null } = { place: null, crew: [], sup: { food: 2, rope: 1, oil: 1, bandage: 1, biscuits: 1 }, look: null };

export function renderExpedition(body: HTMLElement, foot: HTMLElement, v: View, look: (id: string) => Appearance | null, sfx: (n: 'click' | 'error') => void, go: (id: string, crew: CrewId[], sup: Record<SupplyId, number>) => void): void {
  const again = () => { const at = body.scrollTop, on = (document.activeElement as HTMLElement | null)?.dataset.k; renderExpedition(body, foot, v, look, sfx, go); body.scrollTop = at; if (on) body.querySelector<HTMLElement>(`[data-k="${on}"]`)?.focus(); };
  const open = v.places.filter((p) => p.state === 'ok'); if (!pick.place || !open.some((p) => p.e.id === pick.place)) pick.place = (open.find((p) => !p.been) ?? open[open.length - 1])?.e.id ?? null;
  const place = v.places.find((p) => p.e.id === pick.place), used = Object.values(pick.sup).reduce((a, b) => a + b, 0), cost = wages(pick.crew, pick.sup), shown = pick.look ?? pick.crew[pick.crew.length - 1] ?? 'cleeve', S = v.crew.find((q) => q.c.id === shown)!;
  body.innerHTML = `<div class="exp-cols"><section class="exp-where"><h4>Where to</h4>${v.places.map(({ e, state, been }) => `<button data-k="p-${e.id}" data-place="${e.id}" class="${e.id === pick.place ? 'on' : ''}" ${state === 'ok' ? '' : 'disabled'}><b>${esc(state === 'before' ? 'Somewhere else' : e.name)}</b><span>${state === 'before' ? 'One thing at a time' : `${esc(e.where)}, level ${e.level}`}</span>${been ? '<i>Been</i>' : ''}</button>`).join('')}</section>
    <section class="exp-who"><h4>Who’s coming<small>${pick.crew.length} of 3</small></h4><div class="exp-faces">${v.crew.map(({ c }) => `<button data-k="c-${c.id}" data-crew="${c.id}" class="${pick.crew.includes(c.id) ? 'on' : ''}" aria-pressed="${pick.crew.includes(c.id)}"><canvas width="48" height="48"></canvas><b>${esc(c.short)}</b><span>${c.wage} marks</span></button>`).join('')}</div>
      <div class="exp-say"><b>${esc(S.c.name)}<small>${esc(S.c.trade)}</small></b><p class="good">${esc(S.c.good)}</p><p class="bad">${esc(S.c.bad)}</p></div></section></div>
    ${place ? `<p class="exp-brief">${esc(place.been ? 'You’ve been. It’ll still be there. Half the money, and you’ll meet different things on the way.' : place.e.brief)}</p>` : ''}
    <section class="exp-bags"><h4>What to carry<small class="${used > v.load ? 'over' : ''}">${used} of ${v.load}</small></h4><div class="exp-load">${Array.from({ length: v.load }, (_, i) => `<i class="${i < used ? 'on' : ''}"></i>`).join('')}</div>
      <div class="exp-sup">${(Object.keys(SUPPLIES) as SupplyId[]).map((s) => `<div><b>${esc(SUPPLIES[s].name)}</b><small>${SUPPLIES[s].price} marks. ${esc(SUPPLIES[s].what)}</small><span><button data-k="l-${s}" data-less="${s}" aria-label="Fewer" ${pick.sup[s] ? '' : 'disabled'}>−</button><em>${pick.sup[s]}</em><button data-k="m-${s}" data-more="${s}" aria-label="More" ${used < v.load ? '' : 'disabled'}>+</button></span></div>`).join('')}</div></section>`;
  body.querySelectorAll<HTMLElement>('[data-place]').forEach((b) => b.addEventListener('click', () => { pick.place = b.dataset.place!; sfx('click'); again(); }));
  body.querySelectorAll<HTMLElement>('[data-crew]').forEach((b) => {
    const id = b.dataset.crew as CrewId, l = look('ex_' + id), c = b.querySelector('canvas')!; if (l) drawFace(c, l);
    b.addEventListener('click', () => { pick.look = id; if (pick.crew.includes(id)) pick.crew = pick.crew.filter((q) => q !== id); else if (pick.crew.length < 3) pick.crew.push(id); else { sfx('error'); again(); return; } sfx('click'); again(); });
  });
  body.querySelectorAll<HTMLElement>('[data-less]').forEach((b) => b.addEventListener('click', () => { pick.sup[b.dataset.less as SupplyId]--; sfx('click'); again(); }));
  body.querySelectorAll<HTMLElement>('[data-more]').forEach((b) => b.addEventListener('click', () => { pick.sup[b.dataset.more as SupplyId]++; sfx('click'); again(); }));
  const why = v.going ? 'You’re already on one' : !pick.place ? `You’ll want to be level ${v.places[0].e.level}` : pick.crew.length < 3 ? `Choose ${3 - pick.crew.length === 1 ? 'one more' : ['', '', 'two more', 'three people'][3 - pick.crew.length]}` : cost > v.marks ? `You’ve ${v.marks.toLocaleString()} marks` : pick.sup.food < 2 && !(pick.crew.includes('anstey') && pick.sup.food === 1) ? 'That’s not much food. It’s two nights' : `They’ll set off with a good heart. It goes up to ${HEART_MOST}`, ready = !v.going && !!pick.place && pick.crew.length === 3 && cost <= v.marks;
  foot.innerHTML = `<span>${esc(why)}.</span><button class="btn exp-go" ${ready ? '' : 'disabled'}>Set off. ${cost} marks</button>`; foot.querySelector('.exp-go')!.addEventListener('click', () => { if (!ready) return; go(pick.place!, [...pick.crew], { ...pick.sup }); pick.crew = []; pick.place = null; });
}

/** The dark comes down, with a line on it; what has to be moved is moved behind it; and it goes up. */
export function curtain(text: string, mid: () => void): void {
  const d = document.createElement('div'); d.className = 'exp-curtain'; d.innerHTML = `<p>${esc(text)}</p>`; (document.querySelector('#ui') ?? document.body).append(d); requestAnimationFrame(() => d.classList.add('on'));
  setTimeout(() => { mid(); setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 700); }, 900); }, 700);
}
