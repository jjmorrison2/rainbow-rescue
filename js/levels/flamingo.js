/* Level 2: baby flamingo, pink lagoon. Five reed clumps; the baby is always in the 3rd clump she taps,
   the first two hide a friend. (Looking carefully, persistence.) */
import { $, later, shuffle, SFX, restartClass } from '../core.js';
import { seeded } from '../art/common.js';

const CLUMPS = [[80, 640], [200, 615], [320, 640], [135, 815], [270, 815]];
const FRIENDS = {
  frog: { line: 'fla_frog', sound: 'ribbit', art: `<ellipse cx="0" cy="-14" rx="24" ry="17" fill="#6bcb77"/><ellipse cx="0" cy="-10" rx="15" ry="10" fill="#c9f2b8"/><circle cx="-11" cy="-31" r="9" fill="#6bcb77"/><circle cx="11" cy="-31" r="9" fill="#6bcb77"/><circle cx="-11" cy="-32" r="5" fill="#fff"/><circle cx="11" cy="-32" r="5" fill="#fff"/><circle cx="-10" cy="-31" r="2.8" fill="#2c3a2a"/><circle cx="12" cy="-31" r="2.8" fill="#2c3a2a"/><path d="M-9-19q9 7 18 0" stroke="#2f7d3c" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="-20" cy="2" rx="9" ry="4" fill="#4fae5f"/><ellipse cx="20" cy="2" rx="9" ry="4" fill="#4fae5f"/>` },
  butterfly: { line: 'fla_butterfly', sound: 'flutter', art: `<g class="flutter"><path d="M0-20C-14-46-40-38-30-18C-40-8-24 6 0-12Z" fill="#c77dff"/><path d="M0-20C14-46 40-38 30-18C40-8 24 6 0-12Z" fill="#ff8cc3"/><circle cx="-18" cy="-28" r="5" fill="#fff" opacity=".7"/><circle cx="18" cy="-28" r="5" fill="#fff" opacity=".7"/></g><rect x="-3" y="-30" width="6" height="24" rx="3" fill="#3b2a4a"/><path d="M-2-30q-6-10-10-12M2-30q6-10 10-12" stroke="#3b2a4a" stroke-width="1.6" fill="none"/>` },
  duck: { line: 'fla_duck', sound: 'peep', art: `<ellipse cx="0" cy="-12" rx="22" ry="15" fill="#ffd93d"/><circle cx="8" cy="-34" r="13" fill="#ffd93d"/><path d="M19-35l11 3-11 4z" fill="#ff9f43"/><circle cx="12" cy="-37" r="2.8" fill="#3b2a4a"/><path d="M-20-14q-6-8 2-10" stroke="#f5c400" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-4" cy="-12" rx="10" ry="6" fill="#f5c400"/>` },
  turtle: { line: 'fla_turtle', sound: 'blub', art: `<ellipse cx="-26" cy="-8" rx="9" ry="7" fill="#9ad46f"/><circle cx="-30" cy="-10" r="1.8" fill="#2c3a2a"/><ellipse cx="0" cy="-12" rx="24" ry="15" fill="#4f9a4a"/><path d="M-12-22l12-4 12 4-4 12h-16z" fill="#6bcb77"/><ellipse cx="-14" cy="2" rx="6" ry="4" fill="#9ad46f"/><ellipse cx="14" cy="2" rx="6" ry="4" fill="#9ad46f"/>` },
};

function blades(cx, by, side) {
  const rnd = seeded(Math.round(cx * 7 + by) + (side === 'l' ? 1 : 99));
  let s = '';
  for (let k = 0; k < 6; k++) {
    const x = cx + (side === 'l' ? -1 : 1) * (3 + k * 7), h = 110 + rnd() * 45, lean = (side === 'l' ? -1 : 1) * (3 + k * 2.5 + rnd() * 6);
    const c = ['#4f9a4a', '#5fb052', '#3f8a3e'][k % 3];
    s += `<path d="M${x.toFixed(0)} ${by}q${(lean * .3).toFixed(0)} ${(-h * .5).toFixed(0)} ${lean.toFixed(0)} ${(-h).toFixed(0)}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (k % 2 === 0) s += `<ellipse cx="${(x + lean).toFixed(0)}" cy="${(by - h - 6).toFixed(0)}" rx="5" ry="12" fill="#8a5a2b" transform="rotate(${(lean * .6).toFixed(0)} ${(x + lean).toFixed(0)} ${(by - h - 6).toFixed(0)})"/>`;
  }
  return s;
}
function clump(i, [cx, by]) {
  return `<g id="rc${i}" class="glowable glowing">
<ellipse class="gl" cx="${cx}" cy="${by - 70}" rx="68" ry="98" fill="none" stroke="#fff59d" stroke-width="10"/>
<g class="peek" id="pk${i}" transform="translate(${cx} ${by - 4})" style="display:none"></g>
<g class="sway"><g class="part-l">${blades(cx - 2, by, 'l')}</g><g class="part-r">${blades(cx + 2, by, 'r')}</g></g>
<ellipse cx="${cx}" cy="${by + 2}" rx="54" ry="9" fill="#3f8a3e" opacity=".35"/>
</g>`;
}
function world(c) {
  let s = `<rect width="400" height="1000" fill="#ffd3e6"/><rect y="0" width="400" height="200" fill="#ffc0dc"/>
<circle cx="320" cy="150" r="48" fill="#fff3b0" opacity=".9"/>
<path d="M0 430Q80 360 170 410T330 390T400 400V440H0Z" fill="#f7a8c9"/><path d="M0 440Q120 400 230 430T400 425V450H0Z" fill="#ee92b9"/>
<rect y="440" width="400" height="560" fill="url(#gLagoon)"/>`;
  for (let k = 0; k < 12; k++) s += `<path d="M${(k * 61) % 380 + 10} ${470 + (k * 97) % 500}q10-6 20 0t20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`;
  s += `<g fill="#ffb3d1"><ellipse cx="40" cy="500" rx="22" ry="7"/><ellipse cx="360" cy="520" rx="20" ry="6"/></g>`;
  s += `<g id="lvMag"></g>`;
  CLUMPS.forEach((p, i) => { if (i < 3) s += clump(i, p); });
  s += `<g id="bHide" style="display:none">${c.babyMarkup(0, 0, .72)}</g>`;
  CLUMPS.forEach((p, i) => { if (i >= 3) s += clump(i, p); });
  CLUMPS.forEach(([cx, by], i) => { s += `<rect data-hit="rc${i}" x="${cx - 58}" y="${by - 175}" width="116" height="190" fill="transparent"/>`; });
  return s;
}

export function enter(c) {
  c.setup({ h: 1000, bg: '#ffd3e6', markup: world(c), mag: [110, 330, .62] });
  const opened = [], friends = shuffle(Object.keys(FRIENDS)).slice(0, 2);
  const firstOpen = () => CLUMPS.findIndex((_, i) => !opened.includes(i));
  const waitNext = () => c.wait('rc' + firstOpen(), 'fla_hint');
  c.W.setCam(c.W.camFor(720, .5));
  c.sayq('fla_oh');
  later(() => { SFX.honk(); for (let i = 0; i < 5; i++) restartClass($(`#rc${i} .sway`), 'rustle'); SFX.rustle(); }, 500);
  later(() => c.W.panTo(c.W.band(260, 830), 1500, () => { c.sayq('fla_tap'); waitNext(); }), 3000);

  c.tap = id => {
    if (!id || !id.startsWith('rc')) return false;
    const i = +id.slice(2), g = $('#rc' + i), [cx, by] = CLUMPS[i];
    if (opened.includes(i)) {                       // a friend already found: it just says hello again
      const f = g.dataset.friend; if (f) { SFX[FRIENDS[f].sound](); restartClass($('#pk' + i), 'hopper'); }
      return null;
    }
    c.busy(); opened.push(i);
    g.classList.remove('glowing'); c.beamTo(cx, by - 90);
    later(() => { g.classList.add('parted'); SFX.rustle(); }, 250);
    if (opened.length < 3) {
      const f = friends[opened.length - 1], pk = $('#pk' + i);
      g.dataset.friend = f; pk.innerHTML = `<g class="hopper">${FRIENDS[f].art}</g>`; pk.style.display = '';
      later(() => { SFX[FRIENDS[f].sound](); c.say(FRIENDS[f].line); }, 650);
      later(waitNext, 1800);
    } else {
      const k = .72;
      document.querySelectorAll('#world [data-hit^="rc"]').forEach(r => r.remove());   // the baby is the only target now
      c.moveBaby(cx - 80 * k, by - 152 * k, k);
      later(() => { $('#bHide').style.display = ''; SFX.honk(); c.sparks(cx, by - 70, 10); c.say('fla_found', c.V()); }, 600);
      later(() => c.comfort(), 2400);
    }
    return true;
  };
}
