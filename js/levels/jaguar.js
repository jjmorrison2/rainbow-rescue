/* Level 1: baby jaguar, jungle tree. Tap the glowing branch; the horn's beam swings it away. (Cause and effect.) */
import { $, later } from '../core.js';
import { seeded } from '../art/common.js';

const B = [1380, 1110, 840, 570], SIDE = ['L', 'R', 'L', 'R'];
const PRAISE = ['jag_p1', 'jag_p2', 'jag_p3', 'jag_p4'];

function branch(i, y, side) {
  const L = side === 'L', X = x => L ? x : 460 - x;
  const d = `M${X(100)} ${y - 16}C${X(200)} ${y - 24} ${X(300)} ${y - 14} ${X(390)} ${y - 5}L${X(390)} ${y + 4}C${X(300)} ${y + 6} ${X(200)} ${y + 10} ${X(100)} ${y + 16}Z`;
  const lv = [[170, -14], [230, -19], [290, -12], [345, -9], [388, -4], [255, 7], [325, 8]].map(([x, dy], k) => `<ellipse cx="${X(x)}" cy="${y + dy}" rx="${16 + (k % 3) * 4}" ry="${9 + (k % 2) * 3}" transform="rotate(${L ? -20 + k * 12 : 20 - k * 12} ${X(x)} ${y + dy})" fill="${['#43a047', '#66bb6a', '#2e7d32'][k % 3]}"/>`).join('');
  return `<g class="branch ${side}" id="br${i}"><path class="gl" d="${d}"/><path d="${d}" fill="#7b4a22" stroke="#5a3417" stroke-width="2"/>${lv}</g><rect data-hit="br${i}" x="${L ? 100 : 70}" y="${y - 45}" width="290" height="90" fill="transparent"/>`;
}
function world(c) {
  const rnd = seeded(11);
  let s = `<rect width="400" height="1800" fill="url(#gJungle)"/>`;
  for (let k = 0; k < 60; k++) { const x = rnd() * 420 - 10, y = rnd() * 1800, r = 26 + rnd() * 44; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${rnd() < .5 ? '#2a8452' : '#38975d'}" opacity=".5"/>`; }
  for (let k = 0; k < 7; k++) { const x = 130 + k * 34 + rnd() * 14, l = 260 + rnd() * 520, y0 = rnd() * 1100; s += `<path d="M${x.toFixed(0)} ${y0.toFixed(0)}q${(rnd() * 24 - 12).toFixed(0)} ${(l / 2).toFixed(0)} 0 ${l.toFixed(0)}" stroke="#2f7d3c" stroke-width="3" fill="none" opacity=".6"/>`; }
  s += `<rect x="352" y="0" width="70" height="1800" fill="url(#gBark)"/><path d="M18 1800L34 150Q72 128 112 150L120 1800Z" fill="url(#gBark)"/>`;
  for (let y = 200; y < 1700; y += 140) s += `<path d="M52 ${y}q8 30 0 60M88 ${y + 60}q-8 30 0 60M374 ${y + 30}q8 30 0 60" stroke="#5a3417" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += `<path d="M0 1712Q100 1684 200 1708T400 1700V1800H0Z" fill="#3f8f3a"/><path d="M0 1740Q120 1716 240 1738T400 1734V1800H0Z" fill="#4fa548"/>`;
  for (const x of [150, 230, 310]) s += `<path d="M${x} 1748q-14-30-30-36M${x} 1748q0-34 4-46M${x} 1748q14-28 30-34" stroke="#66bb6a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += [[20, 60, 90], [110, 20, 80], [200, 50, 95], [300, 10, 85], [390, 60, 90], [60, 150, 70], [340, 150, 70], [180, 130, 55]].map(([x, y, r], k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${['#2e7d32', '#388e3c', '#43a047'][k % 3]}"/>`).join('');
  s += `<path d="M100 286C180 280 260 287 336 296L336 304C260 307 180 310 100 316Z" fill="#7b4a22" stroke="#5a3417" stroke-width="2"/><ellipse cx="320" cy="290" rx="18" ry="9" fill="#43a047" transform="rotate(-15 320 290)"/><ellipse cx="140" cy="280" rx="16" ry="8" fill="#66bb6a" transform="rotate(-25 140 280)"/>`;
  s += c.babyMarkup(176, 160, .8);
  B.forEach((y, i) => { s += branch(i, y, SIDE[i]); });
  return s;
}

export function enter(c) {
  c.setup({ h: 1800, bg: '#2e8b56', markup: world(c), mag: [250, 1530] });
  let i = 0;
  c.W.setCam(0);
  c.sayq('jag_oh'); later(c.cry, 600);
  later(() => {
    const to = c.W.camFor(1530);
    c.W.panTo(to, 2200, () => { c.sayq(['jag_why', 'jag_tap']); activate(0); });
  }, 3200);
  const activate = k => { $('#br' + k).classList.add('active'); c.wait('br' + k, 'jag_hint'); };
  c.tap = id => {
    if (id !== 'br' + i) return false;
    c.busy();
    const y = B[i], br = $('#br' + i);
    br.classList.remove('active');
    const hit = document.querySelector(`[data-hit="br${i}"]`); if (hit) hit.remove();
    c.beamTo(270, y);
    later(() => { br.classList.add('gone'); c.sparks(270, y, 10); }, 280);
    later(() => c.say(PRAISE[i]), 700);
    later(() => {
      i++;
      const ty = i < 4 ? B[i] + 150 : 420;
      c.mag.flyTo(250, ty, 1300, () => {
        if (i < 4) activate(i);
        else { c.sayq('jag_found'); c.comfort(); }
      }, yy => c.W.setCam(c.W.camFor(yy)));
    }, 1300);
    return true;
  };
}
