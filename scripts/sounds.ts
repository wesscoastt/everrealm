// npm run sounds [-- --dry] [-- --kind sfx|amb|voice] [-- --only <id or character key>] [-- --redo] [-- --reserve <credits>] [-- --max <n>]
//
// Makes the recorded sounds in src/data/soundBank.ts with ElevenLabs and writes them to public/audio/el/,
// then rewrites public/audio/el/index.json from what is on disk. Only what's missing is made, so it can be run
// again any time (and --redo remakes the ones named with --only). The key comes from .env (ELEVENLABS_API_KEY,
// put there by `npx @elevenlabs/cli onboard init`) and never leaves this machine.
//
// Voices: see the note at the voices below. Every person has their own, and once recorded it never changes.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { NPCS } from '../src/data/npcs';
import '../src/data/content';
import { AMB_RECS, DESIGN_PAUSE, SFX_RECS, VOICE_CAST, designLines, soundFile, type SoundIndex } from '../src/data/soundBank';

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : undefined; };
const RESERVE = Number(opt('reserve') ?? 0) || 0, MAX = Number(opt('max') ?? 0) || Infinity;
const DRY = !!opt('dry'), REDO = !!opt('redo'), KIND = opt('kind') as string | undefined, ONLY = opt('only') as string | undefined;
const PUB = 'public', VOICES = 'scripts/sound-voices.json';
const want = (kind: string, id: string) => (!KIND || KIND === kind) && (!ONLY || ONLY === id);
const out = (rel: string) => join(PUB, rel);
const need = (rel: string, id: string) => !existsSync(out(rel)) || (REDO && ONLY === id);

async function bytes(a: unknown): Promise<Buffer> {
  // The SDK hands back a web ReadableStream (or a Node stream on some calls): read it whole either way
  const s = a && typeof (a as ReadableStream).getReader === 'function' ? Readable.fromWeb(a as never) : (a as Readable);
  const parts: Buffer[] = [];
  for await (const c of s) parts.push(Buffer.from(c));
  return Buffer.concat(parts);
}
/** Try again after a wait when ElevenLabs says too many requests (429), up to six times. */
async function retry<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code !== 429 || i >= 5) throw e;
      const wait = 4000 * (i + 1);
      console.log(`  rate limited; waiting ${wait / 1000} s`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}
function save(rel: string, buf: Buffer) { mkdirSync(dirname(out(rel)), { recursive: true }); writeFileSync(out(rel), buf); console.log(`  wrote ${rel} (${Math.round(buf.length / 1024)} KB)`); }

function writeIndex() {
  const idx: SoundIndex = { sfx: {}, amb: {}, voice: {} };
  for (const r of SFX_RECS) {
    const files = Array.from({ length: r.variants ?? 1 }, (_, n) => soundFile('sfx', r.id, n)).filter((f) => existsSync(out(f)));
    if (files.length) idx.sfx[r.sfx] = files;
  }
  for (const r of AMB_RECS) { const f = soundFile('amb', r.id); if (existsSync(out(f))) idx.amb[r.layer] = f; }
  const saved: Record<string, string> = (() => { const r = existsSync(VOICES) ? JSON.parse(readFileSync(VOICES, 'utf8')) : {}; return r.voices ?? r; })();
  idx.split = {}; idx.byId = {};
  for (const c of VOICE_CAST) {
    // a saved voice: a file a line; a designed take: one file, split in the game at its pauses into its lines
    const files = saved[c.key] ? c.lines.map((_, n) => soundFile('voice', c.key, n)).filter((f) => existsSync(out(f))) : [soundFile('voice', c.key, 0)].filter((f) => existsSync(out(f)));
    if (!saved[c.key] && files.length) idx.split[files[0]] = designLines(c).length;
    if (files.length) { for (const id of [c.key, ...(c.ids ?? [])]) idx.byId![id] = files; for (const n of [c.name, ...(c.aka ?? [])]) if (!idx.voice[n]) idx.voice[n] = files; }
  }
  mkdirSync(join(PUB, 'audio/el'), { recursive: true });
  writeFileSync(join(PUB, 'audio/el/index.json'), JSON.stringify(idx, null, 1));
  console.log(`index: ${Object.keys(idx.sfx).length} effects, ${Object.keys(idx.amb).length} ambience layers, ${Object.keys(idx.voice).length} voices`);
}

async function main() {
  // What's to be made, and roughly what it costs (effects and loops by the second, speech by the character)
  const jobs: { kind: string; id: string; rel: string; what: string; secs?: number; chars?: number; run: () => Promise<Buffer> }[] = [];
  let client: any = null;
  const api = async () => {
    if (client) return client;
    if (existsSync('.env')) process.loadEnvFile('.env');
    if (!process.env.ELEVENLABS_API_KEY) throw new Error('No ELEVENLABS_API_KEY: run `npx -y @elevenlabs/cli@latest onboard init` in this folder first.');
    const { ElevenLabsClient } = await import('@elevenlabs/elevenlabs-js');
    return (client = new ElevenLabsClient());
  };
  for (const r of SFX_RECS) for (let n = 0; n < (r.variants ?? 1); n++) {
    const rel = soundFile('sfx', r.id, n);
    if (!want('sfx', r.id) || !need(rel, r.id)) continue;
    jobs.push({ kind: 'sfx', id: r.id, rel, what: r.prompt, secs: r.secs, run: async () => bytes(await (await api()).textToSoundEffects.convert({ text: r.prompt, modelId: 'eleven_text_to_sound_v3', durationSeconds: r.secs, promptInfluence: r.influence ?? 0.45, outputFormat: 'mp3_44100_128' })) });
  }
  for (const r of AMB_RECS) {
    const rel = soundFile('amb', r.id);
    if (!want('amb', r.id) || !need(rel, r.id)) continue;
    jobs.push({ kind: 'amb', id: r.id, rel, what: r.prompt, secs: r.secs ?? 30, run: async () => bytes(await (await api()).textToSoundEffects.convert({ text: r.prompt, modelId: 'eleven_text_to_sound_v3', durationSeconds: r.secs ?? 30, promptInfluence: 0.4, loop: true, outputFormat: 'mp3_44100_96' })) });
  }
  // Voices. The first thirteen have voices saved to the account (scripts/sound-voices.json), and their lines are
  // spoken one file each. Everyone else (owner 2026-12-18: "npcs you speak to need voices too") is recorded in one go
  // from their voice's design: all their greetings in one take, kept as one file the game splits at the pauses. No
  // voice is saved, so the plan's ten slots don't matter, and once made the recording is theirs for good, never
  // remade unless asked (--redo), so a person's voice doesn't change (owner: "make sure each person has their own
  // voice and that it doesnt change"). Each description is their own, and so is each voice.
  const raw = existsSync(VOICES) ? JSON.parse(readFileSync(VOICES, 'utf8')) : {};
  const voices: Record<string, string> = raw.voices ?? raw;
  const seedOf = (k: string) => [...k].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 2147483647;
  // The story's cast first, then everyone else, the Counties (where players start) before Morrow and Serra
  const landOrder = ['counties', 'morrow', 'serra', 'other'];
  // ...and within a land, nearest Hollin Ford first (where every player starts), so people are voiced in about
  // the order players meet them
  const where = new Map<string, number>();
  for (const n of NPCS as { id: string; schedule?: { at: [number, number] }[] }[]) {
    const p = n.schedule?.[0]?.at;
    if (p) where.set(n.id, Math.hypot(p[0] - 175, p[1] - 185));
  }
  const far = (c: { key: string }) => where.get(c.key) ?? 1e9;
  const order = [...VOICE_CAST].sort((x, y) => Number(!x.story) - Number(!y.story) || landOrder.indexOf(x.land ?? 'other') - landOrder.indexOf(y.land ?? 'other') || far(x) - far(y));
  for (const c of order) {
    if (!want('voice', c.key)) continue;
    const vid = voices[c.key];
    if (vid) {
      c.lines.forEach((text, n) => {
        const rel = soundFile('voice', c.key, n);
        if (!need(rel, c.key)) return;
        jobs.push({ kind: 'voice', id: c.key, rel, what: `${c.name}: "${text}"`, chars: text.length, run: async () => bytes(await (await api()).textToSpeech.convert(vid, { text, modelId: 'eleven_v4', outputFormat: 'mp3_44100_128', voiceSettings: { stability: 0.5, similarityBoost: 0.75 } })) });
      });
      continue;
    }
    if (!c.describe) continue;
    const rel = soundFile('voice', c.key, 0);
    if (!need(rel, c.key)) continue;
    const text = designLines(c).join(DESIGN_PAUSE);
    jobs.push({ kind: 'voice', id: c.key, rel, what: `${c.name}: ${designLines(c).length} lines`, chars: text.length, run: async () => {
      const d = await (await api()).textToVoice.design({ voiceDescription: c.describe!, text, modelId: 'eleven_ttv_v3', seed: seedOf(c.key), outputFormat: 'mp3_44100_64' });
      return Buffer.from(d.previews[0].audioBase64, 'base64');
    } });
  }

  const secs = jobs.reduce((a, j) => a + (j.secs ?? 0), 0), chars = jobs.reduce((a, j) => a + (j.chars ?? 0), 0);
  const designs = jobs.filter((j) => j.kind === 'voice' && !voices[j.id]).length;
  console.log(`${jobs.length} to make: ${jobs.filter((j) => j.kind === 'sfx').length} effects, ${jobs.filter((j) => j.kind === 'amb').length} loops, ${jobs.filter((j) => j.kind === 'voice').length} lines; ${Math.round(secs)} s of sound, ${chars} characters of speech, ${designs} voices to design.`);
  if (DRY) { for (const j of jobs) console.log(`  ${j.rel}  ${j.what.slice(0, 90)}`); return; }
  let failed = 0, creditsLeft = Infinity;
  for (const j of jobs.slice(0, MAX)) {
    // (--reserve N: stop while N of the month's credits are still left, for whatever else needs them)
    // (every eighth job while there are plenty, every job once they run low)
    if (RESERVE && (jobs.indexOf(j) % 8 === 0 || creditsLeft < RESERVE + 3000)) {
      const sub = await retry(async () => (await api()).user.subscription.get());
      const left = (sub.characterLimit ?? 0) - (sub.characterCount ?? 0);
      creditsLeft = left;
      if (left < RESERVE) { console.log(`stopping: ${left} credits left, keeping ${RESERVE} in reserve`); break; }
    }
    try {
      save(j.rel, await retry(j.run));
      if (j.kind === 'voice' && jobs.indexOf(j) % 20 === 19) writeIndex(); // (a long run: what's done is in the game as it goes)
    } catch (e) {
      failed++; console.log(`  FAILED ${j.rel}: ${String(e).slice(0, 200)}`);
    }
  }
  writeIndex();
  if (failed) { console.log(`${failed} failed; run again to retry them.`); process.exitCode = 1; }
}

main().catch((e) => { console.error(String(e)); process.exit(1); });
