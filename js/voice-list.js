/* Every line the game can say, with each baby's default words ("The baby jaguar", or "Baby Jaguar" when the
   naming was skipped), for making voice clips. Names typed by the player can't be pre-made: those lines use the
   phone's voice. tests/play.py checks that every other line spoken in a full playthrough is in this list. */
import { LINES, LETTER_SOUNDS } from './lines.js';
import { LEVELS, FOOD_WORD } from './levels.js';
import { RB_NAMES } from './art/common.js';
import { babyWords, defaultName, fill, clipId, NUMW } from './voice.js';

/* Lines that belong to one baby: its level's prefix (jag_oh), or its id at the end (play_seal). */
const PREFIX = { jag: 'jaguar', fla: 'flamingo', pan: 'panda', gir: 'giraffe', pea: 'peacock', che: 'cheetah', tig: 'tiger', seal: 'seal', leo: 'leopard', wolf: 'wolf' };
const ownerOf = key => PREFIX[key.split('_')[0]] || (LEVELS.find(l => key.endsWith('_' + l.id)) || {}).id;

const pairs = xs => xs.flatMap(a => xs.filter(b => b !== a).map(b => [a, b]));
const STARS = [1, 2, 3, 4, 5];
/* Words for the slots that aren't about the baby, line by line (they must match the say() calls). */
const SLOTS = {
  fly_go: lv => [{ place: lv.place }],
  fly_catch: lv => [{ n: NUMW[lv.stars - 1].toLowerCase() }],
  fly_done: lv => [{ n: NUMW[lv.stars - 1], place: lv.place }],
  eat: lv => [{ food: FOOD_WORD[lv.food] }],
  leo_ask: () => RB_NAMES.map(color => ({ color })),
  leo_hint: () => RB_NAMES.map(color => ({ color })),
  leo_wrong: () => pairs(RB_NAMES).map(([wrong, color]) => ({ wrong, color })),
  wolf_find: () => STARS.map(num => ({ num })),
  wolf_wrong: () => pairs(STARS).map(([wrong, num]) => ({ wrong, num })),
  letter: () => Object.entries(LETTER_SOUNDS).map(([letter, sound]) => ({ letter, sound })),
};

/* [{ id, key, text }], one per distinct set of words. Throws if a line has a slot with no words here. */
export function voiceList() {
  const out = new Map();
  for (const key of Object.keys(LINES)) {
    const owner = ownerOf(key);
    for (const lv of owner ? LEVELS.filter(l => l.id === owner) : LEVELS) {
      for (const name of ['', defaultName(lv)]) {
        const base = babyWords(lv, name);
        for (const extra of SLOTS[key] ? SLOTS[key](lv) : [{}]) {
          const text = fill(key, { ...base, ...extra });
          if (/\{\w+\}/.test(text)) throw new Error(`voice-list: no words for a slot in "${key}": ${text}`);
          const id = clipId(key, text);
          if (!out.has(id)) out.set(id, { id, key, text });
        }
      }
    }
  }
  return [...out.values()];
}
