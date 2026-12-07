/* Level 7: baby tiger, misty forest. A trail of 7 paw prints scrolls sideways; only the next one glows.
   Butterflies are harmless distractors (no miss). At the end the tall grass parts. (Sequence, left to right.) */
import { $, later, loop, tween, SFX, say, talking, restartClass } from '../core.js';
import { seeded } from '../art/common.js';

const PR = [[70, 700], [165, 650], [260, 712], [355, 655], [450, 715], [545, 660], [640, 705]];
const GRASS_X = 760, VIEW_X = 250;
const STEPS = ['tig_step_1', 'tig_step_2', 'tig_step_3', 'tig_step_1', 'tig_step_4', 'tig_step_2'];

const pawPrint = (fill) => `<ellipse cx="0" cy="8" rx="15" ry="12" fill="${fill}"/><ellipse cx="-15" cy="-10" rx="6" ry="8" fill="${fill}"/><ellipse cx="-5" cy="-17" rx="6" ry="8" fill="${fill}"/><ellipse cx="6" cy="-17" rx="6" ry="8" fill="${fill}"/><ellipse cx="16" cy="-10" rx="6" ry="8" fill="${fill}"/>`;
function print(i, [x, y]) {
  const r = (i % 2 ? 14 : -10);
  return `<g id="pp${i}" transform="translate(${x} ${y}) rotate(${r + 90})"><g class="glowable"><circle class="gl" r="40" fill="url(#gGlowR)"/></g><g class="pp-dark">${pawPrint('#6d6152')}</g><g class="pp-lit" opacity="0">${pawPrint('#ffb703')}</g></g><rect data-hit="pp${i}" x="${x - 46}" y="${y - 46}" width="92" height="92" fill="transparent"/>`;
}
function grassBlades(x0, w, y, n, seed, cls) {
  const rnd = seeded(seed);
  let s = '';
  for (let k = 0; k < n; k++) { const x = x0 + rnd() * w, h = 130 + rnd() * 90, lean = rnd() * 30 - 15; s += `<path d="M${x.toFixed(0)} ${y}q${(lean * .4).toFixed(0)} ${(-h * .55).toFixed(0)} ${lean.toFixed(0)} ${(-h).toFixed(0)}" stroke="${['#4f8f5a', '#5ea068', '#3f7f4c'][k % 3]}" stroke-width="10" stroke-linecap="round" fill="none"/>`; }
  return `<g class="${cls || ''}">${s}</g>`;
}
const butterfly = (i, c1, c2) => `<g id="bf${i}"><g class="flutter"><path d="M0-4C-12-28-36-22-26-4C-34 6-20 18 0 2Z" fill="${c1}"/><path d="M0-4C12-28 36-22 26-4C34 6 20 18 0 2Z" fill="${c2}"/></g><rect x="-2.5" y="-14" width="5" height="20" rx="2.5" fill="#3b2a4a"/><rect data-hit="bf${i}" x="-40" y="-36" width="80" height="64" fill="transparent"/></g>`;

function world(c) {
  const rnd = seeded(17);
  let s = `<rect width="400" height="1000" fill="#d4ebe8"/><rect width="400" height="320" fill="#c2e0dc"/>`;
  for (let k = 0; k < 9; k++) { const x = rnd() * 420 - 10, w = 26 + rnd() * 24; s += `<rect x="${x.toFixed(0)}" y="100" width="${w.toFixed(0)}" height="520" fill="${k % 2 ? '#8fb8b0' : '#a3c7c0'}"/><circle cx="${(x + w / 2).toFixed(0)}" cy="110" r="${(60 + rnd() * 30).toFixed(0)}" fill="${k % 2 ? '#7fae9f' : '#93bdb1'}"/>`; }
  s += `<rect y="560" width="400" height="440" fill="#9bc79a"/><path d="M0 580Q200 560 400 585V600H0Z" fill="#8ab98a"/>`;
  s += `<g id="trail"><path d="M20 690C120 640 160 730 260 700S420 640 520 690S700 700 ${GRASS_X + 80} 690" stroke="#c4b48f" stroke-width="64" stroke-linecap="round" fill="none" opacity=".55"/>`;
  PR.forEach((p, i) => { s += print(i, p); });
  s += `<g id="tgrass">${`<g class="part-l">${grassBlades(GRASS_X - 70, 70, 790, 16, 3)}</g><g class="part-r">${grassBlades(GRASS_X, 80, 790, 16, 4)}</g>`}</g></g>`;
  s += `<g id="bHide" style="display:none">${c.babyMarkup(0, 0, .78)}</g>`;
  s += grassBlades(-20, 440, 1000, 40, 21, 'sway');
  s += `<ellipse cx="120" cy="420" rx="260" ry="40" fill="#fff" opacity=".34"/><ellipse cx="330" cy="560" rx="240" ry="36" fill="#fff" opacity=".28"/><ellipse cx="200" cy="800" rx="300" ry="40" fill="#fff" opacity=".2"/>`;
  s += `<g id="lvMag"></g>` + butterfly(0, '#ff8cc3', '#ffd93d') + butterfly(1, '#4d96ff', '#c77dff');
  return s;
}

export function enter(c) {
  c.setup({ h: 1000, bg: '#d4ebe8', markup: world(c), mag: [90, 330, .6] });
  let i = 0, shift = 0, t = 0, chat = 0;
  const bf = [{ x: 80, y: 520, f: .5, p: 0, boost: 0 }, { x: 300, y: 460, f: .65, p: 2, boost: 0 }];
  loop(dt => {
    t += dt;
    bf.forEach((b, k) => {
      b.boost = Math.max(0, b.boost - dt);
      const sp = 1 + b.boost * 3, x = b.x + Math.sin(t * b.f * sp + b.p) * 70, y = b.y + Math.sin(t * b.f * 1.7 * sp + b.p) * 40;
      $('#bf' + k).setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    });
  });
  const setShift = (to, done) => { const from = shift; tween(800, p => { shift = from + (to - from) * p; $('#trail').setAttribute('transform', `translate(${(-shift).toFixed(1)} 0)`); }, done); };
  const activate = k => { $(`#pp${k} .glowable`).classList.add('glowing'); c.wait('pp' + k, 'tig_hint'); };
  c.arrive({ focus: 600, band: [270, 800], oh: null, lines: ['tig_oh', 'tig_why'], start: () => activate(0), hold: 1800 });
  c.tap = id => {
    if (id && id.startsWith('bf')) {                    // butterflies are friends, never a miss
      const b = bf[+id.slice(2)]; b.boost = 1.5; restartClass($(`#${id} .flutter`), 'fast'); SFX.flutter();
      if (!talking() && chat++ % 3 === 0) say('tig_bfly');
      return null;
    }
    if (id !== 'pp' + i) return false;
    c.busy();
    const k = i, g = $('#pp' + k), [px, py] = PR[k];
    g.querySelector('.glowing').classList.remove('glowing');
    document.querySelector(`[data-hit="pp${k}"]`).remove();
    tween(400, p => g.querySelector('.pp-lit').setAttribute('opacity', p.toFixed(2)));
    SFX.note(k); c.sparks(px - shift, py, 6);
    i++;
    if (i < PR.length) {
      if (k % 2 === 1) c.say(STEPS[(k - 1) / 2 % STEPS.length]);
      const want = Math.max(0, PR[i][0] - VIEW_X);
      if (want > shift + 1) setShift(want, () => activate(i)); else later(() => activate(i), 350);
    } else {
      const want = GRASS_X - 270;
      setShift(want, () => {
        const k2 = .78, bx = GRASS_X - want - 80 * k2, by = 790 - 150 * k2;
        c.moveBaby(bx, by, k2); $('#bHide').style.display = '';
        $('#tgrass').classList.add('parted'); SFX.rustle(); later(SFX.roar, 500);
        later(() => { c.sayq('tig_found', c.V()); c.sparks(GRASS_X - want, 700, 10); }, 700);
        later(() => c.comfort(), 2400);
      });
    }
    return true;
  };
}
