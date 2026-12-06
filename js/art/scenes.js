/* Scenery: the castle, mystery clouds and the map islands with each baby's habitat. */
import { RB, HEART } from './common.js';
import { ART } from './animals/index.js';

export const cloudQ = () => `<ellipse cx="52" cy="70" rx="34" ry="7" fill="#d9ccf2" opacity=".8"/><circle cx="34" cy="54" r="16" fill="#fff"/><circle cx="54" cy="44" r="20" fill="#fff"/><circle cx="72" cy="56" r="14" fill="#fff"/><rect x="22" y="52" width="62" height="16" rx="8" fill="#fff"/><text x="53" y="64" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="26" fill="#b28be8">?</text>`;

export function castleArt() {
  let c = `<path d="M38 24V6M162 24V6M100 4V-14" stroke="#7a5a9a" stroke-width="2.5"/><path d="M38 6l16 6-16 6z" fill="#ff5a5f"/><path d="M162 6l16 6-16 6z" fill="#4d96ff"/><path d="M100-14l16 6-16 6z" fill="#ffd93d"/>
<path d="M12 74L38 22L64 74Z" fill="#9b5de5"/><path d="M136 74L162 22L188 74Z" fill="#9b5de5"/>
<rect x="20" y="72" width="36" height="112" rx="3" fill="#ffc2e2"/><rect x="144" y="72" width="36" height="112" rx="3" fill="#ffc2e2"/>
<rect x="78" y="44" width="44" height="60" fill="#ffd9ee"/><path d="M70 46L100 2L130 46Z" fill="#c77dff"/><rect x="50" y="96" width="100" height="88" fill="#ffd9ee"/>`;
  for (let x = 50; x < 150; x += 22) c += `<rect x="${x}" y="86" width="12" height="12" fill="#ffd9ee"/>`;
  c += `<path d="M31 104a7 7 0 0 1 14 0v14h-14zM155 104a7 7 0 0 1 14 0v14h-14z" fill="#8ecae6"/><path d="M100 82C88 74 91 64 97 65.5C98.5 66 99.5 67 100 68C100.5 67 101.5 66 103 65.5C109 64 112 74 100 82Z" fill="#ff5a8a"/>`;
  c += RB.map((col, i) => `<path d="M${66 + i * 3} 184a${34 - i * 3} ${34 - i * 3} 0 0 1 ${68 - i * 6} 0" stroke="${col}" stroke-width="3" fill="none"/>`).join('');
  return c + `<path d="M84 184v-22a16 16 0 0 1 32 0v22z" fill="#b5838d"/>`;
}
export const castleIcon = () => `<svg viewBox="0 -16 200 216">${castleArt()}</svg>`;

export function castleBg() {
  let s = `<rect y="-200" width="400" height="900" fill="url(#gCSky)"/><g fill="none" stroke-width="9" opacity=".75">${RB.map((c, i) => `<path d="M${30 + i * 9} 400A${170 - i * 9} ${170 - i * 9} 0 0 1 ${370 - i * 9} 400" stroke="${c}"/>`).join('')}</g>`;
  s += `<g fill="#fff" opacity=".9"><ellipse cx="70" cy="110" rx="40" ry="14"/><circle cx="60" cy="100" r="16"/><circle cx="82" cy="98" r="12"/><ellipse cx="330" cy="70" rx="36" ry="12"/><circle cx="322" cy="62" r="14"/><circle cx="342" cy="60" r="10"/></g>`;
  s += `<path d="M0 430Q100 380 200 420T400 410V700H0Z" fill="#9be38f"/><g transform="translate(70 172) scale(1.3)">${castleArt()}</g><path d="M0 470Q200 440 400 470V700H0Z" fill="#7fd67a"/>`;
  let seed = 5; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let k = 0; k < 26; k++) { const x = rnd() * 400, y = 490 + rnd() * 200, c = ['#ff8cc3', '#ffd93d', '#fff', '#c77dff'][k % 4]; s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle r="4" cx="-4" fill="${c}"/><circle r="4" cx="4" fill="${c}"/><circle r="4" cy="-4" fill="${c}"/><circle r="4" cy="4" fill="${c}"/><circle r="3" fill="#ffb703"/></g>`; }
  return s;
}

/* ---------- map islands ---------- */
const tree = (x, y, k, c = ['#2e7d32', '#43a047', '#388e3c']) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2.5" y="-10" width="5" height="12" rx="2" fill="#7b4a22"/><circle cx="0" cy="-17" r="10" fill="${c[0]}"/><circle cx="-6" cy="-12" r="7" fill="${c[1]}"/><circle cx="6" cy="-13" r="7" fill="${c[2]}"/></g>`;
const pine = (x, y, k, snow) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="-6" width="4" height="7" fill="#6b4a2a"/><path d="M0-34L12-14H6L14-4H-14L-6-14H-12Z" fill="#1f5c4a"/>${snow ? '<path d="M0-34L6-24L2-22L-1-25L-5-23Z" fill="#fff"/><path d="M-8-14h16l-3 3-3-2-3 2-3-2-2 2z" fill="#fff"/>' : ''}</g>`;
const reeds = (x, y) => `<g stroke="#4f9a4a" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M${x} ${y}q-2-12 -5-20M${x + 3} ${y}q1-14 2-24M${x + 6} ${y}q3-10 7-18"/></g><ellipse cx="${x + 5}" cy="${y - 23}" rx="2" ry="5" fill="#8a5a2b"/>`;
const bamboo = (x, y, h) => `<g><rect x="${x - 2.5}" y="${y - h}" width="5" height="${h}" rx="2" fill="#58b04a"/>${[.3, .6].map(f => `<rect x="${x - 3.5}" y="${y - h * f}" width="7" height="2.4" rx="1" fill="#3d8a33"/>`).join('')}<path d="M${x} ${y - h + 4}q8-6 14-3q-8 5-14 3z" fill="#7fd06a"/></g>`;
const acacia = (x, y) => `<g><path d="M${x} ${y}l1-16M${x + 1} ${y - 14}l-6-6M${x + 1} ${y - 12}l7-7" stroke="#7b4a22" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${x}" cy="${y - 22}" rx="16" ry="5" fill="#6aa84f"/></g>`;
const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0v8" stroke="#4f9a4a" stroke-width="1.6"/><circle r="3.2" cx="-3" fill="${c}"/><circle r="3.2" cx="3" fill="${c}"/><circle r="3.2" cy="-3" fill="${c}"/><circle r="3.2" cy="3" fill="${c}"/><circle r="2.2" fill="#ffd93d"/></g>`;
const tuft = (x, y, c = '#8ea83a') => `<path d="M${x - 5} ${y}q1-10 3-14M${x} ${y}q0-12 0-17M${x + 5} ${y}q-1-10 -3-14" stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
const rock = (x, y, k, c = '#a07e60') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12 0L-9-10L-2-15L7-12L12-3L10 0Z" fill="${c}"/><path d="M-2-15L7-12L4-6L-4-8Z" fill="#fff" opacity=".25"/></g>`;
const ice = (x, y, w, h) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff" stroke="#9fd0f0" stroke-width="1.5"/><path d="M${x + 3} ${y + 4}h${w * .4}" stroke="#cfeaff" stroke-width="2" stroke-linecap="round"/></g>`;

const HABITAT = {
  jaguar: () => tree(24, 50, 1) + tree(77, 48, 1) + tree(50, 40, 1.25),
  flamingo: () => `<ellipse cx="50" cy="52" rx="24" ry="7" fill="#9fdcff"/><ellipse cx="44" cy="51" rx="8" ry="2" fill="#fff" opacity=".6"/>` + reeds(18, 52) + reeds(74, 50) + reeds(30, 46),
  panda: () => bamboo(20, 54, 30) + bamboo(28, 54, 22) + bamboo(76, 52, 32) + bamboo(84, 54, 24) + bamboo(64, 46, 20),
  giraffe: () => acacia(24, 50) + acacia(78, 46) + tuft(40, 56, '#b58c2e') + tuft(64, 57, '#b58c2e'),
  peacock: () => flower(18, 50, '#ff8cc3') + flower(30, 56, '#ffd93d') + flower(72, 55, '#9b5de5') + flower(84, 48, '#ff5a5f') + flower(62, 44, '#4d96ff'),
  cheetah: () => tuft(16, 54) + tuft(24, 50) + tuft(76, 52) + tuft(86, 54) + tuft(66, 46) + acacia(82, 44),
  tiger: () => tree(20, 50, 1, ['#2f6f5e', '#3f8a76', '#336f60']) + tree(80, 48, 1.1, ['#2f6f5e', '#3f8a76', '#336f60']) + `<ellipse cx="50" cy="50" rx="34" ry="5" fill="#fff" opacity=".55"/>`,
  seal: () => `<ellipse cx="50" cy="52" rx="30" ry="8" fill="#7cc4ea"/>` + ice(14, 40, 20, 11) + ice(68, 42, 18, 10) + ice(40, 50, 14, 7),
  leopard: () => rock(22, 52, 1.1) + rock(78, 50, 1.3) + rock(36, 44, .8, '#b8916f') + `<path d="M58 44l8-14 8 14z" fill="#93694f"/><path d="M63 35l3-5 3 5-3 1z" fill="#fff"/>`,
  wolf: () => pine(20, 52, .9, 1) + pine(80, 50, 1, 1) + pine(66, 44, .7, 1) + `<circle cx="88" cy="20" r="6" fill="#fff3b0"/>`,
};

/* state: 'locked' | 'open' | 'rescued' */
export function isleSVG(lv, state, { lifting = false } = {}) {
  let s = `<ellipse cx="50" cy="60" rx="49" ry="15" fill="#fff" opacity=".35"/><ellipse cx="50" cy="56" rx="45" ry="16" fill="#f6dfa4"/><ellipse cx="50" cy="51" rx="40" ry="14" fill="${lv.hab}"/>`;
  if (state !== 'locked' || lifting) {
    if (state === 'open') s = `<ellipse class="ring" cx="50" cy="54" rx="52" ry="22"/>` + s;
    s += HABITAT[lv.id]() + `<g transform="translate(36 21) scale(.28)">${ART[lv.id].face()}</g>`;
    s += state === 'rescued'
      ? `<g transform="translate(82 12) scale(1.5)"><path d="${HEART}" fill="#ff5a8a" stroke="#fff" stroke-width="1.5"/></g>`
      : `<g transform="translate(82 10)"><circle r="11" fill="#fff" stroke="#ff5a5f" stroke-width="2.5"/><text y="6" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="17" fill="#ff5a5f">!</text></g>`;
  }
  if (state === 'locked' || lifting) s += `<g class="lift"><g transform="translate(0 -15)">${cloudQ()}</g></g>`;
  return `<svg viewBox="0 0 100 80">${s}</svg>`;
}
export const castleIsle = () => `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="88" rx="49" ry="12" fill="#fff" opacity=".35"/><ellipse cx="50" cy="84" rx="45" ry="13" fill="#f6dfa4"/><ellipse cx="50" cy="80" rx="40" ry="11" fill="#9be38f"/><g transform="translate(15 13) scale(.35)">${castleArt()}</g></svg>`;
