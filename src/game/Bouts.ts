import { Enemy } from '../entities/Enemy';
import { ENEMIES, type EnemyDef } from '../data/gameplay';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Rival } from './War';
import * as THREE from 'three';

// THE ARENA AT VERANDAH, as you're in it: one player against another, or two against two, with everybody else watching from the steps.
// The realm runs the match (server/arena.mjs): who's in it, who's yielded, the clock. This puts you on the sand, stands the other side in
// front of you as something you can hit, sends your blows to them and takes theirs off you. Nobody dies of it, nothing is lost, and a win
// is worth a line in your book and nothing you could use.

/** The sand (world/mclandArea.ts: the owner's own building), the gate below it where challenges get made, and a place on the steps. */
export const SAND = { x0: -3272, x1: -3249, z0: 2260, z1: 2285, y: 41 };
export const ARENA_GATE = { x: -3205.5, y: 31, z: 2272.5 };
const STEPS = { x: -3246.5, y: 44, z: 2266.5 };
const MID = { x: -3260.5, z: 2272.5 }, NEAR = 75;
/** The most one blow can take, as a share of a life. */
const MOST = 0.35;

export interface BoutHost {
  voxels: VoxelWorld;
  at(): THREE.Vector3; alive(): boolean; online(): boolean; me(): number; busy(): boolean;
  hp(): number; heal(): void; lock(on: boolean): void;
  /** Put down somewhere, off your horse and with nothing half done. */
  place(x: number, y: number, z: number, yaw: number): void;
  rivals(): Rival[]; send(m: { t: string } & Record<string, unknown>): void;
  hurt(share: number, from: Enemy): void;
  addEnemy(e: Enemy): void; removeEnemy(e: Enemy): void;
  ask(text: string, yes: () => void, no: () => void, secs: number): void;
  system(t: string): void; banner(t: string, s: string): void; sound(n: 'quest' | 'fail' | 'bell' | 'levelUp' | 'click'): void;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void; persist(): void;
}
interface Board { id: number; mode: string; sides: number[][]; names: Record<string, string>; hp: Record<string, number>; down: number[]; heard: number }

export class Bouts {
  /** The match you're fighting in: your side, when it begins, and where you were standing when it was called. */
  private mine: { id: number; side: number; sides: number[][]; names: Record<string, string>; wait: number; said: number; back: THREE.Vector3; yielded: boolean } | null = null;
  private board: Board | null = null;
  private foes = new Map<number, Enemy>();
  private told = 0;
  private clock = 0;
  constructor(private h: BoutHost) {}

  /** In a match, or about to be. */
  get fighting(): boolean { return !!this.mine; }
  /** Near enough to challenge somebody, or to watch. */
  near(x: number, z: number): boolean { return Math.hypot(x - MID.x, z - MID.z) < NEAR; }
  /** The challenges you could make to a player standing there. */
  challenges(id: number, x: number, z: number): { label: string; act: () => void }[] {
    const P = this.h.at(); if (this.mine || !this.h.online() || !this.near(P.x, P.z) || !this.near(x, z)) return [];
    return [
      { label: 'Challenge to a duel', act: () => this.h.send({ t: 'pvpChallenge', to: id, mode: '1v1' }) },
      { label: 'Challenge, two against two', act: () => this.h.send({ t: 'pvpChallenge', to: id, mode: '2v2' }) },
    ];
  }

  message(m: Record<string, unknown>): void {
    if (m.t === 'pvpNo') { this.h.system(String(m.why ?? 'No.')); this.h.sound('fail'); }
    else if (m.t === 'pvpInvite') {
      const from = Number(m.from), who = String(m.name ?? 'Somebody'), pal = Array.isArray(m.with) ? m.with.map(String).join(' and ') : '';
      const no = () => this.h.send({ t: 'pvpAnswer', from, yes: false });
      if (this.mine || this.h.busy()) { no(); return; }
      this.h.sound('bell');
      this.h.ask(m.mode === '2v2' ? `${who} and ${pal} challenge the two of you, here on the Arena’s sand. Will you fight?` : `${who} challenges you to a duel on the Arena’s sand. Will you fight?`, () => this.h.send({ t: 'pvpAnswer', from, yes: true }), no, 55);
    } else if (m.t === 'pvpStart') this.start(m);
    else if (m.t === 'pvpHurt') {
      const e = this.foes.get(Number(m.from)), p = Number(m.power);
      if (e && this.mine && !this.mine.yielded && this.mine.wait <= 0 && p > 0) this.h.hurt(Math.min(MOST, p), e);
    } else if (m.t === 'pvpBoard') this.board = { id: Number(m.id), mode: String(m.mode), sides: m.sides as number[][], names: (m.names ?? {}) as Record<string, string>, hp: (m.hp ?? {}) as Record<string, number>, down: (m.down ?? []) as number[], heard: this.clock };
    else if (m.t === 'pvpEnd') this.end(Number(m.id), Number(m.won), String(m.why ?? ''));
  }

  private start(m: Record<string, unknown>): void {
    const sides = m.sides as number[][], side = Number(m.side), i = Math.max(0, sides[side]?.indexOf(this.h.me()) ?? 0), n = sides[side]?.length ?? 1;
    this.mine = { id: Number(m.id), side, sides, names: (m.names ?? {}) as Record<string, string>, wait: Number(m.at) || 5, said: 99, back: this.h.at().clone(), yielded: false };
    if (!this.h.alive()) { this.yield(); return; }
    // (either end of the sand, facing down it; partners stand side by side)
    this.h.place(MID.x + (n > 1 ? (i ? 3 : -3) : 0), SAND.y, side ? 2282 : 2263, side ? Math.PI : 0);
    this.h.heal(); this.h.lock(true); this.told = 0; this.h.sound('bell');
    this.h.banner(sides[1 - side].map((id) => this.mine!.names[id] ?? '?').join(' and '), n > 1 ? 'Two against two. It’s over when both of one side have yielded.' : 'First to yield loses.');
  }

  /** You've had enough: the realm's told, and you stand where you are till it's over. */
  private yield(): void {
    if (!this.mine || this.mine.yielded) return;
    this.mine.yielded = true; this.h.send({ t: 'pvpYield' });
    if (this.mine.sides[this.mine.side].length > 1) this.h.system('You yield. Your partner fights on.');
  }
  /** Put down on the sand: you yield instead. True if that's what happened. */
  onPlayerDown(): boolean { if (!this.mine) return false; this.yield(); return true; }

  private end(id: number, won: number, why: string): void {
    const b = this.board, m = this.mine;
    if (b?.id === id) this.board = null;
    if (m?.id !== id) {
      const s = b?.id === id ? b.sides[won] : null; if (s) this.h.system(`${s.map((x) => b!.names[x] ?? '?').join(' and ')} won it${why ? ` (${why === 'time' ? 'on time' : 'the other side ' + why})` : ''}.`);
      return;
    }
    this.mine = null; this.clear(); this.h.lock(false); this.h.heal();
    const win = won === m.side, them = m.sides[1 - m.side];
    this.h.setFlag('n:bouts', Number(this.h.flag('n:bouts') ?? 0) + 1);
    if (win) { this.h.setFlag('n:boutsWon', Number(this.h.flag('n:boutsWon') ?? 0) + 1); for (const x of them) this.h.setFlag('bout:beat:' + (m.names[x] ?? x), 1); }
    this.h.place(m.back.x, m.back.y, m.back.z, 0);
    this.h.banner(win ? 'You won' : 'You lost', why === 'time' ? 'Time was called, and it went to whoever had more left.' : why ? `${win ? 'They' : 'Your side'} ${why}.` : win ? 'They’ve yielded. The steps heard it.' : 'Nothing’s broken, and nothing’s lost.');
    this.h.sound(win ? 'levelUp' : 'quest'); this.h.persist();
  }
  private clear(): void { for (const e of this.foes.values()) this.h.removeEnemy(e); this.foes.clear(); }

  update(dt: number): void {
    this.clock += dt;
    if (this.board && this.clock - this.board.heard > 8) this.board = null;
    const m = this.mine; if (!m) return;
    if (!this.h.online()) { this.mine = null; this.clear(); this.h.lock(false); this.h.heal(); this.h.place(m.back.x, m.back.y, m.back.z, 0); this.h.system('The realm’s gone quiet. The bout’s off.'); return; }
    if (m.wait > 0) {
      m.wait -= dt; this.h.lock(true); const s = Math.ceil(m.wait);
      if (s !== m.said && s > 0 && s <= 3) { m.said = s; this.h.system(`${s}…`); this.h.sound('click'); }
      if (m.wait <= 0) { this.h.lock(false); this.h.sound('bell'); this.h.banner('Fight', ''); }
    }
    const seen = new Set<number>();
    for (const r of this.h.rivals()) {
      if (!m.sides[1 - m.side].includes(r.id) || this.board?.down.includes(r.id)) continue;
      seen.add(r.id); let e = this.foes.get(r.id);
      if (!e) {
        // (as in the war, game/War.ts: they stand in the fight as a foe does, so everything you know how to do works on them)
        const def = { ...ENEMIES['wcserj' as keyof typeof ENEMIES], name: r.name, anchored: true, rival: r.id, elite: false, role: undefined, loot: [], xp: 0, marks: [0, 0], respawn: 99999 } as EnemyDef;
        e = new Enemy(def, Math.floor(r.x), Math.floor(r.z), this.h.voxels); e.questTag = 'rival'; this.foes.set(r.id, e); this.h.addEnemy(e);
      }
      e.pos.set(r.x, r.y, r.z); e.home.copy(e.pos); e.model.root.visible = false;
      const f = this.board?.hp[r.id]; if (f !== undefined) e.hp = Math.max(1, e.def.hp * f);
    }
    for (const [id, e] of [...this.foes]) if (!seen.has(id)) { this.h.removeEnemy(e); this.foes.delete(id); }
    if (!m.yielded && (this.told -= dt) <= 0) { this.told = 0.5; this.h.send({ t: 'pvpHp', frac: Math.round(Math.max(0, Math.min(1, this.h.hp())) * 100) / 100 }); }
  }
  /** Your blow on whoever's opposite: sent to them as a share of a life, and none of it taken here. */
  beforeHit(e: Enemy, dmg: number): number {
    const id = e.def.rival; if (id === undefined || this.foes.get(id) !== e) return dmg;
    if (this.mine && !this.mine.yielded && this.mine.wait <= 0) this.h.send({ t: 'pvpHit', to: id, power: Math.min(MOST, Math.round((dmg / e.def.hp) * 550) / 1000) });
    return 0;
  }

  /** Up to the steps to watch, or back down to the gate. */
  walk(to: 'steps' | 'gate'): void { if (this.mine) return; const p = to === 'steps' ? STEPS : ARENA_GATE; this.h.place(p.x, p.y, p.z + (to === 'gate' ? 2 : 0), to === 'steps' ? -Math.PI / 2 : 0); }
  candidates(p: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    if (this.mine) return this.mine.yielded || this.mine.wait > 0 ? [] : [{ label: 'Yield', pos: p, use: () => this.h.ask('Yield the bout?', () => this.yield(), () => {}, 10) }];
    const up = p.y > SAND.y - 1.5 && p.y < SAND.y + 6 && p.x > SAND.x0 - 5 && p.x < SAND.x1 + 7 && p.z > SAND.z0 - 3 && p.z < SAND.z1 + 3;
    return up ? [{ label: 'Go down to the gate', pos: p, use: () => this.walk('gate') }] : [];
  }
  /** How it stands, for the two sides and for everyone on the steps. */
  tracker(): { title: string; lines: string[] } | null {
    const b = this.board, P = this.h.at(); if (!b || (!this.mine && !this.near(P.x, P.z))) return null;
    const line = (s: number[]) => s.map((id) => `${b.names[id] ?? '?'}${id === this.h.me() ? ' (you)' : ''} ${b.down.includes(id) ? 'yielded' : Math.round((b.hp[id] ?? 1) * 100) + '%'}`).join(', ');
    return { title: b.mode === '2v2' ? 'The Arena: two against two' : 'The Arena: a duel', lines: b.sides.map(line) };
  }
}
