export interface ProjectState { stage: number; got: Record<string, number>; by: Record<string, number>; until: number }
export const WORTH: Record<string, number>;
export const NEEDS: Record<string, { stages: Record<string, number>[]; stores: Record<string, number> }>;
export const OPEN_FOR: number;
export function wantsAt(id: string, stage: number): Record<string, number> | null;
export function giveTo(id: string, p: ProjectState, item: string, n: number, who: string, now: number): { took: number; done: boolean };
export function freshProject(): ProjectState;
