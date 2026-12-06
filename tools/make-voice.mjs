#!/usr/bin/env node
/* Makes the game's voice clips with Google Cloud Text-to-Speech (SPEC §11).

   node tools/make-voice.mjs list
       How many clips and characters; writes audio/lines.json (every clip's file name and words).
   node tools/make-voice.mjs sample [Voice ...] [--rate 0.9]
       A few lines in each voice, into audio/samples/, with audio/samples/index.html to listen on a phone.
       Default voices: Sulafat Vindemiatrix Leda Achernar Aoede Autonoe.
   node tools/make-voice.mjs make --voice Sulafat [--rate 0.9] [--only pet_] [--force] [--prune]
       Makes every missing clip and writes audio/manifest.json (the game plays only clips listed there).
       --only: just the lines whose key starts with this.  --force: make them again (e.g. a new voice).
       --prune: delete clips whose words are no longer in the game.

   Needs Node 22+ and an API key with the Text-to-Speech API enabled: GOOGLE_TTS_KEY=... node tools/make-voice.mjs ...
   Behind an HTTPS proxy, also set NODE_USE_ENV_PROXY=1. A short voice name like "Sulafat" means en-US-Chirp3-HD-Sulafat. */
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { voiceList } from '../js/voice-list.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const AUDIO = join(ROOT, 'audio');
const API = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const SAMPLE_VOICES = ['Sulafat', 'Vindemiatrix', 'Leda', 'Achernar', 'Aoede', 'Autonoe'];

const [cmd, ...rest] = process.argv.slice(2);
const VALUED = new Set(['voice', 'rate', 'only']), flags = {}, positional = [];
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (!a.startsWith('--')) positional.push(a);
  else if (VALUED.has(a.slice(2))) { if (rest[i + 1] === undefined || rest[i + 1].startsWith('--')) fail(`${a} needs a value`); flags[a.slice(2)] = rest[++i]; }
  else flags[a.slice(2)] = true;
}
const opt = (name, dflt) => (name in flags ? flags[name] : dflt);
function fail(msg) { console.error(msg); process.exit(1); }
const voiceName = v => (/-/.test(v) ? v : `en-US-Chirp3-HD-${v}`);
const rate = Number(opt('rate', 0.9));
if (!(rate >= 0.25 && rate <= 2)) fail('--rate must be between 0.25 and 2 (1 is normal speed)');

async function readManifest() {
  try { return JSON.parse(await readFile(join(AUDIO, 'manifest.json'), 'utf8')); } catch { return { v: '', voice: null, clips: [] }; }
}

async function synth(text, voice) {
  const key = process.env.GOOGLE_TTS_KEY;
  if (!key) fail('Set GOOGLE_TTS_KEY to a Google Cloud API key that has the Text-to-Speech API turned on.');
  const lang = voiceName(voice).split('-').slice(0, 2).join('-');
  const body = { input: { text }, voice: { languageCode: lang, name: voiceName(voice) }, audioConfig: { audioEncoding: 'MP3', speakingRate: rate, sampleRateHertz: 24000 } };
  for (let tryNo = 1; ; tryNo++) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key }, body: JSON.stringify(body) });
    if (r.ok) return Buffer.from((await r.json()).audioContent, 'base64');
    const msg = (await r.text()).slice(0, 300);
    if ((r.status === 429 || r.status >= 500) && tryNo < 6) { await new Promise(ok => setTimeout(ok, 1000 * 2 ** tryNo)); continue; }
    throw new Error(`Google TTS ${r.status}: ${msg}`);
  }
}

/* Run jobs a few at a time; stop at the first error (nothing half-written: each file is written whole). */
async function pool(items, n, job) {
  let i = 0, done = 0;
  const worker = async () => { while (i < items.length) { const it = items[i++]; await job(it); done++; if (done % 25 === 0 || done === items.length) console.log(`  ${done}/${items.length}`); } };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
}

const list = voiceList();
const chars = xs => xs.reduce((a, c) => a + c.text.length, 0);

if (cmd === 'list') {
  await mkdir(AUDIO, { recursive: true });
  await writeFile(join(AUDIO, 'lines.json'), JSON.stringify(list.map(({ id, text }) => ({ file: id + '.mp3', text })), null, 1) + '\n');
  const have = new Set((await readdir(AUDIO)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)));
  const ids = new Set(list.map(c => c.id)), missing = list.filter(c => !have.has(c.id));
  console.log(`${list.length} clips, ${chars(list)} characters. Made: ${list.length - missing.length}. Missing: ${missing.length} (${chars(missing)} characters).`);
  const stale = [...have].filter(id => !ids.has(id));
  if (stale.length) console.log(`${stale.length} old clips whose words are no longer in the game (make --prune deletes them).`);
  console.log('Wrote audio/lines.json');
} else if (cmd === 'sample') {
  const voices = positional;
  const pickOne = (key, has) => list.find(c => c.key === key && (!has || c.text.includes(has)));
  const lines = [pickOne('hi'), pickOne('map_next', 'The baby jaguar'), pickOne('pet_ask', 'The baby panda'), pickOne('wolf_find', '3'), pickOne('letter', 'B!'), pickOne('yay', 'the baby flamingo')].filter(Boolean);
  const dir = join(AUDIO, 'samples'); await mkdir(dir, { recursive: true });
  const rows = [];
  for (const v of voices.length ? voices : SAMPLE_VOICES) {
    console.log(voiceName(v));
    for (const [i, c] of lines.entries()) { const f = `${v}-${i + 1}.mp3`; await writeFile(join(dir, f), await synth(c.text, v)); rows.push({ v, f, text: c.text }); }
  }
  const esc = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  await writeFile(join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Voice samples</title><style>body{font:16px system-ui;margin:16px}h2{margin:24px 0 6px}p{margin:6px 0}audio{width:100%}</style>
<h1>Voice samples (speed ${rate})</h1>${[...new Set(rows.map(r => r.v))].map(v => `<h2>${esc(v)}</h2>` + rows.filter(r => r.v === v).map(r => `<p>${esc(r.text)}</p><audio controls preload="none" src="${esc(r.f)}"></audio>`).join('')).join('\n')}\n`);
  console.log('Wrote audio/samples/ - open audio/samples/index.html');
} else if (cmd === 'make') {
  const man = await readManifest();
  const voice = opt('voice', man.voice);
  if (!voice) fail('Choose a voice: make --voice Sulafat');
  const force = !!opt('force', false), only = opt('only', '');
  if (man.voice && voiceName(man.voice) !== voiceName(voice) && man.clips.length && !(force && !only)) {
    fail(`The clips so far are in ${man.voice}. To switch every clip to ${voiceName(voice)}, run make --voice ${voice} --force (without --only).`);
  }
  if (man.clips.length && man.rate && man.rate !== rate && !force) fail(`The clips so far are at speed ${man.rate}. Add --rate ${man.rate}, or --force to remake them.`);
  const todo = list.filter(c => (!only || c.key.startsWith(only)) && (force || !existsSync(join(AUDIO, c.id + '.mp3'))));
  console.log(`Making ${todo.length} clips (${chars(todo)} characters) in ${voiceName(voice)} at speed ${rate}.`);
  if (!todo.length && !opt('prune', false)) process.exit(0);
  let err = null, wrote = 0;
  try { await pool(todo, 4, async c => { await writeFile(join(AUDIO, c.id + '.mp3'), await synth(c.text, voice)); wrote++; }); } catch (e) { err = e; }
  const ids = new Set(list.map(c => c.id));
  if (opt('prune', false)) {
    for (const f of (await readdir(AUDIO)).filter(f => f.endsWith('.mp3') && !ids.has(f.slice(0, -4)))) { await unlink(join(AUDIO, f)); wrote++; }
  }
  if (!wrote) fail(err ? String(err.message || err) : 'Nothing changed.');
  const made = list.filter(c => existsSync(join(AUDIO, c.id + '.mp3'))).map(c => c.id);
  const v = new Date().toISOString().replace(/\D/g, '').slice(0, 14);      // new on every run, so phones fetch fresh clips
  await writeFile(join(AUDIO, 'manifest.json'), JSON.stringify({ v, voice: voiceName(voice), rate, clips: made }, null, 1) + '\n');
  console.log(`audio/manifest.json lists ${made.length} of ${list.length} clips.`);
  if (err) { console.error(String(err.message || err)); process.exit(1); }
} else {
  console.log('Usage: node tools/make-voice.mjs list | sample [Voice ...] | make --voice NAME   (details at the top of this file)');
}
