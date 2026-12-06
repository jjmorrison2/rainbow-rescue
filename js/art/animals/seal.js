/* Baby harp seal: fluffy cream-white pup resting on its belly, head raised and turned up-right
   so a ball can balance on its nose. Lavender-gray outline so it shows on ice and snow. */
const F = '#fbf9f4', SH = '#e7e1f0', OL = 'stroke="#c3b8d6" stroke-width="2.6" stroke-linejoin="round"';
const EYE = '#1b1622', INK = '#5a4b66';
export const nose = { x: 119, y: 67 };

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby seal ${state}"${id ? ` id="${id}"` : ''}>
<path d="M38 139C26 128 11 124 6 131C10 137 16 141 23 144C15 148 10 154 15 158C25 158 33 154 40 150Z" fill="${SH}" ${OL}/><path d="M13 133l10 6M15 155l9-7" stroke="#c3b8d6" stroke-width="2" stroke-linecap="round"/>
<path d="M30 146C26 122 40 104 58 98L110 92C122 102 127 126 123 146Q121 154 111 154H42Q31 154 30 146Z" fill="${F}" ${OL}/>
<path d="M36 142C40 132 50 128 62 130C54 136 50 144 52 152H42Q36 151 36 142Z" fill="${SH}"/>
<ellipse cx="90" cy="148" rx="15" ry="6.5" transform="rotate(-10 90 148)" fill="${SH}" ${OL}/><path d="M80 147l-2 4M85 148l-1 4" stroke="#c3b8d6" stroke-width="2" stroke-linecap="round"/>
<circle cx="84" cy="70" r="37" fill="${F}" ${OL}/>
<path d="M72 35Q74 25 82 31Q86 22 93 33" fill="${F}" ${OL} stroke-linecap="round"/>
<g class="b-happy"><ellipse cx="56" cy="84" rx="7" ry="4" fill="#ff8fab" opacity=".6"/><ellipse cx="97" cy="87" rx="5" ry="3.5" fill="#ff8fab" opacity=".6"/></g>
<ellipse cx="113" cy="80" rx="14" ry="11" transform="rotate(-22 113 80)" fill="${F}" ${OL}/>
<path d="M119 74Q116 82 110 88" stroke="#c3b8d6" stroke-width="2" fill="none" stroke-linecap="round"/>
<g fill="#9b8fb0"><circle cx="105" cy="81" r="1.3"/><circle cx="108" cy="85" r="1.3"/><circle cx="109" cy="79" r="1.3"/><circle cx="121" cy="80" r="1.3"/><circle cx="124" cy="76" r="1.3"/><circle cx="117" cy="84" r="1.3"/></g>
<path d="M126 80l11 1M125 85l10 5M100 88l-9 4" stroke="#c3b8d6" stroke-width="1.6" stroke-linecap="round"/>
<ellipse cx="119" cy="71" rx="6" ry="4.2" transform="rotate(-22 119 71)" fill="#3a2f3f"/><circle cx="117" cy="70" r="1.3" fill="#fff"/>
<g class="b-eyes"><ellipse cx="70" cy="64" rx="10.5" ry="12.5" fill="${EYE}"/><ellipse cx="96" cy="60" rx="9" ry="11" fill="${EYE}"/><circle cx="74" cy="59" r="4.2" fill="#fff"/><circle cx="99.5" cy="55" r="3.6" fill="#fff"/><circle cx="66.5" cy="69" r="1.8" fill="#fff"/><circle cx="93" cy="64.5" r="1.5" fill="#fff"/></g>
<path class="b-zz" d="M60 65q10 8 20 0M87 61q9 7 18 0" stroke="${EYE}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<g class="b-sad"><path d="M59 49L73 44M89 43L102 47" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M104 93Q109 88 115 91" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path class="b-tear" d="M62 79q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>
<path class="b-happy" d="M105 87Q109 93 113 89Q118 93 121 87" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</g>`;
}

export const face = () => `<circle cx="50" cy="54" r="42" fill="${F}" stroke="#c3b8d6" stroke-width="3"/><path d="M40 14Q43 4 50 10Q55 2 61 13" fill="${F}" stroke="#c3b8d6" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="22" cy="70" rx="7" ry="4.5" fill="#ff8fab" opacity=".6"/><ellipse cx="78" cy="70" rx="7" ry="4.5" fill="#ff8fab" opacity=".6"/><ellipse cx="42" cy="73" rx="10" ry="8" fill="${F}" stroke="#c3b8d6" stroke-width="2.4"/><ellipse cx="58" cy="73" rx="10" ry="8" fill="${F}" stroke="#c3b8d6" stroke-width="2.4"/><g fill="#9b8fb0"><circle cx="38" cy="73" r="1.5"/><circle cx="43" cy="77" r="1.5"/><circle cx="62" cy="73" r="1.5"/><circle cx="57" cy="77" r="1.5"/></g><path d="M44 64Q50 60 56 64Q55 69 50 70Q45 69 44 64Z" fill="#3a2f3f"/><ellipse cx="32" cy="49" rx="11" ry="13" fill="${EYE}"/><ellipse cx="68" cy="49" rx="11" ry="13" fill="${EYE}"/><circle cx="36" cy="44" r="4.4" fill="#fff"/><circle cx="72" cy="44" r="4.4" fill="#fff"/><circle cx="28.5" cy="54" r="2" fill="#fff"/><circle cx="64.5" cy="54" r="2" fill="#fff"/><path d="M44 81Q47 85 50 82Q53 85 56 81" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
