/* One module per baby. Each exports body(state, id, opts) for a 160×160 box and face() for a 100×100 box. */
import * as jaguar from './jaguar.js';
import * as flamingo from './flamingo.js';
import * as panda from './panda.js';
import * as giraffe from './giraffe.js';
import * as peacock from './peacock.js';
import * as cheetah from './cheetah.js';
import * as tiger from './tiger.js';
import * as seal from './seal.js';
import * as leopard from './leopard.js';
import * as wolf from './wolf.js';

export const ART = { jaguar, flamingo, panda, giraffe, peacock, cheetah, tiger, seal, leopard, wolf };
export const bodySVG = (id, state = '', opts = {}) => `<svg viewBox="0 0 160 160">${ART[id].body(state, '', opts)}</svg>`;
export const faceSVG = id => `<svg viewBox="0 0 100 100">${ART[id].face()}</svg>`;
