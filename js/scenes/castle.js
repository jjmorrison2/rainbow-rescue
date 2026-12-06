/* Castle (SPEC §9): friends row, the chosen baby on the cushion with its name tag, and
   Eat / Pet / Play / Nap (+ Party after the finale). */
import { $, $$, G, go, later, every, say, SFX, save, has, babyVars, nextLevel, babySound, restartClass } from '../core.js';
import { LEVELS, byId, FOOD_WORD } from '../levels.js';
import { ART, faceSVG } from '../art/animals/index.js';
import { cloudQ, castleBg } from '../art/scenes.js';
import { foodSVG } from '../art/food.js';
import { sticker } from '../art/sticker.js';
import { floaty } from '../helpers/fx.js';
import { HEART } from '../art/common.js';

const C = { sel: null, busy: false };
const CATS = ['jaguar', 'cheetah', 'tiger', 'leopard', 'wolf'];
const ICON = {
  pet: `<svg viewBox="-12 -10 24 20"><path d="${HEART}" fill="#fff"/></svg>`,
  play: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ffd93d"/><path d="M4 13q16 8 32 0M4 27q16-8 32 0" stroke="#ff5a5f" stroke-width="4" fill="none"/></svg>',
  nap: '<svg viewBox="0 0 60 60"><path d="M40 8a24 24 0 1 0 14 34A20 20 0 0 1 40 8z" fill="#fff3b0"/></svg>',
  map: '<svg viewBox="0 0 32 32"><path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z" fill="#d6efff" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><path d="M25 12c0 3-3.5 6-3.5 6S18 15 18 12a3.5 3.5 0 0 1 7 0z" fill="#ff5a5f"/></svg>',
};
const MYSTERY = `<circle cx="50" cy="50" r="48" fill="#efe4fb"/><g transform="translate(-3 -6)">${cloudQ()}</g>`;
const bodyOpts = id => id === 'cheetah' && save.bandage ? { bandage: save.bandage } : {};

function renderFriends() {
  $('#friends').innerHTML = LEVELS.map(l => `<button data-f="${l.id}" class="${l.id === C.sel ? 'sel' : ''}" aria-label="${has(l.id) ? l.animal : 'Mystery friend'}"><svg viewBox="0 0 100 100">${has(l.id) ? ART[l.id].face() : MYSTERY}</svg></button>`).join('');
  $$('#friends button').forEach(b => { if (has(b.dataset.f) && save.names[b.dataset.f]) b.setAttribute('aria-label', save.names[b.dataset.f]); });
}
function renderActions() {
  const food = byId[C.sel].food;
  const acts = [['eat', '#ffd93d', foodSVG(food), 'Eat'], ['pet', '#ff8cc3', ICON.pet, 'Pet'], ['play', '#6bcb77', ICON.play, 'Play'], ['nap', '#4d96ff', ICON.nap, 'Nap']];
  if (save.partySeen) acts.push(['party', '#c77dff', sticker(), 'Party']);
  $('#cActions').innerHTML = acts.map(([k, bg, svg, w]) => `<button class="act" data-act="${k}"><span style="background:${bg}">${svg}</span>${w}</button>`).join('');
}
function showBaby(id) {
  C.sel = id;
  $('#cBaby').innerHTML = `<svg viewBox="0 0 160 160">${ART[id].body('happy', 'cBody', bodyOpts(id))}</svg>`;
  $('#cBaby').className = ''; $('#cFood').className = ''; $('#cBall').className = ''; $('#cBall').removeAttribute('style');
  $('#cBaby').setAttribute('aria-label', 'Pet ' + babyVars(id).name);
  const named = !!save.names[id];
  $('#cTag').hidden = false;
  const nm = $('#cName');
  if (named) { nm.textContent = save.names[id]; $('#cTag').classList.remove('ask'); $('#cRename').hidden = false; }
  else { nm.textContent = 'Name me!'; $('#cTag').classList.add('ask'); $('#cRename').hidden = false; }
  renderFriends(); renderActions();
}
function placeCaption() {
  const tr = $('.tagrow').getBoundingClientRect(), st = $('#stage').getBoundingClientRect();
  document.body.style.setProperty('--cap-top', Math.round(tr.bottom - st.top + 4) + 'px');
}

export function enterCastle(arg = {}) {
  if (!$('#castleBg').firstChild) $('#castleBg').innerHTML = castleBg();
  C.busy = false; $('#cNight').classList.remove('on');
  $$('#cPet .fl').forEach(e => e.remove());
  const any = save.rescued.length > 0;
  $('#cEmpty').hidden = any; $('#cActions').style.visibility = any ? 'visible' : 'hidden';
  if (!any) {
    C.sel = null; $('#cBaby').innerHTML = ''; $('#cTag').hidden = true; $('#cFood').className = ''; $('#cBall').className = '';
    $('#cEmptyIcon').innerHTML = ICON.map; renderFriends(); placeCaption();
    const nl = nextLevel();
    say(['castle_empty', ['castle_go', babyVars(nl ? nl.id : 'jaguar')]]);
    return;
  }
  const unnamed = save.rescued.find(id => !save.names[id]);
  const sel = unnamed || (arg.sel && has(arg.sel) ? arg.sel : (C.sel && has(C.sel) ? C.sel : save.rescued[save.rescued.length - 1]));
  showBaby(sel); placeCaption();
  const V = babyVars(sel);
  if (unnamed) { say('name_need', V); $('#cTag').classList.add('pulse'); return; }
  $('#cTag').classList.remove('pulse');
  if (save.rescued.length === LEVELS.length && !save.partySeen) {
    if (!arg.named) say('party_start');
    later(() => go('party'), arg.named ? 3200 : 2600);
    return;
  }
  if (arg.named) { say(save.rescued.length > 1 ? ['castle_acts', 'castle_friends'] : ['castle_acts'], V, { queue: true }); return; }
  if (G.from === 'level' || G.from === 'fly') say(['castle_new', 'castle_acts'], V);
  else say(save.rescued.length > 1 ? ['castle_back', 'castle_friends'] : [['castle_new', V], 'castle_acts'], V);
}

function act(k) {
  if (k === 'party') { SFX.sparkle(); say('party_btn'); go('party'); return; }
  if (C.busy || !C.sel) return;
  C.busy = true;
  const id = C.sel, V = babyVars(id), J = $('#cBaby'), done = ms => later(() => { C.busy = false; }, ms);
  if (k === 'pet') { babySound(id); say('pet', V); floaty($('#cPet'), 'heart', 5); restartClass(J, 'wiggle'); done(1300); }
  if (k === 'eat') {
    const B = $('#cFood'), food = byId[id].food;
    B.innerHTML = foodSVG(food); B.className = 'show';
    say(id === 'flamingo' ? [['eat', { ...V, food: FOOD_WORD[food] }], 'eat_fact_flamingo'] : 'eat', { ...V, food: FOOD_WORD[food] });
    later(() => { J.classList.add('eat'); [0, 350, 700].forEach(t => later(SFX.chomp, t)); }, 700);
    later(() => { B.classList.add('eaten'); J.classList.remove('eat'); SFX.sparkle(); }, 1900);
    later(() => { B.className = ''; }, 2900); done(3000);
  }
  if (k === 'play') {
    const ball = $('#cBall');
    if (id === 'seal' && ART.seal.nose) {
      const n = ART.seal.nose;
      ball.className = ''; ball.style.cssText = `left:${(n.x / 160 * 100 - 12).toFixed(1)}%;top:${(n.y / 160 * 100 - 26).toFixed(1)}%;right:auto;bottom:auto`;
      SFX.boing(); say('play_seal', V); restartClass(ball, 'balance');
      later(() => { babySound(id); }, 600);
      later(() => { ball.className = ''; ball.removeAttribute('style'); SFX.pop(); }, 3000); done(3100);
    } else {
      ball.removeAttribute('style'); restartClass(ball, 'roll'); SFX.boing();
      say(CATS.includes(id) ? 'play' : 'play_hop', V);
      later(() => { restartClass(J, 'pounce'); SFX.boing(); }, 750); done(1700);
    }
  }
  if (k === 'nap') {
    const body = J.querySelector('.baby');
    $('#cNight').classList.add('on'); body.classList.add('sleepy'); SFX.lullaby(); say('nap', V);
    every(() => { if (body.classList.contains('sleepy')) floaty($('#cPet'), 'zz', 1); }, 700);
    later(() => { body.classList.remove('sleepy'); $('#cNight').classList.remove('on'); SFX.sparkle(); say('wake', V); }, 5200); done(5600);
  }
}

$('#cActions').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act); });
$('#cBaby').addEventListener('click', () => act('pet'));
$('#cEmpty').addEventListener('click', () => { SFX.pop(); go('map'); });
$('#cRename').addEventListener('click', () => { if (C.sel) { SFX.pop(); go('naming', { id: C.sel }, { instant: true }); } });
$('#cName').addEventListener('click', () => { if (C.sel && !save.names[C.sel]) { SFX.pop(); go('naming', { id: C.sel }, { instant: true }); } });
$('#friends').addEventListener('click', e => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  const id = b.dataset.f;
  if (!has(id)) { SFX.pop(); say('castle_mystery'); return; }
  if (C.busy) return;
  showBaby(id); babySound(id); restartClass($('#cBaby'), 'hopc');
  if (!save.names[id]) say('name_need', babyVars(id)); else say('castle_hello', babyVars(id));
});
export const castleState = C;
