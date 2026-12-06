/* Flight (SPEC §5–6): Magical follows the finger (offset above it), stars only count when they touch her.
   Each level sets the number of stars, their speed, the catch radius and the bumper clouds. */
import { $, G, go, later, loop, say, talking, SFX, save, clamp } from '../core.js';
import { byId } from '../levels.js';
import { STAR } from '../art/common.js';
import { sparks } from '../helpers/fx.js';

const NUMW = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const F = { run: false };
const BUMP = '<svg viewBox="0 0 120 70"><g fill="#9aa3b5"><circle cx="34" cy="40" r="22"/><circle cx="62" cy="30" r="28"/><circle cx="90" cy="42" r="20"/><rect x="18" y="40" width="88" height="24" rx="12"/></g><g fill="#b9c0cf"><circle cx="56" cy="24" r="14"/><circle cx="32" cy="36" r="10"/></g><circle cx="48" cy="44" r="3.4" fill="#5a6274"/><circle cx="72" cy="44" r="3.4" fill="#5a6274"/><path d="M54 52q6 5 12 0" stroke="#5a6274" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';

function hillsURI(c) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='120' viewBox='0 0 400 120' preserveAspectRatio='none'><path d='M0 70Q50 30 100 60T200 55T300 65T400 70V120H0Z' fill='${c[0]}'/><path d='M0 92Q60 66 120 88T240 84T400 92V120H0Z' fill='${c[1]}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
function scenery(lv) {
  const sky = lv.sky;
  $('#flySky').style.background = `linear-gradient(${sky[0]},${sky[1]} 60%,${sky[2]})`;
  $('#hills').style.backgroundImage = hillsURI(lv.hills);
  const night = lv.extras.includes('aurora');
  document.querySelectorAll('#fly .fc').forEach(c => { c.style.opacity = night ? .18 : ''; });
  let h = '';
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(1);
  if (lv.extras.includes('sunset')) h += '<div class="sun"></div>';
  if (lv.extras.includes('aurora')) h += '<div class="aurora"></div><svg class="moon" viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="url(#gMoonGlow)"/><path d="M40 8a24 24 0 1 0 14 34A20 20 0 0 1 40 8z" fill="#fff3b0"/></svg>';
  if (lv.extras.includes('mist')) h += `<div class="mist" style="top:30%"></div><div class="mist" style="top:58%;animation-duration:26s"></div>`;
  if (lv.extras.includes('snow')) for (let k = 0; k < 28; k++) h += `<i class="flake" style="left:${r(0, 110)}%;animation-duration:${r(5, 10)}s;animation-delay:-${r(0, 10)}s;transform:scale(${r(.5, 1.2)})"></i>`;
  if (lv.extras.includes('petals')) for (let k = 0; k < 18; k++) h += `<i class="petal" style="left:${r(0, 110)}%;background:${['#ff8cc3', '#fff', '#ffd1e8', '#c39bf0'][k % 4]};animation-duration:${r(6, 11)}s;animation-delay:-${r(0, 10)}s"></i>`;
  if (lv.extras.includes('fireflies')) for (let k = 0; k < 14; k++) h += `<i class="fly-fire" style="left:${r(3, 97)}%;top:${r(45, 85)}%;animation-delay:-${r(0, 2.4)}s"></i>`;
  $('#flyFx').innerHTML = h;
}
export function sizeFly() {
  const sc = $('#fly'); F.W = sc.clientWidth; F.H = sc.clientHeight;
  F.rs = Math.min(F.W * .38, F.H * .26); F.rh = F.rs * 200 / 240; F.ss = clamp(F.W * .13, 46, 72);
  $('#flyField').style.setProperty('--ss', F.ss + 'px'); $('#flyRider').style.width = F.rs + 'px';
}
export const flyState = F;

export function enterFly(id) {
  const lv = byId[id]; F.lv = lv;
  scenery(lv); sizeFly();
  $('#flyField').innerHTML = '';
  $('#tray').innerHTML = Array.from({ length: lv.stars }, () => `<i>${STAR}</i>`).join('');
  Object.assign(F, { run: true, stars: [], bumps: [], got: 0, spawn: 1.2, idle: 0, t: 0, x: F.W * .3, y: F.H * .5, tx: F.W * .3, ty: F.H * .5, ox: 0, oy: 0, bumped: false });
  for (let k = 0; k < lv.bumpers; k++) {
    const el = document.createElement('div'); el.className = 'bump'; el.innerHTML = BUMP; $('#flyField').appendChild(el);
    const w = F.W * .3; el.style.width = w + 'px';
    F.bumps.push({ el, w, x: F.W + w * (1 + k * 2.2), y: F.H * (.3 + Math.random() * .4), cool: 0 });
  }
  const P = { place: lv.place, n: NUMW[lv.stars - 1].toLowerCase() };
  say(save.rescued.length === 0 ? [['fly_go', P], 'fly_how', ['fly_catch', P]] : [['fly_go', P], ['fly_catch', P]]);
  loop(step);
}
function pointer(e) {
  if (!F.run || G.cur !== 'fly') return;
  const b = $('#fly').getBoundingClientRect();
  F.tx = clamp(e.clientX - b.left + F.rs * .1, F.rs * .45, F.W * .78);
  F.ty = clamp(e.clientY - b.top - F.rh * .35, F.H * .2, F.H * .84);
  F.idle = 0;
}
$('#fly').addEventListener('pointerdown', pointer);
$('#fly').addEventListener('pointermove', pointer);

function step(dt) {
  if (!F.run) return false;
  const lv = F.lv, N = lv.stars;
  F.t += dt; F.idle += dt; F.spawn -= dt;
  if (F.spawn <= 0 && F.got < N) {
    const el = document.createElement('div'); el.className = 'star'; el.innerHTML = STAR; $('#flyField').appendChild(el);
    F.stars.push({ el, x: F.W + F.ss, y: F.H * (.24 + Math.random() * .52), p: Math.random() * 6 });
    F.spawn = 1.05;
  }
  if (F.idle > 10 && F.got < N) { F.idle = 0; if (!talking()) say('fly_idle'); }
  /* Easier: Magical drifts toward the nearest star when she's idle */
  if (save.easier && F.idle > 2.5 && F.stars.length) {
    const s = F.stars.filter(s => !s.dead && s.x > F.x).sort((a, b) => a.x - b.x)[0];
    if (s) { F.tx = clamp(s.x - F.rs * .2, F.rs * .45, F.W * .78); F.ty = clamp(s.y, F.H * .2, F.H * .84); }
  }
  const py = F.y + F.oy, k = Math.min(1, dt * 6);
  F.x += (F.tx - F.x) * k; F.y += (F.ty - F.y) * k;
  const dec = Math.exp(-4 * dt); F.ox *= dec; F.oy *= dec;
  const X = F.x + F.ox, Y = F.y + F.oy;
  const tilt = clamp((Y - py) / Math.max(dt, .001) * .04, -16, 16);
  $('#flyRider').style.transform = `translate(${(X - F.rs / 2).toFixed(1)}px,${(Y - F.rh / 2).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
  const cx = X + F.rs * .1, cy = Y, R = F.rs * lv.catchF + F.ss * .25;
  /* bumper clouds: a gentle bounce and a boing, never a lost star */
  for (const b of F.bumps) {
    b.x -= F.W * .11 * dt; b.cool -= dt;
    if (b.x < -b.w) { b.x = F.W + b.w * (1 + Math.random()); b.y = F.H * (.3 + Math.random() * .4); }
    const bx = b.x + b.w / 2, by = b.y + b.w * .3, d = Math.hypot(cx - bx, cy - by);
    if (d < F.rs * .28 + b.w * .32 && b.cool <= 0) {
      b.cool = 1.2; const ux = (cx - bx) / (d || 1), uy = (cy - by) / (d || 1);
      F.ox += ux * F.rs * .35; F.oy += uy * F.rs * .45 + (uy >= 0 ? 10 : -10); SFX.boing();
      if (!F.bumped && !talking()) { F.bumped = true; say('fly_bump'); }
    }
    b.el.style.transform = `translate(${b.x.toFixed(1)}px,${(b.y + Math.sin(F.t * 1.3 + b.w) * 8).toFixed(1)}px)`;
  }
  for (const s of F.stars) {
    if (s.dead) continue;
    s.x -= F.W * lv.speed * dt;
    let yy = s.y + Math.sin(F.t * 2.2 + s.p) * 10;
    let d = Math.hypot(cx - s.x, cy - yy);
    if (save.easier && d < R * 2.6) { s.x += (cx - s.x) * Math.min(1, dt * 3); s.y += (cy - yy) * Math.min(1, dt * 3); yy = s.y + Math.sin(F.t * 2.2 + s.p) * 10; d = Math.hypot(cx - s.x, cy - yy); }
    if (d < R && F.got < N) { collect(s, yy); continue; }
    s.el.style.transform = `translate(${(s.x - F.ss / 2).toFixed(1)}px,${(yy - F.ss / 2).toFixed(1)}px) rotate(${(F.t * 90 + s.p * 50).toFixed(1)}deg)`;
    if (s.x < -F.ss) { s.dead = true; s.el.remove(); }
  }
  F.stars = F.stars.filter(s => !s.dead);
}
function collect(s, yy) {
  const lv = F.lv, N = lv.stars;
  s.dead = true; s.el.remove(); sparks($('#flyField'), s.x, yy, 8);
  const slot = $('#tray').children[F.got]; if (slot) slot.classList.add('on');
  SFX.note(F.got);
  F.got++;
  if (F.got >= N) {
    SFX.fanfare(); F.done = true;
    say('fly_done', { n: NUMW[N - 1], place: lv.place });
    later(() => go('level', lv.id), 2600);
  } else if (!talking()) say('n' + F.got);
}
export function leaveFly() { F.run = false; }
