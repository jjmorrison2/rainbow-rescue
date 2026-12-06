/* Baby wolf: gray fluffy pup, big pointy ears (pink inside), pale muzzle/chest, cheek fur tufts, bushy tail. */
const G = '#9ea8bb', GD = '#7a8499', L = '#eef1f6', P = '#ffb3c6', K = '#2a2c38';
const ear = (s) => `<g transform="translate(80 0) scale(${s} 1) translate(-80 0)"><path d="M45 53Q41 31 48 15Q63 22 77 37Z" fill="${G}"/><path d="M51 45Q49 32 52 24Q61 29 69 38Z" fill="${P}"/></g>`;
const tuft = (s) => `<path transform="translate(80 0) scale(${s} 1) translate(-80 0)" d="M48 58L36 66L46 70L37 79L49 79L44 89L60 86Z" fill="${G}"/>`;

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby wolf ${state}"${id ? ` id="${id}"` : ''}>
<path d="M104 141C122 147 140 141 145 126L150 123L146 117C148 108 145 98 140 86C134 94 130 102 130 110C128 120 118 125 104 125Z" fill="${G}"/><path d="M147 106C146 99 143 92 140 86C135 92 132 99 131 106Q139 101 147 106Z" fill="${GD}"/>
<ellipse cx="80" cy="120" rx="34" ry="31" fill="${G}"/>
<path d="M62 106L68 100L74 106L80 99L86 106L92 100L98 106C100 126 94 148 80 148C66 148 60 126 62 106Z" fill="${L}"/>
<ellipse cx="64" cy="148" rx="13" ry="8.5" fill="#aeb7c8"/><ellipse cx="96" cy="148" rx="13" ry="8.5" fill="#aeb7c8"/><path d="M59 151v-5M65 152v-6M91 151v-5M97 152v-6" stroke="${GD}" stroke-width="2" stroke-linecap="round"/>
<g transform="translate(80 62) scale(1.17) translate(-80 -64)">
${ear(1)}${ear(-1)}${tuft(1)}${tuft(-1)}
<circle cx="80" cy="64" r="35" fill="${G}"/>
<path d="M45 72C54 66 64 72 72 72C76 68 84 68 88 72C96 72 106 66 115 72L119 80L112 81L116 89L107 88C100 97 90 101 80 101C70 101 60 97 53 88L44 89L48 81L41 80Z" fill="${L}"/>
<path d="M72 74Q80 69 88 74Q86 80 80 81Q74 80 72 74Z" fill="${K}"/><circle cx="77" cy="73.5" r="1.3" fill="#fff"/><path d="M80 81v4" stroke="${GD}" stroke-width="2" stroke-linecap="round"/>
<g class="b-eyes"><ellipse cx="66" cy="61" rx="7.5" ry="9" fill="#22202c"/><ellipse cx="94" cy="61" rx="7.5" ry="9" fill="#22202c"/><circle cx="69" cy="57.5" r="2.8" fill="#fff"/><circle cx="97" cy="57.5" r="2.8" fill="#fff"/><circle cx="64" cy="64" r="1.2" fill="#fff"/><circle cx="92" cy="64" r="1.2" fill="#fff"/></g>
<path class="b-zz" d="M59 62q7 6 14 0M87 62q7 6 14 0" stroke="#22202c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g class="b-sad"><path d="M58 50L70 46M102 50L90 46" stroke="#4b5266" stroke-width="3" stroke-linecap="round"/><path d="M73 91Q80 86 87 91" stroke="#4b5266" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
<path class="b-tear" d="M60 71q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>
<g class="b-happy"><path d="M73 86Q76.5 91 80 87Q83.5 91 87 86" stroke="#4b5266" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="56" cy="79" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/><ellipse cx="104" cy="79" rx="6" ry="3.5" fill="#ff8fab" opacity=".6"/></g>
</g>
</g>`;
}

export const face = () => `<path d="M14 50Q8 18 16 2Q34 12 46 26ZM86 50Q92 18 84 2Q66 12 54 26Z" fill="${G}"/><path d="M21 40Q18 22 21 12Q32 20 39 29ZM79 40Q82 22 79 12Q68 20 61 29Z" fill="${P}"/><circle cx="50" cy="56" r="40" fill="${G}"/><path d="M13 64C24 58 34 64 42 64C46 60 54 60 58 64C66 64 76 58 87 64L92 73L84 74L88 83L78 82C70 92 60 96 50 96C40 96 30 92 22 82L12 83L16 74L8 73Z" fill="${L}"/><path d="M42 66Q50 61 58 66Q56 72 50 73Q44 72 42 66Z" fill="${K}"/><ellipse cx="34" cy="52" rx="7.5" ry="9" fill="#22202c"/><ellipse cx="66" cy="52" rx="7.5" ry="9" fill="#22202c"/><circle cx="37" cy="48.5" r="2.8" fill="#fff"/><circle cx="69" cy="48.5" r="2.8" fill="#fff"/><path d="M42 80Q46 85 50 81Q54 85 58 80" stroke="#4b5266" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
