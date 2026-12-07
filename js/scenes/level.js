/* The rescue scene. It builds a ctx with the shared helpers, then hands it to the level's own puzzle
   module (js/levels/<id>.js), which only has to draw its world and run its puzzle. */
import { $, G, later, every, say, talking, SFX, save, babyVars, restartClass } from '../core.js';
import { byId } from '../levels.js';
import { ART } from '../art/animals/index.js';
import { makeWorld, makeMag } from '../helpers/world.js';
import { beam, svgSparks, svgHearts, comfort, hopOn } from '../helpers/fx.js';
import { celebrate } from './celebrate.js';
import * as jaguar from '../levels/jaguar.js';
import * as flamingo from '../levels/flamingo.js';
import * as panda from '../levels/panda.js';
import * as giraffe from '../levels/giraffe.js';
import * as peacock from '../levels/peacock.js';
import * as cheetah from '../levels/cheetah.js';
import * as tiger from '../levels/tiger.js';
import * as seal from '../levels/seal.js';
import * as leopard from '../levels/leopard.js';
import * as wolf from '../levels/wolf.js';

const MODS = { jaguar, flamingo, panda, giraffe, peacock, cheetah, tiger, seal, leopard, wolf };
const PRAISE = ['praise_1', 'praise_2', 'praise_3', 'praise_4', 'praise_5', 'praise_6'];
let ctx = null;

function makeCtx(lv) {
  const c = {
    id: lv.id, lv, art: ART[lv.id],
    phase: 'busy', target: null, hint: null, hintVars: null, misses: 0, lastTap: performance.now(),
    tap: null, onPet: null, opts: {}, baby: null,
    V: extra => babyVars(lv.id, extra),
    say: (key, extra, o) => say(key, babyVars(lv.id, extra), o),
    sayq: (key, extra) => say(key, babyVars(lv.id, extra), { queue: true }),
    /* Build the world. markup may contain <g id="lvMag"></g> where Magical should sit in the layers. */
    setup({ h, bg, markup, mag }) {
      c.W = makeWorld(h, bg);
      const svg = $('#world');
      svg.innerHTML = markup + (markup.includes('id="lvMag"') ? '' : '<g id="lvMag"></g>') + '<g id="fx"></g>';
      c.fx = $('#fx');
      c.mag = makeMag($('#lvMag'), mag[0], mag[1], mag[2] || .75);
      c.W.layout();
    },
    /* Waiting for a tap on `target` (a data-hit id). hint is spoken on every 2nd miss and when idle. */
    wait(target, hint, hintVars) { c.phase = 'wait'; c.target = target; c.hint = hint; c.hintVars = hintVars || null; c.lastTap = performance.now(); },
    busy() { c.phase = 'busy'; c.target = null; },
    miss() { c.misses++; SFX.boop(); if (c.misses % 2 === 0 && c.hint) say(c.hint, babyVars(lv.id, c.hintVars || {})); },
    hit() { c.misses = 0; },
    beamTo(x, y) { const h = c.mag.horn(); beam(c.fx, h.x, h.y, x, y); SFX.zap(); },
    sparks: (x, y, n) => svgSparks(c.fx, x, y, n),
    hearts: (x, y, n) => svgHearts(c.fx, x, y, n),
    praise: () => PRAISE[Math.floor(Math.random() * PRAISE.length)],
    bignum(n) { const b = $('#bignum'); b.textContent = n; restartClass(b, 'on'); later(() => b.classList.remove('on'), 1300); },
    /* The baby: a wrapper <g id="bWrap"> moved by its transform attribute, the body inside it, and a
       separate tap rectangle (kept outside the animated body). */
    babyMarkup(x, y, k, { state = '', glow = true } = {}) {
      c.baby = { x, y, k };
      return `<g id="bWrap" transform="translate(${x} ${y}) scale(${k})">${glow ? '<circle class="jglow" cx="80" cy="96" r="84" fill="url(#gGlowR)" pointer-events="none"/>' : ''}<g id="bBodyWrap">${c.art.body(state, 'bBody', c.bodyOpts())}</g><rect data-hit="baby" x="-6" y="-6" width="172" height="172" fill="transparent"/></g>`;
    },
    moveBaby(x, y, k = c.baby.k) { c.baby = { x, y, k }; $('#bWrap').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`); },
    babyPos: () => ({ cx: c.baby.x + 80 * c.baby.k, cy: c.baby.y + 90 * c.baby.k, top: c.baby.y + 20 * c.baby.k }),
    bodyOpts: () => c.opts,
    setMood(m) { const b = $('#bBody'); if (b) b.setAttribute('class', `baby ${lv.id} ${m}`); },
    cry() { const b = $('#bBodyWrap'); if (b) restartClass(b, 'wiggle'); (SFX[lv.sound] || SFX.pop)(); },
    showBaby(on) { $('#bWrap').style.display = on ? '' : 'none'; },
    /* Arrive (SPEC §6.3): the camera starts on the sad baby, it cries out, then pans to the puzzle. */
    arrive({ focus, band, oh, lines, start, hold = 2900 }) {
      c.W.setCam(c.W.camFor(focus, .5));
      if (oh) c.sayq(oh);
      later(c.cry, 500);
      later(() => c.W.panTo(c.W.band(band[0], band[1]), 1500, () => { if (lines) c.sayq(lines); start(); }), hold);
    },
    comfort: o => {                                           // make sure the baby is in view before asking for pets
      const k = c.baby.k, to = c.W.reveal(c.baby.y - 10 * k, c.baby.y + 170 * k);
      if (Math.abs(to - c.W.cam) > 4) c.W.panTo(to, 700);
      comfort(c, o);
    },
    hopOn: done => hopOn(c, done),
    celebrate: () => celebrate(lv.id, c.opts),
  };
  return c;
}

export function enterLevel(id) {
  const lv = byId[id];
  $('#bignum').classList.remove('on');
  ctx = makeCtx(lv);
  if (G.debug) window.__game.ctx = ctx;
  MODS[id].enter(ctx);
  /* gentle hint after ~10 s without a tap */
  every(() => {
    if (ctx.phase === 'wait' && ctx.hint && performance.now() - ctx.lastTap > 10500 && !talking()) {
      ctx.lastTap = performance.now(); say(ctx.hint, babyVars(id, ctx.hintVars || {}));
    }
  }, 1000);
}
export function layoutLevel() { if (ctx && ctx.W && G.cur === 'level') ctx.W.layout(); }

$('#level').addEventListener('pointerdown', e => {
  if (!ctx || ctx.phase !== 'wait' || G.cur !== 'level') return;
  ctx.lastTap = performance.now();
  const h = e.target.closest('[data-hit]'), id = h ? h.dataset.hit : null;
  if (ctx.target === 'baby' && ctx.onPet) {
    if (id === 'baby' || save.easier) ctx.onPet(); else ctx.miss();
    return;
  }
  let r = ctx.tap ? ctx.tap(id, h, e) : false;
  if (r === false && save.easier && ctx.target != null) {
    const el = document.querySelector(`#world [data-hit="${ctx.target}"]`);
    r = ctx.tap(ctx.target, el, e);
  }
  if (r === false) ctx.miss();
  else if (r === true) ctx.hit();
});
