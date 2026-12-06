/* Baby panda: round white cub with black eye patches (shiny eyes inside), black ears, arms and legs. */
const W = '#fbf9f6', O = '#d9d1de', B = '#2f2a33', E = '#0c090d';
const foot = x => `<ellipse cx="${x}" cy="146" rx="14" ry="10" fill="${B}"/><ellipse cx="${x}" cy="148.5" rx="6" ry="4.5" fill="#75697a"/><circle cx="${x - 7}" cy="141.5" r="2.2" fill="#75697a"/><circle cx="${x}" cy="139.5" r="2.2" fill="#75697a"/><circle cx="${x + 7}" cy="141.5" r="2.2" fill="#75697a"/>`;

/* Head drawn in the 160 box. face=true gives the happy, class-free icon version. */
function head(face) {
  const g = (cls, s, show) => face ? (show ? s : '') : `<g class="${cls}">${s}</g>`;
  return `<circle cx="49" cy="30" r="13" fill="${B}"/><circle cx="111" cy="30" r="13" fill="${B}"/>
<circle cx="80" cy="62" r="41" fill="${W}" stroke="${O}" stroke-width="2.5"/>
<ellipse cx="64" cy="63" rx="12.5" ry="16" fill="${B}" transform="rotate(32 64 63)"/><ellipse cx="96" cy="63" rx="12.5" ry="16" fill="${B}" transform="rotate(-32 96 63)"/>
${g('b-eyes', `<ellipse cx="66" cy="60" rx="7" ry="8.5" fill="${E}" stroke="#fff" stroke-width="1.4"/><ellipse cx="94" cy="60" rx="7" ry="8.5" fill="${E}" stroke="#fff" stroke-width="1.4"/><circle cx="69" cy="56.5" r="2.9" fill="#fff"/><circle cx="97" cy="56.5" r="2.9" fill="#fff"/><circle cx="64" cy="63.5" r="1.3" fill="#fff"/><circle cx="92" cy="63.5" r="1.3" fill="#fff"/>`, 1)}
${face ? '' : `<path class="b-zz" d="M59 61q7 6 14 0M87 61q7 6 14 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
<path d="M73 76Q80 72 87 76Q85 81 80 82Q75 81 73 76Z" fill="${B}"/><path d="M80 81V85" stroke="${B}" stroke-width="2.2" stroke-linecap="round"/>
${g('b-sad', `<path d="M53 45L65 40M107 45L95 40" stroke="${B}" stroke-width="3" stroke-linecap="round"/><path d="M73 91Q80 86 87 91" stroke="${B}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)}
${face ? '' : `<path class="b-tear" d="M57 73q-5 9 0 12q5-3 0-12Z" fill="#7fd0ff"/>`}
${g('b-happy', `<path d="M72 85Q76 90 80 85Q84 90 88 85" stroke="${B}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="51" cy="84" rx="6.5" ry="3.8" fill="#ff8fab" opacity=".6"/><ellipse cx="109" cy="84" rx="6.5" ry="3.8" fill="#ff8fab" opacity=".6"/>`, 1)}`;
}

export function body(state = '', id = '', opts = {}) {
  return `<g class="baby panda ${state}"${id ? ` id="${id}"` : ''}>
<ellipse cx="80" cy="121" rx="33" ry="30" fill="${W}" stroke="${O}" stroke-width="2.5"/>
<path d="M50 106Q80 92 110 106" stroke="${B}" stroke-width="16" fill="none" stroke-linecap="round"/>
<path d="M53 102C45 114 50 126 63 129M107 102C115 114 110 126 97 129" stroke="${B}" stroke-width="15" fill="none" stroke-linecap="round"/>
${foot(63)}${foot(97)}
${head(false)}
</g>`;
}

export const face = () => `<g transform="translate(50 54) scale(1.08) translate(-80 -62)">${head(true)}</g>`;
