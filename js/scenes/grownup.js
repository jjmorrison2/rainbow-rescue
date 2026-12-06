/* Grown-up area (SPEC §2.8, §5, §11), hidden behind a 2-second hold on the title screen:
   the Easier switch, the voice picker, family voice recording, and reset. */
import { $, later, save, persist, resetSave, englishVoices, pickVoice, previewVoice, setRecording, shush, line, SFX } from '../core.js';
import { LINES } from '../lines.js';
import { LEVELS } from '../levels.js';

/* ---------- hold-to-open helper ---------- */
function holdButton(el, ms, onDone) {
  let t = 0;
  el.addEventListener('pointerdown', () => { el.classList.add('holding'); t = later(() => { el.classList.remove('holding'); onDone(); }, ms); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => { clearTimeout(t); el.classList.remove('holding'); }));
  el.addEventListener('contextmenu', e => e.preventDefault());
}

function fillVoices() {
  const sel = $('#gpVoice'), vs = englishVoices();
  sel.innerHTML = '<option value="">Automatic</option>' + vs.map(v => `<option></option>`).join('');
  vs.forEach((v, i) => { const o = sel.options[i + 1]; o.value = v.name; o.textContent = `${v.name} (${v.lang})`; });
  sel.value = save.voice && vs.some(v => v.name === save.voice) ? save.voice : '';
}
function openPanel() {
  shush();
  $('#gpEasier').checked = !!save.easier;
  fillVoices();
  $('#gpProgress').textContent = `${save.rescued.length} of ${LEVELS.length} babies rescued.`;
  $('#gpRecord').hidden = !(navigator.mediaDevices && window.MediaRecorder && window.indexedDB);
  $('#gp').hidden = false;
}
holdButton($('#grown'), 2000, openPanel);
$('#gpClose').addEventListener('click', () => { $('#gp').hidden = true; });
$('#gpEasier').addEventListener('change', e => { save.easier = e.target.checked; persist(); });
$('#gpVoice').addEventListener('change', e => { save.voice = e.target.value || null; persist(); pickVoice(); });
$('#gpPreview').addEventListener('click', () => {
  const v = englishVoices().find(v => v.name === $('#gpVoice').value) || englishVoices()[0];
  if (v) previewVoice(v, line('hi'));
});
if ('speechSynthesis' in window) { try { speechSynthesis.addEventListener('voiceschanged', () => { if (!$('#gp').hidden) fillVoices(); }); } catch (e) { /* old Safari */ } }
holdButton($('#gpReset'), 2000, () => {
  resetSave(); SFX.pop();
  $('#gpEasier').checked = false; fillVoices();
  $('#gpProgress').textContent = 'All reset! Progress and names are cleared.';
});

/* ---------- family voices: recordings kept in IndexedDB on this phone ---------- */
const DB = 'rainbow-voices';
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('lines');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function store(mode, fn) { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('lines', mode); const q = fn(tx.objectStore('lines')); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); }); }
export async function loadRecordings() {
  if (!window.indexedDB) return;
  try {
    const d = await db();
    await new Promise(res => {
      const tx = d.transaction('lines', 'readonly'), cur = tx.objectStore('lines').openCursor();
      cur.onsuccess = () => { const c = cur.result; if (c) { setRecording(c.key, URL.createObjectURL(c.value)); c.continue(); } };
      tx.oncomplete = res; tx.onerror = res;
    });
  } catch (e) { /* private mode: no recordings */ }
}
/* Lines that sound the same every time can be recorded: no slots, or a level's own line about its baby. */
const PREFIX = { jag: 'jaguar', fla: 'flamingo', pan: 'panda', gir: 'giraffe', pea: 'peacock', che: 'cheetah', tig: 'tiger', seal: 'seal', leo: 'leopard', wolf: 'wolf' };
function recordable() {
  const out = [];
  for (const [k, t] of Object.entries(LINES)) {
    const slots = (t.match(/\{(\w+)\}/g) || []).map(s => s.slice(1, -1));
    const lvl = PREFIX[k.split('_')[0]];
    if (!slots.length) out.push([k, t]);
    else if (lvl && slots.every(s => ['Baby', 'baby', 'name', 'animal'].includes(s))) {
      const a = lvl;
      out.push([k, t.replace('{Baby}', 'The baby ' + a).replace('{baby}', 'the baby ' + a).replace('{name}', 'Baby ' + a[0].toUpperCase() + a.slice(1)).replace('{animal}', a)]);
    }
  }
  return out;
}
let have = new Set(), rec = null;
async function openRecorder() {
  $('#gp').hidden = true; $('#rec').hidden = false;
  try { const keys = await store('readonly', s => s.getAllKeys()); have = new Set(keys || []); } catch (e) { have = new Set(); }
  $('#recList').innerHTML = recordable().map(([k]) => `<div class="rec-line" data-k="${k}"><span></span><button data-a="rec">Record</button><button data-a="play">Play</button><button data-a="del">Delete</button></div>`).join('');
  for (const [k, t] of recordable()) {
    const row = $(`#recList [data-k="${k}"]`);
    row.querySelector('span').textContent = t;
    if (have.has(k)) row.querySelector('span').classList.add('has');
  }
}
$('#gpRecord').addEventListener('click', openRecorder);
$('#recClose').addEventListener('click', () => { if (rec) rec.stop(); $('#rec').hidden = true; });
$('#recList').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const row = b.closest('[data-k]'), k = row.dataset.k, a = b.dataset.a;
  if (a === 'play') { const blob = have.has(k) ? await store('readonly', s => s.get(k)) : null; if (blob) new Audio(URL.createObjectURL(blob)).play().catch(() => {}); else previewVoice(englishVoices()[0], row.querySelector('span').textContent); return; }
  if (a === 'del') { await store('readwrite', s => s.delete(k)); have.delete(k); setRecording(k, null); row.querySelector('span').classList.remove('has'); return; }
  if (rec) { if (rec.k === k) rec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream), parts = [];
    rec = mr; mr.k = k; b.classList.add('on'); b.textContent = 'Stop';
    mr.ondataavailable = ev => parts.push(ev.data);
    mr.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      b.classList.remove('on'); b.textContent = 'Record'; rec = null;
      const blob = new Blob(parts, { type: mr.mimeType || 'audio/webm' });
      await store('readwrite', s => s.put(blob, k)); have.add(k); setRecording(k, URL.createObjectURL(blob));
      row.querySelector('span').classList.add('has');
    };
    mr.start();
  } catch (err) { b.textContent = 'No mic'; rec = null; }
});
