/* Level 4: baby giraffe, savanna. Four gray clouds drift slowly; a tapped cloud turns rainbow, glides over
   the dry watering hole and rains, filling the pond in four stages. (Tapping moving targets.) */
import { $, later, loop, tween, SFX } from '../core.js';
import { RB, seeded } from '../art/common.js';

const HOMES = [[110, 195], [295, 210], [150, 320], [290, 335]];
const POND = { x: 200, y: 745, rx: 160, ry: 50 };

function cloud(i) {
  const puffs = (c1, c2) => `<g fill="${c1}"><circle cx="-30" cy="4" r="24"/><circle cx="0" cy="-10" r="32"/><circle cx="32" cy="4" r="22"/><rect x="-52" y="4" width="104" height="26" rx="13"/></g><circle cx="-6" cy="-18" r="14" fill="${c2}"/>`;
  const rainbow = `<g opacity="0" class="rbw">${RB.map((col, k) => `<rect x="-52" y="${-40 + k * 12}" width="104" height="12" fill="${col}"/>`).join('')}</g>`;
  return `<g id="cl${i}"><g class="glowable glowing"><ellipse class="gl" cx="0" cy="0" rx="72" ry="52" fill="url(#gGlowR)"/></g>
<g class="cl-rain"></g>
<g class="cl-gray">${puffs('#9aa3b5', '#b9c0cf')}</g>
<g class="cl-rbw" opacity="0"><clipPath id="clc${i}">${'<circle cx="-30" cy="4" r="24"/><circle cx="0" cy="-10" r="32"/><circle cx="32" cy="4" r="22"/><rect x="-52" y="4" width="104" height="26" rx="13"/>'}</clipPath><g clip-path="url(#clc${i})">${rainbow.replace('opacity="0" ', '')}</g></g>
<g class="cl-face"><circle cx="-12" cy="8" r="3.5" fill="#5a6274"/><circle cx="12" cy="8" r="3.5" fill="#5a6274"/><path d="M-6 17q6-4 12 0" stroke="#5a6274" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
<rect data-hit="cl${i}" x="-70" y="-50" width="140" height="95" fill="transparent"/></g>`;
}
function rain() {
  let s = '';
  for (let k = 0; k < 26; k++) {
    const x = -44 + (k % 9) * 11, y = 30 + Math.floor(k / 9) * 130 + (k % 3) * 40;
    s += `<line x1="${x}" y1="${y}" x2="${x - 3}" y2="${y + 18}" stroke="#7fd0ff" stroke-width="4" stroke-linecap="round" style="animation-delay:-${(k * .07).toFixed(2)}s"/>`;
  }
  return `<g class="rain">${s}</g>`;
}
function world(c) {
  const rnd = seeded(7);
  let s = `<rect width="400" height="1000" fill="#fff1c9"/><rect width="400" height="330" fill="#bfe4ff"/><rect y="330" width="400" height="120" fill="#ffe7b0"/>
<circle cx="340" cy="420" r="60" fill="#ffd27a" opacity=".8"/>
<path d="M0 520Q100 480 200 505T400 500V1000H0Z" fill="#e9c46a"/><path d="M0 600Q150 570 260 595T400 590V1000H0Z" fill="#dcb257"/>`;
  s += `<g><path d="M60 560l4-70M64 500l-20-18M64 494l22-16" stroke="#7b4a22" stroke-width="7" stroke-linecap="round"/><ellipse cx="62" cy="478" rx="60" ry="16" fill="#6aa84f"/><ellipse cx="50" cy="470" rx="36" ry="10" fill="#7fc45a"/></g>`;
  for (let k = 0; k < 16; k++) { const x = rnd() * 400, y = 620 + rnd() * 340; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q2-14 6-20M${(x + 6).toFixed(0)} ${y.toFixed(0)}q0-16 0-24M${(x + 12).toFixed(0)} ${y.toFixed(0)}q-2-14 -6-20" stroke="#b58c2e" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  s += `<ellipse cx="${POND.x}" cy="${POND.y}" rx="${POND.rx + 12}" ry="${POND.ry + 8}" fill="#c99a52"/><ellipse cx="${POND.x}" cy="${POND.y}" rx="${POND.rx}" ry="${POND.ry}" fill="#a87a3e"/>`;
  s += `<g id="cracks" stroke="#7d5526" stroke-width="3" fill="none" stroke-linecap="round"><path d="M80 745l40-10 30 20 40-14 36 16 40-12 40 8M140 715l20 22-10 24M230 710l-6 28 18 22M300 725l-14 20 12 18M110 770l30-6"/></g>`;
  s += `<ellipse id="water" cx="${POND.x}" cy="${POND.y}" rx="${POND.rx}" ry="${POND.ry}" fill="url(#gWater)" transform="translate(${POND.x} ${POND.y}) scale(0) translate(${-POND.x} ${-POND.y})"/>`;
  s += c.babyMarkup(236, 500, .88);
  s += `<g id="lvMag"></g>`;
  HOMES.forEach((_, i) => { s += cloud(i); });
  return s;
}

export function enter(c) {
  c.setup({ h: 1000, bg: '#fff1c9', markup: world(c), mag: [90, 470, .6] });
  const C = HOMES.map(([x, y], i) => ({ i, hx: x, hy: y, x, y, ph: i * 1.7, w: .55 + i * .08, done: false, fly: null }));
  let filled = 0, t = 0;
  const firstLeft = () => C.find(k => !k.done);
  const waitNext = () => { const k = firstLeft(); if (k) c.wait('cl' + k.i, 'gir_hint'); };
  loop(dt => {
    t += dt;
    for (const k of C) {
      if (k.fly) continue;
      if (!k.done) k.x = k.hx + Math.sin(t * k.w + k.ph) * 58;
      k.y = k.hy + Math.sin(t * 1.3 + k.ph) * 6;
      $('#cl' + k.i).setAttribute('transform', `translate(${k.x.toFixed(1)} ${k.y.toFixed(1)})`);
    }
  });
  c.arrive({ focus: 560, band: [150, 805], oh: 'gir_oh', lines: ['gir_tap'], start: waitNext });
  c.tap = id => {
    if (!id || !id.startsWith('cl')) return false;
    const k = C[+id.slice(2)];
    if (k.done) return null;
    c.busy(); k.done = true;
    const g = $('#cl' + k.i);
    g.querySelector('.glowing').classList.remove('glowing');
    g.querySelector('[data-hit]').remove();
    c.beamTo(k.x, k.y);
    later(() => {
      SFX.sparkle();
      tween(500, p => { g.querySelector('.cl-rbw').setAttribute('opacity', p.toFixed(2)); });
      const fx = k.x, fy = k.y, tx = POND.x + (filled - 1.5) * 40, ty = 360;
      k.fly = true;
      tween(900, p => { k.x = fx + (tx - fx) * p; k.y = fy + (ty - fy) * p; g.setAttribute('transform', `translate(${k.x.toFixed(1)} ${k.y.toFixed(1)})`); }, () => {
        g.querySelector('.cl-rain').innerHTML = rain(); SFX.rain(); later(SFX.rain, 600);
        later(() => {
          filled++; SFX.splash();
          const from = (filled - 1) / 4, to = filled / 4, W = $('#water');
          tween(700, p => { const s = from + (to - from) * p; W.setAttribute('transform', `translate(${POND.x} ${POND.y}) scale(${s.toFixed(3)}) translate(${-POND.x} ${-POND.y})`); });
          $('#cracks').setAttribute('opacity', (1 - filled / 4).toFixed(2));
          c.say(filled < 4 ? (filled === 1 ? 'gir_splash' : filled === 2 ? 'gir_more' : 'gir_splash') : 'gir_full');
        }, 700);
        later(() => {
          g.querySelector('.cl-rain').innerHTML = '';
          g.querySelector('.cl-gray').setAttribute('fill-opacity', '0');
          k.hx = k.x; k.hy = 150 + k.i * 10; k.fly = null;
          if (filled < 4) waitNext();
          else {
            const b = $('#bBodyWrap'); b.classList.add('dip'); later(SFX.splash, 600); later(SFX.splash, 2000);
            later(() => { b.classList.remove('dip'); c.comfort(); }, 3000);
          }
        }, 1900);
      });
    }, 300);
    return true;
  };
}
