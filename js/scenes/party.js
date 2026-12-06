/* Castle party finale (SPEC §9): all ten babies in the courtyard, fireworks, a song and the Party sticker.
   Tapping a baby plays its sound and a little hop. */
import { $, $$, later, every, say, SFX, save, persist, babySound, restartClass } from '../core.js';
import { LEVELS } from '../levels.js';
import { ART } from '../art/animals/index.js';
import { castleBg } from '../art/scenes.js';
import { sticker } from '../art/sticker.js';
import { RB } from '../art/common.js';

function firework() {
  const fw = $('#fireworks'), el = document.createElement('div');
  el.className = 'fw'; el.style.left = (12 + Math.random() * 76) + '%'; el.style.top = (8 + Math.random() * 30) + '%';
  const c = RB[Math.floor(Math.random() * 6)], c2 = RB[Math.floor(Math.random() * 6)];
  let h = '';
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, d = 50 + Math.random() * 30; h += `<i style="background:${k % 2 ? c : c2};--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px"></i>`; }
  el.innerHTML = h; fw.appendChild(el);
  SFX.pop(); later(SFX.twinkle, 250);
  later(() => el.remove(), 1300);
}

export function enterParty() {
  if (!$('#partyBg').firstChild) $('#partyBg').innerHTML = castleBg();
  $('#fireworks').innerHTML = '';
  const back = LEVELS.slice(0, 5), front = LEVELS.slice(5);
  const row = (list, bottom, w) => list.map((l, i) => `<button data-hit="p-${l.id}" data-p="${l.id}" class="dance" style="--w:${w};left:${10 + i * 20}%;bottom:${bottom}%;z-index:${bottom < 20 ? 2 : 1}" aria-label="${l.animal}"><svg viewBox="0 0 160 160" style="animation-delay:-${(i * .2).toFixed(1)}s">${ART[l.id].body('happy', '', l.id === 'cheetah' && save.bandage ? { bandage: save.bandage } : {})}</svg></button>`).join('');
  $('#crowd').innerHTML = row(back, 46, 'min(22vw,15vh)') + row(front, 6, 'min(25vw,17vh)');
  $$('#crowd [data-p]').forEach(b => { const n = save.names[b.dataset.p]; if (n) b.setAttribute('aria-label', n); });
  const first = !save.partySeen;
  $('#sticker').hidden = true; $('#sticker').innerHTML = sticker();
  SFX.party();
  say(first ? ['party_start', 'party_tap'] : ['party_tap']);
  firework(); later(firework, 500);
  every(firework, 1100);
  every(() => SFX.party(), 9000);
  later(() => {
    $('#sticker').hidden = false; SFX.fanfare();
    if (first) { save.partySeen = true; persist(); say('party_sticker', {}, { queue: true }); }
  }, first ? 5200 : 1500);
}

$('#crowd').addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  babySound(b.dataset.p); b.classList.remove('dance'); restartClass(b, 'hopc');
  later(() => { b.classList.remove('hopc'); b.classList.add('dance'); }, 520);
});
$('#sticker').addEventListener('click', () => { SFX.sparkle(); restartClass($('#sticker'), 'hopc'); });
export const partyCount = () => $$('#crowd [data-p]').length;
