/* The "Party" sticker earned at the castle party. */
import { RB, starPath } from './common.js';
export function sticker() {
  let s = `<circle cx="50" cy="50" r="48" fill="#fff"/><circle cx="50" cy="50" r="43" fill="#ff6fb0"/>`;
  s += RB.map((c, i) => `<path d="M${20 + i * 2} 62a${30 - i * 2} ${30 - i * 2} 0 0 1 ${60 - i * 4} 0" stroke="${c}" stroke-width="2.6" fill="none"/>`).join('');
  s += `<path d="${starPath(50, 38, 15)}" fill="#ffd93d" stroke="#f5a623" stroke-width="1.5" stroke-linejoin="round"/>`;
  s += `<text x="50" y="80" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="17" fill="#fff">Party</text>`;
  return `<svg viewBox="0 0 100 100">${s}</svg>`;
}
