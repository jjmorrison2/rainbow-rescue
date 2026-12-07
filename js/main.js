/* Boot: registers the scenes, wires the shared controls, and draws the title screen. */
import { $, G, ENTER, LEAVE, go, audio, say, sayAgain, SFX, save, persist, nextLevel, babyVars, shush, unlockSpeech, suspendAudio } from './core.js';
import { LEVELS } from './levels.js';
import { riderSVG } from './art/rider.js';
import { castleIcon } from './art/scenes.js';
import { enterMap, layoutMap, mapOpts } from './scenes/map.js';
import { enterFly, leaveFly, sizeFly } from './scenes/fly.js';
import { enterLevel, layoutLevel } from './scenes/level.js';
import { enterNaming } from './scenes/naming.js';
import { enterCastle } from './scenes/castle.js';
import { enterParty } from './scenes/party.js';
import { loadRecordings } from './scenes/grownup.js';

Object.assign(ENTER, { map: enterMap, fly: enterFly, level: enterLevel, naming: enterNaming, castle: enterCastle, party: enterParty });
LEAVE.fly = leaveFly;

document.getElementById('stage').addEventListener('pointerdown', () => audio(), { passive: true });
$('#play').addEventListener('click', () => {
  audio(); SFX.sparkle(); mapOpts.quiet = true;
  const nl = nextLevel();
  unlockSpeech();                  // iOS: the phone's voice must first speak inside a tap, even when a clip plays
  say(nl ? ['hi', ['map_next', babyVars(nl.id)]] : ['hi', 'hi_where']);
  go('map');
});
document.body.classList.add('ready');   // the Play button lights up now that it works
$('#btnMap').addEventListener('click', () => { SFX.pop(); go('map'); });
$('#btnHome').innerHTML = castleIcon();
$('#btnHome').addEventListener('click', () => { SFX.pop(); go('castle'); });
$('#btnSay').addEventListener('click', () => sayAgain());
window.addEventListener('resize', () => { layoutLevel(); layoutMap(); if (G.cur === 'fly') sizeFly(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { shush(); suspendAudio(); } });

const R = riderSVG();
$('#heroRider').innerHTML = R; $('#mapRider').innerHTML = R; $('#flyRider').innerHTML = R;
loadRecordings();

/* Test hooks, only with ?debug in the URL */
if (G.debug) {
  window.__game = {
    G, go, save, LEVELS,
    /* Jump to level n: the levels before it count as rescued and named. */
    setLevel(n) {
      save.rescued = LEVELS.slice(0, n - 1).map(l => l.id);
      save.names = Object.fromEntries(save.rescued.map(id => [id, babyVars(id).name]));
      save.unlocked = Math.min(n, LEVELS.length); save.seenUnlock = save.unlocked; persist();
    },
  };
}
