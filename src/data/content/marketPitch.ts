import type { DialogueTree, GameApi } from '../../game/api';
import type { RegionContent } from './types';

// The clerk of the Charter Market, who lets the empty pitches by the week (data/pitches.ts; owner 2026-12-03 on
// owning a business, "yes do both"). He comes over when you stand at one: take it, pay on it, set out your goods,
// or give it up. The letting is game/Game.ts (pitchRent, pitchGive, pitchStock); the book is server/pitches.mjs.

const v = (g: GameApi) => g.pitchView?.() ?? null;
const weeks = (n: number) => (n === 1 ? 'a week' : `${n} weeks`);

const pitch: DialogueTree = {
  start: (g) => (v(g)?.mine ? 'mine' : 'free'),
  nodes: {
    free: {
      text: (g) => {
        const p = v(g);
        if (!p) return 'Nothing to let here.';
        if (!p.online) return 'The market book is kept in Ansbury, and you\'re not in it today. Come back when you are.';
        if (p.holder) return `That one's ${p.holder}'s. Browse it, by all means.`;
        if (p.other) return `You've got ${p.other} already. One pitch to a trader, or the whole county would want two.`;
        return `This one's free: ${p.name}. ${p.rent} marks a week, paid ahead, up to four. Put out what you like at your own prices, and folk buy while you're off doing whatever it is you do. The Charter takes no cut. The rent is the Charter's cut.`;
      },
      options: [
        { text: (g) => `Let me have it for a week (${v(g)?.rent ?? 0} marks).`, cond: (g) => { const p = v(g); return !!p?.online && !p.holder && !p.other; }, effect: (g) => g.pitchRent?.(1) },
        { text: (g) => `Two weeks (${(v(g)?.rent ?? 0) * 2} marks).`, cond: (g) => { const p = v(g); return !!p?.online && !p.holder && !p.other; }, effect: (g) => g.pitchRent?.(2) },
        { text: (g) => `Four weeks (${(v(g)?.rent ?? 0) * 4} marks).`, cond: (g) => { const p = v(g); return !!p?.online && !p.holder && !p.other; }, effect: (g) => g.pitchRent?.(4) },
        { text: 'What happens when the time runs out?', next: 'how' },
        { text: 'Not today.' },
      ],
    },
    how: {
      text: 'Then the pitch goes back on the board and whatever\'s on it goes back to you. Nothing lost. Pay on before then if you want to keep it. I\'m here most days, and when I\'m not, the board knows what you owe.',
      next: 'free',
    },
    mine: {
      text: (g) => {
        const p = v(g);
        if (!p) return 'Nothing to let here.';
        return `Your pitch. Paid for ${p.days} more ${p.days === 1 ? 'day' : 'days'}.${p.ahead ? '' : " That's as far ahead as the book goes."} What can I do for you?`;
      },
      options: [
        { text: 'I\'ll see to my goods.', effect: (g) => g.pitchStock?.() },
        { text: (g) => `Pay another week (${v(g)?.rent ?? 0} marks).`, cond: (g) => (v(g)?.ahead ?? 0) >= 1, effect: (g) => g.pitchRent?.(1) },
        { text: (g) => `Pay as far ahead as I can (${weeks(v(g)?.ahead ?? 0)}, ${(v(g)?.rent ?? 0) * (v(g)?.ahead ?? 0)} marks).`, cond: (g) => (v(g)?.ahead ?? 0) >= 2, effect: (g) => g.pitchRent?.(v(g)?.ahead ?? 1) },
        { text: 'I\'m giving it up.', next: 'give' },
        { text: 'Nothing, thanks.' },
      ],
    },
    give: {
      text: 'No refunds on the rent, mind. Your goods come back to you either way.',
      options: [
        { text: 'Give it up.', effect: (g) => g.pitchGive?.() },
        { text: 'I\'ll keep it after all.', next: 'mine' },
      ],
    },
  },
};

export const MARKET_PITCH_CONTENT: RegionContent = { id: 'marketPitch', dialogue: { pitch_let: pitch } };
