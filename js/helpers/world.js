/* A level is one tall SVG world, 400 units wide, scaled to the screen width (capped at 0.62 × height),
   with a camera that moves it with translateY (never scrolling). */
import { $, clamp, tween, SFX } from '../core.js';
import { rider, HORN } from '../art/rider.js';

export function makeWorld(h, bg) {
  const sc = $('#level'), svg = $('#world');
  sc.style.background = bg || '#2e8b56';
  svg.setAttribute('viewBox', `0 0 400 ${h}`);
  const W = {
    h, s: 1, vh: 800, cam: 0,
    layout() {
      const Wd = sc.clientWidth, H = sc.clientHeight, ww = Math.min(Wd, H * .62);
      W.s = ww / 400; W.vh = H / W.s;
      svg.style.width = ww + 'px'; svg.style.height = h * W.s + 'px'; svg.style.left = (Wd - ww) / 2 + 'px';
      W.setCam(W.cam);
    },
    setCam(c) { W.cam = clamp(c, 0, Math.max(0, h - W.vh)); svg.style.transform = `translateY(${(-W.cam * W.s).toFixed(2)}px)`; },
    /* camera position that puts world y at this fraction of the screen height */
    camFor: (y, frac = .6) => y - W.vh * frac,
    /* The world rows a tap can use: below the top buttons (about 80px) and above the caption (about 92px). */
    clear: () => { const t = 80 / W.s, b = 92 / W.s; return { top: W.cam + t, bottom: W.cam + W.vh - b, t, u: W.vh - t - b }; },
    /* camera that centres the band y0..y1 in the clear rows */
    band: (y0, y1) => { const { t, u } = W.clear(); return (y0 + y1) / 2 - t - u / 2; },
    /* the smallest camera move that brings y0..y1 into the clear rows (the top wins if it can't all fit) */
    reveal(y0, y1) {
      const { top, bottom } = W.clear();
      if (y1 > bottom) return W.cam + Math.min(y1 - bottom, y0 - top);
      if (y0 < top) return W.cam - (top - y0);
      return W.cam;
    },
    panTo(c, ms, done) { const from = W.cam; tween(ms, p => W.setCam(from + (c - from) * p), done); },
  };
  return W;
}

/* Princess Rainbow on Magical inside the world. (x, y) is the middle of the 240×200 rider box. */
export function makeMag(g, x, y, k = .75) {
  const M = {
    x, y, k, g,
    place(nx, ny) { M.x = nx; M.y = ny; g.setAttribute('transform', `translate(${(nx - 120 * M.k).toFixed(1)} ${(ny - 100 * M.k).toFixed(1)}) scale(${M.k})`); },
    horn: () => ({ x: M.x + (HORN.x - 120) * M.k, y: M.y + (HORN.y - 100) * M.k }),
    flyTo(nx, ny, ms, done, onStep) {
      const fx = M.x, fy = M.y; SFX.flap();
      tween(ms, p => { M.place(fx + (nx - fx) * p, fy + (ny - fy) * p); if (onStep) onStep(M.y); }, done);
    },
    carry(markup) { g.querySelector('.r-back').innerHTML = `<g transform="translate(21 14) scale(.56)">${markup}</g>`; },
  };
  g.innerHTML = rider();
  M.place(x, y);
  return M;
}
