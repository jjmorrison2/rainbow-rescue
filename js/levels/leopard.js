/* Level 9: baby leopard, rocky mountain at sunset. Six coloured stones in a shuffled order; the game asks for
   each colour in rainbow order and each right stone adds that stripe to a rainbow bridge. A wrong stone
   wiggles: "That's blue! Find red." (Colours and rainbow order, choosing among options.) */
import { $, later, tween, shuffle, SFX, restartClass } from '../core.js';
import { RB, RB_NAMES } from '../art/common.js';

const SPOTS = [[75, 688], [200, 694], [325, 688], [75, 780], [200, 786], [325, 780]];
const A = { x: 150, y: 516 }, Bp = { x: 270, y: 438 }, CTRL = { x: 212, y: 404 };
const K = .66;
const bez = (p, a, b, c) => (1 - p) * (1 - p) * a + 2 * (1 - p) * p * b + p * p * c;

function stone(col, i, [x, y]) {
  return `<g transform="translate(${x} ${y})"><g id="st${i}"><ellipse cx="0" cy="26" rx="42" ry="9" fill="#5a3d2e" opacity=".35"/>
<ellipse cx="0" cy="0" rx="44" ry="32" fill="${RB[i]}"/><ellipse cx="0" cy="10" rx="40" ry="20" fill="#000" opacity=".12"/><ellipse cx="-14" cy="-12" rx="14" ry="7" fill="#fff" opacity=".45"/></g>
<rect data-hit="st-${col}" x="-56" y="-44" width="112" height="86" fill="transparent"/></g>`;
}
function world(c) {
  let s = `<rect width="400" height="1000" fill="url(#gSunset)"/><circle cx="300" cy="250" r="56" fill="#fff0a8" opacity=".85"/>
<path d="M0 420L70 300L130 380L210 260L290 370L350 300L400 360V1000H0Z" fill="#9a6f8f" opacity=".6"/>
<path d="M0 470L90 380L160 450L250 350L330 430L400 390V1000H0Z" fill="#7d5a78" opacity=".7"/>`;
  s += `<rect x="150" y="440" width="125" height="560" fill="#3d2a3d"/>`;
  s += `<path d="M0 520L150 510L166 560L152 640L0 640Z" fill="#b98c6e"/><path d="M0 520L150 510L156 528L0 536Z" fill="#d1a684"/>`;
  s += `<path d="M262 444L400 432V640H272L258 520Z" fill="#a87d60"/><path d="M262 444L400 432V448L264 458Z" fill="#c99d7c"/>`;
  s += `<g id="bridge">${RB.map((col, k) => `<path id="br${k}" d="M${A.x} ${A.y - 34 + k * 6}Q${CTRL.x} ${CTRL.y - 34 + k * 6} ${Bp.x} ${Bp.y - 34 + k * 6}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>`).join('')}</g>`;
  s += `<path d="M0 640Q100 620 200 636T400 630V1000H0Z" fill="#93694f"/><path d="M0 660Q120 646 240 660T400 656V1000H0Z" fill="#a87d60"/>`;
  s += c.babyMarkup(Bp.x + 8, Bp.y - 152 * K, K);
  s += `<g id="lvMag"></g>`;
  const order = shuffle(SPOTS);
  RB_NAMES.forEach((col, i) => { s += stone(col, i, order[i]); });
  return s;
}

export function enter(c) {
  c.setup({ h: 1000, bg: '#ffb870', markup: world(c), mag: [88, 392, .56] });
  let k = 0;
  const ask = () => { const color = RB_NAMES[k]; c.sayq('leo_ask', { color }); c.wait('st-' + color, 'leo_hint', { color }); };
  c.arrive({ focus: 400, band: [330, 826], oh: 'leo_oh', lines: ['leo_why'], start: ask });
  c.tap = id => {
    if (!id || !id.startsWith('st-')) return false;
    const col = id.slice(3), want = RB_NAMES[k], i = RB_NAMES.indexOf(col);
    if (col !== want) {                                   // a gentle correction, never a miss
      restartClass($('#st' + i), 'wiggle'); SFX.wiggle();
      c.say('leo_wrong', { wrong: col, color: want });
      return true;
    }
    c.busy();
    const st = $('#st' + i), hit = document.querySelector(`[data-hit="st-${col}"]`);
    hit.remove();
    const mid = { x: bez(.5, A.x, CTRL.x, Bp.x), y: bez(.5, A.y, CTRL.y, Bp.y) - 34 + k * 6 };
    c.beamTo(mid.x, mid.y); SFX.note(k * 2);
    tween(500, p => st.setAttribute('opacity', (1 - p).toFixed(2)));
    const br = $('#br' + k), len = br.getTotalLength();
    br.setAttribute('stroke-dasharray', `${len} ${len}`); br.setAttribute('stroke-dashoffset', len); br.setAttribute('opacity', 1);
    later(() => tween(600, p => br.setAttribute('stroke-dashoffset', (len * (1 - p)).toFixed(1)), () => c.sparks(mid.x, mid.y, 6)), 250);
    k++;
    if (k < 6) later(ask, 1300);
    else later(cross, 1300);
    return true;
  };
  function cross() {
    c.say('leo_done'); SFX.sparkle();
    const sx = c.baby.x, sy = c.baby.y;
    later(() => {
      SFX.mew();
      tween(2200, (p, raw) => {
        const q = 1 - p, fx = bez(q, A.x - 20, CTRL.x, Bp.x + 8 + 80 * K) - 80 * K, fy = bez(q, A.y, CTRL.y - 40, Bp.y) - 152 * K - Math.abs(Math.sin(raw * Math.PI * 4)) * 10;
        c.moveBaby(p < .02 ? sx : fx, p < .02 ? sy : fy);
      }, () => { SFX.mew(); later(() => c.comfort(), 500); });
    }, 1400);
  }
}
