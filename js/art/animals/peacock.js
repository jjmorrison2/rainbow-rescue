/* Baby peacock (a peachick): fluffy golden-brown chick, teal wings, a crest of 3 little feathers, small beak.
   opts.tail: 'color' (default) small fan of 6 rainbow feathers | 'gray' (dull, before painting) | 'none'. */
const G = '#dca75a', C = '#fbe6b8', TL = '#2aa89a', BK = '#f4a23c', BK2 = '#d9822a';
const RB = ['#ff5a5f', '#ff9f43', '#ffd93d', '#6bcb77', '#4d96ff', '#9b5de5'];
// Fluffy ellipse: an outline of n little outward bumps.
const fluff = (cx, cy, rx, ry, n, c) => {
  const r = (Math.PI * (rx + ry) / n * .62).toFixed(1);
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n + .25 / n) * 2 * Math.PI, x = (cx + rx * Math.cos(a)).toFixed(1), y = (cy + ry * Math.sin(a)).toFixed(1);
    d += i ? `A${r} ${r} 0 0 1 ${x} ${y}` : `M${x} ${y}`;
  }
  return `<path d="${d}Z" fill="${c}"/>`;
};
// Tail feather tips, left to right (red ... purple), fanned from behind the body.
const TIPS = [[24, 133], [24, 104], [37, 80], [123, 80], [136, 104], [136, 133]];
function tail(kind) {
  if (kind === 'none') return '';
  const gray = kind === 'gray';
  return TIPS.map(([x, y], i) => {
    const dx = x - 80, dy = y - 126, L = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1), e = (L - 10).toFixed(1), c = gray ? '#b9b4c2' : RB[i];
    const eye = gray ? `<ellipse cx="${e}" cy="0" rx="5.5" ry="4.5" fill="#9e98a8"/>` : `<ellipse cx="${e}" cy="0" rx="5.5" ry="4.6" fill="#fff6d8"/><circle cx="${e}" cy="0" r="2.8" fill="#2d3a7a"/>`;
    const t = (L - 11).toFixed(1);
    return `<g transform="translate(80 126) rotate(${a})"><path d="M0 -2C${L * .45} -3 ${L - 24} -11 ${t} -11A11 11 0 0 1 ${t} 11C${L - 24} 11 ${L * .45} 3 0 2Z" fill="${c}"/>${eye}</g>`;
  }).join('');
}

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby peacock ${state}"${id ? ` id="${id}"` : ''}>
${tail(opts.tail)}
${fluff(80, 121, 32, 29, 26, G)}<ellipse cx="80" cy="128" rx="19" ry="19" fill="${C}"/>
<path d="M56 103C44 105 38 121 41 135C43 142 51 143 55 137C60 127 61 112 56 103ZM104 103C116 105 122 121 119 135C117 142 109 143 105 137C100 127 99 112 104 103Z" fill="${TL}"/><path d="M48 118q2 8 0 16M112 118q-2 8 0 16" stroke="#1f8679" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M66 147v4l-6 4M66 151v5M66 151l6 4M94 147v4l-6 4M94 151v5M94 151l6 4" stroke="#f08a2c" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<g transform="translate(80 62) scale(1.17) translate(-80 -64)">
<path d="M80 32L72 21M80 31V18M80 32L88 21" stroke="#9a6d32" stroke-width="2" stroke-linecap="round"/><ellipse cx="71" cy="20" rx="3.6" ry="4.4" transform="rotate(-35 71 20)" fill="#2d8fd6"/><ellipse cx="80" cy="17" rx="3.6" ry="4.6" fill="#2aa89a"/><ellipse cx="89" cy="20" rx="3.6" ry="4.4" transform="rotate(35 89 20)" fill="#2d8fd6"/>
${fluff(80, 64, 34, 34, 30, G)}
<ellipse cx="80" cy="76" rx="23" ry="15" fill="${C}"/>
<g class="b-happy"><path d="M73 77Q80 93 87 77Q80 81 73 77Z" fill="#ff7a90"/><path d="M73 77Q80 93 87 77" stroke="${BK2}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path d="M73 72Q80 67 87 72Q84.5 79 80 82Q75.5 79 73 72Z" fill="${BK}"/><path d="M76.5 72.5h.1M83.5 72.5h.1" stroke="${BK2}" stroke-width="1.8" stroke-linecap="round"/>
<g class="b-eyes"><ellipse cx="65" cy="60" rx="7.5" ry="9" fill="#2c1a0e"/><ellipse cx="95" cy="60" rx="7.5" ry="9" fill="#2c1a0e"/><circle cx="68" cy="56.5" r="2.8" fill="#fff"/><circle cx="98" cy="56.5" r="2.8" fill="#fff"/><circle cx="63" cy="63" r="1.2" fill="#fff"/><circle cx="93" cy="63" r="1.2" fill="#fff"/></g>
<path class="b-zz" d="M58 61q7 6 14 0M88 61q7 6 14 0" stroke="#2c1a0e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g class="b-sad"><path d="M57 49L69 45M103 49L91 45" stroke="#7a5228" stroke-width="3" stroke-linecap="round"/><path d="M74 89Q80 85 86 89" stroke="#7a5228" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path class="b-tear" d="M56 69q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>
<g class="b-happy"><ellipse cx="57" cy="77" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/><ellipse cx="103" cy="77" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/></g>
</g>
</g>`;
}

export const face = () => `<path d="M50 21L38 10M50 20V8M50 21L62 10" stroke="#9a6d32" stroke-width="3" stroke-linecap="round"/><ellipse cx="37" cy="9" rx="5.4" ry="6.6" transform="rotate(-35 37 9)" fill="#2d8fd6"/><ellipse cx="50" cy="8" rx="5.4" ry="6.6" fill="#2aa89a"/><ellipse cx="63" cy="9" rx="5.4" ry="6.6" transform="rotate(35 63 9)" fill="#2d8fd6"/>
${fluff(50, 56, 39, 38, 30, G)}<ellipse cx="50" cy="70" rx="27" ry="18" fill="${C}"/>
<path d="M41 72Q50 92 59 72Q50 77 41 72Z" fill="#ff7a90"/><path d="M41 72Q50 92 59 72" stroke="${BK2}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M41 66Q50 60 59 66Q56 74 50 78Q44 74 41 66Z" fill="${BK}"/>
<ellipse cx="33" cy="51" rx="8" ry="9.5" fill="#2c1a0e"/><ellipse cx="67" cy="51" rx="8" ry="9.5" fill="#2c1a0e"/><circle cx="36" cy="47" r="3" fill="#fff"/><circle cx="70" cy="47" r="3" fill="#fff"/>
<ellipse cx="22" cy="68" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/><ellipse cx="78" cy="68" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/>`;
