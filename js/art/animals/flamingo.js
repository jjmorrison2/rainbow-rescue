/* Baby flamingo: a fluffy light-pink chick with a little bent beak (pale, dark tip) and thin legs. */
const P = '#ffc8db', Q = '#ffb3cc', D = '#ff96bb', L = '#f27ba3', K = '#2c1a0e', M = '#a3416b';
const ring = (cx, cy, R, r, n, c) => {
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c}"/>`;
  for (let i = 0; i < n; i++) { const a = (i + .5) * 2 * Math.PI / n; s += `<circle cx="${(cx + R * Math.cos(a)).toFixed(1)}" cy="${(cy + R * Math.sin(a)).toFixed(1)}" r="${r}" fill="${c}"/>`; }
  return s;
};
const leg = x => `<path d="M${x} 134V150" stroke="${L}" stroke-width="4.5" stroke-linecap="round"/><circle cx="${x}" cy="143" r="3.4" fill="${L}"/><path d="M${x - 8} 154.5L${x} 149L${x + 8} 154.5Z" fill="${L}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;

/* Head drawn in the 160 box. face=true gives the happy, class-free icon version. */
function head(face) {
  const g = (cls, s, show) => face ? (show ? s : '') : `<g class="${cls}">${s}</g>`;
  return `<circle cx="70" cy="27" r="7" fill="${P}"/><circle cx="90" cy="27" r="7" fill="${P}"/><circle cx="80" cy="23" r="8" fill="${P}"/><path d="M80 24Q76 12 87 10" stroke="${D}" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="47" cy="70" r="8" fill="${P}"/><circle cx="113" cy="70" r="8" fill="${P}"/><circle cx="80" cy="58" r="36" fill="${P}"/>
${g('b-eyes', `<ellipse cx="65" cy="55" rx="8" ry="9.5" fill="${K}"/><ellipse cx="95" cy="55" rx="8" ry="9.5" fill="${K}"/><circle cx="68" cy="51" r="3" fill="#fff"/><circle cx="98" cy="51" r="3" fill="#fff"/><circle cx="63" cy="58.5" r="1.3" fill="#fff"/><circle cx="93" cy="58.5" r="1.3" fill="#fff"/>`, 1)}
${face ? '' : `<path class="b-zz" d="M57 56q8 6.5 16 0M87 56q8 6.5 16 0" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
${g('b-sad', `<path d="M56 42L69 38M104 42L91 38" stroke="${M}" stroke-width="3" stroke-linecap="round"/><path d="M68 75Q63 75 61 80M92 75Q97 75 99 80" stroke="${M}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)}
${g('b-happy', `<path d="M68 76Q63 78 60 73M92 76Q97 78 100 73" stroke="${M}" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="52" cy="77" rx="6.5" ry="4" fill="#ff6f9c" opacity=".55"/><ellipse cx="108" cy="77" rx="6.5" ry="4" fill="#ff6f9c" opacity=".55"/>`, 1)}
<path d="M72 78H88Q89 88 81 95Q76 97 76 93Q78 90 77 87Q72 84 72 78Z" fill="#3b2a4a"/><path d="M67 66Q80 58 93 66Q94 75 88 81H72Q66 75 67 66Z" fill="#fff2e6"/>
${face ? '' : `<path class="b-tear" d="M57 67q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>`}`;
}

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby flamingo ${state}"${id ? ` id="${id}"` : ''}>
${leg(70)}${leg(90)}
${ring(80, 110, 22, 9, 10, Q)}<ellipse cx="80" cy="116" rx="15" ry="15" fill="#ffe2ec"/>
<g transform="rotate(22 50 110)"><ellipse cx="50" cy="110" rx="9" ry="16" fill="${D}"/><circle cx="46" cy="124" r="5" fill="${D}"/><circle cx="54" cy="124" r="5" fill="${D}"/></g>
<g transform="rotate(-22 110 110)"><ellipse cx="110" cy="110" rx="9" ry="16" fill="${D}"/><circle cx="106" cy="124" r="5" fill="${D}"/><circle cx="114" cy="124" r="5" fill="${D}"/></g>
${head(false)}
</g>`;
}

export const face = () => `<g transform="translate(50 51) scale(1.04) translate(-80 -53)">${head(true)}</g>`;
