/* Princess Rainbow riding Magical. Drawn in a 240×200 box, facing right.
   The horn tip is at (216, 6). A rescued baby rides at BACK (behind the princess). */
import { RB } from './common.js';

export const HORN = { x: 216, y: 6 };
export const BACK = 'translate(21 14) scale(.56)';
const WING = 'M108 104C100 66 82 40 46 24C56 40 56 52 62 62C50 60 42 66 36 76C52 78 62 86 72 98C60 98 54 104 50 112C70 110 88 112 108 104Z';

export function rider(passenger = '') {
  const tail = ['M58 112C30 100 22 130 10 150', 'M58 116C34 110 30 140 20 160', 'M58 120C38 120 38 150 32 168', 'M58 124C44 130 46 158 46 172', 'M58 128C50 140 56 164 60 174', 'M60 130C58 148 68 166 76 172'];
  const mane = ['M186 40C172 42 166 58 160 72', 'M180 45C167 52 160 68 152 82', 'M175 52C162 62 154 78 146 90', 'M171 60C158 72 150 87 140 98', 'M167 68C155 82 146 95 134 104', 'M163 78C151 92 141 103 128 109'];
  const st = (ds, w) => ds.map((d, i) => `<path d="${d}" stroke="${RB[i]}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`).join('');
  return `<g class="r-bob">
<g class="r-tail">${st(tail, 9)}</g>
<g transform="translate(12 -10)"><g class="r-wing r-wing2"><path d="${WING}" fill="url(#gWing2)"/></g></g>
<path d="M88 142q-8 12 4 22M140 140q12 10 2 24" stroke="#ddd5ec" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M56 122C56 100 82 92 110 92C122 92 132 94 138 96C150 82 162 64 176 52L200 72C192 88 182 104 172 118C170 140 146 154 110 154C80 154 56 144 56 122Z" fill="url(#gBody)" stroke="#d6cdea" stroke-width="2" stroke-linejoin="round"/>
<path d="M170 58C170 42 186 36 198 40C210 44 214 56 222 64C230 72 226 86 214 86C204 86 196 82 188 80C176 78 170 70 170 58Z" fill="#fff" stroke="#d6cdea" stroke-width="2"/>
<path d="M179 46L183 25L193 41Z" fill="#fff" stroke="#d6cdea" stroke-width="2" stroke-linejoin="round"/><path d="M182 41L184 31L189 40Z" fill="#ffc6e0"/>
${st(mane, 8)}
<path d="M196 42L216 6L206 46Z" fill="url(#gHorn)" stroke="#e0b23a" stroke-width="1.5" stroke-linejoin="round"/><path d="M199 36l8-2M202 28l7-2M205 20l6-2" stroke="#e0b23a" stroke-width="1.5" stroke-linecap="round"/>
<ellipse cx="197" cy="61" rx="5" ry="6.5" fill="#3b2a4a"/><circle cx="199" cy="58.5" r="2" fill="#fff"/><path d="M192 55l-4-3M194 53l-2-4" stroke="#3b2a4a" stroke-width="1.6" stroke-linecap="round"/>
<ellipse cx="206" cy="73" rx="5" ry="3" fill="#ffc0d9"/><circle cx="220" cy="73" r="1.7" fill="#c9bfdc"/><path d="M209 81q6 4 11 0" stroke="#c9bfdc" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M86 146q-12 10-4 24M158 142q16 6 12 22" stroke="#d6cdea" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M86 146q-12 10-4 24M158 142q16 6 12 22" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round"/>
<circle cx="82" cy="170" r="5" fill="#c7b6ea"/><circle cx="170" cy="164" r="5" fill="#c7b6ea"/>
<g class="r-wing"><path d="${WING}" fill="url(#gWing)"/><path d="M62 62C76 70 90 84 100 100M72 98C84 100 96 102 104 104" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/></g>
<g class="r-back">${passenger ? `<g transform="${BACK}">${passenger}</g>` : ''}</g>
<g class="r-girl">
<circle cx="111" cy="50" r="15.5" fill="#f2cf6b"/>
<path d="M101 90C92 104 88 118 90 128C104 132 126 132 140 126C138 114 132 100 127 90Z" fill="url(#gSkirt)"/>
<path d="M103 92C102 82 104 72 110 68L120 68C125 72 127 82 126 92Z" fill="#c77dff"/>
<g class="r-braid" fill="#f2cf6b" stroke="#d6a93e" stroke-width="1.2"><ellipse cx="100" cy="62" rx="5.6" ry="7" transform="rotate(14 100 62)"/><ellipse cx="98.5" cy="73" rx="5.3" ry="6.8" transform="rotate(-12 98.5 73)"/><ellipse cx="97" cy="84" rx="5" ry="6.6" transform="rotate(14 97 84)"/><ellipse cx="95.8" cy="95" rx="4.8" ry="6.4" transform="rotate(-12 95.8 95)"/><ellipse cx="94.8" cy="105.5" rx="4.5" ry="6" transform="rotate(14 94.8 105.5)"/><path d="M94.5 113l-5 9h10z"/></g>
<path d="M94.5 112.5l-6.5-4.5v9zM94.5 112.5l6.5-4.5v9z" fill="#ff6fb0"/><circle cx="94.5" cy="112.5" r="2.2" fill="#ff6fb0"/>
<path d="M122 75Q134 82 146 86" stroke="#f3c9a6" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="122" cy="74" r="6" fill="#ffc8e6"/>
<circle cx="114" cy="53" r="14" fill="#f3c9a6"/>
<path d="M100 53C99 38 112 33 122 36C128 38 130 44 129 50C122 44 110 44 100 53Z" fill="#f2cf6b"/><path d="M106 40C111 37 117 37 121 39" stroke="#fff3c4" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M103 40L105 29L110 35L114 25L118 35L123 29L125 40Z" fill="#ffd93d" stroke="#e0b23a" stroke-width="1" stroke-linejoin="round"/><circle cx="114" cy="34" r="2" fill="#ff5a5f"/><circle cx="107.5" cy="37" r="1.4" fill="#4d96ff"/><circle cx="120.5" cy="37" r="1.4" fill="#6bcb77"/>
<circle cx="110" cy="54" r="1.9" fill="#3b2a4a"/><circle cx="119" cy="54" r="1.9" fill="#3b2a4a"/><circle cx="106.5" cy="59" r="2.6" fill="#ffb3c1" opacity=".8"/><circle cx="122.5" cy="59" r="2.6" fill="#ffb3c1" opacity=".8"/>
<path d="M111 60q4 3.5 8 0" stroke="#c0675a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
</g></g>`;
}
export const riderSVG = (passenger = '') => `<svg viewBox="0 0 240 200">${rider(passenger)}</svg>`;
