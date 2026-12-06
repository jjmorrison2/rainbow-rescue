/* Words for spoken lines, shared by the game (core.js) and the voice-clip maker (tools/make-voice.mjs).
   Nothing here touches the page, so Node can import it too. */
import { LINES } from './lines.js';

export const NUMW = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
export const defaultName = lv => 'Baby ' + cap1(lv.animal);

/* Slot words for a baby: {name} {Baby} {baby} {animal} {Animal}. A named baby is called by its name.
   _named: the baby has a saved name. _custom: that name was typed (not the default "Baby Jaguar"). */
export function babyWords(lv, name) {
  const a = lv.animal;
  return {
    animal: a, Animal: cap1(a), name: name || defaultName(lv), Baby: name || 'The baby ' + a, baby: name || 'the baby ' + a,
    _named: !!name, _custom: !!name && name !== defaultName(lv),
  };
}

/* A line's words with its {slots} filled. A key that isn't in LINES is spoken as it is. */
export function fill(key, vars = {}) {
  const t = LINES[key] != null ? LINES[key] : String(key);
  return t.replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? vars[k] : m);
}

/* The file name of a pre-made clip: the line's key plus a fingerprint (FNV-1a) of the exact words.
   When a line's words change, so does its fingerprint, so an old clip can never say the wrong words. */
export function clipId(key, text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return `${LINES[key] != null ? key : 'say'}-${h.toString(36)}`;
}
