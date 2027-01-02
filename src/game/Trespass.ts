import type * as THREE from 'three';
import type { Known } from '../data/regulars';

// In somebody's house at night (docs/LIVING_WORLD.md, milestone 3: crime). They went to bed (game/Evenings.ts), and you've let yourself in. They wake, they
// ask, they say it again, and then they shout for the watch. Creep, and they're slower to wake. A friend only wants to know if you've eaten.

export interface TrespassHost {
  /** Whose house you're standing in, with them asleep in it. */ whose(): { id: string; name: string; at: THREE.Vector3 } | null;
  known(id: string): Known; sneaking(): boolean; hush(): boolean; /** Where an errand of yours has sent you. */ errand(): boolean;
  say(at: THREE.Vector3, text: string): void; system(t: string): void; /** On the town's book. */ crime(at: THREE.Vector3): void; sfx(): void;
}
const WAKE = ['Who’s there?', 'Is that the cat?', 'Hello? Is somebody down there?', 'If that’s you, Father, you’re dead. Go back.', 'I can hear breathing. It isn’t mine.'];
const WARN = ['I’ve got a poker! I’ve not, but I’ll find one!', 'That’s the front door over there. You know where it is, you’ve just used it.', 'There’s nothing worth having! I’ve looked!', 'I’m coming down, and I’m not dressed! Think about that!'];
const SHOUT = ['WATCH! There’s somebody in my kitchen!', 'Thieves! THIEVES! One of them, anyway!', 'Right! Window’s open! WATCH!'];
const PAL = ['Oh, it’s you. At this hour? There’s bread if you want it.', 'I thought you were a burglar. Shut the door, you’re letting the night in.', 'Is that you? Sit down, if you’re stopping. Quietly.', 'You could knock. Nobody minds if you knock.'];
const SORRY = ['And stay out!', 'Good. And wipe your feet, next time you break in.', 'I’ll know you again! I won’t, it’s dark!'];
const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

export class Trespass {
  private t = 0; private stage = 0; private who = ''; private at: THREE.Vector3 | null = null; private look = 0; private told = false; private done = new Map<string, number>(); private now = 0;
  constructor(private readonly h: TrespassHost) {}
  update(dt: number): void {
    this.now += dt; if ((this.look += dt) < 0.3) return; const step = this.look; this.look = 0;
    const w = this.h.hush() || this.h.errand() ? null : this.h.whose();
    if (!w || w.id !== this.who) { if (this.who && !w && (this.stage === 1 || this.stage === 2) && this.at && !this.h.hush()) this.h.say(this.at, pick(SORRY)); this.who = w?.id ?? ''; this.at = w?.at ?? null; this.t = 0; this.stage = 0; if (!w) return; }
    if ((this.done.get(w.id) ?? 0) > this.now) return; this.t += step * (this.h.sneaking() ? 0.35 : 1);
    if (this.stage === 0 && this.t > 3) { if (this.h.known(w.id) >= 2) { this.h.say(w.at, pick(PAL)); this.stage = 4; this.done.set(w.id, this.now + 240); return; } this.stage = 1; this.h.say(w.at, pick(WAKE)); this.h.sfx(); if (!this.told) { this.told = true; this.h.system(`You’re in ${w.name}’s house, and it’s the middle of the night. Go out the way you came in, before they call the watch.`); } }
    else if (this.stage === 1 && this.t > 10) { this.stage = 2; this.h.say(w.at, pick(WARN)); }
    else if (this.stage === 2 && this.t > 18) { this.stage = 3; this.h.say(w.at, pick(SHOUT)); this.done.set(w.id, this.now + 180); this.h.crime(w.at); }
  }
}
