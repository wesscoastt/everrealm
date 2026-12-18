import type * as THREE from 'three';
import type { Npc } from '../entities/Npc';
import type { AnimState } from '../entities/humanoid';
import { realmNow } from '../world/clock';
import { OMH_NPC_SPOT, OMH_POP_COOL, OMH_SIGNATURE, OMH_SPOTS, OMH_TREE, omhCanPop, type OmhSpot } from '../data/content/hargrove';
import type { GameApi } from './api';

// Old Man Hargrove in the world (data/content/hargrove.ts has who he is and where): whichever of him is out (only ever
// one, the content's `when`s see to that) waves, points, stamps and hammers while he waits, goes at whoever he's
// arguing with (and they answer), shouts at you when you come near, and shouts THE line when you cast near him. Cast
// on the Wend by his alder and he comes out from behind it. Nothing here touches fishing itself: he only shouts.
//
// Shouts float over his head and go in the chat as said aloud; his recorded line plays if there is one (Audio.speakLine,
// or his greeting). Cooldowns keep it to a line now and then, and a different line each time.

export interface HargroveHost {
  api: GameApi;
  npcs(): Npc[];
  player(): THREE.Vector3;
  /** Words over a head, and in the chat. */
  shout(at: THREE.Vector3, who: string, text: string): void;
  /** His voice, if it's been recorded (the line's own, else his greeting). */
  voice(text: string): void;
}

const NEAR = 15;
const CAST_NEAR = 30;

export class Hargrove {
  private t = 0;
  private animT = 0;
  private nearCool = 0;
  private castCool = 0;
  private last = new Map<string, number>();
  private reply: { t: number; npc: string; text: string } | null = null;
  private seenNear = new Set<string>();

  constructor(private host: HargroveHost) {}

  /** The one of him that's out, if any, and its encounter. */
  private active(): { n: Npc; spot: OmhSpot } | null {
    for (const n of this.host.npcs()) {
      const id = OMH_NPC_SPOT[n.id];
      if (!id || !n.placed || !n.model.root.visible) continue;
      const spot = OMH_SPOTS.find((s) => s.id === id);
      if (spot) return { n, spot };
    }
    return null;
  }

  private nextLine(key: string, lines: string[]): string {
    const i = ((this.last.get(key) ?? Math.floor(Math.random() * lines.length)) + 1) % lines.length;
    this.last.set(key, i);
    return lines[i];
  }

  private say(n: Npc, text: string, voiced: boolean): void {
    this.host.shout(n.pos, n.def.name, text);
    if (voiced) this.host.voice(text);
  }

  update(dt: number): void {
    this.nearCool -= dt; this.castCool -= dt; this.animT -= dt;
    if (this.reply) {
      this.reply.t -= dt;
      if (this.reply.t <= 0) {
        const p = this.host.npcs().find((x) => x.id === this.reply!.npc && x.placed);
        if (p) this.host.shout(p.pos, p.def.name, this.reply.text);
        this.reply = null;
      }
    }
    this.t -= dt;
    if (this.t > 0) return;
    this.t = 0.25;
    const a = this.active();
    if (!a) return;
    const { n, spot } = a;
    const partner = spot.partner ? this.host.npcs().find((x) => x.id === spot.partner && x.placed) : undefined;
    // What he does while he waits; whoever he's at answers with their hands
    if (this.animT <= 0 && !n.talking) {
      this.animT = 2.2 + Math.random() * 1.8;
      n.override = { anim: spot.anims[Math.floor(Math.random() * spot.anims.length)] as AnimState, held: spot.held };
      if (partner && !partner.talking && partner.def.schedule[0].anim !== 'fishWait') partner.override = { anim: Math.random() < 0.5 ? 'talk' : 'shrug' };
    }
    // You came near: a line at you (or at them), and you've found this one of him
    const P = this.host.player();
    const d = Math.hypot(n.pos.x - P.x, n.pos.z - P.z);
    if (d < (spot.id === 'tree' || spot.id === 'marker' ? 30 : NEAR) && this.nearCool <= 0 && !n.talking) {
      this.nearCool = 40;
      this.say(n, this.nextLine(spot.id, spot.shouts), true);
      if (spot.replies?.length && partner) this.reply = { t: 2.4, npc: partner.id, text: this.nextLine(spot.id + ':r', spot.replies) };
      if (!this.seenNear.has(spot.id)) { this.seenNear.add(spot.id); this.host.api.setFlag('omh:seen:' + spot.id, 1); }
    }
  }

  /** You've cast a line. Near him: THE line. On the Wend by his alder: he comes out from behind it. */
  cast(): void {
    if (this.castCool > 0) return;
    const P = this.host.player(), g = this.host.api;
    const a = this.active();
    if (a && Math.hypot(a.n.pos.x - P.x, a.n.pos.z - P.z) < CAST_NEAR) {
      this.castCool = 75;
      this.nearCool = Math.max(this.nearCool, 12);
      this.say(a.n, a.spot.id === 'gull' || Math.random() < 0.7 ? OMH_SIGNATURE : this.nextLine(a.spot.id, a.spot.shouts), true);
      g.setFlag('omh:seen:' + a.spot.id, 1);
      g.setFlag('n:omhShouted', Number(g.flag('n:omhShouted') ?? 0) + 1);
      return;
    }
    if (Math.hypot(OMH_TREE[0] - P.x, OMH_TREE[1] - P.z) < 22 && omhCanPop(g) && realmNow() - Number(g.flag('omh:popAt') ?? 0) > OMH_POP_COOL) {
      g.setFlag('omh:pop:tree', realmNow());
      g.setFlag('omh:popAt', realmNow());
      // he's out a moment later (the NPC appears on the next frame), and shouts when you're in reach: give him a beat
      this.nearCool = 0;
      this.castCool = 75;
    }
  }
}
