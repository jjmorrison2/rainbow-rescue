/* Level 10: baby wolf, snowy forest at night. Five numbered stars drift slowly; find them 1 to 5 and each one
   lights a beam to the next. A wrong star twinkles: "That's 3. Find 2!" Then the path shines down to the pup. */
import { $, later, loop, tween, shuffle, SFX, restartClass } from '../core.js';
import { starPath, seeded } from '../art/common.js';

/* Star homes are spaced so their tap boxes never overlap while they drift; the scene fits a small phone. */
const HOMES = [[215, 240], [335, 330], [200, 370], [70, 470], [315, 480]];
const PUP = { x: 150, y: 690, k: .72 };

const star = (n) => `<g id="ws${n}"><g class="glowable"><circle class="gl" r="56" fill="url(#gGlowR)"/></g><g class="ws-in">
<path class="ws-body" d="${starPath(0, 0, 44, .5)}" fill="#c9d3f0" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
<text x="0" y="13" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="36" fill="#3b2a4a">${n}</text></g>
<rect data-hit="ws${n}" x="-48" y="-48" width="96" height="96" fill="transparent"/></g>`;

function world(c) {
  const rnd = seeded(23);
  let s = `<rect width="400" height="1000" fill="url(#gNight)"/>`;
  for (let k = 0; k < 40; k++) s += `<circle cx="${(rnd() * 400).toFixed(0)}" cy="${(rnd() * 620).toFixed(0)}" r="${(1 + rnd() * 1.6).toFixed(1)}" fill="#fff" opacity="${(.4 + rnd() * .5).toFixed(2)}"/>`;
  s += `<circle cx="110" cy="150" r="60" fill="url(#gMoonGlow)"/><path d="M122 120a30 30 0 1 0 18 42A25 25 0 0 1 122 120z" fill="#fff3b0"/>`;
  const pine = (x, y, k, col) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-5" y="-14" width="10" height="16" fill="#3a2a2a"/><path d="M0-120L40-60H22L48-20H-48L-22-60H-40Z" fill="${col}"/><path d="M0-120L18-92L8-88L0-96L-10-86L-18-92Z" fill="#fff"/><path d="M-30-60h60l-8 6-8-4-8 5-8-5-8 5-8-4z" fill="#fff"/></g>`;
  [[30, 620, 1.1], [120, 610, .8], [280, 620, 1], [370, 610, 1.2], [205, 600, .7]].forEach(([x, y, k], i) => { s += pine(x, y, k, i % 2 ? '#1a4a44' : '#21564d'); });
  s += `<path d="M0 610Q100 580 200 604T400 596V1000H0Z" fill="#e8f1ff"/><path d="M0 672Q140 650 260 668T400 662V1000H0Z" fill="#d6e4fa"/>`;
  s += c.babyMarkup(PUP.x, PUP.y - 152 * PUP.k, PUP.k);
  s += `<rect id="dark" width="400" height="1000" fill="#0a0f2e" opacity=".42" pointer-events="none"/>`;
  s += `<g id="links"></g><line id="downbeam" x1="0" y1="0" x2="0" y2="0" stroke="#fff59d" stroke-width="10" stroke-linecap="round" opacity="0"/>`;
  s += `<g id="lvMag"></g>`;
  for (let n = 1; n <= 5; n++) s += star(n);
  s += `<g id="snowfx">`;
  for (let k = 0; k < 30; k++) s += `<circle class="wflake" cx="${(rnd() * 420).toFixed(0)}" cy="${(rnd() * -60).toFixed(0)}" r="${(2 + rnd() * 3).toFixed(1)}" fill="#fff" opacity=".85" style="animation-duration:${(6 + rnd() * 6).toFixed(1)}s;animation-delay:-${(rnd() * 12).toFixed(1)}s"/>`;
  return s + '</g>';
}

export function enter(c) {
  c.setup({ h: 1000, bg: '#1f2d66', markup: world(c), mag: [80, 250, .56] });
  const homes = shuffle(HOMES), S = {};
  for (let n = 1; n <= 5; n++) S[n] = { n, hx: homes[n - 1][0], hy: homes[n - 1][1], x: 0, y: 0, ph: n * 1.9, lit: false };
  let want = 1, t = 0;
  loop(dt => {
    t += dt;
    for (let n = 1; n <= 5; n++) {
      const s = S[n];
      s.x = s.hx + Math.sin(t * .45 + s.ph) * 12; s.y = s.hy + Math.sin(t * .6 + s.ph * 1.3) * 8;
      $('#ws' + n).setAttribute('transform', `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`);
    }
    let l = '';
    for (let n = 1; n < want - 1; n++) l += `<line x1="${S[n].x.toFixed(1)}" y1="${S[n].y.toFixed(1)}" x2="${S[n + 1].x.toFixed(1)}" y2="${S[n + 1].y.toFixed(1)}" stroke="#fff59d" stroke-width="8" stroke-linecap="round" opacity=".85"/>`;
    $('#links').innerHTML = l;
    if (want > 5) { const d = $('#downbeam'); d.setAttribute('x1', S[5].x.toFixed(1)); d.setAttribute('y1', S[5].y.toFixed(1)); }
  });
  const ask = () => c.wait('ws' + want, 'wolf_find', { num: want });
  c.arrive({ focus: 620, band: [200, 720], oh: 'wolf_oh', lines: ['wolf_why', ['wolf_find', { ...c.V(), num: 1 }]], start: ask });
  c.tap = id => {
    if (!id || !id.startsWith('ws')) return false;
    const n = +id.slice(2), g = $('#ws' + n);
    if (S[n].lit) return null;
    if (n !== want) {                                     // a gentle correction, never a miss
      restartClass(g.querySelector('.ws-in'), 'twinkle'); SFX.twinkle();
      c.say('wolf_wrong', { wrong: n, num: want });
      return true;
    }
    c.busy();
    S[n].lit = true; g.querySelector('[data-hit]').remove();
    g.querySelector('.ws-body').setAttribute('fill', '#ffd93d');
    restartClass(g.querySelector('.ws-in'), 'twinkle'); SFX.note(n * 2 - 2); c.sparks(S[n].x, S[n].y, 8);
    if (n === 1) c.beamTo(S[n].x, S[n].y);
    want++;
    if (want <= 5) { c.say('n' + n); later(() => { c.sayq('wolf_find', { num: want }); ask(); }, 1100); }
    else later(finish, 900);
    return true;
  };
  function finish() {
    const d = $('#downbeam'), b = c.babyPos();
    d.setAttribute('x2', b.cx.toFixed(1)); d.setAttribute('y2', (b.top + 10).toFixed(1));
    SFX.sparkle(); c.say('wolf_done');
    tween(1200, p => { d.setAttribute('opacity', (p * .9).toFixed(2)); $('#dark').setAttribute('opacity', (.42 * (1 - p)).toFixed(3)); }, () => {
      later(() => { c.cry(); SFX.howl(); c.sayq('wolf_howl', c.V()); }, 400);
      later(() => { d.setAttribute('opacity', 0); c.comfort(); }, 2800);
    });
  }
}
