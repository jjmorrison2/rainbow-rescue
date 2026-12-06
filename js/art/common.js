/* Shared art bits: colours and small shapes used everywhere. */
export const RB = ['#ff5a5f', '#ff9f43', '#ffd93d', '#6bcb77', '#4d96ff', '#9b5de5'];
export const RB_NAMES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
export const HEART = 'M0 8C-12 0-9-9-3-7.5C-1.3-7-.4-5.6 0-4.6C.4-5.6 1.3-7 3-7.5C9-9 12 0 0 8Z';
export const STAR = '<svg viewBox="0 0 40 40"><path d="M20 2l5.3 11.2 12.2 1.5-9 8.4 2.4 12.1L20 29.3 9.1 35.2l2.4-12.1-9-8.4 12.2-1.5z" fill="#ffd93d" stroke="#f5a623" stroke-width="2" stroke-linejoin="round"/><circle cx="15" cy="16" r="2.5" fill="#fff" opacity=".8"/></svg>';
export function starPath(x, y, r, inner = .45) {
  let p = '';
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * inner : r;
    p += (k ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
  }
  return p + 'Z';
}
/* A tiny seeded random, so scenery looks the same every visit. */
export function seeded(seed) { return () => (seed = (seed * 9301 + 49297) % 233280) / 233280; }
