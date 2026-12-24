// The written side of the score: reading a tune, building and voicing chords, and fitting one to the other.
// Nothing here makes a sound (Score.ts plays it, Orchestra.ts is the players), so it can be checked in node.

export const MODES = {
  ionian: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10],
  /** Minor with the raised seventh: the Burnt Reach's old, hard country. */
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  /** Phrygian with a major third: heat over the Glass Flats. */
  hijaz: [0, 1, 4, 5, 7, 8, 10],
  /** Lydian with a flat seventh: the Sallow Wood, where the Far Folk came down. */
  lydianDom: [0, 2, 4, 6, 7, 9, 10],
};

export type Quality = 'maj' | 'min' | 'sus2' | 'sus4' | 'add9';
export interface Chord {
  deg: number;
  q?: Quality;
  bars?: number;
  /** The degree in the bass, when it isn't the root. */
  bass?: number;
}
export interface Key { root: number; mode: number[] }
/** One note of a tune: a degree of the mode (null: a rest), a sharp or flat on it, and its length in beats. */
export interface Note { deg: number | null; acc: number; beats: number }

const QUAL: Record<Quality, number[]> = { maj: [0, 4, 7], min: [0, 3, 7], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 14] };

export function degToMidi(t: Key, deg: number, octave = 0): number {
  const o = Math.floor(deg / 7), i = ((deg % 7) + 7) % 7;
  return t.root + (o + octave) * 12 + t.mode[i];
}

export function chordNotes(t: Key, c: Chord): number[] {
  const root = degToMidi(t, c.deg);
  if (c.q) {
    // Keep add9 in the mode's colour when the theme is minor-ish
    const q = c.q === 'add9' && t.mode[2] === 3 ? [0, 3, 7, 14] : QUAL[c.q];
    return q.map((s) => root + s);
  }
  return [0, 2, 4].map((k) => degToMidi(t, c.deg + k));
}

/** A tune, as "degree:beats" tokens: r for a rest, # or b after the degree for a note outside the mode (a leading tone). */
export function parseMotif(s: string): Note[] {
  return s.split(/\s+/).filter(Boolean).map((tok) => {
    const [d, b] = tok.split(':');
    return { deg: d === 'r' ? null : parseInt(d, 10), acc: d.endsWith('#') ? 1 : d.endsWith('b') ? -1 : 0, beats: Number(b) };
  });
}

/** Chords as tokens: degree, then its quality if it isn't the mode's own, "/degree" for another bass, "*bars" (1 if not given). */
export function chords(s: string): Chord[] {
  return s.split(/\s+/).filter(Boolean).map((tok) => {
    const m = /^(\d)(maj|min|sus2|sus4|add9)?(?:\/(-?\d+))?(?:\*([\d.]+))?$/.exec(tok);
    if (!m) throw new Error(`chord "${tok}"`);
    const c: Chord = { deg: Number(m[1]), bars: m[4] ? Number(m[4]) : 1 };
    if (m[2]) c.q = m[2] as Quality;
    if (m[3]) c.bass = Number(m[3]);
    return c;
  });
}

const mod = (n: number, k: number) => ((n % k) + k) % k;

/**
 * Chords led by voice: each player moves to the nearest note of the next chord rather than the whole section
 * sliding up and down in a block. Tries every close position near the middle of the strings and keeps the one
 * that moves least from the last.
 */
export function voiceLead(notes: number[], prev: number[] | null, center: number): number[] {
  const pcs = [...new Set(notes.map((n) => mod(n, 12)))];
  let best: number[] = [], cost = Infinity;
  for (let low = center - 9; low <= center + 3; low++) {
    if (!pcs.includes(mod(low, 12))) continue;
    const v = [low];
    for (let m = low + 1; v.length < pcs.length; m++) if (pcs.includes(mod(m, 12))) v.push(m);
    let k = Math.abs((v[0] + v[v.length - 1]) / 2 - center) * (prev ? 0.35 : 1);
    if (prev) for (const n of v) k += Math.min(...prev.map((p) => Math.abs(p - n)));
    // (two players a semitone apart at the bottom is mud)
    if (v[1] - v[0] === 1) k += 2;
    if (k < cost) { cost = k; best = v; }
  }
  return best;
}

/** Does this note belong to the chord, sit a tone from it (a colour), or grind a semitone against it? */
export function fit(pc: number, pcs: number[]): 'in' | 'colour' | 'grind' {
  if (pcs.includes(pc)) return 'in';
  return pcs.some((p) => { const d = mod(pc - p, 12); return d === 1 || d === 11; }) ? 'grind' : 'colour';
}

/**
 * Chords for a tune, a bar at a time, out of the theme's own (and, where none of those will do, the mode's other
 * triads): the harmony follows the melody, leans to what was written at that point, and comes home when the tune does.
 */
export function harmonise(t: Key, prog: Chord[], tune: Note[], meter: number): Chord[] {
  const beats = tune.reduce((a, n) => a + n.beats, 0), bars = Math.max(1, Math.ceil(beats / meter - 1e-6));
  const key = (c: Chord) => `${c.deg}${c.q ?? ''}`;
  const palette: { c: Chord; pcs: number[]; cost: number }[] = [];
  const add = (c: Chord, cost: number) => { if (!palette.some((p) => key(p.c) === key(c))) palette.push({ c, pcs: chordNotes(t, c).map((n) => mod(n, 12)), cost }); };
  for (const c of prog) add({ deg: c.deg, q: c.q }, c.q === 'sus2' || c.q === 'sus4' ? 0.25 : 0);
  for (let d = 0; d < 7; d++) {
    const tri = chordNotes(t, { deg: d });
    if (tri[2] - tri[0] === 7) add({ deg: d }, prog.some((c) => c.deg === d) ? 0.2 : 0.5);
  }
  // The chord written at each bar of the tune (it enters a bar in)
  const written: string[] = [];
  for (const c of prog) for (let i = 0; i < (c.bars ?? 2); i++) written.push(key(c));
  let lastPc: number | null = null;
  const at: { pc: number; from: number; to: number }[] = [];
  let m = 0;
  for (const n of tune) { if (n.deg !== null) { lastPc = mod(degToMidi(t, n.deg) + n.acc, 12); at.push({ pc: lastPc, from: m, to: m + n.beats }); } m += n.beats; }
  const local = (bar: number, p: (typeof palette)[number]): number => {
    const a = bar * meter, b = a + meter;
    let k = p.cost;
    for (const n of at) {
      const over = Math.min(b, n.to) - Math.max(a, n.from);
      if (over <= 0) continue;
      const f = fit(n.pc, p.pcs);
      if (f === 'in') continue;
      const strong = n.from <= a || mod(n.from, 2) === 0;
      k += over * (f === 'grind' ? 1.3 : 0.55) * (strong ? 1.25 : 0.6) * (n.to - n.from <= 1 ? 0.6 : 1);
    }
    if (written[(bar + 1) % written.length] === key(p.c)) k -= 0.35;
    if (bar === bars - 1 && lastPc !== null && p.c.deg === 0 && p.pcs.includes(lastPc)) k -= 1.5;
    return k;
  };
  let row = palette.map((p) => ({ k: local(0, p) + (p.c.deg === prog[0].deg ? -0.4 : 0), path: [p] }));
  for (let bar = 1; bar < bars; bar++) {
    row = palette.map((p) => {
      let best = row[0], bk = Infinity;
      for (const r of row) {
        const q = r.path[r.path.length - 1];
        const still = q === p ? (r.path.length > 1 && r.path[r.path.length - 2] === p ? 1.2 : 0.35) : 0.2;
        if (r.k + still < bk) { bk = r.k + still; best = r; }
      }
      return { k: bk + local(bar, p), path: [...best.path, p] };
    });
  }
  const win = row.reduce((a, b) => (b.k < a.k ? b : a)).path;
  // A chord that stays is held, not struck again
  const out: Chord[] = [];
  for (const p of win) {
    const last = out[out.length - 1];
    if (last && key(last) === key(p.c) && last.bars! < 2) last.bars!++;
    else out.push({ ...p.c, bars: 1 });
  }
  return out;
}

/** The octaves to move a tune so that it lies where its instrument really sounds. */
export function octaveFor(midis: number[], [lo, hi]: [number, number]): number {
  let best = 0, cost = Infinity;
  for (const s of [0, -12, 12, -24, 24]) {
    const k = midis.reduce((a, m) => a + Math.max(0, lo - m - s, m + s - hi), 0) + Math.abs(s) * 0.05;
    if (k < cost) { cost = k; best = s; }
  }
  return best;
}

/** A second voice under a note of the tune: the nearest chord note from a third to a sixth (or so) below it. */
export function under(midi: number, pcs: number[]): number | null {
  for (let d = 3; d <= 9; d++) if (pcs.includes(mod(midi - d, 12))) return midi - d;
  return null;
}

/** How loud each note of a line is played: every phrase swells to its middle and its high notes, and falls away; downbeats lean a little. */
export function phrasing(tune: Note[], meter: number): number[] {
  const out: number[] = new Array(tune.length).fill(1);
  let i = 0, beat = 0;
  while (i < tune.length) {
    if (tune[i].deg === null) { beat += tune[i].beats; i++; continue; }
    let j = i, len = 0;
    while (j < tune.length && tune[j].deg !== null) { len += tune[j].beats; j++; }
    const degs = tune.slice(i, j).map((n) => n.deg!), lo = Math.min(...degs), span = Math.max(1, Math.max(...degs) - lo);
    let at = 0;
    for (let k = i; k < j; k++) {
      const mid = (at + tune[k].beats / 2) / len;
      out[k] = 0.8 + 0.2 * Math.sin(Math.PI * Math.min(1, mid * 0.92)) + 0.1 * ((tune[k].deg! - lo) / span) + (mod(beat, meter) === 0 ? 0.05 : 0);
      at += tune[k].beats; beat += tune[k].beats;
    }
    i = j;
  }
  return out;
}
