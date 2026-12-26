import * as THREE from 'three';
import type { Player } from '../entities/Player';
import type { WeatherState } from '../world/weather';
import { openAt, raiseStorm, seaStorms, spoutsOf, stormAt, STORM_R, swellAt, type SeaStorm, type Spout } from '../world/swell';
import { SeaStormView } from '../world/seaStormView';
import { SEA } from '../world/terrain';
import type { Rowboat } from './Rowboat';
import type { Sailing } from './Sailing';

// Out in a storm at sea (world/swell.ts has the waves and where the storms are; world/seaStormView.ts how they look).
// A storm is the same for everyone, so a crew in company meets the same waves and the same waterspouts. What it does:
//   the wind doubles: a ship flies, but with all her sail set she tears her rigging;
//   a waterspout draws in anything near it. It turns a ship round and strips her, throws a rower out of a boat, and
//     takes a swimmer up and throws them. Six cannon shot into one break it (for your whole group);
//   there are casks adrift from the ships it's caught, five to a storm, and each captain finds their own;
//   and to have been out in the thick of one for three minutes is something to have done.

/** How near a spout pulls, and how near it has hold of you. */
const PULL = 62, GRIP = 9;
const SHOTS = 6, CASKS = 5, RIDE = 180;

export interface StormHost {
  scene: THREE.Scene;
  player: Player;
  sailing(): Sailing;
  boat: Rowboat;
  wood: THREE.Material;
  night(): number;
  dead(): boolean;
  /** On your own feet or swimming, at the mercy of the sea (not on a ferry, a griffin or in a scene). */
  loose(): boolean;
  overboard(): void;
  /** So much of your health, from something there. */
  hurt(share: number, at: THREE.Vector3): void;
  banner(title: string, sub: string): void;
  system(text: string): void;
  sfx(name: string, vol?: number): void;
  flash(k: number): void;
  flag(k: string): unknown;
  setFlag(k: string, v: unknown): void;
  /** A cask fished out: pays, and says what was in it. */
  cask(): string;
  rodeOut(name: string): void;
  spoutBroken(mine: boolean): void;
  tellGroup(data: unknown): void;
}

export class SeaStorms {
  private readonly view: SeaStormView;
  private readonly broken = new Map<string, number>();
  private readonly shots = new Map<string, number>();
  private casks: { root: THREE.Group; ring: THREE.Mesh; id: string; dx: number; dz: number }[] = [];
  private caskStorm = '';
  private storms: SeaStorm[] = [];
  spouts: Spout[] = [];
  private inside = '';
  private warned = new Set<string>();
  private rode = 0;
  private tick = 0;
  private flung = 0;
  private strain = 0;
  /** How near and how strong the nearest waterspout is, 0 to 1, and where, for its roar. */
  roar = 0;
  roarAt: { x: number; z: number } | null = null;
  /** How hard it's blowing where you are. */
  k = 0;

  constructor(private readonly host: StormHost) { this.view = new SeaStormView(host.scene); }

  /** The weather here with the storm on top of it. */
  weather(w: WeatherState, x: number, z: number): WeatherState {
    const k = stormAt(x, z);
    if (k < 0.05) return w;
    const mix = (a: number, b: number) => a + (b - a) * k;
    return { cloud: mix(w.cloud, 1), precip: mix(w.snow ? 0 : w.precip, 1), snow: false, mist: mix(w.mist, 0.3), name: k > 0.35 ? 'Storm at sea' : 'Squalls' };
  }

  /** For the map: each storm, by name, and the spouts near you. */
  markers(): { x: number; z: number; name: string; left: number; r: number }[] { return this.storms.filter((s) => s.k > 0.15).map((s) => ({ x: s.x, z: s.z, name: s.name, left: s.left, r: STORM_R })); }

  /** A groupmate broke one: it's gone for you too. */
  onMate(data: { id?: unknown }, name: string): void {
    const id = String(data.id ?? '');
    if (!/^[\w:.-]{3,40}$/.test(id) || this.broken.has(id)) return;
    const near = this.spouts.some((s) => s.id === id && Math.hypot(s.x - this.host.player.position.x, s.z - this.host.player.position.z) < 400);
    this.broken.set(id, 1);
    if (near) { this.host.system(`${name}’s guns broke the waterspout.`); this.host.spoutBroken(false); }
  }

  /** A ball in the air, for the gunners: does it strike a spout? */
  shot(p: THREE.Vector3, mine: boolean): boolean {
    for (const s of this.spouts) {
      if (this.broken.has(s.id) || s.k < 0.4 || Math.hypot(p.x - s.x, p.z - s.z) > 5.5) continue;
      if (!mine) return true;
      const n = (this.shots.get(s.id) ?? 0) + 1;
      this.shots.set(s.id, n);
      this.host.sfx('splash', 0.7);
      if (n >= SHOTS) {
        this.broken.set(s.id, 1);
        this.host.tellGroup({ k: 'spt', id: s.id });
        this.host.banner('The spout breaks', 'It falls back into the sea all at once');
        this.host.sfx('thunder', 0.7);
        this.host.spoutBroken(true);
      } else if (n === 1) this.host.system(`Shot through the waterspout. It wavers. ${SHOTS - 1} more should break it.`);
      return true;
    }
    return false;
  }

  /** Blow one up here, already at its height (for a test, or a story's own storm). */
  raise(x: number, z: number): void { raiseStorm(x, z); }

  update(dt: number): void {
    const H = this.host, P = H.player, at = P.position, S = H.sailing(), ship = S.mine && S.atHelm && S.mine.sinking < 0 ? S.mine : null;
    this.storms = seaStorms();
    // Broken spouts fall away over a couple of seconds
    for (const [id, k] of this.broken) if (k > 0) this.broken.set(id, Math.max(0, k - dt / 2.2));
    const near = this.storms.filter((s) => Math.hypot(s.x - at.x, s.z - at.z) < 2600).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z));
    this.spouts = near.slice(0, 2).flatMap(spoutsOf).map((s) => { const b = this.broken.get(s.id); return b === undefined ? s : { ...s, k: s.k * b }; }).filter((s) => s.k > 0.01);
    this.view.update(dt, at, H.night(), near, this.spouts, swellAt, (hit) => {
      const d = Math.hypot(hit.x - at.x, hit.z - at.z);
      if (d < 900) H.flash(Math.max(0.15, 1 - d / 700));
      if (d < 1400) setTimeout(() => H.sfx('thunder', Math.max(0.12, 0.95 - d / 1500)), (d / 340) * 1000);
    });
    const sea = at.y < 60 && openAt(at.x, at.z) > 0.02;
    this.k = sea ? stormAt(at.x, at.z) : 0;
    this.roar = 0; this.roarAt = null;
    for (const s of this.spouts) { const r = s.k * Math.max(0, 1 - Math.hypot(s.x - at.x, s.z - at.z) / 170); if (r > this.roar) { this.roar = r; this.roarAt = s; } }

    const s = near[0], d = s ? Math.hypot(s.x - at.x, s.z - at.z) : Infinity, afloat = ship || H.boat.aboard || P.swimming;
    if (s && afloat && s.k > 0.3 && d < 620 && d > STORM_R && !this.warned.has(s.id)) {
      this.warned.add(s.id);
      H.system(`Black weather ahead: the storm the sailors call ${s.name}. Big seas, and waterspouts in it. Go round, or shorten sail and go through.`);
      H.sfx('thunder', 0.35);
    }
    if (s && afloat && this.k > 0.35 && this.inside !== s.id) {
      this.inside = s.id; this.rode = 0; this.warned.add(s.id);
      H.banner(s.name, ship ? 'A storm at sea. Take in sail, and keep clear of the spouts' : 'A storm at sea. Keep clear of the spouts');
    } else if (this.inside && this.k < 0.05) this.inside = '';
    // Three minutes in the thick of it, on the water, and you've ridden it out
    if (s && this.inside === s.id && afloat && this.k > 0.5 && !H.dead() && this.rode >= 0) {
      this.rode += dt;
      if (this.rode > RIDE) { this.rode = -1; if (H.flag('stormRode') !== s.id) { H.setFlag('stormRode', s.id); H.rodeOut(s.name); } }
    }

    // Too much sail for the wind
    if (ship && ship.sails === 2 && this.k > 0.45) {
      ship.rig = Math.max(0.1, ship.rig - dt * 0.022 * this.k); ship.quiet = 0;
      this.strain -= dt;
      if (this.strain <= 0) { this.strain = 14; H.system('Her rigging’s parting under all that sail. Take some in (S).'); H.sfx('creak', 0.8); }
    }
    this.spoutPull(dt, ship);
    this.driftCasks(near.find((x) => x.k > 0.5 && Math.hypot(x.x - at.x, x.z - at.z) < STORM_R + 260), !!afloat);
  }

  /** What the waterspouts do to whatever's near: in, round, and up. */
  private spoutPull(dt: number, ship: Sailing['mine']): void {
    const H = this.host, P = H.player, at = P.position;
    this.flung = Math.max(0, this.flung - dt);
    this.tick = Math.max(0, this.tick - dt);
    // the raiders have to mind them too
    for (const r of H.sailing().ships) if (r.npc && r.sinking < 0) this.drag(r.pos, dt, 0.8);
    const body = ship ? ship.pos : H.boat.aboard ? H.boat.pos : P.swimming && H.loose() ? at : null;
    if (!body || H.dead()) return;
    const s = this.drag(body, dt, ship ? 1 : 1.25);
    if (!s) return;
    const d = Math.hypot(s.x - body.x, s.z - body.z), grip = GRIP + (ship ? ship.hull.len * 0.3 : 0);
    if (d > grip || s.k < 0.6) return;
    if (ship) {
      ship.yaw += dt * 1.5; ship.quiet = 0;
      ship.rig = Math.max(0.1, ship.rig - dt * 0.09);
      if (this.tick <= 0) { this.tick = 1; H.sailing().battered(ship.hull.hp * 0.035); H.sfx('hitHeavy', 0.7); if (this.flung <= 0) { this.flung = 12; H.banner('In the spout', 'Steer out of it, or it’ll take her to pieces'); } }
    } else if (this.flung <= 0) {
      this.flung = 5;
      const rowed = H.boat.aboard;
      if (rowed) H.overboard();
      // up and out of it
      const a = Math.atan2(at.x - s.x, at.z - s.z) + 1.1;
      at.y = Math.max(at.y, SEA + swellAt(at.x, at.z) + 0.6); // (clear of the water, or it would hold you)
      P.velocity.set(Math.sin(a) * 15, 21, Math.cos(a) * 15);
      P.fallStartY = at.y;
      H.hurt(0.14, new THREE.Vector3(s.x, at.y, s.z));
      H.sfx('splash', 1);
      H.system(rowed ? 'The spout has you out of the boat and up into the air.' : 'The spout takes you up and throws you.');
    }
  }

  /** Draws a thing on the water toward the nearest spout, and round it. The spout it's in the pull of, if any. */
  private drag(p: THREE.Vector3, dt: number, k: number): Spout | null {
    let best: Spout | null = null, bd = PULL;
    for (const s of this.spouts) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (s.k > 0.3 && d < bd) { bd = d; best = s; } }
    if (!best) return null;
    const f = (1 - bd / PULL) * best.k * k, dx = (best.x - p.x) / (bd || 1), dz = (best.z - p.z) / (bd || 1), hold = Math.min(1, bd / 5);
    p.x += (dx * 3.4 * hold - dz * 4.6) * f * dt; p.z += (dz * 3.4 * hold + dx * 4.6) * f * dt;
    return best;
  }

  /** The casks adrift in a storm: five, the same places for everyone, and each of you finds your own. */
  private driftCasks(s: SeaStorm | undefined, afloat: boolean): void {
    const H = this.host, id = s?.id ?? '';
    if (id !== this.caskStorm) {
      for (const c of this.casks) H.scene.remove(c.root);
      this.casks = []; this.caskStorm = id;
      if (s) {
        const got = H.flag('stormCasks') as { id: string; n: number[] } | null, had = got?.id === s.id ? got.n : [];
        for (let i = 0; i < CASKS; i++) {
          if (had.includes(i)) continue;
          const a = (i / CASKS) * Math.PI * 2 + (s.seed % 6), r = 70 + ((s.seed * 37 + i * 61) % 130);
          this.casks.push({ ...caskModel(H.wood), id: String(i), dx: Math.cos(a) * r, dz: Math.sin(a) * r });
        }
        for (const c of this.casks) H.scene.add(c.root);
      }
    }
    if (!s) return;
    const t = performance.now() / 1000, P = H.player.position, ship = H.sailing().mine, reach = ship && H.sailing().atHelm ? ship.hull.beam * 0.5 + 6 : 4;
    for (const c of [...this.casks]) {
      const x = s.x + c.dx, z = s.z + c.dz, y = SEA - 0.2 + swellAt(x, z), i = Number(c.id);
      c.root.position.set(x, y, z);
      c.root.rotation.set(Math.sin(t * 1.3 + i) * 0.25, t * 0.2 + i, Math.cos(t * 1.1 + i * 2) * 0.25);
      c.root.visible = openAt(x, z) > 0.3;
      c.ring.scale.setScalar(1 + (t * 0.5 + i * 0.3) % 1 * 1.4);
      if (!afloat || H.dead() || !c.root.visible || Math.hypot(P.x - x, P.z - z) > reach) continue;
      H.scene.remove(c.root);
      this.casks.splice(this.casks.indexOf(c), 1);
      const got = H.flag('stormCasks') as { id: string; n: number[] } | null;
      H.setFlag('stormCasks', { id: s.id, n: [...(got?.id === s.id ? got.n : []), i] });
      H.sfx('pickup', 0.9);
      const left = this.casks.length;
      H.system(`A cask off some ship that didn’t get through: ${H.cask()}. ${left ? `${left} more adrift in this storm.` : 'That’s the last of them.'}`);
    }
  }
}

/** Three casks lashed together with a pole and a rag of red sail, to be seen over the waves. */
function caskModel(wood: THREE.Material): { root: THREE.Group; ring: THREE.Mesh } {
  const root = new THREE.Group(), put = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rz = 0, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(0, ry, rz); root.add(o); return o; };
  const iron = new THREE.MeshLambertMaterial({ color: '#33363c' }), rag = new THREE.MeshLambertMaterial({ color: '#c23a28', side: THREE.DoubleSide, emissive: '#5a1408', emissiveIntensity: 0.5 });
  for (const [x, z, r] of [[-0.55, -0.35, 0.1], [0.55, -0.3, -0.15], [0, 0.55, 0.05]]) {
    put(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 10), wood, x, 0.1, z, Math.PI / 2, r);
    for (const k of [-0.32, 0.32]) put(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 10), iron, x + k, 0.1, z, Math.PI / 2, r);
  }
  put(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6), wood, 0, 1.8, 0);
  put(new THREE.PlaneGeometry(1.1, 0.7), rag, 0.58, 3.05, 0);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.12, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e8f2f2', transparent: true, opacity: 0.35, depthWrite: false }));
  ring.position.y = 0.12; root.add(ring);
  return { root, ring };
}
