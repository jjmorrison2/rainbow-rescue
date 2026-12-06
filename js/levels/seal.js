/* Level 8: baby Arctic seal, icy ocean. Five ice blocks bob and drift; tap the glowing one and it slides into
   the next gap of a path from the seal's floe to the shore. Then the seal scoots home. (Sequence + moving targets.) */
import { $, later, loop, tween, SFX } from '../core.js';
import { seeded } from '../art/common.js';

const SLOTS = [375, 450, 525, 600, 675].map((y, k) => [k % 2 ? 225 : 175, y]);
const HOMES = [[62, 400], [335, 385], [62, 530], [335, 515], [62, 655]];
const K = .5;

const block = (i) => `<g id="ib${i}"><g class="glowable"><rect class="gl" x="-56" y="-34" width="112" height="68" rx="20" fill="url(#gGlowR)"/></g>
<ellipse cx="0" cy="18" rx="44" ry="8" fill="#2f78b0" opacity=".35"/><rect x="-40" y="-20" width="80" height="40" rx="9" fill="#fff" stroke="#9fd0f0" stroke-width="3"/><rect x="-40" y="-20" width="80" height="14" rx="7" fill="#eaf7ff"/><path d="M-28-10h26M8 6h18" stroke="#cfeaff" stroke-width="4" stroke-linecap="round"/>
<rect data-hit="ib${i}" x="-54" y="-42" width="108" height="84" fill="transparent"/></g>`;

function world(c) {
  const rnd = seeded(13);
  let s = `<rect width="400" height="1000" fill="#dff1ff"/><rect y="250" width="400" height="750" fill="url(#gIceSea)"/>
<path d="M0 252Q60 230 120 250T260 245T400 250" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>
<path d="M300 250l30-60 25 30 20-20 25 50z" fill="#fff" stroke="#cfe8f8" stroke-width="3"/>`;
  for (let k = 0; k < 14; k++) s += `<path d="M${(rnd() * 380).toFixed(0)} ${(290 + rnd() * 420).toFixed(0)}q10-6 20 0t20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += SLOTS.map(([x, y]) => `<rect x="${x - 40}" y="${y - 20}" width="80" height="40" rx="9" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" opacity=".7"/>`).join('');
  s += `<path d="M0 720Q120 700 220 718T400 712V1000H0Z" fill="#fff"/><path d="M0 740Q140 724 260 740T400 736V1000H0Z" fill="#eef7ff"/>`;
  s += `<ellipse cx="200" cy="296" rx="62" ry="16" fill="#fff" stroke="#9fd0f0" stroke-width="3"/>`;
  s += c.babyMarkup(160, 286 - 156 * K, K);
  s += `<g id="lvMag"></g>`;
  HOMES.forEach((_, i) => { s += block(i); });
  return s;
}

export function enter(c) {
  c.setup({ h: 1000, bg: '#dff1ff', markup: world(c), mag: [318, 680, .58] });
  const B = HOMES.map(([x, y], i) => ({ i, x, y, hx: x, hy: y, ph: i * 1.3, placed: false, moving: false }));
  let next = 0, t = 0;
  loop(dt => {
    t += dt;
    for (const b of B) {
      if (b.moving) continue;
      const bob = Math.sin(t * 2 + b.ph) * (b.placed ? 2 : 8);
      const x = b.placed ? b.x : b.hx + Math.sin(t * .6 + b.ph) * 14;
      b.x = x;
      $('#ib' + b.i).setAttribute('transform', `translate(${x.toFixed(1)} ${(b.y + bob).toFixed(1)})`);
    }
  });
  const activate = k => { $(`#ib${k} .glowable`).classList.add('glowing'); c.wait('ib' + k, 'seal_hint'); };
  c.arrive({ focus: 330, band: [196, 728], oh: 'seal_oh', lines: ['seal_why', 'seal_tap'], start: () => activate(0) });
  c.tap = id => {
    if (id !== 'ib' + next) return false;
    c.busy();
    const b = B[next], g = $('#ib' + next), [sx, sy] = SLOTS[next];
    g.querySelector('.glowing').classList.remove('glowing');
    g.querySelector('[data-hit]').remove();
    c.beamTo(b.x, b.y);
    b.moving = true;
    const fx = b.x, fy = b.y;
    later(() => {
      SFX.slide();
      tween(750, p => { b.x = fx + (sx - fx) * p; b.y = fy + (sy - fy) * p; g.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`); }, () => {
        b.moving = false; b.placed = true; SFX.pop(); c.sparks(sx, sy, 6);
        next++;
        if (next < 5) { if (next === 2) c.say(c.praise()); activate(next); }
        else scoot();
      });
    }, 250);
    return true;
  };
  function scoot() {
    c.say('seal_scoot');
    const hops = SLOTS.map(([x, y]) => [x - 80 * K, y - 20 - 152 * K]).concat([[150, 748 - 152 * K]]);
    let h = 0;
    const hop = () => {
      const [tx, ty] = hops[h], fx = c.baby.x, fy = c.baby.y;
      SFX.scoot();
      tween(430, (p, raw) => c.moveBaby(fx + (tx - fx) * p, fy + (ty - fy) * p - 34 * Math.sin(Math.PI * raw)), () => {
        h++;
        if (h < hops.length) later(hop, 120);
        else { SFX.arf(); c.say('seal_home', c.V()); later(() => c.comfort(), 1600); }
      });
    };
    later(hop, 900);
  }
}
