import type { RegionContent } from './types';

// X. WHAT THE CHARTER OWES, staged (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the opening chapters were
// "very boring"; the main story should play like GW2's and ESO's): the sitting opens in front of you. The Speaker
// calls it; Hilda speaks for the tender; Joan answers her; Sela says the one thing she came down the hill to say;
// then the Speaker asks who speaks against, and you go up. What you can show her after that, and who backs it, is
// in story.ts (rhosyn): each piece of evidence you carry opens its own exchange.

// The keep steps in Ansbury (data/npcs.ts A), literal: importing it from here makes a cycle
const A = { cx: 820, cz: 300 };
const RHOSYN: [number, number] = [A.cx + 0.5, A.cz + 12.5];
const HILDA_UP: [number, number] = [A.cx - 2.5, A.cz + 15.5];

export const SITTING_SCENES: RegionContent = {
  id: 'sittingScenes',
  scenes: [
    {
      id: 'n10Open', at: RHOSYN, r: 20, when: (g) => g.stage('storySitting') === 'sitting',
      beats: [
        { who: 'rhosyn', anim: 'talk', say: 'Quiet, please. The Charter sits.' },
        { who: 'rhosyn', anim: 'talk', say: 'The question is the tender for the crystal under the Glass Kirk. Harrowgate and Daughters will speak for it first.' },
        { who: 'maren', to: HILDA_UP, face: RHOSYN, anim: 'talk', say: 'Forty thousand marks. That is what this Charter owes, and why every cart on the Turnpike pays a mark more than it should.' },
        { who: 'maren', anim: 'talk', say: 'We will take that debt off your hands. All of it. For a few feet of rock on a hill nobody goes up.' },
        { who: 'maren', face: 'joanSitting', anim: 'talk', say: 'My sister will tell you it\'s dangerous. My sister has been telling people things are dangerous since she was nine.' },
        { who: 'joanSitting', face: 'maren', anim: 'talk', say: 'And since I was nine, I\'ve been right about it.' },
        { who: 'rhosyn', face: 'joanSitting', anim: 'talk', say: 'Miss Harrowgate. The other one. Do you speak against your own company\'s tender?' },
        { who: 'joanSitting', face: RHOSYN, anim: 'talk', say: 'I speak against thirty feet. I\'d take ten, with my hand on it. I\'ll say why when it\'s my turn.' },
        { who: 'selaSitting', face: RHOSYN, anim: 'talk', say: 'I came down the hill for the first time in six years to say one thing. The floor isn\'t rock. It\'s a lid. Please remember that when you vote.' },
        { who: 'maren', face: 'selaSitting', anim: 'idle', wait: 2.4 },
        { who: 'rhosyn', face: 'you', anim: 'talk', say: 'Thank you, Keeper. Anyone else who speaks against comes up to the steps and says it to me.' },
      ],
    },
  ],
};
