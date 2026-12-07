#!/usr/bin/env node
/* Makes the game's voice clips with Google Cloud Text-to-Speech (SPEC §11).

   node tools/make-voice.mjs list
       How many clips and characters, and how many are made; writes audio/lines.json (each clip's file and words).
   node tools/make-voice.mjs sample [Voice ...] [--rate 0.9]
       A few lines in each voice, into audio/samples/, with audio/samples/index.html to listen on a phone.
       Default voices: Sulafat Vindemiatrix Leda Achernar Aoede Autonoe.
   node tools/make-voice.mjs make --voice Sulafat [--rate 0.9] [--only pet_] [--force] [--prune] [--switch]
       Makes every clip that is missing or in another voice or speed, then writes audio/manifest.json (the game
       plays only clips listed there) and audio/made.json (the voice and speed of each clip).
       Run it again after an error or Ctrl-C: it carries on where it stopped.
       --only pet_   just the lines whose key starts with this
       --force       make them again even if they are done (e.g. after changing a line's punctuation)
       --prune       delete clips whose words are no longer in the game
       --switch      change every clip to a new voice or speed (needed once clips exist in another one)

   Needs Node 22.7+ (or 20.19+) and a Google Cloud API key with the Text-to-Speech API turned on:
       GOOGLE_TTS_KEY=... node tools/make-voice.mjs make --voice Sulafat
   Behind an HTTPS proxy, also set NODE_USE_ENV_PROXY=1. "Sulafat" is short for en-US-Chirp3-HD-Sulafat. */
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const AUDIO = join(ROOT, 'audio');
const API = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const SAMPLE_VOICES = ['Sulafat', 'Vindemiatrix', 'Leda', 'Achernar', 'Aoede', 'Autonoe'];
const USAGE = 'Usage: node tools/make-voice.mjs list | sample [Voice ...] [--rate R] | make --voice NAME [--rate R] [--only PREFIX] [--force] [--prune] [--switch]';

function fail(msg) { console.error(msg); process.exit(1); }

/* ---------- arguments ---------- */
const [cmd, ...rest] = process.argv.slice(2);
const VALUED = new Set(['voice', 'rate', 'only']), SWITCHES = new Set(['force', 'prune', 'switch']);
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

/* ---------- Google Text-to-Speech ---------- */
const needKey = () => process.env.GOOGLE_TTS_KEY || fail('Set GOOGLE_TTS_KEY to a Google Cloud API key that has the Text-to-Speech API turned on.');
async function synth(text, voice) {
  const key = needKey();
  const name = voiceName(voice), languageCode = name.split('-').slice(0, 2).join('-');
  const body = JSON.stringify({ input: { text }, voice: { languageCode, name }, audioConfig: { audioEncoding: 'MP3', speakingRate: rate, sampleRateHertz: 24000 } });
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
const chars = xs => xs.reduce((a, c) => a + c.text.length, 0);
const mp3 = id => join(AUDIO, id + '.mp3');

if (cmd === 'list') {
  if (Object.keys(flags).length) fail(`list takes no options.\n${USAGE}`);
  await mkdir(AUDIO, { recursive: true });
  await writeFile(join(AUDIO, 'lines.json'), JSON.stringify(list.map(({ id, text }) => ({ file: id + '.mp3', text })), null, 1) + '\n');
  const man = await readJSON('manifest.json', { clips: [] }), inMan = new Set(man.clips || []);
  const have = new Set((await readdir(AUDIO)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)));
  const ids = new Set(list.map(c => c.id)), missing = list.filter(c => !inMan.has(c.id));
  console.log(`${list.length} clips, ${chars(list)} characters. In the game${man.voice ? ` (${man.voice}, speed ${man.rate})` : ''}: ${list.length - missing.length}. Still to make: ${missing.length} (${chars(missing)} characters).`);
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
    for (const [i, c] of lines.entries()) { const f = `${v}-${i + 1}.mp3`; await writeWhole(join(dir, f), await synth(c.text, v)); rows.push({ v, f, text: c.text }); }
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
  const voice = flags.voice || man.voice;
  if (!voice) fail('Choose a voice: make --voice Sulafat');
  const want = `${voiceName(voice)}@${rate}`, before = man.voice ? `${man.voice}@${man.rate}` : null;
  const only = flags.only || '';
  if (before && before !== want && (man.clips || []).length && !flags.switch) {
    fail(`The clips so far are in ${man.voice} at speed ${man.rate}. To change every clip to ${voiceName(voice)} at speed ${rate}, add --switch.\n(Or add --voice ${man.voice} --rate ${man.rate} to keep them.)`);
  }
  if (flags.switch && only) fail('--switch changes every clip, so leave out --only.');
  const todo = list.filter(c => (!only || c.key.startsWith(only)) && (flags.force || !existsSync(mp3(c.id)) || made[c.id] !== want));
  if (todo.length) needKey();
  if (todo.length) console.log(`Making ${todo.length} clips (${chars(todo)} characters) in ${voiceName(voice)} at speed ${rate}.`);
  /* Saved after every clip, one save at a time (sync), so a stopped run never leaves a clip marked with the wrong voice. */
  const saveMade = () => { writeFileSync(madeFile + '.tmp', JSON.stringify(made, null, 1) + '\n'); renameSync(madeFile + '.tmp', madeFile); };
  let err = null, wrote = 0;
  if (todo.length) catchCtrlC();
  try {
    await pool(todo, 4, async c => {
      const audio = await synth(c.text, voice);
      if (made[c.id] !== undefined && made[c.id] !== want) { made[c.id] = 'pending'; saveMade(); }   // about to replace a clip in another voice
      await writeWhole(mp3(c.id), audio); made[c.id] = want; wrote++; saveMade();
    }, n => { if (n % 25 === 0 || n === todo.length) console.log(`  ${n}/${todo.length}`); });
  } catch (e) { err = e; }
  if (flags.prune) {
    const ids = new Set(list.map(c => c.id));
    for (const f of (await readdir(AUDIO)).filter(f => f.endsWith('.mp3') && !ids.has(f.slice(0, -4)))) { await unlink(join(AUDIO, f)); delete made[f.slice(0, -4)]; }
  }
  if (todo.length || flags.prune || seeded) saveMade();
  /* The game plays only clips that are on disk and in the chosen voice and speed. */
  const clips = list.filter(c => existsSync(mp3(c.id)) && made[c.id] === want).map(c => c.id);
  const keep = err && !wrote;                                    // a run that failed before making anything changes nothing
  const same = !wrote && man.voice === voiceName(voice) && man.rate === rate && JSON.stringify(man.clips) === JSON.stringify(clips);
  if (!keep && !same && (clips.length || (man.clips || []).length)) {
    const v = new Date().toISOString().replace(/\D/g, '').slice(0, 17);    // new when the clips change, so phones fetch fresh ones
    await writeWhole(join(AUDIO, 'manifest.json'), JSON.stringify({ v, voice: voiceName(voice), rate, clips }, null, 1) + '\n');
    console.log(`audio/manifest.json lists ${clips.length} of ${list.length} clips.`);
  } else console.log(`Nothing changed: audio/manifest.json lists ${(man.clips || []).length} of ${list.length} clips.`);
  if (err) fail(`Stopped: ${err.message}\nRun the same command again to carry on.`);
} else {
  console.log(USAGE + '\n(details at the top of tools/make-voice.mjs)');
  if (cmd && !['help', '--help', '-h'].includes(cmd)) fail(`Unknown command: ${cmd}`);
}
