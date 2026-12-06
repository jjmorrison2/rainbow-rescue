/* Map (SPEC §4): islands snake from bottom to top along a dotted rainbow path.
   Locked = cloud "?", open = bouncing with a "!", rescued = heart (replayable). */
import { $, G, go, later, say, SFX, save, persist, has, isOpen, nextLevel, babyVars, restartClass } from '../core.js';
import { LEVELS, byId, CASTLE_POS } from '../levels.js';
import { RB } from '../art/common.js';
import { isleSVG, castleIsle } from '../art/scenes.js';

export const mapOpts = { quiet: false };
const stateOf = lv => has(lv.id) ? 'rescued' : isOpen(lv.id) ? 'open' : 'locked';

function drawPath() {
  const m = $('#map'), W = m.clientWidth, H = m.clientHeight, svg = $('#mapPath');
  const pts = LEVELS.map(l => l.pos).concat([CASTLE_POS]).map(([x, y]) => [x / 100 * W, y / 100 * H]);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let s = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const bend = (i % 2 ? -1 : 1) * Math.min(W, H) * .04, mx = (x1 + x2) / 2 + (y2 - y1 ? bend : 0), my = (y1 + y2) / 2 + (x2 - x1 ? bend : 0);
    s += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${RB[i % 6]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 15" fill="none" opacity=".95"/>`;
  }
  svg.innerHTML = s;
}
export const layoutMap = () => { if (G.cur === 'map') drawPath(); };

export function enterMap() {
  drawPath();
  const unlockNow = save.unlocked > save.seenUnlock ? byId[LEVELS[save.unlocked - 1].id] : null;
  const nl = nextLevel();
  const h = [`<button class="isle castle${save.rescued.length && !nl ? ' go' : ''}" data-id="castle" style="left:${CASTLE_POS[0]}%;top:${CASTLE_POS[1]}%" aria-label="Princess Rainbow's castle">${castleIsle()}</button>`];
  for (const lv of LEVELS) {
    const st = stateOf(lv), lifting = unlockNow && unlockNow.id === lv.id;
    h.push(`<button class="isle${st === 'open' && !lifting ? ' go' : ''}" data-id="${lv.id}" data-state="${st}" data-hit="isle-${lv.id}" style="left:${lv.pos[0]}%;top:${lv.pos[1]}%" aria-label="${st === 'locked' ? 'Mystery island' : lv.animal + ' island'}">${isleSVG(lv, st, { lifting })}</button>`);
  }
  $('#isles').innerHTML = h.join('');
  const quiet = mapOpts.quiet; mapOpts.quiet = false;
  if (unlockNow) {
    save.seenUnlock = save.unlocked; persist();
    later(() => {
      const b = $(`.isle[data-id="${unlockNow.id}"]`), c = b && b.querySelector('.lift');
      if (c) c.classList.add('away');
      SFX.whoosh(); later(SFX.sparkle, 500);
      later(() => { if (c) c.remove(); if (b) b.classList.add('go'); }, 1700);
      say('map_unlock', babyVars(unlockNow.id), { queue: quiet });
    }, quiet ? 2600 : 700);
    return;
  }
  if (quiet) return;
  const last = save.rescued[save.rescued.length - 1];
  if (nl) say(last && G.from === 'castle' ? [['map_safe', babyVars(last)], ['map_next', babyVars(nl.id)]] : [['map_next', babyVars(nl.id)]]);
  else say('map_all');
}

$('#isles').addEventListener('click', e => {
  const b = e.target.closest('.isle'); if (!b) return;
  const id = b.dataset.id;
  if (id === 'castle') { SFX.pop(); go('castle'); return; }
  if (b.dataset.state === 'locked') {
    SFX.pop(); restartClass(b, 'wig');
    const nl = nextLevel();
    say(nl ? 'map_locked' : 'map_all', nl ? babyVars(nl.id) : {});
    return;
  }
  SFX.sparkle(); go('fly', id);
});
