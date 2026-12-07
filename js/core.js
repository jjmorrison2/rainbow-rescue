/* Core: scene token + timers, save data, sounds, and the read-aloud voice.
   Every timer and animation goes through later()/every()/tween()/loop(): they stop when the scene changes. */
import { LINES } from './lines.js';
import { LEVELS, byId } from './levels.js';
import { babyWords, fill, clipId, defaultName as defaultNameOf } from './voice.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const G = { token: 0, cur: 'title', from: '', arg: null, debug: /[?&]debug\b/.test(location.search) };
/* ?debug&fast speeds up every later()/tween() for the automated playthrough */
G.speed = G.debug && /[?&]fast\b/.test(location.search) ? 4 : 1;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- timers that die on a scene change ---------- */
export function later(fn, ms) { const t = G.token; return setTimeout(() => { if (t === G.token) fn(); }, ms / G.speed); }
export function every(fn, ms) {
  const t = G.token;
  const h = setInterval(() => { if (t !== G.token) { clearInterval(h); return; } fn(); }, ms / G.speed);
  return () => clearInterval(h);
}
export const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
export const linear = p => p;
export function tween(ms, step, done, ez = ease) {
  ms /= G.speed;
  const t0 = performance.now(), t = G.token;
  const f = now => {
    if (t !== G.token) return;
    const p = Math.min(1, (now - t0) / ms);
    step(ez(p), p);
    if (p < 1) requestAnimationFrame(f); else if (done) done();
  };
  requestAnimationFrame(f);
}
/* Runs fn(dt, now) every frame until the scene changes or fn returns false. */
export function loop(fn) {
  const t = G.token; let last = performance.now();
  const f = now => {
    if (t !== G.token) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (fn(dt, now) === false) return;
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
export const restartClass = (el, c) => { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); };

/* ---------- scenes ---------- */
export const ENTER = {};
export const LEAVE = {};
export function go(name, arg, { instant = false } = {}) {
  const from = G.cur;
  G.token++; const t = G.token;
  if (LEAVE[from]) LEAVE[from]();
  $('#yay').classList.remove('on'); $('#confetti').innerHTML = '';
  const swap = () => {
    $$('.scene').forEach(s => s.classList.toggle('on', s.id === name));
    document.body.dataset.scene = G.cur = name; G.from = from; G.arg = arg;
    if (ENTER[name]) ENTER[name](arg);
  };
  if (instant) { swap(); $('#fade').classList.remove('on'); return; }
  $('#fade').classList.add('on');
  setTimeout(() => { if (t !== G.token) return; swap(); $('#fade').classList.remove('on'); }, 320);
}

/* ---------- save data (v2), kept on this phone only ---------- */
const KEY = 'rainbow-rescue';
const IDS = LEVELS.map(l => l.id);
const BANDAGES = ['stars', 'hearts', 'rainbow'];
const fresh = () => ({ v: 2, rescued: [], unlocked: 1, names: {}, bandage: null, partySeen: false, seenUnlock: 1, easier: false, voice: null });
export function cleanName(s) {
  return String(s || '').replace(/[‘’ʼ]/g, "'").replace(/[^\p{L}\p{M}\p{N} '\-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 16);
}
export function migrate(s) {
  const d = fresh();
  if (!s || typeof s !== 'object') return d;
  const rescued = Array.isArray(s.rescued) ? [...new Set(s.rescued.filter(id => IDS.includes(id)))] : [];
  if (!s.v) return { ...d, rescued, unlocked: clamp(rescued.length + 1, 1, IDS.length) };   // v1 save
  const names = {};
  if (s.names && typeof s.names === 'object') for (const id of IDS) { const n = cleanName(s.names[id]).trim(); if (n) names[id] = n; }
  return {
    ...d, rescued, names,
    unlocked: clamp(Math.max(+s.unlocked || 1, rescued.length + 1), 1, IDS.length),
    bandage: BANDAGES.includes(s.bandage) ? s.bandage : null,
    partySeen: !!s.partySeen,
    seenUnlock: clamp(+s.seenUnlock || 1, 1, IDS.length),
    easier: !!s.easier,
    voice: typeof s.voice === 'string' ? s.voice : null,
  };
}
function load() { try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return fresh(); } }
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* no storage: progress lasts this visit */ } }
export function resetSave() { for (const k of Object.keys(save)) delete save[k]; Object.assign(save, fresh()); persist(); }
export const has = id => save.rescued.includes(id);
export const isOpen = id => byId[id] && byId[id].n <= save.unlocked;
export const nextLevel = () => LEVELS.find(l => l.n <= save.unlocked && !has(l.id)) || null;
/* First-time rescue: record it and open the next island. Replays change nothing. */
export function markRescued(id) {
  if (has(id)) return false;
  save.rescued.push(id);
  save.unlocked = clamp(Math.max(save.unlocked, byId[id].n + 1), 1, IDS.length);
  persist();
  return true;
}
export const defaultName = id => defaultNameOf(byId[id]);
/* Words for narration slots: {name} {Baby} {baby} {animal} {Animal}. A named baby is called by its name. */
export const babyVars = (id, extra = {}) => ({ ...babyWords(byId[id], save.names[id]), ...extra });

/* ---------- sounds (made in the browser, no files) ---------- */
let ac = null;
export function audio() {
  if (document.hidden) return null;                    // a locked phone or a background tab stays quiet
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') {
      const r = ac.resume();
      if (r && r.then) r.then(() => { if (document.hidden) suspendAudio(); }, () => { /* ignore */ });   // hidden while resuming
    }
  } catch (e) { ac = null; }
  return ac;
}
/* When the page is hidden. The next tap (or sound) resumes it. On iPhone this also stops the game showing as "Now Playing". */
export function suspendAudio() { try { if (ac && ac.state !== 'closed') ac.suspend(); } catch (e) { /* ignore */ } }
export function tone(f, d, type, v, t0, f2, lp) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (t0 || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .15, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  let out = o;
  if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); out = fl; }
  out.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .05);
}
/* A tone with a gentle wobble (vibrato), for hums and howls. */
function wobble(f, d, v, t0, f2, rate = 6, depth = 8, type = 'sine') {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (t0 || 0), o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + d);
  l.frequency.value = rate; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .08); g.gain.setValueAtTime(v, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); l.start(t); o.stop(t + d + .05); l.stop(t + d + .05);
}
export function noise(d, f1, f2, v, t0 = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + t0, n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0);
  for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b;
  const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = 1.1; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + d * .8);
  const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(t); s.stop(t + d);
}
const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319];
export const SFX = {
  sparkle() { [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, .3, 'triangle', .07, i * .06)); },
  note(i) { const f = SCALE[i % SCALE.length]; tone(f, .4, 'triangle', .16); tone(f * 2, .25, 'sine', .05, .02); },
  pop() { tone(520, .14, 'sine', .14, 0, 900); },
  grow() { tone(300, .45, 'triangle', .12, 0, 1200); later(() => SFX.pop(), 380); },
  zap() { tone(600, .35, 'sawtooth', .04, 0, 1800); SFX.sparkle(); },
  whoosh() { noise(.55, 300, 2400, .22); },
  flap() { noise(.4, 500, 1300, .12); },
  boing() { tone(200, .3, 'sine', .18, 0, 700); },
  boop() { tone(330, .16, 'sine', .08, 0, 240); },
  wiggle() { tone(420, .1, 'triangle', .08, 0, 380); tone(380, .1, 'triangle', .08, .11, 420); },
  twinkle() { [1760, 2349, 1976].forEach((f, i) => tone(f, .22, 'sine', .06, i * .07)); },
  chomp() { tone(240, .08, 'square', .05); tone(170, .1, 'square', .05, .09); },
  splash() { noise(.5, 2400, 500, .2); tone(700, .18, 'sine', .06, .05, 300); },
  rain() { for (let k = 0; k < 6; k++) tone(1400 + Math.random() * 1200, .06, 'sine', .05, k * .09 + Math.random() * .04, 700); },
  slide() { noise(.5, 2600, 1200, .12); },
  scoot() { tone(320, .16, 'sine', .12, 0, 520); },
  rustle() { noise(.45, 1800, 3600, .12); },
  fanfare() { [523, 659, 784].forEach((f, i) => tone(f, .35, 'triangle', .14, i * .14)); tone(1047, .9, 'triangle', .14, .44); tone(1319, .9, 'sine', .07, .44); },
  lullaby() { [784, 659, 523, 659, 587, 523].forEach((f, i) => tone(f, .7, 'sine', .1, i * .5)); },
  purr() {
    const a = audio(); if (!a) return;
    const t = a.currentTime, o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), g = a.createGain(), env = a.createGain(), fl = a.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = 90; lfo.frequency.value = 24; lg.gain.value = .5; g.gain.value = .5; fl.type = 'lowpass'; fl.frequency.value = 600;
    lfo.connect(lg); lg.connect(g.gain); o.connect(fl); fl.connect(g); g.connect(env); env.connect(a.destination);
    env.gain.setValueAtTime(.0001, t); env.gain.exponentialRampToValueAtTime(.3, t + .15); env.gain.exponentialRampToValueAtTime(.0001, t + 1.2);
    o.start(t); lfo.start(t); o.stop(t + 1.25); lfo.stop(t + 1.25);
  },
  firework() { tone(400, .5, 'sine', .06, 0, 1600); noise(.6, 900, 300, .2, .45); later(SFX.twinkle, 700); },
  /* little friends in the flamingo's reeds */
  ribbit() { tone(260, .09, 'square', .07, 0, 200, 900); tone(300, .12, 'square', .07, .13, 220, 900); },
  peep() { tone(2200, .08, 'sine', .1, 0, 2900); tone(2300, .08, 'sine', .1, .14, 3000); },
  flutter() { for (let k = 0; k < 5; k++) noise(.07, 2000, 3000, .05, k * .06); SFX.twinkle(); },
  blub() { tone(300, .12, 'sine', .12, 0, 500); tone(380, .12, 'sine', .1, .16, 620); },
  /* the babies */
  meow() { tone(700, .22, 'triangle', .12, 0, 1100); tone(1000, .38, 'triangle', .11, .2, 560); },
  honk() { tone(520, .16, 'square', .07, 0, 470, 1300); tone(560, .2, 'square', .07, .2, 480, 1300); },
  squeak() { tone(1400, .1, 'sine', .12, 0, 2200); tone(1600, .12, 'sine', .12, .14, 2400); },
  hum() { wobble(220, .9, .14, 0, 240, 5, 6); },
  chirp() { [0, .11, .22].forEach(t => tone(2000, .08, 'triangle', .1, t, 3000)); },
  chirpPurr() { tone(1500, .1, 'triangle', .1, 0, 2300); tone(1600, .1, 'triangle', .1, .13, 2400); later(SFX.purr, 280); },
  roar() { tone(260, .5, 'sawtooth', .09, 0, 150, 900); noise(.4, 500, 300, .08); },
  arf() { tone(560, .11, 'square', .07, 0, 380, 1400); tone(600, .13, 'square', .07, .18, 400, 1400); },
  mew() { tone(950, .16, 'triangle', .12, 0, 1400); tone(1250, .3, 'triangle', .1, .14, 760); },
  howl() { wobble(520, 1.1, .11, 0, 880, 5, 10); },
  party() {
    const mel = [523, 659, 784, 659, 880, 784, 659, 523, 587, 698, 880, 698, 784, 1047];
    mel.forEach((f, i) => tone(f, .26, 'triangle', .12, i * .22));
    [262, 330, 392, 349, 392, 523].forEach((f, i) => tone(f, .5, 'sine', .08, i * .52));
    tone(1047, .9, 'triangle', .12, mel.length * .22); tone(1319, .9, 'sine', .06, mel.length * .22);
  },
};
export const babySound = id => (SFX[byId[id].sound] || SFX.pop)();

/* ---------- read-aloud voice + caption ---------- */
const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
let voice = null, capT = 0, lastGroup = [], Q = [], playing = null, gen = 0, cancelledAt = 0, player = null;
const RECORDINGS = new Map();          // key -> object URL of a family recording (from IndexedDB)
export const setRecording = (key, url) => { if (url) RECORDINGS.set(key, url); else RECORDINGS.delete(key); };
export const PREF_VOICES = ['Samantha', 'Karen', 'Moira', 'Tessa', 'Google US English', 'Aria', 'Jenny', 'Zira'];
export function englishVoices() { try { return synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : []; } catch (e) { return []; } }
export function pickVoice() {
  try {
    const vs = englishVoices();
    if (save.voice) { const v = vs.find(v => v.name === save.voice); if (v) { voice = v; return; } }
    for (const p of PREF_VOICES) { const v = vs.find(v => v.name.includes(p)); if (v) { voice = v; return; } }
    voice = vs.find(v => /^en[-_]US/i.test(v.lang)) || vs[0] || null;
  } catch (e) { /* keep the browser default */ }
}
if (synth) { pickVoice(); try { synth.addEventListener('voiceschanged', pickVoice); } catch (e) { /* old Safari */ } }

export function caption(text) {
  const c = $('#cap'); c.textContent = text; c.classList.add('on');
  clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), 2800 + text.length * 75);
}
const NAME_SLOT = /\{(name|Baby|baby)\}/;
export const line = fill;
function stopSpeech() {
  gen++; Q = []; playing = null;
  if (player) { try { player.onended = null; player.stop(); } catch (e) { /* ignore */ } player = null; }
  if (synth && (synth.speaking || synth.pending)) { try { synth.cancel(); } catch (e) { /* ignore */ } cancelledAt = performance.now(); }
}
function tts(text, done) {
  if (!synth) { setTimeout(done, 700 + text.length * 55); return; }
  let fired = false; const fin = () => { if (!fired) { fired = true; done(); } };
  try {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice; u.lang = voice ? voice.lang : 'en-US'; u.rate = .9; u.pitch = 1.15;
    u.onend = fin; u.onerror = fin;
    const go = () => synth.speak(u);
    if (performance.now() - cancelledAt < 90) setTimeout(go, 90); else go();   // iOS drops a line spoken right after cancel()
  } catch (e) { /* no voice: the caption still shows */ }
  /* Safety net when onend never fires. If the voice is still talking (a long typed name), wait for it, up to
     8 s more, so a clip for the next line can't start on top of it. */
  const est = 1800 + text.split(' ').length * 520, t0 = performance.now();
  const safety = () => { if (fired) return; if (synth.speaking && performance.now() - t0 < est + 8000) setTimeout(safety, 250); else fin(); };
  setTimeout(safety, est);
}
/* iPhone: the phone's voice works only after speak() has run inside a tap. A clip may say the first line, so the
   Play tap speaks a silent word first; then every line that falls back to the phone's voice can be heard. */
let speechUnlocked = false;
export function unlockSpeech() {
  if (speechUnlocked || !synth) return;
  speechUnlocked = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { /* ignore */ }
}

/* ---------- pre-made voice clips ----------
   tools/make-voice.mjs writes audio/<key>-<fingerprint>.mp3 and audio/manifest.json. A clip plays only when its
   words are exactly the words in the caption; anything else (a typed name, a changed line) uses the phone's
   voice. Clips play through Web Audio, which the Play tap unlocks; if a clip can't load or start, the phone's
   voice says the line instead, so the game never goes quiet. The manifest's "adj" gives a clip its own volume (dB)
   and start point (s), so every line is equally loud and none starts with a long breath. */
const AUDIO_DIR = ((G.debug && location.search.match(/[?&]audio=([\w-]+(?:\/[\w-]+)*)(?:&|$)/)) || [])[1] || 'audio';   // tests: a folder on this site
let CLIPS = new Set(), clipsV = '', ADJ = {};
const BUFS = new Map();               // url -> Promise<AudioBuffer>, the most recent 60
let clipsDone = false;
const clipsReady = fetch(`${AUDIO_DIR}/manifest.json`, { cache: 'no-cache' })
  .then(r => r.ok ? r.json() : null)
  .then(m => { if (m && Array.isArray(m.clips)) { CLIPS = new Set(m.clips); clipsV = encodeURIComponent(m.v || ''); ADJ = (m.adj && typeof m.adj === 'object') ? m.adj : {}; } })
  .catch(() => { /* no clips: the phone's voice reads every line */ })
  .then(() => { clipsDone = true; });
const clipUrl = id => `${AUDIO_DIR}/${id}.mp3${clipsV ? '?v=' + clipsV : ''}`;
function clipBuffer(url) {
  let p = BUFS.get(url);
  if (!p) {
    const a = audio(); if (!a) return Promise.reject(new Error('no Web Audio'));
    p = new Promise((ok, no) => {
      const ctl = window.AbortController ? new AbortController() : null;
      const kill = setTimeout(() => { if (ctl) ctl.abort(); no(new Error('clip timeout')); }, 9000);   // a stalled download gives up
      fetch(url, ctl ? { signal: ctl.signal } : {})
        .then(r => { if (!r.ok) throw new Error('clip ' + r.status); return r.arrayBuffer(); })
        .then(b => new Promise((ok2, no2) => {                                // the callback form works on old Safari too;
          const r = a.decodeAudioData(b, ok2, no2); if (r && r.catch) r.catch(no2);   // newer browsers also return a promise
        }))
        .then(buf => { clearTimeout(kill); ok(buf); }, e => { clearTimeout(kill); no(e); });
    });
    p.catch(() => { if (BUFS.get(url) === p) BUFS.delete(url); });           // a failed clip is tried again next time
    BUFS.set(url, p);
    if (BUFS.size > 60) BUFS.delete(BUFS.keys().next().value);
  }
  return p;
}
function playClip(url, ln, done, adj) {
  const my = gen, a = audio();
  let settled = false;
  const fallBack = () => { if (settled || my !== gen) return; settled = true; ln.via += '>tts'; tts(ln.text, done); };
  if (!a) { fallBack(); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* iPhone: play even on silent */ }
  const slow = setTimeout(fallBack, 2500);                                   // still loading: don't let the caption run ahead
  clipBuffer(url).then(buf => {
    clearTimeout(slow);
    if (settled || my !== gen) return;
    const s = a.createBufferSource(), g = a.createGain(), startedAt = a.currentTime;
    const db = adj && isFinite(adj[0]) ? Math.max(-24, Math.min(12, adj[0])) : 0, vol = Math.pow(10, db / 20);
    const from = adj && adj[1] > 0 && adj[1] < buf.duration - .1 ? adj[1] : 0, len = buf.duration - from;
    g.gain.setValueAtTime(from ? 0 : vol, startedAt);
    if (from) g.gain.linearRampToValueAtTime(vol, startedAt + .01);              // skipping a breath: fade in over 10 ms
    if (len > .05) { g.gain.setValueAtTime(vol, startedAt + len - .012); g.gain.linearRampToValueAtTime(0, startedAt + len); }   // soften a hard stop
    s.buffer = buf; s.connect(g); g.connect(a.destination);
    const fin = () => { if (player === s) player = null; if (!settled && my === gen) { settled = true; done(); } };
    s.onended = fin; player = s; s.start(startedAt, from);
    setTimeout(() => {                                                       // sound never started (audio suspended)
      if (!settled && my === gen && a.currentTime === startedAt) { s.onended = null; try { s.stop(); } catch (e) { /* ignore */ } player = null; fallBack(); }
    }, 500);
    setTimeout(() => {                                                       // safety net when onended never fires
      if (player === s) { s.onended = null; try { s.stop(); } catch (e) { /* ignore */ } }   // e.g. paused by a phone call
      fin();
    }, len * 1000 + 1500);
  }, () => { clearTimeout(slow); fallBack(); });
}
function next() {
  if (document.hidden) { playing = null; return; }          // a locked phone or a background tab stays quiet: lines wait
  const ln = Q.shift(); if (!ln) { playing = null; return; }
  playing = ln; caption(ln.text);
  const my = gen;
  if (!clipsDone) {                  // tapped before the clip list arrived (slow network): wait for it, at most 1.5 s
    let went = false;
    const go = () => {
      if (went || my !== gen) return; went = true;
      if (document.hidden) { Q.unshift(ln); playing = null; return; }    // hidden while waiting: say it when back
      speakLine(ln, my);
    };
    clipsReady.then(go); setTimeout(go, 1500); return;
  }
  speakLine(ln, my);
}
function speakLine(ln, my) {
  const done = () => { if (my === gen) { playing = null; next(); } };
  const family = !(ln.named && ln.vars._named) && RECORDINGS.get(ln.key);     // family recordings are per line, so not for typed names
  ln.via = family ? 'family' : CLIPS.has(ln.id) ? 'clip' : 'tts';
  if (G.debug) (window.__voiceLog = window.__voiceLog || []).push(ln);
  if (family) playClip(family, ln, done);
  else if (ln.via === 'clip') playClip(clipUrl(ln.id), ln, done, ADJ[ln.id]);
  else tts(ln.text, done);
}
/* say('key', vars) speaks one line. say(['k1', ['k2', vars2]], vars) speaks several in order.
   {queue:true} adds to what is already being said instead of interrupting it. */
export function say(key, vars = {}, { queue = false } = {}) {
  const items = (Array.isArray(key) ? key : [key]).map(k => Array.isArray(k) ? { key: k[0], vars: k[1] || vars } : { key: k, vars });
  const lines = items.map(it => { const text = fill(it.key, it.vars); return { key: it.key, vars: it.vars, text, id: clipId(it.key, text), named: NAME_SLOT.test(LINES[it.key] || '') }; });
  for (const l of lines) if (CLIPS.has(l.id)) clipBuffer(clipUrl(l.id)).catch(() => { /* falls back when played */ });   // start loading now
  if (queue && (playing || Q.length)) { lastGroup = lastGroup.concat(lines); Q.push(...lines); return; }
  lastGroup = lines;
  stopSpeech(); Q = lines.slice(); next();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !playing && Q.length) next(); });   // say the waiting lines
export function sayAgain() { if (lastGroup.length) { const g = lastGroup; stopSpeech(); lastGroup = g; Q = g.slice(); next(); } }
export const talking = () => !!(playing || Q.length || (synth && synth.speaking));
export function shush() { stopSpeech(); }
export function previewVoice(v, text) {
  if (!synth) return; stopSpeech();
  try { const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .9; u.pitch = 1.15; synth.speak(u); } catch (e) { /* ignore */ }
}

/* Removes a finished effect element. (Clean-up only: game timers use later().) */
export function cleanup(el, ms) { setTimeout(() => el.remove(), ms); }
