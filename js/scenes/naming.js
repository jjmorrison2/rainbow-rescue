/* Naming (SPEC §8): the happy baby, a big name field, a big ABC keyboard that says each letter's
   sound, Done and Skip. The field is a real input, so tapping it opens the phone keyboard too.
   Names are always drawn with textContent. */
import { $, go, say, SFX, save, persist, cleanName, defaultName, babyVars, line } from '../core.js';
import { LETTER_SOUNDS } from '../lines.js';
import { ART } from '../art/animals/index.js';
import { sparks } from '../helpers/fx.js';

const N = { id: null };
const input = $('#nInput'), done = $('#nDone');

$('#abc').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<button data-key="${l}" aria-label="${l}">${l}</button>`).join('') + '<button data-key=" " class="space" aria-label="Space">space</button>';

function refresh() { done.disabled = !input.value.trim(); }
function setValue(v) { input.value = cleanName(v); refresh(); }

export function enterNaming({ id }) {
  N.id = id;
  $('#nPic').innerHTML = `<svg viewBox="0 0 160 160">${ART[id].body('happy', '', id === 'cheetah' && save.bandage ? { bandage: save.bandage } : {})}</svg>`;
  setValue(save.names[id] || '');
  say(['name_ask', 'name_keys'], babyVars(id));
  if (matchMedia('(pointer: fine)').matches) input.focus();   // phones use the big keys, or tap the box for the phone keyboard
}

input.addEventListener('input', () => {
  const v = cleanName(input.value);
  if (v !== input.value) input.value = v;
  refresh();
});
input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!done.disabled) finish(); } });
$('#abc').addEventListener('click', e => {
  const b = e.target.closest('[data-key]'); if (!b) return;
  const k = b.dataset.key;
  if (input.value.length >= 16) { SFX.boop(); return; }
  if (k === ' ' && (!input.value || input.value.endsWith(' '))) { SFX.boop(); return; }
  const v = input.value;
  setValue(v + (v && !v.endsWith(' ') ? k.toLowerCase() : k));
  SFX.pop();
  if (k !== ' ') say('letter', { letter: k, sound: LETTER_SOUNDS[k] });
});
$('#nBack').addEventListener('click', () => { setValue(input.value.slice(0, -1)); SFX.boop(); });

function finish(skip) {
  const id = N.id; if (!id) return;
  const name = skip ? (save.names[id] || defaultName(id)) : cleanName(input.value).trim();
  if (!name) return;
  save.names[id] = name; persist(); input.blur();
  SFX.fanfare(); const r = done.getBoundingClientRect(); sparks($('#naming'), r.left + r.width / 2, r.top, 12);
  say('name_hi', babyVars(id));
  N.id = null;
  go('castle', { sel: id, named: true });
}
done.addEventListener('click', () => finish(false));
$('#nSkip').addEventListener('click', () => finish(true));
export const namingLine = id => line('name_ask', babyVars(id));
