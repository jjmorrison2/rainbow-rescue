/* Shared effects: rainbow beam, sparkles, hearts, floating icons, plus the comfort + hop-on ending every level uses. */
import { $, later, tween, say, SFX, babySound, cleanup, G } from '../core.js';
import { RB, HEART, starPath } from '../art/common.js';

/* HTML sparkles (flight scene). */
export function sparks(parent, x, y, n = 8) {
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2, d = 40 + Math.random() * 30, sp = document.createElement('span');
    sp.className = 'spark';
    sp.style.cssText = `left:${x}px;top:${y}px;background:${RB[k % 6]};--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px`;
    parent.appendChild(sp); cleanup(sp, 800);
  }
}
/* SVG effects inside a level world: fx is the top <g> layer. */
export function beam(fx, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  let s = `<g class="beam"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="28" stroke-linecap="round" opacity=".55" stroke-dasharray="${len}" stroke-dashoffset="${len}"/>`;
  RB.forEach((c, k) => { const o = (k - 2.5) * 3.8; s += `<line x1="${x1 + nx * o}" y1="${y1 + ny * o}" x2="${x2 + nx * o}" y2="${y2 + ny * o}" stroke="${c}" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}"/>`; });
  fx.insertAdjacentHTML('beforeend', s + '</g>');
  const g = fx.lastElementChild;
  g.getBoundingClientRect();                                     // lay out first so the draw-in transition runs
  g.querySelectorAll('line').forEach(l => { l.style.strokeDashoffset = 0; });
  later(() => { g.style.opacity = 0; }, 700); cleanup(g, 1150);
}
export function svgSparks(fx, x, y, n = 10) {
  let s = '';
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, d = 50 + Math.random() * 40; s += `<path class="spk" d="${starPath(x, y, 9)}" fill="${RB[k % 6]}" style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px"/>`; }
  fx.insertAdjacentHTML('beforeend', `<g>${s}</g>`); cleanup(fx.lastElementChild, 900);
}
export function svgHearts(fx, x, y, n = 3) {
  let s = '';
  for (let k = 0; k < n; k++) s += `<g transform="translate(${(x + (Math.random() * 60 - 30)).toFixed(0)} ${(y + (Math.random() * 30 - 15)).toFixed(0)}) scale(2)"><path class="fx-h" d="${HEART}" fill="#ff5a8a" style="animation-delay:${k * .12}s"/></g>`;
  fx.insertAdjacentHTML('beforeend', `<g>${s}</g>`); cleanup(fx.lastElementChild, 1800);
}
/* Hearts or Zzz floating up from the castle cushion. */
export function floaty(parent, kind, n = 1) {
  for (let k = 0; k < n; k++) {
    const el = document.createElement('span');
    el.className = 'fl ' + kind; el.style.left = (25 + Math.random() * 45) + '%'; el.style.top = (10 + Math.random() * 20) + '%'; el.style.animationDelay = k * .15 + 's';
    if (kind === 'heart') el.innerHTML = `<svg viewBox="-12 -10 24 20"><path d="${HEART}" fill="#ff5a8a"/></svg>`; else el.textContent = 'Z';
    parent.appendChild(el); cleanup(el, 1500 + k * 150);
  }
}
export function confetti(el, n = 40) {
  let h = '';
  for (let k = 0; k < n; k++) h += `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${RB[k % 6]};animation-duration:${(2 + Math.random() * 2).toFixed(2)}s;animation-delay:${(Math.random() * .8).toFixed(2)}s"></i>`;
  el.innerHTML = h;
}

/* Comfort (SPEC §6.5): three gentle pets on the baby, then it hops onto Magical. */
export function comfort(ctx, { ask = true } = {}) {
  const wrap = $('#bWrap'), body = $('#bBody');
  let pets = 0;
  wrap.classList.add('glowing');
  ctx.wait('baby', 'pet_hint');
  if (ask) say('pet_ask', ctx.V(), { queue: true });
  ctx.onPet = () => {
    pets++; ctx.misses = 0;
    const b = ctx.babyPos();
    svgHearts(ctx.fx, b.cx, b.top + 20, 3); babySound(ctx.id);
    if (pets === 1) { body.classList.add('calm'); say('pet_1'); }
    else if (pets === 2) { body.classList.add('happy'); say('pet_2', ctx.V()); }
    else {
      ctx.busy(); wrap.classList.remove('glowing'); say('pet_3', ctx.V());
      later(() => hopOn(ctx), 1900);
    }
  };
}
/* The baby jumps in an arc onto Magical's back, behind the princess. */
export function hopOn(ctx, done) {
  const wrap = $('#bWrap'), b = ctx.baby, m = ctx.mag;
  const to = { x: m.x - 120 * m.k + 21 * m.k, y: m.y - 100 * m.k + 14 * m.k, k: .56 * m.k };
  const from = { ...b };
  const lift = Math.max(70, Math.abs(to.y - from.y) * .5);
  if (ctx.onHop) ctx.onHop();
  SFX.boing();
  tween(950, (p, raw) => {
    const x = from.x + (to.x - from.x) * p, y = from.y + (to.y - from.y) * p - lift * Math.sin(Math.PI * raw), k = from.k + (to.k - from.k) * p;
    wrap.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`);
  }, () => {
    wrap.remove();
    m.carry(ctx.art.body('happy', '', ctx.bodyOpts()));
    SFX.sparkle(); svgSparks(ctx.fx, m.x - 40 * m.k, m.y - 60 * m.k, 10);
    later(done || (() => ctx.celebrate()), 900);
  });
}
export const isLive = t => t === G.token;
