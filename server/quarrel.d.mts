export const FIELD: { x: number; z: number; y: number; hw: number; hd: number };
export const SIDES: { name: string; colour: string }[];
export const POSTS: { id: string; name: string; x: number; z: number }[];
export const ENDS: { x: number; z: number }[];
export const BLOCKS: [number, number, number][];
export const GOAL: number, LONGEST: number, SIDE: number, RING: number, KO: number, DOWN: number, COUNT: number, WAIT: number;
export interface QuarrelPlayer { id: number; name: string; x: number; z: number; ws: unknown }
export interface Quarrel { handle(me: QuarrelPlayer, msg: { t: string } & Record<string, unknown>): boolean; leave(p: QuarrelPlayer): void; step(dt: number): void; stop(): void; state(): unknown }
export function quarrelInit(o: { players: Map<number, QuarrelPlayer>; send: (ws: unknown, m: Record<string, unknown>) => void; groupOf?: (p: QuarrelPlayer) => number[] | null; log?: (s: string) => void; now?: () => number; rnd?: () => number; byHand?: boolean; wait?: number }): Quarrel;
