/* Baby cheetah. Golden-tan fur with SOLID black spots, black tear lines, white muzzle,
   a fluffy silver mane (crest on the head, tufts behind the shoulders) and a white tail tip. */
const T = '#efbe63', K = '#2a1d14', W = '#fffaf0', S = '#c3c8d2', S2 = '#e3e6ec';
// Fluffy silver crest on top of the head (head coordinates: head circle at 80,64 r35).
const BACK = `<path d="M58 42Q56 35 59 30Q62 33 65 33Q63 26 67 22Q70 26 73 27Q73 20 78 16Q80 21 82 24Q85 18 91 17Q89 23 90 27Q94 25 98 26Q96 30 97 34Q100 34 103 35Q101 40 98 44Z" fill="${S}"/>`;
const CREST = `<path d="M70 41Q68 35 72 31Q73 35 76 35Q75 29 80 25Q81 30 84 32Q86 28 91 28Q89 33 91 37Q90 41 88 42Q79 45 70 41Z" fill="${S}"/><path d="M75 39Q75 37 76 35M81 38Q81 34 80 31M86 39Q87 36 88 34" stroke="${S2}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
const dots = (a) => a.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`).join('');

// Centre of the viewer's left front paw: the level puts the thorn and the tap target here.
export const paw = { x: 63, y: 148 };

const star = (x, y, r) => {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); }
  return `<path d="${d}Z" fill="#ffc81e"/>`;
};
const heart = (x, y, s) => `<path d="M${x} ${y + s}C${x - s * 1.7} ${y - s * .1} ${x - s * .8} ${y - s * 1.4} ${x} ${y - s * .4}C${x + s * .8} ${y - s * 1.4} ${x + s * 1.7} ${y - s * .1} ${x} ${y + s}Z" fill="#e8334a"/>`;
// One curved band of the wrap (it bends round the leg), from y to y + h.
const band = (y, h, c) => `<path d="M51 ${y}Q63 ${y + 3.5} 75 ${y}V${y + h}Q63 ${y + h + 3.5} 51 ${y + h}Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
function bandage(kind) {
  if (kind === 'rainbow') return ['#ff5a5f', '#ff9f43', '#ffd93d', '#6bcb77', '#4d96ff', '#9b5de5'].map((c, i) => band(138 + i * 2.3, 2.6, c)).join('');
  if (kind === 'hearts') return band(138, 14, '#ffb3cf') + heart(56, 145, 2.6) + heart(63.5, 147, 2.6) + heart(71, 145, 2.6);
  if (kind === 'stars') return band(138, 14, '#fff') + `<path d="M51 138Q63 141.5 75 138V152Q63 155.5 51 152Z" fill="none" stroke="#e2d6c4" stroke-width="1" stroke-linejoin="round"/>` + star(56, 145, 3.6) + star(63.5, 147.5, 3.6) + star(71, 145, 3.6);
  return '';
}

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby cheetah ${state}"${id ? ` id="${id}"` : ''}>
<path d="M106 140C138 142 152 116 140 96" stroke="${T}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M138.9 118.4L146.8 120.6M140 112L148.4 112.4M139.6 106.6L148 105.2" stroke="${K}" stroke-width="3.4"/><path d="M142.4 100.9Q141.8 97.8 140 96" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>${dots([[126.5, 136.8, 2.4], [137.5, 128.8, 2.4]])}
<path d="M68 114L50 114Q45 112 43 108Q47 107 48 105Q43 102 43 98Q47 97 49 95Q45 91 46 87Q50 88 52 88L64 92ZM92 114L110 114Q115 112 117 108Q113 107 112 105Q117 102 117 98Q113 97 111 95Q115 91 114 87Q110 88 108 88L96 92Z" fill="${S}"/>
<ellipse cx="80" cy="120" rx="32" ry="30" fill="${T}"/><ellipse cx="80" cy="127" rx="17" ry="20" fill="#fdf0d5"/>
${dots([[54, 108, 2.8], [50, 120, 2.6], [106, 108, 2.8], [110, 120, 2.6], [62, 100, 2.2], [98, 100, 2.2]])}
<rect x="55" y="112" width="16" height="38" rx="8" fill="${T}"/><rect x="89" y="112" width="16" height="38" rx="8" fill="${T}"/>
${dots([[60, 122, 2.1], [66, 131, 2], [59, 138, 1.8], [100, 122, 2.1], [94, 131, 2], [101, 138, 1.8]])}
<ellipse cx="63" cy="149" rx="12" ry="7.5" fill="#f6ce83"/><ellipse cx="97" cy="149" rx="12" ry="7.5" fill="#f6ce83"/><path d="M59 153v-4M66 153v-4M93 153v-4M100 153v-4" stroke="#bf8a2c" stroke-width="2" stroke-linecap="round"/>
${bandage(opts.bandage)}
<g transform="translate(80 62) scale(1.17) translate(-80 -64)">
${BACK}<circle cx="53" cy="37" r="9.5" fill="${T}"/><circle cx="54" cy="38.5" r="5" fill="#4a3322"/><circle cx="107" cy="37" r="9.5" fill="${T}"/><circle cx="106" cy="38.5" r="5" fill="#4a3322"/>
<circle cx="80" cy="64" r="35" fill="${T}"/>
${CREST}
${dots([[70, 45, 1.8], [80, 46, 2], [90, 45, 1.8], [75, 50, 1.5], [85, 50, 1.5], [52, 56, 2.2], [48, 66, 2.4], [53, 74, 1.8], [108, 56, 2.2], [112, 66, 2.4], [107, 74, 1.8]])}
<ellipse cx="80" cy="81" rx="18" ry="12" fill="${W}"/>
<path d="M71.5 67C71 75 70.5 81 67 87M88.5 67C89 75 89.5 81 93 87" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M75 74Q80 71 85 74Q83 78.5 80 79.5Q77 78.5 75 74Z" fill="${K}"/><path d="M80 79.5v3" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>
<g class="b-eyes"><ellipse cx="66" cy="60" rx="7.5" ry="9" fill="#2c1a0e"/><ellipse cx="94" cy="60" rx="7.5" ry="9" fill="#2c1a0e"/><circle cx="69" cy="56.5" r="2.8" fill="#fff"/><circle cx="97" cy="56.5" r="2.8" fill="#fff"/><circle cx="64" cy="63" r="1.2" fill="#fff"/><circle cx="92" cy="63" r="1.2" fill="#fff"/></g>
<path class="b-zz" d="M59 61q7 6 14 0M87 61q7 6 14 0" stroke="#2c1a0e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g class="b-sad"><path d="M58 49L70 45M102 49L90 45" stroke="#5b3a1e" stroke-width="3" stroke-linecap="round"/><path d="M74 89Q80 85 86 89" stroke="${K}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path class="b-tear" d="M58 69q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>
<g class="b-happy"><path d="M74 84Q77 89 80 85Q83 89 86 84" stroke="${K}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="57" cy="78" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/><ellipse cx="103" cy="78" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/></g>
</g>
</g>`;
}

export const face = () => `<g transform="translate(50 57) scale(1.11) translate(-80 -64)">${BACK}</g><circle cx="22" cy="28" r="12" fill="${T}"/><circle cx="23" cy="29.5" r="6.5" fill="#4a3322"/><circle cx="78" cy="28" r="12" fill="${T}"/><circle cx="77" cy="29.5" r="6.5" fill="#4a3322"/>
<circle cx="50" cy="56" r="39" fill="${T}"/>
<g transform="translate(50 57) scale(1.11) translate(-80 -64)">${CREST}</g>
${dots([[38, 33, 2.4], [50, 34, 2.6], [62, 33, 2.4], [17, 50, 3], [15, 62, 3], [20, 72, 2.4], [83, 50, 3], [85, 62, 3], [80, 72, 2.4]])}
<ellipse cx="50" cy="75" rx="20" ry="14" fill="${W}"/>
<path d="M40.5 58C40 67 39.5 74 35.5 81M59.5 58C60 67 60.5 74 64.5 81" stroke="${K}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
<ellipse cx="35" cy="51" rx="7.5" ry="9" fill="#2c1a0e"/><ellipse cx="65" cy="51" rx="7.5" ry="9" fill="#2c1a0e"/><circle cx="38" cy="47.5" r="2.8" fill="#fff"/><circle cx="68" cy="47.5" r="2.8" fill="#fff"/>
<path d="M44 67Q50 63 56 67Q54 72 50 73Q46 72 44 67Z" fill="${K}"/><path d="M43 79Q46.5 84 50 80Q53.5 84 57 79" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
