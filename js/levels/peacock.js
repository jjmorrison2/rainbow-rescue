/* Level 5: baby peacock, flower garden. Six gray tail feathers; tap the glowing one and the horn paints it,
   naming the colour. Then the tail fans open with sparkles. (Colour names.) */
import { $, later, tween, SFX } from '../core.js';
import { RB, RB_NAMES, seeded } from '../art/common.js';

const PX = 200, PY = 680, L = 190, ANG = [-62.5, -37.5, -12.5, 12.5, 37.5, 62.5];

function vane(fill, stroke) {
  return `<path d="M0 -18Q-36 ${-L * .55} -27 ${-L + 32}Q0 ${-L - 16} 27 ${-L + 32}Q36 ${-L * .55} 0 -18Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/><path d="M0 -10V${-L + 20}" stroke="${stroke}" stroke-width="2"/>`;
}
function feather(i) {
  const col = RB[i];
  return `<g id="fe${i}" transform="translate(${PX} ${PY}) rotate(${ANG[i]})"><g class="glowable">
<path class="gl" d="M0 -18Q-36 ${-L * .55} -27 ${-L + 32}Q0 ${-L - 16} 27 ${-L + 32}Q36 ${-L * .55} 0 -18Z" fill="none" stroke="#fff59d" stroke-width="16"/></g>
<g class="fe-gray">${vane('#cdc8d6', '#aaa4b5')}<ellipse cx="0" cy="${-L + 40}" rx="15" ry="20" fill="#b3adbd"/><ellipse cx="0" cy="${-L + 42}" rx="7" ry="10" fill="#9e98a8"/></g>
<g class="fe-col" opacity="0">${vane(col, '#ffffff')}<ellipse cx="0" cy="${-L + 40}" rx="16" ry="21" fill="#ffd93d"/><ellipse cx="0" cy="${-L + 41}" rx="11" ry="15" fill="#2bb5a6"/><ellipse cx="0" cy="${-L + 43}" rx="6" ry="8.5" fill="#2c3a7a"/></g></g>`;
}
function wedge(i) {
  const pt = (deg, r) => { const a = deg * Math.PI / 180; return `${(PX + Math.sin(a) * r).toFixed(1)} ${(PY - Math.cos(a) * r).toFixed(1)}`; };
  const a0 = ANG[i] - 12.5, a1 = ANG[i] + 12.5, am = ANG[i];
  return `<path data-hit="fe${i}" d="M${pt(a0, 62)}L${pt(a0, 240)}L${pt(am, 246)}L${pt(a1, 240)}L${pt(a1, 62)}L${pt(am, 60)}Z" fill="transparent"/>`;
}
function world(c) {
  const rnd = seeded(5);
  let s = `<rect width="400" height="1000" fill="#efe6ff"/><rect width="400" height="260" fill="#ddd0ff"/>
<path d="M0 470Q60 430 120 455T240 450T400 445V1000H0Z" fill="#8fcf74"/><path d="M0 760Q140 730 260 752T400 748V1000H0Z" fill="#7fc45a"/>`;
  for (let k = 0; k < 9; k++) s += `<ellipse cx="${(k * 50 + 10)}" cy="${470 + (k % 2) * 10}" rx="34" ry="24" fill="${k % 2 ? '#6fb85a' : '#64ad50'}"/>`;
  for (let k = 0; k < 26; k++) {
    const x = rnd() * 400, y = 790 + rnd() * 190, col = ['#ff8cc3', '#ffd93d', '#9b5de5', '#fff', '#ff5a5f'][k % 5];
    s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle r="6" cx="-6" fill="${col}"/><circle r="6" cx="6" fill="${col}"/><circle r="6" cy="-6" fill="${col}"/><circle r="6" cy="6" fill="${col}"/><circle r="4" fill="#ffb703"/></g>`;
  }
  ANG.forEach((_, i) => { s += feather(i); });
  s += c.babyMarkup(124, 588, .95);
  s += `<g id="lvMag"></g>`;
  ANG.forEach((_, i) => { s += wedge(i); });
  return s;
}

export function enter(c) {
  c.opts = { tail: 'none' };
  c.setup({ h: 1000, bg: '#efe6ff', markup: world(c), mag: [86, 300, .58] });
  let i = 0;
  const activate = k => { $(`#fe${k} .glowable`).classList.add('glowing'); c.wait('fe' + k, 'pea_hint'); };
  c.arrive({ focus: 600, band: [240, 770], oh: 'pea_oh', lines: ['pea_tap'], start: () => activate(0) });
  c.tap = id => {
    if (id !== 'fe' + i) return false;
    c.busy();
    const k = i, g = $('#fe' + k), a = ANG[k] * Math.PI / 180;
    g.querySelector('.glowing').classList.remove('glowing');
    const ex = PX + Math.sin(a) * (L - 40), ey = PY - Math.cos(a) * (L - 40);
    c.beamTo(ex, ey);
    later(() => {
      tween(600, p => g.querySelector('.fe-col').setAttribute('opacity', p.toFixed(2)));
      SFX.note(k * 2); c.sparks(ex, ey, 8); c.say(RB_NAMES[k]);
    }, 300);
    later(() => {
      i++;
      if (i < 6) { activate(i); return; }
      document.querySelectorAll('#world [data-hit^="fe"]').forEach(w => w.remove());
      c.opts = { tail: 'color' };
      SFX.sparkle(); SFX.chirp();
      tween(900, p => ANG.forEach((ang, j) => $('#fe' + j).setAttribute('transform', `translate(${PX} ${PY}) rotate(${(ang * (1 + .16 * p)).toFixed(2)}) scale(${(1 + .08 * p).toFixed(3)})`)), () => {
        ANG.forEach(ang => { const b = ang * 1.16 * Math.PI / 180; c.sparks(PX + Math.sin(b) * 170, PY - Math.cos(b) * 170, 6); });
        c.say('pea_done');
        c.onHop = () => ANG.forEach((_, j) => { const f = $('#fe' + j); tween(500, p => f.setAttribute('opacity', (1 - p).toFixed(2))); });
        later(() => c.comfort(), 1800);
      });
    }, 1300);
    return true;
  };
}
