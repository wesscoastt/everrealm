// npm run sounds [-- --dry] [-- --kind sfx|amb|voice] [-- --only <id or character key>] [-- --redo] [-- --reserve <credits>]
//
// Makes the recorded sounds in src/data/soundBank.ts with ElevenLabs and writes them to public/audio/el/,
// then rewrites public/audio/el/index.json from what is on disk. Only what's missing is made, so it can be run
// again any time (and --redo remakes the ones named with --only). The key comes from .env (ELEVENLABS_API_KEY,
// put there by `npx @elevenlabs/cli onboard init`) and never leaves this machine.
//
// Voices: each character in VOICE_CAST with a description gets a designed voice, saved to the account once;
// the ids are kept in scripts/sound-voices.json so later runs reuse them.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { AMB_RECS, PREMADE, SFX_RECS, VOICE_CAST, soundFile, type SoundIndex } from '../src/data/soundBank';

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : undefined; };
const RESERVE = Number(opt('reserve') ?? 0) || 0;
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
/** An error that stops the whole run (every job after it would fail the same way). */
class Fatal extends Error {}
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
  for (const c of VOICE_CAST) {
    const files = c.lines.map((_, n) => soundFile('voice', c.key, n)).filter((f) => existsSync(out(f)));
    if (files.length) for (const n of [c.name, ...(c.aka ?? [])]) idx.voice[n] = files;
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
  // Which voice each character has (scripts/sound-voices.json): designed voices are saved to the account; past the
  // plan's ten saved voices, a minor character's is deleted once their lines are recorded (owner's OK, 2026-12-17)
  type VoiceBook = { voices: Record<string, string>; deleted: string[] };
  const raw = existsSync(VOICES) ? JSON.parse(readFileSync(VOICES, 'utf8')) : {};
  const book: VoiceBook = raw.voices ? raw : { voices: raw, deleted: [] };
  const voices = book.voices;
  const keepBook = () => writeFileSync(VOICES, JSON.stringify(book, null, 1) + '\n');
  const cast = (k: string) => VOICE_CAST.find((x) => x.key === k);
  const premade = new Set<string>(Object.values(PREMADE));
  const designed = (k: string) => !!voices[k] && !premade.has(voices[k]);
  const linesDone = (k: string) => { const c = cast(k); return !!c && c.lines.every((_, n) => existsSync(out(soundFile('voice', c.key, n)))); };
  const releasable = (k: string) => designed(k) && !book.deleted.includes(k) && !cast(k)?.keep && linesDone(k);
  const release = async (k: string) => {
    try { await (await api()).voices.delete(voices[k]); } catch (e) {
      if ((e as { statusCode?: number }).statusCode === 401) throw new Fatal('the API key may not delete voices: give it Voices "Write" access in ElevenLabs (Developers, API keys), then run this again');
      throw e;
    }
    book.deleted.push(k); keepBook();
    console.log(`  released ${cast(k)?.name ?? k}'s voice from the account (their lines are recorded)`);
  };
  const freeSlot = async () => {
    const sub = await (await api()).user.subscription.get();
    if ((sub.voiceSlotsUsed ?? 0) < (sub.voiceLimit ?? 10)) return;
    const k = Object.keys(voices).find(releasable);
    if (!k) throw new Error('no voice slot free: every saved voice is kept or still has lines to record');
    await release(k);
  };
  const taken = (id: string, key: string) => Object.entries(voices).find(([k, v]) => k !== key && v === id)?.[0];
  const voiceOf = async (key: string): Promise<string> => {
    const id = await pickVoice(key);
    // (owner 2026-12-17: "each person should sound different": a voice already someone else's is refused, and their lines wait)
    const other = taken(id, key);
    if (other) throw new Error(`${key} would share a voice with ${other}; give ${key} a voice of their own`);
    if (voices[key] !== id) { voices[key] = id; keepBook(); }
    return id;
  };
  const designText = (t: string) => { const m = t.slice(100).search(/[.!?](\s|$)/); return m < 0 ? t : t.slice(0, 101 + m); };
  const seedOf = (k: string) => [...k].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 2147483647;
  const pickVoice = async (key: string): Promise<string> => {
    const c = cast(key)!;
    if (voices[key] && !book.deleted.includes(key)) return voices[key];
    if (!c.describe) { if (c.fallback) return c.fallback; throw new Error(`${key} has no description`); }
    const el = await api();
    await freeSlot();
    // Design from the description (seeded by the key, so a voice designed again comes out close), save it under the game's name
    const d = await el.textToVoice.design({ voiceDescription: c.describe, text: designText(c.sample), modelId: 'eleven_ttv_v3', seed: seedOf(key) });
    const v = await el.textToVoice.create({ voiceName: `Everrealm: ${c.name}`, voiceDescription: c.describe, generatedVoiceId: d.previews[0].generatedVoiceId });
    voices[key] = v.voiceId;
    book.deleted = book.deleted.filter((x) => x !== key);
    keepBook();
    console.log(`  designed a voice for ${c.name}`);
    return v.voiceId;
  };
  // The story's cast first, then everyone else, the Counties (where players start) before Morrow and Serra
  const landOrder = ['counties', 'morrow', 'serra', 'other'];
  const order = [...VOICE_CAST].sort((x, y) => Number(!x.story) - Number(!y.story) || landOrder.indexOf(x.land ?? 'other') - landOrder.indexOf(y.land ?? 'other'));
  for (const c of order) c.lines.forEach((text, n) => {
    const rel = soundFile('voice', c.key, n);
    if (!want('voice', c.key) || !need(rel, c.key)) return;
    jobs.push({ kind: 'voice', id: c.key, rel, what: `${c.name}: "${text}"`, chars: text.length, run: async () => bytes(await (await api()).textToSpeech.convert(await voiceOf(c.key), { text, modelId: 'eleven_v4', outputFormat: 'mp3_44100_128', voiceSettings: { stability: 0.5, similarityBoost: 0.75 } })) });
  });

  const secs = jobs.reduce((a, j) => a + (j.secs ?? 0), 0), chars = jobs.reduce((a, j) => a + (j.chars ?? 0), 0);
  const designs = new Set(jobs.filter((j) => j.kind === 'voice' && (!voices[j.id] || book.deleted.includes(j.id)) && cast(j.id)?.describe).map((j) => j.id)).size;
  console.log(`${jobs.length} to make: ${jobs.filter((j) => j.kind === 'sfx').length} effects, ${jobs.filter((j) => j.kind === 'amb').length} loops, ${jobs.filter((j) => j.kind === 'voice').length} lines; ${Math.round(secs)} s of sound, ${chars} characters of speech, ${designs} voices to design.`);
  if (DRY) { for (const j of jobs) console.log(`  ${j.rel}  ${j.what.slice(0, 90)}`); return; }
  let failed = 0;
  for (const j of jobs) {
    // (--reserve N: stop while N of the month's credits are still left, for whatever else needs them)
    if (RESERVE && jobs.indexOf(j) % 8 === 0) {
      const sub = await retry(async () => (await api()).user.subscription.get());
      const left = (sub.characterLimit ?? 0) - (sub.characterCount ?? 0);
      if (left < RESERVE) { console.log(`stopping: ${left} credits left, keeping ${RESERVE} in reserve`); break; }
    }
    try {
      save(j.rel, await retry(j.run));
      if (j.kind === 'voice' && releasable(j.id)) await release(j.id);
    } catch (e) {
      if (e instanceof Fatal) { console.log(`stopped: ${e.message}`); failed++; break; }
      failed++; console.log(`  FAILED ${j.rel}: ${String(e).slice(0, 200)}`);
    }
  }
  writeIndex();
  if (failed) { console.log(`${failed} failed; run again to retry them.`); process.exitCode = 1; }
}

main().catch((e) => { console.error(String(e)); process.exit(1); });
