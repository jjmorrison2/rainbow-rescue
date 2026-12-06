/* Baby giraffe: golden calf with rounded tan patches, tiny dark-tipped ossicones, lashy eyes and a short neck. */
const Y = '#f7c748', T = '#d4883a', K = '#5b3216', C = '#fde6b4', H = '#6b3a1e', E = '#2c1a0e';
const spot = (x, y, w, h, a = 0) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${(Math.min(w, h) * .38).toFixed(1)}" fill="${T}" transform="rotate(${a} ${x} ${y})"/>`;
const leg = x => `<rect x="${x - 6}" y="116" width="12" height="34" rx="6" fill="${Y}" stroke="#e2a93a" stroke-width="1.5"/>${spot(x, 131, 6, 5.5, 10)}<rect x="${x - 6.5}" y="145" width="13" height="10" rx="4" fill="${H}"/><path d="M${x} 148.5v6" stroke="#4a2812" stroke-width="1.6" stroke-linecap="round"/>`;
const horn = (x, a) => `<g transform="rotate(${a} ${x} 26)"><rect x="${x - 3.5}" y="10" width="7" height="18" rx="3.5" fill="${Y}"/><circle cx="${x}" cy="11" r="5" fill="${K}"/></g>`;
const ear = (x, a) => `<g transform="rotate(${a} ${x} 38)"><ellipse cx="${x}" cy="38" rx="14" ry="6.5" fill="${Y}"/><ellipse cx="${x}" cy="38" rx="8.5" ry="3.2" fill="#f4a3b5"/></g>`;

/* Head drawn in the 160 box. face=true gives the happy, class-free icon version. */
function head(face) {
  const g = (cls, s, show) => face ? (show ? s : '') : `<g class="${cls}">${s}</g>`;
  return `${horn(68, -12)}${horn(92, 12)}${ear(44, 20)}${ear(116, -20)}
<circle cx="80" cy="48" r="32" fill="${Y}"/>${spot(80, 25, 11, 8)}
<ellipse cx="80" cy="70" rx="21" ry="15" fill="${C}"/><ellipse cx="73" cy="66" rx="2.2" ry="3" fill="${H}"/><ellipse cx="87" cy="66" rx="2.2" ry="3" fill="${H}"/>
${g('b-eyes', `<ellipse cx="66" cy="46" rx="7.5" ry="9" fill="${E}"/><ellipse cx="94" cy="46" rx="7.5" ry="9" fill="${E}"/><circle cx="69" cy="42.5" r="2.8" fill="#fff"/><circle cx="97" cy="42.5" r="2.8" fill="#fff"/><circle cx="64" cy="49" r="1.2" fill="#fff"/><circle cx="92" cy="49" r="1.2" fill="#fff"/><path d="M59.5 42.5l-5-1.5M60.5 39l-4.5-3.5M100.5 42.5l5-1.5M99.5 39l4.5-3.5" stroke="${E}" stroke-width="2" stroke-linecap="round"/>`, 1)}
${face ? '' : `<path class="b-zz" d="M59 47q7 6 14 0M87 47q7 6 14 0M59 47l-4 2M101 47l4 2" stroke="${E}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
${g('b-sad', `<path d="M58 31L70 27M102 31L90 27" stroke="${K}" stroke-width="3" stroke-linecap="round"/><path d="M74 79Q80 75 86 79" stroke="${H}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)}
${face ? '' : `<path class="b-tear" d="M59 56q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>`}
${g('b-happy', `<path d="M73 76Q76.5 81 80 77Q83.5 81 87 76" stroke="${H}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="62" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/><ellipse cx="106" cy="62" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/>`, 1)}`;
}

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby giraffe ${state}"${id ? ` id="${id}"` : ''}>
<path d="M104 138C122 140 130 128 128 117" stroke="${Y}" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="128" cy="113" rx="4.5" ry="6.5" fill="${K}"/>
<ellipse cx="55" cy="140" rx="14" ry="13" fill="${Y}"/><ellipse cx="105" cy="140" rx="14" ry="13" fill="${Y}"/><ellipse cx="50" cy="152" rx="7" ry="4" fill="${H}"/><ellipse cx="110" cy="152" rx="7" ry="4" fill="${H}"/>
<ellipse cx="80" cy="126" rx="30" ry="25" fill="${Y}"/>${spot(53, 136, 10, 9, 15)}${spot(107, 136, 10, 9, -15)}${spot(60, 115, 9, 8, -10)}${spot(100, 115, 9, 8, 10)}
<path d="M64 114C66 100 68 88 69 76H91C92 88 94 100 96 114Z" fill="${Y}"/>${spot(75, 101, 9, 8, -8)}${spot(86, 90, 8, 7, 10)}
${leg(69)}${leg(91)}
${head(false)}
</g>`;
}

export const face = () => `<g transform="translate(50 52) scale(.96) translate(-80 -46)">${head(true)}</g>`;
