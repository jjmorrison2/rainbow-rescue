/* Baby jaguar. Rosettes WITH a centre dot (the leopard has none). */
const ros = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e3901f" stroke="#5b3216" stroke-width="2.4" stroke-dasharray="${(r * 1.4).toFixed(1)} ${(r * .7).toFixed(1)}"/><circle cx="${x}" cy="${y}" r="${(r * .32).toFixed(1)}" fill="#5b3216"/>`;

export function body(state = '', id = '') {
  return `<g class="baby jaguar ${state}"${id ? ` id="${id}"` : ''}>
<path d="M110 136C140 136 150 110 136 96" stroke="#f2a93b" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M139 103C141 99 139 97 136 96" stroke="#5b3216" stroke-width="11" fill="none" stroke-linecap="round"/>
<ellipse cx="80" cy="120" rx="34" ry="31" fill="#f2a93b"/><ellipse cx="80" cy="128" rx="19" ry="21" fill="#fde7bd"/>
${ros(55, 112, 6)}${ros(105, 110, 6)}${ros(57, 133, 5)}${ros(103, 133, 5)}
<ellipse cx="64" cy="148" rx="13" ry="8.5" fill="#f6b54e"/><ellipse cx="96" cy="148" rx="13" ry="8.5" fill="#f6b54e"/><path d="M59 151v-5M65 152v-6M91 151v-5M97 152v-6" stroke="#c97f1c" stroke-width="2" stroke-linecap="round"/>
<g transform="translate(80 62) scale(1.17) translate(-80 -64)">
<circle cx="51" cy="34" r="12" fill="#f2a93b"/><circle cx="51" cy="35" r="6" fill="#5b3216"/><circle cx="109" cy="34" r="12" fill="#f2a93b"/><circle cx="109" cy="35" r="6" fill="#5b3216"/>
<circle cx="80" cy="64" r="35" fill="#f2a93b"/>
${ros(80, 38, 5)}<circle cx="63" cy="41" r="2.6" fill="#5b3216"/><circle cx="97" cy="41" r="2.6" fill="#5b3216"/><circle cx="50" cy="62" r="2.8" fill="#5b3216"/><circle cx="110" cy="62" r="2.8" fill="#5b3216"/>
<ellipse cx="80" cy="81" rx="18" ry="12" fill="#fff3dd"/><path d="M74 74Q80 70 86 74Q84 79 80 80Q76 79 74 74Z" fill="#6b3a1e"/>
<path d="M62 80H51M62 85l-10 4M98 80h11M98 85l10 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
<g class="b-eyes"><ellipse cx="66" cy="61" rx="7.5" ry="9" fill="#2c1a0e"/><ellipse cx="94" cy="61" rx="7.5" ry="9" fill="#2c1a0e"/><circle cx="69" cy="57.5" r="2.8" fill="#fff"/><circle cx="97" cy="57.5" r="2.8" fill="#fff"/><circle cx="64" cy="64" r="1.2" fill="#fff"/><circle cx="92" cy="64" r="1.2" fill="#fff"/></g>
<path class="b-zz" d="M59 62q7 6 14 0M87 62q7 6 14 0" stroke="#2c1a0e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g class="b-sad"><path d="M58 50L70 46M102 50L90 46" stroke="#5b3216" stroke-width="3" stroke-linecap="round"/><path d="M73 90Q80 85 87 90" stroke="#6b3a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path class="b-tear" d="M60 71q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>
<g class="b-happy"><path d="M73 85Q76.5 90 80 86Q83.5 90 87 85" stroke="#6b3a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="56" cy="77" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/><ellipse cx="104" cy="77" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/></g>
</g>
</g>`;
}

export const face = () => `<circle cx="22" cy="24" r="14" fill="#f2a93b"/><circle cx="22" cy="25" r="7" fill="#5b3216"/><circle cx="78" cy="24" r="14" fill="#f2a93b"/><circle cx="78" cy="25" r="7" fill="#5b3216"/><circle cx="50" cy="55" r="40" fill="#f2a93b"/><circle cx="50" cy="26" r="5" fill="#e3901f" stroke="#5b3216" stroke-width="2" stroke-dasharray="7 3.5"/><circle cx="50" cy="26" r="1.6" fill="#5b3216"/><circle cx="24" cy="52" r="3.5" fill="#5b3216"/><circle cx="76" cy="52" r="3.5" fill="#5b3216"/><ellipse cx="50" cy="74" rx="20" ry="14" fill="#fff3dd"/><path d="M43 66Q50 62 57 66Q55 72 50 73Q45 72 43 66Z" fill="#6b3a1e"/><ellipse cx="35" cy="51" rx="7" ry="8.5" fill="#2c1a0e"/><ellipse cx="65" cy="51" rx="7" ry="8.5" fill="#2c1a0e"/><circle cx="37.5" cy="47.5" r="2.6" fill="#fff"/><circle cx="67.5" cy="47.5" r="2.6" fill="#fff"/><path d="M42 79Q46 84 50 80Q54 84 58 79" stroke="#6b3a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
