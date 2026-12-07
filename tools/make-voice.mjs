#!/usr/bin/env node
/* Makes the game's voice clips with Google Cloud Text-to-Speech (SPEC §11).

   node tools/make-voice.mjs list
       How many clips and characters, and how many are made; writes audio/lines.json (each clip's file and words).
   node tools/make-voice.mjs sample [Voice ...] [--rate 0.9]
       A few lines in each voice, into audio/samples/, with audio/samples/index.html to listen on a phone.
       Default voices: Sulafat Vindemiatrix Leda Achernar Aoede Autonoe.
   node tools/make-voice.mjs make --voice Sulafat [--rate 0.9] [--only pet_] [--force] [--prune] [--switch]
                                  [--retake] [--redo ID,ID]
       Makes every clip that is missing or in another voice or speed, then writes audio/manifest.json (the game
       plays only clips listed there) and audio/made.json (the voice and speed of each clip).
       Run it again after an error or Ctrl-C: it carries on where it stopped.
       --only pet_   just the lines whose key starts with this
       --force       make them again even if they are done (e.g. after changing a line's punctuation)
       --prune       delete clips whose words are no longer in the game
       --switch      change every clip to a new voice or speed (needed once clips exist in another one)
       --retake      new takes for clips that sound cut off or have a long gap (see below)
       --redo ID,ID  make these clips again, e.g. one that sounds wrong (IDs are file names, .mp3 optional).
                     Google may give back the very same audio: then give the clip other words in SPOKEN (below).

   With ffmpeg installed, every clip is also measured (audio/levels.json): its loudness, where the speech starts,
   how it ends and its longest pause. The manifest then gives each clip a volume and a start point, so all lines
   are equally loud and none starts with a long breath. A new clip that ends mid-word or has a gap over 1.5 s
   gets up to two more takes, and the best one is kept. Without ffmpeg, clips play as Google made them.

   Needs Node 22.7+ (or 20.19+) and a Google Cloud API key with the Text-to-Speech API turned on:
       GOOGLE_TTS_KEY=... node tools/make-voice.mjs make --voice Sulafat
   Behind an HTTPS proxy, also set NODE_USE_ENV_PROXY=1. "Sulafat" is short for en-US-Chirp3-HD-Sulafat. */
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const AUDIO = join(ROOT, 'audio');
const API = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const SAMPLE_VOICES = ['Sulafat', 'Vindemiatrix', 'Leda', 'Achernar', 'Aoede', 'Autonoe'];
const USAGE = 'Usage: node tools/make-voice.mjs list | sample [Voice ...] [--rate R] | make --voice NAME [--rate R] [--only PREFIX] [--force] [--prune] [--switch] [--retake] [--redo ID,ID]';

function fail(msg) { console.error(msg); process.exit(1); }

/* ---------- arguments ---------- */
const [cmd, ...rest] = process.argv.slice(2);
const VALUED = new Set(['voice', 'rate', 'only', 'redo']), SWITCHES = new Set(['force', 'prune', 'switch', 'retake']);
const flags = {}, positional = [];
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (!a.startsWith('--')) { positional.push(a); continue; }
  let [name, value] = a.slice(2).split(/=(.*)/s);
  if (VALUED.has(name)) {
    if (value === undefined) { value = rest[i + 1]; i++; }
    if (value === undefined || value === '' || value.startsWith('--')) fail(`--${name} needs a value.\n${USAGE}`);
    flags[name] = value;
  } else if (SWITCHES.has(name) && value === undefined) flags[name] = true;
  else fail(`Unknown option: ${a}\n${USAGE}`);
}
if (cmd !== 'sample' && positional.length) fail(`Unexpected: ${positional.join(' ')}\n${USAGE}`);
const voiceName = v => (/-/.test(v) ? v : `en-US-Chirp3-HD-${v}`);
const rate = Number(flags.rate ?? 0.9);

/* ---------- how to say a few made-up words ----------
   The voice misreads letter sounds: "fff" comes out as "eff eff eff", "juh" as nothing, "wuh" as "double-you".
   Google takes a pronunciation (IPA) for a word, but only one with a vowel in it and no length marks, so a long
   "fff" can't be made: the nearest is the sound plus a light "uh" (as the game already says "buh" and "duh").
   "make" remakes a clip when its entry here changes. */
const SAY_AS = {
  juh: 'dʒʌ', wuh: 'wʌ', huh: 'hʌ', kwuh: 'kwʌ', ih: 'ɪh',             // a plain 'ɪ' is dropped: "I! like igloo"
  fff: 'fʌ', sss: 'sʌ', vvv: 'vʌ', lll: 'lʌ', mmm: 'mmmə', nnn: 'nʌ', rrr: 'ɹʌ', zzz: 'zʌ', ks: 'əks',
};
const sayAs = text => Object.entries(SAY_AS).flatMap(([w, ipa]) => {
  const m = text.match(new RegExp(`(?<![\\p{L}'])${w}(?![\\p{L}'])`, 'iu'));
  return m ? [[m[0], ipa]] : [];
});

/* ---------- lines the voice says badly as written ----------
   By clip id (the file name), the words to send to the voice instead of the line's own. The caption still shows
   the line's own words, so send the same words written another way: a number as a word, other punctuation.
   Google can give the same audio for the same words, so this is how to get a new take of one clip.
   "make" remakes a clip when its entry here changes. */
const SPOKEN = {
  'wolf_wrong-ikp2hy': "That's five! Find one!",      // "That's 5. Find 1!" whispered the "five"
};
const spokenOf = c => (Object.hasOwn(SPOKEN, c.id) ? SPOKEN[c.id] : c.text);
if (!(rate >= 0.25 && rate <= 2)) fail('--rate must be between 0.25 and 2 (1 is normal speed).');

let voiceList;
try { ({ voiceList } = await import('../js/voice-list.js')); }
catch (e) { fail(`Could not load the game's lines (${e.message}).\nThis needs Node 22.7 or newer (or 20.19+); you have ${process.version}.`); }

/* ---------- files ---------- */
const readJSON = async (f, dflt) => { try { return JSON.parse(await readFile(join(AUDIO, f), 'utf8')); } catch { return dflt; } };
async function writeWhole(file, data) {                       // write to a temp file, then rename: never a half-written clip
  const tmp = file + '.tmp';
  await writeFile(tmp, data); await rename(tmp, file);
}

/* ---------- Ctrl-C: finish cleanly ----------
   The first Ctrl-C stops the requests in flight, then the manifest and made.json are saved as usual.
   A second Ctrl-C quits at once (the next run still repairs everything). */
const stopCtl = new AbortController();
const stopped = () => stopCtl.signal.aborted;
const stopErr = () => new Error('stopped by Ctrl-C');
function catchCtrlC() {
  process.on('SIGINT', () => {
    if (stopped()) process.exit(130);
    console.log('\nStopping: saving what is done (Ctrl-C again to quit now)...');
    stopCtl.abort();
  });
}
const pause = ms => new Promise(ok => {
  const t = setTimeout(ok, ms);
  stopCtl.signal.addEventListener('abort', () => { clearTimeout(t); ok(); }, { once: true });
});

/* ---------- measuring clips (ffmpeg) ----------
   Loudness and true peak from ffmpeg's EBU R128 meter; the rest from 10 ms and 5 ms levels. Every Google clip has
   a little hiss (about -50 dBFS), so "speech" means within 20 dB of the clip's own loud parts. */
const TARGET_LUFS = -20, CEILING_DBTP = -1;              // the game's clip volume, and the most a peak may reach
const CUT_END_DB = -10, LONG_PAUSE_S = 1.5;              // an end this loud is cut off mid-sound; a gap this long is odd
const LATE_START_S = 0.2, LEAD_S = 0.08;                 // speech starting later than this is played from just before it
let ffmpegOk = null;
const hasFfmpeg = () => (ffmpegOk ??= spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0);
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
function measure(input) {                                  // input: a file path or an MP3 Buffer
  return new Promise(ok => {
    const fromBuf = Buffer.isBuffer(input);
    const p = spawn('ffmpeg', ['-hide_banner', '-nostats', '-i', fromBuf ? 'pipe:0' : input, '-af', 'ebur128=peak=true',
      '-f', 'f32le', '-ac', '1', '-ar', '24000', 'pipe:1'], { stdio: [fromBuf ? 'pipe' : 'ignore', 'pipe', 'pipe'] });
    const out = [], err = [];
    p.stdout.on('data', d => out.push(d)); p.stderr.on('data', d => err.push(d));
    p.on('error', () => ok(null));
    p.on('close', code => {
      if (code !== 0) return ok(null);
      const b = Buffer.concat(out), log = Buffer.concat(err).toString(), sum = log.slice(log.lastIndexOf('Summary:'));
      const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
      const num = re => { const m = re.exec(sum); return m ? Number(m[1]) : NaN; };
      ok(analyse(x, 24000, num(/I:\s+(-?[\d.]+) LUFS/), num(/Peak:\s+(-?[\d.]+) dBFS/)));
    });
    if (fromBuf) { p.stdin.on('error', () => { /* ffmpeg quit early: close reports it */ }); p.stdin.end(input); }
  });
}
function analyse(x, sr, lufs, tp) {
  const db = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return 10 * Math.log10(s / Math.max(1, b - a) + 1e-20); };
  const frames = n => { const f = []; for (let i = 0; i + n <= x.length; i += n) f.push(db(i, i + n)); return f; };
  const F = frames(sr / 100);
  if (F.length < 5) return null;
  const ref = [...F].sort((a, b) => a - b)[Math.floor(F.length * 0.95)];
  const on = F.map(d => d >= ref - 20);
  for (let i = 0; i < on.length; i++) if (on[i] && !on[i - 1] && !on[i + 1]) on[i] = false;   // one loud frame: a click or breath
  const first = on.findIndex((v, i) => v && on[i + 1] && on[i + 2]);
  let last = -1; for (let i = on.length - 1; i >= 2; i--) if (on[i] && on[i - 1] && on[i - 2]) { last = i; break; }
  if (first < 0 || last < 0) return null;
  let pause = 0; for (let i = first, run = 0; i <= last; i++) { run = on[i] ? 0 : run + 1; pause = Math.max(pause, run); }
  const E = frames(sr / 200);                                // the end: skip the final fade, then the 20 ms before it
  let k = E.length; while (k > 4 && E[k - 1] < Math.max(...E.slice(k - 5, k - 1)) - 12) k--;
  const end = db(Math.max(0, (k - 4) * sr / 200), k * sr / 200) - ref;
  return { lufs: Number.isFinite(lufs) ? r1(lufs) : null, tp: Number.isFinite(tp) ? r1(tp) : null,
    start: r2(first / 100), end: r1(end), pause: r2(pause / 100), len: r2(x.length / sr) };
}
const faults = m => (m ? Math.max(0, m.end - CUT_END_DB) + 10 * Math.max(0, m.pause - LONG_PAUSE_S) : 0);   // 0 = sounds fine
/* The volume (dB) and start point (s) the game plays a clip with, or null when it plays as it is. */
function adjust(m) {
  if (!m) return null;
  let gain = m.lufs != null && m.lufs > -60 ? TARGET_LUFS - m.lufs : 0;
  if (m.tp != null) gain = Math.min(gain, CEILING_DBTP - m.tp);
  gain = r1(Math.max(-12, Math.min(8, gain)));
  const from = m.start > LATE_START_S ? r2(m.start - LEAD_S) : 0;
  return Math.abs(gain) >= 0.5 || from ? [gain, from] : null;
}

/* ---------- Google Text-to-Speech ---------- */
const needKey = () => process.env.GOOGLE_TTS_KEY || fail('Set GOOGLE_TTS_KEY to a Google Cloud API key that has the Text-to-Speech API turned on.');
async function synth(text, voice) {
  const key = needKey();
  const name = voiceName(voice), languageCode = name.split('-').slice(0, 2).join('-');
  const input = { text }, say = sayAs(text);
  if (say.length) input.customPronunciations = { pronunciations: say.map(([phrase, pronunciation]) => ({ phrase, phoneticEncoding: 'PHONETIC_ENCODING_IPA', pronunciation })) };
  const body = JSON.stringify({ input, voice: { languageCode, name }, audioConfig: { audioEncoding: 'MP3', speakingRate: rate, sampleRateHertz: 24000 } });
  for (let tryNo = 1; ; tryNo++) {
    let retry, msg;
    try {
      const signal = AbortSignal.any([AbortSignal.timeout(30000), stopCtl.signal]);
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key }, body, signal });
      if (r.ok) { const j = await r.json(); if (j.audioContent) return Buffer.from(j.audioContent, 'base64'); retry = true; msg = 'empty answer'; }
      else { retry = r.status === 429 || r.status >= 500; msg = `Google TTS ${r.status}: ${(await r.text()).slice(0, 300)}`; }
    } catch (e) { retry = true; msg = `network: ${e.message}`; }   // dropped connection, timeout, cut-off answer
    if (stopped()) throw stopErr();
    if (!retry || tryNo >= 6) throw new Error(msg);
    await pause(1000 * 2 ** tryNo * (0.75 + Math.random() / 2));
    if (stopped()) throw stopErr();
  }
}

/* Run jobs a few at a time. After the first error no new job starts; the running ones finish before we return. */
async function pool(items, n, job, onProgress) {
  let i = 0, done = 0, firstErr = null;
  const worker = async () => {
    while (i < items.length && !firstErr && !stopped()) {
      const it = items[i++];
      try { await job(it); done++; onProgress(done); } catch (e) { firstErr = firstErr || e; }
    }
  };
  await Promise.allSettled(Array.from({ length: Math.min(n, items.length) }, worker));
  if (firstErr) throw firstErr;
  if (stopped()) throw stopErr();
}

const list = voiceList();
const chars = xs => xs.reduce((a, c) => a + spokenOf(c).length, 0);   // characters sent to Google (what it bills)
for (const id of Object.keys(SPOKEN)) if (!list.some(c => c.id === id)) console.log(`SPOKEN has ${id}, which is no longer a line in the game.`);
const mp3 = id => join(AUDIO, id + '.mp3');

if (cmd === 'list') {
  if (Object.keys(flags).length) fail(`list takes no options.\n${USAGE}`);
  await mkdir(AUDIO, { recursive: true });
  await writeFile(join(AUDIO, 'lines.json'), JSON.stringify(list.map(({ id, text }) => ({ file: id + '.mp3', text })), null, 1) + '\n');
  const man = await readJSON('manifest.json', { clips: [] }), inMan = new Set(man.clips || []);
  const have = new Set((await readdir(AUDIO)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)));
  const ids = new Set(list.map(c => c.id)), missing = list.filter(c => !inMan.has(c.id));
  console.log(`${list.length} clips, ${chars(list)} characters. In the game${man.voice ? ` (${man.voice}, speed ${man.rate})` : ''}: ${list.length - missing.length}. Still to make: ${missing.length} (${chars(missing)} characters).`);
  const lv = await readJSON('levels.json', {}), bad = list.filter(c => inMan.has(c.id) && faults(lv[c.id]) > 0);
  if (bad.length) console.log(`${bad.length} clips sound cut off or have a long gap (make --retake tries new takes): ${bad.map(c => c.id).join(' ')}`);
  const stale = [...have].filter(id => !ids.has(id));
  if (stale.length) console.log(`${stale.length} old clips whose words are no longer in the game (make --prune deletes them).`);
  console.log('Wrote audio/lines.json');
} else if (cmd === 'sample') {
  const voices = [...positional, ...(flags.voice ? [flags.voice] : [])];
  if (flags.only || flags.force || flags.prune || flags.switch) fail('sample takes voice names and --rate only.');
  const pickOne = (key, has) => list.find(c => c.key === key && (!has || c.text.includes(has)));
  const lines = [pickOne('hi'), pickOne('map_next', 'The baby jaguar'), pickOne('pet_ask', 'The baby panda'), pickOne('wolf_find', '3'), pickOne('letter', 'B!'), pickOne('yay', 'the baby flamingo')].filter(Boolean);
  needKey();
  const dir = join(AUDIO, 'samples'); await mkdir(dir, { recursive: true });
  const rows = [];
  for (const v of voices.length ? voices : SAMPLE_VOICES) {
    console.log(voiceName(v));
    for (const [i, c] of lines.entries()) { const f = `${v}-${i + 1}.mp3`; await writeWhole(join(dir, f), await synth(spokenOf(c), v)); rows.push({ v, f, text: c.text }); }
  }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  await writeFile(join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Voice samples</title><style>body{font:16px system-ui;margin:16px}h2{margin:24px 0 6px}p{margin:6px 0}audio{width:100%}</style>
<h1>Voice samples (speed ${rate})</h1>${[...new Set(rows.map(r => r.v))].map(v => `<h2>${esc(v)}</h2>` + rows.filter(r => r.v === v).map(r => `<p>${esc(r.text)}</p><audio controls preload="none" src="${esc(encodeURIComponent(r.f))}"></audio>`).join('')).join('\n')}\n`);
  console.log('Wrote audio/samples/ - open audio/samples/index.html');
} else if (cmd === 'make') {
  await mkdir(AUDIO, { recursive: true });
  for (const f of (await readdir(AUDIO)).filter(f => f.endsWith('.tmp'))) await unlink(join(AUDIO, f));   // left by a stopped run
  const man = await readJSON('manifest.json', { v: '', voice: null, rate: null, clips: [] });
  /* made.json: id -> "voice@speed" of the file on disk ("pending" while a file is being replaced). Without it
     (clips made before it existed, or the file was deleted), the clips the manifest lists count as made in its voice. */
  const madeFile = join(AUDIO, 'made.json');
  let made = {}, seeded = false;
  if (existsSync(madeFile)) {
    try { made = JSON.parse(readFileSync(madeFile, 'utf8')); } catch (e) { made = null; }
    if (!made || typeof made !== 'object' || Array.isArray(made)) fail('audio/made.json cannot be read. Fix it, or delete it to rebuild it from audio/manifest.json.');
  } else if (man.voice && (man.clips || []).length) {
    for (const id of man.clips) if (existsSync(mp3(id))) made[id] = `${man.voice}@${man.rate}`;
    seeded = true;
  }
  const levelsFile = join(AUDIO, 'levels.json');
  const levels = await readJSON('levels.json', {});              // id -> measurements of the file on disk (with "at": voice@speed)
  const voice = flags.voice || man.voice;
  if (!voice) fail('Choose a voice: make --voice Sulafat');
  const want = `${voiceName(voice)}@${rate}`, before = man.voice ? `${man.voice}@${man.rate}` : null;
  const wantOf = c => want + (spokenOf(c) !== c.text ? ` said=${JSON.stringify(spokenOf(c))}` : '')   // voice, speed, any SPOKEN
    + sayAs(spokenOf(c)).map(([w, ipa]) => ` ${w}=${ipa}`).join('');                                    // and any SAY_AS
  const only = flags.only || '';
  if (before && before !== want && (man.clips || []).length && !flags.switch) {
    fail(`The clips so far are in ${man.voice} at speed ${man.rate}. To change every clip to ${voiceName(voice)} at speed ${rate}, add --switch.\n(Or add --voice ${man.voice} --rate ${man.rate} to keep them.)`);
  }
  if (flags.switch && only) fail('--switch changes every clip, so leave out --only.');
  const redo = new Set((flags.redo || '').split(',').map(s => s.trim().replace(/\.mp3$/, '')).filter(Boolean));
  for (const id of redo) if (!list.some(c => c.id === id)) fail(`--redo: there is no clip called ${id} (audio/lines.json lists them).`);
  /* Saved after every clip, one save at a time (sync), so a stopped run never leaves a clip marked with the wrong voice. */
  const saveJSON = (file, data) => { writeFileSync(file + '.tmp', JSON.stringify(data, null, 1) + '\n'); renameSync(file + '.tmp', file); };
  const saveMade = () => saveJSON(madeFile, made), saveLevels = () => saveJSON(levelsFile, levels);
  const measuring = hasFfmpeg();
  if (!measuring) console.log('ffmpeg is not installed, so clips are not measured: they play at their own volume, and cut-off clips are not retaken.');
  else {                                                          // measure clips made before measuring existed, or by another copy
    const unmeasured = list.filter(c => made[c.id] === wantOf(c) && levels[c.id]?.at !== wantOf(c) && existsSync(mp3(c.id)));
    if (unmeasured.length) {
      console.log(`Measuring ${unmeasured.length} clips...`);
      await pool(unmeasured, 4, async c => { const m = await measure(mp3(c.id)); if (m) levels[c.id] = { at: wantOf(c), ...m }; }, () => {});
      saveLevels();
    }
  }
  const fresh = c => flags.force || redo.has(c.id) || !existsSync(mp3(c.id)) || made[c.id] !== wantOf(c);
  const todo = list.filter(c => redo.has(c.id) || ((!only || c.key.startsWith(only)) && fresh(c)));
  if (flags.retake) {
    if (!measuring) fail('--retake needs ffmpeg, to hear which clips are cut off.');
    for (const c of list) if ((!only || c.key.startsWith(only)) && !todo.includes(c) && made[c.id] === wantOf(c) && levels[c.id]?.at === wantOf(c) && faults(levels[c.id]) > 0) todo.push({ ...c, old: levels[c.id] });
  }
  if (todo.length) needKey();
  if (todo.length) console.log(`Making ${todo.length} clips (${chars(todo)} characters) in ${voiceName(voice)} at speed ${rate}.`);
  let err = null, wrote = 0, retakes = 0, retakeChars = 0;
  const unchanged = [];   // --redo clips that came back exactly as they were
  /* Up to three takes of a line; keeps the one that sounds best (for --retake, the clip on disk counts as a take). */
  async function takes(c) {
    let best = c.old ? { audio: null, m: c.old } : null;
    for (let t = 0; t < 3 && !(best && faults(best.m) === 0); t++) {
      const audio = await synth(spokenOf(c), voice);
      if (t || c.old) { retakes++; retakeChars += spokenOf(c).length; }
      const m = measuring ? await measure(audio) : null;
      if (!best || faults(m) < faults(best.m)) best = { audio, m };
      if (!measuring) break;
    }
    return best;
  }
  if (todo.length) catchCtrlC();
  try {
    await pool(todo, 4, async c => {
      const best = await takes(c);
      if (best.audio && existsSync(mp3(c.id)) && readFileSync(mp3(c.id)).equals(best.audio)) {
        if (redo.has(c.id)) unchanged.push(c.id);   // the very same audio: not written, so the manifest's "v" stays and phones keep their copies
      } else if (best.audio) {
        if (made[c.id] !== undefined && made[c.id] !== wantOf(c)) { made[c.id] = 'pending'; saveMade(); }   // about to replace a clip in another voice
        await writeWhole(mp3(c.id), best.audio); wrote++;
      }
      made[c.id] = wantOf(c); saveMade();
      if (best.m) levels[c.id] = { at: wantOf(c), ...best.m }; else delete levels[c.id];
      saveLevels();
    }, n => { if (n % 25 === 0 || n === todo.length) console.log(`  ${n}/${todo.length}`); });
  } catch (e) { err = e; }
  if (retakes) console.log(`${retakes} extra takes (${retakeChars} characters) for clips that were cut off or had a long gap.`);
  if (unchanged.length) console.log(`Google gave back the same audio for ${unchanged.join(' ')}. To change one, give it other words in SPOKEN.`);
  if (flags.prune) {
    const ids = new Set(list.map(c => c.id));
    for (const f of (await readdir(AUDIO)).filter(f => f.endsWith('.mp3') && !ids.has(f.slice(0, -4)))) { const id = f.slice(0, -4); await unlink(join(AUDIO, f)); delete made[id]; delete levels[id]; }
  }
  if (todo.length || flags.prune || seeded) { saveMade(); if (measuring) saveLevels(); }
  /* The game plays only clips that are on disk and in the chosen voice and speed, each at its own volume and start. */
  const ready = list.filter(c => existsSync(mp3(c.id)) && made[c.id] === wantOf(c)), clips = ready.map(c => c.id);
  const adj = {};
  for (const c of ready) { const a = levels[c.id]?.at === wantOf(c) ? adjust(levels[c.id]) : null; if (a) adj[c.id] = a; }
  const keep = err && !wrote;                                    // a run that failed before making anything changes nothing
  const same = !wrote && man.voice === voiceName(voice) && man.rate === rate && JSON.stringify(man.clips) === JSON.stringify(clips)
    && JSON.stringify(man.adj || {}) === JSON.stringify(adj);
  if (!keep && !same && (clips.length || (man.clips || []).length)) {
    const v = new Date().toISOString().replace(/\D/g, '').slice(0, 17);    // new when the clips change, so phones fetch fresh ones
    const J = JSON.stringify;                                    // one clip per line, so a diff shows what changed
    await writeWhole(join(AUDIO, 'manifest.json'), `{\n "v": ${J(v)},\n "voice": ${J(voiceName(voice))},\n "rate": ${J(rate)},\n`
      + ` "clips": [\n${clips.map(id => '  ' + J(id)).join(',\n')}\n ],\n "adj": {\n${Object.entries(adj).map(([id, a]) => `  ${J(id)}: ${J(a)}`).join(',\n')}\n }\n}\n`);
    console.log(`audio/manifest.json lists ${clips.length} of ${list.length} clips (${Object.keys(adj).length} with their own volume or start).`);
  } else console.log(`Nothing changed: audio/manifest.json lists ${(man.clips || []).length} of ${list.length} clips.`);
  const bad = clips.filter(id => faults(levels[id]) > 0);
  if (bad.length) console.log(`${bad.length} clips still sound cut off or have a long gap: ${bad.join(' ')}\n(make --retake tries new takes; --redo ID remakes one clip.)`);
  if (err) fail(`Stopped: ${err.message}\nRun the same command again to carry on.`);
} else {
  console.log(USAGE + '\n(details at the top of tools/make-voice.mjs)');
  if (cmd && !['help', '--help', '-h'].includes(cmd)) fail(`Unknown command: ${cmd}`);
}
