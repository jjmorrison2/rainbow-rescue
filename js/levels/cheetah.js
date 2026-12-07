/* Level 6: baby cheetah, grassland. Steps in order: tap the sore paw (it zooms in), tap the thorn (the beam
   lifts it out), choose a bandage, tap the paw to put it on. The bandage stays on in the castle. */
import { $, later, tween, SFX, save, persist } from '../core.js';
import { RB, HEART, starPath, seeded } from '../art/common.js';
import { paw as PAW } from '../art/animals/cheetah.js';

const B = { x: 232, y: 478, k: .9 };
const PW = { x: B.x + PAW.x * B.k, y: B.y + PAW.y * B.k };
const Z = { x: 130, y: 468, r: 108 };
const TILES = { stars: 88, hearts: 200, rainbow: 312 }, TY = 722;

/* A strip of bandage w×h centred on 0,0 with the chosen pattern. */
function band(kind, w, h) {
  const r = h * .3;
  if (kind === 'rainbow') return RB.map((c, k) => `<rect x="${-w / 2}" y="${(-h / 2 + k * h / 6).toFixed(1)}" width="${w}" height="${(h / 6 + .5).toFixed(1)}" fill="${c}"/>`).join('') + `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#fff" stroke-width="2" rx="${r}"/>`;
  const bg = kind === 'stars' ? '#fff' : '#ffc4dd', n = Math.max(2, Math.round(w / (h * .9)));
  let s = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="${bg}" stroke="#e6d9ff" stroke-width="2"/>`;
  for (let k = 0; k < n; k++) {
    const x = -w / 2 + (k + .5) * w / n;
    s += kind === 'stars' ? `<path d="${starPath(x, 0, h * .3)}" fill="#ffd93d" stroke="#f5a623" stroke-width="1"/>` : `<g transform="translate(${x.toFixed(1)} ${(h * .05).toFixed(1)}) scale(${(h * .03).toFixed(2)})"><path d="${HEART}" fill="#ff5a8a"/></g>`;
  }
  return s;
}
function zoomPanel() {
  return `<g id="zoom" transform="translate(${Z.x} ${Z.y}) scale(0)">
<circle r="${Z.r + 8}" fill="#fff" stroke="#e6d9ff" stroke-width="4"/><circle r="${Z.r}" fill="#fff3d6"/>
<path d="M-38 ${-Z.r + 4}L-44 0H44L38 ${-Z.r + 4}Z" fill="#f2c063"/><circle cx="-20" cy="-60" r="5" fill="#3b2a1a"/><circle cx="18" cy="-40" r="5" fill="#3b2a1a"/><circle cx="-8" cy="-20" r="4" fill="#3b2a1a"/>
<g class="glowable" id="zpawG"><ellipse class="gl" cx="0" cy="22" rx="66" ry="56" fill="url(#gGlowR)"/></g>
<ellipse cx="0" cy="22" rx="58" ry="46" fill="#f2c063"/>
<ellipse cx="0" cy="36" rx="26" ry="20" fill="#e89aa8"/><circle cx="-34" cy="2" r="11" fill="#e89aa8"/><circle cx="-12" cy="-8" r="11" fill="#e89aa8"/><circle cx="12" cy="-8" r="11" fill="#e89aa8"/><circle cx="34" cy="2" r="11" fill="#e89aa8"/>
<g id="zband"></g>
<g id="thorn"><g class="glowable" id="thornG"><circle class="gl" cx="36" cy="44" r="30" fill="url(#gGlowR)"/></g><path d="M26 44L58 26L40 50Z" fill="#7b4a22" stroke="#5a3417" stroke-width="2" stroke-linejoin="round"/></g>
<rect data-hit="thorn" x="8" y="12" width="64" height="62" fill="transparent" style="display:none"/>
<rect data-hit="zpaw" x="-66" y="-30" width="132" height="102" fill="transparent" style="display:none"/>
</g>`;
}
function tiles() {
  return `<g id="tiles" style="display:none">${Object.entries(TILES).map(([k, x]) => `<g id="t-${k}" transform="translate(${x} ${TY})"><circle r="50" fill="#fff" stroke="#ffb3d1" stroke-width="5"/><g transform="rotate(-12)">${band(k, 70, 30)}</g><rect data-hit="b-${k}" x="-54" y="-54" width="108" height="108" fill="transparent"/></g>`).join('')}</g>`;
}
function world(c) {
  const rnd = seeded(9);
  let s = `<rect width="400" height="1000" fill="#e4f6ff"/><rect y="300" width="400" height="200" fill="#f4f9df"/>
<path d="M0 440Q100 400 200 425T400 420V1000H0Z" fill="#c5d46a"/><path d="M0 640Q140 610 260 632T400 628V1000H0Z" fill="#b2c455"/>
<g><path d="M330 440l4-90M334 360l-24-22M334 354l26-20" stroke="#7b4a22" stroke-width="7" stroke-linecap="round"/><ellipse cx="332" cy="338" rx="62" ry="16" fill="#6aa84f"/></g>`;
  for (let k = 0; k < 22; k++) { const x = rnd() * 400, y = 450 + rnd() * 520; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q2-16 7-24M${(x + 7).toFixed(0)} ${y.toFixed(0)}q0-18 0-28M${(x + 14).toFixed(0)} ${y.toFixed(0)}q-2-16 -7-24" stroke="#8ea83a" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  s += `<ellipse cx="${B.x + 72}" cy="${B.y + 146}" rx="80" ry="14" fill="#8ea83a" opacity=".6"/>`;
  s += c.babyMarkup(B.x, B.y, B.k);
  s += `<g class="glowable" id="pawG"><circle class="gl" cx="${PW.x}" cy="${PW.y - 4}" r="30" fill="url(#gGlowR)"/></g><rect data-hit="paw" x="${PW.x - 44}" y="${PW.y - 44}" width="88" height="70" fill="transparent"/>`;
  s += `<g id="lvMag"></g>` + zoomPanel() + tiles();
  return s;
}

export function enter(c) {
  c.opts = {};
  c.setup({ h: 1000, bg: '#e4f6ff', markup: world(c), mag: [86, 240, .58] });
  let step = 'paw';
  const zoom = (to, done) => { const from = to ? 0 : 1; SFX.whoosh(); tween(450, p => $('#zoom').setAttribute('transform', `translate(${Z.x} ${Z.y}) scale(${(from + (to - from) * p).toFixed(3)})`), done); };
  const show = (sel, on) => { const e = document.querySelector(sel); if (e) e.style.display = on ? '' : 'none'; };
  c.arrive({ focus: 560, band: [180, 790], oh: 'che_oh', lines: ['che_why', 'che_paw'], start: () => { $('#pawG').classList.add('glowing'); c.wait('paw', 'che_hint_paw'); } });

  c.tap = id => {
    if (step === 'paw' && id === 'paw') {
      c.busy(); step = 'thorn'; $('#pawG').classList.remove('glowing'); show('[data-hit="paw"]', false);
      c.cry();
      zoom(1, () => { c.say('che_thorn'); $('#thornG').classList.add('glowing'); show('[data-hit="thorn"]', true); c.wait('thorn', 'che_hint_thorn'); });
      return true;
    }
    if (step === 'thorn' && id === 'thorn') {
      c.busy(); step = 'pick'; show('[data-hit="thorn"]', false); $('#thornG').classList.remove('glowing');
      c.beamTo(Z.x + 42, Z.y + 40);
      const th = $('#thorn');
      later(() => { SFX.pop(); tween(800, p => { th.setAttribute('transform', `translate(${(30 * p).toFixed(1)} ${(-90 * p).toFixed(1)}) rotate(${(40 * p).toFixed(1)} 40 40)`); th.setAttribute('opacity', (1 - p).toFixed(2)); }); c.sparks(Z.x + 40, Z.y + 30, 8); c.say('che_out'); }, 300);
      later(() => { show('#tiles', true); SFX.sparkle(); c.sayq('che_pick'); c.wait('b-hearts', 'che_hint_pick'); }, 1900);
      return true;
    }
    if (step === 'pick' && id && id.startsWith('b-')) {
      const kind = id.slice(2);
      c.busy(); step = 'put';
      c.opts = { bandage: kind }; save.bandage = kind; persist();
      Object.keys(TILES).forEach(k => { if (k !== kind) show('#t-' + k, false); });
      document.querySelectorAll('#tiles [data-hit]').forEach(r => r.remove());
      $('#t-' + kind).classList.add('hopper'); SFX.pop(); c.say('che_' + kind);
      later(() => { c.sayq('che_put'); $('#zpawG').classList.add('glowing'); show('[data-hit="zpaw"]', true); c.wait('zpaw', 'che_hint_paw'); }, 1200);
      return true;
    }
    if (step === 'put' && (id === 'zpaw' || id === 'paw')) {
      c.busy(); step = 'done';
      const kind = c.opts.bandage;
      $('#zpawG').classList.remove('glowing'); show('[data-hit="zpaw"]', false); show('#tiles', false);
      $('#zband').innerHTML = `<g transform="translate(0 52)">${band(kind, 112, 30)}</g>`;
      $('#bBodyWrap').innerHTML = c.art.body('calm', 'bBody', c.opts);
      SFX.sparkle(); c.sparks(Z.x, Z.y + 50, 10); c.sparks(PW.x, PW.y, 8); c.say('che_better');
      later(() => zoom(0, () => { $('#bBodyWrap').classList.add('hopper'); SFX.chirpPurr(); later(() => c.comfort(), 900); }), 1500);
      return true;
    }
    return false;
  };
}
