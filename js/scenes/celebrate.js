/* Celebration overlay (SPEC §6.7): rays, confetti, "You rescued the baby {animal}!".
   The button reads "Name me!" after a first rescue and "Go home" on replays. */
import { $, go, has, markRescued, babyVars, say, SFX, save } from '../core.js';
import { ART } from '../art/animals/index.js';
import { castleArt } from '../art/scenes.js';
import { confetti } from '../helpers/fx.js';

const TAG = '<svg viewBox="0 0 52 52"><path d="M6 20l14-14h20a6 6 0 0 1 6 6v20L32 46a4 4 0 0 1-6 0L6 26a4 4 0 0 1 0-6z" fill="#fff"/><circle cx="36" cy="16" r="4" fill="#ff6fb0"/><path d="M18 30l8-8M22 34l8-8" stroke="#ff6fb0" stroke-width="3" stroke-linecap="round"/></svg>';

export function celebrate(id, bodyOpts = {}) {
  const first = !has(id);
  markRescued(id);
  const V = babyVars(id), naming = first || !save.names[id];
  const y = $('#yay');
  $('#yayPic').innerHTML = `<svg viewBox="0 0 160 160">${ART[id].body('happy', '', bodyOpts)}</svg>`;
  $('#yayText').textContent = `You rescued ${V.baby}!`;
  $('#yayLabel').textContent = naming ? 'Name me!' : 'Go home';
  $('#yayIcon').innerHTML = naming ? TAG : `<svg viewBox="0 -16 200 216">${castleArt()}</svg>`;
  y.dataset.id = id; y.dataset.mode = naming ? 'name' : 'home';
  y.classList.add('on'); SFX.fanfare(); confetti($('#confetti'));
  say(['yay', naming ? 'yay_name' : 'yay_home'], V, { queue: true });
}

$('#yayGo').addEventListener('click', () => {
  const y = $('#yay'), id = y.dataset.id;
  SFX.sparkle();
  if (y.dataset.mode === 'name') go('naming', { id }, { instant: true });   // instant, so the tap can open the keyboard
  else go('castle', { sel: id });
});
