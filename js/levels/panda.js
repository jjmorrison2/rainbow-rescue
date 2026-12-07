/* Level 3: baby panda, bamboo forest. Tap the glowing sprout: the horn's beam makes it grow tall,
   and the game counts aloud with a big numeral, 1 to 5. (Counting, numerals.) */
import { $, later, tween, SFX, linear } from '../core.js';
import { seeded } from '../art/common.js';

const XS = [52, 126, 200, 274, 348], GROUND = 850, TALL = 250;

function stalk(i, x) {
  let s = `<rect x="${x - 9}" y="${GROUND - TALL}" width="18" height="${TALL}" rx="8" fill="#6cc04a"/><rect x="${x - 9}" y="${GROUND - TALL}" width="6" height="${TALL}" rx="3" fill="#8fdc6a" opacity=".7"/>`;
  for (let k = 1; k < 5; k++) s += `<rect x="${x - 11}" y="${GROUND - TALL * k / 5}" width="22" height="5" rx="2.5" fill="#4a9a33"/>`;
  s += `<path d="M${x} ${GROUND - TALL * .62}q26-18 44-10q-24 16-44 10zM${x} ${GROUND - TALL * .82}q-26-18 -44-10q24 16 44 10zM${x} ${GROUND - TALL + 4}q20-24 40-20q-18 20-40 20z" fill="#7fd06a"/>`;
  return `<g id="st${i}" transform="translate(0 ${GROUND}) scale(1 .001) translate(0 ${-GROUND})" style="display:none">${s}</g>`;
}
function sprout(i, x) {
  return `<g id="sp${i}" class="glowable"><circle class="gl" cx="${x}" cy="${GROUND - 18}" r="34" fill="url(#gGlowR)"/>
<path d="M${x} ${GROUND}v-26" stroke="#4a9a33" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${GROUND - 20}q-16-12-24-4q10 10 24 4zM${x} ${GROUND - 24}q14-16 24-8q-10 12-24 8z" fill="#7fd06a"/>
<ellipse cx="${x}" cy="${GROUND + 2}" rx="18" ry="5" fill="#6b4a2a" opacity=".5"/></g>`;
}
function world(c) {
  const rnd = seeded(31);
  let s = `<rect width="400" height="1000" fill="#dff7e8"/><rect width="400" height="300" fill="#c8f0d6"/>`;
  for (let k = 0; k < 14; k++) { const x = rnd() * 400, h = 120 + rnd() * 200; s += `<rect x="${x.toFixed(0)}" y="${(620 - h).toFixed(0)}" width="12" height="${h.toFixed(0)}" rx="5" fill="#b6e3c0"/><rect x="${(x - 2).toFixed(0)}" y="${(620 - h).toFixed(0)}" width="16" height="5" rx="2" fill="#a2d6ae"/>`; }
  s += `<path d="M0 600Q100 560 200 590T400 585V1000H0Z" fill="#9ad46f"/><path d="M0 680Q120 650 240 675T400 670V1000H0Z" fill="#7fc45a"/>`;
  for (let k = 0; k < 7; k++) { const x = 20 + k * 60 + rnd() * 20; s += `<g transform="translate(${x.toFixed(0)} ${(700 + rnd() * 40).toFixed(0)})"><rect x="-8" y="-16" width="16" height="16" rx="3" fill="#c9a26b"/><ellipse cx="0" cy="-16" rx="8" ry="3" fill="#e3c592"/></g>`; }
  s += `<ellipse cx="225" cy="540" rx="80" ry="22" fill="#8a9a8a"/><path d="M150 540q10-34 75-36q65 2 75 36z" fill="#a9b8a9"/>`;
  s += c.babyMarkup(168, 420, .72);
  s += `<g id="lvMag"></g>`;
  XS.forEach((x, i) => { s += stalk(i, x); });
  XS.forEach((x, i) => { s += sprout(i, x) + `<rect data-hit="sp${i}" x="${x - 36}" y="${GROUND - 110}" width="72" height="130" fill="transparent"/>`; });
  return s;
}

export function enter(c) {
  c.setup({ h: 1000, bg: '#dff7e8', markup: world(c), mag: [92, 330, .6] });
  let i = 0;
  const activate = k => { $('#sp' + k).classList.add('glowing'); c.wait('sp' + k, 'pan_hint'); };
  c.arrive({ focus: 480, band: [270, 870], oh: 'pan_oh', lines: ['pan_tap'], start: () => activate(0) });
  c.tap = id => {
    if (id !== 'sp' + i) return false;
    c.busy();
    const k = i, x = XS[k], sp = $('#sp' + k), st = $('#st' + k);
    sp.classList.remove('glowing');
    document.querySelector(`[data-hit="sp${k}"]`).remove();
    c.beamTo(x, GROUND - 30);
    later(() => {
      sp.style.display = 'none'; st.style.display = ''; SFX.grow();
      tween(650, p => st.setAttribute('transform', `translate(0 ${GROUND}) scale(1 ${Math.max(.001, p).toFixed(3)}) translate(0 ${-GROUND})`), () => c.sparks(x, GROUND - TALL, 8), linear);
      c.bignum(k + 1);
      c.say(k < 4 ? 'n' + (k + 1) : 'pan_five');
    }, 300);
    later(() => {
      i++;
      if (i < 5) activate(i);
      else {
        const b = $('#bBodyWrap'); b.classList.add('munch'); [0, 350, 700, 1050].forEach(t => later(SFX.chomp, t));
        later(() => c.sayq('pan_munch'), 1400);
        later(() => { b.classList.remove('munch'); c.comfort(); }, 2600);
      }
    }, 1400);
    return true;
  };
}
