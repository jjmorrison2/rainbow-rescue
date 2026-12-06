/* Baby leopard. Paler golden coat; rosettes are open broken rings with NO centre dot (the jaguar has one).
   Small solid spots on the head and legs, white muzzle, pink nose, tail curls on the LEFT. */
const C = '#f6d178', D = '#4d2f16', M = '#fffaf0';
const ros = (x, y, r) => { const s = 2 * Math.PI * r / 4; return `<circle cx="${x}" cy="${y}" r="${r}" fill="#efc163" stroke="${D}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="${(s * .32).toFixed(1)} ${(s * .68).toFixed(1)}"/>`; };
const dots = (pts, r = 2.4) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${D}"/>`).join('');

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby leopard ${state}"${id ? ` id="${id}"` : ''}>
<path d="M50 136C20 136 10 110 24 96" stroke="${C}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M21 103C19 99 21 97 24 96" stroke="${D}" stroke-width="11" fill="none" stroke-linecap="round"/>${dots([[30, 131], [19, 118], [21, 108]], 2.2)}
<ellipse cx="80" cy="120" rx="34" ry="31" fill="${C}"/><ellipse cx="80" cy="128" rx="19" ry="21" fill="${M}"/>
${ros(56, 112, 6)}${ros(104, 112, 6)}${ros(55, 133, 5)}${ros(105, 133, 5)}
<ellipse cx="64" cy="148" rx="13" ry="8.5" fill="#f8da8e"/><ellipse cx="96" cy="148" rx="13" ry="8.5" fill="#f8da8e"/><path d="M59 151v-5M65 152v-6M91 151v-5M97 152v-6" stroke="#d4a845" stroke-width="2" stroke-linecap="round"/>${dots([[56, 142], [70, 141], [90, 141], [104, 142]], 1.8)}
<g transform="translate(80 62) scale(1.17) translate(-80 -64)">
<circle cx="51" cy="34" r="12" fill="${D}"/><circle cx="51" cy="35" r="8.5" fill="${C}"/><circle cx="51" cy="36" r="5" fill="#f7c2a6"/><circle cx="109" cy="34" r="12" fill="${D}"/><circle cx="109" cy="35" r="8.5" fill="${C}"/><circle cx="109" cy="36" r="5" fill="#f7c2a6"/>
<circle cx="80" cy="64" r="35" fill="${C}"/>
${dots([[80, 34], [72, 37], [88, 37], [76, 42], [84, 42], [65, 42], [95, 42]], 2.2)}${dots([[48, 60], [51, 67], [112, 60], [109, 67]], 2.4)}
<ellipse cx="80" cy="81" rx="19" ry="13" fill="${M}"/><path d="M74 74Q80 70 86 74Q84 79 80 80Q76 79 74 74Z" fill="#d07a72"/><circle cx="77.5" cy="74" r="1.2" fill="#fff"/>
<path d="M62 80H51M62 85l-10 4M98 80h11M98 85l10 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
<g class="b-eyes"><ellipse cx="66" cy="61" rx="7.5" ry="9" fill="#262c40"/><ellipse cx="94" cy="61" rx="7.5" ry="9" fill="#262c40"/><circle cx="69" cy="57.5" r="2.8" fill="#fff"/><circle cx="97" cy="57.5" r="2.8" fill="#fff"/><circle cx="64" cy="64" r="1.2" fill="#fff"/><circle cx="92" cy="64" r="1.2" fill="#fff"/></g>
<path class="b-zz" d="M59 62q7 6 14 0M87 62q7 6 14 0" stroke="#262c40" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g class="b-sad"><path d="M58 50L70 46M102 50L90 46" stroke="${D}" stroke-width="3" stroke-linecap="round"/><path d="M73 90Q80 85 87 90" stroke="#6b3a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path class="b-tear" d="M60 71q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>
<g class="b-happy"><path d="M73 85Q76.5 90 80 86Q83.5 90 87 85" stroke="#6b3a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="56" cy="77" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/><ellipse cx="104" cy="77" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/></g>
</g>
</g>`;
}

export const face = () => `<circle cx="22" cy="24" r="14" fill="${D}"/><circle cx="22" cy="25" r="10" fill="${C}"/><circle cx="22" cy="26" r="6" fill="#f7c2a6"/><circle cx="78" cy="24" r="14" fill="${D}"/><circle cx="78" cy="25" r="10" fill="${C}"/><circle cx="78" cy="26" r="6" fill="#f7c2a6"/><circle cx="50" cy="55" r="40" fill="${C}"/>${dots([[50, 22], [41, 25], [59, 25], [34, 32], [66, 32], [45, 32], [55, 32]], 2.8)}${dots([[16, 52], [20, 61], [84, 52], [80, 61]], 3)}<ellipse cx="50" cy="74" rx="21" ry="15" fill="${M}"/><path d="M43 66Q50 62 57 66Q55 72 50 73Q45 72 43 66Z" fill="#d07a72"/><ellipse cx="35" cy="51" rx="7.5" ry="9" fill="#262c40"/><ellipse cx="65" cy="51" rx="7.5" ry="9" fill="#262c40"/><circle cx="38" cy="47.5" r="2.8" fill="#fff"/><circle cx="68" cy="47.5" r="2.8" fill="#fff"/><path d="M42 79Q46 84 50 80Q54 84 58 79" stroke="#6b3a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
