// A small synthesised orchestra for the Everrealm score. Every voice is built from Web Audio
// primitives; nothing is sampled, so there is nothing to license and nothing to download.
// Works on any BaseAudioContext, so the same code renders previews offline.

export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

type Vowel = 'ah' | 'oo' | 'eh';
const FORMANTS: Record<Vowel, [number, number, number][]> = {
  // [frequency, Q, gain]
  ah: [[730, 7, 1], [1090, 9, 0.55], [2440, 12, 0.22]],
  oo: [[320, 6, 1], [870, 9, 0.35], [2240, 12, 0.12]],
  eh: [[530, 7, 1], [1840, 10, 0.45], [2480, 12, 0.2]],
};

export class Orchestra {
  readonly input: GainNode;
  private reverb: ConvolverNode;
  private wet: GainNode;
  /** Two vibratos, not quite together, shared out among the players: one alone and a section sounds like a keyboard. */
  private vibs: GainNode[] = [];
  private vibTurn = 0;
  /** Where each player sits, for each bus (see seat). */
  private seats = new WeakMap<AudioNode, Map<number, StereoPannerNode>>();
  private noise: AudioBuffer;
  private harpCache = new Map<number, AudioBuffer>();

  constructor(readonly ctx: BaseAudioContext, out: AudioNode) {
    this.input = ctx.createGain();
    this.input.gain.value = 1.25; // (a panned voice gives each side 0.71 of what an unpanned one did)
    // Hall: long dark convolution tail plus a little dry signal
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.makeImpulse(3.8); // (a long hall still, at less cost to the audio thread)
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.62;
    const dry = ctx.createGain();
    dry.gain.value = 0.55;
    const tone = ctx.createBiquadFilter();
    tone.type = 'highshelf';
    tone.frequency.value = 5200;
    tone.gain.value = -2;
    const low = ctx.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 160;
    low.gain.value = -7;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 38;
    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 1400;
    presence.Q.value = 0.8;
    presence.gain.value = 3;
    this.input.connect(hp).connect(low).connect(presence).connect(tone);
    tone.connect(dry).connect(out);
    tone.connect(this.reverb).connect(this.wet).connect(out);

    // The string and choir sections' vibrato
    for (const [hz, cents] of [[4.7, 6], [5.6, 5]] as const) {
      const vib = ctx.createOscillator(), depth = ctx.createGain();
      vib.frequency.value = hz;
      depth.gain.value = cents;
      vib.connect(depth);
      vib.start();
      this.vibs.push(depth);
    }

    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  private makeImpulse(seconds: number): AudioBuffer {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / rate;
        // Darken the tail as it decays, like a stone hall
        const k = 0.5 + 0.45 * Math.min(1, t / seconds) * 0.9;
        lp = lp * k + (Math.random() * 2 - 1) * (1 - k);
        const early = t < 0.08 && Math.random() < 0.004 ? (Math.random() - 0.5) * 3 : 0;
        d[i] = (lp * 2.2 + early) * Math.pow(1 - t / seconds, 2.4) * (t < 0.018 ? t / 0.018 : 1);
      }
    }
    return buf;
  }

  /**
   * The orchestra in its seats: violins and harp to the left, cellos and horns to the right, the choir across the back.
   * One panner for each place on each bus, kept as long as the bus is.
   */
  private seat(bus: AudioNode, where: number): AudioNode {
    const p = Math.round(Math.max(-0.7, Math.min(0.7, where)) * 10) / 10;
    let m = this.seats.get(bus);
    if (!m) this.seats.set(bus, (m = new Map()));
    let n = m.get(p);
    if (!n) { n = this.ctx.createStereoPanner(); n.pan.value = p; n.connect(bus); m.set(p, n); }
    return n;
  }

  /** A plucked string's loop is a whole number of samples less a half, so it sounds a little sharp, more the higher it is: how fast to play it to bring it in tune. */
  private inTune(m: number): number {
    const rate = this.ctx.sampleRate, f = mtof(m);
    return f * (Math.max(2, Math.round(rate / f)) - 0.5) / rate;
  }

  private env(g: GainNode, t: number, peak: number, attack: number, hold: number, release: number): number {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    return t + attack + hold + release + 0.05;
  }

  /** Bowed string section: three detuned saws per note, softened and swelled. */
  strings(t: number, notes: number[], dur: number, vel: number, bus: AudioNode, opts: { attack?: number; release?: number; bright?: number } = {}): void {
    const attack = opts.attack ?? 1.6, release = opts.release ?? 2.6, bright = opts.bright ?? 0.5;
    const section = bus;
    for (const m of notes) {
      bus = this.seat(section, m >= 72 ? -0.4 : m >= 65 ? -0.2 : m >= 58 ? 0.1 : 0.4);
      const f = mtof(m);
      const g = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.6;
      lp.frequency.setValueAtTime(500 + bright * 900, t);
      lp.frequency.linearRampToValueAtTime(900 + bright * 2200 + f * 0.6, t + attack);
      const end = this.env(g, t, vel / Math.sqrt(notes.length), attack, Math.max(0, dur - attack), release);
      lp.connect(g).connect(bus);
      for (const det of [-9, 0, 8]) {
        const o = this.ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det + (Math.random() - 0.5) * 3;
        const vib = this.vibs[this.vibTurn++ % this.vibs.length];
        vib.connect(o.detune);
        // (unhooked when the note ends: left wired, every note ever played stayed in the graph, and the music stuttered and dropped out the longer you played)
        o.onended = () => { try { vib.disconnect(o.detune); } catch { /* gone */ } o.disconnect(); };
        o.connect(lp);
        o.start(t);
        o.stop(end);
      }
    }
  }

  /** Choir from vowel formants over a breathy saw pair. */
  choir(t: number, notes: number[], dur: number, vel: number, bus: AudioNode, vowel: Vowel = 'ah', attack = 2.2): void {
    const section = bus;
    for (const [i, m] of notes.entries()) {
      bus = this.seat(section, notes.length > 1 ? 0.4 - (0.8 * i) / (notes.length - 1) : 0);
      const f = mtof(m);
      const src = this.ctx.createGain();
      src.gain.value = 1;
      const end = t + attack + dur + 3.2;
      for (const det of [-6, 5]) {
        const o = this.ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        const vib = this.vibs[this.vibTurn++ % this.vibs.length];
        vib.connect(o.detune);
        // (unhooked when the note ends: left wired, every note ever played stayed in the graph, and the music stuttered and dropped out the longer you played)
        o.onended = () => { try { vib.disconnect(o.detune); } catch { /* gone */ } o.disconnect(); };
        o.connect(src);
        o.start(t);
        o.stop(end);
      }
      const breath = this.ctx.createBufferSource();
      breath.buffer = this.noise;
      breath.loop = true;
      const bg = this.ctx.createGain();
      bg.gain.value = 0.06;
      breath.connect(bg).connect(src);
      breath.start(t, Math.random());
      breath.stop(end);
      const g = this.ctx.createGain();
      this.env(g, t, (vel * 1.4) / Math.sqrt(notes.length), attack, Math.max(0, dur - attack), 3);
      for (const [ff, q, amp] of FORMANTS[vowel]) {
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = ff * (m > 64 ? 1.08 : 1);
        bp.Q.value = q;
        const ag = this.ctx.createGain();
        ag.gain.value = amp;
        src.connect(bp).connect(ag).connect(g);
      }
      g.connect(bus);
    }
  }

  /** French horn: filtered saw with a brassy swell and a slight scoop into pitch. */
  horn(t: number, m: number, dur: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.3);
    const f = mtof(m);
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.985, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = f;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 1.2;
    lp.frequency.setValueAtTime(320, t);
    lp.frequency.linearRampToValueAtTime(700 + vel * 2600, t + 0.35);
    lp.frequency.linearRampToValueAtTime(500 + vel * 1300, t + Math.max(0.5, dur));
    const g = this.ctx.createGain();
    const end = this.env(g, t, vel, 0.28, Math.max(0, dur - 0.28), 1.1);
    const sg = this.ctx.createGain();
    sg.gain.value = 0.6;
    o.connect(lp);
    sub.connect(sg).connect(lp);
    lp.connect(g).connect(bus);
    o.start(t); sub.start(t);
    o.stop(end); sub.stop(end);
  }

  /** Wooden flute: sine with a little second harmonic, breath noise and late vibrato. */
  flute(t: number, m: number, dur: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, -0.1);
    const f = mtof(m);
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const o2 = this.ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = f * 2;
    const vib = this.ctx.createOscillator();
    vib.frequency.value = 5.4;
    const vd = this.ctx.createGain();
    vd.gain.setValueAtTime(0, t);
    vd.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.6, dur * 0.6));
    vib.connect(vd).connect(o.frequency);
    vd.connect(o2.frequency);
    const g = this.ctx.createGain();
    const end = this.env(g, t, vel, 0.07, Math.max(0, dur - 0.1), 0.5);
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.12;
    const breath = this.ctx.createBufferSource();
    breath.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f * 2;
    bp.Q.value = 4;
    const bg = this.ctx.createGain();
    bg.gain.value = 0.08;
    o.connect(g); o2.connect(g2).connect(g);
    breath.connect(bp).connect(bg).connect(g);
    g.connect(bus);
    for (const n of [o, o2, vib]) { n.start(t); n.stop(end); }
    breath.start(t, Math.random()); breath.stop(end);
  }

  /** Harp: Karplus-Strong plucks, cached per note. */
  harp(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, -0.5 + (m - 60) * 0.008);
    let buf = this.harpCache.get(m);
    if (!buf) {
      const rate = this.ctx.sampleRate;
      const f = mtof(m);
      const period = Math.max(2, Math.round(rate / f));
      buf = this.ctx.createBuffer(1, Math.floor(rate * 3.2), rate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < period; i++) d[i] = (Math.random() * 2 - 1) * 0.8;
      const damp = 0.4985 + Math.min(0.0013, 18 / f * 0.0005);
      for (let i = period; i < d.length; i++) d[i] = (d[i - period] + d[i - period + 1]) * damp;
      this.harpCache.set(m, buf);
    }
    const s = this.ctx.createBufferSource();
    s.buffer = buf;
    s.playbackRate.value = this.inTune(m);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    const g = this.ctx.createGain();
    g.gain.value = vel;
    s.connect(lp).connect(g).connect(bus);
    s.start(t);
  }

  /** Celesta: sine with a bell partial and a soft attack click. */
  celesta(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, -0.3);
    const f = mtof(m);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    g.connect(bus);
    for (const [ratio, amp] of [[1, 1], [4, 0.18], [2.76, 0.07]] as const) {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * ratio;
      const a = this.ctx.createGain();
      a.gain.value = amp;
      o.connect(a).connect(g);
      o.start(t);
      o.stop(t + 2.5);
    }
  }

  /** Contrabass and cellos: rounded low tone. */
  bass(t: number, m: number, dur: number, vel: number, bus: AudioNode, attack = 0.6): void {
    bus = this.seat(bus, 0.2);
    const f = mtof(m);
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    const s = this.ctx.createOscillator();
    s.type = 'sine';
    s.frequency.value = f;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    lp.Q.value = 0.7;
    const g = this.ctx.createGain();
    const end = this.env(g, t, vel, attack, Math.max(0, dur - attack), 1.8);
    o.connect(lp); s.connect(lp);
    lp.connect(g).connect(bus);
    o.start(t); s.start(t); o.stop(end); s.stop(end);
  }

  /** Short bowed note for ostinati (spiccato). */
  spiccato(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, m >= 60 ? -0.3 : 0.3);
    const f = mtof(m);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    lp.connect(g).connect(bus);
    for (const det of [-7, 6]) {
      const o = this.ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = det;
      o.connect(lp);
      o.start(t);
      o.stop(t + 0.32);
    }
  }

  timpani(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.1);
    while (m < 38) m += 12; // (the lowest a kettledrum goes; below it there was only the thud of the stick)
    vel *= 0.8;
    const f = mtof(m);
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.6, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 2);
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(vel * 0.7, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    n.connect(lp).connect(ng).connect(bus);
    n.start(t, Math.random());
    n.stop(t + 0.3);
  }

  taiko(t: number, vel: number, bus: AudioNode): void {
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 1);
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 220;
    bp.Q.value = 1.2;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(vel * 0.9, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    n.connect(bp).connect(ng).connect(bus);
    n.start(t, Math.random());
    n.stop(t + 0.2);
  }

  // ---------------------------------------------------------------- The folk and chamber voices
  // (so a quiet piece has more to it than strings holding chords: plucks, reeds, a fiddle, a piano,
  // bells, a hand drum)

  /** A plucked string (Karplus-Strong), cached by note and how long it rings: pizzicato, lute. */
  private pluckCache = new Map<string, AudioBuffer>();
  private pluckBuf(m: number, damp: number, bright: number): AudioBuffer {
    const key = `${m}:${damp}:${bright}`;
    let buf = this.pluckCache.get(key);
    if (!buf) {
      const rate = this.ctx.sampleRate, f = mtof(m), period = Math.max(2, Math.round(rate / f));
      buf = this.ctx.createBuffer(1, Math.floor(rate * 2.4), rate);
      const d = buf.getChannelData(0);
      // the excitation: noise, darker or brighter (a thumb or a nail)
      let lp = 0;
      for (let i = 0; i < period; i++) { lp = lp * (1 - bright) + (Math.random() * 2 - 1) * bright; d[i] = lp * 0.9; }
      for (let i = period; i < d.length; i++) d[i] = (d[i - period] + d[i - period + 1]) * damp;
      this.pluckCache.set(key, buf);
    }
    return buf;
  }

  /** Strings plucked with the finger: short, round, a little woody. */
  pizz(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.2);
    const s = this.ctx.createBufferSource(); s.buffer = this.pluckBuf(m, 0.4955, 0.55); s.playbackRate.value = this.inTune(m);
    const body = this.ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 1500; body.Q.value = 0.9;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    s.connect(body).connect(g).connect(bus); s.start(t); s.stop(t + 1);
  }

  /** A lute or cittern: a brighter pluck through a wooden body, ringing longer. */
  lute(t: number, m: number, vel: number, bus: AudioNode, ring = 2.2): void {
    bus = this.seat(bus, -0.3);
    const s = this.ctx.createBufferSource(); s.buffer = this.pluckBuf(m, 0.4978, 0.8); s.playbackRate.value = this.inTune(m);
    const body = this.ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 280; body.Q.value = 1.2; body.gain.value = 6;
    const top = this.ctx.createBiquadFilter(); top.type = 'lowpass'; top.frequency.value = 3200;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    s.connect(body).connect(top).connect(g).connect(bus); s.start(t); s.stop(t + ring + 0.05);
  }

  /** A solo fiddle: one bowed voice, quick to speak, a lively vibrato, a little rosin on the attack. */
  fiddle(t: number, m: number, dur: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, -0.2);
    const f = mtof(m);
    const o = this.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const vib = this.ctx.createOscillator(); vib.frequency.value = 6.2;
    const vd = this.ctx.createGain(); vd.gain.setValueAtTime(0, t); vd.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.35, dur * 0.5));
    vib.connect(vd).connect(o.frequency);
    const f1 = this.ctx.createBiquadFilter(); f1.type = 'peaking'; f1.frequency.value = 2600; f1.Q.value = 1.6; f1.gain.value = 7;
    const f2 = this.ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 560; f2.Q.value = 1.4; f2.gain.value = 5;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
    const g = this.ctx.createGain(); const end = this.env(g, t, vel, 0.05, Math.max(0, dur - 0.08), 0.28);
    o.connect(f1).connect(f2).connect(lp).connect(g).connect(bus);
    const rosin = this.ctx.createBufferSource(); rosin.buffer = this.noise;
    const rb = this.ctx.createBiquadFilter(); rb.type = 'bandpass'; rb.frequency.value = 3000; rb.Q.value = 2;
    const rg = this.ctx.createGain(); rg.gain.setValueAtTime(vel * 0.25, t); rg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    rosin.connect(rb).connect(rg).connect(bus);
    for (const n of [o, vib]) { n.start(t); n.stop(end); }
    rosin.start(t, Math.random()); rosin.stop(t + 0.15);
  }

  /** A reed: the oboe's nasal double reed (a narrow pulse, formants), the cor anglais's darker one, or the clarinet's hollow one (odd harmonics). */
  reed(t: number, m: number, dur: number, vel: number, bus: AudioNode, kind: 'oboe' | 'clarinet' | 'corang'): void {
    bus = this.seat(bus, kind === 'clarinet' ? 0.2 : 0.1);
    const f = mtof(m);
    const o = this.ctx.createOscillator();
    if (kind !== 'clarinet') {
      const re = new Float32Array(16), im = new Float32Array(16);
      for (let k = 1; k < 16; k++) im[k] = Math.sin(Math.PI * k * 0.22) / k; // a narrow pulse
      o.setPeriodicWave(this.ctx.createPeriodicWave(re, im));
    } else o.type = 'square';
    o.frequency.value = f;
    const vib = this.ctx.createOscillator(); vib.frequency.value = kind === 'oboe' ? 5.6 : 4.6;
    const vd = this.ctx.createGain(); vd.gain.setValueAtTime(0, t); vd.gain.linearRampToValueAtTime(f * (kind === 'oboe' ? 0.006 : 0.003), t + Math.min(0.5, dur * 0.6));
    vib.connect(vd).connect(o.frequency);
    const fa = this.ctx.createBiquadFilter(); fa.type = 'peaking'; fa.frequency.value = kind === 'oboe' ? 1150 : kind === 'corang' ? 780 : 1500; fa.Q.value = 1.8; fa.gain.value = kind === 'clarinet' ? 4 : 9;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'oboe' ? 3600 : kind === 'corang' ? 2300 : 2000; lp.Q.value = 0.5;
    const g = this.ctx.createGain(); const end = this.env(g, t, vel * (kind === 'oboe' ? 0.55 : 0.6), kind === 'oboe' ? 0.05 : 0.09, Math.max(0, dur - 0.1), 0.3);
    o.connect(fa).connect(lp).connect(g).connect(bus);
    for (const n of [o, vib]) { n.start(t); n.stop(end); }
  }

  /** A solo cello: one bow, the wood of the body, each note leaned into and eased off, the vibrato coming in as it holds. */
  cello(t: number, m: number, dur: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.2);
    const f = mtof(m), peak = vel * 0.9;
    const o = this.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const vib = this.ctx.createOscillator(); vib.frequency.value = 5.3;
    const vd = this.ctx.createGain(); vd.gain.setValueAtTime(0, t + Math.min(0.15, dur * 0.3)); vd.gain.linearRampToValueAtTime(f * 0.0075, t + Math.min(0.7, dur * 0.8));
    vib.connect(vd).connect(o.frequency);
    const wood = this.ctx.createBiquadFilter(); wood.type = 'peaking'; wood.frequency.value = 230; wood.Q.value = 1.3; wood.gain.value = 5;
    const sing = this.ctx.createBiquadFilter(); sing.type = 'peaking'; sing.frequency.value = 900; sing.Q.value = 1.1; sing.gain.value = 5;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.5;
    lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(2600, t + Math.max(0.15, dur * 0.5)); lp.frequency.linearRampToValueAtTime(1500, t + dur + 0.3);
    const g = this.ctx.createGain(), att = Math.min(0.14, dur * 0.3), end = t + dur + 0.55;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak * 0.8, t + att);
    g.gain.linearRampToValueAtTime(peak, t + Math.max(att + 0.01, dur * 0.55));
    g.gain.linearRampToValueAtTime(peak * 0.7, t + Math.max(att + 0.02, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(wood).connect(sing).connect(lp).connect(g).connect(bus);
    for (const n of [o, vib]) { n.start(t); n.stop(end + 0.02); }
  }

  /** One voice, without words: a singer's formants over a single line, a little breath, a vibrato that waits. */
  soprano(t: number, m: number, dur: number, vel: number, bus: AudioNode, vowel: Vowel = 'ah'): void {
    bus = this.seat(bus, 0);
    const f = mtof(m), src = this.ctx.createGain(), end = t + dur + 0.75;
    const o = this.ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.988, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.11);
    const vib = this.ctx.createOscillator(); vib.frequency.value = 5.5;
    const vd = this.ctx.createGain(); vd.gain.setValueAtTime(0, t + Math.min(0.25, dur * 0.4)); vd.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(1, dur * 0.9));
    vib.connect(vd).connect(o.frequency);
    const air = this.ctx.createBufferSource(); air.buffer = this.noise; air.loop = true;
    const ag = this.ctx.createGain(); ag.gain.value = 0.035;
    o.connect(src); air.connect(ag).connect(src);
    const g = this.ctx.createGain(), att = Math.min(0.22, dur * 0.35), peak = vel * 1.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak * 0.8, t + att);
    g.gain.linearRampToValueAtTime(peak, t + Math.max(att + 0.01, dur * 0.6));
    g.gain.linearRampToValueAtTime(peak * 0.65, t + Math.max(att + 0.02, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    // (the lowest formant follows the note up, as a singer's does, or the high notes go thin)
    for (const [ff, q, amp] of FORMANTS[vowel]) {
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.max(ff * 1.12, amp === 1 ? f * 1.05 : 0); bp.Q.value = q * 0.55;
      const fg = this.ctx.createGain(); fg.gain.value = amp;
      src.connect(bp).connect(fg).connect(g);
    }
    g.connect(bus);
    for (const n of [o, vib]) { n.start(t); n.stop(end + 0.02); }
    air.start(t, Math.random()); air.stop(end + 0.02);
  }

  /** A hammered dulcimer: a pair of wire strings struck together, not quite in tune with each other, ringing on. */
  dulcimer(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.3);
    const body = this.ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 1900; body.Q.value = 0.9; body.gain.value = 5;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vel * 0.8, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    body.connect(g).connect(bus);
    for (const cents of [-4, 4]) {
      const s = this.ctx.createBufferSource(); s.buffer = this.pluckBuf(m, 0.4986, 0.95);
      s.playbackRate.value = this.inTune(m) * Math.pow(2, cents / 1200);
      s.connect(body); s.start(t + (cents > 0 ? 0.006 : 0)); s.stop(t + 2.1);
    }
  }

  /** A squeezebox for the harbour tunes: two reeds a little apart, the bellows breathing. */
  accordion(t: number, m: number, dur: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.3);
    const f = mtof(m);
    const g = this.ctx.createGain(); const end = this.env(g, t, vel * 0.5, 0.04, Math.max(0, dur - 0.06), 0.18);
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 0.6;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
    bp.connect(lp).connect(g).connect(bus);
    for (const [det, ty] of [[-7, 'square'], [7, 'sawtooth']] as const) { const o = this.ctx.createOscillator(); o.type = ty; o.frequency.value = f; o.detune.value = det; o.connect(bp); o.start(t); o.stop(end); }
  }

  /** A piano: struck strings, a few slightly stretched partials, the hammer's knock, a long decay. */
  piano(t: number, m: number, vel: number, bus: AudioNode, ring = 3.2): void {
    bus = this.seat(bus, (m - 64) * 0.012);
    const f = mtof(m), g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.min(4000, f * 3), t + 1.2);
    lp.connect(g).connect(bus);
    for (const [k, amp] of [[1, 1], [2, 0.45], [3, 0.22], [4, 0.12], [5, 0.06]] as const) {
      const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * k * (1 + 0.0004 * k * k);
      const a = this.ctx.createGain(); a.gain.value = amp; o.connect(a).connect(lp); o.start(t); o.stop(t + ring + 0.1);
    }
    const ham = this.ctx.createBufferSource(); ham.buffer = this.noise;
    const hb = this.ctx.createBiquadFilter(); hb.type = 'bandpass'; hb.frequency.value = Math.min(4000, f * 4); hb.Q.value = 1;
    const hg = this.ctx.createGain(); hg.gain.setValueAtTime(vel * 0.15, t); hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    ham.connect(hb).connect(hg).connect(bus); ham.start(t, Math.random()); ham.stop(t + 0.05);
  }

  /** Glockenspiel and little bells: bright bar partials, quick to fade. */
  glock(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.4);
    const f = mtof(m), g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    g.connect(bus);
    for (const [r, a] of [[1, 1], [2.76, 0.3], [5.4, 0.12], [8.93, 0.05]] as const) {
      const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * r;
      const ag = this.ctx.createGain(); ag.gain.value = a; o.connect(ag).connect(g); o.start(t); o.stop(t + 1.5);
    }
  }

  /** A marimba (Serra's Cane Coast): a rosewood bar over its tube, the fundamental and its tuned partial, a soft mallet knock. */
  marimba(t: number, m: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, 0.3);
    const f = mtof(m), ring = Math.min(1.6, 0.5 + 220 / f), g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    g.connect(bus);
    for (const [r, a, d] of [[1, 1, 1], [4, 0.16, 0.35], [9.9, 0.04, 0.12]] as const) {
      const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * r;
      const ag = this.ctx.createGain(); ag.gain.setValueAtTime(a, t); ag.gain.exponentialRampToValueAtTime(0.0001, t + ring * d);
      o.connect(ag).connect(g); o.start(t); o.stop(t + ring + 0.05);
    }
    const k = this.ctx.createBufferSource(); k.buffer = this.noise;
    const kb = this.ctx.createBiquadFilter(); kb.type = 'bandpass'; kb.frequency.value = Math.min(2400, f * 3); kb.Q.value = 1.4;
    const kg = this.ctx.createGain(); kg.gain.setValueAtTime(vel * 0.12, t); kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    k.connect(kb).connect(kg).connect(bus); k.start(t, Math.random()); k.stop(t + 0.04);
  }

  /** A recorder (Ambry's dances): plainer than the flute, no vibrato, a little chiff on the tongue. */
  recorder(t: number, m: number, dur: number, vel: number, bus: AudioNode): void {
    bus = this.seat(bus, -0.1);
    const f = mtof(m);
    const o = this.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = this.ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    const g2 = this.ctx.createGain(); g2.gain.value = 0.18;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(6000, f * 4);
    const g = this.ctx.createGain(); const end = this.env(g, t, vel * 0.8, 0.03, Math.max(0, dur - 0.08), 0.18);
    o.connect(lp); o2.connect(g2).connect(lp); lp.connect(g).connect(bus);
    const ch = this.ctx.createBufferSource(); ch.buffer = this.noise;
    const cb = this.ctx.createBiquadFilter(); cb.type = 'bandpass'; cb.frequency.value = f * 3; cb.Q.value = 3;
    const cg = this.ctx.createGain(); cg.gain.setValueAtTime(vel * 0.22, t); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    ch.connect(cb).connect(cg).connect(bus);
    for (const n of [o, o2]) { n.start(t); n.stop(end); }
    ch.start(t, Math.random()); ch.stop(t + 0.07);
  }

  /** A frame drum (a bodhrán, a tambour): a soft low boom, or a slap on the skin's edge. */
  frameDrum(t: number, vel: number, bus: AudioNode, slap = false): void {
    bus = this.seat(bus, 0.1);
    const o = this.ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(slap ? 210 : 130, t); o.frequency.exponentialRampToValueAtTime(slap ? 160 : 72, t + 0.12);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel * (slap ? 0.5 : 1), t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + (slap ? 0.22 : 0.5));
    o.connect(g).connect(bus); o.start(t); o.stop(t + 0.6);
    const n = this.ctx.createBufferSource(); n.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = slap ? 1800 : 600; bp.Q.value = 1.1;
    const ng = this.ctx.createGain(); ng.gain.setValueAtTime(vel * (slap ? 0.45 : 0.25), t); ng.gain.exponentialRampToValueAtTime(0.0001, t + (slap ? 0.09 : 0.06));
    n.connect(bp).connect(ng).connect(bus); n.start(t, Math.random()); n.stop(t + 0.12);
  }

  /** Suspended cymbal roll swelling into a downbeat. */
  swell(t: number, dur: number, vel: number, bus: AudioNode): void {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    n.loop = true;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.2);
    n.connect(hp).connect(g).connect(bus);
    n.start(t);
    n.stop(t + dur + 1.3);
  }
}
