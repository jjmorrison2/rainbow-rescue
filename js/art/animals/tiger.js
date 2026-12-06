/* Baby tiger. Orange fur, bold black stripes, white cheeks and brow spots, black-backed ears, pink nose. */
const O = '#f57f29', K = '#2a1a14', W = '#fffaf2';
// Tapered stripe: base centred on (x, y), pointing at angle a (degrees), length l, base width w.
const st = (x, y, a, l, w) => `<path d="M0 ${-w / 2}Q${l * .55} ${-w * .4} ${l} 0Q${l * .55} ${w * .4} 0 ${w / 2}Z" transform="translate(${x} ${y}) rotate(${a})" fill="${K}"/>`;
// Mirror a stripe across x = 80.
const st2 = (x, y, a, l, w) => st(x, y, a, l, w) + st(160 - x, y, 180 - a, l, w);

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby tiger ${state}"${id ? ` id="${id}"` : ''}>
<path d="M110 136C140 136 150 110 136 96" stroke="${O}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M128.5 125.7L134.5 134.3M135.9 116.8L145.5 120.6" stroke="${K}" stroke-width="4"/><path d="M139 103C141 99 139 97 136 96" stroke="${K}" stroke-width="11" fill="none" stroke-linecap="round"/>
<ellipse cx="80" cy="120" rx="34" ry="31" fill="${O}"/><ellipse cx="80" cy="128" rx="19" ry="21" fill="${W}"/>
${st2(48.6, 109, 18, 13, 6)}${st2(47, 121, 2, 14, 6.5)}${st2(48.6, 133, -14, 12, 5.5)}
<ellipse cx="64" cy="148" rx="13" ry="8.5" fill="#f8954a"/><ellipse cx="96" cy="148" rx="13" ry="8.5" fill="#f8954a"/><path d="M59 151v-5M65 152v-6M91 151v-5M97 152v-6" stroke="#b8561a" stroke-width="2" stroke-linecap="round"/>
<g transform="translate(80 62) scale(1.17) translate(-80 -64)">
<circle cx="50" cy="35" r="12.5" fill="${K}"/><circle cx="51.5" cy="37" r="8.5" fill="${O}"/><circle cx="52.5" cy="38.5" r="4.6" fill="${W}"/>
<circle cx="110" cy="35" r="12.5" fill="${K}"/><circle cx="108.5" cy="37" r="8.5" fill="${O}"/><circle cx="107.5" cy="38.5" r="4.6" fill="${W}"/>
<circle cx="80" cy="64" r="35" fill="${O}"/>
${st(80, 29.5, 90, 13, 6.5)}${st2(70.5, 31, 72, 10, 5)}${st2(46.5, 52, 12, 11, 5.5)}${st2(45.4, 61, -2, 9, 4.5)}
<path d="M80 72C70 66 54 68 44 79L49 80L45 85C54 94 70 95 80 90C90 95 106 94 115 85L111 80L116 79C106 68 90 66 80 72Z" fill="${W}"/>
${st2(46, 77, 10, 10, 4.2)}${st2(48, 86, -14, 8, 3.6)}
<ellipse cx="65" cy="47" rx="5.5" ry="3.6" fill="${W}"/><ellipse cx="95" cy="47" rx="5.5" ry="3.6" fill="${W}"/>
<path d="M74 75Q80 71 86 75Q84 80 80 81Q76 80 74 75Z" fill="#ef7584"/><path d="M80 81v3" stroke="#4a2a1c" stroke-width="1.8" stroke-linecap="round"/>
<path d="M70 85h.1M67 81h.1M90 85h.1M93 81h.1" stroke="#9a7864" stroke-width="2.2" stroke-linecap="round"/>
<g class="b-eyes"><ellipse cx="66" cy="61" rx="7.5" ry="9" fill="#2c1a0e"/><ellipse cx="94" cy="61" rx="7.5" ry="9" fill="#2c1a0e"/><circle cx="69" cy="57.5" r="2.8" fill="#fff"/><circle cx="97" cy="57.5" r="2.8" fill="#fff"/><circle cx="64" cy="64" r="1.2" fill="#fff"/><circle cx="92" cy="64" r="1.2" fill="#fff"/></g>
<path class="b-zz" d="M59 62q7 6 14 0M87 62q7 6 14 0" stroke="#2c1a0e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g class="b-sad"><path d="M58 50L70 46M102 50L90 46" stroke="${K}" stroke-width="3" stroke-linecap="round"/><path d="M73 91Q80 86 87 91" stroke="#4a2a1c" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path class="b-tear" d="M58 70q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>
<g class="b-happy"><path d="M73 85Q76.5 90 80 86Q83.5 90 87 85" stroke="#4a2a1c" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="57" cy="76" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/><ellipse cx="103" cy="76" rx="6" ry="3.5" fill="#ff8fab" opacity=".7"/></g>
</g>
</g>`;
}

export const face = () => `<circle cx="21" cy="24" r="15" fill="${K}"/><circle cx="23" cy="26.5" r="10" fill="${O}"/><circle cx="24" cy="28" r="5.5" fill="${W}"/><circle cx="79" cy="24" r="15" fill="${K}"/><circle cx="77" cy="26.5" r="10" fill="${O}"/><circle cx="76" cy="28" r="5.5" fill="${W}"/>
<circle cx="50" cy="55" r="40" fill="${O}"/>${st(50, 15.5, 90, 15, 8)}${st(38.5, 17.5, 72, 12, 6.5)}${st(61.5, 17.5, 108, 12, 6.5)}${st(10.5, 44, 12, 13, 7)}${st(89.5, 44, 168, 13, 7)}
<path d="M50 64C38 57 20 59 9 72L15 73L10 79C20 89 38 91 50 85C62 91 80 89 90 79L85 73L91 72C80 59 62 57 50 64Z" fill="${W}"/>${st(10, 70, 8, 12, 5.5)}${st(90, 70, 172, 12, 5.5)}
<ellipse cx="35" cy="37" rx="6.5" ry="4.2" fill="${W}"/><ellipse cx="65" cy="37" rx="6.5" ry="4.2" fill="${W}"/>
<ellipse cx="35" cy="52" rx="7.5" ry="9" fill="#2c1a0e"/><ellipse cx="65" cy="52" rx="7.5" ry="9" fill="#2c1a0e"/><circle cx="38" cy="48.5" r="2.8" fill="#fff"/><circle cx="68" cy="48.5" r="2.8" fill="#fff"/>
<path d="M43 67Q50 62 57 67Q55 73 50 74Q45 73 43 67Z" fill="#ef7584"/><path d="M42 79Q46 84 50 80Q54 84 58 79" stroke="#4a2a1c" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
