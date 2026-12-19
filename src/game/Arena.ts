import * as THREE from 'three';
import { ARENA_BEAT, ARENA_FLAG, ARENA_LOST, arenaCard, arenaDef, BOUTS, nextBout, palmsFor, readWeek, type ArenaFoeType, type ArenaWeek, type Bout } from '../data/arena';
import { killXp } from '../data/pacing';
import { Enemy } from '../entities/Enemy';
import { ARENA, ARENA_BEASTS, ARENA_FIGHTERS, ARENA_FLOOR_T, arenaT } from '../world/verrum';
import type { TowerHost } from './Tower';

// A bout on the Arena of Verrum's weekly card (data/arena.ts). It is fought on the sand itself, out in
// the world: you're walked in at the Fighters' Gate, the foes come out at the Beast Gate end, and the
// crowd is the city. Win, and Daro pays; fall, or walk off the sand, and the bout is lost (you can try
// again). A group fights it together through the realm's relay (run ids "ar-<bout>"), as the tower does:
// every fighter's game has the same foes in the same order, and blows and kills are passed by place.

/** The arena needs what the tower's host gives, and nothing else. */
export type ArenaHost = Omit<TowerHost, 'floor' | 'hurt'>;

interface Fight {
  bout: Bout;
  wave: number;
  foes: Enemy[];
  /** Seconds until the next thing (the first wave, or the end). */
  wait: number;
  state: 'arrive' | 'fight' | 'won';
  /** A group's fight: the realm's run id (0 alone), the others, every foe in the order it came, blows to send. */
  id: number;
  others: { id: number; name: string }[];
  all: Enemy[];
  hits: Map<number, number>;
  sendT: number;
  party: number;
}
/** Blows passed between fighters are a share of the foe's health, in ten-thousandths (as the tower's). */
const SHARE = 10000;

export class Arena {
  fight: Fight | null = null;
  private clock = 0;
  constructor(private host: ArenaHost) {}

  /** This week on the card: what's won, and what's next. */
  week(): ArenaWeek { return readWeek(this.host.flag(ARENA_FLAG)); }
  card(): Bout[] { return arenaCard(); }
  next(): number { return nextBout(this.week()); }

  /** Walk out onto the sand for bout n (alone, or with the realm's group). */
  begin(n: number, group?: { id: number; others: { id: number; name: string }[] }): string | null {
    if (this.fight) return 'You are already on the sand.';
    const bout = this.card().find((b) => b.n === n);
    if (!bout) return 'There is no such bout on this week\'s card.';
    // (in a group the leader's place on the card is the group's)
    if (!group && n > this.next() && n <= BOUTS) return `Win bout ${this.next()} first.`;
    const party = group ? group.others.length + 1 : 1;
    this.fight = { bout, wave: 0, foes: [], wait: 4, state: 'arrive', id: group?.id ?? 0, others: group?.others ?? [], all: [], hits: new Map(), sendT: 0, party };
    if (group) this.host.system(`Onto the sand together: ${group.others.map((o) => o.name).join(', ')} and you. The bout is made up for ${party}.`);
    const at = new THREE.Vector3(ARENA_FIGHTERS.x + 0.5, ARENA.floorY, ARENA_FIGHTERS.z + 0.5);
    this.host.travel(at, -Math.PI / 2, `Bout ${n} of ${BOUTS}`, bout.name);
    return null;
  }

  /** Off the sand: the bout ends without a winner. */
  leave(why = 'You walk off the sand.'): void {
    const f = this.fight;
    if (!f) return;
    this.clear(f);
    if (f.id) this.host.net?.leaveRun(f.id);
    this.fight = null;
    this.host.system(why);
  }

  /** Every foe of the bout off the sand (and anything they called up goes with them: Game.callUp). */
  private clear(f: Fight): void {
    for (const e of f.all) if (e.alive) { e.state = 'dead'; this.host.removeEnemy(e); }
  }

  /** Where a foe comes out: the Beast Gate end of the sand, spread across it. */
  private spawn(type: ArenaFoeType, k: number): Enemy {
    const f = this.fight!;
    const def = arenaDef(type, f.party);
    const x = ARENA_BEASTS.x + (k % 2) * 3, z = ARENA_BEASTS.z + ((k % 5) - 2) * 3;
    const at = new THREE.Vector3(x + 0.5, ARENA.floorY, z + 0.5);
    const e = new Enemy(def, Math.floor(at.x), Math.floor(at.z), this.host.voxels);
    e.home.copy(at);
    e.pos.copy(at);
    e.questTag = 'arena';
    e.state = 'chase';
    this.host.addEnemy(e);
    f.all.push(e);
    return e;
  }

  private spawnWave(): void {
    const f = this.fight!, b = f.bout;
    if (b.champion) {
      f.foes = [this.spawn(b.champion, 0)];
      const d = arenaDef(b.champion, f.party);
      this.host.banner(d.name, 'The crowd is on its feet');
      return;
    }
    const wave = [...(b.waves[f.wave] ?? [])];
    // A party adds one of the wave's own to it for every fighter past the first
    for (let i = 1; i < f.party; i++) wave.push(wave[i % wave.length]);
    f.foes = wave.map((t, k) => this.spawn(t, k));
    if (b.waves.length > 1) this.host.system(`The Beast Gate goes up: wave ${f.wave + 1} of ${b.waves.length}.`);
  }

  /** Your blow on a foe of the bout: told to the rest of a group, a few times a second. */
  onPlayerHit(e: Enemy, dmg: number): void {
    const f = this.fight;
    if (!f?.id) return;
    const i = f.all.indexOf(e);
    if (i >= 0) f.hits.set(i, (f.hits.get(i) ?? 0) + dmg);
  }

  /** Another fighter's blow or kill (a kill carries the bout's number, so one from another bout is let go). */
  onEvent(from: number, k: 'hit' | 'kill' | 'room', i: number, dmg: number): void {
    const f = this.fight;
    const e = f?.all[i];
    if (!f?.id || !e || !e.alive || k === 'room') return;
    const at = this.host.remote?.(from) ?? e.pos;
    if (k === 'kill') { if (dmg !== f.bout.n) return; e.takeDamage(e.hp + 1, at, this.clock); this.host.killed?.(e); return; }
    e.takeDamage(Math.min(e.hp, Math.round((dmg / SHARE) * e.def.hp)), at, this.clock);
  }

  /** Another fighter is out (fell, or walked off). */
  onLeft(name: string): void {
    const f = this.fight;
    if (!f?.id || !f.others.some((o) => o.name === name)) return;
    f.others = f.others.filter((o) => o.name !== name);
    this.host.system(`${name} is out of the bout.${f.others.length ? '' : ' You fight on alone.'}`);
  }

  get grouped(): boolean { return !!this.fight?.id; }

  /** A foe of the bout fell. */
  onKilled(e: Enemy): void {
    const f = this.fight;
    if (!f) return;
    if (f.id) { const i = f.all.indexOf(e); if (i >= 0) { f.hits.delete(i); this.host.net?.event(f.id, 'kill', i, f.bout.n); } }
  }

  /** What the tracker says while you fight. */
  objective(): { title: string; lines: string[] } | null {
    const f = this.fight;
    if (!f) return null;
    const left = f.all.filter((e) => e.alive).length;
    const lines = [f.bout.ask];
    if (f.state === 'arrive') lines.push('The Beast Gate is about to go up');
    else if (f.state === 'fight') lines.push(`${left} on the sand${f.bout.waves.length > 1 ? ` · wave ${f.wave + 1} of ${f.bout.waves.length}` : ''}`);
    if (f.id) lines.push(f.others.length ? `With ${f.others.map((o) => o.name).join(', ')}` : 'The others are out: you fight alone');
    lines.push('Walk off the sand to give up the bout');
    return { title: `The Arena of Verrum · bout ${f.bout.n}: ${f.bout.name}`, lines };
  }

  update(dt: number): void {
    this.clock += dt;
    const f = this.fight;
    if (!f) return;
    if (f.state === 'won') { if ((f.wait -= dt) <= 0) this.fight = null; return; }
    if (this.host.dead()) { this.lose('You are carried off the sand.'); return; }
    // Off the sand (out through the Fighters' Gate, or over the podium wall): the bout is given up
    const P = this.host.player();
    if (arenaT(P.x, P.z) > ARENA_FLOOR_T + 0.06 || P.y > ARENA.floorY + 6) { this.lose('You walk off the sand. The crowd whistles.'); return; }
    if (f.id && (f.sendT -= dt) <= 0) {
      f.sendT = 0.25;
      for (const [i, dmg] of f.hits) { const e = f.all[i]; if (e) this.host.net?.event(f.id, 'hit', i, Math.max(1, Math.round((dmg / e.def.hp) * SHARE))); }
      f.hits.clear();
    }
    if (f.state === 'arrive') { if ((f.wait -= dt) <= 0) { f.state = 'fight'; this.host.sfx('bell'); this.spawnWave(); } return; }
    // (a champion's own calls come and go with the champion: the bout is won when it falls)
    const champ = f.bout.champion ? f.all[0] : null;
    if (champ ? champ.alive : f.foes.some((e) => e.alive)) return;
    if (!f.bout.champion && f.wave < f.bout.waves.length - 1) { f.wave++; this.spawnWave(); return; }
    this.won();
  }

  private won(): void {
    const f = this.fight!;
    this.clear(f);
    const n = f.bout.n, w = this.week(), first = !(w.won & (1 << (n - 1)));
    const now: ArenaWeek = { ...w, won: w.won | (1 << (n - 1)) };
    const level = this.host.level?.() ?? 50;
    // A bout is worth what its foes would be in the open, and a little over for the crowd
    const worth = f.all.reduce((s, e) => s + (e.def.elite ? 6 : 1), 0);
    const xp = Math.round(killXp(level) * worth * (first ? 1.5 : 0.3)), marks = first ? 20 + n * 10 : 5 + n * 2;
    const palms = first ? palmsFor(n) : 0;
    this.host.reward(xp, marks, Array<string>(palms).fill('arena_palm'), first
      ? `Bout ${n} won: ${palms} palm${palms > 1 ? 's' : ''} from Corvin Daro, and ${marks} marks`
      : `Bout ${n} won again, for the crowd: ${marks} marks`);
    if (nextBout(now) > BOUTS && !now.full) {
      now.full = true;
      this.host.reward(0, 150, ['arena_palm', 'arena_palm'], 'The whole card won this week: two palms more from Daro, and 150 marks. The city will be talking about you in the baths.');
    }
    this.host.setFlag(ARENA_FLAG, now);
    this.host.setFlag(ARENA_BEAT, n);
    this.host.sfx(n === BOUTS ? 'levelUp' : 'discover');
    this.host.banner(`Bout ${n} won`, n < BOUTS ? `Next on the card: ${this.card()[n].name}` : 'The champion is down. The whole city heard it.');
    f.state = 'won'; f.wait = 3;
    if (f.id) this.host.net?.leaveRun(f.id);
    f.id = 0;
  }

  /** Lost: fell, or walked off. */
  private lose(why: string): void {
    const f = this.fight!;
    this.host.sfx('fail');
    this.host.setFlag(ARENA_LOST, f.bout.n);
    if (f.id && f.others.length) this.host.system(`You're out of the bout; ${f.others.map((o) => o.name).join(', ')} fight on.`);
    this.leave(`${why} Bout ${f.bout.n} is lost. Corvin Daro will put you on again whenever you like.`);
  }
}
